import { useMutation, useQuery } from "@apollo/client";
import { initPaymentSheet, presentPaymentSheet } from "@stripe/stripe-react-native";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import stripe from "../api/gaphql/mutations/stripe";
// Removed mock data import - using real backend data
import { useFocusEffect } from "@react-navigation/native";
import { StackScreenProps } from "@react-navigation/stack";
import products from "../api/gaphql/queries/products";
import { Button, Spacer } from "../components/atoms";
import functions from "../functions";
import { CreateOrderInput } from "../services/orderService";
import useOrderStore from "../store/orderStore";
import { config } from "../themes/_config";
import { getUserId } from "../utils/userStorage";


type ItemCounterProps = {
    quantity: number;
    onIncrease: () => void;
    onDecrease: () => void;
};

type PayScreenRouteParams = {
    productId: string;
    sellerId: string;
    name: string;
    variety: string;
    price: number;
    quantity: number;
    unit: string;
    stocks: number;
    size: string;
    image: string;
    pickupSchedule: {
        date: string;
        endTime: string;
        startTime: string;
        repeat: string;
        __typename: string;
    };
};

type PayScreenProps = StackScreenProps<any, 'PayScreen'>;

const PayScreen = ({ route, navigation }: PayScreenProps) => {

    if (!route.params) {
        return null; // Or show an error message
    }

    const params = route.params as PayScreenRouteParams;
    const { productId, sellerId, name, variety, price, quantity, unit, stocks, size, image, pickupSchedule } = params;

    console.log("productId", productId)
    // Removed mock data dependency - using real route params
    const [itemCount, setItemCount] = useState(1);
    const [totalAmount, setTotalAmount] = useState<number>(price);
    const [isPaymentSheetLoading, setIsPaymentsheetLoading] = useState(false);
    const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
    
    // Dynamic stock state - starts with route param, updates from backend
    const [currentStocks, setCurrentStocks] = useState<number>(stocks);
    
    // Order store for creating orders after payment
    const { createOrder } = useOrderStore();

    const fruitImage = { uri: functions.convertToUrl(image) }
    const defaultImage = require('../images/default.png')
    
    // Get the current user ID from MMKV storage
    const currentUserId = getUserId();

     const pickupdate = pickupSchedule?.date && pickupSchedule.repeat ? `${functions.getPickupWeekdays(pickupSchedule?.repeat as string, pickupSchedule?.date as string)} - ` : '';

    const [createPaymentIntent] = useMutation(stripe.CREATE_PAYMENT_INTENT);
    
    // Query to fetch updated product stock
    const { data: productData, refetch: refetchProduct } = useQuery(products.GET_PRODUCT, {
        variables: { id: productId },
        skip: !productId, // Skip query if no productId
        fetchPolicy: 'cache-and-network', // Always try to get fresh data
    });



    const setupPaymentIntent = async (): Promise<boolean> => {
        // Check authentication before proceeding
        if (!currentUserId) {
            console.error('User not authenticated');
            Alert.alert('Authentication Error', 'Please log in again to continue.');
            return false;
        }
        

        try {
            // Ensure totalAmount is an integer, not a string with decimals
            if (!Number.isInteger(totalAmount)) {
                console.error('Total amount is not an integer:', totalAmount);
                return false;
            }
            
            const response = await createPaymentIntent({
                variables: {
                    amount: totalAmount, // Use totalAmount directly (already in cents)
                    currency: 'USD', // Example currency
                    sellerId: currentUserId || ''
                },
            })

            const clientSecret = response.data.createPaymentIntent
            console.log("clientSecret", clientSecret)
            console.log("currentUserId", currentUserId)

            if (!clientSecret) {
                console.error('No client secret returned');
                return false;
            }

            const { error } = await initPaymentSheet({
                merchantDisplayName: 'PickFresh',
                paymentIntentClientSecret: clientSecret,
                googlePay: {
                    testEnv: true,
                    merchantCountryCode: 'US',
                    currencyCode: 'USD',
                },
                applePay: {
                    merchantCountryCode: 'US'
                }
            })

            if (error) {
                console.error('Payment sheet initialization error:', error);
                return false;
            } else {
                return true
            }

        } catch (error) {
            console.error('Error creating payment intent:', error);
            return false
        }
    }


    useEffect(() => {
        const totalPrice = (price as number) * itemCount;
        setTotalAmount(totalPrice);
    }, [itemCount]);

    // Update stock when product data changes
    useEffect(() => {
        if (productData?.product?.quantity !== undefined) {
            console.log('📦 Updating stock from backend:', productData.product.quantity);
            setCurrentStocks(productData.product.quantity);
            
            // If stock becomes 0, reset item count to 0
            if (productData.product.quantity === 0 && itemCount > 0) {
                setItemCount(0);
            }
        }
    }, [productData, itemCount]);

    // Refetch product data when screen gains focus
    useFocusEffect(
        React.useCallback(() => {
            console.log('🔄 PayScreen focused - refetching product stock');
            if (productId) {
                refetchProduct();
            }
        }, [productId, refetchProduct])
    );


    const handlePay = async () => {
        setIsPaymentsheetLoading(true)
        const success = await setupPaymentIntent();

        if (!success) {
            setIsPaymentsheetLoading(false)
            return
        } else {
            setIsPaymentsheetLoading(false)
        }

        const { error } = await presentPaymentSheet();
        if (error) {
            if (error.code === 'Canceled') {
                console.log('User cancelled the payment sheet');
                return;
            }
            console.error('Error presenting payment sheet:', error);
        } else {
            // Create order after successful payment
            try {
                const orderData: CreateOrderInput = {
                    items: [{
                        productId: productId, // Use actual product ID from route params
                        quantity: itemCount // Use actual quantity selected by user
                    }],
                    sellerId: sellerId // Use seller ID from route params
                };
                
                console.log('📦 Creating order with data:', {
                    productId,
                    sellerId,
                    quantity: itemCount,
                    totalAmount
                });
                

                const orderCreated = await createOrder(orderData);
                console.log('✅ Order creation result:', orderCreated);
                
                // Force refresh orders after creation
                console.log('🔄 Refreshing orders after creation...');
                // Add a small delay to ensure backend has processed the order
                setTimeout(() => {
                    console.log('⏰ Delayed refresh triggered');
                }, 2000);
                
                if (orderCreated) {
                    setIsSuccessModalVisible(true);
                } else {
                    Alert.alert(
                        'Payment Successful, Order Issue',
                        'Payment was successful but there was an issue creating your order. Please contact support.',
                        [
                            { text: "OK", onPress: () => navigation.popToTop() },
                        ]
                    );
                }
            } catch (orderError) {
                console.error('❌ Error creating order after payment:', orderError);
                console.error('❌ Order error details:', JSON.stringify(orderError, null, 2));
                
                // Log specific error information
                if (orderError && typeof orderError === 'object') {
                    if ('message' in orderError) {
                        console.error('🚨 Error message:', orderError.message);
                    }
                    if ('graphQLErrors' in orderError) {
                        console.error('🚨 GraphQL errors:', orderError.graphQLErrors);
                    }
                    if ('networkError' in orderError) {
                        console.error('🌐 Network error:', orderError.networkError);
                    }
                }
                
                Alert.alert(
                    'Payment Successful, Order Issue',
                    'Payment was successful but there was an issue creating your order. Please contact support.',
                    [
                        { text: "OK", onPress: () => navigation.popToTop() },
                    ]
                );
            }
        }
    }

    const ItemCounter = ({ quantity, onIncrease, onDecrease }: ItemCounterProps) => {
        return (
            <View style={styles.container}>
                <TouchableOpacity
                    onPress={onDecrease}
                    disabled={quantity <= 1}
                    style={[styles.button, quantity <= 1 && styles.disabledButton]}
                >
                    <Text style={styles.buttonText}>−</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>{quantity}</Text>

                <TouchableOpacity onPress={onIncrease} style={[styles.button, currentStocks <= itemCount && styles.disabledButton]} disabled={currentStocks <= itemCount}>
                    <Text style={styles.buttonText}>+</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={{ flex: 1 }}>
            <ScrollView style={{ flex: 1, backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 15, }}>
                <View style={{ alignItems: 'center', }}>
                    <Image source={image ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 180, height: 180, borderRadius: 10 }} />
                    <Spacer />
                    <View style={{ alignItems: 'center' }}>
                        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{name}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${((price as number) / 100).toFixed(2)}`}</Text>
                            <Spacer horizontal size={5} />
                            <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`/ ${quantity} ${unit} - ${size}`}</Text>
                        </View>
                        <Text style={{ fontSize: 12 }}>Seller Name</Text>
                        <Text style={{ fontSize: 12 }}>Pickup Location</Text>
                        <Spacer size={5} />
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: 12, fontWeight: 'bold' }}>{pickupdate} </Text>
                            <Text style={{ fontSize: 12 }}>{`${moment(pickupSchedule.startTime, 'HH:mm:ss').format('h:mm A')} - ${moment(pickupSchedule.endTime, 'HH:mm:ss').format('h:mm A')}`}</Text>
                        </View>
                        <Spacer size={5} />
                        <Text style={{ fontSize: 12 }}>{`Stocks left: ${currentStocks}`}</Text>
                    </View>
                    <Spacer size={25} />
                    <ItemCounter
                        quantity={itemCount}
                        onIncrease={() => setItemCount(itemCount + 1)}
                        onDecrease={() => setItemCount(itemCount - 1)}
                    />
                    <Spacer size={25} />
                    <Text style={{ fontSize: 16 }}>{`Amount to pay: $${(((price as number) / 100) * itemCount).toFixed(2)}`}</Text>
                    <Spacer size={50} />
                </View>
                <Button disabled={isPaymentSheetLoading} loading={isPaymentSheetLoading} title="Pay" mode='green' onPress={() => void handlePay()} />
            </ScrollView>

            <Modal
                visible={isSuccessModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setIsSuccessModalVisible(false)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Congratulations</Text>
                        <Spacer size={10} />
                        <Text style={styles.modalMessage}>
                            You have confirmed the pickup. Your order has been scheduled successfully.
                        </Text>
                        <Spacer size={20} />
                        <Button
                            title="View My Orders"
                            mode='green'
                            onPress={() => {
                                setIsSuccessModalVisible(false);
                                navigation.navigate('ProfileStack', { screen: 'Orders' });
                            }}
                        />
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#ccc',
    },
    button: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#f2f2f2',
    },
    disabledButton: {
        opacity: 0.4,
    },
    buttonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    quantity: {
        width: 40,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalCard: {
        width: '100%',
        borderRadius: 12,
        backgroundColor: 'white',
        padding: 20,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: config.colors.background,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: 14,
        color: '#333',
        textAlign: 'center',
    },
});


export default PayScreen;