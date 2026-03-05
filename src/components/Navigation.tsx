"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "◈" },
  { href: "/coffre-fort", label: "Coffre-Fort", icon: "◆" },
  { href: "/timeline", label: "Timeline", icon: "◇" },
  { href: "/audit", label: "Audit", icon: "◉" },
  { href: "/missiles", label: "Missiles", icon: "◊" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <motion.nav
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="fixed left-0 top-0 h-full w-64 bg-surface border-r border-border z-50 flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link href="/dashboard">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center">
              <span className="text-gold text-lg font-bold" style={{ fontFamily: "var(--font-serif)" }}>S</span>
            </div>
            <div>
              <h1 className="text-lg tracking-wider text-foreground" style={{ fontFamily: "var(--font-serif)" }}>
                SOUVERAIN
              </h1>
              <p className="text-[10px] tracking-[0.3em] text-text-muted uppercase">
                LegalTech
              </p>
            </div>
          </motion.div>
        </Link>
      </div>

      {/* Nav Items */}
      <div className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-gold/10 text-gold border border-gold/20"
                    : "text-text-muted hover:text-foreground hover:bg-surface-light"
                }`}
              >
                <span className={`text-base ${isActive ? "text-gold" : ""}`}>
                  {item.icon}
                </span>
                <span className="text-sm tracking-wide">{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-gold"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/30 flex items-center justify-center">
            <span className="text-gold text-xs" style={{ fontFamily: "var(--font-serif)" }}>JD</span>
          </div>
          <div>
            <p className="text-xs text-foreground">Jean Dupont</p>
            <p className="text-[10px] text-text-muted">Compte de test</p>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
