import React from "react";
import {
  LayoutDashboard,
  ShieldAlert,
  ScanSearch,
  Globe,
  ListFilter,
  Blocks,
  PanelLeftClose,
  PanelLeftOpen,
  Cloud,
  LogOut,
} from "lucide-react";
import { ROLES } from "../data/mockData";

export const NAV_GROUPS = [
  {
    category: "01 · MONITORING",
    items: [
      { id: "overview", label: "Command Overview", short: "OVR", icon: LayoutDashboard },
      { id: "alerts", label: "Alerts & Triage", short: "ALR", icon: ShieldAlert, hasAlertBadge: true },
      { id: "scanner", label: "Log Scanner", short: "SCN", icon: ScanSearch },
    ],
  },
  {
    category: "02 · INTELLIGENCE",
    items: [
      { id: "network", label: "Branch Network", short: "NET", icon: Globe },
      { id: "explorer", label: "Log Explorer", short: "LOG", icon: ListFilter },
      { id: "ledger", label: "Audit Ledger", short: "LDG", icon: Blocks },
    ],
  },
];

export default function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  highCount,
  role,
  onChangeRole,
  cloudStatus,
  authUser,
  onLogout,
}) {
  return (
    <>
      <div
        className={`tt-sidebar-backdrop ${mobileOpen ? "mobile-open" : ""}`}
        onClick={onCloseMobile}
      />
      <aside className={`tt-sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="tt-brand">
          <div className="tt-logo-mark" aria-hidden="true">
            <span className="tt-logo-q1" />
            <span className="tt-logo-q2" />
            <span className="tt-logo-q3" />
            <span className="tt-logo-q4" />
          </div>
          {!collapsed && (
            <div className="tt-brand-text">
              <div className="tt-brand-name">CypherLog</div>
              <div className="tt-brand-sub">INTRUSION MONITOR</div>
            </div>
          )}
        </div>

        <nav className="tt-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.category}>
              <div className="tt-nav-cat">{collapsed ? group.category.slice(0, 2) : group.category}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`tt-nav-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                      onSelectView(item.id);
                      onCloseMobile();
                    }}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} className="tt-nav-icon" style={{ flexShrink: 0 }} />
                    {!collapsed && <span className="tt-nav-label">{item.label}</span>}
                    {!collapsed && item.hasAlertBadge && highCount > 0 && (
                      <span className="tt-nav-badge">{highCount}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="tt-sidebar-footer">
          {!collapsed && (
            <>
              <div className="tt-operator-row">
                <div className="tt-operator-status">
                  <span className="tt-live-dot" />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {authUser?.displayName || (authUser?.isAnonymous ? "Judge Demo" : authUser?.email) || ROLES[role].name}
                  </span>
                </div>
                <span className="tt-operator-id">{ROLES[role].shortLabel}</span>
              </div>
              {authUser?.email && !authUser?.isAnonymous && (
                <div className="mono" style={{ fontSize: 9.5, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {authUser.email}
                </div>
              )}
              <select
                className="tt-select"
                value={role}
                onChange={(e) => onChangeRole(e.target.value)}
                aria-label="Switch access role"
                style={{ width: "100%", padding: "6px 8px", fontSize: 11.5 }}
              >
                {Object.entries(ROLES).map(([k, r]) => (
                  <option key={k} value={k}>{r.label} — {r.name}</option>
                ))}
              </select>
            </>
          )}

          <div className="tt-footer-controls" style={collapsed ? { justifyContent: "center" } : undefined}>
            {!collapsed && (
              <span className="tt-sync-pill">
                <Cloud size={11} />
                {cloudStatus === "connected" ? "CLOUD SYNC" : "LOCAL MODE"}
              </span>
            )}
            <div style={{ display: "flex", gap: 6 }}>
              {onLogout && (
                <button
                  type="button"
                  className="tt-collapse-btn"
                  onClick={onLogout}
                  title="Sign out"
                >
                  <LogOut size={13} />
                  {!collapsed && <span>Exit</span>}
                </button>
              )}
              <button
                type="button"
                className="tt-collapse-btn tt-collapse-desktop"
                onClick={onToggleCollapse}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {collapsed ? <PanelLeftOpen size={14} /> : <PanelLeftClose size={14} />}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
