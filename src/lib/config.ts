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

export const APP_CONFIG: {
  firebase: FirebaseConfig;
  presencePath: string;
  firestoreField: string;
  repoUrl: string;
  liveUrl: string;
  supportUrl: string;
} = {
  firebase: {
    apiKey: "AIzaSyAoT0ncUPEMNT6bCP8iiNCq4m2GrZUuvas",
    authDomain: "i2dl-c79f8.firebaseapp.com",
    projectId: "i2dl-c79f8",
    storageBucket: "i2dl-c79f8.firebasestorage.app",
    messagingSenderId: "556393668021",
    appId: "1:556393668021:web:70ad506d30691180880dfc",
    databaseURL: "https://i2dl-c79f8-default-rtdb.europe-west1.firebasedatabase.app",
  },
  // Matches existing database.rules.json `/presence` rule (indexed by `t`).
  presencePath: "presence",
  // Isolated field inside users/{uid} so I2DL `progress` and ML `mlProgress` coexist cleanly.
  firestoreField: "mlProgress",
  repoUrl: "https://github.com/parabol-tum/in2064",
  liveUrl: "https://parabol-tum.github.io/in2064/",
  // Buy Me a Coffee / Döner support link shown subtly on hero, footer & mock exam finish.
  supportUrl: "https://buymeacoffee.com/c0ns77",
};
