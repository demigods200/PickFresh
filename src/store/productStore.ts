import { create } from 'zustand';
import products from '../api/gaphql/queries/products';
import { createApolloClient } from '../services/apollo';
import productService from '../services/productService';

interface ProductFormData {
  id?: string;
  seller?: string;
  name: string;
  category: string;
  subCategory: string;
  type: string;
  variety: string | "";
  description: string;
  price: number;
  quantity: number;
  unit: string;
  size: string;
  bagsAvailable: number;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipcode: string;
  };
  pickupSchedule: {
    date: Date | null;
    startTime: Date | null;
    endTime: Date | null;
    repeat: string;
  };
  photos: Array<{
    uri: string;
    name: string;
    type: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

interface ProductStore {
  // Mode management
  mode: 'create' | 'edit';
  currentProductId: string | null;
  
  // Form data
  formData: ProductFormData;
  
  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  
  // Actions
  setMode: (mode: 'create' | 'edit') => void;
  setCurrentProductId: (id: string | null) => void;
  setFormData: (data: Partial<ProductFormData>) => void;
  resetForm: () => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  
  // Product operations
  loadProductForEdit: (productId: string) => Promise<void>;
  saveProduct: () => Promise<boolean>;
}

const initialFormData: ProductFormData = {
  name: '',
  category: '',
  subCategory: '',
  type: '',
  variety: "",
  description: '',
  price: 0,
  quantity: 0,
  unit: '',
  size: '',
  bagsAvailable: 0,
  address: {
    street: '',
    city: '',
    state: '',
    country: '',
    zipcode: ''
  },
  pickupSchedule: {
    date: null,
    startTime: null,
    endTime: null,
    repeat: 'One-time'
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  photos: []
};

const useProductStore = create<ProductStore>((set, get) => ({
  // Initial state
  mode: 'create',
  currentProductId: null,
  formData: initialFormData,
  isLoading: false,
  isSaving: false,

  // Actions
  setMode: (mode) => set({ mode }),
  setCurrentProductId: (id) => set({ currentProductId: id }),
  
  setFormData: (data) => set((state) => ({
    formData: { ...state.formData, ...data }
  })),
  
  resetForm: () => set({ 
    formData: initialFormData,
    mode: 'create',
    currentProductId: null
  }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  setSaving: (saving) => set({ isSaving: saving }),

  // Product operations
  loadProductForEdit: async (productId) => {
    set({ isLoading: true });
    
    try {
      const client = createApolloClient();
      const response = await client.query({
        query: products.GET_PRODUCT,
        variables: { id: productId }
      });

      const product = response.data?.product;
      
      if (!product) {
        throw new Error('Product not found');
      }

      // Transform backend data to form data format
      const formData: ProductFormData = {
        id: product.id,
        name: product.name,
        category: product.category,
        subCategory: product.subCategory,
        type: product.type,
        variety: product.variety || "",
        description: product.description,
        price: product.price,
        quantity: product.quantity,
        unit: product.unit,
        size: product.size,
        bagsAvailable: product.bagsAvailable,
        address: {
          street: product.address?.street || '',
          city: product.address?.city || '',
          state: product.address?.state || '',
          country: product.address?.country || '',
          zipcode: product.address?.zipcode || ''
        },
        pickupSchedule: {
          date: product.pickupSchedule?.date ? new Date(product.pickupSchedule.date) : null,
          startTime: product.pickupSchedule?.startTime ? new Date(`2000-01-01T${product.pickupSchedule.startTime}`) : null,
          endTime: product.pickupSchedule?.endTime ? new Date(`2000-01-01T${product.pickupSchedule.endTime}`) : null,
          repeat: product.pickupSchedule?.repeat || 'One-time'
        },
        photos: product.photos?.map((photo: string) => ({
          uri: photo,
          type: 'image/jpeg',
          name: 'product-image.jpg'
        })) || [],
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      };

      set({
        formData,
        mode: 'edit',
        currentProductId: productId,
        isLoading: false
      });
    } catch (error) {
      console.error('Error loading product:', error);
      set({ isLoading: false });
      throw error;
    }
  },

  saveProduct: async () => {
    const { mode, formData } = get();


    console.log("Product Data to save");
    console.log(mode, formData);
    set({ isSaving: true });
    
    try {
      if (mode === 'create') {
        // Create new product using backend service
        const result = await productService.createProduct(formData);
        console.log("formdata", formData)
        console.log("result", result)
  
      } else {
        // Update existing product using backend service
        const currentProductId = get().currentProductId;
        if (!currentProductId) {
          throw new Error('Product ID is required for update');
        }

        console.log("currnetProduct", currentProductId)
        const result = await productService.updateProduct(currentProductId, formData);

        console.log("result", result)
      }
      
      set({ isSaving: false });
      return true;
    } catch (error) {
      console.error('Error saving product:', error);
      set({ isSaving: false });
      return false;
    }
  }
}));

export default useProductStore;
