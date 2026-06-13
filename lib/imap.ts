import { ImapFlow } from "imapflow";

export function createImapClient() {
  return new ImapFlow({
    host: process.env.MAIL_HOST!,
    port: Number(process.env.IMAP_PORT ?? 993),
    secure: true,
    auth: {
      user: process.env.MAIL_USER!,
      pass: process.env.MAIL_PASSWORD!,
    },
    logger: false,
  });
}

export interface EmailSummary {
  uid: number;
  subject: string;
  from: string;
  date: string;
  seen: boolean;
}

export interface EmailDetail extends EmailSummary {
  to: string;
  textBody: string;
  htmlBody: string;
}
