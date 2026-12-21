"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { DataExport } from "@/lib/services/account";

// Your data → "Download my data". The page already read your data on the server (no GET API);
// this button only turns it into a .json file in the browser and starts the download.
export function DownloadDataButton({ data }: { data: DataExport }) {
  const [status, setStatus] = useState("");

  function download() {
    const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rolecraft-data-${data.exportedAt.slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus(`Downloaded ${data.analyses.length} analyses.`);
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button variant="secondary" onClick={download}>
        Download my data (.json)
      </Button>
      <p role="status" className="text-sm font-semibold text-success">
        {status}
      </p>
    </div>
  );
}
