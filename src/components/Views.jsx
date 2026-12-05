import React from "react";
import {
  Activity,
  ShieldCheck,
  Radio,
  Users,
  Sparkles,
  Loader2,
  Brain,
  Link2,
  Search,
  ArrowUpDown,
  BellRing,
  CheckSquare,
  Square,
  ScanSearch,
  Upload,
  FileText,
  Building2,
  ListFilter,
  Blocks,
  Database,
  ChevronRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import BranchMapPanel from "./BranchMapPanel";
import {
  BEHAVIOR_PATTERNS,
  BRANCHES,
  CATEGORIES,
  HEATMAP,
  LEDGER,
  RESOLVED_TODAY,
  SEVERITY_COLOR,
  SEVERITY_LABEL,
  STATUS_COLOR,
  STATUS_LABEL,
  TOTAL_LOGS,
  TREND,
  formatCountdown,
} from "../data/mockData";

function IncidentRowCard({
  inc,
  slaDeadlines,
  nowMs,
  onOpen,
  selectable = false,
  selected = false,
  onToggleSelect,
}) {
  const deadline = slaDeadlines[inc.id];
  const remaining = deadline != null ? deadline - nowMs : null;
  const slaUrgent = remaining != null && remaining < 5 * 60000;

  return (
    <div className={`tt-inc-card ${inc.severity}`} onClick={() => onOpen(inc)}>
      <div className="tt-inc-top">
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          {selectable && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onToggleSelect(inc.id);
              }}
              style={{ display: "inline-flex", cursor: "pointer" }}
            >
              {selected ? (
                <CheckSquare size={15} color="var(--teal)" />
              ) : (
                <Square size={15} color="var(--muted)" />
              )}
            </span>
          )}
          <span className="tt-badge teal">{inc.branch}</span>
          {inc.category && <span className="tt-badge violet">{inc.category}</span>}
        </div>
        <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>
          {inc.age === "Just now" ? "Just now" : `${inc.age} ago`}
        </span>
      </div>

      <div className="tt-inc-title">{inc.title}</div>
      <div className="tt-inc-plain">{inc.plain}</div>

      <div className="tt-inc-bottom">
        <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>
          From {inc.rawCount} log lines
        </span>
        <div className="tt-badges">
          <span className="tt-badge">
            <Brain size={11} color="var(--teal)" /> {inc.confidence}% risk
          </span>
          <span className={`tt-badge ${inc.severity}`}>
            {SEVERITY_LABEL[inc.severity]}
          </span>
        </div>
      </div>

      {remaining != null && (
        <div className={`tt-sla ${slaUrgent ? "urgent" : ""}`}>
          <Radio size={11} /> SLA: {formatCountdown(remaining)} left
        </div>
      )}

      {inc.crossMatch && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "var(--amber)", marginTop: 7 }}>
          <Link2 size={11} /> Same pattern also seen at {inc.crossMatch}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MODULE 01 · COMMAND OVERVIEW
   ========================================================= */
export function OverviewView({
  incidents,
  highCount,
  briefing,
  onGenerateBriefing,
  mapZoom,
  setMapZoom,
  feed,
  slaDeadlines,
  nowMs,
  onOpenIncident,
  onNavigate,
}) {
  const priorityList = incidents.slice(0, 4);

  return (
    <>
      <div className="tt-page-head">
        <div>
          <div className="tt-module-kicker">MODULE 01 · OPERATIONAL INTELLIGENCE</div>
          <h1 className="tt-page-title">Network Intrusion Command</h1>
          <p className="tt-page-sub">
            Plain-language monitoring for small office networks — flags port scans, unusual outbound traffic, and login attacks.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" className="tt-btn" onClick={() => onNavigate("alerts")}>
            View all alerts <ChevronRight size={14} />
          </button>
          <button type="button" className="tt-btn tt-btn-primary" onClick={() => onNavigate("scanner")}>
            <ScanSearch size={14} /> Scan Traffic Logs
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="tt-kpi-grid">
        <div className="tt-kpi-card">
          <div className="tt-kpi-label">LOGS ANALYZED</div>
          <div className="tt-kpi-val">{TOTAL_LOGS}</div>
          <div className="tt-kpi-sub">across {BRANCHES.length} office nodes</div>
        </div>
        <div className="tt-kpi-card">
          <div className="tt-kpi-label">BEHAVIOR PATTERNS</div>
          <div className="tt-kpi-val">{BEHAVIOR_PATTERNS}</div>
          <div className="tt-kpi-sub">grouped into {incidents.length} alerts</div>
        </div>
        <div className="tt-kpi-card">
          <div className="tt-kpi-label">URGENT ALERTS OPEN</div>
          <div className="tt-kpi-val" style={{ color: "var(--red)" }}>{highCount}</div>
          <div className="tt-kpi-sub" style={{ color: "var(--amber)" }}>requires quick check</div>
        </div>
        <div className="tt-kpi-card">
          <div className="tt-kpi-label">RESOLVED TODAY</div>
          <div className="tt-kpi-val" style={{ color: "var(--teal)" }}>{RESOLVED_TODAY}</div>
          <div className="tt-kpi-sub">avg 4.2 min to detect</div>
        </div>
      </div>

      {/* Telemetry Strip */}
      <div className="tt-telemetry-strip">
        <span className="tt-telemetry-item"><Activity size={13} color="var(--teal)" /> INGESTION: <strong>12.4k/min</strong></span>
        <span className="tt-telemetry-item"><ShieldCheck size={13} color="var(--green)" /> UPTIME: <strong>99.98%</strong></span>
        <span className="tt-telemetry-item"><Radio size={13} color="var(--cyan)" /> BRANCHES SYNCED: <strong>{BRANCHES.filter((b) => b.lastSyncMin <= 5).length}/{BRANCHES.length}</strong></span>
        <span className="tt-telemetry-item"><Blocks size={13} color="var(--teal)" /> LEDGER BLOCK: <strong>{LEDGER.block}</strong></span>
      </div>

      {/* AI Briefing */}
      <div className="tt-briefing">
        <div className="tt-panel-head" style={{ marginBottom: 0 }}>
          <div className="tt-panel-title">
            <Sparkles size={15} color="var(--teal)" /> Today&apos;s Gemini AI Briefing
          </div>
          <button
            type="button"
            className="tt-btn tt-btn-primary"
            onClick={onGenerateBriefing}
            disabled={briefing.loading}
          >
            {briefing.loading ? <Loader2 size={13} className="tt-spin" /> : <Sparkles size={13} />}
            {briefing.loading ? "Generating…" : briefing.data ? "Refresh Briefing" : "Generate Plain-English Briefing"}
          </button>
        </div>
        {!briefing.data && !briefing.loading && !briefing.error && (
          <p className="tt-briefing-text" style={{ color: "var(--text-secondary)", fontSize: 12.5 }}>
            Click to get a 60-second plain-English summary of today&apos;s open network alerts without security jargon.
          </p>
        )}
        {briefing.error && (
          <p className="tt-briefing-text" style={{ color: "var(--red-soft)" }}>{briefing.error}</p>
        )}
        {briefing.data && <p className="tt-briefing-text">{briefing.data}</p>}
      </div>

      {/* Main Split: Live Map + Priority Alerts */}
      <div className="tt-grid-main">
        <BranchMapPanel mapZoom={mapZoom} setMapZoom={setMapZoom} feed={feed} compact />

        <div className="tt-panel">
          <div className="tt-panel-head">
            <div className="tt-panel-title">
              <Activity size={16} color="var(--cyan)" /> Priority Alerts
            </div>
            <button type="button" className="tt-btn" style={{ padding: "5px 10px", fontSize: 11.5 }} onClick={() => onNavigate("alerts")}>
              Open Triage
            </button>
          </div>
          <div className="tt-panel-note">Tap any alert for a plain-English explanation and step-by-step fix.</div>
          <div className="tt-inc-list">
            {priorityList.map((inc) => (
              <IncidentRowCard
                key={inc.id}
                inc={inc}
                slaDeadlines={slaDeadlines}
                nowMs={nowMs}
                onOpen={onOpenIncident}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 7-Day Trend */}
      <div className="tt-panel">
        <div className="tt-panel-head">
          <div className="tt-panel-title">7-Day Alert Volume</div>
          <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>RED = URGENT · AMBER = REVIEW · CYAN = INFO</span>
        </div>
        <div style={{ width: "100%", height: 190, marginTop: 8 }}>
          <ResponsiveContainer>
            <LineChart data={TREND} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="rgba(48,67,77,0.5)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#91A3AC", fontSize: 11 }} axisLine={{ stroke: "#30434D" }} tickLine={false} />
              <YAxis tick={{ fill: "#91A3AC", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "#223541",
                  border: "1px solid #30434D",
                  borderRadius: 6,
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="high" stroke="#F05252" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="medium" stroke="#F5B841" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="info" stroke="#78D6C5" strokeWidth={1.8} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}

/* =========================================================
   MODULE 02 · ALERTS & TRIAGE
   ========================================================= */
export function AlertsView({
  filteredIncidents,
  query,
  setQuery,
  severityFilter,
  setSeverityFilter,
  sortBy,
  setSortBy,
  selectedIds,
  onToggleSelect,
  onClearSelect,
  onBulkNotify,
  slaDeadlines,
  nowMs,
  onOpenIncident,
}) {
  return (
    <>
      <div className="tt-page-head">
        <div>
          <div className="tt-module-kicker">MODULE 02 · INCIDENT RESPONSE</div>
          <h1 className="tt-page-title">Alerts &amp; Triage Queue</h1>
          <p className="tt-page-sub">
            Grouped suspicious behaviors across all office branches, ranked by risk score and plain-language severity.
          </p>
        </div>
      </div>

      <div className="tt-panel">
        <div className="tt-toolbar">
          <div className="tt-search-wrap" style={{ flex: "1 1 240px" }}>
            <Search size={14} color="var(--muted)" />
            <input
              placeholder="Search by branch, alert title, or keyword…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="tt-btn"
            onClick={() => setSortBy((s) => (s === "risk" ? "newest" : "risk"))}
          >
            <ArrowUpDown size={13} color="var(--teal)" />
            {sortBy === "risk" ? "Sorted: Highest Risk" : "Sorted: Newest First"}
          </button>
        </div>

        <div className="tt-chips" style={{ marginBottom: 14 }}>
          {[
            { key: "all", label: "ALL ACTIVE" },
            { key: "high", label: "URGENT" },
            { key: "medium", label: "NEEDS REVIEW" },
            { key: "info", label: "INFO ONLY" },
            { key: "dismissed", label: "DISMISSED" },
          ].map((f) => (
            <button
              key={f.key}
              type="button"
              className={`tt-chip ${severityFilter === f.key ? "active" : ""}`}
              onClick={() => setSeverityFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {selectedIds.length > 0 && (
          <div className="tt-bulk-bar">
            <span className="mono">{selectedIds.length} SELECTED</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="tt-btn tt-btn-primary" style={{ padding: "5px 11px", fontSize: 12 }} onClick={onBulkNotify}>
                <BellRing size={12} /> Notify Team
              </button>
              <button type="button" className="tt-btn" style={{ padding: "5px 11px", fontSize: 12 }} onClick={onClearSelect}>
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="tt-inc-list">
          {filteredIncidents.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--muted)", padding: "18px 0" }}>
              No alerts match your current search or filter.
            </p>
          ) : (
            filteredIncidents.map((inc) => (
              <IncidentRowCard
                key={inc.id}
                inc={inc}
                slaDeadlines={slaDeadlines}
                nowMs={nowMs}
                onOpen={onOpenIncident}
                selectable
                selected={selectedIds.includes(inc.id)}
                onToggleSelect={onToggleSelect}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
}

/* =========================================================
   MODULE 03 · NETWORK TRAFFIC LOG SCANNER
   ========================================================= */
export function ScannerView({
  scanText,
  setScanText,
  scanBranch,
  setScanBranch,
  scanResult,
  scanAiSummary,
  onRunScan,
  onFileUpload,
  presets,
  onSelectPreset,
  onOpenIncident,
}) {
  return (
    <>
      <div className="tt-page-head">
        <div>
          <div className="tt-module-kicker">MODULE 03 · LOG INGESTION &amp; DETECTION</div>
          <h1 className="tt-page-title">Network Traffic Log Scanner</h1>
          <p className="tt-page-sub">
            Upload or paste router, firewall, CSV, or syslog traffic. CypherLog flags port scans, unusual outbound connections, and password attacks — then explains them in plain English.
          </p>
        </div>
      </div>

      <div className="tt-panel">
        <div className="tt-toolbar">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select
              className="tt-select"
              value={scanBranch}
              onChange={(e) => setScanBranch(e.target.value)}
            >
              {BRANCHES.map((b) => (
                <option key={b.id} value={b.name}>{b.name} Office</option>
              ))}
            </select>

            <label className="tt-btn" style={{ cursor: "pointer" }}>
              <Upload size={13} color="var(--teal)" /> Upload .log / .csv / .json
              <input type="file" accept=".log,.txt,.csv,.json" onChange={onFileUpload} style={{ display: "none" }} />
            </label>
          </div>

          <div className="tt-chips">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                className="tt-chip"
                onClick={() => onSelectPreset(p)}
                title={p.description}
              >
                {p.name.split(":")[0]}
              </button>
            ))}
          </div>
        </div>

        <textarea
          className="tt-textarea mono"
          rows={10}
          value={scanText}
          onChange={(e) => setScanText(e.target.value)}
          placeholder="Paste firewall, syslog, CSV, or JSON network traffic logs here…"
          style={{ width: "100%", fontSize: 12, lineHeight: 1.6, resize: "vertical" }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>
            DETECTS: PORT SCANS · UNUSUAL OUTBOUND TRANSFERS · BRUTE-FORCE LOGINS
          </span>
          <button type="button" className="tt-btn tt-btn-primary" onClick={onRunScan}>
            <ScanSearch size={14} /> Analyze Logs Now
          </button>
        </div>
      </div>

      {scanResult && (
        <div className="tt-panel tt-panel-elevated">
          <div className="tt-panel-head">
            <div className="tt-panel-title">
              <FileText size={16} color="var(--teal)" /> Scan Findings ({scanResult.stats.totalLines} lines read)
            </div>
            <span className={`tt-badge ${scanResult.stats.alertsFound ? "high" : "teal"}`}>
              {scanResult.stats.alertsFound} ALERT{scanResult.stats.alertsFound === 1 ? "" : "S"} FLAGGED
            </span>
          </div>

          <div className="tt-telemetry-strip" style={{ marginTop: 8, marginBottom: 14 }}>
            <span className="tt-telemetry-item">PORT SCANS: <strong>{scanResult.stats.portScans}</strong></span>
            <span className="tt-telemetry-item">UNUSUAL OUTBOUND: <strong>{scanResult.stats.outboundAnomalies}</strong></span>
            <span className="tt-telemetry-item">LOGIN ATTACKS: <strong>{scanResult.stats.bruteForce}</strong></span>
          </div>

          {scanResult.incidents.length > 0 && (
            <div className="tt-inc-list" style={{ marginBottom: 14 }}>
              {scanResult.incidents.map((inc) => (
                <div
                  key={inc.id}
                  className={`tt-inc-card ${inc.severity}`}
                  onClick={() => onOpenIncident(inc)}
                >
                  <div className="tt-inc-top">
                    <span className="tt-badge teal">{inc.branch}</span>
                    <span className={`tt-badge ${inc.severity}`}>{SEVERITY_LABEL[inc.severity]}</span>
                  </div>
                  <div className="tt-inc-title">{inc.title}</div>
                  <div className="tt-inc-plain" style={{ marginBottom: 0 }}>{inc.plain}</div>
                </div>
              ))}
            </div>
          )}

          <div className="tt-briefing">
            <div className="tt-panel-title" style={{ fontSize: 15 }}>
              <Sparkles size={14} color="var(--teal)" /> Gemini Plain-Language Summary
            </div>
            {scanAiSummary.loading && (
              <p className="tt-briefing-text" style={{ color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 8 }}>
                <Loader2 size={14} className="tt-spin" color="var(--teal)" /> Translating scan findings into plain English…
              </p>
            )}
            {scanAiSummary.error && <p className="tt-briefing-text" style={{ color: "var(--red-soft)" }}>{scanAiSummary.error}</p>}
            {scanAiSummary.text && <p className="tt-briefing-text">{scanAiSummary.text}</p>}
          </div>
        </div>
      )}
    </>
  );
}

/* =========================================================
   MODULE 04 · BRANCH NETWORK & ANALYTICS
   ========================================================= */
export function NetworkView({
  mapZoom,
  setMapZoom,
  feed,
  incidents,
  compareA,
  setCompareA,
  compareB,
  setCompareB,
  onNavigate,
}) {
  const bA = BRANCHES.find((b) => b.name === compareA) || BRANCHES[0];
  const bB = BRANCHES.find((b) => b.name === compareB) || BRANCHES[1];

  return (
    <>
      <div className="tt-page-head">
        <div>
          <div className="tt-module-kicker">MODULE 04 · MULTI-BRANCH VISIBILITY</div>
          <h1 className="tt-page-title">Branch Network &amp; Baselines</h1>
          <p className="tt-page-sub">
            Compare live branch traffic against historical baselines, inspect regional risk trends, and check 30-day alert density.
          </p>
        </div>
      </div>

      <div className="tt-grid-main">
        <BranchMapPanel mapZoom={mapZoom} setMapZoom={setMapZoom} feed={feed} />

        <div className="tt-panel">
          <div className="tt-panel-head">
            <div className="tt-panel-title">
              <Building2 size={16} color="var(--cyan)" /> All Branches At a Glance
            </div>
          </div>
          <div className="tt-panel-note">Compares live hourly traffic against each office&apos;s normal baseline.</div>
          <div className="tt-table-scroll">
            <table className="tt-table">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Status</th>
                  <th>Alerts</th>
                  <th>6h Trend</th>
                  <th>vs Usual</th>
                  <th>Synced</th>
                </tr>
              </thead>
              <tbody>
                {BRANCHES.map((b) => {
                  const openCount = incidents.filter((i) => i.branch === b.name).length;
                  const maxTrend = Math.max(...b.trend, 1);
                  const pts = b.trend.map((v, i) => `${(i / (b.trend.length - 1)) * 56},${18 - (v / maxTrend) * 16}`).join(" ");
                  const over = Math.round(((b.logsMin - b.baseline) / b.baseline) * 100);
                  return (
                    <tr key={b.id}>
                      <td style={{ fontWeight: 600 }}>{b.name}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: STATUS_COLOR[b.status] }} />
                          {STATUS_LABEL[b.status]}
                        </span>
                      </td>
                      <td className="mono">{openCount}</td>
                      <td>
                        <svg width="58" height="20" viewBox="0 0 58 20">
                          <polyline points={pts} fill="none" stroke={STATUS_COLOR[b.status]} strokeWidth="1.6" />
                        </svg>
                      </td>
                      <td className="mono" style={{ color: over > 50 ? "var(--red-soft)" : over > 15 ? "var(--amber)" : "var(--text-secondary)" }}>
                        {b.logsMin}/hr ({over > 0 ? `+${over}%` : `${over}%`})
                      </td>
                      <td className="mono" style={{ color: b.lastSyncMin > 10 ? "var(--amber)" : "var(--muted)" }}>
                        {b.lastSyncMin === 0 ? "now" : `${b.lastSyncMin}m ago`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="tt-grid-2">
        <div className="tt-panel">
          <div className="tt-panel-head">
            <div className="tt-panel-title"><Users size={15} color="var(--teal)" /> Compare Two Offices</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            <select className="tt-select" style={{ flex: 1, minWidth: 120 }} value={compareA} onChange={(e) => setCompareA(e.target.value)}>
              {BRANCHES.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
            <span className="mono" style={{ color: "var(--muted)", fontSize: 11 }}>VS</span>
            <select className="tt-select" style={{ flex: 1, minWidth: 120 }} value={compareB} onChange={(e) => setCompareB(e.target.value)}>
              {BRANCHES.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
          </div>
          <div className="tt-table-scroll">
            <table className="tt-table" style={{ minWidth: 320 }}>
              <thead>
                <tr><th>Metric</th><th>{compareA}</th><th>{compareB}</th></tr>
              </thead>
              <tbody>
                <tr><td style={{ color: "var(--muted)" }}>Status</td><td>{STATUS_LABEL[bA.status]}</td><td>{STATUS_LABEL[bB.status]}</td></tr>
                <tr><td style={{ color: "var(--muted)" }}>Logs / hr</td><td className="mono">{bA.logsMin}</td><td className="mono">{bB.logsMin}</td></tr>
                <tr><td style={{ color: "var(--muted)" }}>Baseline</td><td className="mono">{bA.baseline}</td><td className="mono">{bB.baseline}</td></tr>
                <tr><td style={{ color: "var(--muted)" }}>Open Alerts</td><td className="mono">{incidents.filter((i) => i.branch === bA.name).length}</td><td className="mono">{incidents.filter((i) => i.branch === bB.name).length}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="tt-panel">
          <div className="tt-panel-head">
            <div className="tt-panel-title">Threat Breakdown &amp; 30-Day Heatmap</div>
          </div>
          <div style={{ marginTop: 6, marginBottom: 18 }}>
            {CATEGORIES.map((c) => (
              <div className="tt-cat-row" key={c.label}>
                <span className="tt-cat-label" style={{ color: "var(--text-secondary)" }}>{c.label}</span>
                <div className="tt-cat-track"><div className="tt-cat-fill" style={{ width: `${c.pct}%` }} /></div>
                <span className="mono" style={{ textAlign: "right", fontSize: 11.5 }}>{c.pct}%</span>
              </div>
            ))}
          </div>
          <div className="mono" style={{ fontSize: 10, color: "var(--muted)", marginBottom: 8 }}>
            30-DAY ALERT DENSITY (CLICK A DAY TO OPEN LOG EXPLORER)
          </div>
          <div className="tt-heatmap">
            {HEATMAP.map((d, i) => (
              <div
                key={i}
                className="tt-heat-cell"
                title={`Day ${d.day}: ${d.count} alerts`}
                style={{
                  background:
                    d.count === 0
                      ? "rgba(255,255,255,0.03)"
                      : `rgba(32,184,165,${0.16 + Math.min(d.count, 5) * 0.14})`,
                }}
                onClick={() => onNavigate("explorer")}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* =========================================================
   MODULE 05 · LOG EXPLORER
   ========================================================= */
export function ExplorerView({
  allLogs,
  explorerQuery,
  setExplorerQuery,
  explorerBranch,
  setExplorerBranch,
  explorerSeverity,
  setExplorerSeverity,
}) {
  const rows = allLogs
    .filter((l) => explorerBranch === "all" || l.branch === explorerBranch)
    .filter((l) => explorerSeverity === "all" || l.severity === explorerSeverity)
    .filter((l) => !explorerQuery.trim() || l.text.toLowerCase().includes(explorerQuery.toLowerCase()))
    .slice()
    .reverse();

  return (
    <>
      <div className="tt-page-head">
        <div>
          <div className="tt-module-kicker">MODULE 05 · RAW TELEMETRY</div>
          <h1 className="tt-page-title">Raw Network Log Explorer</h1>
          <p className="tt-page-sub">
            Search and filter individual network traffic lines captured live or uploaded via the Log Scanner.
          </p>
        </div>
        <span className="tt-badge teal">{rows.length} MATCHING LINES</span>
      </div>

      <div className="tt-panel">
        <div className="tt-toolbar">
          <div className="tt-search-wrap" style={{ flex: "1 1 240px" }}>
            <Search size={14} color="var(--muted)" />
            <input
              placeholder="Filter raw logs by IP, port, keyword…"
              value={explorerQuery}
              onChange={(e) => setExplorerQuery(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select className="tt-select" value={explorerBranch} onChange={(e) => setExplorerBranch(e.target.value)}>
              <option value="all">All branches</option>
              {BRANCHES.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
            <select className="tt-select" value={explorerSeverity} onChange={(e) => setExplorerSeverity(e.target.value)}>
              <option value="all">All severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="normal">Normal</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxHeight: 520, overflowY: "auto" }}>
          {rows.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--muted)", padding: "20px 0" }}>
              No log lines match these filters.
            </p>
          ) : (
            rows.map((f) => (
              <div
                key={f.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                  padding: "8px 4px",
                  borderBottom: "1px solid rgba(48,67,77,0.55)",
                  fontSize: 12,
                }}
              >
                <span className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>{f.time}</span>
                <span className={`tt-tag ${f.severity}`}>{f.source}</span>
                <span className="tt-badge teal">{f.branch}</span>
                <span className="mono" style={{ fontSize: 11.5, color: "var(--text)", wordBreak: "break-word", flex: "1 1 240px" }}>
                  {f.text}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

/* =========================================================
   MODULE 06 · AUDIT LEDGER
   ========================================================= */
export function LedgerView({ ledgerBlocks, cid }) {
  return (
    <>
      <div className="tt-page-head">
        <div>
          <div className="tt-module-kicker">MODULE 06 · TAMPER-EVIDENT AUDIT</div>
          <h1 className="tt-page-title">Blockchain Verification Ledger</h1>
          <p className="tt-page-sub">
            Every response action and evidence verification is anchored to the audit ledger so small businesses retain tamper-evident proof.
          </p>
        </div>
      </div>

      <div className="tt-telemetry-strip">
        <span className="tt-telemetry-item"><Blocks size={13} color="var(--teal)" /> LATEST BLOCK: <strong>#{ledgerBlocks[0]?.height || 148291}</strong></span>
        <span className="tt-telemetry-item"><ShieldCheck size={13} color="var(--green)" /> CONSENSUS: <strong>{LEDGER.nodes} NODES</strong></span>
        <span className="tt-telemetry-item"><Database size={13} color="var(--cyan)" /> IPFS EVIDENCE CID: <strong>{cid}</strong></span>
      </div>

      <div className="tt-panel">
        <div className="tt-panel-head">
          <div className="tt-panel-title"><ListFilter size={16} color="var(--teal)" /> Recent Ledger Blocks</div>
        </div>
        <div className="tt-table-scroll">
          <table className="tt-table">
            <thead>
              <tr>
                <th>Block Height</th>
                <th>Ledger Hash</th>
                <th>Transactions</th>
                <th>Verified</th>
              </tr>
            </thead>
            <tbody>
              {ledgerBlocks.map((b) => (
                <tr key={b.height}>
                  <td className="mono" style={{ color: "var(--teal)" }}>#{b.height}</td>
                  <td className="mono">{b.hash}</td>
                  <td className="mono" style={{ color: "var(--text-secondary)" }}>{b.txs} txs</td>
                  <td className="mono" style={{ color: "var(--muted)" }}>{b.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
