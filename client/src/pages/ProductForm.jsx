import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createProductAPI, updateProductAPI, getProductAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Save, ArrowLeft, Package } from 'lucide-react';

const defaultForm = {
  name: '', category: '', price: '', stock: '', productCode: '', barcode: '', gstPercent: '18', image: '',
};

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isEdit) {
      getProductAPI(id).then(({ data }) => {
        setForm({
          name: data.name || '',
          category: data.category || '',
          price: String(data.price || ''),
          stock: String(data.stock || ''),
          productCode: data.productCode || '',
          barcode: data.barcode || '',
          gstPercent: String(data.gstPercent ?? '18'),
          image: data.image || '',
        });
      }).catch(() => {
        toast.error('Product not found');
        navigate('/products');
      });
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.price) {
      toast.error('Name, category, and price are required');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock) || 0,
        gstPercent: Number(form.gstPercent) || 0,
      };
      if (isEdit) {
        await updateProductAPI(id, payload);
        toast.success('Product updated');
      } else {
        await createProductAPI(payload);
        toast.success('Product created');
      }
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full px-4 py-3 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl text-sm text-surface-800 dark:text-surface-100 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all';
  const labelClass = 'block text-xs font-semibold text-surface-600 dark:text-surface-300 mb-2 uppercase tracking-wider';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/products')} className="p-2 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-xl transition-colors">
          <ArrowLeft size={20} className="text-surface-600 dark:text-surface-300" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-surface-800 dark:text-white">
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400">Fill in the product details below</p>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-surface-100 dark:border-surface-700">
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
            <Package size={20} className="text-primary-600" />
          </div>
          <h2 className="text-base font-semibold text-surface-800 dark:text-white">Product Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className={labelClass}>Product Name *</label>
            <input id="product-name" name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="e.g., Tata Salt (1kg)" required />
          </div>

          <div>
            <label className={labelClass}>Category *</label>
            <input id="product-category" name="category" value={form.category} onChange={handleChange} className={inputClass} placeholder="e.g., Groceries" required />
          </div>

          <div>
            <label className={labelClass}>Price (₹) *</label>
            <input id="product-price" name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} className={inputClass} placeholder="0.00" required />
          </div>

          <div>
            <label className={labelClass}>Stock Quantity</label>
            <input id="product-stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} className={inputClass} placeholder="0" />
          </div>

          <div>
            <label className={labelClass}>GST %</label>
            <select id="product-gst" name="gstPercent" value={form.gstPercent} onChange={handleChange} className={inputClass}>
              <option value="0">0% (Exempt)</option>
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
              <option value="28">28%</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Product Code</label>
            <input id="product-code" name="productCode" value={form.productCode} onChange={handleChange} className={inputClass} placeholder="e.g., GR001" />
          </div>

          <div>
            <label className={labelClass}>Barcode</label>
            <input id="product-barcode" name="barcode" value={form.barcode} onChange={handleChange} className={inputClass} placeholder="e.g., 8901234560001" />
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t border-surface-100 dark:border-surface-700">
          <button type="button" onClick={() => navigate('/products')} className="px-5 py-3 bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 font-medium rounded-xl hover:bg-surface-200 dark:hover:bg-surface-600 transition-colors text-sm">
            Cancel
          </button>
          <button
            id="product-submit"
            type="submit"
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-primary-600/30 disabled:opacity-50 text-sm"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Save size={16} />
                {isEdit ? 'Update Product' : 'Save Product'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
