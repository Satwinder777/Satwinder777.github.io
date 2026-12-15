// ============================================================
//  admin/js/modules/achievements.js
//  Full-featured Certificates, Competitions & Achievements CMS
// ============================================================

import { updatePortfolioFields } from "../firebase-admin.js?v=20261215_v03";
import { uploadToSupabase } from "../supabase.js?v=20261215_v08";
import { ACHIEVEMENT_TYPES, ACHIEVEMENT_CATEGORIES } from "../config.js?v=20261215_v03";
import { DEMO_ACHIEVEMENTS } from "../../../achievements/demo-achievements-catalog.js?v=20261215_v01";
import { toast } from "../toast.js";
import { modal } from "../modal.js";

const DEFAULT_SECTION_META = {
  badgeText: "Honors & Credentials",
  title: "Certificates & Achievements",
  subtitle: "Flutter competitions, hackathons, verified certifications, and engineering recognitions.",
  showFilters: true
};

const TYPE_META = {
  Competition: { icon: "🏆", badgeClass: "ach-badge-comp" },
  Hackathon: { icon: "⚡", badgeClass: "ach-badge-hack" },
  Certificate: { icon: "🎓", badgeClass: "ach-badge-cert" },
  Award: { icon: "🥇", badgeClass: "ach-badge-award" },
  Speaker: { icon: "🎤", badgeClass: "ach-badge-speaker" },
  Recognition: { icon: "✨", badgeClass: "ach-badge-rec" }
};

function toAdminPreviewUrl(url = "") {
  const s = String(url || "").trim();
  if (!s) return "";
  if (s.startsWith("/assets/")) return ".." + s;
  return s;
}

function toStoredAssetUrl(url = "") {
  const s = String(url || "").trim();
  if (!s) return "";
  if (s.startsWith("../assets/")) return "/" + s.slice(3);
  return s;
}

function isPdfAsset(url = "") {
  return /\.pdf(\?|#|$)/i.test(String(url || "").trim());
}

export function renderAchievements(container, state, appRouter) {
  const portfolio = state.portfolio || {};
  const rawCmsAchievements = Array.isArray(portfolio.achievements)
    ? portfolio.achievements.map((item, idx) => ({
        ...item,
        order: typeof item.order === "number" ? item.order : idx
      }))
    : [];
  const cmsIds = new Set(rawCmsAchievements.map(a => a.id).filter(Boolean));
  let achievements = portfolio.achievementsCatalogSeeded
    ? rawCmsAchievements
    : [
        ...DEMO_ACHIEVEMENTS.filter(d => !cmsIds.has(d.id)).map((d, idx) => ({
          ...d,
          order: typeof d.order === "number" ? d.order : idx
        })),
        ...rawCmsAchievements
      ];

  let sectionMeta = {
    ...DEFAULT_SECTION_META,
    ...(portfolio.achievementsSection || {})
  };

  let sectionVisibility = {
    about: true,
    stats: true,
    skills: true,
    expertise: true,
    experience: true,
    projects: true,
    achievements: true,
    contributors: true,
    upcoming: true,
    feedback: true,
    contact: true,
    resume: true,
    banner: true,
    ...(portfolio.sectionVisibility || {})
  };

  let filterType = "all";
  let filterStatus = "all"; // all | active | hidden
  let searchQuery = "";
  let sectionConfigOpen = false;

  const persistAchievements = async ({
    nextList = achievements,
    nextSection = sectionMeta,
    nextVis = sectionVisibility,
    toastMsg = "Certificates & Achievements synced to live portfolio!"
  } = {}) => {
    try {
      const normalizedList = nextList.map((item, idx) => ({
        ...item,
        order: idx,
        certificateImageUrl: toStoredAssetUrl(item.certificateImageUrl || "")
      }));

      await updatePortfolioFields({
        achievements: normalizedList,
        achievementsCatalogSeeded: true,
        achievementsSection: nextSection,
        sectionVisibility: nextVis
      });

      state.portfolio.achievements = normalizedList;
      state.portfolio.achievementsCatalogSeeded = true;
      state.portfolio.achievementsSection = nextSection;
      state.portfolio.sectionVisibility = nextVis;

      achievements = normalizedList;
      sectionMeta = nextSection;
      sectionVisibility = nextVis;

      toast.success(toastMsg);
      renderView();
    } catch (e) {
      toast.error("Failed to save: " + e.message);
      if (e.code === "auth-required") {
        appRouter?.showQuickFirebaseConnectModal?.();
      }
    }
  };

  const renderView = () => {
    const activeCount = achievements.filter(a => a.visible !== false).length;
    const hiddenCount = achievements.length - activeCount;
    const competitionCount = achievements.filter(a => ["Competition", "Hackathon", "Award"].includes(a.type)).length;
    const certCount = achievements.filter(a => a.type === "Certificate").length;
    const sectionEnabled = sectionVisibility.achievements !== false;

    const filtered = achievements.filter(a => {
      const matchType = filterType === "all" || (a.type || "Certificate").toLowerCase() === filterType.toLowerCase();
      const isVis = a.visible !== false;
      const matchStatus = filterStatus === "all" || (filterStatus === "active" && isVis) || (filterStatus === "hidden" && !isVis);
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        (a.title || "").toLowerCase().includes(q) ||
        (a.issuer || "").toLowerCase().includes(q) ||
        (a.position || "").toLowerCase().includes(q) ||
        (a.category || "").toLowerCase().includes(q) ||
        (a.credentialId || "").toLowerCase().includes(q) ||
        (a.summary || "").toLowerCase().includes(q) ||
        (a.story || "").toLowerCase().includes(q) ||
        (a.skills || []).some(s => s.toLowerCase().includes(q));
      return matchType && matchStatus && matchQuery;
    });

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">Certificates, Competitions &amp; Achievements</h1>
          <p class="view-subtitle">Add Flutter competitions, hackathons, awards &amp; certificates — upload proof photos/PDFs and control live visibility.</p>
        </div>
        <div class="header-actions" style="flex-wrap:wrap;gap:10px;">
          ${!portfolio.achievementsCatalogSeeded ? `
            <button class="btn btn-secondary" id="sync-demo-achievements-btn" style="border-color:rgba(251,191,36,0.45);color:#fcd34d;">
              <span>Sync 5 Demo Records to Cloud</span>
            </button>
          ` : ""}
          <a href="../#achievements" target="_blank" rel="noopener" class="btn btn-secondary" title="Open portfolio achievements section">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            <span>Open Live Section</span>
          </a>
          <button class="btn btn-ai-gradient" id="quick-flutter-comp-btn">
            <span>🏆 Quick Flutter Competition</span>
          </button>
          <button class="btn btn-primary" id="add-achievement-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <span>Add Certificate / Achievement</span>
          </button>
        </div>
      </div>

      <!-- Master Live Control & Section Customization -->
      <div class="card-box ach-control-card" style="margin-bottom: 20px;">
        <div class="card-box-header" style="margin-bottom: ${sectionConfigOpen ? "16px" : "0"};">
          <div class="card-box-title-wrap">
            <div class="card-header-icon-box" style="background: rgba(245, 158, 11, 0.14); color: #fbbf24; border-color: rgba(245, 158, 11, 0.35);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            </div>
            <div>
              <h3>Live Section Control (${achievements.length} Total &bull; ${activeCount} Active &bull; ${competitionCount} Competitions &bull; ${certCount} Certs)</h3>
              <p class="card-desc">Section automatically shows on your portfolio once you have at least 1 Active item &amp; Live Switch enabled.</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
            <label class="switch-row" style="margin:0;">
              <span>${sectionEnabled ? "Section LIVE" : "Section HIDDEN"}</span>
              <label class="switch">
                <input type="checkbox" id="ach-section-visible-toggle" ${sectionEnabled ? "checked" : ""}>
                <span class="slider round"></span>
              </label>
            </label>
            <button type="button" class="btn btn-sm btn-secondary" id="toggle-ach-settings-btn">
              ${sectionConfigOpen ? "Hide Heading Settings" : "Customize Heading"}
            </button>
          </div>
        </div>

        ${sectionConfigOpen ? `
          <div class="form-grid" style="padding-top:16px;border-top:1px solid rgba(255,255,255,0.08);">
            <div class="form-group">
              <label for="ach-sec-badge">Section Eyebrow Badge</label>
              <input type="text" id="ach-sec-badge" class="form-input" value="${escapeHtml(sectionMeta.badgeText || DEFAULT_SECTION_META.badgeText)}">
            </div>
            <div class="form-group">
              <label for="ach-sec-title">Section Heading</label>
              <input type="text" id="ach-sec-title" class="form-input" value="${escapeHtml(sectionMeta.title || DEFAULT_SECTION_META.title)}">
            </div>
            <div class="form-group full-width">
              <label for="ach-sec-subtitle">Section Subtitle</label>
              <input type="text" id="ach-sec-subtitle" class="form-input" value="${escapeHtml(sectionMeta.subtitle || DEFAULT_SECTION_META.subtitle)}">
            </div>
            <div class="form-group full-width" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <label class="switch-row" style="margin:0;">
                <span>Show Interactive Type Filters on Portfolio</span>
                <label class="switch">
                  <input type="checkbox" id="ach-sec-filters" ${sectionMeta.showFilters !== false ? "checked" : ""}>
                  <span class="slider round"></span>
                </label>
              </label>
              <button type="button" class="btn btn-primary btn-sm" id="save-ach-section-meta-btn">Save Section Settings</button>
            </div>
          </div>
        ` : ""}
      </div>

      <!-- Search & Filter Controls -->
      <div class="filter-bar" style="flex-direction:column;align-items:stretch;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="search-box" style="flex:1;min-width:240px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="ach-search-input" placeholder="Search title, competition, issuer, rank, skill, credential ID..." value="${escapeHtml(searchQuery)}">
          </div>
          <div class="category-tabs">
            <button class="tab-pill ach-status-pill ${filterStatus === "all" ? "active" : ""}" data-status="all">All (${achievements.length})</button>
            <button class="tab-pill ach-status-pill ${filterStatus === "active" ? "active" : ""}" data-status="active">Active (${activeCount})</button>
            <button class="tab-pill ach-status-pill ${filterStatus === "hidden" ? "active" : ""}" data-status="hidden">Hidden (${hiddenCount})</button>
          </div>
        </div>

        <div class="category-tabs">
          <button class="tab-pill ach-type-pill ${filterType === "all" ? "active" : ""}" data-type="all">All Types (${achievements.length})</button>
          ${ACHIEVEMENT_TYPES.map(t => {
            const count = achievements.filter(a => (a.type || "Certificate").toLowerCase() === t.toLowerCase()).length;
            const icon = TYPE_META[t]?.icon || "🏅";
            return `<button class="tab-pill ach-type-pill ${filterType === t ? "active" : ""}" data-type="${escapeHtml(t)}">${icon} ${escapeHtml(t)} (${count})</button>`;
          }).join("")}
        </div>
      </div>

      <!-- Cards Grid -->
      <div class="achievements-admin-wrap">
        ${filtered.length === 0 ? `
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            <h3>${achievements.length === 0 ? "No Certificates or Achievements Added Yet" : "No Matching Records"}</h3>
            <p>${achievements.length === 0
              ? 'Played a Flutter Hackathon / Competition or earned a Certification? Click "🏆 Quick Flutter Competition" or "+ Add Certificate / Achievement" above to publish it live.'
              : "Try clearing your search or switching filters."}</p>
            ${achievements.length === 0 ? `
              <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-ai-gradient" id="empty-quick-comp-btn">🏆 Add Flutter Competition</button>
                <button type="button" class="btn btn-primary" id="empty-add-cert-btn">+ Add Certificate</button>
              </div>
            ` : ""}
          </div>
        ` : `
          <div class="projects-grid">
            ${filtered.map(item => {
              const globalIdx = achievements.findIndex(x => x.id === item.id);
              const tMeta = TYPE_META[item.type] || TYPE_META.Certificate;
              const previewUrl = toAdminPreviewUrl(item.certificateImageUrl);
              const pdfFile = isPdfAsset(previewUrl);
              const isVis = item.visible !== false;
              return `
                <div class="project-card-admin ach-admin-card ${!isVis ? "is-inactive-card" : ""} ${item.featured ? "ach-is-featured" : ""}" data-id="${escapeHtml(item.id)}">
                  <div class="project-thumb-box ach-thumb-box">
                    ${previewUrl && !pdfFile ? `
                      <img src="${escapeHtml(previewUrl)}" alt="${escapeHtml(item.title)}" class="proj-thumb-img" loading="lazy" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';">
                      <div class="ach-fallback-crest" style="display:none;">
                        <span class="ach-crest-emoji">${tMeta.icon}</span>
                        <span class="ach-crest-sub">${escapeHtml(item.type || "Certificate")}</span>
                      </div>
                    ` : pdfFile ? `
                      <div class="ach-fallback-crest ach-pdf-crest">
                        <span class="ach-crest-emoji">📄</span>
                        <span class="ach-crest-sub">PDF Certificate Attached</span>
                      </div>
                    ` : `
                      <div class="ach-fallback-crest">
                        <span class="ach-crest-emoji">${tMeta.icon}</span>
                        <span class="ach-crest-sub">${escapeHtml(item.position || item.type || "Achievement")}</span>
                      </div>
                    `}

                    <div class="project-category-badge ${tMeta.badgeClass}">
                      ${tMeta.icon} ${escapeHtml(item.type || "Certificate")}
                    </div>

                    <div class="project-badges-overlay">
                      ${item.featured ? `
                        <span class="badge badge-featured">
                          <span>⭐ Featured</span>
                        </span>` : ""}
                      <span class="badge ${isVis ? "badge-live" : "badge-hidden"}">
                        ${isVis ? '<span class="status-pulse-dot"></span> Active' : "Hidden"}
                      </span>
                    </div>
                  </div>

                  <div class="project-card-content">
                    <div class="proj-header-block">
                      ${item.position ? `
                        <div class="ach-rank-pill">${escapeHtml(item.position)}</div>
                      ` : ""}
                      <h3 class="proj-card-title">${escapeHtml(item.title)}</h3>
                      <div class="proj-sub-meta">
                        <span>${escapeHtml(item.issuer || "Self / Community")}</span>
                        ${item.date ? `<span class="meta-separator">&bull;</span><span>${escapeHtml(item.date)}</span>` : ""}
                        ${item.category ? `<span class="meta-separator">&bull;</span><span>${escapeHtml(item.category)}</span>` : ""}
                      </div>
                    </div>

                    <p class="proj-card-desc">${escapeHtml(item.summary || item.story || "No description added yet.")}</p>

                    ${item.credentialId ? `
                      <div style="font-size:0.75rem;color:#94a3b8;font-family:'JetBrains Mono',monospace;margin-bottom:8px;">
                        ID: ${escapeHtml(item.credentialId)}
                      </div>
                    ` : ""}

                    <div class="proj-tech-tags">
                      ${(item.skills || []).slice(0, 4).map(s => `<span class="tech-tag">${escapeHtml(s)}</span>`).join("")}
                      ${(item.skills || []).length > 4 ? `<span class="tech-tag-more">+${(item.skills || []).length - 4}</span>` : ""}
                    </div>

                    ${item.credentialUrl || previewUrl ? `
                      <div class="proj-links-row">
                        ${item.credentialUrl ? `
                          <a href="${escapeHtml(item.credentialUrl)}" target="_blank" rel="noopener" class="link-chip link-livedemo">Verify URL ↗</a>
                        ` : ""}
                        ${previewUrl ? `
                          <a href="${escapeHtml(previewUrl)}" target="_blank" rel="noopener" class="link-chip link-github">Open Proof ↗</a>
                        ` : ""}
                      </div>
                    ` : ""}
                  </div>

                  <div class="project-card-actions">
                    <div class="actions-left">
                      <button class="btn-icon ach-move-up" data-id="${escapeHtml(item.id)}" title="Move Up" ${globalIdx <= 0 ? "disabled" : ""}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                      </button>
                      <button class="btn-icon ach-move-down" data-id="${escapeHtml(item.id)}" title="Move Down" ${globalIdx === achievements.length - 1 ? "disabled" : ""}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                      </button>
                      <button class="btn-icon ach-toggle-feat ${item.featured ? "is-featured-btn" : ""}" data-id="${escapeHtml(item.id)}" title="${item.featured ? "Remove Featured Highlight" : "Feature on Top"}">
                        ⭐
                      </button>
                    </div>
                    <div class="right-actions" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                      <button class="btn-toggle-vis ach-toggle-vis ${isVis ? "is-active" : "is-inactive"}" data-id="${escapeHtml(item.id)}" title="Show/Hide on Website">
                        <span class="status-pulse-dot" style="background:${isVis ? "#10b981" : "#64748b"};"></span>
                        <span>${isVis ? "Active" : "Hidden"}</span>
                      </button>
                      <button class="btn btn-sm btn-ghost ach-edit-btn" data-id="${escapeHtml(item.id)}" title="Edit">Edit</button>
                      <button class="btn-icon ach-dup-btn" data-id="${escapeHtml(item.id)}" title="Duplicate">⧉</button>
                      <button class="btn-icon btn-icon-danger ach-del-btn" data-id="${escapeHtml(item.id)}" title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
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

    attachListeners();
  };

  const attachListeners = () => {
    container.querySelector("#add-achievement-btn")?.addEventListener("click", () => openAchievementEditor(null, false));
    container.querySelector("#empty-add-cert-btn")?.addEventListener("click", () => openAchievementEditor(null, false));
    container.querySelector("#quick-flutter-comp-btn")?.addEventListener("click", () => openAchievementEditor(null, true));
    container.querySelector("#empty-quick-comp-btn")?.addEventListener("click", () => openAchievementEditor(null, true));
    container.querySelector("#sync-demo-achievements-btn")?.addEventListener("click", async () => {
      await persistAchievements({
        nextList: achievements,
        toastMsg: "All 5 demo achievements synced to Firestore!"
      });
    });

    container.querySelector("#toggle-ach-settings-btn")?.addEventListener("click", () => {
      sectionConfigOpen = !sectionConfigOpen;
      renderView();
    });

    container.querySelector("#ach-section-visible-toggle")?.addEventListener("change", async (e) => {
      const checked = e.target.checked;
      const nextVis = { ...sectionVisibility, achievements: checked };
      await persistAchievements({
        nextVis,
        toastMsg: checked ? "Certificates & Achievements section enabled!" : "Certificates & Achievements section hidden!"
      });
    });

    container.querySelector("#save-ach-section-meta-btn")?.addEventListener("click", async () => {
      const badgeText = container.querySelector("#ach-sec-badge")?.value.trim() || DEFAULT_SECTION_META.badgeText;
      const title = container.querySelector("#ach-sec-title")?.value.trim() || DEFAULT_SECTION_META.title;
      const subtitle = container.querySelector("#ach-sec-subtitle")?.value.trim() || DEFAULT_SECTION_META.subtitle;
      const showFilters = container.querySelector("#ach-sec-filters")?.checked !== false;
      await persistAchievements({
        nextSection: { badgeText, title, subtitle, showFilters },
        toastMsg: "Section headings & filter settings saved!"
      });
    });

    const searchInput = container.querySelector("#ach-search-input");
    searchInput?.addEventListener("input", e => {
      const pos = e.target.selectionStart;
      searchQuery = e.target.value;
      renderView();
      const refreshed = container.querySelector("#ach-search-input");
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(pos, pos);
      }
    });

    container.querySelectorAll(".ach-status-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        filterStatus = btn.dataset.status || "all";
        renderView();
      });
    });

    container.querySelectorAll(".ach-type-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        filterType = btn.dataset.type || "all";
        renderView();
      });
    });

    container.querySelectorAll(".ach-move-up").forEach(btn => {
      btn.addEventListener("click", async () => {
        const idx = achievements.findIndex(x => x.id === btn.dataset.id);
        if (idx <= 0) return;
        const nextList = [...achievements];
        [nextList[idx - 1], nextList[idx]] = [nextList[idx], nextList[idx - 1]];
        await persistAchievements({ nextList, toastMsg: "Order updated!" });
      });
    });

    container.querySelectorAll(".ach-move-down").forEach(btn => {
      btn.addEventListener("click", async () => {
        const idx = achievements.findIndex(x => x.id === btn.dataset.id);
        if (idx === -1 || idx >= achievements.length - 1) return;
        const nextList = [...achievements];
        [nextList[idx], nextList[idx + 1]] = [nextList[idx + 1], nextList[idx]];
        await persistAchievements({ nextList, toastMsg: "Order updated!" });
      });
    });

    container.querySelectorAll(".ach-toggle-vis").forEach(btn => {
      btn.addEventListener("click", async () => {
        const idx = achievements.findIndex(x => x.id === btn.dataset.id);
        if (idx === -1) return;
        const nextList = [...achievements];
        const nextVis = nextList[idx].visible === false;
        nextList[idx] = { ...nextList[idx], visible: nextVis, updatedAt: new Date().toISOString() };
        await persistAchievements({
          nextList,
          toastMsg: nextVis ? "Achievement set Active on website!" : "Achievement hidden from website."
        });
      });
    });

    container.querySelectorAll(".ach-toggle-feat").forEach(btn => {
      btn.addEventListener("click", async () => {
        const idx = achievements.findIndex(x => x.id === btn.dataset.id);
        if (idx === -1) return;
        const nextList = [...achievements];
        const nextFeat = !nextList[idx].featured;
        nextList[idx] = { ...nextList[idx], featured: nextFeat, updatedAt: new Date().toISOString() };
        await persistAchievements({
          nextList,
          toastMsg: nextFeat ? "Pinned as Featured Achievement!" : "Removed Featured highlight."
        });
      });
    });

    container.querySelectorAll(".ach-edit-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = achievements.find(x => x.id === btn.dataset.id);
        if (item) openAchievementEditor(item, false);
      });
    });

    container.querySelectorAll(".ach-dup-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const src = achievements.find(x => x.id === btn.dataset.id);
        if (!src) return;
        const clone = {
          ...src,
          id: "ach_" + Date.now(),
          title: `${src.title} (Copy)`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        openAchievementEditor(clone, false);
      });
    });

    container.querySelectorAll(".ach-del-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = achievements.find(x => x.id === btn.dataset.id);
        if (!item) return;
        modal.confirm({
          title: "Delete Achievement / Certificate?",
          message: `Remove "${item.title}" permanently from your portfolio?`,
          confirmText: "Delete Permanently",
          isDanger: true,
          onConfirm: async () => {
            const nextList = achievements.filter(x => x.id !== item.id);
            await persistAchievements({ nextList, toastMsg: "Achievement deleted." });
          }
        });
      });
    });
  };

  const openAchievementEditor = (existingItem, isCompetitionTemplate = false) => {
    const isNew = !existingItem || !achievements.some(x => x.id === existingItem.id);
    const nowMonth = new Date().toISOString().slice(0, 7);

    const item = existingItem || (isCompetitionTemplate ? {
      id: "ach_" + Date.now(),
      title: "",
      type: "Competition",
      category: "Flutter",
      issuer: "",
      position: "🏆 Winner / Finalist",
      date: nowMonth,
      credentialId: "",
      credentialUrl: "",
      certificateImageUrl: "",
      summary: "",
      story: "Competition Challenge:\nWhat problem the Flutter competition focused on.\n\nWhat I Built:\nKey architecture (Clean Architecture / BLoC / Isolates / Impeller UI) & features shipped under competition deadlines.\n\nAchievement & Takeaway:\nFinal rank/outcome and feedback from judges.",
      skills: ["Flutter", "Dart", "Clean Architecture", "BLoC"],
      featured: true,
      visible: true,
      createdAt: new Date().toISOString()
    } : {
      id: "ach_" + Date.now(),
      title: "",
      type: "Certificate",
      category: "Flutter",
      issuer: "",
      position: "🎓 Verified Credential",
      date: nowMonth,
      credentialId: "",
      credentialUrl: "",
      certificateImageUrl: "",
      summary: "",
      story: "",
      skills: ["Flutter", "Dart"],
      featured: false,
      visible: true,
      createdAt: new Date().toISOString()
    });

    const rankPresets = [
      "🏆 1st Place Winner",
      "🥈 2nd Place Runner Up",
      "🥉 3rd Place Winner",
      "🏅 Top Finalist",
      "⚡ Hackathon Winner",
      "🎓 Verified Certificate",
      "🎤 Invited Speaker",
      "⭐ Top Performer"
    ];

    const bodyHtml = `
      <form id="ach-editor-form" class="editor-form">
        <div class="form-grid">
          <div class="form-group full-width">
            <label for="f-atitle">Title (Competition Name / Certificate Name) *</label>
            <input type="text" id="f-atitle" class="form-input" required value="${escapeHtml(item.title)}" placeholder="e.g. Winner — Flutter Buildathon 2026 OR Google Associate Android Developer">
          </div>

          <div class="form-group">
            <label for="f-atype">Record Type *</label>
            <select id="f-atype" class="form-select">
              ${ACHIEVEMENT_TYPES.map(t => `<option value="${escapeHtml(t)}" ${item.type === t ? "selected" : ""}>${TYPE_META[t]?.icon || "🏅"} ${escapeHtml(t)}</option>`).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="f-acat">Domain Category *</label>
            <select id="f-acat" class="form-select">
              ${ACHIEVEMENT_CATEGORIES.map(c => `<option value="${escapeHtml(c)}" ${item.category === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="f-aissuer">Issuing Org / Competition Host *</label>
            <input type="text" id="f-aissuer" class="form-input" required value="${escapeHtml(item.issuer)}" placeholder="e.g. Google Developers, Flutter India, Coursera, Hackathon Host">
          </div>

          <div class="form-group">
            <label for="f-adate">Date / Month (e.g. Dec 2026 or 2026-12)</label>
            <input type="text" id="f-adate" class="form-input" value="${escapeHtml(item.date || "")}" placeholder="e.g. Dec 2026">
          </div>

          <div class="form-group full-width">
            <label for="f-aposition">Rank / Position / Credential Badge</label>
            <input type="text" id="f-aposition" class="form-input" value="${escapeHtml(item.position || "")}" placeholder="e.g. 🏆 1st Place Winner or 🎓 Verified Credential">
            <div class="ai-preset-chips" style="margin-top:8px;">
              ${rankPresets.map(p => `<button type="button" class="ai-preset-chip ach-rank-preset" data-val="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join("")}
            </div>
          </div>

          <div class="form-group">
            <label for="f-acred-id">Credential / Team ID (Optional)</label>
            <input type="text" id="f-acred-id" class="form-input" value="${escapeHtml(item.credentialId || "")}" placeholder="e.g. FL-HACK-2026-09">
          </div>

          <div class="form-group">
            <label for="f-acred-url">Official Verification / Competition Link</label>
            <input type="url" id="f-acred-url" class="form-input" value="${escapeHtml(item.credentialUrl || "")}" placeholder="https://...">
          </div>

          <div class="form-group full-width">
            <label for="f-aimg">Certificate Photo / Trophy Image or PDF URL</label>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <input type="text" id="f-aimg" class="form-input" style="flex:1;min-width:220px;" value="${escapeHtml(item.certificateImageUrl || "")}" placeholder="Paste public URL or click Upload Certificate / Photo →">
              <label class="btn btn-secondary" style="cursor:pointer;white-space:nowrap;">
                <span id="ach-upload-label">Upload Image / PDF</span>
                <input type="file" id="f-aimg-file" accept="image/*,.pdf" style="display:none;">
              </label>
              <button type="button" class="btn btn-ghost btn-sm" id="ach-clear-img-btn">Clear</button>
            </div>
            <div id="ach-img-preview-box" style="margin-top:10px;${item.certificateImageUrl ? "" : "display:none;"}">
              ${item.certificateImageUrl && !isPdfAsset(item.certificateImageUrl) ? `
                <img id="ach-img-preview-el" src="${escapeHtml(toAdminPreviewUrl(item.certificateImageUrl))}" alt="Certificate preview" style="max-height:140px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);object-fit:contain;">
              ` : item.certificateImageUrl ? `
                <div style="padding:10px 14px;border-radius:10px;border:1px solid rgba(0,217,255,0.3);background:rgba(0,217,255,0.08);font-size:0.84rem;color:#67e8f9;">📄 PDF Certificate attached: ${escapeHtml(item.certificateImageUrl)}</div>
              ` : ""}
            </div>
          </div>

          <div class="form-group full-width">
            <label for="f-asummary">Card Summary (1-2 crisp lines shown on card) *</label>
            <textarea id="f-asummary" class="form-textarea" rows="2" placeholder="Built a real-time Flutter app under 24 hours and secured 1st place among 80+ teams...">${escapeHtml(item.summary || "")}</textarea>
          </div>

          <div class="form-group full-width">
            <label for="f-astory">Full Competition Journey / Achievement Walkthrough (Shown inside Modal)</label>
            <textarea id="f-astory" class="form-textarea" rows="5" placeholder="Describe the competition rules, architecture you built, challenges overcome, judges' feedback, and key learnings...">${escapeHtml(item.story || "")}</textarea>
          </div>

          <div class="form-group full-width">
            <label for="f-askills">Skills / Tech Tags (Comma separated)</label>
            <input type="text" id="f-askills" class="form-input" value="${escapeHtml((item.skills || []).join(", "))}" placeholder="Flutter, Dart, BLoC, Firebase, Impeller">
          </div>

          <div class="form-group">
            <label class="switch-row" style="margin-top:6px;">
              <span>Visible on Live Portfolio</span>
              <label class="switch">
                <input type="checkbox" id="f-avisible" ${item.visible !== false ? "checked" : ""}>
                <span class="slider round"></span>
              </label>
            </label>
          </div>

          <div class="form-group">
            <label class="switch-row" style="margin-top:6px;">
              <span>Featured Gold Highlight</span>
              <label class="switch">
                <input type="checkbox" id="f-afeatured" ${item.featured ? "checked" : ""}>
                <span class="slider round"></span>
              </label>
            </label>
          </div>
        </div>
      </form>
    `;

    const modalEl = modal.open({
      title: isNew
        ? (isCompetitionTemplate ? "🏆 Add Competition Achievement" : "🎓 Add Certificate / Achievement")
        : `Edit: ${item.title}`,
      bodyHtml,
      footerHtml: `
        <button class="btn btn-secondary" id="ach-cancel-btn">Cancel</button>
        <button class="btn btn-primary" id="ach-save-btn">${isNew ? "Publish to Portfolio" : "Save Changes"}</button>
      `,
      size: "lg"
    });

    const posInput = modalEl.querySelector("#f-aposition");
    modalEl.querySelectorAll(".ach-rank-preset").forEach(chip => {
      chip.addEventListener("click", () => {
        if (posInput) posInput.value = chip.dataset.val || "";
      });
    });

    const imgInput = modalEl.querySelector("#f-aimg");
    const fileInput = modalEl.querySelector("#f-aimg-file");
    const uploadLabel = modalEl.querySelector("#ach-upload-label");
    const previewBox = modalEl.querySelector("#ach-img-preview-box");

    const refreshPreview = () => {
      const val = imgInput?.value.trim() || "";
      if (!previewBox) return;
      if (!val) {
        previewBox.style.display = "none";
        previewBox.innerHTML = "";
        return;
      }
      previewBox.style.display = "block";
      if (isPdfAsset(val)) {
        previewBox.innerHTML = `<div style="padding:10px 14px;border-radius:10px;border:1px solid rgba(0,217,255,0.3);background:rgba(0,217,255,0.08);font-size:0.84rem;color:#67e8f9;">📄 PDF Certificate attached</div>`;
      } else {
        previewBox.innerHTML = `<img src="${escapeHtml(toAdminPreviewUrl(val))}" alt="Certificate preview" style="max-height:140px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);object-fit:contain;">`;
      }
    };

    imgInput?.addEventListener("input", refreshPreview);

    modalEl.querySelector("#ach-clear-img-btn")?.addEventListener("click", () => {
      if (imgInput) imgInput.value = "";
      refreshPreview();
    });

    fileInput?.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (uploadLabel) uploadLabel.textContent = "Uploading...";
      try {
        toast.info("Uploading certificate / proof asset...");
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "");
        const bucket = isPdfAsset(file.name) ? "resume" : "project-images";
        const url = await uploadToSupabase(file, bucket, `ach_${Date.now()}_${safeName}`);
        if (imgInput) imgInput.value = url;
        refreshPreview();
        toast.success("Certificate asset uploaded!");
      } catch (err) {
        toast.error("Upload failed: " + err.message);
      } finally {
        if (uploadLabel) uploadLabel.textContent = "Upload Image / PDF";
        fileInput.value = "";
      }
    });

    modalEl.querySelector("#ach-cancel-btn")?.addEventListener("click", () => modal.close());

    modalEl.querySelector("#ach-save-btn")?.addEventListener("click", async () => {
      const title = modalEl.querySelector("#f-atitle").value.trim();
      const issuer = modalEl.querySelector("#f-aissuer").value.trim();
      const summary = modalEl.querySelector("#f-asummary").value.trim();
      const story = modalEl.querySelector("#f-astory").value.trim();

      if (!title || !issuer) {
        toast.error("Title and Issuing Organization / Competition Host are required.");
        return;
      }

      const skills = modalEl
        .querySelector("#f-askills")
        .value.split(",")
        .map(s => s.trim())
        .filter(Boolean);

      const savedRecord = {
        ...item,
        title,
        type: modalEl.querySelector("#f-atype").value,
        category: modalEl.querySelector("#f-acat").value,
        issuer,
        date: modalEl.querySelector("#f-adate").value.trim(),
        position: modalEl.querySelector("#f-aposition").value.trim(),
        credentialId: modalEl.querySelector("#f-acred-id").value.trim(),
        credentialUrl: modalEl.querySelector("#f-acred-url").value.trim(),
        certificateImageUrl: toStoredAssetUrl(modalEl.querySelector("#f-aimg").value.trim()),
        summary: summary || story.slice(0, 160),
        story,
        skills,
        visible: modalEl.querySelector("#f-avisible").checked,
        featured: modalEl.querySelector("#f-afeatured").checked,
        createdAt: item.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const nextList = [...achievements];
      if (isNew) {
        nextList.unshift(savedRecord);
      } else {
        const idx = nextList.findIndex(x => x.id === item.id);
        if (idx !== -1) nextList[idx] = savedRecord;
        else nextList.unshift(savedRecord);
      }

      modal.close();
      await persistAchievements({
        nextList,
        toastMsg: isNew ? "Achievement published to portfolio!" : "Achievement updated!"
      });
    });
  };

  renderView();
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
