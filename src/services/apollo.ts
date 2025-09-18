import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, Observable } from '@apollo/client';
import { storage } from '../storage';

// API URL
// const API_URL = 'https://pickfresh-dev-303d75707aa3.herokuapp.com/graphql';
const API_URL = 'https://pickfresh.ngrok.app/graphql'

// Create the Apollo Client with authentication
export const createApolloClient = () => {
  // Create an auth middleware
  const authMiddleware = new ApolloLink((operation, forward) => {
    return new Observable(observer => {
      const token = storage.getString('authToken');
  
          // Add the authorization to the headers
          operation.setContext({
            headers: {
              authorization: token ? `Bearer ${token}` : '',
            },
          });
          
          const handle = forward(operation).subscribe({
            next: observer.next.bind(observer),
            error: observer.error.bind(observer),
            complete: observer.complete.bind(observer),
          });
       
        
      // Return cleanup function
      return () => {
        if (handle) handle.unsubscribe();
      };
    });
  });

  // Create HTTP link
  const httpLink = new HttpLink({ uri: API_URL });

  // Return the client with auth middleware
  return new ApolloClient({
    link: ApolloLink.from([authMiddleware, httpLink]),
    // link: new HttpLink({ uri: 'https://pickfresh.ngrok.app/graphql' }),
    cache: new InMemoryCache({
      // Remove deprecated options that cause warnings
      canonizeResults: false,
    }),
    defaultOptions: {
      watchQuery: {
        fetchPolicy: 'network-only',
        errorPolicy: 'all',
      },
      query: {
        fetchPolicy: 'network-only',
        errorPolicy: 'all',
      },
      mutate: {
        errorPolicy: 'all',
      },
    },
  });
}; 