/*
  Google sign-in with Firebase Authentication.

  Firebase only does the Google part: it opens the Google window and gives us a
  Firebase ID token. We send that token to our Django API (/auth/google/), which
  checks it and returns our own JWT session, like a normal login.

  The Firebase SDK is big, so it is loaded only on the Login / Signup pages
  (prepareGoogleSignIn), never in the main bundle.
*/

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// The Google button is shown only when Firebase is configured
export const isGoogleSignInEnabled = Object.values(config).every(Boolean);

let sdk = null; // { auth, provider, signInWithPopup, signOut } once loaded
let loading = null;

// Load and start Firebase ahead of time, so the click can open the Google
// window right away (browsers block pop-ups that open too long after a click).
export function prepareGoogleSignIn() {
  if (!isGoogleSignInEnabled) return Promise.resolve(null);
  if (!loading) {
    loading = Promise.all([import("firebase/app"), import("firebase/auth")])
      .then(([firebaseApp, firebaseAuth]) => {
        const app = firebaseApp.getApps()[0] ?? firebaseApp.initializeApp(config);
        const provider = new firebaseAuth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        sdk = {
          auth: firebaseAuth.getAuth(app),
          provider,
          signInWithPopup: firebaseAuth.signInWithPopup,
          signOut: firebaseAuth.signOut,
        };
        return sdk;
      })
      .catch((error) => {
        loading = null; // allow another try (e.g. after going back online)
        throw error;
      });
  }
  return loading;
}

// Opens the Google window and returns a Firebase ID token for our API
export async function getGoogleIdToken() {
  const firebase = sdk ?? (await prepareGoogleSignIn());
  const result = await firebase.signInWithPopup(firebase.auth, firebase.provider);
  try {
    return await result.user.getIdToken();
  } finally {
    // From now on our own JWT session is used, so Firebase can forget the user
    firebase.signOut(firebase.auth).catch(() => {});
  }
}

// Firebase error codes the user can cause, with a message we can show
const MESSAGES = {
  "auth/popup-blocked":
    "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/network-request-failed": "No internet connection. Check it and try again.",
  "auth/unauthorized-domain": "Google sign-in is not allowed on this address yet.",
  "auth/operation-not-allowed": "Google sign-in is not turned on for this app yet.",
  "auth/account-exists-with-different-credential":
    "This email already uses another sign-in method.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
};

// Closing the Google window is not an error worth a message
const SILENT = ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"];

export function isSilentGoogleError(error) {
  return SILENT.includes(error?.code);
}

export function googleErrorMessage(error) {
  return MESSAGES[error?.code] ?? null;
}
