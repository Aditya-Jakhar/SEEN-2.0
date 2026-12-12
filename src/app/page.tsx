"use client";

import { ChangeEvent, useState } from "react";
import { appConfig } from "@/lib/config";

type Report = { conversation: { type: string; participants: { displayName: string; messageCount: number }[] }; analytics: { totalMessages: number; participantMessageCounts: Record<string, number>; attachmentCount: number; deletedMessageCount: number; emojiCounts: Record<string, number> }; analysis: { intelligence: { topics: string[]; recurringJokes: string[]; references: string[]; observations: { title: string; detail: string; supportingMessageIds: string[] }[] } } };

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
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
    setMessage("Parsing the export and generating an evidence-backed report…");
    const form = new FormData();
    form.set("file", file);
    form.set("permissionConfirmed", "true");
    try {
      const response = await fetch("/api/analyze", { method: "POST", body: form });
      const body = await response.json() as Report & { error?: string };
      if (!response.ok) { setMessage(body.error ?? "The export could not be processed."); return; }
      setReport(body);
      setMessage(`Report ready: ${body.analytics.totalMessages} messages from ${body.conversation.participants.length} participants.`);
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
      {report && <section className="report" aria-labelledby="report-heading"><div className="eyebrow">Conversation report</div><h2 id="report-heading">What your chat keeps revealing</h2><div className="report-grid"><article><span className="metric">{report.analytics.totalMessages}</span><span className="metric-label">messages measured</span></article><article><span className="metric">{report.conversation.participants.length}</span><span className="metric-label">participants detected</span></article><article><span className="metric">{Object.keys(report.analytics.emojiCounts).length}</span><span className="metric-label">emoji signatures</span></article></div><div className="report-columns"><article><h3>Chat Wrapped</h3><p>Conversation type: {report.conversation.type}. Attachments: {report.analytics.attachmentCount}. Deleted messages: {report.analytics.deletedMessageCount}.</p><ul>{report.conversation.participants.map((participant) => <li key={participant.displayName}>{participant.displayName}: {participant.messageCount} messages</li>)}</ul></article><article><h3>Group intelligence</h3><ul>{report.analysis.intelligence.topics.slice(0, 6).map((topic) => <li key={topic}>{topic}</li>)}</ul>{report.analysis.intelligence.observations.slice(0, 3).map((observation) => <div className="observation" key={observation.title}><strong>{observation.title}</strong><p>{observation.detail}</p><small>Evidence: {observation.supportingMessageIds.length} message reference(s)</small></div>)}</article><article><h3>Lore seeds</h3><p>These recurring references and jokes are the starting points for the Lore archive.</p><ul>{[...report.analysis.intelligence.recurringJokes, ...report.analysis.intelligence.references].slice(0, 8).map((item) => <li key={item}>{item}</li>)}</ul></article></div></section>}
    </main>
  );
}
