import { useRef } from "react"
import { Alert, Image, ScrollView, StyleSheet, Text, View } from "react-native"
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import SwipeButton from 'rn-swipe-button'
import fruitData from '../api/mockData'
import { Button, Spacer } from "../components/atoms"
import { config } from "../themes/_config"
import { ProfileScreenProps } from "../types/navigation"


const OrderDetails = ({ route, navigation }: ProfileScreenProps) => {

    const { id, status } = route.params
    const data = fruitData.allFruits.find(item => item.name === id)
    const fruitImage = { uri: data?.image }
    const defaultImage = require('../images/default.png')
    const isCompleted = status === 'completed'
    const swipeButtonRef = useRef(null)


    const handleConfirmPickup = () => {



        Alert.alert('Confirmation Code: A9KM21', 'Show the confirmation code to seller to confirm and finish the transaction. Thank you for purchasing with PickFresh. We hope you enjoy your fresh picks!', [
            {
                text: 'Add Feedback', onPress: () => {
                    navigation.navigate('OrderFeedback')

                }
            },
        ], { cancelable: true });
    }


    return (
        <ScrollView style={{ flex: 1, padding: 20 }}>
            <Image source={data?.image ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 120, height: 120, borderRadius: 10 }} />
            <Spacer />
            <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{data?.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${( data?.price as number / 100).toFixed(2)}`}</Text>
                <Spacer horizontal size={5} />
                <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`/ ${data?.quantity} ${data?.unit} - ${data?.size}`}</Text>
            </View>
            <Spacer size={5} />
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{data?.seller}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MIcons name="calendar-clock" size={20} color={config.colors.background} />
                <Spacer horizontal size={10} />
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 16 }}>Pickup Time: </Text>
                    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>6:00 pm</Text>
                </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MIcons name="map-marker" size={20} color={config.colors.background} />
                <Spacer horizontal size={10} />
                <Text style={{ fontSize: 16 }}>{data?.address}</Text>
            </View>
            <Spacer />





            <Text style={{ fontSize: 14, textAlign: 'justify', color: config.colors.background }}>Savor the deliciously unique flavor of our handpicked blood oranges, grown with care in our family-owned orchard. These exceptional fruits are harvested from trees that have been nurtured for over 10 years, ensuring the highest quality and flavor with every season.</Text>
            <Spacer />

            <Button title="Message Seller" onPress={() => navigation.navigate('Conversation', {name: data?.seller})}/>

            <Spacer size={5} />

            <View style={{ backgroundColor: config.colors.lightGray, height: 1 }} />
            <Spacer />
            <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Reviews: 4.5 / 5.0</Text>
            <Spacer />
            {/* <FlatList data={mockComments} scrollEnabled={false} renderItem={renderComments} /> */}
            <Text style={{ fontSize: 14 }}>Pickup Experience: </Text>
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
            </View>
            <Spacer />
            <Text style={{ fontSize: 16, textAlign: 'right' }}>{`x ${data?.quantity}`}</Text>
            <Text style={{ fontSize: 16, textAlign: 'right', fontWeight: 'bold' }}>{`Total: $${(data.price * data?.quantity).toFixed(2)}`}</Text>
            <Spacer size={30} />
            {isCompleted ? <Button title={"Completed"} mode={"dark"} disabled={isCompleted} onPress={() => { }} /> : (
                <>
                <SwipeButton
                    thumbIconBackgroundColor="#82BA25"
                    railBackgroundColor="#2E3736"
                    railFillBackgroundColor="#82BA25"
                    railFillBorderColor="#82BA25"
                    railBorderColor="#8A8A8A"
                    thumbIconBorderColor="#82BA25"
                    title="Swipe to Confirm Pickup"
                    titleColor="#f2f2f2"
                    thumbIconStyles={{ borderRadius: 8 }}
                    containerStyles={styles.swipeContainer}
                    onSwipeSuccess={() => handleConfirmPickup()}
                    shouldResetAfterSuccess
                />
                <Spacer size={50} />
                </>
            )}

            {isCompleted &&
                <>
                    <Spacer size={20} />
                    <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Given Feedback </Text>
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
                    <Spacer size={100} />

                </>
            }
        </ScrollView>
    )

}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#2E3736',
        justifyContent: 'center',
        alignItems: 'center',
    },
    swipeContainer: {
        width: '100%',
        borderRadius: 12,
        height: 56, // makes it more rectangular
    },
});

export default OrderDetails