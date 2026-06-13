import { NextResponse } from "next/server";
import { createImapClient, EmailSummary } from "@/lib/imap";

export async function GET() {
  const client = createImapClient();
  try {
    await client.connect();
    await client.mailboxOpen("INBOX");

    const messages: EmailSummary[] = [];

    for await (const msg of client.fetch("1:50", {
      uid: true,
      envelope: true,
      flags: true,
    })) {
      const env = msg.envelope;
      if (!env) continue;
      messages.push({
        uid: msg.uid,
        subject: env.subject ?? "(no subject)",
        from: env.from?.[0]
          ? `${env.from[0].name ?? ""} <${env.from[0].address ?? ""}>`.trim()
          : "Unknown",
        date: env.date?.toISOString() ?? "",
        seen: msg.flags?.has("\\Seen") ?? false,
      });
    }

    messages.reverse();
    return NextResponse.json(messages);
  } finally {
    await client.logout();
  }
}
