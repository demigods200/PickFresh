import React, { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signInWithGoogle, signUpWithGoogle } from '../services/firebase';

interface CustomGoogleButtonProps {
  isSignUp?: boolean;
  onSuccess?: (user: any) => void;
  onError?: (error: Error) => void;
  buttonText?: string;
  style?: any;
  textStyle?: any;
}

const CustomGoogleButton: React.FC<CustomGoogleButtonProps> = ({
  isSignUp = false,
  onSuccess,
  onError,
  buttonText,
  style,
  textStyle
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
    <TouchableOpacity 
      style={[styles.button, style]}
      onPress={handleGoogleAuth}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color="#FFFFFF" />
      ) : (
        <View style={styles.buttonContent}>
          <View style={styles.iconContainer}>
            <Image 
              source={require('../assets/google-icon.png')} 
              style={styles.googleIcon} 
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.buttonText, textStyle]}>
            {buttonText || (isSignUp ? 'Sign up with Google' : 'Sign in with Google')}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285F4',
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 48,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 2,
    marginRight: 12,
  },
  googleIcon: {
    width: 18,
    height: 18,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  }
});

export default CustomGoogleButton; 