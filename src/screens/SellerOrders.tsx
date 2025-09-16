import { useFocusEffect } from "@react-navigation/native";
import React, { useEffect } from "react";
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Spacer } from "../components/atoms";
import useOrderStore from "../store/orderStore";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

// Use the same approach as Orders.tsx - simple and working

const SellerOrders = ({ navigation }: ProfileScreenProps) => {
    const { orders, fetchOrders, isLoading } = useOrderStore();
    const defaultImage = require('../images/default.png');

    // Fetch orders from backend on component mount
    useEffect(() => {
        fetchOrders();
    }, []);

    // Refresh orders when screen comes into focus
    useFocusEffect(
        React.useCallback(() => {
            console.log('🔄 SellerOrders screen focused, refreshing orders...');
            fetchOrders();
        }, [fetchOrders])
    );

    const sortedData = orders.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return 0;
    });

    const renderItem = ({ item }: { item: any }) => {
        // Handle both backend and mock data formats (same as Orders.tsx)
        const orderName = item.name || item.items?.[0]?.product?.name || item.items?.[0]?.name || 'Product';
        const orderBuyer = item.buyer || 'Buyer';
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
        
        // Calculate total price - handle both backend and mock formats
        let totalPrice = 0;
        if (item.items && item.items.length > 0) {
            // Backend format: sum up all items
            totalPrice = item.items.reduce((sum: number, item: any) => {
                return sum + (item.totalPrice || item.price || 0);
            }, 0);
        } else {
            // Mock format: single item
            totalPrice = (orderPrice * orderQuantity);
        }
        
        return (
            <TouchableOpacity 
                style={styles.itemContainer} 
                onPress={() => navigation.navigate('SellerOrderDetails', { id: item.id, status: orderStatus })}
            >
                <View style={{ flex: 1 }}>
                    <Image 
                        source={imageSource} 
                        resizeMode="cover" 
                        style={styles.imageStyle} 
                    />
                </View>
                <View style={{ flex: 2 }}>
                    <View style={styles.detailsContainer}>
                        {/* <Text style={styles.title} numberOfLines={1}>{orderName}</Text>
                        <Text style={styles.title} numberOfLines={1}>{orderBuyer}</Text> */}
                        <Text style={styles.title} numberOfLines={1}>
                            <View style={styles.rowContainer}>
                                <MIcons name="map-marker" size={15}></MIcons>
                                <Text numberOfLines={1}>
                                    {orderAddress}
                                </Text>
                            </View>
                        </Text>
                        <Text style={styles.priceText}>
                            {item.items && item.items.length > 0 
                                ? `$${(totalPrice / 100).toFixed(2)}` // Backend prices are in cents
                                : `$${(orderPrice / 100).toFixed(2)} x ${orderQuantity} = $${((orderPrice / 100) * orderQuantity).toFixed(2)}` // Mock format also in cents
                            }
                        </Text>
                        <Spacer size={5} />
                        {orderStatus === 'pending' && (
                            <Text style={styles.title} numberOfLines={1}>
                                Pickup Date & Time: May 4,2025 - 6:00PM
                            </Text>
                        )}
                        <View style={{ flexWrap: 'wrap' }}>
                            <Text 
                                style={{ 
                                    backgroundColor: orderStatus === 'pending' ? '#FFA500' : 'green', 
                                    color: 'white', 
                                    ...styles.status 
                                }} 
                                numberOfLines={1}
                            >
                                {orderStatus === 'pending' ? 'Pending' : 'Completed'}
                            </Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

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
                <Text style={styles.emptySubText}>Orders will appear here</Text>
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
            />
        </View>
    );
};

const styles = StyleSheet.create({
    itemContainer: {
        minHeight: 55, 
        borderRadius: 10,
        flex: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        backgroundColor: 'white',
        marginVertical: 6,
        flexDirection: 'row',
        marginHorizontal: 2
    },
    imageStyle: {
        width: '100%',
        height: '100%',
        borderRadius: 10
    },
    detailsContainer: {
        paddingLeft: 5, 
        paddingVertical: 5, 
        paddingRight: 10
    },
    title: {
        fontWeight: 'bold', 
        fontSize: 12
    },
    priceText: {
        fontWeight: 'bold', 
        fontSize: 10, 
        color: config.colors.background
    },
    status: {
        fontWeight: 'bold', 
        fontSize: 12, 
        paddingHorizontal: 5, 
        borderRadius: 5
    },
    loadingText: {
        fontSize: 16,
        color: config.colors.background,
        fontWeight: 'bold'
    },
    emptyText: {
        fontSize: 18,
        color: config.colors.background,
        fontWeight: 'bold',
        marginBottom: 10
    },
    emptySubText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center'
    }
});

export default SellerOrders;