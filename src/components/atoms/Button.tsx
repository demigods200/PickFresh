import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { config } from "../../themes/_config";
import Spacer from "./Spacer";


const Button = ({ title, onPress, mode = 'dark', disabled = false, loading = false }: { title: string; onPress: () => void; mode?: 'dark' | 'green' | 'red'; disabled?: boolean; loading?: boolean}) => {

    const buttonColor = mode === 'dark' ? config.colors.background : mode === 'red' ? "red" : config.colors.brandGreen;
    const disabledColor = '#cccccc';

    return (
        <TouchableOpacity 
            disabled={disabled} 
            style={[
                styles.button, 
                { backgroundColor: disabled ? disabledColor : buttonColor },
                disabled && styles.buttonDisabled
            ]} 
            onPress={onPress}
        >
           {loading ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="small" color="white" />
                <Spacer horizontal size={10}/>
                <Text style={[styles.buttonText, {textAlign: 'left'}]}>{title}</Text>
            </View>
           ) : <Text style={styles.buttonText}>
                {title}
            </Text>}
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    button: {
        borderRadius: 8,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
        minWidth: 120,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
    },
    buttonText: {
        color: 'white', 
        textAlign: 'center', 
        fontSize: 16, 
        fontWeight: '600',
        letterSpacing: 0.5
    },
    buttonDisabled: {
        opacity: 0.6,
        shadowOpacity: 0.05,
        elevation: 1,
    }
})

export default Button;