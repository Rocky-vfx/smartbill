const supabase = require('../config/db');

// GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('products')
      .select('*', { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,product_code.ilike.%${search}%,barcode.ilike.%${search}%,category.ilike.%${search}%`
      );
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data: products, error, count } = await query;

    if (error) throw error;

    // Map to frontend-expected format
    const mapped = (products || []).map(p => ({
      _id: p.id,
      name: p.name,
      category: p.category,
      price: Number(p.price),
      stock: p.stock,
      productCode: p.product_code,
      barcode: p.barcode,
      gstPercent: Number(p.gst_percent),
      image: p.image,
      isActive: p.is_active,
      createdAt: p.created_at,
    }));

    res.json({
      products: mapped,
      total: count || 0,
      page: Number(page),
      pages: Math.ceil((count || 0) / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/products/categories
exports.getCategories = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .eq('is_active', true);

    if (error) throw error;

    const categories = [...new Set((data || []).map(d => d.category))].sort();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      _id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      stock: product.stock,
      productCode: product.product_code,
      barcode: product.barcode,
      gstPercent: Number(product.gst_percent),
      image: product.image,
      isActive: product.is_active,
      createdAt: product.created_at,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/products
exports.createProduct = async (req, res) => {
  try {
    const { name, category, price, stock, productCode, barcode, gstPercent, image } = req.body;

    const { data: product, error } = await supabase
      .from('products')
      .insert({
        name,
        category,
        price: Number(price),
        stock: Number(stock) || 0,
        product_code: productCode || null,
        barcode: barcode || null,
        gst_percent: Number(gstPercent) ?? 18,
        image: image || '',
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ message: 'Product code or barcode already exists' });
      }
      throw error;
    }

    res.status(201).json({
      _id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      stock: product.stock,
      productCode: product.product_code,
      barcode: product.barcode,
      gstPercent: Number(product.gst_percent),
      image: product.image,
      isActive: product.is_active,
      createdAt: product.created_at,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  try {
    const { name, category, price, stock, productCode, barcode, gstPercent, image } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (price !== undefined) updateData.price = Number(price);
    if (stock !== undefined) updateData.stock = Number(stock);
    if (productCode !== undefined) updateData.product_code = productCode || null;
    if (barcode !== undefined) updateData.barcode = barcode || null;
    if (gstPercent !== undefined) updateData.gst_percent = Number(gstPercent);
    if (image !== undefined) updateData.image = image;

    const { data: product, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ message: 'Product code or barcode already exists' });
      }
      throw error;
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      _id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      stock: product.stock,
      productCode: product.product_code,
      barcode: product.barcode,
      gstPercent: Number(product.gst_percent),
      image: product.image,
      isActive: product.is_active,
      createdAt: product.created_at,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/products/:id (soft delete)
exports.deleteProduct = async (req, res) => {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
