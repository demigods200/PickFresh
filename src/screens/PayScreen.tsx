import { useMutation } from "@apollo/client";
import { initPaymentSheet, presentPaymentSheet } from "@stripe/stripe-react-native";
import moment from "moment";
import { useEffect, useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import stripe from "../api/gaphql/mutations/stripe";
import fruitData from '../api/mockData';
import { Button, Spacer } from "../components/atoms";
import functions from "../functions";
import { config } from "../themes/_config";
import { DiscoverScreenProps } from "../types/navigation";


type ItemCounterProps = {
    quantity: number;
    onIncrease: () => void;
    onDecrease: () => void;
};

const PayScreen = ({ route, navigation }: DiscoverScreenProps) => {

    const { name, variety, price, quantity, unit, stocks, size, image, pickupSchedule } = route.params
    const data = fruitData.allFruits.find(item => item.name === 'Orange')
    const [itemCount, setItemCount] = useState(1);
    const [totalAmount, setTotalAmount] = useState<number>(price);
    const [isPaymentSheetLoading, setIsPaymentsheetLoading] = useState(false);

    const fruitImage = { uri: functions.convertToUrl(image) }
    const defaultImage = require('../images/default.png')
    const sampleSellerId = '2f28654a-fa47-40cb-92a7-4b4807052191'

     const pickupdate = pickupSchedule?.date && pickupSchedule.repeat ? `${functions.getPickupWeekdays(pickupSchedule?.repeat as string, pickupSchedule?.date as string)} - ` : '';

    const [createPaymentIntent] = useMutation(stripe.CREATE_PAYMENT_INTENT)



    const setupPaymentIntent = async (): Promise<boolean> => {
        console.log('HEREEEEE!!!', totalAmount)
        try {
            console.log('TRYY')
            const response = await createPaymentIntent({
                variables: {
                    amount: totalAmount, // Example amount
                    currency: 'USD', // Example currency
                    sellerId: sampleSellerId
                },
            })

            const clientSecret = response.data.createPaymentIntent
            console.log('Payment Intent Created:', response.data.createPaymentIntent);


            if (!clientSecret) {
                console.log('No client secret returned from payment intent creation');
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
                console.error('Error initializing payment sheet:', error);
                return false;
            } else {
                console.log('Payment sheet initialized successfully');
                return true
            }

        } catch (error) {
            console.error('Error creating payment intent:', error);
            return false
        }
    }


    useEffect(() => {
        const totalPrice = price as number * itemCount;
        console.log(totalPrice, 'totalPrice')
        setTotalAmount(totalPrice);
    }, [itemCount])


    const handlePay = async () => {
        console.log('Handle Pay called: ', totalAmount);
        setIsPaymentsheetLoading(true)
        const success = await setupPaymentIntent();

        console.log('Payment sheet setup success:', success);

        if (!success) {
            console.warn('Payment sheet not ready');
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
            console.log('Payment successful');

            Alert.alert(
                "🍓 Order Confirmed!",
                "Your payment went through and your fruit is on the move! 🛒\n\nDon't forget to rate your experience—your feedback helps us keep PickFresh as fresh as your bananas (and soon, your bacon). 🥓🥬🐔",
                [
                    { text: "Rate Now", onPress: () => navigation.navigate('RateExperience') },
                    { text: "Later", onPress: () => navigation.popToTop() },
                ]
            );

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

                <TouchableOpacity onPress={onIncrease} style={[styles.button, quantity >= stocks && styles.disabledButton]} disabled={quantity >= stocks}>
                    <Text style={styles.buttonText}>+</Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: 'white', paddingVertical: 20, paddingHorizontal: 15, }}>
            <View style={{ alignItems: 'center', }}>
                <Image source={image ? fruitImage : defaultImage} resizeMode="cover" style={{ width: 180, height: 180, borderRadius: 10 }} />
                <Spacer />
                <View style={{ alignItems: 'center' }}>
                    <Text style={{ fontSize: 20, fontWeight: 'bold' }}>{name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
                        <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.background }}>{`$${(price as number / 100).toFixed(2)}`}</Text>
                        <Spacer horizontal size={5} />
                        <Text style={{ fontSize: 12, bottom: 2, color: config.colors.darkGray }}>{`/ ${quantity} ${unit} - ${size}`}</Text>
                    </View>
                    <Text style={{ fontSize: 12 }}>{data?.seller}</Text>
                    <Text style={{ fontSize: 12 }}>{data?.address}</Text>
                    <Spacer size={5} />
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 12, fontWeight: 'bold' }}>{pickupdate} </Text>
                        <Text style={{ fontSize: 12 }}>{`${moment(pickupSchedule.startTime, 'HH:mm:ss').format('h:mm A')} - ${moment(pickupSchedule.endTime, 'HH:mm:ss').format('h:mm A')}`}</Text>
                    </View>
                    <Spacer size={5} />
                    <Text style={{ fontSize: 12 }}>{`Stocks left: ${stocks}`}</Text>
                </View>
                <Spacer size={25} />
                <ItemCounter
                    quantity={itemCount}
                    onIncrease={() => setItemCount(itemCount + 1)}
                    onDecrease={() => setItemCount(itemCount - 1)}
                />
                <Spacer size={25} />
                <Text style={{ fontSize: 16 }}>{`Amount to pay: $${((price as number / 100) * itemCount).toFixed(2)}`}</Text>

                <Spacer size={50} />
            </View>
            <Button disabled={isPaymentSheetLoading} loading={isPaymentSheetLoading} title="Pay" mode='green' onPress={() => void handlePay()} />
        </ScrollView>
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
});


export default PayScreen;