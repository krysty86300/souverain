"use client";

import { motion } from "framer-motion";
import Navigation from "./Navigation";

interface PageWrapperProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function PageWrapper({ children, title, subtitle }: PageWrapperProps) {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="ml-64 p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="mb-8">
            <h1
              className="text-2xl tracking-wider text-foreground mb-1"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-text-muted tracking-wide">{subtitle}</p>
            )}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "60px" }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="h-px bg-gold mt-3"
            />
          </div>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
