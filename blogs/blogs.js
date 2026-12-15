// ============================================================
//  blogs/blogs.js
//  Real-time Firestore Blogs Hub + Category Filter + Reader
// ============================================================

import { portfolioRef, onSnapshot } from "../firebase.js";

const DEFAULT_CATEGORIES = [
  "Flutter",
  "Clean Architecture",
  "State Management",
  "Performance & Isolates",
  "Firebase & Backend",
  "Android Native",
  "Career & Insights",
  "General"
];

const FALLBACK_BLOGS = [
  {
    id: "blog_starter_drift",
    slug: "offline-first-flutter-drift-firebase-sync",
    title: "Offline-First Architecture in Flutter with SQLite Drift & Firestore Sync",
    category: "Clean Architecture",
    excerpt:
      "How to engineer rock-solid offline-first mobile apps using an atomic Drift outbox table, deterministic document IDs, and conflict-free Firestore replication.",
    tags: ["Flutter", "Drift", "SQLite", "Offline-First", "BLoC", "Firestore"],
    readTime: "7 min read",
    coverImageUrl: "/assets/project-showcases/dairykhata-showcase-1024.jpg",
    active: true,
    featured: true,
    createdAt: "2026-12-10T10:00:00.000Z",
    content: `## Why Offline-First Matters in Production\n\nWhen mobile apps run in warehouses, construction sites, or rural routes, assuming constant Wi-Fi leads to lost transactions and frozen forms.\n\n## 1. Local SQLite (Drift) as the Source of Truth\n\nWrite every user action into a local **Drift** table with a client-generated UUID and bind **BLoC** or **Riverpod** directly to reactive Drift \`watch()\` streams.\n\n## 2. Transactional Outbox Pattern\n\nRecord both the domain entity and a \`sync_outbox\` queue row inside the same SQLite transaction.\n\n\`\`\`dart\nFuture<void> saveEntry(CollectionEntry entry) async {\n  await db.transaction(() async {\n    await db.into(db.collections).insertOnConflictUpdate(entry.toCompanion());\n    await db.into(db.syncOutbox).insert(SyncOutboxCompanion.insert(\n      entityId: entry.id,\n      operation: 'UPSERT',\n      payloadJson: jsonEncode(entry.toJson()),\n      createdAt: DateTime.now().toUtc(),\n    ));\n  });\n}\n\`\`\`\n\n## 3. Idempotent Cloud Sync\n\nUse deterministic document IDs in Firestore so retried requests safely overwrite the same record cleanly.`
  },
  {
    id: "blog_starter_isolates",
    slug: "high-frequency-websockets-flutter-isolates-120fps",
    title: "Streaming High-Frequency WebSockets in Flutter Without Dropping Frames",
    category: "Performance & Isolates",
    excerpt:
      "Offload high-throughput JSON parsing to background Dart Isolates, batch frame-aligned updates, and keep CustomPainter charts silky smooth.",
    tags: ["Flutter", "Dart Isolates", "WebSockets", "CustomPainter", "Performance"],
    readTime: "6 min read",
    coverImageUrl: "/assets/project-showcases/ballstreet-showcase-1024.jpg",
    active: true,
    featured: true,
    createdAt: "2026-12-12T10:00:00.000Z",
    content: `## The UI Thread Budget Problem\n\nHigh-frequency market tickers and GPS streams can push 100+ messages per second. Parsing JSON on the UI isolate stalls Flutter's render budget.\n\n## 1. Spawn a Long-Lived Worker Isolate\n\nKeep a persistent worker isolate via \`Isolate.spawn\` and coalesce bursts every 16–32ms before messaging the UI isolate.\n\n\`\`\`dart\nvoid tickerWorker(SendPort uiPort) {\n  final buffer = <String, double>{};\n  Timer.periodic(const Duration(milliseconds: 32), (_) {\n    if (buffer.isEmpty) return;\n    uiPort.send(Map<String, double>.from(buffer));\n    buffer.clear();\n  });\n}\n\`\`\`\n\n## 2. RepaintBoundary & Strict shouldRepaint\n\nWrap animated \`CustomPainter\` graphs inside \`RepaintBoundary\` so surrounding widgets never repaint needlessly.`
  },
  {
    id: "blog_starter_bloc_riverpod",
    slug: "choosing-bloc-vs-riverpod-in-flutter-architecture",
    title: "BLoC vs Riverpod in Production Flutter Apps: A Practical Engineering Guide",
    category: "State Management",
    excerpt:
      "Real trade-offs between BLoC and Riverpod across enterprise workflows, dependency injection, granular rebuilds, and automated testing.",
    tags: ["Flutter", "BLoC", "Riverpod", "State Management", "Clean Architecture"],
    readTime: "5 min read",
    coverImageUrl: "/assets/project-showcases/sgbuildtrack-showcase-1024.jpg",
    active: true,
    featured: false,
    createdAt: "2026-12-14T10:00:00.000Z",
    content: `## Picking State Management by Problem Shape\n\n- **BLoC:** Ideal when explicit \`Event -> State\` auditability and offline transition queues matter.\n- **Riverpod:** Ideal for compile-safe DI, \`.select()\` scoped rebuilds, and composable async state.\n\nAlways keep Domain UseCases pure Dart so Presentation tools remain easy to evolve.`
  }
];

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

function resolveCoverUrl(url = "") {
  const raw = String(url || "").trim();
  if (!raw) return "";
  if (raw.startsWith("../assets/")) return "/" + raw.slice(3);
  if (/^(https?:\/\/|\/)/i.test(raw)) return raw;
  return "";
}

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function renderMarkdown(md = "") {
  const codeBlocks = [];
  let text = String(md || "").replace(/\r\n/g, "\n");

  text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(
      `<div class="blog-code-wrap"><button type="button" class="blog-code-copy" data-copy-code="${idx}">Copy</button><pre class="seo-code"><code data-lang="${esc(lang || "code")}">${esc(code.trimEnd())}</code></pre></div>`
    );
    return `@@CODEBLOCK_${idx}@@`;
  });

  let safe = esc(text);

  // Blockquotes
  safe = safe.replace(/^&gt;\s+(.+)$/gm, "<blockquote>$1</blockquote>");

  // Headings
  safe = safe.replace(/^###\s+(.+)$/gm, "<h3>$1</h3>");
  safe = safe.replace(/^##\s+(.+)$/gm, "<h2>$1</h2>");
  safe = safe.replace(/^#\s+(.+)$/gm, "<h2>$1</h2>");

  // Inline code, bold, italic, links
  safe = safe.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, "$1<em>$2</em>");
  safe = safe.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
    (_, label, href) => `<a href="${href}"${href.startsWith("/") ? "" : ' target="_blank" rel="noopener noreferrer"'}>${label}</a>`
  );

  // Lists
  safe = safe.replace(/(?:^|\n)[ \t]*[-*]\s+(.+)/g, "\n<ul><li>$1</li></ul>");
  safe = safe.replace(/<\/ul>\s*<ul>/g, "");
  safe = safe.replace(/(?:^|\n)[ \t]*\d+\.\s+(.+)/g, "\n<ol><li>$1</li></ol>");
  safe = safe.replace(/<\/ol>\s*<ol>/g, "");

  // Split paragraphs cleanly while leaving blocks untouched
  const blocks = safe.split(/\n{2,}/).map((part) => {
    const t = part.trim();
    if (!t) return "";
    if (/^(<h2|<h3|<ul|<ol|<blockquote|@@CODEBLOCK_)/.test(t)) return t;
    return `<p>${t.replace(/\n/g, "<br>")}</p>`;
  });

  let html = blocks.filter(Boolean).join("\n");
  codeBlocks.forEach((blk, idx) => {
    html = html.replace(`@@CODEBLOCK_${idx}@@`, blk);
  });
  return html;
}

let allBlogs = FALLBACK_BLOGS;
let activeCategory = "all";
let searchTerm = "";
let activeSlug = new URLSearchParams(window.location.search).get("post") || "";

const rootEl = document.getElementById("blogs-app");

function getVisibleBlogs() {
  return allBlogs.filter((b) => b && b.title && b.active !== false);
}

function setUrlSlug(slug) {
  activeSlug = slug || "";
  const url = new URL(window.location.href);
  if (activeSlug) {
    url.searchParams.set("post", activeSlug);
  } else {
    url.searchParams.delete("post");
  }
  window.history.pushState({ post: activeSlug }, "", url.toString());
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderList(posts) {
  const categoriesPresent = [
    ...new Set([...DEFAULT_CATEGORIES, ...posts.map((p) => p.category || "General")])
  ].filter((cat) => posts.some((p) => (p.category || "General") === cat));

  const filtered = posts.filter((p) => {
    const matchCat = activeCategory === "all" || (p.category || "General") === activeCategory;
    const q = searchTerm.toLowerCase();
    const matchSearch =
      !q ||
      (p.title || "").toLowerCase().includes(q) ||
      (p.excerpt || "").toLowerCase().includes(q) ||
      (p.tags || []).some((t) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  document.title = "Engineering Blogs & Flutter Articles | Satwinder Singh";

  rootEl.innerHTML = `
    <span class="seo-eyebrow">Engineering Blog</span>
    <h1>Flutter, Android &amp; Mobile Architecture Blogs</h1>
    <p class="seo-lead">Practical write-ups on Clean Architecture, Dart Isolates, offline-first synchronization, Firebase scale, and mobile product engineering — managed live from SatwinderX CMS.</p>

    <div class="blogs-toolbar">
      <div class="blogs-search-row">
        <div class="blogs-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="search" id="public-blog-search" placeholder="Search articles, Dart, Firebase, Isolates..." value="${esc(searchTerm)}">
        </div>
      </div>

      <div class="blogs-cats" role="tablist" aria-label="Blog categories">
        <button type="button" class="blogs-cat-pill ${activeCategory === "all" ? "is-active" : ""}" data-cat="all">All (${posts.length})</button>
        ${categoriesPresent
          .map((cat) => {
            const count = posts.filter((p) => (p.category || "General") === cat).length;
            return `<button type="button" class="blogs-cat-pill ${activeCategory === cat ? "is-active" : ""}" data-cat="${esc(cat)}">${esc(cat)} (${count})</button>`;
          })
          .join("")}
      </div>
    </div>

    ${filtered.length === 0
      ? `<div class="blogs-empty">
           <h3>No articles match "${esc(searchTerm || activeCategory)}"</h3>
           <p>Try picking another category or clearing the search box.</p>
         </div>`
      : `<div class="seo-grid">
          ${filtered
            .map((p) => {
              const cover = resolveCoverUrl(p.coverImageUrl);
              const dateLabel = fmtDate(p.updatedAt || p.createdAt);
              const postUrl = `/blogs/?post=${encodeURIComponent(p.slug || p.id)}`;
              return `
                <article class="seo-card blogs-card" data-open-slug="${esc(p.slug || p.id)}">
                  ${cover ? `<a href="${esc(postUrl)}"><img class="seo-card__thumb" src="${esc(cover)}" alt="${esc(p.title)}" loading="lazy"></a>` : ""}
                  <div class="blogs-card__meta">
                    <span class="seo-pill"><strong>${esc(p.category || "General")}</strong></span>
                    ${p.readTime ? `<span>${esc(p.readTime)}</span>` : ""}
                    ${dateLabel ? `<span>&middot; ${esc(dateLabel)}</span>` : ""}
                  </div>
                  <h2 style="margin:0.35rem 0 0; font-size:1.25rem;">
                    <a href="${esc(postUrl)}" data-post-link="${esc(p.slug || p.id)}">${esc(p.title)}</a>
                  </h2>
                  <p>${esc(p.excerpt || "")}</p>
                  <div class="seo-tags">${(p.tags || []).slice(0, 4).map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>
                  <p style="margin-top:auto; padding-top:0.5rem;">
                    <a href="${esc(postUrl)}" data-post-link="${esc(p.slug || p.id)}">Read full article &rarr;</a>
                  </p>
                </article>`;
            })
            .join("")}
        </div>`
    }

    <section class="seo-cta-box">
      <h2 style="margin-top:0;">Want Help Architecting Your Next Flutter App?</h2>
      <p style="color:var(--muted);">Explore shipped case studies or contact Satwinder Singh directly for senior roles and architecture consulting.</p>
      <div class="seo-hero-actions" style="margin-bottom:0;">
        <a class="seo-btn-primary" href="/hire-flutter-developer/">Explore Hiring &amp; Services</a>
        <a class="seo-btn-secondary" href="/projects/">Browse Case Studies</a>
      </div>
    </section>
  `;

  const searchEl = document.getElementById("public-blog-search");
  searchEl?.addEventListener("input", (e) => {
    searchTerm = e.target.value;
    render();
    const re = document.getElementById("public-blog-search");
    if (re) {
      re.focus();
      re.setSelectionRange(re.value.length, re.value.length);
    }
  });

  rootEl.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      render();
    });
  });

  rootEl.querySelectorAll("[data-open-slug]").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      setUrlSlug(card.dataset.openSlug);
    });
  });
}

function renderArticle(post, allVisible) {
  const cover = resolveCoverUrl(post.coverImageUrl);
  const dateLabel = fmtDate(post.updatedAt || post.createdAt);
  const related = allVisible.filter((p) => (p.slug || p.id) !== (post.slug || post.id)).slice(0, 3);

  document.title = `${post.title} | Satwinder Singh Blog`;

  rootEl.innerHTML = `
    <article class="blog-reader">
      <div class="blog-reader__topbar">
        <button type="button" class="blog-reader__back" id="blog-back-btn">&larr; All Blogs</button>
        <button type="button" class="blog-reader__share" id="blog-share-btn">Copy Article Link</button>
      </div>

      <span class="seo-eyebrow">${esc(post.category || "General")}</span>
      <h1>${esc(post.title)}</h1>
      ${post.excerpt ? `<p class="seo-lead">${esc(post.excerpt)}</p>` : ""}

      <div class="seo-meta-row">
        <span class="seo-pill"><strong>By:</strong> Satwinder Singh</span>
        ${post.readTime ? `<span class="seo-pill">${esc(post.readTime)}</span>` : ""}
        ${dateLabel ? `<span class="seo-pill">${esc(dateLabel)}</span>` : ""}
      </div>

      ${(post.tags || []).length
        ? `<div class="seo-tags">${post.tags.map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>`
        : ""}

      ${cover
        ? `<figure class="seo-figure"><img src="${esc(cover)}" alt="${esc(post.title)}" fetchpriority="high"></figure>`
        : ""}

      <div class="blog-reader__body">${renderMarkdown(post.content)}</div>

      <section class="seo-cta-box">
        <h2 style="margin-top:0;">Enjoyed this technical breakdown?</h2>
        <p style="color:var(--muted);">Reach out for senior Flutter development, Kotlin MethodChannels, or architecture consulting.</p>
        <div class="seo-hero-actions" style="margin-bottom:0;">
          <a class="seo-btn-primary" href="/#contact">Contact Satwinder</a>
          <a class="seo-btn-secondary" href="/hire-flutter-developer/">View Services</a>
        </div>
      </section>

      ${related.length
        ? `<h2>More Articles</h2>
           <div class="seo-grid">
             ${related
               .map(
                 (r) => `
               <div class="seo-card blogs-card" data-related-slug="${esc(r.slug || r.id)}">
                 <span class="seo-pill"><strong>${esc(r.category || "General")}</strong></span>
                 <h3 style="margin-top:0.35rem;"><a href="/blogs/?post=${encodeURIComponent(r.slug || r.id)}">${esc(r.title)}</a></h3>
                 <p>${esc(r.excerpt || "")}</p>
               </div>`
               )
               .join("")}
           </div>`
        : ""}
    </article>
  `;

  document.getElementById("blog-back-btn")?.addEventListener("click", () => setUrlSlug(""));

  const shareBtn = document.getElementById("blog-share-btn");
  shareBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      shareBtn.textContent = "Link Copied!";
      setTimeout(() => { shareBtn.textContent = "Copy Article Link"; }, 1800);
    } catch (_) {}
  });

  rootEl.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeEl = btn.nextElementSibling?.querySelector("code");
      if (!codeEl) return;
      try {
        await navigator.clipboard.writeText(codeEl.textContent || "");
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = "Copy"; }, 1500);
      } catch (_) {}
    });
  });

  rootEl.querySelectorAll("[data-related-slug]").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      setUrlSlug(card.dataset.relatedSlug);
    });
  });
}

function render() {
  if (!rootEl) return;
  const visible = getVisibleBlogs();
  if (activeSlug) {
    const match = visible.find((p) => p.slug === activeSlug || p.id === activeSlug);
    if (match) {
      renderArticle(match, visible);
      return;
    }
  }
  renderList(visible);
}

window.addEventListener("popstate", () => {
  activeSlug = new URLSearchParams(window.location.search).get("post") || "";
  render();
});

render();

// Real-time sync with Portfolio CMS (/portfolio/satwinder -> blogs)
onSnapshot(
  portfolioRef,
  (snap) => {
    if (!snap.exists()) return;
    const data = snap.data() || {};
    if (Array.isArray(data.blogs)) {
      allBlogs = data.blogs;
      render();
    }
  },
  (err) => {
    console.warn("[blogs] Live sync fallback active:", err);
  }
);
