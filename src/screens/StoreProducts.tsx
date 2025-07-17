import { useQuery } from "@apollo/client";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, View } from "react-native";
import products from "../api/gaphql/queries/products";
import { Button, ProductItem, Spacer } from "../components/atoms";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

type ProductItemType = {
  __typename?: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  } | null;
  bagsAvailable: number;
  category: string;
  createdAt: string;
  description: string;
  id: string;
  name: string;
  photos: any | null;
  pickupSchedule: {
    __typename: string;
    date: string;
    endTime: string;
    startTime: string;
    repeat: string
  } | null
  price: number;
  quantity: number;
  seller: string;
  size: string;
  subCategory: string;
  type: string;
  unit: string;
  updatedAt: string;
  variety: string;
}

const StoreProducts = ({ navigation }: ProfileScreenProps) => {
    const {data, loading, error, refetch} = useQuery(products.GET_PRODUCTS)
    const [storeProducts, setProducts] = useState([])

    useEffect(() => {
        if(data?.products){
            setProducts(data.products)
        }
    },[data])

    useFocusEffect(
        useCallback(() => {
            const refreshData = async () => {
                const result = await refetch();
                if (result.data?.products) {
                    setProducts(result.data.products);
                }
            };
            refreshData();
        }, [])
    );


    const renderItem = (({ item }: { item: ProductItemType }) => {
        return <ProductItem variety={item.variety} numberOfRates={0} type={item.type} image={item.photos} location={item.address} price={item.price} quantity={item.quantity} title={item.name} fromSeller rating={0} seller={item.seller} size={item.size} unit={item.unit} onPress={() => navigation.navigate('ProductDetails', { item: item, isSeller: true })} />
    })

    return loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size={'large'} color={config.colors.background}/>
        </View>
    ) : (
        <View style={{ flex: 1, padding: 16 }}>
            <Button title="Add Product" mode="green" onPress={() => navigation.navigate('AddProduct')} />
            <Spacer />
            <FlatList data={storeProducts} renderItem={renderItem} />

        </View>
    )
}

export default StoreProducts;