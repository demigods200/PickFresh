import { useEffect, useState } from "react";
import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import functions from "../../functions";
import userService from "../../services/userService";
import useFavoriteStore from "../../store/favoriteStore";
import { config } from "../../themes/_config";
import Spacer from "./Spacer";

type ProductItemProp = {
    title: string;
    type: string;
    seller: string; // This is now the seller ID
    price: number;
    quantity: number;
    unit: string;
    image: ImageSourcePropType | null;
    location: {
        __typename: string;
        city: string;
        state: string;
        country: string;
        zipcode: string;
        street: string;
    };
    rating: number;
    size: string;
    onPress: () => void;
    favorite?: boolean;
    fromSeller?: boolean;
    numberOfRates: number;
    variety: string;
    productId?: string;
}


type ProductType = {
    name: string;
    type: string;
    address: string;
    numberOfRates: number;
    rating: number;
    location: {
        __typename: string;
        city: string;
        state: string;
        country: string;
        zipcode: string;
        street: string;
    };
    quantity: number;
    seller: string; // This is now the seller ID
    size: string;
    unit: string;
    price: number;
    image: ImageSourcePropType[] | null;
    isFavorite: boolean;
}

const ProductItem = ({ image, onPress, title, rating, location, price, quantity, unit, size, seller, favorite = false, fromSeller = false, type, numberOfRates, variety, productId }: ProductItemProp) => {

    const { isFavorite, toggleFavorite } = useFavoriteStore();
    const [localFavorite, setLocalFavorite] = useState(favorite);
    const [sellerDisplayName, setSellerDisplayName] = useState<string>('Loading...');

    // Generate product ID if not provided
    const currentProductId = productId || `${title}_${seller}_${type}`;
    
    // Check if this product is in favorites
    const isProductFavorite = isFavorite(currentProductId);

    useEffect(() => {
        setLocalFavorite(isProductFavorite);
    }, [isProductFavorite]);

    // Fetch seller display name when component mounts
    useEffect(() => {
        const fetchSellerName = async () => {
            try {
                const displayName = await userService.getSellerDisplayName(seller);
                setSellerDisplayName(displayName);
            } catch (error) {
                console.error('Error fetching seller name:', error);
                setSellerDisplayName('Unknown Seller');
            }
        };

        if (seller && !fromSeller) {
            fetchSellerName();
        }
    }, [seller, fromSeller]);

    const handleFavoriteToggle = () => {
        toggleFavorite(currentProductId);
        setLocalFavorite(!localFavorite);
    }

    const imageUri = image && (image as ImageSourcePropType[]).length > 0 ? functions.convertToUrl((image as string)[0])  : null;
    const fruitImage = { uri: imageUri as string }
    const defaultImage = require('../../images/default.png')
    const productLocation = location ? `${location.street}, ${location.city}, ${location.state}, ${location.zipcode}, ${location.country}` : 'Unknown Location';
    return (
        <TouchableOpacity style={[styles.container, { height: fromSeller ? 90 : 120 }]} onPress={onPress}>
            <View style={{ flex: 1.2 }}>
                <Image source={image ? fruitImage : defaultImage} resizeMode="cover" style={styles.imageStyle} />
            </View>
            <View style={{ flex: 2 }}>
                <View style={styles.detailsContainer}>
                    <Text style={styles.title} numberOfLines={1}>{variety ? `${title} (${variety})` : title}</Text>
                    {!fromSeller && <View style={styles.rowContainer}>
                        <MIcons name='account' size={15} color={config.colors.background} />
                        <Text style={styles.detailsText}>{sellerDisplayName}</Text>
                    </View>}
                    {/* <View style={styles.rowContainer}>
                        <MIcons name='star' size={15} color='orange' />
                        <Text style={styles.ratingText}>{rating}</Text>
                    </View> */}
                    {!fromSeller && <View style={styles.rowContainer}>
                        <MIcons name="map-marker" size={16} color={config.colors.background} />
                        <Text style={styles.detailsText} numberOfLines={1}>{productLocation}</Text>
                    </View>}
                    <Spacer size={5} />
                    <View style={{ ...styles.rowContainer, alignItems: 'flex-end' }}>
                        <Text style={styles.priceText}>{`$${(price / 100).toFixed(2)}`}</Text>
                        <Spacer horizontal size={5} />
                        <Text style={{ ...styles.detailsText, bottom: 2, color: config.colors.darkGray }}>{`/ ${quantity} ${unit} - ${size}`}</Text>
                    </View>
                </View>
            </View>
            {!fromSeller && <TouchableOpacity 
                style={{ alignSelf: 'flex-start', marginHorizontal: 10, marginTop: 10 }} 
                onPress={handleFavoriteToggle}
            >
                <MIcons 
                    name={localFavorite ? 'heart' : 'heart-outline'} 
                    size={16} 
                    color={localFavorite ? 'red' : config.colors.background} 
                />
            </TouchableOpacity>}
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        height: 120, borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        backgroundColor: 'white',
        marginVertical: 6,
        flexDirection: 'row'
    },
    imageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 10
    },
    detailsContainer: {
        paddingLeft: 15, paddingVertical: 10, paddingRight: 10, justifyContent: 'space-between', flex: 1
    },
    title: {
        fontWeight: 'bold', fontSize: 16
    },
    rowContainer: {
        flexDirection: 'row', alignItems: 'center'
    },
    detailsText: {
        fontSize: 12
    },
    priceText: {
        fontWeight: 'bold', fontSize: 16, color: config.colors.background
    }
})

export default ProductItem;