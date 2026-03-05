"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageWrapper from "@/components/PageWrapper";
import type { TimelineEventData } from "@/lib/types";

const domainStyles: Record<string, { icon: string; color: string }> = {
  MEDICAL: { icon: "♥", color: "border-red-500/30 text-red-400" },
  JURIDIQUE: { icon: "§", color: "border-purple-500/30 text-purple-400" },
  FINANCIER: { icon: "€", color: "border-amber-500/30 text-amber-400" },
  ADMINISTRATIF: { icon: "■", color: "border-blue-500/30 text-blue-400" },
};

const severityDot: Record<string, string> = {
  critical: "bg-danger",
  warning: "bg-warning",
  success: "bg-success",
  info: "bg-text-muted",
};

export default function TimelinePage() {
  const [events, setEvents] = useState<TimelineEventData[]>([]);
  const [loading, setLoading] = useState(true);
  const [domainFilter, setDomainFilter] = useState<string>("ALL");

  useEffect(() => {
    fetch("/api/timeline")
      .then((res) => res.json())
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered =
    domainFilter === "ALL"
      ? events
      : events.filter((e) => e.domain === domainFilter);

  // Group by correlation key
  const correlationKeys = [...new Set(events.filter((e) => e.correlationKey).map((e) => e.correlationKey))];

  if (loading) {
    return (
      <PageWrapper title="Timeline" subtitle="Chargement...">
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

  return (
    <PageWrapper
      title="Timeline"
      subtitle="Flux chronologique de vos evenements"
    >
      {/* Correlation badges */}
      {correlationKeys.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 p-4 bg-surface border border-gold/20 rounded-xl"
        >
          <p className="text-xs tracking-[0.15em] uppercase text-text-muted mb-2">
            Correlations detectees
          </p>
          <div className="flex gap-2 flex-wrap">
            {correlationKeys.map((key) => (
              <span
                key={key}
                className="px-3 py-1 rounded-lg bg-gold/10 text-gold text-xs border border-gold/20"
              >
                {key}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Domain filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["ALL", "MEDICAL", "JURIDIQUE", "FINANCIER", "ADMINISTRATIF"].map(
          (domain) => (
            <button
              key={domain}
              onClick={() => setDomainFilter(domain)}
              className={`px-3 py-1.5 rounded-lg text-xs tracking-wide border transition-all ${
                domainFilter === domain
                  ? "bg-gold/10 text-gold border-gold/30"
                  : "bg-surface text-text-muted border-border hover:border-gold/20"
              }`}
            >
              {domain === "ALL" ? "Tous" : domain}
            </button>
          )
        )}
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />

        <div className="space-y-4">
          {filtered.map((event, i) => {
            const style = domainStyles[event.domain] || domainStyles.ADMINISTRATIF;
            const dotColor = severityDot[event.severity] || severityDot.info;

            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="relative pl-14"
              >
                {/* Dot on timeline */}
                <div className="absolute left-4 top-4 w-4 h-4 rounded-full border-2 border-surface bg-surface flex items-center justify-center z-10">
                  <div className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
                </div>

                <div className="bg-surface border border-border rounded-xl p-5 hover:border-gold/20 transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded border ${style.color}`}
                      >
                        {style.icon} {event.domain}
                      </span>
                      {event.correlationKey && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold/10 text-gold border border-gold/20">
                          {event.correlationKey}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-text-muted shrink-0 ml-2">
                      {new Date(event.eventDate).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h3 className="text-sm text-foreground font-medium mb-1">
                    {event.title}
                  </h3>
                  {event.description && (
                    <p className="text-xs text-text-muted leading-relaxed">
                      {event.description}
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}
