import payouts from '../api/gaphql/mutations/payouts';
import { storage } from '../storage';
import { createApolloClient } from './apollo';

interface BankInput {
  account_holder_name: string;
  account_number: string;
  routing_number: string;
  account_holder_type: string;
  country: string;
  currency: string;
}

class PayoutService {
  getBalance = async (): Promise<number> => {
    const token = storage.getString('authToken');
    console.log("Token", token)
    if (!token) {
      throw new Error('Authentication token not found');
    }



    const client = createApolloClient();

    console.log("Client created")

    try {
      let response = null;
      try {
        response = await client.query({
          query: payouts.GET_BALANCE
        });
        console.log("Response", response)
      } catch (error) {
        console.error('❌ Error fetching balance:', error);
        console.error('❌ Error details:', JSON.stringify(error, null, 2));
        throw error;
      }




      if (response.errors && response.errors.length > 0) {
        console.error('🚨 GraphQL Response Errors:', response.errors);
        throw new Error(`GraphQL errors: ${response.errors.map(e => e.message).join(', ')}`);
      }

      if (response.data?.getBalance === undefined) {
        console.error('🚨 No balance data in response');
        throw new Error('No balance data returned from GraphQL query');
      }

      return response.data.getBalance;
    } catch (error: any) {
      console.error('❌ Error fetching balance:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));

      // Log GraphQL errors specifically
      if (error.graphQLErrors) {
        console.error('🚨 GraphQL Errors:', error.graphQLErrors);
        error.graphQLErrors.forEach((gqlError: any, index: number) => {
          console.error(`🚨 GraphQL Error ${index + 1}:`, {
            message: gqlError.message,
            path: gqlError.path,
            extensions: gqlError.extensions
          });
        });
      }

      // Log network errors
      if (error.networkError) {
        console.error('🌐 Network Error:', error.networkError);
      }

      throw error;
    }
  };

  addBankAccount = async (sellerId: string, bankInfo: BankInput): Promise<any> => {
    const token = storage.getString('authToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }

    const client = createApolloClient();

    let response = null;
    try {
      response = await client.mutate({
      mutation: payouts.ADD_BANK_ACCOUNT,
        variables: { bankInfo, sellerId }
      });
    } catch (error) {
      console.error('❌ Error adding bank account:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
    return response.data?.addBankAccount;
  };

  withdrawToBank = async (amount: number): Promise<any> => {
    const token = storage.getString('authToken');
    if (!token) {
      throw new Error('Authentication token not found');
    }
  
    const client = createApolloClient();
    let response = null;
    try {
      response = await client.mutate({
        mutation: payouts.WITHDRAW_TO_BANK,
        variables: { input: { amount } }    
      });
    } catch (error) {
      console.error('❌ Error withdrawing to bank:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
    return response.data?.withdrawToBank;
  }

}

export default new PayoutService();
