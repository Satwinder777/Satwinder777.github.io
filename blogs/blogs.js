// ============================================================
//  blogs/blogs.js
//  Editorial Magazine Hub, Bespoke Visual Art + Sticky Reader
// ============================================================

import { portfolioRef, onSnapshot } from "../firebase.js";
import { FLUTTER_UPDATES_BLOGS } from "./flutter-updates-catalog.js?v=20261215_v03";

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

const CATEGORY_ART = {
  "Clean Architecture": {
    theme: "cyan",
    snippet: [
      "abstract class Failure { final String msg; }",
      "class SyncOutboxRepo implements Repository {",
      "  Future<Result<void>> flushPending();",
      "}"
    ]
  },
  "State Management": {
    theme: "purple",
    snippet: [
      "final priceProvider = StreamProvider.autoDispose",
      "  .family<Tick, String>((ref, id) =>",
      "    ref.watch(tickerRepo).stream(id));"
    ]
  },
  "Performance & Isolates": {
    theme: "emerald",
    snippet: [
      "await Isolate.spawn(parseTickerFeed, uiPort);",
      "// 8.3ms frame budget @ 120Hz",
      "RepaintBoundary(child: CustomPaint(...))"
    ]
  },
  "Firebase & Backend": {
    theme: "amber",
    snippet: [
      "match /portfolio/{docId} {",
      "  allow read: if true;",
      "  allow write: if isAdmin();",
      "}"
    ]
  },
  "Android Native": {
    theme: "emerald",
    snippet: [
      "MethodChannel(messenger, \"esc_pos/print\")",
      "  .setMethodCallHandler { call, res ->",
      "    dispatcherIO.launch { printBitmap() }",
      "  }"
    ]
  },
  "Career & Insights": {
    theme: "amber",
    snippet: [
      "// 4+ yrs Mobile Engineering (Since Jan 2022)",
      "focus: [\"Architecture\", \"Scale\", \"Mentorship\"]"
    ]
  },
  Flutter: {
    theme: "cyan",
    snippet: [
      "Widget build(BuildContext context) {",
      "  return AnimatedBuilder(...);",
      "}"
    ]
  },
  General: {
    theme: "purple",
    snippet: [
      "// Production Mobile Engineering Notes",
      "status: Shipping & Benchmarking"
    ]
  }
};

const FALLBACK_BLOGS = FLUTTER_UPDATES_BLOGS;

const CATEGORY_COVER_FALLBACK = {
  Flutter: "/assets/blog-covers/flutter-3-38-dart-3-10-production-upgrade-guide.svg",
  "Clean Architecture": "/assets/blog-covers/dart-3-7-wildcard-variables-tall-formatter.svg",
  "State Management": "/assets/blog-covers/choosing-bloc-vs-riverpod-in-flutter-architecture.svg",
  "Performance & Isolates": "/assets/blog-covers/impeller-rendering-engine-android-ios-jank-elimination.svg",
  "Firebase & Backend": "/assets/blog-covers/offline-first-flutter-drift-firestore-outbox-sync.svg",
  "Android Native": "/assets/blog-covers/async-kotlin-methodchannels-bluetooth-esc-pos-flutter.svg",
  "Career & Insights": "/assets/blog-covers/mid-level-to-senior-flutter-architect-interview-guide.svg",
  General: "/assets/blog-covers/dart-flutter-mcp-server-ai-coding-workflows.svg"
};

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

function polishTitle(raw = "") {
  let t = String(raw || "").trim();
  t = t.replace(/[,:;—–-]+$/, "").trim();
  t = t.replace(/\s+\b(with|for|and|in|on|to|of|from|by|the|a|an)$/i, "").trim();
  if (/Senior Mobile$/i.test(t)) t = t.replace(/Senior Mobile$/i, "Senior Mobile Architect");
  return t;
}

function polishExcerpt(raw = "", fallbackContent = "") {
  let ex = String(raw || "").replace(/`/g, "").trim();
  ex = ex.replace(/\s+\S*maintainable\s+Fl[a-z]*$/i, " maintainable Flutter architectures.");
  ex = ex.replace(/\s+\bclean\.{0,3}$/i, " clean mobile engineering.");
  if (ex && !/[.!?…]$/.test(ex)) ex += ".";
  if (!ex && fallbackContent) {
    ex = fallbackContent.replace(/[#`*>\n]+/g, " ").trim().slice(0, 155) + "…";
  }
  return ex;
}

function resolveCoverUrl(url = "") {
  const raw = String(url || "").trim();
  if (!raw) return "";
  let out = raw.startsWith("../assets/") ? "/" + raw.slice(3) : raw;
  if (!/^(https?:\/\/|\/)/i.test(out)) return "";
  if (out.startsWith("/assets/blog-covers/") && !out.includes("?v=")) {
    out += "?v=20261215_v03";
  }
  return out;
}

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function renderCardVisual(post) {
  const cat = post.category || "General";
  const cover = resolveCoverUrl(post.coverImageUrl) || CATEGORY_COVER_FALLBACK[cat] || CATEGORY_COVER_FALLBACK.Flutter;
  if (cover) {
    return `<img src="${esc(cover)}" alt="${esc(polishTitle(post.title))}" loading="lazy"><span class="blog-art__badge">${esc(cat)}</span>`;
  }
  const art = CATEGORY_ART[cat] || CATEGORY_ART.General;
  return `
    <div class="blog-art blog-art--${art.theme}">
      <div class="blog-art__dots"><span></span><span></span><span></span></div>
      <span class="blog-art__badge">${esc(cat)}</span>
      <pre class="blog-art__code">${esc(art.snippet.join("\n"))}</pre>
    </div>`;
}

function renderMarkdownWithToc(md = "") {
  const codeBlocks = [];
  const toc = [];
  let text = String(md || "").replace(/\r\n/g, "\n");

  text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(
      `<div class="blog-code-wrap"><div class="blog-code-head"><span class="blog-code-dots"><i style="background:#f87171"></i><i style="background:#fbbf24"></i><i style="background:#34d399"></i><span style="margin-left:6px;">${esc(lang || "code")}</span></span><button type="button" class="blog-code-copy" data-copy-code="${idx}">Copy</button></div><pre class="seo-code"><code data-lang="${esc(lang || "code")}">${esc(code.trimEnd())}</code></pre></div>`
    );
    return `@@CODEBLOCK_${idx}@@`;
  });

  let safe = esc(text);

  safe = safe.replace(/^&gt;\s+(.+)$/gm, "<blockquote>$1</blockquote>");

  safe = safe.replace(/^(#{1,3})\s+(.+)$/gm, (_, hashes, headingText) => {
    const tag = hashes.length === 3 ? "h3" : "h2";
    const id = "sec-" + headingText.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (tag === "h2") toc.push({ id, text: headingText });
    return `<${tag} id="${id}">${headingText}</${tag}>`;
  });

  safe = safe.replace(/`([^`\n]+)`/g, "<code>$1</code>");
  safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, "$1<em>$2</em>");
  safe = safe.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g,
    (_, label, href) => `<a href="${href}"${href.startsWith("/") ? "" : ' target="_blank" rel="noopener noreferrer"'}>${label}</a>`
  );

  safe = safe.replace(/(?:^|\n)[ \t]*[-*]\s+(.+)/g, "\n<ul><li>$1</li></ul>");
  safe = safe.replace(/<\/ul>\s*<ul>/g, "");
  safe = safe.replace(/(?:^|\n)[ \t]*\d+\.\s+(.+)/g, "\n<ol><li>$1</li></ol>");
  safe = safe.replace(/<\/ol>\s*<ol>/g, "");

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
  return { html, toc };
}

let allBlogs = FALLBACK_BLOGS;
let activeCategory = "all";
let searchTerm = "";
let activeSlug = new URLSearchParams(window.location.search).get("post") || "";

const rootEl = document.getElementById("blogs-app");
const progressTrack = document.getElementById("reading-progress-track");
const progressFill = document.getElementById("reading-progress-fill");

function updateReadingProgress() {
  if (!progressTrack || !progressFill || !activeSlug) {
    if (progressTrack) progressTrack.hidden = true;
    return;
  }
  progressTrack.hidden = false;
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
  progressFill.style.width = `${pct.toFixed(1)}%`;
}
window.addEventListener("scroll", updateReadingProgress, { passive: true });

function getVisibleBlogs() {
  return allBlogs.filter((b) => b && b.title && b.active !== false);
}

function setUrlSlug(slug) {
  activeSlug = slug || "";
  const url = new URL(window.location.href);
  if (activeSlug) url.searchParams.set("post", activeSlug);
  else url.searchParams.delete("post");
  window.history.pushState({ post: activeSlug }, "", url.toString());
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderList(posts) {
  updateReadingProgress();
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

  const showSpotlight = !searchTerm && activeCategory === "all" && filtered.length >= 2;
  const spotlight = showSpotlight ? filtered[0] : null;
  const gridPosts = showSpotlight ? filtered.slice(1) : filtered;

  rootEl.innerHTML = `
    <section class="blogs-hero">
      <span class="seo-eyebrow">Engineering Journal &middot; ${posts.length} Active Articles</span>
      <h1>Flutter, Android &amp; Architecture Blogs</h1>
      <p class="seo-lead">Deep technical write-ups on Clean Architecture, Dart Isolates, offline-first synchronization, state management trade-offs, and production mobile systems.</p>
    </section>

    <div class="blogs-toolbar">
      <div class="blogs-search-row">
        <div class="blogs-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="search" id="public-blog-search" placeholder="Search articles, BLoC, Isolates, Clean Architecture..." value="${esc(searchTerm)}">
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
      : `
        ${spotlight ? `
          <article class="blog-spotlight" data-open-slug="${esc(spotlight.slug || spotlight.id)}">
            <div class="blog-spotlight__media">${renderCardVisual(spotlight)}</div>
            <div class="blog-spotlight__body">
              <div class="blogs-card__meta">
                <span class="seo-pill"><strong>Featured Story</strong></span>
                <span>${esc(spotlight.readTime || "5 min read")}</span>
                ${fmtDate(spotlight.updatedAt || spotlight.createdAt) ? `<span>&middot; ${esc(fmtDate(spotlight.updatedAt || spotlight.createdAt))}</span>` : ""}
              </div>
              <h2 class="blog-spotlight__title"><a href="/blogs/?post=${encodeURIComponent(spotlight.slug || spotlight.id)}">${esc(polishTitle(spotlight.title))}</a></h2>
              <p class="blogs-card__excerpt">${esc(polishExcerpt(spotlight.excerpt, spotlight.content))}</p>
              <div class="seo-tags" style="margin:0.25rem 0;">${(spotlight.tags || []).slice(0, 4).map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>
              <div class="blog-author-row">
                <span class="blog-author-chip"><img src="/assets/profile-images/site-logo-256.jpg" alt="">Satwinder Singh</span>
                <span class="blogs-read-cta">Read Featured Article &rarr;</span>
              </div>
            </div>
          </article>
        ` : ""}

        <div class="blogs-grid">
          ${gridPosts
            .map((p) => {
              const dateLabel = fmtDate(p.updatedAt || p.createdAt);
              const postUrl = `/blogs/?post=${encodeURIComponent(p.slug || p.id)}`;
              return `
                <article class="blogs-card" data-open-slug="${esc(p.slug || p.id)}">
                  <div class="blogs-card__visual">${renderCardVisual(p)}</div>
                  <div class="blogs-card__body">
                    <div class="blogs-card__meta">
                      <span>${esc(p.readTime || "5 min read")}</span>
                      ${dateLabel ? `<span>&middot; ${esc(dateLabel)}</span>` : ""}
                    </div>
                    <h2 class="blogs-card__title">
                      <a href="${esc(postUrl)}">${esc(polishTitle(p.title))}</a>
                    </h2>
                    <p class="blogs-card__excerpt">${esc(polishExcerpt(p.excerpt, p.content))}</p>
                    <div class="seo-tags" style="margin:0.2rem 0 0;">${(p.tags || []).slice(0, 3).map((t) => `<span class="seo-tag">${esc(t)}</span>`).join("")}</div>
                    <div class="blog-author-row">
                      <span class="blog-author-chip"><img src="/assets/profile-images/site-logo-256.jpg" alt="">Satwinder</span>
                      <span class="blogs-read-cta">Read &rarr;</span>
                    </div>
                  </div>
                </article>`;
            })
            .join("")}
        </div>
      `
    }

    <section class="seo-cta-box">
      <h2 style="margin-top:0;">Need a Senior Flutter Architect on Your Product?</h2>
      <p style="color:var(--muted);">Explore shipped production case studies or message Satwinder directly for senior roles and architecture reviews.</p>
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
  const title = polishTitle(post.title);
  const excerpt = polishExcerpt(post.excerpt, post.content);
  const cover = resolveCoverUrl(post.coverImageUrl);
  const dateLabel = fmtDate(post.updatedAt || post.createdAt);
  const related = allVisible.filter((p) => (p.slug || p.id) !== (post.slug || post.id)).slice(0, 2);
  const { html, toc } = renderMarkdownWithToc(post.content);

  const likeKey = `sx_blog_clap_${post.slug || post.id}`;
  let isLiked = false;
  try { isLiked = localStorage.getItem(likeKey) === "1"; } catch (_) {}

  document.title = `${title} | Satwinder Singh Blog`;

  rootEl.innerHTML = `
    <div class="blog-reader__topbar">
      <button type="button" class="blog-reader__back" id="blog-back-btn">&larr; All Blogs</button>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
        <button type="button" class="blog-clap-btn ${isLiked ? "is-liked" : ""}" id="blog-clap-btn">${isLiked ? "♥ Helpful!" : "♡ Mark Helpful"}</button>
        <button type="button" class="blog-reader__share" id="blog-share-btn">Copy Share Link</button>
      </div>
    </div>

    <div class="blog-reader-shell">
      <article class="blog-reader">
        <div class="blog-reader__article">
          <span class="seo-eyebrow">${esc(post.category || "General")}</span>
          <h1 style="margin:0.85rem 0 0.75rem;font-size:clamp(1.75rem,3.6vw,2.65rem);">${esc(title)}</h1>
          ${excerpt ? `<p class="seo-lead" style="margin-bottom:1.1rem;">${esc(excerpt)}</p>` : ""}

          <div class="blog-author-row" style="padding:0.75rem 0;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:1.25rem;">
            <span class="blog-author-chip"><img src="/assets/profile-images/site-logo-256.jpg" alt="Satwinder Singh">Satwinder Singh &middot; Senior Flutter Developer</span>
            <span>${esc(post.readTime || "5 min read")}${dateLabel ? ` &middot; ${esc(dateLabel)}` : ""}</span>
          </div>

          ${cover ? `<figure class="seo-figure" style="margin:1.25rem 0;"><img src="${esc(cover)}" alt="${esc(title)}" fetchpriority="high"></figure>` : ""}

          <div class="blog-reader__body">${html}</div>

          ${(post.tags || []).length
            ? `<div class="seo-tags" style="margin-top:2rem;">${post.tags.map((t) => `<span class="seo-tag">#${esc(t)}</span>`).join("")}</div>`
            : ""}
        </div>

        <section class="seo-cta-box">
          <h2 style="margin-top:0;">Want this architecture in your product?</h2>
          <p style="color:var(--muted);">Hire Satwinder Singh for Clean Architecture Flutter apps, Kotlin MethodChannels, or performance audits.</p>
          <div class="seo-hero-actions" style="margin-bottom:0;">
            <a class="seo-btn-primary" href="/#contact">Contact Satwinder</a>
            <a class="seo-btn-secondary" href="/hire-flutter-developer/">View Services</a>
          </div>
        </section>

        ${related.length
          ? `<h2>Continue Reading</h2>
             <div class="blogs-grid">
               ${related
                 .map(
                   (r) => `
                 <article class="blogs-card" data-related-slug="${esc(r.slug || r.id)}">
                   <div class="blogs-card__visual">${renderCardVisual(r)}</div>
                   <div class="blogs-card__body">
                     <h3 class="blogs-card__title"><a href="/blogs/?post=${encodeURIComponent(r.slug || r.id)}">${esc(polishTitle(r.title))}</a></h3>
                     <p class="blogs-card__excerpt">${esc(polishExcerpt(r.excerpt, r.content))}</p>
                   </div>
                 </article>`
                 )
                 .join("")}
             </div>`
          : ""}
      </article>

      <aside class="blog-toc" aria-label="Article table of contents">
        <p class="blog-toc__title">On this page</p>
        ${toc.length
          ? `<ul class="blog-toc__list">${toc.map((h) => `<li><a href="#${esc(h.id)}">${esc(h.text)}</a></li>`).join("")}</ul>`
          : `<p style="font-size:0.84rem;color:var(--subtle);margin:0;">Read through the article and copy any code block directly.</p>`}
        <hr style="border:0;border-top:1px solid rgba(255,255,255,0.08);margin:1rem 0;">
        <a href="/#contact" class="seo-btn-primary" style="width:100%;justify-content:center;font-size:0.84rem;padding:0.65rem 1rem;">Discuss This Topic</a>
      </aside>
    </div>
  `;

  updateReadingProgress();

  document.getElementById("blog-back-btn")?.addEventListener("click", () => setUrlSlug(""));

  const clapBtn = document.getElementById("blog-clap-btn");
  clapBtn?.addEventListener("click", () => {
    const next = !clapBtn.classList.contains("is-liked");
    clapBtn.classList.toggle("is-liked", next);
    clapBtn.textContent = next ? "♥ Helpful!" : "♡ Mark Helpful";
    try { localStorage.setItem(likeKey, next ? "1" : "0"); } catch (_) {}
  });

  const shareBtn = document.getElementById("blog-share-btn");
  shareBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      shareBtn.textContent = "Link Copied!";
      setTimeout(() => { shareBtn.textContent = "Copy Share Link"; }, 1800);
    } catch (_) {}
  });

  rootEl.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const codeEl = btn.closest(".blog-code-wrap")?.querySelector("code");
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

onSnapshot(
  portfolioRef,
  (snap) => {
    if (!snap.exists()) return;
    const data = snap.data() || {};
    if (Array.isArray(data.blogs)) {
      if (data.blogsCatalogSeeded) {
        allBlogs = data.blogs;
      } else {
        const cmsIds = new Set(data.blogs.map((b) => b.id));
        const extra = FLUTTER_UPDATES_BLOGS.filter((c) => !cmsIds.has(c.id));
        allBlogs = [...extra, ...data.blogs];
      }
      render();
    }
  },
  (err) => {
    console.warn("[blogs] Live sync fallback active:", err);
  }
);
