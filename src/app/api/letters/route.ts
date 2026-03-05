import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - List templates and generated letters
export async function GET() {
  try {
    const [templates, letters] = await Promise.all([
      prisma.letterTemplate.findMany(),
      prisma.letter.findMany({
        include: { template: true },
        orderBy: { generatedAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      templates: templates.map((t) => ({
        id: t.id,
        code: t.code,
        name: t.name,
        category: t.category,
        requiredVars: JSON.parse(t.requiredVars),
      })),
      letters: letters.map((l) => ({
        id: l.id,
        recipient: l.recipient,
        subject: l.subject,
        body: l.body,
        status: l.status,
        generatedAt: l.generatedAt.toISOString(),
        templateName: l.template.name,
      })),
    });
  } catch (error) {
    console.error("Letters GET error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
