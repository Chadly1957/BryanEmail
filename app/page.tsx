"use client";

import { useState, useEffect, useCallback } from "react";

interface EmailSummary {
  uid: number;
  subject: string;
  from: string;
  date: string;
  seen: boolean;
}

interface EmailDetail extends EmailSummary {
  to: string;
  textBody: string;
  htmlBody: string;
}

type View = "inbox" | "read" | "compose";

export default function MailApp() {
  const [view, setView] = useState<View>("inbox");
  const [inbox, setInbox] = useState<EmailSummary[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<EmailDetail | null>(null);
  const [loadingEmail, setLoadingEmail] = useState(false);

  const [composeTo, setComposeTo] = useState("");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composeSending, setComposeSending] = useState(false);
  const [composeStatus, setComposeStatus] = useState<"" | "sent" | "error">("");
  const [replyMessageId, setReplyMessageId] = useState<string | undefined>();

  const fetchInbox = useCallback(async () => {
    setLoadingInbox(true);
    try {
      const res = await fetch("/api/inbox");
      setInbox(await res.json());
    } finally {
      setLoadingInbox(false);
    }
  }, []);

  useEffect(() => {
    fetchInbox();
  }, [fetchInbox]);

  const openEmail = async (uid: number) => {
    setView("read");
    setLoadingEmail(true);
    setSelectedEmail(null);
    try {
      const res = await fetch(`/api/email/${uid}`);
      const data: EmailDetail = await res.json();
      setSelectedEmail(data);
      setInbox((prev) =>
        prev.map((e) => (e.uid === uid ? { ...e, seen: true } : e))
      );
    } finally {
      setLoadingEmail(false);
    }
  };

  const startReply = () => {
    if (!selectedEmail) return;
    setComposeTo(selectedEmail.from);
    setComposeSubject(
      selectedEmail.subject.startsWith("Re:")
        ? selectedEmail.subject
        : `Re: ${selectedEmail.subject}`
    );
    setComposeBody(
      `\n\n---\nOn ${formatDate(selectedEmail.date)}, ${selectedEmail.from} wrote:\n${selectedEmail.textBody
        .split("\n")
        .map((l) => `> ${l}`)
        .join("\n")}`
    );
    setReplyMessageId(selectedEmail.uid.toString());
    setComposeStatus("");
    setView("compose");
  };

  const startCompose = () => {
    setComposeTo("");
    setComposeSubject("");
    setComposeBody("");
    setReplyMessageId(undefined);
    setComposeStatus("");
    setView("compose");
  };

  const sendEmail = async () => {
    setComposeSending(true);
    setComposeStatus("");
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
          replyTo: replyMessageId,
        }),
      });
      setComposeStatus(res.ok ? "sent" : "error");
    } catch {
      setComposeStatus("error");
    } finally {
      setComposeSending(false);
    }
  };

  const formatDate = (iso: string) => {
    if (!iso) return "";
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto shadow-sm">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <button
          onClick={() => setView("inbox")}
          className="text-xl font-semibold tracking-tight text-gray-800 hover:text-blue-600 transition-colors"
        >
          Inbox
        </button>
        <div className="flex gap-2">
          {view !== "inbox" && (
            <button
              onClick={() => setView("inbox")}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Back
            </button>
          )}
          <button
            onClick={startCompose}
            className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            Compose
          </button>
          {view === "inbox" && (
            <button
              onClick={fetchInbox}
              disabled={loadingInbox}
              className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors disabled:opacity-40"
            >
              {loadingInbox ? "Loading…" : "↻ Refresh"}
            </button>
          )}
        </div>
      </header>

      {/* Body */}
      <main className="flex-1 overflow-y-auto bg-white">
        {/* Inbox */}
        {view === "inbox" && (
          <div>
            {loadingInbox && inbox.length === 0 && (
              <div className="flex items-center justify-center h-64 text-gray-400">
                Loading inbox…
              </div>
            )}
            {!loadingInbox && inbox.length === 0 && (
              <div className="flex items-center justify-center h-64 text-gray-400">
                No messages
              </div>
            )}
            <ul className="divide-y divide-gray-100">
              {inbox.map((email) => (
                <li key={email.uid}>
                  <button
                    onClick={() => openEmail(email.uid)}
                    className="w-full text-left px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={`text-sm truncate max-w-xs ${
                          !email.seen
                            ? "font-semibold text-gray-900"
                            : "text-gray-600"
                        }`}
                      >
                        {email.from}
                      </span>
                      <span className="text-xs text-gray-400 shrink-0">
                        {formatDate(email.date)}
                      </span>
                    </div>
                    <div
                      className={`text-sm mt-0.5 truncate ${
                        !email.seen
                          ? "font-semibold text-gray-900"
                          : "text-gray-500"
                      }`}
                    >
                      {email.subject}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Read */}
        {view === "read" && (
          <div className="px-6 py-6 max-w-2xl">
            {loadingEmail && (
              <div className="text-gray-400">Loading message…</div>
            )}
            {selectedEmail && (
              <>
                <h1 className="text-xl font-semibold text-gray-900 mb-4">
                  {selectedEmail.subject}
                </h1>
                <div className="text-sm text-gray-500 space-y-1 mb-6">
                  <div>
                    <span className="font-medium text-gray-700">From:</span>{" "}
                    {selectedEmail.from}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">To:</span>{" "}
                    {selectedEmail.to}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Date:</span>{" "}
                    {formatDate(selectedEmail.date)}
                  </div>
                </div>
                <div className="border-t border-gray-100 pt-6">
                  {selectedEmail.htmlBody ? (
                    <div
                      className="prose prose-sm max-w-none text-gray-800"
                      dangerouslySetInnerHTML={{ __html: selectedEmail.htmlBody }}
                    />
                  ) : (
                    <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 leading-relaxed">
                      {selectedEmail.textBody}
                    </pre>
                  )}
                </div>
                <div className="mt-8">
                  <button
                    onClick={startReply}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
                  >
                    ↩ Reply
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Compose */}
        {view === "compose" && (
          <div className="px-6 py-6 max-w-2xl">
            <h2 className="text-lg font-semibold text-gray-800 mb-6">
              {replyMessageId ? "Reply" : "New Message"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  To
                </label>
                <input
                  type="email"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="recipient@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Subject"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  rows={14}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={sendEmail}
                  disabled={
                    composeSending ||
                    !composeTo ||
                    !composeSubject ||
                    !composeBody
                  }
                  className="px-5 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-40"
                >
                  {composeSending ? "Sending…" : "Send"}
                </button>
                {composeStatus === "sent" && (
                  <span className="text-sm text-green-600 font-medium">
                    Message sent!
                  </span>
                )}
                {composeStatus === "error" && (
                  <span className="text-sm text-red-600 font-medium">
                    Failed to send. Check your mail settings.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
