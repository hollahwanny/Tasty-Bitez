import React, { useState, useEffect } from "react";
import { Review } from "../types";
import { Star, MessageSquare, Award, Clock, Heart, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

export default function AboutSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Review Form state
  const [formName, setFormName] = useState("");
  const [formRating, setFormRating] = useState(5);
  const [formText, setFormText] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchReviews = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/reviews");
      const data = await res.json();
      setReviews(data);
    } catch (e) {
      console.error("Error fetching reviews", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formText) return;

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formName,
          rating: formRating,
          text: formText
        })
      });

      if (res.ok) {
        setSubmitSuccess(true);
        setFormName("");
        setFormText("");
        setFormRating(5);
        fetchReviews(); // reload list
        setTimeout(() => setSubmitSuccess(false), 5000);
      }
    } catch (e) {
      console.error("Error submitting review", e);
    }
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-stone-950 min-h-screen">
      <div className="max-w-7xl mx-auto">
        
        {/* About Intro Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-24">
          <div>
            <h4 className="text-orange-500 font-mono text-sm uppercase tracking-widest mb-2">Our Story</h4>
            <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tight text-white mb-6">
              Memorable Taste & Warm Hospitality
            </h2>
            <div className="space-y-4 text-gray-400 font-sans leading-relaxed text-base">
              <p>
                Founded in 2026, Tasty Bites brings comfort, high-quality gourmet cuisine, and legendary hospitality together in every single dish. We are proud to serve delicious recipes made from scratch daily.
              </p>
              <p>
                Our chefs spend hours preparing fresh artisan doughs, organic hand-cut ingredients, and slow-roasted marinades. We believe great food doesn't need to be overcomplicated, but it must be prepared with absolute precision and devotion.
              </p>
              <p>
                Our customers love the delicious meals, fast delivery, and warm atmosphere at Tasty Bites. Their satisfaction and positive experiences inspire us to deliver the best service every single day.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-6 mt-10 border-t border-white/5 pt-8">
              <div>
                <span className="block text-3xl font-black text-orange-500 font-mono">100%</span>
                <span className="text-xs text-gray-500 font-mono uppercase tracking-wider">Fresh Organic</span>
              </div>
              <div>
                <span className="block text-3xl font-black text-orange-500 font-mono">10+</span>
                <span className="text-xs text-gray-500 font-mono uppercase tracking-wider">Signature Chefs</span>
              </div>
              <div>
                <span className="block text-3xl font-black text-orange-500 font-mono">50K+</span>
                <span className="text-xs text-gray-500 font-mono uppercase tracking-wider">Happy Diners</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -top-4 -left-4 w-72 h-72 bg-orange-600/10 rounded-full filter blur-[80px]" />
            <img
              src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80"
              alt="Kitchen workspace"
              className="rounded-2xl border border-white/5 shadow-2xl relative z-10 w-full object-cover h-[450px]"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mb-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h4 className="text-orange-500 font-mono text-sm uppercase tracking-widest mb-2">Why Guests Love Us</h4>
            <h2 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight text-white mb-4">
              Fresh Ingredients, Bold Flavors & Memorable Service
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-stone-900 border border-white/5 hover:border-orange-500/20 transition-all">
              <Award className="w-8 h-8 text-orange-500 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Crafted Daily</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Our chefs prepare each dish with fresh ingredients and detailed care that shows in every single bite.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-stone-900 border border-white/5 hover:border-orange-500/20 transition-all">
              <Clock className="w-8 h-8 text-orange-500 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Fast Delivery</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Enjoy your favorites faster with a seamless delivery network that arrives hot and exactly on time.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-stone-900 border border-white/5 hover:border-orange-500/20 transition-all">
              <Heart className="w-8 h-8 text-orange-500 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Community Favorite</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Our guests keep coming back for our exceptionally welcoming atmosphere, cozy dining rooms, and dependable quality.
              </p>
            </div>
          </div>
        </div>

        {/* Guest Reviews Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 border-t border-white/5 pt-20">
          
          {/* Left Column: Submissions */}
          <div>
            <div className="sticky top-24">
              <span className="text-orange-500 font-mono text-xs uppercase tracking-wider mb-2 block font-bold">Write a review</span>
              <h2 className="text-2xl sm:text-3xl font-sans font-extrabold text-white mb-4">
                What Our Customers Say
              </h2>
              <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                Your satisfaction is our motivation. Leave your honest feedback to let us know how we can make your next dining experience even better!
              </p>

              {/* Form */}
              <form onSubmit={handleSubmitReview} className="space-y-4 p-5 rounded-2xl bg-stone-900 border border-white/5">
                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter name"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Rating (Stars)</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setFormRating(star)}
                        className="p-1 focus:outline-none cursor-pointer"
                      >
                        <Star className={`w-6 h-6 ${star <= formRating ? "text-yellow-500 fill-yellow-500" : "text-gray-600"}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-400 uppercase tracking-wider mb-1.5 font-bold">Your Review</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your meal, taste, service..."
                    value={formText}
                    onChange={(e) => setFormText(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-950 text-white text-sm border border-white/10 rounded-xl focus:outline-none focus:border-orange-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-orange-500/10"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Submit Review</span>
                </button>

                {submitSuccess && (
                  <p className="text-xs text-green-400 font-mono text-center">Review posted successfully!</p>
                )}
              </form>
            </div>
          </div>

          {/* Right Column: Reviews Grid */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <RefreshCw className="w-8 h-8 text-orange-500 animate-spin mb-3" />
                <p className="text-gray-500 font-mono text-xs">Loading customer reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-20 bg-stone-900 rounded-2xl border border-white/5">
                <p className="text-gray-500 font-mono">No reviews found yet. Be the first to leave one!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.filter(r => r.approved).map((rev) => (
                  <div key={rev.id} className="p-5 rounded-2xl bg-stone-900 border border-white/5 shadow-xl flex flex-col justify-between">
                    <div>
                      {/* Stars */}
                      <div className="flex gap-1 mb-3">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-700"}`} />
                        ))}
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed mb-4 italic font-sans">
                        "{rev.text}"
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white mb-0.5">{rev.name || rev.customerName}</h4>
                      <span className="text-[10px] text-gray-500 font-mono">Verified Guest</span>
                    </div>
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
