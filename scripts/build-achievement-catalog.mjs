import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const COVER_DIR = path.join(ROOT, "assets", "achievement-covers");
const CATALOG_PATH = path.join(ROOT, "achievements", "demo-achievements-catalog.js");
const ASSET_VER = "20261215_v01";

fs.mkdirSync(COVER_DIR, { recursive: true });
fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });

function escXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapLines(text, maxChars = 34, maxLines = 2) {
  const words = String(text || "").trim().split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length <= maxChars) {
      cur = (cur + " " + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    trimmed[maxLines - 1] = trimmed[maxLines - 1].replace(/[.,:;—–-]+$/, "") + "...";
    return trimmed;
  }
  return lines;
}

const ACCENTS = {
  gold: { c1: "#fbbf24", c2: "#f59e0b", bg1: "#090f24", bg2: "#161124", badgeFill: "#2a1f0a" },
  cyan: { c1: "#00d9ff", c2: "#38bdf8", bg1: "#071026", bg2: "#0a1c36", badgeFill: "#082436" },
  purple: { c1: "#a78bfa", c2: "#ec4899", bg1: "#0c0b24", bg2: "#1a1034", badgeFill: "#1d1338" },
  emerald: { c1: "#34d399", c2: "#00d9ff", bg1: "#071521", bg2: "#09212a", badgeFill: "#092825" }
};

function makeAchievementSvg(item) {
  const ac = ACCENTS[item.palette] || ACCENTS.gold;
  const titleLines = wrapLines(item.shortTitle || item.title, 34, 2);
  const typeLabel = String(item.type || "Certificate").toUpperCase();
  const rankLabel = String(item.rankShort || item.position || "VERIFIED").replace(/[^\x20-\x7E]/g, "").trim() || typeLabel;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="${escXml(item.title)}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${ac.bg1}"/>
      <stop offset="100%" stop-color="${ac.bg2}"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${ac.c1}"/>
      <stop offset="100%" stop-color="${ac.c2}"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect x="28" y="28" width="1144" height="619" rx="26" fill="none" stroke="url(#accent)" stroke-width="2" stroke-opacity="0.55"/>
  <rect x="44" y="44" width="1112" height="587" rx="18" fill="none" stroke="#ffffff" stroke-width="1" stroke-opacity="0.09"/>

  <!-- Subtle corner accents -->
  <path d="M 44 108 L 44 44 L 108 44" fill="none" stroke="${ac.c1}" stroke-width="4" stroke-linecap="round"/>
  <path d="M 1092 44 L 1156 44 L 1156 108" fill="none" stroke="${ac.c2}" stroke-width="4" stroke-linecap="round"/>
  <path d="M 44 567 L 44 631 L 108 631" fill="none" stroke="${ac.c2}" stroke-width="4" stroke-linecap="round"/>
  <path d="M 1092 631 L 1156 631 L 1156 567" fill="none" stroke="${ac.c1}" stroke-width="4" stroke-linecap="round"/>

  <!-- Top left category / type pill -->
  <rect x="86" y="88" width="230" height="38" rx="19" fill="${ac.badgeFill}" stroke="${ac.c1}" stroke-opacity="0.55" stroke-width="1.2"/>
  <text x="201" y="112" text-anchor="middle" fill="${ac.c1}" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="800" letter-spacing="1.6">${escXml(typeLabel)}</text>

  <!-- Right vector seal / trophy emblem -->
  <g transform="translate(970, 210)">
    <circle cx="0" cy="0" r="88" fill="${ac.badgeFill}" stroke="url(#accent)" stroke-width="3"/>
    <circle cx="0" cy="0" r="72" fill="none" stroke="${ac.c1}" stroke-width="1.2" stroke-dasharray="5 5" stroke-opacity="0.7"/>
    <path d="M -28 -22 H 28 V -2 C 28 18 14 30 0 34 C -14 30 -28 18 -28 -2 Z" fill="none" stroke="url(#accent)" stroke-width="4" stroke-linejoin="round"/>
    <path d="M -28 -14 H -42 C -42 2 -32 10 -24 10" fill="none" stroke="${ac.c1}" stroke-width="3" stroke-linecap="round"/>
    <path d="M 28 -14 H 42 C 42 2 32 10 24 10" fill="none" stroke="${ac.c2}" stroke-width="3" stroke-linecap="round"/>
    <line x1="0" y1="34" x2="0" y2="50" stroke="${ac.c1}" stroke-width="4"/>
    <line x1="-22" y1="50" x2="22" y2="50" stroke="url(#accent)" stroke-width="4" stroke-linecap="round"/>
    <text x="0" y="122" text-anchor="middle" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="700" letter-spacing="1.8">${escXml(item.sealLabel || "VERIFIED HONOR")}</text>
  </g>

  <!-- Center main certificate copy -->
  <text x="86" y="182" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" letter-spacing="1.4">${escXml(item.issuer.toUpperCase())}</text>

  ${titleLines.map((line, idx) => `<text x="86" y="${252 + idx * 54}" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="800">${escXml(line)}</text>`).join("\n  ")}

  <!-- Rank / Recognition highlight pill -->
  <rect x="86" y="366" width="380" height="44" rx="22" fill="${ac.badgeFill}" stroke="${ac.c1}" stroke-opacity="0.7" stroke-width="1.5"/>
  <text x="276" y="394" text-anchor="middle" fill="${ac.c1}" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="800" letter-spacing="0.8">${escXml(rankLabel)}</text>

  <!-- Recipient & Credential footer strip -->
  <line x1="86" y1="468" x2="820" y2="468" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
  <text x="86" y="508" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" letter-spacing="1">PRESENTED TO</text>
  <text x="86" y="544" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="700">Satwinder Singh</text>
  <text x="86" y="576" fill="${ac.c2}" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="600">Senior Flutter &amp; Mobile Architect</text>

  <text x="480" y="508" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" letter-spacing="1">DATE &amp; CREDENTIAL ID</text>
  <text x="480" y="544" fill="#f8fafc" font-family="ui-monospace, SFMono-Regular, monospace" font-size="19" font-weight="700">${escXml(item.date)}  &#8226;  ${escXml(item.credentialId)}</text>
  <text x="480" y="576" fill="#64748b" font-family="system-ui, -apple-system, sans-serif" font-size="14">${escXml(item.skills.slice(0, 3).join("  •  "))}</text>
</svg>`;
}

const DEMO_ITEMS = [
  {
    id: "ach_demo_flutter_hackathon",
    slug: "flutter-innovation-hackathon-finalist",
    title: "Flutter Innovation Hackathon — Top Architecture Finalist",
    shortTitle: "Flutter Innovation Hackathon Finalist",
    type: "Competition",
    category: "Flutter",
    issuer: "Flutter Builders & Mobile Innovation Summit",
    position: "🏆 Top 5 Architecture Finalist",
    rankShort: "TOP 5 ARCHITECTURE FINALIST",
    sealLabel: "COMPETITION HONOR",
    palette: "gold",
    date: "Nov 2026",
    credentialId: "FL-HACK-2026-419",
    credentialUrl: "https://satwinder777.github.io/#achievements",
    summary: "Engineered an offline-first multi-vendor delivery & live telemetry Flutter application in 36 hours, ranking among the top 5 finalists across 120+ participating mobile teams.",
    story: "Competition Challenge:\nBuild a resilient mobile application capable of functioning with intermittent rural connectivity while still rendering smooth 120 FPS live telemetry charts once back online.\n\nWhat I Built:\nArchitected a feature-first Clean Architecture codebase in Flutter using BLoC state machines, Drift SQLite persistent outbox queues, and background Dart Isolates for JSON payload diffing without dropping UI frames.\n\nOutcome & Judges Feedback:\nPraised by the judging panel for deterministic conflict resolution, zero-jank Impeller animations, and automated unit coverage across core use cases.",
    skills: ["Flutter", "Dart Isolates", "BLoC", "Drift SQLite", "Impeller"],
    featured: true,
    visible: true,
    order: 0,
    isDemo: true
  },
  {
    id: "ach_demo_android_codesprint",
    slug: "national-android-kotlin-codesprint",
    title: "National Android & Kotlin CodeSprint — 2nd Place Runner Up",
    shortTitle: "National Android & Kotlin CodeSprint",
    type: "Hackathon",
    category: "Android & Kotlin",
    issuer: "GDG Mobile Engineering League",
    position: "🥈 2nd Place Runner Up",
    rankShort: "2ND PLACE RUNNER UP",
    sealLabel: "HACKATHON PODIUM",
    palette: "cyan",
    date: "Aug 2026",
    credentialId: "GDG-KOT-2026-108",
    credentialUrl: "https://satwinder777.github.io/#achievements",
    summary: "Built a high-throughput Kotlin Bluetooth ESC/POS thermal receipt streaming bridge and Android hardware diagnostic suite under strict 24-hour sprint constraints.",
    story: "Competition Challenge:\nEliminate dropped receipt bytes and UI ANRs when printing bitmap-heavy invoices across low-cost Bluetooth 4.2 thermal hardware.\n\nWhat I Built:\nImplemented an async Kotlin Coroutine + Handler queue over MethodChannel & EventChannel, with adaptive MTU chunking, automatic connection recovery, and live buffer progress streams.\n\nOutcome & Key Result:\nReduced print failure rates by 96% on test thermal devices and secured 2nd Place out of 75+ engineering teams.",
    skills: ["Kotlin", "MethodChannels", "Bluetooth SPP", "Coroutines", "Android SDK"],
    featured: true,
    visible: true,
    order: 1,
    isDemo: true
  },
  {
    id: "ach_demo_impeller_mastery",
    slug: "flutter-architecture-impeller-mastery-cert",
    title: "Production Flutter Architecture & Impeller Rendering Certification",
    shortTitle: "Flutter Architecture & Impeller Mastery",
    type: "Certificate",
    category: "Flutter",
    issuer: "Dart & Mobile Architecture Academy",
    position: "🎓 Verified Distinction Certificate",
    rankShort: "VERIFIED DISTINCTION CERT",
    sealLabel: "CERTIFIED ARCHITECT",
    palette: "purple",
    date: "Jun 2026",
    credentialId: "DART-ARCH-2026-774",
    credentialUrl: "https://satwinder777.github.io/#achievements",
    summary: "Completed intensive architecture & rendering specialization covering shader precompilation, memory leak profiling in DevTools, and modular package monorepos.",
    story: "Program Focus:\nDeep-dive verification in enterprise Flutter scaling: separating domain, data, and presentation layers cleanly while maintaining 60–120 FPS across budget Android GPUs.\n\nKey Practical Modules:\n1. Impeller Vulkan/Metal pipeline diagnostics and saveLayer minimization.\n2. Isolate worker pools for heavy encryption and SQLite batch sync.\n3. Golden UI tests, BLoC test suites, and CI/CD release automation.",
    skills: ["Flutter 3.38", "Impeller", "Clean Architecture", "DevTools", "CI/CD"],
    featured: false,
    visible: true,
    order: 2,
    isDemo: true
  },
  {
    id: "ach_demo_state_offline_award",
    slug: "mobile-architecture-excellence-award",
    title: "Offline-First Mobile Engineering & State Resilience Award",
    shortTitle: "Mobile Architecture Excellence Award",
    type: "Award",
    category: "Architecture & Cloud",
    issuer: "Cross-Platform Builders Conclave",
    position: "🥇 Engineering Excellence Award",
    rankShort: "ENGINEERING EXCELLENCE",
    sealLabel: "ARCHITECTURE AWARD",
    palette: "gold",
    date: "Mar 2026",
    credentialId: "CPBC-AWD-2026-032",
    credentialUrl: "https://satwinder777.github.io/#achievements",
    summary: "Honored for designing resilient offline-first ERP workflows supporting rural field sync, zero data loss retries, and deterministic state transitions.",
    story: "Recognition Context:\nAwarded for production architecture patterns implemented across field-grade ERP mobile systems operating in low-connectivity zones.\n\nTechnical Highlights:\nDesigned idempotent mutation logs, optimistic local UI updates, and automatic cloud reconciliation queues that keep daily ledger operations running smoothly without network dependency.",
    skills: ["System Design", "Offline-First", "Riverpod", "BLoC", "Drift"],
    featured: true,
    visible: true,
    order: 3,
    isDemo: true
  },
  {
    id: "ach_demo_firebase_security_cert",
    slug: "firebase-security-rules-cloud-specialist",
    title: "Firebase Security Rules, App Check & Cloud Telemetry Certification",
    shortTitle: "Firebase Security & Cloud Specialist",
    type: "Certificate",
    category: "Architecture & Cloud",
    issuer: "Cloud Mobile Developer Track",
    position: "🎓 Verified Cloud Credential",
    rankShort: "VERIFIED CLOUD CREDENTIAL",
    sealLabel: "CLOUD SECURITY CERT",
    palette: "emerald",
    date: "Jan 2026",
    credentialId: "FB-SEC-2026-915",
    credentialUrl: "https://satwinder777.github.io/#achievements",
    summary: "Validated expertise in authoring hardened Firestore security rules, role-based access validation, schema constraints, and real-time analytics pipelines.",
    story: "Certification Scope:\nHands-on assessment covering defense-in-depth Firestore & Cloud Storage rules, strict field/type whitelisting, immutable audit fields, and production telemetry monitoring without exposing sensitive PII.",
    skills: ["Cloud Firestore", "Security Rules", "Firebase Auth", "App Check", "Telemetry"],
    featured: false,
    visible: true,
    order: 4,
    isDemo: true
  }
];

const catalogExport = DEMO_ITEMS.map((item) => {
  const filename = `${item.slug}.svg`;
  const svgPath = path.join(COVER_DIR, filename);
  fs.writeFileSync(svgPath, makeAchievementSvg(item), "utf8");
  const { shortTitle, rankShort, sealLabel, palette, ...cleanItem } = item;
  return {
    ...cleanItem,
    certificateImageUrl: `/assets/achievement-covers/${filename}?v=${ASSET_VER}`,
    createdAt: "2026-12-15T11:30:00.000Z",
    updatedAt: "2026-12-15T11:30:00.000Z"
  };
});

const moduleSrc = `// Auto-generated by scripts/build-achievement-catalog.mjs (${catalogExport.length} Demo Certificates & Competitions)\nexport const DEMO_ACHIEVEMENTS = ${JSON.stringify(catalogExport, null, 2)};\n`;
fs.writeFileSync(CATALOG_PATH, moduleSrc, "utf8");
console.log(`Generated ${catalogExport.length} achievement SVG covers + achievements/demo-achievements-catalog.js`);
