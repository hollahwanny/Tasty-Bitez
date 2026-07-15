import React from "react";
import { motion } from "motion/react";
import { 
  Sparkles, ArrowRight, Code, Terminal, Database, 
  Layers, Smartphone, HelpCircle, Heart, User 
} from "lucide-react";

interface ProjectCoverProps {
  onEnter: () => void;
}

export default function ProjectCover({ onEnter }: ProjectCoverProps) {
  return (
    <div className="bg-[#0a0a0a] min-h-screen text-white font-sans overflow-x-hidden selection:bg-orange-500 selection:text-white">
      {/* Upper ambient glows */}
      <div className="absolute top-0 left-1/4 w-[40rem] h-[40rem] bg-orange-600/10 rounded-full filter blur-[150px] -translate-y-1/2 pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[30rem] h-[30rem] bg-amber-600/5 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 relative z-10">
        
        {/* Header Branding */}
        <header className="flex justify-between items-center border-b border-white/5 pb-6 mb-12">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold">T</div>
            <span className="text-xl font-bold text-white tracking-tight">Tasty <span className="text-orange-500">Bites</span></span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-gray-500 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span>Interactive Portfolio Showcase</span>
          </div>
        </header>

        {/* Hero split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left: Text, Badges, Features list */}
          <div className="lg:col-span-7 space-y-8">
            
            <div className="space-y-4">
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-mono font-bold tracking-wide uppercase"
              >
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                <span>Featured on LinkedIn</span>
              </motion.div>

              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight"
              >
                Tasty Bites <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-500 to-yellow-500">
                  Restaurant OS
                </span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-gray-400 text-base sm:text-lg max-w-xl leading-relaxed"
              >
                A high-fidelity full-stack restaurant operating system built with React, Express, and Gemini AI. Includes table QR code simulation, real-time kitchen screens, and intelligent meal planning.
              </motion.p>
            </div>

            {/* Author Badge */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="flex items-center gap-3 bg-white/5 border border-white/5 p-3 rounded-xl max-w-sm"
            >
              <div className="w-10 h-10 rounded-full bg-orange-600/20 flex items-center justify-center text-orange-400">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-gray-500">Developed By</p>
                <p className="text-sm font-bold text-white">Blessing (healerblessing@gmail.com)</p>
              </div>
            </motion.div>

            {/* Feature Highlights Grid */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className="p-4 rounded-xl bg-stone-900/60 border border-white/5 space-y-1 hover:border-orange-500/20 transition-all">
                <div className="flex items-center gap-2 text-orange-400">
                  <Smartphone className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase font-bold tracking-wider">Digital QR Menu</span>
                </div>
                <p className="text-xs text-gray-400">Simulate scanning a specific restaurant table QR to place instant kitchen orders.</p>
              </div>

              <div className="p-4 rounded-xl bg-stone-900/60 border border-white/5 space-y-1 hover:border-orange-500/20 transition-all">
                <div className="flex items-center gap-2 text-orange-400">
                  <Terminal className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase font-bold tracking-wider">Kitchen & Cashier POS</span>
                </div>
                <p className="text-xs text-gray-400">Real-time status panels for kitchen staff, cashier checkout, and inventory tracking.</p>
              </div>

              <div className="p-4 rounded-xl bg-stone-900/60 border border-white/5 space-y-1 hover:border-orange-500/20 transition-all">
                <div className="flex items-center gap-2 text-orange-400">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase font-bold tracking-wider">Gemini AI Assistant</span>
                </div>
                <p className="text-xs text-gray-400">Recommends custom food combinations based on previous customer orders and dietary habits.</p>
              </div>

              <div className="p-4 rounded-xl bg-stone-900/60 border border-white/5 space-y-1 hover:border-orange-500/20 transition-all">
                <div className="flex items-center gap-2 text-orange-400">
                  <Database className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase font-bold tracking-wider">Analytics & Stock</span>
                </div>
                <p className="text-xs text-gray-400">Interactive charts displaying daily revenue, item popularity, and automatic ingredient deduction.</p>
              </div>
            </motion.div>

            {/* CTA Button and Stack */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4"
            >
              <button
                onClick={onEnter}
                className="group px-8 py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold text-lg rounded-xl flex items-center justify-center gap-3 transition-all duration-200 shadow-xl shadow-orange-600/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <span>View Live Application</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="flex items-center justify-center gap-3 px-4 py-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-[11px] font-mono text-gray-500 uppercase tracking-widest">Stack:</span>
                <div className="flex gap-2">
                  <span className="text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/10 px-2 py-0.5 rounded">React</span>
                  <span className="text-[10px] font-mono bg-orange-500/10 text-orange-400 border border-orange-500/10 px-2 py-0.5 rounded">Express</span>
                  <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/10 px-2 py-0.5 rounded">Gemini AI</span>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Right: Immersive graphic / Mockup layout */}
          <div className="lg:col-span-5 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="relative rounded-2xl overflow-hidden border border-white/10 bg-stone-950 p-3 shadow-2xl shadow-orange-500/5 group"
            >
              {/* Image Frame */}
              <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-stone-900 border border-white/5">
                <img 
                  src="/src/assets/images/restaurant_cover_mockup_1784101373280.jpg" 
                  alt="Tasty Bites Mockup Showcase"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                
                {/* Embedded dynamic indicators to make it feel premium */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-[10px] font-mono">
                  <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/5 text-gray-300">
                    POS system mockup screenshot
                  </span>
                  <span className="bg-orange-600/80 text-white font-bold px-2.5 py-1 rounded-md">
                    Full Stack App
                  </span>
                </div>
              </div>

              {/* Decorative detail lines */}
              <div className="mt-4 p-4 bg-stone-900/40 rounded-xl space-y-2 text-xs text-gray-400">
                <div className="flex justify-between font-mono border-b border-white/5 pb-1.5">
                  <span>Repository Platform</span>
                  <span className="text-white">GitHub Ready</span>
                </div>
                <div className="flex justify-between font-mono border-b border-white/5 pb-1.5">
                  <span>Interactive Roles</span>
                  <span className="text-white">Customer, Kitchen, Cashier, Admin</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Live Sandbox Url</span>
                  <span className="text-orange-400 font-bold">Tasty Bites Demo</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Footer section inside Cover */}
        <footer className="mt-20 pt-8 border-t border-white/5 text-center text-xs text-gray-600 font-mono">
          <p>Created as a LinkedIn portfolio project to demonstrate professional modern full-stack web development. Click the button above to launch and test any role.</p>
        </footer>

      </div>
    </div>
  );
}
