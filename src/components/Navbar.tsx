import React from "react";
import { 
  UserRole, User 
} from "../types";
import { 
  ShoppingCart, Utensils, ChefHat, CreditCard, 
  Settings, User as UserIcon, Menu, X, LogIn, Sparkles 
} from "lucide-react";

interface NavbarProps {
  currentUser: User | null;
  onSelectTab: (tab: string) => void;
  activeTab: string;
  cartCount: number;
  onOpenCart: () => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  onChangeRole: (role: UserRole) => void;
}

export default function Navbar({
  currentUser,
  onSelectTab,
  activeTab,
  cartCount,
  onOpenCart,
  onLogout,
  onOpenAuth,
  onChangeRole
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const customerTabs = [
    { id: "home", label: "Home" },
    { id: "menu", label: "Menu" },
    { id: "loyalty", label: "Loyalty Rewards" },
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" }
  ];

  const handleTabClick = (tabId: string) => {
    onSelectTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0c0c0c]/95 border-b border-orange-500/10 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleTabClick("home")}>
            <img 
              src="/src/assets/images/tasty_bites_logo_1783786546882.jpg" 
              alt="Tasty Bites Logo" 
              className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-orange-500/10 border border-orange-500/20"
              referrerPolicy="no-referrer"
            />
            <div>
              <span className="text-xl font-black tracking-tight text-white font-sans">
                TASTY <span className="text-orange-500">BITES</span>
              </span>
              <p className="text-[10px] text-gray-400 font-mono tracking-wider">PREMIUM DINING</p>
            </div>
          </div>

          {/* Project Showcase Backlink Badge */}
          <div className="hidden lg:flex items-center">
            <button 
              onClick={() => handleTabClick("showcase")}
              className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-[11px] font-mono font-bold uppercase tracking-wider rounded-full shadow-lg shadow-orange-600/10 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-yellow-300 animate-spin" />
              <span>Project Cover Showcase</span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <ul className="flex items-center gap-6">
              {customerTabs.map((tab) => (
                <li key={tab.id}>
                  <button
                    onClick={() => handleTabClick(tab.id)}
                    className={`text-sm font-medium tracking-wide transition-colors duration-200 cursor-pointer ${
                      activeTab === tab.id
                        ? "text-orange-500 font-semibold"
                        : "text-gray-300 hover:text-orange-400"
                    }`}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>

            {/* Quick Role Switcher (For testing roles easily in development) */}
            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300">
              <span className="text-gray-500 font-mono">Role:</span>
              <select
                value={currentUser?.role || UserRole.CUSTOMER}
                onChange={(e) => onChangeRole(e.target.value as UserRole)}
                className="bg-transparent border-none text-orange-400 focus:outline-none font-semibold cursor-pointer"
              >
                <option value={UserRole.CUSTOMER} className="bg-stone-900">Customer</option>
                <option value={UserRole.KITCHEN} className="bg-stone-900">Kitchen (Chef)</option>
                <option value={UserRole.CASHIER} className="bg-stone-900">Cashier</option>
                <option value={UserRole.ADMIN} className="bg-stone-900">Admin</option>
                <option value={UserRole.STAFF} className="bg-stone-900">Staff</option>
              </select>
            </div>
          </div>

          {/* User actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* View dashboards based on role if logged in */}
            {currentUser && currentUser.role !== UserRole.CUSTOMER && (
              <button
                onClick={() => {
                  if (currentUser.role === UserRole.ADMIN) handleTabClick("admin");
                  if (currentUser.role === UserRole.KITCHEN) handleTabClick("kitchen");
                  if (currentUser.role === UserRole.CASHIER) handleTabClick("cashier");
                  if (currentUser.role === UserRole.STAFF) handleTabClick("staff");
                }}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600/10 hover:bg-orange-600/20 text-orange-400 border border-orange-500/20 text-xs font-semibold rounded-lg tracking-wider transition-all duration-200"
              >
                {currentUser.role === UserRole.KITCHEN && <ChefHat className="w-4 h-4" />}
                {currentUser.role === UserRole.CASHIER && <CreditCard className="w-4 h-4" />}
                {currentUser.role === UserRole.ADMIN && <Settings className="w-4 h-4" />}
                {currentUser.role === UserRole.STAFF && <UserIcon className="w-4 h-4" />}
                {currentUser.role.toUpperCase()} DASHBOARD
              </button>
            )}

            {/* Shopping Cart button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 bg-orange-600/10 hover:bg-orange-600/20 text-orange-500 border border-orange-500/20 rounded-xl cursor-pointer transition-all duration-200 group"
            >
              <ShoppingCart className="w-5 h-5 group-hover:scale-105 transition-transform" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-orange-600 border-2 border-stone-950 text-[10px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Loyalty points block */}
            {currentUser && currentUser.role === UserRole.CUSTOMER && (
              <button
                onClick={() => handleTabClick("loyalty")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 text-yellow-500 hover:text-yellow-400 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                title="View Loyalty Rewards"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                <span>{currentUser.points} pts</span>
              </button>
            )}

            {/* Auth / Profile details */}
            {currentUser ? (
              <div className="flex items-center gap-3 pl-2 border-l border-white/10">
                <div className="text-right">
                  <p className="text-xs font-medium text-white max-w-[100px] truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-gray-500 font-mono capitalize">{currentUser.role}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="text-xs text-gray-400 hover:text-white border border-white/10 hover:border-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 text-white text-xs font-semibold rounded-xl cursor-pointer transition-all duration-200"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex md:hidden items-center gap-3">
            <button
              onClick={onOpenCart}
              className="relative p-2 bg-orange-600/10 text-orange-500 border border-orange-500/20 rounded-xl"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-600 text-[9px] text-white rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-gray-300 hover:text-white bg-white/5 rounded-xl border border-white/10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0c0c0c] border-b border-orange-500/10 px-4 py-6 space-y-4 animate-fade-in">
          <ul className="space-y-3">
            <li>
              <button
                onClick={() => handleTabClick("showcase")}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md shadow-orange-600/15 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>Project Cover Showcase</span>
              </button>
            </li>
            {customerTabs.map((tab) => (
              <li key={tab.id}>
                <button
                  onClick={() => handleTabClick(tab.id)}
                  className={`w-full text-left py-2 px-3 rounded-lg text-sm transition-colors ${
                    activeTab === tab.id
                      ? "bg-orange-600/10 text-orange-500 font-semibold"
                      : "text-gray-300 hover:bg-white/5"
                  }`}
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="h-px bg-white/10 my-4" />

          {/* Role selector in mobile menu */}
          <div className="flex items-center justify-between px-3 py-2 bg-white/5 rounded-lg text-xs text-gray-300">
            <span className="font-mono text-gray-400">Testing Role:</span>
            <select
              value={currentUser?.role || UserRole.CUSTOMER}
              onChange={(e) => onChangeRole(e.target.value as UserRole)}
              className="bg-transparent text-orange-400 focus:outline-none font-semibold cursor-pointer"
            >
              <option value={UserRole.CUSTOMER} className="bg-stone-900">Customer</option>
              <option value={UserRole.KITCHEN} className="bg-stone-900">Kitchen</option>
              <option value={UserRole.CASHIER} className="bg-stone-900">Cashier</option>
              <option value={UserRole.ADMIN} className="bg-stone-900">Admin</option>
              <option value={UserRole.STAFF} className="bg-stone-900">Staff</option>
            </select>
          </div>

          <div className="space-y-3 pt-2">
            {currentUser && currentUser.role !== UserRole.CUSTOMER && (
              <button
                onClick={() => {
                  if (currentUser.role === UserRole.ADMIN) handleTabClick("admin");
                  if (currentUser.role === UserRole.KITCHEN) handleTabClick("kitchen");
                  if (currentUser.role === UserRole.CASHIER) handleTabClick("cashier");
                  if (currentUser.role === UserRole.STAFF) handleTabClick("staff");
                }}
                className="w-full text-center py-2.5 bg-orange-600/20 text-orange-400 border border-orange-500/20 text-xs font-semibold rounded-lg tracking-wider"
              >
                GO TO {currentUser.role.toUpperCase()} DASHBOARD
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <div>
                  <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                  <p className="text-[10px] text-gray-400 font-mono capitalize">{currentUser.role}</p>
                </div>
                <button
                  onClick={onLogout}
                  className="text-xs text-gray-400 hover:text-white px-3 py-1.5 bg-white/10 rounded-lg"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 bg-orange-600 text-white font-semibold text-sm rounded-lg"
              >
                Login to Account
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
