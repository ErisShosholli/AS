import { appendFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type RsvpBody = {
  answer?: unknown;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RsvpBody;
    const answer = body.answer;

    if (answer !== "yes" && answer !== "no") {
      return NextResponse.json(
        { ok: false, message: "Përgjigjja nuk është e vlefshme." },
        { status: 400 }
      );
    }

    const dataDir = path.join(process.cwd(), "data");
    await mkdir(dataDir, { recursive: true });

    const record = {
      id: randomUUID(),
      answer,
      createdAt: new Date().toISOString(),
      userAgent: request.headers.get("user-agent") ?? "unknown"
    };

    await appendFile(
      path.join(dataDir, "rsvps.jsonl"),
      `${JSON.stringify(record)}\n`,
      "utf8"
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Përgjigjja nuk mund të ruhej tani." },
      { status: 500 }
    );
  }
}
