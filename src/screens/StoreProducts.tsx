import { useQuery } from '@apollo/client';
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import products from '../api/gaphql/queries/products';
import { mockProducts } from "../api/mockData";
import { Button, ProductItem, Spacer } from "../components/atoms";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

type ProductItemType = {
  __typename?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  } | null;
  bagsAvailable: number;
  category: string;
  createdAt: string;
  description: string;
  id: string;
  name: string;
  photos: any | null;
  pickupSchedule: {
    __typename: string;
    date: string;
    endTime: string;
    startTime: string;
    repeat: string
  } | null
  price: number;
  quantity: number;
  seller: string;
  size: string;
  subCategory: string;
  type: string;
  unit: string;
  updatedAt: string;
  variety: string;
}

const StoreProducts = ({ navigation }: ProfileScreenProps) => {
    // Backend API integration with fallback to mock data
    const { data: productsData, loading, error, refetch } = useQuery(products.GET_PRODUCTS, {
        errorPolicy: 'all',
        onError: (error) => {
            console.warn('StoreProducts: Backend query failed, falling back to mock data:', error);
        }
    });
    
    // Fallback to mock data if backend fails or no data
    const fallbackData = { products: mockProducts };
    const data = productsData || fallbackData;
    
    const [storeProducts, setProducts] = useState([])

    // Log data source for debugging
    useEffect(() => {
        if (productsData) {
            console.log('✅ StoreProducts: Using backend data, products count:', productsData.products?.length);
        } else {
            console.log('⚠️ StoreProducts: Backend data not available, using mock data, products count:', mockProducts.length);
        }
    }, [productsData]);

    useEffect(() => {
        if(data?.products){
            setProducts(data.products)
        }
    },[data?.products]) // Add data dependency back since it's now dynamic

    useFocusEffect(
        useCallback(() => {
            const refreshData = async () => {
                const result = await refetch();
                if (result.data?.products) {
                    setProducts(result.data.products);
                }
            };
            refreshData();
        }, [refetch])
    );


    const renderItem = (({ item }: { item: ProductItemType }) => {
        return <ProductItem variety={item.variety} numberOfRates={0} type={item.type} image={item.photos} location={item.address} price={item.price} quantity={item.quantity} title={item.name} fromSeller rating={0} seller={item.seller} size={item.size} unit={item.unit} onPress={() => navigation.navigate('ProductDetails', { item: item, isSeller: true })} />
    })

    // Show loading state
    if (loading && storeProducts.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size={'large'} color={config.colors.background}/>
            </View>
        );
    }

    // Show error state if backend fails and no mock data
    if (error && storeProducts.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                <Text style={{ fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 10 }}>
                    Unable to connect to backend
                </Text>
                <Text style={{ fontSize: 14, color: '#999', textAlign: 'center' }}>
                    Showing mock data instead
                </Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, padding: 16 }}>
            <Button title="Add Product" mode="green" onPress={() => navigation.navigate('AddProduct')} />
            <Spacer />
            <FlatList data={storeProducts} renderItem={renderItem} />
        </View>
    )
}

export default StoreProducts;