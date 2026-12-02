import React, { useState, useEffect } from 'react';
import { InstructorPayout, PayoutDetails } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/common/Modal';
import {
  DollarSign,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Building,
  QrCode,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

export const EarningsPage: React.FC = () => {
  const { currentUser, currentOrGuestUser, updateCurrentUserProfile } = useAuth();
  const user = currentUser || currentOrGuestUser;
  const [payouts, setPayouts] = useState<InstructorPayout[]>([]);
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('50000');
  const [payoutMethod, setPayoutMethod] = useState<'bank' | 'upi'>('bank');
  const [requesting, setRequesting] = useState(false);

  // Instructor financial calculations
  const totalGrossSales = 509000;
  const platformFee = Math.round(totalGrossSales * 0.2); // 20%
  const netEarnings = totalGrossSales - platformFee; // 80%
  const alreadyPaidOut = 148500;
  const pendingPayout = 86400;
  const availableBalance = netEarnings - alreadyPaidOut - pendingPayout;

  useEffect(() => {
    loadPayouts();
  }, []);

  const loadPayouts = async () => {
    const list = await api.admin.listPayouts();
    setPayouts(list.filter((p) => p.instructorId === user.id));
  };

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(payoutAmount);
    if (amount <= 0 || amount > availableBalance) {
      alert(`Please enter an amount between ₹1,000 and ₹${availableBalance.toLocaleString()}`);
      return;
    }

    setRequesting(true);
    try {
      const methodStr =
        payoutMethod === 'bank'
          ? `Bank Transfer (${user.payoutDetails?.accountNumber || 'HDFC •••• 8842'})`
          : `UPI (${user.payoutDetails?.upiId || 'sarahchen@okaxis'})`;

      await api.admin.requestPayout({
        instructorId: user.id,
        instructorName: user.name,
        amount,
        payoutMethod: methodStr,
      });

      setRequesting(false);
      setPayoutModalOpen(false);
      loadPayouts();
    } catch (err) {
      console.error(err);
      setRequesting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Earnings & Payouts</h1>
          <p className="text-sm text-slate-500 mt-1">
            Financial ledger accounting: 80% instructor revenue share with automated bank disbursements.
          </p>
        </div>

        <button
          onClick={() => setPayoutModalOpen(true)}
          disabled={availableBalance <= 0}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <ArrowUpRight size={16} />
          <span>Request Payout (₹{availableBalance.toLocaleString()})</span>
        </button>
      </div>

      {/* Financial Split Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500">Gross Student Purchases</span>
          <div className="text-2xl font-black text-slate-900">₹{totalGrossSales.toLocaleString()}</div>
          <p className="text-[11px] text-slate-400">Total course tuitions paid</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500">Platform Infrastructure Cut (20%)</span>
          <div className="text-2xl font-black text-slate-600">-₹{platformFee.toLocaleString()}</div>
          <p className="text-[11px] text-slate-400">Hosting, CDN streaming, gateway fees</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-slate-500">Net Instructor Share (80%)</span>
          <div className="text-2xl font-black text-indigo-600">₹{netEarnings.toLocaleString()}</div>
          <p className="text-[11px] text-indigo-600 font-semibold">Total accrued earnings</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-emerald-200 bg-emerald-50/30 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-emerald-800">Available to Withdraw</span>
          <div className="text-2xl font-black text-emerald-600">
            ₹{availableBalance.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold">Ready for bank transfer</p>
        </div>
      </div>

      {/* Payout Methods Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <Building size={18} className="text-indigo-600" />
            <span>Configured Payout Destination</span>
          </h3>
          <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Active for Automatic Transfers
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Building size={15} className="text-slate-500" />
              <span>Primary Direct Bank Account</span>
            </div>
            <p className="text-slate-600">Holder: {user.payoutDetails?.accountHolder || 'Dr. Sarah Chen'}</p>
            <p className="text-slate-600 font-mono">
              Account: {user.payoutDetails?.accountNumber || '•••• •••• •••• 8842'}
            </p>
            <p className="text-slate-600 font-mono">IFSC Code: {user.payoutDetails?.ifsc || 'HDFC0001234'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <QrCode size={15} className="text-slate-500" />
              <span>Instant UPI ID</span>
            </div>
            <p className="text-slate-600">VPA: {user.payoutDetails?.upiId || 'sarahchen@okaxis'}</p>
            <p className="text-slate-400 text-[11px]">Supports instantaneous IMPS/UPI routing</p>
          </div>
        </div>
      </div>

      {/* Payout History Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-base">Disbursement & Payout History</h3>
          <span className="text-xs text-slate-500 font-medium">{payouts.length} transfers</span>
        </div>

        <div className="divide-y divide-slate-100">
          {payouts.map((p) => (
            <div
              key={p.id}
              className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">₹{p.amount.toLocaleString()}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.status === 'paid'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {p.status === 'paid' ? 'Disbursed to Bank' : 'Pending Administrative Approval'}
                  </span>
                </div>
                <p className="text-slate-500">{p.payoutMethod}</p>
                {p.transactionRef && (
                  <p className="text-[11px] font-mono text-slate-400">Ref: {p.transactionRef}</p>
                )}
              </div>

              <div className="text-slate-400 text-right text-[11px]">
                <p>Requested: {new Date(p.requestedAt).toLocaleDateString()}</p>
                {p.processedAt && <p>Processed: {new Date(p.processedAt).toLocaleDateString()}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Request Payout Modal */}
      <Modal isOpen={payoutModalOpen} onClose={() => setPayoutModalOpen(false)} maxWidth="md">
        <form onSubmit={handleRequestPayout} className="space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Request Instructor Payout</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Available Balance: <strong className="text-emerald-600">₹{availableBalance.toLocaleString()}</strong>
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Disbursement Amount (INR ₹)
            </label>
            <input
              type="number"
              min={1000}
              max={availableBalance}
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-mono font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Payout Method</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayoutMethod('bank')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  payoutMethod === 'bank'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <Building size={14} />
                <span>Bank Transfer</span>
              </button>

              <button
                type="button"
                onClick={() => setPayoutMethod('upi')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  payoutMethod === 'upi'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <QrCode size={14} />
                <span>UPI Transfer</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
            <button
              type="button"
              onClick={() => setPayoutModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={requesting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
            >
              {requesting ? 'Dispatching Request...' : 'Submit Payout Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
