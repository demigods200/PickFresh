import { useQuery } from '@apollo/client';
import { useEffect, useState } from "react";
import { Alert, FlatList, ImageSourcePropType, Text, TextInput, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import productsQueries from "../api/gaphql/queries/products";
import userQueries from "../api/gaphql/queries/user";
import { LineBreaker, NoMatches, ProductItem, Spacer } from "../components/atoms";
import useUserStore from "../store/userStore";
import { checkEssentialUserInfo, getMissingEssentialFields } from "../utils/validation/profileValidation";

type ProductType = {
    id: string;
    name: string;
    type: string;
    variety: string;
    seller: string;
    price: number;
    quantity: number;
    unit: string;
    image: ImageSourcePropType;
    location: {
        __typename: string;
        city: string;
        state: string;
        country: string;
        zipcode: string;
        street: string;
    };
    rating: number;
    numberOfRates: number;
    size: string;
}

const SellerProducts = ({navigation, route}: {navigation: any, route: any}) => {
    const { user } = useUserStore();
    const { id: sellerId } = route.params || {};
    
    const [query, setQuery] = useState('');
    const [sellerProducts, setSellerProducts] = useState<ProductType[]>([]);

    // Get seller info by ID
    const { data: sellerData, loading: sellerLoading, error: sellerError } = useQuery(userQueries.GET_USER_BY_ID, {
        variables: {input: {id: sellerId}},
        errorPolicy: 'all'
    });

    // Get all products and filter by seller ID
    const { data: productsData, loading: productsLoading, error: productsError } = useQuery(productsQueries.GET_PRODUCTS, {
        errorPolicy: 'all'
    });

    // Filter products by seller ID
    useEffect(() => {
        if (productsData?.products) {
            const filteredProducts = productsData.products.filter((product: any) => product.seller === sellerId);
            setSellerProducts(filteredProducts);
        }
    }, [productsData, sellerId]);

    // Validate seller profile on component mount
    useEffect(() => {
        console.log('🔍 SellerProducts: User data:', user);
        console.log('🔍 SellerProducts: Has user?', !!user);
        
        if (user) {
            const hasEssentialInfo = checkEssentialUserInfo(user);
            console.log('🔍 SellerProducts: Has essential info?', hasEssentialInfo);
            
            if (!hasEssentialInfo) {
                const missingFields = getMissingEssentialFields(user);
                console.log('🔍 SellerProducts: Missing fields:', missingFields);
                
                Alert.alert(
                    'Complete Your Profile',
                    `Please complete your profile information to manage products:\n\n• ${missingFields.join('\n• ')}`,
                    [
                        {
                            text: 'Complete Profile',
                            onPress: () => navigation.navigate('ProfileStack')
                        }
                    ]
                );
            }
        }
    }, [user, navigation]);

    const renderSearch = () => {
        return (
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: '#ccc',
                    borderRadius: 4,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                }}
            >
                <MIcons name="magnify" size={20} color="#888" />
                <TextInput
                    style={{
                        flex: 1,
                        marginLeft: 10,
                        fontSize: 16,
                        color: '#333',
                    }}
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

    const renderItem = ({ item }: { item: any }) => {
        return (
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
                onPress={() => navigation.navigate('ProductDetails', { item: item })}
                type={item.type}
                numberOfRates={0}
                rating={0}
                variety={item.variety}
            />
        )
    }

    // Check if sellerId is provided
    if (!sellerId) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Error: Seller ID not provided</Text>
            </View>
        );
    }

    // Loading state
    if (sellerLoading || productsLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Loading...</Text>
            </View>
        );
    }

    // Error state
    if (sellerError || productsError) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Error loading data</Text>
            </View>
        );
    }

    const seller = sellerData?.user;
    const sellerName = seller ? `${seller.firstName} ${seller.lastName}` : 'Unknown Seller';
    const sellerAddress = seller?.address;
    const fullAddress = sellerAddress ? 
        `${sellerAddress.street}, ${sellerAddress.city}, ${sellerAddress.state} ${sellerAddress.zipcode}, ${sellerAddress.country}` : 
        'Address not available';

    const filteredProducts = sellerProducts.filter((product) =>
        product.name.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <View style={{ flex: 1, backgroundColor: 'white', paddingHorizontal: 15, paddingTop: 20 }}>
            <View style={{ flexDirection: 'row' }}>
                <MIcons name="account-circle" size={60} />
                <Spacer size={5} horizontal />
                <View style={{ flex: 1, paddingVertical: 6 }}>
                    <Text style={{ fontSize: 20 }}>{sellerName}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                        <Text style={{ fontSize: 16, flex: 1 }} numberOfLines={3}>{fullAddress}</Text>
                    </View>
                </View>
            </View>
            <Spacer />
            <LineBreaker />
            <Spacer />
            {renderSearch()}
            <Spacer size={20} />
            {filteredProducts.length === 0 ? (
                <NoMatches />
            ) : (
                <FlatList
                    data={filteredProducts}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => item.id || index.toString()}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
        </View>
    )

}

export default SellerProducts;