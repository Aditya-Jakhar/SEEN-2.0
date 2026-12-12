"use client";

import { ChangeEvent, useState } from "react";
import { appConfig } from "@/lib/config";

export default function Home() {
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("Your conversation stays private until you choose to process it.");

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const validExtension = file.name.toLowerCase().endsWith(".txt");
    if (!validExtension) { setFileName(""); setMessage("Please choose a WhatsApp .txt export."); return; }
    if (file.size > appConfig.maxUploadBytes) { setFileName(""); setMessage("This file is larger than the 25 MB upload limit."); return; }
    setFileName(file.name);
    setMessage("File selected. Analysis will be enabled when ingestion is available.");
  }

  return (
    <main className="shell">
      <header className="topbar"><div className="wordmark">SEEN</div><div className="status">Private by design · early build</div></header>
      <section className="hero">
        <div><div className="eyebrow">Summarising Everything Everyone Neglected</div><h1>Your group chat has a mythology.</h1><p className="lede">SEEN turns your WhatsApp export into a thoughtful, evidence-backed portrait of the people, patterns, jokes, and fictional worlds hiding in plain sight.</p></div>
        <section className="upload-card" aria-labelledby="upload-heading"><h2 id="upload-heading">Bring a conversation</h2><p>Start with a WhatsApp text export. Media analysis comes later. No chat is uploaded by this foundation build.</p><input className="file-input" type="file" accept=".txt,text/plain" onChange={onFileChange} aria-label="Choose WhatsApp text export" />{fileName && <div className="notice" aria-live="polite">Selected: {fileName}</div>}<button className="primary" type="button" disabled={!fileName} onClick={() => setMessage("Ingestion is the next verified phase. Nothing has been uploaded.")}>Prepare my chat</button><div className="notice" aria-live="polite">{message}</div></section>
      </section>
      <section className="principles"><div><h3>Evidence first</h3><p>Measured statistics and message references will stay distinct from creative interpretation.</p></div><div><h3>Private by default</h3><p>Server-side secrets, ownership checks, deletion controls, and bounded uploads are part of the foundation.</p></div><div><h3>English output</h3><p>Multilingual conversations are welcome; reports and interface copy will be written in clear English.</p></div></section>
    </main>
  );
}
