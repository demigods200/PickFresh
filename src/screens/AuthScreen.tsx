import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { CustomGoogleButton, GoogleSignInButton } from '../components/GoogleButtons';
import { signInWithEmailAndPassword, signUpWithEmailAndPassword } from '../services/firebase';

const AuthScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setIsLoading(true);
    try {
      const user = isSignUp 
        ? await signUpWithEmailAndPassword(email, password)
        : await signInWithEmailAndPassword(email, password);
      
      Alert.alert('Success', `You have successfully ${isSignUp ? 'signed up' : 'signed in'}`);
      // Navigate to next screen or handle successful auth
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = (user: any) => {
    Alert.alert('Success', `You have successfully ${isSignUp ? 'signed up' : 'signed in'} with Google`);
    // Navigate to next screen or handle successful auth
    console.log('Google user:', user);
  };

  const handleGoogleError = (error: Error) => {
    Alert.alert('Google Sign-in Error', error.message);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isSignUp ? 'Create Account' : 'Welcome Back'}</Text>
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity 
          style={styles.button}
          onPress={handleEmailAuth}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      {/* Official Google Sign-in Button */}
      <View style={styles.googleButtonContainer}>
        <GoogleSignInButton 
          isSignUp={isSignUp}
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />
      </View>

      {/* Custom Google Sign-in Button */}
      <View style={styles.customButtonContainer}>
        <CustomGoogleButton 
          isSignUp={isSignUp}
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />
      </View>

      <TouchableOpacity 
        style={styles.switchModeButton}
        onPress={() => setIsSignUp(!isSignUp)}
      >
        <Text style={styles.switchModeText}>
          {isSignUp 
            ? 'Already have an account? Sign In' 
            : 'Don\'t have an account? Sign Up'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9',
  },
  button: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 10,
    color: '#666',
    fontSize: 14,
  },
  googleButtonContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  customButtonContainer: {
    marginBottom: 20,
  },
  switchModeButton: {
    alignItems: 'center',
    padding: 10,
  },
  switchModeText: {
    color: '#2E7D32',
    fontWeight: '600',
  }
});

export default AuthScreen; 