import React, { useState } from "react";
import { QrCode, Smartphone, Sparkles, CheckCircle } from "lucide-react";

interface QrMenuScannerProps {
  onScanTable: (tableNumber: string) => void;
}

export default function QrMenuScanner({ onScanTable }: QrMenuScannerProps) {
  const [selectedTable, setSelectedTable] = useState("Table 1");
  const [scanned, setScanned] = useState(false);

  const handleScanSimulation = () => {
    setScanned(true);
    setTimeout(() => {
      setScanned(false);
      onScanTable(selectedTable);
    }, 1500);
  };

  return (
    <div className="bg-stone-950 p-6 sm:p-8 rounded-2xl border border-white/5 shadow-2xl max-w-xl mx-auto text-center relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-orange-600/10 rounded-full filter blur-3xl" />
      
      <div className="relative z-10 space-y-6">
        <div className="w-16 h-16 bg-orange-500/10 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-2 border border-orange-500/20">
          <QrCode className="w-8 h-8 animate-pulse" />
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-black text-white font-sans uppercase tracking-tight">QR Code Dining Scanner</h3>
          <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
            Scan the unique QR code on your dining table to view our digital menu, customize your order, and complete payment directly from your smartphone.
          </p>
        </div>

        {scanned ? (
          <div className="py-8 space-y-3">
            <Smartphone className="w-12 h-12 text-orange-500 mx-auto animate-bounce" />
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider animate-pulse">Scanning QR Table Code...</h4>
            <p className="text-xs text-gray-500 font-mono">Redirecting to localized digital table ordering portal</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
              <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Select Table QR Code</span>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="bg-stone-900 text-orange-400 text-sm font-bold py-1.5 px-3 rounded-lg border border-white/10 focus:outline-none focus:border-orange-500 cursor-pointer"
              >
                <option value="Table 1">Table 1 (2 Seats)</option>
                <option value="Table 2">Table 2 (2 Seats)</option>
                <option value="Table 3">Table 3 (4 Seats)</option>
                <option value="Table 4">Table 4 (4 Seats)</option>
                <option value="Table 5">Table 5 (6 Seats)</option>
                <option value="Table 6">Table 6 (8 Seats)</option>
              </select>
            </div>

            <button
              onClick={handleScanSimulation}
              className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl tracking-wider uppercase transition-all shadow-lg shadow-orange-500/15 cursor-pointer"
            >
              Simulate QR Scan
            </button>
          </div>
        )}

        <div className="h-px bg-white/5 my-4" />
        
        <p className="text-[10px] text-gray-500 font-mono flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-orange-500" />
          <span>Real-time table localization & instant kitchen routing active</span>
        </p>
      </div>
    </div>
  );
}
