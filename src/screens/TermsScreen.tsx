import { useQuery } from "@apollo/client";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import RenderHTML from "react-native-render-html";
import policies from "../api/gaphql/queries/policies";
import { Spacer } from "../components/atoms";
import { ApplicationScreenProps } from "../types/navigation";

const TermsScreen = ({route}: ApplicationScreenProps) => {
    const { id } = route.params
    const { data, loading, error } = useQuery(policies.GET_TERMS_AND_CONDITIONS)
    const htmlContent = data
    const {width} = useWindowDimensions()

    console.log('DATA: ', loading)

    return loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size={'large'} />
        </View>
    ) : (
        <ScrollView style={{ flex: 1, padding: 15 }}>
            {htmlContent && (
                <RenderHTML contentWidth={width} source={{html: id === 'privacy' ? htmlContent.privacyPolicy : htmlContent.termsAndConditions}}/>
            )}
            <Spacer size={30}/>
        </ScrollView>
    )
}

export default TermsScreen;