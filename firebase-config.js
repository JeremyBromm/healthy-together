// Firebase web config. These keys are not secret: access is controlled by sign-in and the Firestore rules.
// Set this to null to run in demo mode (saves only on the device you're using).
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyC_Le6EBLHtYeNHRITdCQqjNpSTOSPZM9o",
  authDomain: "healthy-together-a51f9.firebaseapp.com",
  projectId: "healthy-together-a51f9",
  storageBucket: "healthy-together-a51f9.firebasestorage.app",
  messagingSenderId: "448147572186",
  appId: "1:448147572186:web:8a1556f92cbe4f6752ece3"
};

// The two sign-ins the app recognizes. Must match the users in Firebase Authentication
// and the emails in firestore.rules.
window.HT_PEOPLE = {
  jeremy: "jeremy.bromm@gmail.com",
  renee: "renee.bromm@gmail.com"
};
