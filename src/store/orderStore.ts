import { MMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import orderQueries from '../api/gaphql/queries/orders';
import products from '../api/gaphql/queries/products';
import { createApolloClient } from '../services/apollo';
import orderService, { CreateOrderInput } from '../services/orderService';
import { getUserId } from '../utils/userStorage';

// Initialize MMKV storage
const storage = new MMKV();
const ORDERS_STORAGE_KEY = 'orders';

// Helper function to get product details by ID
export const getProductDetails = async (productId: string) => {
  try {
    const client = createApolloClient();
    const response = await client.query({
      query: products.GET_PRODUCT,
      variables: { id: productId }
    });

    if (response.data?.product) {
      // Convert Windows file path to web URL
      let processedPhotos = response.data.product.photos;
      if (Array.isArray(processedPhotos)) {
        processedPhotos = processedPhotos.map(photo => {
          if (photo && typeof photo === 'string' && photo.includes('\\')) {
            // Convert Windows path to web URL
            const fileName = photo.split('\\').pop(); // Get filename
            return `https://pickfresh.ngrok.app/uploads/${fileName}`;
          }
          return photo;
        });
      }

      const processedProduct = {
        ...response.data.product,
        photos: processedPhotos
      };

      return processedProduct;
    }
    return null;
  } catch (error) {
    console.error('❌ Error fetching product details:', error);
    return null;
  }
};

interface OrderStore {
  orders: Array<{
    id: string;
    name: string;
    type: string;
    address: string;
    quantity: number;
    price: number; // Price is now required
    seller: string;
    buyer: string;
    image: string | null; // Product photo URL
    status: string;
    confirmationCode: string;
    sellerNotification: boolean;
    originalOrder?: any; // For backend data reference
  }>;
  sellerOrders: Array<{
    id: string;
    name: string;
    type: string;
    address: string;
    quantity: number;
    price: number;
    seller: string;
    buyer: string;
    image: string | null;
    status: string;
    confirmationCode: string;
    sellerNotification: boolean;
    originalOrder?: any;
  }>;
  isLoading: boolean;
  updateOrderStatus: (orderId: string, newStatus: 'PENDING' | 'COMPLETE') => Promise<boolean>;
  getOrderById: (orderId: string) => OrderStore['orders'][0] | undefined;
  markAsPickup: (orderId: string) => void;
  markAsRead: (orderId: string) => void;
  getSellerOrders: () => OrderStore['orders'];  
  validateConfirmationCode: (orderId: string, code: string) => boolean;
  resetOrders: () => void;
  createOrder: (orderData: CreateOrderInput) => Promise<boolean>;
  fetchOrders: () => Promise<void>;
  loadOrdersFromStorage: () => void;
  saveOrdersToStorage: (orders: OrderStore['orders']) => void;
}

const useOrderStore = create<OrderStore>((set, get) => ({
  orders: [], // Start with empty array instead of mock data
  sellerOrders: [], // Start with empty array for seller orders
  isLoading: false,

  updateOrderStatus: async (orderId, newStatus) => {



    const response = await orderService.updateOrderStatus(orderId, newStatus);

    if (!response)
      return false;
    set((state) => ({
      orders: state.orders.map(order =>
        order.id === orderId ? {
          ...order,
          status: newStatus,
          sellerNotification: newStatus === 'COMPLETE' ? true : order.sellerNotification
        } : order
      )
    }));
    return true;

  },

  getOrderById: (orderId) => {
    // Search in buyer orders first
    const buyerOrder = get().orders.find(order => order.id === orderId);
    if (buyerOrder) return buyerOrder;

    // Then search in seller orders
    const sellerOrder = get().sellerOrders.find(order => order.id === orderId);
    return sellerOrder;
  },

  markAsPickup: (orderId) => {
    set((state) => ({
      orders: state.orders.map(order =>
        order.id === orderId ? { ...order, status: 'COMPLETE' } : order
      )
    }));
  },

  markAsRead: (orderId) => {
    set((state) => ({
      orders: state.orders.map(order =>
        order.id === orderId ? { ...order, sellerNotification: false } : order
      )
    }));
  },

  getSellerOrders: () => {
    // Return seller orders if available, otherwise fall back to local orders
    const sellerOrders = get().sellerOrders;
    if (sellerOrders && sellerOrders.length > 0) {
      return sellerOrders;
    }
    // Fallback to local orders for backward compatibility
    return get().orders;
  },

  fetchSellerOrders: async () => {
    set({ isLoading: true });

    try {
      const sellerId = getUserId();
      if (!sellerId) {
        console.error('❌ No seller ID found');
        set({ isLoading: false });
        return;
      }



      const backendOrders = await orderService.getSellerOrders(sellerId);



      if (!backendOrders || backendOrders.length === 0) {

        set({ sellerOrders: [], isLoading: false });
        return;
      }



      // Transform backend orders to match local format
      const transformedOrders = await Promise.all(backendOrders.map(async (order) => {


        // Get full order details including buyer/seller names using GET_ORDER
        let orderDetails = null;
        try {
          const client = createApolloClient();
          const response = await client.query({
            query: orderQueries.GET_ORDER,
            variables: { orderId: order.id }
          });

          orderDetails = response.data?.orderById;
        } catch (error) {
          console.error('❌ Error fetching order details for order:', order.id, error);
          console.error('❌ Error details:', JSON.stringify(error, null, 2));
          if (error instanceof Error) {
            console.error('❌ Error message:', error.message);
          }
        }

        // Get product details to extract location and image
        let productDetails = null;
        if (order.items?.[0]?.product?.id) {
          productDetails = await getProductDetails(order.items[0].product.id);
        }

        const transformed = {
          id: order.id,
          name: order.items?.[0]?.product?.name || 'Product',
          type: 'product',
          address: productDetails?.address ?
            `${productDetails.address.street}, ${productDetails.address.city}, ${productDetails.address.state}` :
            'Pickup Location',
          quantity: order.items?.[0]?.quantity || 1,
          price: order.items?.[0]?.totalPrice || 0, // Add price from backend
          seller: order.items?.[0]?.product?.seller || 'Seller', // Get seller name directly from product
          buyer: order.buyer ? `${order.buyer.firstName} ${order.buyer.lastName}`.trim() : 'You',   // Use actual buyer name from backend
          image: productDetails?.photos?.[0] || null, // Product photo
          status: order.status?.toLowerCase() || 'pending', // Convert to lowercase
          confirmationCode: '123456', // Placeholder for now
          sellerNotification: order.status?.toLowerCase() === 'complete',
          // Keep original backend data for reference
          originalOrder: order
        };


        return transformed;
      }));

      set({ sellerOrders: transformedOrders, isLoading: false });


    } catch (error) {
      console.error('❌ Error fetching seller orders:', error);
      set({ isLoading: false });
    }
  },

  validateConfirmationCode: (orderId, code) => {
    // Simple validation - accept '123456' for any order
    const isValid = code === '123456';

    return isValid;
  },

  resetOrders: () => {
    set({ orders: [] });

  },

  createOrder: async (orderData: CreateOrderInput) => {
    set({ isLoading: true });



    try {

      const newOrder = await orderService.createOrder(orderData);






      // Add to local orders array
      const currentOrders = get().orders;

      // Get product details for the new order
      let productDetails = null;
      if (newOrder.items?.[0]?.product?.id) {
        productDetails = await getProductDetails(newOrder.items[0].product.id);
      }

      const transformedOrder = {
        id: newOrder.id,
        name: newOrder.items[0]?.product?.name || 'Product',
        type: 'product',
        address: productDetails?.address ?
          `${productDetails.address.street}, ${productDetails.address.city}, ${productDetails.address.state}` :
          'Pickup Location',
        quantity: newOrder.items[0]?.quantity || 1,
        price: newOrder.items[0]?.totalPrice || 0, // Add price from backend
        seller: productDetails?.seller || 'Seller', // Real seller name from product
        buyer: 'Buyer',   // Backend doesn't provide buyer info
        image: productDetails?.photos?.[0] || null, // Product photo
        status: newOrder.status?.toLowerCase() || 'pending', // Convert to lowercase
        confirmationCode: '123456', // Placeholder for now
        sellerNotification: false,
        // Keep original backend data for reference
        originalOrder: newOrder
      };


      const updatedOrders = [...currentOrders, transformedOrder];
      set({ orders: updatedOrders });
      get().saveOrdersToStorage(updatedOrders);


      set({ isLoading: false });
      return true;
    } catch (error) {
      console.error('❌ Error creating order:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      set({ isLoading: false });
      return false;
    }
  },

  fetchOrders: async () => {
    set({ isLoading: true });

    try {


      // Get current user ID to fetch only their orders
      const currentUserId = getUserId();
      if (!currentUserId) {
        console.error('❌ No current user ID found');
        set({ orders: [], isLoading: false });
        return;
      }



      const backendOrders = await orderService.getOrders();


      if (backendOrders.length > 0) {
        // Processing orders from backend
      } else {
        // No orders returned from backend
      }

      // Transform backend orders to match local format
      const transformedOrders = await Promise.all(backendOrders.map(async (order) => {


        // Get product details to extract location and image
        let productDetails = null;
        if (order.items?.[0]?.product?.id) {
          productDetails = await getProductDetails(order.items[0].product.id);
        }

        const transformed = {
          id: order.id,
          name: order.items?.[0]?.product?.name || 'Product',
          type: 'product',
          address: productDetails?.address ?
            `${productDetails.address.street}, ${productDetails.address.city}, ${productDetails.address.state}` :
            'Pickup Location',
          quantity: order.items?.[0]?.quantity || 1,
          price: order.items?.[0]?.totalPrice || 0, // Add price from backend
          seller: order.items?.[0]?.product?.seller || 'Seller', // Get seller name directly from product
          buyer: order.buyer ? `${order.buyer.firstName} ${order.buyer.lastName}`.trim() : 'You',   // Use actual buyer name from backend
          image: productDetails?.photos?.[0] || null, // Product photo
          status: order.status?.toLowerCase() || 'pending', // Convert to lowercase
          confirmationCode: '123456', // Placeholder for now
          sellerNotification: order.status?.toLowerCase() === 'completed',
          // Keep original backend data for reference
          originalOrder: order
        };


        return transformed;
      }));



      // Always set orders to backend results (even if empty)
      set({ orders: transformedOrders });
      get().saveOrdersToStorage(transformedOrders);

      if (backendOrders.length === 0) {
        // Backend returned no orders - showing empty state
      }

    } catch (error) {
      console.error('❌ Error fetching orders from backend:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));

      // On backend error, show empty state instead of keeping mock data
      set({ orders: [] });
      get().saveOrdersToStorage([]);
    } finally {
      set({ isLoading: false });
    }
  },

  loadOrdersFromStorage: () => {
    try {
      const storedOrders = storage.getString(ORDERS_STORAGE_KEY);
      if (storedOrders) {
        const parsedOrders = JSON.parse(storedOrders);

        // Only load stored orders if they have originalOrder (backend data)
        // Don't load mock data from storage
        const validBackendOrders = parsedOrders.filter((order: any) => order.originalOrder);

        if (validBackendOrders.length > 0) {
          set({ orders: validBackendOrders });
        } else {
          // No valid backend orders in storage - starting fresh
          set({ orders: [] });
        }
      }
    } catch (error) {
      set({ orders: [] });
    }
  },

  saveOrdersToStorage: (orders) => {
    try {
      storage.set(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (error) {
      console.error('❌ Error saving orders to storage:', error);
    }
  }
}));

export default useOrderStore;
