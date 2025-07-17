/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View
} from 'react-native';

import { ApolloClient, ApolloProvider, NormalizedCacheObject } from '@apollo/client';
import { StripeProvider } from '@stripe/stripe-react-native';
import { DefaultTheme, Provider } from 'react-native-paper';
import ApplicationNavigator from './navigators/Application';
import { createApolloClient } from './services/apollo';
import { initFirebase } from './services/firebase';


function App(): React.JSX.Element {
  const [isInitialized, setIsInitialized] = useState(false);
  const [client, setClient] = useState<ApolloClient<NormalizedCacheObject> | null>(null);

  // Initialize Firebase when app loads
  useEffect(() => {
    const initialize = async () => {
      try {
        // Initialize Firebase
        await initFirebase();

        // Create Apollo client with Firebase auth
        const apolloClient = createApolloClient();
        setClient(apolloClient);

        setIsInitialized(true);
      } catch (error) {
        console.error('Initialization error:', error);
      }
    };

    initialize();
  }, []);

  const customTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
    }
  }

  // Show loading state while initializing
  if (!isInitialized || !client) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ApolloProvider client={client}>
      <Provider theme={customTheme}>
        <StripeProvider publishableKey='pk_test_51RIYHO4ZEkMDHMOHkaj2CXUQ5uJheCRfALMFlfX8oYL1DihmJr4vE1wkss4Zzo9WnDrMDhDmp8MB8w0hZpQYF5z2009RGb1fcl' merchantIdentifier='merchant.pickfresh'>
          <ApplicationNavigator />
        </StripeProvider>
      </Provider>
    </ApolloProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default App;
