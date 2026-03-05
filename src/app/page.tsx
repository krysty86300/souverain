"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center max-w-2xl mx-auto px-8">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-12"
        >
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gold/10 border border-gold/30 flex items-center justify-center mb-6">
            <span
              className="text-gold text-3xl font-bold"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              S
            </span>
          </div>
          <h1
            className="text-4xl md:text-5xl tracking-[0.15em] text-foreground mb-3"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            SOUVERAIN
          </h1>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "120px" }}
            transition={{ duration: 1, delay: 0.5 }}
            className="h-px bg-gold mx-auto mb-4"
          />
          <p className="text-sm tracking-[0.3em] text-text-muted uppercase">
            LegalTech de Prestige
          </p>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="text-lg text-text-muted mb-12 leading-relaxed"
        >
          Recuperez vos droits. Sante, Travail, Assurances.
          <br />
          <span className="text-foreground">
            Une plateforme souveraine au service de votre protection.
          </span>
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3.5 rounded-xl bg-gold/10 text-gold border border-gold/30 text-sm tracking-[0.15em] uppercase hover:bg-gold/20 transition-all"
            >
              Acceder au Dashboard
            </motion.button>
          </Link>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-16 grid grid-cols-3 gap-8"
        >
          {[
            { icon: "◆", label: "Coffre-Fort", desc: "300 types de documents indexes" },
            { icon: "◉", label: "Audit", desc: "Verification automatisee" },
            { icon: "◊", label: "Missiles", desc: "Courriers juridiques generes" },
          ].map((feature, i) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4 + i * 0.1 }}
              className="text-center"
            >
              <span className="text-gold text-lg">{feature.icon}</span>
              <p className="text-xs text-foreground mt-2 tracking-wide">{feature.label}</p>
              <p className="text-[10px] text-text-muted mt-1">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Version */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
          className="mt-16 text-[10px] text-text-muted tracking-[0.3em] uppercase"
        >
          Prototype MVP - Phase 0
        </motion.p>
      </div>
    </div>
  );
}
