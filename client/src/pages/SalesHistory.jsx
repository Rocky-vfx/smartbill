import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBillsAPI, exportBillsCSVAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  Search,
  Download,
  Receipt,
  Calendar,
  Filter,
  Eye,
  QrCode,
} from 'lucide-react';

export default function SalesHistory() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('');
  const navigate = useNavigate();

  const fetchBills = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (status) params.status = status;

      const { data } = await getBillsAPI(params);
      setBills(data.bills || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch {
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, [page, startDate, endDate, status]);

  const handleExportCSV = async () => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const { data } = await exportBillsCSVAPI(params);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'bills_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV exported');
    } catch {
      toast.error('Export failed');
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val || 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-800 dark:text-white">Sales History</h1>
          <p className="text-sm text-surface-500 dark:text-surface-400">{total} total bills</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2.5 bg-accent-600 hover:bg-accent-700 text-white font-medium rounded-xl transition-all text-sm shadow-lg shadow-accent-600/30"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-3 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl text-sm text-surface-800 dark:text-surface-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Start date"
          />
        </div>
        <div className="relative flex-1">
          <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-3 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl text-sm text-surface-800 dark:text-surface-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="pl-9 pr-8 py-3 bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl text-sm text-surface-800 dark:text-surface-100 focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none cursor-pointer min-w-[140px]"
          >
            <option value="">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Bills List */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : bills.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700">
          <Receipt size={48} className="mx-auto text-surface-300 dark:text-surface-600 mb-4" />
          <h3 className="text-lg font-semibold text-surface-600 dark:text-surface-300 mb-2">No bills found</h3>
          <p className="text-sm text-surface-500 dark:text-surface-400">Try adjusting the date range or filters</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 dark:bg-surface-700/50 border-b border-surface-200 dark:border-surface-700">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Bill #</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Date</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Customer</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Items</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Total</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Status</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100 dark:divide-surface-700">
                {bills.map((bill) => (
                  <tr key={bill._id} className="hover:bg-surface-50 dark:hover:bg-surface-700/30 transition-colors">
                    <td className="py-3 px-4 font-semibold text-primary-600 dark:text-primary-400">{bill.billNumber}</td>
                    <td className="py-3 px-4 text-surface-600 dark:text-surface-300 text-xs">
                      {new Date(bill.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="py-3 px-4 text-surface-700 dark:text-surface-200">{bill.customerName}</td>
                    <td className="py-3 px-4 text-center text-surface-500 dark:text-surface-400">{bill.items.length}</td>
                    <td className="py-3 px-4 text-right font-semibold text-surface-800 dark:text-white">{formatCurrency(bill.grandTotal)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        bill.paymentStatus === 'paid'
                          ? 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400'
                          : bill.paymentStatus === 'failed'
                          ? 'bg-danger-100 text-danger-700 dark:bg-danger-900/30 dark:text-danger-400'
                          : 'bg-warn-100 text-warn-700 dark:bg-warn-900/30 dark:text-warn-400'
                      }`}>
                        {bill.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => navigate(`/invoice/${bill._id}`)}
                          className="p-2 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-primary-600 rounded-lg transition-colors"
                          title="View Invoice"
                        >
                          <Eye size={15} />
                        </button>
                        {bill.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => navigate(`/payment/${bill._id}`)}
                            className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-blue-600 rounded-lg transition-colors"
                            title="Show QR"
                          >
                            <QrCode size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-surface-100 dark:border-surface-700">
              <p className="text-xs text-surface-500 dark:text-surface-400">
                Page {page} of {pages} · {total} total
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page <= 1}
                  className="px-3 py-1.5 bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300 text-xs font-medium rounded-lg hover:bg-surface-200 dark:hover:bg-surface-600 disabled:opacity-40 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(Math.min(pages, page + 1))}
                  disabled={page >= pages}
                  className="px-3 py-1.5 bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300 text-xs font-medium rounded-lg hover:bg-surface-200 dark:hover:bg-surface-600 disabled:opacity-40 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
