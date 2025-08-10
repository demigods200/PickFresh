import { FlatList, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { OptionItem, Spacer } from "../components/atoms";
import functions from "../functions";
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { ProfileApplicationStackParamList, ProfileScreenProps } from "../types/navigation";


const PROFILE_OPTIONS = [
    {
        label: 'Your Orders',
        navigateTo: 'Orders',
        key: 'orders',
        icon: 'view-list-outline'
    },
    {
        label: 'Settings',
        navigateTo: 'ProfileSettings',
        key: 'profile_settings',
        icon: 'cog-outline'
    },
    {
        label: 'Store Login',
        navigateTo: 'StoreLogin',
        key: 'store_login',
        icon: 'storefront-outline'
    },
]


const Profile = ({ navigation }: ProfileScreenProps) => {

    const { user } = useUserStore()

    console.log('User in Profile:', user)


    const renderHeader = () => {
        return (
            <View style={{ height: 128, backgroundColor: config.colors.background, paddingHorizontal: 10 }}>
                <View style={{ backgroundColor: config.colors.background, height: 40 }} />
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <MIcons name="account-circle" size={50} />
                    <Spacer horizontal size={10} />
                    <Text style={{ fontSize: 20, fontWeight: 'bold', color: 'white' }}>{`Hi, ${user?.firstName || 'New User'}!`}</Text>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        {/* <TouchableOpacity onPress={() => navigation.navigate('Notifications')}> */}
                              <TouchableOpacity onPress={() => functions.comingSoon()}>
                            <MIcons name="bell" size={21} color={'white'} />
                        </TouchableOpacity>
                    </View>
                    <Spacer horizontal />
                </View>
            </View>
        )
    }

    const renderOptions = ({ item }: { item: { label: string; key: string; navigateTo: string, icon: string } }) => {
        return (
            <OptionItem label={item.label} navigateTo={item.navigateTo as keyof ProfileApplicationStackParamList} icon={item.icon} />
        )
    }

    //TODO: Your Impact
    return (
        <View style={{ flex: 1 }}>
            {renderHeader()}
            <Spacer />
            <FlatList data={PROFILE_OPTIONS} renderItem={renderOptions} />
        </View>
    )
}

export default Profile;