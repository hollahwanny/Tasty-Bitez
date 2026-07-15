import React, { useState } from "react";
import { motion } from "motion/react";
import { User, LoyaltyReward } from "../types";
import { 
  Sparkles, Award, Gift, TrendingUp, Copy, Check, Lock, ArrowRight, Info, HelpCircle
} from "lucide-react";

interface LoyaltySectionProps {
  currentUser: User | null;
  onOpenAuth: () => void;
  onRefreshUser: () => Promise<void>;
  onApplyCouponCode?: (code: string) => void;
}

export interface LoyaltyTier {
  name: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  badgeBg: string;
  textColor: string;
  multiplier: string;
  benefits: string[];
}

const loyaltyTiers: LoyaltyTier[] = [
  {
    name: "Bronze Member",
    minPoints: 0,
    maxPoints: 99,
    color: "from-amber-800 via-amber-700 to-amber-900",
    badgeBg: "bg-amber-600/10 text-amber-500 border-amber-500/20",
    textColor: "text-amber-400",
    multiplier: "0.5x point rate",
    benefits: [
      "Earn 0.5 points for every $1 spent on orders",
      "Access to standard coupons and promos",
      "Basic digital QR-table ordering features"
    ]
  },
  {
    name: "Silver Elite",
    minPoints: 100,
    maxPoints: 299,
    color: "from-slate-500 via-zinc-400 to-slate-600",
    badgeBg: "bg-slate-400/10 text-slate-300 border-slate-300/20",
    textColor: "text-slate-300",
    multiplier: "1.0x point rate",
    benefits: [
      "Earn 1.0 point for every $1 spent on orders",
      "Redeem exclusive $5 and $12 off coupons",
      "Priority birthday table reservations"
    ]
  },
  {
    name: "Gold VIP",
    minPoints: 300,
    maxPoints: 599,
    color: "from-yellow-600 via-amber-400 to-yellow-700",
    badgeBg: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    textColor: "text-yellow-400",
    multiplier: "1.2x point rate",
    benefits: [
      "Earn 1.2 points for every $1 spent (20% bonus!)",
      "Redeem high-value $25 off coupons",
      "Priority express kitchen preparation",
      "Zero minimum order values on redeemed rewards"
    ]
  },
  {
    name: "Platinum Legend",
    minPoints: 600,
    maxPoints: 999999,
    color: "from-purple-600 via-fuchsia-500 to-indigo-800",
    badgeBg: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20",
    textColor: "text-fuchsia-400",
    multiplier: "1.5x point rate",
    benefits: [
      "Earn 1.5 points for every $1 spent (50% bonus!)",
      "Redeem maximum value $40 off coupons",
      "Complimentary chef-selected secret dessert",
      "Free VIP express premium delivery"
    ]
  }
];

const rewardsList: LoyaltyReward[] = [
  { id: "rwd_1", title: "$5 Off Coupon", pointsCost: 100, discountValue: 5, description: "Redeem 100 points for an instant $5 discount coupon on your next meal." },
  { id: "rwd_2", title: "$12 Off Coupon", pointsCost: 200, discountValue: 12, description: "Redeem 200 points for an instant $12 discount coupon on your next meal." },
  { id: "rwd_3", title: "$25 Off Coupon", pointsCost: 400, discountValue: 25, description: "Redeem 400 points for an instant $25 discount coupon on your next meal." },
  { id: "rwd_4", title: "$40 Off Coupon", pointsCost: 600, discountValue: 40, description: "Redeem 600 points for an instant $40 discount coupon on your next meal." }
];

export default function LoyaltySection({
  currentUser,
  onOpenAuth,
  onRefreshUser,
  onApplyCouponCode
}: LoyaltySectionProps) {
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [successCoupon, setSuccessCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedTierTab, setSelectedTierTab] = useState<number>(0);

  // Determine current tier based on user points
  const points = currentUser?.points || 0;
  const currentTierIndex = loyaltyTiers.findIndex(
    (tier, idx) => {
      const nextTier = loyaltyTiers[idx + 1];
      return points >= tier.minPoints && (!nextTier || points < nextTier.minPoints);
    }
  );

  const currentTier = currentTierIndex !== -1 ? loyaltyTiers[currentTierIndex] : loyaltyTiers[0];
  const nextTier = currentTierIndex !== -1 && currentTierIndex < loyaltyTiers.length - 1 ? loyaltyTiers[currentTierIndex + 1] : null;

  // Calculate progress to next tier
  let progressPercent = 100;
  let pointsNeeded = 0;
  if (nextTier) {
    const range = nextTier.minPoints - currentTier.minPoints;
    const gained = points - currentTier.minPoints;
    progressPercent = Math.min(100, Math.max(0, (gained / range) * 100));
    pointsNeeded = nextTier.minPoints - points;
  }

  const handleRedeem = async (reward: LoyaltyReward) => {
    if (!currentUser) return;
    setErrorMessage(null);
    setSuccessCoupon(null);
    setRedeemingId(reward.id);

    try {
      const res = await fetch("/api/loyalty/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          pointsCost: reward.pointsCost,
          discountValue: reward.discountValue
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Redemption failed. Please try again.");
        return;
      }

      setSuccessCoupon({
        code: data.couponCode,
        discount: reward.discountValue
      });
      
      // Update client state
      await onRefreshUser();
    } catch (e) {
      setErrorMessage("Network error during points redemption.");
    } finally {
      setRedeemingId(null);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyCouponDirectly = (code: string) => {
    if (onApplyCouponCode) {
      onApplyCouponCode(code);
    }
    setSuccessCoupon(null);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
  };

  return (
    <div id="loyalty-rewards-section" className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans text-gray-300">
      
      {/* Title Header */}
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <span className="text-orange-500 font-bold text-xs tracking-widest uppercase font-mono bg-orange-500/10 px-3 py-1 rounded-full border border-orange-500/20">
          Tasty Bites Club
        </span>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white font-display">
          Loyalty <span className="text-orange-500">Rewards Program</span>
        </h1>
        <p className="text-base text-gray-400">
          Earn gourmet credits on every savory bite. Redeem your points for exclusive, high-value discount coupons and level up your tier to unlock premium VIP benefits!
        </p>
      </div>

      {!currentUser ? (
        /* Logged Out Welcome Card */
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          id="loyalty-logged-out-promo"
          className="p-8 rounded-3xl bg-gradient-to-br from-stone-900 to-stone-950 border border-white/5 text-center space-y-6 max-w-2xl mx-auto shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/5 rounded-full blur-3xl pointer-events-none" />
          <div className="w-16 h-16 bg-orange-500/10 text-orange-500 border border-orange-500/20 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <Sparkles className="w-8 h-8" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white font-display">Start Earning Tasty Credits</h2>
            <p className="text-sm text-gray-400 max-w-md mx-auto">
              Get an instant <span className="text-yellow-500 font-bold">50 loyalty points bonus</span> immediately upon signing up! Track your gourmet stats, and redeem rewards with ease.
            </p>
          </div>

          <button
            onClick={onOpenAuth}
            id="loyalty-auth-trigger"
            className="px-8 py-3.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:shadow-orange-500/25 uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
          >
            Join Or Login Now <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      ) : (
        /* Logged In Dashboard Container */
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-12"
        >
          
          {/* Main Stats Banner (Hero Area) */}
          <motion.div 
            variants={itemVariants}
            id="loyalty-hero-banner"
            className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8 rounded-3xl bg-[#0a0a0a] border border-white/5 shadow-2xl relative overflow-hidden"
          >
            {/* Visual background accents */}
            <div className="absolute -top-12 -left-12 w-96 h-96 bg-orange-600/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl pointer-events-none" />

            {/* Col 1: Current Points Meter */}
            <div className="flex flex-col justify-between p-6 bg-stone-950/60 rounded-2xl border border-white/5 space-y-6 relative z-10">
              <div className="space-y-1">
                <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">Available Balance</span>
                <h3 className="text-sm font-bold text-gray-400 flex items-center gap-1.5 uppercase font-display">
                  <Sparkles className="w-4 h-4 text-yellow-500" /> Points Balance
                </h3>
              </div>

              <div className="py-2">
                <span className="text-6xl font-black font-mono text-white tracking-tight bg-gradient-to-r from-orange-400 to-yellow-500 bg-clip-text text-transparent">
                  {points}
                </span>
                <span className="text-xs font-mono text-gray-500 ml-2 font-bold uppercase">Points</span>
              </div>

              <div className="pt-2 border-t border-white/5 text-xs text-gray-400">
                You earn <span className="text-orange-400 font-bold">{currentTier.multiplier}</span> on meals based on your current tier status.
              </div>
            </div>

            {/* Col 2: Active status tier card */}
            <div className={`p-6 bg-gradient-to-br ${currentTier.color} rounded-2xl border border-white/10 flex flex-col justify-between text-white shadow-xl relative z-10`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/60 font-bold">Your Status</span>
                  <h3 className="text-2xl font-black tracking-tight font-display mt-0.5">{currentTier.name}</h3>
                </div>
                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20">
                  <Award className="w-6 h-6 text-yellow-300" />
                </div>
              </div>

              <div className="space-y-2 py-4">
                <p className="text-xs text-white/80 font-mono flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" /> Multiplier: {currentTier.multiplier}
                </p>
                <div className="text-xs font-medium bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 backdrop-blur-sm max-w-fit">
                  Tier Points: {currentTier.minPoints} - {currentTier.maxPoints === 999999 ? "∞" : currentTier.maxPoints} pts
                </div>
              </div>

              <div className="text-[11px] text-white/70 leading-relaxed italic border-t border-white/10 pt-3">
                "Keep ordering to unlock premium rewards and free chef desserts!"
              </div>
            </div>

            {/* Col 3: Progression to next status level */}
            <div className="p-6 bg-stone-950/60 rounded-2xl border border-white/5 flex flex-col justify-between space-y-6 relative z-10">
              {nextTier ? (
                <>
                  <div className="space-y-2">
                    <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">Next Tier Status Journey</span>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      Progressing to <span className={`${nextTier.textColor} font-black`}>{nextTier.name}</span>
                    </h4>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-400">{points} pts</span>
                      <span className="text-gray-400">{nextTier.minPoints} pts</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="h-2.5 bg-stone-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-orange-500 to-yellow-400 rounded-full transition-all duration-700" 
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-xs leading-relaxed text-gray-400">
                    Earn just <span className="text-yellow-400 font-bold">{pointsNeeded} more points</span> to automatically graduate to the next tier and boost your earning rate!
                  </div>
                </>
              ) : (
                <div className="flex flex-col justify-center items-center h-full text-center p-4 space-y-3">
                  <div className="w-12 h-12 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-xl flex items-center justify-center text-fuchsia-400 animate-bounce">
                    <Award className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">Ultimate Tier Unlocked</h4>
                  <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
                    Congratulations! You are a Platinum Legend. Enjoy maximum earning rates, free desserts, and VIP delivery privileges forever!
                  </p>
                </div>
              )}
            </div>

          </motion.div>

          {/* Points Redemption Success Modal or Card */}
          {successCoupon && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              id="redemption-success-banner"
              className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/5 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-green-500/20 text-green-400 rounded-xl flex items-center justify-center shrink-0 border border-green-500/30">
                  <Gift className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">Points Redeemed Successfully!</h3>
                  <p className="text-xs text-gray-300 max-w-xl">
                    You have unlocked a real <span className="text-green-400 font-bold font-mono">${successCoupon.discount} Off coupon</span> in our system. You can copy the code or click the button below to automatically apply it to your current cart!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                {/* Coupon Code Block */}
                <div className="flex items-center bg-stone-950 border border-white/10 px-4 py-2.5 rounded-xl font-mono text-sm font-bold text-orange-400 tracking-wider">
                  <span>{successCoupon.code}</span>
                  <button 
                    onClick={() => handleCopyCode(successCoupon.code)} 
                    className="ml-3 p-1 text-gray-500 hover:text-white transition-colors cursor-pointer"
                    title="Copy Code"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  onClick={() => handleApplyCouponDirectly(successCoupon.code)}
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl transition-all shadow-md uppercase tracking-wider whitespace-nowrap cursor-pointer"
                >
                  Apply to Cart
                </button>
              </div>
            </motion.div>
          )}

          {/* General Error Notice */}
          {errorMessage && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-mono">
              {errorMessage}
            </div>
          )}

          {/* Reward Catalog Grid */}
          <motion.div variants={itemVariants} className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-extrabold text-white font-display flex items-center gap-2">
                <Gift className="w-5 h-5 text-orange-500" /> Redeem Accumulated Credits
              </h2>
              <span className="text-xs text-gray-500 font-mono">Select a reward to claim</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {rewardsList.map((reward) => {
                const canAfford = points >= reward.pointsCost;
                
                return (
                  <div 
                    key={reward.id}
                    className={`p-6 rounded-2xl bg-stone-900/60 border ${
                      canAfford 
                        ? "border-white/5 hover:border-orange-500/30 shadow-lg" 
                        : "border-white/[0.02] opacity-75"
                    } transition-all duration-300 flex flex-col justify-between space-y-6`}
                  >
                    <div className="space-y-4">
                      {/* Cost Header */}
                      <div className="flex justify-between items-start">
                        <div className={`text-xs font-bold font-mono px-2.5 py-1 rounded-md ${
                          canAfford 
                            ? "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20" 
                            : "bg-stone-800 text-gray-500 border border-white/5"
                        }`}>
                          {reward.pointsCost} Points
                        </div>
                        
                        {!canAfford && (
                          <div className="text-gray-600" title="Locked - Need more points">
                            <Lock className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="space-y-1">
                        <h4 className="text-base font-bold text-white">{reward.title}</h4>
                        <p className="text-xs text-gray-400 leading-relaxed min-h-[48px]">
                          {reward.description}
                        </p>
                      </div>
                    </div>

                    {/* CTA Redeem Action */}
                    <button
                      disabled={!canAfford || redeemingId !== null}
                      onClick={() => handleRedeem(reward)}
                      id={`redeem-btn-${reward.id}`}
                      className={`w-full py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        canAfford 
                          ? "bg-orange-600 hover:bg-orange-500 text-white shadow-lg" 
                          : "bg-stone-800 text-gray-500 cursor-not-allowed"
                      }`}
                    >
                      {redeemingId === reward.id ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Redeeming...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{canAfford ? "Redeem Reward" : `Need ${reward.pointsCost - points} pts`}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Educational tabs: "How to Earn Points" and "Tier Privileges Detailed" */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6">
            
            {/* Box 1: How to Earn Points */}
            <div className="lg:col-span-1 p-6 rounded-2xl bg-stone-900/40 border border-white/5 space-y-6">
              <h3 className="text-base font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-orange-500" /> How to Earn Points
              </h3>

              <ul className="space-y-4 text-xs">
                <li className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0">1</div>
                  <div>
                    <h5 className="font-bold text-white">Order Gourmet Cuisine</h5>
                    <p className="text-gray-400 leading-relaxed mt-0.5">Place delivery, takeaway, or table orders. Get automatic credits immediately.</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0">2</div>
                  <div>
                    <h5 className="font-bold text-white">Rate & Review Dishes</h5>
                    <p className="text-gray-400 leading-relaxed mt-0.5">Leave dining feedback on the platform. Receive 10 bonus points per approved review.</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0">3</div>
                  <div>
                    <h5 className="font-bold text-white">Promotional Days</h5>
                    <p className="text-gray-400 leading-relaxed mt-0.5">Watch out for weekly Double Points Sundays on selected signature burgers!</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Box 2: Tier Privileges detailed */}
            <div className="lg:col-span-2 p-6 rounded-2xl bg-stone-900/40 border border-white/5 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h3 className="text-base font-bold text-white uppercase tracking-wider font-display flex items-center gap-2">
                  <Award className="w-4 h-4 text-orange-500" /> Tier Privileges & Rates
                </h3>
                
                {/* Horizontal selector tabs */}
                <div className="flex bg-stone-950 border border-white/5 p-1 rounded-lg">
                  {loyaltyTiers.map((tier, idx) => (
                    <button
                      key={tier.name}
                      onClick={() => setSelectedTierTab(idx)}
                      className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all cursor-pointer ${
                        selectedTierTab === idx 
                          ? "bg-orange-600 text-white font-black" 
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {tier.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Tier Privileges Details */}
              <div className={`p-6 rounded-xl bg-gradient-to-br ${loyaltyTiers[selectedTierTab].color}/20 border border-white/5 space-y-4`}>
                <div className="flex justify-between items-center">
                  <span className={`text-sm font-extrabold uppercase tracking-widest ${loyaltyTiers[selectedTierTab].textColor}`}>
                    {loyaltyTiers[selectedTierTab].name}
                  </span>
                  <span className="text-xs font-mono text-gray-400 bg-black/30 px-2.5 py-1 rounded-md border border-white/5 font-bold uppercase">
                    {loyaltyTiers[selectedTierTab].multiplier}
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="block text-[10px] font-mono uppercase tracking-widest text-gray-500">Tier Status Unlocks</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {loyaltyTiers[selectedTierTab].benefits.map((benefit, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs">
                        <Check className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span className="text-gray-300 leading-relaxed">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </motion.div>

        </motion.div>
      )}

    </div>
  );
}
