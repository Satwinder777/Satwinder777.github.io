// ============================================================
//  firebase.js
//  Firebase initialisation for the public portfolio site.
//  Config lives in gitignored firebase.config.js (see example).
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  runTransaction,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  limit,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase.config.js";

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const portfolioRef = doc(db, "portfolio", "satwinder");
export const submissionsCol = collection(db, "contact_submissions");
export const feedbackCol = collection(db, "feedback_submissions");
export const cmsLogsCol = collection(db, "cms_logs");
export const analyticsSessionsCol = collection(db, "analytics_sessions");
export const visitorMetricsRef = doc(db, "portfolio_metrics", "visitors");
export const dailyVisitorMetricsRef = (dateKey) => doc(db, "portfolio_metrics", `daily_${dateKey}`);
export const visitorRegistryDocRef = (vid) => doc(db, "visitor_registry", vid);
export const visitorDailyRegistryDocRef = (dailyKey) => doc(db, "visitor_daily_registry", dailyKey);

export {
  doc,
  getDoc,
  setDoc,
  runTransaction,
  onSnapshot,
  addDoc,
  serverTimestamp,
  collection,
  query,
  where,
  orderBy,
  limit,
};
