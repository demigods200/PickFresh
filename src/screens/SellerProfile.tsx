import { useQuery } from "@apollo/client";
import axios from "axios";
import { useEffect, useState } from "react";
import { FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import productsQueries from "../api/gaphql/queries/products";
import userQueries from "../api/gaphql/queries/user";
import { Button, LineBreaker, Spacer } from "../components/atoms";
import functions from "../functions";
import { config } from "../themes/_config";

type ProductType = {
    id: string;
    name: string;
    seller: string;
    price: number;
    quantity: number;
    unit: string;
    photos: string[];
    address: {
        street: string;
        city: string;
        state: string;
        zipcode: string;
        country: string;
    } | null;
    size: string;
    variety: string;
    type: string;
}

const SellerProfile = ({navigation, route}: {navigation: any, route: any}) => {

    const {id} = route.params
    
    // Get seller/user info by ID
    const { data: sellerData, loading: sellerLoading, error: sellerError } = useQuery(userQueries.GET_USER_BY_ID, {
        variables: {input: {id}},
        errorPolicy: 'all'
    });

    // Debug logging for query states
    console.log('🔍 SellerProfile Debug:');
    console.log('  - ID from route params:', id);
    console.log('  - sellerLoading:', sellerLoading);
    console.log('  - sellerError:', sellerError);
    console.log('  - sellerData:', sellerData);

    // Get all products and filter by seller ID
    const { data: productsData, loading: productsLoading, error: productsError } = useQuery(productsQueries.GET_PRODUCTS, {
        errorPolicy: 'all'
    });

    const [region, setRegion] = useState<{
        latitude: number;
        longitude: number;
        latitudeDelta: number;
        longitudeDelta: number;
    } | null>(null);
    const [sellerProducts, setSellerProducts] = useState<ProductType[]>([]);

    // Filter products by seller ID
    useEffect(() => {
        if (productsData?.products) {
            console.log('=========================')
            console.log('productsData useEffect called');
            console.log(productsData.products);
            console.log('=========================')
            const filteredProducts = productsData.products.filter((product: ProductType) => product.seller === id);
            setSellerProducts(filteredProducts);
            console.log('=========================')
            console.log('filteredProducts', filteredProducts);
            console.log('=========================')
        }
    }, [productsData, id]);

    // Get coordinates for map
    const getCoordinates = async (address: any) => {
        if (!address) return null;
        const apiKey = "AIzaSyDzHyPGPiyk71S9NJl1t6TL06nSuacAATw";
        const fullAddress = `${address.street}, ${address.city}, ${address.state} ${address.zipcode}, ${address.country}`;
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullAddress)}&key=${apiKey}`;
        
        try {
            const response = await axios.get(url);
            if (response.data.status === 'OK') {
                const { lat, lng } = response.data.results[0].geometry.location;
                return { latitude: lat, longitude: lng };
            } else {
                console.warn('Geocoding failed:', response.data.status);
                return null;
            }
        } catch (error) {
            console.error('Error fetching coordinates:', error);
            return null;
        }
    };

    // Set map region when seller data loads
    useEffect(() => {
        const fetchCoordinates = async () => {
            if (sellerData?.user?.address) {
                const coordinates = await getCoordinates(sellerData.user.address);

                if (coordinates) {
                    setRegion({
                        latitude: coordinates.latitude,
                        longitude: coordinates.longitude,
                        latitudeDelta: 0.01,
                        longitudeDelta: 0.01,
                    });
                }
            }
        };
        fetchCoordinates();
    }, [sellerData]);

    const renderItem = ({ item }: { item: ProductType }) => {
        const imageUri = item.photos && item.photos.length > 0 ? functions.convertToUrl(item.photos[0]) : null;
        const fruitImage = { uri: imageUri };
        const defaultImage = require('../images/default.png');
        
        return (
            <TouchableOpacity 
                style={styles.itemContainer} 
                onPress={() => navigation.navigate('ProductDetails', {item: item})}
            >
                <View style={{ flex: .8 }}>
                    <Image 
                        source={imageUri ? fruitImage : defaultImage} 
                        resizeMode="contain" 
                        style={styles.imageStyle} 
                    />
                </View>
                <View style={{ flex: 2 }}>
                    <View style={styles.detailsContainer}>
                        <Text style={styles.title} numberOfLines={1}>
                            {item.variety ? `${item.name} (${item.variety})` : item.name}
                        </Text>
                        <View style={{ ...styles.rowContainer, alignItems: 'flex-end' }}>
                            <Text style={styles.priceText}>{`$${(item.price / 100).toFixed(2)}`}</Text>
                            <Spacer horizontal size={2} />
                            <Text style={{ ...styles.detailsText, bottom: 0, color: config.colors.darkGray }}>
                                {`/ ${item.quantity} ${item.unit} - ${item.size}`}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    // Loading state
    if (sellerLoading || productsLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Loading seller profile...</Text>
            </View>
        );
    }

    // Error state
    if (sellerError || productsError) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text>Error loading seller profile</Text>
            </View>
        );
    }

    const seller = sellerData?.user;
    const sellerName = seller ? `${seller.firstName} ${seller.lastName}` : 'Unknown Seller';
    const sellerAddress = seller?.address;
    const fullAddress = sellerAddress ? 
        `${sellerAddress.street}, ${sellerAddress.city}, ${sellerAddress.state} ${sellerAddress.zipcode}, ${sellerAddress.country}` : 
        'Address not available';

    return (
        <ScrollView style={{ flex: 1, backgroundColor: 'white', paddingHorizontal: 15, paddingVertical: 20 }}>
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
            <View style={{ minHeight: 220 }}>
                <FlatList 
                    data={sellerProducts.slice(0, 4)} 
                    renderItem={renderItem} 
                    numColumns={2} 
                    scrollEnabled={false}
                    columnWrapperStyle={{ justifyContent: 'space-between' }}
                    ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                />
                <TouchableOpacity 
                    style={{ alignSelf: 'flex-end' }} 
                    onPress={() => navigation.navigate('SellerProducts', { id: id })}
                >
                    <Text style={{ fontSize: 14, color: config.colors.darkGray, textDecorationLine: 'underline', textAlign: 'right' }}>
                        See all products
                    </Text>
                </TouchableOpacity>
            </View>
            <Spacer size={10} />
            <LineBreaker />
            <View style={{ minHeight: 50, paddingVertical: 5 }}>
                <Text style={{ fontSize: 14, fontWeight: "500" }}>Pickup Instructions: </Text>
                <Text style={{ fontSize: 14 }}>
                    Please pick up your order at {fullAddress}, Monday to Friday between 9 AM and 5 PM; 
                    call or text us at {seller?.phoneNumber || '(555) 123-4567'} when you arrive, and park in the designated area near the entrance.
                </Text>
            </View>
            <LineBreaker />
            <View style={{ height: 300, paddingVertical: 5 }}>
                {region && (
                    <MapView
                        style={styles.map}
                        region={region}
                        zoomControlEnabled={true}
                    >
                        <Marker coordinate={{latitude: region.latitude, longitude: region.longitude}}/>
                    </MapView>
                )}
            </View>
            <LineBreaker />
            <Spacer />
            <Button 
                title="Message Seller" 
                onPress={() => navigation.navigate('Conversation', {name: sellerName})} 
            />
            <Spacer size={40} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    itemContainer: {
        height: 55, 
        borderRadius: 10,
        width: '48%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        backgroundColor: 'white',
        flexDirection: 'row',
        marginBottom: 10,
        marginHorizontal: 1
    },
    imageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 10
    },
    detailsContainer: {
        paddingLeft: 5, paddingVertical: 5, paddingRight: 10
    },
    title: {
        fontWeight: 'bold', fontSize: 12
    },
    rowContainer: {
        flexDirection: 'row', alignItems: 'center'
    },
    detailsText: {
        fontSize: 10
    },
    priceText: {
        fontWeight: 'bold', fontSize: 10, color: config.colors.background
    },
    map: {
        height: '100%',
        width: '100%',
    },
})

export default SellerProfile;