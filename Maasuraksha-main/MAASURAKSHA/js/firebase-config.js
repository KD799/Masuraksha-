/**
 * MaaSuraksha — firebase-config.js
 * Firebase initialization with provided configuration
 * Import this in your main HTML files before using Firebase Auth
 */

'use strict';

// Import the functions you need from the SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDVgjNSjjSNprraBjI0Cd85v257VIWkieo",
  authDomain: "maasuraksha-60acd.firebaseapp.com",
  projectId: "maasuraksha-60acd",
  storageBucket: "maasuraksha-60acd.firebasestorage.app",
  messagingSenderId: "576949534776",
  appId: "1:576949534776:web:0c79591b4ab2a701b3a6cd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app);

// Export for use in other modules
export { auth, app };
