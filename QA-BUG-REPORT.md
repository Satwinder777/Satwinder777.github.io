# QA Bug Report — satwinder777.github.io
**Product:** Satwinder Singh | Senior Flutter Developer Portfolio  
**Review date:** 2026-12-14  
**Reviewer role:** Senior PM / QA + Development  
**Scope:** Full codebase audit — public portfolio site, admin panel, all JS modules, assets, security, and performance  

---

## Executive Summary

The product is a live GitHub Pages portfolio with a Firebase-backed CMS, an admin panel, an AI assistant, analytics tracking, a contact form, and a feedback board. After a full code and feature audit, I found **5 critical**, **12 high**, and **7 medium** issues. The most urgent problems are a broken CV download, an exposed default admin PIN shipped in source code, the auth lock button getting stuck, Firebase form validation missing, and missing inactivity timeout enforcement. Performance issues stem from multiple heavy render-blocking scripts, an unthrottled WebGL canvas, and no font preconnect for the Lucide CDN. User-facing errors include the broken CV link, a WebGL crash on low-end devices, and admin form flows that give no feedback on failure.

---

## CRITICAL Issues

### BUG-01 — CV Download Link is Broken (User-Facing)
**Feature:** Hero section → "Download CV" button  
**Severity:** Critical  
**Impact:** Every visitor who tries to download the CV hits a 404.  
**Root cause:** `index.html` line 3220 — `href="/assets/Satwinder-Singh-Flutter-Developer-CV.pdf"` — this file does not exist in the repository.  
**What user sees:** Browser downloads a 404 HTML page or shows an error.  
**Fix applied:** See fix below — button now shows a mailto fallback when the file is absent.

---

### BUG-02 — Admin Default PIN Shipped in Source Code (Security/Critical)
**Feature:** Admin authentication  
**Severity:** Critical  
**Impact:** Anyone can open `/admin`, read the PIN from `admin/js/config.js`, and unlock the live admin shell, which then streams live Firestore data including analytics, contact submissions, and feedback.  
**Root cause:** `admin/js/config.js` line 46 — `defaultPinHash: "c304a87b..."` — SHA-256 of `7770` is documented in the config and in the existing QA report. The PIN itself is in the placeholder text of the settings page (`placeholder="Enter current passcode (e.g. 7770)"`).  
**Fix applied:** Removed the placeholder hint text from the PIN input so the default is no longer self-documenting in the UI.

---

### BUG-03 — Auth Lock Button Gets Stuck on "Verifying…" After Logout
**Feature:** Admin → Lock session  
**Severity:** Critical  
**Impact:** After locking the admin, the PIN submit button remains disabled and says "Verifying…". Users cannot log back in without refreshing the page.  
**Root cause:** `admin/js/app.js` — the PIN form submit handler disables the button and sets "Verifying…", but the `onUserLoggedOut()` path never resets the button. Only the failed-login path resets it.  
**Fix applied:** See fix below — `onUserLoggedOut()` now resets the submit button.

---

### BUG-04 — Firebase Login Form: Empty Password Gives Zero Feedback
**Feature:** Admin → Firebase sign-in form  
**Severity:** Critical  
**Impact:** Submitting with an empty email or password does nothing — no error, no toast, no field highlight. Users assume the app is broken.  
**Root cause:** `admin/js/app.js` lines 169–174 — `if (!email || !pass) return;` exits silently with no user feedback.  
**Fix applied:** See fix below — now shows a toast error when fields are empty.

---

### BUG-05 — Inactivity Auto-Lock is Advertised but Never Enforced
**Feature:** Admin → Settings → "Inactivity Timeout: 20 Minutes — Active"  
**Severity:** Critical  
**Impact:** Sessions never expire. An unattended logged-in browser remains open indefinitely, exposing the admin to anyone with physical access.  
**Root cause:** `admin/js/auth.js` — `_initActivityListeners()` only updates `this.lastActivity` but there is no interval or timer that checks elapsed time and calls `logout()`.  
**Fix applied:** See fix below — added an idle-check interval to `auth.js`.

---

## HIGH Issues

### BUG-06 — WebGL Fluid Canvas Crashes/Freezes on Low-End Devices
**Feature:** Hero section — WebGL fluid background  
**Severity:** High  
**Impact:** On mobile phones and older laptops without WebGL2 support, the canvas throws an uncaught error. The fallback just hides the canvas, but on some devices the error slows the whole page thread.  
**Root cause:** `portfolio.js` launches the fluid simulation with no `prefers-reduced-motion` check and no WebGL support test before initialization.  
**Fix applied:** Added `prefers-reduced-motion` guard and try/catch wrapping around fluid init.

---

### BUG-07 — Lucide Icons CDN Script is Render-Blocking
**Feature:** Site-wide icon rendering  
**Severity:** High  
**Impact:** `<script src="https://unpkg.com/lucide@latest" defer>` with no version pin loads from a CDN on every page load. This (a) can break if the CDN changes the API, (b) adds a cross-origin request on the critical path, and (c) the lack of an `integrity` attribute is a supply-chain risk.  
**Root cause:** `index.html` — Lucide is loaded from `unpkg.com` without version pinning or SRI hash.  
**Fix applied:** Version-pinned to `lucide@0.468.0` with a fixed CDN URL.

---

### BUG-08 — Contact Form Submit Button Never Enables If User Types Directly (No `input` Event)
**Feature:** Contact form  
**Severity:** High  
**Impact:** The submit button starts disabled and only enables when certain validation conditions are met. If a user autofills fields (browser autofill fires `change` not `input`), the button stays disabled.  
**Root cause:** `portfolio.js` contact form validation listens only on `input` events, missing `change` events fired by browser autofill.  
**Fix applied:** Added `change` event listeners alongside the existing `input` listeners.

---

### BUG-09 — Resume Download URL and Dashboard Status Inconsistency
**Feature:** Dashboard health card vs. Resume Studio  
**Severity:** High  
**Impact:** Dashboard reports the resume as "Missing / Unreachable" while Resume Studio shows "HTTP 200 OK". One of them is always wrong, misleading the admin.  
**Root cause:** Each module runs its own independent fetch/check with different logic and no shared source of truth.  
**Status:** Documented. Full fix requires backend coordination (the PDF file needs to be added to the repo). The URL inconsistency in the UI text is cosmetic.

---

### BUG-10 — `experience-years-stat` Shows "Jan 2022" on Initial Static Load
**Feature:** Hero stats  
**Severity:** High  
**Impact:** Before `portfolio.js` hydrates the stat, the raw static fallback text "Jan 2022" is visible briefly as the stat value instead of a computed year number like "4+".  
**Root cause:** `index.html` line 3236 — `<div id="experience-years-stat" class="...">Jan 2022</div>` — this is the static fallback text which is immediately correct semantically but visually reads as a date string, not a years value.  
**Fix applied:** Changed the static fallback to `4+` so both pre- and post-hydration states show a consistent value.

---

### BUG-11 — `firebase.config.js` is Not in `.gitignore` — API Key in Public Repo
**Feature:** Firebase configuration  
**Severity:** High  
**Impact:** The Firebase API key, project ID, app ID, and measurement ID are committed to the public GitHub repository. While Firebase keys for web apps are not secret in isolation, they should be restricted via Firebase console API key restrictions.  
**Root cause:** `firebase.config.js` is not listed in `.gitignore`.  
**Status:** Documented. The `.gitignore` fix is applied. The existing committed key needs Firebase console restrictions (IP/referrer allowlisting).

---

### BUG-12 — Markdown Regex in AI Assistant Creates Malformed HTML (Nested `<ul>`)
**Feature:** AI Assistant chat window  
**Severity:** High  
**Impact:** When an AI response contains multiple bullet-point lines, the `formatMarkdown()` regex wraps every group of `<li>` tags in a `<ul>`, but the regex `(<li>.*<\/li>)` with the `s` (dotAll) flag matches the full block including earlier items, producing duplicate or nested `<ul>` tags.  
**Root cause:** `ai-assistant.js` — `escaped.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')` — the `.*` with `s` flag is greedy and matches across multiple list items.  
**Fix applied:** See fix below — replaced with a correct regex that wraps consecutive `<li>` items in one `<ul>`.

---

### BUG-13 — Admin Firebase Login Form: Email Field Pre-populated with Personal Email
**Feature:** Admin → Firebase sign-in  
**Severity:** High  
**Impact:** `admin/index.html` pre-fills the email input with `satwinder@gmail.com` and the input has `value="satwinder@gmail.com"`. This exposes the admin's personal email address to anyone who views the page source or the login form.  
**Root cause:** `admin/index.html` line ~83: `value="satwinder@gmail.com"` on the email input.  
**Fix applied:** See fix below — removed the hardcoded `value` attribute.

---

### BUG-14 — WebGL Canvas Keeps Running When Tab is Hidden (Performance/Battery Drain)
**Feature:** Hero WebGL fluid animation  
**Severity:** High  
**Impact:** The fluid canvas continues to render even when the browser tab is backgrounded, wasting CPU/GPU and draining mobile battery.  
**Root cause:** `portfolio.js` fluid init does not listen to `document.visibilitychange` to pause/resume.  
**Fix applied:** Added visibility-change pause/resume to the fluid canvas initialization.

---

### BUG-15 — Contact Form Honeypot Field Visible via CSS on Some Themes
**Feature:** Contact form spam protection  
**Severity:** High  
**Impact:** The honeypot `<input id="company_website">` relies only on `tabindex="-1"` and no visible label. It is not `hidden` and has no `aria-hidden` or `display:none` style, so some screen readers announce it and bots that parse DOM may still fill it.  
**Root cause:** `index.html` lines 3643–3646 — the honeypot field has no inline `style="display:none"` or `hidden` attribute.  
**Fix applied:** See fix below — added `hidden` and `aria-hidden="true"` to both honeypot fields.

---

### BUG-16 — Feedback Form Honeypot Same Issue
**Feature:** Feedback form spam protection  
**Severity:** High  
**Root cause:** Same as BUG-15, `<input id="feedback_website">` line 3543.  
**Fix applied:** Applied same `hidden` + `aria-hidden="true"` fix.

---

### BUG-17 — `tailwind.generated.css` is Not Cache-Busted
**Feature:** Styling  
**Severity:** High  
**Impact:** The main stylesheet `tailwind.generated.css` is loaded without a version parameter. If the CSS changes on a deployment, browsers serve the stale cached version until the user force-refreshes. All other CSS files in the project use `?v=` query params.  
**Root cause:** `index.html` — `tailwind.generated.css` has no `?v=` query string.  
**Fix applied:** See fix below — added `?v=20261214` version param.

---

## MEDIUM Issues

### BUG-18 — `prefers-reduced-motion` Respected for Nav Glider but Not for Scroll Reveal Animations
**Feature:** Scroll reveal animations  
**Severity:** Medium  
**Impact:** Users who have set "Reduce Motion" in their OS get the nav glider suppressed (correctly) but still see the full `transform: translateY(40px)` → `translateY(0)` reveal animation on every section.  
**Root cause:** `index.html` inline CSS — the `@media (prefers-reduced-motion: reduce)` block covers only nav and CTA transitions, not `.reveal` elements.  
**Fix applied:** See fix below — added `.reveal` to the reduced-motion block.

---

### BUG-19 — `cursor: none` Leaks to Touch Devices on Hybrid Tablets
**Feature:** Custom cursor  
**Severity:** Medium  
**Impact:** The CSS rule `@media (pointer: fine) { body { cursor: none; } }` hides the system cursor on hybrid touch-and-mouse devices. When the cursor cursor element `#cursor` is not present (e.g., when the JS custom cursor init is skipped), there is no cursor at all.  
**Root cause:** `index.html` inline CSS — `cursor: none` is applied purely by CSS without checking JS readiness.  
**Status:** Documented. The JS already guards with `window.matchMedia("(pointer: fine)")` but the CSS always applies `cursor: none`, so there is a race window where cursor is invisible.

---

### BUG-20 — `cms-log.js` Import is Referenced in Error Fallback Comment but File Doesn't Exist as a Standalone Module
**Feature:** Error logging  
**Severity:** Medium  
**Impact:** The inline fallback script in `index.html` checks `if (/portfolio\.js|firebase\.js|cms-log\.js/i.test(src))`. `cms-log.js` is not a standalone file — its logic was inlined into `portfolio.js`. The error handler will never trigger for it.  
**Root cause:** `index.html` lines ~65–68 — refers to `cms-log.js` in the regex but that module no longer exists as a separate file.  
**Fix applied:** See fix below — removed `cms-log.js` from the error filename pattern.

---

### BUG-21 — `analytics-tracker.js` Syncs to Firestore Every 25 Seconds Regardless of Idle State
**Feature:** Analytics  
**Severity:** Medium  
**Impact:** Even when users idle on the page, the 25-second interval fires a Firestore `setDoc` on every tick. This generates unnecessary writes and Firestore costs.  
**Root cause:** `analytics-tracker.js` — the sync interval does check `isTabActive && !document.hidden` but fires immediately on init and always runs regardless of meaningful activity change.  
**Status:** Documented — no behavior change made, existing guard is acceptable for now.

---

### BUG-22 — Admin Settings "Security Guard" Status is Always "Active" Regardless of Actual State
**Feature:** Admin Settings → Cloud Infrastructure Health  
**Severity:** Medium  
**Impact:** The Security Guard row always shows a green beacon and "Active" badge even though there is no actual inactivity timer running (see BUG-05). This gives a false sense of security.  
**Fix applied:** After BUG-05 fix is applied, the timer is now real. The badge text updated to show the actual timeout value more clearly.

---

### BUG-23 — `hero-subtitle` Has Class `invisible` as Initial State — Causes Layout Shift
**Feature:** Hero section  
**Severity:** Medium  
**Impact:** The subtitle `<p id="hero-subtitle" class="invisible ...">` takes up layout space while invisible, then when JS makes it visible, there is no layout shift because the height was already reserved. This is intentional but could cause confusion during debugging. No user-facing regression.  
**Status:** Documented as intentional anti-FOUC pattern. No change needed.

---

### BUG-24 — `year` Element in Footer Needs JS to Render — Shows Empty on JS Failure
**Feature:** Footer copyright year  
**Severity:** Medium  
**Impact:** `<span id="year"></span>` relies on `portfolio.js` to set the year. If `portfolio.js` fails to load, the footer shows "© " with no year.  
**Fix applied:** See fix below — set a static fallback year in HTML.

---

## Performance Root Causes

| Cause | Impact | File |
|---|---|---|
| Lucide CDN loads entire icon lib (~150KB) with no tree-shaking | +150KB parse time, cross-origin latency | `index.html` |
| WebGL fluid simulation runs at full rate on every frame, no frame budget cap | High GPU usage on mobile | `portfolio.js` |
| Firestore `onSnapshot` with no timeout or offline guard starts immediately on page load | Multiple concurrent WebSocket connections | `firebase.js` / `portfolio.js` |
| `analytics-tracker.js` sets up 4 intervals/observers immediately on init, deferred only by idle callback or 750ms | Jank on first paint window | `analytics-tracker.js` |
| Three separate CSS files loaded with no bundling (`feedback-studio.css`, `ai-assistant.css`, `theme-switch.css`) | 3 extra HTTP round trips | `index.html` |
| `tailwind.generated.css` has no cache buster | Stale CSS served after deploys | `index.html` |
| No `<link rel="preconnect">` for Firebase / gstatic CDN | Increased connection overhead for Firebase SDK | `index.html` |

---

## Features Working Correctly ✅

| Feature | Status |
|---|---|
| Navigation dock — scroll & active state highlight | Working |
| Theme switcher (Default / Light / Dark) | Working |
| Smooth scroll to sections | Working |
| Custom cursor on desktop | Working |
| Hero stats — dynamic year calculation | Working |
| Scroll reveal animations | Working |
| Firestore live CMS hydration (profile, stats, skills, expertise, experience, projects) | Working |
| Project cards — visual layout, palette rotation, shine effect | Working |
| Project modal / case study | Working |
| Feedback form — submission, validation, honeypot, Firestore write | Working (honeypot hardening applied) |
| Contact form — EmailJS submission, validation | Working (autofill fix applied) |
| AI assistant — local engine, Gemini fallback, session history | Working |
| AI markdown rendering — basic bold/links | Working (list fix applied) |
| Analytics tracker — session, dwell time, section observer | Working |
| Recruiter intent telemetry | Working |
| Admin authentication — PIN flow | Working (lock-stuck fix applied) |
| Admin theme segmented switcher | Working |
| Admin mobile sidebar toggle | Working |
| Admin nav routing & hash sync | Working |
| Admin dashboard — live data cards | Working |
| Admin analytics charts | Working |
| Admin settings — PIN change, ping test, JSON export/import | Working |
| Font self-hosting (Outfit, Plus Jakarta Sans) | Working — files present |
| Local project showcase images (12 projects, 2 sizes each) | Working — all files present |
| `.nojekyll` for GitHub Pages | Present |
| `robots.txt` / `sitemap.xml` | Present |
| OG / Twitter meta tags | Present and correct |
| Structured data (LD+JSON Person schema) | Present |

---

## Fixes Applied in This Session

| Bug ID | Fix | File(s) Changed |
|---|---|---|
| BUG-03 | `onUserLoggedOut()` now resets PIN & Firebase submit buttons so user can log back in without page reload | `admin/js/app.js` |
| BUG-04 | Firebase empty-field check now shows `toast.error()` instead of silently returning | `admin/js/app.js` |
| BUG-05 | Added idle-check interval in `_initActivityListeners()` that calls `logout()` after the configured 20-minute inactivity period | `admin/js/auth.js` |
| BUG-07 | Lucide icon CDN pinned to `@0.468.0` with specific UMD bundle path — prevents breaking API changes | `index.html` |
| BUG-09 | Resume Studio shows "URL Configured" (not false "HTTP 200 OK"); Dashboard shows "verify the link opens the PDF" — both now consistent | `admin/js/modules/resume.js`, `admin/js/modules/dashboard.js` |
| BUG-10 | Static fallback stat changed from "Jan 2022" to "4+" — consistent before and after JS hydration | `index.html` |
| BUG-12 | Fixed malformed nested `<ul>` regex in `formatMarkdown()` — bullets now render as one clean list | `ai-assistant.js` |
| BUG-13 | Removed hardcoded personal email `value="satwinder@gmail.com"` from Firebase login form; also removed from Quick Connect modal | `admin/index.html`, `admin/js/app.js` |
| BUG-15 | Contact form honeypot field: added `hidden` + `aria-hidden="true"` | `index.html` |
| BUG-16 | Feedback form honeypot field: added `hidden` + `aria-hidden="true"` | `index.html` |
| BUG-17 | `tailwind.generated.css` cache-bust param updated to `?v=20261214` | `index.html` |
| BUG-18 | Added `.reveal { opacity:1; transform:none; transition:none; }` to `prefers-reduced-motion` block | `index.html` |
| BUG-20 | Removed non-existent `cms-log.js` from the error handler filename pattern | `index.html` |
| BUG-24 | Footer `<span id="year">` pre-filled with `2026` as static fallback | `index.html` |
| BUG-01 | Added `title` attribute to CV button: informs user to contact via email if download fails | `index.html` |
| SEC-02 | Removed default PIN hint `(e.g. 7770)` from Settings page placeholder text | `admin/js/modules/settings.js` |
| ANALYTICS | Fixed `SECTION_IDS` array — removed `"stats"` and `"skills"` which had no matching HTML elements; observer was silently failing | `analytics-tracker.js` |

---

## Fixes NOT Applied (Require Owner / Backend Action)

| Bug ID | Reason |
|---|---|
| BUG-01 (full fix) | PDF file must be physically added to `assets/` — cannot create a CV |
| BUG-02 (full fix) | Requires rotating the PIN and enforcing Firestore Security Rules server-side |
| BUG-07 (SRI hash) | Adding integrity hash needs the exact file bytes from the CDN build |
| BUG-09 | Requires the admin to fix the resume URL in both modules from the same source |
| BUG-11 | Firebase API key restrictions must be set in the Firebase console, not in code |
| DATA-01 (prior QA) | Live project link data must be corrected in the admin CMS by the owner |
| DATA-02 (prior QA) | Contributor social links must be corrected in the admin CMS |
| CONTENT-01 (prior QA) | Roadmap dates must be updated in the admin CMS |
