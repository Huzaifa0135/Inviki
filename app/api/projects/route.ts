import { NextResponse } from "next/server";
import { prisma, DATABASE_NOT_CONFIGURED_MESSAGE } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface SceneInput {
  label: string;
  on: string;
  voice: string;
  clipId: string;
  clipTitle: string;
  note?: string;
  duration: number;
  relevance?: number;
  gate?: string;
}

interface SaveProjectInput {
  title: string;
  prompt: string;
  type: string;
  format?: string;
  duration?: number;
  brandColor?: string;
  job?: { brand?: string; price?: string; location?: string; phone?: string };
  socialText?: string;
  scenes: SceneInput[];
}

/** List saved projects (newest first). Graceful when no DATABASE_URL. */
export async function GET() {
  if (!prisma) {
    return NextResponse.json({
      databaseConfigured: false,
      message: DATABASE_NOT_CONFIGURED_MESSAGE,
      projects: [],
    });
  }
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { scenes: { orderBy: { position: "asc" } } },
    });
    return NextResponse.json({ databaseConfigured: true, projects });
  } catch (error) {
    console.error("GET /api/projects failed", error);
    return NextResponse.json(
      {
        databaseConfigured: true,
        message:
          "Database is configured but could not be reached. Is PostgreSQL running? Try `docker compose up -d` and `npm run db:migrate`.",
        projects: [],
      },
      { status: 503 }
    );
  }
}

/** Save a generated project + scenes + a generation history row. */
export async function POST(request: Request) {
  if (!prisma) {
    return NextResponse.json(
      { databaseConfigured: false, message: DATABASE_NOT_CONFIGURED_MESSAGE },
      { status: 503 }
    );
  }
  let body: SaveProjectInput;
  try {
    body = (await request.json()) as SaveProjectInput;
  } catch {
    return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.prompt?.trim() || !Array.isArray(body.scenes) || body.scenes.length === 0) {
    return NextResponse.json(
      { message: "prompt and at least one scene are required." },
      { status: 400 }
    );
  }
  try {
    const project = await prisma.project.create({
      data: {
        title: body.title || "Untitled Inviki video",
        prompt: body.prompt,
        type: body.type || "story",
        format: body.format || "vertical",
        duration: body.duration ?? 30,
        brandColor: body.brandColor || "#059669",
        brandName: body.job?.brand || null,
        price: body.job?.price || null,
        location: body.job?.location || null,
        phone: body.job?.phone || null,
        socialText: body.socialText || null,
        scenes: {
          create: body.scenes.map((s, i) => ({
            position: i,
            label: s.label,
            caption: s.on,
            voice: s.voice,
            clipId: s.clipId,
            clipTitle: s.clipTitle,
            note: s.note || "",
            duration: s.duration,
            relevance: s.relevance ?? 0,
            gate: s.gate || "",
          })),
        },
        generations: {
          create: {
            prompt: body.prompt,
            type: body.type || "story",
            format: body.format || "vertical",
            duration: body.duration ?? 30,
          },
        },
      },
      include: { scenes: { orderBy: { position: "asc" } } },
    });
    return NextResponse.json({ databaseConfigured: true, project }, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects failed", error);
    return NextResponse.json(
      {
        databaseConfigured: true,
        message:
          "Could not save to PostgreSQL. Is it running and migrated? Try `docker compose up -d` and `npm run db:migrate`.",
      },
      { status: 503 }
    );
  }
}
