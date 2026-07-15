import React, { useState, useEffect } from "react";
import { Order, OrderStatus } from "../types";
import { ChefHat, Flame, CheckCircle, Clock, RefreshCw, AlertCircle } from "lucide-react";

export default function KitchenDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data);
    } catch (e) {
      console.error("Error fetching kitchen queue orders", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Refresh queue automatically every 15 seconds
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, currentStatus: OrderStatus) => {
    let nextStatus: OrderStatus;
    if (currentStatus === OrderStatus.RECEIVED) {
      nextStatus = OrderStatus.PREPARING;
    } else if (currentStatus === OrderStatus.PREPARING) {
      nextStatus = OrderStatus.READY;
    } else if (currentStatus === OrderStatus.READY) {
      nextStatus = OrderStatus.SERVED;
    } else {
      return; // Already served/completed
    }

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (e) {
      console.error("Error updating kitchen order status", e);
    }
  };

  // Filter kitchen active orders
  const activeOrders = orders.filter(
    (order) => order.status !== OrderStatus.SERVED && order.status !== OrderStatus.REFUNDED
  );

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-stone-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Header summary */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-stone-950 p-6 rounded-2xl border border-white/5 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-600/10 text-orange-500 rounded-xl">
              <ChefHat className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white font-sans uppercase tracking-tight">Chef Marcus's Kitchen Queue</h2>
              <p className="text-xs text-gray-400 font-mono">Live preparing grid • Auto-refreshes every 15s</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <span className="block text-2xl font-black text-orange-500 font-mono">
                {activeOrders.length}
              </span>
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">Active tickets</span>
            </div>
            <div className="text-center">
              <span className="block text-2xl font-black text-yellow-500 font-mono">
                {activeOrders.filter(o => o.status === OrderStatus.PREPARING).length}
              </span>
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider font-bold">In Flame</span>
            </div>
            <button
              onClick={fetchOrders}
              className="p-2.5 bg-orange-600/10 hover:bg-orange-600/20 text-orange-500 border border-orange-500/20 rounded-xl cursor-pointer transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Orders Grid */}
        {isLoading && orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-400 font-mono text-sm">Syncing with server order logs...</p>
          </div>
        ) : activeOrders.length === 0 ? (
          <div className="text-center py-20 bg-stone-950 rounded-2xl border border-dashed border-white/10">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">Kitchen Queue is Clear!</h3>
            <p className="text-gray-500 text-sm max-w-sm mx-auto">No outstanding culinary orders. Excellent job chef!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeOrders.map((order) => (
              <div 
                key={order.id}
                className={`rounded-2xl bg-stone-950 border overflow-hidden flex flex-col justify-between transition-all ${
                  order.status === OrderStatus.RECEIVED
                    ? "border-orange-500/30 ring-1 ring-orange-500/10"
                    : order.status === "Preparing"
                    ? "border-yellow-500/30 ring-1 ring-yellow-500/10 animate-pulse"
                    : "border-green-500/30 ring-1 ring-green-500/10"
                }`}
              >
                
                {/* Header card info */}
                <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                  <div>
                    <span className="text-xs font-mono text-orange-400 font-bold uppercase tracking-wider">{order.id}</span>
                    <h3 className="text-sm font-bold text-white truncate max-w-[150px]">{order.customerName}</h3>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full border uppercase ${
                      order.status === OrderStatus.RECEIVED
                        ? "bg-orange-500/10 border-orange-500/20 text-orange-400"
                        : order.status === "Preparing"
                        ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
                        : "bg-green-500/10 border-green-500/20 text-green-400"
                    }`}>
                      {order.status}
                    </span>
                    {order.tableNumber && (
                      <p className="text-[10px] text-gray-500 font-mono mt-1">{order.tableNumber}</p>
                    )}
                  </div>
                </div>

                {/* Items list */}
                <div className="p-5 flex-1">
                  <span className="block text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2">Order Recipes</span>
                  <ul className="space-y-2">
                    {order.items.map((item, index) => (
                      <li key={index} className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl text-sm border border-white/5">
                        <span className="font-semibold text-white">{item.name}</span>
                        <span className="text-orange-500 font-mono font-bold">×{item.quantity}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {order.isQrOrder && (
                    <div className="mt-4 px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-lg flex items-center gap-1.5 text-[10px] text-purple-400 font-mono uppercase tracking-wider">
                      <Flame className="w-3.5 h-3.5" />
                      <span>Direct QR Code Order</span>
                    </div>
                  )}
                </div>

                {/* Controls footer */}
                <div className="p-5 bg-white/[0.01] border-t border-white/5">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5 text-orange-500" />
                      <span>Ordered {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <span className="text-xs text-gray-400 font-mono capitalize">Pay: {order.paymentMethod}</span>
                  </div>

                  <button
                    onClick={() => handleUpdateStatus(order.id, order.status)}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      order.status === OrderStatus.RECEIVED
                        ? "bg-orange-600 hover:bg-orange-500 text-white"
                        : order.status === OrderStatus.PREPARING
                        ? "bg-yellow-500 hover:bg-yellow-400 text-black"
                        : order.status === OrderStatus.READY
                        ? "bg-green-600 hover:bg-green-500 text-white"
                        : "bg-stone-800 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    {order.status === OrderStatus.RECEIVED && (
                      <>
                        <Flame className="w-4 h-4" />
                        <span>Start Preparing</span>
                      </>
                    )}
                    {order.status === OrderStatus.PREPARING && (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Mark As Ready</span>
                      </>
                    )}
                    {order.status === OrderStatus.READY && (
                      <>
                        <CheckCircle className="w-4 h-4 text-white fill-green-700" />
                        <span>Dispatch to Guest</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
