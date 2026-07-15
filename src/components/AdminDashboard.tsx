import React, { useState, useEffect } from "react";
import { MenuItem, InventoryItem } from "../types";
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from "recharts";
import { 
  Plus, Edit2, Trash2, Box, AlertTriangle, RefreshCw, 
  TrendingUp, LayoutGrid, ClipboardList, CheckSquare 
} from "lucide-react";

const COLORS = ["#f97316", "#eab308", "#10b981", "#3b82f6", "#a855f7", "#ec4899"];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"analytics" | "menu" | "inventory">("analytics");
  const [analytics, setAnalytics] = useState<any>(null);
  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Menu Form states
  const [menuFormOpen, setMenuFormOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Burgers");
  const [description, setDescription] = useState("");
  const [prepTime, setPrepTime] = useState("10");

  // Restock Form states
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [restockAmount, setRestockAmount] = useState("50");

  const syncData = async () => {
    try {
      setIsLoading(true);
      const [analyticsRes, menuRes, invRes] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/menu"),
        fetch("/api/inventory")
      ]);

      const analyticsData = await analyticsRes.json();
      const menuData = await menuRes.json();
      const invData = await invRes.json();

      setAnalytics(analyticsData);
      setMenuList(menuData);
      setInventory(invData);
    } catch (e) {
      console.error("Error loading administrative data", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    syncData();
  }, []);

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    try {
      const url = editingMenuItem ? `/api/menu/${editingMenuItem.id}` : "/api/menu";
      const method = editingMenuItem ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: Number(price),
          category,
          description,
          preparationTime: Number(prepTime)
        })
      });

      if (res.ok) {
        setMenuFormOpen(false);
        setEditingMenuItem(null);
        setName("");
        setPrice("");
        setDescription("");
        syncData();
      }
    } catch (e) {
      console.error("Error saving menu item", e);
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
      if (res.ok) {
        syncData();
      }
    } catch (e) {
      console.error("Error deleting menu item", e);
    }
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockItem || !restockAmount) return;

    try {
      const res = await fetch(`/api/inventory/${restockItem.id}/restock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Number(restockAmount) })
      });

      if (res.ok) {
        setRestockItem(null);
        syncData();
      }
    } catch (e) {
      console.error("Error restocking inventory", e);
    }
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-stone-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Admin Section Tabs Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 bg-stone-950 p-6 rounded-2xl border border-white/5 shadow-xl">
          <div className="flex items-center gap-3">
            <LayoutGrid className="w-8 h-8 text-orange-500" />
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">Admin Backoffice Panel</h2>
              <p className="text-xs text-gray-400 font-mono">Manage dishes, stock levels, suppliers, and view sales charts</p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                activeTab === "analytics"
                  ? "bg-orange-600 text-white font-bold"
                  : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
              }`}
            >
              Analytics Charts
            </button>
            <button
              onClick={() => setActiveTab("menu")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                activeTab === "menu"
                  ? "bg-orange-600 text-white font-bold"
                  : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
              }`}
            >
              Menu Manager
            </button>
            <button
              onClick={() => setActiveTab("inventory")}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                activeTab === "inventory"
                  ? "bg-orange-600 text-white font-bold"
                  : "bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white"
              }`}
            >
              Stock & Supplier
            </button>
            <button
              onClick={syncData}
              className="p-2.5 bg-orange-600/10 text-orange-500 border border-orange-500/20 rounded-xl"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Loading logs */}
        {isLoading && !analytics ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw className="w-10 h-10 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-400 font-mono text-sm">Synthesizing backend statistics...</p>
          </div>
        ) : (
          <div>
            {/* Tab 1: Analytics Dashboards */}
            {activeTab === "analytics" && analytics && (
              <div className="space-y-8">
                {/* Visual stats blocks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 text-[10px] font-mono uppercase tracking-wider font-bold">Total Sales Collected</span>
                      <h3 className="text-2xl font-black text-white font-mono mt-1">${analytics.summary.totalRevenue.toFixed(2)}</h3>
                    </div>
                    <div className="p-3 bg-green-500/10 text-green-500 rounded-xl">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 text-[10px] font-mono uppercase tracking-wider font-bold">Invoiced Receipts</span>
                      <h3 className="text-2xl font-black text-white font-mono mt-1">{analytics.summary.totalOrders}</h3>
                    </div>
                    <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 text-[10px] font-mono uppercase tracking-wider font-bold">Cooking Queue Waitlist</span>
                      <h3 className="text-2xl font-black text-white font-mono mt-1">{analytics.summary.pendingOrders}</h3>
                    </div>
                    <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-xl">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 text-[10px] font-mono uppercase tracking-wider font-bold font-bold">Low-Stock Warnings</span>
                      <h3 className="text-2xl font-black text-red-500 font-mono mt-1">{analytics.summary.lowStockAlerts}</h3>
                    </div>
                    <div className="p-3 bg-red-500/10 text-red-500 rounded-xl">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Recharts Graphical Visuals */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Sales & Revenue Trend */}
                  <div className="bg-stone-950 p-6 rounded-2xl border border-white/5">
                    <h3 className="text-sm font-semibold text-gray-300 font-mono uppercase tracking-wider mb-6">Daily Sales Trend</h3>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.dailyAnalytics}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                          <XAxis dataKey="date" stroke="#737373" style={{ fontSize: '10px' }} />
                          <YAxis stroke="#737373" style={{ fontSize: '10px' }} />
                          <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', color: '#fff' }} />
                          <Area type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Most popular dishes */}
                  <div className="bg-stone-950 p-6 rounded-2xl border border-white/5">
                    <h3 className="text-sm font-semibold text-gray-300 font-mono uppercase tracking-wider mb-6">Popular Menu Items</h3>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.itemPopularity}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                          <XAxis dataKey="name" stroke="#737373" style={{ fontSize: '9px' }} />
                          <YAxis stroke="#737373" style={{ fontSize: '10px' }} />
                          <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', color: '#fff' }} />
                          <Bar dataKey="sales" name="Dishes Sold" fill="#f97316" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Categories Distribution */}
                  <div className="bg-stone-950 p-6 rounded-2xl border border-white/5">
                    <h3 className="text-sm font-semibold text-gray-300 font-mono uppercase tracking-wider mb-6">Dishes Sold By Category</h3>
                    <div className="h-80 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.categorySales}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {analytics.categorySales.map((entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#262626', color: '#fff' }} />
                          <Legend wrapperStyle={{ fontSize: '10px' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Low Stock Alerts & Quick Orders Checklist */}
                  <div className="bg-stone-950 p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-300 font-mono uppercase tracking-wider mb-4">Stock Alerts Checklist</h3>
                      <div className="space-y-3">
                        {inventory.map(item => (
                          <div key={item.id} className="flex justify-between items-center p-3 rounded-xl bg-stone-900 border border-white/5">
                            <div>
                              <p className="text-sm font-bold text-white">{item.name}</p>
                              <p className="text-[10px] text-gray-500 font-mono">Supplier: {item.supplierName}</p>
                            </div>
                            <div className="text-right">
                              <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                                item.stock <= item.minStock 
                                  ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                                  : "bg-green-500/10 text-green-400 border border-green-500/20"
                              }`}>
                                {item.stock} {item.unit} (Min: {item.minStock})
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Menu Management */}
            {activeTab === "menu" && (
              <div className="bg-stone-950 p-6 rounded-2xl border border-white/5">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-white">Interactive Dishes Catalog</h3>
                  <button
                    onClick={() => {
                      setEditingMenuItem(null);
                      setName("");
                      setPrice("");
                      setCategory("Burgers");
                      setDescription("");
                      setPrepTime("10");
                      setMenuFormOpen(true);
                    }}
                    className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Dish</span>
                  </button>
                </div>

                {/* Form dialog box modal overlay */}
                {menuFormOpen && (
                  <form onSubmit={handleSaveMenuItem} className="mb-8 p-5 bg-stone-900 rounded-2xl border border-white/10 space-y-4">
                    <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                      {editingMenuItem ? "Edit Menu Recipe" : "Add Gourmet Recipe"}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 font-bold">Dish Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 font-bold">Price ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 font-bold">Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none cursor-pointer"
                        >
                          <option value="Burgers">Burgers</option>
                          <option value="Pizzas">Pizzas</option>
                          <option value="Pasta">Pasta</option>
                          <option value="Sides">Sides</option>
                          <option value="Desserts">Desserts</option>
                          <option value="Beverages">Beverages</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 font-bold">Description</label>
                        <input
                          type="text"
                          required
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 font-bold">Prep Time (mins)</label>
                        <input
                          type="number"
                          required
                          value={prepTime}
                          onChange={(e) => setPrepTime(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setMenuFormOpen(false)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold"
                      >
                        Save Recipe
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-400">
                    <thead className="text-xs font-mono text-gray-500 uppercase tracking-wider border-b border-white/5">
                      <tr>
                        <th className="py-3 px-4">Dish</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-center">Prep Time</th>
                        <th className="py-3 px-4 text-center">Sales</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {menuList.map((item) => (
                        <tr key={item.id} className="hover:bg-white/[0.01]">
                          <td className="py-3.5 px-4 font-bold text-white text-xs">{item.name}</td>
                          <td className="py-3.5 px-4 text-xs font-mono">{item.category}</td>
                          <td className="py-3.5 px-4 text-right text-white font-mono font-bold">${item.price.toFixed(2)}</td>
                          <td className="py-3.5 px-4 text-center text-xs font-mono">{item.preparationTime} min</td>
                          <td className="py-3.5 px-4 text-center text-xs font-mono">{item.salesCount || 0} sold</td>
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex justify-center gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingMenuItem(item);
                                  setName(item.name);
                                  setPrice(item.price.toString());
                                  setCategory(item.category);
                                  setDescription(item.description);
                                  setPrepTime(item.preparationTime.toString());
                                  setMenuFormOpen(true);
                                }}
                                className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteMenuItem(item.id)}
                                className="p-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Inventory and Stock Management */}
            {activeTab === "inventory" && (
              <div className="bg-stone-950 p-6 rounded-2xl border border-white/5">
                <h3 className="text-lg font-bold text-white mb-6">Master Ingredients Inventory</h3>

                {/* Restock form dialog */}
                {restockItem && (
                  <form onSubmit={handleRestockSubmit} className="mb-8 p-5 bg-stone-900 rounded-2xl border border-white/10 space-y-4">
                    <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                      Restock Component: <span className="text-orange-500">{restockItem.name}</span>
                    </h4>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1 font-bold">Restock Volume ({restockItem.unit})</label>
                        <input
                          type="number"
                          required
                          value={restockAmount}
                          onChange={(e) => setRestockAmount(e.target.value)}
                          className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none"
                        />
                      </div>
                      <div className="pt-5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setRestockItem(null)}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                        >
                          Fill Stock
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-gray-400">
                    <thead className="text-xs font-mono text-gray-500 uppercase tracking-wider border-b border-white/5">
                      <tr>
                        <th className="py-3 px-4">Ingredient ID</th>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Available Stock</th>
                        <th className="py-3 px-4">Min. Threshold</th>
                        <th className="py-3 px-4">Supplier & Mail</th>
                        <th className="py-3 px-4 text-center">Restock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {inventory.map((item) => (
                        <tr key={item.id} className="hover:bg-white/[0.01]">
                          <td className="py-3.5 px-4 font-mono font-bold text-xs">{item.id}</td>
                          <td className="py-3.5 px-4 font-bold text-white text-xs">{item.name}</td>
                          <td className="py-3.5 px-4 font-mono">
                            <span className={item.stock <= item.minStock ? "text-red-500 font-bold" : "text-white"}>
                              {item.stock} {item.unit}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs">{item.minStock} {item.unit}</td>
                          <td className="py-3.5 px-4">
                            <p className="text-white text-xs">{item.supplierName}</p>
                            <span className="text-[10px] text-gray-500 font-mono">{item.supplierContact}</span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              onClick={() => {
                                setRestockItem(item);
                                setRestockAmount("50");
                              }}
                              className="px-2.5 py-1 bg-orange-600 hover:bg-orange-500 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 mx-auto"
                            >
                              <Box className="w-3.5 h-3.5" />
                              <span>Restock</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
}
