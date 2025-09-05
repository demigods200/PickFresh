import { useLayoutEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { TextInput } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

const EditDetailScreen = ({ route, navigation }: ProfileScreenProps) => {

    const { title, value, key, updateUserDetails } = route.params
    const { user, setUser } = useUserStore()

    const [state, setState] = useState(value)
    
    const [datePickerVisible, setDatePickerVisible] = useState(false)

    const modalHeaderRight = () => {
        return (
            <TouchableOpacity style={{ marginRight: 10 }} onPress={() => {
                console.log('Saving changes:', key, state);
                
                // Update the Zustand store with the new value
                if (user) {
                    const updatedUser = {
                        ...user,
                        [key === 'first_name' ? 'firstName' : 
                              key === 'last_name' ? 'lastName' : 
                              key === 'phone' ? 'phoneNumber' : key]: state
                    };
                    
                    console.log('Updating Zustand store with:', updatedUser);
                    setUser(updatedUser);
                }
                
                // Also call the original callback for any additional logic
                if (updateUserDetails) {
                    updateUserDetails(key, state);
                }
                
                navigation.goBack();
            }} >
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Done</Text>
            </TouchableOpacity>
        )
    }

   useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: modalHeaderRight,
        });
   },[navigation, state])

    const hideDatePicker = () => {
        setDatePickerVisible(false);
    };

    const handleConfirm = (date: Date) => {
        setState(setState(date.toLocaleDateString()));
        hideDatePicker();
    };

    return (
        <SafeAreaView style={{ flex: 1, paddingHorizontal: 15, paddingTop: 10, backgroundColor: 'white' }}>
            {key === 'birthday' ? (
                <TouchableOpacity onPress={() => setDatePickerVisible(true)}>
                    <TextInput label={title} mode="flat"
                        style={styles.textInputStyle}
                        autoComplete="off"
                        underlineColor="transparent"
                        autoCapitalize="none"
                        returnKeyType="next"
                        allowFontScaling={false}
                        key={key}
                        onChangeText={(text) => setState(text)}
                        value={state}
                        disabled
                    />
                </TouchableOpacity>
            ) : <TextInput label={title} mode="flat"
                style={styles.textInputStyle}
                autoComplete="off"
                underlineColor="transparent"
                autoCapitalize="none"
                returnKeyType="next"
                allowFontScaling={false}
                key={key}
                keyboardType={key === 'phone' ? 'phone-pad' : 'default'}
                onChangeText={(text) => setState(text)}
                value={state}
            />}
            <DateTimePickerModal
                isVisible={datePickerVisible}
                mode="date"
                onConfirm={handleConfirm}
                onCancel={hideDatePicker}
            />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    textInputStyle: {
        borderRadius: 4,
        backgroundColor: 'white',
        borderColor: config.colors.lightGray,
        borderWidth: 1,
        marginVertical: 6
    }
})

export default EditDetailScreen;