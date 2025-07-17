import { Text, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { config } from "../../themes/_config";


const ComingSoon = () => {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}   >
            <MIcons name="fruit-citrus-off" size={50} color={config.colors.darkGray} />
            <Text style={{color: config.colors.darkGray}}>Still ripening... check back soon!</Text>
        </View>
    )
}

export default ComingSoon;