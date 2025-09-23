import { useMutation } from "@apollo/client";
import { useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import userMutations from '../api/gaphql/mutations/user';
import { storage } from '../storage';
import useUserStore from '../store/userStore';
import { ApplicationScreenProps } from '../types/navigation';
import { getUserId } from "../utils/userStorage";

const Startup = () => {
  const navigation = useNavigation<ApplicationScreenProps['navigation']>();
  const { isAuthenticated, user, setUser, setAuthenticated } = useUserStore();
  const [validateToken] = useMutation(userMutations.VALIDATE_TOKEN);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = storage.getString('authToken');
        const userId = getUserId(); // Use simple MMKV utility
        
        console.log('🔍 STARTUP: Checking authentication...');
        console.log('Token exists:', token ? 'YES' : 'NO');
        console.log('User ID exists:', userId ? 'YES' : 'NO');
        console.log('Token value:', token);
        console.log('User ID:', userId);
        
        if (!token || !userId) {
          console.log('❌ STARTUP: No token or user ID found, navigating to login');
          navigation.reset({
            index: 0,
            routes: [{ name: 'LoginScreen' as any }],
          });
          return;
        }

        // Validate token with backend
        try {
          console.log('🔄 STARTUP: Validating token with backend...');
          const validationRes = await validateToken({
            variables: {
              input: { token }
            }
          });

          console.log('📡 STARTUP: Validation response received');
          console.log('Validation data:', validationRes.data);
          console.log('Validation errors:', validationRes.errors);

          if (validationRes.data?.validateToken?.id) {
            console.log('✅ STARTUP: Token validation successful');
            console.log('Validated user ID:', validationRes.data.validateToken.id);
            console.log('Validated user email:', validationRes.data.validateToken.email);
            
            // Update Zustand store with validated user data
            setUser({
              id: validationRes.data.validateToken.id,
              email: validationRes.data.validateToken.email,
              profileImage: '',
              address: validationRes.data.validateToken.address || {
                street: '',
                city: '',
                state: '',
                zipcode: '',
                country: 'United States'
              }
            });
            setAuthenticated(true);
            
            console.log('✅ STARTUP: Navigating to Main screen');
            navigation.reset({
              index: 0,
              routes: [{ name: 'Main' as any }],
            });
          } else {
            console.log('❌ STARTUP: Token validation failed - no user data');
            // Clear invalid tokens
            storage.delete('authToken');
            storage.delete('userId');
            
            navigation.reset({
              index: 0,
              routes: [{ name: 'LoginScreen' as any }],
            });
          }
        } catch (error) {
          console.log('❌ STARTUP: Token validation error:', error);
          // Clear invalid tokens
          storage.delete('authToken');
          storage.delete('userId');
          
          navigation.reset({
            index: 0,
            routes: [{ name: 'LoginScreen' as any }],
          });
        }
        
      } catch (error) {
        console.error('Auth check error:', error);
        navigation.reset({
          index: 0,
          routes: [{ name: 'LoginScreen' as any }],
        });
      }
    };

    checkAuth();
  }, []); // Remove validateToken from dependencies to prevent infinite loop

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
};

export default Startup;