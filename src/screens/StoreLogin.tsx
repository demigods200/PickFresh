import { useEffect } from "react";
import { SafeAreaView } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import { OptionItem } from "../components/atoms";
import { storage } from "../storage";
import { ProfileApplicationStackParamList, ProfileScreenProps } from "../types/navigation";


const STORE_OPTIONS = [
    {
        label: 'Products',
        navigateTo: 'StoreProducts',
        key: 'orders',
        icon: 'fruit-citrus'
    },
    {
        label: 'Orders',
        navigateTo: 'SellerOrders',
        key: 'profile_settings',
        icon: 'view-list-outline'
    },
    {
       label: 'Messages',
       navigateTo: 'Messages',
       key: 'seller_messages',
       icon: 'message-text-outline'
   },
   {
       label: 'Payouts',
       navigateTo: 'Payouts',
       key: 'payouts',
       icon: 'cash'
   },
    // {
    //     label: 'Account Settings',
    //     navigateTo: 'StoreProducts',
    //     key: 'store_login',
    //     icon: 'cog-outline'
    // },
]


const renderOptions = ({ item }: { item: { label: string; key: string; navigateTo: string, icon: string } }) => {
    return (
        <OptionItem label={item.label} navigateTo={item.navigateTo as keyof ProfileApplicationStackParamList} icon={item.icon} />
    )
}

const StoreLogin = ({navigation} : ProfileScreenProps) => {

    const isRegistered = storage.getBoolean('isRegistered');

    useEffect(() => {
        console.log('isRegistered: ',isRegistered)
        const newRegistered = storage.getBoolean('isRegistered');
        console.log('newRegistered: ',newRegistered)
    },[])


    // return isRegistered ? (
    //     <SafeAreaView style={{ flex: 1 }}>
    //     <FlatList
    //         data={STORE_OPTIONS}
    //         renderItem={renderOptions}
    //         keyExtractor={(item) => item.key}
    //         showsVerticalScrollIndicator={false}
           
    //        />
    //     </SafeAreaView>
    // ) : (
    //     <SafeAreaView style={{ flex: 1, paddingHorizontal: 15, justifyContent: 'center' }}>
    //     <Button title="Start Selling" mode="green" onPress={() => navigation.navigate('AddProduct')}/>
    //     </SafeAreaView>
    // )

    return (
          <SafeAreaView style={{ flex: 1 }}>
          <FlatList
            data={STORE_OPTIONS}
            renderItem={renderOptions}
            keyExtractor={(item) => item.key}
            showsVerticalScrollIndicator={false}
           
           />
        </SafeAreaView>
    )
}

export default StoreLogin;