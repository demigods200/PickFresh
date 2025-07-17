import { GoogleSigninButton } from '@react-native-google-signin/google-signin';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { signInWithGoogle, signUpWithGoogle } from '../services/firebase';

interface GoogleButtonProps {
  isSignUp?: boolean;
  onSuccess?: (user: any) => void;
  onError?: (error: Error) => void;
  buttonSize?: number;
  buttonColor?: 'dark' | 'light';
  style?: any;
}

const GoogleSignInButtonComponent: React.FC<GoogleButtonProps> = ({
  isSignUp = false,
  onSuccess,
  onError,
  buttonSize = GoogleSigninButton.Size.Wide,
  buttonColor = GoogleSigninButton.Color.Light,
  style
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    try {
      const user = isSignUp 
        ? await signUpWithGoogle()
        : await signInWithGoogle();
      
      onSuccess && onSuccess(user);
    } catch (error: any) {
      onError && onError(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {isLoading ? (
        <ActivityIndicator size="large" color="#4285F4" />
      ) : (
        <GoogleSigninButton
          style={[styles.googleButton, style]}
          size={buttonSize}
          color={buttonColor === 'dark' ? GoogleSigninButton.Color.Dark : GoogleSigninButton.Color.Light}
          onPress={handleGoogleAuth}
          disabled={isLoading}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  googleButton: {
    width: 240,
    height: 48,
  }
});

export default GoogleSignInButtonComponent; 