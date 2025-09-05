import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import RenderHTML from "react-native-render-html";
import { mockPrivacyPolicy, mockTermsAndConditions } from "../api/mockData";
import { Spacer } from "../components/atoms";
import { ApplicationScreenProps } from "../types/navigation";

const TermsScreen = ({route}: ApplicationScreenProps) => {
    const { id } = route.params
    
    // TODO: Replace with backend API
    // Original GraphQL query (commented out for future backend integration)
    // const { data, loading, error } = useQuery(policies.GET_TERMS_AND_CONDITIONS)
    
    // MOCK DATA START
    // Using mock terms and privacy data instead of backend
    const data = {
        termsAndConditions: mockTermsAndConditions.content,
        privacyPolicy: mockPrivacyPolicy.content
    };
    const loading = false;
    const error = null;
    // MOCK DATA END
    
    const htmlContent = data
    const {width} = useWindowDimensions()

    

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