import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST - Generate a letter from template
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { templateId, variables, recipient, subject } = body;

    const user = await prisma.user.findFirst();
    if (!user) {
      return NextResponse.json({ error: "No user found" }, { status: 404 });
    }

    const template = await prisma.letterTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      return NextResponse.json(
        { error: "Template not found" },
        { status: 404 }
      );
    }

    // Inject variables into template
    let generatedBody = template.bodyTemplate;
    const vars = variables as Record<string, string>;

    // Auto-inject user data
    const autoVars: Record<string, string> = {
      expediteur_nom: `${user.firstName} ${user.lastName}`,
      expediteur_adresse: user.address || "",
      date: new Date().toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      lieu: "Paris",
    };

    const allVars = { ...autoVars, ...vars };

    for (const [key, value] of Object.entries(allVars)) {
      generatedBody = generatedBody.replace(
        new RegExp(`\\{\\{${key}\\}\\}`, "g"),
        value
      );
    }

    // Create the letter
    const letter = await prisma.letter.create({
      data: {
        userId: user.id,
        templateId: template.id,
        recipient: recipient || "Destinataire",
        subject: subject || template.name,
        body: generatedBody,
        status: "draft",
      },
      include: { template: true },
    });

    return NextResponse.json({
      id: letter.id,
      recipient: letter.recipient,
      subject: letter.subject,
      body: letter.body,
      status: letter.status,
      generatedAt: letter.generatedAt.toISOString(),
      templateName: letter.template.name,
    });
  } catch (error) {
    console.error("Letter generate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
