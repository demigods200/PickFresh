import { useEffect, useState } from "react";
import { Alert, ImageSourcePropType, Text, TextInput, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { LineBreaker, ProductItem, Spacer } from "../components/atoms";
import useUserStore from "../store/userStore";
import { checkEssentialUserInfo, getMissingEssentialFields } from "../utils/validation/profileValidation";

type ProductType = {
    id: string;
    name: string;
    type: string;
    variety: string;
    seller: string;
    price: number;
    quantity: number;
    unit: string;
    image: ImageSourcePropType;
    location: {
        __typename: string;
        city: string;
        state: string;
        country: string;
        zipcode: string;
        street: string;
    };
    rating: number;
    numberOfRates: number;
    size: string;
}

const SellerProducts = ({navigation}: {navigation: any}) => {
    const { user } = useUserStore();
    
    const [query, setQuery] = useState('');

    // Validate seller profile on component mount
    useEffect(() => {
        console.log('🔍 SellerProducts: User data:', user);
        console.log('🔍 SellerProducts: Has user?', !!user);
        
        if (user) {
            const hasEssentialInfo = checkEssentialUserInfo(user);
            console.log('🔍 SellerProducts: Has essential info?', hasEssentialInfo);
            
            if (!hasEssentialInfo) {
                const missingFields = getMissingEssentialFields(user);
                console.log('🔍 SellerProducts: Missing fields:', missingFields);
                
                Alert.alert(
                    'Complete Your Profile',
                    `Please complete your profile information to manage products:\n\n• ${missingFields.join('\n• ')}`,
                    [
                        {
                            text: 'Complete Profile',
                            onPress: () => navigation.navigate('ProfileStack')
                        }
                    ]
                );
            }
        }
    }, [user, navigation]);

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
            <ProductItem 
                fromSeller 
                image={item.image} 
                location={item.location} 
                onPress={() => navigation.navigate('ProductDetails', { item: item })} 
                // onPress={() => navigation.navigate('AddProduct', { mode: 'edit', productId: item.id })} 
                price={item.price} 
                quantity={item.quantity}  
                rating={item.rating} 
                size={item.size} 
                title={item.name} 
                unit={item.unit} 
                seller={item.seller}
                type={item.type}
                numberOfRates={item.numberOfRates}
                variety={item.variety}
                productId={item.id}
            />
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
            {/* {data.length === 0 ? <NoMatches /> : <FlatList
                data={data}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false} />} */}

        </View>
    )

}

export default SellerProducts;