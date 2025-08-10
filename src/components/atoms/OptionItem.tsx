import { useMutation } from "@apollo/client";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import stripe from "../../api/gaphql/mutations/stripe";
import { storage } from "../../storage";
import useUserStore from "../../store/userStore";
import { ProfileApplicationStackParamList } from "../../types/navigation";
import Spacer from "./Spacer";


const OptionItem = ({ label, navigateTo, icon }: { label: string; navigateTo: 'Orders' | 'ProfileSettings' | 'StoreLogin' | 'LoginScreen', icon: string }) => {


    const [getStripeOAuth] = useMutation(stripe.GET_STRIPE_OAUTH_URL)
    const [newUser, setNewUser] = useState<boolean>(true);
    const sampleSellerId = '2f28654a-fa47-40cb-92a7-4b4807052191'

    
    const {clearUser} = useUserStore()

    const navigation = useNavigation<NavigationProp<ProfileApplicationStackParamList>>()

    const handleOnPress = () => {
        if (navigateTo) {
            // if (navigateTo === 'StoreLogin') {
            //     if (newUser) {
            //         showStripeSetupAlert()
            //         // handleGetStripeOAuth()
            //     } else {
            //         navigation.navigate(navigateTo)
            //     }
            // } else {
                navigation.navigate(navigateTo)
            // }
        } else {
            storage.clearAll()
            clearUser()
            navigation.reset({
                index: 0,
                routes: [{ name: 'LoginScreen' }]
            })
        }
    }


    return (
        <TouchableOpacity style={styles.touchableCont} onPress={handleOnPress}>
            <View style={styles.container}>
                <MIcons name={icon} size={20} />
                <Spacer horizontal size={5} />
                <Text style={styles.textStyle}>{label}</Text>
            </View>
            <MIcons name="chevron-right" size={20} />
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    touchableCont: {
        flexDirection: 'row', justifyContent: 'space-between', height: 40, alignItems: 'center', paddingHorizontal: 15
    },
    container: {
        flexDirection: 'row', alignItems: 'center'
    },
    textStyle: {
        fontSize: 14
    }
})

export default OptionItem