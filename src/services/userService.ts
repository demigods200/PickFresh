import userMutations from '../api/gaphql/mutations/user';
import userQueries from '../api/gaphql/queries/user';
import { createApolloClient } from './apollo';

export interface UserInfo {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  userType: "buyer" | "seller" | undefined;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipcode: string;
  };
}

class UserService {
  private userCache = new Map<string, UserInfo>();

  getUserById = async (userId: string): Promise<UserInfo | null> => {
    // Check cache first

    if (this.userCache.has(userId)) {

      return this.userCache.get(userId) || null;
    }

    console.log("gql query fetch before")

    try {

      const client = createApolloClient();

      
      const response = await client.query({
        query: userQueries.GET_USER_BY_ID,
        variables: { input: { id: userId } },
        errorPolicy: 'all'
      });

      console.log("response", response);

      if (response.data?.user) {
        const userInfo: UserInfo = response.data.user;
        // Cache the result
        this.userCache.set(userId, userInfo);
        return userInfo;
      }

      return null;
    } catch (error) {
      console.error('❌ Error fetching user by ID:', error);
      return null;
    }
  };

  getSellerDisplayName = async (sellerId: string): Promise<string> => {


    console.log("user service seller id", sellerId);
    
    try {
      const userInfo = await this.getUserById(sellerId);

      console.log("user info", userInfo)

      if (userInfo) {
        const firstName = userInfo.firstName || '';
        const lastName = userInfo.lastName || '';
        if (firstName || lastName) {
          return `${firstName} ${lastName}`.trim();
        }
        // Fallback to email if no name
        return userInfo.email || 'Unknown Seller';
      }
      return 'Unknown Seller';
    } catch (error) {
      console.error('❌ Error getting seller display name:', error);
      return 'Unknown Seller';
    }
  };

  // Clear cache (useful for testing or when user data might have changed)
  clearCache = () => {
    this.userCache.clear();
  };

  resetPassword = async (email: string) => {
    try {
      const client = createApolloClient();
      const response = await client.mutate({
        mutation: userMutations.RESET_PASSWORD,
        variables: { input: { email } },
      });
      return response.data?.resetPassword;
    } catch (error) {
      console.error('❌ Error resetting password:', error);
      return false;
    }
  };

  signInWithFirebaseToken = async (idToken: string) => {
    try {
      const client = createApolloClient();
      const response = await client.mutate({
        mutation: userMutations.SIGN_IN_WITH_FIREBASE_TOKEN,
        variables: { idToken },
      });
      return response.data?.signInWithFirebaseToken;
    } catch (error) {
      console.error('❌ Error signing in with Firebase token:', error);
      return null;
    }
  };  
}

export default new UserService();
