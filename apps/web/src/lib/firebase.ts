// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyC1JCSOCNt2VhgY8Ynas1oJ3ozU_wUFSaU',
  authDomain: 'fitfuel-e57a7.firebaseapp.com',
  projectId: 'fitfuel-e57a7',
  storageBucket: 'fitfuel-e57a7.firebasestorage.app',
  messagingSenderId: '277442040893',
  appId: '1:277442040893:web:b0f0431f485d380149c654',
  measurementId: 'G-RYHSY5JMFZ',
}

// Initialize Firebase
export const app = initializeApp(firebaseConfig)
export const analytics = getAnalytics(app)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const db = getFirestore(app)
