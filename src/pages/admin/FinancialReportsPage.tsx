import React, { useState, useEffect } from 'react';
import { OrderTransaction, InstructorPayout, AdminRevenueReport } from '../../types';
import { api } from '../../services/api';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Building,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Search,
} from 'lucide-react';

export const FinancialReportsPage: React.FC = () => {
  const [report, setReport] = useState<AdminRevenueReport | null>(null);
  const [transactions, setTransactions] = useState<OrderTransaction[]>([]);
  const [payouts, setPayouts] = useState<InstructorPayout[]>([]);
  const [activeTab, setActiveTab] = useState<'transactions' | 'payouts'>('transactions');
  const [search, setSearch] = useState('');
  const [actionToast, setActionToast] = useState<string | null>(null);

  useEffect(() => {
    loadFinancialData();
  }, []);

  const loadFinancialData = async () => {
    const r = await api.admin.getRevenueReport();
    setReport(r);

    const txs = await api.admin.listTransactions();
    setTransactions(txs);

    const p = await api.admin.listPayouts();
    setPayouts(p);
  };

  const handleDisbursePayout = async (payoutId: string, name: string, amount: number) => {
    await api.admin.processPayout(payoutId);
    setActionToast(`Disbursed ₹${amount.toLocaleString()} to ${name}! Bank reference logged.`);
    setTimeout(() => setActionToast(null), 3000);
    loadFinancialData();
  };

  const filteredTransactions = transactions.filter(
    (t) =>
      t.userName.toLowerCase().includes(search.toLowerCase()) ||
      t.courseTitle.toLowerCase().includes(search.toLowerCase()) ||
      t.gatewayPaymentId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
            Financial Ledger & Payout Governance
          </span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
          Platform Revenue & Instructor Accounting
        </h1>
        <p className="text-sm text-slate-500">
          Double-entry ledger accounting, automated 80/20 revenue splits, and instructor bank disbursement approvals.
        </p>
      </div>

      {/* Floating Action Toast */}
      {actionToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* Financial Health Summary Cards */}
      {report && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
            <span className="text-xs font-semibold text-slate-500">Gross Enrollment Volume</span>
            <div className="text-2xl font-black text-slate-900">
              ₹{report.totalGrossRevenue.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400">Total payments collected</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-purple-200 bg-purple-50/20 shadow-xs space-y-1">
            <span className="text-xs font-semibold text-purple-800">EduStream Platform Fee (20%)</span>
            <div className="text-2xl font-black text-purple-700">
              ₹{report.platformFeeRevenue.toLocaleString()}
            </div>
            <p className="text-[11px] text-purple-600 font-semibold">Net platform retention</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-1">
            <span className="text-xs font-semibold text-slate-500">Instructor Payable (80%)</span>
            <div className="text-2xl font-black text-indigo-600">
              ₹{report.totalInstructorPayouts.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400">Total instructor liabilities</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-amber-200 bg-amber-50/30 shadow-xs space-y-1">
            <span className="text-xs font-semibold text-amber-800">Pending Instructor Payouts</span>
            <div className="text-2xl font-black text-amber-600">
              ₹{report.pendingPayouts.toLocaleString()}
            </div>
            <p className="text-[11px] text-amber-700 font-semibold">Awaiting admin disbursement</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-bold">
        <button
          onClick={() => setActiveTab('transactions')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'transactions'
              ? 'border-purple-700 text-purple-700 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard size={15} />
          <span>Student Purchase Transactions ({transactions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('payouts')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'payouts'
              ? 'border-purple-700 text-purple-700 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building size={15} />
          <span>Instructor Payout Queue ({payouts.length})</span>
        </button>
      </div>

      {/* Tab 1: Transactions Table */}
      {activeTab === 'transactions' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden space-y-4">
          <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Payment Gateway Ingestion Log</h3>
              <p className="text-xs text-slate-500">Live webhook verification from Razorpay & Stripe</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                <tr>
                  <th className="px-6 py-3">Transaction ID / Gateway</th>
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Course Purchased</th>
                  <th className="px-6 py-3">Gross Tuition</th>
                  <th className="px-6 py-3">80% Instructor Cut</th>
                  <th className="px-6 py-3">20% Platform Fee</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredTransactions.map((tx) => {
                  const instShare = Math.round(tx.amount * 0.8);
                  const platShare = tx.amount - instShare;

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900">
                        <div>{tx.gatewayPaymentId}</div>
                        <span className="text-[10px] font-semibold text-slate-400">
                          Via {tx.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{tx.userName}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900 max-w-xs truncate">
                        {tx.courseTitle}
                      </td>
                      <td className="px-6 py-4 font-black text-slate-900">
                        ₹{tx.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-bold text-indigo-600">
                        ₹{instShare.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-bold text-purple-700">
                        ₹{platShare.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-mono text-[11px]">
                        {new Date(tx.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Instructor Payout Queue */}
      {activeTab === 'payouts' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-extrabold text-slate-900 text-base">Instructor Payout Queue</h3>
            <p className="text-xs text-slate-500">Inspect and disburse pending balances via IMPS / NEFT</p>
          </div>

          <div className="divide-y divide-slate-100">
            {payouts.map((p) => (
              <div
                key={p.id}
                className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-base">
                      ₹{p.amount.toLocaleString()}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {p.status === 'paid' ? 'Completed & Disbursed' : 'Pending Verification'}
                    </span>
                  </div>
                  <p className="text-slate-600 font-medium">
                    Payee: <strong>{p.instructorName}</strong> ({p.payoutMethod})
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Requested on: {new Date(p.requestedAt).toLocaleString()}
                  </p>
                  {p.transactionRef && (
                    <p className="text-[11px] font-mono text-slate-500">
                      Bank Reference: <strong className="text-slate-800">{p.transactionRef}</strong>
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {p.status === 'pending' ? (
                    <button
                      onClick={() => handleDisbursePayout(p.id, p.instructorName, p.amount)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve & Disburse Funds</span>
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 size={14} />
                      <span>Disbursed</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
