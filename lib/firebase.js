import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA4Orqm8WC-uZp11OgG0QKhVWQOwGB7HnY",
  authDomain: "consultorio-15a87.firebaseapp.com",
  databaseURL: "https://consultorio-15a87-default-rtdb.firebaseio.com",
  projectId: "consultorio-15a87",
  storageBucket: "consultorio-15a87.firebasestorage.app",
  messagingSenderId: "432277566287",
  appId: "1:432277566287:web:c956bd2eac04206b454b3a",
  measurementId: "G-1Q9XC81CZF"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);