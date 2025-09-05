import { useState } from "react";
import { SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

const RateExperienceScreen = ({ navigation }: ProfileScreenProps) => {

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');

    const renderStars = () => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <TouchableOpacity key={i} onPress={() => setRating(i)}>
                    <MIcons
                        name={i <= rating ? 'star' : 'star-outline'}
                        size={32}
                        color="#f1c40f"
                    />
                </TouchableOpacity>
            );
        }
        return stars;
    };

    return (
        <SafeAreaView style={{ flex: 1, alignItems: 'center', paddingVertical: 20 }}>
            <Text style={styles.title}>Rate your experience</Text>
            <View style={styles.starRow}>{renderStars()}</View>


            <TextInput
                style={styles.input}
                placeholder="What was awesome about your experience?"
                multiline
                value={comment}
                onChangeText={setComment}
            />

            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Orders')}>
                <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>



        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'flex-start',
        backgroundColor: '#fff',
    },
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
        height: 120,
        marginBottom: 20,
        width: '80%'
    },
    button: {
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: config.colors.background,
        fontWeight: '600',
        fontSize: 16,
    },
    experienceText: {
        fontSize: 16,
        marginBottom: 16,
    },
});

export default RateExperienceScreen;