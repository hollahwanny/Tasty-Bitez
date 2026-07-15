import { motion } from "motion/react";
import { ArrowRight, ShoppingBag, Truck, Award, Sparkles } from "lucide-react";

interface HomeSectionProps {
  onExplore: () => void;
  onOurStory: () => void;
}

export default function HomeSection({ onExplore, onOurStory }: HomeSectionProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative w-full min-height-[90vh] flex items-center justify-center py-32 px-4 sm:px-6 lg:px-8 overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url('https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1600&q=80')`,
          backgroundAttachment: "fixed"
        }}
      >
        {/* Abstract lights decorative background */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full filter blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-600/10 rounded-full filter blur-[100px]" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-sm font-semibold mb-6 tracking-wide"
          >
            <Sparkles className="w-4 h-4" />
            <span>EXQUISITE CULINARY EXPERIENCE</span>
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-lg sm:text-xl font-mono text-orange-400 tracking-wider uppercase mb-3"
          >
            Welcome to Tasty Bites Restaurant
          </motion.h2>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl sm:text-6xl md:text-7xl font-sans font-black tracking-tight text-white leading-none mb-6"
          >
            Delicious food, <span className="text-orange-500">great taste</span>,<br />
            perfect experience
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-gray-300 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-sans"
          >
            Savor the masterpieces created by our award-winning chefs using organic farm-fresh ingredients. Hot, delicious, and memorable bites.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onExplore}
              className="w-full sm:w-auto px-8 py-4 bg-orange-600 hover:bg-orange-500 hover:scale-[1.02] active:scale-[0.98] text-white font-bold text-lg rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-xl shadow-orange-500/20 cursor-pointer"
            >
              <span>Explore more</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onOurStory}
              className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white font-bold text-lg rounded-xl transition-all duration-200 cursor-pointer"
            >
              Our Story
            </button>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-stone-950">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h4 className="text-orange-500 font-mono text-sm uppercase tracking-widest mb-2">Our Services</h4>
            <h2 className="text-3xl sm:text-4xl font-sans font-extrabold tracking-tight text-white mb-4">
              Best <span className="text-orange-500">Quality Food</span>, Order Now
            </h2>
            <div className="h-1 w-20 bg-orange-500 mx-auto rounded-full" />
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {/* Box 1 */}
            <motion.div 
              variants={itemVariants}
              className="group p-8 rounded-2xl bg-[#0a0a0a] border border-white/5 hover:border-orange-500/30 transition-all duration-300 text-center shadow-xl hover:-translate-y-2"
            >
              <div className="w-16 h-16 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-500 group-hover:text-black transition-all duration-300">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h5 className="text-xl font-bold text-white mb-3">Easy to Order</h5>
              <p className="text-gray-400 font-sans leading-relaxed">
                You only need a few steps to order your favorite dishes online or from your table QR code.
              </p>
            </motion.div>

            {/* Box 2 */}
            <motion.div 
              variants={itemVariants}
              className="group p-8 rounded-2xl bg-[#0a0a0a] border border-white/5 hover:border-orange-500/30 transition-all duration-300 text-center shadow-xl hover:-translate-y-2"
            >
              <div className="w-16 h-16 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-500 group-hover:text-black transition-all duration-300">
                <Truck className="w-8 h-8" />
              </div>
              <h5 className="text-xl font-bold text-white mb-3">Fast Delivery</h5>
              <p className="text-gray-400 font-sans leading-relaxed">
                Experience ultra-fast door-to-door hot delivery from our dedicated delivery fleet on demand.
              </p>
            </motion.div>

            {/* Box 3 */}
            <motion.div 
              variants={itemVariants}
              className="group p-8 rounded-2xl bg-[#0a0a0a] border border-white/5 hover:border-orange-500/30 transition-all duration-300 text-center shadow-xl hover:-translate-y-2"
            >
              <div className="w-16 h-16 bg-orange-500/10 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-500 group-hover:text-black transition-all duration-300">
                <Award className="w-8 h-8" />
              </div>
              <h5 className="text-xl font-bold text-white mb-3">Best Quality Food</h5>
              <p className="text-gray-400 font-sans leading-relaxed">
                Handpicked farm-fresh premium ingredients coupled with an elite certified team of chefs.
              </p>
            </motion.div>
          </motion.div>

        </div>
      </section>
    </div>
  );
}
