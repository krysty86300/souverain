"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageWrapper from "@/components/PageWrapper";
import GainCounter from "@/components/GainCounter";
import SovereigntyGauge from "@/components/SovereigntyGauge";
import C5Radar from "@/components/C5Radar";
import type { DashboardData } from "@/lib/types";

const severityColor: Record<string, string> = {
  critical: "text-danger border-danger/30 bg-danger/5",
  warning: "text-warning border-warning/30 bg-warning/5",
  success: "text-success border-success/30 bg-success/5",
  info: "text-text-muted border-border bg-surface-light",
};

const domainIcon: Record<string, string> = {
  MEDICAL: "♥",
  JURIDIQUE: "§",
  FINANCIER: "€",
  ADMINISTRATIF: "■",
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <PageWrapper title="Dashboard" subtitle="Chargement...">
        <div className="flex items-center justify-center h-64">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full"
          />
        </div>
      </PageWrapper>
    );
  }

  if (!data) {
    return (
      <PageWrapper title="Dashboard" subtitle="Erreur de chargement">
        <p className="text-text-muted">
          Impossible de charger les donnees. Verifiez que la base de donnees est initialisee.
        </p>
      </PageWrapper>
    );
  }

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <PageWrapper title="Dashboard Zen" subtitle="Vue d'ensemble de vos droits">
      {/* Gain Counter - Hero */}
      <motion.div
        {...fadeIn}
        transition={{ delay: 0.1 }}
        className="bg-surface border border-border rounded-2xl p-8 mb-8"
      >
        <GainCounter targetValue={data.potentialGain} />
      </motion.div>

      {/* Critical Action */}
      <motion.div
        {...fadeIn}
        transition={{ delay: 0.2 }}
        className={`border rounded-xl p-6 mb-8 ${
          data.nextCriticalAction.urgency === "high"
            ? "border-danger/30 bg-danger/5"
            : data.nextCriticalAction.urgency === "medium"
            ? "border-warning/30 bg-warning/5"
            : "border-gold/20 bg-gold/5"
        }`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${
              data.nextCriticalAction.urgency === "high"
                ? "bg-danger/10 text-danger"
                : data.nextCriticalAction.urgency === "medium"
                ? "bg-warning/10 text-warning"
                : "bg-gold/10 text-gold"
            }`}
          >
            {data.nextCriticalAction.urgency === "high" ? "!" : data.nextCriticalAction.urgency === "medium" ? "→" : "✓"}
          </div>
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-text-muted mb-1">
              Prochaine action critique
            </p>
            <h3 className="text-foreground font-medium mb-1">
              {data.nextCriticalAction.title}
            </h3>
            <p className="text-sm text-text-muted">
              {data.nextCriticalAction.description}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Score + C5 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <motion.div
          {...fadeIn}
          transition={{ delay: 0.3 }}
          className="bg-surface border border-border rounded-xl p-6 flex items-center justify-center"
        >
          <SovereigntyGauge score={data.sovereigntyScore} />
        </motion.div>

        <motion.div
          {...fadeIn}
          transition={{ delay: 0.4 }}
          className="bg-surface border border-border rounded-xl p-6 flex items-center justify-center"
        >
          <C5Radar data={data.comfortC5} />
        </motion.div>

        {/* Stats */}
        <motion.div
          {...fadeIn}
          transition={{ delay: 0.5 }}
          className="bg-surface border border-border rounded-xl p-6"
        >
          <p className="text-sm tracking-[0.15em] uppercase text-text-muted mb-4">
            Statistiques
          </p>
          <div className="space-y-4">
            {[
              { label: "Documents indexes", value: data.stats.documentsCount, icon: "◆" },
              { label: "Audits completes", value: data.stats.auditsCompleted, icon: "◉" },
              { label: "Courriers envoyes", value: data.stats.lettersSent, icon: "◊" },
              { label: "Actions en attente", value: data.stats.pendingActions, icon: "⚡" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-gold text-sm">{stat.icon}</span>
                  <span className="text-sm text-text-muted">{stat.label}</span>
                </div>
                <span className="text-lg text-foreground" style={{ fontFamily: "var(--font-serif)" }}>
                  {stat.value}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Timeline Preview */}
      <motion.div
        {...fadeIn}
        transition={{ delay: 0.6 }}
        className="bg-surface border border-border rounded-xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm tracking-[0.15em] uppercase text-text-muted">
            Evenements recents
          </p>
          <a
            href="/timeline"
            className="text-xs text-gold hover:text-gold-light transition-colors"
          >
            Voir tout →
          </a>
        </div>
        <div className="space-y-3">
          {data.recentEvents.slice(0, 5).map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.05 }}
              className={`flex items-start gap-3 p-3 rounded-lg border ${severityColor[event.severity] || severityColor.info}`}
            >
              <span className="text-base mt-0.5">
                {domainIcon[event.domain] || "●"}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-medium truncate">
                    {event.title}
                  </span>
                  {event.correlationKey && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold/10 text-gold border border-gold/20 shrink-0">
                      {event.correlationKey}
                    </span>
                  )}
                </div>
                {event.description && (
                  <p className="text-xs text-text-muted line-clamp-2">
                    {event.description}
                  </p>
                )}
              </div>
              <span className="text-[10px] text-text-muted shrink-0">
                {new Date(event.eventDate).toLocaleDateString("fr-FR")}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </PageWrapper>
  );
}
