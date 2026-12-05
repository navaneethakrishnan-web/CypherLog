const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

function getApiKey() {
  return (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
}

function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("\n")
    .trim();
}

async function callGemini(prompt, { json = false, maxOutputTokens = 1000 } = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("Missing VITE_GEMINI_API_KEY in .env");
  }

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens,
      ...(json ? { responseMimeType: "application/json" } : {}),
    },
  };

  const response = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data?.error?.message || `Gemini API error (${response.status})`);
  }

  const text = extractGeminiText(data);
  if (!text) {
    throw new Error("Empty response from Gemini API");
  }
  return text;
}

/**
 * Ask Gemini for a plain-language explanation of an alert,
 * written specifically for a small business with no dedicated security team.
 */
export async function analyzeIncidentWithGemini(incident, actionDefs) {
  const actionList = actionDefs.map((a) => `"${a.key}" (${a.label})`).join(", ");
  const prompt = `You are a friendly cybersecurity advisor helping a small business owner who has NO security team. Explain this network alert in clear, jargon-free plain English.

Alert title: ${incident.title}
Location / Office: ${incident.branch}
Risk score: ${incident.confidence}%
Summary: ${incident.plain}
Event sequence: ${incident.chain.join(" -> ")}
Evidence from network logs:
${incident.reasons.map((r) => `- ${r.text} (${r.evidence})`).join("\n")}
${
  incident.crossMatch
    ? `Cross-office pattern (${incident.crossMatchSimilarity}% similarity) also seen at: ${incident.crossMatch}`
    : "No matching pattern seen at other offices."
}

Respond ONLY with a valid JSON object (no markdown fences) with these exact fields:
{
  "summary": "2-3 simple, reassuring plain-English sentences explaining what happened and why it matters to a small business owner",
  "risk_assessment": "One short, clear sentence on how urgent this is",
  "false_positive_likelihood": "Short phrase such as 'low', 'moderate', or 'likely benign' explaining if this could be harmless",
  "recommended_action": "Exact key from [${actionList}] — choose the single best first move",
  "reasoning": "1-2 plain-English sentences explaining why taking that step first protects the office"
}`;

  const raw = await callGemini(prompt, { json: true, maxOutputTokens: 1000 });
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

/**
 * Generate a 60-second plain-English summary of current network alerts across the business.
 */
export async function generateBriefingWithGemini(incidents) {
  const active = incidents.slice(0, 8);
  const prompt = `You are a helpful IT security advisor giving a 60-second morning briefing to a small business owner who has no security team. Here are the network alerts currently open:

${active
  .map(
    (i) =>
      `- [${i.severity.toUpperCase()}] ${i.branch}: ${i.title} — ${i.plain} (risk ${i.confidence}%)`
  )
  .join("\n")}

Write a clear, calm, plain-English briefing in 3-4 sentences covering what needs attention first, whether any issues look connected, and what is safe to ignore. Plain flowing prose only — no markdown, no bullet points, no jargon.`;

  return callGemini(prompt, { json: false, maxOutputTokens: 450 });
}

/**
 * Summarize a newly uploaded/pasted batch of raw network traffic logs in plain language.
 */
export async function explainLogBatchWithGemini(rawLinesCount, detectedIncidents, sampleLines) {
  const prompt = `You are explaining the results of scanning ${rawLinesCount} network traffic log lines for a small office with no security team.

Detected alerts (${detectedIncidents.length}):
${
  detectedIncidents.length
    ? detectedIncidents
        .map((d) => `- [${d.severity}] ${d.title}: ${d.plain}`)
        .join("\n")
    : "- No suspicious behavior detected."
}

Sample log lines:
${sampleLines.slice(0, 8).join("\n")}

Write 2-3 simple, jargon-free sentences telling the business owner what the logs show and what to check next. No markdown or bullet points.`;

  return callGemini(prompt, { json: false, maxOutputTokens: 350 });
}
