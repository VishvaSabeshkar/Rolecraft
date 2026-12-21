"use client";

import { Button } from "@/components/ui/Button";
import type { DataExport } from "@/lib/services/account";
import { toast } from "@/lib/toast";

// Your data → "Download my data". The page already read your data on the server (no GET API);
// this button only turns it into a .json file in the browser and starts the download.
export function DownloadDataButton({ data }: { data: DataExport }) {
  function download() {
    const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rolecraft-data-${data.exportedAt.slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    const count = data.analyses.length;
    toast(`Downloaded ${count} ${count === 1 ? "analysis" : "analyses"}.`);
  }

  return (
    <Button variant="secondary" onClick={download} className="self-start">
      Download my data (.json)
    </Button>
  );
}
