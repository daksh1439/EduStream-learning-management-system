import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Course } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Modal } from '../common/Modal';
import { SafeImage } from '../common/SafeImage';
import {
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  ArrowRight,
  Tag,
  Building,
} from 'lucide-react';

interface CheckoutModalProps {
  course: Course;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  course,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser, currentOrGuestUser } = useAuth();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'Stripe' | 'UPI'>('Razorpay');
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');

  // Form states
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');
  const [upiId, setUpiId] = useState('alex.morgan@oksbi');

  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentId, setPaymentId] = useState('');

  const rawPrice = course.price;
  const discountAmount = Math.round((rawPrice * discountPercent) / 100);
  const finalPrice = Math.max(0, rawPrice - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = couponCode.trim().toUpperCase();
    if (code === 'CAPSTONE20' || code === 'EDUSTREAM20') {
      setDiscountPercent(20);
      setCouponApplied(true);
    } else if (code === 'HALFOFF') {
      setDiscountPercent(50);
      setCouponApplied(true);
    } else {
      setCouponError('Invalid coupon. Try "CAPSTONE20" or "EDUSTREAM20"');
    }
  };

  const handleProcessPayment = async () => {
    setProcessing(true);
    const buyer = currentUser || currentOrGuestUser;
    try {
      const enrollment = await api.enrollments.processEnrollment({
        courseId: course.id,
        userId: buyer.id,
        userName: buyer.name,
        paymentMethod,
      });

      setPaymentId(enrollment.paymentId);
      setPaymentSuccess(true);
      setProcessing(false);

      if (onSuccess) onSuccess();

      // Auto-redirect to player after 1.8 seconds
      setTimeout(() => {
        onClose();
        navigate(`/learn/${course.id}`);
      }, 1800);
    } catch (err) {
      console.error(err);
      setProcessing(false);
      alert('Payment processing failed. Please try again.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl">
      {paymentSuccess ? (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner animate-bounce">
            <CheckCircle2 size={36} />
          </div>
          <h3 className="text-2xl font-black text-slate-900">Payment Successful!</h3>
          <p className="text-sm text-slate-600 max-w-sm mx-auto">
            You are now enrolled in <strong className="text-slate-900">{course.title}</strong>. Access has been granted with signed video streaming authorization.
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-500 font-mono inline-block">
            Transaction ID: {paymentId}
          </div>
          <div className="pt-2 text-indigo-600 font-semibold text-sm flex items-center justify-center gap-1">
            <span>Launching Course Player...</span>
            <ArrowRight size={16} className="animate-pulse" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                Secure 256-bit Checkout
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-1">Enroll in Course</h2>
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <ShieldCheck size={14} />
              <span>Money-Back Guarantee</span>
            </div>
          </div>

          {/* Course Summary Item */}
          <div className="flex gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
            <SafeImage
              src={course.thumbnail}
              alt={course.title}
              fallbackType="course"
              className="w-24 h-16 object-cover rounded-lg shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-slate-900 text-sm truncate">{course.title}</h4>
              <p className="text-xs text-slate-500 truncate mt-0.5">By {course.instructor.name}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="font-extrabold text-slate-900 text-base">
                  ₹{finalPrice.toLocaleString()}
                </span>
                {course.originalPrice > course.price && (
                  <span className="text-xs text-slate-400 line-through">
                    ₹{course.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Coupon Code Section */}
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <div className="relative flex-1">
              <Tag size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Promo code (e.g. CAPSTONE20)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl uppercase font-semibold tracking-wider placeholder:normal-case placeholder:font-normal focus:border-indigo-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition-colors"
            >
              Apply
            </button>
          </form>
          {couponApplied && (
            <div className="text-xs text-emerald-600 font-semibold flex items-center gap-1 bg-emerald-50 p-2 rounded-lg border border-emerald-200">
              <Sparkles size={13} />
              <span>Coupon applied! {discountPercent}% discount deducted.</span>
            </div>
          )}
          {couponError && <p className="text-xs text-rose-500 font-medium">{couponError}</p>}

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Select Payment Gateway
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('Razorpay')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'Razorpay'
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <CreditCard size={15} className="text-indigo-600" />
                  <span>Razorpay</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1">Cards / NetBanking</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('UPI')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'UPI'
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <QrCode size={15} className="text-emerald-600" />
                  <span>UPI / QR</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1">GPay, PhonePe, Paytm</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('Stripe')}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  paymentMethod === 'Stripe'
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <Building size={15} className="text-sky-600" />
                  <span>Stripe</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1">International Cards</span>
              </button>
            </div>
          </div>

          {/* Payment Fields Simulator */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-medium">Test Sandbox Details</span>
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <Lock size={11} /> Test Mode Active
              </span>
            </div>

            {paymentMethod === 'UPI' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Virtual UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Valid Thru</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Course Tuition</span>
              <span>₹{rawPrice.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount ({discountPercent}%)</span>
                <span>-₹{discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>Platform Security & Signed Streaming Fee</span>
              <span>₹0 (Waived)</span>
            </div>
            <div className="flex justify-between font-extrabold text-sm text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="text-indigo-600 text-base">₹{finalPrice.toLocaleString()}</span>
            </div>
          </div>

          {/* Action CTA */}
          <button
            onClick={handleProcessPayment}
            disabled={processing}
            className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {processing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Verifying Cryptographic Payment...</span>
              </div>
            ) : (
              <>
                <Lock size={15} />
                <span>Pay ₹{finalPrice.toLocaleString()} & Access Course</span>
              </>
            )}
          </button>
        </div>
      )}
    </Modal>
  );
};
