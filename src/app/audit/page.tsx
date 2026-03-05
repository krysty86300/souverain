"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "@/components/PageWrapper";
import type { AuditResult, AuditFinding, DocumentData } from "@/lib/types";

const severityBadge: Record<string, string> = {
  ok: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/10 text-warning border-warning/20",
  critical: "bg-danger/10 text-danger border-danger/20",
};

export default function AuditPage() {
  const [audits, setAudits] = useState<AuditResult[]>([]);
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [selectedDoc, setSelectedDoc] = useState<string>("");
  const [latestResult, setLatestResult] = useState<AuditResult | null>(null);

  const fetchData = useCallback(() => {
    Promise.all([
      fetch("/api/audit").then((r) => r.json()),
      fetch("/api/vault").then((r) => r.json()),
    ]).then(([auditData, vaultData]) => {
      setAudits(auditData);
      setDocuments(vaultData);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const runAudit = async () => {
    if (!selectedDoc) return;

    setScanning(true);
    setScanProgress(0);
    setLatestResult(null);

    // Simulate scanning progress
    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    try {
      const doc = documents.find((d) => d.id === selectedDoc);
      const auditType = doc?.documentType.code === "FACTURE_RGE" ? "MENTION_RGE" : "GENERAL";

      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: selectedDoc, auditType }),
      });

      const result = await res.json();
      clearInterval(progressInterval);
      setScanProgress(100);

      setTimeout(() => {
        setLatestResult(result);
        setScanning(false);
        setScanProgress(0);
        fetchData();
      }, 500);
    } catch {
      clearInterval(progressInterval);
      setScanning(false);
      setScanProgress(0);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Module d'Audit" subtitle="Chargement...">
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
      title="Module d'Audit"
      subtitle="Verification automatisee des mentions obligatoires"
    >
      {/* Scanner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface border border-border rounded-xl p-6 mb-8"
      >
        <h3 className="text-sm tracking-[0.15em] uppercase text-text-muted mb-4">
          Lancer un audit
        </h3>

        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs text-text-muted mb-2">
              Document a analyser
            </label>
            <select
              value={selectedDoc}
              onChange={(e) => setSelectedDoc(e.target.value)}
              className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-gold/50 transition-colors"
            >
              <option value="">Selectionner un document...</option>
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  [{doc.documentType.category}] {doc.title}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={runAudit}
            disabled={!selectedDoc || scanning}
            className="px-6 py-2.5 rounded-lg bg-gold/10 text-gold border border-gold/30 text-sm tracking-wide hover:bg-gold/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            {scanning ? "Analyse en cours..." : "Scanner"}
          </button>
        </div>

        {/* Progress bar */}
        <AnimatePresence>
          {scanning && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4"
            >
              <div className="flex items-center justify-between text-xs text-text-muted mb-1">
                <span>Analyse du document...</span>
                <span>{Math.round(scanProgress)}%</span>
              </div>
              <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gold rounded-full"
                  style={{ width: `${scanProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <div className="mt-2 space-y-1">
                {scanProgress > 10 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] text-text-muted"
                  >
                    ◈ Extraction des metadonnees...
                  </motion.p>
                )}
                {scanProgress > 35 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] text-text-muted"
                  >
                    ◈ Verification des mentions obligatoires...
                  </motion.p>
                )}
                {scanProgress > 60 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] text-text-muted"
                  >
                    ◈ Calcul du score de conformite...
                  </motion.p>
                )}
                {scanProgress > 85 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] text-gold"
                  >
                    ◈ Finalisation du rapport...
                  </motion.p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Latest Result */}
      <AnimatePresence>
        {latestResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-surface border border-gold/20 rounded-xl p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm tracking-[0.15em] uppercase text-gold">
                Resultat de l&apos;audit
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-text-muted">Score :</span>
                <span
                  className={`text-2xl ${
                    (latestResult.score ?? 0) >= 80
                      ? "text-success"
                      : (latestResult.score ?? 0) >= 50
                      ? "text-warning"
                      : "text-danger"
                  }`}
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {latestResult.score}/100
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {latestResult.findings.map((finding: AuditFinding, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-lg bg-background border border-border"
                >
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded border shrink-0 mt-0.5 ${severityBadge[finding.severity]}`}
                  >
                    {finding.found ? "PRESENT" : "ABSENT"}
                  </span>
                  <div>
                    <p className="text-sm text-foreground">{finding.mention}</p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {finding.details}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Previous Audits */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-surface border border-border rounded-xl p-6"
      >
        <h3 className="text-sm tracking-[0.15em] uppercase text-text-muted mb-4">
          Historique des audits
        </h3>

        {audits.length === 0 ? (
          <p className="text-xs text-text-muted">
            Aucun audit effectue. Selectionnez un document et lancez un scan.
          </p>
        ) : (
          <div className="space-y-3">
            {audits.map((audit, i) => (
              <motion.div
                key={audit.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-lg bg-background border border-border"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gold">{audit.auditType}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                        audit.status === "completed"
                          ? "bg-success/10 text-success"
                          : "bg-warning/10 text-warning"
                      }`}
                    >
                      {audit.status}
                    </span>
                  </div>
                  <span
                    className={`text-lg ${
                      (audit.score ?? 0) >= 80
                        ? "text-success"
                        : (audit.score ?? 0) >= 50
                        ? "text-warning"
                        : "text-danger"
                    }`}
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {audit.score}/100
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {audit.findings.map((f: AuditFinding, j: number) => (
                    <span
                      key={j}
                      className={`text-[9px] px-1.5 py-0.5 rounded border ${severityBadge[f.severity]}`}
                    >
                      {f.mention}
                    </span>
                  ))}
                </div>

                <p className="text-[10px] text-text-muted mt-2">
                  {new Date(audit.startedAt).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </PageWrapper>
  );
}
