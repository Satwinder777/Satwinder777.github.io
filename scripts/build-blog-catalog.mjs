import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const COVERS_DIR = path.join(ROOT, "assets", "blog-covers");
fs.mkdirSync(COVERS_DIR, { recursive: true });

const PALETTES = {
  Flutter: { bg1: "#091534", bg2: "#0d2a52", accent: "#00d9ff", accent2: "#3b82f6" },
  "Clean Architecture": { bg1: "#0c1233", bg2: "#172554", accent: "#38bdf8", accent2: "#8b5cf6" },
  "State Management": { bg1: "#170e36", bg2: "#2a1659", accent: "#a78bfa", accent2: "#ec4899" },
  "Performance & Isolates": { bg1: "#071f26", bg2: "#0d3b3e", accent: "#34d399", accent2: "#00d9ff" },
  "Firebase & Backend": { bg1: "#211328", bg2: "#3b1c26", accent: "#fb923c", accent2: "#f59e0b" },
  "Android Native": { bg1: "#09211d", bg2: "#113a2d", accent: "#4ade80", accent2: "#22d3ee" },
  "Career & Insights": { bg1: "#181332", bg2: "#291d4a", accent: "#f472b6", accent2: "#8b5cf6" },
};

const escXml = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function wrapTitleLines(title, maxChars = 32) {
  const words = title.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

function makeCoverSvg(post) {
  const pal = PALETTES[post.category] || PALETTES.Flutter;
  const lines = wrapTitleLines(post.title, 30);
  const codeLines = (post.coverCode || ["// Flutter Engineering Note"]).slice(0, 4);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 675" width="1200" height="675" role="img" aria-label="${escXml(post.title)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.bg1}"/>
      <stop offset="100%" stop-color="${pal.bg2}"/>
    </linearGradient>
    <radialGradient id="glowA" cx="84%" cy="20%" r="58%">
      <stop offset="0%" stop-color="${pal.accent}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${pal.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="16%" cy="88%" r="54%">
      <stop offset="0%" stop-color="${pal.accent2}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${pal.accent2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/>
  <rect width="1200" height="675" fill="url(#grid)"/>
  <rect width="1200" height="675" fill="url(#glowA)"/>
  <rect width="1200" height="675" fill="url(#glowB)"/>

  <!-- Visual Orbit & Architecture Rings -->
  <circle cx="980" cy="220" r="215" fill="none" stroke="${pal.accent}" stroke-opacity="0.18" stroke-width="2"/>
  <circle cx="980" cy="220" r="145" fill="none" stroke="${pal.accent2}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="10 10"/>
  <circle cx="980" cy="220" r="76" fill="${pal.accent}" fill-opacity="0.1" stroke="${pal.accent}" stroke-opacity="0.6" stroke-width="2"/>
  <polygon points="980,175 1018,220 980,265 942,220" fill="${pal.accent}" fill-opacity="0.85"/>
  <polygon points="980,192 1003,220 980,248 957,220" fill="${pal.bg1}"/>

  <!-- Category & Release Badge Pill -->
  <rect x="68" y="64" width="${Math.max(230, post.badge.length * 13 + 64)}" height="44" rx="22" fill="rgba(5,8,22,0.78)" stroke="${pal.accent}" stroke-opacity="0.65" stroke-width="2"/>
  <circle cx="96" cy="86" r="6" fill="${pal.accent}"/>
  <text x="116" y="93" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="800" letter-spacing="1.2">${escXml(post.badge.toUpperCase())}</text>

  <!-- Large Category Headline -->
  <text x="68" y="182" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="800" letter-spacing="-1">${escXml(post.category)}</text>
  <text x="68" y="226" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="500">${escXml(lines[0] || "")}</text>

  <!-- Code Telemetry Window -->
  <rect x="68" y="286" width="760" height="312" rx="22" fill="rgba(5,8,22,0.88)" stroke="rgba(255,255,255,0.16)" stroke-width="1.8"/>
  <circle cx="104" cy="322" r="7" fill="#f87171"/>
  <circle cx="128" cy="322" r="7" fill="#fbbf24"/>
  <circle cx="152" cy="322" r="7" fill="#34d399"/>
  <text x="184" y="328" fill="#94a3b8" font-family="ui-monospace, Menlo, monospace" font-size="17">${escXml(post.category)} &#8226; ${escXml(post.readTime)}</text>
  <line x1="68" y1="352" x2="828" y2="352" stroke="rgba(255,255,255,0.09)" stroke-width="1.5"/>
  ${codeLines
    .map(
      (cl, idx) =>
        `<text x="98" y="${404 + idx * 42}" fill="#a5f3fc" font-family="ui-monospace, Menlo, monospace" font-size="21" font-weight="500">${escXml(cl)}</text>`
    )
    .join("\n  ")}

  <!-- Right Stat Card -->
  <rect x="862" y="388" width="270" height="210" rx="22" fill="rgba(255,255,255,0.05)" stroke="${pal.accent}" stroke-opacity="0.4" stroke-width="1.8"/>
  <text x="892" y="446" fill="${pal.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800" letter-spacing="1.6">FLUTTER ARCHIVE</text>
  <text x="892" y="492" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="800">Satwinder</text>
  <text x="892" y="528" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="18">Senior Flutter Dev</text>
  <text x="892" y="566" fill="#94a3b8" font-family="ui-monospace, Menlo, monospace" font-size="15">${escXml(post.readTime)}</text>
</svg>`;
}

const POSTS = [
  {
    id: "blog_flu_338_overview",
    slug: "flutter-3-38-dart-3-10-production-upgrade-guide",
    title: "Flutter 3.38 & Dart 3.10: Production Upgrade Checklist",
    badge: "Flutter 3.38 · Dart 3.10",
    category: "Flutter",
    readTime: "7 min read",
    featured: true,
    tags: ["Flutter 3.38", "Dart 3.10", "UIScene", "Java 17", "Widget Previews"],
    coverCode: [
      "flutter upgrade && dart analyze",
      "// IDE Widget Previews + Dot Shorthands",
      "// Required: Java 17 (Android) & UIScene (iOS)"
    ],
    excerpt:
      "A practical migration playbook covering IDE Widget Previews, Dart 3.10 dot shorthands, Android Java 17 enforcement, and Apple UIScene lifecycle compliance.",
    content: `## Why Flutter 3.38 & Dart 3.10 Matter in Production\n\nFlutter 3.38 pairs Dart 3.10 productivity upgrades with critical platform readiness for both Android and iOS app stores.\n\n> **Key Takeaway:** Before bumping production CI runners to Flutter 3.38, verify Java 17 on Android Gradle workers and adopt Apple's \`UIScene\` lifecycle on iOS.\n\n## Top Highlights in This Release\n\n- **Mature IDE Widget Previews:** Preview isolated widgets inside VS Code and Android Studio with theme toggles and \`@MultiPreview\` annotations.\n- **Dart 3.10 Dot Shorthands:** Cleaner enum and constructor expressions where static context types are known.\n- **Apple UIScene Readiness:** Prevents startup deprecation warnings and future App Store launch blocks on newer iOS SDKs.\n- **Java 17 Android Baseline:** Drops legacy JDK 11 workarounds for cleaner Android Gradle Plugin builds.\n\n\`\`\`dart\n@Preview(name: 'Primary CTA - Dark')\nWidget ctaPreview() => const AppButton(label: 'Ship Build');\n\`\`\`\n\n## Recommended Upgrade Steps\n\n1. Bump \`java.toolchain\` to JDK 17 in CI and \`android/app/build.gradle.kts\`.\n2. Run \`dart fix --apply\` and \`flutter analyze\` across feature modules.\n3. Verify iOS AppDelegate / SceneDelegate launch paths on physical devices.`
  },
  {
    id: "blog_flu_widget_previews",
    slug: "flutter-widget-previews-multipreview-ide-workflow",
    title: "Flutter Widget Previews & MultiPreview Inside VS Code and Android Studio",
    badge: "Flutter 3.35 – 3.38",
    category: "Flutter",
    readTime: "6 min read",
    featured: true,
    tags: ["Widget Previews", "MultiPreview", "Flutter Tooling", "Design Systems"],
    coverCode: [
      "@MultiPreview([ThemeMode.dark, ThemeMode.light])",
      "@Preview(size: Size(390, 844))",
      "Widget pricingCardPreview() => PricingCard();"
    ],
    excerpt:
      "Iterate on design-system widgets side-by-side in light/dark themes and multiple font scales directly in your IDE without booting full emulators.",
    content: `## Faster UI Feedback Without Booting Full Simulators\n\nBuilding reusable component libraries used to require launching the entire app and navigating 4 screens deep. Native **Widget Previews** (introduced experimentally in 3.35 and polished in Flutter 3.38) solve this inside VS Code and Android Studio.\n\n## Structuring Reusable Previews\n\n\`\`\`dart\n@Preview(name: 'Card Compact', textScaleFactor: 1.0)\n@Preview(name: 'Card Large Accessibility', textScaleFactor: 1.35)\nWidget statCardPreview() {\n  return const MaterialApp(\n    debugShowCheckedModeBanner: false,\n    home: Scaffold(body: Center(child: StatCard(value: '120 FPS'))),\n  );\n}\n\`\`\`\n\n## Best Practices for Teams\n\n- Keep previewed widgets pure and constructor-driven (inject state snapshots instead of Firebase singletons).\n- Combine dark mode + large text-scale previews via custom \`MultiPreview\` annotations to catch overflows early.`
  },
  {
    id: "blog_dart_dot_shorthands",
    slug: "dart-3-10-dot-shorthands-cleaner-flutter-trees",
    title: "Dart 3.10 Dot Shorthands: Writing Cleaner, More Readable Flutter UI Code",
    badge: "Dart 3.10 Feature",
    category: "Flutter",
    readTime: "5 min read",
    featured: false,
    tags: ["Dart 3.10", "Dot Shorthands", "Clean Code", "Flutter UI"],
    coverCode: [
      "MainAxisAlignment.spaceBetween  // Before",
      ".spaceBetween                   // Dart 3.10",
      "EdgeInsets.all(16) -> .all(16)"
    ],
    excerpt:
      "See how Dart 3.10 dot shorthands trim repetitive enum and named-constructor prefixes in Flutter widget trees without sacrificing type safety.",
    content: `## Less Ceremony in Deep Widget Trees\n\nFlutter developers type \`CrossAxisAlignment.start\`, \`MainAxisAlignment.spaceBetween\`, and \`EdgeInsets.symmetric(...)\` hundreds of times per screen. **Dot shorthands** in Dart 3.10 infer the prefix cleanly from the parameter's static type.\n\n> **Key Takeaway:** Static type inference resolves \`.member\` at compile time — readability improves without losing IDE autocomplete or type safety.\n\n\`\`\`dart\nColumn(\n  crossAxisAlignment: .start,\n  mainAxisAlignment: .spaceBetween,\n  children: [\n    Padding(padding: .all(16), child: Text('Synced', style: theme.titleLarge)),\n  ],\n);\n\`\`\`\n\n## Where to Adopt Carefully\n\nUse shorthands when the parameter type is immediately obvious (\`crossAxisAlignment: .start\`), and keep explicit class names when disambiguating generic helpers.`
  },
  {
    id: "blog_dart_null_aware_elements",
    slug: "dart-3-8-null-aware-collection-elements-guide",
    title: "Dart 3.8 Null-Aware Elements (?item): Cleaner Widget Lists and Payloads",
    badge: "Dart 3.8 Feature",
    category: "Flutter",
    readTime: "4 min read",
    featured: false,
    tags: ["Dart 3.8", "Null Safety", "Collections", "Flutter Widgets"],
    coverCode: [
      "children: [",
      "  HeaderWidget(),",
      "  ?optionalBannerWidget,",
      "]"
    ],
    excerpt:
      "Replace verbose `if (x != null) x` collection patterns with Dart 3.8's crisp `?element` and `?key: ?value` syntax across widgets and JSON maps.",
    content: `## Goodbye Verbose Collection-If Boilerplate\n\nBefore Dart 3.8, optionally inserting a nullable widget or JSON field required checking for null manually before adding it to a list or map.\n\n\`\`\`dart\nfinal headers = {\n  'Content-Type': 'application/json',\n  'X-Trace-Id': ?traceId,\n};\n\nreturn Column(children: [TitleRow(), ?subtitleWidget, ActionBar()]);\n\`\`\`\n\n## Why Senior Teams Love It\n\n- Eliminates dead \`if (x != null)\` noise in API DTO serialization.\n- Integrates seamlessly with Dart's sound null-safety flow analysis.`
  },
  {
    id: "blog_dart_37_wildcards_formatter",
    slug: "dart-3-7-wildcard-variables-tall-formatter",
    title: "Dart 3.7 Multiple Wildcard Variables (_) & The New Formatting Style",
    badge: "Dart 3.7 Guide",
    category: "Clean Architecture",
    readTime: "5 min read",
    featured: false,
    tags: ["Dart 3.7", "Wildcards", "dart format", "Code Style"],
    coverCode: [
      "// Multiple non-binding wildcards now allowed",
      "list.fold(0, (sum, _) => sum + 1);",
      "(_, _, err) => handleFailure(err);"
    ],
    excerpt:
      "Adopt Dart 3.7 true underscore wildcards without variable shadowing collisions and prepare CI pipelines for the new trailing-comma formatter.",
    content: `## True Non-Binding Underscore Wildcards\n\nPreviously, writing two \`_\` parameters in the same closure caused a compiler error, forcing ugly workarounds like \`(_, __, ___)\`. Starting in Dart 3.7, local variables and parameters named \`_\` are non-binding and never collide.\n\n\`\`\`dart\nonPressed: () => BlocListener<OrderBloc, OrderState>(\n  listenWhen: (_, _) => true,\n  listener: (_, state) => handleState(state),\n);\n\`\`\`\n\n## Upgrading CI for \`dart format\`\n\nSet your \`sdk: '>=3.7.0 <4.0.0'\` constraint intentionally and run one dedicated formatting commit across your repo so PR diffs stay noise-free.`
  },
  {
    id: "blog_flu_web_hot_reload",
    slug: "stateful-web-hot-reload-flutter-3-32-guide",
    title: "Stateful Hot Reload for Flutter Web: Faster Browser Workflows with DDC",
    badge: "Flutter 3.32+ Web",
    category: "Performance & Isolates",
    readTime: "5 min read",
    featured: false,
    tags: ["Flutter Web", "Hot Reload", "DDC", "Developer Experience"],
    coverCode: [
      "flutter run -d chrome --web-experimental-hot-reload",
      "// Edit UI -> Preserves router & form state!",
      "// Built on Dart Development Compiler updates"
    ],
    excerpt:
      "How Flutter 3.32's experimental stateful web hot reload cuts browser iteration loops by preserving application and navigation state in Chrome.",
    content: `## Why Web Iteration Used to Hurt\n\nWhile mobile engineers enjoyed sub-second stateful hot reload for years, Flutter Web traditionally forced full hot restarts that wiped form fields and navigation stacks.\n\n## Enabling It Today\n\n\`\`\`bash\nflutter run -d chrome --web-experimental-hot-reload\n\`\`\`\n\n## Practical Limits to Know\n\nJust like mobile hot reload, changes to \`main()\`, enum definitions, or static initializers still call for a full hot restart (` + '`Shift + R`' + `).`
  },
  {
    id: "blog_flu_html_removal_wasm",
    slug: "flutter-web-wasm-canvaskit-after-html-removal",
    title: "After the Web HTML Renderer Removal: Shipping Faster with CanvasKit & Wasm",
    badge: "Flutter 3.29+ Web",
    category: "Performance & Isolates",
    readTime: "6 min read",
    featured: false,
    tags: ["Flutter Web", "WebAssembly", "Wasm", "CanvasKit", "Performance"],
    coverCode: [
      "flutter build web --wasm",
      "// Unified rendering fidelity (Skia / WasmGC)",
      "// Deterministic typography & shadows across browsers"
    ],
    excerpt:
      "Flutter 3.29 removed the legacy HTML renderer. Here is how CanvasKit and Dart-to-Wasm deliver consistent pixel fidelity and smaller runtime stalls.",
    content: `## One Rendering Pipeline Across Mobile and Web\n\nMaintaining two completely different web backends (DOM/CSS HTML renderer vs CanvasKit) caused diverging shadows, broken clipping, and layout bugs. Flutter 3.29 retired the HTML renderer cleanly.\n\n## Compiling to WebAssembly (Wasm)\n\n\`\`\`bash\nflutter build web --wasm --release\n\`\`\`\n\n> **Key Takeaway:** Always set proper COOP/COEP headers if using multi-threaded Wasm workers, and stick to pure Dart \`package:http\` / \`web\` interop instead of deprecated \`dart:html\`.`
  },
  {
    id: "blog_impeller_deep_dive",
    slug: "impeller-rendering-engine-android-ios-jank-elimination",
    title: "Impeller on Android & iOS: Eliminating Shader Compilation Jank in Flutter",
    badge: "Graphics Pipeline",
    category: "Performance & Isolates",
    readTime: "7 min read",
    featured: true,
    tags: ["Impeller", "Vulkan", "Metal", "Flutter Rendering", "120 FPS"],
    coverCode: [
      "// Pre-compiled offline shaders (No runtime stutter)",
      "// Vulkan / OpenGLES fallback on Android",
      "// Crisp BackdropFilter & clip paths"
    ],
    excerpt:
      "Understand how Impeller precompiles shaders ahead-of-time, improves backdrop blurs on Android emulators/devices, and keeps first-run animations stutter-free.",
    content: `## Goodbye First-Frame Shader Compilation Hitch\n\nLegacy Skia compiled GPU shaders lazily when a shadow, gradient, or blur appeared for the first time — creating noticeable frame spikes. **Impeller** compiles fixed-set shaders offline during build time.\n\n## Recent Impeller Refinements (3.29+)\n\n- Improved memory management for image-heavy \`ListView\` scrolling.\n- Fixed emulator backdrop blur edge cases on Android Vulkan/OpenGLES drivers.\n- Smoother hardware layer blending for frosted glass sheets.\n\n## Profiling Your Own Frames\n\nAlways benchmark release/profile builds (\`flutter run --profile\`) on real mid-tier Android hardware, keeping both UI and Raster thread frame times below 8.3ms (120Hz) or 16.6ms (60Hz).`
  },
  {
    id: "blog_cupertino_squircles",
    slug: "cupertino-squircles-continuous-corners-ios-fidelity",
    title: "Cupertino Squircles & Native Fidelity in Flutter: Beyond RoundedRect",
    badge: "Flutter 3.32 UI",
    category: "Flutter",
    readTime: "4 min read",
    featured: false,
    tags: ["Cupertino", "Squircles", "iOS Design", "RoundedSuperellipse"],
    coverCode: [
      "ClipRSuperellipse(",
      "  borderRadius: BorderRadius.circular(24),",
      "  child: ActionSheetSurface(),",
      ")"
    ],
    excerpt:
      "How Flutter's continuous superellipse squircles elevate iOS alerts, bottom sheets, and cards to match Apple UIKit curvature seamlessly.",
    content: `## Why Standard Border Radius Looks Subtlely Off on iOS\n\nApple interfaces use continuous **superellipse curves (squircles)** where straight edges ease gently into corners rather than snapping abruptly at tangent circles.\n\n\`\`\`dart\nContainer(\n  decoration: ShapeDecoration(\n    shape: RoundedSuperellipseBorder(\n      borderRadius: BorderRadius.circular(24),\n    ),\n    color: CupertinoColors.systemBackground,\n  ),\n);\n\`\`\`\n\nFlutter 3.32 baked squircle geometry directly into Cupertino sheets and dialogs so cross-platform iOS apps feel truly native.`
  },
  {
    id: "blog_ios_uiscene_migration",
    slug: "migrating-flutter-ios-uiscene-lifecycle-compliance",
    title: "Preparing Your Flutter iOS App for Apple's UIScene Lifecycle",
    badge: "Flutter 3.38 iOS",
    category: "Flutter",
    readTime: "6 min read",
    featured: false,
    tags: ["Flutter iOS", "UIScene", "AppDelegate", "Deployment"],
    coverCode: [
      "class SceneDelegate: FlutterSceneDelegate {}",
      "// Add UIApplicationSceneManifest to Info.plist",
      "// Required for upcoming iOS SDK submissions"
    ],
    excerpt:
      "Step-by-step overview of why Flutter 3.38 added UIScene lifecycle support and how to update custom iOS plugins and AppDelegate hooks safely.",
    content: `## Why Apple Mandates UIScene\n\nSingle-window \`UIApplicationDelegate\` launch hooks are being deprecated across modern iOS SDKs in favor of multi-window \`UIScene\` lifecycles. Flutter 3.38 introduced built-in \`FlutterSceneDelegate\` support.\n\n## What Plugin Authors & Teams Should Audit\n\n- Move deep-link / Push Notification foreground handlers that rely on \`window\` lookups cleanly.\n- Run \`flutter create --platforms=ios .\` on a scratch branch to compare updated \`Info.plist\` \`UIApplicationSceneManifest\` keys.`
  },
  {
    id: "blog_android_java17_gradle",
    slug: "flutter-android-java-17-declarative-gradle-migration",
    title: "Modernizing Flutter Android Builds: Java 17 & Declarative Gradle Plugins DSL",
    badge: "Android Toolchain",
    category: "Android Native",
    readTime: "6 min read",
    featured: false,
    tags: ["Android Native", "Java 17", "Gradle", "Kotlin", "Flutter"],
    coverCode: [
      "plugins {",
      "  id(\"com.android.application\")",
      "  id(\"dev.flutter.flutter-gradle-plugin\")",
      "}"
    ],
    excerpt:
      "Fix annoying imperative plugin warnings, migrate `build.gradle` to Declarative Plugins DSL, and configure Java 17 cleanly for Android builds.",
    content: `## Eliminating Legacy Gradle Build Warnings\n\nFlutter 3.29 through 3.38 modernized the Android Gradle pipeline — retiring legacy \`apply plugin\` boilerplate and standardizing on **Java 17**.\n\n> **Key Takeaway:** Updating \`settings.gradle.kts\` and \`app/build.gradle.kts\` to declarative plugins keeps CI builds compatible with upcoming Android Gradle Plugin releases.\n\n\`\`\`kotlin\nandroid {\n  compileOptions {\n    sourceCompatibility = JavaVersion.VERSION_17\n    targetCompatibility = JavaVersion.VERSION_17\n  }\n  kotlinOptions { jvmTarget = \"17\" }\n}\n\`\`\``
  },
  {
    id: "blog_dart_build_hooks_native_assets",
    slug: "dart-3-10-build-hooks-native-assets-ffi",
    title: "Dart 3.10 Build Hooks & Native Assets: Cleaner C/C++ FFI Packaging",
    badge: "Native Interop",
    category: "Android Native",
    readTime: "6 min read",
    featured: false,
    tags: ["Dart FFI", "Build Hooks", "Native Assets", "C++", "Android"],
    coverCode: [
      "// hook/build.dart",
      "await CBuilder.library(name: 'crypto_core',",
      "  sources: ['src/hash.c']).run(input: input);"
    ],
    excerpt:
      "Compile and bundle C/C++ shared libraries directly via `hook/build.dart` without brittle CMake/Xcode manual wiring across platforms.",
    content: `## Rethinking FFI Packaging in Dart & Flutter\n\nPreviously, distributing a native C/C++ library in a Flutter plugin required maintaining separate CMake scripts on Android, Podspecs on iOS/macOS, and vcxproj configs on Windows. **Stable Build Hooks** in Dart 3.10 standardize this via a single \`hook/build.dart\` entry point.\n\n## Key Advantages\n\n- Automatic cross-compilation matching target ABIs (\`arm64-v8a\`, \`x86_64\`, iOS slices).\n- Clean \`@Native\` bindings resolved automatically at runtime without manual \`DynamicLibrary.open\` boilerplate.`
  },
  {
    id: "blog_android_method_channel_bluetooth",
    slug: "async-kotlin-methodchannels-bluetooth-esc-pos-flutter",
    title: "Async Kotlin MethodChannels for Bluetooth ESC/POS Printing in Production",
    badge: "Hardware Bridge",
    category: "Android Native",
    readTime: "7 min read",
    featured: true,
    tags: ["Kotlin", "MethodChannel", "Bluetooth", "ESC/POS", "Android 12+"],
    coverCode: [
      "// Render regional script -> 1-bit GS v 0 bitmap",
      "val cmd = byteArrayOf(0x1D, 0x76, 0x30, 0x00)",
      "scope.launch(Dispatchers.IO) { writeChunked(cmd) }"
    ],
    excerpt:
      "Architecture notes from DairyKhata: handling Android 12+ Bluetooth permissions, SPP chunked buffering, and bitmap rasterization for regional receipts.",
    content: `## Real-World Hardware Printing Challenges\n\nWhen we built **DairyKhata**, field operators needed instant 58mm thermal receipts in English and Punjabi while completely offline.\n\n> **Key Takeaway:** Offload Bluetooth RFCOMM writes to \`Dispatchers.IO\` and convert regional Unicode text into 1-bit monochrome raster bitmaps (\`GS v 0\`).\n\n## Three Rules for Reliable Thermal Printing\n\n1. Request \`BLUETOOTH_SCAN\` and \`BLUETOOTH_CONNECT\` explicitly on Android 12+ (API 31+).\n2. Chunk socket writes into 512-byte packets so cheap printer buffers don't drop bytes.\n3. Verify connection state and retry gracefully inside a sequential print queue.`
  },
  {
    id: "blog_dart_mcp_server",
    slug: "dart-flutter-mcp-server-ai-coding-workflows",
    title: "Inside the Official Dart & Flutter MCP Server for AI-Assisted Engineering",
    badge: "Dart 3.9 Tooling",
    category: "Flutter",
    readTime: "5 min read",
    featured: false,
    tags: ["MCP", "Dart 3.9", "AI Tooling", "DevTools", "Flutter"],
    coverCode: [
      "dart mcp-server",
      "// Exposes live widget tree, runtime errors,",
      "// hot reload & analyzer symbols directly to AI agents"
    ],
    excerpt:
      "Explore how the official Model Context Protocol (MCP) server lets AI coding assistants inspect live widget trees, runtime errors, and pub dependencies.",
    content: `## Grounding AI Coding Assistants in Live Flutter Telemetry\n\nIntroduced around Dart 3.9, the **Dart & Flutter MCP Server** bridges AI coding tools directly to your running Flutter VM Service and static analyzer.\n\n## What It Gives Engineers\n\n- **Live Widget & Layout Inspection:** Automatically reads RenderFlex overflow errors right from the running tree.\n- **Instant Hot Reload & Verification:** Applies edits, triggers \`hot_reload\`, and verifies zero runtime exceptions remain.`
  },
  {
    id: "blog_pub_workspaces_aot",
    slug: "dart-pub-workspaces-aot-analysis-server-monorepo",
    title: "Scaling Multi-Package Flutter Monorepos with Pub Workspaces & AOT Analysis",
    badge: "Dart 3.6 – 3.9",
    category: "Clean Architecture",
    readTime: "5 min read",
    featured: false,
    tags: ["Monorepo", "Pub Workspaces", "AOT", "Clean Architecture", "Dart"],
    coverCode: [
      "// Root pubspec.yaml",
      "workspace:",
      "  - packages/core_domain",
      "  - apps/mobile_client"
    ],
    excerpt:
      "Share one unified lockfile across feature packages and enjoy snappier IDE autocomplete with Dart 3.9's AOT-compiled analysis server.",
    content: `## Cleaner Feature Modularity Without Dependency Hell\n\nSplitting Clean Architecture domains, UI kits, and apps into separate Dart packages used to force duplicate \`pubspec.lock\` files. **Pub Workspaces** resolve every workspace member cleanly under one root lockfile.\n\n- **Faster IDE Feedback:** Dart 3.9 runs the analysis server natively AOT-compiled, dramatically cutting warmup latency on huge monorepos.`
  },
  {
    id: "blog_offline_first_drift_sync",
    slug: "offline-first-flutter-drift-firestore-outbox-sync",
    title: "Offline-First Flutter Architecture with SQLite Drift & Idempotent Firestore Sync",
    badge: "Enterprise ERP Pattern",
    category: "Firebase & Backend",
    readTime: "7 min read",
    featured: false,
    tags: ["Drift", "SQLite", "Firestore", "Offline-First", "Clean Architecture"],
    coverCode: [
      "await db.transaction(() async {",
      "  await upsertLedgerRow(entry);",
      "  await enqueueSyncOutbox(entry.uuid);",
      "});"
    ],
    excerpt:
      "Design zero-data-loss mobile ERPs using reactive Drift streams, atomic SQLite sync outboxes, and client-UUID Firestore idempotency.",
    content: `## Never Lose a Field Transaction\n\nIn construction, dairy, and delivery apps, cellular dead zones happen daily. Pairing **Drift (SQLite)** locally with **Cloud Firestore** gives users sub-frame UI speed plus cloud reliability.\n\n> **Key Takeaway:** Always commit your domain row and \`sync_outbox\` record in one atomic SQLite transaction using client-generated UUIDs.`
  },
  {
    id: "blog_firestore_security_indexes",
    slug: "hardening-firestore-security-rules-composite-indexes",
    title: "Hardening Cloud Firestore Security Rules & Composite Indexes in Flutter",
    badge: "Firebase Security",
    category: "Firebase & Backend",
    readTime: "6 min read",
    featured: false,
    tags: ["Firebase", "Firestore Rules", "Indexes", "Security", "Flutter"],
    coverCode: [
      "allow create: if hasOnlyAllowedFields([...])",
      "  && validStringLength('name', 2, 80)",
      "  && request.resource.data.status == 'in_review';"
    ],
    excerpt:
      "Stop relying on client-only checks: validate field schemas, immutable keys, admin email claims, and multi-filter composite indexes server-side.",
    content: `## Client Validation Is Convenience — Rules Are Security\n\nAny user with browser DevTools or a REST client can bypass Dart UI validators. Real security lives in strict \`firestore.rules\` schema assertions.\n\n## Essential Rules Checklist\n\n- Validate \`hasOnlyAllowedFields()\` so attackers cannot inject arbitrary flags like \`isAdmin: true\`.\n- Protect immutable fields via \`diff(resource.data).affectedKeys()\`. \n- Track \`firestore.indexes.json\` in Git alongside every filtered \`orderBy\` query.`
  },
  {
    id: "blog_deep_link_validator",
    slug: "debugging-flutter-android-app-links-deep-link-validator",
    title: "Fixing Broken Deep Links: Android App Links & Flutter DevTools Validator",
    badge: "Flutter DevTools",
    category: "Firebase & Backend",
    readTime: "5 min read",
    featured: false,
    tags: ["Deep Links", "App Links", "GoRouter", "DevTools", "Android"],
    coverCode: [
      "// /.well-known/assetlinks.json verified",
      "GoRouter(routes: [GoRoute(path: '/order/:id', ...)])"
    ],
    excerpt:
      "Audit SHA-256 fingerprints, `assetlinks.json`, and `apple-app-site-association` payloads effortlessly using Flutter DevTools Deep Link Validator.",
    content: `## Why Deep Links Silently Fail in Release Builds\n\nA deep link often opens Chrome instead of your Flutter app simply because Play App Signing uses a different SHA-256 key than your debug keystore.\n\n- Use the **Flutter DevTools Deep Link Validator** to inspect domain verification status per build flavor.\n- Automate hosting \`/.well-known/assetlinks.json\` with both release and internal-testing SHA-256 fingerprints.`
  },
  {
    id: "blog_bloc_vs_riverpod_2026",
    slug: "choosing-bloc-vs-riverpod-in-flutter-architecture",
    title: "BLoC vs Riverpod in 2026: Choosing the Right State Engine for Your Team",
    badge: "Architecture Guide",
    category: "State Management",
    readTime: "6 min read",
    featured: false,
    tags: ["BLoC", "Riverpod", "State Management", "Testing", "Flutter"],
    coverCode: [
      "// BLoC: Event-driven traceability",
      "// Riverpod: Compile-safe DI + .select() scoping",
      "final price = ref.watch(ticker.select((s) => s.ltp));"
    ],
    excerpt:
      "Pragmatic comparison between BLoC and Riverpod using real experience from DairyKhata, BallStreet, and Kamm Walle.",
    content: `## Match the Tool to Your Team and Domain\n\n1. **Pick BLoC** when strict event auditability, step-by-step state transitions, and \`bloc_test\` discipline protect complex financial or offline workflows.\n2. **Pick Riverpod** when clean compile-time DI, composable async providers, and granular \`.select()\` UI rebuild scoping speed up feature iteration.\n\nAvoid tying UI widgets directly to GetX global singletons in long-term team codebases.`
  },
  {
    id: "blog_senior_flutter_architect_mindset",
    slug: "mid-level-to-senior-flutter-architect-interview-guide",
    title: "What Separates a Mid-Level Flutter Developer from a Senior Mobile Architect",
    badge: "Career & Interviews",
    category: "Career & Insights",
    readTime: "6 min read",
    featured: false,
    tags: ["Career Growth", "Flutter Interviews", "Architecture", "Mentorship"],
    coverCode: [
      "// Mid-level: Makes widgets look good",
      "// Senior: Protects 8.3ms frame budget, offline state,",
      "// native Kotlin channels & team velocity."
    ],
    excerpt:
      "Concrete architectural habits — Isolate offloading, Clean Architecture boundaries, native hardware bridging, and release automation — tested in senior interviews.",
    content: `## Beyond Building Screens\n\nSenior mobile engineers think in constraints: frame budgets, memory leaks, flaky 3G retries, and team maintainability.\n\n## Four Habits Tested in Senior Interviews\n\n- **Conscious Frame Budgeting:** Moving heavy WebSocket/JSON work off the UI isolate with \`Isolate.spawn\`.\n- **True Separation of Concerns:** Keeping pure Dart Domain UseCases free of UI or database leaks.\n- **Native Platform Fluency:** Debugging Kotlin MethodChannels, Gradle toolchains, and iOS \`UIScene\` updates calmly.\n- **Automated Quality Gates:** Guarding releases with unit tests, static analysis, and Fastlane CI/CD.`
  }
];

const catalogOut = POSTS.map((p, idx) => {
  const relCover = `/assets/blog-covers/${p.slug}.svg`;
  const svg = makeCoverSvg(p);
  fs.writeFileSync(path.join(COVERS_DIR, `${p.slug}.svg`), svg, "utf8");
  const iso = new Date(Date.UTC(2026, 11, 15 - idx, 10, 0, 0)).toISOString();
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    excerpt: p.excerpt.replace(/`/g, ""),
    tags: p.tags,
    readTime: p.readTime,
    coverImageUrl: relCover,
    active: true,
    featured: p.featured,
    generatedByAi: false,
    badge: p.badge,
    createdAt: iso,
    updatedAt: iso,
    content: p.content
  };
});

const moduleSrc = `// Auto-generated by scripts/build-blog-catalog.mjs (${catalogOut.length} Flutter Update & Architecture Blogs)
export const FLUTTER_UPDATES_BLOGS = ${JSON.stringify(catalogOut, null, 2)};
`;

fs.writeFileSync(path.join(ROOT, "blogs", "flutter-updates-catalog.js"), moduleSrc, "utf8");
console.log(`Generated ${catalogOut.length} bespoke SVG covers + blogs/flutter-updates-catalog.js`);
