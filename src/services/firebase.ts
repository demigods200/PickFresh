import auth from '@react-native-firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { initializeFirebase } from '../config/firebase';

// Initialize Firebase Auth
export const initFirebase = async () => {
  await initializeFirebase();
  // GoogleSignin is now configured in initializeFirebase()
};

// Sign in with email and password
export const signInWithEmailAndPassword = async (email: string, password: string) => {
  try {
    const userCredential = await auth().signInWithEmailAndPassword(email, password);
    return userCredential.user;
  } catch (error) {
    throw error;
  }
};

export const signUpWithEmailAndPassword = async (email: string, password: string) => {
  try {
    const userCredential = await auth().createUserWithEmailAndPassword(email, password);
    return userCredential.user;

    /// graphql registerUser API
    /// await auth().signInWithCustomToken(result.token);

  } catch (error) {
    throw error;
  }
};

// Sign in with Google
export const signInWithGoogle = async () => {
  try {
    // Check if device supports Google Play Services
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    
    try {
      // Sign in with Google
      await GoogleSignin.signIn();

      console.log('Google signin success');
      
      // Get tokens
      const { idToken } = await GoogleSignin.getTokens();
      
      if (!idToken) {
        throw new Error('Failed to get ID token from Google Sign In');
      }
      
      // Create a Google credential with the token
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      
      // Sign in with the credential
      const userCredential = await auth().signInWithCredential(googleCredential);
      return userCredential.user;
    } catch (error: any) {
      // Handle specific Google Sign-In errors
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new Error('Sign in was cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        throw new Error('Sign in is already in progress');
      } else {
        throw error;
      }
    }
  } catch (error: any) {
    // Handle Play Services errors separately
    if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Google Play services is not available');
    }
    
    // For all other errors
    if (error.message) {
      throw new Error(error.message);
    } else {
      throw new Error('Google sign in failed');
    }
  }
};

// Sign up with Google (same as sign-in for Google, as it handles both operations)
export const signUpWithGoogle = async () => {
  return signInWithGoogle();
};

// Get current user's ID token
export const getIdToken = async (forceRefresh = false) => {
  try {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      return null;
    }
    return await currentUser.getIdToken(forceRefresh);
  } catch (error) {
    console.error('Error getting id token:', error);
    return null;
  }
};

// Sign out
export const signOut = async () => {
  try {
    try {
      // Sign out from Google
      await GoogleSignin.signOut();
    } catch (error) {
      console.error('Google Sign out error:', error);
    }
    
    // Sign out from Firebase
    await auth().signOut();
  } catch (error) {
    throw error;
  }
};

// Listen for auth state changes
export const onAuthStateChanged = (callback: (user: any) => void) => {
  return auth().onAuthStateChanged(callback);
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return auth().currentUser !== null;
}; 