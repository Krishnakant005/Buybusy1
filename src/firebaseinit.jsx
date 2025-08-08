// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCvmFhopRsfZpml6nn68oP_m0F5_WFpw9I",
  authDomain: "buybusy1-41145.firebaseapp.com",
  projectId: "buybusy1-41145",
  storageBucket: "buybusy1-41145.firebasestorage.app",
  messagingSenderId: "1000355983288",
  appId: "1:1000355983288:web:eba009d309023a52f1a94d"
};

// Initialize Firebase
 const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);