
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore }  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA2RYoL8FUvMu_AtnnebKbyXKwQl2VwZCA",
  authDomain: "consultorio-medico-bed0b.firebaseapp.com",
  projectId: "consultorio-medico-bed0b",
  storageBucket: "consultorio-medico-bed0b.firebasestorage.app",
  messagingSenderId: "316122269002",
  appId: "1:316122269002:web:de07656c79b8a2ea482db3",
  measurementId: "G-CY3C9WQHE8"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);