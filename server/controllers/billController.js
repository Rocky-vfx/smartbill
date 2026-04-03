const supabase = require('../config/db');
const QRCode = require('qrcode');

// Helper: generate bill number
const generateBillNumber = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString();

  const { count } = await supabase
    .from('bills')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startOfDay)
    .lt('created_at', endOfDay);

  return `BILL-${dateStr}-${String((count || 0) + 1).padStart(4, '0')}`;
};

// Helper: map bill from DB to API format
const mapBill = (bill, items = []) => ({
  _id: bill.id,
  billNumber: bill.bill_number,
  items: items.map(i => ({
    productId: i.product_id,
    name: i.name,
    quantity: i.quantity,
    unitPrice: Number(i.unit_price),
    gstPercent: Number(i.gst_percent),
    itemTotal: Number(i.item_total),
    itemTax: Number(i.item_tax),
  })),
  subtotal: Number(bill.subtotal),
  totalTax: Number(bill.total_tax),
  discount: Number(bill.discount),
  discountCoupon: bill.discount_coupon,
  grandTotal: Number(bill.grand_total),
  customerName: bill.customer_name,
  customerPhone: bill.customer_phone,
  paymentStatus: bill.payment_status,
  paymentMethod: bill.payment_method,
  upiTransactionId: bill.upi_transaction_id,
  cashierName: bill.cashier_name,
  cashierId: bill.cashier_id,
  shopName: bill.shop_name,
  shopAddress: bill.shop_address,
  shopPhone: bill.shop_phone,
  shopGSTIN: bill.shop_gstin,
  createdAt: bill.created_at,
});

// POST /api/bills
exports.createBill = async (req, res) => {
  try {
    const { items, customerName, customerPhone, discount, discountCoupon, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'At least one item is required' });
    }

    // Validate stock and build bill items
    const billItems = [];
    let subtotal = 0;
    let totalTax = 0;

    for (const item of items) {
      const { data: product, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', item.productId)
        .single();

      if (error || !product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      const gst = Number(product.gst_percent);
      const price = Number(product.price);
      const itemSubtotal = price * item.quantity;
      const itemTax = (itemSubtotal * gst) / 100;
      const itemTotal = itemSubtotal + itemTax;

      billItems.push({
        product_id: product.id,
        name: product.name,
        quantity: item.quantity,
        unit_price: price,
        gst_percent: gst,
        item_total: itemTotal,
        item_tax: itemTax,
      });

      subtotal += itemSubtotal;
      totalTax += itemTax;
    }

    const discountAmount = discount || 0;
    const grandTotal = Math.max(subtotal + totalTax - discountAmount, 0);
    const billNumber = await generateBillNumber();

    // Insert bill
    const { data: bill, error: billError } = await supabase
      .from('bills')
      .insert({
        bill_number: billNumber,
        subtotal,
        total_tax: totalTax,
        discount: discountAmount,
        discount_coupon: discountCoupon || '',
        grand_total: grandTotal,
        customer_name: customerName || 'Walk-in Customer',
        customer_phone: customerPhone || '',
        payment_method: paymentMethod || 'cash',
        cashier_name: req.user.name,
        cashier_id: req.user.id,
        shop_name: process.env.SHOP_NAME || 'Retail Shop',
        shop_address: process.env.SHOP_ADDRESS || '',
        shop_phone: process.env.SHOP_PHONE || '',
        shop_gstin: process.env.SHOP_GSTIN || '',
      })
      .select()
      .single();

    if (billError) throw billError;

    // Insert bill items
    const itemsWithBillId = billItems.map(i => ({ ...i, bill_id: bill.id }));
    const { data: insertedItems, error: itemsError } = await supabase
      .from('bill_items')
      .insert(itemsWithBillId)
      .select();

    if (itemsError) throw itemsError;

    // Reduce stock
    for (const item of billItems) {
      const { error: stockError } = await supabase.rpc('', {}).catch(() => null);
      // Manual stock reduction
      const { data: prod } = await supabase
        .from('products')
        .select('stock')
        .eq('id', item.product_id)
        .single();

      if (prod) {
        await supabase
          .from('products')
          .update({ stock: prod.stock - item.quantity })
          .eq('id', item.product_id);
      }
    }

    res.status(201).json(mapBill(bill, insertedItems));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills
exports.getBills = async (req, res) => {
  try {
    const { startDate, endDate, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('bills')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (startDate) query = query.gte('created_at', new Date(startDate).toISOString());
    if (endDate) query = query.lte('created_at', new Date(endDate + 'T23:59:59.999Z').toISOString());
    if (status) query = query.eq('payment_status', status);

    const { data: bills, error, count } = await query;
    if (error) throw error;

    // Fetch items for each bill
    const billIds = (bills || []).map(b => b.id);
    let allItems = [];
    if (billIds.length > 0) {
      const { data: items } = await supabase
        .from('bill_items')
        .select('*')
        .in('bill_id', billIds);
      allItems = items || [];
    }

    const mapped = (bills || []).map(bill => {
      const items = allItems.filter(i => i.bill_id === bill.id);
      return mapBill(bill, items);
    });

    res.json({
      bills: mapped,
      total: count || 0,
      page: Number(page),
      pages: Math.ceil((count || 0) / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills/:id
exports.getBill = async (req, res) => {
  try {
    const { data: bill, error } = await supabase
      .from('bills')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    const { data: items } = await supabase
      .from('bill_items')
      .select('*')
      .eq('bill_id', bill.id);

    res.json(mapBill(bill, items || []));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/bills/:id/payment
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, upiTransactionId, paymentMethod } = req.body;

    const updateData = {};
    if (paymentStatus) updateData.payment_status = paymentStatus;
    if (upiTransactionId) updateData.upi_transaction_id = upiTransactionId;
    if (paymentMethod) updateData.payment_method = paymentMethod;

    const { data: bill, error } = await supabase
      .from('bills')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    const { data: items } = await supabase
      .from('bill_items')
      .select('*')
      .eq('bill_id', bill.id);

    res.json(mapBill(bill, items || []));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills/report/daily
exports.getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).toISOString();
    const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1).toISOString();

    const { data: bills, error } = await supabase
      .from('bills')
      .select('*')
      .gte('created_at', startOfDay)
      .lt('created_at', endOfDay);

    if (error) throw error;

    const allBills = bills || [];
    const totalSales = allBills.reduce((sum, b) => sum + Number(b.grand_total), 0);
    const totalTax = allBills.reduce((sum, b) => sum + Number(b.total_tax), 0);
    const totalDiscount = allBills.reduce((sum, b) => sum + Number(b.discount), 0);
    const paidBills = allBills.filter(b => b.payment_status === 'paid');
    const pendingBills = allBills.filter(b => b.payment_status === 'pending');

    res.json({
      date: startOfDay.slice(0, 10),
      totalBills: allBills.length,
      totalSales: Math.round(totalSales * 100) / 100,
      totalTax: Math.round(totalTax * 100) / 100,
      totalDiscount: Math.round(totalDiscount * 100) / 100,
      paidCount: paidBills.length,
      paidAmount: Math.round(paidBills.reduce((s, b) => s + Number(b.grand_total), 0) * 100) / 100,
      pendingCount: pendingBills.length,
      pendingAmount: Math.round(pendingBills.reduce((s, b) => s + Number(b.grand_total), 0) * 100) / 100,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills/export/csv
exports.exportBillsCSV = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let query = supabase.from('bills').select('*').order('created_at', { ascending: false });

    if (startDate) query = query.gte('created_at', new Date(startDate).toISOString());
    if (endDate) query = query.lte('created_at', new Date(endDate + 'T23:59:59.999Z').toISOString());

    const { data: bills, error } = await query;
    if (error) throw error;

    // Get item counts
    const billIds = (bills || []).map(b => b.id);
    let itemCounts = {};
    if (billIds.length > 0) {
      const { data: items } = await supabase
        .from('bill_items')
        .select('bill_id');
      (items || []).forEach(i => {
        itemCounts[i.bill_id] = (itemCounts[i.bill_id] || 0) + 1;
      });
    }

    const header = 'Bill Number,Date,Customer,Items,Subtotal,Tax,Discount,Grand Total,Payment Status,Payment Method\n';
    const rows = (bills || []).map(b =>
      `${b.bill_number},${b.created_at.slice(0, 10)},${b.customer_name},${itemCounts[b.id] || 0},${b.subtotal},${b.total_tax},${b.discount},${b.grand_total},${b.payment_status},${b.payment_method}`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=bills_export.csv');
    res.send(header + rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/bills/:id/qr
exports.generateQR = async (req, res) => {
  try {
    const { data: bill, error } = await supabase
      .from('bills')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    const upiId = process.env.UPI_ID || 'shop@upi';
    const shopName = process.env.SHOP_NAME || 'RetailShop';
    const amount = Number(bill.grand_total).toFixed(2);
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(shopName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(bill.bill_number)}`;

    const qrDataUrl = await QRCode.toDataURL(upiUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    });

    res.json({
      qrCode: qrDataUrl,
      upiUrl,
      amount: Number(bill.grand_total),
      billNumber: bill.bill_number,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
