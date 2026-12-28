import { firebaseWebKey } from "./firebase-web";

// Public Firebase app configuration (security is enforced by server-side
// Firestore & RTDB rules). Reuses the TUM study Firebase project while
// storing ML progress under its own isolated `mlProgress` field inside
// users/{uid} so I2DL and ML study data never collide.

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseURL?: string;
}

export interface AnalyticsConfig {
  cloudflareToken: string;
  ga4MeasurementId: string;
  gtmContainerId: string;
}

export const APP_CONFIG: {
  firebase: FirebaseConfig;
  analytics: AnalyticsConfig;
  aiTutorEnabled: boolean;
  presencePath: string;
  firestoreField: string;
  repoUrl: string;
  liveUrl: string;
  supportUrl: string;
  feedbackFormUrl: string;
} = {
  firebase: {
    apiKey: firebaseWebKey,
    authDomain: "i2dl-c79f8.firebaseapp.com",
    projectId: "i2dl-c79f8",
    storageBucket: "i2dl-c79f8.firebasestorage.app",
    messagingSenderId: "556393668021",
    appId: "1:556393668021:web:70ad506d30691180880dfc",
    databaseURL: "https://i2dl-c79f8-default-rtdb.europe-west1.firebasedatabase.app",
  },
  analytics: {
    // Track A — Cloudflare Web Analytics cookieless beacon (GDPR / German § 25 TDDDG exempt,
    // no consent banner required; one token for `parabol-tum.github.io` aggregates all 5 sites).
    cloudflareToken: "",
    // Track B — Google Analytics 4 (`G-...`), strictly gated behind explicit German § 25 TDDDG /
    // Consent Mode v2 opt-in (zero requests/cookies until Accept).
    ga4MeasurementId: import.meta.env.PUBLIC_GA4_MEASUREMENT_ID?.trim().match(/^G-[A-Z0-9]+$/)?.[0] ?? "",
    gtmContainerId: "GTM-MW86NCD8",
  },
  // Feature flag: keep AI Tutor private for public visitors (auto-enabled on localhost,
  // or privately unlockable in your own browser via `?ai_preview=parabol`).
  aiTutorEnabled: false,
  // Matches existing database.rules.json `/presence` rule (indexed by `t`).
  presencePath: "presence",
  // Isolated field inside users/{uid} so I2DL `progress` and ML `mlProgress` coexist cleanly.
  firestoreField: "mlProgress",
  repoUrl: "https://github.com/parabol-tum/in2064",
  liveUrl: "https://parabol-tum.github.io/in2064/",
  // Buy Me a Coffee / Döner support link shown subtly on hero, footer & mock exam finish.
  supportUrl: "https://buymeacoffee.com/c0ns77",
  // Google Form for student feedback & errata (dedicated IN2064 feedback form).
  feedbackFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSckKeJfJCU0gLVTrV3MdSqBjHiZjRfZN011FTxzwzkp2ssC_g/viewform",
};
