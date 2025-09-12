import auth from '@react-native-firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { initializeFirebase, WEB_CLIENT_ID } from '../config/firebase';

// Initialize Firebase Auth
export const initFirebase = async () => {
  await initializeFirebase();
  // GoogleSignin is configured in firebase.ts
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
    // await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    console.log('Checking Google Play Services availability...');
    try {
      // Sign in with Google
      console.log('Attempting Google sign-in...');
      try{
        console.log('Google Signin Configured:', GoogleSignin.getCurrentUser());
       const userInfo = await GoogleSignin.signIn()
       console.log('Google sign-in success!!:', userInfo);
      } catch (error) {
        console.log('Google sign-in error:::', error);
      }

      // console.log('Google signin success');
      
      // // Get tokens
      // const { idToken } = await GoogleSignin.getTokens();

      // console.log('Google ID Token:', idToken);
      
      // if (!idToken) {
      //   throw new Error('Failed to get ID token from Google Sign In');
      // }
      
      // // Create a Google credential with the token
      // const googleCredential = auth.GoogleAuthProvider.credential(idToken);

      // console.log('Google credential created:', googleCredential);
      
      // // Sign in with the credential
      // const userCredential = await auth().signInWithCredential(googleCredential);
      // console.log('User signed in with Google:', userCredential.user);
      // return userCredential.user;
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

// Enhanced Google Sign-In with better error diagnostics
export const signUpWithGoogle = async () => {
  console.log('🚀 Starting Google sign-up process...');
  
  try {
    // First, sign out any existing user to avoid conflicts
    try {
      await GoogleSignin.signOut();
      console.log('✅ Previous user signed out');
    } catch (signOutError) {
      console.log('ℹ️ No previous user to sign out');
    }

    // Check Google Play Services
    console.log('🔍 Checking Google Play Services...');
    try {
      await GoogleSignin.hasPlayServices({ 
        showPlayServicesUpdateDialog: true 
      });
      console.log('✅ Google Play Services are available');
    } catch (playServicesError: any) {
      console.error('❌ Google Play Services error:', playServicesError);
      throw new Error('Google Play Services not available or outdated. Please update Google Play Services.');
    }

    // Log current configuration for debugging
    console.log('🔧 Current Google Sign-In Configuration:');
    console.log('  - WebClientId:', WEB_CLIENT_ID);
    console.log('  - Package Name: app.pickfresh.mobiledev');
    
    // Get device/emulator info for debugging
    try {
      const currentUser = await GoogleSignin.getCurrentUser();
      console.log('👤 Current signed-in user:', currentUser?.user?.email || 'None');
    } catch (error) {
      console.log('👤 No current user signed in');
    }

    // Attempt Google Sign-in
    console.log('📱 Attempting Google sign-in...');
    const userInfo = await GoogleSignin.signIn();
    console.log('✅ Google sign-in successful:', {
      id: userInfo?.user?.id,
      email: userInfo?.user?.email,
      name: userInfo?.user?.name,
    });

    // Get tokens
    console.log('🔑 Getting tokens...');
    const { idToken, accessToken } = await GoogleSignin.getTokens();
    
    if (!idToken) {
      throw new Error('Failed to get ID token from Google Sign In');
    }
    console.log('✅ Tokens retrieved successfully');

    // Create Firebase credential
    console.log('🔐 Creating Firebase credential...');
    const googleCredential = auth.GoogleAuthProvider.credential(idToken, accessToken);
    
    // Sign in with Firebase
    console.log('🔥 Signing in with Firebase...');
    const userCredential = await auth().signInWithCredential(googleCredential);
    console.log('✅ Firebase sign-in successful:', userCredential.user.uid);

    // Get Firebase ID token
    const firebaseToken = await userCredential.user.getIdToken();
    console.log('✅ Firebase token obtained');
    
    return firebaseToken;
  } catch (error: any) {
    console.error('❌ Google sign-up error details:', {
      code: error.code,
      message: error.message,
      stack: error.stack
    });
    
    // Enhanced error handling with specific diagnostics
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new Error('Google sign-in was cancelled by user');
    } else if (error.code === statusCodes.IN_PROGRESS) {
      throw new Error('Google sign-in already in progress');
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error('Google Play Services not available. Please install or update Google Play Services.');
    } else if (error.message?.includes('DEVELOPER_ERROR') || error.code === '10') {
      // This is the most common issue for cross-environment problems
      console.error('🔧 DEVELOPER_ERROR detected - Configuration issue!');
      console.error('🔧 This usually means:');
      console.error('   1. SHA-1 fingerprint not registered in Firebase');
      console.error('   2. Package name mismatch');
      console.error('   3. Wrong google-services.json file');
      console.error('🔧 To fix this issue:');
      console.error('   1. Run: cd android && gradlew signingReport');
      console.error('   2. Copy the SHA-1 fingerprint for "debug" config');
      console.error('   3. Add it to Firebase Console > Project Settings > Android App');
      console.error('   4. Download new google-services.json and replace both files');
      console.error('   5. Clean build: cd android && gradlew clean');
      
      throw new Error('Configuration Error: SHA-1 fingerprint not registered in Firebase. Check console logs for detailed fix instructions.');
    } else if (error.code === '12500') {
      throw new Error('Sign-in configuration error. Please check Firebase project settings.');
    } else if (error.code === '12501') {
      throw new Error('Sign-in cancelled or failed. Please try again.');
    } else if (error.code === '7') {
      throw new Error('Network error. Please check your internet connection.');
    }
    
    // For unknown errors, provide the error code for debugging
    const errorMsg = `Google Sign-In failed${error.code ? ` (Code: ${error.code})` : ''}: ${error.message || 'Unknown error'}`;
    throw new Error(errorMsg);
  }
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