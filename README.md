<div align="center">

# 🛡️ CypherLog

### Multi-Branch Security Monitoring & AI Incident Response

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-Hosting-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A real-time SOC (Security Operations Center) dashboard for monitoring security events across multiple branch offices. Features AI-powered incident analysis, blockchain-anchored log verification, and cross-branch threat correlation.

</div>

---

## ✨ Features

- **🗺️ Live Branch Network Map** — Interactive map of India showing all branch offices with real-time status indicators and log flow visualization
- **🤖 AI-Powered Plain-Language Analysis** — Google Gemini AI integration for automated alert explanations, daily briefings, and log batch summaries designed for small offices without a security team
- **📥 Real Network Traffic Log Scanner** — Upload or paste `.log`, `.csv`, `.txt`, or `.json` firewall/router/auth logs to automatically flag port scans, unusual outbound connections, and brute-force login attempts
- **☁️ Firebase Sync & Auth** — Connected to Firebase Auth & Firestore (`src/firebase.js`) with automatic local persistence fallback
- **🔗 Blockchain Log Verification** — Every log write and action is anchored on a private blockchain for tamper-evident audit trails
- **📊 Smart Incident Grouping** — Raw log lines are automatically grouped into actionable incidents with ML-generated risk scores
- **🔍 Cross-Branch Correlation** — Detects similar attack patterns appearing across multiple branches simultaneously
- **⏱️ SLA Countdown Timers** — Real-time countdown showing remaining time for first response on each incident
- **👥 Role-Based Access** — Three roles (Analyst, Admin, Read-only Auditor) with appropriate permissions
- **🌗 Dark/Light Theme** — Toggle between dark and light modes
- **📋 Compliance Reports** — One-click export of chain-of-custody compliance reports
- **📂 Log Explorer** — Full-text search and filter across the raw log stream
- **🗓️ Incident Heatmap** — 30-day visual heatmap of incident density
- **🔄 Branch Comparison** — Side-by-side comparison of any two branches

---

## 📸 Overview

| Feature | Description |
|---------|-------------|
| **Dashboard** | Real-time KPIs, branch map, live log feed, and grouped incidents |
| **Incident Drawer** | Deep-dive into any incident with behavior chain, evidence, AI analysis, and response actions |
| **Log Explorer** | Filter and search raw logs by branch, severity, and keyword |
| **Blockchain Ledger** | View recent blocks, transaction counts, and verification timestamps |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/) (v9 or later)
- A [Google AI Studio (Gemini) API key](https://aistudio.google.com/) (for plain-language AI explanations)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/navaneethakrishnan-web/CypherLog.git
   cd CypherLog
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Google AI Studio API key:
   ```
   VITE_GEMINI_API_KEY=your_google_ai_studio_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:5173`

---

## 🏗️ Project Structure

```
CypherLog/
├── public/                  # Static assets
├── src/
│   ├── services/
│   │   └── gemini.js       # Google AI Studio (Gemini) client
│   ├── utils/
│   │   └── logAnalyzer.js  # Network traffic log parser & intrusion detector
│   ├── firebase.js         # Firebase Auth & Firestore persistence
│   ├── main.jsx            # React entry point
│   └── App.jsx             # Main dashboard component
├── .env.example            # Environment variable template
├── .gitignore              # Git ignore rules
├── .firebaserc             # Firebase project config
├── firebase.json           # Firebase hosting config
├── index.html              # HTML entry point
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite configuration
└── README.md               # This file
```

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_GEMINI_API_KEY` | Yes (for AI) | Google AI Studio API key for Gemini-powered plain-language explanations and briefings |
| `VITE_FIREBASE_API_KEY` | No | Firebase API key (only for deployment) |
| `VITE_FIREBASE_PROJECT_ID` | No | Firebase project ID (only for deployment) |

> **⚠️ Important:** Never commit your `.env` file. Use `.env.example` as a template.

---

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on `localhost:5173` |
| `npm run build` | Build for production to `dist/` |
| `npm run preview` | Preview production build locally |

---

## 🛠️ Tech Stack

- **Frontend:** React 18 with Hooks
- **Build Tool:** Vite 5
- **Charts:** Recharts
- **Icons:** Lucide React
- **AI:** Google AI Studio (Gemini Flash)
- **Hosting:** Firebase Hosting
- **Fonts:** Inter, JetBrains Mono, Manrope (Google Fonts)

---

## 🔐 Security Notes

- This is a **prototype/demonstration** interface with mock data
- The blockchain verification and IPFS references are simulated for demo purposes
- In production, API calls to Anthropic should be proxied through a backend to protect API keys
- Role-based access control is client-side only in this demo

---

## 🚀 Deployment

### Firebase Hosting

```bash
npm run build
npx firebase deploy --only hosting
```

### Other Platforms

The `dist/` folder after `npm run build` can be deployed to any static hosting provider (Vercel, Netlify, etc.)

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ for security operations teams**

</div>
