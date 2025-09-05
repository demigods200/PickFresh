import { UPDATE_PRODUCT } from '../api/gaphql/mutations/products';
import { storage } from '../storage';
import { getUserId } from '../utils/userStorage';

import moment from 'moment';
import { createApolloClient } from './apollo';

export interface ProductFormData {
  name: string;
  seller?: string; // Add seller field
  category: string;
  subCategory: string;
  type: string;
  variety: string | null;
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
    zipCode: string;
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
}

export interface ProductService {
  createProduct: (formData: ProductFormData) => Promise<any>;
  updateProduct: (id: string, formData: ProductFormData) => Promise<any>;
  uploadProductWithPhotos: (formData: ProductFormData) => Promise<any>;
}

const realProductService: ProductService = {
  createProduct: async (formData: ProductFormData) => {
    // Delegate to uploadProductWithPhotos for multipart handling
    return realProductService.uploadProductWithPhotos(formData);
  },

  updateProduct: async (id: string, formData: ProductFormData) => {
    const token = storage.getString('authToken');
    
    if (!token) {
      throw new Error('Authentication token not found');
    }



    const client = createApolloClient();

    try {
      const response = await client.mutate({
        mutation: UPDATE_PRODUCT,
        variables: {
          id,
          input: {
            seller: formData.seller || getUserId(), // Use seller name from form data, fallback to user ID
            name: formData.name,
            category: formData.category,
            subCategory: formData.subCategory,
            type: formData.type,
            variety: formData.variety || '',
            description: formData.description,
            price: formData.price,
            quantity: formData.quantity,
            unit: formData.unit,
            size: formData.size,
            bagsAvailable: formData.bagsAvailable,
            address: {
              street: formData.address.street,
              city: formData.address.city,
              state: formData.address.state,
              country: formData.address.country,
              zipcode: formData.address.zipCode
            },
            pickupSchedule: {
              date: formData.pickupSchedule.date ? moment(formData.pickupSchedule.date).format('YYYY-MM-DD') : null,
              startTime: formData.pickupSchedule.startTime ? moment(formData.pickupSchedule.startTime).format('HH:mm:ss') : null,
              endTime: formData.pickupSchedule.endTime ? moment(formData.pickupSchedule.endTime).format('HH:mm:ss') : null,
              repeat: formData.pickupSchedule.repeat
            },
            photos: formData.photos.map(photo => photo.uri).filter(Boolean)
          }
        }
      });


      return response.data?.updateProduct;
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },

  uploadProductWithPhotos: async (formData: ProductFormData) => {
    const token = storage.getString('authToken');
    
    if (!token) {
      throw new Error('Authentication token not found');
    }



    // Create FormData for multipart upload
    const uploadFormData = new FormData();

    const operations = {
      query: `
        mutation CreateProduct($input: CreateProductInput!) {
          createProduct(input: $input) {
            id
            name
            photos
            category
            subCategory
            type
            variety
            description
            price
            quantity
            unit
            size
            bagsAvailable
            address {
              street
              city
              state
              country
              zipcode
            }
            pickupSchedule {
              date
              startTime
              endTime
              repeat
            }
            createdAt
            updatedAt
          }
        }
      `,
      variables: {
        input: {
          seller: formData.seller || getUserId(), // Use seller name from form data, fallback to user ID
          name: formData.name,
          category: formData.category,
          subCategory: formData.subCategory,
          type: formData.type,
          variety: formData.variety || '',
          description: formData.description,
          price: formData.price,
          quantity: formData.quantity,
          unit: formData.unit,
          size: formData.size,
          bagsAvailable: formData.bagsAvailable,
          address: {
            street: formData.address.street,
            city: formData.address.city,
            state: formData.address.state,
            country: formData.address.country,
            zipcode: formData.address.zipCode
          },
          pickupSchedule: {
            date: formData.pickupSchedule.date ? moment(formData.pickupSchedule.date).format('YYYY-MM-DD') : null,
            startTime: formData.pickupSchedule.startTime ? moment(formData.pickupSchedule.startTime).format('HH:mm:ss') : null,
            endTime: formData.pickupSchedule.endTime ? moment(formData.pickupSchedule.endTime).format('HH:mm:ss') : null,
            repeat: formData.pickupSchedule.repeat
          },
          photos: new Array(formData.photos.length).fill(null)
        }
      }
    };

    const map: { [key: string]: string[] } = {};
    formData.photos.forEach((_, i) => {
      map[i.toString()] = [`variables.input.photos.${i}`];
    });

    uploadFormData.append('operations', JSON.stringify(operations));
    uploadFormData.append('map', JSON.stringify(map));

    // Add photos to FormData
    formData.photos.forEach((image, i) => {
      if (image.uri) {
        uploadFormData.append(i.toString(), {
          uri: image.uri,
          name: image.name,
          type: image.type,
        } as any);
      }
    });

    try {

      
      const response = await fetch('https://pickfresh.ngrok.app/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: uploadFormData,
      });

      const result = await response.json();

      
      if (result.errors) {
        console.error('GraphQL errors:', result.errors);
        throw new Error(result.errors[0]?.message || 'Failed to create product');
      }

      if (!result.data?.createProduct) {
        throw new Error('No product data returned from server');
      }

      return result.data.createProduct;
    } catch (error) {
      console.error('Error uploading product:', error);
      throw error;
    }
  }
};

export default realProductService;
