import React, { useState, useEffect } from "react";
import { Order, OrderStatus, Coupon } from "../types";
import { CreditCard, DollarSign, Receipt, RefreshCw, Undo2, CheckCircle, Percent, Printer } from "lucide-react";

export default function CashierPanel() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selected Order for Receipts
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Discount adjustment
  const [discountCode, setDiscountCode] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const fetchCashierData = async () => {
    try {
      setIsLoading(true);
      const [ordersRes, couponsRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/coupons")
      ]);
      const ordersData = await ordersRes.json();
      const couponsData = await couponsRes.json();
      
      setOrders(ordersData);
      setCoupons(couponsData);
    } catch (e) {
      console.error("Error syncing cashier panel logs", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCashierData();
  }, []);

  const handleProcessPayment = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "paid" })
      });
      if (res.ok) {
        fetchCashierData();
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(prev => prev ? { ...prev, paymentStatus: "paid" } : null);
        }
      }
    } catch (e) {
      console.error("Error processing cashier payment", e);
    }
  };

  const handleRefundOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          status: OrderStatus.REFUNDED,
          paymentStatus: "refunded"
        })
      });
      if (res.ok) {
        fetchCashierData();
        setSelectedOrder(null);
      }
    } catch (e) {
      console.error("Error refunding cashier order", e);
    }
  };

  const handleApplyCoupon = async () => {
    if (!selectedOrder) return;
    setCouponError("");
    setCouponSuccess("");

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: discountCode,
          orderValue: selectedOrder.subtotal
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Failed to validate coupon");
        return;
      }

      const coupon = data.coupon;
      let calculatedDiscount = 0;
      if (coupon.discountType === "percentage") {
        calculatedDiscount = selectedOrder.subtotal * (coupon.discountValue / 100);
      } else {
        calculatedDiscount = coupon.discountValue;
      }

      const newTotal = Math.max(0, selectedOrder.subtotal - calculatedDiscount);

      // Save coupon calculation directly to server
      const updateRes = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discount: Number(calculatedDiscount.toFixed(2)),
          total: Number(newTotal.toFixed(2))
        })
      });

      if (updateRes.ok) {
        setCouponSuccess(`Coupon ${coupon.code} applied! Discounted $${calculatedDiscount.toFixed(2)}`);
        setDiscountCode("");
        fetchCashierData();
        // Update local receipts state
        setSelectedOrder(prev => prev ? { 
          ...prev, 
          discount: Number(calculatedDiscount.toFixed(2)), 
          total: Number(newTotal.toFixed(2)) 
        } : null);
      }
    } catch (e) {
      setCouponError("Network error validating coupon code");
    }
  };

  // Calculations for cashier drawer statistics
  const dailyTotalCollected = orders
    .filter(o => o.paymentStatus === "paid" && o.status !== OrderStatus.REFUNDED)
    .reduce((sum, o) => sum + o.total, 0);

  const totalRefunded = orders
    .filter(o => o.paymentStatus === "refunded")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-stone-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Cash drawer banner indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-mono uppercase tracking-wider">Cash Drawer Revenue</span>
              <h2 className="text-3xl font-black text-green-500 font-mono mt-1">${dailyTotalCollected.toFixed(2)}</h2>
            </div>
            <div className="p-4 bg-green-500/10 text-green-500 rounded-xl">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-mono uppercase tracking-wider font-bold">Processed Receipts</span>
              <h2 className="text-3xl font-black text-white font-mono mt-1">
                {orders.filter(o => o.paymentStatus === "paid").length}
              </h2>
            </div>
            <div className="p-4 bg-orange-600/10 text-orange-500 rounded-xl">
              <Receipt className="w-6 h-6" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-xs font-mono uppercase tracking-wider font-bold">Total Refunded Out</span>
              <h2 className="text-3xl font-black text-red-500 font-mono mt-1">${totalRefunded.toFixed(2)}</h2>
            </div>
            <div className="p-4 bg-red-500/10 text-red-500 rounded-xl">
              <Undo2 className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Cashier Layout splitting register list & active invoice detail */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Incoming Orders / Active Register logs */}
          <div className="lg:col-span-2">
            <div className="bg-stone-950 rounded-2xl border border-white/5 p-6 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-white">Guest Sales Register</h3>
                <button
                  onClick={fetchCashierData}
                  className="p-2 bg-orange-600/10 text-orange-500 border border-orange-500/20 rounded-xl"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mb-3" />
                  <p className="text-gray-500 font-mono text-xs">Syncing registers...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-400">
                    <thead className="text-xs font-mono text-gray-500 uppercase tracking-wider border-b border-white/5">
                      <tr>
                        <th className="py-3 px-4">Invoice ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4 text-center">Payment</th>
                        <th className="py-3 px-4 text-center">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-white/[0.01]">
                          <td className="py-3.5 px-4 font-mono font-bold text-white text-xs">{order.id}</td>
                          <td className="py-3.5 px-4">
                            <p className="text-white font-medium text-xs">{order.customerName}</p>
                            <span className="text-[10px] text-gray-500 font-mono">{order.tableNumber || "Delivery"}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="text-[10px] font-semibold">{order.status}</span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-white font-bold">${order.total.toFixed(2)}</td>
                          <td className="py-3.5 px-4 text-center">
                            {order.paymentStatus === "pending" ? (
                              <button
                                onClick={() => handleProcessPayment(order.id)}
                                className="px-2.5 py-1 bg-yellow-500 text-black text-[10px] font-bold rounded-lg cursor-pointer"
                              >
                                Pay Cash
                              </button>
                            ) : (
                              <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                order.paymentStatus === "paid" 
                                  ? "bg-green-500/10 border border-green-500/20 text-green-400" 
                                  : "bg-red-500/10 border border-red-500/20 text-red-400"
                              }`}>
                                {order.paymentStatus}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => setSelectedOrder(order)}
                              className="p-1.5 bg-orange-600/15 hover:bg-orange-600 text-orange-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Clean Receipt / Billing Invoice generator column */}
          <div>
            <div className="bg-stone-950 rounded-2xl border border-white/5 p-6 shadow-xl sticky top-24">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-1.5">
                <Receipt className="w-5 h-5 text-orange-500" />
                <span>Invoice Register</span>
              </h3>

              {selectedOrder ? (
                <div>
                  {/* Visual Receipt Paper Card layout */}
                  <div className="bg-white text-black p-5 rounded-xl font-mono text-xs shadow-lg space-y-4">
                    <div className="text-center border-b border-stone-300 pb-3">
                      <h4 className="font-bold text-sm tracking-wide uppercase">TASTY BITES RESTAURANT</h4>
                      <p className="text-[10px] text-gray-500">GALANA PLAZA, KILIMANI, NAIROBI, KENYA</p>
                      <p className="text-[10px] text-gray-500">PHONE: +254 700 123 456</p>
                    </div>

                    <div className="space-y-1">
                      <p><strong>INVOICE:</strong> {selectedOrder.id}</p>
                      <p><strong>DATE:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                      <p><strong>CUSTOMER:</strong> {selectedOrder.customerName}</p>
                      {selectedOrder.tableNumber && <p><strong>TABLE:</strong> {selectedOrder.tableNumber}</p>}
                    </div>

                    <div className="border-t border-b border-dashed border-stone-300 py-2">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-stone-200">
                            <th className="pb-1">Item</th>
                            <th className="pb-1 text-center">Qty</th>
                            <th className="pb-1 text-right">Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedOrder.items.map((item, index) => (
                            <tr key={index}>
                              <td className="py-1 truncate max-w-[120px]">{item.name}</td>
                              <td className="py-1 text-center">{item.quantity}</td>
                              <td className="py-1 text-right">${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="text-right space-y-1 pt-1">
                      <p>Subtotal: ${selectedOrder.subtotal.toFixed(2)}</p>
                      {selectedOrder.discount > 0 && (
                        <p className="text-orange-600 font-bold">Discount: -${selectedOrder.discount.toFixed(2)}</p>
                      )}
                      <p className="text-sm font-bold border-t border-stone-300 pt-1">TOTAL: ${selectedOrder.total.toFixed(2)}</p>
                    </div>

                    <div className="text-center border-t border-stone-200 pt-3">
                      <p className="text-[10px] font-bold uppercase">PAY METHOD: {selectedOrder.paymentMethod}</p>
                      <p className="text-[10px] text-green-600 font-bold uppercase mt-1">STATUS: {selectedOrder.paymentStatus}</p>
                      <p className="text-[9px] text-gray-400 mt-2">THANK YOU FOR YOUR PATRONAGE!</p>
                    </div>
                  </div>

                  {/* Actions for Billing */}
                  <div className="mt-6 space-y-3">
                    
                    {/* Apply coupon block */}
                    {selectedOrder.paymentStatus === "pending" && (
                      <div className="p-3 bg-white/5 border border-white/10 rounded-xl space-y-2">
                        <span className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider font-bold">Apply Coupon Code</span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="WELCOME10"
                            value={discountCode}
                            onChange={(e) => setDiscountCode(e.target.value)}
                            className="flex-1 bg-stone-900 text-white border border-white/10 rounded-lg text-xs px-2 py-1.5 focus:outline-none"
                          />
                          <button
                            onClick={handleApplyCoupon}
                            className="px-3 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Percent className="w-3 h-3" />
                            <span>Apply</span>
                          </button>
                        </div>
                        {couponError && <p className="text-[10px] text-red-400 font-mono">{couponError}</p>}
                        {couponSuccess && <p className="text-[10px] text-green-400 font-mono">{couponSuccess}</p>}
                      </div>
                    )}

                    {/* Cashier Payment Confirmations */}
                    <div className="flex gap-2">
                      {selectedOrder.paymentStatus === "pending" && (
                        <button
                          onClick={() => handleProcessPayment(selectedOrder.id)}
                          className="flex-1 py-2.5 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Complete Pay</span>
                        </button>
                      )}

                      {selectedOrder.paymentStatus === "paid" && (
                        <button
                          onClick={() => handleRefundOrder(selectedOrder.id)}
                          className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Undo2 className="w-4 h-4" />
                          <span>Refund Payment</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-16 bg-white/[0.01] border border-dashed border-white/10 rounded-xl">
                  <Printer className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Select an active order receipt to begin invoicing checkout operations.</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
