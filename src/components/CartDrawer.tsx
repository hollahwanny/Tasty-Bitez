import React, { useState } from "react";
import { OrderItem, MenuItem, Coupon } from "../types";
import { X, Trash2, ShoppingBag, Plus, Minus, CreditCard, Tag, Percent, Sparkles } from "lucide-react";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: OrderItem[];
  onUpdateQuantity: (id: string, amount: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (paymentMethod: 'cash' | 'card' | 'mpesa' | 'paypal', couponCode?: string, tableNumber?: string) => void;
  tableNumber?: string;
  onResetTable?: () => void;
  initialCouponCode?: string;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  tableNumber,
  onResetTable,
  initialCouponCode
}: CartDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mpesa' | 'paypal'>('card');
  
  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Auto-apply initial coupon code if provided from the loyalty section
  React.useEffect(() => {
    if (initialCouponCode && isOpen) {
      setCouponCode(initialCouponCode);
      
      const validateDynamicCoupon = async () => {
        try {
          const res = await fetch("/api/coupons/validate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              code: initialCouponCode,
              orderValue: subtotal
            })
          });
          const data = await res.json();
          if (res.ok) {
            setAppliedCoupon(data.coupon);
            setCouponSuccess(`Coupon ${initialCouponCode} automatically applied from your loyalty balance!`);
            setCouponError("");
          } else {
            setCouponError(data.error || "Coupon applied. Complete checkout to redeem discount.");
            setAppliedCoupon(null);
          }
        } catch (e) {
          console.error("Error auto-validating loyalty coupon", e);
        }
      };
      
      if (subtotal > 0) {
        validateDynamicCoupon();
      } else {
        setCouponSuccess(`Coupon ${initialCouponCode} copied! Add delicious dishes to your cart to redeem your discount.`);
        setCouponError("");
      }
    }
  }, [initialCouponCode, isOpen, subtotal]);

  if (!isOpen) return null;

  const handleApplyCoupon = async () => {
    setCouponError("");
    setCouponSuccess("");
    if (!couponCode) return;

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          orderValue: subtotal
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Coupon validation failed");
        setAppliedCoupon(null);
        return;
      }

      setAppliedCoupon(data.coupon);
      setCouponSuccess(`Coupon ${data.coupon.code.toUpperCase()} successfully validated!`);
    } catch (e) {
      setCouponError("Network error validating coupon code");
    }
  };

  const discount = appliedCoupon 
    ? (appliedCoupon.discountType === "percentage" 
      ? subtotal * (appliedCoupon.discountValue / 100) 
      : appliedCoupon.discountValue)
    : 0;

  const total = Math.max(0, subtotal - discount);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm cursor-pointer" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-stone-950 border-l border-white/5 flex flex-col justify-between shadow-2xl">
          
          {/* Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-500" />
              <h2 className="text-base font-bold text-white uppercase tracking-wider">Your Gourmet Cart</h2>
              {tableNumber && (
                <span className="ml-2 text-[10px] font-mono bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {tableNumber} QR
                </span>
              )}
            </div>
            <button onClick={onClose} className="p-1.5 text-gray-500 hover:text-white rounded-xl bg-white/5 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cartItems.length === 0 ? (
              <div className="text-center py-24 space-y-4">
                <ShoppingBag className="w-12 h-12 text-gray-700 mx-auto" />
                <h3 className="text-sm font-bold text-white">Your cart is empty</h3>
                <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                  Head over to our delicious Signature Menu and add your favorite dishes to begin ordering!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl bg-stone-900 border border-white/5 flex justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-white">{item.name}</h4>
                      <p className="text-xs text-orange-500 font-mono font-bold mt-1">${item.price.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 px-2.5 py-1 bg-stone-950 border border-white/5 rounded-lg text-xs">
                        <button 
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="text-gray-400 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-white font-bold font-mono min-w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="text-gray-400 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button 
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1.5 text-red-500 hover:text-white hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}

                {tableNumber && (
                  <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-between text-xs text-purple-400 font-mono">
                    <span>Active Digital QR Session: {tableNumber}</span>
                    <button 
                      onClick={onResetTable}
                      className="text-[10px] uppercase font-bold text-white hover:text-orange-400"
                    >
                      Exit Session
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Checkout Actions */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-white/5 bg-[#080808]">
              
              {/* Coupon input */}
              <div className="mb-6 space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Enter WELCOME10, TASTY5..."
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-stone-900 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-orange-600/15 text-orange-400 hover:bg-orange-600 hover:text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Apply Code
                  </button>
                </div>
                {couponError && <p className="text-[10px] text-red-400 font-mono">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] text-green-400 font-mono">{couponSuccess}</p>}
              </div>

              {/* Payment selector */}
              <div className="mb-6">
                <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2 font-bold">Choose Payment Method</span>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'card', label: 'Card' },
                    { id: 'cash', label: 'Cash' },
                    { id: 'mpesa', label: 'M-Pesa' },
                    { id: 'paypal', label: 'PayPal' }
                  ].map((pay) => (
                    <button
                      key={pay.id}
                      onClick={() => setPaymentMethod(pay.id as any)}
                      className={`py-2 text-center text-xs font-mono rounded-lg border uppercase cursor-pointer transition-all ${
                        paymentMethod === pay.id
                          ? "bg-orange-600/10 border-orange-500 text-orange-400 font-bold"
                          : "bg-stone-900 border-white/5 text-gray-400 hover:text-white"
                      }`}
                    >
                      {pay.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Receipt subtotals */}
              <div className="space-y-1.5 border-t border-white/5 pt-4 mb-6 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal:</span>
                  <span className="font-mono">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-orange-400 font-semibold">
                    <span>Discount Coupon:</span>
                    <span className="font-mono">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-dashed border-white/10">
                  <span>Total Amount:</span>
                  <span className="font-mono text-orange-500">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Place Order CTA */}
              <button
                onClick={() => onPlaceOrder(paymentMethod, appliedCoupon?.code, tableNumber)}
                className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl tracking-wider uppercase transition-all shadow-xl shadow-orange-500/15 cursor-pointer flex items-center justify-center gap-2"
              >
                <CreditCard className="w-5 h-5" />
                <span>Place Order & Pay</span>
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
