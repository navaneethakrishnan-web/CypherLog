import React, { useState } from "react";
import {
  X,
  ListFilter,
  BookOpen,
  Radio,
  Blocks,
  FileDown,
  ThumbsDown,
  CheckCircle2,
  Sparkles,
  Loader2,
  ShieldCheck,
  Brain,
  Link2,
  Star,
  Check,
  Fingerprint,
  User,
  Wifi,
  Monitor,
  Globe,
  Database,
  MessageSquare,
} from "lucide-react";
import {
  ACTIONS,
  EXPERTS,
  ROLES,
  SEVERITY_COLOR,
  THREAT_TAXONOMY,
  formatCountdown,
} from "../data/mockData";

export default function IncidentDrawer({
  inc,
  onClose,
  nowMs,
  slaDeadlines,
  role,
  assignments,
  onAssign,
  dismissed,
  onToggleDismiss,
  verifyResult,
  onVerifyOnChain,
  onExportReport,
  aiState,
  onAnalyzeWithAI,
  actionsTaken,
  onToggleAction,
  infoState,
  onFetchInfo,
  cid,
  notes,
  noteDraft,
  setNoteDraft,
  onAddNote,
}) {
  const [activeTab, setActiveTab] = useState("chain");
  const [evidenceOpen, setEvidenceOpen] = useState(null);

  if (!inc) return null;

  const tax = THREAT_TAXONOMY[inc.id] || (inc.category ? { category: inc.category, mitre: "Detected from traffic", playbook: "Review & contain suspicious source" } : null);
  const deadline = slaDeadlines[inc.id];
  const remaining = deadline != null ? deadline - nowMs : null;
  const aiEntry = aiState[inc.id];
  const infoEntry = infoState[inc.id];

  return (
    <div className="tt-overlay" onClick={onClose}>
      <div className="tt-drawer" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div>
            <span className="tt-badge teal">{inc.branch}</span>
            <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 6 }}>
              TICKET #{inc.ticket}
            </div>
          </div>
          <button
            type="button"
            className="tt-btn"
            onClick={onClose}
            style={{ padding: 6 }}
            aria-label="Close drawer"
          >
            <X size={16} />
          </button>
        </div>

        <h2 className="display" style={{ fontSize: 24, fontWeight: 700, marginTop: 10, letterSpacing: "0.02em", textTransform: "uppercase" }}>
          {inc.title}
          {dismissed[inc.id] && (
            <span className="tt-badge" style={{ marginLeft: 8, verticalAlign: "middle" }}>Dismissed</span>
          )}
        </h2>

        {tax && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
            <span className="tt-badge violet"><ListFilter size={10} /> {tax.category}</span>
            <span className="tt-badge">{tax.mitre}</span>
          </div>
        )}

        <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginTop: 12 }}>
          {inc.plain}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>ASSIGNED TO</span>
          <select
            className="tt-select"
            style={{ flex: 1, minWidth: 160 }}
            value={assignments[inc.id] || inc.assignedTo}
            onChange={(e) => onAssign(inc.id, e.target.value)}
            disabled={!ROLES[role].canAct}
          >
            {EXPERTS.map((ex) => (
              <option key={ex} value={ex}>{ex}</option>
            ))}
          </select>
        </div>

        {tax && (
          <div className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <BookOpen size={12} color="var(--teal)" /> {tax.playbook}
          </div>
        )}

        {remaining != null && (
          <div className={`tt-sla ${remaining < 5 * 60000 ? "urgent" : ""}`}>
            <Radio size={11} /> SLA: {formatCountdown(remaining)} left to first action {remaining <= 0 && "· ESCALATED"}
          </div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
          <button type="button" className="tt-btn" style={{ fontSize: 11.5, padding: "6px 10px" }} onClick={() => onVerifyOnChain(inc)}>
            <Blocks size={12} color="var(--teal)" /> Verify on ledger
          </button>
          <button type="button" className="tt-btn" style={{ fontSize: 11.5, padding: "6px 10px" }} onClick={() => onExportReport(inc)}>
            <FileDown size={12} color="var(--cyan)" /> Compliance report
          </button>
          <button
            type="button"
            className={`tt-btn ${dismissed[inc.id] ? "tt-btn-danger" : ""}`}
            style={{ fontSize: 11.5, padding: "6px 10px" }}
            onClick={() => onToggleDismiss(inc)}
          >
            <ThumbsDown size={12} /> {dismissed[inc.id] ? "Restore" : "Not an issue"}
          </button>
        </div>

        {verifyResult[inc.id] && (
          <div className="mono" style={{ fontSize: 10.5, color: "var(--teal)", marginTop: 10, wordBreak: "break-all", display: "flex", alignItems: "center", gap: 6 }}>
            <CheckCircle2 size={13} color="var(--green)" style={{ flexShrink: 0 }} />
            Verified · block #{verifyResult[inc.id].block} · {verifyResult[inc.id].hash} · {verifyResult[inc.id].at}
          </div>
        )}

        {/* Gemini Plain-Language Explanation */}
        <div className="tt-briefing" style={{ marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <span className="display" style={{ fontSize: 16, fontWeight: 700, letterSpacing: "0.03em", display: "flex", alignItems: "center", gap: 6 }}>
              <Sparkles size={14} color="var(--teal)" /> PLAIN-LANGUAGE AI READ
            </span>
            <button
              type="button"
              className="tt-btn tt-btn-primary"
              style={{ fontSize: 11.5, padding: "5px 11px" }}
              onClick={() => onAnalyzeWithAI(inc)}
              disabled={aiEntry?.loading}
            >
              {aiEntry?.loading ? <Loader2 size={12} className="tt-spin" /> : <Sparkles size={12} />}
              {aiEntry?.loading ? "Analyzing…" : aiEntry?.data ? "Re-run" : "Explain"}
            </button>
          </div>

          {!aiEntry && (
            <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 8 }}>
              Ask Gemini AI to explain this alert in plain English and recommend the safest first move for your office.
            </p>
          )}
          {aiEntry?.error && (
            <p style={{ fontSize: 12, color: "var(--red-soft)", marginTop: 8 }}>{aiEntry.error}</p>
          )}
          {aiEntry?.data && (
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--text)" }}>{aiEntry.data.summary}</p>
              <div style={{ fontSize: 12, color: "var(--cyan-soft)", display: "flex", alignItems: "center", gap: 6 }}>
                <ShieldCheck size={13} /> {aiEntry.data.risk_assessment}
              </div>
              {aiEntry.data.false_positive_likelihood && (
                <div style={{ fontSize: 12, color: "var(--amber)" }}>
                  False alarm likelihood: {aiEntry.data.false_positive_likelihood}
                </div>
              )}
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 8, fontSize: 12.5 }}>
                <span style={{ color: "var(--muted)" }}>Suggested first move: </span>
                <strong style={{ color: "var(--teal)" }}>
                  {ACTIONS.find((a) => a.key === aiEntry.data.recommended_action)?.label || aiEntry.data.recommended_action}
                </strong>
                <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>{aiEntry.data.reasoning}</p>
              </div>
            </div>
          )}
        </div>

        {/* Risk Meter */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 11 }} className="mono">
          <span style={{ color: "var(--muted)", display: "flex", alignItems: "center", gap: 5 }}>
            <Brain size={12} color="var(--teal)" /> RISK SCORE
          </span>
          <span style={{ color: SEVERITY_COLOR[inc.severity] }}>{inc.confidence}%</span>
        </div>
        <div style={{ height: 6, background: "var(--bg-main)", border: "1px solid var(--border)", borderRadius: 3, overflow: "hidden", marginTop: 6 }}>
          <div style={{ width: `${inc.confidence}%`, height: "100%", background: SEVERITY_COLOR[inc.severity] }} />
        </div>

        {/* Tabs */}
        <div className="tt-tab-bar">
          {[
            { id: "chain", label: "What Happened" },
            { id: "why", label: "Why Flagged" },
            { id: "cross", label: "Cross-Branch" },
            { id: "actions", label: "Actions & Notes" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tt-tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "chain" && (
          <div>
            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginBottom: 10 }}>
              EVENT SEQUENCE (IN ORDER)
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {inc.chain.map((stepText, i) => (
                <React.Fragment key={i}>
                  <div className="mono" style={{ fontSize: 12, padding: "10px 12px", background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 6 }}>
                    {stepText}
                  </div>
                  {i < inc.chain.length - 1 && (
                    <div style={{ width: 1, height: 14, background: "var(--border-bright)", marginLeft: 18 }} />
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", margin: "18px 0 8px" }}>
              WHAT TO CHECK FIRST
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {inc.steps.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 10, padding: "10px 12px", background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 6 }}>
                  <span className="mono" style={{ color: "var(--teal)", fontSize: 11 }}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{s.step}</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>{s.why}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "why" && (
          <div>
            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginBottom: 4 }}>
              EVIDENCE SIGNALS
            </div>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 12 }}>
              Tap any signal to view the matching log evidence behind the {inc.confidence}% risk score.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {inc.reasons.map((r, i) => (
                <div key={i}>
                  <div
                    onClick={() => setEvidenceOpen(evidenceOpen === i ? null : i)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "10px 12px",
                      background: "var(--panel)",
                      border: "1px solid var(--border)",
                      borderRadius: 6,
                      cursor: "pointer",
                    }}
                  >
                    <CheckCircle2 size={14} color="var(--teal)" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: 12.5, flex: 1 }}>{r.text}</span>
                    {r.weight != null && (
                      <span className="mono" style={{ fontSize: 10.5, color: "var(--cyan)" }}>+{r.weight}%</span>
                    )}
                  </div>
                  {evidenceOpen === i && (
                    <div className="mono" style={{ fontSize: 11, color: "var(--teal-soft)", padding: "6px 12px 2px" }}>
                      Evidence: {r.evidence}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "cross" && (
          <div>
            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginBottom: 10 }}>
              SIMILAR PATTERNS AT OTHER OFFICES
            </div>
            {inc.crossMatch ? (
              <div className="tt-panel" style={{ background: "var(--panel-elevated)" }}>
                <p style={{ fontSize: 12.5, color: "var(--text-secondary)", marginBottom: 14 }}>
                  A matching sequence of suspicious activity appeared at another branch location.
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 10, alignItems: "center", textAlign: "center" }}>
                  <div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>{inc.branch}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: SEVERITY_COLOR[inc.severity] }}>{inc.title}</div>
                  </div>
                  <div>
                    <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: "var(--teal)" }}>{inc.crossMatchSimilarity}%</div>
                    <div className="mono" style={{ fontSize: 9, color: "var(--muted)" }}>SIMILARITY</div>
                  </div>
                  <div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>{inc.crossMatch}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--amber)" }}>Related pattern</div>
                  </div>
                </div>
                <div style={{ fontSize: 11.5, color: "var(--text-secondary)", marginTop: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <Link2 size={12} color="var(--amber)" /> Compare both branches side by side in Branch Network.
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                No similar pattern has been seen at other offices for this alert.
              </p>
            )}
          </div>
        )}

        {activeTab === "actions" && (
          <div>
            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginBottom: 10 }}>
              RESPONSE ACTIONS
            </div>
            <div className="tt-actions-grid">
              {ACTIONS.map((a) => {
                const key = `${inc.id}:${a.key}`;
                const done = !!actionsTaken[key]?.done;
                const aiRec = aiEntry?.data?.recommended_action;
                const isRecommended = (aiRec || inc.recommended) === a.key;
                const Icon = a.icon;
                return (
                  <button
                    key={a.key}
                    type="button"
                    className={`tt-action-btn ${done ? "done" : ""} ${isRecommended && !done ? "recommended" : ""}`}
                    onClick={() => onToggleAction(inc, a)}
                  >
                    {isRecommended && !done && (
                      <span className="tt-rec-pill"><Star size={9} /> Recommended</span>
                    )}
                    {done ? <Check size={16} /> : <Icon size={16} color="var(--teal)" />}
                    <span>{done ? a.doneLabel : a.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", margin: "18px 0 8px" }}>
              DEVICE & SOURCE DETAILS
            </div>
            <button
              type="button"
              className="tt-btn"
              style={{ width: "100%", justifyContent: "flex-start", padding: "10px 12px" }}
              onClick={() => onFetchInfo(inc)}
              disabled={infoEntry?.loading}
            >
              {infoEntry?.loading ? <Loader2 size={15} className="tt-spin" color="var(--teal)" /> : <Fingerprint size={15} color="var(--teal)" />}
              <span style={{ textAlign: "left" }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                  {infoEntry?.loading ? "Checking office directory…" : infoEntry?.data ? "Refresh device records" : "Lookup account & device info"}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 400 }}>
                  Source IP, device name, and recent activity tied to this alert
                </div>
              </span>
            </button>

            {infoEntry?.data && (
              <div className="tt-panel" style={{ marginTop: 10, padding: 12, gap: 6 }}>
                <div style={{ fontSize: 11.5, display: "flex", gap: 8 }}><User size={13} color="var(--teal)" /> <span style={{ color: "var(--muted)", width: 70 }}>Account</span> <strong>{infoEntry.data.account}</strong></div>
                <div style={{ fontSize: 11.5, display: "flex", gap: 8 }}><Wifi size={13} color="var(--teal)" /> <span style={{ color: "var(--muted)", width: 70 }}>Source IP</span> <strong className="mono">{infoEntry.data.sourceIp}</strong></div>
                <div style={{ fontSize: 11.5, display: "flex", gap: 8 }}><Monitor size={13} color="var(--teal)" /> <span style={{ color: "var(--muted)", width: 70 }}>Device</span> <strong>{infoEntry.data.device}</strong></div>
                <div style={{ fontSize: 11.5, display: "flex", gap: 8 }}><Fingerprint size={13} color="var(--teal)" /> <span style={{ color: "var(--muted)", width: 70 }}>MAC</span> <strong className="mono">{infoEntry.data.mac}</strong></div>
                <div style={{ fontSize: 11.5, display: "flex", gap: 8 }}><Globe size={13} color="var(--teal)" /> <span style={{ color: "var(--muted)", width: 70 }}>Network</span> <strong>{infoEntry.data.network}</strong></div>
              </div>
            )}

            <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
              <Database size={11} style={{ verticalAlign: -1, marginRight: 5 }} />
              Audit trail pinned · IPFS CID {cid}
            </div>

            <div className="mono" style={{ fontSize: 10, color: "var(--muted)", margin: "16px 0 8px" }}>
              NOTES & HANDOFF
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(notes[inc.id] || []).length === 0 && (
                <p style={{ fontSize: 12, color: "var(--muted)" }}>No notes yet — record what you verified for your team.</p>
              )}
              {(notes[inc.id] || []).map((n, i) => (
                <div key={i} style={{ padding: "8px 10px", background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--teal)" }} className="mono">
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}><MessageSquare size={11} /> {n.by}</span>
                    <span style={{ color: "var(--muted)" }}>{n.at}</span>
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 4 }}>{n.text}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <input
                className="tt-input"
                style={{ flex: 1, minWidth: 0 }}
                placeholder="Add a plain-language note…"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onAddNote(inc)}
              />
              <button type="button" className="tt-btn tt-btn-primary" onClick={() => onAddNote(inc)}>
                Post
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
