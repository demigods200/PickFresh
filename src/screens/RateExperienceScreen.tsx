import { useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import productService from "../services/productService";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

type RateExperienceRouteParams = {
    sellerId: string;
    productId: string;
};

type RateExperienceScreenProps = ProfileScreenProps & {
    route: {
        params: RateExperienceRouteParams;
    };
};

const RateExperienceScreen = ({ navigation, route }: RateExperienceScreenProps) => {

    const [pickupExperience, setPickupExperience] = useState(0);
    const [freshness, setFreshness] = useState(0);
    const [flavor, setFlavor] = useState(0);
    const [comment, setComment] = useState('');

    const renderStars = (currentRating: number, onRatingChange: (rating: number) => void) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <TouchableOpacity key={i} onPress={() => onRatingChange(i)}>
                    <MIcons
                        name={i <= currentRating ? 'star' : 'star-outline'}
                        size={28}
                        color="#f1c40f"
                    />
                </TouchableOpacity>
            );
        }
        return stars;
    };

    const handleSubmit = async () => {
        try {
            const { sellerId, productId } = route.params;
            
            console.log('Submitting feedback:', {
                productId,
                pickupExperience,
                freshness,
                flavor,
                comment
            });

            const res = await productService.createFeedback({
                productId,
                pickupExperience,
                freshness,
                flavor,
                comment
            });

            console.log('Feedback submitted successfully:', res);
            
            // Navigate to Orders after successful submission
            navigation.getParent()?.navigate('ProfileStack', { screen: 'Orders' });
            
        } catch (error) {
            console.error('Error submitting feedback:', error);
            // TODO: Show error alert to user
        }
    };

    return (
        <ScrollView style={styles.container}>
            <SafeAreaView style={styles.content}>
                <Text style={styles.title}>Rate Your Experience</Text>
                <Text style={styles.subtitle}>Help us improve by rating different aspects of your order</Text>

                {/* Pickup Experience Rating */}
                <View style={styles.ratingSection}>
                    <Text style={styles.ratingLabel}>Pickup Experience</Text>
                    <Text style={styles.ratingDescription}>How was the pickup process?</Text>
                    <View style={styles.starRow}>
                        {renderStars(pickupExperience, setPickupExperience)}
                    </View>
                </View>

                {/* Freshness Rating */}
                <View style={styles.ratingSection}>
                    <Text style={styles.ratingLabel}>Freshness</Text>
                    <Text style={styles.ratingDescription}>How fresh were the products?</Text>
                    <View style={styles.starRow}>
                        {renderStars(freshness, setFreshness)}
                    </View>
                </View>

                {/* Flavor Rating */}
                <View style={styles.ratingSection}>
                    <Text style={styles.ratingLabel}>Flavor</Text>
                    <Text style={styles.ratingDescription}>How was the taste and quality?</Text>
                    <View style={styles.starRow}>
                        {renderStars(flavor, setFlavor)}
                    </View>
                </View>

                {/* Comment Section */}
                <View style={styles.commentSection}>
                    <Text style={styles.commentLabel}>Additional Comments</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Tell us more about your experience..."
                        multiline
                        value={comment}
                        onChangeText={setComment}
                    />
                </View>

                {/* Submit Button */}
                <TouchableOpacity 
                    style={[
                        styles.button, 
                        (pickupExperience === 0 || freshness === 0 || flavor === 0) && styles.buttonDisabled
                    ]} 
                    onPress={handleSubmit}
                    disabled={pickupExperience === 0 || freshness === 0 || flavor === 0}
                >
                    <Text style={styles.buttonText}>Submit Rating</Text>
                </TouchableOpacity>
            </SafeAreaView>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 30,
        textAlign: 'center',
        lineHeight: 22,
    },
    ratingSection: {
        width: '100%',
        marginBottom: 30,
        padding: 20,
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    ratingLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    ratingDescription: {
        fontSize: 14,
        color: '#666',
        marginBottom: 15,
    },
    starRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    commentSection: {
        width: '100%',
        marginBottom: 30,
    },
    commentLabel: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 12,
    },
    input: {
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        textAlignVertical: 'top',
        height: 120,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    button: {
        backgroundColor: config.colors.background,
        paddingVertical: 16,
        paddingHorizontal: 40,
        borderRadius: 12,
        alignItems: 'center',
        width: '100%',
        marginTop: 10,
    },
    buttonDisabled: {
        backgroundColor: '#ccc',
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 18,
    },
});

export default RateExperienceScreen;