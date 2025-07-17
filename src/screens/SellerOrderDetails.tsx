import { Alert, Image, SafeAreaView, Text, View } from "react-native"
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import fruitData from '../api/mockData'
import { Button, Spacer } from "../components/atoms"
import { config } from "../themes/_config"
import { ProfileScreenProps } from "../types/navigation"


const SellerOrderDetails = ({ route, navigation }: ProfileScreenProps) => {

    const { id, status } = route.params
    const data = fruitData.allFruits.find(item => item.name === id)
    const fruitImage = { uri: data?.image }
    const defaultImage = require('../images/default.png')
    const isCompleted = status === 'completed'


    const handleConfirmPickup = () => {
        Alert.alert('Order Marked as Picked Up!', 'You’ve marked the item as picked up. Please remind the customer to confirm the pickup on their app to complete the order.', [
            { text: 'OK', onPress: () => navigation.goBack() },
        ], { cancelable: true });
    }


    return (
        <SafeAreaView style={{ flex: 1, padding: 20 }}>
            <Image source={data?.image ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 120, height: 120, borderRadius: 10 }} />
            <Spacer />
            <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{data?.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${( data?.price as number / 100).toFixed(2)}`}</Text>
                <Spacer horizontal size={5} />
                <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`/ ${data?.quantity} ${data?.unit} - ${data?.size}`}</Text>
            </View>
            <Spacer size={20} />

            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Customer Details: </Text>
            <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Jesicca Moore</Text>
            <Text style={{ fontSize: 14, fontWeight: 'bold' }}>{data?.address}</Text>
            <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Phone: 123-456-7890</Text>
            <Spacer size={5} />
            <Text style={{ fontSize: 16, textAlign: 'right' }}>{`x ${data?.quantity}`}</Text>
            <Text style={{ fontSize: 16, textAlign: 'right', fontWeight: 'bold' }}>{`Total: $${(data.price * data?.quantity).toFixed(2)}`}</Text>
            <Spacer />
            <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
                <Text style={{fontSize: 14, color: config.colors.background }}>Product Code:</Text>
                <Spacer horizontal size={5} />
                <Text style={{fontSize: 14, fontWeight: 'bold' , color: config.colors.background }}>A9K2M1</Text>
            </View>
            <Spacer size={10} />
            <Button title={isCompleted ? "Completed" : "Mark as Picked Up"} mode={isCompleted ? "dark" : 'green'} disabled={isCompleted} onPress={handleConfirmPickup} />
            {isCompleted &&
                <>
                    <Spacer size={20} />
                    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Customer Feedback </Text>
                    <Spacer size={5} />
                    <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Pickup Experience: </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <Spacer horizontal size={5} />
                        <Text style={{ fontSize: 14 }}>4.6</Text>
                    </View>
                    <Spacer size={5} />
                    <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Freshness: </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <Spacer horizontal size={5} />
                        <Text style={{ fontSize: 14 }}>3.5</Text>
                    </View>
                    <Spacer size={5} />
                    <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Flavor: </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <MIcons name='star' size={15} color='orange' />
                        <Spacer horizontal size={5} />
                        <Text style={{ fontSize: 14 }}>5</Text>
                    </View>

                </>
            }
        </SafeAreaView>
    )

}

export default SellerOrderDetails