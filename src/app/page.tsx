"use client";

import { ChangeEvent, useState } from "react";
import { appConfig } from "@/lib/config";

type Report = { conversationId: string; durable: boolean; conversation: { type: string; participants: { id: string; displayName: string; messageCount: number }[] }; analytics: { totalMessages: number; participantMessageCounts: Record<string, number>; attachmentCount: number; deletedMessageCount: number; emojiCounts: Record<string, number> }; analysis: { intelligence: { topics: string[]; recurringJokes: string[]; references: string[]; observations: { title: string; detail: string; supportingMessageIds: string[] }[] } }; lore: { items: { type: string; title: string; firstSeen: string | null }[] } };
type AskResult = { answer: string; citations: { messageId: string; reason: string }[]; uncertainty: string };
type UniverseResult = { seriesTitle: string; tagline: string; genre: string; setting: string; groupIdentity: string; cast: { displayName: string; role: string; archetype: string; superpower: string; weakness: string; characterArc: string; catchphrase: string; supportingMessageIds: string[] }[]; storyline: { plotSummary: string; mainConflict: string; seasonArc: string; episodes: { title: string; description: string }[]; finale: string; postCreditScene: string }; compatibility: { kind: string; participantIds: string[]; explanation: string; supportingMessageIds: string[] }[] };
type ProfileResult = { participant?: string; profile: { archetypeTitle: string; narrative: string; communicationFingerprint?: string; humourProfile?: string; humourStyle?: string; signatureSentence?: string; signatureTraits?: { title: string; detail: string; supportingMessageIds: string[] }[]; recurringPatterns?: { title: string; detail: string; supportingMessageIds: string[] }[]; awards?: { title: string; recipient: string; explanation: string; supportingMessageIds: string[] }[] }; model: string };

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [profile, setProfile] = useState<ProfileResult | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [askResult, setAskResult] = useState<AskResult | null>(null);
  const [universeType, setUniverseType] = useState("anime");
  const [universeTone, setUniverseTone] = useState("balanced");
  const [universeLoading, setUniverseLoading] = useState(false);
  const [universeResult, setUniverseResult] = useState<UniverseResult | null>(null);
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

  async function generateProfile(participantId?: string) {
    if (!file || !permissionConfirmed) return;
    setProfileLoading(true);
    const form = new FormData();
    form.set("file", file);
    form.set("permissionConfirmed", "true");
    if (participantId) form.set("participantId", participantId);
    try {
      const response = await fetch("/api/profiles", { method: "POST", body: form });
      const body = await response.json() as ProfileResult & { error?: string };
      if (!response.ok) { setMessage(body.error ?? "The profile could not be generated."); return; }
      setProfile(body);
      setMessage(`${body.participant ? `${body.participant}'s` : "Group"} profile is ready.`);
    } catch { setMessage("The profile could not be generated safely."); }
    finally { setProfileLoading(false); }
  }

  async function askAI() {
    if (!file || !permissionConfirmed || !question.trim()) return;
    setAskLoading(true);
    const form = new FormData();
    form.set("file", file);
    form.set("permissionConfirmed", "true");
    form.set("question", question);
    try {
      const response = await fetch("/api/ask", { method: "POST", body: form });
      const body = await response.json() as AskResult & { error?: string };
      if (!response.ok) { setMessage(body.error ?? "Ask AI could not answer that question."); return; }
      setAskResult(body);
    } catch { setMessage("Ask AI could not answer safely."); }
    finally { setAskLoading(false); }
  }

  async function createUniverse() {
    if (!file || !permissionConfirmed) return;
    setUniverseLoading(true);
    const form = new FormData();
    form.set("file", file);
    form.set("permissionConfirmed", "true");
    form.set("universe", universeType);
    form.set("tone", universeTone);
    try {
      const response = await fetch("/api/universe", { method: "POST", body: form });
      const body = await response.json() as UniverseResult & { error?: string };
      if (!response.ok) { setMessage(body.error ?? "The fictional universe could not be generated."); return; }
      setUniverseResult(body);
      setMessage("Your fictional universe is ready. Fictional content is clearly separated from measured chat evidence.");
    } catch { setMessage("The fictional universe could not be generated safely."); }
    finally { setUniverseLoading(false); }
  }

  async function deleteChat() {
    if (!report) return;
    if (!window.confirm("Delete this processed conversation from the current session?")) return;
    try {
      const response = await fetch(`/api/conversations/${report.conversationId}`, { method: "DELETE" });
      if (!response.ok) { setMessage("The conversation could not be deleted."); return; }
      setReport(null); setProfile(null); setAskResult(null); setUniverseResult(null); setQuestion(""); setMessage("Conversation deleted from this session.");
    } catch { setMessage("The conversation could not be deleted safely."); }
  }

  function startOver() {
    setFile(null); setFileName(""); setPermissionConfirmed(false); setReport(null); setProfile(null); setAskResult(null); setUniverseResult(null); setQuestion(""); setMessage("Choose another WhatsApp export when you are ready.");
  }

  return (
    <main className="shell">
      <header className="topbar"><div className="wordmark">SEEN</div><div className="status">Private by design · early build</div></header>
      <section className="hero">
        <div><div className="eyebrow">Summarising Everything Everyone Neglected</div><h1>Your group chat has a mythology.</h1><p className="lede">SEEN turns your WhatsApp export into a thoughtful, evidence-backed portrait of the people, patterns, jokes, and fictional worlds hiding in plain sight.</p></div>
        <section className="upload-card" aria-labelledby="upload-heading"><h2 id="upload-heading">Bring a conversation</h2><p>Start with a WhatsApp text export. Media analysis comes later. Your export is parsed on the server and only a summary is returned.</p><input className="file-input" type="file" accept=".txt,text/plain" onChange={onFileChange} aria-label="Choose WhatsApp text export" />{fileName && <div className="notice" aria-live="polite">Selected: {fileName}</div>}<label className="notice"><input type="checkbox" checked={permissionConfirmed} onChange={(event) => setPermissionConfirmed(event.target.checked)} /> I have permission to process this conversation.</label><button className="primary" type="button" disabled={!fileName || !permissionConfirmed || processing} onClick={prepareChat}>{processing ? "Processing…" : "Prepare my chat"}</button><div className="notice" aria-live="polite">{message}</div></section>
      </section>
      <section className="principles"><div><h3>Evidence first</h3><p>Measured statistics and message references will stay distinct from creative interpretation.</p></div><div><h3>Private by default</h3><p>Server-side secrets, ownership checks, deletion controls, and bounded uploads are part of the foundation.</p></div><div><h3>English output</h3><p>Multilingual conversations are welcome; reports and interface copy will be written in clear English.</p></div></section>
      {report && <section className="report" aria-labelledby="report-heading"><div className="eyebrow">Conversation report</div><h2 id="report-heading">What your chat keeps revealing</h2><div className="report-actions"><span className="storage-note">{report.durable ? "Stored in configured private storage." : "Local session mode — data is cleared when the server restarts."}</span><button className="secondary danger" type="button" onClick={deleteChat}>Delete conversation</button><button className="secondary" type="button" onClick={startOver}>Start over</button></div><div className="report-grid"><article><span className="metric">{report.analytics.totalMessages}</span><span className="metric-label">messages measured</span></article><article><span className="metric">{report.conversation.participants.length}</span><span className="metric-label">participants detected</span></article><article><span className="metric">{Object.keys(report.analytics.emojiCounts).length}</span><span className="metric-label">emoji signatures</span></article></div><div className="report-columns"><article><h3>Chat Wrapped</h3><p>Conversation type: {report.conversation.type}. Attachments: {report.analytics.attachmentCount}. Deleted messages: {report.analytics.deletedMessageCount}.</p><ul>{report.conversation.participants.map((participant) => <li key={participant.displayName}>{participant.displayName}: {participant.messageCount} messages</li>)}</ul><button className="secondary" type="button" disabled={profileLoading} onClick={() => generateProfile()}>{profileLoading ? "Generating…" : "Generate group profile"}</button></article><article><h3>Group intelligence</h3><ul>{report.analysis.intelligence.topics.slice(0, 6).map((topic) => <li key={topic}>{topic}</li>)}</ul>{report.analysis.intelligence.observations.slice(0, 3).map((observation) => <div className="observation" key={observation.title}><strong>{observation.title}</strong><p>{observation.detail}</p><small>Evidence: {observation.supportingMessageIds.length} message reference(s)</small></div>)}</article><article><h3>Lore museum</h3><p>Recurring references and jokes are preserved as seeds for the group&apos;s history.</p><ul>{report.lore.items.slice(0, 8).map((item) => <li key={`${item.type}-${item.title}`}>{item.title}</li>)}</ul></article></div><div className="people-list"><h3>People</h3>{report.conversation.participants.map((participant) => <button className="secondary" type="button" disabled={profileLoading} key={participant.id} onClick={() => generateProfile(participant.id)}>{profileLoading ? "Generating…" : `Generate ${participant.displayName}'s profile`}</button>)}</div>{profile && <article className="profile-card"><div className="eyebrow">{profile.participant ? `${profile.participant}'s profile` : "Group profile"}</div><h3>{profile.profile.archetypeTitle}</h3><p>{profile.profile.narrative}</p>{profile.profile.communicationFingerprint && <p><strong>Communication fingerprint:</strong> {profile.profile.communicationFingerprint}</p>}{profile.profile.humourProfile && <p><strong>Humour profile:</strong> {profile.profile.humourProfile}</p>}{profile.profile.humourStyle && <p><strong>Group humour:</strong> {profile.profile.humourStyle}</p>}{profile.profile.signatureSentence && <p><strong>Signature sentence:</strong> {profile.profile.signatureSentence}</p>}{profile.profile.signatureTraits?.map((trait) => <div className="observation" key={trait.title}><strong>{trait.title}</strong><p>{trait.detail}</p><small>Evidence: {trait.supportingMessageIds.length} message reference(s)</small></div>)}{profile.profile.recurringPatterns?.map((pattern) => <div className="observation" key={pattern.title}><strong>{pattern.title}</strong><p>{pattern.detail}</p><small>Evidence: {pattern.supportingMessageIds.length} message reference(s)</small></div>)}{profile.profile.awards?.map((award) => <div className="observation" key={award.title}><strong>{award.title}: {award.recipient}</strong><p>{award.explanation}</p><small>Evidence: {award.supportingMessageIds.length} message reference(s)</small></div>)}</article>}<article className="ask-card"><h3>Ask AI</h3><p>Ask a question about this conversation. Answers cite retrieved message IDs and disclose uncertainty.</p><input value={question} maxLength={500} onChange={(event) => setQuestion(event.target.value)} placeholder="What topics keep coming back?" aria-label="Ask a question about the conversation" /><button className="secondary" type="button" disabled={askLoading || !question.trim()} onClick={askAI}>{askLoading ? "Thinking…" : "Ask"}</button>{askResult && <div className="observation"><p>{askResult.answer}</p><small>{askResult.citations.length} supporting message reference(s). {askResult.uncertainty}</small></div>}</article><article className="universe-card"><h3>Fictional Universe</h3><p>Creative adaptation only — fictional events are not claims about what happened in the chat.</p><select value={universeType} onChange={(event) => setUniverseType(event.target.value)} aria-label="Choose fictional universe"><option>anime</option><option>superhero</option><option>sitcom</option><option>fantasy kingdom</option><option>horror movie</option><option>school drama</option><option>custom</option></select><select value={universeTone} onChange={(event) => setUniverseTone(event.target.value)} aria-label="Choose storytelling tone"><option>balanced</option><option>comedy</option><option>drama</option><option>dark comedy</option><option>epic</option></select><button className="secondary" type="button" disabled={universeLoading} onClick={createUniverse}>{universeLoading ? "Creating…" : "Create universe"}</button>{universeResult && <div className="universe-result"><div className="eyebrow">{universeResult.genre}</div><h3>{universeResult.seriesTitle}</h3><p><strong>{universeResult.tagline}</strong></p><p>{universeResult.groupIdentity}</p><h4>Cast</h4>{universeResult.cast.map((character) => <div className="observation" key={character.displayName}><strong>{character.displayName} — {character.role}</strong><p>{character.archetype}. {character.characterArc}</p><small>Evidence: {character.supportingMessageIds.length} message reference(s)</small></div>)}<h4>Season</h4><p>{universeResult.storyline.plotSummary}</p><ul>{universeResult.storyline.episodes.slice(0, 5).map((episode) => <li key={episode.title}><strong>{episode.title}:</strong> {episode.description}</li>)}</ul></div>}</article></section>}
    </main>
  );
}
