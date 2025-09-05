import userQueries from '../api/gaphql/queries/user';
import { createApolloClient } from './apollo';

export interface UserInfo {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

class UserService {
  private userCache = new Map<string, UserInfo>();

  getUserById = async (userId: string): Promise<UserInfo | null> => {
    // Check cache first
    if (this.userCache.has(userId)) {

      return this.userCache.get(userId) || null;
    }

    try {
      const client = createApolloClient();

      
      const response = await client.query({
        query: userQueries.GET_USER_BY_ID,
        variables: { input: { id: userId } },
        errorPolicy: 'all'
      });

      
      if(!response) {

      }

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

    

    try {
      const userInfo = await this.getUserById(sellerId);

      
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
}

export default new UserService();
