import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { config } from "../../themes/_config";
import Spacer from "./Spacer";


const Button = ({ title, onPress, mode = 'dark', disabled = false, loading = false }: { title: string; onPress: () => void; mode?: 'dark' | 'green' | 'red'; disabled?: boolean; loading?: boolean}) => {

    const buttonColor = mode === 'dark' ? config.colors.background : mode === 'red' ? "red" : config.colors.brandGreen;

    return (
        <TouchableOpacity disabled={disabled} style={[styles.button, { backgroundColor: buttonColor }]} onPress={onPress}>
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
        borderRadius: 4,
        height: 37,
        justifyContent: 'center'
    },
    buttonText: {
        color: 'white', textAlign: 'center', fontSize: 14, fontWeight: 'bold'
    }
})

export default Button;