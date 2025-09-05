import { useState } from "react"
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import { Button, Spacer } from "../components/atoms"
import useOrderStore from "../store/orderStore"
import { config } from "../themes/_config"
import { ProfileScreenProps } from "../types/navigation"


const OrderDetails = ({ route, navigation }: ProfileScreenProps) => {

    const { id, status } = route.params as { id: string; status: string }
    const { getOrderById, updateOrderStatus, validateConfirmationCode } = useOrderStore()
    const data = getOrderById(id)
    const fruitImage = { uri: data?.image }
    const defaultImage = require('../images/default.png')
    const isCompleted = data?.status === 'completed'
    
    const [showCodeModal, setShowCodeModal] = useState(false)
    const [confirmationCode, setConfirmationCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    



    const handleConfirmPickup = () => {
        setShowCodeModal(true)
    }

    const handleCodeSubmit = async () => {
        if (!confirmationCode.trim()) {
            Alert.alert('Error', 'Please enter the confirmation code')
            return
        }

        // Use the new validation method from store
        const isValid = validateConfirmationCode(id, confirmationCode.trim())
        
        if (!isValid) {
            Alert.alert('Error', 'Invalid confirmation code. Please enter: 123456')
            setConfirmationCode('')
            return
        }

        setIsLoading(true)
        
        // Simulate API call
        setTimeout(async () => {
            setIsLoading(false)
            
            // Update order status first
            updateOrderStatus(id, 'COMPLETE').then((res) => {
                if(res)
                    setShowSuccessModal(true)
            })
            
            // Close modal immediately
            setShowCodeModal(false)
            setConfirmationCode('')
            
            // Show success modal instead of aler
        }, 1000)
    }



    return (
        <View style={{ flex: 1, position: 'relative' }}>
            <ScrollView style={{ flex: 1, padding: 20 }}>
                <Image source={data?.image ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 120, height: 120, borderRadius: 10 }} />
                <Spacer />
                <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{data?.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${((data?.price || 0) / 100).toFixed(2)}`}</Text>
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`x ${data?.quantity}`}</Text>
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
                <Text style={{ fontSize: 16, textAlign: 'right' }}>{`x ${data?.quantity || 0}`}</Text>
                <Text style={{ fontSize: 16, textAlign: 'right', fontWeight: 'bold' }}>{`Total: $${(((data?.price || 0) / 100) * (data?.quantity || 0)).toFixed(2)}`}</Text>
                <Spacer size={30} />
                {isCompleted ? (
                    <Button title={"Completed"} mode={"dark"} disabled={isCompleted} onPress={() => { }} />
                ) : (
                    <>
                        <Button 
                            title="Confirm Pickup" 
                            mode="green" 
                            onPress={handleConfirmPickup}
                            disabled={isLoading}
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

            {/* Confirmation Code Modal */}
            {showCodeModal && (
                <View 
                    style={styles.modalOverlay}
                    onTouchEnd={() => {
                        setShowCodeModal(false)
                        setConfirmationCode('')
                    }}
                >
                    <View 
                        style={styles.modalContent}
                        onTouchEnd={(e) => e.stopPropagation()}
                    >
                        <Text style={styles.modalTitle}>Enter Confirmation Code</Text>
                        <Text style={styles.modalSubtitle}>
                            Please enter the confirmation code provided by the seller
                        </Text>
                        
                        <TextInput
                            style={styles.codeInput}
                            placeholder="Enter code: 123456"
                            value={confirmationCode}
                            onChangeText={setConfirmationCode}
                            autoCapitalize="characters"
                            maxLength={6}
                        />
                        
                        <View style={styles.modalButtons}>
                            <View style={{ flex: 1, marginRight: 6 }}>
                                <Button 
                                    title="Cancel" 
                                    mode="dark" 
                                    onPress={() => {
                                        setShowCodeModal(false)
                                        setConfirmationCode('')
                                    }}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 6 }}>
                                <Button 
                                    title={isLoading ? "Confirming..." : "Confirm"} 
                                    mode="green" 
                                    onPress={handleCodeSubmit}
                                    disabled={isLoading || !confirmationCode.trim()}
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
                        <Text style={styles.modalTitle}>Pickup Confirmed! 🎉</Text>
                        <Text style={styles.modalSubtitle}>
                            Thank you for confirming your pickup. Your order is now completed!
                        </Text>
                        
                        <View style={styles.modalButtons}>
                            <View style={{ flex: 1, marginRight: 6 }}>
                                <Button 
                                    title="Add Feedback" 
                                    mode="green" 
                                    onPress={() => {
                                        setShowSuccessModal(false)
                                        navigation.navigate('OrderFeedback')
                                    }}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 6 }}>
                                <Button 
                                    title="OK" 
                                    mode="dark" 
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
    container: {
        flex: 1,
        backgroundColor: '#2E3736',
        justifyContent: 'center',
        alignItems: 'center',
    },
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
    codeInput: {
        borderWidth: 2,
        borderColor: '#e1e1e1',
        borderRadius: 12,
        padding: 16,
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 24,
        letterSpacing: 3,
        backgroundColor: '#f8f8f8',
        color: '#333',
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
});

export default OrderDetails