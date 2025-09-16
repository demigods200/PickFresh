import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Spacer } from "../components/atoms";
import productService from "../services/productService";
import useOrderStore from "../store/orderStore";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";


const feedbackSteps = [
    { key: 'pickupExperience', title: 'Pickup Experience' },
    { key: 'productFreshness', title: 'Product Freshness' },
    { key: 'fruitFlavour', title: 'Fruit Flavour' },
    { key: 'ripenessSatisfaction', title: 'Ripeness Satisfaction' },
    { key: 'finalQuestions', title: 'Final Feedback' }
];

const options = ['Yes', 'Somewhat', 'No'];

const OrderFeedback = ({ route, navigation }: ProfileScreenProps) => {
    // Get productId from route params or order store
    const { productId, orderId } = route.params || {};
    const { getOrderById } = useOrderStore();
    
    console.log("=======================")
    console.log("productId", productId);
    console.log("orderId", orderId);
    console.log("=======================")
    // Get order data to extract productId if not provided
    const orderData = orderId ? getOrderById(orderId) : null;
    const finalProductId = productId || orderData?.originalOrder?.items?.[0]?.product?.id;

    const [step, setStep] = useState(0);
    const [pickupExperience, setPickupExperience] = useState(0);
    const [fruitFreshness, setFruitFreshness] = useState(0);
    const [flavor, setFlavor] = useState(0);
    const [ripenessSatisfaction, setRipenessSatisfaction] = useState(0);
    const [checkboxAnswers, setCheckboxAnswers] = useState<{
        metExpectations: string | null;
        buyAgain: string | null;
    }>({
        metExpectations: null,
        buyAgain: null
    });
    const [additionalComment, setAdditionalComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!finalProductId) {
            Alert.alert('Error', 'Product information not found. Please try again.');
            return;
        }

        setIsSubmitting(true);
        try {
            console.log('Submit feedback:', { 
                productId: finalProductId,
                pickupExperience, 
                fruitFreshness, 
                flavor, 
                ripenessSatisfaction,
                checkboxAnswers, 
                additionalComment 
            });
            
            const res = await productService.createFeedback({
                productId: finalProductId,
                pickupExperience: pickupExperience,
                freshness: fruitFreshness,
                flavor: flavor,
                // ripenessSatisfaction: ripenessSatisfaction, // Remove if not supported by backend
                comment: additionalComment
            });

            if (res) {


                Alert.alert(
                    "Feedback Submitted", 
                    "Thank you for your feedback! It helps us improve our service.", 
                    [{ text: "View my Orders", onPress: () => navigation.navigate('Orders') }]
                );
            } else {
                Alert.alert('Error', 'Failed to submit feedback. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting feedback:', error);
            Alert.alert('Error', 'Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }


    const currentStep = feedbackSteps[step];

    const setRating = (value: number) => {
        switch (currentStep.key) {
            case 'pickupExperience':
                setPickupExperience(value);
                break;
            case 'productFreshness':
                setFruitFreshness(value);
                break;
            case 'fruitFlavour':
                setFlavor(value);
                break;
            case 'ripenessSatisfaction':
                setRipenessSatisfaction(value);
                break;
            default:
                break;
        }
    };

    const getCurrentRating = () => {
        switch (currentStep.key) {
            case 'pickupExperience':
                return pickupExperience;
            case 'productFreshness':
                return fruitFreshness;
            case 'fruitFlavour':
                return flavor;
            case 'ripenessSatisfaction':
                return ripenessSatisfaction;
            default:
                return 0;
        }
    };

    const renderStars = () => {
        const currentRating = getCurrentRating();
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                    <MIcons
                        name={i <= currentRating ? 'star' : 'star-outline'}
                        size={32}
                        color="#f1c40f"
                    />
                </TouchableOpacity>
            );
        }
        return <View style={styles.starRow}>{stars}</View>;
    };

    const renderProgressIndicator = () => (
        <View style={styles.progressContainer}>
            <Text style={styles.progressText}>Step {step + 1} of {feedbackSteps.length}</Text>
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((step + 1) / feedbackSteps.length) * 100}%` }]} />
            </View>
        </View>
    );

    const renderFinalStep = () => (
        <View style={{ width: '100%', alignItems: 'center' }}>
            <Text style={styles.questionText}>Did the fruit meet your expectations?</Text>
            <View style={styles.optionRow}>
                {options.map(option => (
                    <TouchableOpacity
                        key={option}
                        style={[
                            styles.optionButton,
                            checkboxAnswers.metExpectations === option && styles.optionSelected
                        ]}
                        onPress={() =>
                            setCheckboxAnswers(prev => ({ ...prev, metExpectations: option }))
                        }
                    >
                        <Text>{option}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.questionText}>Would you buy the fruit again?</Text>
            <View style={styles.optionRow}>
                {options.map(option => (
                    <TouchableOpacity
                        key={option}
                        style={[
                            styles.optionButton,
                            checkboxAnswers.buyAgain === option && styles.optionSelected
                        ]}
                        onPress={() =>
                            setCheckboxAnswers(prev => ({ ...prev, buyAgain: option }))
                        }
                    >
                        <Text>{option}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={[styles.questionText, { marginTop: 20 }]}>Anything else you'd like to share?</Text>
            <TextInput
                style={styles.input}
                multiline
                value={additionalComment}
                onChangeText={setAdditionalComment}
                placeholder="Your feedback..."
            />
        </View>
    );

    const goToNext = () => {
        if (step < feedbackSteps.length - 1) {
            setStep(step + 1);
        } else {
            handleSubmit();
        }
    };

    const canProceed = () => {
        if (currentStep.key === 'finalQuestions') {
            return true; // Final step doesn't require rating
        }
        return getCurrentRating() > 0;
    };

    return (
        <SafeAreaView style={{ flex: 1, alignItems: 'center', padding: 20 }}>
            {renderProgressIndicator()}
            <Spacer size={20} />
            
            <Text style={styles.title}>{currentStep.title}</Text>
            <Spacer size={10} />
            
            {currentStep.key !== 'finalQuestions' ? (
                <>
                    <Text style={styles.subtitle}>Rate your experience (1-5 stars)</Text>
                    <Spacer size={20} />
                    {renderStars()}
                </>
            ) : (
                renderFinalStep()
            )}

            <View style={styles.buttonRow}>
                <TouchableOpacity 
                    style={styles.skipButton} 
                    onPress={goToNext}
                    disabled={isSubmitting}
                >
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[
                        styles.button, 
                        (!canProceed() || isSubmitting) && styles.buttonDisabled
                    ]} 
                    onPress={goToNext}
                    disabled={!canProceed() || isSubmitting}
                >
                    <Text style={styles.buttonText}>
                        {isSubmitting ? 'Submitting...' : 
                         step === feedbackSteps.length - 1 ? 'Submit' : 'Continue'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    title: {
        fontSize: 24,
        marginBottom: 8,
        fontWeight: 'bold',
        textAlign: 'center',
        color: config.colors.background,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 10,
    },
    progressContainer: {
        width: '100%',
        marginBottom: 20,
    },
    progressText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 8,
    },
    progressBar: {
        height: 4,
        backgroundColor: '#e0e0e0',
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: config.colors.background,
        borderRadius: 2,
    },
    starRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    input: {
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
        textAlignVertical: 'top',
        height: 100,
        marginBottom: 20,
        width: '100%',
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 20
    },
    button: {
        backgroundColor: config.colors.background,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        minWidth: 100,
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
        textAlign: 'center',
    },
    skipButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    skipText: {
        color: '#888',
        fontWeight: '600',
        fontSize: 16,
    },
    questionText: {
        fontSize: 16,
        marginVertical: 12,
    },
    optionRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10,
    },
    optionButton: {
        borderWidth: 1,
        borderColor: '#ccc',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
    },
    optionSelected: {
        backgroundColor: '#e0f2f1',
        borderColor: '#26a69a',
    }
});


export default OrderFeedback;