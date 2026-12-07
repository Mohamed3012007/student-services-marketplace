
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyCqe2x6CuZsyiR7-l4Oc4zr3FuZUR1p5-A",
  authDomain: "student-services-marketp-98f8b.firebaseapp.com",
  projectId: "student-services-marketp-98f8b",
  storageBucket: "student-services-marketp-98f8b.firebasestorage.app",
  messagingSenderId: "653835111284",
  appId: "1:653835111284:web:d0249a595393e1c5c13a21"
};

export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
