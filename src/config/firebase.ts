import firebase from '@react-native-firebase/app';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

/**
 * Firebase configuration is automatically handled by the react-native-firebase
 * library through the google-services.json (Android) and GoogleService-Info.plist (iOS) files.
 * 
 * You don't need to manually provide the config here as it's read from those platform-specific files.
 * However, this file serves as a central place to initialize any additional Firebase services.
 */

// Google web client ID
export const WEB_CLIENT_ID = '322354396186-nuhpbhihchdn6u4thk708k0vl9rsqep1.apps.googleusercontent.com';

// Initialize Firebase if it hasn't been initialized yet
export const initializeFirebase = async () => {
  try {
    // Check if Firebase is already initialized
    if (!firebase.apps.length) {
      // For React Native Firebase, it automatically initializes from native files
      // We don't need to call initializeApp explicitly as it's done internally
      console.log('Firebase initialized successfully');
    } else {
      console.log('Firebase already initialized');
    }

    // Configure Google Sign In
    GoogleSignin.configure({
      // Use your web client ID explicitly instead of autoDetect
      webClientId: WEB_CLIENT_ID,
      // If needed, you can specify the iOS client ID explicitly
      // iosClientId: '', // Optional as it can be auto-detected from GoogleService-Info.plist
      offlineAccess: true, // if you want to access Google API on behalf of the user from your server
      // The following are optional settings
      forceCodeForRefreshToken: true, // Set to true for all platforms
      scopes: ['profile', 'email'], // Requested scopes
    });

    console.log('Google Sign-In configured successfully');
    
    return true;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    return false;
  }
}; 