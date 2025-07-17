import axios from "axios";
import { useEffect, useState } from "react";
import { FlatList, Image, ImageSourcePropType, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import fruitData from '../api/mockData';
import { Button, LineBreaker, Spacer } from "../components/atoms";
import { config } from "../themes/_config";

type ProductType = {
    name: string;
    seller: string;
    price: number;
    quantity: number;
    unit: string;
    image: ImageSourcePropType;
    location: string;
    rating: number;
    size: string;
}

const mockData: ProductType[] = [
    {
        name: 'Blood Orange',
        price: 2.99,
        quantity: 3,
        unit: 'pcs',
        image: require('../images/fruits/bloodorange.jpg'),
        location: 'California',
        rating: 4.5,
        size: 'Large',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Navel Orange',
        price: 5.99,
        quantity: 5,
        unit: 'pcs',
        image: require('../images/fruits/navel.jpg'),
        location: 'Florida',
        rating: 2.5,
        size: 'Small',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Valencia Orange',
        price: 2,
        quantity: 1,
        unit: 'kg',
        image: require('../images/fruits/valencia.jpg'),
        location: 'California',
        rating: 3.0,
        size: 'Medium',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Blood Orange',
        price: 2.99,
        quantity: 3,
        unit: 'pcs',
        image: require('../images/fruits/bloodorange.jpg'),
        location: 'California',
        rating: 4.5,
        size: 'Large',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Navel Orange',
        price: 5.99,
        quantity: 5,
        unit: 'pcs',
        image: require('../images/fruits/navel.jpg'),
        location: 'Florida',
        rating: 2.5,
        size: 'Small',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Valencia Orange',
        price: 2,
        quantity: 1,
        unit: 'kg',
        image: require('../images/fruits/valencia.jpg'),
        location: 'California',
        rating: 3.0,
        size: 'Medium',
        seller: 'Fresh Fruits Co.'
    }
]

const SellerProfile = ({navigation, route}) => {

    const {id} = route.params
    const data = fruitData.allFruits.find(item => item.name === id)

    const [region, setRegion] = useState(null)

    const [address, setAddress] = useState(data?.address)
   

    const getCoordinates = async (address: string) => {

        const apiKey = "AIzaSyDzHyPGPiyk71S9NJl1t6TL06nSuacAATw"
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;
    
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
    
      }

    useEffect(() => {
        const fetchCoordinates = async () => {
            const coordinates = await getCoordinates(address as string);
            console.log(coordinates)
            if (coordinates) {
                setRegion({
                    latitude: coordinates.latitude,
                    longitude: coordinates.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                });
            }
        };
        fetchCoordinates();
    },[address])

    const renderItem = ({ item }: { item: ProductType }) => {
        return (
            <TouchableOpacity style={styles.itemContainer} onPress={() => navigation.navigate('ProductDetails', {id: item.name})}>
                <View style={{ flex: .8 }}>
                    <Image source={item.image} resizeMode="cover" style={styles.imageStyle} />
                </View>
                <View style={{ flex: 2 }}>
                    <View style={styles.detailsContainer}>
                        <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
                        <View style={styles.rowContainer}>
                            <MIcons name='star' size={10} color='orange' />
                            <Text style={styles.detailsText}>{item.rating}</Text>
                        </View>

                        <View style={{ ...styles.rowContainer, alignItems: 'flex-end' }}>
                            <Text style={styles.priceText}>{`$${item.price.toFixed(2)}`}</Text>
                            <Spacer horizontal size={2} />
                            <Text style={{ ...styles.detailsText, bottom: 0, color: config.colors.darkGray }}>{`/ ${item.quantity} ${item.unit} - ${item.size}`}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    return (
        <ScrollView style={{ flex: 1, backgroundColor: 'white', paddingHorizontal: 15, paddingVertical: 20 }}>
            <View style={{ flexDirection: 'row' }}>
                <MIcons name="account-circle" size={60} />
                <Spacer size={5} horizontal />
                <View style={{ paddingVertical: 6 }}>
                    <Text style={{ fontSize: 20 }}>{data?.seller}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 16 }} numberOfLines={2}>{data?.address}</Text>
                    </View>
                </View>
            </View>
            <Spacer />
            <LineBreaker />
            <View style={{ height: 220 }}>
                <FlatList data={mockData} renderItem={renderItem} numColumns={2} scrollEnabled={false} />
                <TouchableOpacity style={{ alignSelf: 'flex-end' }} onPress={() => navigation.navigate('SellerProducts')}>
                    <Text style={{ fontSize: 14, color: config.colors.darkGray, textDecorationLine: 'underline', textAlign: 'right' }}>See all products</Text>
                </TouchableOpacity>

            </View>
            <Spacer size={10} />
            <LineBreaker />
            <View style={{ minHeight: 50, paddingVertical: 5 }}>
                <Text style={{ fontSize: 14, fontWeight: "500" }}>Pickup Instructions: </Text>
                <Text style={{ fontSize: 14, }}>Please pick up your order at 17216 Van Blvd, LA 91346, Monday to Friday between 9 AM and 5 PM; call or text us at (555) 123-4567 when you arrive, and park in the designated area near the entrance.</Text>
            </View>
            <LineBreaker />
            <View style={{ height: 300, paddingVertical: 5 }} >
               {region && <MapView
                    style={styles.map}
                    //specify our coordinates.
                    region={region}
                    zoomControlEnabled={true}
                >

                    <Marker coordinate={{latitude: region.latitude, longitude: region.longitude}}/>
                </MapView>}
            </View>
            <LineBreaker />
            <Spacer />
            <Button title="Message Seller" onPress={() => navigation.navigate('Conversation', {name: data?.seller})} />
            <Spacer size={40} />
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    itemContainer: {
        height: 55, borderRadius: 10,
        flex: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        backgroundColor: 'white',
        marginVertical: 6,
        flexDirection: 'row',
        marginHorizontal: 2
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