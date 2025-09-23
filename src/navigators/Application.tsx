import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer, useNavigation } from "@react-navigation/native";
import { CardStyleInterpolators, createStackNavigator } from "@react-navigation/stack";
import { Text, TouchableOpacity } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AccountDetails, AddProductScreen, Browse, Conversation, CreateAccountScreen, Discover, EditDetailScreen, Favourites, ForgetPasswordScreen, LoginScreen, MessagesScreen, Notifications, OrderDetails, OrderFeedback, Orders, Payouts, PayScreen, PickPage, ProductDetailScreen, Profile, ProfileSettings, RateExperienceScreen, RegisterStore, SellerOrders, SellerProductDetails, SellerProducts, SellerProfile, Startup, StoreLogin, StoreProducts, TermsScreen } from "../screens";
import { config } from "../themes/_config";
import { ApplicationStackParamList, BrowseStackParamList, DiscoverStackParamList, FavouritesStackParamsList, MainTabParamList, ProfileStackParamList } from "../types/navigation";

import { useMutation } from "@apollo/client";
import { useEffect, useState } from "react";
import { PermissionsAndroid, Platform } from 'react-native';
import userMutations from "../api/gaphql/mutations/user";
import SellerOrderDetails from "../screens/SellerOrderDetails";
import { storage } from "../storage";
import useFavoriteStore from "../store/favoriteStore";
import useUserStore from "../store/userStore";

const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            console.log('Location permission granted');
        } else {
            console.log('Location permission denied');
        }
    }
};

const icons = {
    DiscoverStack: {
        icon: 'compass',
        title: 'Discover'
    },
    BrowseStack: {
        icon: 'shopping-search',
        title: 'Browse'
    },
    FavouritesStack: {
        icon: 'heart',
        title: 'Favourites'
    },
    ProfileStack: {
        icon: 'account',
        title: 'Profile'
    },
}



const tabBarIconRender = ({ route, color }: { route: keyof MainTabParamList, color: string }) => {
    return (
        <MIcons name={icons[route].icon} size={20} color={color} />
    )
}


const modalHeaderLeft = (title = 'Cancel') => {
    const navigation = useNavigation()
    return (
        <TouchableOpacity style={{ marginLeft: 10 }} onPress={() => navigation.goBack()} >
            <Text style={{ fontSize: 16 }}>{title}</Text>
        </TouchableOpacity>
    )
}

const modalHeaderRight = () => {
    const navigation = useNavigation()
    return (
        <TouchableOpacity style={{ marginRight: 10 }} onPress={() => navigation.goBack()} >
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Done</Text>
        </TouchableOpacity>
    )
}

const Tab = createBottomTabNavigator<MainTabParamList>()
const MainTabNavigator = () => {

    const { loadFavorites } = useFavoriteStore();
    useEffect(() => {
        requestLocationPermission()
        // Preload favorites so hearts render correctly across lists
        loadFavorites();
    }, [])
    return (
        <Tab.Navigator
            detachInactiveScreens={false}
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: () => tabBarIconRender({ route: route.name, color: 'white' }),
                tabBarStyle: {
                    backgroundColor: config.colors.background
                },
                tabBarLabel: icons[route.name].title,
                // Add smooth transitions
                animationEnabled: true,
                animationTypeForReplace: 'push',
            })}>
            <Tab.Screen name='BrowseStack' component={BrowserStackNavigator} />
            <Tab.Screen name='DiscoverStack' component={DiscoverStackNavigator} />
            <Tab.Screen name='FavouritesStack' component={FavouritesStackNavigator} />
            <Tab.Screen name='ProfileStack' component={ProfileStackNavigator} />
        </Tab.Navigator>
    )
}


const Stack = createStackNavigator<ApplicationStackParamList>()
const ApplicationNavigator = () => {

    const [isLoading, setIsLoading] = useState(true);
    const [hasToken, setHasToken] = useState(false);
    const [userDataLoaded, setUserDataLoaded] = useState(false);
    const { setUser, setAuthenticated } = useUserStore();
    const [validateToken] = useMutation(userMutations.VALIDATE_TOKEN);

    useEffect(() => {
        const initializeApp = async () => {
            // Use getUserId from userStorage instead of complex utils
            const { getUserId } = require('../utils/userStorage');
            const userId = getUserId();
            
            if (userId) {
                setHasToken(true);
                
                // Fetch user data on app restart
                try {
                    const token = storage.getString('authToken');

                    console.log("Fetching user data on app restart Token: ", token);
                    if (token) {
                        const validationRes = await validateToken({
                            variables: { input: { token } }
                        });
                        
                        if (validationRes.data?.validateToken?.id) {
                            setUser({
                                id: validationRes.data.validateToken.id,
                                email: validationRes.data.validateToken.email,
                                firstName: validationRes.data.validateToken.firstName,
                                lastName: validationRes.data.validateToken.lastName,
                                phoneNumber: validationRes.data.validateToken.phoneNumber,
                                userType: validationRes.data.validateToken.userType,
                                address: validationRes.data.validateToken.address || {
                                    street: '',
                                    city: '',
                                    state: '',
                                    zipcode: '',
                                    country: 'United States'
                                }
                            });
                            setAuthenticated(true);
                            setUserDataLoaded(true);
                        }
                        console.log("Validation response: ", validationRes.data.validateToken);
                    }
                } catch (error) {
                    console.error('App restart user data fetch error:', error);
                }
            } else {
                setHasToken(false);
            }
            
            setIsLoading(false);
        };
        
        initializeApp();
    }, [])

    if (isLoading) {
        return null
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName={userDataLoaded ? "Main" : "Startup"}
                screenOptions={{
                    cardStyle: { backgroundColor: 'white' },
                    // Add smooth transitions
                    animationEnabled: true,
                    cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                    gestureEnabled: true,
                    gestureDirection: 'horizontal',
                }}
            >
                <Stack.Group screenOptions={{
                    headerShown: false,
                    headerTintColor: 'white',
                    headerStyle: { backgroundColor: config.colors.background },
                    // Pre-load screens for better performance
                    lazy: false,
                }} >
                    <Stack.Screen name="Startup" component={Startup} />
                    <Stack.Screen name="LoginScreen" component={LoginScreen} />
                    <Stack.Screen name="ResetPassword" component={ForgetPasswordScreen} options={{ title: 'Forgot Password', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
                    <Stack.Screen name="CreateAccount" component={CreateAccountScreen} options={{ title: 'Create Account', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
                    <Stack.Screen name="Main" component={MainTabNavigator} />
                </Stack.Group>
                <Stack.Group screenOptions={{
                    presentation: 'modal',
                    ...(Platform.OS === 'android' ? { cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS } : {}),
                    // Add smooth modal transitions
                    animationEnabled: true,
                    gestureEnabled: true,
                }}>
                    <Stack.Screen name="Terms" component={TermsScreen} options={{ title: '', headerLeft: () => modalHeaderLeft(), headerRight: modalHeaderRight, headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                </Stack.Group>
            </Stack.Navigator>

        </NavigationContainer>
    );

}

const ProfileStack = createStackNavigator<ProfileStackParamList>()
const ProfileStackNavigator = () => {
    return (
        <ProfileStack.Navigator
            initialRouteName="Profile"
            screenOptions={{
                headerShown: false,
                headerTintColor: 'white',
                headerStyle: { backgroundColor: config.colors.background },
                // Add smooth transitions
                animationEnabled: true,
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                gestureEnabled: true,
                gestureDirection: 'horizontal',
                // Pre-load screens
                lazy: false,
            }}
        >
            <ProfileStack.Screen name="Profile" component={Profile} />
            <ProfileStack.Screen name="ProfileSettings" component={ProfileSettings} options={{ title: 'Settings', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="Orders" component={Orders} options={{ title: 'Orders', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="SellerOrders" component={SellerOrders} options={{ title: 'Orders', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="OrderDetails" component={OrderDetails} options={{ title: 'Order Details', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="SellerOrderDetails" component={SellerOrderDetails} options={{ title: 'Order Details', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="StoreLogin" component={StoreLogin} options={{ title: 'My Store', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="StoreProducts" component={StoreProducts} options={{ title: 'My Products', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Product', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="SellerProductDetails" component={SellerProductDetails} options={{ title: 'Product Details', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="Notifications" component={Notifications} options={{ title: 'Notifications', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="Messages" component={MessagesScreen} options={{ title: 'Messages', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="Conversation" component={Conversation} options={{ title: '', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="RegisterStore" component={RegisterStore} options={{ title: 'Register Store', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Screen name="Payouts" component={Payouts} options={{ title: 'Payouts', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <ProfileStack.Group screenOptions={{
                presentation: 'modal',
                ...(Platform.OS === 'android' ? { cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS } : {}),
                // Add smooth modal transitions
                animationEnabled: true,
                gestureEnabled: true,
            }}>
                <ProfileStack.Screen name="AccountDetails" component={AccountDetails} options={{ title: '', headerLeft: () => modalHeaderLeft(), headerRight: modalHeaderRight, headerShown: false, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <ProfileStack.Screen name="EditDetail" component={EditDetailScreen} options={{ title: '', headerLeft: () => modalHeaderLeft(), headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black', headerTitleAlign: 'center' }} />
                <ProfileStack.Screen name="Terms" component={TermsScreen} options={{ title: '', headerLeft: () => modalHeaderLeft(), headerRight: modalHeaderRight, headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <ProfileStack.Screen name="OrderFeedback" component={OrderFeedback} options={{ title: '', headerLeft: () => modalHeaderLeft(), headerRight: modalHeaderRight, headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <ProfileStack.Screen name="ProductDetails" component={ProductDetailScreen} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
            </ProfileStack.Group>
        </ProfileStack.Navigator>
    )
}

const DiscoverStack = createStackNavigator<DiscoverStackParamList>()
const DiscoverStackNavigator = () => {
    return (
        <DiscoverStack.Navigator
            initialRouteName="Discover"
            screenOptions={{
                headerShown: false,
                headerTintColor: 'white',
                headerStyle: { backgroundColor: config.colors.background, },
                // Add smooth transitions
                animationEnabled: true,
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                gestureEnabled: true,
                gestureDirection: 'horizontal',
                // Pre-load screens
                lazy: false,
            }}
        >
            <DiscoverStack.Screen name="Discover" component={Discover} />
            <DiscoverStack.Screen name="Conversation" component={Conversation} options={{ title: '', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
            <DiscoverStack.Group screenOptions={{
                presentation: 'modal',
                ...(Platform.OS === 'android' ? { cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS } : {}),
                // Add smooth modal transitions
                animationEnabled: true,
                gestureEnabled: true,
            }}>
                <DiscoverStack.Screen name="PickPage" component={PickPage} options={{ headerShown: false }} />
                <DiscoverStack.Screen name="ProductDetails" component={ProductDetailScreen} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <DiscoverStack.Screen name="SellerProfile" component={SellerProfile} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <DiscoverStack.Screen name="SellerProducts" component={SellerProducts} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <DiscoverStack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Product', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
                <DiscoverStack.Screen name="PayScreen" component={PayScreen} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <DiscoverStack.Screen name="RateExperience" component={RateExperienceScreen} options={{ title: '', headerLeft: () => null, headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
            </DiscoverStack.Group>
        </DiscoverStack.Navigator>
    )
}
const BrowseStack = createStackNavigator<BrowseStackParamList>()
const BrowserStackNavigator = () => {
    return (
        <BrowseStack.Navigator initialRouteName="Browse" screenOptions={{
            headerShown: false,
            headerTintColor: 'white',
            headerStyle: { backgroundColor: config.colors.background },
        }}>
            <BrowseStack.Screen name="Browse" component={Browse} />
            <BrowseStack.Group screenOptions={{ presentation: 'modal', ...(Platform.OS === 'android' ? { cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS } : {}) }}>
                <BrowseStack.Screen name="ProductDetails" component={ProductDetailScreen} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <BrowseStack.Screen name="SellerProfile" component={SellerProfile} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <BrowseStack.Screen name="SellerProducts" component={SellerProducts} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <BrowseStack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Add Product', headerShown: true, headerBackButtonDisplayMode: 'minimal' }} />
                <BrowseStack.Screen name="PayScreen" component={PayScreen} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <BrowseStack.Screen name="RateExperience" component={RateExperienceScreen} options={{ title: '', headerLeft: () => null, headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
            </BrowseStack.Group>
        </BrowseStack.Navigator>
    )
}

const FavouritesStack = createStackNavigator<FavouritesStackParamsList>()
const FavouritesStackNavigator = () => {
    return (
        <FavouritesStack.Navigator initialRouteName="Favourites" screenOptions={{
            headerShown: true,
            headerLeft: () => null,
            headerTintColor: 'white',
            headerStyle: { backgroundColor: config.colors.background },
        }}>
            <FavouritesStack.Screen name="Favourites" component={Favourites} />
            <FavouritesStack.Group screenOptions={{ presentation: 'modal', ...(Platform.OS === 'android' ? { cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS } : {}) }}>
                <FavouritesStack.Screen name="ProductDetails" component={ProductDetailScreen} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <FavouritesStack.Screen name="SellerProfile" component={SellerProfile} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
                <FavouritesStack.Screen name="SellerProducts" component={SellerProducts} options={{ headerLeft: () => modalHeaderLeft('Back'), title: '', headerShown: true, headerStyle: { backgroundColor: 'white' }, headerTintColor: 'black' }} />
            </FavouritesStack.Group>
        </FavouritesStack.Navigator>
    )
}

export default ApplicationNavigator;