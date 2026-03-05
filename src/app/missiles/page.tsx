"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageWrapper from "@/components/PageWrapper";
import type { LetterTemplateData, GeneratedLetter } from "@/lib/types";

function buildInitialVars(requiredVars: string[]): Record<string, string> {
  const initialVars: Record<string, string> = {};
  for (const v of requiredVars) {
    if (v === "lieu") initialVars[v] = "Paris";
    else if (v === "date")
      initialVars[v] = new Date().toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    else if (v === "expediteur_nom") initialVars[v] = "Jean Dupont";
    else if (v === "expediteur_adresse")
      initialVars[v] = "42 rue de la Republique, 75011 Paris";
    else initialVars[v] = "";
  }
  return initialVars;
}

export default function MissilesPage() {
  const [templates, setTemplates] = useState<LetterTemplateData[]>([]);
  const [letters, setLetters] = useState<GeneratedLetter[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [recipient, setRecipient] = useState("");
  const [generating, setGenerating] = useState(false);
  const [viewLetter, setViewLetter] = useState<GeneratedLetter | null>(null);

  const fetchData = useCallback(() => {
    fetch("/api/letters")
      .then((r) => r.json())
      .then((data) => {
        setTemplates(data.templates);
        setLetters(data.letters);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplate),
    [templates, selectedTemplate]
  );

  const handleSelectTemplate = useCallback(
    (id: string) => {
      setSelectedTemplate(id);
      setViewLetter(null);
      const tpl = templates.find((t) => t.id === id);
      if (tpl) {
        setVariables(buildInitialVars(tpl.requiredVars));
      }
    },
    [templates]
  );

  const generateLetter = async () => {
    if (!selectedTemplate) return;
    setGenerating(true);

    try {
      const res = await fetch("/api/letters/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: selectedTemplate,
          variables,
          recipient,
          subject: activeTemplate?.name || "",
        }),
      });

      const letter = await res.json();
      setViewLetter(letter);
      setGenerating(false);
      fetchData();
    } catch {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Generateur de Missiles" subtitle="Chargement...">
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
      title="Generateur de Missiles"
      subtitle="Mises en demeure et courriers juridiques"
    >
      {/* Template Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-surface border border-border rounded-xl p-6 mb-8"
      >
        <h3 className="text-sm tracking-[0.15em] uppercase text-text-muted mb-4">
          Selectionner un modele
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => handleSelectTemplate(template.id)}
              className={`p-4 rounded-lg border text-left transition-all ${
                selectedTemplate === template.id
                  ? "border-gold/30 bg-gold/5"
                  : "border-border hover:border-gold/20 bg-background"
              }`}
            >
              <span
                className={`text-[10px] px-2 py-0.5 rounded border ${
                  template.category === "MISE_EN_DEMEURE"
                    ? "bg-danger/10 text-danger border-danger/20"
                    : "bg-warning/10 text-warning border-warning/20"
                } mb-2 inline-block`}
              >
                {template.category}
              </span>
              <h4 className="text-sm text-foreground mt-1">{template.name}</h4>
              <p className="text-[10px] text-text-muted mt-1">
                {template.requiredVars.length} variables
              </p>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Variable Form */}
      <AnimatePresence>
        {activeTemplate && !viewLetter && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-surface border border-border rounded-xl p-6 mb-8"
          >
            <h3 className="text-sm tracking-[0.15em] uppercase text-text-muted mb-4">
              Renseigner les variables
            </h3>

            <div className="mb-4">
              <label className="block text-xs text-text-muted mb-1">
                Destinataire
              </label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Nom et adresse du destinataire"
                className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-gold/50 transition-colors placeholder:text-text-muted/50"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeTemplate.requiredVars
                .filter(
                  (v) =>
                    !["expediteur_nom", "expediteur_adresse", "lieu", "date"].includes(v)
                )
                .map((varName) => (
                  <div key={varName}>
                    <label className="block text-xs text-text-muted mb-1">
                      {varName.replace(/_/g, " ")}
                    </label>
                    <input
                      type="text"
                      value={variables[varName] || ""}
                      onChange={(e) =>
                        setVariables((prev) => ({
                          ...prev,
                          [varName]: e.target.value,
                        }))
                      }
                      className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-gold/50 transition-colors"
                    />
                  </div>
                ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={generateLetter}
                disabled={generating}
                className="px-6 py-2.5 rounded-lg bg-gold/10 text-gold border border-gold/30 text-sm tracking-wide hover:bg-gold/20 transition-all disabled:opacity-30"
              >
                {generating ? "Generation..." : "Generer le courrier"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Generated Letter View */}
      <AnimatePresence>
        {viewLetter && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-surface border border-gold/20 rounded-xl p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm tracking-[0.15em] uppercase text-gold">
                Courrier genere
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewLetter(null)}
                  className="px-3 py-1.5 rounded-lg text-xs border border-border text-text-muted hover:text-foreground transition-colors"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(viewLetter.body);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs bg-gold/10 text-gold border border-gold/30 hover:bg-gold/20 transition-all"
                >
                  Copier
                </button>
              </div>
            </div>

            <div className="bg-background border border-border rounded-lg p-6">
              <div className="mb-4 pb-4 border-b border-border">
                <p className="text-xs text-text-muted">
                  Destinataire : {viewLetter.recipient}
                </p>
                <p className="text-xs text-text-muted">
                  Objet : {viewLetter.subject}
                </p>
              </div>
              <pre className="text-sm text-foreground whitespace-pre-wrap leading-relaxed" style={{ fontFamily: "var(--font-serif)" }}>
                {viewLetter.body}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Previous Letters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-surface border border-border rounded-xl p-6"
      >
        <h3 className="text-sm tracking-[0.15em] uppercase text-text-muted mb-4">
          Courriers generes
        </h3>

        {letters.length === 0 ? (
          <p className="text-xs text-text-muted">
            Aucun courrier genere. Selectionnez un modele ci-dessus.
          </p>
        ) : (
          <div className="space-y-3">
            {letters.map((letter, i) => (
              <motion.div
                key={letter.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-lg bg-background border border-border cursor-pointer hover:border-gold/20 transition-all"
                onClick={() => setViewLetter(letter)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-foreground">{letter.subject}</p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {letter.recipient}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded ${
                        letter.status === "ready"
                          ? "bg-success/10 text-success"
                          : "bg-warning/10 text-warning"
                      }`}
                    >
                      {letter.status === "ready" ? "Pret" : "Brouillon"}
                    </span>
                    <p className="text-[10px] text-text-muted mt-1">
                      {new Date(letter.generatedAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </PageWrapper>
  );
}
