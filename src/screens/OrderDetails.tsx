import { useFocusEffect } from "@react-navigation/native"
import React, { useEffect, useState } from "react"
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons'
import { Button, Spacer } from "../components/atoms"
import productService from "../services/productService"
import userService from "../services/userService"
import useOrderStore from "../store/orderStore"
import { config } from "../themes/_config"
import { ProfileScreenProps } from "../types/navigation"


const OrderDetails = ({ route, navigation }: ProfileScreenProps) => {

    const { id, status } = route.params as { id: string; status: string }
    const { getOrderById, updateOrderStatus, validateConfirmationCode, fetchOrders } = useOrderStore()
    const data = getOrderById(id)
    
    // Refresh order data when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            console.log('🔄 OrderDetails: Screen focused, refreshing order data...');
            fetchOrders();
        }, [fetchOrders])
    );
    const defaultImage = require('../images/default.png')
    
    // Format image source for React Native - same logic as Orders.tsx
    let imageSource = defaultImage;
    if (data?.image && typeof data.image === 'string') {
        if (data.image.startsWith('http')) {
            // Remote image - use uri format
            imageSource = { uri: data.image };
        } else if (data.image.includes('\\')) {
            // Windows path - convert to web URL
            const fileName = data.image.split('\\').pop();
            imageSource = { uri: `https://pickfresh.ngrok.app/uploads/${fileName}` };
        } else if (data.image.includes('/')) {
            // Unix path - extract filename from path
            const fileName = data.image.split('/').pop();
            imageSource = { uri: `https://pickfresh.ngrok.app/uploads/${fileName}` };
        } else {
            // If it's just a filename, use it directly
            imageSource = { uri: `https://pickfresh.ngrok.app/uploads/${data.image}` };
        }
    }
    const isCompleted = data?.status === 'completed' || data?.status === 'complete'
    
    // Debug status values
    console.log('🔍 OrderDetails: Order data:', data);
    console.log('🔍 OrderDetails: Order status:', data?.status);
    console.log('🔍 OrderDetails: Is completed:', isCompleted);
    
    // Calculate price per item to fix the pricing logic
    const pricePerItem = data?.price && data?.quantity && data.quantity > 0 
        ? data.price / data.quantity 
        : 0
    
    const [showCodeModal, setShowCodeModal] = useState(false)
    const [confirmationCode, setConfirmationCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [sellerName, setSellerName] = useState<string>('Loading...')
    const [feedbackData, setFeedbackData] = useState<any>(null)
    const [isLoadingFeedback, setIsLoadingFeedback] = useState(true)
    
    // Fetch seller name when order data loads
    useEffect(() => {
        const fetchSellerName = async () => {
            if (data?.seller) {
                try {
                    const name = await userService.getSellerDisplayName(data.seller);
                    setSellerName(name);
                } catch (error) {
                    console.error('Error fetching seller name:', error);
                    setSellerName('Unknown Seller');
                }
            }
        };

        fetchSellerName();
    }, [data?.seller]);

    // Fetch product feedback when order data loads
    useEffect(() => {
        const fetchProductFeedback = async () => {
            // Get product ID from the order data structure
            const productId = data?.originalOrder?.items?.[0]?.product?.id;
            console.log('Order data:', data);
            console.log('Product ID:', productId);
            
            if (productId) {
                try {
                    setIsLoadingFeedback(true);
                    const feedback = await productService.getProductFeedbacks(productId);
                    console.log('Feedback data:', feedback);
                    setFeedbackData(feedback);
                } catch (error) {
                    console.error('Error fetching product feedback:', error);
                    setFeedbackData(null);
                } finally {
                    setIsLoadingFeedback(false);
                }
            } else {
                console.log('No product ID found in order data');
                setIsLoadingFeedback(false);
            }
        };

        fetchProductFeedback();
    }, [data?.originalOrder?.items?.[0]?.product?.id]);

    // Helper function to render stars based on rating
    const renderStars = (rating: number) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        
        for (let i = 0; i < fullStars; i++) {
            stars.push(<MIcons key={i} name='star' size={15} color='orange' />);
        }
        
        if (hasHalfStar) {
            stars.push(<MIcons key="half" name='star-half-full' size={15} color='orange' />);
        }
        
        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<MIcons key={`empty-${i}`} name='star-outline' size={15} color='orange' />);
        }
        
        return stars;
    };

    const calculateAverageFeedback = (feedbackData: any) => {
        let pickupExperience = 0
        let freshness = 0
        let flavor = 0
        for(let i = 0; i < feedbackData.length; i++) {
            pickupExperience += feedbackData[i].pickupExperience
            freshness += feedbackData[i].freshness
            flavor += feedbackData[i].flavor
        }
        return {
            pickupExperience: pickupExperience / feedbackData.length,
            freshness: freshness / feedbackData.length,
            flavor: flavor / feedbackData.length
        }
    }

    const formatrRating = (value: any) => {
        const numValue = parseFloat(value)
        return numValue.toFixed(1)
    }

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
                <Image source={imageSource} resizeMode="cover" style={{ width: 120, height: 120, borderRadius: 10 }} />
                <Spacer />
                <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{data?.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${(pricePerItem / 100).toFixed(2)}`}</Text>
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`x ${data?.quantity}`}</Text>
                </View>
                <Spacer size={5} />
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{sellerName}</Text>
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

                <Button title="Message Seller" onPress={() => navigation.navigate('Conversation', {name: sellerName})}/>

                <Spacer size={5} />

                <View style={{ backgroundColor: config.colors.lightGray, height: 1 }} />
                <Spacer />
                {isLoadingFeedback ? (
                    <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Loading reviews...</Text>
                ) : feedbackData ? (
                    <>
                        <Text style={{ fontSize: 14, fontWeight: 'bold' }}>
                            Reviews: {((calculateAverageFeedback(feedbackData).pickupExperience + calculateAverageFeedback(feedbackData).freshness + calculateAverageFeedback(feedbackData).flavor) / 3).toFixed(1)} / 5.0
                        </Text>
                        <Spacer />
                        <Text style={{ fontSize: 14 }}>Pickup Experience: </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {renderStars(calculateAverageFeedback(feedbackData).pickupExperience)}
                            <Spacer horizontal size={5} />
                            <Text style={{ fontSize: 14 }}>{formatrRating(calculateAverageFeedback(feedbackData).pickupExperience)}</Text>
                        </View>
                        <Spacer size={5} />
                        <Text style={{ fontSize: 14 }}>Freshness: </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {renderStars(calculateAverageFeedback(feedbackData).freshness)}
                            <Spacer horizontal size={5} />
                            <Text style={{ fontSize: 14 }}>{formatrRating(calculateAverageFeedback(feedbackData).freshness)}</Text>
                        </View>
                        <Spacer size={5} />
                        <Text style={{ fontSize: 14 }}>Flavor: </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {renderStars(calculateAverageFeedback(feedbackData).flavor)}
                            <Spacer horizontal size={5} />
                            <Text style={{ fontSize: 14 }}>{formatrRating(calculateAverageFeedback(feedbackData).flavor)}</Text>
                        </View>
                        {feedbackData.comment && (
                            <>
                                <Spacer size={5} />
                                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Comment: </Text>
                                <Text style={{ fontSize: 14, fontStyle: 'italic' }}>"{feedbackData.comment}"</Text>
                            </>
                        )}
                    </>
                ) : (
                    <Text style={{ fontSize: 14, fontWeight: 'bold' }}>No reviews available</Text>
                )}
                <Spacer />
                <Text style={{ fontSize: 16, textAlign: 'right' }}>{`x ${data?.quantity || 0}`}</Text>
                <Text style={{ fontSize: 16, textAlign: 'right', fontWeight: 'bold' }}>{`Total: $${((pricePerItem / 100) * (data?.quantity || 0)).toFixed(2)}`}</Text>
                <Spacer size={30} />
                {isCompleted ? (
                    <Button title={"Pickup Confirmed"} mode={"dark"} disabled={isCompleted} onPress={() => { }} />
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

                {isCompleted && (
                    <>
                        <Spacer size={20} />
                        <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Given Feedback </Text>
                        <Spacer size={5} />
                        {isLoadingFeedback ? (
                            <Text style={{ fontSize: 14 }}>Loading your feedback...</Text>
                        ) : feedbackData ? (
                            <>
                                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Pickup Experience: </Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {renderStars(calculateAverageFeedback(feedbackData).pickupExperience)}
                                    <Spacer horizontal size={5} />
                                    <Text style={{ fontSize: 14 }}>{formatrRating(calculateAverageFeedback(feedbackData).pickupExperience)}</Text>
                                </View>
                                <Spacer size={5} />
                                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Freshness: </Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {renderStars(calculateAverageFeedback(feedbackData).freshness)}
                                    <Spacer horizontal size={5} />
                                    <Text style={{ fontSize: 14 }}>{formatrRating(calculateAverageFeedback(feedbackData).freshness)}</Text>
                                </View>
                                <Spacer size={5} />
                                <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Flavor: </Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {renderStars(calculateAverageFeedback(feedbackData).flavor)}
                                    <Spacer horizontal size={5} />
                                    <Text style={{ fontSize: 14 }}>{formatrRating(calculateAverageFeedback(feedbackData).flavor)}</Text>
                                </View>
                                {feedbackData.comment && (
                                    <>
                                        <Spacer size={5} />
                                        <Text style={{ fontSize: 14, fontWeight: 'bold' }}>Your Comment: </Text>
                                        <Text style={{ fontSize: 14, fontStyle: 'italic' }}>"{feedbackData.comment}"</Text>
                                    </>
                                )}
                            </>
                        ) : (
                            <Text style={{ fontSize: 14 }}>No feedback given yet</Text>
                        )}
                        <Spacer size={100} />
                    </>
                )}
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
                        navigation.navigate('Orders')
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
                                        const productId = data?.originalOrder?.items?.[0]?.product?.id;
                                        navigation.navigate('OrderFeedback', { 
                                            productId: productId,
                                            orderId: id 
                                        })
                                    }}
                                />
                            </View>
                            <View style={{ flex: 1, marginLeft: 6 }}>
                                <Button 
                                    title="OK" 
                                    mode="dark" 
                                    onPress={() => {
                                        setShowSuccessModal(false)
                                        navigation.navigate('Orders')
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