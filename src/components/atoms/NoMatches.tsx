import { Text, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { config } from "../../themes/_config";
import Spacer from "./Spacer";


const NoMatches = () => {
return(
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <MIcons name="fruit-citrus-off" size={50} color={config.colors.darkGray} />
        <Spacer/>
        <Text style={{ fontWeight: 'bold', fontSize: 16, color: config.colors.darkGray }}>Oops, no matches! Try a fresh approach!</Text>
    </View>
</View>
)
}

export default NoMatches;