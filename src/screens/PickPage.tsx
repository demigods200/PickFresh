import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import fruitData, { mockProducts } from '../api/mockData';
import { NoMatches, ProductItem } from "../components/atoms";
import { config } from "../themes/_config";
import { DiscoverScreenProps } from "../types/navigation";
import { useQuery } from '@apollo/client';
import products from '../api/gaphql/queries/products';


type ProductType = {
    name: string;
    type: string;
    address: string;
    numberOfRates: number;
    rating: number;
    quantity: number;
    seller: string;
    size: string;
    unit: string;
    price: number;
    image: ImageSourcePropType | null;
}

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

const images = {
    oranges: require(`./../images/fruits/oranges.jpg`),
    apples: require(`./../images/fruits/apples.jpg`),
    bananas: require(`./../images/fruits/bananas.jpg`),
    lemons: require(`./../images/fruits/lemons.jpg`),
    cherries: require(`./../images/fruits/cherries.jpg`),
    mangoes: require(`./../images/fruits/mangoes.jpg`),
    avocados: require(`./../images/fruits/avocadoes.jpg`),
    plums: require(`./../images/fruits/plums.jpg`),
    apricots: require(`./../images/fruits/apricots.jpg`),
    mandarins: require(`./../images/fruits/mandarins.jpg`),
    grapefruits: require(`./../images/fruits/grapefruits.jpg`),
    kumquats: require(`./../images/fruits/kumquats.jpg`),
    nectarines: require(`./../images/fruits/nectarines.jpg`),
    peaches: require(`./../images/fruits/peaches.jpg`),
}

const PickPage = ({ navigation, route }: DiscoverScreenProps) => {
    const mockData = fruitData.allFruits

    // Backend API integration with fallback to mock data
    const { data: productsData, loading, error, refetch } = useQuery(products.GET_PRODUCTS, {
      errorPolicy: 'all',
      onError: (error) => {
        console.warn('PickPage: Backend query failed, falling back to mock data:', error);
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
            console.log('✅ PickPage: Using backend data, products count:', productsData.products?.length);
        } else {
            console.log('⚠️ PickPage: Backend data not available, using mock data, products count:', mockProducts.length);
        }
    }, [productsData]);
    
    const [pickProducts, setProducts] = useState<ProductItemType[]>([])
    const { type } = route.params

    useEffect(() => {
        if (actualProductsData?.products) {
            const filteredByType = actualProductsData.products.filter((item: any) => item.type.toLowerCase() === type.toLowerCase());
            setProducts(filteredByType)
        }
    }, [type, actualProductsData]) // Depend on both type and data

    const renderHeader = () => {
        const defaultImage = require('../images/default.png')
        const headerImage = images[type as keyof typeof images] || defaultImage
        return (
            <>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeIcon}>
                    <MIcons name="close" size={15} color={config.colors.background} />
                </TouchableOpacity>
                <View style={{ height: '20%' }}>
                    <Image source={headerImage} resizeMode="cover" style={styles.headerImage} />
                </View>
                <View style={{ marginHorizontal: 15 }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 30 }}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
                </View>
            </>
        )
    }

    const renderItem = ({ item }: { item: ProductItemType }) => {
        const productId = `${item.name}_${item.seller}_${item.type}`;
        return (
            <View style={{ marginHorizontal: 15 }}>
                <ProductItem
                    title={item.name}
                    seller={item.seller}
                    price={item.price}
                    quantity={item.quantity}
                    unit={item.unit}
                    image={item.photos}
                    location={item.address}
                    favorite={false}
                    size={item.size}
                    onPress={() => { navigation.navigate('ProductDetails', { item: item }) }}
                    type={item.type}
                    numberOfRates={0}
                    rating={0}
                    variety={item.variety}
                    productId={productId}
                />
            </View>
        )
    }

    return (
        <View style={{ flex: 1 }}>
            {renderHeader()}
            {actualLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="small" color={config.colors.background} />
                </View>
            ) : pickProducts.length === 0 ? <NoMatches /> : <FlatList
                data={pickProducts}
                renderItem={renderItem}
                keyExtractor={(_item, index) => index.toString()} />}
        </View>
    )
}

const styles = StyleSheet.create({
    closeIcon: {
        position: 'absolute', top: 10, left: 10, zIndex: 1, backgroundColor: 'white', width: 20, height: 20, borderRadius: 10, padding: 2.5
    },
    headerImage: {
        width: '100%', height: '100%', borderTopRightRadius: 10, borderTopLeftRadius: 10
    }

})


export default PickPage;