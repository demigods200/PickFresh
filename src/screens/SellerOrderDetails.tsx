import { useState } from "react"
import { Image, SafeAreaView, StyleSheet, Text, View } from "react-native"
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import { Button, Spacer } from "../components/atoms"
import useOrderStore from "../store/orderStore"
import { config } from "../themes/_config"
import { ProfileScreenProps } from "../types/navigation"


const SellerOrderDetails = ({ route, navigation }: ProfileScreenProps) => {

    const { id, status } = route.params as { id: string; status: string }
    const { getOrderById, markAsPickup, markAsRead } = useOrderStore()
    const data = getOrderById(id)
    const fruitImage = { uri: data?.image }
    const defaultImage = require('../images/default.png')
    const isCompleted = data?.status === 'completed'
    const hasNotification = data?.sellerNotification

    const [showPickupModal, setShowPickupModal] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const handleMarkAsPickup = () => {
        setShowPickupModal(true)
    }

    const handleConfirmPickup = () => {
        setIsLoading(true)
        
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false)
            markAsPickup(id)
            setShowPickupModal(false)
            setShowSuccessModal(true)
        }, 1000)
    }

    const handleMarkAsRead = () => {
        markAsRead(id)
        navigation.goBack()
    }

    // Button logic based on order status and notifications
    const showMarkAsPickup = !isCompleted
    const showMarkAsRead = isCompleted && hasNotification
    const showCompleted = isCompleted && !hasNotification

    return (
        <View style={{ flex: 1, position: 'relative' }}>
            <SafeAreaView style={{ flex: 1, padding: 20 }}>
                <Image source={data?.image ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 120, height: 120, borderRadius: 10 }} />
                <Spacer />
                <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{data?.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${((data?.price || 0) / 100).toFixed(2)}`}</Text>
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`x ${data?.quantity}`}</Text>
                </View>
                <Spacer size={20} />

                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Customer Details: </Text>
                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>{data?.buyer}</Text>
                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>{data?.address}</Text>
                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Phone: 123-456-7890</Text>
                <Spacer size={5} />
                <Text style={{ fontSize: 16, textAlign: 'right' }}>{`x ${data?.quantity}`}</Text>
                <Text style={{ fontSize: 16, textAlign: 'right', fontWeight: 'bold' }}>{`Total: $${((data?.price || 0) / 100 * (data?.quantity || 0)).toFixed(2)}`}</Text>
                <Spacer />
                <View style={{ flexDirection: 'row', alignSelf: 'center' }}>
                    <Text style={{fontSize: 14, color: config.colors.background }}>Confirmation Code:</Text>
                    <Spacer horizontal size={5} />
                    <Text style={{fontSize: 14, fontWeight: 'bold' , color: config.colors.background }}>{data?.confirmationCode}</Text>
                </View>
                <Spacer size={10} />

                {/* Conditional Buttons */}
                {showMarkAsPickup && (
                    <Button 
                        title="Mark as Pickup" 
                        mode="green" 
                        onPress={handleMarkAsPickup}
                        disabled={isLoading}
                    />
                )}

                {showMarkAsRead && (
                    <Button 
                        title="Mark as Read" 
                        mode="green" 
                        onPress={handleMarkAsRead}
                    />
                )}

                {showCompleted && (
                    <Button 
                        title="Completed" 
                        mode="dark" 
                        disabled={true}
                        onPress={() => {}}
                    />
                )}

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

            {/* Pickup Confirmation Modal */}
            {showPickupModal && (
                <View 
                    style={styles.modalOverlay}
                    onTouchEnd={() => setShowPickupModal(false)}
                >
                    <View 
                        style={styles.modalContent}
                        onTouchEnd={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.modalTitle}>Confirm Pickup</Text>
                        <Text style={styles.modalSubtitle}>
                            Are you sure you want to mark this order as picked up? This will complete the order.
                        </Text>
                        
                        <View style={styles.modalButtons}>
                            <View style={{ flex: 1, marginRight: 6 }}>
                                <Button 
                                    title="Cancel" 
                                    mode="dark" 
                                    onPress={() => setShowPickupModal(false)}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 6 }}>
                                <Button 
                                    title={isLoading ? "Confirming..." : "Confirm"} 
                                    mode="green" 
                                    onPress={handleConfirmPickup}
                                    disabled={isLoading}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            )}

            {/* Success Modal */}
            {showSuccessModal && (
                <View 
                    style={styles.modalOverlay}
                    onTouchEnd={() => {
                        setShowSuccessModal(false)
                        navigation.goBack()
                    }}
                >
                    <View 
                        style={styles.modalContent}
                        onTouchEnd={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.modalTitle}>Order Completed! 🎉</Text>
                        <Text style={styles.modalSubtitle}>
                            You've successfully marked this order as picked up. The order is now completed!
                        </Text>
                        
                        <View style={styles.modalButtons}>
                            <View style={{ flex: 1 }}>
                                <Button 
                                    title="OK" 
                                    mode="green" 
                                    onPress={() => {
                                        setShowSuccessModal(false)
                                        navigation.goBack()
                                    }}
                                />
                            </View>
                        </View>
                    </View>
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 24,
        margin: 20,
        width: '85%',
        maxWidth: 350,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
        color: '#333',
    },
    modalSubtitle: {
        fontSize: 14,
        textAlign: 'center',
        color: '#666',
        marginBottom: 24,
        lineHeight: 20,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
});

export default SellerOrderDetails