# Live Admin QA Bug Report

**Target:** https://satwinder777.github.io/admin  
**Test date:** 2026-11-16 (IST)  
**Test style:** Live browser QA, read-only feature inspection, and a limited static review of the deployed client code.

## Summary

I found one high-priority authentication issue and seven medium-priority issues. The main defect is confirmed on the live site: the documented default PIN (`7770`) unlocks the admin shell in a fresh browser session, and the shell then reads live Firestore-backed portfolio and telemetry data while showing “PIN Mode”.

No portfolio content was created, edited, deleted, imported, or uploaded. I switched the admin theme to Light and restored Default. I locked the admin session and reloaded; the browser is now back at the login screen.

## Findings

### SEC-01 — P1: Public default PIN unlocks the live admin and its data

**Category:** Authentication / Security  
**Status:** Reproduced on live site

**Steps:**
1. Open `/admin` in a fresh browser session.
2. Enter the default PIN documented in the published `admin/js/config.js` (`7770`).
3. Select **Unlock Admin**.

**Expected:** A non-public, centrally verified credential is required before admin data is read.  
**Actual:** The login succeeds. The UI labels the session “PIN Mode (Click to Connect Cloud)”, but dashboard telemetry and portfolio data load from the live data stream. The PIN hash and default are shipped to every browser. The write helpers appear to require Firebase Auth separately; live content writes were not attempted.

**Evidence:** Live reproduction; deployed config lines 41–46; PIN comparison in `admin/js/auth.js:72–83`; dashboard subscriptions in `admin/js/app.js:201–214`.

**Suggested fix:** Remove the shipped fallback PIN and client-only authorization. Require Firebase Auth before starting any private Firestore listeners, and enforce access in Firestore Security Rules. Treat the PIN as compromised and rotate/remove it.

### SEC-02 — P2: “20-minute auto-lock” is displayed but no expiry is enforced

**Category:** Authentication / Session management  
**Status:** Code-level finding; timeout was not waited out

**Steps:** Compare the Settings security status with `auth.js` session handling.

**Expected:** The session expires after the advertised idle period and stale sessions require authentication again.  
**Actual:** Settings displays “Inactivity Timeout: 20 Minutes — Active”. The code only updates `lastActivity`; it has no timer or expiry check. `checkExistingSession()` accepts any parsed stored object containing `user` and does not validate its timestamp or Firebase auth state.

**Evidence:** `admin/js/modules/settings.js:149–153`; `admin/js/auth.js:47–64, 155–165`; timeout constant in `admin/js/config.js:46`.

**Suggested fix:** Enforce expiry on the server or against a validated Firebase session. Do not trust a client-editable localStorage object as an authenticated session.

### AUTH-01 — P2: Locking the session leaves the PIN submit button stuck

**Category:** Authentication / Session flow  
**Status:** Reproduced on live site

**Steps:** Sign in with the PIN, choose **Lock Admin Now** or **Lock**, then return to the login screen.

**Expected:** The login button returns to its enabled **Unlock Admin** state.  
**Actual:** It remains disabled and reads **Verifying…**. A page reload restores the button and allows another login.

**Evidence:** Live reproduction. `admin/js/app.js:152–166` disables the button and only restores it on failed login; the logout path does not reset it.

**Suggested fix:** Restore the PIN button state when a session ends and in a `finally` path around authentication.

### AUTH-02 — P2: Firebase sign-in silently ignores an empty password

**Category:** Authentication / Form validation  
**Status:** Reproduced on live site

**Steps:** Switch to **Firebase Email & Password**, leave Password empty, and select **Sign In with Firebase**.

**Expected:** Browser-required validation or a visible inline error explains that Password is required.  
**Actual:** Nothing changes and no error is shown. The form inputs have no `required` attribute, and the submit handler returns without feedback when either value is missing. No sign-in request was made during this check.

**Evidence:** `admin/index.html:83–96`; `admin/js/app.js:169–174`.

**Suggested fix:** Add required validation and an accessible inline error or toast before returning.

### DATA-01 — P2: Active project links do not match their labels or projects

**Category:** CMS content / Project links  
**Status:** Observed in live Projects CMS; destinations were not opened

**Examples:** The active Codio card assigns the same `codio-mu.vercel.app` destination to Play Store, App Store, GitHub, and Live Demo. The active Free Delivery App card assigns one Google Play search URL to all four actions. Several other active cards use `com.example.*` Play Store IDs.

**Expected:** Each labeled action points to the correct, project-specific destination.  
**Actual:** Multiple unrelated actions share generic or example destinations, so visitors are likely routed to the wrong place.

**Suggested fix:** Audit active project records and validate that each URL matches its action type before publishing.

### DATA-02 — P2: Contributor social links are malformed or mapped to the wrong field

**Category:** CMS content / Contributor links  
**Status:** Observed in live Contributors module; destinations were not opened

**Steps:** Open Contributors and inspect the GitHub, LinkedIn, and Web link targets for several cards.

**Expected:** Each link contains a valid absolute URL for the named service.  
**Actual:** One card has malformed test strings that resolve under the admin URL; several other cards show an email value under GitHub, LinkedIn, and Web, also resolving as a relative admin URL. At least one profile uses the same LinkedIn destination for all three labels.

**Suggested fix:** Correct the contributor records and validate link schemes/hostnames before saving.

### CONTENT-01 — P2: Active roadmap entries have target dates in the past

**Category:** CMS content / Roadmap freshness  
**Status:** Observed in live Banner & Roadmap module

**Steps:** Open Banner & Roadmap and compare active card targets with the test date, 2026-11-16.

**Expected:** Past targets are marked complete, rescheduled, or removed from the active roadmap.  
**Actual:** Active entries still show targets including Q3 2026, August 2026, and September 2026.

**Suggested fix:** Refresh statuses and target dates for overdue roadmap items.

### DIAG-01 — P2: Resume health status conflicts between modules

**Category:** Diagnostics / Resume Studio  
**Status:** Observed in live UI; external PDF was not downloaded

**Steps:** Compare Dashboard’s Resume Asset Endpoint check with Resume Studio’s storage status.

**Expected:** Both views report the same endpoint state and last check result.  
**Actual:** Dashboard says the resume link is missing or unreachable, while Resume Studio shows a configured public URL and **HTTP 200 OK**.

**Suggested fix:** Run both indicators from the same endpoint check and show its timestamp/result consistently.

## Coverage

| Area | Result |
|---|---|
| Login screen | Blank PIN validation, invalid PIN error, and visibility toggle worked. Default PIN accepted (SEC-01). |
| Firebase login | Empty-password validation issue reproduced (AUTH-02); valid credentials not tested. |
| Dashboard | Loaded portfolio counts, controls, health cards, and live activity data. No switches were changed. |
| Analytics | Page, charts, leaderboard, and session list rendered. Seed/clear actions were not used. |
| Profile & Brand | Form, badges, media controls, availability, and social fields rendered. No save/upload. |
| Projects CMS | 17 cards rendered; search and HealthTech category filter worked. Link metadata issues found. |
| Experience | Four milestones rendered. No edits/reordering/deletes. |
| Technical Arsenal | Skills and competency cards rendered. No changes. |
| Feedback | Empty state and filters rendered; no entries existed for moderation testing. |
| Inbox | Empty state and filters rendered; no entries existed for status/reply testing. |
| Contributors | Seven cards and section settings rendered; malformed link data found. |
| Banner & Roadmap | Visibility controls, banner preview, and roadmap rendered; past targets found. No toggles/saves. |
| Resume Studio | Settings and preview rendered; status conflicts with Dashboard. No upload/save. |
| Telemetry Logs | Clean empty state rendered. No simulated events or clears. |
| Settings | Cloud ping completed at 14 ms. PIN change, export, and import were not run. |
| Theme & session | Light/Default switch worked; Default restored. Lock returned to login; button required reload (AUTH-01). |

**Limit:** This is not a full CRUD sign-off. Feedback and Inbox had no records, and write, upload, import, delete, reply, and moderation flows were not exercised because the live admin is connected to production data and no disposable staging data was provided.
