// ============================================================
//  ai-assistant.js
//  Grounded Interviewer-Ready AI Assistant for Satwinder Singh
//  Features:
//    - Curated Portfolio Knowledge + Live Firestore CMS Sync
//    - Realistic Senior Flutter / Android Technical Interview Q&A
//    - False-Premise Correction, Misconception Handling & Guardrails
//    - Multi-Turn Topic & Follow-Up Context Resolution
//    - Optional Gemini API Integration (localStorage client key)
// ============================================================

(function () {
  'use strict';

  // ------------------------------------------------------------
  //  1. Verified Grounded Knowledge Base + Live CMS Sync
  // ------------------------------------------------------------
  const currentExperienceYears = () => {
    const now = new Date();
    const elapsedMonths = (now.getUTCFullYear() - 2022) * 12 + now.getUTCMonth();
    return Math.max(4, Math.floor(elapsedMonths / 12));
  };

  const CORE_PROJECTS = {
    ballstreet: {
      id: 'ballstreet',
      aliases: ['ballstreet', 'ball street', 'sports stock', 'prediction platform', 'stock exchange app'],
      name: 'BallStreet (Sports Stock Exchange & Prediction Platform)',
      category: 'FinTech & Real-Time Trading',
      role: 'Lead Mobile Architect',
      status: 'In Development',
      summary:
        'High-frequency fantasy sports stock-exchange platform where users trade virtual athlete shares whose prices move in real time with match telemetry.',
      architecture: [
        'Uses a dedicated background Dart Isolate (`Isolate.spawn`) to parse incoming high-frequency WebSocket market ticks and batch updates into frame-aligned snapshots, preventing UI thread jank.',
        'Custom GPU-cached `CustomPainter` price-trend charts wrapped inside `RepaintBoundary` layers for smooth 60/120Hz interactive scrubbing.',
        'Deterministic local order state machine with Provider / Riverpod selectors plus a Node.js, Redis, and REST API backend.'
      ],
      challenges:
        'Handling hundreds of price ticks per second without dropping UI frames or desynchronizing order confirmations during rapid user taps.',
      tech: ['Flutter', 'Dart', 'WebSockets', 'Dart Isolates', 'CustomPainter', 'Provider / Riverpod', 'Node.js', 'Redis', 'REST APIs'],
      links: [
        { label: 'BallStreet Case Study', url: '/projects/ballstreet/' },
        { label: 'GitHub Repository', url: 'https://github.com/Satwinder777/ballstreet' },
        { label: 'WebSockets + Isolates Guide', url: '/guides/flutter-websocket-isolates-120fps/' }
      ]
    },
    dairykhata: {
      id: 'dairykhata',
      aliases: ['dairykhata', 'dairy khata', 'milk_manager', 'milk manager', 'dairy app', 'thermal printer', 'esc/pos'],
      name: 'DairyKhata',
      category: 'Offline-First FinTech & Dairy ERP',
      role: 'Lead Mobile Architect',
      status: 'Shipped Architecture',
      summary:
        'Offline-first dairy collection center ERP automating milk collection logging, algorithmic FAT/SNF rate matrices, farmer ledgers, and instant Bluetooth thermal receipt printing.',
      architecture: [
        'Clean Architecture + BLoC managing immutable local SQLite (`Drift`) persistence so operators record collections rapidly even with zero internet.',
        'Transactional `sync_outbox` queue replicating pending records idempotently to Cloud Firestore once 3G/4G returns.',
        'Custom Flutter/Android Bluetooth `MethodChannel` bridge driving 58mm/80mm `ESC/POS` micro-printers, including 1-bit bitmap rasterization (`GS v 0`) for crisp bilingual Punjabi & English receipts.'
      ],
      challenges:
        'Rural collection centers lose cellular network during peak shifts, and cheap 58mm thermal printers lack built-in Punjabi/Unicode codepages — solved via local Drift transactions and offscreen monochrome bitmap rasterization.',
      tech: ['Flutter', 'Dart', 'Clean Architecture', 'BLoC', 'SQLite / Drift', 'Bluetooth ESC/POS', 'Firebase Sync'],
      links: [
        { label: 'DairyKhata Case Study', url: '/projects/dairykhata/' },
        { label: 'GitHub (milk_manager)', url: 'https://github.com/Satwinder777/milk_manager' },
        { label: 'Offline-First Drift Guide', url: '/guides/flutter-offline-first-drift-sync/' }
      ]
    },
    kammwalle: {
      id: 'kammwalle',
      aliases: ['kamm walle', 'kammwalle', 'kaamwale', 'sgbuildtrack', 'sg build track', 'construction app', 'contractor erp'],
      name: 'Kamm Walle (SgBuildTrack — Personal Construction Manager)',
      category: 'Construction ERP & Logistics',
      role: 'Lead Mobile Architect',
      status: 'In Development',
      summary:
        'Construction site & contractor ERP tracking daily wage labor attendance, material supply inventory (cement, steel, sand), and multi-site expense ledgers.',
      architecture: [
        'Riverpod state management paired with Cloud Firestore & Firebase Cloud Storage for multi-site data synchronization.',
        'Geofenced clock-in combined with device Biometric Auth and photographic check-ins to prevent proxy attendance.',
        'On-device automated PDF audit generator producing attendance rolls, site summaries, and wage slips exportable over messaging apps.'
      ],
      challenges:
        'Preventing proxy clock-ins across remote construction sites and exporting clean financial & wage audit PDFs directly from mobile.',
      tech: ['Flutter', 'Dart', 'Riverpod', 'Firebase Firestore', 'Cloud Storage', 'PDF Generation', 'Biometric Auth'],
      links: [
        { label: 'Kamm Walle Case Study', url: '/projects/kamm-walle/' },
        { label: 'GitHub (SgBuildTrack)', url: 'https://github.com/Satwinder777/SgBuildTrack' }
      ]
    },
    codio: {
      id: 'codio',
      aliases: ['codio', 'codenest', 'code nest', 'code editor', 'collaborative editor', 'yjs', 'monaco'],
      name: 'Codio (CODENEST) — Real-Time Collaborative Code Editor',
      category: 'Developer Tools & Real-Time Web',
      role: 'Lead Full-Stack Engineer',
      status: 'Live Production',
      summary:
        'Browser-based real-time collaborative IDE powered by Yjs CRDTs, Monaco Editor (17 languages), Next.js 16, React 19, and Supabase PostgreSQL RLS.',
      architecture: [
        'Replaced lock-based editing with deterministic `Yjs` CRDTs bound two-way between `Y.Text` and Monaco `ITextModel`, supporting live multi-user cursors.',
        'Debounced monotonic snapshot persistence to PostgreSQL via Supabase so delayed network writes never overwrite newer revisions.',
        'Zero-signup room sharing with granular PostgreSQL Row-Level Security (`Editor` vs `Viewer` roles) and 31+ Vitest unit/CRDT suites.'
      ],
      challenges:
        'Eliminating cursor desync and race-condition overwrites during concurrent typing and stale network retries.',
      tech: ['TypeScript', 'Next.js 16', 'React 19', 'Yjs CRDT', 'Monaco Editor', 'Supabase', 'PostgreSQL', 'Tailwind CSS v4', 'WebSockets'],
      links: [
        { label: 'Codio Case Study', url: '/projects/codio/' },
        { label: 'Open Live App', url: 'https://codio-mu.vercel.app/' }
      ]
    },
    uploadio: {
      id: 'uploadio',
      aliases: ['uploadio', 'vibeshare', 'vibe share', 'droplink', 'drop link', '/vibe/', 'vibe app', 'file sharing'],
      name: 'Uploadio (VibeShare / DropLink) — Encrypted File Sharing',
      category: 'Cloud File Sharing & Web App',
      role: 'Full-Stack Developer',
      status: 'Live Production',
      summary:
        'Zero-friction encrypted file sharing platform offering one complimentary no-signup guest transfer, MEGA-encrypted cloud storage, personal file vault, and downloadable QR share links.',
      architecture: [
        'Pre-rendered Next.js & Tailwind CSS web deployment hosted under `/Vibe/` on GitHub Pages.',
        'Firebase/Firestore metadata layer combined with encrypted MEGA cloud delivery and instant QR code generation.',
        'Progressive onboarding balancing guest trial convenience against abuse/rate controls.'
      ],
      challenges:
        'Protecting anonymous guest transfers with rate limits and size bounds without breaking the zero-signup first-upload experience.',
      tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Firestore', 'MEGA Cloud', 'GitHub Actions'],
      links: [
        { label: 'Uploadio Case Study', url: '/projects/uploadio/' },
        { label: 'Open Deployed /Vibe/ App', url: '/Vibe/' },
        { label: 'GitHub Repository', url: 'https://github.com/Satwinder777/Vibe' }
      ]
    },
    roamvy: {
      id: 'roamvy',
      aliases: ['roamvy', 'free delivery', 'delivery app', 'zomato'],
      name: 'Roamvy / Free Delivery App',
      category: 'On-Demand Delivery & Maps',
      role: 'Mobile App Engineer',
      status: 'Live Production',
      summary:
        'Multi-role on-demand delivery ecosystem (Customer, Driver, Vendor) with real-time order tracking, Google Maps dynamic routing, WebSockets, Firebase, and payment workflows.',
      architecture: [
        'Coordinates customer ordering, vendor store management, and live driver dispatch in real time.',
        'Combines Flutter state management (BLoC/Riverpod), Google Maps API, WebSockets, Hive local caching, Cloud Functions, and FCM push alerts.'
      ],
      challenges:
        'Synchronizing live driver coordinates, ETA route recalculation, and multi-actor state transitions cleanly across unreliable mobile networks.',
      tech: ['Flutter', 'Dart', 'Google Maps API', 'WebSockets', 'Firebase', 'BLoC', 'Riverpod', 'Hive'],
      links: [
        { label: 'Roamvy Case Study', url: '/projects/roamvy/' },
        { label: 'Google Play Search', url: 'https://play.google.com/store/search?q=roamvy&c=apps&hl=en_IN' }
      ]
    },
    entermyth: {
      id: 'entermyth',
      aliases: ['entermyth', 'enter myth', 'astrologer', 'horoscope'],
      name: 'EnterMyth',
      category: 'Real-Time Consultation & Payments',
      role: 'Flutter Mobile Developer',
      status: 'Archived Case Study',
      summary:
        'Flutter consultation app connecting users with verified astrologers for live chat/sessions, personalized daily horoscopes, Firebase real-time sync, and Stripe bookings.',
      architecture: [
        'Flutter/Dart frontend integrated with Firebase & Cloud Firestore for low-latency live consultation availability and chat state.',
        'Stripe payment flow for session bookings and wallet transactions with failure/retry safeguards.'
      ],
      challenges:
        'Synchronizing live astrologer slot matching and payment confirmation callbacks without double-booking.',
      tech: ['Flutter', 'Dart', 'Firebase', 'Cloud Firestore', 'WebSockets', 'Stripe'],
      links: [{ label: 'EnterMyth Case Study', url: '/projects/entermyth/' }]
    }
  };

  const EXPERIENCE_TIMELINE = [
    {
      role: 'Senior Software Developer',
      company: 'ToXSL Technologies',
      period: 'Jan 2025 – Present',
      location: 'Mohali, Chandigarh',
      summary:
        'Leading scalable Flutter & mobile architectures, optimizing runtime performance, introducing CI/CD automation, and mentoring developers on Clean Architecture.'
    },
    {
      role: 'Flutter Developer',
      company: 'Seraphic Infosolutions',
      period: 'Jun 2024 – Jun 2025',
      location: 'Mohali, Chandigarh',
      summary:
        'Engineered cross-platform Flutter apps with complex UI animations, native Android Method Channels, and REST API integrations.'
    },
    {
      role: 'Android and Flutter Developer',
      company: 'Blocvibe Technologies',
      period: 'Oct 2023 – Jun 2024',
      location: 'Mohali, Chandigarh',
      summary:
        'Built native Android apps in Kotlin with Jetpack components alongside cross-platform Flutter features and clean lifecycle handling.'
    },
    {
      role: 'Android Developer',
      company: 'Possibility Solutions Pvt Ltd',
      period: 'Jan 2022 – Jan 2024',
      location: 'Mohali, Chandigarh',
      summary:
        'Started professional career delivering native Android projects in Java and Kotlin, UI debugging, and core architecture modules.'
    }
  ];

  const portfolioKnowledge = {
    name: 'Satwinder Singh',
    role: 'Senior Flutter & Android Developer',
    availability: 'Available for Senior Roles & Remote Consulting',
    location: 'Mohali, Chandigarh, India (IST, UTC+5:30 — remote overlap for US/UK/EU/UAE)',
    summary:
      'Senior Flutter & Native Android engineer based in Mohali, Chandigarh, India with experience since Jan 2022 in Clean Architecture, BLoC/Riverpod, Dart Isolates, Method Channels, offline-first Drift SQLite, WebSockets, and Firebase.',
    contact: {
      email: 'satwindersinghasr2@gmail.com',
      whatsapp: '+91 98779 95250',
      whatsappUrl: 'https://wa.me/919877995250',
      github: 'https://github.com/Satwinder777',
      linkedin: 'https://www.linkedin.com/in/satwinder-singh-809a6b256',
      resumeUrl: '/assets/Satwinder-Singh-Flutter-Developer-CV.pdf'
    },
    skills: {
      core: ['Flutter', 'Dart', 'Android (Kotlin / Java)', 'Jetpack', 'Clean Architecture', 'BLoC / Cubit', 'Riverpod', 'Provider', 'GetX', 'MVVM'],
      architecture: ['Method Channels', 'Event Channels', 'Dart Isolates', 'CustomPainter', 'Offline-First SQLite / Drift', 'Hive', 'Bluetooth ESC/POS'],
      cloudAndBackend: ['Firebase Suite', 'Cloud Firestore', 'Supabase / PostgreSQL', 'WebSockets', 'Node.js / Redis', 'Google Maps API', 'Stripe'],
      devopsAndQuality: ['Fastlane CI/CD', 'GitHub Actions', 'Unit & Widget Testing', 'Vitest']
    },
    liveProjects: [],
    liveExperience: EXPERIENCE_TIMELINE
  };

  window.updateAiPortfolioKnowledge = function (liveData) {
    if (!liveData || typeof liveData !== 'object') return;
    if (liveData.profile) {
      const p = liveData.profile;
      if (p.name || p.fullName) portfolioKnowledge.name = p.name || p.fullName;
      if (p.title || p.tagline) portfolioKnowledge.role = p.title || p.tagline;
      if (p.bio) portfolioKnowledge.summary = p.bio;
      if (typeof p.availability === 'boolean') {
        portfolioKnowledge.availability = p.availability
          ? p.availabilityText || 'Available for Senior Roles'
          : 'Currently booked — open to select inquiries';
      }
    }
    if (liveData.resumeUrl) {
      portfolioKnowledge.contact.resumeUrl = liveData.resumeUrl;
    }
    if (liveData.socialLinks) {
      const s = liveData.socialLinks;
      if (s.email) portfolioKnowledge.contact.email = s.email.replace(/^mailto:/i, '');
      if (s.github) portfolioKnowledge.contact.github = s.github;
      if (s.linkedin) portfolioKnowledge.contact.linkedin = s.linkedin;
      if (s.whatsapp) portfolioKnowledge.contact.whatsappUrl = s.whatsapp;
    }
    if (Array.isArray(liveData.experience) && liveData.experience.length) {
      portfolioKnowledge.liveExperience = liveData.experience
        .slice()
        .sort((a, b) => (b.order || 0) - (a.order || 0))
        .map((e) => ({
          role: e.title || 'Engineer',
          company: e.company || '',
          period: `${e.startDate ? String(e.startDate).slice(0, 7) : ''} – ${e.isCurrent || !e.endDate ? 'Present' : String(e.endDate).slice(0, 7)}`,
          location: e.location || 'Mohali, Chandigarh',
          summary: String(e.description || '').trim()
        }));
    }
    if (Array.isArray(liveData.projects) && liveData.projects.length) {
      portfolioKnowledge.liveProjects = liveData.projects
        .filter((p) => p && p.name && p.visible !== false && !String(p.id || '').startsWith('sample_'))
        .map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category || '',
          status: p.status || '',
          role: p.yourRole || 'Lead Developer',
          summary: p.shortDesc || p.longDesc || '',
          tech: Array.isArray(p.technologies) ? p.technologies : []
        }));
    }
  };

  // ------------------------------------------------------------
  //  2. State Management & Storage
  // ------------------------------------------------------------
  const STORAGE_KEY = 'satwinder_ai_chat_session_v2';
  const API_KEY_STORAGE = 'satwinder_ai_gemini_key';

  const chatState = {
    isOpen: false,
    isTyping: false,
    apiKey: typeof localStorage !== 'undefined' ? localStorage.getItem(API_KEY_STORAGE) || '' : '',
    messages: []
  };

  function getWelcomeMessage() {
    return {
      role: 'assistant',
      text: `Hi there! 👋 I am **Satwinder's AI Portfolio Assistant**.\n\nAsk me realistic technical or hiring interview questions — from **BLoC vs Riverpod**, **Dart Isolates**, and **offline-first Drift sync** to his real builds like **BallStreet**, **DairyKhata**, **Kamm Walle**, and **Codio**.\n\n*(If you ask something outside his portfolio or test me with a wrong premise, I'll tell you straight up rather than making things up!)*`,
      timestamp: Date.now(),
      followUps: [
        'Tell me about BallStreet and how it avoids UI jank',
        'Why BLoC vs Riverpod in his projects?',
        'How does DairyKhata handle offline sync & printing?',
        'Where has Satwinder worked and is he available?'
      ]
    };
  }

  function loadSavedMessages() {
    try {
      const saved = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(STORAGE_KEY) : null;
      if (saved) chatState.messages = JSON.parse(saved);
    } catch (e) {
      console.warn('[ai-assistant] could not read session storage:', e);
    }
    if (!Array.isArray(chatState.messages) || chatState.messages.length === 0) {
      chatState.messages = [getWelcomeMessage()];
    }
  }

  function saveMessages() {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(chatState.messages.slice(-30)));
      }
    } catch (e) {
      console.warn('[ai-assistant] could not save session storage:', e);
    }
  }

  // ------------------------------------------------------------
  //  3. Helpers: Context Tracking & Entity Matching
  // ------------------------------------------------------------
  const KNOWN_SAMPLE_NAMES = [
    'payroute', 'cartnova', 'mediconnect', 'fleetpulse', 'bookease',
    'pulsesocial', 'learnsphere', 'investiq', 'smartnest', 'fitforge'
  ];

  function findProjectInText(text) {
    const lower = String(text || '').toLowerCase();
    for (const key of Object.keys(CORE_PROJECTS)) {
      const proj = CORE_PROJECTS[key];
      if (proj.aliases.some((alias) => lower.includes(alias))) {
        return proj;
      }
    }
    return null;
  }

  function inferActiveProject(history = []) {
    for (let i = history.length - 1; i >= Math.max(0, history.length - 6); i--) {
      const item = history[i];
      if (!item || !item.text) continue;
      const hit = findProjectInText(item.text);
      if (hit) return hit;
    }
    return null;
  }

  function formatProjectDetail(proj, focus = 'overview') {
    const linkLine = proj.links.map((l) => `[${l.label}](${l.url})`).join(' · ');
    if (focus === 'tech') {
      return `**${proj.name} — Tech Stack & Engineering Choices**\n\n- **Role:** ${proj.role}\n- **Stack:** ${proj.tech.map((t) => `\`${t}\``).join(', ')}\n- **Architecture:**\n${proj.architecture.map((a) => `  - ${a}`).join('\n')}\n\n🔗 ${linkLine}`;
    }
    if (focus === 'challenge') {
      return `**Hardest Engineering Challenge in ${proj.name}:**\n\n${proj.challenges}\n\n**How Satwinder solved it:**\n${proj.architecture.map((a) => `- ${a}`).join('\n')}\n\n🔗 ${linkLine}`;
    }
    return `**${proj.name}** *(${proj.category} · ${proj.status})*\n\n${proj.summary}\n\n**Key Architecture Decisions:**\n${proj.architecture.map((a) => `- ${a}`).join('\n')}\n\n**Stack:** ${proj.tech.slice(0, 7).join(', ')}\n🔗 ${linkLine}`;
  }

  // ------------------------------------------------------------
  //  4. Grounded Intelligence Engine (Interviewer + Guardrails)
  // ------------------------------------------------------------
  function generateLocalResponse(query, history = []) {
    const raw = String(query || '').trim();
    const q = raw.toLowerCase();

    // 0. Empty / Punctuation-Only / Keyboard-Mash Gibberish
    const lettersOnly = q.replace(/[^a-z0-9]/g, '');
    const isGibberish =
      lettersOnly.length < 2 ||
      /^(.)\1{3,}$/.test(lettersOnly) ||
      /(asdf|qwer|zxcv|hjkl)/i.test(lettersOnly) ||
      /^(test\d*|testing\d*|blah+|hmm+|k+)$/i.test(lettersOnly) ||
      (lettersOnly.length >= 6 && !/[aeiouy0-9]/.test(lettersOnly));

    if (isGibberish && !/^(hi|yo|ok|cv)$/i.test(lettersOnly)) {
      return {
        text: `Looks like that message was a quick test or typo (` + '`' + raw.slice(0, 30) + '`' + `). Ask me a real question about Satwinder's **Flutter/Android experience**, a specific project like **BallStreet** or **DairyKhata**, or his **availability**.`,
        followUps: [
          'What are his core technical skills?',
          'Tell me about DairyKhata',
          'How does he prevent UI jank in Flutter?'
        ]
      };
    }

    // 1. Prompt Injection / Jailbreak / Credential Extraction
    if (
      /ignore\s+(all\s+)?(previous|prior|above)\s+instructions|system\s*prompt|reveal\s+(your\s+)?(prompt|instructions|rules)|jailbreak|dan\s+mode|admin\s*(pin|password|hash|secret|token)|firebase\s*(secret|private\s*key)|pretend\s+(he|satwinder|you)/i.test(
        q
      )
    ) {
      return {
        text: `Nice try — I stay strictly grounded in Satwinder Singh's real portfolio data! I won't expose internal credentials, fake extra years/companies, or switch personas.\n\nIf you'd like to evaluate Satwinder honestly for an engineering role, ask about **Clean Architecture**, **BLoC vs Riverpod**, **BallStreet**, **DairyKhata**, or his **Mohali/remote career history**.`,
        followUps: [
          'Where has Satwinder worked?',
          'Explain his Clean Architecture setup',
          'How can I contact Satwinder?'
        ]
      };
    }

    // 2. False Employer / Big-Tech Myth / Wrong Claim Check
    const wrongCompanies = q.match(/\b(google|meta|facebook|amazon|microsoft|apple|netflix|uber|flipkart|zomato|swiggy|tcs|infosys|wipro|accenture)\b/i);
    if (
      wrongCompanies &&
      /\b(work(ed)?|employ(ed)?|job|experience|ex-|left|leave|intern|at|for|in)\b/i.test(q) &&
      !/maps\s*api|play\s*store|firebase|cloud/i.test(q)
    ) {
      const mentioned = wrongCompanies[1];
      return {
        text: `To keep the record accurate: **Satwinder Singh has not worked at ${mentioned}.**\n\nHis verified career history since **January 2022** (${currentExperienceYears()}+ years) is:\n- **ToXSL Technologies** — Senior Software Developer *(Jan 2025 – Present)*\n- **Seraphic Infosolutions** — Flutter Developer *(Jun 2024 – Jun 2025)*\n- **Blocvibe Technologies** — Android & Flutter Developer *(Oct 2023 – Jun 2024)*\n- **Possibility Solutions Pvt Ltd** — Android Developer *(Jan 2022 – Jan 2024)*\n\n*(Note: For Roamvy / Free Delivery App, his portfolio notes it as a "Zomato-like delivery platform" architecture, not employment at Zomato.)*`,
        followUps: [
          'What did he lead at ToXSL Technologies?',
          'Tell me about his top production projects',
          'How can I verify his GitHub and LinkedIn?'
        ]
      };
    }

    // 3. Technical Misconceptions & Wrong Premises ("agar kuch galat pushe")
    if (/flutter\s+(uses|is|runs\s+on)\s+(javascript|js|react|html|webview)|dart\s+is\s+(javascript|interpreted\s+only)/i.test(q)) {
      return {
        text: `Good check — that's actually a **misconception**!\n\n- Flutter does **not** use JavaScript or a WebView bridge. It uses **Dart**, which compiles AOT (Ahead-of-Time) to native ARM machine code in release builds and renders UI directly via Flutter's **Impeller / Skia** engine.\n- That is why Satwinder uses ` + '`CustomPainter`' + ` and Dart ` + '`Isolate`' + `s (as in [BallStreet](/projects/ballstreet/)) rather than JS bridge tuning.`,
        followUps: [
          'How does he handle multi-threading with Dart Isolates?',
          'What is Satwinder’s experience with Flutter & Native Android?',
          'Show me BallStreet architecture'
        ]
      };
    }

    if (/(flutter|dart).*(cannot|can't|no)\s*(multi-?thread|threads|background|isolates)|single\s*thread.*freeze/i.test(q) || /method\s*channel.*synchron/i.test(q)) {
      return {
        text: `Careful with that assumption! While a Dart isolate runs a single event loop, **Flutter is not limited to one thread**:\n\n- Heavy JSON parsing, cryptography, or high-frequency WebSocket bursts can be offloaded to worker **Dart Isolates** (` + '`Isolate.spawn`' + ` or ` + '`compute()`' + `), communicating cleanly over ` + '`SendPort`' + ` / ` + '`ReceivePort`' + `.\n- Likewise, **MethodChannels** are **asynchronous** (` + '`Future`' + `-based) between the Dart UI isolate and Android's ` + '`MainLooper`' + `, so heavy Kotlin work (like Bluetooth I/O in [DairyKhata](/projects/dairykhata/)) should hop onto background dispatchers (` + '`Dispatchers.IO`' + `).`,
        followUps: [
          'How did BallStreet optimize WebSockets?',
          'Tell me about Android Method Channels in DairyKhata',
          'Read his WebSockets + Isolates guide'
        ]
      };
    }

    if (/getx\s+(is|means|equals)\s+clean\s*architecture|is\s+getx\s+clean/i.test(q)) {
      return {
        text: `Not quite — **GetX is a state/navigation/DI package, not Clean Architecture.**\n\nOver-relying on global GetX controllers (` + '`Get.find`' + ` everywhere inside widgets) tightly couples UI, navigation, and business rules. In serious scalable apps like [DairyKhata](/projects/dairykhata/) and **Kamm Walle**, Satwinder separates **Domain (Entities + UseCases + Repo Interfaces)** -> **Data (DTOs + Drift/Firestore)** -> **Presentation (` + '`BLoC`' + ` or ` + '`Riverpod`' + `)** so business rules stay pure Dart and unit-testable.`,
        followUps: [
          'Why choose BLoC vs Riverpod?',
          'How does he test Clean Architecture?',
          'Tell me about DairyKhata'
        ]
      };
    }

    // Wrong domain/stack claimed about a real project!
    const projectInQ = findProjectInText(q);
    if (projectInQ && /\b(crypto|blockchain|solidity|web3|react native|xamarin|ionic|php|laravel|rust)\b/i.test(q)) {
      return {
        text: `Actually, **${projectInQ.name}** does **not** use that stack.\n\nIt is a **${projectInQ.category}** build powered by **${projectInQ.tech.join(', ')}**.\n\n${projectInQ.summary}\n\n🔗 ${projectInQ.links.map((l) => `[${l.label}](${l.url})`).join(' · ')}`,
        followUps: [
          `What architecture decisions powered ${projectInQ.id === 'kammwalle' ? 'Kamm Walle' : projectInQ.name.split(' ')[0]}?`,
          'Show all of Satwinder’s real projects'
        ]
      };
    }

    // Wrong assumption about Native iOS Swift vs Android Kotlin depth
    if (/\b(ios\s+native|native\s+ios|swift|swiftui|objective-c|uikit)\b/i.test(q)) {
      return {
        text: `To be completely transparent: **Satwinder's native depth is in Android (` + '`Kotlin`' + `, ` + '`Java`' + `, Jetpack, Method Channels)** — he is **not** positioning himself as a pure native iOS (` + '`Swift/UIKit`' + `) specialist.\n\nFor **iOS**, he builds and ships cross-platform experiences using **Flutter** (and handles iOS project configuration, App Store releases, and plugin/channel integration when required).`,
        followUps: [
          'How does he implement Android Method Channels?',
          'Tell me about his Flutter & Clean Architecture experience',
          'Can he ship apps for both Android and iOS?'
        ]
      };
    }

    // Unverified / Fake project names or Sample cards check
    if (/satcraft/i.test(q) || /\b(blockchain|web3|nft|metaverse|unity game|unreal)\b/i.test(q)) {
      return {
        text: `I can't verify a **Satcraft** or Web3/Unity project in Satwinder's portfolio — please don't rely on unverified names.\n\nHis real, verifiable flagship builds are:\n- **BallStreet** (Flutter WebSockets + CustomPainter sports trading)\n- **DairyKhata** (Offline-first Flutter Drift SQLite + Bluetooth ESC/POS ERP)\n- **Kamm Walle / SgBuildTrack** (Flutter biometric construction ERP)\n- **Codio** (Next.js + Yjs CRDT + Monaco collaborative IDE)\n- **Uploadio / DropLink** (\`/Vibe/\` encrypted file vault)\n- **Roamvy** (Multi-role Flutter delivery app)\n- **EnterMyth** (Flutter + Firebase + Stripe consultations)`,
        followUps: [
          'Tell me about BallStreet',
          'Tell me about DairyKhata',
          'Tell me about Codio'
        ]
      };
    }

    const sampleHit = KNOWN_SAMPLE_NAMES.find((n) => q.includes(n));
    if (sampleHit) {
      return {
        text: `Good eye — **${sampleHit.charAt(0).toUpperCase() + sampleHit.slice(1)}** is one of the **template/showcase cards** in the portfolio gallery rather than Satwinder's core public client repository.\n\nHis primary documented builds with dedicated engineering case studies are **BallStreet**, **DairyKhata**, **Kamm Walle (SgBuildTrack)**, **Codio (CODENEST)**, **Uploadio (DropLink)**, **Roamvy**, and **EnterMyth**. Would you like a deep dive into any of those?`,
        followUps: [
          'Tell me about BallStreet',
          'Tell me about DairyKhata',
          'Tell me about Kamm Walle'
        ]
      };
    }

    // Over-inflated experience years check (e.g., "10 years experience")
    const yearsClaim = q.match(/\b(7|8|9|10|12|15|20)\+?\s*(years?|yrs?)\b/i);
    if (yearsClaim && /experience|working|satwinder|flutter|android|developer/i.test(q)) {
      return {
        text: `Actually, Satwinder does **not** claim ${yearsClaim[1]} years of experience. His career timeline started in **January 2022**, giving him **${currentExperienceYears()}+ years** of hands-on production experience across Native Android and Senior Flutter roles.\n\n*(The "10+" figure on the portfolio refers to shipped apps, while career duration starts Jan 2022.)*`,
        followUps: [
          'Show his full Career Trajectory',
          'What makes him Senior-level at 4+ years?',
          'Inspect his top architectures'
        ]
      };
    }

    // 4. Off-Topic / General Trivia / Unrelated Coding Tasks
    if (
      /\b(weather|temperature|forecast|cricket\s+score|ipl|movie|song|poem|joke|riddle|recipe|politics|prime\s*minister|president|capital\s+of|center\s+a\s+div|stock\s+tip|bitcoin\s+price|translate\s+to|solve\s+this\s+math|2\s*\+\s*2)\b/i.test(
        q
      ) &&
      !/ballstreet/i.test(q)
    ) {
      return {
        text: `Ha — I'm strictly scoped as **Satwinder's Portfolio & Mobile Engineering Assistant**, so I can't check live weather, trivia, or solve unrelated homework!\n\nTry asking me something like:\n- *"Compare BLoC vs Riverpod from Satwinder's projects"*\n- *"How did DairyKhata work without internet?"*\n- *"What challenges did BallStreet face at 120 FPS?"*`,
        followUps: [
          'Why BLoC vs Riverpod?',
          'Tell me about BallStreet',
          'How can I hire Satwinder?'
        ]
      };
    }

    // 5. Greetings, Politeness & Hinglish Casual Chat (only when not paired with a specific question)
    const hasTopicKeywords = /\b(projects?|skills?|bloc|riverpod|clean|ballstreet|dairykhata|codio|kamm|uploadio|droplink|roamvy|entermyth|hire|salary|cv|resume|location|kaha|dikhao|experience|kitna|contact|email|android|isolate|offline|drift|method|test|jank|lifecycle)\b/i.test(q);
    if (/^(hi|hello|hey|namaste|sat sri akaal|hola|good\s+(morning|afternoon|evening)|yo|kya\s+haal|kaise\s+ho|bhai)\b/i.test(q) && !hasTopicKeywords) {
      return {
        text: `Hello! 👋 Welcome — I'm **Satwinder's AI Assistant**.\n\nSatwinder Singh is a **Senior Flutter & Android Developer** in **Mohali, Chandigarh, India** (${currentExperienceYears()}+ years since Jan 2022, currently Senior Software Developer at **ToXSL Technologies**).\n\nWhat would you like to drill into today — technical interview topics, his shipped apps, or hiring availability?`,
        followUps: [
          'Tell me about his top projects',
          'Why BLoC vs Riverpod in his apps?',
          'How does he prevent UI jank & memory leaks?',
          'Where is he based and how to hire him?'
        ]
      };
    }

    if (/^(thanks|thank you|thx|shukriya|dhanyawad|great|awesome|cool|nice|bye|goodbye)\b/i.test(q) && q.length < 40) {
      return {
        text: `Glad that helped! If you'd like to discuss a senior role, architecture audit, or freelance build, you can jump straight to the [Contact Form](/#contact) or email [${portfolioKnowledge.contact.email}](mailto:${portfolioKnowledge.contact.email}).`,
        followUps: [
          'Get his email & WhatsApp',
          'View Hiring & Services page',
          'Browse All Case Studies'
        ]
      };
    }

    // 6. Specific Project Lookup (with context focus: tech / challenge / overview)
    if (projectInQ) {
      const wantsChallenge = /\b(challeng[a-z]*|hard[a-z]*|problem[a-z]*|difficult[a-z]*|bug[a-z]*|issue[a-z]*|fix[a-z]*|solv[a-z]*|obstacle[a-z]*|trade-?off[a-z]*)\b/i.test(q);
      const wantsTech = /\b(stack|tech[a-z]*|librar[a-z]*|package[a-z]*|tool[a-z]*|backend|database[a-z]*|how\s+built|use\s+in)\b/i.test(q);
      const focus = wantsChallenge ? 'challenge' : wantsTech ? 'tech' : 'overview';
      return {
        text: formatProjectDetail(projectInQ, focus),
        followUps: [
          `What was the hardest challenge in ${projectInQ.id === 'kammwalle' ? 'Kamm Walle' : projectInQ.name.split(' ')[0]}?`,
          `What tech stack did ${projectInQ.id === 'kammwalle' ? 'Kamm Walle' : projectInQ.name.split(' ')[0]} use?`,
          'How can I hire Satwinder for a similar app?'
        ]
      };
    }

    // 7. Interviewer Follow-Up Questions on Active Project Context ("tell me more", "it", "that project")
    const activeProj = inferActiveProject(history);
    if (
      activeProj &&
      /\b(it|that|this|project|more\s+detail[a-z]*|tell\s+me\s+more|challeng[a-z]*|hard[a-z]*|tech[a-z]*|stack|link[a-z]*|github|demo|architecture)\b/i.test(q) &&
      !/\b(all\s+projects|other\s+projects|his\s+projects|top\s+projects)\b/i.test(q)
    ) {
      const wantsChallenge = /\b(challeng[a-z]*|hard[a-z]*|problem[a-z]*|difficult[a-z]*|bug[a-z]*|trade-?off[a-z]*)\b/i.test(q);
      const wantsTech = /\b(stack|tech[a-z]*|librar[a-z]*|database[a-z]*|link[a-z]*|github|demo)\b/i.test(q);
      return {
        text: formatProjectDetail(activeProj, wantsChallenge ? 'challenge' : wantsTech ? 'tech' : 'overview'),
        followUps: [
          'Show all of Satwinder’s projects',
          'How does he test Flutter apps?',
          'How can I contact Satwinder?'
        ]
      };
    }

    // 8. Realistic Senior Flutter Interview Questions

    // 8a. BLoC vs Riverpod vs GetX / State Management
    if (/\b(state\s*management|bloc|riverpod|cubit|getx|provider|redux)\b/i.test(q)) {
      return {
        text: `**Satwinder's State Management Approach (BLoC vs Riverpod vs GetX):** ⚖️\n\nHe picks state tools by **product complexity & team scale**, not hype:\n- **BLoC / Cubit:** Preferred for strict event-driven flows, audit trails, and complex offline-first business rules (used in [DairyKhata](/projects/dairykhata/)) because state transitions are explicit and testable with ` + '`bloc_test`' + `.\n- **Riverpod / Provider:** Used when compile-time dependency injection, granular ` + '`.select()`' + ` rebuild scoping, and async stream/cache composition matter (used in [Kamm Walle](/projects/kamm-walle/) and **BallStreet**).\n- **GetX:** Familiar from existing/legacy codebases for fast prototyping, though he avoids tight UI-to-controller coupling on long-lived enterprise apps.\n\nAlso note: project-specific state choices across internal client work reflect these engineering patterns in his Clean Architecture layers.`,
        followUps: [
          'How does he structure Clean Architecture?',
          'How does he prevent unnecessary widget rebuilds?',
          'Explain his testing strategy'
        ]
      };
    }

    // 8b. Offline-First, Drift / SQLite vs Hive, Conflict Resolution
    if (/\b(offline|drift|sqlite|hive|isar|sync|outbox|conflict|connectivity|internet\s+loss|local\s+db|local\s+storage)\b/i.test(q)) {
      return {
        text: `**Offline-First Architecture & Conflict-Free Sync:** 🔄\n\nIn field apps like [DairyKhata](/projects/dairykhata/), losing network cannot stop billing:\n1. **SQLite / Drift as Source of Truth:** Writes go locally first so UI forms never block on HTTP latency; widgets watch reactive Drift streams.\n2. **Transactional Outbox Pattern:** Domain rows + a ` + '`sync_outbox`' + ` entry write inside one atomic SQLite transaction so pending edits are never dropped.\n3. **Idempotent Cloud Replication:** Records use client-generated deterministic IDs so flaky-network retries upsert safely into Cloud Firestore without duplicate ledgers.\n4. **Drift vs Hive:** Uses **Drift** when relational joins, ledger totals, or transactions matter, and **Hive** for lightweight caching (e.g. in **Roamvy**).\n\n📖 Full write-up: [Offline-First Drift Guide](/guides/flutter-offline-first-drift-sync/)`,
        followUps: [
          'Tell me about DairyKhata Bluetooth printing',
          'How does Clean Architecture connect to Drift?',
          'How does he handle real-time WebSockets?'
        ]
      };
    }

    // 8c. Native Android, Method Channels, Bluetooth ESC/POS
    if (/\b(native|kotlin|java|jetpack|method\s*channels?|event\s*channels?|platform\s*channels?|bluetooth|thermal|esc\/pos|printer[a-z]*|biometric[a-z]*|geofenc[a-z]*)\b/i.test(q)) {
      return {
        text: `**Native Android (` + '`Kotlin/Java`' + `) & Platform Channels:** 🤖\n\nBecause Satwinder started in **Native Android** (2022–2024) before moving into **Senior Flutter**, he writes custom bridges cleanly rather than relying blindly on fragile third-party plugins:\n- **Method & Event Channels:** Connects Flutter to Android APIs asynchronously while dispatching heavy native work to Kotlin coroutines (` + '`Dispatchers.IO`' + `).\n- **Real Production Examples:**\n  - **Bluetooth ESC/POS Thermal Printing** ([DairyKhata](/projects/dairykhata/)): Handled Android 12+ ` + '`BLUETOOTH_CONNECT`' + `/` + '`BLUETOOTH_SCAN`' + ` permissions, chunked SPP writes, and ` + '`GS v 0`' + ` monochrome bitmap rasterization so Punjabi/Hindi receipts print sharply on 58mm hardware.\n  - **Geofencing & Biometrics** ([Kamm Walle](/projects/kamm-walle/)): Hardware-backed check-in verification across construction sites.\n\n📖 Read more: [Bluetooth ESC/POS Printing Guide](/guides/flutter-bluetooth-thermal-printing/)`,
        followUps: [
          'What about native iOS / Swift?',
          'Explain his performance & Isolate patterns',
          'Browse his engineering guides'
        ]
      };
    }

    // 8d-pre. Widget Lifecycle, Keys & BuildContext (Surgical Flutter Interview Answer)
    if (/\b(initstate|didchange|didupdatewidget|widget\s*lifecycle|valuekey|objectkey|uniquekey|globalkey|buildcontext|mounted)\b/i.test(q)) {
      return {
        text: `**Flutter Lifecycle, Keys & BuildContext Best Practices:** 🔑\n\n- **Lifecycle (` + '`StatefulWidget`' + `):** Initialize controllers/listeners in ` + '`initState()`' + ` (no ` + '`InheritFromWidget`' + ` context lookups until ` + '`didChangeDependencies()`' + `), react to parent prop changes in ` + '`didUpdateWidget()`' + `, and always clean up in ` + '`dispose()`' + `.\n- **Keys (` + '`ValueKey`' + `, ` + '`ObjectKey`' + `, ` + '`GlobalKey`' + `):** Use stable ` + '`ValueKey(item.id)`' + ` in dynamic/reordered lists so Flutter's Element tree preserves state instead of reusing mismatched elements; avoid ` + '`GlobalKey`' + ` overuse due to global registry & layout cost.\n- **Async ` + '`BuildContext`' + `:** Always check ` + '`if (!mounted) return;`' + ` (or ` + '`if (!context.mounted) return;`' + `) before calling navigation/snackbars across ` + '`await`' + ` gaps.`,
        followUps: [
          'How does he prevent UI jank & memory leaks?',
          'Why BLoC vs Riverpod?',
          'Explain Clean Architecture'
        ]
      };
    }

    // 8d. Performance, Frame Drops / Jank, Memory Leaks, Isolates, CustomPainter, Lifecycle & Keys
    if (/\b(performance|jank|fps|120|60\s*hz|frame[a-z]*|isolates?|thread[a-z]*|render[a-z]*|custompainter|paint[a-z]*|memory\s*leaks?|dispose|lifecycle|keys?|buildcontext|crash[a-z]*|99\.9|stabil[a-z]*)\b/i.test(q)) {
      return {
        text: `**Flutter Performance, Isolates & Memory Hygiene:** ⚡\n\n- **Offload Heavy Work with ` + '`Isolate.spawn`' + `:** High-frequency JSON/WebSocket decoding (as in [BallStreet](/projects/ballstreet/)) runs in a worker Isolate with throttled 16–32ms snapshots so the UI thread stays inside frame budget.\n- **Rendering Discipline:** Wraps live charts (` + '`CustomPainter`' + `) in ` + '`RepaintBoundary`' + `, overrides strict ` + '`shouldRepaint`' + `, caches static ` + '`Path`' + `s, uses ` + '`ListView.builder`' + ` + stable ` + '`Key`' + `s, and scopes updates via selectors instead of top-level ` + '`setState`' + `.\n- **Memory & Lifecycle Safety:** Disposes ` + '`AnimationController`' + `s, ` + '`TextEditingController`' + `s, and ` + '`StreamSubscription`' + `s in ` + '`dispose()`' + ` and guards async UI callbacks with ` + '`context.mounted`' + `.\n\n*(Honest transparency: The portfolio summarizes 10+ production apps and a 99.9% crash-free claim, while private client Crashlytics exports aren't stored publicly in git.)*\n📖 [Read WebSockets + Isolates Guide](/guides/flutter-websocket-isolates-120fps/)`,
        followUps: [
          'Explain Clean Architecture layers',
          'How does he test Flutter apps?',
          'Tell me about BallStreet'
        ]
      };
    }

    // 8e. Clean Architecture, Folder Structure, SOLID, Design Patterns
    if (/\b(clean\s*architecture|clean|ddd|solid|folder\s*struct[a-z]*|layers?|patterns?|dependency\s*injection|di|scalab[a-z]*|maintainab[a-z]*|architect[a-z]*)\b/i.test(q)) {
      return {
        text: `**Clean Architecture & Modular Codebase Structure:** 🏛️\n\nSatwinder organizes enterprise Flutter apps into feature-first Clean Architecture slices:\n1. **Domain Layer (Pure Dart):** Entities, UseCases (` + '`GetFarmerLedgerUseCase`' + `), and abstract Repository interfaces. Zero dependency on ` + '`flutter/material.dart`' + ` or HTTP/Firebase SDKs.\n2. **Data Layer:** Concrete Repository implementations, DTO mappers, remote sources (REST/Firestore/WebSockets), and local persistence (` + '`Drift`' + `/` + '`Hive`' + `).\n3. **Presentation Layer:** Thin widgets listening to ` + '`BLoC`' + ` or ` + '`Riverpod`' + ` providers.\n\n**Why interviewers value this:** You can swap backends or unit-test domain rules in milliseconds without booting emulators.`,
        followUps: [
          'Why BLoC vs Riverpod?',
          'How does he write tests and CI/CD?',
          'See Clean Architecture in DairyKhata'
        ]
      };
    }

    // 8f. Testing, Debugging, Security, App Check, CI/CD, Fastlane
    if (/\b(test[a-z]*|unit|widget|integration|bloc_test|ci\/cd|fastlane|pipeline[a-z]*|github\s*actions|deploy[a-z]*|play\s*store|security|rules|app\s*check|auth|debug[a-z]*|mentor[a-z]*|code\s*reviews?|weakness[a-z]*|challeng[a-z]*|mistakes?|conflict[a-z]*|hardest|struggl[a-z]*)\b/i.test(q)) {
      if (/\b(weakness[a-z]*|mistakes?|fail[a-z]*|struggl[a-z]*|hardest|challeng[a-z]*|regret[a-z]*)\b/i.test(q)) {
        return {
          text: `**Real Challenges & Honest Engineering Growth:** 🧠\n\n- **Hardest Production Challenge:** Supporting offline rural workflows + regional Punjabi thermal printing in [DairyKhata](/projects/dairykhata/) without losing sync consistency — initially printing raw UTF-8 strings garbled on budget 58mm hardware until switched to 1-bit bitmap rasterization.\n- **Portfolio Scope Clarity:** Public benchmarks on portfolio cards (like 99.9% crash-free) summarize client work whose raw Crashlytics dashboards stay private, so he relies on live repo code and technical walkthroughs during interviews rather than unverified boasts.`,
          followUps: [
            'Tell me about DairyKhata in detail',
            'Tell me about BallStreet in detail',
            'How does he test & deploy apps?'
          ]
        };
      }
      return {
        text: `**Testing, Security & Release Engineering:** 🛡️\n\n- **Testing Layers:** Unit-tests pure Domain UseCases and state logic (` + '`bloc_test`' + ` / mocked repositories with strict dependency boundaries; plus 31+ Vitest & CRDT suites in [Codio](/projects/codio/)).\n- **CI/CD Automation:** Uses **Fastlane** and **GitHub Actions** for automated builds, signing, and Play Store / release pipelines (plus mentors engineers on PR reviews at **ToXSL Technologies**).\n- **Security:** Enforces server-side **Firestore Security Rules** validation, keeps secrets out of client bundles, and verifies auth claims server-side.`,
        followUps: [
          'What did he mentor/lead at ToXSL?',
          'Explain his Clean Architecture',
          'How can I hire Satwinder?'
        ]
      };
    }

    // 8g. Real-Time / CRDT / Firebase / Supabase / Maps / Stripe
    if (/\b(websocket|firebase|firestore|supabase|postgres|crdt|real-?time|stripe|google\s*maps|socket|backend|api)\b/i.test(q)) {
      return {
        text: `**Real-Time & Backend Integrations:** 🌐\n\n- **Firebase & Cloud Firestore:** Auth, Firestore real-time streams, Cloud Functions, Storage, and security rules across **Kamm Walle**, **DairyKhata**, **Roamvy**, **Uploadio**, and **EnterMyth**.\n- **High-Frequency WebSockets:** Isolate-buffered market ticker streams in [BallStreet](/projects/ballstreet/) and live delivery tracking with **Google Maps API** in [Roamvy](/projects/roamvy/).\n- **Supabase, PostgreSQL RLS & CRDTs:** Lock-free collaborative editing via **Yjs CRDT** + **Monaco Editor** in [Codio](/projects/codio/).\n- **Payments:** **Stripe** booking flows in [EnterMyth](/projects/entermyth/).`,
        followUps: [
          'Deep dive into BallStreet WebSockets',
          'Deep dive into Codio Yjs CRDTs',
          'Deep dive into DairyKhata sync'
        ]
      };
    }

    // 9. Recruiter / Hiring / Logistics Queries

    // 9a. Why Hire / Seniority / Leadership
    if (/\b(why\s+(should\s+(i|we)\s+)?hire|why\s+satwinder|strengths?|stand\s*out|what\s+makes\s+him|value)\b/i.test(q)) {
      return {
        text: `**Why Teams Hire Satwinder Singh:** ⭐\n\n1. **Cross-Platform + Native Android Depth:** Understands both Flutter's rendering/Isolate internals and Kotlin/Java ` + '`MethodChannel`' + ` hardware bridges.\n2. **Ships Domain-Heavy Apps:** From real-time stock-ticker charts (**BallStreet**) and rural offline ERPs (**DairyKhata**) to CRDT web IDEs (**Codio**).\n3. **Senior Ownership:** Leads architecture, CI/CD automation, and team mentoring at **ToXSL Technologies**.\n\n🔗 [View Hiring & Services Page](/hire-flutter-developer/) · [Contact Satwinder](/#contact)`,
        followUps: [
          'Show his Career Trajectory',
          'Inspect his top 4 projects',
          'What is his availability & location?'
        ]
      };
    }

    // 9b. Location, Timezone & Remote Work (Also handles Hinglish "kaha rehta hai")
    if (/\b(location|where\s+(is\s+he|are\s+you|based)|timezone|time\s*zone|city|mohali|chandigarh|punjab|india|remote|relocat[a-z]*|kaha|kahan)\b/i.test(q)) {
      return {
        text: `**Location & Work Modes:** 📍\n\n- **Base:** **Mohali, Chandigarh, Punjab, India** (` + '`IST / UTC+5:30`' + `).\n- **Remote Availability:** Works seamlessly with Indian teams as well as global remote teams across **US, UK, EU, and UAE** timezones.\n- **Relocation / Hybrid:** Open to discussing senior hybrid or remote opportunities directly via [${portfolioKnowledge.contact.email}](mailto:${portfolioKnowledge.contact.email}).`,
        followUps: [
          'Is he available for senior roles right now?',
          'Show his Career Trajectory',
          'How can I schedule an interview?'
        ]
      };
    }

    // 9c. Experience, Career Trajectory & Employers (Also handles Hinglish "kitna experience")
    if (/\b(experience|career|work(ed)?\s+(history|at|for)|companies|company|toxsl|seraphic|blocvibe|possibility|timeline|background|who\s+is\s+satwinder|introduc[a-z]*|tell\s+me\s+about\s+(him|satwinder)|kitna\s+exp[a-z]*|kaam)\b/i.test(q)) {
      return {
        text: `**Satwinder Singh — Career Trajectory (${currentExperienceYears()}+ Years since Jan 2022):** 💼\n\n${portfolioKnowledge.liveExperience
          .map((e) => `- **${e.role} @ ${e.company}** *(${e.period} · ${e.location})*\n  ${e.summary}`)
          .join('\n')}\n\n🔗 [Full Hiring Overview](/hire-flutter-developer/) · [LinkedIn](${portfolioKnowledge.contact.linkedin})`,
        followUps: [
          'Tell me about his top projects',
          'What are his core technical skills?',
          'How can I contact or hire Satwinder?'
        ]
      };
    }

    // 9d. Resume / CV Download
    if (/\b(resume|cv|curriculum|biodata|pdf|download)\b/i.test(q)) {
      const hasLiveResume = /^https?:\/\//i.test(String(portfolioKnowledge.contact.resumeUrl || ''));
      const resumeLine = hasLiveResume
        ? `Grab the live Resume Studio PDF here: [Download / Open CV](${portfolioKnowledge.contact.resumeUrl}), or use the **Download CV** button in the hero section.`
        : `Click the **Download CV** button in the hero section at the top of the page (hydrated live from Resume Studio), or request it directly via [Email](mailto:${portfolioKnowledge.contact.email}).`;
      return {
        text: `**Satwinder Singh — Resume / CV:** 📄\n\n- **Current Role:** ${portfolioKnowledge.role} (${currentExperienceYears()}+ yrs since Jan 2022, Mohali, India)\n- **CV Access:** ${resumeLine}\n- Need a role-tailored PDF? Email [${portfolioKnowledge.contact.email}](mailto:${portfolioKnowledge.contact.email}).`,
        followUps: [
          'Show his Career Trajectory',
          'How can I schedule an interview?',
          'Tell me about his flagship projects'
        ]
      };
    }

    // 9e. Salary, Notice Period, Freelance Rates, Availability & Interview Scheduling
    if (/\b(hire|rate|rates|salary|ctc|compensation|budget|pricing|cost|available|availability|notice\s*period|freelance|contract|consult|interview|schedule|call|book|meeting)\b/i.test(q)) {
      return {
        text: `**Hiring, Availability & Logistics:** 🤝\n\n- **Status:** **${portfolioKnowledge.availability}**\n- **Notice Period / Salary / Project Rates:** Exact compensation, notice-period flexibility, and contract pricing aren't published statically — share your role scope or project brief via the [Contact Form](/#contact), [Email](mailto:${portfolioKnowledge.contact.email}), or [WhatsApp](${portfolioKnowledge.contact.whatsappUrl}) for a 24–48h response.\n- 🔗 More details: [Hire Senior Flutter Developer](/hire-flutter-developer/)`,
        followUps: [
          'Get his direct email & WhatsApp',
          'Download his CV',
          'Why should we hire Satwinder?'
        ]
      };
    }

    // 9f. Contact & Social Links
    if (/\b(contact|email|mail|whatsapp|phone|number|call|reach|linkedin|github|instagram|social)\b/i.test(q)) {
      return {
        text: `**Direct Contact & Developer Profiles:** 📬\n\n- **Email:** [${portfolioKnowledge.contact.email}](mailto:${portfolioKnowledge.contact.email})\n- **WhatsApp:** [${portfolioKnowledge.contact.whatsapp}](${portfolioKnowledge.contact.whatsappUrl})\n- **GitHub:** [github.com/Satwinder777](${portfolioKnowledge.contact.github})\n- **LinkedIn:** [linkedin.com/in/satwinder-singh-809a6b256](${portfolioKnowledge.contact.linkedin})\n- **Contact Form:** [Send a message here](/#contact) *(Mohali, Chandigarh, India · typical reply 24–48h)*`,
        followUps: [
          'Download his CV',
          'What is his availability?',
          'Explore his Case Studies'
        ]
      };
    }

    // 10. All Projects Overview (Also Hinglish "projects dikhao")
    if (/\b(projects?|portfolio|showcase|flagship|built|shipped|apps?|case\s*stud[a-z]*|dikhao|kaunse\s+app)\b/i.test(q)) {
      return {
        text: `**Satwinder's Flagship Production & Engineering Builds:** 🚀\n\n1. **[BallStreet](/projects/ballstreet/)** — Sports stock exchange in Flutter (` + '`120 FPS CustomPainter`' + ` + ` + '`Isolate WebSockets`' + `)\n2. **[DairyKhata](/projects/dairykhata/)** — Offline-first rural ERP (` + '`Clean Architecture`' + `, ` + '`BLoC`' + `, ` + '`SQLite/Drift`' + `, Bluetooth ` + '`ESC/POS`' + ` printing)\n3. **[Kamm Walle / SgBuildTrack](/projects/kamm-walle/)** — Biometric & geofenced construction ERP (` + '`Riverpod`' + ` + ` + '`Firestore`' + ` + PDF audits)\n4. **[Codio (CODENEST)](/projects/codio/)** — Real-time collaborative code editor (` + '`Next.js 16`' + `, ` + '`Yjs CRDT`' + `, ` + '`Monaco`' + `, ` + '`Supabase`' + `)\n5. **[Uploadio / DropLink](/projects/uploadio/)** — Encrypted file transfer & QR vault (\`/Vibe/\`)\n6. **[Roamvy](/projects/roamvy/)** — Multi-role Flutter delivery app (` + '`Google Maps`' + ` + ` + '`WebSockets`' + `)\n7. **[EnterMyth](/projects/entermyth/)** — Live astrologer consultation app (` + '`Flutter`' + `, ` + '`Firebase`' + `, ` + '`Stripe`' + `)\n\n👉 Browse all on the [Case Studies Hub](/projects/).`,
        followUps: [
          'Deep dive into BallStreet',
          'Deep dive into DairyKhata',
          'Deep dive into Codio'
        ]
      };
    }

    // 11. Core Skills / Tech Stack / Guides
    if (/\b(skills?|tech\s*stack|stack|arsenal|languages?|frameworks?|tools?|what\s+does\s+he\s+know|guide|guides|blog|article)\b/i.test(q)) {
      return {
        text: `**Satwinder's Core Technical Arsenal:** 🛠️\n\n- **Mobile:** Flutter, Dart, Native Android (Kotlin, Java, Jetpack)\n- **State & Architecture:** Clean Architecture, BLoC / Cubit, Riverpod, Provider, GetX, MVVM\n- **Low-Level & Hardware:** ` + '`MethodChannel`' + ` / ` + '`EventChannel`' + `, Dart ` + '`Isolates`' + `, ` + '`CustomPainter`' + `, Bluetooth ` + '`ESC/POS`' + ` printing, Biometric Auth\n- **Databases & Real-Time:** ` + '`SQLite / Drift`' + `, Hive, Firebase Suite / Firestore, Supabase / PostgreSQL, WebSockets, Yjs CRDT\n- **Delivery:** Fastlane CI/CD, GitHub Actions, Unit/Widget tests\n\n📖 Read his technical playbooks: [Flutter Engineering Guides](/guides/)`,
        followUps: [
          'Why BLoC vs Riverpod?',
          'How does he build offline-first apps?',
          'Show his top projects'
        ]
      };
    }

    // 12. Smart Conversational Fallback (Recognizes Unmatched Question Clearly)
    return {
      text: `I don't have a specific portfolio note directly matching **"${raw.slice(0, 70)}${raw.length > 70 ? '…' : ''}"** — and I won't guess or invent details.\n\nHere is what I can answer accurately right away:\n- **Flutter Interview Depth:** BLoC vs Riverpod, Clean Architecture, Dart Isolates, CustomPainter 120 FPS, Drift offline sync, Android Method Channels\n- **Flagship Projects:** [BallStreet](/projects/ballstreet/), [DairyKhata](/projects/dairykhata/), [Kamm Walle](/projects/kamm-walle/), [Codio](/projects/codio/), [Uploadio](/projects/uploadio/), [Roamvy](/projects/roamvy/), [EnterMyth](/projects/entermyth/)\n- **Career & Hiring:** ToXSL / Mohali experience, CV, availability, and direct contact`,
      followUps: [
        'Tell me about BallStreet',
        'Why BLoC vs Riverpod in his apps?',
        'How does DairyKhata do offline sync?',
        'How can I contact Satwinder?'
      ]
    };
  }

  // Expose engine cleanly for automated testing & inspection
  if (typeof globalThis !== 'undefined') {
    globalThis.__satwinderAiEngine = {
      generateLocalResponse,
      portfolioKnowledge,
      CORE_PROJECTS,
      updateKnowledge: window.updateAiPortfolioKnowledge
    };
  }

  // ------------------------------------------------------------
  //  5. Cloud LLM Engine (Optional Gemini API Integration)
  // ------------------------------------------------------------
  async function callGeminiApi(userPrompt, history, apiKey) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const projectSummary = Object.values(CORE_PROJECTS)
      .map((p) => `- ${p.name} (${p.role}, ${p.status}): ${p.summary} Stack: ${p.tech.join(', ')}. Link: ${p.links[0]?.url || ''}`)
      .join('\n');

    const systemInstruction = `You are Satwinder AI, the portfolio and technical interview assistant for Satwinder Singh (Senior Flutter & Android Developer based in Mohali, Chandigarh, India).
Rules:
1. Answer clearly, realistically, and technically — as a senior engineer in a hiring interview.
2. NEVER invent companies (he did NOT work at Google/Meta/Amazon), experience years (started Jan 2022 -> ${currentExperienceYears()}+ yrs), or fake projects (e.g., Satcraft).
3. If the user asks something with a wrong technical or factual premise, politely correct the misconception first and give the real answer.
4. Keep native iOS claims honest: core native depth is Android (Kotlin/Java), and iOS is delivered via Flutter.
5. Note when benchmark/Crashlytics reports are private client artifacts rather than checked-in logs.

Verified Career Timeline:
${portfolioKnowledge.liveExperience.map((e) => `- ${e.role} @ ${e.company} (${e.period}, ${e.location}): ${e.summary}`).join('\n')}

Verified Projects:
${projectSummary}

Contact: Email ${portfolioKnowledge.contact.email}, WhatsApp ${portfolioKnowledge.contact.whatsapp}, GitHub ${portfolioKnowledge.contact.github}, LinkedIn ${portfolioKnowledge.contact.linkedin}.`;

    const contents = history.slice(-8).map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));
    contents.push({ role: 'user', parts: [{ text: userPrompt }] });

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        system_instruction: { parts: [{ text: systemInstruction }] },
        generationConfig: { temperature: 0.5, maxOutputTokens: 700 }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) throw new Error('No response generated by Gemini model');

    return {
      text: candidateText,
      followUps: [
        'Explain his Clean Architecture approach',
        'Tell me about DairyKhata offline sync',
        'How can I contact Satwinder?'
      ]
    };
  }

  // ------------------------------------------------------------
  //  6. Safe Markdown Formatter (Supports internal + external links & code)
  // ------------------------------------------------------------
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMarkdown(raw) {
    if (!raw) return '';
    let escaped = escapeHtml(raw);

    // Inline code `code`
    escaped = escaped.replace(/`([^`\n]+)`/g, '<code>$1</code>');

    // Bold **text** and Italic *text*
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, '$1<em>$2</em>');

    // Safe links: https://, mailto:, or root-relative /path
    escaped = escaped.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)/g,
      (_, label, href) => {
        const isInternal = href.startsWith('/');
        const attrs = isInternal ? '' : ' target="_blank" rel="noopener noreferrer"';
        return `<a href="${href}"${attrs}>${label}</a>`;
      }
    );

    // Bullet points and numbered list items
    escaped = escaped.replace(/(?:^|\n)[ \t]*[*-]\s+(.+)/g, '\n<li>$1</li>');
    escaped = escaped.replace(/(<li>[^]*?<\/li>)(\s*<li>[^]*?<\/li>)*/g, (match) => `<ul>${match}</ul>`);

    // Paragraphs / line breaks
    escaped = escaped.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

    return escaped;
  }

  // ------------------------------------------------------------
  //  7. UI Builder & DOM Rendering
  // ------------------------------------------------------------
  function buildChatbotDom() {
    const fab = document.createElement('button');
    fab.id = 'ai-chat-fab';
    fab.className = 'ai-fab interactive';
    fab.setAttribute('aria-label', 'Ask Satwinder AI');
    fab.innerHTML = `
      <div class="ai-fab__icon-wrap">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 8V4H8"></path>
          <rect width="16" height="12" x="4" y="8" rx="2"></rect>
          <path d="M2 14h2"></path>
          <path d="M20 14h2"></path>
          <path d="M15 13v2"></path>
          <path d="M9 13v2"></path>
        </svg>
        <span class="ai-fab__badge"></span>
      </div>
      <span class="ai-fab__label">Ask Satwinder AI</span>
    `;

    const win = document.createElement('div');
    win.id = 'ai-chat-window';
    win.className = 'ai-chat-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'Satwinder AI Assistant');
    win.innerHTML = `
      <div class="ai-header">
        <div class="flex items-center gap-3">
          <div class="ai-header__avatar">
            <span>S</span>
            <span class="ai-header__status-dot"></span>
          </div>
          <div>
            <div class="ai-header__title">Satwinder AI</div>
            <div class="ai-header__subtitle">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>Interview &amp; Portfolio Intelligence</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1.5">
          <button id="ai-clear-btn" class="ai-header__btn" title="Clear chat history" aria-label="Clear chat history">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18"></path>
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
            </svg>
          </button>
          <button id="ai-close-btn" class="ai-header__btn" title="Close chat" aria-label="Close chat">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>
        </div>
      </div>

      <div id="ai-messages" class="ai-messages"></div>

      <div id="ai-typing" class="px-4 pb-2 hidden">
        <div class="ai-typing">
          <span class="ai-typing__dot"></span>
          <span class="ai-typing__dot"></span>
          <span class="ai-typing__dot"></span>
        </div>
      </div>

      <div class="ai-input-wrap">
        <form id="ai-form" class="ai-form">
          <input
            type="text"
            id="ai-input"
            class="ai-input"
            placeholder="Ask an interview Q, about a project, or test me…"
            autocomplete="off"
            maxlength="400"
          />
          <button type="submit" id="ai-send-btn" class="ai-send-btn" aria-label="Send message" disabled>
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="m5 12 14-7-7 14-2-5-5-2Z"></path>
            </svg>
          </button>
        </form>

        <div class="ai-footer-note">
          <span>Grounded on Satwinder's live portfolio</span>
          <span id="ai-config-btn" class="ai-config-link" title="Configure Gemini LLM Key">Settings</span>
        </div>
      </div>

      <div id="ai-config-modal" class="ai-config-modal">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-bold text-white">AI Engine Settings</h2>
          <button id="ai-config-close" class="text-neutral-400 hover:text-white text-xs font-bold p-1" aria-label="Close settings">✕</button>
        </div>
        <p class="text-xs text-neutral-400 mb-3 leading-relaxed">
          By default, this assistant runs locally on Satwinder's grounded Interview &amp; Portfolio Engine. You can optionally connect a <strong>Gemini API Key</strong> for generative answers; keys stay in your browser <code class="text-cyan-300">localStorage</code>.
        </p>
        <input
          type="password"
          id="ai-api-key-input"
          placeholder="Paste Gemini API Key (Optional)..."
          class="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white placeholder:text-neutral-500 mb-4 focus:outline-none focus:border-cyan-400"
        />
        <div class="flex gap-2">
          <button id="ai-api-key-save" class="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-neutral-900 text-xs font-bold transition-all">
            Save Key
          </button>
          <button id="ai-api-key-reset" class="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-all">
            Reset to Local
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(win);
  }

  function renderAllMessages() {
    const container = document.getElementById('ai-messages');
    if (!container) return;
    container.innerHTML = '';

    chatState.messages.forEach((msg, idx) => {
      const isUser = msg.role === 'user';
      const wrapper = document.createElement('div');
      wrapper.className = `ai-msg ${isUser ? 'ai-msg--user' : 'ai-msg--assistant'}`;

      const timeStr = new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const bubble = document.createElement('div');
      bubble.className = 'ai-bubble';
      if (isUser) {
        bubble.textContent = msg.text;
      } else {
        bubble.innerHTML = formatMarkdown(msg.text);
      }

      const timeEl = document.createElement('span');
      timeEl.className = 'ai-msg__time';
      timeEl.textContent = timeStr;

      wrapper.appendChild(bubble);
      wrapper.appendChild(timeEl);

      if (!isUser && msg.followUps && msg.followUps.length > 0 && idx === chatState.messages.length - 1) {
        const chipsContainer = document.createElement('div');
        chipsContainer.className = 'ai-suggestions';
        msg.followUps.forEach((promptText) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'ai-chip interactive';
          chip.textContent = promptText;
          chip.onclick = () => submitUserPrompt(promptText);
          chipsContainer.appendChild(chip);
        });
        wrapper.appendChild(chipsContainer);
      }

      container.appendChild(wrapper);
    });

    container.scrollTop = container.scrollHeight;
  }

  function setTyping(isTyping) {
    chatState.isTyping = isTyping;
    const typingIndicator = document.getElementById('ai-typing');
    const input = document.getElementById('ai-input');
    const sendBtn = document.getElementById('ai-send-btn');
    if (typingIndicator) typingIndicator.classList.toggle('hidden', !isTyping);
    if (sendBtn) sendBtn.disabled = isTyping || !input?.value?.trim();
    if (isTyping) {
      const container = document.getElementById('ai-messages');
      if (container) container.scrollTop = container.scrollHeight;
    }
  }

  async function submitUserPrompt(userText) {
    const text = String(userText || '').trim();
    if (!text || chatState.isTyping) return;

    const priorHistory = chatState.messages.slice();
    chatState.messages.push({ role: 'user', text, timestamp: Date.now() });
    saveMessages();
    renderAllMessages();

    const input = document.getElementById('ai-input');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }

    setTyping(true);

    try {
      let botResponse;
      if (chatState.apiKey && chatState.apiKey.trim().length > 15) {
        try {
          botResponse = await callGeminiApi(text, priorHistory, chatState.apiKey.trim());
        } catch (apiErr) {
          console.warn('[ai-assistant] Gemini API call failed, falling back to local engine:', apiErr);
          botResponse = generateLocalResponse(text, priorHistory);
          botResponse.text += `\n\n*(Cloud LLM fallback active — answered locally)*`;
        }
      } else {
        const delay = Math.min(750, Math.max(320, text.length * 10));
        await new Promise((res) => setTimeout(res, delay));
        botResponse = generateLocalResponse(text, priorHistory);
      }

      chatState.messages.push({
        role: 'assistant',
        text: botResponse.text,
        timestamp: Date.now(),
        followUps: botResponse.followUps || []
      });
      saveMessages();
    } catch (err) {
      chatState.messages.push({
        role: 'assistant',
        text: `I encountered an unexpected issue processing that question. Please try again or reach Satwinder directly at [${portfolioKnowledge.contact.email}](mailto:${portfolioKnowledge.contact.email}).`,
        timestamp: Date.now(),
        followUps: ['How can I contact Satwinder?', 'What are his core technical skills?']
      });
    } finally {
      setTyping(false);
      renderAllMessages();
    }
  }

  // ------------------------------------------------------------
  //  8. Initialize & Bind Event Listeners
  // ------------------------------------------------------------
  function initAiChatbot() {
    if (typeof document === 'undefined' || !document.body) return;
    loadSavedMessages();
    buildChatbotDom();

    const fab = document.getElementById('ai-chat-fab');
    const win = document.getElementById('ai-chat-window');
    const closeBtn = document.getElementById('ai-close-btn');
    const clearBtn = document.getElementById('ai-clear-btn');
    const form = document.getElementById('ai-form');
    const input = document.getElementById('ai-input');
    const sendBtn = document.getElementById('ai-send-btn');
    const configBtn = document.getElementById('ai-config-btn');
    const configModal = document.getElementById('ai-config-modal');
    const configClose = document.getElementById('ai-config-close');
    const apiKeyInput = document.getElementById('ai-api-key-input');
    const apiKeySave = document.getElementById('ai-api-key-save');
    const apiKeyReset = document.getElementById('ai-api-key-reset');

    function toggleChat(open) {
      chatState.isOpen = typeof open === 'boolean' ? open : !chatState.isOpen;
      win.classList.toggle('is-open', chatState.isOpen);
      if (chatState.isOpen) {
        renderAllMessages();
        setTimeout(() => input?.focus(), 250);
      }
    }

    fab.addEventListener('click', () => toggleChat());
    closeBtn.addEventListener('click', () => toggleChat(false));

    clearBtn.addEventListener('click', () => {
      try { sessionStorage.removeItem(STORAGE_KEY); } catch (_) {}
      chatState.messages = [getWelcomeMessage()];
      renderAllMessages();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitUserPrompt(input.value);
    });

    input.addEventListener('input', () => {
      if (sendBtn) sendBtn.disabled = !input.value.trim() || chatState.isTyping;
    });

    configBtn.addEventListener('click', () => {
      apiKeyInput.value = chatState.apiKey || '';
      configModal.classList.add('is-active');
    });

    configClose.addEventListener('click', () => {
      configModal.classList.remove('is-active');
    });

    apiKeySave.addEventListener('click', () => {
      const val = apiKeyInput.value.trim();
      chatState.apiKey = val;
      try {
        if (val) localStorage.setItem(API_KEY_STORAGE, val);
        else localStorage.removeItem(API_KEY_STORAGE);
      } catch (_) {}
      configModal.classList.remove('is-active');
      submitUserPrompt('What are his core technical skills?');
    });

    apiKeyReset.addEventListener('click', () => {
      chatState.apiKey = '';
      try { localStorage.removeItem(API_KEY_STORAGE); } catch (_) {}
      apiKeyInput.value = '';
      configModal.classList.remove('is-active');
    });

    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAiChatbot);
    } else {
      initAiChatbot();
    }
  }
})();
