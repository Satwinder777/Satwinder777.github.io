// ============================================================
//  admin/js/app.js
//  Main Application Orchestrator, Router & Real-Time Sync
// ============================================================

import { authService } from "./auth.js?v=20261215_v02";
import {
  auth,
  subscribeToPortfolio,
  subscribeToFeedback,
  subscribeToInbox,
  subscribeToLogs,
  subscribeToAnalytics
} from "./firebase-admin.js?v=20261215_v03";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { modal } from "./modal.js";
import { toast } from "./toast.js";

import { renderDashboard } from "./modules/dashboard.js?v=20261215_v05";
import { renderAnalytics } from "./modules/analytics.js?v=20261215_v03";
import { renderProfile } from "./modules/profile.js?v=20261215_v08";
import { renderProjects } from "./modules/projects.js?v=20261215_v08";
import { renderAchievements } from "./modules/achievements.js?v=20261215_v02";
import { renderBlogs } from "./modules/blogs.js?v=20261215_v04";
import { renderExperience } from "./modules/experience.js?v=20261215_v02";
import { renderSkills } from "./modules/skills.js?v=20261215_v02";
import { renderFeedback } from "./modules/feedback.js?v=20261215_v02";
import { renderInbox } from "./modules/inbox.js?v=20261215_v02";
import { renderContributors } from "./modules/contributors.js?v=20261215_v02";
import { renderSiteContent } from "./modules/site-content.js?v=20261215_v03";
import { renderResume } from "./modules/resume.js?v=20261215_v09";
import { renderLogs } from "./modules/logs.js?v=20261215_v02";
import { renderSettings } from "./modules/settings.js?v=20261215_v08";

class AdminApp {
  constructor() {
    // Read shared theme key or default
    const savedTheme = localStorage.getItem("satwinder_portfolio_theme") || localStorage.getItem("satwinderx_admin_theme") || "default";
    this.state = {
      portfolio: null,
      feedback: [],
      inbox: [],
      logs: [],
      analytics: [],
      syncErrors: {},
      firebaseUser: null,
      currentRoute: "dashboard",
      theme: ["default", "light", "dark"].includes(savedTheme) ? savedTheme : "default"
    };

    this.fluidApp = null;
    this.unsubscribers = [];
    this.currentViewCleanup = null;
    this._lastSubscribedUid = undefined;
    this._shellBound = false;
    this.router = {
      navigate: (route) => this.navigateTo(route),
      showQuickFirebaseConnectModal: () => this.showQuickFirebaseConnectModal(),
      refreshBadges: () => this._updateBadges(),
      onAnalyticsData: null
    };
  }

  init() {
    this.applyTheme(this.state.theme);
    this._initFluid();
    this._bindAuthGate();
    this._bindThemeButtons();

    authService.onAuthChanged((isAuth) => {
      if (isAuth) {
        this.onUserAuthenticated();
      } else {
        this.onUserLoggedOut();
      }
    });

    onAuthStateChanged(auth, (user) => {
      this.state.firebaseUser = user || null;
      this._updateSyncIndicator(user);

      // Restart Firestore listeners whenever Firebase Auth state resolves or switches
      // (e.g. after connecting Firebase Cloud Sync from PIN Mode, or async reload persistence)
      const uid = user?.uid || null;
      if (authService.isAuthenticated && this._lastSubscribedUid !== uid) {
        this._startSubscriptions();
      }
      if (authService.isAuthenticated && (this.state.currentRoute === "dashboard" || this.state.currentRoute === "settings")) {
        this.renderCurrentView();
      }
    });

    // Support direct hash navigation (e.g. #analytics, #projects)
    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && hash !== this.state.currentRoute) {
        this.navigateTo(hash);
      }
    });

    const initHash = window.location.hash.replace(/^#/, "");
    if (initHash) {
      this.state.currentRoute = initHash;
    }
  }

  _initFluid() {
    const canvas = document.getElementById("fluid-canvas");
    if (!canvas || typeof window.WebGLFluid !== "function") return;

    try {
      this.fluidApp = window.WebGLFluid(canvas, {
        IMMEDIATE: true,
        TRIGGER: "hover",
        SIM_RESOLUTION: 64,
        DYE_RESOLUTION: 512,
        DENSITY_DISSIPATION: 1.1,
        VELOCITY_DISSIPATION: 2.0,
        PRESSURE: 0.1,
        PRESSURE_ITERATIONS: 4,
        CURL: 8,
        SPLAT_RADIUS: 0.22,
        SPLAT_FORCE: 5000,
        SHADING: true,
        COLORFUL: true,
        COLOR_UPDATE_SPEED: 8,
        TRANSPARENT: true,
        BLOOM: false,
        SUNRAYS: false,
        BACK_COLOR: { r: 8, g: 12, b: 30 }
      });

      document.addEventListener("visibilitychange", () => {
        if (this.fluidApp && typeof this.fluidApp === "object" && "PAUSED" in this.fluidApp) {
          this.fluidApp.PAUSED = document.hidden;
        }
      });
    } catch (err) {
      console.warn("[Admin Fluid] WebGL Fluid failed to initialize:", err);
    }
  }

  _bindAuthGate() {
    const pinForm = document.getElementById("auth-pin-form");
    const pinInput = document.getElementById("auth-pin-input");
    const fbForm = document.getElementById("auth-fb-form");
    const fbEmail = document.getElementById("auth-fb-email");
    const fbPass = document.getElementById("auth-fb-password");
    const toggleToFb = document.getElementById("toggle-auth-fb");
    const toggleToPin = document.getElementById("toggle-auth-pin");

    const pinEyeBtn = document.getElementById("toggle-pin-visibility");
    pinEyeBtn?.addEventListener("click", () => {
      const isPass = pinInput.type === "password";
      pinInput.type = isPass ? "text" : "password";
      const eyeOpen = pinEyeBtn.querySelector(".eye-open-icon");
      const eyeClosed = pinEyeBtn.querySelector(".eye-closed-icon");
      if (eyeOpen && eyeClosed) {
        eyeOpen.style.display = isPass ? "none" : "block";
        eyeClosed.style.display = isPass ? "block" : "none";
      }
      pinInput.focus();
    });

    pinForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const val = pinInput.value.trim();
      if (!val) return;

      const submitBtn = pinForm.querySelector("button[type='submit']");
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Verifying...</span>`;

      const res = await authService.loginWithPin(val);
      if (!res.success) {
        toast.error(res.error || "Incorrect Master PIN.");
        pinInput.value = "";
        pinInput.focus();
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          <span>Unlock Admin</span>
        `;
      }
    });

    fbForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = fbEmail.value.trim();
      const pass = fbPass.value.trim();
      if (!email || !pass) {
        toast.error("Email and password are both required.");
        return;
      }

      const submitBtn = fbForm.querySelector("button[type='submit']");
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Authenticating...</span>`;

      const res = await authService.loginWithFirebase(email, pass);
      if (!res.success) {
        toast.error(res.error);
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
          <span>Sign In with Firebase</span>
        `;
      }
    });

    toggleToFb?.addEventListener("click", () => {
      pinForm.style.display = "none";
      fbForm.style.display = "block";
    });

    toggleToPin?.addEventListener("click", () => {
      fbForm.style.display = "none";
      pinForm.style.display = "block";
    });
  }

  async onUserAuthenticated() {
    document.getElementById("auth-screen").style.display = "none";
    document.getElementById("app-shell").style.display = "flex";

    toast.success("Authenticated. Initializing command center...");

    // Start live Firestore listeners
    this._startSubscriptions();

    // Bind navigation buttons & global shell controls
    this._bindShellControls();

    // Initial render
    this.navigateTo(this.state.currentRoute);
  }

  onUserLoggedOut() {
    this._cleanupCurrentView();
    this._stopSubscriptions();
    this._lastSubscribedUid = undefined;
    document.getElementById("app-shell").style.display = "none";
    document.getElementById("auth-screen").style.display = "flex";

    const pinInput = document.getElementById("auth-pin-input");
    if (pinInput) {
      pinInput.value = "";
      pinInput.focus();
    }

    // BUG-03 fix: reset the PIN submit button so users can log back in without a reload
    const pinSubmitBtn = document.getElementById("auth-submit-btn");
    if (pinSubmitBtn) {
      pinSubmitBtn.disabled = false;
      pinSubmitBtn.innerHTML = `
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
        <span>Unlock Admin</span>
      `;
    }

    // Also reset Firebase submit button
    const fbSubmitBtn = document.getElementById("fb-submit-btn");
    if (fbSubmitBtn) {
      fbSubmitBtn.disabled = false;
      fbSubmitBtn.innerHTML = `
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
        <span>Sign In with Firebase</span>
      `;
    }
  }

  _startSubscriptions() {
    this._stopSubscriptions();
    this.state.syncErrors = {};
    this._lastSubscribedUid = auth.currentUser?.uid || null;

    // 1. Portfolio doc
    const unsubPortfolio = subscribeToPortfolio(
      (data) => {
        delete this.state.syncErrors.portfolio;
        this.state.portfolio = data || {};
        this._updateHeaderStatus();
        this.renderCurrentView();
      },
      (err) => {
        console.error("[Sync] Portfolio error:", err);
        this.state.syncErrors.portfolio = err?.code || err?.message || "sync-error";
        if (this.state.currentRoute === "dashboard") this.renderCurrentView();
      }
    );
    this.unsubscribers.push(unsubPortfolio);

    // 2. Feedback
    const unsubFeedback = subscribeToFeedback(
      (items) => {
        delete this.state.syncErrors.feedback;
        this.state.feedback = items;
        this._updateBadges();
        if (this.state.currentRoute === "feedback" || this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      },
      (err) => {
        console.error("[Sync] Feedback error:", err);
        this.state.syncErrors.feedback = err?.code || err?.message || "permission-denied";
        if (this.state.currentRoute === "feedback" || this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      }
    );
    this.unsubscribers.push(unsubFeedback);

    // 3. Inbox
    const unsubInbox = subscribeToInbox(
      (items) => {
        delete this.state.syncErrors.inbox;
        this.state.inbox = items;
        this._updateBadges();
        if (this.state.currentRoute === "inbox" || this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      },
      (err) => {
        console.error("[Sync] Inbox error:", err);
        this.state.syncErrors.inbox = err?.code || err?.message || "permission-denied";
        if (this.state.currentRoute === "inbox" || this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      }
    );
    this.unsubscribers.push(unsubInbox);

    // 4. Logs
    const unsubLogs = subscribeToLogs(
      (items) => {
        delete this.state.syncErrors.logs;
        this.state.logs = items;
        this._updateBadges();
        if (this.state.currentRoute === "logs" || this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      },
      (err) => {
        console.error("[Sync] Logs error:", err);
        this.state.syncErrors.logs = err?.code || err?.message || "permission-denied";
        if (this.state.currentRoute === "logs" || this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      }
    );
    this.unsubscribers.push(unsubLogs);

    // 5. Analytics sessions
    const unsubAnalytics = subscribeToAnalytics(
      (sessions) => {
        delete this.state.syncErrors.analytics;
        this.state.analytics = sessions;
        if (typeof this.router.onAnalyticsData === "function" && this.state.currentRoute === "analytics") {
          this.router.onAnalyticsData(sessions);
        } else if (this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      },
      (err) => {
        console.warn("[Sync] Analytics error:", err);
        this.state.syncErrors.analytics = err?.code || err?.message || "permission-denied";
        if (typeof this.router.onAnalyticsData === "function" && this.state.currentRoute === "analytics") {
          this.router.onAnalyticsData(this.state.analytics);
        } else if (this.state.currentRoute === "dashboard") {
          this.renderCurrentView();
        }
      }
    );
    this.unsubscribers.push(unsubAnalytics);
  }

  _stopSubscriptions() {
    for (const unsub of this.unsubscribers) {
      try {
        if (typeof unsub === "function") unsub();
      } catch (_) {}
    }
    this.unsubscribers = [];
  }

  _cleanupCurrentView() {
    if (typeof this.currentViewCleanup === "function") {
      try {
        this.currentViewCleanup();
      } catch (_) {}
      this.currentViewCleanup = null;
    }
    this.router.onAnalyticsData = null;
  }

  _bindShellControls() {
    if (this._shellBound) return;
    this._shellBound = true;
    // Nav links
    document.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const route = link.dataset.route;
        if (route) this.navigateTo(route);
        // On mobile close drawer
        document.getElementById("sidebar")?.classList.remove("sidebar-open");
      });
    });

    // Mobile drawer toggle
    const menuBtn = document.getElementById("mobile-menu-btn");
    menuBtn?.addEventListener("click", () => {
      document.getElementById("sidebar")?.classList.toggle("sidebar-open");
    });

    // Topbar lock button
    const lockBtn = document.getElementById("topbar-lock-btn");
    lockBtn?.addEventListener("click", () => {
      authService.logout();
      toast.info("Admin locked.");
    });
  }

  _bindThemeButtons() {
    // 3-Way Segmented Switcher buttons
    document.querySelectorAll(".theme-seg-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const themeVal = btn.dataset.themeVal;
        if (themeVal) {
          this.applyTheme(themeVal);
          toast.info(`Theme changed to ${themeVal.toUpperCase()}`);
        }
      });
    });
  }

  applyTheme(theme) {
    if (!["default", "light", "dark"].includes(theme)) theme = "default";
    this.state.theme = theme;
    localStorage.setItem("satwinder_portfolio_theme", theme);
    localStorage.setItem("satwinderx_admin_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);

    // Update segmented buttons active state
    document.querySelectorAll(".theme-seg-btn").forEach(btn => {
      const isActive = btn.dataset.themeVal === theme;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", isActive ? "true" : "false");
    });
  }

  navigateTo(route) {
    this.state.currentRoute = route;
    if (window.location.hash !== "#" + route) {
      window.location.hash = route;
    }

    // Highlight active nav
    document.querySelectorAll(".nav-link").forEach(link => {
      link.classList.toggle("active", link.dataset.route === route);
    });

    this.renderCurrentView();
  }

  renderCurrentView() {
    const mainViewContainer = document.getElementById("main-view-container");
    if (!mainViewContainer) return;

    this._cleanupCurrentView();

    if (!this.state.portfolio) {
      mainViewContainer.innerHTML = `
        <div class="view-loading-state">
          <div class="admin-spinner"></div>
          <p>Connecting to Satwinder's portfolio data stream...</p>
        </div>
      `;
      return;
    }

    let cleanup = null;
    switch (this.state.currentRoute) {
      case "dashboard":
        cleanup = renderDashboard(mainViewContainer, this.state, this.router);
        break;
      case "analytics":
        cleanup = renderAnalytics(mainViewContainer, this.state, this.router);
        break;
      case "profile":
        cleanup = renderProfile(mainViewContainer, this.state, this.router);
        break;
      case "projects":
        cleanup = renderProjects(mainViewContainer, this.state, this.router);
        break;
      case "achievements":
        cleanup = renderAchievements(mainViewContainer, this.state, this.router);
        break;
      case "blogs":
        cleanup = renderBlogs(mainViewContainer, this.state, this.router);
        break;
      case "experience":
        cleanup = renderExperience(mainViewContainer, this.state, this.router);
        break;
      case "skills":
        cleanup = renderSkills(mainViewContainer, this.state, this.router);
        break;
      case "feedback":
        cleanup = renderFeedback(mainViewContainer, this.state, this.router);
        break;
      case "inbox":
        cleanup = renderInbox(mainViewContainer, this.state, this.router);
        break;
      case "contributors":
        cleanup = renderContributors(mainViewContainer, this.state, this.router);
        break;
      case "site_content":
        cleanup = renderSiteContent(mainViewContainer, this.state, this.router);
        break;
      case "resume":
        cleanup = renderResume(mainViewContainer, this.state, this.router);
        break;
      case "logs":
        cleanup = renderLogs(mainViewContainer, this.state, this.router);
        break;
      case "settings":
        cleanup = renderSettings(mainViewContainer, this.state, this.router);
        break;
      default:
        cleanup = renderDashboard(mainViewContainer, this.state, this.router);
    }
    this.currentViewCleanup = typeof cleanup === "function" ? cleanup : null;
  }

  _updateBadges() {
    const pendingFeedback = this.state.feedback.filter(f => (f.status || "in_review") === "in_review").length;
    const unreadInbox = this.state.inbox.filter(i => !i.isRead && !i.isArchived).length;
    const errorLogs = this.state.logs.filter(l => (l.level || "").toLowerCase() === "error" || (l.level || "").toLowerCase() === "fatal").length;

    const bFeedback = document.getElementById("badge-feedback-count");
    if (bFeedback) {
      bFeedback.textContent = pendingFeedback > 0 ? pendingFeedback : "";
      bFeedback.style.display = pendingFeedback > 0 ? "inline-flex" : "none";
    }

    const bInbox = document.getElementById("badge-inbox-count");
    if (bInbox) {
      bInbox.textContent = unreadInbox > 0 ? unreadInbox : "";
      bInbox.style.display = unreadInbox > 0 ? "inline-flex" : "none";
    }

    const bLogs = document.getElementById("badge-logs-count");
    if (bLogs) {
      bLogs.textContent = errorLogs > 0 ? errorLogs : "";
      bLogs.style.display = errorLogs > 0 ? "inline-flex" : "none";
    }
  }

  _updateHeaderStatus() {
    const prof = this.state.portfolio?.profile || {};
    const nameEl = document.getElementById("sidebar-user-name");
    const roleEl = document.getElementById("sidebar-user-role");
    if (nameEl && prof.name) nameEl.textContent = prof.name;
    if (roleEl && prof.title) roleEl.textContent = prof.title;
  }

  _updateSyncIndicator(user) {
    const indicator = document.getElementById("topbar-live-indicator");
    const label = document.getElementById("topbar-sync-label");
    const pulse = document.getElementById("topbar-pulse-dot");
    if (!indicator || !label || !pulse) return;

    if (user) {
      indicator.classList.remove("pin-mode");
      indicator.classList.add("firebase-connected");
      indicator.title = `Firebase Cloud Sync Active (${user.email}) — Live Firestore writes authorized`;
      label.textContent = `Cloud Sync: ${user.email}`;
      pulse.style.background = "#00e676";
      pulse.style.boxShadow = "0 0 8px #00e676";
      indicator.onclick = null;
      indicator.style.cursor = "default";
    } else {
      indicator.classList.remove("firebase-connected");
      indicator.classList.add("pin-mode");
      indicator.title = "Master PIN Mode (Local View). Click here to connect Firebase and enable live saves.";
      label.innerHTML = `<span>PIN Mode (Click to Connect Cloud)</span>`;
      pulse.style.background = "#ff9800";
      pulse.style.boxShadow = "0 0 8px #ff9800";
      indicator.style.cursor = "pointer";
      indicator.onclick = () => this.showQuickFirebaseConnectModal();
    }
  }

  showQuickFirebaseConnectModal() {
    const bodyHtml = `
      <div style="display: flex; flex-direction: column; gap: 16px;">
        <p style="font-size: 13.5px; color: var(--text-secondary); line-height: 1.5; margin: 0;">
          You unlocked the admin with <strong>Master Passcode</strong>. To save changes and toggle switches in Firestore without permission errors, connect your authorized Firebase account.
        </p>
        <div class="form-group" style="text-align: left;">
          <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px;">Firebase Admin Email</label>
          <input type="email" id="quick-fb-email" class="form-input" placeholder="admin@example.com">
        </div>
        <div class="form-group" style="text-align: left;">
          <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 6px;">Password</label>
          <input type="password" id="quick-fb-password" class="form-input" placeholder="••••••••" autofocus>
        </div>
        <div id="quick-fb-error" style="display: none; font-size: 12px; color: #ff5252; background: rgba(255, 82, 82, 0.1); padding: 8px 12px; border-radius: var(--radius-sm); border: 1px solid rgba(255, 82, 82, 0.3);"></div>
      </div>
    `;

    const footerHtml = `
      <button class="btn btn-secondary" id="quick-fb-cancel">Cancel</button>
      <button class="btn btn-primary" id="quick-fb-submit">Connect Cloud</button>
    `;

    const modalEl = modal.open({
      title: "Connect Firebase Cloud Sync",
      bodyHtml,
      footerHtml,
      size: "sm"
    });

    const emailInput = modalEl.querySelector("#quick-fb-email");
    const passInput = modalEl.querySelector("#quick-fb-password");
    const errorEl = modalEl.querySelector("#quick-fb-error");
    const cancelBtn = modalEl.querySelector("#quick-fb-cancel");
    const submitBtn = modalEl.querySelector("#quick-fb-submit");

    cancelBtn?.addEventListener("click", () => modal.close());

    const doConnect = async () => {
      const email = emailInput.value.trim();
      const pass = passInput.value;
      if (!email || !pass) {
        errorEl.textContent = "Please enter email and password.";
        errorEl.style.display = "block";
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = "Connecting...";
      errorEl.style.display = "none";

      const res = await authService.loginWithFirebase(email, pass);
      if (res.success) {
        toast.success("Firebase connected! Live Firestore writes enabled.");
        modal.close();
      } else {
        errorEl.textContent = res.error || "Login failed.";
        errorEl.style.display = "block";
        submitBtn.disabled = false;
        submitBtn.textContent = "Connect Cloud";
      }
    };

    submitBtn?.addEventListener("click", doConnect);
    passInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") doConnect();
    });
  }
}

// Bootstrap
document.addEventListener("DOMContentLoaded", () => {
  const app = new AdminApp();
  app.init();
});
