import { useQuery } from "@apollo/client";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Text, View } from "react-native";
import products from "../api/gaphql/queries/products";
import { mockProducts } from "../api/mockData";
import { Button, ProductItem, Spacer } from "../components/atoms";
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";
import {
	checkEssentialUserInfo,
	getMissingEssentialFields,
} from "../utils/validation/profileValidation";

type ProductItemType = {
	__typename?: string;
	address: {
		__typename: string;
		street: string;
		city: string;
		state: string;
		zipcode: string;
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
		repeat: string;
	} | null;
	price: number;
	quantity: number;
	seller: string;
	size: string;
	subCategory: string;
	type: string;
	unit: string;
	updatedAt: string;
	variety: string;
};

const StoreProducts = ({ navigation }: ProfileScreenProps) => {
	const { user } = useUserStore();
	const [isNavigating, setIsNavigating] = useState(false);
	const [appInitializationComplete, setAppInitializationComplete] = useState(false);

	// Backend API integration with fallback to mock data
	const {
		data: productsData,
		loading,
		error,
		refetch,
	} = useQuery(products.GET_PRODUCTS, {
		errorPolicy: "all",
		onError: (error) => {
			console.warn(
				"StoreProducts: Backend query failed, falling back to mock data:",
				error
			);
		},
	});

	// Fallback to mock data if backend fails or no data
	const fallbackData = { products: mockProducts };
	const data = productsData || fallbackData;

	const [storeProducts, setProducts] = useState([]);

	// Log data source for debugging
	useEffect(() => {
		if (productsData) {
			console.log(
				"✅ StoreProducts: Using backend data, products count:",
				productsData.products?.length
			);
		} else {
			console.log(
				"⚠️ StoreProducts: Backend data not available, using mock data, products count:",
				mockProducts.length
			);
		}
	}, [productsData]);

	// Check if app initialization is complete
	useEffect(() => {
		// App is ready when user data is loaded and not loading
		const userReady = user && user.id;
		const notLoading = !loading;
		
		const ready = userReady && notLoading;
		
		console.log("🔍 App initialization check:", {
			userReady,
			notLoading,
			ready
		});
		
		setAppInitializationComplete(ready);
	}, [user, loading]);

	// Filter products to show only current seller's products
	useEffect(() => {
		console.log("🔍 StoreProducts: Filter effect triggered");
		console.log("🔍 StoreProducts: data exists:", !!data);
		console.log(
			"🔍 StoreProducts: data.products:",
			data?.products?.length || 0
		);
		console.log("🔍 StoreProducts: user exists:", !!user);
		console.log("🔍 StoreProducts: user.id:", user?.id);

		if (data?.products && user?.id) {
			console.log(
				"🔍 StoreProducts: Filtering products for seller ID:",
				user.id
			);
			console.log(
				"🔍 StoreProducts: Total products:",
				data.products.length
			);

			// Log first few products to see their seller IDs
			console.log(
				"🔍 StoreProducts: First 3 products:",
				data.products
					.slice(0, 3)
					.map((p) => ({ id: p.id, name: p.name, seller: p.seller }))
			);

			const filteredProducts = data.products.filter((product) => {
				const matches = product.seller === user.id;
				console.log(
					`🔍 StoreProducts: Product ${product.name} (seller: ${product.seller}) matches user ${user.id}:`,
					matches
				);
				return matches;
			});

			// Sort products by creation time (newest to oldest)
			const sortedProducts = filteredProducts.sort((a, b) => {
				return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
			});

			console.log(
				"🔍 StoreProducts: Seller products found:",
				filteredProducts.length
			);
			console.log(
				"🔍 StoreProducts: Sorted products by creation time:",
				sortedProducts.map((p) => ({
					id: p.id,
					name: p.name,
					seller: p.seller,
					createdAt: p.createdAt,
				}))
			);

			setProducts(sortedProducts);
		} else {
			console.log(
				"🔍 StoreProducts: Not filtering - missing data or user ID"
			);
			setProducts([]);
		}
	}, [data?.products, user?.id]);

	useFocusEffect(
		useCallback(() => {
			// Only refresh data when screen is actually focused
			if (navigation.isFocused()) {
				const refreshData = async () => {
					console.log("🔄 StoreProducts: Refreshing data...");
					const result = await refetch();
					if (result.data?.products) {
						console.log(
							"✅ StoreProducts: Data refreshed, products count:",
							result.data.products.length
						);
						// The filtering useEffect will handle setting the filtered products
					}
				};
				refreshData();
			}
		}, [refetch, navigation])
	);

	// Handle Add Product button press with validation
	const handleAddProduct = () => {
		if (!user) {
			Alert.alert("Error", "User not found. Please log in again.");
			return;
		}

		if (!checkEssentialUserInfo(user)) {
			const missingFields = getMissingEssentialFields(user);
			Alert.alert(
				"Complete Your Profile",
				`Please complete your profile information to add products:\n\n• ${missingFields.join(
					"\n• "
				)}`,
				[
					{
						text: "Complete Profile",
						onPress: () => {
							// Navigate to ProfileStack first, then to AccountDetails
							navigation.navigate("ProfileStack");
							// Use setTimeout to ensure ProfileStack is loaded before navigating to AccountDetails
							setTimeout(() => {
								navigation.navigate("AccountDetails");
							}, 100);
						},
					},
				]
			);
			return;
		}

		// If profile is complete, navigate to AddProduct
		navigation.navigate("AddProduct");
	};

	const renderItem = ({ item }: { item: ProductItemType }) => {
		return (
			<ProductItem
                key={item.id}
				variety={item.variety}
				numberOfRates={0}
				type={item.type}
				image={item.photos}
				location={item.address}
				// location={item.address || { __typename: 'Address', street: '', city: '', state: '', country: '', zipcode: '' }}
				price={item.price}
				quantity={item.quantity}
				title={item.name}
				fromSeller
				rating={0}
				seller={item.seller}
				size={item.size}
				unit={item.unit}
				onPress={() => {
					console.log('🔄 Product click started:', {
						productId: item.id,
						productName: item.name,
						isNavigating,
						appInitializationComplete,
						user: user?.id,
						timestamp: new Date().toISOString()
					});
					
					// Guard: Prevent multiple navigation calls
					if (isNavigating) {
						console.log('🚫 Navigation already in progress, ignoring click');
						return;
					}
					
					// Simple check: If not ready, just return early
					if (!appInitializationComplete) {
						console.log('⏳ App not ready, please wait a moment');
						return;
					}
					
					console.log('✅ App ready, navigating...');
					setIsNavigating(true);
					
					// Navigate immediately - no async operations
					navigation.navigate("ProductDetails", {
						item: item,
						isSeller: true,
					});
					
					// Reset navigation state after a brief moment
					setTimeout(() => {
						setIsNavigating(false);
					}, 1000);
					
					console.log('✅ Navigation completed');
				}}
			/>
		);
	};

	// Show loading state
	if (loading && storeProducts.length === 0) {
		return (
			<View
				style={{
					flex: 1,
					justifyContent: "center",
					alignItems: "center",
				}}
			>
				<ActivityIndicator
					size={"large"}
					color={config.colors.background}
				/>
			</View>
		);
	}

	// Show error state if backend fails and no mock data
	if (error && storeProducts.length === 0) {
		return (
			<View
				style={{
					flex: 1,
					justifyContent: "center",
					alignItems: "center",
					padding: 20,
				}}
			>
				<Text
					style={{
						fontSize: 16,
						color: "#666",
						textAlign: "center",
						marginBottom: 10,
					}}
				>
					Unable to connect to backend
				</Text>
				<Text
					style={{ fontSize: 14, color: "#999", textAlign: "center" }}
				>
					Showing mock data instead
				</Text>
			</View>
		);
	}

	return (
		<View style={{ flex: 1, padding: 16 }}>
			<Button
				title="Add Product"
				mode="green"
				onPress={handleAddProduct}
			/>
			<Spacer />
			{console.log(
				"🔍 StoreProducts: Rendering - storeProducts.length:",
				storeProducts.length
			)}
			{storeProducts.length === 0 ? (
				<View
					style={{
						flex: 1,
						justifyContent: "center",
						alignItems: "center",
						padding: 20,
					}}
				>
					<Text
						style={{
							fontSize: 18,
							color: "#666",
							fontWeight: "bold",
							marginBottom: 10,
						}}
					>
						No Products Found
					</Text>
					<Text
						style={{
							fontSize: 14,
							color: "#999",
							textAlign: "center",
							marginBottom: 20,
						}}
					>
						You haven't added any products yet. Start by adding your
						first product!
					</Text>
				</View>
			) : (
				<FlatList
					data={storeProducts}
					renderItem={renderItem}
					keyExtractor={(item) => item.id}
					showsVerticalScrollIndicator={false}
				/>
			)}
		</View>
	);
};

export default StoreProducts;
