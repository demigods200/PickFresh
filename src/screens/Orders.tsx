import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Spacer } from "../components/atoms";
import { ComingSoon } from "../components/molecules";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";


const mockData = [
    { name: 'Fuji', type: 'apples', address: '7736 chimineas Ave Reseda CA 91335', quantity: 1, seller: 'Maria’s Fruit Basket', price: 1.2, image: null, status: 'pending' },
    { name: 'Blood Orange', type: 'oranges', address: '7725 Chimineas Ave, Reseda, CA 91335', quantity: 2, seller: 'Maria’s Fruit Basket', price: 3.5, image: null, status: 'completed' },
    { name: 'Haden', type: 'mangoes', address: '7745 Yolanda Ave, Reseda, CA 91335', quantity: 3, seller: 'Maria’s Fruit Basket', price: 2, image: null, status: 'pending' },
]

const Orders = ({ navigation }: ProfileScreenProps) => {

    const defaultImage = require('../images/default.png')

    const sortedData = mockData.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return 0;
    });

    const renderItem = ({ item }) => {
        return (
            <TouchableOpacity style={styles.itemContainer} onPress={() => navigation.navigate('OrderDetails', { id: item.name, status: item.status })}>
                <View style={{ flex: .5 }}>
                    <Image source={item.image ?? defaultImage} resizeMode="cover" style={styles.imageStyle} />
                </View>
                <View style={{ flex: 2 }}>
                    <View style={styles.detailsContainer}>
                        <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.title} numberOfLines={1}>{item.seller}</Text>
                        <Text style={styles.title} numberOfLines={1}>{item.address}</Text>
                        <Text style={styles.priceText}>{`$${item.price.toFixed(2)} x ${item.quantity}`}</Text>
                        <Spacer size={5} />
                        {item.status === 'pending' && <Text style={styles.title} numberOfLines={1}>Pickup Date & Time: May 4,2025 - 6:00PM</Text>}
                        <View style={{ flexWrap: 'wrap' }}>
                            <Text style={{ backgroundColor: item.status === 'pending' ? '#FFA500' : 'green', color: 'white', ...styles.status }} numberOfLines={1}>{item.status === 'pending' ? 'Pending' : 'Completed'}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    return (
        // <View style={{ flex: 1, padding: 20 }}>
        //     <FlatList
        //         data={sortedData}
        //         renderItem={renderItem}
        //         keyExtractor={(item) => item.name}
        //         showsVerticalScrollIndicator={false}
        //         contentContainerStyle={{ paddingBottom: 20 }}
        //     />
        // </View>
        <ComingSoon/>
    )
}

const styles = StyleSheet.create({
    itemContainer: {
        minHeight: 55, borderRadius: 10,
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
    status: {
        fontWeight: 'bold', fontSize: 12, paddingHorizontal: 5, borderRadius: 5
    }
})

export default Orders;