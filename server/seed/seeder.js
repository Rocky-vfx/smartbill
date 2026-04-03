require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

const sampleProducts = [
  { name: 'Basmati Rice (5kg)', category: 'Groceries', price: 450, stock: 100, product_code: 'GR001', barcode: '8901234560001', gst_percent: 5 },
  { name: 'Tata Salt (1kg)', category: 'Groceries', price: 28, stock: 200, product_code: 'GR002', barcode: '8901234560002', gst_percent: 5 },
  { name: 'Fortune Sunflower Oil (1L)', category: 'Groceries', price: 185, stock: 80, product_code: 'GR003', barcode: '8901234560003', gst_percent: 5 },
  { name: 'Aashirvaad Atta (10kg)', category: 'Groceries', price: 520, stock: 60, product_code: 'GR004', barcode: '8901234560004', gst_percent: 5 },
  { name: 'Toor Dal (1kg)', category: 'Groceries', price: 160, stock: 90, product_code: 'GR005', barcode: '8901234560005', gst_percent: 5 },
  { name: 'Amul Butter (500g)', category: 'Dairy', price: 270, stock: 50, product_code: 'DA001', barcode: '8901234560006', gst_percent: 12 },
  { name: 'Mother Dairy Milk (1L)', category: 'Dairy', price: 68, stock: 120, product_code: 'DA002', barcode: '8901234560007', gst_percent: 0 },
  { name: 'Amul Cheese Slice (200g)', category: 'Dairy', price: 120, stock: 40, product_code: 'DA003', barcode: '8901234560008', gst_percent: 12 },
  { name: 'Coca Cola (2L)', category: 'Beverages', price: 96, stock: 150, product_code: 'BV001', barcode: '8901234560009', gst_percent: 28 },
  { name: 'Pepsi (2L)', category: 'Beverages', price: 90, stock: 150, product_code: 'BV002', barcode: '8901234560010', gst_percent: 28 },
  { name: 'Bisleri Water (1L)', category: 'Beverages', price: 22, stock: 300, product_code: 'BV003', barcode: '8901234560011', gst_percent: 18 },
  { name: 'Tata Tea Gold (500g)', category: 'Beverages', price: 310, stock: 70, product_code: 'BV004', barcode: '8901234560012', gst_percent: 5 },
  { name: 'Nescafe Classic (200g)', category: 'Beverages', price: 480, stock: 40, product_code: 'BV005', barcode: '8901234560013', gst_percent: 18 },
  { name: 'Maggi Noodles (Pack of 12)', category: 'Snacks', price: 168, stock: 100, product_code: 'SN001', barcode: '8901234560014', gst_percent: 12 },
  { name: 'Parle-G Biscuits (800g)', category: 'Snacks', price: 85, stock: 120, product_code: 'SN002', barcode: '8901234560015', gst_percent: 18 },
  { name: 'Lays Classic Chips (155g)', category: 'Snacks', price: 40, stock: 200, product_code: 'SN003', barcode: '8901234560016', gst_percent: 12 },
  { name: 'Haldiram Namkeen (400g)', category: 'Snacks', price: 110, stock: 60, product_code: 'SN004', barcode: '8901234560017', gst_percent: 12 },
  { name: 'Dove Soap (100g)', category: 'Personal Care', price: 62, stock: 80, product_code: 'PC001', barcode: '8901234560018', gst_percent: 18 },
  { name: 'Colgate Toothpaste (200g)', category: 'Personal Care', price: 140, stock: 90, product_code: 'PC002', barcode: '8901234560019', gst_percent: 18 },
  { name: 'Head & Shoulders Shampoo (340ml)', category: 'Personal Care', price: 375, stock: 45, product_code: 'PC003', barcode: '8901234560020', gst_percent: 18 },
  { name: 'Surf Excel Detergent (1kg)', category: 'Household', price: 235, stock: 75, product_code: 'HH001', barcode: '8901234560021', gst_percent: 18 },
  { name: 'Vim Dishwash Bar (600g)', category: 'Household', price: 48, stock: 100, product_code: 'HH002', barcode: '8901234560022', gst_percent: 18 },
  { name: 'Harpic Toilet Cleaner (1L)', category: 'Household', price: 180, stock: 55, product_code: 'HH003', barcode: '8901234560023', gst_percent: 18 },
  { name: 'Notebook (200 pages)', category: 'Stationery', price: 60, stock: 200, product_code: 'ST001', barcode: '8901234560024', gst_percent: 12 },
  { name: 'Reynolds Pen (Pack of 10)', category: 'Stationery', price: 100, stock: 150, product_code: 'ST002', barcode: '8901234560025', gst_percent: 12 },
];

const seedDB = async () => {
  try {
    console.log('Connecting to Supabase...');

    // Clear existing data (order matters for foreign keys)
    await supabase.from('bill_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('bills').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('Cleared existing data');

    // Create admin user
    const adminHash = await bcrypt.hash('admin123', 12);
    const { data: admin, error: adminErr } = await supabase
      .from('users')
      .insert({ name: 'Admin', email: 'admin@shop.com', password: adminHash, role: 'admin' })
      .select()
      .single();
    if (adminErr) throw adminErr;
    console.log(`Admin user created: ${admin.email}`);

    // Create staff user
    const staffHash = await bcrypt.hash('staff123', 12);
    const { data: staff, error: staffErr } = await supabase
      .from('users')
      .insert({ name: 'Staff User', email: 'staff@shop.com', password: staffHash, role: 'staff' })
      .select()
      .single();
    if (staffErr) throw staffErr;
    console.log(`Staff user created: ${staff.email}`);

    // Create products
    const { error: prodErr } = await supabase.from('products').insert(sampleProducts);
    if (prodErr) throw prodErr;
    console.log(`${sampleProducts.length} products seeded`);

    console.log('\n--- Seeding Complete ---');
    console.log('Admin Login: admin@shop.com / admin123');
    console.log('Staff Login: staff@shop.com / staff123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message || error);
    process.exit(1);
  }
};

seedDB();
