import { NavigationProp, useNavigation } from "@react-navigation/native";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Spacer } from "../components/atoms";
import { config } from "../themes/_config";
import { ProfileStackParamList } from "../types/navigation";

const AccountDetails = () => {

    const navigation = useNavigation<NavigationProp<ProfileStackParamList>>()
    const mockData = [
        { label: 'Name', value: 'Sam Paul', key: 'name' },
        { label: 'Email', value: 'sampaul@gmail.com', key: 'email' },
        { label: 'Phone Number', value: '123456', key: 'phone' },
        { label: 'Birthday', value: 'March 19, 1978',   key: 'birthday' },
        { label: 'Gender', value: 'Male', key: 'gender' },
        { label: 'Location', value: 'Lagos, Nigeria', key: 'location' },
    ]

    const renderDetails = ({ item }: { item: { label: string; value: string, key: string } }) => {
        return (
            <TouchableOpacity onPress={() => navigation.navigate('EditDetail', { title: item.label, value: item.value, key: item.key })} style={styles.detailsContainer}>
                <Text style={{ fontSize: 14 }}>{item.label}</Text>
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ color: config.colors.darkGray }}>{item.value}</Text>
                    <Spacer horizontal size={5} />
                    <MIcons name="chevron-right" size={20} color={config.colors.darkGray} />
                </View>
            </TouchableOpacity>
        )
    }


    return (
        <View style={styles.mainContainer}>
            <Spacer />
            <FlatList data={mockData} renderItem={renderDetails} />
        </View>
    )
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1, backgroundColor: 'white', paddingHorizontal: 15
    },
    detailsContainer: {
        borderRadius: 4, borderColor: config.colors.lightGray, borderWidth: 1, height: 35, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 4, paddingHorizontal: 10
    }
})

export default AccountDetails;