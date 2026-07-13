"use client";

import { useState } from "react";

export default function ExportModal({ html, onClose }: { html: string; onClose: () => void }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "email-template.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
      <div className="flex h-full max-h-[90vh] w-full max-w-4xl flex-col rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
          <div className="flex gap-1 rounded-md bg-gray-100 p-1">
            <button
              onClick={() => setTab("preview")}
              className={`rounded px-3 py-1 text-sm font-medium ${
                tab === "preview" ? "bg-white shadow text-gray-800" : "text-gray-500"
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setTab("code")}
              className={`rounded px-3 py-1 text-sm font-medium ${
                tab === "code" ? "bg-white shadow text-gray-800" : "text-gray-500"
              }`}
            >
              HTML Code
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copy}
              className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {copied ? "Copied!" : "Copy HTML"}
            </button>
            <button
              onClick={download}
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Download .html
            </button>
            <button
              onClick={onClose}
              className="ml-2 rounded-md px-2 py-1.5 text-gray-400 hover:text-gray-700"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-gray-50">
          {tab === "preview" ? (
            <iframe title="Email preview" srcDoc={html} className="h-full w-full bg-white" />
          ) : (
            <textarea
              readOnly
              value={html}
              spellCheck={false}
              className="h-full w-full resize-none bg-gray-900 p-4 font-mono text-xs text-green-300 focus:outline-none"
            />
          )}
        </div>
        <div className="border-t border-gray-200 px-5 py-2 text-xs text-gray-400">
          Paste this HTML into Constant Contact&apos;s custom code / HTML editor when sending your
          campaign.
        </div>
      </div>
    </div>
  );
}
