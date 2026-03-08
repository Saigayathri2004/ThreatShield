import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getDatabase,
  ref,
  push,
  set,
  onValue,
  query,
  orderByChild,
  get,
  equalTo,
} from "firebase/database";

// TODO: Replace with your actual Firebase project config from the Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDSqLRS9K6Z-BiOjspPRY_eRSNOsNlzBMI",
  authDomain: "threatshield-a2846.firebaseapp.com",
  projectId: "threatshield-a2846",
  storageBucket: "threatshield-a2846.firebasestorage.app",
  messagingSenderId: "1071452491648",
  appId: "1:1071452491648:web:de5baf3763ecd82077fb65",
  databaseURL:
    "https://threatshield-a2846-default-rtdb.asia-southeast1.firebasedatabase.app",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

export {
  auth,
  db,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  ref,
  push,
  set,
  onValue,
  query,
  orderByChild,
  get,
  equalTo,
};
