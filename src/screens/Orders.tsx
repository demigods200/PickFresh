import { useFocusEffect } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Spacer } from "../components/atoms";
import userService from "../services/userService";
import useOrderStore from "../store/orderStore";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";



const Orders = ({ navigation }: ProfileScreenProps) => {

    const { orders, fetchOrders, isLoading } = useOrderStore();
    const [refreshing, setRefreshing] = useState(false);
    const [sellerNames, setSellerNames] = useState<{[key: string]: string}>({});
    const defaultImage = require('../images/default.png')

    // Fetch orders from backend on component mount
    useEffect(() => {
        fetchOrders();
    }, []);

    // Fetch seller names for all orders
    useEffect(() => {
        const fetchSellerNames = async () => {
            if (orders.length > 0) {
                const names: {[key: string]: string} = {};
                for (const order of orders) {
                    if (order.seller && !sellerNames[order.seller]) {
                        try {
                            const sellerName = await userService.getSellerDisplayName(order.seller);
                            names[order.seller] = sellerName;
                        } catch (error) {
                            console.error('Error fetching seller name:', error);
                            names[order.seller] = 'Unknown Seller';
                        }
                    }
                }
                setSellerNames(prev => ({ ...prev, ...names }));
            }
        };

        fetchSellerNames();
    }, [orders]);

    // Refresh orders when screen comes into focus (e.g., after creating a new order)
    useFocusEffect(
        React.useCallback(() => {
    
            fetchOrders();
        }, [fetchOrders])
    );

    // Handle pull-to-refresh
    const onRefresh = async () => {
        setRefreshing(true);
        try {
            await fetchOrders();
        } catch (error) {
            console.error('Failed to refresh orders:', error);
        } finally {
            setRefreshing(false);
        }
    };

    const sortedData = orders.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return 0;
    });
    


    const renderItem = ({ item }: { item: any }) => {
        // Handle backend order data format
        const orderName = item.name || item.items?.[0]?.product?.name || 'Product';
        const orderBuyer = item.buyer || 'You'; // Show buyer name (current user)
        const orderSellerId = item.seller || '';
        const orderSellerName = sellerNames[orderSellerId] || 'Loading...';
        const orderAddress = item.address || 'Pickup Location';
        const orderPrice = item.price || item.items?.[0]?.price || item.items?.[0]?.totalPrice || 0;
        const orderQuantity = item.quantity || item.items?.[0]?.quantity || 1;
        const orderStatus = item.status || 'pending';
        const orderImage = item.image || item.items?.[0]?.image || null;

        
        // Format image source for React Native - simplified like OrderDetails.tsx
        let imageSource = defaultImage;
        if (orderImage && typeof orderImage === 'string') {
            if (orderImage.startsWith('http')) {
                // Remote image - use uri format
                imageSource = { uri: orderImage };
            } else if (orderImage.includes('\\')) {
                // Windows path - convert to web URL
                const fileName = orderImage.split('\\').pop();
                imageSource = { uri: `https://pickfresh.ngrok.app/uploads/${fileName}` };
            } else if (orderImage.includes('/')) {
                // Unix path - extract filename from path
                const fileName = orderImage.split('/').pop();
                imageSource = { uri: `https://pickfresh.ngrok.app/uploads/${fileName}` };
            } else {
                // If it's just a filename, use it directly
                imageSource = { uri: `https://pickfresh.ngrok.app/uploads/${orderImage}` };
            }
        }
        
        // Debug image URL

        
        // Calculate total price - handle backend format
        let totalPrice = 0;
        let pricePerItem = 0;
        if (item.items && item.items.length > 0) {
            // Backend format: sum up all items
            totalPrice = item.items.reduce((sum: number, item: any) => {
                return sum + (item.totalPrice || item.price || 0);
            }, 0);
        } else {
            // Single item format - orderPrice is already total, calculate price per item
            totalPrice = orderPrice;
            pricePerItem = orderQuantity > 0 ? orderPrice / orderQuantity : 0;
        }
        
        // Format pickup schedule if available from backend
        let pickupInfo = 'Pickup Date & Time: May 4,2025 - 6:00PM'; // Default fallback
        
        if (item.originalOrder?.pickupSchedule) {
            const schedule = item.originalOrder.pickupSchedule;
            pickupInfo = `Pickup: ${schedule.date} ${schedule.startTime}-${schedule.endTime}`;
        } else if (item.pickupSchedule) {
            pickupInfo = `Pickup: ${item.pickupSchedule.date} ${item.pickupSchedule.startTime}-${item.pickupSchedule.endTime}`;
        }
        
        // Add debug info for backend orders
        const isBackendOrder = !!item.originalOrder;
        
        return (
            <TouchableOpacity style={styles.itemContainer} onPress={() => navigation.navigate('OrderDetails', { id: item.id, status: orderStatus })}>
                <View style={{ flex: 1 }}>
                    <Image 
                        source={imageSource} 
                        resizeMode="cover" 
                        style={styles.imageStyle}
                        onError={(error) => console.error('❌ Image loading error:', error.nativeEvent)}
                        onLoad={() => {}}
                    />
                </View>
                <View style={{ flex: 2 }}>
                    <View style={styles.detailsContainer}>
                        <View>
                            <Text style={styles.title} numberOfLines={1}>{orderName}</Text>
                        </View>
                        {/* <Text style={styles.title} numberOfLines={1}>Buyer: {orderBuyer}</Text> */}
                        {/* <Text style={styles.title} numberOfLines={1}>
                            <View style={styles.rowContainer}>
                                <MIcons name="account" size={15}></MIcons>
                                <Text>Seller: {orderSellerName}</Text>
                            </View>
                        </Text> */}
                        <Text style={styles.title} numberOfLines={1}>
                            <View style={styles.rowContainer}>
                                <MIcons name="map-marker" size={15}></MIcons>
                                <Text numberOfLines={1} style={styles.detailsText}>
                                    {orderAddress}
                                </Text>                                
                            </View>
                        </Text>
                        <Text style={styles.priceText}>
                            {item.items && item.items.length > 0 
                                ? `$${(totalPrice / 100).toFixed(2)}` // Backend prices are in cents
                                : `$${(pricePerItem / 100).toFixed(2)} x ${orderQuantity} = $${(totalPrice / 100).toFixed(2)}` // Single item format: price per item × quantity = total
                            }
                        </Text>
                        <Spacer size={5} />
                        {orderStatus === 'pending' && <Text style={styles.title} numberOfLines={1}>{pickupInfo}</Text>}
                        <View style={{ flexWrap: 'wrap' }}>
                            <Text style={{ backgroundColor: orderStatus === 'pending' ? '#FFA500' : 'green', color: 'white', ...styles.status }} numberOfLines={1}>
                                {orderStatus === 'pending' ? 'Pending' : 'Completed'}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        )
    }

    // Show loading state
    if (isLoading && orders.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={styles.loadingText}>Loading orders...</Text>
            </View>
        );
    }

    // Show empty state
    if (!isLoading && orders.length === 0) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                <Text style={styles.emptyText}>No orders found</Text>
                <Text style={styles.emptySubText}>Your orders will appear here once you make a purchase</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, padding: 20 }}>
            <FlatList
                data={sortedData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[config.colors.background]}
                    />
                }
            />
        </View>
    )
}

const styles = StyleSheet.create({
    // itemContainer: {
    //     minHeight: 55, borderRadius: 10,
    //     flex: 1,
    //     shadowColor: '#000',
    //     shadowOffset: { width: 0, height: 5 },
    //     shadowOpacity: 0.1,
    //     shadowRadius: 10,
    //     elevation: 5,
    //     backgroundColor: 'white',
    //     marginVertical: 6,
    //     flexDirection: 'row',
    //     marginHorizontal: 2
    // },
    itemContainer: {
        height: 120, borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        backgroundColor: 'white',
        marginVertical: 6,
        flexDirection: 'row'
    },
    imageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 10
    },
    detailsContainer: {
        paddingLeft: 5, paddingVertical: 5, paddingRight: 10
    },
    title: {
        fontWeight: 'bold', fontSize: 14
    },
    rowContainer: {
        flexDirection: 'row', alignItems: 'center'
    },
    detailsText: {
        fontSize: 15, fontWeight: 'bold'
    },
    priceText: {
        fontWeight: 'bold', fontSize: 16, color: config.colors.background
    },
    map: {
        height: '100%',
        width: '100%',
    },
    status: {
        fontWeight: 'bold', fontSize: 12, paddingHorizontal: 5, borderRadius: 5, marginTop: 5
    },
    backendIndicator: {
        fontSize: 10, color: '#666', marginLeft: 8, fontStyle: 'italic'
    },
    loadingText: {
        fontSize: 16, color: config.colors.background, fontWeight: 'bold'
    },
    emptyText: {
        fontSize: 18, color: config.colors.background, fontWeight: 'bold', marginBottom: 10
    },
    emptySubText: {
        fontSize: 14, color: '#666', textAlign: 'center'
    }
})

export default Orders;