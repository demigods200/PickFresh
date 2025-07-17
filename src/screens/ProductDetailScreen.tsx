import moment from "moment";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import fruitData from '../api/mockData';
import { Button, Spacer } from "../components/atoms";
import functions from "../functions";
import { config } from "../themes/_config";
import { DiscoverScreenProps } from "../types/navigation";


const mockComments = [
    { name: 'John Doe', comment: 'Great product!', rating: 5 },
    { name: 'Jane Smith', comment: 'Not bad, but could be better.', rating: 3 },
    { name: 'Alice Johnson', comment: 'I love it! Will buy again.', rating: 4 },
]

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


const ProductDetailScreen = ({ navigation, route }: DiscoverScreenProps) => {


    const id = 'Orange'

    const { item, isSeller }: { item: ProductItemType; isSeller: boolean } = route.params
    const data = fruitData.allFruits.find(item => item.name === id)
    const productImage = item?.photos && item?.photos.length > 0 ? functions.convertToUrl(item.photos[0]) : null
    const fruitImage = { uri: productImage }
    const defaultImage = require('../images/default.png')

    const pickupSchedule = item.pickupSchedule?.date && item.pickupSchedule.repeat ? `${functions.getPickupWeekdays(item.pickupSchedule?.repeat as string, item.pickupSchedule?.date as string)}` : '';


    const renderComments = ({ item }) => {
        return (
            <View style={{ marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='account' size={16} />
                    <Spacer horizontal size={4} />
                    <Text style={{ fontSize: 14 }}>{item.name}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={14} color='orange' />
                    <Spacer horizontal size={4} />
                    <Text style={{ fontSize: 12 }}>{item.rating.toFixed(1)}</Text>
                </View>
                <Spacer size={4} />
                <Text style={{ fontSize: 14 }}>{item.comment}</Text>
                <Spacer size={4} />
                <View style={{ backgroundColor: config.colors.lightGray, height: 1 }} />
            </View>
        )
    }

    return (
        <ScrollView style={{ flex: 1, backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 15, }}>
            <View style={{ alignItems: 'center' }}>
                <Image source={fruitImage ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 180, height: 180, borderRadius: 10 }} />
                <Spacer />
                <View style={{ alignItems: 'center' }}>
                    <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{`${item?.name} (${item?.variety})`}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                        <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${(item?.price as number / 100).toFixed(2)}`}</Text>
                        <Spacer horizontal size={5} />
                        <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`/ ${item?.quantity} ${item?.unit} - ${item?.size}`}</Text>
                    </View>
                </View>
                <Spacer size={25} />
            </View>
            <View style={{  flex: 1 }}>
                {/* <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => navigation.navigate('SellerProfile', {id: data?.name as string})}> */}
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => { }}>
                    <MIcons name='account' size={20} color={config.colors.background} />
                    <Spacer horizontal size={10} />
                    <Text style={{ fontSize: 16 }}>{item?.seller}</Text>
                </TouchableOpacity>
                <Spacer size={10} />
                {/* <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={20} color='orange' />
                    <Spacer horizontal size={10} />
                    <Text style={{ fontSize: 16 }}>{`${data?.rating.toFixed(2)} (${data?.numberOfRates})`}</Text>
                </View>
                <Spacer size={10} /> */}
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                    <MIcons name="calendar-clock" size={20} color={config.colors.background} />
                    <Spacer horizontal size={10} />
                    <Text style={{ fontSize: 16 }}>Pickup Time: </Text>
                    <View>
                    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{`${moment(item.pickupSchedule?.startTime, "HH:mm:ss").format('h:mm A')} - ${moment(item.pickupSchedule?.endTime, 'HH:mm:ss').format('h:mm A')}`}</Text>
                    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{pickupSchedule}</Text>
                    </View>
                </View>
                <Spacer size={10} />
                <View style={{ backgroundColor: config.colors.lightGray, height: 1 }} />
                <Spacer />
                <View style={{ flexDirection: 'row', alignItems: 'center', width: '90%'}}>
                    <MIcons name="map-marker" size={20} color={config.colors.background} />
                    <Spacer horizontal size={10} />
                    <Text style={{ fontSize: 16 }}>{`${item.address?.street}, ${item.address?.city}, ${item.address?.state} ${item.address?.zipCode}, ${item.address?.country}`}</Text>
                </View>
                <Spacer />
                <View style={{ backgroundColor: config.colors.lightGray, height: 1 }} />
                <Spacer />
                <Text style={{ fontSize: 14, textAlign: 'justify', color: config.colors.background }}>{item?.description}</Text>
                <Spacer />
                <View style={{ backgroundColor: config.colors.lightGray, height: 1 }} />
                <Spacer />
                {/* <Text style={{ fontSize: 14, fontWeight: 'bold'}}>Reviews: 4.5 / 5.0</Text>
                <Spacer /> */}
                {/* <FlatList data={mockComments} scrollEnabled={false} renderItem={renderComments} /> */}
                {/* <Text style={{ fontSize: 14 }}>Pickup Experience: </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 14 }}>4.6</Text>
                </View>
                <Spacer size={5} />
                <Text style={{ fontSize: 14 }}>Freshness: </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 14 }}>3.5</Text>
                </View>
                <Spacer size={5} />
                <Text style={{ fontSize: 14 }}>Flavor: </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 14 }}>5</Text>
                </View> */}
                <Spacer />
                {isSeller ? <Button mode="dark" title="Edit Product" onPress={() => functions.comingSoon()} /> : <Button mode="green" title="Pickup" onPress={() => navigation.navigate('PayScreen', { name: item.name, variety: item.variety, price: item.price, quantity: item.quantity, unit: item.unit, stocks: item.bagsAvailable, size: item.size, image: item.photos[0], pickupSchedule: item.pickupSchedule })} />}
                <Spacer size={40} />
            </View>
        </ScrollView>
    )
}

export default ProductDetailScreen;