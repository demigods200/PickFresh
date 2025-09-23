import { StackScreenProps } from "@react-navigation/stack";
import moment from "moment";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Image, PanResponder, ScrollView, Text, TouchableOpacity, View } from "react-native";
import MIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { Button, Spacer } from "../components/atoms";
import userService from "../services/userService";
import useProductStore from "../store/productStore";
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { BrowseStackParamList } from "../types/navigation";

type ProductDetailScreenProps = StackScreenProps<
	BrowseStackParamList,
	"ProductDetails"
>;

type ProductItemType = {
	__typename?: string;
	address: {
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
	seller: string; // This is now the seller ID
	size: string;
	subCategory: string;
	type: string;
	unit: string;
	updatedAt: string;
	variety: string;
};

const ProductDetailScreen = ({
	route,
	navigation,
}: ProductDetailScreenProps) => {
	const { item, isSeller } = route.params;
	console.log("item", item.address?.zipcode);
	console.log("isSeller", isSeller);
	console.log("item", item.quantity);
	console.log("item", item.size);
	const [sellerDisplayName, setSellerDisplayName] =
		useState<string>("Loading...");
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [isAutoPlaying, setIsAutoPlaying] = useState(true);
	const [lastInteraction, setLastInteraction] = useState(Date.now());
	const autoPlayRef = useRef<NodeJS.Timeout | null>(null);
	const { user } = useUserStore();
	const { setFormData, setMode, setCurrentProductId } = useProductStore();
	
	// Get screen dimensions for carousel
	const screenWidth = Dimensions.get('window').width;
	const imageWidth = 180; // Fixed width like original image

	console.log("user", user);

	// Process image URIs using Pattern 2 (manual conversion)
	const processImageUris = (photos: any[]): string[] => {
		if (!photos || !Array.isArray(photos)) return [];
		
		return photos.map(photo => {
			if (!photo || typeof photo !== 'string') return '';
			
			// Pattern 2: Manual conversion logic
			if (photo.startsWith('http')) {
				// Remote image - use uri format
				return photo;
			} else if (photo.includes('\\')) {
				// Windows path - convert to web URL
				const fileName = photo.split('\\').pop();
				return `https://pickfresh.ngrok.app/uploads/${fileName}`;
			} else if (photo.includes('/')) {
				// Unix path - extract filename from path
				const fileName = photo.split('/').pop();
				return `https://pickfresh.ngrok.app/uploads/${fileName}`;
			} else {
				// If it's just a filename, use it directly
				return `https://pickfresh.ngrok.app/uploads/${photo}`;
			}
		}).filter(uri => uri !== '');
	};

	// Get processed image URIs
	const imageUris = processImageUris(item.photos || []);
	const defaultImage = require("../images/default.png");

	// Handle user interaction (pause auto-play)
	const handleUserInteraction = () => {
		setIsAutoPlaying(false);
		setLastInteraction(Date.now());
		
		// Resume auto-play after 8 seconds of inactivity
		setTimeout(() => {
			setIsAutoPlaying(true);
		}, 8000);
	};

	// Auto-play timer effect
	useEffect(() => {
		if (imageUris.length <= 1 || !isAutoPlaying) {
			if (autoPlayRef.current) {
				clearInterval(autoPlayRef.current);
				autoPlayRef.current = null;
			}
			return;
		}

		autoPlayRef.current = setInterval(() => {
			setCurrentImageIndex(prev => 
				prev === imageUris.length - 1 ? 0 : prev + 1
			);
		}, 4000); // 4 seconds

		return () => {
			if (autoPlayRef.current) {
				clearInterval(autoPlayRef.current);
				autoPlayRef.current = null;
			}
		};
	}, [imageUris.length, isAutoPlaying]);

	// Pan responder for swipe gestures
	const panResponder = PanResponder.create({
		onMoveShouldSetPanResponder: (evt, gestureState) => {
			return Math.abs(gestureState.dx) > 10;
		},
		onPanResponderRelease: (evt, gestureState) => {
			handleUserInteraction();
			
			if (gestureState.dx > 50) {
				// Swipe right - previous image
				setCurrentImageIndex(prev => 
					prev === 0 ? imageUris.length - 1 : prev - 1
				);
			} else if (gestureState.dx < -50) {
				// Swipe left - next image
				setCurrentImageIndex(prev => 
					prev === imageUris.length - 1 ? 0 : prev + 1
				);
			}
		},
	});

	// Fetch seller display name when component mounts
	useEffect(() => {
		const fetchSellerName = async () => {
			try {
				const displayName = await userService.getSellerDisplayName(
					item.seller
				);
				setSellerDisplayName(displayName);
			} catch (error) {
				console.error("Error fetching seller name:", error);
				setSellerDisplayName("Unknown Seller");
			}
		};

		if (item.seller) {
			fetchSellerName();
		}
	}, [item.seller]);

	// Handle pickup button press (validation is now handled in Browse.tsx)
	const handlePickupPress = () => {
		// Navigate directly to PayScreen since validation is handled earlier
		navigation.navigate("PayScreen", {
			productId: item.id,
			sellerId: item.seller,
			name: item.name,
			variety: item.variety,
			price: item.price,
			quantity: item.quantity,
			unit: item.unit,
			stocks: item.quantity,
			size: item.size,
			image: item.photos[0],
			pickupSchedule: item.pickupSchedule || {
				date: "",
				endTime: "",
				startTime: "",
				repeat: "",
				__typename: "PickupSchedule",
			},
		});
	};

	const pickupSchedule = item.pickupSchedule?.date
		? moment(item.pickupSchedule.date).format("MMM DD, YYYY")
		: "";

	// Render image carousel
	const renderImageCarousel = () => {
		if (imageUris.length === 0) {
			// No images - show default placeholder
			return (
				<View style={{ alignItems: "center" }}>
					<Image
						source={defaultImage}
						resizeMode="cover"
						style={{ width: 180, height: 180, borderRadius: 10 }}
					/>
				</View>
			);
		}

		if (imageUris.length === 1) {
			// Single image - show without carousel
			return (
				<View style={{ alignItems: "center" }}>
					<Image
						source={{ uri: imageUris[0] }}
						resizeMode="cover"
						style={{ width: 180, height: 180, borderRadius: 10 }}
					/>
				</View>
			);
		}

		// Multiple images - show hybrid carousel
		return (
			<View style={{ alignItems: "center" }}>
				{/* Current image display with swipe gestures */}
				<View {...panResponder.panHandlers}>
					<Image
						source={{ uri: imageUris[currentImageIndex] }}
						resizeMode="cover"
						style={{ width: 180, height: 180, borderRadius: 10 }}
					/>
				</View>
				
				{/* Compact navigation dots */}
				<View style={{ 
					flexDirection: 'row', 
					justifyContent: 'center', 
					alignItems: 'center',
					marginTop: 8
				}}>
					{imageUris.map((_, index) => (
						<TouchableOpacity
							key={index}
							onPress={() => {
								setCurrentImageIndex(index);
								handleUserInteraction();
							}}
							style={{
								width: 6,
								height: 6,
								borderRadius: 3,
								backgroundColor: index === currentImageIndex 
									? config.colors.background 
									: '#ccc',
								marginHorizontal: 3
							}}
						/>
					))}
				</View>
				
				{/* Small image counter with auto-play indicator */}
				<View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
					<Text style={{ 
						fontSize: 10, 
						color: '#999'
					}}>
						{currentImageIndex + 1}/{imageUris.length}
					</Text>
					{isAutoPlaying && (
						<View style={{
							width: 4,
							height: 4,
							borderRadius: 2,
							backgroundColor: config.colors.background,
							marginLeft: 6
						}} />
					)}
				</View>
			</View>
		);
	};

	const renderPickupSchedule = () => {
		if (!item.pickupSchedule) return null;
		return (
			<View style={{ flexDirection: "row", alignItems: "center" }}>
				<MIcons
					name="calendar-clock"
					size={20}
					color={config.colors.background}
				/>
				<Spacer horizontal size={10} />
				<Text style={{ fontSize: 16 }}>Pickup Time: </Text>
				<View>
					<Text
						style={{ fontSize: 16, fontWeight: "bold" }}
					>{`${moment(
						item.pickupSchedule.startTime,
						"HH:mm:ss"
					).format("h:mm A")} - ${moment(
						item.pickupSchedule.endTime,
						"HH:mm:ss"
					).format("h:mm A")}`}</Text>
					<Text style={{ fontSize: 16, fontWeight: "bold" }}>
						{pickupSchedule}
					</Text>
				</View>
			</View>
		);
	};

	return (
		<ScrollView
			style={{
				flex: 1,
				backgroundColor: "white",
				paddingVertical: 20,
				paddingHorizontal: 15,
			}}
		>
			<View style={{ alignItems: "center" }}>
				{renderImageCarousel()}
				<Spacer />
				<View style={{ alignItems: "center" }}>
					<Text
						style={{ fontSize: 20, fontWeight: "bold" }}
					>{`${item?.name} ${item?.variety ? `(${item?.variety})` : ''}`}</Text>
					<View
						style={{ flexDirection: "row", alignItems: "flex-end" }}
					>
						<Text
							style={{
								fontWeight: "bold",
								fontSize: 16,
								color: config.colors.background,
							}}
						>{`$${((item?.price as number) / 100).toFixed(
							2
						)}`}</Text>
						<Spacer horizontal size={5} />
						<Text
							style={{
								fontSize: 12,
								bottom: 2,
								color: config.colors.darkGray,
							}}
						>{`/ ${item?.quantity} ${item?.unit} - ${item?.size}`}</Text>
					</View>
				</View>
				<Spacer size={25} />
			</View>
			<View style={{ flex: 1 }}>
				{/* <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center' }} onPress={() => navigation.navigate('SellerProfile', {id: data?.name as string})}> */}
				<TouchableOpacity
					style={{ flexDirection: "row", alignItems: "center" }}
					onPress={() => navigation.navigate('SellerProfile', {id: item.seller})}
				>
					<MIcons
						name="account"
						size={20}
						color={config.colors.background}
					/>
					<Spacer horizontal size={10} />
					<Text style={{ fontSize: 16 }}>{sellerDisplayName}</Text>
				</TouchableOpacity>
				<Spacer size={10} />
				{/* <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={20} color='orange' />
                    <Spacer horizontal size={10} />
                    <Text style={{ fontSize: 16 }}>{`${data?.rating.toFixed(2)} (${data?.numberOfRates})`}</Text>
                </View>
                <Spacer size={10} /> */}
				<View
					style={{ flexDirection: "row", alignItems: "flex-start" }}
				>
					<MIcons
						name="calendar-clock"
						size={20}
						color={config.colors.background}
					/>
					<Spacer horizontal size={10} />
					<Text style={{ fontSize: 16 }}>Pickup Time: </Text>
					<View>
						<Text
							style={{ fontSize: 16, fontWeight: "bold" }}
						>{`${moment(
							item.pickupSchedule?.startTime,
							"HH:mm:ss"
						).format("h:mm A")} - ${moment(
							item.pickupSchedule?.endTime,
							"HH:mm:ss"
						).format("h:mm A")}`}</Text>
						<Text style={{ fontSize: 16, fontWeight: "bold" }}>
							{pickupSchedule}
						</Text>
					</View>
				</View>
				<Spacer size={10} />
				<View
					style={{
						backgroundColor: config.colors.lightGray,
						height: 1,
					}}
				/>
				<Spacer />
				<View
					style={{
						flexDirection: "row",
						alignItems: "center",
						width: "90%",
					}}
				>
					<MIcons
						name="map-marker"
						size={20}
						color={config.colors.background}
					/>
					<Spacer horizontal size={10} />
					<Text
						style={{ fontSize: 16 }}
					>{`${item.address?.street}, ${item.address?.city}, ${item.address?.state} ${item.address?.zipcode}, ${item.address?.country}`}</Text>
				</View>
				<Spacer />
				<View
					style={{
						backgroundColor: config.colors.lightGray,
						height: 1,
					}}
				/>
				<Spacer />
				<Text
					style={{
						fontSize: 14,
						textAlign: "justify",
						color: config.colors.background,
					}}
				>
					{item?.description}
				</Text>
				<Spacer />
				<View
					style={{
						backgroundColor: config.colors.lightGray,
						height: 1,
					}}
				/>
				<Spacer />
				{/* <Text style={{ fontSize: 14, fontWeight: 'bold'}}>Reviews: 4.5 / 5.0</Text>
                <Spacer /> */}
				{/* <FlatList data={mockComments} scrollEnabled={false} renderItem={renderComments} /> */}
				{/* <Text style={{ fontSize: 14 }}>Pickup Experience: </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='orange' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 14 }}>4.6</Text>
                </View>
                <Spacer size={5} />
                <Text style={{ fontSize: 14 }}>Freshness: </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <Spacer horizontal size={15} color='orange' />
                    <Text style={{ fontSize: 14 }}>3.5</Text>
                </View>
                <Spacer size={5} />
                <Text style={{ fontSize: 14 }}>Flavor: </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <MIcons name='star' size={15} color='orange' />
                    <Spacer horizontal size={5} />
                    <Text style={{ fontSize: 14 }}>5</Text>
                </View> */}
				<Spacer />
				{isSeller ? (
					<Button
						mode="dark"
						title="Edit Product"
						onPress={() => {
							console.log("detail product id", item.id);
							
							// Update productStore with current product data
							setFormData({
								id: item.id,
								seller: item.seller,
								name: item.name,
								category: item.category,
								subCategory: item.subCategory,
								type: item.type,
								variety: item.variety,
								description: item.description,
								price: item.price,
								quantity: item.quantity,
								unit: item.unit,
								size: item.size,
								bagsAvailable: item.bagsAvailable,
								address: {
									street: item.address?.street || '',
									city: item.address?.city || '',
									state: item.address?.state || '',
									country: item.address?.country || '',
									zipcode: item.address?.zipcode || ''
								},
								pickupSchedule: {
									date: item.pickupSchedule?.date ? new Date(item.pickupSchedule.date) : null,
									startTime: item.pickupSchedule?.startTime ? new Date(`2000-01-01T${item.pickupSchedule.startTime}`) : null,
									endTime: item.pickupSchedule?.endTime ? new Date(`2000-01-01T${item.pickupSchedule.endTime}`) : null,
									repeat: item.pickupSchedule?.repeat || 'One-time'
								},
								photos: item.photos?.map((photo: string) => ({
									uri: photo,
									type: 'image/jpeg',
									name: 'product-image.jpg'
								})) || []
							});
							
							// Set edit mode and product ID
							setMode('edit');
							setCurrentProductId(item.id);
							
							// Navigate to AddProduct screen
							navigation.navigate("AddProduct", {
								mode: "edit",
								productId: item.id,
							});
						}}
					/>
				) : (
					<Button
						mode="green"
						title="Pickup"
						onPress={handlePickupPress}
					/>
				)}
				<Spacer size={40} />
			</View>
		</ScrollView>
	);
};

export default ProductDetailScreen;
