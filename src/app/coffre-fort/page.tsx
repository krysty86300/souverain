"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import PageWrapper from "@/components/PageWrapper";
import type { DocumentData } from "@/lib/types";

const statusStyles: Record<string, { label: string; color: string }> = {
  uploaded: { label: "Televerse", color: "text-text-muted border-border" },
  analyzed: { label: "Analyse", color: "text-warning border-warning/30" },
  verified: { label: "Verifie", color: "text-success border-success/30" },
  flagged: { label: "Signale", color: "text-danger border-danger/30" },
};

const categoryColors: Record<string, string> = {
  SANTE: "bg-red-500/10 text-red-400 border-red-500/20",
  TRAVAIL: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  ASSURANCE: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  JURIDIQUE: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  FISCAL: "bg-green-500/10 text-green-400 border-green-500/20",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function CoffreFortPage() {
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");

  useEffect(() => {
    fetch("/api/vault")
      .then((res) => res.json())
      .then((data) => {
        setDocuments(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = ["ALL", ...new Set(documents.map((d) => d.documentType.category))];
  const filtered =
    filter === "ALL"
      ? documents
      : documents.filter((d) => d.documentType.category === filter);

  if (loading) {
    return (
      <PageWrapper title="Coffre-Fort" subtitle="Chargement...">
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
      title="Coffre-Fort"
      subtitle={`${documents.length} documents indexes - Chiffrement AES-256`}
    >
      {/* Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs tracking-wide border transition-all ${
              filter === cat
                ? "bg-gold/10 text-gold border-gold/30"
                : "bg-surface text-text-muted border-border hover:border-gold/20"
            }`}
          >
            {cat === "ALL" ? "Tous" : cat}
          </button>
        ))}
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((doc, i) => {
          const status = statusStyles[doc.status] || statusStyles.uploaded;
          const catColor = categoryColors[doc.documentType.category] || "";

          return (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-surface border border-border rounded-xl p-5 hover:border-gold/20 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded border ${catColor}`}
                  >
                    {doc.documentType.category}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded border ${status.color}`}
                  >
                    {status.label}
                  </span>
                </div>
              </div>

              <h3 className="text-sm text-foreground font-medium mb-1 group-hover:text-gold transition-colors">
                {doc.title}
              </h3>
              <p className="text-xs text-text-muted mb-3">
                {doc.documentType.name}
              </p>

              <div className="flex items-center justify-between text-[10px] text-text-muted">
                <span>{doc.fileName}</span>
                <span>{formatFileSize(doc.fileSize)}</span>
              </div>

              {doc.documentDate && (
                <div className="mt-2 text-[10px] text-text-muted">
                  Date du document :{" "}
                  {new Date(doc.documentDate).toLocaleDateString("fr-FR")}
                </div>
              )}

              {/* Encrypted indicator */}
              <div className="mt-3 pt-3 border-t border-border flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-gold/50" />
                <span className="text-[9px] text-text-muted tracking-wider uppercase">
                  Chiffre AES-256
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </PageWrapper>
  );
}
