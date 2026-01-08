"use client";

import Link from "next/link";
import { FaUserPlus, FaUserShield } from "react-icons/fa";
import { motion } from "framer-motion";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-100px)] flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-saffron/5 via-background to-background p-6">
      <motion.div
        className="max-w-3xl w-full text-center space-y-12"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Action Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          {/* Visitor Entry */}
          <Link href="/visitor/new" className="group">
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, translateY: -5 }}
              className="h-full p-8 rounded-xl border border-neutral-200 bg-white shadow-sm hover:shadow-xl hover:shadow-saffron/10 hover:border-saffron/30 transition-all duration-300 flex flex-col items-center relative overflow-hidden"
            >
              <div className="w-16 h-16 rounded-full bg-neutral-50 flex items-center justify-center mb-6 group-hover:bg-saffron/10 transition-colors duration-300">
                <FaUserPlus className="w-7 h-7 text-neutral-600 group-hover:text-saffron transition-colors duration-300" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-neutral-800 mb-3 group-hover:text-primary transition-colors">New Visitor</h2>
              <p className="text-sm text-neutral-500 font-medium tracking-wide">Public Entry</p>
              <p className="text-xs text-neutral-400 mt-2">Record details for a new industry or public visitor.</p>

              {/* Hover effect footer */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-saffron transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
            </motion.div>
          </Link>

          {/* Admin Portal */}
          <Link href="/auth/login" className="group">
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.02, translateY: -5 }}
              className="h-full p-8 rounded-xl border border-neutral-200 bg-white shadow-sm hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30 transition-all duration-300 flex flex-col items-center relative overflow-hidden"
            >
              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-6 group-hover:bg-primary/10 transition-colors duration-300">
                <FaUserShield className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-primary mb-3">Admin Control</h2>
              <p className="text-sm text-primary/70 font-medium tracking-wide uppercase">Authorized Access</p>
              <p className="text-xs text-neutral-400 mt-2">Centralized dashboard for verifying leads & audits.</p>

              {/* Hover effect footer */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center" />
            </motion.div>
          </Link>
        </div>

        {/* Footer */}
        <motion.div variants={itemVariants} className="mt-16 pt-8 border-t border-neutral-200/60">
        </motion.div>
      </motion.div>
    </main>
  );
}
