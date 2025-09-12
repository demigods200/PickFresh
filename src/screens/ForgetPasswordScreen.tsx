import { useMutation } from "@apollo/client";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text, TextInput } from "react-native-paper";
import userMutations from "../api/gaphql/mutations/user";
import { Button, Spacer } from "../components/atoms";
import { config } from "../themes/_config";



const ForgetPasswordScreen = () => {
    const [email, setEmail] = useState<string>("");
    const [resetPassword] = useMutation(userMutations.RESET_PASSWORD);

    return (
        <View style={styles.container}>
            <Spacer />
            <Text>To reset your password, enter the email address you use to log in.</Text>
            <Spacer />
            <TextInput
                label={"Email"}
                mode="flat"
                style={styles.textInputStyle}
                autoComplete="off"
                underlineColor="transparent"
                autoCapitalize="none"
                returnKeyType="next"
                allowFontScaling={false}
                onChangeText={(text) => setEmail(text)}
            />
            <Spacer />
            <Button title="Submit" onPress={() => resetPassword({ variables: { input: { email }  } })} />
        </View>
    )
}

const styles = StyleSheet.create({
    textInputStyle: {
        borderRadius: 4,
        backgroundColor: 'white',
        borderColor: config.colors.lightGray,
        borderWidth: 1,
    },
    container: {
        flex: 1,
        marginHorizontal: 25,
    }
})

export default ForgetPasswordScreen;