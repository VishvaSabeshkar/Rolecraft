"use client";

import { useId, useRef, useState } from "react";

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB is plenty for a CV; bigger files are refused before reading.

// "Upload a Word file" under the CV box. The .docx is opened HERE, in the browser (mammoth),
// and only its text goes into the box. The file itself is never sent to RoleCraft or stored.
// mammoth is loaded only when someone picks a file, so the page stays light.
export function CvFileUpload({ onText }: { onText: (text: string) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);

  async function read(file: File) {
    setError(null);
    setStatus("");
    const name = file.name.toLowerCase();
    if (name.endsWith(".doc")) {
      setError(
        "Old .doc files can't be read here. In Word, choose File → Save As → Word Document (.docx), or paste the text.",
      );
      return;
    }
    if (!name.endsWith(".docx")) {
      setError("Choose a Word file that ends in .docx.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That file is over 2 MB. Paste the text instead.");
      return;
    }
    setReading(true);
    try {
      const mammoth = await import("mammoth");
      const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      const text = value.replace(/\n{3,}/g, "\n\n").trim();
      if (!text) {
        setError("We couldn't find any text in that file. Paste the text instead.");
      } else {
        onText(text);
        setStatus(
          `Added the text from ${file.name} (${text.length.toLocaleString("en-US")} characters). Check it before you analyze.`,
        );
      }
    } catch {
      setError(
        "We couldn't read that file. It may be damaged or password-protected. Paste the text instead.",
      );
    }
    setReading(false);
    // Picking the same file again should still fire a change.
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-col gap-2 pl-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <input
          ref={input}
          id={id}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="peer sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void read(file);
          }}
        />
        <label
          htmlFor={id}
          className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-dashed border-ink-muted/40 bg-surface px-4 text-sm font-semibold transition-colors hover:border-emerald peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald ${reading ? "pointer-events-none opacity-60" : ""}`}
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
          </svg>
          {reading ? "Reading…" : "Upload a Word file (.docx)"}
        </label>
        <span className="text-xs text-ink-muted">
          Read in your browser. The file is never uploaded.
        </span>
      </div>
      <p role="status" className="text-xs font-semibold text-success empty:hidden">
        {status}
      </p>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
