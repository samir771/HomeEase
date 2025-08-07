// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-analytics.js";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAjNa2adlgaAiLCsd70d_uWTDmlgT3T_44",
  authDomain: "ecommerce-final-1ea92.firebaseapp.com",
  projectId: "ecommerce-final-1ea92",
  storageBucket: "ecommerce-final-1ea92.firebasestorage.app",
  messagingSenderId: "599211160953",
  appId: "1:599211160953:web:e8b7b5f1491c9a4ec06ba8",
  measurementId: "G-GWFKTSWJXY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };


import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
const auth = getAuth(app);
export { auth };

import { auth } from './firebase-config.js';