"use client";

import { ChangeEvent, useState } from "react";
import { appConfig } from "@/lib/config";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("Your conversation stays private until you choose to process it.");

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const validExtension = file.name.toLowerCase().endsWith(".txt");
    if (!validExtension) { setFileName(""); setMessage("Please choose a WhatsApp .txt export."); return; }
    if (file.size > appConfig.maxUploadBytes) { setFileName(""); setMessage("This file is larger than the 25 MB upload limit."); return; }
    setFile(file);
    setFileName(file.name);
    setMessage("File selected. Confirm permission to process it.");
  }

  async function prepareChat() {
    if (!file || !permissionConfirmed) return;
    setProcessing(true);
    setMessage("Processing the export locally on the server…");
    const form = new FormData();
    form.set("file", file);
    form.set("permissionConfirmed", "true");
    try {
      const response = await fetch("/api/ingest", { method: "POST", body: form });
      const body = await response.json() as { conversation?: { participants: { displayName: string }[]; type: string }; analytics?: { totalMessages: number }; error?: string };
      if (!response.ok) { setMessage(body.error ?? "The export could not be processed."); return; }
      setMessage(`Parsed ${body.analytics?.totalMessages ?? 0} messages from ${body.conversation?.participants.length ?? 0} participants. Analysis modules are next.`);
    } catch { setMessage("The export could not be processed safely. Please try again."); }
    finally { setProcessing(false); }
  }

  return (
    <main className="shell">
      <header className="topbar"><div className="wordmark">SEEN</div><div className="status">Private by design · early build</div></header>
      <section className="hero">
        <div><div className="eyebrow">Summarising Everything Everyone Neglected</div><h1>Your group chat has a mythology.</h1><p className="lede">SEEN turns your WhatsApp export into a thoughtful, evidence-backed portrait of the people, patterns, jokes, and fictional worlds hiding in plain sight.</p></div>
        <section className="upload-card" aria-labelledby="upload-heading"><h2 id="upload-heading">Bring a conversation</h2><p>Start with a WhatsApp text export. Media analysis comes later. Your export is parsed on the server and only a summary is returned.</p><input className="file-input" type="file" accept=".txt,text/plain" onChange={onFileChange} aria-label="Choose WhatsApp text export" />{fileName && <div className="notice" aria-live="polite">Selected: {fileName}</div>}<label className="notice"><input type="checkbox" checked={permissionConfirmed} onChange={(event) => setPermissionConfirmed(event.target.checked)} /> I have permission to process this conversation.</label><button className="primary" type="button" disabled={!fileName || !permissionConfirmed || processing} onClick={prepareChat}>{processing ? "Processing…" : "Prepare my chat"}</button><div className="notice" aria-live="polite">{message}</div></section>
      </section>
      <section className="principles"><div><h3>Evidence first</h3><p>Measured statistics and message references will stay distinct from creative interpretation.</p></div><div><h3>Private by default</h3><p>Server-side secrets, ownership checks, deletion controls, and bounded uploads are part of the foundation.</p></div><div><h3>English output</h3><p>Multilingual conversations are welcome; reports and interface copy will be written in clear English.</p></div></section>
    </main>
  );
}
