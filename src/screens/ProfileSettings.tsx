import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { OptionItem, Spacer } from "../components/atoms"
import { config } from "../themes/_config"
import { ProfileScreenProps } from "../types/navigation"

const SETTINGS_OPTIONS = [
    {
        label: 'Account Details',
        navigateTo: 'AccountDetails',
        key: 'account_details',
        icon: 'account-outline'
    },
    {
        label: 'Notifications',
        navigateTo: 'Notifications',
        key: 'notifications',
        icon: 'bell-outline'
    },
    {
        label: 'Log out',
        key: 'logout',
        icon: 'logout'
    },
]

const ProfileSettings = ({navigation}: ProfileScreenProps) => {

    const renderOption = ({ item }: { item: { label: string; key: string; navigateTo: string | null, icon: string } }) => {
        return (
            <OptionItem label={item.label} navigateTo={item.navigateTo} icon={item.icon} key="key" />
        )
    }

    const renderFooter = () => {
        return(
            <View style={styles.footerContainer}>
                <TouchableOpacity onPress={() => navigation.navigate('Terms', { id: 'terms' })}>
                    <Text style={styles.footerText}>Terms of Service</Text>
                </TouchableOpacity>
                <Spacer size={5}/>
                <TouchableOpacity onPress={() => navigation.navigate('Terms', { id: 'privacy' })}>
                    <Text style={styles.footerText}>Privacy Policy</Text>
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <View style={{ flex: 1 }}>
            <Spacer />
            <FlatList data={SETTINGS_OPTIONS} renderItem={renderOption} ListFooterComponent={renderFooter} />
        </View>
    )
}

const styles = StyleSheet.create({
    footerContainer: {
        marginHorizontal: 15, marginTop: 30
    },
    footerText: {
        color: config.colors.darkGray,
    }
})

export default ProfileSettings