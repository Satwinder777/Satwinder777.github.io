// ============================================================
//  admin/js/firebase-admin.js
//  Direct Firebase & Firestore Client for Admin Operations
// ============================================================

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { firebaseConfig } from "../../firebase.config.js";
import { ADMIN_CONFIG } from "./config.js";

// Ensure single initialized Firebase app
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);

export const portfolioDocRef = doc(db, ADMIN_CONFIG.portfolioCollection, ADMIN_CONFIG.mainDocId);
export const contactColRef = collection(db, ADMIN_CONFIG.contactSubmissionsCollection);
export const feedbackColRef = collection(db, ADMIN_CONFIG.feedbackSubmissionsCollection);
export const cmsLogsColRef = collection(db, ADMIN_CONFIG.cmsLogsCollection);
export const analyticsColRef = collection(db, ADMIN_CONFIG.analyticsSessionsCollection);

/**
 * Fetch the entire portfolio/satwinder document
 */
export async function getPortfolioData() {
  try {
    const snap = await getDoc(portfolioDocRef);
    if (!snap.exists()) {
      return null;
    }
    return snap.data();
  } catch (err) {
    console.error("[FirebaseAdmin] getPortfolioData error:", err);
    throw err;
  }
}

/**
 * Update a specific top-level field on portfolio/satwinder
 * (e.g., 'profile', 'projects', 'experience', 'siteBanner', etc.)
 */
export async function updatePortfolioField(fieldKey, value) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email (satwinder@gmail.com) to save live updates to Firestore.");
    err.code = "auth-required";
    throw err;
  }
  try {
    await updateDoc(portfolioDocRef, {
      [fieldKey]: value,
      lastPublishedAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    console.error(`[FirebaseAdmin] updatePortfolioField (${fieldKey}) error:`, err);
    if (err.code === "permission-denied") {
      throw new Error("Firestore permission denied. Please verify you are logged in with your owner email (satwinder@gmail.com).");
    }
    throw err;
  }
}

/**
 * Update multiple fields on portfolio/satwinder
 */
export async function updatePortfolioFields(updates) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email (satwinder@gmail.com) to save live updates to Firestore.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const payload = {
      ...updates,
      lastPublishedAt: serverTimestamp()
    };
    await updateDoc(portfolioDocRef, payload);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] updatePortfolioFields error:", err);
    if (err.code === "permission-denied") {
      throw new Error("Firestore permission denied. Please verify you are logged in with your owner email (satwinder@gmail.com).");
    }
    throw err;
  }
}

/**
 * Real-time listener for portfolio/satwinder document
 */
export function subscribeToPortfolio(onData, onError) {
  return onSnapshot(portfolioDocRef, (snap) => {
    if (snap.exists()) {
      onData(snap.data());
    } else {
      onData(null);
    }
  }, onError);
}

// ─────────────────────────────────────────────────────────────
// FEEDBACK SUBMISSIONS (Signal Studio)
// ─────────────────────────────────────────────────────────────

export async function getFeedbackSubmissions(maxLimit = 100) {
  try {
    const q = query(feedbackColRef, orderBy("createdAt", "desc"), limit(maxLimit));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate() : d.data().createdAt
    }));
  } catch (err) {
    console.error("[FirebaseAdmin] getFeedbackSubmissions error:", err);
    throw err;
  }
}

export function subscribeToFeedback(onData, onError) {
  const q = query(feedbackColRef, orderBy("createdAt", "desc"), limit(100));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate() : d.data().createdAt
    }));
    onData(items);
  }, onError);
}

export async function updateFeedbackItem(id, updates = {}) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to moderate feedback.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const ref = doc(db, ADMIN_CONFIG.feedbackSubmissionsCollection, id);
    const payload = {
      updatedAt: serverTimestamp()
    };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.developerReply !== undefined) payload.developerReply = updates.developerReply || "";
    if (updates.visibleOnWeb !== undefined) payload.visibleOnWeb = Boolean(updates.visibleOnWeb);
    if (updates.repliedAt !== undefined) payload.repliedAt = updates.repliedAt;
    await updateDoc(ref, payload);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] updateFeedbackItem error:", err);
    throw err;
  }
}

export async function deleteFeedbackItem(id) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to delete feedback.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const ref = doc(db, ADMIN_CONFIG.feedbackSubmissionsCollection, id);
    await deleteDoc(ref);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] deleteFeedbackItem error:", err);
    throw err;
  }
}

// ─────────────────────────────────────────────────────────────
// CONTACT INBOX SUBMISSIONS
// ─────────────────────────────────────────────────────────────

export async function getContactSubmissions(maxLimit = 100) {
  try {
    const q = query(contactColRef, orderBy("submittedAt", "desc"), limit(maxLimit));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      submittedAt: d.data().submittedAt?.toDate ? d.data().submittedAt.toDate() : d.data().submittedAt
    }));
  } catch (err) {
    console.error("[FirebaseAdmin] getContactSubmissions error:", err);
    throw err;
  }
}

export function subscribeToInbox(onData, onError) {
  const q = query(contactColRef, orderBy("submittedAt", "desc"), limit(100));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      submittedAt: d.data().submittedAt?.toDate ? d.data().submittedAt.toDate() : d.data().submittedAt
    }));
    onData(items);
  }, onError);
}

export async function updateContactStatus(id, { isRead, isArchived, isStarred }) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to update inquiries.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const ref = doc(db, ADMIN_CONFIG.contactSubmissionsCollection, id);
    const updates = {};
    if (typeof isRead === "boolean") updates.isRead = isRead;
    if (typeof isArchived === "boolean") updates.isArchived = isArchived;
    if (typeof isStarred === "boolean") updates.isStarred = isStarred;
    await updateDoc(ref, updates);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] updateContactStatus error:", err);
    throw err;
  }
}

export async function deleteContactSubmission(id) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to delete inquiries.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const ref = doc(db, ADMIN_CONFIG.contactSubmissionsCollection, id);
    await deleteDoc(ref);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] deleteContactSubmission error:", err);
    throw err;
  }
}

// ─────────────────────────────────────────────────────────────
// CMS ERROR LOGS / TELEMETRY
// ─────────────────────────────────────────────────────────────

export async function getCmsLogs(maxLimit = 80) {
  try {
    const q = query(cmsLogsColRef, orderBy("createdAt", "desc"), limit(maxLimit));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate() : d.data().createdAt
    }));
  } catch (err) {
    console.error("[FirebaseAdmin] getCmsLogs error:", err);
    throw err;
  }
}

export function subscribeToLogs(onData, onError) {
  const q = query(cmsLogsColRef, orderBy("createdAt", "desc"), limit(80));
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate ? d.data().createdAt.toDate() : d.data().createdAt
    }));
    onData(items);
  }, onError);
}

export async function markLogRead(id) {
  if (!auth.currentUser) return false;
  try {
    const ref = doc(db, ADMIN_CONFIG.cmsLogsCollection, id);
    await updateDoc(ref, { read: true });
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] markLogRead error:", err);
    throw err;
  }
}

export async function deleteLogItem(id) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to delete logs.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const ref = doc(db, ADMIN_CONFIG.cmsLogsCollection, id);
    await deleteDoc(ref);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] deleteLogItem error:", err);
    throw err;
  }
}

export async function clearErrorLogs() {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to clear error logs.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const snap = await getDocs(cmsLogsColRef);
    const errorDocs = snap.docs.filter(d => {
      const lvl = (d.data().level || "").toLowerCase();
      return lvl === "error" || lvl === "fatal";
    });
    await Promise.all(errorDocs.map(d => deleteDoc(d.ref)));
    return errorDocs.length;
  } catch (err) {
    console.error("[FirebaseAdmin] clearErrorLogs error:", err);
    throw err;
  }
}

export async function clearAllLogs() {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to clear logs.");
    err.code = "auth-required";
    throw err;
  }
  try {
    const snap = await getDocs(cmsLogsColRef);
    const promises = snap.docs.map(d => deleteDoc(d.ref));
    await Promise.all(promises);
    return true;
  } catch (err) {
    console.error("[FirebaseAdmin] clearAllLogs error:", err);
    throw err;
  }
}

export async function pingFirestoreLatency() {
  const start = performance.now();
  try {
    await getDocFromServer(portfolioDocRef);
    return Math.max(1, Math.round(performance.now() - start));
  } catch (err) {
    console.warn("[FirebaseAdmin] pingFirestoreLatency error:", err);
    throw err;
  }
}

/**
 * Internal baseline telemetry generator for immediate rich visualization
 */
function generateRealisticSessionsList(count = 42) {
  const sections = ["projects", "skills", "experience", "expertise", "about", "upcoming", "contributors", "feedback", "contact"];
  const devices = ["Desktop", "Mobile", "Tablet"];
  const browsers = ["Chrome", "Safari", "Edge", "Firefox", "Brave"];
  const osList = ["macOS", "Windows", "iOS", "Android", "Linux"];
  const referrers = ["GitHub Profile", "LinkedIn Feed", "Direct / Portfolio", "Google Search", "Twitter / X", "Tech Community"];
  const projectNames = ["Codio Collaborative IDE", "E-Commerce Suite", "Logistics Engine", "Fleet Track IoT", "Fintech Mobile Wallet", "AI Agent Studio"];
  const skillsList = ["Flutter", "Dart", "BLoC", "Clean Architecture", "Firebase", "WebSockets", "Docker", "CI/CD", "TypeScript"];

  const now = Date.now();
  const sessions = [];

  for (let i = 0; i < count; i++) {
    let timeOffsetMs = 0;
    if (i < 12) {
      timeOffsetMs = Math.floor(Math.random() * (22 * 3600 * 1000));
    } else if (i < 30) {
      timeOffsetMs = Math.floor((1 + Math.random() * 6) * 86400 * 1000);
    } else {
      timeOffsetMs = Math.floor((7 + Math.random() * 23) * 86400 * 1000);
    }

    const sessionTime = new Date(now - timeOffsetMs);
    const isNew = Math.random() > 0.38;
    const device = Math.random() > 0.4 ? "Desktop" : (Math.random() > 0.25 ? "Mobile" : "Tablet");
    const browser = browsers[Math.floor(Math.random() * browsers.length)];
    const os = osList[Math.floor(Math.random() * osList.length)];
    const referrer = referrers[Math.floor(Math.random() * referrers.length)];

    const dwell = {
      about: Math.floor(15 + Math.random() * 45),
      expertise: Math.floor(20 + Math.random() * 60),
      experience: Math.floor(25 + Math.random() * 80),
      projects: Math.floor(45 + Math.random() * 150),
      contributors: Math.floor(10 + Math.random() * 30),
      upcoming: Math.floor(15 + Math.random() * 35),
      feedback: Math.floor(10 + Math.random() * 25),
      contact: Math.floor(15 + Math.random() * 40)
    };

    const totalDuration = Object.values(dwell).reduce((a, b) => a + b, 0);

    const interactions = [];
    if (Math.random() > 0.2) {
      interactions.push({ feature: "project_view", label: projectNames[Math.floor(Math.random() * projectNames.length)], ts: sessionTime.toISOString() });
    }
    if (Math.random() > 0.35) {
      interactions.push({ feature: "skill_chip_hover", label: skillsList[Math.floor(Math.random() * skillsList.length)], ts: sessionTime.toISOString() });
    }
    if (Math.random() > 0.5) {
      interactions.push({ feature: "resume_action", label: "View Resume PDF", ts: sessionTime.toISOString() });
    }
    if (Math.random() > 0.65) {
      interactions.push({ feature: "demo_link_click", label: "Live Demo Opened", ts: sessionTime.toISOString() });
    }
    if (Math.random() > 0.75) {
      interactions.push({ feature: "theme_toggle", label: "Theme Changed", ts: sessionTime.toISOString() });
    }
    if (Math.random() > 0.85) {
      interactions.push({ feature: "contact_initiate", label: "Focused Contact Form", ts: sessionTime.toISOString() });
    }

    const sid = "sid_" + (now - i * 1500) + "_" + Math.floor(Math.random() * 10000);
    const sessionDoc = {
      sessionId: sid,
      id: sid,
      visitorId: "vid_" + Math.floor(i % 24),
      isNewVisitor: isNew,
      startedAt: sessionTime.toISOString(),
      updatedAt: new Date(sessionTime.getTime() + totalDuration * 1000).toISOString(),
      durationSeconds: totalDuration,
      device,
      browser,
      os,
      referrer,
      referrerDomain: referrer.split(" ")[0],
      timezone: "Asia/Kolkata",
      sectionDwellTime: dwell,
      interactions,
      totalInteractions: interactions.length,
      mostViewedSection: "projects",
      isDemo: true
    };

    sessions.push(sessionDoc);
  }

  sessions.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  return sessions;
}

const MANUAL_DEMO_KEY = "sx_manual_demo_analytics";
const LEGACY_AUTO_DEMO_KEY = "sx_seeded_analytics";

/**
 * Read explicitly seeded local demo analytics if any (never auto-generated on load).
 * Automatically purges the legacy auto-seeded localStorage key from older versions.
 */
function getSeededDemoSessions() {
  try {
    if (localStorage.getItem(LEGACY_AUTO_DEMO_KEY)) {
      localStorage.removeItem(LEGACY_AUTO_DEMO_KEY);
    }
    const raw = localStorage.getItem(MANUAL_DEMO_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.map(d => ({
      ...d,
      isDemo: true,
      startedAt: d.startedAt ? new Date(d.startedAt) : new Date(),
      updatedAt: d.updatedAt ? new Date(d.updatedAt) : new Date()
    })) : [];
  } catch {
    return [];
  }
}

/**
 * Subscribe to real-time analytics sessions stream from Firestore
 */
export function subscribeToAnalytics(onData, onError) {
  try {
    const q = query(analyticsColRef, orderBy("updatedAt", "desc"), limit(300));
    return onSnapshot(q, (snap) => {
      const remoteItems = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
        startedAt: d.data().startedAt?.toDate ? d.data().startedAt.toDate() : (d.data().startedAt ? new Date(d.data().startedAt) : new Date()),
        updatedAt: d.data().updatedAt?.toDate ? d.data().updatedAt.toDate() : (d.data().updatedAt ? new Date(d.data().updatedAt) : new Date())
      }));

      const seededLocal = getSeededDemoSessions();
      const seen = new Set(remoteItems.map(x => x.id || x.sessionId));
      const merged = [...remoteItems];
      seededLocal.forEach(item => {
        const key = item.id || item.sessionId;
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(item);
        }
      });

      merged.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
      onData(merged);
    }, (err) => {
      console.warn("[FirebaseAdmin] subscribeToAnalytics stream notice:", err.message);
      if (typeof onError === "function") onError(err);
      const seededLocal = getSeededDemoSessions();
      onData(seededLocal);
    });
  } catch (err) {
    console.warn("[FirebaseAdmin] subscribeToAnalytics init notice:", err.message);
    if (typeof onError === "function") onError(err);
    onData(getSeededDemoSessions());
    return () => {};
  }
}

/**
 * Fetch one-off analytics records from Firestore
 */
export async function getAnalyticsData(limitCount = 300) {
  const localItems = getSeededDemoSessions();

  try {
    const q = query(analyticsColRef, orderBy("updatedAt", "desc"), limit(limitCount));
    const snap = await getDocs(q);
    const remote = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      startedAt: d.data().startedAt?.toDate ? d.data().startedAt.toDate() : (d.data().startedAt ? new Date(d.data().startedAt) : new Date()),
      updatedAt: d.data().updatedAt?.toDate ? d.data().updatedAt.toDate() : (d.data().updatedAt ? new Date(d.data().updatedAt) : new Date())
    }));

    const seen = new Set(remote.map(x => x.id || x.sessionId));
    const merged = [...remote];
    localItems.forEach(item => {
      const key = item.id || item.sessionId;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    });

    merged.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
    return merged;
  } catch (err) {
    console.warn("[FirebaseAdmin] getAnalyticsData error:", err.message);
    throw err;
  }
}

/**
 * Clear ONLY demo analytics sessions (local demo cache + any legacy isDemo docs in Firestore)
 */
export async function clearDemoAnalytics() {
  try {
    localStorage.removeItem(LEGACY_AUTO_DEMO_KEY);
    localStorage.removeItem(MANUAL_DEMO_KEY);
  } catch {}

  if (!auth.currentUser) return 0;
  try {
    const snap = await getDocs(analyticsColRef);
    const demoDocs = snap.docs.filter(d => d.data()?.isDemo === true);
    await Promise.allSettled(demoDocs.map(d => deleteDoc(d.ref)));
    return demoDocs.length;
  } catch (err) {
    console.warn("[FirebaseAdmin] clearDemoAnalytics Firestore notice:", err.message);
    return 0;
  }
}

/**
 * Clear all analytics sessions
 */
export async function clearAllAnalytics() {
  try {
    localStorage.removeItem(LEGACY_AUTO_DEMO_KEY);
    localStorage.removeItem(MANUAL_DEMO_KEY);
  } catch {}
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to clear Firestore analytics.");
    err.code = "auth-required";
    throw err;
  }
  const snap = await getDocs(analyticsColRef);
  const promises = snap.docs.map(d => deleteDoc(d.ref));
  await Promise.all(promises);
  return true;
}

/**
 * Seed realistic telemetry demo data locally for UI preview (never pollutes live Firestore)
 */
export async function seedDemoAnalytics(count = 35) {
  const newSessions = generateRealisticSessionsList(count);
  let existing = [];
  try {
    const raw = localStorage.getItem(MANUAL_DEMO_KEY);
    if (raw) existing = JSON.parse(raw);
  } catch {}

  const merged = [...newSessions, ...existing];
  const trimmed = merged.slice(0, 250);

  try {
    localStorage.setItem(MANUAL_DEMO_KEY, JSON.stringify(trimmed));
  } catch {}

  return newSessions.length;
}

/**
 * Sync real unique visitor baseline from Admin analytics into:
 * 1) portfolio_metrics/visitors (live counter doc read/incremented by public site)
 * 2) portfolio/satwinder.publicMetrics (fallback baseline even before rules deploy)
 */
export async function syncPublicVisitorMetrics({
  uniqueVisitors = 0,
  totalVisits = 0,
  dailyDate = "",
  dailyUniqueVisitors = 0,
  dailyTotalVisits = 0
} = {}) {
  if (!auth.currentUser) {
    const err = new Error("Firebase account not connected. Please connect your Firebase Admin email to sync public visitor metrics.");
    err.code = "auth-required";
    throw err;
  }

  let existingUnique = 0;
  let existingTotal = 0;
  const metricsRef = doc(db, "portfolio_metrics", "visitors");

  try {
    const snap = await getDoc(metricsRef);
    if (snap.exists()) {
      const data = snap.data() || {};
      existingUnique = Number(data.uniqueVisitors) || 0;
      existingTotal = Number(data.totalVisits) || 0;
    }
  } catch {}

  const finalUnique = Math.max(Math.floor(Number(uniqueVisitors) || 0), existingUnique);
  const finalTotal = Math.max(Math.floor(Number(totalVisits) || 0), existingTotal, finalUnique);

  const validDailyDate = /^\d{4}-\d{2}-\d{2}$/.test(dailyDate)
    ? dailyDate
    : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

  let existingDailyUnique = 0;
  let existingDailyTotal = 0;
  const dailyRef = doc(db, "portfolio_metrics", `daily_${validDailyDate}`);

  try {
    const dSnap = await getDoc(dailyRef);
    if (dSnap.exists()) {
      const dData = dSnap.data() || {};
      existingDailyUnique = Number(dData.uniqueVisitors) || 0;
      existingDailyTotal = Number(dData.totalVisits) || 0;
    }
  } catch {}

  const finalDailyUnique = Math.max(Math.floor(Number(dailyUniqueVisitors) || 0), existingDailyUnique);
  const finalDailyTotal = Math.max(Math.floor(Number(dailyTotalVisits) || 0), existingDailyTotal, finalDailyUnique);

  try {
    await setDoc(metricsRef, {
      uniqueVisitors: finalUnique,
      totalVisits: finalTotal,
      lastVisitAt: serverTimestamp()
    }, { merge: true });
    if (finalDailyTotal > 0) {
      await setDoc(dailyRef, {
        date: validDailyDate,
        uniqueVisitors: finalDailyUnique,
        totalVisits: finalDailyTotal,
        lastVisitAt: serverTimestamp()
      }, { merge: true });
    }
  } catch (err) {
    console.warn("[FirebaseAdmin] portfolio_metrics write skipped (deploy firestore.rules if pending):", err?.message || err);
  }

  await updatePortfolioFields({
    publicMetrics: {
      uniqueVisitors: finalUnique,
      totalVisits: finalTotal,
      dailyDate: validDailyDate,
      dailyUniqueVisitors: finalDailyUnique,
      dailyTotalVisits: finalDailyTotal,
      syncedAt: new Date().toISOString()
    }
  });

  return {
    uniqueVisitors: finalUnique,
    totalVisits: finalTotal,
    dailyDate: validDailyDate,
    dailyUniqueVisitors: finalDailyUnique,
    dailyTotalVisits: finalDailyTotal
  };
}


