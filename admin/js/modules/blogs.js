// ============================================================
//  admin/js/modules/blogs.js
//  Full-featured Blogs CMS (Manual CRUD, Categories,
//  Active/Inactive Toggle, Supabase Cover Upload & AI Writer)
// ============================================================

import { updatePortfolioField } from "../firebase-admin.js?v=20261215_v03";
import { uploadToSupabase } from "../supabase.js?v=20261215_v08";
import { BLOG_CATEGORIES } from "../config.js?v=20261215_v02";
import { toast } from "../toast.js";
import { modal } from "../modal.js";

const ADMIN_GEMINI_KEY_STORAGE = "satwinderx_admin_blog_gemini_key";

const STARTER_BLOGS = [
  {
    id: "blog_starter_drift",
    slug: "offline-first-flutter-drift-firebase-sync",
    title: "Offline-First Architecture in Flutter with SQLite Drift & Firestore Sync",
    category: "Clean Architecture",
    excerpt:
      "How to engineer rock-solid offline-first mobile apps using an atomic Drift outbox table, deterministic document IDs, and conflict-free Firestore replication.",
    tags: ["Flutter", "Drift", "SQLite", "Offline-First", "BLoC", "Firestore"],
    readTime: "7 min read",
    coverImageUrl: "../assets/project-showcases/dairykhata-showcase-1024.jpg",
    active: true,
    featured: true,
    generatedByAi: false,
    createdAt: "2026-12-10T10:00:00.000Z",
    updatedAt: "2026-12-15T10:00:00.000Z",
    content: `## Why Offline-First Matters in Production\n\nWhen mobile apps run in warehouses, construction sites, or rural routes, assuming constant Wi-Fi leads to lost transactions and frozen forms. In field apps like **DairyKhata**, users need instant local persistence even with zero network.\n\n## 1. Local SQLite (Drift) as the Source of Truth\n\nNever block primary entry screens behind HTTP requests. Write every user action into a local **Drift** table with a client-generated UUID and a sync status flag, and bind your **BLoC** or **Riverpod** layer directly to reactive Drift \`watch()\` streams.\n\n## 2. Transactional Outbox Pattern\n\nRecord both the domain entity and a \`sync_outbox\` queue row inside the exact same SQLite transaction so pending edits are never lost if the app restarts.\n\n\`\`\`dart\nFuture<void> saveEntry(CollectionEntry entry) async {\n  await db.transaction(() async {\n    await db.into(db.collections).insertOnConflictUpdate(entry.toCompanion());\n    await db.into(db.syncOutbox).insert(SyncOutboxCompanion.insert(\n      entityId: entry.id,\n      operation: 'UPSERT',\n      payloadJson: jsonEncode(entry.toJson()),\n      createdAt: DateTime.now().toUtc(),\n    ));\n  });\n}\n\`\`\`\n\n## 3. Idempotent Cloud Sync\n\nUse deterministic document IDs in Firestore so retried requests safely overwrite the same record rather than duplicating financial ledger entries.`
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
    coverImageUrl: "../assets/project-showcases/ballstreet-showcase-1024.jpg",
    active: true,
    featured: true,
    generatedByAi: false,
    createdAt: "2026-12-12T10:00:00.000Z",
    updatedAt: "2026-12-15T10:00:00.000Z",
    content: `## The UI Thread Budget Problem\n\nHigh-frequency market tickers and real-time GPS streams can easily push 100+ messages per second. Decoding raw JSON and rebuilding widget trees on the UI isolate steals precious milliseconds from Flutter's 8.3ms / 16.6ms render budget.\n\n## 1. Spawn a Long-Lived Worker Isolate\n\nUnlike one-off \`compute()\`, \`Isolate.spawn\` keeps a persistent background isolate warm for socket decoding and coalesces bursts every 16–32ms before notifying the UI isolate.\n\n\`\`\`dart\nvoid tickerWorker(SendPort uiPort) {\n  final buffer = <String, double>{};\n  Timer.periodic(const Duration(milliseconds: 32), (_) {\n    if (buffer.isEmpty) return;\n    uiPort.send(Map<String, double>.from(buffer));\n    buffer.clear();\n  });\n}\n\`\`\`\n\n## 2. Isolate Canvas Repaints with RepaintBoundary\n\nWrap animated \`CustomPainter\` graphs inside \`RepaintBoundary\` and strictly implement \`shouldRepaint\` so unchanged widgets stay untouched.`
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
    coverImageUrl: "../assets/project-showcases/sgbuildtrack-showcase-1024.jpg",
    active: true,
    featured: false,
    generatedByAi: false,
    createdAt: "2026-12-14T10:00:00.000Z",
    updatedAt: "2026-12-15T10:00:00.000Z",
    content: `## Picking State Management by Problem Shape\n\nThere is no single silver bullet. In production mobile teams, state management choice should match traceability needs and feature coupling.\n\n## When BLoC Shines\n\n- Explicit \`Event -> State\` audit logs for financial ledgers, checkout steps, or offline sync queues.\n- Clean separation for larger multi-developer teams via \`bloc_test\`.\n\n## When Riverpod Shines\n\n- Compile-safe dependency injection without \`BuildContext\` plumbing.\n- Granular \`.select()\` rebuild scoping and clean async resource disposal via \`autoDispose\`.\n\n## Key Rule\n\nKeep domain UseCases pure Dart regardless of whether Presentation listens to BLoC or Riverpod.`
  }
];

const slugify = (str = "") =>
  String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || `post-${Date.now()}`;

const estimateReadTime = (content = "") => {
  const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} min read`;
};

export function renderBlogs(container, state, appRouter) {
  const portfolio = state.portfolio || {};
  let blogs = Array.isArray(portfolio.blogs) ? [...portfolio.blogs] : [];
  let filterCategory = "all";
  let filterStatus = "all"; // all | active | inactive
  let searchQuery = "";

  const saveBlogs = async (nextList, toastMsg = "Blogs updated on portfolio!") => {
    try {
      await updatePortfolioField("blogs", nextList);
      state.portfolio.blogs = nextList;
      blogs = nextList;
      toast.success(toastMsg);
      renderView();
    } catch (e) {
      toast.error("Failed to save blogs: " + e.message);
      if (e.code === "auth-required") appRouter?.showQuickFirebaseConnectModal?.();
    }
  };

  const renderView = () => {
    const activeCount = blogs.filter((b) => b.active !== false).length;
    const inactiveCount = blogs.length - activeCount;

    const filtered = blogs.filter((b) => {
      const matchCat =
        filterCategory === "all" || (b.category || "General").toLowerCase() === filterCategory.toLowerCase();
      const isActive = b.active !== false;
      const matchStatus =
        filterStatus === "all" || (filterStatus === "active" && isActive) || (filterStatus === "inactive" && !isActive);
      const q = searchQuery.toLowerCase();
      const matchQuery =
        !q ||
        (b.title || "").toLowerCase().includes(q) ||
        (b.excerpt || "").toLowerCase().includes(q) ||
        (b.slug || "").toLowerCase().includes(q) ||
        (b.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchCat && matchStatus && matchQuery;
    });

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Blogs CMS &amp; AI Writer</h1>
          <p class="view-subtitle">Create, categorize, AI-draft, and toggle blog posts Active or Inactive on <a href="../blogs/" target="_blank" rel="noopener" style="color:#00d9ff;text-decoration:underline;">satwinder777.github.io/blogs</a>.</p>
        </div>
        <div class="header-actions" style="flex-wrap:wrap;gap:10px;">
          <a href="../blogs/" target="_blank" rel="noopener" class="btn btn-secondary" title="Open public /blogs/ page">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            <span>Open /blogs/</span>
          </a>
          <button class="btn btn-ai-gradient" id="ai-generate-blog-btn">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
            </svg>
            <span>✨ Write with AI</span>
          </button>
          <button class="btn btn-primary" id="add-blog-btn">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>Write Manual Blog</span>
          </button>
        </div>
      </div>

      <!-- Status & Search Bar -->
      <div class="filter-bar" style="gap:12px;">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="blog-search" placeholder="Search title, category, slug, or tag..." value="${escapeHtml(searchQuery)}">
        </div>

        <div class="category-tabs">
          <button class="tab-pill ${filterStatus === "all" ? "active" : ""}" data-status="all">All (${blogs.length})</button>
          <button class="tab-pill ${filterStatus === "active" ? "active" : ""}" data-status="active">Active (${activeCount})</button>
          <button class="tab-pill ${filterStatus === "inactive" ? "active" : ""}" data-status="inactive">Inactive (${inactiveCount})</button>
        </div>
      </div>

      <!-- Category Tabs -->
      <div class="category-tabs" style="margin-bottom: 1.25rem; flex-wrap: wrap;">
        <button class="tab-pill ${filterCategory === "all" ? "active" : ""}" data-bcat="all">All Categories (${blogs.length})</button>
        ${BLOG_CATEGORIES.map((cat) => {
          const count = blogs.filter((b) => (b.category || "General").toLowerCase() === cat.toLowerCase()).length;
          return `<button class="tab-pill ${filterCategory === cat ? "active" : ""}" data-bcat="${escapeHtml(cat)}">${escapeHtml(cat)} (${count})</button>`;
        }).join("")}
      </div>

      <!-- Blogs List / Grid -->
      <div class="projects-list-container">
        ${filtered.length === 0 ? `
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <h3>${blogs.length === 0 ? "No blogs published in CMS yet" : "No matching blogs found"}</h3>
            <p>${blogs.length === 0
              ? "Write your own manual blog post, draft one with the AI Blog Studio, or import the 3 Flutter starter articles in one click."
              : "Try clearing your search or category filter."}</p>
            ${blogs.length === 0 ? `
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
                <button class="btn btn-primary" id="seed-starter-blogs-btn">Import 3 Starter Flutter Blogs</button>
                <button class="btn btn-ai-gradient" id="empty-ai-blog-btn">✨ Draft with AI</button>
              </div>
            ` : ""}
          </div>
        ` : `
          <div class="projects-grid">
            ${filtered.map((blog, idx) => {
              const isActive = blog.active !== false;
              const coverSrc = blog.coverImageUrl || "";
              return `
                <div class="project-card-admin ${!isActive ? "is-inactive-card" : ""}" data-id="${escapeHtml(blog.id)}">
                  <div class="project-thumb-box">
                    ${coverSrc ? `
                      <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(blog.title)}" class="proj-thumb-img" loading="lazy" onerror="this.onerror=null; this.src='../assets/brand-logo.png';">
                    ` : `
                      <div class="thumb-placeholder">
                        <span class="thumb-letter">${escapeHtml((blog.title || "B").charAt(0).toUpperCase())}</span>
                      </div>
                    `}

                    <div class="project-category-badge">${escapeHtml(blog.category || "General")}</div>

                    <div class="project-badges-overlay">
                      ${blog.featured ? `<span class="badge badge-featured"><span>Featured</span></span>` : ""}
                      ${blog.generatedByAi ? `<span class="badge badge-info">AI Drafted</span>` : ""}
                      ${isActive
                        ? `<span class="badge badge-live"><span class="status-pulse-dot"></span><span>Active</span></span>`
                        : `<span class="badge badge-hidden">Inactive</span>`
                      }
                    </div>
                  </div>

                  <div class="project-card-content">
                    <div class="proj-header-block">
                      <h3 class="proj-card-title">${escapeHtml(blog.title)}</h3>
                      <div class="proj-sub-meta">
                        <span>${escapeHtml(blog.readTime || estimateReadTime(blog.content))}</span>
                        <span class="meta-separator">•</span>
                        <span>/blogs/?post=${escapeHtml(blog.slug || blog.id)}</span>
                      </div>
                    </div>

                    <p class="proj-card-desc">${escapeHtml(blog.excerpt || "No summary excerpt provided.")}</p>

                    <div class="proj-tech-tags">
                      ${(blog.tags || []).slice(0, 4).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("")}
                      ${(blog.tags || []).length > 4 ? `<span class="tech-tag-more">+${(blog.tags || []).length - 4}</span>` : ""}
                    </div>
                  </div>

                  <div class="project-card-actions">
                    <div class="actions-left">
                      <div class="reorder-btns">
                        <button class="btn-icon move-blog-up" data-id="${escapeHtml(blog.id)}" title="Move Up" ${idx === 0 || filterCategory !== "all" || filterStatus !== "all" || searchQuery ? "disabled" : ""}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>
                        </button>
                        <button class="btn-icon move-blog-down" data-id="${escapeHtml(blog.id)}" title="Move Down" ${idx === filtered.length - 1 || filterCategory !== "all" || filterStatus !== "all" || searchQuery ? "disabled" : ""}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                        </button>
                      </div>
                      <button class="btn-toggle-vis toggle-blog-active-btn ${isActive ? "is-active" : "is-inactive"}" data-id="${escapeHtml(blog.id)}" title="${isActive ? "Active on /blogs/ & portfolio (click to deactivate)" : "Inactive / Draft (click to publish live)"}">
                        <span class="status-pulse-dot" style="background: ${isActive ? "#10b981" : "#64748b"};"></span>
                        <span>${isActive ? "Active" : "Inactive"}</span>
                      </button>
                    </div>
                    <div class="actions-right">
                      <button class="action-btn preview-blog-btn" data-id="${escapeHtml(blog.id)}" title="Preview Formatted Article">
                        <span>Preview</span>
                      </button>
                      <button class="action-btn edit-blog-btn" data-id="${escapeHtml(blog.id)}" title="Edit Blog">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
                        <span>Edit</span>
                      </button>
                      <button class="action-btn icon-only duplicate-blog-btn" data-id="${escapeHtml(blog.id)}" title="Duplicate Blog">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                      </button>
                      <button class="action-btn icon-only btn-danger-action delete-blog-btn" data-id="${escapeHtml(blog.id)}" title="Delete Blog">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>
    `;

    // Bind events
    const searchInput = container.querySelector("#blog-search");
    searchInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderView();
      const re = container.querySelector("#blog-search");
      if (re) {
        re.focus();
        re.setSelectionRange(re.value.length, re.value.length);
      }
    });

    container.querySelectorAll("[data-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterStatus = btn.dataset.status;
        renderView();
      });
    });

    container.querySelectorAll("[data-bcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterCategory = btn.dataset.bcat;
        renderView();
      });
    });

    container.querySelector("#add-blog-btn")?.addEventListener("click", () => openBlogEditor(null));
    container.querySelector("#ai-generate-blog-btn")?.addEventListener("click", () => openAiBlogWriterModal());
    container.querySelector("#empty-ai-blog-btn")?.addEventListener("click", () => openAiBlogWriterModal());

    container.querySelector("#seed-starter-blogs-btn")?.addEventListener("click", async () => {
      await saveBlogs([...STARTER_BLOGS], "Imported 3 starter Flutter engineering blogs!");
    });

    container.querySelectorAll(".move-blog-up").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = blogs.findIndex((b) => b.id === btn.dataset.id);
        if (idx > 0) {
          const next = [...blogs];
          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
          saveBlogs(next, "Blog order updated.");
        }
      });
    });

    container.querySelectorAll(".move-blog-down").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = blogs.findIndex((b) => b.id === btn.dataset.id);
        if (idx !== -1 && idx < blogs.length - 1) {
          const next = [...blogs];
          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
          saveBlogs(next, "Blog order updated.");
        }
      });
    });

    container.querySelectorAll(".toggle-blog-active-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const next = blogs.map((b) => ({ ...b }));
        const target = next.find((b) => b.id === btn.dataset.id);
        if (!target) return;
        target.active = target.active === false ? true : false;
        target.updatedAt = new Date().toISOString();
        await saveBlogs(
          next,
          target.active ? `"${target.title}" is now Active on /blogs/!` : `"${target.title}" is now Inactive (hidden).`
        );
      });
    });

    container.querySelectorAll(".preview-blog-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = blogs.find((x) => x.id === btn.dataset.id);
        if (b) openBlogPreview(b);
      });
    });

    container.querySelectorAll(".edit-blog-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = blogs.find((x) => x.id === btn.dataset.id);
        if (b) openBlogEditor(b);
      });
    });

    container.querySelectorAll(".duplicate-blog-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const b = blogs.find((x) => x.id === btn.dataset.id);
        if (!b) return;
        const copy = JSON.parse(JSON.stringify(b));
        copy.id = "blog_" + Date.now();
        copy.title = `${b.title} (Copy)`;
        copy.slug = slugify(`${b.slug || b.title}-copy-${String(Date.now()).slice(-4)}`);
        copy.active = false;
        copy.createdAt = new Date().toISOString();
        copy.updatedAt = copy.createdAt;
        await saveBlogs([copy, ...blogs], "Blog duplicated as Inactive draft.");
      });
    });

    container.querySelectorAll(".delete-blog-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const b = blogs.find((x) => x.id === btn.dataset.id);
        if (!b) return;
        const ok = await modal.confirm({
          title: "Delete Blog Post?",
          message: `Delete "${b.title}" permanently? If you only want to hide it temporarily from /blogs/, toggle it to Inactive instead.`,
          confirmText: "Delete Blog",
          isDanger: true
        });
        if (ok) {
          await saveBlogs(blogs.filter((x) => x.id !== b.id), "Blog deleted.");
        }
      });
    });
  };

  const openBlogPreview = (blog) => {
    const bodyHtml = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="tech-tag">${escapeHtml(blog.category || "General")}</span>
          <span class="tech-tag">${escapeHtml(blog.readTime || estimateReadTime(blog.content))}</span>
          <span class="tech-tag">${blog.active !== false ? "Active (Live)" : "Inactive (Hidden)"}</span>
        </div>
        ${blog.coverImageUrl ? `<img src="${escapeHtml(blog.coverImageUrl)}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px;border:1px solid rgba(255,255,255,0.12);">` : ""}
        <p style="color:#94a3b8;font-size:0.95rem;margin:0;">${escapeHtml(blog.excerpt || "")}</p>
        <div style="padding:14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);white-space:pre-wrap;font-size:0.9rem;line-height:1.65;color:#e2e8f0;">${escapeHtml(blog.content || "")}</div>
      </div>
    `;
    const modalEl = modal.open({
      title: blog.title || "Article Preview",
      bodyHtml,
      footerHtml: `<button class="btn btn-secondary" id="preview-close-btn">Close</button><button class="btn btn-primary" id="preview-edit-btn">Edit Article</button>`,
      size: "lg"
    });
    modalEl.querySelector("#preview-close-btn")?.addEventListener("click", () => modal.close());
    modalEl.querySelector("#preview-edit-btn")?.addEventListener("click", () => {
      modal.close();
      openBlogEditor(blog);
    });
  };

  const openBlogEditor = (existingBlog) => {
    const isNew = !existingBlog || !blogs.some((x) => x.id === existingBlog.id);
    const b = existingBlog || {
      id: "blog_" + Date.now(),
      slug: "",
      title: "",
      category: "Flutter",
      excerpt: "",
      content: "",
      tags: ["Flutter", "Dart"],
      readTime: "",
      coverImageUrl: "",
      active: true,
      featured: false,
      generatedByAi: false,
      createdAt: new Date().toISOString()
    };

    const modalBodyHtml = `
      <form id="blog-editor-form" class="editor-form">
        <div class="form-grid">
          <div class="form-group full-width">
            <label for="f-btitle">Blog Title *</label>
            <input type="text" id="f-btitle" class="form-input" required value="${escapeHtml(b.title)}" placeholder="e.g. Offline-First Flutter Apps with SQLite Drift">
          </div>

          <div class="form-group">
            <label for="f-bcat">Category *</label>
            <select id="f-bcat" class="form-select">
              ${BLOG_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${b.category === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="f-bslug">URL Slug</label>
            <input type="text" id="f-bslug" class="form-input" value="${escapeHtml(b.slug || "")}" placeholder="auto-generated-from-title">
          </div>

          <div class="form-group">
            <label for="f-bread">Read Time (Auto if empty)</label>
            <input type="text" id="f-bread" class="form-input" value="${escapeHtml(b.readTime || "")}" placeholder="e.g. 6 min read">
          </div>

          <div class="form-group">
            <label class="switch-row" style="margin-top: 24px;">
              <span>Active on Portfolio &amp; /blogs/</span>
              <label class="switch">
                <input type="checkbox" id="f-bactive" ${b.active !== false ? "checked" : ""}>
                <span class="slider round"></span>
              </label>
            </label>
          </div>

          <div class="form-group">
            <label class="switch-row" style="margin-top: 10px;">
              <span>Featured Highlight</span>
              <label class="switch">
                <input type="checkbox" id="f-bfeatured" ${b.featured ? "checked" : ""}>
                <span class="slider round"></span>
              </label>
            </label>
          </div>

          <div class="form-group full-width">
            <label for="f-btags">Tags (Comma separated)</label>
            <input type="text" id="f-btags" class="form-input" value="${escapeHtml((b.tags || []).join(", "))}" placeholder="Flutter, BLoC, Isolates, Clean Architecture">
          </div>

          <div class="form-group full-width">
            <label for="f-bcover">Cover Image URL (or Upload to Supabase)</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="text" id="f-bcover" class="form-input" style="flex:1;" value="${escapeHtml(b.coverImageUrl || "")}" placeholder="https://... or ../assets/project-showcases/...">
              <label class="btn btn-secondary" style="cursor:pointer;white-space:nowrap;">
                <span id="blog-cover-upload-label">Upload Cover</span>
                <input type="file" id="f-bcover-file" accept="image/*" style="display:none;">
              </label>
            </div>
          </div>

          <div class="form-group full-width">
            <label for="f-bexcerpt">Short Excerpt (Shown on cards &amp; SEO meta) *</label>
            <textarea id="f-bexcerpt" class="form-textarea" rows="2" placeholder="1-2 crisp sentences summarizing what readers learn...">${escapeHtml(b.excerpt || "")}</textarea>
          </div>

          <div class="form-group full-width">
            <label for="f-bcontent" style="display:flex;justify-content:space-between;">
              <span>Article Content (Markdown &amp; \`\`\`dart code blocks supported) *</span>
              <span id="f-bstats" style="color:#00d9ff;font-size:0.78rem;"></span>
            </label>
            <textarea id="f-bcontent" class="form-textarea" rows="12" style="font-family:'JetBrains Mono',monospace;font-size:0.84rem;" placeholder="## Introduction&#10;&#10;Write your blog article here...">${escapeHtml(b.content || "")}</textarea>
          </div>
        </div>
      </form>
    `;

    const modalEl = modal.open({
      title: isNew ? "Write New Blog Post" : `Edit Blog: ${b.title}`,
      bodyHtml: modalBodyHtml,
      footerHtml: `<button class="btn btn-secondary" id="blog-cancel-btn">Cancel</button><button class="btn btn-primary" id="blog-save-btn">${isNew ? "Publish / Save Blog" : "Save Changes"}</button>`,
      size: "lg"
    });

    const titleInput = modalEl.querySelector("#f-btitle");
    const slugInput = modalEl.querySelector("#f-bslug");
    const contentInput = modalEl.querySelector("#f-bcontent");
    const statsEl = modalEl.querySelector("#f-bstats");

    const updateStats = () => {
      const txt = contentInput.value.trim();
      const words = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
      if (statsEl) statsEl.textContent = `${words} words · ${estimateReadTime(txt)}`;
    };
    updateStats();
    contentInput.addEventListener("input", updateStats);

    if (isNew && !b.slug) {
      titleInput.addEventListener("input", () => {
        if (!slugInput.dataset.touched) {
          slugInput.value = slugify(titleInput.value);
        }
      });
      slugInput.addEventListener("input", () => {
        slugInput.dataset.touched = "1";
      });
    }

    const coverFile = modalEl.querySelector("#f-bcover-file");
    const coverInput = modalEl.querySelector("#f-bcover");
    const coverLabel = modalEl.querySelector("#blog-cover-upload-label");
    coverFile?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (coverLabel) coverLabel.textContent = "Uploading...";
      try {
        toast.info("Uploading cover image to Supabase...");
        const url = await uploadToSupabase(file, "project-images", `blog_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`);
        coverInput.value = url;
        toast.success("Cover uploaded!");
      } catch (err) {
        toast.error("Cover upload failed: " + err.message);
      } finally {
        if (coverLabel) coverLabel.textContent = "Upload Cover";
        coverFile.value = "";
      }
    });

    modalEl.querySelector("#blog-cancel-btn")?.addEventListener("click", () => modal.close());

    modalEl.querySelector("#blog-save-btn")?.addEventListener("click", async () => {
      const title = titleInput.value.trim();
      const content = contentInput.value.trim();
      if (!title || !content) {
        toast.error("Blog title and Markdown content are required.");
        return;
      }

      const rawSlug = slugInput.value.trim() || slugify(title);
      const uniqueSlug = blogs.some((x) => x.id !== b.id && x.slug === rawSlug)
        ? `${rawSlug}-${String(Date.now()).slice(-4)}`
        : rawSlug;
      const excerpt = modalEl.querySelector("#f-bexcerpt").value.trim() || content.replace(/[#`*]/g, "").slice(0, 170).trim() + "…";
      const tags = modalEl
        .querySelector("#f-btags")
        .value.split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const savedBlog = {
        ...b,
        title,
        slug: uniqueSlug,
        category: modalEl.querySelector("#f-bcat").value,
        readTime: modalEl.querySelector("#f-bread").value.trim() || estimateReadTime(content),
        active: modalEl.querySelector("#f-bactive").checked,
        featured: modalEl.querySelector("#f-bfeatured").checked,
        tags,
        coverImageUrl: coverInput.value.trim(),
        excerpt,
        content,
        createdAt: b.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const nextList = [...blogs];
      if (isNew) {
        nextList.unshift(savedBlog);
      } else {
        const idx = nextList.findIndex((x) => x.id === b.id);
        if (idx !== -1) nextList[idx] = savedBlog;
        else nextList.unshift(savedBlog);
      }

      modal.close();
      await saveBlogs(nextList, isNew ? "New blog created!" : "Blog updated!");
    });
  };

  // ---- AI Blog Writer Studio (Local Synthesizer + Optional Admin Gemini Key) ----
  const openAiBlogWriterModal = () => {
    const presets = [
      {
        label: "⚡ Dart Isolates & 120 FPS Lists",
        topic: "How to keep Flutter scrolling and animations at 120 FPS using Dart Isolates, RepaintBoundary, and ListView optimization",
        category: "Performance & Isolates"
      },
      {
        label: "🧱 Clean Architecture Folder Blueprint",
        topic: "Feature-first Clean Architecture folder structure in Flutter with BLoC, UseCases, and Either error handling",
        category: "Clean Architecture"
      },
      {
        label: "🔥 Firebase Auth & Firestore Rules",
        topic: "Securing Firebase Firestore apps in Flutter with role-based Security Rules, App Check, and composite indexes",
        category: "Firebase & Backend"
      },
      {
        label: "🤖 Android MethodChannels in Kotlin",
        topic: "Writing clean Kotlin MethodChannel & EventChannel bridges in Flutter for Bluetooth, biometrics, and hardware sensors",
        category: "Android Native"
      },
      {
        label: "⚖️ Riverpod vs BLoC 2026 Comparison",
        topic: "Choosing between Riverpod and BLoC for scalable Flutter apps with dependency injection and unit testing",
        category: "State Management"
      },
      {
        label: "🚀 Senior Flutter Career Roadmap",
        topic: "What separates a mid-level Flutter developer from a Senior Mobile Architect in technical interviews",
        category: "Career & Insights"
      }
    ];

    let draftBlog = null;
    const savedGeminiKey = localStorage.getItem(ADMIN_GEMINI_KEY_STORAGE) || "";

    const bodyHtml = `
      <div class="ai-generator-container">
        <div class="ai-presets-bar">
          <span class="presets-label">Quick Topic Ideas:</span>
          <div class="ai-preset-chips">
            ${presets.map((p, i) => `<button type="button" class="ai-preset-chip" data-idx="${i}">${escapeHtml(p.label)}</button>`).join("")}
          </div>
        </div>

        <div class="form-group">
          <label for="ai-blog-topic">Blog Topic / Prompt *</label>
          <textarea id="ai-blog-topic" class="form-textarea" rows="3" placeholder="e.g. Explain how to implement offline-first caching and background sync in Flutter using Drift SQLite and Cloud Firestore..."></textarea>
        </div>

        <div class="form-grid" style="margin-top: 10px;">
          <div class="form-group">
            <label for="ai-blog-cat">Category</label>
            <select id="ai-blog-cat" class="form-select">
              ${BLOG_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label for="ai-blog-tone">Writing Style</label>
            <select id="ai-blog-tone" class="form-select">
              <option value="tutorial">Deep Technical Tutorial (with Code)</option>
              <option value="architecture">Architecture &amp; Trade-offs Breakdown</option>
              <option value="checklist">Production Engineering Checklist</option>
              <option value="career">Concise Engineering Insight</option>
            </select>
          </div>
        </div>

        <div class="form-group" style="margin-top:8px;">
          <label for="ai-blog-gemini-key" style="display:flex;justify-content:space-between;">
            <span>Optional Admin Gemini API Key (Leave blank for Instant Local AI Writer)</span>
            <span style="color:#94a3b8;font-size:0.75rem;">Saved only in Admin browser</span>
          </label>
          <input type="password" id="ai-blog-gemini-key" class="form-input" value="${escapeHtml(savedGeminiKey)}" placeholder="Optional AIza... key for custom Gemini 2.5 Flash drafting">
        </div>

        <div style="margin-top: 14px; display:flex; gap:10px; align-items:center;">
          <button type="button" class="btn btn-ai-gradient" id="ai-blog-run-btn" style="flex:1;justify-content:center;">
            <span>✨ Generate Complete Blog Article</span>
          </button>
        </div>

        <div id="ai-blog-progress" class="ai-synth-progress" style="display:none;">
          <div class="admin-spinner" style="width:20px;height:20px;"></div>
          <span id="ai-blog-status">Structuring outline &amp; technical code blocks...</span>
        </div>

        <div id="ai-blog-preview-wrap" class="ai-result-pod" style="display:none;">
          <div class="ai-result-header">
            <span class="ai-result-badge">✨ AI Blog Draft Ready</span>
            <span class="ai-result-ready" id="ai-blog-readtime">5 min read</span>
          </div>
          <div style="padding:12px;">
            <span class="tech-tag" id="ai-blog-prev-cat">Flutter</span>
            <h3 style="margin:8px 0 6px;color:#fff;" id="ai-blog-prev-title"></h3>
            <p style="margin:0 0 10px;color:#94a3b8;font-size:0.88rem;" id="ai-blog-prev-excerpt"></p>
            <pre class="ai-case-text" id="ai-blog-prev-content" style="max-height:220px;overflow:auto;"></pre>
          </div>
        </div>
      </div>
    `;

    const modalEl = modal.open({
      title: "✨ AI Blog Studio — Generate Article",
      bodyHtml,
      footerHtml: `
        <button class="btn btn-secondary" id="ai-blog-close">Close</button>
        <button class="btn btn-secondary" id="ai-blog-edit-btn" disabled>Open in Manual Editor</button>
        <button class="btn btn-primary" id="ai-blog-publish-btn" disabled>Publish Active Now</button>
      `,
      size: "lg"
    });

    const topicEl = modalEl.querySelector("#ai-blog-topic");
    const catEl = modalEl.querySelector("#ai-blog-cat");
    const toneEl = modalEl.querySelector("#ai-blog-tone");
    const keyEl = modalEl.querySelector("#ai-blog-gemini-key");
    const runBtn = modalEl.querySelector("#ai-blog-run-btn");
    const progressEl = modalEl.querySelector("#ai-blog-progress");
    const statusEl = modalEl.querySelector("#ai-blog-status");
    const previewWrap = modalEl.querySelector("#ai-blog-preview-wrap");
    const editBtn = modalEl.querySelector("#ai-blog-edit-btn");
    const publishBtn = modalEl.querySelector("#ai-blog-publish-btn");

    modalEl.querySelectorAll(".ai-preset-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const p = presets[Number(chip.dataset.idx)];
        if (!p) return;
        topicEl.value = p.topic;
        catEl.value = p.category;
        modalEl.querySelectorAll(".ai-preset-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
      });
    });

    runBtn.addEventListener("click", async () => {
      const topic = topicEl.value.trim();
      if (!topic) {
        toast.warning("Please enter a blog topic or click a preset above.");
        topicEl.focus();
        return;
      }

      const apiKey = keyEl.value.trim();
      if (apiKey) localStorage.setItem(ADMIN_GEMINI_KEY_STORAGE, apiKey);
      else localStorage.removeItem(ADMIN_GEMINI_KEY_STORAGE);

      runBtn.disabled = true;
      editBtn.disabled = true;
      publishBtn.disabled = true;
      progressEl.style.display = "flex";
      previewWrap.style.display = "none";

      try {
        if (apiKey.length > 15) {
          statusEl.textContent = "Drafting article with Gemini 2.5 Flash...";
          try {
            draftBlog = await generateBlogWithGemini(topic, catEl.value, toneEl.value, apiKey);
          } catch (gemErr) {
            console.warn("[Admin AI Blog] Gemini failed, using local synthesizer:", gemErr);
            toast.warning("Gemini API unreachable (" + gemErr.message.slice(0, 60) + ") — using Local AI Writer.");
            draftBlog = synthesizeBlogLocally(topic, catEl.value, toneEl.value);
          }
        } else {
          statusEl.textContent = "Synthesizing technical structure & code examples...";
          await new Promise((r) => setTimeout(r, 450));
          draftBlog = synthesizeBlogLocally(topic, catEl.value, toneEl.value);
        }

        modalEl.querySelector("#ai-blog-prev-cat").textContent = draftBlog.category;
        modalEl.querySelector("#ai-blog-prev-title").textContent = draftBlog.title;
        modalEl.querySelector("#ai-blog-prev-excerpt").textContent = draftBlog.excerpt;
        modalEl.querySelector("#ai-blog-prev-content").textContent = draftBlog.content;
        modalEl.querySelector("#ai-blog-readtime").textContent = draftBlog.readTime;

        previewWrap.style.display = "block";
        editBtn.disabled = false;
        publishBtn.disabled = false;
        toast.success("✨ Blog article drafted! Edit it manually or publish live.");
      } finally {
        progressEl.style.display = "none";
        runBtn.disabled = false;
      }
    });

    modalEl.querySelector("#ai-blog-close")?.addEventListener("click", () => modal.close());

    editBtn.addEventListener("click", () => {
      if (!draftBlog) return;
      modal.close();
      openBlogEditor(draftBlog);
    });

    publishBtn.addEventListener("click", async () => {
      if (!draftBlog) return;
      draftBlog.active = true;
      modal.close();
      await saveBlogs([draftBlog, ...blogs], `✨ "${draftBlog.title}" published Active to /blogs/!`);
    });
  };

  renderView();
}

async function generateBlogWithGemini(topic, category, tone, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const prompt = `Write a practical, senior-engineer-level technical blog article for Satwinder Singh (Senior Flutter & Native Android Developer).
Topic: ${topic}
Category: ${category}
Style: ${tone}

Return STRICT JSON only (no markdown wrapper) with keys:
{
  "title": "Concise engaging headline (55-75 chars)",
  "excerpt": "2 crisp sentences summarizing what engineers learn (130-165 chars)",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "content": "Full Markdown article with ## headings, concrete engineering trade-offs, and fenced code snippet where helpful."
}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.65, responseMimeType: "application/json" }
    })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  const parsed = JSON.parse(raw);
  const title = String(parsed.title || topic).trim();
  const content = String(parsed.content || "").trim();
  return {
    id: "blog_ai_" + Date.now(),
    slug: slugify(title),
    title,
    category,
    excerpt: String(parsed.excerpt || "").trim(),
    content,
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 6) : [category, "Flutter"],
    readTime: estimateReadTime(content),
    coverImageUrl: "",
    active: true,
    featured: false,
    generatedByAi: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function synthesizeBlogLocally(topic, category, tone) {
  const tLower = topic.toLowerCase();
  const cleanTitle = topic.length > 74 ? topic.slice(0, 72).replace(/\s+\S*$/, "") : topic.charAt(0).toUpperCase() + topic.slice(1);
  const title = cleanTitle.endsWith(".") ? cleanTitle.slice(0, -1) : cleanTitle;

  let tags = [category, "Flutter", "Dart", "Mobile Architecture"];
  let codeSnippet = `\`\`\`dart\nclass Result<T> {\n  final T? data;\n  final String? error;\n  const Result.ok(this.data) : error = null;\n  const Result.err(this.error) : data = null;\n  bool get isOk => error == null;\n}\n\`\`\``;

  if (/isolate|fps|jank|render|custompainter|perf/.test(tLower)) {
    tags = ["Flutter Performance", "Dart Isolates", "CustomPainter", "120 FPS"];
    codeSnippet = `\`\`\`dart\nFuture<void> startTickerIsolate(SendPort uiPort) async {\n  await Isolate.spawn((SendPort port) {\n    Timer.periodic(const Duration(milliseconds: 32), (_) {\n      port.send({'ts': DateTime.now().millisecondsSinceEpoch});\n    });\n  }, uiPort);\n}\n\`\`\``;
  } else if (/bloc|riverpod|state|provider|cubit/.test(tLower)) {
    tags = ["Flutter", "BLoC", "Riverpod", "State Management"];
    codeSnippet = `\`\`\`dart\n// Keep widgets thin and scope rebuilds cleanly\nfinal countProvider = StateNotifierProvider<CounterNotifier, int>((ref) {\n  return CounterNotifier();\n});\n\`\`\``;
  } else if (/kotlin|android|method|channel|bluetooth|native/.test(tLower)) {
    tags = ["Android Native", "Kotlin", "MethodChannel", "Flutter"];
    codeSnippet = `\`\`\`kotlin\nMethodChannel(flutterEngine.dartExecutor.binaryMessenger, "com.satwinder/native")\n  .setMethodCallHandler { call, result ->\n    if (call.method == "getDeviceInfo") result.success(Build.MODEL)\n    else result.notImplemented()\n  }\n\`\`\``;
  } else if (/firebase|firestore|supabase|rules|backend|sync|drift|offline/.test(tLower)) {
    tags = ["Firebase", "Firestore", "Offline-First", "Flutter"];
    codeSnippet = `\`\`\`dart\n// Atomic local write + deterministic cloud document ID\nawait firestore.collection('records').doc(record.uuid).set(\n  record.toJson(),\n  SetOptions(merge: true),\n);\n\`\`\``;
  }

  const toneIntro =
    tone === "checklist"
      ? "A concise production engineering checklist covering failure modes, verification, and architecture trade-offs."
      : tone === "career"
        ? "Practical engineering lessons learned from shipping cross-platform Flutter and native Android platforms in production."
        : "Production architecture guide breaking down real constraints, testable abstractions, and performance pitfalls.";

  const content = `## Why This Matters in Production\n\n${toneIntro}\n\nWhen teams build real-world mobile systems around **${topic}**, naive prototype patterns break down quickly under slow networks, rapid UI updates, or multi-developer iteration.\n\n## Core Architectural Principles\n\n- **Isolate Business Rules:** Keep core domain logic in pure Dart classes decoupled from Flutter widgets and platform SDKs.\n- **Design for Failure & Latency:** Handle offline drops, retries, and stale asynchronous callbacks with \`mounted\` and deterministic state checks.\n- **Measure Before Optimizing:** Profile widget rebuilds, raster frame times, and memory allocations instead of guessing.\n\n## Implementation Pattern\n\n${codeSnippet}\n\n## Production Checklist\n\n1. Scope widget tree rebuilds narrowly using selectors or localized listeners.\n2. Validate input bounds and permissions both on-device and server-side.\n3. Add unit tests for core state transitions before shipping to production.\n\n## Conclusion\n\nFocusing on clean boundaries around **${category}** keeps mobile releases fast, predictable, and easy for growing engineering teams to maintain.`;

  const excerpt = `${toneIntro} Practical guide on ${category.toLowerCase()} engineering and maintainable Flutter systems.`;

  return {
    id: "blog_ai_" + Date.now(),
    slug: slugify(title),
    title,
    category,
    excerpt: excerpt.slice(0, 180),
    content,
    tags,
    readTime: estimateReadTime(content),
    coverImageUrl: "",
    active: true,
    featured: false,
    generatedByAi: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
