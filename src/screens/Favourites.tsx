import { useFocusEffect } from "@react-navigation/native";
import { useState } from "react";
import { ImageSourcePropType, StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ProductItem } from "../components/atoms";
import { ComingSoon } from "../components/molecules";
import { storage } from "../storage";
import { FavouritesScreenProps } from "../types/navigation";

type ProductType = {
    name: string;
    type: string;
    address: string;
    numberOfRates: number;
    rating: number;
    quantity: number;
    seller: string;
    size: string;
    unit: string;
    price: number;
    image: ImageSourcePropType | null;
    isFavorite: boolean;
}

const mockData: ProductType[] = [
    {
        name: 'Navel Orange',
        price: 5.99,
        quantity: 5,
        unit: 'pcs',
        image: require('../images/fruits/navel.jpg'),
        address: 'Florida',
        rating: 2.5,
        size: 'Small',
        seller: 'Fresh Fruits Co.',
        isFavorite: true,
        type: 'oranges',
        numberOfRates: 30
    }
]

const Favourites = ({ navigation }: FavouritesScreenProps) => {

    const [query, setQuery] = useState('');
    const [data, setData] = useState([]);
    const isFocused = navigation.isFocused()
    
    useFocusEffect(() => {
        const favs = JSON.stringify(storage.getString('favorites') || '[]');
        console.log('FAVS SCREEN FOCUSED: ', favs)
        setData(JSON.parse(favs))
        console.log('FAVS: ', favs)
    })

    const renderSearch = () => {
        return (
            <View
                style={styles.searchContainer}
            >
                <MIcons name="magnify" size={20} color="#888" />
                <TextInput
                    style={styles.searchTextInput}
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
    const renderItem = ({ item }: { item: ProductType }) => {
        return (
            <ProductItem type={item.type} numberOfRates={item.numberOfRates} image={null} location={item.address} onPress={() => navigation.navigate('ProductDetails', { id: item.name })} price={item.price} quantity={item.quantity} rating={item.rating} seller={item.seller} size={item.size} title={item.name} unit={item.unit} favorite={item.isFavorite} />
        )
    }

    return (
        // <View style={styles.container}>
        //     <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        //         {renderSearch()}
        //     </View>
        //     <Spacer />
        //     {data.length === 0 ? <NoMatches /> : <FlatList
        //         data={data}
        //         renderItem={renderItem}
        //         keyExtractor={(item) => item.name}
        //         showsVerticalScrollIndicator={false}
        //         contentContainerStyle={{ paddingBottom: 20 }} />}
        // </View>
        <ComingSoon/>
    )
}

const styles = StyleSheet.create({
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        flex: 1
    },
    searchTextInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: '#333',
    },
    container: {
        flex: 1, //the container will fill the whole screen.
        paddingHorizontal: 15,
        paddingTop: 20,
        backgroundColor: 'white'
    },
})

export default Favourites;