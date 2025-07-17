import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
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

const OrderFeedback = ({ navigation }: ProfileScreenProps) => {

    const [step, setStep] = useState(0);
    const [ratings, setRatings] = useState({});
    const [checkboxAnswers, setCheckboxAnswers] = useState({
        metExpectations: null,
        buyAgain: null
    });


    const [additionalComment, setAdditionalComment] = useState('');

    const currentStep = feedbackSteps[step];

    const setRating = (value) => {
        setRatings(prev => ({ ...prev, [currentStep.key]: value }));
    };

    const renderStars = () => {
        const currentRating = ratings[currentStep.key] || 0;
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
            Alert.alert("Feedback Submitted", "Thank you for your feedback!", [{ text: "OK", onPress: () => navigation.goBack() }]);
            console.log("Submit feedback:", { ratings, checkboxAnswers, additionalComment });
            // handle actual submission here
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, alignItems: 'center', padding: 20 }}>
            <Text style={styles.title}>{currentStep.title}</Text>

            {currentStep.key !== 'finalQuestions' ? renderStars() : renderFinalStep()}

            <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.skipButton} onPress={goToNext}>
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.button} onPress={goToNext}>
                    <Text style={styles.buttonText}>
                        {step === feedbackSteps.length - 1 ? 'Submit' : 'Continue'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    title: {
        fontSize: 20,
        marginBottom: 16,
        fontWeight: 'bold',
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
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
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