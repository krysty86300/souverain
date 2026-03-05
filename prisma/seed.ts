import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Souverain database...");

  // ============================================
  // TYPES DE DOCUMENTS (300 types indexables)
  // ============================================
  const documentTypes = await Promise.all([
    // SANTE
    prisma.documentType.create({
      data: {
        code: "CERFA_S6201",
        name: "Feuille de soins",
        category: "SANTE",
        description: "Feuille de soins pour remboursement",
        requiredMentions: JSON.stringify(["Numero AM", "Date soins", "Signature praticien"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "COMPTE_RENDU_MEDICAL",
        name: "Compte-rendu medical",
        category: "SANTE",
        description: "Compte-rendu de consultation ou hospitalisation",
        requiredMentions: JSON.stringify(["Identite patient", "Date", "Signature medecin", "Diagnostic"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "ORDONNANCE",
        name: "Ordonnance medicale",
        category: "SANTE",
        description: "Prescription medicale",
        requiredMentions: JSON.stringify(["Nom praticien", "RPPS", "Date", "Posologie"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "ARRET_TRAVAIL",
        name: "Arret de travail",
        category: "SANTE",
        description: "Certificat d'arret de travail initial ou prolongation",
        requiredMentions: JSON.stringify(["CERFA ref", "Date debut", "Date fin", "Signature medecin"]),
      },
    }),
    // TRAVAIL
    prisma.documentType.create({
      data: {
        code: "BULLETIN_PAIE",
        name: "Bulletin de paie",
        category: "TRAVAIL",
        description: "Bulletin de salaire mensuel",
        requiredMentions: JSON.stringify(["Employeur SIRET", "Salaire brut", "Salaire net", "Cotisations", "Date"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "CONTRAT_TRAVAIL",
        name: "Contrat de travail",
        category: "TRAVAIL",
        description: "Contrat de travail CDI/CDD",
        requiredMentions: JSON.stringify(["Type contrat", "Date embauche", "Remuneration", "Convention collective"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "DECLARATION_AT",
        name: "Declaration Accident du Travail",
        category: "TRAVAIL",
        description: "Declaration d'accident du travail CERFA",
        requiredMentions: JSON.stringify(["CERFA 14463", "Date accident", "Circonstances", "Temoins"]),
      },
    }),
    // ASSURANCE
    prisma.documentType.create({
      data: {
        code: "CONTRAT_PREVOYANCE",
        name: "Contrat de Prevoyance",
        category: "ASSURANCE",
        description: "Contrat de prevoyance collective ou individuelle",
        requiredMentions: JSON.stringify(["Garanties ITT", "Garanties invalidite", "Franchise", "Cotisation"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "FACTURE_RGE",
        name: "Facture travaux RGE",
        category: "ASSURANCE",
        description: "Facture de travaux avec mention RGE obligatoire",
        requiredMentions: JSON.stringify(["Mention RGE", "Numero RGE", "Nature travaux", "TVA reduite", "SIRET"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "RELEVE_INDEMNITES",
        name: "Releve d'indemnites journalieres",
        category: "ASSURANCE",
        description: "Releve de paiement des IJ par la CPAM",
        requiredMentions: JSON.stringify(["Montant IJ", "Periode", "Carence", "Numero dossier"]),
      },
    }),
    // JURIDIQUE
    prisma.documentType.create({
      data: {
        code: "JUGEMENT_TRIBUNAL",
        name: "Jugement du tribunal",
        category: "JURIDIQUE",
        description: "Decision de justice",
        requiredMentions: JSON.stringify(["Numero RG", "Date decision", "Dispositif", "Voies de recours"]),
      },
    }),
    prisma.documentType.create({
      data: {
        code: "MISE_EN_DEMEURE",
        name: "Mise en demeure",
        category: "JURIDIQUE",
        description: "Courrier de mise en demeure",
        requiredMentions: JSON.stringify(["LRAR", "Delai", "Fondement juridique", "Montant reclame"]),
      },
    }),
  ]);

  // ============================================
  // TEMPLATES DE COURRIERS (Missiles)
  // ============================================
  const templates = await Promise.all([
    prisma.letterTemplate.create({
      data: {
        code: "MED_PREVOYANCE_01",
        name: "Mise en demeure - Activation Prevoyance",
        category: "MISE_EN_DEMEURE",
        bodyTemplate: `{{lieu}}, le {{date}}

{{expediteur_nom}}
{{expediteur_adresse}}

A l'attention de :
{{destinataire_nom}}
{{destinataire_adresse}}

Objet : MISE EN DEMEURE - Activation des garanties Prevoyance
Ref. Contrat : {{numero_contrat}}
LRAR N : {{numero_lrar}}

Madame, Monsieur,

Par la presente, je vous mets en demeure de proceder, sous un delai de QUINZE (15) jours a compter de la reception de ce courrier, a l'activation de mes garanties de prevoyance au titre du contrat reference {{numero_contrat}}.

En effet, suite a mon arret de travail en date du {{date_arret}}, consecutive a {{motif_arret}}, je suis en droit de beneficier des indemnites journalieres complementaires prevues par ledit contrat.

Malgre ma declaration effectuee le {{date_declaration}} et les pieces justificatives transmises, aucune indemnisation ne m'a ete versee a ce jour, soit un prejudice estime a {{montant_reclame}} EUR.

Je vous rappelle que le defaut d'execution de vos obligations contractuelles engage votre responsabilite au titre des articles 1231-1 et suivants du Code civil.

A defaut de regularisation dans le delai imparti, je me verrai dans l'obligation de saisir la juridiction competente aux fins d'obtenir l'execution forcee du contrat, assortie de dommages et interets.

Veuillez agreer, Madame, Monsieur, l'expression de mes salutations distinguees.

{{expediteur_nom}}
Piece jointe : Copie du contrat de prevoyance`,
        requiredVars: JSON.stringify([
          "lieu",
          "date",
          "expediteur_nom",
          "expediteur_adresse",
          "destinataire_nom",
          "destinataire_adresse",
          "numero_contrat",
          "numero_lrar",
          "date_arret",
          "motif_arret",
          "date_declaration",
          "montant_reclame",
        ]),
      },
    }),
    prisma.letterTemplate.create({
      data: {
        code: "MED_EMPLOYEUR_AT",
        name: "Mise en demeure - Reconnaissance AT Employeur",
        category: "MISE_EN_DEMEURE",
        bodyTemplate: `{{lieu}}, le {{date}}

{{expediteur_nom}}
{{expediteur_adresse}}

A l'attention de :
{{destinataire_nom}} (Employeur)
{{destinataire_adresse}}
SIRET : {{siret_employeur}}

Objet : MISE EN DEMEURE - Declaration d'Accident du Travail
LRAR N : {{numero_lrar}}

Madame, Monsieur le Directeur,

Je constate que l'accident survenu le {{date_accident}} sur mon lieu de travail, dans les circonstances suivantes : {{circonstances}}, n'a toujours pas fait l'objet d'une declaration aupres de la CPAM, en violation de l'article L.441-2 du Code de la Securite sociale.

Je vous rappelle que cette declaration doit etre effectuee dans un delai de 48 heures. Le manquement a cette obligation est passible de sanctions penales (article R.471-3 du CSS).

Je vous mets en demeure de proceder a cette declaration sous CINQ (5) jours ouvrables.

A defaut, je procederai moi-meme a cette declaration et me reserve le droit de porter plainte pour non-declaration d'accident du travail.

Veuillez agreer mes salutations distinguees.

{{expediteur_nom}}`,
        requiredVars: JSON.stringify([
          "lieu",
          "date",
          "expediteur_nom",
          "expediteur_adresse",
          "destinataire_nom",
          "destinataire_adresse",
          "siret_employeur",
          "numero_lrar",
          "date_accident",
          "circonstances",
        ]),
      },
    }),
    prisma.letterTemplate.create({
      data: {
        code: "REC_CPAM_IJ",
        name: "Reclamation CPAM - Indemnites Journalieres",
        category: "RECLAMATION",
        bodyTemplate: `{{lieu}}, le {{date}}

{{expediteur_nom}}
N Securite Sociale : {{numero_ss}}
{{expediteur_adresse}}

CPAM de {{departement}}
{{adresse_cpam}}

Objet : Reclamation - Retard de versement des indemnites journalieres
Dossier : {{numero_dossier}}

Madame, Monsieur,

Je me permets de vous adresser la presente reclamation concernant le retard de versement de mes indemnites journalieres relatives a mon arret de travail du {{date_debut_arret}} au {{date_fin_arret}}.

A ce jour, le montant de {{montant_du}} EUR reste impaye, generant des difficultes financieres significatives.

Je vous prie de bien vouloir regulariser cette situation dans les meilleurs delais et de m'adresser un echeancier de paiement.

Dans l'attente de votre reponse, veuillez agreer mes salutations distinguees.

{{expediteur_nom}}`,
        requiredVars: JSON.stringify([
          "lieu",
          "date",
          "expediteur_nom",
          "numero_ss",
          "expediteur_adresse",
          "departement",
          "adresse_cpam",
          "numero_dossier",
          "date_debut_arret",
          "date_fin_arret",
          "montant_du",
        ]),
      },
    }),
  ]);

  // ============================================
  // UTILISATEUR DE TEST
  // ============================================
  const user = await prisma.user.create({
    data: {
      email: "jean.dupont@test.souverain.fr",
      firstName: "Jean",
      lastName: "Dupont",
      phone: "06 12 34 56 78",
      address: "42 rue de la Republique, 75011 Paris",
      sovereigntyScore: 62,
      comfortClarity: 75,
      comfortControl: 45,
      comfortCoverage: 80,
      comfortCompliance: 55,
      comfortConfidence: 60,
      potentialGain: 14750.0,
    },
  });

  // ============================================
  // DOCUMENTS DU COFFRE-FORT
  // ============================================
  const docs = await Promise.all([
    prisma.document.create({
      data: {
        userId: user.id,
        documentTypeId: documentTypes[6].id, // DECLARATION_AT
        title: "Declaration AT - Chute entrepot",
        fileName: "declaration_at_20250915.pdf",
        fileSize: 245000,
        mimeType: "application/pdf",
        status: "verified",
        documentDate: new Date("2025-09-15"),
        analyzedAt: new Date("2025-09-16"),
        extractedData: JSON.stringify({
          dateAccident: "2025-09-15",
          lieu: "Entrepot B - Zone de chargement",
          circonstances: "Chute de plain-pied sur sol mouille",
          temoins: "Marie Martin, Pierre Leroy",
        }),
      },
    }),
    prisma.document.create({
      data: {
        userId: user.id,
        documentTypeId: documentTypes[3].id, // ARRET_TRAVAIL
        title: "Arret de travail initial - 45 jours",
        fileName: "arret_travail_initial.pdf",
        fileSize: 189000,
        mimeType: "application/pdf",
        status: "verified",
        documentDate: new Date("2025-09-15"),
        analyzedAt: new Date("2025-09-16"),
        extractedData: JSON.stringify({
          dateDebut: "2025-09-15",
          dateFin: "2025-10-30",
          motif: "Traumatisme lombaire suite AT",
          prescripteur: "Dr. Moreau",
        }),
      },
    }),
    prisma.document.create({
      data: {
        userId: user.id,
        documentTypeId: documentTypes[7].id, // CONTRAT_PREVOYANCE
        title: "Contrat Prevoyance Collective - AXA",
        fileName: "contrat_prevoyance_axa.pdf",
        fileSize: 1250000,
        mimeType: "application/pdf",
        status: "analyzed",
        documentDate: new Date("2024-01-01"),
        analyzedAt: new Date("2025-09-17"),
        extractedData: JSON.stringify({
          assureur: "AXA Prevoyance",
          numeroContrat: "PV-2024-78542",
          garantieITT: "80% du salaire brut",
          franchise: "90 jours",
          dateEffet: "2024-01-01",
        }),
      },
    }),
    prisma.document.create({
      data: {
        userId: user.id,
        documentTypeId: documentTypes[4].id, // BULLETIN_PAIE
        title: "Bulletin de paie - Septembre 2025",
        fileName: "bulletin_paie_sept2025.pdf",
        fileSize: 98000,
        mimeType: "application/pdf",
        status: "verified",
        documentDate: new Date("2025-09-30"),
        extractedData: JSON.stringify({
          employeur: "LogiTrans SAS",
          siret: "442 156 789 00012",
          salaireBrut: 2850.0,
          salaireNet: 2230.0,
          periode: "Septembre 2025",
        }),
      },
    }),
    prisma.document.create({
      data: {
        userId: user.id,
        documentTypeId: documentTypes[8].id, // FACTURE_RGE
        title: "Facture isolation combles - Sans mention RGE",
        fileName: "facture_isolation_2025.pdf",
        fileSize: 156000,
        mimeType: "application/pdf",
        status: "flagged",
        documentDate: new Date("2025-06-15"),
        analyzedAt: new Date("2025-06-16"),
        extractedData: JSON.stringify({
          entreprise: "IsolPlus SARL",
          montantTTC: 8500.0,
          natureTravaux: "Isolation des combles perdus",
          mentionRGE: false,
          tvaReduite: true,
        }),
      },
    }),
  ]);

  // ============================================
  // TIMELINE - Correlation AT / Prevoyance
  // ============================================
  const correlationKey = "AT-2025-09-15";

  await Promise.all([
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "Accident du Travail - Chute entrepot",
        description:
          "Chute de plain-pied sur sol mouille dans l'entrepot B. Traumatisme lombaire diagnostique.",
        domain: "MEDICAL",
        severity: "critical",
        correlationKey,
        eventDate: new Date("2025-09-15"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "Declaration AT transmise a la CPAM",
        description:
          "Declaration d'accident du travail envoyee par l'employeur LogiTrans SAS.",
        domain: "ADMINISTRATIF",
        severity: "info",
        correlationKey,
        eventDate: new Date("2025-09-17"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "Arret de travail initial - 45 jours",
        description: "Arret prescrit par Dr. Moreau du 15/09 au 30/10/2025.",
        domain: "MEDICAL",
        severity: "warning",
        correlationKey,
        eventDate: new Date("2025-09-15"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "Activation Prevoyance - EN ATTENTE",
        description:
          "Demande d'activation des garanties ITT aupres d'AXA Prevoyance. Contrat PV-2024-78542. Franchise de 90 jours.",
        domain: "FINANCIER",
        severity: "warning",
        correlationKey,
        eventDate: new Date("2025-09-20"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "CORRELATION DETECTEE : AT + Prevoyance ITT",
        description:
          "Le systeme a detecte que l'arret de travail consecutive a l'AT du 15/09 active potentiellement la garantie ITT du contrat AXA PV-2024-78542. Gain potentiel estime : 6 840 EUR (80% de 2 850 EUR x 3 mois apres franchise).",
        domain: "FINANCIER",
        severity: "success",
        correlationKey,
        eventDate: new Date("2025-09-21"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "IJ CPAM - Premier versement recu",
        description:
          "Indemnites journalieres : 47,43 EUR/jour. Versement de 1 422,90 EUR pour la periode du 18/09 au 17/10.",
        domain: "FINANCIER",
        severity: "success",
        correlationKey,
        eventDate: new Date("2025-10-20"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "Prolongation arret de travail - 30 jours",
        description:
          "Prolongation prescrite par Dr. Moreau jusqu'au 30/11/2025. IRM lombaire prevue.",
        domain: "MEDICAL",
        severity: "warning",
        correlationKey,
        eventDate: new Date("2025-10-28"),
      },
    }),
    // Evenement non correle - Facture RGE
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "ALERTE : Facture sans mention RGE",
        description:
          "La facture IsolPlus SARL de 8 500 EUR pour isolation des combles ne comporte pas la mention RGE obligatoire. Credit d'impot potentiellement refuse.",
        domain: "FINANCIER",
        severity: "critical",
        eventDate: new Date("2025-06-16"),
      },
    }),
    prisma.timelineEvent.create({
      data: {
        userId: user.id,
        title: "Echeance franchise Prevoyance",
        description:
          "Fin de la periode de franchise de 90 jours. Les indemnites complementaires AXA devraient etre activees a partir du 14/12/2025.",
        domain: "FINANCIER",
        severity: "warning",
        correlationKey,
        eventDate: new Date("2025-12-14"),
      },
    }),
  ]);

  // ============================================
  // AUDITS DE TEST
  // ============================================
  await Promise.all([
    prisma.audit.create({
      data: {
        userId: user.id,
        documentId: docs[4].id, // Facture RGE flagged
        auditType: "MENTION_RGE",
        status: "completed",
        score: 35,
        findings: JSON.stringify([
          {
            mention: "Mention RGE",
            found: false,
            details: "La mention RGE est absente de la facture",
            severity: "critical",
          },
          {
            mention: "Numero RGE",
            found: false,
            details: "Aucun numero de certification RGE",
            severity: "critical",
          },
          {
            mention: "Nature travaux",
            found: true,
            details: "Isolation des combles perdus - correctement indiquee",
            severity: "ok",
          },
          {
            mention: "TVA reduite",
            found: true,
            details: "TVA a 5.5% appliquee",
            severity: "ok",
          },
          {
            mention: "SIRET",
            found: false,
            details: "Numero SIRET de l'entreprise absent",
            severity: "warning",
          },
        ]),
        completedAt: new Date("2025-06-16"),
      },
    }),
    prisma.audit.create({
      data: {
        userId: user.id,
        documentId: docs[3].id, // Bulletin de paie
        auditType: "CONFORMITE_PAIE",
        status: "completed",
        score: 92,
        findings: JSON.stringify([
          {
            mention: "Employeur SIRET",
            found: true,
            details: "SIRET 442 156 789 00012 verifie",
            severity: "ok",
          },
          {
            mention: "Salaire brut",
            found: true,
            details: "2 850,00 EUR correctement mentionne",
            severity: "ok",
          },
          {
            mention: "Salaire net",
            found: true,
            details: "2 230,00 EUR correctement mentionne",
            severity: "ok",
          },
          {
            mention: "Cotisations",
            found: true,
            details: "Toutes les lignes de cotisations presentes",
            severity: "ok",
          },
          {
            mention: "Date",
            found: true,
            details: "Septembre 2025",
            severity: "ok",
          },
        ]),
        completedAt: new Date("2025-10-01"),
      },
    }),
  ]);

  // ============================================
  // COURRIER GENERE (Exemple)
  // ============================================
  await prisma.letter.create({
    data: {
      userId: user.id,
      templateId: templates[0].id,
      recipient: "AXA Prevoyance - Service Indemnisation",
      subject: "MISE EN DEMEURE - Activation des garanties Prevoyance",
      body: `Paris, le 15 Decembre 2025

Jean Dupont
42 rue de la Republique, 75011 Paris

A l'attention de :
AXA Prevoyance - Service Indemnisation
313 Terrasses de l'Arche, 92727 Nanterre Cedex

Objet : MISE EN DEMEURE - Activation des garanties Prevoyance
Ref. Contrat : PV-2024-78542
LRAR N : 1A 234 567 890 1

Madame, Monsieur,

Par la presente, je vous mets en demeure de proceder, sous un delai de QUINZE (15) jours a compter de la reception de ce courrier, a l'activation de mes garanties de prevoyance au titre du contrat reference PV-2024-78542.

En effet, suite a mon arret de travail en date du 15 Septembre 2025, consecutive a un accident du travail (chute de plain-pied - traumatisme lombaire), je suis en droit de beneficier des indemnites journalieres complementaires prevues par ledit contrat.

Malgre ma declaration effectuee le 20 Septembre 2025 et les pieces justificatives transmises, aucune indemnisation ne m'a ete versee a ce jour, soit un prejudice estime a 6 840,00 EUR.

Je vous rappelle que le defaut d'execution de vos obligations contractuelles engage votre responsabilite au titre des articles 1231-1 et suivants du Code civil.

A defaut de regularisation dans le delai imparti, je me verrai dans l'obligation de saisir la juridiction competente aux fins d'obtenir l'execution forcee du contrat, assortie de dommages et interets.

Veuillez agreer, Madame, Monsieur, l'expression de mes salutations distinguees.

Jean Dupont
Piece jointe : Copie du contrat de prevoyance`,
      status: "ready",
    },
  });

  console.log("Seed completed successfully!");
  console.log(`- ${documentTypes.length} document types created`);
  console.log(`- ${templates.length} letter templates created`);
  console.log(`- 1 test user created (Jean Dupont)`);
  console.log(`- ${docs.length} documents created`);
  console.log(`- 9 timeline events created`);
  console.log(`- 2 audits created`);
  console.log(`- 1 letter generated`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
