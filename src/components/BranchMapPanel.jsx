import React, { useRef, useEffect } from "react";
import { Radio } from "lucide-react";
import { BRANCHES, HUB, INDIA_PATH, STATUS_COLOR, STATUS_LABEL } from "../data/mockData";

export default function BranchMapPanel({ mapZoom, setMapZoom, feed, compact = false }) {
  const feedRef = useRef(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [feed]);

  return (
    <div className="tt-panel">
      <div className="tt-panel-head">
        <div className="tt-panel-title">
          <Radio size={16} color="var(--teal)" /> Office Network Telemetry
        </div>
        <span className="mono" style={{ fontSize: 10, color: "var(--muted)" }}>
          {BRANCHES.length} SITES ACTIVE
        </span>
      </div>
      <div className="tt-panel-note">
        Live traffic lines flowing from each office router into central monitoring.
      </div>

      <div className="tt-map-wrap" style={compact ? { height: 225 } : { height: 270 }}>
        <svg
          className="tt-map-svg"
          viewBox={`${50 - 50 / mapZoom} ${60 - 60 / mapZoom} ${100 / mapZoom} ${120 / mapZoom}`}
        >
          <defs>
            <linearGradient id="ttHubGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#20B8A5" />
              <stop offset="100%" stopColor="#78D6C5" />
            </linearGradient>
            <radialGradient id="ttTerrainGrad" cx="45%" cy="35%" r="75%">
              <stop offset="0%" stopColor="rgba(32,184,165,0.14)" />
              <stop offset="55%" stopColor="rgba(120,214,197,0.06)" />
              <stop offset="100%" stopColor="rgba(16,24,32,0)" />
            </radialGradient>
            <clipPath id="ttIndiaClip">
              <path d={INDIA_PATH} />
            </clipPath>
          </defs>

          <g opacity="0.45">
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`gx${i}`} x1={i * 9} y1="0" x2={i * 9} y2="120" stroke="var(--border)" strokeWidth="0.16" />
            ))}
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`gy${i}`} x1="0" y1={i * 10} x2="100" y2={i * 10} stroke="var(--border)" strokeWidth="0.16" />
            ))}
          </g>

          <path d={INDIA_PATH} fill="url(#ttTerrainGrad)" stroke="rgba(32,184,165,0.38)" strokeWidth="0.7" />
          <g clipPath="url(#ttIndiaClip)" opacity="0.35">
            {Array.from({ length: 10 }, (_, i) => (
              <line key={`tx${i}`} x1={i * 11} y1="0" x2={i * 11 + 20} y2="120" stroke="rgba(32,184,165,0.14)" strokeWidth="0.35" />
            ))}
          </g>

          {BRANCHES.map((b) => (
            <line
              key={`l${b.id}`}
              x1={HUB.x}
              y1={HUB.y}
              x2={b.x}
              y2={b.y}
              stroke={STATUS_COLOR[b.status]}
              strokeWidth="0.55"
              opacity="0.75"
              className="tt-flow-line"
            />
          ))}

          {BRANCHES.map((b) => (
            <g key={b.id}>
              {b.status !== "normal" && (
                <circle
                  cx={b.x}
                  cy={b.y}
                  r="2.6"
                  fill="none"
                  stroke={STATUS_COLOR[b.status]}
                  strokeWidth="0.6"
                  className="tt-pin-pulse"
                />
              )}
              <circle cx={b.x} cy={b.y} r="2.4" fill="#141F29" stroke={STATUS_COLOR[b.status]} strokeWidth="1.0">
                <title>{`${b.name} — ${STATUS_LABEL[b.status]} · synced ${b.lastSyncMin === 0 ? "now" : `${b.lastSyncMin}m ago`}`}</title>
              </circle>
              <circle cx={b.x} cy={b.y} r="0.85" fill={STATUS_COLOR[b.status]} />
              <text x={b.x} y={b.y - 4.2} textAnchor="middle" className="tt-node-label" fill="var(--text)">
                {b.name}
              </text>
            </g>
          ))}

          <circle className="tt-hub-ring" cx={HUB.x} cy={HUB.y} r="4" fill="none" stroke="url(#ttHubGrad)" strokeWidth="0.6" />
          <circle cx={HUB.x} cy={HUB.y} r="2.8" fill="url(#ttHubGrad)" />
        </svg>

        <div className="tt-map-zoom">
          <button type="button" title="Zoom in" onClick={() => setMapZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}>
            +
          </button>
          <button type="button" title="Zoom out" onClick={() => setMapZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}>
            −
          </button>
        </div>
      </div>

      <div className="tt-feed-box">
        <div className="mono" style={{ fontSize: 10, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 6 }}>
          LIVE NETWORK STREAM
        </div>
        <div className="tt-feed-list" ref={feedRef}>
          {feed.map((f) => (
            <div className="tt-feed-line" key={f.id}>
              <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)", flexShrink: 0 }}>{f.time}</span>
              <span className={`tt-tag ${f.severity}`}>{f.source}</span>
              <span className="tt-feed-msg">{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
