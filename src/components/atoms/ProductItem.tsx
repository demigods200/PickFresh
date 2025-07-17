import { useState } from "react";
import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import functions from "../../functions";
import { storage } from "../../storage";
import { config } from "../../themes/_config";
import Spacer from "./Spacer";

type ProductItemProp = {
    title: string;
    type: string;
    seller: string;
    price: number;
    quantity: number;
    unit: string;
    image: ImageSourcePropType | null;
    location: {
        __typename: string;
        city: string;
        state: string;
        country: string;
        zipCode: string;
        street: string;
    };
    rating: number;
    size: string;
    onPress: () => void;
    favorite?: boolean;
    fromSeller?: boolean;
    numberOfRates: number;
    variety: string;
}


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
    image: ImageSourcePropType[] | null;
    isFavorite: boolean;
}

const ProductItem = ({ image, onPress, title, rating, location, price, quantity, unit, size, seller, favorite = false, fromSeller = false, type, numberOfRates, variety  }: ProductItemProp) => {

    //TODO: add ratings if api is ready
    const addToFavorites = (item: ProductType) => {
        let storedFavorites = JSON.parse(storage.getString('favorites') || '[]') ;
        console.log('Adding to favorites: ', item.name, storedFavorites.length)
        const exists = storedFavorites.find((fav: ProductType) => item.name === fav.name)

        if(exists){
            storedFavorites = storedFavorites.filter((fav: ProductType) => fav.name !== item.name)
        }else{
            storedFavorites.push(item)
        }
            storage.set('favorites', JSON.stringify(storedFavorites))
    }

    const [isFavorite, setIsFavorite] = useState(favorite)

    const imageUri = image && (image as ImageSourcePropType[]).length > 0 ? functions.convertToUrl((image as string)[0])  : null;
    const fruitImage = { uri: imageUri as string }
    const defaultImage = require('../../images/default.png')
    const productLocation = location ? `${location.street}, ${location.city}, ${location.state}, ${location.zipCode}, ${location.country}` : 'Unknown Location';
    return (
        <TouchableOpacity style={[styles.container, { height: fromSeller ? 90 : 120 }]} onPress={onPress}>
            <View style={{ flex: 1.2 }}>
                <Image source={image ? fruitImage : defaultImage} resizeMode="cover" style={styles.imageStyle} />
            </View>
            <View style={{ flex: 2 }}>
                <View style={styles.detailsContainer}>
                    <Text style={styles.title} numberOfLines={1}>{`${title} (${variety})`}</Text>
                    {!fromSeller && <View style={styles.rowContainer}>
                        <MIcons name='account' size={15} color={config.colors.background} />
                        <Text style={styles.detailsText}>{seller}</Text>
                    </View>}
                    {/* <View style={styles.rowContainer}>
                        <MIcons name='star' size={15} color='orange' />
                        <Text style={styles.detailsText}>{rating}</Text>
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
            {/* {!fromSeller && <TouchableOpacity style={{ alignSelf: 'flex-start', marginHorizontal: 10, marginTop: 10 }} onPress={() =>{ 
                setIsFavorite(!isFavorite)
            }}>
                <MIcons name={isFavorite ? 'heart' : 'heart-outline'} size={16} color={isFavorite ? 'red' : config.colors.background} />
            </TouchableOpacity>
            } */}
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