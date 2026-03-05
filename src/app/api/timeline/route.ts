import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const events = await prisma.timelineEvent.findMany({
      orderBy: { eventDate: "desc" },
    });

    return NextResponse.json(
      events.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        domain: e.domain,
        severity: e.severity,
        correlationKey: e.correlationKey,
        eventDate: e.eventDate.toISOString(),
      }))
    );
  } catch (error) {
    console.error("Timeline API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
