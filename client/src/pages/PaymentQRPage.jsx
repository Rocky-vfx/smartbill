import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQRCodeAPI, updatePaymentAPI, getBillAPI } from '../services/api';
import {
  Smartphone, CheckCircle2, ArrowRight, Copy, RefreshCw,
  Receipt, AlertCircle, Sparkles, Timer, IndianRupee
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function PaymentQRPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [qrData, setQrData] = useState(null);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [txnId, setTxnId] = useState('');
  const [countdown, setCountdown] = useState(300); // 5 min

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (paymentConfirmed || countdown <= 0) return;
    const timer = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [paymentConfirmed, countdown]);

  const fetchData = async () => {
    try {
      const [qrRes, billRes] = await Promise.all([
        getQRCodeAPI(id),
        getBillAPI(id),
      ]);
      setQrData(qrRes.data);
      setBill(billRes.data);
    } catch (err) {
      toast.error('Failed to load payment info');
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async () => {
    setConfirming(true);
    try {
      await updatePaymentAPI(id, {
        paymentStatus: 'paid',
        upiTransactionId: txnId,
        paymentMethod: 'upi',
      });
      setPaymentConfirmed(true);
      toast.success('Payment confirmed!');
    } catch (err) {
      toast.error('Failed to confirm payment');
    } finally {
      setConfirming(false);
    }
  };

  const copyUPI = () => {
    navigator.clipboard.writeText(qrData?.upiUrl || '');
    toast.success('UPI link copied!');
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-surface-500">Loading payment...</p>
        </div>
      </div>
    );
  }

  // Payment confirmed state
  if (paymentConfirmed) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
        <div className="relative mb-6">
          <img
            src="/images/payment-success.png"
            alt="Payment Successful"
            className="w-56 h-56 object-contain"
          />
          <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30 animate-scale-in">
            <CheckCircle2 className="w-8 h-8 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-surface-800 dark:text-white mb-2">Payment Successful!</h1>
        <p className="text-surface-500 mb-1">Bill {qrData?.billNumber}</p>
        <p className="text-2xl font-bold text-emerald-500 mb-6">₹{qrData?.amount?.toLocaleString('en-IN')}</p>

        {txnId && (
          <p className="text-sm text-surface-400 mb-6 bg-surface-100 dark:bg-surface-800 px-4 py-2 rounded-lg font-mono">
            TXN: {txnId}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/invoice/${id}`)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-0.5 transition-all"
          >
            <Receipt className="w-5 h-5" /> View Invoice
          </button>
          <button
            onClick={() => navigate('/products')}
            className="flex items-center gap-2 px-6 py-3 bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-200 rounded-xl font-semibold hover:bg-surface-200 dark:hover:bg-surface-600 transition-all"
          >
            New Sale <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="payment-qr" className="max-w-xl mx-auto py-8 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/30">
          <Smartphone className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-surface-800 dark:text-white">UPI Payment</h1>
        <p className="text-surface-500 mt-1">Scan the QR code with any UPI app</p>
      </div>

      {/* QR Card */}
      <div className="bg-white dark:bg-surface-800 rounded-3xl border border-surface-200 dark:border-surface-700 shadow-xl overflow-hidden">
        {/* Amount header */}
        <div className="bg-gradient-to-r from-violet-500 to-purple-600 p-6 text-center text-white">
          <p className="text-sm opacity-80 mb-1">Amount to Pay</p>
          <p className="text-4xl font-bold flex items-center justify-center gap-1">
            <IndianRupee className="w-8 h-8" />
            {qrData?.amount?.toLocaleString('en-IN')}
          </p>
          <p className="text-sm opacity-70 mt-2 font-mono">{qrData?.billNumber}</p>
        </div>

        {/* QR Code */}
        <div className="p-8 flex flex-col items-center">
          <div className="relative p-4 bg-white rounded-2xl shadow-lg mb-4">
            {qrData?.qrCode && (
              <img src={qrData.qrCode} alt="UPI QR Code" className="w-64 h-64" />
            )}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full shadow-md">
              <div className="flex items-center gap-1.5 text-xs text-surface-500">
                <Timer className="w-3 h-3" />
                <span className={countdown < 60 ? 'text-red-500 font-bold' : ''}>{formatTime(countdown)}</span>
              </div>
            </div>
          </div>

          {/* UPI apps */}
          <div className="text-center mb-6">
            <p className="text-surface-400 text-sm mb-3">Pay using any UPI app</p>
            <div className="flex items-center justify-center gap-4 text-2xl">
              <span title="Google Pay">💳</span>
              <span title="PhonePe">📱</span>
              <span title="Paytm">💰</span>
              <span title="BHIM">🏦</span>
            </div>
          </div>

          {/* Copy UPI link */}
          <button
            onClick={copyUPI}
            className="flex items-center gap-2 px-4 py-2 bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300 rounded-xl text-sm hover:bg-surface-200 dark:hover:bg-surface-600 transition-colors"
          >
            <Copy className="w-4 h-4" /> Copy UPI Link
          </button>
        </div>

        {/* Confirm section */}
        <div className="border-t border-surface-200 dark:border-surface-700 p-6">
          <h3 className="font-semibold text-surface-800 dark:text-white mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary-500" />
            Confirm Payment
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={txnId}
              onChange={(e) => setTxnId(e.target.value)}
              placeholder="UPI Transaction ID (optional)"
              className="flex-1 px-4 py-3 bg-surface-50 dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-xl text-surface-800 dark:text-white placeholder-surface-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none transition-all text-sm"
            />
            <button
              onClick={confirmPayment}
              disabled={confirming}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {confirming ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" /> Confirm
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Skip link */}
      <div className="text-center mt-6">
        <button
          onClick={() => navigate(`/invoice/${id}`)}
          className="text-surface-400 hover:text-primary-500 text-sm transition-colors"
        >
          Skip & view invoice →
        </button>
      </div>
    </div>
  );
}
