import { useEffect, useState } from "react";
import { ImageSourcePropType, Text, TextInput, TouchableOpacity, View } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { LineBreaker, NoMatches, ProductItem, Spacer } from "../components/atoms";

type ProductType = {
    name: string;
    seller: string;
    price: number;
    quantity: number;
    unit: string;
    image: ImageSourcePropType;
    location: string;
    rating: number;
    size: string;
}

const mockData: ProductType[] = [
    {
        name: 'Blood Orange',
        price: 2.99,
        quantity: 3,
        unit: 'pcs',
        image: require('../images/fruits/bloodorange.jpg'),
        location: 'California',
        rating: 4.5,
        size: 'Large',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Navel Orange',
        price: 5.99,
        quantity: 5,
        unit: 'pcs',
        image: require('../images/fruits/navel.jpg'),
        location: 'Florida',
        rating: 2.5,
        size: 'Small',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Valencia Orange',
        price: 2,
        quantity: 1,
        unit: 'kg',
        image: require('../images/fruits/valencia.jpg'),
        location: 'California',
        rating: 3.0,
        size: 'Medium',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Blood Orange',
        price: 2.99,
        quantity: 3,
        unit: 'pcs',
        image: require('../images/fruits/bloodorange.jpg'),
        location: 'California',
        rating: 4.5,
        size: 'Large',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Navel Orange',
        price: 5.99,
        quantity: 5,
        unit: 'pcs',
        image: require('../images/fruits/navel.jpg'),
        location: 'Florida',
        rating: 2.5,
        size: 'Small',
        seller: 'Fresh Fruits Co.'
    },
    {
        name: 'Valencia Orange',
        price: 2,
        quantity: 1,
        unit: 'kg',
        image: require('../images/fruits/valencia.jpg'),
        location: 'California',
        rating: 3.0,
        size: 'Medium',
        seller: 'Fresh Fruits Co.'
    }
]


const SellerProducts = ({navigation}) => {

    console.log('@@herere')
    const [query, setQuery] = useState('');
    const [data, setData] = useState(mockData);

    useEffect(() => {
        const filteredData = mockData.filter(item => item.name.toLowerCase().includes(query.toLowerCase().trim()));
        setData(filteredData)
    }, [query])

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

    const renderItem = ({ item }: { item: ProductType }) => {
        return (

            <ProductItem fromSeller image={item.image} location={item.location} onPress={() => navigation.navigate('ProductDetails')} price={item.price} quantity={item.quantity} rating={item.rating} size={item.size} title={item.name} unit={item.unit} seller={item.seller} />
        )
    }

    return (
        <View style={{ flex: 1, backgroundColor: 'white', paddingHorizontal: 15, paddingTop: 20 }}>

            <View style={{ flexDirection: 'row' }}>
                <MIcons name="account-circle" size={60} />
                <Spacer size={5} horizontal />
                <View style={{ paddingVertical: 6 }}>
                    <Text style={{ fontSize: 20 }}>Emily Carter</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 16 }}>17216 Van Blvd, LA 91346</Text>
                    </View>
                </View>
            </View>
            <Spacer />
            <LineBreaker />
            <Spacer />
            {renderSearch()}
            <Spacer size={20} />
            {data.length === 0 ? <NoMatches /> : <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false} />}

        </View>
    )

}

export default SellerProducts;