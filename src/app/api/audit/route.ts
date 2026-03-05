import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - List all audits
export async function GET() {
  try {
    const audits = await prisma.audit.findMany({
      include: {
        document: {
          include: { documentType: true },
        },
      },
      orderBy: { startedAt: "desc" },
    });

    const formattedAudits = audits.map((audit) => ({
      id: audit.id,
      auditType: audit.auditType,
      status: audit.status,
      score: audit.score,
      findings: audit.findings ? JSON.parse(audit.findings) : [],
      startedAt: audit.startedAt.toISOString(),
      completedAt: audit.completedAt?.toISOString() || null,
      document: audit.document
        ? {
            id: audit.document.id,
            title: audit.document.title,
            fileName: audit.document.fileName,
            documentType: {
              code: audit.document.documentType.code,
              name: audit.document.documentType.name,
              category: audit.document.documentType.category,
            },
          }
        : null,
    }));

    return NextResponse.json(formattedAudits);
  } catch (error) {
    console.error("Audit GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Launch a new simulated audit
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documentId, auditType } = body;

    // Find user
    const user = await prisma.user.findFirst();
    if (!user) {
      return NextResponse.json({ error: "No user found" }, { status: 404 });
    }

    // Find document and its type
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: { documentType: true },
    });

    if (!document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // Simulated audit logic based on document type
    const requiredMentions = document.documentType.requiredMentions
      ? JSON.parse(document.documentType.requiredMentions)
      : [];

    const extractedData = document.extractedData
      ? JSON.parse(document.extractedData)
      : {};

    // Simulate finding/missing mentions
    const findings = simulateAudit(
      requiredMentions,
      extractedData,
      auditType,
      document.documentType.code
    );

    const score = Math.round(
      (findings.filter((f: { severity: string }) => f.severity === "ok").length /
        Math.max(findings.length, 1)) *
        100
    );

    // Create audit record
    const audit = await prisma.audit.create({
      data: {
        userId: user.id,
        documentId: document.id,
        auditType: auditType || "GENERAL",
        status: "completed",
        score,
        findings: JSON.stringify(findings),
        completedAt: new Date(),
      },
    });

    // Update document status based on score
    await prisma.document.update({
      where: { id: document.id },
      data: {
        status: score >= 80 ? "verified" : "flagged",
        analyzedAt: new Date(),
      },
    });

    return NextResponse.json({
      id: audit.id,
      auditType: audit.auditType,
      status: audit.status,
      score: audit.score,
      findings,
      startedAt: audit.startedAt.toISOString(),
      completedAt: audit.completedAt?.toISOString() || null,
    });
  } catch (error) {
    console.error("Audit POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

interface Finding {
  mention: string;
  found: boolean;
  details: string;
  severity: "ok" | "warning" | "critical";
}

function simulateAudit(
  requiredMentions: string[],
  extractedData: Record<string, unknown>,
  auditType: string,
  docTypeCode: string
): Finding[] {
  const findings: Finding[] = [];

  // Check for RGE-specific audit
  if (auditType === "MENTION_RGE" || docTypeCode === "FACTURE_RGE") {
    const hasRGE = extractedData.mentionRGE === true;
    const hasSIRET = !!extractedData.siret;

    findings.push({
      mention: "Mention RGE",
      found: hasRGE,
      details: hasRGE
        ? "Certification RGE presente sur la facture"
        : "ATTENTION : La mention RGE est absente. Le credit d'impot pourrait etre refuse.",
      severity: hasRGE ? "ok" : "critical",
    });

    findings.push({
      mention: "Numero RGE",
      found: hasRGE,
      details: hasRGE
        ? "Numero de certification RGE valide"
        : "Aucun numero de certification RGE trouve",
      severity: hasRGE ? "ok" : "critical",
    });

    if (extractedData.natureTravaux) {
      findings.push({
        mention: "Nature des travaux",
        found: true,
        details: `${extractedData.natureTravaux} - correctement indiquee`,
        severity: "ok",
      });
    }

    if (extractedData.tvaReduite !== undefined) {
      findings.push({
        mention: "TVA reduite",
        found: extractedData.tvaReduite === true,
        details:
          extractedData.tvaReduite === true
            ? "TVA a taux reduit appliquee"
            : "TVA au taux normal - verifier eligibilite",
        severity: extractedData.tvaReduite ? "ok" : "warning",
      });
    }

    findings.push({
      mention: "SIRET entreprise",
      found: hasSIRET,
      details: hasSIRET
        ? `SIRET verifie : ${extractedData.siret}`
        : "Numero SIRET absent de la facture",
      severity: hasSIRET ? "ok" : "warning",
    });

    return findings;
  }

  // General audit - check each required mention
  for (const mention of requiredMentions) {
    const mentionKey = mention.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z_]/g, "");
    const found = Object.keys(extractedData).some(
      (key) =>
        key.toLowerCase().includes(mentionKey) ||
        mentionKey.includes(key.toLowerCase())
    );

    findings.push({
      mention,
      found,
      details: found
        ? `${mention} - present et conforme`
        : `${mention} - non trouve dans le document`,
      severity: found ? "ok" : "warning",
    });
  }

  // If no required mentions defined, do a basic check
  if (findings.length === 0) {
    const dataKeys = Object.keys(extractedData);
    findings.push({
      mention: "Donnees extractibles",
      found: dataKeys.length > 0,
      details:
        dataKeys.length > 0
          ? `${dataKeys.length} champs de donnees extraits avec succes`
          : "Aucune donnee n'a pu etre extraite du document",
      severity: dataKeys.length > 0 ? "ok" : "warning",
    });
  }

  return findings;
}
