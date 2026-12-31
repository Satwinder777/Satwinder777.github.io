import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SITE_URL = "https://satwinder777.github.io";
const LASTMOD = "2026-12-31";

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function writePage(relPath, html) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, "utf8");
  console.log("Wrote:", relPath);
}

const PERSON_REF = {
  "@type": "Person",
  name: "Satwinder Singh",
  url: `${SITE_URL}/`,
  jobTitle: "Senior Flutter Developer",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Mohali",
    addressRegion: "Punjab",
    addressCountry: "IN",
  },
  sameAs: [
    "https://github.com/Satwinder777",
    "https://www.linkedin.com/in/satwinder-singh-809a6b256",
  ],
};

function renderShell({
  title,
  description,
  canonicalPath,
  ogImage = `${SITE_URL}/preview.png`,
  ogType = "article",
  activeNav = "",
  breadcrumbs = [],
  schemaGraph = [],
  bodyHtml,
}) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const breadcrumbSchema =
    breadcrumbs.length > 0
      ? {
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map((b, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: b.name,
            item: `${SITE_URL}${b.path}`,
          })),
        }
      : null;

  const fullGraph = [...schemaGraph, ...(breadcrumbSchema ? [breadcrumbSchema] : [])];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#0a0e27">
  <meta name="author" content="Satwinder Singh">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="icon" type="image/png" href="/assets/brand-logo.png">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonicalUrl)}">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:site_name" content="Satwinder Singh — Senior Flutter Developer">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonicalUrl)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <link rel="preload" href="/assets/fonts/outfit-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/seo-pages.css?v=${LASTMOD}-2">
  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": fullGraph })}</script>
</head>
<body>
  <header class="seo-header">
    <div class="seo-wrap seo-nav">
      <a class="seo-brand" href="/">
        <span class="seo-brand__mark" aria-hidden="true">S</span>
        <span>Satwinder Singh</span>
      </a>
      <nav class="seo-nav__links" aria-label="Primary navigation">
        <a href="/"${activeNav === "home" ? ' aria-current="page"' : ""}>Home</a>
        <a href="/projects/"${activeNav === "projects" ? ' aria-current="page"' : ""}>Projects</a>
        <a href="/guides/"${activeNav === "guides" ? ' aria-current="page"' : ""}>Flutter Guides</a>
        <a href="/blogs/"${activeNav === "blogs" ? ' aria-current="page"' : ""}>Blogs</a>
        <a href="/hire-flutter-developer/"${activeNav === "hire" ? ' aria-current="page"' : ""}>Hire Me</a>
        <a class="seo-cta-btn" href="/#contact">Start a Project</a>
      </nav>
    </div>
  </header>

  <main class="seo-wrap seo-main">
    ${
      breadcrumbs.length
        ? `<nav class="seo-breadcrumbs" aria-label="Breadcrumb">${breadcrumbs
            .map((b, i) =>
              i === breadcrumbs.length - 1
                ? `<span aria-current="page">${esc(b.name)}</span>`
                : `<a href="${esc(b.path)}">${esc(b.name)}</a><span aria-hidden="true">/</span>`
            )
            .join("")}</nav>`
        : ""
    }
    ${bodyHtml}
  </main>

  <footer class="seo-footer">
    <div class="seo-wrap">
      <div class="seo-footer__links">
        <a href="/">Portfolio Home</a>
        <a href="/blogs/">Blogs</a>
        <a href="/projects/">All Case Studies</a>
        <a href="/guides/">Engineering Guides</a>
        <a href="/hire-flutter-developer/">Hire Flutter Developer</a>
        <a href="https://github.com/Satwinder777" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="https://www.linkedin.com/in/satwinder-singh-809a6b256" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href="mailto:satwindersinghasr2@gmail.com">Email</a>
      </div>
      <p>&copy; 2026 Satwinder Singh &middot; Senior Flutter &amp; Android Developer &middot; Mohali, Chandigarh, India</p>
    </div>
  </footer>
</body>
</html>
`;
}

const PROJECTS = [
  {
    slug: "elemart",
    name: "Elemart — Electronics E-Commerce Marketplace",
    shortTitle: "Elemart",
    category: "Electronics E-Commerce Marketplace",
    status: "Live Production (4.8★ • 5K+ Downloads)",
    role: "Sole Flutter Developer",
    description:
      "End-to-end electronics e-commerce Flutter app (Android & iOS) built as Sole Developer with product catalog browsing, cart flows, and 5K+ Google Play downloads.",
    lead: "Elemart brings electronic components, gadgets, and digital displays into one marketplace serving individual buyers and enterprises — architected, built, and shipped end-to-end to Google Play and the Apple App Store as Sole Developer.",
    image: "/assets/project-showcases/elemart-showcase-1024.jpg",
    imageAlt: "Elemart electronics e-commerce Flutter app showcase with real Play Store and App Store screens",
    screenshots: [
      "/assets/project-screenshots/elemart/screen-1.jpg",
      "/assets/project-screenshots/elemart/screen-2.jpg",
      "/assets/project-screenshots/elemart/screen-3.jpg",
      "/assets/project-screenshots/elemart/screen-4.jpg",
    ],
    tech: ["Flutter", "Dart", "Android", "iOS", "Clean Architecture", "REST APIs", "State Management"],
    links: [
      { label: "View on Google Play", url: "https://play.google.com/store/apps/details?id=com.elemart", external: true },
      { label: "View on App Store", url: "https://apps.apple.com/us/app/elemart-electronics-market/id6749542777", external: true },
    ],
    highlights: [
      {
        title: "Sole End-to-End Architecture & Store Delivery",
        text: "Designed, developed, tested, and published both the Android and iOS builds single-handedly on Google Play and Apple App Store.",
      },
      {
        title: "B2C & Enterprise Electronics Discovery",
        text: "Engineered structured category browsing, specification pages, cart/wishlist flows, and technician service bookings.",
      },
      {
        title: "High Store Rating & Adoption",
        text: "Maintained a 4.8★ rating on Google Play while scaling past 5K+ downloads across retail and enterprise customers.",
      },
    ],
    faq: [
      {
        q: "What was Satwinder Singh's role in building Elemart?",
        a: "Satwinder built and published Elemart end-to-end as the Sole Flutter Developer across Android and iOS, handling UI, state management, REST integration, and store releases.",
      },
      {
        q: "Where is Elemart available?",
        a: "Elemart is live on both Google Play (com.elemart, 5K+ downloads) and the Apple App Store.",
      },
    ],
  },
  {
    slug: "jisecure-smartoffice",
    name: "jiSECURE SmartOffice — Biometric Attendance & Workforce ERP",
    shortTitle: "jiSECURE SmartOffice",
    category: "Biometric Attendance & Workforce SaaS",
    status: "Live Production (Android & iOS)",
    role: "Flutter & Hardware Integration Engineer",
    description:
      "Multi-branch workforce attendance and biometric device control Flutter app featuring BLE hardware integration, QR device onboarding, fingerprint enrollment, and shift tracking.",
    lead: "jiSECURE SmartOffice enables branch managers and site admins to orchestrate biometric attendance terminals, fingerprint registration, shift rosters, and daily punch records across multiple offices via Flutter.",
    image: "/assets/project-showcases/jisecure-smartoffice-showcase-1024.jpg",
    imageAlt: "jiSECURE SmartOffice Flutter biometric attendance and BLE workforce ERP showcase",
    screenshots: [
      "/assets/project-screenshots/jisecure-smartoffice/screen-1.jpg",
      "/assets/project-screenshots/jisecure-smartoffice/screen-2.jpg",
      "/assets/project-screenshots/jisecure-smartoffice/screen-3.jpg",
      "/assets/project-screenshots/jisecure-smartoffice/screen-4.jpg",
    ],
    tech: ["Flutter", "Dart", "Bluetooth Low Energy (BLE)", "QR Code Scanning", "Biometric Hardware SDK", "REST APIs"],
    links: [
      { label: "View on Google Play", url: "https://play.google.com/store/apps/details?id=com.jisecure.xs", external: true },
      { label: "View on App Store", url: "https://apps.apple.com/us/app/jisecure-smartoffice/id6803101490", external: true },
    ],
    highlights: [
      {
        title: "Real-Time Biometric Device Control",
        text: "Integrated mobile app workflows directly with physical biometric attendance hardware for live fingerprint enrollment and punch synchronization.",
      },
      {
        title: "BLE & QR Hardware Onboarding",
        text: "Built fast terminal discovery and branch pairing using Bluetooth Low Energy (BLE) scanning and camera QR provisioning.",
      },
      {
        title: "Multi-Branch Shift & Punch Analytics",
        text: "Delivered role-based executive attendance dashboards, branch monitoring, and daily employee check-in/out logs.",
      },
    ],
    faq: [
      {
        q: "How does jiSECURE SmartOffice discover biometric hardware devices?",
        a: "It supports both Bluetooth Low Energy (BLE) nearby scanning and QR code device pairing directly inside the Flutter mobile client.",
      },
    ],
  },
  {
    slug: "jisecure-smarthome",
    name: "jiSECURE Smarthome — IoT Smart Home & Office Control App",
    shortTitle: "jiSECURE Smarthome",
    category: "IoT Smart Home & Appliance Automation",
    status: "Live Production (4.9★ • 1K+ Downloads)",
    role: "Core Flutter Team Engineer",
    description:
      "Cross-platform Flutter IoT app for remotely managing smart lights, thermostats, and security appliances — rated 4.9★ across 200+ reviews with 1K+ Google Play downloads.",
    lead: "jiSECURE Smarthome connects residential and commercial environments into a unified Flutter remote-control hub for managing lighting, thermostats, door locks, and security devices from Android and iOS.",
    image: "/assets/project-showcases/jisecure-smarthome-showcase-1024.jpg",
    imageAlt: "jiSECURE Smarthome IoT Flutter application showcase",
    screenshots: [
      "/assets/project-screenshots/jisecure-smarthome/screen-1.jpg",
      "/assets/project-screenshots/jisecure-smarthome/screen-2.jpg",
      "/assets/project-screenshots/jisecure-smarthome/screen-3.jpg",
      "/assets/project-screenshots/jisecure-smarthome/screen-4.jpg",
    ],
    tech: ["Flutter", "Dart", "IoT Control", "Real-Time Sync", "REST APIs", "Android & iOS"],
    links: [
      { label: "View on Google Play", url: "https://play.google.com/store/apps/details?id=com.jisecure.smarthome", external: true },
      { label: "View on App Store", url: "https://apps.apple.com/us/app/jisecure-smarthome/id6743215437", external: true },
    ],
    highlights: [
      {
        title: "Unified IoT Appliance Control",
        text: "Engineered remote controls across smart switches, lighting scenes, thermostats, and security devices from one Flutter codebase.",
      },
      {
        title: "Responsive Real-Time Device States",
        text: "Synchronized live appliance toggles and device connectivity states smoothly across Android and iOS.",
      },
      {
        title: "4.9★ Store Validation",
        text: "Earned a 4.9★ rating across 200+ user reviews with 1K+ Google Play downloads and production iOS release.",
      },
    ],
    faq: [
      {
        q: "Which smart devices can be managed through jiSECURE Smarthome?",
        a: "Users can remotely monitor and control smart lights, appliances, thermostats, and security hardware across home and office zones.",
      },
    ],
  },
  {
    slug: "novel-series",
    name: "Novel Series — Audiobook, Novel & Author Publishing Platform",
    shortTitle: "Novel Series",
    category: "Audiobooks, Digital Reading & Creator Platform",
    status: "Live Production (10K+ Downloads)",
    role: "Flutter Author Ecosystem Engineer",
    description:
      "Multi-language audiobook and novel reading Flutter app with daily episodes, resume-anywhere playback, and personal author publishing profiles — 10K+ Google Play downloads.",
    lead: "Novel Series delivers audiobooks and serialized novels across multiple genres and languages while empowering creators with dedicated personal author profiles to publish original stories — scaled past 10K+ Google Play installs.",
    image: "/assets/project-showcases/novel-series-showcase-1024.jpg",
    imageAlt: "Novel Series Flutter audiobook and novel reading platform showcase",
    screenshots: [
      "/assets/project-screenshots/novel-series/screen-1.jpg",
      "/assets/project-screenshots/novel-series/screen-2.jpg",
      "/assets/project-screenshots/novel-series/screen-3.jpg",
      "/assets/project-screenshots/novel-series/screen-4.jpg",
    ],
    tech: ["Flutter", "Dart", "Audio Streaming", "Multi-Language Support", "Creator Profiles", "REST APIs"],
    links: [
      { label: "View on Google Play", url: "https://play.google.com/store/apps/details?id=com.app.novelfm", external: true },
    ],
    highlights: [
      {
        title: "Author Publishing & Personal Profiles",
        text: "Engineered author-side experiences allowing writers to build personal creator profiles and publish original novels and audio series.",
      },
      {
        title: "Resume-Anywhere Audiobook & Reading Playback",
        text: "Built synchronized chapter progress, saved favorites library, daily episode feeds, and multi-language story discovery.",
      },
      {
        title: "Scaled Beyond 10K+ Installs",
        text: "Reached 10K+ downloads and 430+ reviews on Google Play with smooth audio streaming performance.",
      },
    ],
    faq: [
      {
        q: "What did Satwinder build in the Novel Series Flutter app?",
        a: "Satwinder worked on the creator/author ecosystem—including personal author profiles for publishing original stories—alongside core Flutter reading and playback experiences.",
      },
    ],
  },
  {
    slug: "roamvy",
    name: "Roamvy — Global Travel eSIM Marketplace",
    shortTitle: "Roamvy eSIM",
    category: "Global Travel eSIM & Connectivity",
    status: "Live Production (4.5★+ • 1K+ Downloads)",
    role: "Flutter Mobile Engineer",
    description:
      "International travel eSIM Flutter app for 200+ countries featuring QR & in-app eSIM activation, Regular/Unlimited/Build-Your-Own data plans, and Roam Miles loyalty rewards.",
    lead: "Roamvy lets travelers, remote workers, and digital nomads purchase, install, and manage prepaid travel eSIM data plans across 200+ countries in minutes with zero roaming surprises.",
    image: "/assets/project-showcases/roamvy-showcase-1024.jpg",
    imageAlt: "Roamvy global travel eSIM Flutter app interface showcase",
    screenshots: [
      "/assets/project-screenshots/roamvy/screen-1.jpg",
      "/assets/project-screenshots/roamvy/screen-2.jpg",
      "/assets/project-screenshots/roamvy/screen-3.jpg",
      "/assets/project-screenshots/roamvy/screen-4.jpg",
    ],
    tech: ["Flutter", "Dart", "In-App eSIM Activation", "QR Provisioning", "Loyalty Rewards", "Android & iOS"],
    links: [
      { label: "View on Google Play", url: "https://play.google.com/store/apps/details?id=com.roamvy.customer", external: true },
      { label: "View on App Store", url: "https://apps.apple.com/us/app/roamvy-esim-travel-data-plans/id6751584041", external: true },
    ],
    highlights: [
      {
        title: "Instant QR & In-App eSIM Installation",
        text: "Implemented smooth carrier eSIM onboarding supporting both QR code scanning and direct in-app installation flows.",
      },
      {
        title: "Regular, Unlimited & Build-Your-Own Plans",
        text: "Built multi-tier country and regional plan selection flows spanning 200+ destinations with transparent pricing.",
      },
      {
        title: "Roam Miles Loyalty Rewards",
        text: "Contributed to the Roam Miles loyalty points feature enabling travelers to earn and redeem rewards across bookings.",
      },
    ],
    faq: [
      {
        q: "How does eSIM activation work in the Roamvy Flutter app?",
        a: "Travelers select a destination across 200+ countries, pick Regular, Unlimited, or Build-Your-Own plans, and activate immediately via QR code or one-tap in-app provisioning.",
      },
    ],
  },
  {
    slug: "typelingo",
    name: "TypeLingo — Tactile Typing & 13-Language Practice Studio",
    shortTitle: "TypeLingo",
    category: "Interactive Language & WebGL Studio",
    status: "Live Production (16 Games • 13 Languages)",
    role: "Creator & Full-Stack Engineer",
    description:
      "AI-assisted React 19, TypeScript, Three.js, GSAP & Supabase typing studio with 13 languages, 16 playable typing games, 7 structural layout templates, and 14 WCAG-AA themes.",
    lead: "TypeLingo is an interactive open-source typing and language-learning platform live on Vercel. Engineered with React 19, strict TypeScript, Three.js 3D graphics, GSAP ScrollTrigger, Zustand, and Supabase, it blends tactile practice with 16 typing games and 7 live UI layout templates.",
    image: "/assets/project-showcases/typelingo-showcase-1024.jpg",
    imageAlt: "TypeLingo live typing and 13-language WebGL practice studio showcase",
    screenshots: [
      "/assets/project-screenshots/typelingo/screen-1.jpg",
      "/assets/project-screenshots/typelingo/screen-2.jpg",
      "/assets/project-screenshots/typelingo/screen-3.jpg",
    ],
    tech: ["React 19", "TypeScript", "Three.js", "GSAP", "Tailwind CSS v4", "Zustand", "Supabase", "Vite", "Vitest"],
    links: [
      { label: "Open Live App (Vercel)", url: "https://type-lingo-ochre.vercel.app", external: true },
      { label: "View GitHub Repository", url: "https://github.com/Satwinder777/TypeLingo", external: true },
    ],
    highlights: [
      {
        title: "7 Live Structural Layout Templates + 14 Themes",
        text: "Switch instantly in /settings between Adventure Map (Three.js 3D island), Motion Studio, Aurora Prism, Kinetic Grid, Solar Pulse, Sticker Book, and Original Desk across 14 WCAG-AA color themes.",
      },
      {
        title: "13 Languages & Persistent Practice Deck",
        text: "Master vocabulary, sentences, and paragraphs across English, German (with verified der/die/das articles & umlauts), Punjabi, Hindi, and 9 more languages with zero-repeat tracking.",
      },
      {
        title: "16 Interactive Typing & Arcade Games",
        text: "Includes 6 core learning modes (Word Rain, Echo Dictation, Ghost Race, Speak Strike, Sentence Builder, Meaning Match) plus 10 arcade modes like ZType Laser, Bomb Defusal, and Boss Battle.",
      },
    ],
    faq: [
      {
        q: "What stack powers the TypeLingo web application?",
        a: "TypeLingo runs on React 19, strict TypeScript, Vite, Tailwind CSS v4, Three.js WebGL scenes, GSAP animations, Zustand state management, and Supabase Free Tier, tested with Vitest.",
      },
      {
        q: "Can users switch themes and layouts live in TypeLingo?",
        a: "Yes. Inside the live Settings page (/settings), users can switch between 7 full structural layout templates and 14 WCAG-AA color themes in real time.",
      },
    ],
  },
  {
    slug: "lakshya-print-hub",
    name: "Lakshya Print Hub — Offline-First Document & Print PWA",
    shortTitle: "Lakshya Print Hub",
    category: "Privacy-First Offline PWA & Document Tools",
    status: "Live Production (Offline PWA • Cloudflare)",
    role: "Creator & Full-Stack PWA Architect",
    description:
      "100% browser-only, offline-first PWA built with React 19, TypeScript, IndexedDB (Dexie), pdf-lib & Web Crypto AES-GCM — featuring Passport Photo Studio, PDF Tools, ID Copy, Billing & encrypted sync.",
    lead: "Lakshya Print Hub is a privacy-first offline PWA deployed live on Cloudflare Pages that stores everything locally in IndexedDB with zero server uploads, powering photo print sheets, PDF tools, billing, and zero-knowledge encrypted backups.",
    image: "/assets/project-showcases/lakshya-print-hub-showcase-1024.jpg",
    imageAlt: "Lakshya Print Hub offline-first React PWA document vault and photo studio showcase",
    screenshots: [
      "/assets/project-screenshots/lakshya-print-hub/screen-1.jpg",
      "/assets/project-screenshots/lakshya-print-hub/screen-2.jpg",
      "/assets/project-screenshots/lakshya-print-hub/screen-3.jpg",
    ],
    tech: ["React 19", "TypeScript", "Vite PWA", "IndexedDB (Dexie)", "pdf-lib & PDF.js", "Web Crypto AES-GCM", "Cloudflare Pages", "Firebase", "Playwright & Vitest"],
    links: [
      { label: "Open Live App (Cloudflare Pages)", url: "https://lakshya-print-hub.pages.dev", external: true },
      { label: "View GitHub Repository", url: "https://github.com/Satwinder777/Lakshya-Print-Hub", external: true },
    ],
    highlights: [
      {
        title: "Zero-Backend IndexedDB Architecture",
        text: "All documents, job logs, billing invoices, and photo templates persist locally in the browser via Dexie IndexedDB and vite-plugin-pwa — functioning completely offline.",
      },
      {
        title: "Print-Calibrated Photo Studio & PDF Toolkit",
        text: "Generates 35x45mm Indian Passport 4x6 print sheets, mixed grids, ID card copies, and client-side PDF merge/split/compression using pdf-lib, PDF.js, and HTML5 Canvas.",
      },
      {
        title: "AES-GCM Zero-Knowledge Encrypted Backups",
        text: "Encrypts backups and optional Cloudflare D1 / Firebase sync chunks client-side via Web Crypto API (AES-GCM + PBKDF2) plus SHA-256 PIN protection.",
      },
    ],
    faq: [
      {
        q: "Does Lakshya Print Hub upload customer documents to a backend server?",
        a: "No. Everything runs 100% inside the browser via IndexedDB (Dexie), pdf-lib, and Canvas; optional cloud sync uses AES-GCM + PBKDF2 browser-side zero-knowledge encryption prior to upload.",
      },
      {
        q: "How is Lakshya Print Hub tested and deployed?",
        a: "It includes unit tests with Vitest + fake-indexeddb, end-to-end tests with Playwright, and static PWA hosting on Cloudflare Pages.",
      },
    ],
  },
  {
    slug: "satcraft",
    name: "SatCraft — ATS-Friendly Browser Resume Builder",
    shortTitle: "SatCraft",
    category: "Privacy-First Career Tools & Web App",
    status: "Live Production (33+ Templates • Zero Signup)",
    role: "Creator & Front-End Architect",
    description:
      "Free, 100% browser-private ATS resume builder featuring 33+ live templates across 7 categories, drag-to-reorder section builder, split-screen live preview, localStorage auto-save, and direct PDF/ATS-PDF/PNG exports.",
    lead: "SatCraft (satwinder777.github.io/resume/) empowers job seekers to design, customize, and export ATS-friendly resumes entirely in their browser with zero signups or server uploads — pairing 33 distinct templates with drag-and-drop section ordering, live preview, and instant PDF/PNG exports.",
    image: "/assets/project-showcases/satcraft-showcase-1024.jpg",
    imageAlt: "SatCraft ATS-friendly browser resume builder landing, 33+ template gallery, live editor and export controls showcase",
    screenshots: [
      "/assets/project-screenshots/satcraft/screen-1.jpg",
      "/assets/project-screenshots/satcraft/screen-2.jpg",
      "/assets/project-screenshots/satcraft/screen-3.jpg",
      "/assets/project-screenshots/satcraft/screen-4.jpg",
    ],
    tech: ["React", "React Router", "Vite", "jsPDF", "html2canvas", "DOMPurify", "localStorage Auto-Save", "GitHub Pages"],
    links: [
      { label: "Open Live Resume Builder", url: "https://satwinder777.github.io/resume/", external: true },
      { label: "View GitHub Repository", url: "https://github.com/Satwinder777/resume", external: true },
    ],
    highlights: [
      {
        title: "33+ Templates Across 7 Curated Categories",
        text: "Filter instantly across Simple (18), Modern (15), One column (11), With photo (12), Professional (21), and ATS (8) designs — including Indigo Sidebar, Clean Black, Blue Classic, Green Header, Dark Modern, and ATS Plain.",
      },
      {
        title: "Real-Time Split Editor & Drag-to-Reorder Sections",
        text: "Edit Personal Info (with photo upload), Professional Summary, Work Experience bullets ('Currently work here' toggle), Education, Enter-to-add Skill chips, Languages, Certifications, Projects, and Custom Sections with instant live preview and show/hide checkboxes.",
      },
      {
        title: "100% Browser Privacy & Triple Export Engine",
        text: "Drafts auto-save locally via localStorage with timestamp recovery and Dark/Light theme support, plus one-click Download as PDF (jsPDF), Selectable-Text ATS PDF, and PNG image export (html2canvas) with zero data sent to servers.",
      },
    ],
    faq: [
      {
        q: "Does SatCraft store or upload resume data to any external server?",
        a: "No. Everything runs 100% client-side in your browser with automatic localStorage draft saving — zero signups, zero tracking, and zero server uploads.",
      },
      {
        q: "What export formats and ATS options does SatCraft support?",
        a: "SatCraft supports 8 dedicated ATS-friendly single-column layouts and three export modes: direct PDF download with equal margins, print-based Selectable-Text ATS PDF, and PNG image export.",
      },
    ],
  },
  {
    slug: "ballstreet",
    name: "BallStreet — Sports Stock Exchange & Prediction Platform",
    shortTitle: "BallStreet",
    category: "FinTech & Real-Time Trading",
    status: "In Development",
    role: "Lead Mobile Architect",
    description:
      "Flutter architecture for BallStreet, a high-frequency sports stock exchange featuring 120 FPS CustomPainter charts, Dart Isolate WebSocket streaming, and deterministic order state.",
    lead: "BallStreet combines fantasy sports engagement with financial stock-exchange mechanics, letting users buy, hold, and trade virtual athlete shares with live match telemetry.",
    image: "/assets/project-showcases/ballstreet-showcase-1024.jpg",
    imageAlt: "BallStreet Flutter sports stock trading app interface showcase",
    tech: ["Flutter", "Dart", "WebSockets", "CustomPainter", "Dart Isolates", "Riverpod", "Node.js", "Redis", "REST APIs"],
    links: [{ label: "View GitHub Repository", url: "https://github.com/Satwinder777/ballstreet", external: true }],
    highlights: [
      {
        title: "Custom Canvas Telemetry Charts",
        text: "Built custom CustomPainter widgets with GPU path caching to render responsive live price trend lines and interactive scrubbing cursors.",
      },
      {
        title: "High-Throughput WebSocket Pipeline",
        text: "Used a Dart Isolate stream pipeline to decode high-frequency market ticks without blocking the Flutter UI thread.",
      },
      {
        title: "Deterministic Order Execution",
        text: "Implemented strict local state machines to keep portfolio balances, slippage validation, and confirmation states synchronized under rapid taps.",
      },
    ],
    faq: [
      {
        q: "How does BallStreet handle high-frequency WebSocket updates in Flutter without UI jank?",
        a: "Incoming WebSocket JSON payloads are parsed inside a background Dart Isolate and emitted as typed snapshots, keeping the UI isolate free for frame rasterization and CustomPainter updates.",
      },
      {
        q: "Which state management and backend stack power BallStreet?",
        a: "The Flutter client uses Provider/Riverpod alongside a Node.js, Redis, and REST API backend for low-latency price ticks and order validation.",
      },
    ],
  },
  {
    slug: "kamm-walle",
    name: "Kamm Walle (SgBuildTrack) — Construction Site & Contractor ERP",
    shortTitle: "Kamm Walle",
    category: "Construction ERP & Logistics",
    status: "In Development",
    role: "Lead Mobile Architect",
    description:
      "Flutter construction management ERP app (SgBuildTrack / Kamm Walle) with geofenced biometric attendance, material supply tracking, Firestore sync, and automated PDF site audits.",
    lead: "Kamm Walle replaces fragmented paper site registers with an intelligent Flutter ERP for daily wage labor attendance, material stock control, and contractor expense ledgers.",
    image: "/assets/project-showcases/sgbuildtrack-showcase-1024.jpg",
    imageAlt: "Kamm Walle SgBuildTrack Flutter construction ERP mobile app preview",
    tech: ["Flutter", "Dart", "Riverpod", "Firebase Firestore", "Cloud Storage", "PDF Generation", "Biometric Auth"],
    links: [{ label: "View SgBuildTrack on GitHub", url: "https://github.com/Satwinder777/SgBuildTrack", external: true }],
    highlights: [
      {
        title: "Biometric & Geofenced Attendance",
        text: "Site check-in combines device biometric auth, GPS geofencing, and photo capture across active construction sites.",
      },
      {
        title: "Live Material Inventory Ledger",
        text: "Tracks bulk shipments such as cement, steel rebar, and sand with consumption logs and low-stock reorder thresholds.",
      },
      {
        title: "Automated PDF Audit & Wage Slips",
        text: "Generates clean PDF attendance rolls, site audit reports, and wage slips directly on-device for sharing with clients and supervisors.",
      },
    ],
    faq: [
      {
        q: "What problem does Kamm Walle (SgBuildTrack) solve for contractors?",
        a: "It unifies multi-site worker attendance, wage payouts, bulk raw material inventory, and subcontractor advances into one mobile Firebase-backed ERP.",
      },
      {
        q: "Can Kamm Walle export PDF reports directly from the app?",
        a: "Yes. On-device PDF generation builds audit sheets, attendance summaries, and wage slips ready for instant sharing.",
      },
    ],
  },
  {
    slug: "dairykhata",
    name: "DairyKhata — Offline-First Dairy ERP & Thermal Billing",
    shortTitle: "DairyKhata",
    category: "Enterprise ERP & Offline-First Mobile",
    status: "Shipped Architecture",
    role: "Lead Mobile Architect",
    description:
      "Offline-first Flutter dairy collection ERP using Clean Architecture, BLoC, SQLite Drift, FAT/SNF rate matrices, Firebase sync, and Bluetooth ESC/POS thermal receipt printing.",
    lead: "Built for rural milk collection centers operating with zero network connectivity during peak morning and evening shifts, pairing local SQLite/Drift persistence with instant Bluetooth thermal receipts.",
    image: "/assets/project-showcases/dairykhata-showcase-1024.jpg",
    imageAlt: "DairyKhata offline-first Flutter dairy ERP app showcase",
    tech: ["Flutter", "Dart", "Clean Architecture", "BLoC", "SQLite / Drift", "Bluetooth ESC/POS Printing", "Firebase Sync"],
    links: [{ label: "View DairyKhata Repository", url: "https://github.com/Satwinder777/milk_manager", external: true }],
    highlights: [
      {
        title: "Offline-First SQLite / Drift Engine",
        text: "Logs shift collections locally in an immutable Drift database so operators record farmer entries rapidly even completely offline, syncing to Firestore when connectivity returns.",
      },
      {
        title: "Automated FAT & SNF Pricing Matrix",
        text: "Calculates per-liter payouts dynamically from sliding-scale FAT and SNF tables, eliminating manual register math errors.",
      },
      {
        title: "Bluetooth ESC/POS Micro-Printer Bridge",
        text: "Bridges directly to 58mm/80mm handheld Bluetooth thermal printers for immediate bilingual Punjabi and English receipts plus farmer credit ledgers.",
      },
    ],
    faq: [
      {
        q: "How does DairyKhata work without internet in rural areas?",
        a: "All collection records, FAT/SNF pricing lookups, and farmer ledgers run against a local SQLite/Drift database and replicate changes to Cloud Firestore once online.",
      },
      {
        q: "What hardware printers are supported by DairyKhata?",
        a: "It supports standard 58mm and 80mm handheld Bluetooth thermal printers via ESC/POS command streams.",
      },
    ],
  },
  {
    slug: "codio",
    name: "Codio (CODENEST) — Real-Time Collaborative Code Editor",
    shortTitle: "Codio (CODENEST)",
    category: "Developer Tools & Real-Time Web",
    status: "Live Production",
    role: "Lead Full-Stack Engineer",
    description:
      "Browser-based real-time collaborative code editor built with Next.js 16, React 19, TypeScript, Monaco Editor, Yjs CRDTs, and Supabase PostgreSQL RLS.",
    lead: "Codio lets developers spin up instant browser coding workspaces, share a room URL, and pair-program concurrently using lock-free Yjs CRDT convergence and VS Code's Monaco Editor.",
    image: "/assets/project-showcases/codio-showcase-1024.jpg",
    imageAlt: "Codio real-time collaborative code editor interface powered by Monaco and Yjs",
    tech: ["TypeScript", "Next.js 16", "React 19", "Yjs CRDT", "Monaco Editor", "Supabase", "PostgreSQL", "Tailwind CSS v4", "WebSockets"],
    links: [{ label: "Open Live App (Codio)", url: "https://codio-mu.vercel.app/", external: true }],
    highlights: [
      {
        title: "Lock-Free Yjs CRDT Synchronization",
        text: "Models keystrokes as idempotent CRDT operations via Yjs instead of centralized editing locks, keeping multi-user edits conflict-free.",
      },
      {
        title: "Monaco Editor & Multi-Cursor Binding",
        text: "Binds Monaco's ITextModel directly to Y.Text with live remote cursors and syntax highlighting across 17 programming languages.",
      },
      {
        title: "PostgreSQL RLS & Monotonic Persistence",
        text: "Debounced snapshot persistence with monotonic revision checks and Editor/Viewer PostgreSQL Row-Level Security roles.",
      },
    ],
    faq: [
      {
        q: "How does Codio prevent merge conflicts when multiple developers type simultaneously?",
        a: "Codio uses Yjs Conflict-free Replicated Data Types (CRDTs) so concurrent inserts and deletes converge deterministically across all connected editors.",
      },
      {
        q: "Does Codio require signup for pair programming interviews?",
        a: "No. Teams can open an unlisted room link right away with Editor or read-only Viewer permissions.",
      },
    ],
  },
  {
    slug: "uploadio",
    name: "Uploadio (VibeShare) — Encrypted File Sharing & QR Vault",
    shortTitle: "Uploadio",
    category: "Cloud File Sharing & Web App",
    status: "Live Production",
    role: "Full-Stack Developer",
    description:
      "Uploadio (VibeShare / DropLink) delivers zero-friction guest file transfers, encrypted MEGA cloud storage, instant share links, downloadable QR codes, and a personal vault.",
    lead: "Uploadio lets visitors send one complimentary transfer with zero signup while giving registered users unlimited uploads, a personal file vault, and instant QR-code share links.",
    image: "/assets/project-showcases/uploadio-showcase-1024.jpg",
    imageAlt: "Uploadio encrypted file sharing and QR transfer platform showcase",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase", "Firestore", "MEGA Cloud", "REST APIs", "GitHub Actions"],
    links: [
      { label: "Open Live App (/Vibe/)", url: "/Vibe/", external: false },
      { label: "GitHub Repository", url: "https://github.com/Satwinder777/Vibe", external: true },
    ],
    highlights: [
      {
        title: "Guest Transfer + Personal Vault Flow",
        text: "Visitors evaluate the platform immediately with one no-signup upload before unlocking unlimited vault storage via account login.",
      },
      {
        title: "Encrypted Cloud Delivery & Instant QR",
        text: "Generates unique share URLs and downloadable mobile QR codes immediately after encrypted upload completion.",
      },
      {
        title: "Next.js Static Deployment Pipeline",
        text: "Pre-rendered Next.js static export deployed cleanly on GitHub Pages with Firebase metadata persistence.",
      },
    ],
    faq: [
      {
        q: "Can users test Uploadio without creating an account?",
        a: "Yes. Every visitor gets one complimentary guest transfer without signing up, and can register later for vault history and unlimited uploads.",
      },
      {
        q: "Where is Uploadio deployed?",
        a: "The live web build is hosted directly at satwinder777.github.io/Vibe with source available on GitHub under Satwinder777/Vibe.",
      },
    ],
  },
  {
    slug: "entermyth",
    name: "EnterMyth — Live Astrologer Consultation & Horoscope Platform",
    shortTitle: "EnterMyth",
    category: "Real-Time Consultation & Payments",
    status: "Archived Case Study",
    role: "Flutter Mobile Developer",
    description:
      "Flutter mobile application connecting users with verified astrologers for real-time consultations, daily horoscopes, Firebase real-time sync, and Stripe payments.",
    lead: "EnterMyth enables users to read personalized daily horoscopes and book live consultation sessions with verified astrologers powered by Flutter, Firebase Firestore, and Stripe.",
    image: "/assets/project-showcases/entermyth-showcase-1024.jpg",
    imageAlt: "EnterMyth Flutter live astrologer consultation mobile app showcase",
    tech: ["Flutter", "Dart", "Firebase", "Cloud Firestore", "WebSockets", "Stripe Payments"],
    links: [{ label: "Explore More Projects", url: "/projects/", external: false }],
    highlights: [
      {
        title: "Low-Latency Live Consultation Flows",
        text: "Engineered real-time session matching, dynamic availability slots, and synchronized consultation chat state.",
      },
      {
        title: "Stripe Payment & Booking Integration",
        text: "Handled secure session booking flows, wallet/checkout confirmations, and error recovery across mobile and backend.",
      },
    ],
    faq: [
      {
        q: "How were real-time sessions and payments handled in EnterMyth?",
        a: "Firebase and WebSockets synchronized live user-astrologer availability and chat updates while Stripe processed consultation bookings.",
      },
    ],
  },
];

const GUIDES = [
  {
    slug: "flutter-offline-first-drift-sync",
    title: "Offline-First Flutter Architecture with SQLite Drift & Firebase Sync",
    shortTitle: "Offline-First Drift + Firebase Sync",
    description:
      "Practical guide to building offline-first Flutter apps using Clean Architecture, BLoC, local SQLite Drift queues, and conflict-free Cloud Firestore replication.",
    lead: "When mobile apps operate in warehouses, construction sites, or rural routes, assuming constant Wi-Fi causes lost transactions. Here is the exact pattern used in DairyKhata and field ERPs.",
    readTime: "7 min read",
    tags: ["Flutter", "Drift SQLite", "Offline-First", "Clean Architecture", "BLoC", "Firestore"],
    relatedProject: { name: "DairyKhata Case Study", path: "/projects/dairykhata/" },
    sections: [
      {
        h2: "1. Make Local SQLite (Drift) the Single Source of Truth",
        p: [
          "Never bind critical field-entry forms directly to network API calls. Every write (milk collection entry, attendance punch, or invoice) should commit immediately to a typed Drift table with a local UUID, monotonic version, and sync_status column (`pending`, `synced`, `failed`).",
          "UI widgets reactively subscribe to Drift `watch()` streams via BLoC or Riverpod, guaranteeing instant sub-frame feedback even in Airplane Mode.",
        ],
      },
      {
        h2: "2. Idempotent Outbox Queue Pattern",
        p: [
          "Instead of ad-hoc retries, write every mutation into a transactional `sync_outbox` table inside the same SQLite transaction as the domain row. A background sync worker drains the outbox in FIFO order whenever connectivity returns.",
        ],
        code: `// Drift transaction ensuring atomic domain write + sync queue entry
Future<void> recordEntry(CollectionEntry entry) async {
  await db.transaction(() async {
    await db.into(db.collections).insertOnConflictUpdate(entry.toCompanion());
    await db.into(db.syncOutbox).insert(SyncOutboxCompanion.insert(
      entityId: entry.id,
      operation: 'UPSERT_COLLECTION',
      payloadJson: jsonEncode(entry.toJson()),
      createdAt: DateTime.now().toUtc(),
    ));
  });
  syncCoordinator.scheduleFlush();
}`,
      },
      {
        h2: "3. Conflict Resolution Strategy",
        p: [
          "For financial ledgers and attendance punches, prefer append-only immutable events with deterministic document IDs (`<deviceId>_<localSeq>`) in Firestore. Retries become safely idempotent—never creating duplicate billing records on flaky 3G networks.",
        ],
      },
    ],
    faq: [
      {
        q: "Should I use Drift or Hive for offline-first Flutter apps?",
        a: "Use Drift (SQLite) whenever you need relational queries, joins, aggregations, ledger totals, or atomic multi-table outbox transactions. Reserve Hive/SharedPreferences for lightweight key-value caches and preferences.",
      },
      {
        q: "How do you prevent duplicate records when syncing to Firestore?",
        a: "Assign client-generated UUIDs as Firestore document IDs and use idempotent set/merge operations tied to an atomic local outbox table.",
      },
    ],
  },
  {
    slug: "flutter-websocket-isolates-120fps",
    title: "High-Frequency WebSockets & CustomPainter in Flutter at 120 FPS",
    shortTitle: "WebSockets + Isolates at 120 FPS",
    description:
      "How to stream hundreds of WebSocket updates per second in Flutter using Dart Isolates, throttled batching, and cached CustomPainter paths without dropped frames.",
    lead: "Live financial tickers, crypto charts, and real-time order books easily stall Flutter's UI thread if JSON parsing and tree rebuilds fire on every socket packet. Here is how to keep raster time under budget.",
    readTime: "6 min read",
    tags: ["Flutter Performance", "Dart Isolates", "WebSockets", "CustomPainter", "60/120 FPS"],
    relatedProject: { name: "BallStreet Case Study", path: "/projects/ballstreet/" },
    sections: [
      {
        h2: "1. Offload Socket Parsing to a Dedicated Isolate",
        p: [
          "Decoding large JSON payloads or computing moving averages on the main isolate steals precious frame budget from Flutter's 8.3ms (120Hz) / 16.6ms (60Hz) window.",
          "Keep the WebSocket listener or binary parser inside a long-lived worker `Isolate` (`Isolate.spawn`), coalesce rapid bursts into a 16ms–50ms frame-aligned snapshot, and send compact typed lists over `SendPort`.",
        ],
        code: `// Coalesce bursts in worker isolate before messaging UI isolate
void socketWorker(SendPort uiPort) async {
  final latestTicks = <String, double>{};
  Timer.periodic(const Duration(milliseconds: 32), (_) {
    if (latestTicks.isEmpty) return;
    uiPort.send(Map<String, double>.from(latestTicks));
    latestTicks.clear();
  });
}`,
      },
      {
        h2: "2. Optimize CustomPainter with shouldRepaint & Path Caching",
        p: [
          "Wrap dynamic charts inside a `RepaintBoundary` so animations do not dirty surrounding widgets. Keep static gridlines in a separate painter or cached `ui.Picture`, and override `shouldRepaint` strictly so untouched frames do zero redundant canvas commands.",
        ],
      },
      {
        h2: "3. Scope Widget Rebuilds with ValueListenableBuilder / Selectors",
        p: [
          "Avoid calling `setState` on the entire screen scaffold. Bind individual ticker cells to granular Riverpod `.select()` or `ValueNotifier` subscriptions so only the changed numeric cell or canvas layer repaints.",
        ],
      },
    ],
    faq: [
      {
        q: "When should you use Isolate.spawn instead of compute() in Flutter?",
        a: "Use compute() for one-off tasks like parsing a single large file, and Isolate.spawn for continuous high-frequency streams like live WebSockets so you avoid repeated isolate startup overhead.",
      },
      {
        q: "Why does RepaintBoundary improve CustomPainter performance?",
        a: "RepaintBoundary isolates the animated canvas into its own composited layer, preventing the parent widget tree from re-rasterizing on every frame.",
      },
    ],
  },
  {
    slug: "flutter-bluetooth-thermal-printing",
    title: "Bluetooth ESC/POS Thermal Printing in Flutter & Native Android",
    shortTitle: "Flutter Bluetooth ESC/POS Printing",
    description:
      "Architecture checklist for reliable 58mm and 80mm Bluetooth ESC/POS thermal receipt printing in Flutter apps using Method Channels, UTF-8/raster fallback, and reconnect queues.",
    lead: "Printing field receipts in logistics, retail POS, and dairy ERPs fails in production when Unicode characters, Android 12+ Bluetooth permissions, or socket disconnects aren't handled cleanly.",
    readTime: "6 min read",
    tags: ["Flutter Android", "Method Channels", "Bluetooth ESC/POS", "Thermal Printer", "Kotlin"],
    relatedProject: { name: "DairyKhata Case Study", path: "/projects/dairykhata/" },
    sections: [
      {
        h2: "1. Handle Android 12+ Bluetooth Runtime Permissions First",
        p: [
          "On Android 12 (API 31) and above, RFCOMM socket connections crash with `SecurityException` unless `BLUETOOTH_CONNECT` and `BLUETOOTH_SCAN` are explicitly granted before scanning or opening a paired printer socket.",
        ],
      },
      {
        h2: "2. Solve Regional Language Receipts with Monochromatic Bitmap Rasterization",
        p: [
          "Low-cost 58mm ESC/POS printers rarely include built-in Unicode codepages for Punjabi, Hindi, or regional scripts. For bilingual receipts (like DairyKhata), render the formatted receipt line onto a lightweight offscreen bitmap in Flutter/Android, threshold it to 1-bit monochrome, and send `GS v 0` raster bytes.",
        ],
        code: `// Minimal ESC/POS command framing pattern
final bytes = <int>[
  0x1B, 0x40, // Initialize printer (ESC @)
  0x1B, 0x61, 0x01, // Center alignment
  ...utf8.encode("DAIRYKHATA RECEIPT\\n"),
  0x1D, 0x56, 0x41, 0x10, // Partial paper cut
];`,
      },
      {
        h2: "3. Wrap Writes in a Chunked Print Queue with Auto-Reconnect",
        p: [
          "Thermal printer buffers overflow if a full receipt is blasted over SPP without pacing. Split raster payloads into 512-byte chunks with brief delays, verify socket state before writing, and persist failed print jobs cleanly for one-tap retry.",
        ],
      },
    ],
    faq: [
      {
        q: "How do you print Hindi or Punjabi text on 58mm ESC/POS printers from Flutter?",
        a: "Render the localized text into an offscreen grayscale/1-bit bitmap image and send it using the ESC/POS raster bit-image command (GS v 0) instead of relying on printer ROM fonts.",
      },
    ],
  },
];

function buildProjectsIndex() {
  const renderCard = (p, isMajor = false) => {
    const storeLinks = (p.links || [])
      .filter((l) => /play\.google\.com|apps\.apple\.com|vercel\.app|pages\.dev|github\.com/i.test(l.url))
      .slice(0, 2)
      .map((l) => {
        let label = "Live App ↗";
        if (/play\.google\.com/i.test(l.url)) label = "Play Store ↗";
        else if (/apps\.apple\.com/i.test(l.url)) label = "App Store ↗";
        else if (/github\.com/i.test(l.url)) label = "GitHub ↗";
        return `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" class="seo-mini-link">${label}</a>`;
      })
      .join("");

    return `
      <article class="seo-card ${isMajor ? "seo-card--featured" : ""}">
        <a class="seo-card__thumb-link" href="/projects/${p.slug}/">
          <img class="seo-card__thumb" src="${esc(p.image)}" alt="${esc(p.imageAlt)}" loading="lazy" width="640" height="360">
        </a>
        <div class="seo-card__badges">
          ${isMajor ? `<span class="seo-pill seo-pill--compact seo-pill--highlight">★ Highlighted App</span>` : ""}
          <span class="seo-pill seo-pill--compact"><strong>${esc(p.status.replace("Live Production (", "").replace(")", ""))}</strong></span>
        </div>
        <h2 class="seo-card__title"><a href="/projects/${p.slug}/">${esc(p.shortTitle)}</a></h2>
        <p class="seo-card__desc">${esc(p.description)}</p>
        <div class="seo-tags">${p.tech.slice(0, 4).map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>
        <div class="seo-card__footer">
          <a href="/projects/${p.slug}/" style="font-weight:700;font-size:0.88rem;">Read case study &rarr;</a>
          ${storeLinks ? `<div class="seo-card__store-links">${storeLinks}</div>` : ""}
        </div>
      </article>`;
  };

  const majorCards = PROJECTS.slice(0, 7).map((p) => renderCard(p, true)).join("");
  const otherCards = PROJECTS.slice(7).map((p) => renderCard(p, false)).join("");

  const html = renderShell({
    title: "Flutter & Full-Stack Project Case Studies | Satwinder Singh",
    description:
      "Production case studies by Senior Flutter Developer Satwinder Singh: Elemart (5K+ downloads), jiSECURE SmartOffice, jiSECURE Smarthome (4.9★), Novel Series (10K+ downloads), Roamvy eSIM, TypeLingo (React + Three.js), Lakshya Print Hub (Offline PWA), BallStreet, and DairyKhata.",
    canonicalPath: "/projects/",
    ogType: "website",
    activeNav: "projects",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects/" },
    ],
    schemaGraph: [
      {
        "@type": "CollectionPage",
        name: "Project Case Studies by Satwinder Singh",
        url: `${SITE_URL}/projects/`,
        author: PERSON_REF,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: PROJECTS.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            url: `${SITE_URL}/projects/${p.slug}/`,
          })),
        },
      },
    ],
    bodyHtml: `
      <span class="seo-eyebrow">Architecture Case Studies</span>
      <h1>Shipped Flutter, Android &amp; Real-Time Systems</h1>
      <p class="seo-lead">Published Google Play &amp; Apple App Store apps alongside live interactive AI/WebGL platforms covering Clean Architecture, BLoC/Riverpod, Dart Isolates, offline-first Drift SQLite sync, and React 19 + Three.js.</p>
      <h2 style="margin-top:2rem;">Major Live Apps (Google Play, App Store &amp; Web)</h2>
      <div class="seo-grid seo-grid--featured">${majorCards}</div>
      <h2 style="margin-top:3rem;">Architecture &amp; Full-Stack Case Studies</h2>
      <div class="seo-grid">${otherCards}</div>
      <section class="seo-cta-box">
        <h2 style="margin-top:0;">Need a Senior Flutter Architect on Your Team?</h2>
        <p style="color:var(--muted);">Explore engagement options or send your project brief directly from the portfolio contact form.</p>
        <div class="seo-hero-actions" style="margin-bottom:0;">
          <a class="seo-btn-primary" href="/hire-flutter-developer/">Explore Hiring &amp; Services</a>
          <a class="seo-btn-secondary" href="/#contact">Contact Satwinder</a>
        </div>
      </section>
    `,
  });
  writePage("projects/index.html", html);
}

function buildProjectPages() {
  for (const p of PROJECTS) {
    const related = PROJECTS.filter((o) => o.slug !== p.slug).slice(0, 3);
    const html = renderShell({
      title: `${p.name} | Case Study by Satwinder Singh`,
      description: p.description,
      canonicalPath: `/projects/${p.slug}/`,
      ogImage: `${SITE_URL}${p.image}`,
      activeNav: "projects",
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects/" },
        { name: p.shortTitle, path: `/projects/${p.slug}/` },
      ],
      schemaGraph: [
        {
          "@type": "SoftwareApplication",
          name: p.name,
          applicationCategory: p.category,
          operatingSystem: p.tech.includes("Flutter") ? "Android, iOS, Web" : "Web",
          description: p.description,
          url: `${SITE_URL}/projects/${p.slug}/`,
          image: `${SITE_URL}${p.image}`,
          author: PERSON_REF,
          keywords: p.tech.join(", "),
        },
        {
          "@type": "FAQPage",
          mainEntity: p.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
      bodyHtml: `
        <article class="seo-prose">
          <span class="seo-eyebrow">${esc(p.category)}</span>
          <h1>${esc(p.name)}</h1>
          <p class="seo-lead">${esc(p.lead)}</p>

          <div class="seo-meta-row">
            <span class="seo-pill"><strong>Role:</strong> ${esc(p.role)}</span>
            <span class="seo-pill"><strong>Status:</strong> ${esc(p.status)}</span>
            <span class="seo-pill"><strong>Location:</strong> Mohali, India</span>
          </div>

          <div class="seo-hero-actions">
            ${p.links
              .map((l, idx) =>
                `<a class="${idx === 0 ? "seo-btn-primary" : "seo-btn-secondary"}" href="${esc(l.url)}"${
                  l.external ? ' target="_blank" rel="noopener noreferrer"' : ""
                }>${esc(l.label)}</a>`
              )
              .join("")}
            <a class="seo-btn-secondary" href="/#contact">Discuss a Similar Build</a>
          </div>

          <figure class="seo-figure">
            <img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" width="1024" height="640" fetchpriority="high">
            <figcaption>${esc(p.shortTitle)} — visual showcase and mobile/web interface overview.</figcaption>
          </figure>

          <h2>Architecture &amp; Engineering Highlights</h2>
          <div class="seo-grid">
            ${p.highlights
              .map(
                (h) => `
              <div class="seo-card">
                <h3 style="margin-top:0;">${esc(h.title)}</h3>
                <p>${esc(h.text)}</p>
              </div>`
              )
              .join("")}
          </div>

          <h2>Technology Stack</h2>
          <div class="seo-tags">
            ${p.tech.map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}
          </div>

          ${
            Array.isArray(p.screenshots) && p.screenshots.length
              ? `<h2>Live Store Screenshots</h2>
          <div class="seo-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));">
            ${p.screenshots
              .map(
                (src, idx) => `<a href="${esc(src)}" target="_blank" rel="noopener noreferrer" class="seo-card" style="padding:0.5rem;">
                  <img src="${esc(src)}" alt="${esc(p.shortTitle)} screenshot ${idx + 1}" loading="lazy" style="width:100%;height:auto;border-radius:0.65rem;display:block;">
                </a>`
              )
              .join("")}
          </div>`
              : ""
          }

          <h2>Technical Q&amp;A</h2>
          <div class="seo-faq">
            ${p.faq
              .map(
                (f) => `
              <details open>
                <summary>${esc(f.q)}</summary>
                <p>${esc(f.a)}</p>
              </details>`
              )
              .join("")}
          </div>

          <h2>More Engineering Case Studies</h2>
          <div class="seo-grid">
            ${related
              .map(
                (r) => `
              <div class="seo-card">
                <h3 style="margin-top:0;"><a href="/projects/${r.slug}/">${esc(r.shortTitle)}</a></h3>
                <p>${esc(r.description)}</p>
              </div>`
              )
              .join("")}
          </div>
        </article>
      `,
    });
    writePage(`projects/${p.slug}/index.html`, html);
  }

  // Upgrade legacy /projects/droplink/index.html cleanly
  const droplinkHtml = renderShell({
    title: "DropLink (Uploadio) — Encrypted File Sharing Case Study | Satwinder Singh",
    description:
      "Explore DropLink / Uploadio: guest file transfers without signup, encrypted cloud storage, personal file vault, and instant QR sharing built by Satwinder Singh.",
    canonicalPath: "/projects/droplink/index.html",
    ogImage: `${SITE_URL}/assets/projects/droplink/hero.jpg`,
    activeNav: "projects",
    breadcrumbs: [
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects/" },
      { name: "DropLink", path: "/projects/droplink/index.html" },
    ],
    schemaGraph: [
      {
        "@type": "SoftwareApplication",
        name: "DropLink — Secure File Sharing",
        applicationCategory: "WebApplication",
        operatingSystem: "Web",
        description:
          "File sharing with encrypted cloud storage, a complimentary guest transfer without signup, downloadable QR codes, and a personal account vault.",
        url: `${SITE_URL}/projects/droplink/index.html`,
        image: `${SITE_URL}/assets/projects/droplink/hero.jpg`,
        author: PERSON_REF,
      },
    ],
    bodyHtml: `
      <article class="seo-prose">
        <span class="seo-eyebrow">Live Web Application</span>
        <h1>DropLink — Secure File Sharing</h1>
        <p class="seo-lead">DropLink (also evolved as Uploadio / VibeShare) delivers zero-friction encrypted file transfers with a complimentary guest upload and an account-based personal vault.</p>
        <div class="seo-hero-actions">
          <a class="seo-btn-primary" href="/Vibe/">Open Deployed DropLink App</a>
          <a class="seo-btn-secondary" href="/projects/uploadio/">Read Full Uploadio Case Study</a>
        </div>
        <figure class="seo-figure">
          <img src="/assets/projects/droplink/hero.jpg" width="1440" height="900" alt="DropLink homepage with a file transfer preview and share-link controls" fetchpriority="high">
          <figcaption>DropLink interface showcase shipped inside the portfolio repository.</figcaption>
        </figure>
        <h2>Core Capabilities</h2>
        <ul>
          <li><strong>No-Signup Guest Trial:</strong> New visitors complete one complimentary file transfer immediately without onboarding friction.</li>
          <li><strong>Personal Encrypted Vault:</strong> Registered accounts unlock unlimited uploads, share link management, and downloadable mobile QR codes.</li>
          <li><strong>Pre-Rendered Next.js Web Build:</strong> Hosted directly on GitHub Pages under <code>/Vibe/</code> alongside Firebase/Firestore integration.</li>
        </ul>
      </article>
    `,
  });
  writePage("projects/droplink/index.html", droplinkHtml);
}

function buildGuidePages() {
  const hubCards = GUIDES.map(
    (g) => `
      <article class="seo-card">
        <span class="seo-pill"><strong>Flutter Guide</strong> &middot; ${esc(g.readTime)}</span>
        <h2 style="margin:0.35rem 0 0; font-size:1.25rem;"><a href="/guides/${g.slug}/">${esc(g.title)}</a></h2>
        <p>${esc(g.description)}</p>
        <div class="seo-tags">${g.tags.slice(0, 4).map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>
        <p style="margin-top:auto; padding-top:0.5rem;"><a href="/guides/${g.slug}/">Read guide &rarr;</a></p>
      </article>`
  ).join("");

  writePage(
    "guides/index.html",
    renderShell({
      title: "Flutter & Android Engineering Guides | Satwinder Singh",
      description:
        "Production engineering notes on Flutter offline-first Drift sync, high-frequency WebSockets with Dart Isolates, CustomPainter 120 FPS, and Bluetooth ESC/POS thermal printing.",
      canonicalPath: "/guides/",
      ogType: "website",
      activeNav: "guides",
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides/" },
      ],
      schemaGraph: [
        {
          "@type": "CollectionPage",
          name: "Flutter & Android Engineering Guides by Satwinder Singh",
          url: `${SITE_URL}/guides/`,
          author: PERSON_REF,
        },
      ],
      bodyHtml: `
        <span class="seo-eyebrow">Engineering Playbooks</span>
        <h1>Flutter &amp; Native Android Technical Guides</h1>
        <p class="seo-lead">Battle-tested architecture patterns distilled from real client apps spanning FinTech trading, rural offline-first ERPs, and thermal POS hardware integrations.</p>
        <div class="seo-grid">${hubCards}</div>
      `,
    })
  );

  for (const g of GUIDES) {
    const html = renderShell({
      title: `${g.title} | Satwinder Singh`,
      description: g.description,
      canonicalPath: `/guides/${g.slug}/`,
      activeNav: "guides",
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides/" },
        { name: g.shortTitle, path: `/guides/${g.slug}/` },
      ],
      schemaGraph: [
        {
          "@type": "TechArticle",
          headline: g.title,
          description: g.description,
          datePublished: LASTMOD,
          dateModified: LASTMOD,
          author: PERSON_REF,
          publisher: PERSON_REF,
          mainEntityOfPage: `${SITE_URL}/guides/${g.slug}/`,
          keywords: g.tags.join(", "),
        },
        {
          "@type": "FAQPage",
          mainEntity: g.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
      bodyHtml: `
        <article class="seo-prose">
          <span class="seo-eyebrow">Flutter Engineering Guide &middot; ${esc(g.readTime)}</span>
          <h1>${esc(g.title)}</h1>
          <p class="seo-lead">${esc(g.lead)}</p>
          <div class="seo-tags">${g.tags.map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>

          ${g.sections
            .map(
              (s) => `
            <section>
              <h2>${esc(s.h2)}</h2>
              ${s.p.map((para) => `<p>${esc(para)}</p>`).join("")}
              ${s.code ? `<pre class="seo-code"><code>${esc(s.code)}</code></pre>` : ""}
            </section>`
            )
            .join("")}

          <h2>Related Production Case Study</h2>
          <p>See this architecture applied in production: <a href="${esc(g.relatedProject.path)}">${esc(g.relatedProject.name)} &rarr;</a></p>

          <h2>Frequently Asked Questions</h2>
          <div class="seo-faq">
            ${g.faq
              .map(
                (f) => `
              <details open>
                <summary>${esc(f.q)}</summary>
                <p>${esc(f.a)}</p>
              </details>`
              )
              .join("")}
          </div>

          <section class="seo-cta-box">
            <h2 style="margin-top:0;">Building a High-Performance Flutter App?</h2>
            <p style="color:var(--muted);">Hire Satwinder Singh for greenfield Flutter architecture, legacy performance audits, or native Android Kotlin bridges.</p>
            <div class="seo-hero-actions" style="margin-bottom:0;">
              <a class="seo-btn-primary" href="/hire-flutter-developer/">View Hiring &amp; Capabilities</a>
              <a class="seo-btn-secondary" href="/#contact">Book a Technical Call</a>
            </div>
          </section>
        </article>
      `,
    });
    writePage(`guides/${g.slug}/index.html`, html);
  }
}

function buildHirePage() {
  const faqs = [
    {
      q: "Why hire Satwinder Singh as a Senior Flutter Developer?",
      a: "With 4+ years of production mobile experience since January 2022 across Native Android (Kotlin/Java) and Flutter/Dart, Satwinder architects maintainable Clean Architecture apps with BLoC/Riverpod, Dart Isolates, Method Channels, and Firebase.",
    },
    {
      q: "Where is Satwinder Singh based, and is he available for remote work?",
      a: "Satwinder is based in Mohali / Chandigarh, Punjab, India and works with both Indian product teams and global remote clients across US, UK, EU, and UAE timezones.",
    },
    {
      q: "Can Satwinder optimize an existing slow or janky Flutter codebase?",
      a: "Yes. Services include UI frame-budget profiling, Isolates offloading for heavy JSON/WebSocket work, state management cleanup (BLoC/Riverpod), offline Drift sync, and CI/CD Fastlane release pipelines.",
    },
  ];

  writePage(
    "hire-flutter-developer/index.html",
    renderShell({
      title: "Hire Senior Flutter Developer in India (Mohali & Remote) | Satwinder Singh",
      description:
        "Hire Senior Flutter & Android Developer Satwinder Singh (Mohali, Chandigarh, India) for Clean Architecture mobile apps, BLoC/Riverpod, Firebase, WebSockets, Method Channels, and app optimization.",
      canonicalPath: "/hire-flutter-developer/",
      ogType: "website",
      activeNav: "hire",
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Hire Flutter Developer", path: "/hire-flutter-developer/" },
      ],
      schemaGraph: [
        {
          "@type": "Service",
          name: "Senior Flutter & Native Android App Development",
          provider: PERSON_REF,
          areaServed: ["India", "United States", "United Kingdom", "Remote Worldwide"],
          serviceType: "Mobile Application Development",
          description:
            "End-to-end Flutter & Android app engineering: Clean Architecture, BLoC/Riverpod, Dart Isolates, Kotlin Method Channels, Offline-First Drift SQLite, and Firebase.",
        },
        {
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
      bodyHtml: `
        <span class="seo-eyebrow">Available for Senior Roles &amp; Consulting</span>
        <h1>Hire a Senior Flutter &amp; Android Architect</h1>
        <p class="seo-lead">Based in Mohali / Chandigarh, India and available globally for senior full-time roles, MVP-to-scale mobile architecture, and Flutter performance rescue.</p>

        <div class="seo-hero-actions">
          <a class="seo-btn-primary" href="/#contact">Start a Conversation</a>
          <a class="seo-btn-secondary" href="/projects/">Inspect Production Case Studies</a>
        </div>

        <h2>Core Engineering Capabilities</h2>
        <div class="seo-grid">
          <div class="seo-card">
            <h3 style="margin-top:0;">Clean Architecture &amp; BLoC / Riverpod</h3>
            <p>Feature-modular Flutter codebases designed for multi-developer teams, strict testability, and zero spaghetti state.</p>
          </div>
          <div class="seo-card">
            <h3 style="margin-top:0;">Native Android Kotlin Bridges</h3>
            <p>Custom Method Channels and Event Channels for Bluetooth ESC/POS printers, biometrics, geofencing, and hardware SDKs.</p>
          </div>
          <div class="seo-card">
            <h3 style="margin-top:0;">Real-Time WebSockets &amp; Isolates</h3>
            <p>High-frequency financial, trading, and live-tracking streams parsed off the main thread for smooth rendering.</p>
          </div>
          <div class="seo-card">
            <h3 style="margin-top:0;">Offline-First &amp; Firebase Scale</h3>
            <p>Reliable SQLite/Drift local persistence paired with Cloud Firestore, Cloud Functions, push notifications, and Fastlane CI/CD.</p>
          </div>
        </div>

        <h2>Proven Work</h2>
        <div class="seo-grid">
          <div class="seo-card">
            <h3 style="margin-top:0;"><a href="/projects/ballstreet/">BallStreet</a></h3>
            <p>High-frequency sports trading app with CustomPainter charts &amp; Dart Isolate WebSocket streaming.</p>
          </div>
          <div class="seo-card">
            <h3 style="margin-top:0;"><a href="/projects/dairykhata/">DairyKhata</a></h3>
            <p>Offline-first rural ERP with SQLite Drift sync and handheld Bluetooth thermal receipt printing.</p>
          </div>
          <div class="seo-card">
            <h3 style="margin-top:0;"><a href="/projects/roamvy/">Roamvy eSIM</a></h3>
            <p>Global travel eSIM marketplace for 200+ countries with QR &amp; in-app eSIM activation and Roam Miles rewards.</p>
          </div>
        </div>

        <h2>Hiring &amp; Collaboration FAQ</h2>
        <div class="seo-faq">
          ${faqs
            .map(
              (f) => `
            <details open>
              <summary>${esc(f.q)}</summary>
              <p>${esc(f.a)}</p>
            </details>`
            )
            .join("")}
        </div>
      `,
    })
  );
}

function buildSitemapAndLlms() {
  const urls = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/blogs/", priority: "0.95", changefreq: "weekly" },
    { path: "/hire-flutter-developer/", priority: "0.9", changefreq: "monthly" },
    { path: "/projects/", priority: "0.9", changefreq: "weekly" },
    ...PROJECTS.map((p) => ({ path: `/projects/${p.slug}/`, priority: "0.85", changefreq: "monthly" })),
    { path: "/projects/droplink/index.html", priority: "0.75", changefreq: "monthly" },
    { path: "/guides/", priority: "0.85", changefreq: "weekly" },
    ...GUIDES.map((g) => ({ path: `/guides/${g.slug}/`, priority: "0.85", changefreq: "monthly" })),
    { path: "/Vibe/", priority: "0.7", changefreq: "monthly" },
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE_URL}${u.path}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap, "utf8");
  console.log("Wrote: sitemap.xml (" + urls.length + " URLs)");

  const llms = `# Satwinder Singh — Senior Flutter & Android Developer

> Portfolio, case studies, and engineering guides for Satwinder Singh, a Senior Flutter & Native Android Developer based in Mohali / Chandigarh, India (experience since Jan 2022, currently at ToXSL Technologies).

## Core Specializations
- Flutter & Dart (Clean Architecture, BLoC, Riverpod, Provider, GetX, MVVM)
- Native Android (Kotlin, Java, Jetpack, Method Channels, Bluetooth ESC/POS printing)
- Performance Engineering (Dart Isolates, CustomPainter GPU rendering, frame-budget profiling)
- Real-Time & Backend (Firebase Suite, Cloud Firestore, Cloud Functions, Supabase, PostgreSQL, WebSockets, Node.js, Redis)
- DevOps (CI/CD, Fastlane, GitHub Actions, Play Store & App Store release pipelines)

## Canonical Pages
- [Portfolio Home](${SITE_URL}/)
- [Engineering Blogs](${SITE_URL}/blogs/)
- [Hire Senior Flutter Developer](${SITE_URL}/hire-flutter-developer/)
- [All Project Case Studies](${SITE_URL}/projects/)
${PROJECTS.map((p) => `- [${p.name}](${SITE_URL}/projects/${p.slug}/): ${p.description}`).join("\n")}

## Engineering Guides
${GUIDES.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.description}`).join("\n")}

## Contact & Profiles
- GitHub: https://github.com/Satwinder777
- LinkedIn: https://www.linkedin.com/in/satwinder-singh-809a6b256
- Email: satwindersinghasr2@gmail.com
`;
  fs.writeFileSync(path.join(ROOT, "llms.txt"), llms, "utf8");
  console.log("Wrote: llms.txt");
}

buildProjectsIndex();
buildProjectPages();
buildGuidePages();
buildHirePage();
buildSitemapAndLlms();
