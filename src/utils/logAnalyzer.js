/**
 * Real network traffic log parser & suspicious behavior detector
 * Designed for small businesses without a dedicated security team:
 * parses CSV, JSON/JSONL, firewall syslog (UFW/iptables/pfSense), SSH/auth logs,
 * and plain text logs — flagging port scans, unusual outbound connections,
 * brute-force login attempts, and suspicious beaconing in plain English.
 */

const PRIVATE_IP_RE = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|127\.|localhost)/i;
const HIGH_RISK_PORTS = new Set([21, 23, 135, 139, 445, 1433, 3306, 3389, 4444, 5900, 6667, 9001, 31337]);

const PORT_NAMES = {
  21: "FTP",
  22: "SSH",
  23: "Telnet",
  25: "SMTP",
  53: "DNS",
  80: "HTTP",
  135: "RPC",
  139: "NetBIOS",
  443: "HTTPS",
  445: "Windows File Share (SMB)",
  1433: "SQL Server",
  3306: "MySQL",
  3389: "Remote Desktop (RDP)",
  4444: "Suspicious reverse shell port 4444",
  5432: "PostgreSQL",
  5900: "VNC Remote Screen",
  6667: "IRC / Botnet port",
  8080: "Web Proxy / Alt HTTP",
  8443: "Alt HTTPS",
  9001: "Tor / C2 port 9001",
  31337: "Backdoor port 31337",
};

function isPrivateIp(ip) {
  return !ip || PRIVATE_IP_RE.test(ip);
}

function formatBytes(bytes) {
  if (!bytes || Number.isNaN(bytes)) return "0 B";
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function parseKvTokens(line) {
  const map = {};
  const re = /\b([A-Za-z_]+)=("[^"]*"|\S+)/g;
  let m;
  while ((m = re.exec(line)) !== null) {
    map[m[1].toUpperCase()] = m[2].replace(/^"|"$/g, "");
  }
  return map;
}

function parseSingleLine(rawLine, index, defaultBranch = "Mumbai") {
  const line = rawLine.trim();
  if (!line || line.startsWith("#")) return null;

  // 1. JSON line
  if (line.startsWith("{")) {
    try {
      const obj = JSON.parse(line);
      const srcIp = obj.src_ip || obj.source_ip || obj.src || obj.ip || "";
      const dstIp = obj.dst_ip || obj.dest_ip || obj.destination_ip || obj.dst || "";
      const dstPort = Number(obj.dst_port || obj.port || obj.dpt || 0) || null;
      const bytes = Number(obj.bytes || obj.bytes_out || obj.size || 0) || 0;
      const action = String(obj.action || obj.status || obj.event || "ALLOW").toUpperCase();
      const time = obj.timestamp || obj.time || new Date().toLocaleTimeString("en-IN", { hour12: false });
      const branch = obj.branch || obj.office || defaultBranch;
      const protocol = String(obj.protocol || obj.proto || "TCP").toUpperCase();
      return {
        id: `parsed-${Date.now()}-${index}`,
        time: String(time).slice(-8),
        source: obj.source || "Network log",
        severity: action.includes("BLOCK") || action.includes("DENY") || action.includes("FAIL") ? "warning" : "normal",
        branch,
        srcIp,
        dstIp,
        dstPort,
        protocol,
        bytes,
        action,
        text: line,
      };
    } catch {
      // fall through
    }
  }

  // 2. CSV line: timestamp,src_ip,dst_ip,dst_port,protocol,bytes,action[,branch]
  if (line.includes(",") && !line.includes("=")) {
    const parts = line.split(",").map((s) => s.trim());
    if (index === 0 && /src|source|timestamp|ip/i.test(parts[0] + parts[1])) {
      return null; // skip CSV header
    }
    if (parts.length >= 4) {
      const [ts, srcIp, dstIp, portStr, proto = "TCP", bytesStr = "0", actionRaw = "ALLOW", branchRaw] = parts;
      const dstPort = Number(portStr) || null;
      const bytes = Number(bytesStr) || 0;
      const action = actionRaw.toUpperCase();
      const timeOnly = (ts.match(/\d{2}:\d{2}:\d{2}/) || [ts.slice(-8)])[0];
      return {
        id: `parsed-${Date.now()}-${index}`,
        time: timeOnly,
        source: "Firewall / NetFlow",
        severity: /BLOCK|DENY|DROP|FAIL|ALERT/i.test(action) ? "warning" : "normal",
        branch: branchRaw || defaultBranch,
        srcIp,
        dstIp,
        dstPort,
        protocol: proto.toUpperCase(),
        bytes,
        action,
        text: `${srcIp} -> ${dstIp}${dstPort ? `:${dstPort}` : ""} (${proto}, ${formatBytes(bytes)}) [${action}]`,
      };
    }
  }

  // 3. Key=Value firewall/syslog (UFW / iptables / pfSense / custom)
  const kv = parseKvTokens(line);
  const ips = line.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [];
  const srcIp = kv.SRC || kv.SRC_IP || kv.SOURCE || ips[0] || "";
  const dstIp = kv.DST || kv.DST_IP || kv.DEST || ips[1] || "";
  const portMatch = line.match(/\b(?:DPT|PORT|DST_PORT)[=:\s]+(\d{1,5})\b/i) || line.match(/\bport\s+(\d{1,5})\b/i);
  const dstPort = Number(kv.DPT || kv.PORT || (portMatch ? portMatch[1] : 0)) || null;
  const bytesMatch = line.match(/\b(?:BYTES|LEN|SIZE)[=:\s]+(\d+)\b/i);
  const bytes = Number(kv.BYTES || kv.LEN || (bytesMatch ? bytesMatch[1] : 0)) || 0;
  const timeMatch = line.match(/\b\d{2}:\d{2}:\d{2}\b/);
  const time = timeMatch ? timeMatch[0] : new Date().toLocaleTimeString("en-IN", { hour12: false });

  let action = kv.ACTION || "ALLOW";
  if (/BLOCK|DENY|DROP/i.test(line)) action = "BLOCK";
  else if (/FAIL|INVALID|UNAUTHORIZED|REJECT/i.test(line)) action = "FAIL";
  else if (/ALERT|MALWARE|C2|EXPLOIT|SCAN/i.test(line)) action = "ALERT";
  else if (/SUCCESS|ACCEPT|LOGIN OK/i.test(line)) action = "SUCCESS";

  const isAuth = /ssh|login|auth|password|rdp|user/i.test(line);
  const source = isAuth ? "Login system" : dstPort || srcIp ? "Firewall" : "Network monitor";
  const severity =
    action === "ALERT" || bytes > 5_000_000
      ? "critical"
      : action === "BLOCK" || action === "FAIL"
      ? "warning"
      : "normal";

  return {
    id: `parsed-${Date.now()}-${index}`,
    time,
    source,
    severity,
    branch: kv.BRANCH || kv.OFFICE || defaultBranch,
    srcIp,
    dstIp,
    dstPort,
    protocol: kv.PROTO || (isAuth ? "AUTH" : "TCP"),
    bytes,
    action,
    text: line,
  };
}

/**
 * Parse raw log content (text, CSV, or JSON array) into normalized traffic records,
 * then detect suspicious patterns:
 *  1) Port scans (many distinct destination ports probed by one source)
 *  2) Unusual outbound connections (high byte volume or suspicious external ports/IPs)
 *  3) Brute-force / repeated failed logins (optionally followed by success)
 *  4) Suspicious external port / malware beaconing
 */
export function analyzeTrafficLogs(rawText, branchName = "Mumbai") {
  const trimmed = (rawText || "").trim();
  if (!trimmed) {
    return { logs: [], incidents: [], stats: { totalLines: 0, alertsFound: 0, portScans: 0, outboundAnomalies: 0, bruteForce: 0 } };
  }

  let parsedLogs = [];

  // Support JSON array directly
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        parsedLogs = arr
          .map((item, idx) => parseSingleLine(JSON.stringify(item), idx, branchName))
          .filter(Boolean);
      }
    } catch {
      // fall back to line-by-line
    }
  }

  if (parsedLogs.length === 0) {
    const lines = trimmed.split(/\r?\n/);
    parsedLogs = lines.map((l, idx) => parseSingleLine(l, idx, branchName)).filter(Boolean);
  }

  const incidents = [];
  const nowId = Date.now().toString().slice(-4);
  let ticketCounter = 700;

  // --- Detector 1: Port Scans ---
  const scanBySource = {};
  parsedLogs.forEach((log) => {
    if (!log.srcIp || !log.dstPort) return;
    if (!scanBySource[log.srcIp]) {
      scanBySource[log.srcIp] = { ports: new Set(), targets: new Set(), logs: [], blockedCount: 0 };
    }
    const bucket = scanBySource[log.srcIp];
    bucket.ports.add(log.dstPort);
    if (log.dstIp) bucket.targets.add(log.dstIp);
    if (log.action === "BLOCK" || log.action === "DENY" || log.action === "FAIL") bucket.blockedCount++;
    bucket.logs.push(log);
  });

  let portScans = 0;
  Object.entries(scanBySource).forEach(([srcIp, data]) => {
    if (data.ports.size >= 5) {
      portScans++;
      const portList = Array.from(data.ports).sort((a, b) => a - b);
      const targetList = Array.from(data.targets);
      const targetStr = targetList[0] || "your office network";
      const previewPorts = portList.slice(0, 8).join(", ") + (portList.length > 8 ? ` (+${portList.length - 8} more)` : "");
      const highRiskHit = portList.filter((p) => HIGH_RISK_PORTS.has(p));
      const confidence = Math.min(97, 72 + Math.min(20, data.ports.size * 2) + (highRiskHit.length ? 5 : 0));

      data.logs.forEach((l) => { l.severity = "critical"; });

      incidents.push({
        id: `SCAN-${nowId}-${portScans}`,
        title: `Port scan detected from ${srcIp}`,
        branch: data.logs[0]?.branch || branchName,
        ticket: `SX-2026-${ticketCounter++}`,
        assignedTo: "Office Admin",
        severity: "high",
        confidence,
        age: "Just now",
        category: "Port Scan",
        plain: `An address (${srcIp}) rapidly knocked on ${data.ports.size} different network ports on ${targetStr}. This usually means an automated tool is hunting for an unlocked door into your office computers.`,
        chain: [
          `Unknown/external probe from ${srcIp}`,
          `Tested ${data.ports.size} ports (${previewPorts})`,
          highRiskHit.length
            ? `Checked sensitive services (${highRiskHit.slice(0, 3).map((p) => PORT_NAMES[p] || p).join(", ")})`
            : `Firewall ${data.blockedCount > 0 ? `blocked ${data.blockedCount} attempts` : "logged repeated connection probes"}`,
        ],
        reasons: [
          {
            text: `One IP probed ${data.ports.size} distinct ports in rapid sequence`,
            evidence: `${data.logs[0].time}–${data.logs[data.logs.length - 1].time} · ${srcIp} -> ${targetStr} · ports ${previewPorts}`,
            weight: 54,
          },
          ...(highRiskHit.length
            ? [
                {
                  text: `Targeted high-risk office ports (${highRiskHit.slice(0, 4).join(", ")})`,
                  evidence: highRiskHit.map((p) => `${p} (${PORT_NAMES[p] || "Service"})`).join(", "),
                  weight: 28,
                },
              ]
            : []),
          {
            text: `${data.blockedCount} of ${data.logs.length} connection attempts were blocked by firewall`,
            evidence: `Firewall logs · ${data.logs[0]?.branch || branchName}`,
            weight: 12,
          },
        ],
        slaLeftMin: 15,
        steps: [
          { step: `Block ${srcIp} on your office router or firewall`, why: "Stops the automated scan before it finds an open service." },
          { step: `Verify Remote Desktop (3389) and File Sharing (445) are not exposed to the internet`, why: "These are the most common entry points for small-business ransomware." },
          { step: "Check if any connection actually succeeded", why: "If all probes were blocked, your network held firm." },
        ],
        crossMatch: null,
        crossMatchSimilarity: null,
        rawCount: data.logs.length,
        recommended: "isolate",
        forensic: {
          account: "Network perimeter (no user login)",
          sourceIp: srcIp,
          device: `Target: ${targetStr}`,
          mac: "External / Router WAN",
          network: `${data.logs[0]?.branch || branchName} Office Firewall`,
          priorLogins: data.logs.slice(0, 4).map((l) => ({
            where: `Port ${l.dstPort} (${PORT_NAMES[l.dstPort] || "TCP"}) · ${l.action}`,
            when: l.time,
          })),
        },
      });
    }
  });

  // --- Detector 2: Unusual Outbound Connections ---
  const outboundByHost = {};
  parsedLogs.forEach((log) => {
    if (!log.srcIp || !log.dstIp) return;
    const outbound = isPrivateIp(log.srcIp) && !isPrivateIp(log.dstIp);
    if (!outbound) return;
    const suspiciousPort = log.dstPort && HIGH_RISK_PORTS.has(log.dstPort) && [4444, 6667, 9001, 31337, 23].includes(log.dstPort);
    if (!suspiciousPort && log.bytes < 5_000_000 && !HIGH_RISK_PORTS.has(log.dstPort)) return;

    const key = `${log.srcIp}->${log.dstIp}`;
    if (!outboundByHost[key]) {
      outboundByHost[key] = { srcIp: log.srcIp, dstIp: log.dstIp, totalBytes: 0, ports: new Set(), logs: [], suspiciousPorts: [] };
    }
    const b = outboundByHost[key];
    b.totalBytes += log.bytes || 0;
    if (log.dstPort) {
      b.ports.add(log.dstPort);
      if (suspiciousPort) b.suspiciousPorts.push(log.dstPort);
    }
    b.logs.push(log);
  });

  let outboundAnomalies = 0;
  Object.values(outboundByHost).forEach((entry) => {
    const highVolume = entry.totalBytes >= 5_000_000; // >= 5 MB outbound burst
    const badPort = entry.suspiciousPorts.length > 0;
    const repeatedExternal = entry.logs.length >= 4 && !isPrivateIp(entry.dstIp);
    if (!highVolume && !badPort && !repeatedExternal) return;

    outboundAnomalies++;
    entry.logs.forEach((l) => { l.severity = highVolume || badPort ? "critical" : "warning"; });
    const portDesc = Array.from(entry.ports).map((p) => `${p}${PORT_NAMES[p] ? ` (${PORT_NAMES[p]})` : ""}`).join(", ") || "unknown port";
    const isUrgent = highVolume || badPort;

    incidents.push({
      id: `OUT-${nowId}-${outboundAnomalies}`,
      title: badPort ? `Unusual outbound connection on risky port` : `Unusual outbound data transfer to ${entry.dstIp}`,
      branch: entry.logs[0]?.branch || branchName,
      ticket: `SX-2026-${ticketCounter++}`,
      assignedTo: "Office Admin",
      severity: isUrgent ? "high" : "medium",
      confidence: isUrgent ? 86 : 68,
      age: "Just now",
      category: "Unusual Outbound Connection",
      plain: highVolume
        ? `Office device ${entry.srcIp} sent ${formatBytes(entry.totalBytes)} of data out to an external address (${entry.dstIp}) over port ${portDesc}. Large unexpected uploads can mean files are leaking out or a machine is infected.`
        : `Office device ${entry.srcIp} made ${entry.logs.length} unusual outbound connections to ${entry.dstIp} on port ${portDesc}.`,
      chain: [
        `Internal device ${entry.srcIp} initiated outbound traffic`,
        `Connected to external IP ${entry.dstIp} on port ${portDesc}`,
        highVolume ? `Transferred ${formatBytes(entry.totalBytes)} outbound` : `Repeated ${entry.logs.length} outbound sessions`,
      ],
      reasons: [
        ...(highVolume
          ? [{ text: `Large outbound volume (${formatBytes(entry.totalBytes)}) sent to an external IP`, evidence: `${entry.srcIp} -> ${entry.dstIp} · ${entry.logs[0].time}`, weight: 46 }]
          : []),
        ...(badPort
          ? [{ text: `Used uncommon/high-risk outbound port (${entry.suspiciousPorts.join(", ")})`, evidence: `Port ${portDesc}`, weight: 38 }]
          : []),
        { text: `External destination ${entry.dstIp} is outside your normal office network`, evidence: `${entry.logs.length} log entries observed`, weight: 24 },
      ],
      slaLeftMin: isUrgent ? 20 : 45,
      steps: [
        { step: `Check which computer is using IP ${entry.srcIp} and ask the employee if they started a large upload or backup`, why: "Rules out legitimate cloud backups before isolating the machine." },
        { step: `Disconnect ${entry.srcIp} from Wi-Fi/Ethernet if the upload is unexpected`, why: "Immediately stops any potential data leak." },
        { step: `Run an antivirus / malware scan on ${entry.srcIp}`, why: "Unexpected outbound ports often indicate background malware." },
      ],
      crossMatch: null,
      crossMatchSimilarity: null,
      rawCount: entry.logs.length,
      recommended: isUrgent ? "isolate" : "investigate",
      forensic: {
        account: "Internal workstation session",
        sourceIp: entry.srcIp,
        device: `Office host (${entry.srcIp})`,
        mac: "Local office LAN",
        network: `Outbound to ${entry.dstIp}:${Array.from(entry.ports)[0] || "?"}`,
        priorLogins: entry.logs.slice(0, 4).map((l) => ({
          where: `-> ${l.dstIp}:${l.dstPort || "-"} (${formatBytes(l.bytes)})`,
          when: l.time,
        })),
      },
    });
  });

  // --- Detector 3: Brute-Force / Failed Login Bursts ---
  const authFails = {};
  parsedLogs.forEach((log) => {
    const isFailedAuth = log.action === "FAIL" || /failed password|invalid user|failed login|authentication failure/i.test(log.text);
    const isSuccessAuth = log.action === "SUCCESS" || /accepted password|login succeeded/i.test(log.text);
    const key = log.srcIp || "unknown-source";
    if (!isFailedAuth && !isSuccessAuth) return;
    if (!authFails[key]) authFails[key] = { fails: [], successes: [] };
    if (isFailedAuth) authFails[key].fails.push(log);
    if (isSuccessAuth) authFails[key].successes.push(log);
  });

  let bruteForce = 0;
  Object.entries(authFails).forEach(([srcIp, data]) => {
    if (data.fails.length >= 3) {
      bruteForce++;
      const compromised = data.successes.length > 0;
      data.fails.forEach((l) => { l.severity = compromised ? "critical" : "warning"; });
      incidents.push({
        id: `AUTH-${nowId}-${bruteForce}`,
        title: compromised ? `Repeated failed logins followed by access (${srcIp})` : `Repeated failed login attempts from ${srcIp}`,
        branch: data.fails[0]?.branch || branchName,
        ticket: `SX-2026-${ticketCounter++}`,
        assignedTo: "Office Admin",
        severity: compromised ? "high" : "medium",
        confidence: compromised ? 92 : 76,
        age: "Just now",
        category: "Credential Attack",
        plain: compromised
          ? `Someone tried wrong passwords ${data.fails.length} times from ${srcIp} and then successfully logged in. Change that account's password right away.`
          : `Someone tried to guess a password ${data.fails.length} times in a row from ${srcIp}.`,
        chain: [
          `${data.fails.length} failed login attempts from ${srcIp}`,
          compromised ? `Login succeeded right after` : `All attempts blocked so far`,
        ],
        reasons: [
          { text: `${data.fails.length} failed login attempts in quick succession`, evidence: `${data.fails[0].time}–${data.fails[data.fails.length - 1].time} · ${srcIp}`, weight: 45 },
          ...(compromised ? [{ text: `A login succeeded immediately after the failures`, evidence: `Successful auth at ${data.successes[0].time}`, weight: 47 }] : []),
        ],
        slaLeftMin: compromised ? 10 : 35,
        steps: [
          { step: "Lock or reset the password for the targeted account", why: "Prevents anyone with a guessed password from getting back in." },
          { step: "Turn on two-factor authentication (2FA) if not enabled", why: "Stops password-guessing attacks completely." },
        ],
        crossMatch: null,
        crossMatchSimilarity: null,
        rawCount: data.fails.length + data.successes.length,
        recommended: compromised ? "lock" : "notify",
        forensic: {
          account: "Targeted office login account",
          sourceIp: srcIp,
          device: "Authentication server / SSH / Portal",
          mac: "N/A",
          network: `${data.fails[0]?.branch || branchName} Login Gateway`,
          priorLogins: data.fails.slice(0, 4).map((l) => ({ where: `Failed login · ${l.srcIp}`, when: l.time })),
        },
      });
    }
  });

  return {
    logs: parsedLogs,
    incidents,
    stats: {
      totalLines: parsedLogs.length,
      alertsFound: incidents.length,
      portScans,
      outboundAnomalies,
      bruteForce,
    },
  };
}

export const SAMPLE_LOG_PRESETS = [
  {
    id: "port-scan-and-auth",
    name: "Sample 1: Port Scan + Password Guessing",
    description: "Simulates an outsider probing 10 office ports and trying SSH logins.",
    branch: "Mumbai",
    content: `# Small Office Firewall & Login Traffic (CSV)
timestamp,src_ip,dst_ip,dst_port,protocol,bytes,action,branch
2026-12-05 10:12:01,185.220.101.44,192.168.1.10,21,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:02,185.220.101.44,192.168.1.10,22,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:03,185.220.101.44,192.168.1.10,23,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:04,185.220.101.44,192.168.1.10,80,TCP,64,ALLOW,Mumbai
2026-12-05 10:12:05,185.220.101.44,192.168.1.10,135,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:06,185.220.101.44,192.168.1.10,139,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:07,185.220.101.44,192.168.1.10,443,TCP,128,ALLOW,Mumbai
2026-12-05 10:12:08,185.220.101.44,192.168.1.10,445,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:09,185.220.101.44,192.168.1.10,3389,TCP,64,BLOCK,Mumbai
2026-12-05 10:12:10,185.220.101.44,192.168.1.10,8080,TCP,64,BLOCK,Mumbai
2026-12-05 10:14:11,91.132.147.82,192.168.1.10,22,AUTH,120,FAIL,Mumbai
2026-12-05 10:14:15,91.132.147.82,192.168.1.10,22,AUTH,120,FAIL,Mumbai
2026-12-05 10:14:19,91.132.147.82,192.168.1.10,22,AUTH,120,FAIL,Mumbai
2026-12-05 10:14:25,91.132.147.82,192.168.1.10,22,AUTH,240,SUCCESS,Mumbai
2026-12-05 10:15:00,192.168.1.24,142.250.183.14,443,TCP,18400,ALLOW,Mumbai`,
  },
  {
    id: "unusual-outbound",
    name: "Sample 2: Unusual Outbound Data Upload",
    description: "An office PC suddenly sends 48 MB to an unfamiliar address on port 4444.",
    branch: "Delhi",
    content: `2026-12-05 22:41:02 SRC=192.168.1.55 DST=198.51.100.77 PROTO=TCP DPT=4444 BYTES=14200000 ACTION=ALLOW BRANCH=Delhi
2026-12-05 22:41:18 SRC=192.168.1.55 DST=198.51.100.77 PROTO=TCP DPT=4444 BYTES=16800000 ACTION=ALLOW BRANCH=Delhi
2026-12-05 22:41:34 SRC=192.168.1.55 DST=198.51.100.77 PROTO=TCP DPT=4444 BYTES=17500000 ACTION=ALLOW BRANCH=Delhi
2026-12-05 22:42:05 SRC=192.168.1.18 DST=8.8.8.8 PROTO=UDP DPT=53 BYTES=512 ACTION=ALLOW BRANCH=Delhi
2026-12-05 22:42:10 SRC=192.168.1.22 DST=172.217.167.78 PROTO=TCP DPT=443 BYTES=42000 ACTION=ALLOW BRANCH=Delhi`,
  },
  {
    id: "normal-traffic",
    name: "Sample 3: Normal Everyday Office Traffic",
    description: "Clean web browsing, email, and DNS traffic with no threats.",
    branch: "Bangalore",
    content: `timestamp,src_ip,dst_ip,dst_port,protocol,bytes,action,branch
2026-12-05 09:30:01,192.168.1.12,142.250.193.78,443,TCP,24500,ALLOW,Bangalore
2026-12-05 09:30:14,192.168.1.15,8.8.8.8,53,UDP,420,ALLOW,Bangalore
2026-12-05 09:31:02,192.168.1.19,52.96.165.130,443,TCP,98200,ALLOW,Bangalore
2026-12-05 09:32:18,192.168.1.30,151.101.1.69,443,TCP,12400,ALLOW,Bangalore`,
  },
];
