import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBillAPI, updatePaymentAPI } from '../services/api';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  Printer,
  Download,
  ArrowLeft,
  QrCode,
  CheckCircle,
  Store,
} from 'lucide-react';

export default function InvoicePage() {
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const invoiceRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    getBillAPI(id)
      .then(({ data }) => setBill(data))
      .catch(() => {
        toast.error('Bill not found');
        navigate('/sales');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val || 0);

  const handlePrint = () => window.print();

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    try {
      toast.loading('Generating PDF...');
      const canvas = await html2canvas(invoiceRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${bill.billNumber}.pdf`);
      toast.dismiss();
      toast.success('PDF downloaded!');
    } catch {
      toast.dismiss();
      toast.error('Failed to generate PDF');
    }
  };

  const handleMarkPaid = async () => {
    try {
      const { data } = await updatePaymentAPI(id, { paymentStatus: 'paid', paymentMethod: bill.paymentMethod });
      setBill(data);
      toast.success('Marked as paid');
    } catch {
      toast.error('Failed to update');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!bill) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-300 hover:text-primary-600 transition-colors">
          <ArrowLeft size={18} />
          Back
        </button>
        <div className="flex gap-2">
          {bill.paymentStatus !== 'paid' && (
            <>
              <button onClick={() => navigate(`/payment/${bill._id}`)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl transition-colors">
                <QrCode size={14} />
                Show QR
              </button>
              <button onClick={handleMarkPaid} className="flex items-center gap-2 px-4 py-2.5 bg-accent-600 hover:bg-accent-700 text-white text-sm font-medium rounded-xl transition-colors">
                <CheckCircle size={14} />
                Mark Paid
              </button>
            </>
          )}
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2.5 bg-surface-100 dark:bg-surface-700 hover:bg-surface-200 dark:hover:bg-surface-600 text-surface-700 dark:text-surface-200 text-sm font-medium rounded-xl transition-colors">
            <Printer size={14} />
            Print
          </button>
          <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-xl transition-colors shadow-lg shadow-primary-600/30">
            <Download size={14} />
            PDF
          </button>
        </div>
      </div>

      {/* Invoice Card */}
      <div ref={invoiceRef} className="bg-white rounded-2xl border border-surface-200 p-8 shadow-sm">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-surface-200 pb-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <Store size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-surface-800">{bill.shopName || 'QuickMart'}</h1>
              <p className="text-xs text-surface-500 mt-0.5">{bill.shopAddress}</p>
              <p className="text-xs text-surface-500">Ph: {bill.shopPhone} · GSTIN: {bill.shopGSTIN}</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-lg font-bold text-primary-600">INVOICE</h2>
            <p className="text-sm font-semibold text-surface-700 mt-1">{bill.billNumber}</p>
            <p className="text-xs text-surface-500">
              {new Date(bill.createdAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        {/* Customer + Payment */}
        <div className="grid grid-cols-2 gap-8 mb-6">
          <div>
            <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1">Bill To</p>
            <p className="text-sm font-semibold text-surface-800">{bill.customerName}</p>
            {bill.customerPhone && <p className="text-xs text-surface-500">{bill.customerPhone}</p>}
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1">Payment Info</p>
            <p className="text-sm text-surface-700 capitalize">Method: {bill.paymentMethod}</p>
            <span className={`inline-block mt-1 text-xs font-semibold px-3 py-1 rounded-full ${
              bill.paymentStatus === 'paid'
                ? 'bg-accent-100 text-accent-700'
                : 'bg-warn-100 text-warn-700'
            }`}>
              {bill.paymentStatus.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full text-sm mb-6">
          <thead>
            <tr className="bg-surface-50">
              <th className="text-left py-3 px-3 text-xs font-semibold text-surface-500 uppercase">#</th>
              <th className="text-left py-3 px-3 text-xs font-semibold text-surface-500 uppercase">Item</th>
              <th className="text-right py-3 px-3 text-xs font-semibold text-surface-500 uppercase">Qty</th>
              <th className="text-right py-3 px-3 text-xs font-semibold text-surface-500 uppercase">Price</th>
              <th className="text-right py-3 px-3 text-xs font-semibold text-surface-500 uppercase">GST</th>
              <th className="text-right py-3 px-3 text-xs font-semibold text-surface-500 uppercase">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {bill.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-3 px-3 text-surface-500">{idx + 1}</td>
                <td className="py-3 px-3 font-medium text-surface-800">{item.name}</td>
                <td className="py-3 px-3 text-right text-surface-700">{item.quantity}</td>
                <td className="py-3 px-3 text-right text-surface-700">{formatCurrency(item.unitPrice)}</td>
                <td className="py-3 px-3 text-right text-surface-500">{item.gstPercent}%</td>
                <td className="py-3 px-3 text-right font-semibold text-surface-800">{formatCurrency(item.itemTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="border-t border-surface-200 pt-4 flex justify-end">
          <div className="w-64 space-y-2">
            <div className="flex justify-between text-sm text-surface-600">
              <span>Subtotal</span>
              <span>{formatCurrency(bill.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-surface-600">
              <span>Tax (GST)</span>
              <span>{formatCurrency(bill.totalTax)}</span>
            </div>
            {bill.discount > 0 && (
              <div className="flex justify-between text-sm text-accent-600">
                <span>Discount {bill.discountCoupon && `(${bill.discountCoupon})`}</span>
                <span>-{formatCurrency(bill.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-surface-800 border-t border-surface-200 pt-2">
              <span>Grand Total</span>
              <span>{formatCurrency(bill.grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-surface-100 text-center">
          <p className="text-xs text-surface-500">Cashier: {bill.cashierName}</p>
          <p className="text-xs text-surface-400 mt-2">Thank you for shopping with us!</p>
          <p className="text-xs text-surface-400">This is a computer-generated invoice.</p>
        </div>
      </div>
    </div>
  );
}
