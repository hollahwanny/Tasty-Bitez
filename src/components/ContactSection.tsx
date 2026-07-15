import React, { useState, useEffect } from "react";
import { TableItem, User } from "../types";
import { Calendar, Users, Clock, Compass, Mail, Phone, MapPin, CheckCircle, RefreshCw } from "lucide-react";

interface ContactSectionProps {
  currentUser: User | null;
  onOpenAuth: () => void;
}

export default function ContactSection({ currentUser, onOpenAuth }: ContactSectionProps) {
  const [tables, setTables] = useState<TableItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("18:00");
  const [guests, setGuests] = useState(2);
  const [selectedTable, setSelectedTable] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState(currentUser?.name || "");

  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchTables = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/tables");
      const data = await res.json();
      setTables(data);
    } catch (e) {
      console.error("Error fetching tables", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
    }
  }, [currentUser]);

  const handleBookTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!selectedTable) {
      setErrorMessage("Please select a dining table.");
      return;
    }

    if (!phone) {
      setErrorMessage("Please enter a contact phone number.");
      return;
    }

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name || "Guest",
          customerId: currentUser?.id,
          customerPhone: phone,
          date,
          time,
          guests,
          tableNumber: selectedTable
        })
      });

      if (res.ok) {
        setBookingSuccess(true);
        setSelectedTable("");
        setPhone("");
        fetchTables(); // reload table availability status
      } else {
        setErrorMessage("Booking failed. Please try again.");
      }
    } catch (e) {
      console.error("Error booking table", e);
      setErrorMessage("Network error occurred.");
    }
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-stone-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* Contact Info Header cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-start gap-4">
            <div className="p-3 bg-orange-600/10 text-orange-500 rounded-xl">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-gray-400 text-xs font-mono uppercase tracking-wider mb-1">Email us</h4>
              <p className="text-white font-bold text-sm">hello@tastybites.co.ke</p>
              <p className="text-[11px] text-gray-500 font-mono mt-1">We reply within 2 hours</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-start gap-4">
            <div className="p-3 bg-orange-600/10 text-orange-500 rounded-xl">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-gray-400 text-xs font-mono uppercase tracking-wider mb-1">Call Booking Desk</h4>
              <p className="text-white font-bold text-sm">+254 700 123 456</p>
              <p className="text-[11px] text-gray-500 font-mono mt-1">Available 10:00 AM - 10:00 PM</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-stone-950 border border-white/5 flex items-start gap-4">
            <div className="p-3 bg-orange-600/10 text-orange-500 rounded-xl">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-gray-400 text-xs font-mono uppercase tracking-wider mb-1">Locate Branch</h4>
              <p className="text-white font-bold text-sm">Galana Plaza, Kilimani, Nairobi</p>
              <p className="text-[11px] text-gray-500 font-mono mt-1">Free guest secure parking</p>
            </div>
          </div>
        </div>

        {/* Dynamic Table Reservation Form & Availability Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 border-t border-white/5 pt-16">
          
          {/* Reservation Card Form */}
          <div className="bg-stone-950 p-6 sm:p-8 rounded-2xl border border-white/5 shadow-2xl">
            <span className="text-orange-500 font-mono text-xs uppercase tracking-widest block mb-1 font-bold">Online Reservation</span>
            <h2 className="text-2xl sm:text-3xl font-sans font-black text-white mb-6">
              Reserve Your Dining Table
            </h2>

            {bookingSuccess ? (
              <div className="py-10 text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4 animate-bounce" />
                <h3 className="text-xl font-bold text-white mb-2">Reservation Confirmed!</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto mb-6">
                  We have secured your table. A confirmation SMS/Email has been routed to your registered contact details.
                </p>
                <button
                  onClick={() => setBookingSuccess(false)}
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Book another Table
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookTable} className="space-y-4">
                
                {/* Guest name */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Guest Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-stone-900 text-white text-sm rounded-xl border border-white/10 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phone */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Contact Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +254 712 345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-stone-900 text-white text-sm rounded-xl border border-white/10 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Guest count */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Number of Guests</label>
                    <div className="relative">
                      <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full pl-10 pr-4 py-3 bg-stone-900 text-white text-sm rounded-xl border border-white/10 focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value={1}>1 Guest</option>
                        <option value={2}>2 Guests</option>
                        <option value={3}>3 Guests</option>
                        <option value={4}>4 Guests</option>
                        <option value={5}>5 Guests</option>
                        <option value={6}>6 Guests</option>
                        <option value={8}>8 Guests</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Date */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Select Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                      <input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-stone-900 text-white text-sm rounded-xl border border-white/10 focus:outline-none focus:border-orange-500 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Time */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Choose Time Slot</label>
                    <div className="relative">
                      <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                      <select
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-stone-900 text-white text-sm rounded-xl border border-white/10 focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="11:00">11:00 AM</option>
                        <option value="12:00">12:00 PM</option>
                        <option value="13:00">01:00 PM</option>
                        <option value="17:00">05:00 PM</option>
                        <option value="18:00">06:00 PM</option>
                        <option value="19:00">07:00 PM</option>
                        <option value="20:00">08:00 PM</option>
                        <option value="21:00">09:00 PM</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Table Picker */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Pick Your Dining Table</label>
                  <select
                    value={selectedTable}
                    onChange={(e) => setSelectedTable(e.target.value)}
                    className="w-full px-4 py-3 bg-stone-900 text-white text-sm rounded-xl border border-white/10 focus:outline-none focus:border-orange-500 cursor-pointer"
                  >
                    <option value="">-- Choose an Available Table --</option>
                    {tables
                      .filter(t => t.status === "available" && t.capacity >= guests)
                      .map(t => (
                        <option key={t.number} value={t.number}>
                          {t.number} ({t.capacity} Seats capacity)
                        </option>
                      ))}
                  </select>
                </div>

                {errorMessage && (
                  <p className="text-xs text-red-400 font-mono">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl tracking-wider uppercase transition-all shadow-xl shadow-orange-500/10 cursor-pointer mt-4"
                >
                  Confirm Reservation Table
                </button>
              </form>
            )}
          </div>

          {/* Table Layout Visualizer Map */}
          <div>
            <h3 className="text-lg font-bold text-white mb-3">Restaurant Dining Layout Map</h3>
            <p className="text-gray-400 text-sm mb-6 font-sans">
              Choose the table layout option that suits you best. Table indicators illustrate current real-time occupancy.
            </p>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-stone-950 rounded-2xl border border-white/5">
                <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mb-3" />
                <p className="text-gray-500 font-mono text-xs">Loading physical floorplan...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 p-6 bg-stone-950 rounded-2xl border border-white/5">
                {tables.map((t) => (
                  <div 
                    key={t.number}
                    className={`p-5 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                      selectedTable === t.number
                        ? "bg-orange-500/10 border-orange-500 shadow-lg shadow-orange-500/5 scale-105"
                        : t.status === "reserved"
                        ? "bg-stone-900 border-red-500/30 text-gray-500 opacity-60"
                        : t.status === "occupied"
                        ? "bg-stone-900 border-yellow-500/30 text-gray-500 opacity-60"
                        : "bg-stone-900/40 border-green-500/20 hover:border-orange-500/40 cursor-pointer"
                    }`}
                    onClick={() => {
                      if (t.status === "available" && t.capacity >= guests) {
                        setSelectedTable(t.number);
                      }
                    }}
                  >
                    <Compass className={`w-8 h-8 mb-2 ${
                      selectedTable === t.number
                        ? "text-orange-400"
                        : t.status === "reserved"
                        ? "text-red-500"
                        : t.status === "occupied"
                        ? "text-yellow-500"
                        : "text-green-500"
                    }`} />
                    <span className="font-bold text-sm text-white">{t.number}</span>
                    <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">{t.capacity} Guest Seats</span>
                    <span className={`text-[10px] font-mono uppercase tracking-wider mt-2 px-2 py-0.5 rounded-full border ${
                      t.status === "reserved"
                        ? "bg-red-500/10 border-red-500/20 text-red-400"
                        : t.status === "occupied"
                        ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
                        : "bg-green-500/10 border-green-500/20 text-green-400"
                    }`}>
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </section>
  );
}
