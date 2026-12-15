// ============================================================
//  admin/js/modules/settings.js
//  Security PIN, Cloud Diagnostics, JSON Backup & Restore
// ============================================================

import { getPortfolioData, updatePortfolioFields, pingFirestoreLatency, auth } from "../firebase-admin.js";
import {
  SUPABASE_CONFIG,
  getStorageConfig,
  saveSupabaseConfig,
  saveGithubStorageConfig,
  resetStorageConfig,
  testStorageConnectivity
} from "../supabase.js?v=20261215_v07";
import { authService } from "../auth.js";
import { ADMIN_CONFIG } from "../config.js";
import { toast } from "../toast.js";
import { modal } from "../modal.js";

export function renderSettings(container, state, appRouter) {
  const portfolio = state.portfolio || {};
  let showPinText = false;
  let testPingLatency = null;
  let pingStatusError = null;
  let supabaseStatus = null;

  const isWebGLActive = () => {
    try {
      const c = document.getElementById("fluid-canvas");
      if (!c) return false;
      return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  };

  const renderView = () => {
    const storageCfg = getStorageConfig();
    const projectsCount = Array.isArray(portfolio.projects) ? portfolio.projects.length : 0;
    const expCount = Array.isArray(portfolio.experience) ? portfolio.experience.length : 0;
    const skillsCount = Array.isArray(portfolio.technicalArsenal)
      ? portfolio.technicalArsenal.length
      : (portfolio.skills && typeof portfolio.skills === "object"
          ? Object.values(portfolio.skills).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
          : 0);
    const approxSizeKb = Math.max(2, Math.round(JSON.stringify(portfolio).length / 1024));

    container.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">System Settings & Security</h1>
          <p class="view-subtitle">Master PIN credentials, cloud diagnostics, and disaster recovery backup/restore.</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" id="btn-lock-session">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
            Lock Admin Now
          </button>
        </div>
      </div>

      <div class="settings-grid">
        <!-- Master Access PIN Security -->
        <div class="card-box">
          <div class="card-box-header">
            <div class="card-box-title-wrap">
              <div class="card-header-icon-box" style="background: rgba(14, 165, 233, 0.15); color: #0ea5e9; border-color: rgba(14, 165, 233, 0.3);">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
              </div>
              <div>
                <h3>Admin Master Passcode / PIN</h3>
                <p class="card-desc">Private passcode required to authenticate and unlock this admin dashboard.</p>
              </div>
            </div>
            <button class="btn btn-sm btn-secondary" id="toggle-pin-visibility" type="button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              ${showPinText ? "Hide Characters" : "Reveal Characters"}
            </button>
          </div>

          <form id="pin-change-form" class="editor-form" style="margin-top: 20px;">
            <div class="form-group">
              <label for="old-pin">Current Master PIN / Passcode</label>
              <input type="${showPinText ? "text" : "password"}" id="old-pin" class="form-input" required placeholder="Enter current passcode">
            </div>
            <div class="form-group">
              <label for="new-pin">New Master Passcode</label>
              <input type="${showPinText ? "text" : "password"}" id="new-pin" class="form-input" required placeholder="Minimum 4 characters or numbers">
            </div>
            <div class="form-group">
              <label for="confirm-pin">Confirm New Passcode</label>
              <input type="${showPinText ? "text" : "password"}" id="confirm-pin" class="form-input" required placeholder="Re-enter to confirm">
            </div>
            <div style="margin-top: 14px; display: flex; justify-content: flex-end;">
              <button type="submit" class="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                Update Master PIN
              </button>
            </div>
          </form>
        </div>

        <!-- Cloud Infrastructure Diagnostics -->
        <div class="card-box">
          <div class="card-box-header">
            <div class="card-box-title-wrap">
              <div class="card-header-icon-box" style="background: rgba(16, 185, 129, 0.15); color: #10b981; border-color: rgba(16, 185, 129, 0.3);">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>
              </div>
              <div>
                <h3>Cloud Infrastructure Health</h3>
                <p class="card-desc">Status of Firebase, Firestore documents, Supabase buckets, and WebGL engine.</p>
              </div>
            </div>
            <button class="btn btn-sm btn-secondary" id="btn-ping-test">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              Ping Latency
            </button>
          </div>

          <div class="diag-list" style="margin-top: 16px;">
            <div class="diag-item">
              <div class="diag-info">
                <span class="health-beacon ${auth.currentUser ? "is-online" : ""}" style="${auth.currentUser ? "" : "background:#f59e0b;"}"></span>
                <div>
                  <strong>Firebase Core Auth</strong>
                  <span class="diag-sub">Project: <code>satwinder-portfolio</code> · ${auth.currentUser ? escapeHtml(auth.currentUser.email) : "PIN Mode (Not signed into Firebase)"}</span>
                </div>
              </div>
              <span class="badge ${auth.currentUser ? "badge-success" : "badge-warning"}">${auth.currentUser ? "Authenticated" : "PIN Mode"}</span>
            </div>

            <div class="diag-item">
              <div class="diag-info">
                <span class="health-beacon ${pingStatusError || Object.keys(state.syncErrors || {}).length ? "" : "is-online"}" style="${pingStatusError || Object.keys(state.syncErrors || {}).length ? "background:#ef4444;" : ""}"></span>
                <div>
                  <strong>Firestore Realtime Sync</strong>
                  <span class="diag-sub">Document: <code>portfolio / satwinder</code></span>
                </div>
              </div>
              <span class="badge ${pingStatusError ? "badge-danger" : (Object.keys(state.syncErrors || {}).length ? "badge-warning" : "badge-success")}">
                ${pingStatusError ? "Probe Failed" : (testPingLatency !== null ? `${testPingLatency}ms Server RTT` : (Object.keys(state.syncErrors || {}).length ? "Partial (Rules)" : "Synchronized"))}
              </span>
            </div>

            <div class="diag-item">
              <div class="diag-info">
                <span class="health-beacon ${supabaseStatus === false ? "" : "is-online"}" style="${supabaseStatus === false ? "background:#ef4444;" : ""}"></span>
                <div>
                  <strong>Media Upload Storage</strong>
                  <span class="diag-sub">${storageCfg.ghToken ? `GitHub Repo: <code>${escapeHtml(storageCfg.ghRepo)}</code>` : `Supabase: <code>${escapeHtml(storageCfg.sbUrl)}</code>`}</span>
                </div>
              </div>
              <span class="badge ${supabaseStatus === null ? "badge-info" : (supabaseStatus ? "badge-success" : "badge-danger")}">
                ${supabaseStatus === null ? (storageCfg.ghToken ? "GitHub Ready" : "Configured") : (supabaseStatus ? "Reachable" : "Unreachable")}
              </span>
            </div>

            <div class="diag-item">
              <div class="diag-info">
                <span class="health-beacon ${isWebGLActive() ? "is-online" : ""}"></span>
                <div>
                  <strong>WebGL Fluid Holographic Canvas</strong>
                  <span class="diag-sub">Rendering Engine: ${isWebGLActive() ? "WebGL Fluid Simulation" : "Fallback / Disabled"}</span>
                </div>
              </div>
              <span class="badge ${isWebGLActive() ? "badge-success" : "badge-neutral"}">${isWebGLActive() ? "Active" : "Inactive"}</span>
            </div>

            <div class="diag-item">
              <div class="diag-info">
                <span class="health-beacon is-online"></span>
                <div>
                  <strong>Security Guard & Auto-Lock</strong>
                  <span class="diag-sub">Inactivity Timeout: ${ADMIN_CONFIG.inactivityTimeoutMinutes} Minutes</span>
                </div>
              </div>
              <span class="badge badge-neutral">Active</span>
            </div>
          </div>
        </div>

        <!-- Cloud Storage & Media Upload Config -->
        <div class="card-box full-width">
          <div class="card-box-header">
            <div class="card-box-title-wrap">
              <div class="card-header-icon-box" style="background: rgba(0, 217, 255, 0.15); color: #00d9ff; border-color: rgba(0, 217, 255, 0.3);">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              </div>
              <div>
                <h3>Cloud Storage &amp; Media Upload Provider</h3>
                <p class="card-desc">Powers PDF &amp; image uploads in Resume Studio, Profile &amp; Brand, and Projects CMS. Stored locally in your admin browser only.</p>
              </div>
            </div>
            <span class="badge ${storageCfg.ghToken ? "badge-success" : "badge-info"}">
              Active: ${storageCfg.ghToken ? "GitHub Repo Upload" : "Supabase Storage"}
            </span>
          </div>

          <div class="backup-actions-grid" style="margin-top: 18px;">
            <div class="backup-card">
              <div class="backup-card-body" style="width: 100%;">
                <h4>GitHub Repo Upload (Free &amp; Permanent)</h4>
                <p style="margin-bottom: 12px;">Uploads Resume PDFs &amp; images directly to <code>assets/uploads/</code> in your repository using a Fine-Grained Personal Access Token (Contents: Read &amp; Write).</p>
                <div class="form-group" style="margin-bottom: 10px;">
                  <label for="gh-upload-repo">Repository (owner/name)</label>
                  <input type="text" id="gh-upload-repo" class="form-input" value="${escapeHtml(storageCfg.ghRepo)}" placeholder="Satwinder777/Satwinder777.github.io">
                </div>
                <div class="form-group" style="margin-bottom: 12px;">
                  <label for="gh-upload-token">GitHub Personal Access Token</label>
                  <input type="password" id="gh-upload-token" class="form-input" value="${escapeHtml(storageCfg.ghToken)}" placeholder="github_pat_... (stored in browser localStorage)">
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                  <button type="button" class="btn btn-primary btn-sm" id="save-gh-storage-btn">Save GitHub Uploader</button>
                  <button type="button" class="btn btn-secondary btn-sm" id="clear-gh-storage-btn">Clear Token</button>
                </div>
              </div>
            </div>

            <div class="backup-card">
              <div class="backup-card-body" style="width: 100%;">
                <h4>Supabase Storage Endpoint</h4>
                <p style="margin-bottom: 12px;">Use an active Supabase project URL &amp; Anon Key (unpause your Supabase project or paste a new project's credentials).</p>
                <div class="form-group" style="margin-bottom: 10px;">
                  <label for="sb-upload-url">Supabase Project URL</label>
                  <input type="url" id="sb-upload-url" class="form-input" value="${escapeHtml(storageCfg.sbUrl)}" placeholder="https://your-project.supabase.co">
                </div>
                <div class="form-group" style="margin-bottom: 12px;">
                  <label for="sb-upload-key">Supabase Anon Key</label>
                  <input type="password" id="sb-upload-key" class="form-input" value="${escapeHtml(storageCfg.sbKey)}" placeholder="eyJ...">
                </div>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                  <button type="button" class="btn btn-primary btn-sm" id="save-sb-storage-btn">Save Supabase Config</button>
                  <button type="button" class="btn btn-secondary btn-sm" id="reset-storage-btn">Reset Defaults</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Disaster Recovery & Full JSON Backup -->
        <div class="card-box full-width">
          <div class="card-box-header">
            <div class="card-box-title-wrap">
              <div class="card-header-icon-box" style="background: rgba(168, 85, 247, 0.15); color: #a855f7; border-color: rgba(168, 85, 247, 0.3);">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              </div>
              <div>
                <h3>Disaster Recovery & Portfolio Snapshot</h3>
                <p class="card-desc">Export a complete snapshot of all portfolio fields (projects, milestones, profile, skills, banner) as a JSON file, or restore from a previous backup.</p>
              </div>
            </div>
            <div class="snapshot-metrics-pills">
              <span class="badge badge-neutral">${projectsCount} Projects</span>
              <span class="badge badge-neutral">${expCount} Milestones</span>
              <span class="badge badge-neutral">${skillsCount} Skills</span>
              <span class="badge badge-info">~${approxSizeKb} KB</span>
            </div>
          </div>

          <div class="backup-actions-grid" style="margin-top: 20px;">
            <div class="backup-card">
              <div class="backup-card-icon" style="color: #0ea5e9;">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              </div>
              <div class="backup-card-body">
                <h4>Export Live Snapshot</h4>
                <p>Download a single portable JSON backup file containing all live portfolio content.</p>
                <button class="btn btn-primary" id="export-json-btn">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Export Portfolio Backup (.json)
                </button>
              </div>
            </div>

            <div class="backup-card">
              <div class="backup-card-icon" style="color: #a855f7;">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              </div>
              <div class="backup-card-body">
                <h4>Restore from Backup</h4>
                <p>Upload a previously exported JSON backup to synchronize and overwrite live portfolio data.</p>
                <label class="btn btn-secondary file-upload-label" style="cursor: pointer; display: inline-flex;">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  Select Backup JSON File
                  <input type="file" id="import-json-input" accept=".json" style="display: none;">
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Toggle PIN visibility in place without wiping entered values
    container.querySelector("#toggle-pin-visibility")?.addEventListener("click", () => {
      showPinText = !showPinText;
      const typeVal = showPinText ? "text" : "password";
      ["#old-pin", "#new-pin", "#confirm-pin"].forEach(sel => {
        const inp = container.querySelector(sel);
        if (inp) inp.type = typeVal;
      });
      const btn = container.querySelector("#toggle-pin-visibility");
      if (btn) {
        btn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          ${showPinText ? "Hide Characters" : "Reveal Characters"}
        `;
      }
    });

    container.querySelector("#btn-lock-session")?.addEventListener("click", () => {
      authService.logout();
      toast.info("Admin session locked.");
    });

    // Real latency & endpoint diagnostics
    container.querySelector("#btn-ping-test")?.addEventListener("click", async () => {
      toast.info("Measuring Cloud Firestore & Supabase Storage latency...");
      pingStatusError = null;
      try {
        const duration = await pingFirestoreLatency();
        testPingLatency = duration;
        toast.success(`Firestore server roundtrip: ${duration}ms`);
      } catch (err) {
        pingStatusError = err?.message || "Failed";
        testPingLatency = null;
        toast.error("Firestore ping failed: " + pingStatusError);
      }

      const conn = await testStorageConnectivity();
      supabaseStatus = storageCfg.ghToken ? (conn.githubOk || conn.supabaseOk) : conn.supabaseOk;

      renderView();
    });

    // Save GitHub Repo Uploader
    container.querySelector("#save-gh-storage-btn")?.addEventListener("click", async () => {
      const repo = container.querySelector("#gh-upload-repo")?.value.trim();
      const token = container.querySelector("#gh-upload-token")?.value.trim();
      if (!repo || !token) {
        toast.error("Please enter both repository name and GitHub token.");
        return;
      }
      saveGithubStorageConfig({ repo, token, branch: "main" });
      toast.info("Verifying GitHub repository write access...");
      const conn = await testStorageConnectivity();
      supabaseStatus = conn.githubOk;
      if (conn.githubOk) {
        toast.success("GitHub Repo Uploader connected! You can now upload PDFs & images directly.");
      } else {
        toast.warning("Saved token, but repo push access check failed. Verify token has Contents: Read & Write permission.");
      }
      renderView();
    });

    container.querySelector("#clear-gh-storage-btn")?.addEventListener("click", () => {
      saveGithubStorageConfig({ repo: "Satwinder777/Satwinder777.github.io", token: "", branch: "main" });
      supabaseStatus = null;
      toast.info("GitHub upload token cleared.");
      renderView();
    });

    container.querySelector("#save-sb-storage-btn")?.addEventListener("click", async () => {
      const url = container.querySelector("#sb-upload-url")?.value.trim();
      const anonKey = container.querySelector("#sb-upload-key")?.value.trim();
      if (!url || !anonKey) {
        toast.error("Please enter both Supabase URL and Anon Key.");
        return;
      }
      saveSupabaseConfig({ url, anonKey });
      toast.info("Testing Supabase Storage connectivity...");
      const conn = await testStorageConnectivity();
      supabaseStatus = conn.supabaseOk;
      if (conn.supabaseOk) {
        toast.success("Supabase Storage endpoint reachable and saved!");
      } else {
        toast.warning("Saved Supabase config, but endpoint is still unreachable/paused.");
      }
      renderView();
    });

    container.querySelector("#reset-storage-btn")?.addEventListener("click", () => {
      resetStorageConfig();
      supabaseStatus = null;
      toast.info("Storage settings reset to defaults.");
      renderView();
    });

    // Change PIN handler
    container.querySelector("#pin-change-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const oldVal = container.querySelector("#old-pin").value.trim();
      const newVal = container.querySelector("#new-pin").value.trim();
      const confirmVal = container.querySelector("#confirm-pin").value.trim();

      if (newVal.length < 4) {
        toast.error("New PIN must be at least 4 characters.");
        return;
      }

      if (newVal !== confirmVal) {
        toast.error("New PIN and confirmation do not match.");
        return;
      }

      // Verify old PIN without overwriting active Firebase session or re-triggering auth listeners
      const oldHash = await authService.hashString(oldVal);
      if (oldHash !== authService.getSavedPinHash()) {
        toast.error("Current PIN is incorrect.");
        return;
      }

      try {
        await authService.setMasterPin(newVal);
        toast.success("Master PIN updated successfully! Remember this for your next login.");
        e.target.reset();
      } catch (err) {
        toast.error("Failed to update PIN: " + err.message);
      }
    });

    // Export JSON backup
    container.querySelector("#export-json-btn")?.addEventListener("click", async () => {
      try {
        toast.info("Generating portfolio snapshot...");
        const liveData = await getPortfolioData();
        const exportBlob = new Blob([JSON.stringify(liveData || portfolio, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(exportBlob);
        const a = document.createElement("a");
        const dateStr = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `satwinder-portfolio-backup-${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Portfolio backup downloaded successfully!");
      } catch (e) {
        toast.error("Backup failed: " + e.message);
      }
    });

    // Import JSON backup
    const importInput = container.querySelector("#import-json-input");
    importInput?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const ok = await modal.confirm({
        title: "Restore Portfolio Backup?",
        message: `Restoring will synchronize and overwrite current portfolio data with the contents of "${file.name}". Are you sure you wish to continue?`,
        confirmText: "Restore Now",
        isDanger: true
      });

      if (!ok) {
        importInput.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (!parsed || typeof parsed !== "object") {
            throw new Error("Invalid JSON document format.");
          }

          // Save fields atomically
          const updates = {};
          for (const [key, val] of Object.entries(parsed)) {
            if (key === "lastPublishedAt") continue;
            updates[key] = val;
          }
          await updatePortfolioFields(updates);

          toast.success("Portfolio successfully restored from backup! Refreshing...");
          setTimeout(() => window.location.reload(), 1200);
        } catch (err) {
          toast.error("Restore failed: " + err.message);
          if (err.code === "auth-required") appRouter?.showQuickFirebaseConnectModal?.();
          importInput.value = "";
        }
      };
      reader.readAsText(file);
    });
  };

  renderView();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
