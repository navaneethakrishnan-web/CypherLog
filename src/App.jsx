import React, { useState, useEffect, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import "./styles/tropotrace.css";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import IncidentDrawer from "./components/IncidentDrawer";
import AuthPage from "./components/AuthPage";
import {
  OverviewView,
  AlertsView,
  ScannerView,
  NetworkView,
  ExplorerView,
  LedgerView,
} from "./components/Views";
import {
  ACTIONS,
  FORENSIC_DB,
  INITIAL_INCIDENTS,
  LEDGER,
  ROLES,
  THREAT_TAXONOMY,
  makeLogLine,
  shortCid,
  shortHash,
  timeNow,
} from "./data/mockData";
import {
  loadLocalWorkspaceState,
  logoutUser,
  persistWorkspacePatch,
  recordAuditEntry,
  subscribeAuthState,
  subscribeWorkspaceState,
} from "./firebase";
import {
  analyzeIncidentWithGemini,
  explainLogBatchWithGemini,
  generateBriefingWithGemini,
} from "./services/gemini";
import { SAMPLE_LOG_PRESETS, analyzeTrafficLogs } from "./utils/logAnalyzer";

export default function App() {
  const savedLocal = useRef(loadLocalWorkspaceState());
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [cloudStatus, setCloudStatus] = useState("connecting");
  const [customIncidents, setCustomIncidents] = useState(
    () => savedLocal.current?.customIncidents || []
  );
  const incidents = [...customIncidents, ...INITIAL_INCIDENTS];

  const [activeView, setActiveView] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [clock, setClock] = useState(timeNow());
  const [nowMs, setNowMs] = useState(Date.now());
  const [feed, setFeed] = useState(() => Array.from({ length: 8 }, (_, i) => makeLogLine(i)));
  const [allLogs, setAllLogs] = useState(() => Array.from({ length: 12 }, (_, i) => makeLogLine(i)));

  const [openIncident, setOpenIncident] = useState(null);
  const [actionsTaken, setActionsTaken] = useState(() => savedLocal.current?.actionsTaken || {});
  const [assignments, setAssignments] = useState(() => savedLocal.current?.assignments || {});
  const [notes, setNotes] = useState(() => savedLocal.current?.notes || {});
  const [noteDraft, setNoteDraft] = useState("");
  const [dismissed, setDismissed] = useState(() => savedLocal.current?.dismissed || {});
  const [verifyResult, setVerifyResult] = useState(() => savedLocal.current?.verifyResult || {});
  const [infoState, setInfoState] = useState({});
  const [aiState, setAiState] = useState({});
  const [briefing, setBriefing] = useState({ loading: false, error: null, data: null });

  const [role, setRole] = useState("analyst");
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedIds, setSelectedIds] = useState([]);

  const [explorerBranch, setExplorerBranch] = useState("all");
  const [explorerSeverity, setExplorerSeverity] = useState("all");
  const [explorerQuery, setExplorerQuery] = useState("");

  const [compareA, setCompareA] = useState("Mumbai");
  const [compareB, setCompareB] = useState("Bangalore");
  const [mapZoom, setMapZoom] = useState(1);

  const [scanText, setScanText] = useState(SAMPLE_LOG_PRESETS[0].content);
  const [scanBranch, setScanBranch] = useState(SAMPLE_LOG_PRESETS[0].branch);
  const [scanResult, setScanResult] = useState(null);
  const [scanAiSummary, setScanAiSummary] = useState({ loading: false, text: "", error: null });

  const [cid] = useState(() => shortCid());
  const [slaDeadlines, setSlaDeadlines] = useState(() => {
    const map = {};
    INITIAL_INCIDENTS.forEach((i) => {
      if (i.slaLeftMin != null) map[i.id] = Date.now() + i.slaLeftMin * 60000;
    });
    return map;
  });
  const [ledgerBlocks, setLedgerBlocks] = useState(() =>
    Array.from({ length: 6 }, (_, i) => ({
      height: 148291 - i,
      hash: shortHash(),
      txs: Math.floor(Math.random() * 40) + 5,
      time: i === 0 ? `${LEDGER.verifiedSecAgo}s ago` : `${(i + 1) * 47}s ago`,
    }))
  );

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const verifyTimer = useRef(null);

  useEffect(() => {
    const unsubAuth = subscribeAuthState((user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    const unsubSync = subscribeWorkspaceState(
      (data) => {
        if (data.actionsTaken) setActionsTaken(data.actionsTaken);
        if (data.assignments) setAssignments(data.assignments);
        if (data.notes) setNotes(data.notes);
        if (data.dismissed) setDismissed(data.dismissed);
        if (data.verifyResult) setVerifyResult(data.verifyResult);
        if (Array.isArray(data.customIncidents)) setCustomIncidents(data.customIncidents);
      },
      (status) => setCloudStatus(status)
    );
    return () => {
      if (typeof unsubAuth === "function") unsubAuth();
      if (typeof unsubSync === "function") unsubSync();
    };
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setClock(timeNow());
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenIncident(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      const line = makeLogLine(Date.now());
      setFeed((prev) => [...prev, line].slice(-50));
      setAllLogs((prev) => [...prev, line].slice(-300));
    }, 2000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(toastTimer.current);
      clearTimeout(verifyTimer.current);
    };
  }, []);

  const showToast = (text, phase = "done", duration = 3200) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), phase, text });
    if (duration) {
      toastTimer.current = setTimeout(() => setToast(null), duration);
    }
  };

  const toggleAction = (inc, actionDef) => {
    if (!ROLES[role].canAct) {
      showToast("Read-only auditor view — switch role to take action.", "done", 2600);
      return;
    }
    const key = `${inc.id}:${actionDef.key}`;
    const willBeDone = !actionsTaken[key]?.done;
    const updated = {
      ...actionsTaken,
      [key]: willBeDone ? { done: true, at: timeNow(), by: ROLES[role].name } : { done: false },
    };
    setActionsTaken(updated);
    persistWorkspacePatch({ actionsTaken: updated });

    if (willBeDone) {
      const txHash = shortHash();
      recordAuditEntry({
        type: "action",
        incidentId: inc.id,
        ticket: inc.ticket,
        branch: inc.branch,
        action: actionDef.doneLabel,
        by: ROLES[role].name,
        hash: txHash,
      });
      setLedgerBlocks((prev) => [
        { height: (prev[0]?.height || 148291) + 1, hash: txHash, txs: 1, time: "just now" },
        ...prev.slice(0, 5),
      ]);
      clearTimeout(toastTimer.current);
      clearTimeout(verifyTimer.current);
      setToast({ id: Date.now(), phase: "verifying", text: `Verifying with ${LEDGER.nodes} network nodes…` });
      verifyTimer.current = setTimeout(() => {
        showToast(`${actionDef.doneLabel} for ${inc.branch} · ledger ${txHash}`);
      }, 800);
    }
  };

  const verifyOnChain = (inc) => {
    const next = {
      ...verifyResult,
      [inc.id]: {
        hash: shortHash(),
        block: (ledgerBlocks[0]?.height || 148291) - Math.floor(Math.random() * 4),
        at: timeNow(),
      },
    };
    setVerifyResult(next);
    persistWorkspacePatch({ verifyResult: next });
    showToast(`Anchored ${inc.ticket} on ledger block #${next[inc.id].block}`);
  };

  const exportComplianceReport = (inc) => {
    const doneActions = ACTIONS.filter((a) => actionsTaken[`${inc.id}:${a.key}`]?.done);
    const tax = THREAT_TAXONOMY[inc.id];
    const lines = [
      `COMPLIANCE REPORT — ${inc.ticket}`,
      `Generated ${new Date().toLocaleString("en-IN")}`,
      "=".repeat(50),
      ``,
      `Branch: ${inc.branch}`,
      `Issue: ${inc.title}`,
      `Category: ${tax ? tax.category : inc.category || "Network Alert"}${tax ? ` (${tax.mitre})` : ""}`,
      `Assigned to: ${assignments[inc.id] || inc.assignedTo}`,
      `Risk score: ${inc.confidence}%`,
      ``,
      `SUMMARY`,
      inc.plain,
      ``,
      `EVIDENCE`,
      ...inc.reasons.map((r) => `- ${r.text} (${r.evidence})`),
      ``,
      `ACTIONS TAKEN`,
      ...(doneActions.length
        ? doneActions.map((a) => {
            const rec = actionsTaken[`${inc.id}:${a.key}`];
            return `- ${a.doneLabel} · by ${rec.by || "—"} · ${rec.at} · hash ${shortHash()}`;
          })
        : ["- No actions taken yet"]),
      ``,
      `NOTES`,
      ...((notes[inc.id] || []).length ? notes[inc.id].map((n) => `- ${n.at} · ${n.by}: ${n.text}`) : ["- No notes"]),
      ``,
      `IPFS Evidence CID: ${cid}`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inc.ticket}-compliance-report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const analyzeWithAI = async (inc) => {
    setAiState((prev) => ({ ...prev, [inc.id]: { loading: true, error: null, data: prev[inc.id]?.data || null } }));
    try {
      const parsed = await analyzeIncidentWithGemini(inc, ACTIONS);
      setAiState((prev) => ({ ...prev, [inc.id]: { loading: false, error: null, data: parsed } }));
    } catch (err) {
      setAiState((prev) => ({
        ...prev,
        [inc.id]: {
          loading: false,
          error: err?.message || "Couldn't get a Gemini AI read on this — try again.",
          data: prev[inc.id]?.data || null,
        },
      }));
    }
  };

  const generateBriefing = async () => {
    setBriefing((prev) => ({ loading: true, error: null, data: prev.data }));
    try {
      const text = await generateBriefingWithGemini(incidents);
      setBriefing({ loading: false, error: null, data: text });
    } catch (err) {
      setBriefing((prev) => ({
        loading: false,
        error: err?.message || "Couldn't generate the briefing — try again.",
        data: prev.data,
      }));
    }
  };

  const handleScanLogs = async () => {
    const result = analyzeTrafficLogs(scanText, scanBranch);
    setScanResult(result);
    if (result.logs.length > 0) {
      setAllLogs((prev) => [...prev, ...result.logs].slice(-300));
      setFeed((prev) => [...prev, ...result.logs.slice(-12)].slice(-50));
    }
    if (result.incidents.length > 0) {
      const updatedCustom = [...result.incidents, ...customIncidents].slice(0, 20);
      setCustomIncidents(updatedCustom);
      setSlaDeadlines((prev) => {
        const next = { ...prev };
        result.incidents.forEach((inc) => {
          if (inc.slaLeftMin != null) next[inc.id] = Date.now() + inc.slaLeftMin * 60000;
        });
        return next;
      });
      persistWorkspacePatch({ customIncidents: updatedCustom });
      showToast(`Scanned ${result.stats.totalLines} lines · flagged ${result.incidents.length} suspicious pattern${result.incidents.length === 1 ? "" : "s"}`);
    }

    setScanAiSummary({ loading: true, text: "", error: null });
    try {
      const sampleLines = scanText.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith("#")).slice(0, 8);
      const summary = await explainLogBatchWithGemini(result.stats.totalLines, result.incidents, sampleLines);
      setScanAiSummary({ loading: false, text: summary, error: null });
    } catch (err) {
      setScanAiSummary({
        loading: false,
        text: "",
        error: err?.message || "Could not get Gemini plain-English log summary.",
      });
    }
  };

  const handleLogFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === "string") setScanText(ev.target.result);
    };
    reader.readAsText(file);
  };

  const highCount = incidents.filter((i) => i.severity === "high" && !dismissed[i.id]).length;

  const filteredIncidents = incidents
    .filter((i) =>
      severityFilter === "all"
        ? !dismissed[i.id]
        : severityFilter === "dismissed"
        ? dismissed[i.id]
        : i.severity === severityFilter && !dismissed[i.id]
    )
    .filter((i) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return i.branch.toLowerCase().includes(q) || i.title.toLowerCase().includes(q) || i.plain.toLowerCase().includes(q);
    })
    .sort((a, b) => (sortBy === "risk" ? b.confidence - a.confidence : 0));

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const bulkNotify = () => {
    if (!ROLES[role].canAct) {
      showToast("Read-only auditor view — switch role to take action.", "done", 2600);
      return;
    }
    const targets = incidents.filter((i) => selectedIds.includes(i.id));
    const next = { ...actionsTaken };
    targets.forEach((inc) => {
      next[`${inc.id}:notify`] = { done: true, at: timeNow(), by: ROLES[role].name };
    });
    setActionsTaken(next);
    persistWorkspacePatch({ actionsTaken: next });
    setSelectedIds([]);
    showToast(`Notified team for ${targets.length} alert${targets.length === 1 ? "" : "s"} · ledger ${shortHash()}`);
  };

  const handleLogout = async () => {
    await logoutUser();
    setAuthUser(null);
    setOpenIncident(null);
  };

  if (!authReady) {
    return (
      <div className="tt-auth-shell">
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--teal-soft)" }} className="mono">
          <Loader2 size={18} className="tt-spin" /> INITIALIZING CYPHERLOG…
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <AuthPage onAuthSuccess={(user) => setAuthUser(user)} />;
  }

  return (
    <div className="tt-app">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        highCount={highCount}
        role={role}
        onChangeRole={setRole}
        cloudStatus={cloudStatus}
        authUser={authUser}
        onLogout={handleLogout}
      />

      <div className="tt-main-col">
        <Topbar
          activeView={activeView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          role={role}
          onChangeRole={setRole}
          clock={clock}
          highCount={highCount}
          onGoScanner={() => setActiveView("scanner")}
        />

        <main className="tt-workspace">
          {activeView === "overview" && (
            <OverviewView
              incidents={incidents.filter((i) => !dismissed[i.id])}
              highCount={highCount}
              briefing={briefing}
              onGenerateBriefing={generateBriefing}
              mapZoom={mapZoom}
              setMapZoom={setMapZoom}
              feed={feed}
              slaDeadlines={slaDeadlines}
              nowMs={nowMs}
              onOpenIncident={setOpenIncident}
              onNavigate={setActiveView}
            />
          )}

          {activeView === "alerts" && (
            <AlertsView
              filteredIncidents={filteredIncidents}
              query={query}
              setQuery={setQuery}
              severityFilter={severityFilter}
              setSeverityFilter={setSeverityFilter}
              sortBy={sortBy}
              setSortBy={setSortBy}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onClearSelect={() => setSelectedIds([])}
              onBulkNotify={bulkNotify}
              slaDeadlines={slaDeadlines}
              nowMs={nowMs}
              onOpenIncident={setOpenIncident}
            />
          )}

          {activeView === "scanner" && (
            <ScannerView
              scanText={scanText}
              setScanText={setScanText}
              scanBranch={scanBranch}
              setScanBranch={setScanBranch}
              scanResult={scanResult}
              scanAiSummary={scanAiSummary}
              onRunScan={handleScanLogs}
              onFileUpload={handleLogFileUpload}
              presets={SAMPLE_LOG_PRESETS}
              onSelectPreset={(p) => {
                setScanText(p.content);
                setScanBranch(p.branch);
                setScanResult(null);
                setScanAiSummary({ loading: false, text: "", error: null });
              }}
              onOpenIncident={setOpenIncident}
            />
          )}

          {activeView === "network" && (
            <NetworkView
              mapZoom={mapZoom}
              setMapZoom={setMapZoom}
              feed={feed}
              incidents={incidents}
              compareA={compareA}
              setCompareA={setCompareA}
              compareB={compareB}
              setCompareB={setCompareB}
              onNavigate={setActiveView}
            />
          )}

          {activeView === "explorer" && (
            <ExplorerView
              allLogs={allLogs}
              explorerQuery={explorerQuery}
              setExplorerQuery={setExplorerQuery}
              explorerBranch={explorerBranch}
              setExplorerBranch={setExplorerBranch}
              explorerSeverity={explorerSeverity}
              setExplorerSeverity={setExplorerSeverity}
            />
          )}

          {activeView === "ledger" && (
            <LedgerView ledgerBlocks={ledgerBlocks} cid={cid} />
          )}
        </main>
      </div>

      <IncidentDrawer
        inc={openIncident}
        onClose={() => setOpenIncident(null)}
        nowMs={nowMs}
        slaDeadlines={slaDeadlines}
        role={role}
        assignments={assignments}
        onAssign={(id, val) => {
          const next = { ...assignments, [id]: val };
          setAssignments(next);
          persistWorkspacePatch({ assignments: next });
        }}
        dismissed={dismissed}
        onToggleDismiss={(inc) => {
          const nowDismissed = !dismissed[inc.id];
          const next = { ...dismissed, [inc.id]: nowDismissed };
          setDismissed(next);
          persistWorkspacePatch({ dismissed: next });
          showToast(nowDismissed ? `Dismissed ${inc.ticket}` : `Restored ${inc.ticket}`);
        }}
        verifyResult={verifyResult}
        onVerifyOnChain={verifyOnChain}
        onExportReport={exportComplianceReport}
        aiState={aiState}
        onAnalyzeWithAI={analyzeWithAI}
        actionsTaken={actionsTaken}
        onToggleAction={toggleAction}
        infoState={infoState}
        onFetchInfo={(inc) => {
          setInfoState((prev) => ({ ...prev, [inc.id]: { loading: true, data: prev[inc.id]?.data || null } }));
          setTimeout(() => {
            setInfoState((prev) => ({ ...prev, [inc.id]: { loading: false, data: inc.forensic || FORENSIC_DB[inc.id] || null } }));
          }, 450);
        }}
        cid={cid}
        notes={notes}
        noteDraft={noteDraft}
        setNoteDraft={setNoteDraft}
        onAddNote={(inc) => {
          if (!noteDraft.trim()) return;
          const nextNotes = {
            ...notes,
            [inc.id]: [...(notes[inc.id] || []), { text: noteDraft.trim(), by: ROLES[role].name, at: timeNow() }],
          };
          setNotes(nextNotes);
          setNoteDraft("");
          persistWorkspacePatch({ notes: nextNotes });
        }}
      />

      {toast && (
        <div className="tt-toast" key={toast.id}>
          {toast.phase === "verifying" ? (
            <Loader2 size={15} className="tt-spin" color="var(--teal)" style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle2 size={15} color="var(--green)" style={{ flexShrink: 0 }} />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
