import { NextRequest, NextResponse } from "next/server";
import { createImapClient, EmailDetail } from "@/lib/imap";
import { simpleParser } from "mailparser";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ uid: string }> }
) {
  const { uid } = await params;
  const client = createImapClient();
  try {
    await client.connect();
    await client.mailboxOpen("INBOX");

    const uidNum = Number(uid);
    await client.messageFlagsAdd({ uid: uidNum }, ["\\Seen"], { uid: true });

    let detail: EmailDetail | null = null;

    for await (const msg of client.fetch(
      { uid: uidNum },
      { uid: true, envelope: true, flags: true, source: true },
      { uid: true }
    )) {
      if (!msg.source) continue;
      const parsed = await simpleParser(msg.source as Buffer);
      const env = msg.envelope;

      detail = {
        uid: msg.uid,
        subject: env?.subject ?? "(no subject)",
        from: env?.from?.[0]
          ? `${env.from[0].name ?? ""} <${env.from[0].address ?? ""}>`.trim()
          : "Unknown",
        to: env?.to?.[0]?.address ?? "",
        date: env?.date?.toISOString() ?? "",
        seen: true,
        textBody: (typeof parsed.text === "string" ? parsed.text : "").trim(),
        htmlBody: typeof parsed.html === "string" ? parsed.html : "",
      };
    }

    if (!detail) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(detail);
  } finally {
    await client.logout();
  }
}
