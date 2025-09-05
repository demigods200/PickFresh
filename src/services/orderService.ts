import orders from '../api/gaphql/mutations/orders';
import orderQueries from '../api/gaphql/queries/orders';
import { storage } from '../storage';
import { getProductDetails } from '../store/orderStore';
import { getUserId } from '../utils/userStorage';
import { createApolloClient } from './apollo';


export interface CreateOrderInput {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  sellerId: string;
}

export interface OrderItem {
  product: {
    id: string;
    name: string;
    seller: string;
  };
  quantity: number;
  price: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  status: string;
  items: OrderItem[];
  buyer?: { firstName: string; lastName: string };
  createdAt: string;
}

class OrderService {
  createOrder = async (input: CreateOrderInput): Promise<Order> => {
    const token = storage.getString('authToken');

    if (!token) {
      throw new Error('Authentication token not found');
    }



    const buyerId = getUserId();
    if (!buyerId) {
      throw new Error('Buyer ID not found');
    }




    // Validate required fields
    if (!input.items || input.items.length === 0) {
      const missingFields = [];
      if (!input.items || input.items.length === 0) missingFields.push('items');

      console.error('❌ Missing required fields:', missingFields);
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }



    // Validate items array
    input.items.forEach((item, index) => {
      if (!item.productId || !item.quantity) {
        const missingItemFields = [];
        if (!item.productId) missingItemFields.push('productId');
        if (!item.quantity) missingItemFields.push('quantity');

        console.error(`❌ Missing required fields in item ${index}:`, missingItemFields);
        throw new Error(`Missing required fields in item ${index}: ${missingItemFields.join(', ')}`);
      }
    });



    const client = createApolloClient();

    const productDetails = await getProductDetails(input.items[0].productId);



    try {
      // HARDCODED FOR TESTING - Use this structure for backend testing
      const mutationVariables = {
        buyerId: buyerId,
        input: {
          sellerId: productDetails?.seller,
          items: input.items.map(item => ({
            productId: String(item.productId), // Use actual product ID from input
            quantity: Number(item.quantity) // Use actual quantity from input
          }))
        }
      };




      // Removed test code - using backend dev's structure now

      let response = null;
      try {
        response = await client.mutate({
          mutation: orders.CREATE_ORDER,
          variables: mutationVariables
        });

      } catch (error) {
        console.error('❌ Error creating order:', error);
        console.error('❌ Error details:', JSON.stringify(error, null, 2));
        throw error;
      }




      if (response.errors && response.errors.length > 0) {
        console.error('🚨 GraphQL Response Errors:', response.errors);
        throw new Error(`GraphQL errors: ${response.errors.map(e => e.message).join(', ')}`);
      }

      if (!response.data?.createOrder) {
        console.error('🚨 No order data in response');
        throw new Error('No order data returned from GraphQL mutation');
      }

      return response.data.createOrder;
    } catch (error: any) {
      console.error('❌ Error creating order:', error);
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

  getOrders = async (): Promise<Order[]> => {
    const token = storage.getString('authToken');

    if (!token) {
      throw new Error('Authentication token not found');
    }



    const client = createApolloClient();

    try {
      const buyerId = getUserId();


      if (!buyerId) {
        throw new Error('Buyer ID not found');
      }



      const response = await client.query({
        query: orderQueries.GET_ORDERS,
        variables: { buyerId },
        context: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      });



      if (response.data?.buyerOrders?.length > 0) {
        // Orders found
      }

      return response.data?.buyerOrders || [];
    } catch (error) {
      console.error('❌ Error fetching orders from GraphQL:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  };

  getOrder = async (id: string): Promise<Order | null> => {
    const token = storage.getString('authToken');

    if (!token) {
      throw new Error('Authentication token not found');
    }



    const client = createApolloClient();

    try {
      const response = await client.query({
        query: orderQueries.GET_ORDER,
        variables: { id },
        context: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      });


      return response.data?.order || null;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  };

  getSellerOrders = async (sellerId: string): Promise<Order[]> => {
    const token = storage.getString('authToken');

    if (!token) {
      throw new Error('Authentication token not found');
    }



    const client = createApolloClient();

    try {
      const response = await client.query({
        query: orderQueries.GET_SELLER_ORDERS,
        variables: { sellerId },
        context: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      });

      if (response.data?.sellerOrders?.length > 0) {
        // Seller orders found
      }

      return response.data?.sellerOrders || [];
    } catch (error) {
      console.error('❌ Error fetching seller orders from GraphQL:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  };

  updateOrderStatus = async (orderId: string, newStatus: string) => {
    const token = storage.getString('authToken');

    if (!token) {
      throw new Error('Authentication token not found');
    }

    



    const client = createApolloClient();

    try {
      const response = await client.mutate({
        mutation: orders.UPDATE_ORDER_STATUS,
        variables: { input: { orderId: orderId, status: newStatus } }
      });

      if (response.errors && response.errors.length > 0) {
        console.error('🚨 GraphQL Response Errors:', response.errors);
        throw new Error(`GraphQL errors: ${response.errors.map(e => e.message).join(', ')}`);
      }

      if (!response.data?.updateOrderStatus) {
        console.error('🚨 No order status data in response');
        throw new Error('No order status data returned from GraphQL mutation');
      }

      return response.data?.updateOrderStatus;
    } catch (error) {
      console.error('❌ Error updating order status:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      throw error;
    }
  };

}

export default new OrderService();
