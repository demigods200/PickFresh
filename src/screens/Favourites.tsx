import { useQuery } from '@apollo/client';
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import products from '../api/gaphql/queries/products';
import { mockProducts } from "../api/mockData";
import { NoMatches, ProductItem, Spacer } from "../components/atoms";
import useFavoriteStore from "../store/favoriteStore";
import { FavouritesScreenProps } from "../types/navigation";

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

const Favourites = ({ navigation }: FavouritesScreenProps) => {

    const [query, setQuery] = useState('');
    const [favoriteProducts, setFavoriteProducts] = useState<ProductItemType[]>([]);
    const { favoriteProductIds, loadFavorites } = useFavoriteStore();
    
    // Backend API integration with fallback to mock data
    const { data: productsData, loading, error } = useQuery(products.GET_PRODUCTS, {
      errorPolicy: 'all',
      onError: (error) => {
        console.warn('Favourites: Backend query failed, falling back to mock data:', error);
      }
    });
    
    // Fallback to mock data if backend fails or no data
    const fallbackData = { products: mockProducts };
    const actualProductsData = productsData || fallbackData;
    const actualLoading = loading;
    const actualError = error;
    
    // Log data source for debugging
    useEffect(() => {
        if (productsData) {
            console.log('✅ Favourites: Using backend data, products count:', productsData.products?.length);
        } else {
            console.log('⚠️ Favourites: Backend data not available, using mock data, products count:', mockProducts.length);
        }
    }, [productsData]);
    
    // Load favorites when component mounts
    useEffect(() => {
        loadFavorites();
    }, []);

    // Update favorite products when favoriteProductIds changes
    useEffect(() => {
        const getFavoriteProducts = () => {
                if (!actualProductsData?.products) return;
    
    const allProducts = actualProductsData.products;
            const favoriteProducts = allProducts.filter((product: ProductItemType) => {
                const productId = `${product.name}_${product.seller}_${product.type}`;
                return favoriteProductIds.includes(productId);
            });
            
            setFavoriteProducts(favoriteProducts);
        };
        
        getFavoriteProducts();
    }, [favoriteProductIds]); // Remove productsData from dependencies

    const renderSearch = () => {
        return (
            <View
                style={styles.searchContainer}
            >
                <MIcons name="magnify" size={20} color="#888" />
                <TextInput
                    style={styles.searchTextInput}
                    placeholder="Search"
                    placeholderTextColor="#888"
                    value={query}
                    onChangeText={setQuery}
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <MIcons name="close" size={20} color="#888" />
                    </TouchableOpacity>
                )}
            </View>
        )
    }
    const renderItem = ({ item }: { item: ProductItemType }) => {
        const productId = `${item.name}_${item.seller}_${item.type}`;
        return (
            <ProductItem 
                type={item.type} 
                numberOfRates={0} 
                image={item.photos} 
                location={item.address}
                onPress={() => navigation.navigate('ProductDetails', { 
                    item: item,
                    isSeller: false
                })} 
                price={item.price} 
                quantity={item.quantity} 
                rating={0} 
                seller={item.seller} 
                size={item.size} 
                title={item.name} 
                unit={item.unit} 
                favorite={true}
                productId={productId}
                variety={item.variety}
            />
        )
    }

    // Filter products based on search query
    const filteredProducts = favoriteProducts.filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.seller.toLowerCase().includes(query.toLowerCase()) ||
        product.type.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {renderSearch()}
            </View>
            <Spacer />
            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text>Loading favorites...</Text>
                </View>
            ) : filteredProducts.length === 0 ? (
                <NoMatches />
            ) : (
                <FlatList
                    data={filteredProducts}
                    renderItem={renderItem}
                    keyExtractor={(item) => `${item.name}_${item.seller}_${item.type}`}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        flex: 1
    },
    searchTextInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: '#333',
    },
    container: {
        flex: 1, //the container will fill the whole screen.
        paddingHorizontal: 15,
        paddingTop: 20,
        backgroundColor: 'white'
    },
})

export default Favourites;