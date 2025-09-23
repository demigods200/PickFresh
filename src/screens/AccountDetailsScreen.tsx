import { useMutation } from "@apollo/client";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ImagePickerResponse, launchImageLibrary, MediaType, PhotoQuality } from 'react-native-image-picker';
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import user from "../api/gaphql/mutations/user";
import { Spacer } from "../components/atoms";
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { ProfileStackParamList } from "../types/navigation";

const AccountDetails = () => {
    const navigation = useNavigation<NavigationProp<ProfileStackParamList>>()
    const [updateUser] = useMutation(user.UPDATE_USER_PROFILE)
    const { setUser, user: userStorage } = useUserStore()

    const [isUpdating, setIsUpdating] = useState(false)
    const [localUserData, setLocalUserData] = useState({
        firstName: userStorage?.firstName || '',
        lastName: userStorage?.lastName || '',
        email: userStorage?.email || '',
        phoneNumber: userStorage?.phoneNumber || '',
        // profileImage: userStorage?.profileImage || '', // Commented out - backend not ready
        userType: userStorage?.userType || null,
        address: {
            street: (userStorage?.address as any)?.street || '',
            city: (userStorage?.address as any)?.city || '',
            state: (userStorage?.address as any)?.state || '',
            zipcode: (userStorage?.address as any)?.zipcode || '',
            country: (userStorage?.address as any)?.country || 'United States',
        }
    });
    const [refreshKey, setRefreshKey] = useState(0);


    // Update local data when userStorage changes (e.g., after login)
    useEffect(() => {
        if (userStorage) {
            setLocalUserData({
                firstName: userStorage.firstName || '',
                lastName: userStorage.lastName || '',
                email: userStorage.email || '',
                phoneNumber: userStorage.phoneNumber || '',
                // profileImage: userStorage.profileImage || '', // Commented out - backend not ready
                userType: userStorage.userType || null,
                address: {
                    street: (userStorage.address as any)?.street || '',
                    city: (userStorage.address as any)?.city || '',
                    state: (userStorage.address as any)?.state || '',
                    zipcode: (userStorage.address as any)?.zipcode || '',
                    country: (userStorage.address as any)?.country || 'United States',
                }
            })
        }
    }, [userStorage?.id]) // Only update when user ID changes (login/logout)

    // Image picker function
    const selectProfileImage = useCallback(() => {
        const options = {
            mediaType: 'photo' as MediaType,
            includeBase64: false,
            maxHeight: 2000,
            maxWidth: 2000,
            quality: 0.8 as PhotoQuality,
        };

        launchImageLibrary(options, (response: ImagePickerResponse) => {
            if (response.didCancel || response.errorMessage) {
                return;
            }

            if (response.assets && response.assets[0]) {
                const asset = response.assets[0];
                if (asset.uri) {
                    // setLocalUserData(prev => ({
                    //     ...prev,
                    //     profileImage: asset.uri || ''
                    // })); // Commented out - backend not ready
                }
            }
        });
    }, []);

    // User type selector function
    const selectUserType = useCallback(() => {
        Alert.alert(
            'Select User Type',
            'Choose your account type',
            [
                {
                    text: 'Buyer',
                    onPress: () => setLocalUserData(prev => ({ ...prev, userType: 'buyer' }))
                },
                {
                    text: 'Seller',
                    onPress: () => setLocalUserData(prev => ({ ...prev, userType: 'seller' }))
                },
                {
                    text: 'Cancel',
                    style: 'cancel'
                }
            ]
        );
    }, []);

    // Simplified user details - use local data instead of directly from Zustand store
    const userDetails = useMemo(() => {
        return [
            // { label: 'Profile Image', value: localUserData.profileImage, key: 'profile_image', isImage: true }, // Commented out - backend not ready
            { label: 'User Type', value: localUserData.userType || '', key: 'user_type', isSelector: true },
            { label: 'First Name', value: localUserData.firstName, key: 'first_name' },
            { label: 'Last Name', value: localUserData.lastName, key: 'last_name' },
            { label: 'Email', value: localUserData.email, key: 'email' },
            { label: 'Phone Number', value: localUserData.phoneNumber, key: 'phone' },
            { label: 'Street Address', value: localUserData.address.street, key: 'street' },
            { label: 'City', value: localUserData.address.city, key: 'city' },
            { label: 'State', value: localUserData.address.state, key: 'state' },
            { label: 'Zip Code', value: localUserData.address.zipcode, key: 'zipcode' },
            { label: 'Country', value: localUserData.address.country, key: 'country' },
        ];
    }, [localUserData.firstName, localUserData.lastName, localUserData.email, localUserData.phoneNumber, localUserData.userType, localUserData.address, refreshKey])

    // Validation function for required fields
    const validateRequiredFields = useCallback(() => {
        const missingFields = [];
        
        if (!localUserData.firstName?.trim()) {
            missingFields.push('First Name');
        }
        if (!localUserData.lastName?.trim()) {
            missingFields.push('Last Name');
        }
        if (!localUserData.phoneNumber?.trim()) {
            missingFields.push('Phone Number');
        }
        if (!localUserData.userType && localUserData.userType !== undefined) {
            missingFields.push('User Type');
        }
        
        return missingFields;
    }, [localUserData]);

    // Simplified save function
    const saveUserDetails = useCallback(async () => {
        if (!userStorage?.id) {
            Alert.alert('Error', 'User ID not found. Please log in again.');
            return;
        }

        // Validate required fields
        const missingFields = validateRequiredFields();
        if (missingFields.length > 0) {
            Alert.alert(
                'Missing Required Information',
                `Please fill out the following required fields:\n\n• ${missingFields.join('\n• ')}`,
                [{ text: 'OK' }]
            );
            return;
        }

        setIsUpdating(true);
        try {
            console.log('🚀 AccountDetails: Sending update with:', {
                id: userStorage.id,
                firstName: localUserData.firstName,
                lastName: localUserData.lastName,
                phoneNumber: localUserData.phoneNumber,
                userType: localUserData.userType
            });

            const updateRes = await updateUser({
                variables: {
                    input: {
                        id: userStorage.id,
                        firstName: localUserData.firstName,
                        lastName: localUserData.lastName,
                        phoneNumber: localUserData.phoneNumber,
                        userType: localUserData.userType || undefined,
                        address: {
                            street: localUserData.address.street,
                            city: localUserData.address.city,
                            state: localUserData.address.state,
                            zipcode: localUserData.address.zipcode,
                            country: localUserData.address.country,
                        }
                    }
                }
            })

            console.log('📡 AccountDetails: RAW BACKEND RESPONSE:', JSON.stringify(updateRes, null, 2));

            if (updateRes.data?.updateUser) {
                // Use the user's input values from localUserData, not the backend response
                // This ensures the data the user just entered is preserved
                const updatedUser = {
                    ...userStorage,
                    id: updateRes.data.updateUser.id || userStorage.id,
                    email: updateRes.data.updateUser.email || userStorage.email,
                    firstName: localUserData.firstName,
                    lastName: localUserData.lastName,
                    phoneNumber: localUserData.phoneNumber,
                    // profileImage: localUserData.profileImage, // Commented out - backend not ready
                    userType: localUserData.userType || undefined,
                    address: {
                        street: localUserData.address.street,
                        city: localUserData.address.city,
                        state: localUserData.address.state,
                        zipcode: localUserData.address.zipcode,
                        country: localUserData.address.country,
                    }
                };
                
                setUser(updatedUser);
                
                // Force refresh to ensure UI updates
                setRefreshKey(prev => prev + 1);
                
                Alert.alert('Success', 'User details updated successfully.', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            } else {
                console.log('❌ NO UPDATE DATA IN RESPONSE');
                console.log('Response structure:', Object.keys(updateRes.data || {}));
                Alert.alert('Error', 'No data returned from server. Please try again.');
            }

        } catch (error: any) {
            console.error('❌ AccountDetails: Save failed:', error);
            console.error('❌ AccountDetails: Error details:', {
                message: error.message,
                graphQLErrors: error.graphQLErrors,
                networkError: error.networkError
            });
            
            Alert.alert('Error', 'Failed to update user details. Please try again later.');
        } finally {
            setIsUpdating(false);
        }

    }, [userStorage, localUserData, setUser, updateUser, navigation]);

    // Save button component
    const SaveButton = () => (
        <TouchableOpacity 
            style={styles.saveButton} 
            onPress={saveUserDetails}
            disabled={isUpdating}
        >
            {isUpdating ? (
                <ActivityIndicator size="small" color="white" />
            ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
        </TouchableOpacity>
    )

    // Simplified update function
    const updateUserDetails = useCallback((key: string, value: any) => {
        setLocalUserData(prev => {
            const updated = { ...prev };
            switch (key) {
                case 'first_name':
                    updated.firstName = value;
                    break;
                case 'last_name':
                    updated.lastName = value;
                    break;
                case 'phone':
                    updated.phoneNumber = value;
                    break;
                case 'street':
                    updated.address = { ...updated.address, street: value };
                    break;
                case 'city':
                    updated.address = { ...updated.address, city: value };
                    break;
                case 'state':
                    updated.address = { ...updated.address, state: value };
                    break;
                case 'zipcode':
                    updated.address = { ...updated.address, zipcode: value };
                    break;
                case 'country':
                    updated.address = { ...updated.address, country: value };
                    break;
                default:
                    break;
            }
            return updated;
        });
    }, [])

    // Simplified render function
    const renderDetails = ({ item }: { item: { label: string; value: string, key: string, isImage?: boolean, isSelector?: boolean } }) => {
        const isEditable = item.key !== 'email' && item.key !== 'country';
        const isImageField = item.isImage;
        const isSelectorField = item.isSelector;
        
        if (isImageField) {
            return (
                <TouchableOpacity 
                    onPress={selectProfileImage}
                    style={[styles.detailsContainer, styles.imageContainer]}
                >
                    <Text style={{ fontSize: 14 }}>{item.label}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {item.value ? (
                            <Image 
                                source={{ uri: item.value }} 
                                style={styles.profileImage}
                                resizeMode="cover"
                            />
                        ) : (
                            <View style={styles.placeholderImage}>
                                <MIcons name="camera" size={24} color={config.colors.darkGray} />
                            </View>
                        )}
                        <Spacer horizontal size={5} />
                        <MIcons name="chevron-right" size={20} color={config.colors.darkGray} />
                    </View>
                </TouchableOpacity>
            );
        }
        
        if (isSelectorField) {
            return (
                <TouchableOpacity 
                    onPress={selectUserType}
                    style={styles.detailsContainer}
                >
                    <Text style={{ fontSize: 14 }}>{item.label}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ 
                            color: config.colors.darkGray,
                            textTransform: 'capitalize',
                            fontWeight: '500'
                        }}>
                            {item.value}
                        </Text>
                        <Spacer horizontal size={5} />
                        <MIcons name="chevron-down" size={20} color={config.colors.darkGray} />
                    </View>
                </TouchableOpacity>
            );
        }
        
        return (
            <TouchableOpacity 
                disabled={!isEditable} 
                onPress={() => navigation.navigate('EditDetail', { 
                    title: item.label, 
                    value: item.value, 
                    key: item.key, 
                    updateUserDetails: updateUserDetails 
                })} 
                style={styles.detailsContainer}
            >
                <Text style={{ fontSize: 14 }}>{item.label}</Text>
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ color: config.colors.darkGray }}>{item.value}</Text>
                    <Spacer horizontal size={5} />
                   { isEditable && <MIcons name="chevron-right" size={20} color={config.colors.darkGray} />}
                </View>
            </TouchableOpacity>
        )
    }

    // Simplified key extractor
    const keyExtractor = (item: { key: string }) => item.key

    return (
        <View style={styles.mainContainer}>
            <Spacer />
            <FlatList 
                data={userDetails} 
                renderItem={renderDetails}
                keyExtractor={keyExtractor}
                removeClippedSubviews={true}
                maxToRenderPerBatch={10}
                windowSize={10}
                initialNumToRender={4}
            />

            <Modal
                visible={isUpdating}
                transparent
                animationType="fade"
                statusBarTranslucent
            >
                <View style={styles.modalOverlay}>
                    <ActivityIndicator size="large" color={config.colors.brandGreen} />
                </View>
            </Modal>
            <SaveButton />
        </View>
    )
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1, 
        backgroundColor: 'white',
        paddingHorizontal: 15
    },
    detailsContainer: {
        borderRadius: 4, 
        borderColor: config.colors.lightGray, 
        borderWidth: 1, 
        height: 35, 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginVertical: 4, 
        paddingHorizontal: 10,
        backgroundColor: 'white',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveButton: {
        backgroundColor: config.colors.brandGreen,
        padding: 10,
        marginBottom: 10,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    imageContainer: {
        height: 60, // Taller container for image
    },
    profileImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: config.colors.lightGray,
    },
    placeholderImage: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: config.colors.lightGray,
        backgroundColor: config.colors.lightGray,
        justifyContent: 'center',
        alignItems: 'center',
    },
})

export default AccountDetails;