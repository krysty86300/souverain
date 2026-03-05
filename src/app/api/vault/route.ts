import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const documents = await prisma.document.findMany({
      include: { documentType: true },
      orderBy: { uploadedAt: "desc" },
    });

    return NextResponse.json(
      documents.map((d) => ({
        id: d.id,
        title: d.title,
        fileName: d.fileName,
        fileSize: d.fileSize,
        mimeType: d.mimeType,
        status: d.status,
        documentDate: d.documentDate?.toISOString() || null,
        uploadedAt: d.uploadedAt.toISOString(),
        documentType: {
          code: d.documentType.code,
          name: d.documentType.name,
          category: d.documentType.category,
        },
      }))
    );
  } catch (error) {
    console.error("Vault API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
