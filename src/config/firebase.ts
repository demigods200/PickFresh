// src/config/firebaseConfig.ts
import auth, { firebase } from '@react-native-firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

export const WEB_CLIENT_ID = '322354396186-nuhpbhihchdn6u4thk708k0vl9rsqep1.apps.googleusercontent.com';


// const firebaseConfig = {
//   apiKey: process.env.FIREBASE_API_KEY || '',
//   authDomain: `${process.env.FIREBASE_PROJECT_ID}.firebaseapp.com`,
//   projectId: process.env.FIREBASE_PROJECT_ID || '',
//   storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com`,
//   messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
//   appId: process.env.FIREBASE_APP_ID || '',
// };

export const initializeFirebase = async () => {
  try {
    // Check if Firebase is already initialized
    if (!firebase.apps.length) {
      // For React Native Firebase, it automatically initializes from native files
      // We don't need to call initializeApp explicitly as it's done internally
      console.log('Firebase initialized successfully');
      console.log(firebase.apps)
    } else {
      console.log('Firebase already initialized');
    }
    return true;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    return false;
  }
}; 

export const initializeGoogleSignin = () => {
  GoogleSignin.configure({
    webClientId: WEB_CLIENT_ID,
    offlineAccess: false, // Remove offline access to avoid consent screen
    forceCodeForRefreshToken: false, // Remove refresh token requirement
  });
  console.log('Google Sign-in configured with:', WEB_CLIENT_ID);
};

// Initialize immediately
initializeGoogleSignin();

export { auth, GoogleSignin };

