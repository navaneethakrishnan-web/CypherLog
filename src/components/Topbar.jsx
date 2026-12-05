import React from "react";
import { Menu, ScanSearch } from "lucide-react";
import { ROLES } from "../data/mockData";

const VIEW_LABELS = {
  overview: "COMMAND OVERVIEW",
  alerts: "ALERTS & TRIAGE",
  scanner: "LOG SCANNER",
  network: "BRANCH NETWORK",
  explorer: "LOG EXPLORER",
  ledger: "AUDIT LEDGER",
};

export default function Topbar({
  activeView,
  onOpenMobileMenu,
  role,
  onChangeRole,
  clock,
  highCount,
  onGoScanner,
}) {
  return (
    <header className="tt-header">
      <div className="tt-header-left">
        <button
          type="button"
          className="tt-hamburger"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
        >
          <Menu size={17} />
        </button>
        <span className="tt-live-dot" />
        <span className="tt-page-badge">{VIEW_LABELS[activeView] || "CYPHERLOG"}</span>
        <span className="tt-vsep" />
        <span className="tt-context-chip">
          {highCount > 0 ? `${highCount} URGENT ALERT${highCount === 1 ? "" : "S"}` : "ALL CLEAR"}
        </span>
      </div>

      <div className="tt-header-center">
        <div className="tt-segmented" role="group" aria-label="Access role">
          {Object.entries(ROLES).map(([key, def]) => (
            <button
              key={key}
              type="button"
              className={`tt-seg-btn ${role === key ? "active" : ""}`}
              onClick={() => onChangeRole(key)}
            >
              {def.label}
            </button>
          ))}
        </div>
      </div>

      <div className="tt-header-right">
        <span className="tt-clock">{clock} IST</span>
        <button
          type="button"
          className="tt-btn tt-btn-primary"
          onClick={onGoScanner}
          style={{ padding: "6px 12px", fontSize: 12 }}
        >
          <ScanSearch size={14} /> Scan Logs
        </button>
      </div>
    </header>
  );
}
