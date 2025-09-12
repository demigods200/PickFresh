// src/screens/AuthScreen.tsx
import { useMutation } from '@apollo/client';
import React from 'react';
import { View } from 'react-native';
import { LOGIN_WITH_FIREBASE } from '../api/gaphql/queries/auth';
// import AppleAuth from '../auth/AppleAuth';
import GoogleAuth from '../auth/GoogleAuth';

export default function AuthScreen() {
  const [loginWithFirebase] = useMutation(LOGIN_WITH_FIREBASE);

  const handleAuthSuccess = async (firebaseToken: string) => {
    const { data } = await loginWithFirebase({ variables: { token: firebaseToken } });
    console.log('Backend access token:', data.loginWithFirebase.accessToken);
  };

  return (
    <View>
      <GoogleAuth onSuccess={handleAuthSuccess} />
      {/* <AppleAuth onSuccess={handleAuthSuccess} /> */}
    </View>
  );
}