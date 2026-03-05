import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await prisma.user.findFirst({
      include: {
        documents: {
          include: { documentType: true },
        },
        timelineEvents: {
          orderBy: { eventDate: "desc" },
          take: 10,
        },
        audits: true,
        letters: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "No user found" }, { status: 404 });
    }

    // Calculate next critical action
    const pendingAudits = user.audits.filter((a) => a.status === "pending");
    const flaggedDocs = user.documents.filter((d) => d.status === "flagged");
    const draftLetters = user.letters.filter((l) => l.status === "draft" || l.status === "ready");

    let nextCriticalAction;
    if (flaggedDocs.length > 0) {
      nextCriticalAction = {
        title: "Document signale necessitant votre attention",
        description: `${flaggedDocs[0].title} - Des mentions obligatoires sont manquantes. Lancez un audit pour identifier les problemes.`,
        urgency: "high" as const,
        deadline: null,
      };
    } else if (pendingAudits.length > 0) {
      nextCriticalAction = {
        title: "Audit en attente",
        description: `${pendingAudits.length} audit(s) en attente de traitement.`,
        urgency: "medium" as const,
        deadline: null,
      };
    } else if (draftLetters.length > 0) {
      nextCriticalAction = {
        title: "Courrier pret a envoyer",
        description: `${draftLetters.length} courrier(s) genere(s) en attente d'envoi.`,
        urgency: "medium" as const,
        deadline: null,
      };
    } else {
      nextCriticalAction = {
        title: "Aucune action critique",
        description: "Tous vos dossiers sont a jour. Continuez a alimenter votre coffre-fort.",
        urgency: "low" as const,
        deadline: null,
      };
    }

    const dashboardData = {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        address: user.address,
        sovereigntyScore: user.sovereigntyScore,
        comfortClarity: user.comfortClarity,
        comfortControl: user.comfortControl,
        comfortCoverage: user.comfortCoverage,
        comfortCompliance: user.comfortCompliance,
        comfortConfidence: user.comfortConfidence,
        potentialGain: user.potentialGain,
      },
      potentialGain: user.potentialGain,
      sovereigntyScore: user.sovereigntyScore,
      comfortC5: {
        clarity: user.comfortClarity,
        control: user.comfortControl,
        coverage: user.comfortCoverage,
        compliance: user.comfortCompliance,
        confidence: user.comfortConfidence,
      },
      nextCriticalAction,
      recentEvents: user.timelineEvents.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        domain: e.domain,
        severity: e.severity,
        correlationKey: e.correlationKey,
        eventDate: e.eventDate.toISOString(),
      })),
      stats: {
        documentsCount: user.documents.length,
        auditsCompleted: user.audits.filter((a) => a.status === "completed").length,
        lettersSent: user.letters.filter((l) => l.status === "sent").length,
        pendingActions:
          pendingAudits.length + flaggedDocs.length + draftLetters.length,
      },
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
