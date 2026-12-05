import { Lock, ShieldOff, BellRing, Download, PlayCircle } from "lucide-react";

export const BRANCHES = [
  { id: "DEL", name: "Delhi", status: "critical", logsMin: 940, baseline: 320, lastSyncMin: 1, x: 40, y: 18, trend: [22, 30, 41, 58, 74, 91] },
  { id: "MUM", name: "Mumbai", status: "critical", logsMin: 610, baseline: 280, lastSyncMin: 0, x: 24, y: 56, trend: [18, 24, 33, 47, 65, 88] },
  { id: "PUN", name: "Pune", status: "normal", logsMin: 260, baseline: 240, lastSyncMin: 2, x: 29, y: 63, trend: [20, 19, 22, 21, 23, 20] },
  { id: "HYD", name: "Hyderabad", status: "normal", logsMin: 340, baseline: 310, lastSyncMin: 3, x: 41, y: 66, trend: [24, 26, 25, 27, 26, 28] },
  { id: "CHN", name: "Chennai", status: "warning", logsMin: 410, baseline: 260, lastSyncMin: 6, x: 47, y: 89, trend: [21, 25, 30, 38, 44, 52] },
  { id: "CBE", name: "Coimbatore", status: "normal", logsMin: 190, baseline: 180, lastSyncMin: 4, x: 37, y: 95, trend: [17, 18, 16, 19, 18, 19] },
  { id: "BLR", name: "Bangalore", status: "warning", logsMin: 380, baseline: 250, lastSyncMin: 1, x: 37, y: 81, trend: [20, 23, 29, 34, 41, 48] },
  { id: "KOL", name: "Kolkata", status: "normal", logsMin: 300, baseline: 290, lastSyncMin: 18, x: 61, y: 47, trend: [22, 21, 23, 22, 24, 23] },
];

export const INDIA_PATH =
  "M38,4 C48,2 58,4 64,10 L74,14 L80,20 L76,26 L84,30 L80,38 L72,42 L74,52 L66,58 L68,68 L58,76 L54,90 L48,108 L44,116 L40,104 L34,88 L28,74 L22,62 L16,50 L14,38 L20,30 L14,22 L22,16 L30,10 Z";

export const HUB = { x: 44, y: 58 };
export const LEDGER = { block: "0x4a7f…c391", verifiedSecAgo: 12, nodes: 8 };

export function shortHash() {
  const chars = "abcdef0123456789";
  let s = "0x";
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s + "…" + chars[Math.floor(Math.random() * chars.length)] + chars[Math.floor(Math.random() * chars.length)] + chars[Math.floor(Math.random() * chars.length)];
}

export function shortCid() {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "Qm";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s + "…" + chars[Math.floor(Math.random() * chars.length)] + chars[Math.floor(Math.random() * chars.length)] + chars[Math.floor(Math.random() * chars.length)] + chars[Math.floor(Math.random() * chars.length)];
}

export const STATUS_LABEL = { normal: "Normal", warning: "Needs attention", critical: "Urgent" };
export const STATUS_COLOR = { critical: "var(--red)", warning: "var(--amber)", normal: "var(--teal)" };

export const SEVERITY_LABEL = { high: "Urgent", medium: "Needs review", info: "Info only" };
export const SEVERITY_COLOR = { high: "var(--red-soft)", medium: "var(--amber)", info: "var(--cyan-soft)" };

export const LOG_SOURCES = ["Firewall", "Login system", "Remote access", "Employee device", "Web proxy", "Email gateway"];
export const LOG_TEMPLATES = [
  (b) => `${b} — repeated failed login attempts`,
  (b) => `${b} — device connected to an unrecognized address`,
  (b) => `${b} — port scan probe blocked on port 3389`,
  (b) => `${b} — admin access granted outside normal hours`,
  (b) => `${b} — routine check-in, nothing unusual`,
  (b) => `${b} — unusual outbound upload spike observed`,
  (b) => `${b} — security certificate check completed`,
];

export const ROLES = {
  analyst: { label: "Operator", shortLabel: "OPR", name: "R. Sharma", canAct: true },
  admin: { label: "Admin", shortLabel: "ADM", name: "K. Verma (Admin)", canAct: true },
  auditor: { label: "Auditor", shortLabel: "AUD", name: "Auditor (Read-only)", canAct: false },
};

export const EXPERTS = ["Office Admin", "IT Support", "Mumbai Lead", "Delhi Lead", "Bangalore Lead", "Unassigned"];

export const THREAT_TAXONOMY = {
  "INC-013": { category: "Port Scan", mitre: "TA0043 · Network Scanning", playbook: "SOP-009 · Block Scanner & Check Open Ports" },
  "INC-014": { category: "Credential Compromise", mitre: "TA0006 · Credential Access", playbook: "SOP-014 · Account Compromise Response" },
  "INC-015": { category: "Credential Compromise", mitre: "TA0004 · Privilege Escalation", playbook: "SOP-014 · Account Compromise Response" },
  "INC-016": { category: "Unusual Outbound Connection", mitre: "TA0010 · Exfiltration", playbook: "SOP-021 · Outbound Data Anomaly" },
  "INC-017": { category: "Routine Maintenance", mitre: "—", playbook: "SOP-000 · No action required" },
};

export const FORENSIC_DB = {
  "INC-013": {
    account: "Network perimeter (no user login)",
    sourceIp: "185.220.101.44",
    device: "Office Router -> 192.168.1.10 (File Server)",
    mac: "External WAN probe",
    network: "Mumbai Office · Internet Gateway",
    priorLogins: [
      { where: "Blocked probe on Port 22 (SSH) & Port 3389 (RDP)", when: "Today, 10:12" },
      { where: "Blocked probe on Port 445 (File Sharing)", when: "Today, 10:12" },
      { where: "14 ports checked in 18 seconds", when: "Today, 10:12" },
    ],
  },
  "INC-014": {
    account: "r.iyer@office-mumbai.local",
    sourceIp: "192.168.14.208",
    device: "MUM-WKS-0417 · Windows 11",
    mac: "3C:97:0E:9F:2B:11",
    network: "Mumbai Office · internal Wi-Fi VLAN 14",
    priorLogins: [
      { where: "Mumbai Office, VLAN 14", when: "Yesterday, 09:02" },
      { where: "Mumbai Office, VLAN 14", when: "2 days ago, 08:55" },
      { where: "Unrecognized device on same Wi-Fi", when: "Today, 10:01" },
    ],
  },
  "INC-015": {
    account: "s.kulkarni@office-bangalore.local",
    sourceIp: "10.4.22.117",
    device: "BLR-WKS-0093 · Windows 10",
    mac: "88:66:5A:12:9C:04",
    network: "Bangalore Office · internal VLAN 6",
    priorLogins: [
      { where: "Bangalore Office, VLAN 6", when: "Today, 09:40" },
      { where: "Bangalore Office, VLAN 6", when: "Yesterday, 09:18" },
    ],
  },
  "INC-016": {
    account: "svc-backup-delhi (backup service)",
    sourceIp: "10.1.9.44",
    device: "DEL-SRV-0021 · Linux backup host",
    mac: "AC:1F:6B:33:E0:7D",
    network: "Delhi Office · internal VLAN 1",
    priorLogins: [{ where: "Delhi Office, VLAN 1", when: "Every night, 02:00 (scheduled)" }],
  },
  "INC-017": {
    account: "svc-maintenance (system updater)",
    sourceIp: "10.9.1.5",
    device: "CHN-SRV-0004 · Linux",
    mac: "F0:9F:C2:88:1A:6E",
    network: "Chennai Office · internal VLAN 2",
    priorLogins: [{ where: "Chennai Office, VLAN 2", when: "Weekly, scheduled maintenance window" }],
  },
};

export const INITIAL_INCIDENTS = [
  {
    id: "INC-013",
    title: "Port scan probing office server",
    branch: "Mumbai",
    ticket: "SX-2026-0691",
    assignedTo: "Office Admin",
    severity: "high",
    confidence: 89,
    age: "2 min",
    category: "Port Scan",
    plain: "An outside IP address rapidly knocked on 14 different network ports on your Mumbai file server in under 20 seconds — like someone rattling every door and window in the office to see which one is unlocked.",
    chain: ["External IP 185.220.101.44 connected", "Probed 14 ports (21, 22, 23, 445, 3389…)", "Firewall blocked 12 of 14 probes"],
    reasons: [
      { text: "One address checked 14 different ports in 18 seconds", evidence: "10:12 · Firewall · Mumbai", weight: 52 },
      { text: "Included high-risk Remote Desktop (3389) & File Share (445) ports", evidence: "10:12 · Mumbai Gateway", weight: 27 },
      { text: "Known automated scanner signature", evidence: "10:12 · Traffic monitor", weight: 10 },
    ],
    slaLeftMin: 15,
    steps: [
      { step: "Block 185.220.101.44 in your office router", why: "Stops the scanner from probing any further." },
      { step: "Confirm Remote Desktop (3389) is turned off from the internet", why: "Prevents common ransomware entry." },
    ],
    crossMatch: null,
    crossMatchSimilarity: null,
    rawCount: 14,
    recommended: "isolate",
  },
  {
    id: "INC-014",
    title: "Possible account compromise",
    branch: "Mumbai",
    ticket: "SX-2024-0692",
    assignedTo: "Office Admin",
    severity: "high",
    confidence: 91,
    age: "4 min",
    plain: "Someone failed to log in five times, then got in, gave themselves admin access, and opened a sensitive file — all within five minutes.",
    chain: ["Failed login × 5", "Login succeeded", "Got admin access", "Opened a sensitive file"],
    reasons: [
      { text: "Five login attempts failed in a row", evidence: "10:01–10:03 · Login system · Mumbai", weight: 14 },
      { text: "Right after that, a login succeeded", evidence: "10:04 · Login system · Mumbai", weight: 8 },
      { text: "This happened outside normal working hours", evidence: "10:04 · Mumbai", weight: 6 },
      { text: "The account was given admin access immediately after", evidence: "10:05 · Login system · Mumbai", weight: 29 },
      { text: "A sensitive file was opened right after that", evidence: "10:06 · Employee device · Mumbai", weight: 34 },
    ],
    slaLeftMin: 12,
    steps: [
      { step: "Confirm this is really the account holder", why: "The login pattern doesn't match their usual behaviour." },
      { step: "Check the device that was used", why: "It was given admin access it doesn't normally have." },
      { step: "Review exactly which file was opened", why: "It happened right after the suspicious login." },
    ],
    crossMatch: "Bangalore",
    crossMatchSimilarity: 88,
    rawCount: 6,
    recommended: "isolate",
  },
  {
    id: "INC-015",
    title: "Same pattern seen at another branch",
    branch: "Bangalore",
    ticket: "SX-2024-0693",
    assignedTo: "IT Support",
    severity: "medium",
    confidence: 74,
    age: "19 min",
    plain: "This branch just showed the same pattern as the Mumbai issue above — failed logins, then a success, then admin access.",
    chain: ["Failed login × 3", "Login succeeded", "Got admin access"],
    reasons: [
      { text: "Three login attempts failed in a row", evidence: "10:22–10:23 · Login system · Bangalore", weight: 20 },
      { text: "Right after that, a login succeeded", evidence: "10:24 · Login system · Bangalore", weight: 16 },
      { text: "The account was given admin access immediately after", evidence: "10:25 · Login system · Bangalore", weight: 38 },
    ],
    slaLeftMin: 41,
    steps: [
      { step: "Confirm this is really the account holder", why: "Same warning signs as the Mumbai issue." },
      { step: "Compare the timing with the Mumbai issue", why: "Worth checking if these are connected." },
    ],
    crossMatch: "Mumbai",
    crossMatchSimilarity: 88,
    rawCount: 3,
    recommended: "notify",
  },
  {
    id: "INC-016",
    title: "Unusual outbound data spike",
    branch: "Delhi",
    ticket: "SX-2024-0687",
    assignedTo: "Delhi Lead",
    severity: "medium",
    confidence: 58,
    age: "41 min",
    plain: "One device is sending six times more data than usual, and it's going to an address the system doesn't recognise.",
    chain: ["Data volume jumped", "Sent to an unrecognised address"],
    reasons: [
      { text: "Outgoing data is 6x higher than usual for this device", evidence: "09:40–10:10 · Firewall · Delhi", weight: 33 },
      { text: "The receiving address isn't on the approved list", evidence: "09:41 · Firewall · Delhi", weight: 25 },
    ],
    slaLeftMin: 79,
    steps: [
      { step: "Find out where the data is going", why: "The address isn't recognised yet." },
      { step: "Identify which device sent it", why: "Tells us if this was automatic or someone at the keyboard." },
    ],
    crossMatch: null,
    crossMatchSimilarity: null,
    rawCount: 2,
    recommended: "investigate",
  },
  {
    id: "INC-017",
    title: "Routine certificate renewal — no action needed",
    branch: "Chennai",
    ticket: "SX-2024-0654",
    assignedTo: "Auto-resolved",
    severity: "info",
    confidence: 99,
    age: "1 hr",
    plain: "A scheduled security certificate renewal ran and finished normally. This is expected and doesn't need review.",
    chain: ["Scheduled update started", "Certificate renewed", "Service restarted with no errors"],
    reasons: [{ text: "This matches the planned maintenance schedule", evidence: "09:00 · Chennai", weight: 99 }],
    steps: [{ step: "No action needed", why: "This was an expected, scheduled event." }],
    crossMatch: null,
    crossMatchSimilarity: null,
    rawCount: 3,
    slaLeftMin: null,
  },
];

export const ACTIONS = [
  { key: "lock", label: "Lock account", doneLabel: "Account locked", icon: Lock },
  { key: "isolate", label: "Isolate device", doneLabel: "Device isolated", icon: ShieldOff },
  { key: "notify", label: "Notify team", doneLabel: "Team notified", icon: BellRing },
  { key: "export", label: "Export evidence", doneLabel: "Evidence exported", icon: Download },
  { key: "investigate", label: "Start investigation", doneLabel: "Investigation started", icon: PlayCircle },
];

export const TREND = [
  { day: "Mon", high: 1, medium: 3, info: 8 },
  { day: "Tue", high: 0, medium: 2, info: 7 },
  { day: "Wed", high: 2, medium: 4, info: 9 },
  { day: "Thu", high: 1, medium: 2, info: 6 },
  { day: "Fri", high: 3, medium: 5, info: 10 },
  { day: "Sat", high: 1, medium: 2, info: 5 },
  { day: "Sun", high: 1, medium: 2, info: 4 },
];

export const TOTAL_LOGS = "2.4M";
export const BEHAVIOR_PATTERNS = 142;
export const RESOLVED_TODAY = 18;

export const CATEGORIES = [
  { label: "Port scans & probing", pct: 34 },
  { label: "Unusual outbound traffic", pct: 26 },
  { label: "Repeated failed logins", pct: 19 },
  { label: "Policy violation", pct: 12 },
  { label: "Certificate / device anomalies", pct: 9 },
];

export const HEATMAP = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  count: ((i * 7 + 3) % 6),
}));

export function timeNow() {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function formatCountdown(ms) {
  if (ms <= 0) return "Overdue";
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function makeLogLine(seed) {
  const b = BRANCHES[Math.floor(Math.random() * BRANCHES.length)];
  const source = LOG_SOURCES[Math.floor(Math.random() * LOG_SOURCES.length)];
  const template = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
  const roll = Math.random();
  const severity = roll > 0.88 ? "critical" : roll > 0.65 ? "warning" : "normal";
  return {
    id: `${seed}-${Date.now()}-${Math.random()}`,
    time: timeNow(),
    source,
    severity,
    branch: b.name,
    text: template(b.name),
  };
}
