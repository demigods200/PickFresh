import { useEffect, useState } from "react";
import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { mockUserProfile } from "../api/mockData";
import { NoMatches, Spacer } from "../components/atoms";
import useUserStore from "../store/userStore";
import { DiscoverScreenProps } from "../types/navigation";


const seasonalFruitsFiltered = {
  January: [
    "Oranges", "Mandarins", "Lemons", "Grapefruits", "Kumquats", // citrus
    "Apples", // pome
    "Avocados" // tropical
  ],
  February: [
    "Oranges", "Mandarins", "Lemons", "Grapefruits", "Kumquats",
    "Apples",
    "Avocados"
  ],
  March: [
    "Mandarins", "Lemons",
    "Apricots", "Cherries",
    "Avocados"
  ],
  April: [
    "Mandarins", "Lemons",
    "Apricots", "Cherries",
    "Avocados"
  ],
  May: [
    "Mandarins", "Lemons",
    "Apricots", "Cherries",
    "Avocados"
  ],
  June: [
    "Peaches", "Nectarines", "Plums", "Apricots", "Cherries",
    "Apples",
    "Avocados"
  ],
  July: [
    "Peaches", "Nectarines", "Plums", "Apricots", "Cherries",
    "Apples",
    "Avocados"
  ],
  August: [
    "Peaches", "Nectarines", "Plums", "Apricots",
    "Apples",
    "Avocados"
  ],
  September: [
    "Apples",
    "Avocados"
  ],
  October: [
    "Apples",
    "Avocados"
  ],
  November: [
    "Mandarins",
    "Apples",
    "Avocados"
  ],
  December: [
    "Oranges", "Mandarins", "Lemons", "Grapefruits", "Kumquats",
    "Apples",
    "Avocados"
  ]
};


const Discover = ({ navigation }: DiscoverScreenProps) => {

    const {setUser} = useUserStore();
    const { getUserId } = require('../utils/userStorage');
    const userId = getUserId();

    // TODO: Replace with backend API
    // Original GraphQL query (commented out for future backend integration)
    // const {data: userProfile} = useQuery(user.GET_USER_PROFILE, {
    //     variables: {
    //         input: {
    //             id: userId
    //         }
    //     }
    // })

    // MOCK DATA START
    // Using mock user profile data instead of backend
    const userProfile = { user: mockUserProfile };
    // MOCK DATA END

    // TODO: Replace with backend API
    // Original user profile effect (commented out to prevent infinite loop)
    // useEffect(() => {
    //   setUser({
    //     id: userProfile?.user.id,
    //     email: userProfile?.user.email,
    //     firstName: userProfile?.user.firstName,
    //     lastName: userProfile?.user.lastName,
    //     phoneNumber: userProfile?.user.phoneNumber,
    //     address: userProfile?.user.address
    //   })
    // },[userProfile])

    // REMOVED: Mock data override that was overwriting Zustand store
    // The store should only be updated by login/authentication, not by individual screens

    

    const currentMonth = new Date().toLocaleString('default', { month: 'long' });
    
    const inSeasonFruits = seasonalFruitsFiltered[currentMonth as keyof typeof seasonalFruitsFiltered] || []
    

    
    // useEffect(() => {
    //     console.log('PRODUCTS DATA: ', productData, loading, error)
    // },[productData, loading, error])

    const [seasonData, setData] = useState<string[]>([]);
    const [query, setQuery] = useState('');

    // const {data, loading} = useQuery(GET_PRODUCTS)

    useEffect(() => {
       setData(inSeasonFruits)
    },[inSeasonFruits])


    useEffect(() => {
        const filteredData = inSeasonFruits.filter((item: string) => item.toLowerCase().includes(query.toLowerCase().trim()));
        setData(filteredData)
    }, [query])

    // const renderLocationButton = () => {
    //     return (
    //         <TouchableOpacity style={{ alignSelf: 'flex-start' }}>
    //             <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    //                 <MIcons name="map-marker" size={16} color={config.colors.background} />
    //                 <Spacer size={4} horizontal />
    //                 <Text style={{ fontSize: 16, fontWeight: 'bold', color: config.colors.background }}>Location</Text>
    //                 <Spacer size={4} horizontal />
    //                 <MIcons name="chevron-down" size={16} color={config.colors.background} />
    //             </View>
    //             <Text style={{ fontSize: 12, textAlign: 'center', color: config.colors.background }}>within 5 mi</Text>

    //         </TouchableOpacity>
    //     )
    // }

    const renderSearch = () => {
        return (
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: '#ccc',
                    borderRadius: 4,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                }}
            >
                <MIcons name="magnify" size={20} color="#888" />
                <TextInput
                    style={{
                        flex: 1,
                        marginLeft: 10,
                        fontSize: 16,
                        color: '#333',
                    }}
                    placeholder="Search"
                    placeholderTextColor="#888"
                    value={query}
                    onChangeText={setQuery}
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={() => setQuery('')}>
                        <MIcons name="close" size={20} color="#888" />
                    </TouchableOpacity>
                )}
            </View>
        )
    }



    const images = {
        oranges: require(`./../images/fruits/oranges.jpg`),
        apples: require(`./../images/fruits/apples.jpg`),
        bananas: require(`./../images/fruits/bananas.jpg`),
        lemons: require(`./../images/fruits/lemons.jpg`),
        cherries: require(`./../images/fruits/cherries.jpg`),
        mangoes: require(`./../images/fruits/mangoes.jpg`),
        avocados: require(`./../images/fruits/avocadoes.jpg`),
        plums: require(`./../images/fruits/plums.jpg`),
        apricots: require(`./../images/fruits/apricots.jpg`),
        mandarins: require(`./../images/fruits/mandarins.jpg`),
        grapefruits: require(`./../images/fruits/grapefruits.jpg`),
        kumquats: require(`./../images/fruits/kumquats.jpg`),
        nectarines: require(`./../images/fruits/nectarines.jpg`),
        peaches: require(`./../images/fruits/peaches.jpg`),
    }

    const renderCard = ({ item }: { item: string }) => {
        const defaultImage = require('../images/default.png')
        const image = images[item.toLocaleLowerCase() as keyof typeof images] || defaultImage
        return (
            <TouchableOpacity style={{
                height: 150, borderRadius: 16,
                backgroundColor: 'white',
                marginBottom: 16,
                width: '48%',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.1,
                shadowRadius: 6,
                elevation: 3,
                marginVertical: 6,
                marginHorizontal: 4,
            }} onPress={() => navigation.navigate('PickPage', { type: item.toLocaleLowerCase() })}>
                <View style={{ flex: 2, }}>
                    <Image source={image} resizeMode="cover" style={{ width: '100%', height: '100%', borderTopRightRadius: 10, borderTopLeftRadius: 10 }} />
                </View>
                <View style={{ flex: .5, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{item}</Text>
                </View>

            </TouchableOpacity>
        )
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', paddingHorizontal: 15 }}>
            <Spacer size={8} />
            {/* {renderLocationButton()}
            <Spacer size={16} /> */}
            {renderSearch()}
            <Spacer size={16} />
            <Text style={{ fontWeight: '700', fontSize: 22, marginBottom: 8 }}>In Season Now!</Text>
            <Spacer />
            {
                seasonData.length === 0 ? <NoMatches /> : <FlatList data={seasonData} renderItem={renderCard} numColumns={2} showsVerticalScrollIndicator={false} />
            } 
        </SafeAreaView>
    )
}

export default Discover;