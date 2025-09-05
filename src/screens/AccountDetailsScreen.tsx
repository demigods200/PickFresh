import { useMutation } from "@apollo/client";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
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
    });
    const [refreshKey, setRefreshKey] = useState(0);

    // Update local data when userStorage changes (e.g., after login)
    useEffect(() => {
        if (userStorage) {
            setLocalUserData({
                firstName: userStorage.firstName || '',
                lastName: userStorage.lastName || '',
                email: userStorage.email || '',
                phoneNumber: userStorage.phoneNumber || ''
            })
        }
    }, [userStorage?.id]) // Only update when user ID changes (login/logout)

    // Simplified user details - use local data instead of directly from Zustand store
    const userDetails = useMemo(() => {
        console.log('🔄 AccountDetails: userDetails recalculating with localUserData:', localUserData);
        return [
            { label: 'First Name', value: localUserData.firstName, key: 'first_name' },
            { label: 'Last Name', value: localUserData.lastName, key: 'last_name' },
            { label: 'Email', value: localUserData.email, key: 'email' },
            { label: 'Phone Number', value: localUserData.phoneNumber, key: 'phone' },
        ];
    }, [localUserData.firstName, localUserData.lastName, localUserData.email, localUserData.phoneNumber, refreshKey])

    // Simplified save function
    const saveUserDetails = useCallback(async () => {
        if (!userStorage?.id) {
            Alert.alert('Error', 'User ID not found. Please log in again.');
            return;
        }

        setIsUpdating(true);
        try {
            const updateRes = await updateUser({
                variables: {
                    input: {
                        id: userStorage.id,
                        firstName: localUserData.firstName,
                        lastName: localUserData.lastName,
                        phoneNumber: localUserData.phoneNumber,
                        address: {
                            street: '123456787 Sample St',
                            city: 'Sample City',
                            state: 'Sample State',
                            country: 'Sample Country',
                            zipcode: '12345'
                        }
                    }
                }
            })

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
                };
                
                console.log('💾 AccountDetails: Updating Zustand store with user input:', updatedUser);
                setUser(updatedUser);
                
                // Force refresh to ensure UI updates
                setRefreshKey(prev => prev + 1);
                
                Alert.alert('Success', 'User details updated successfully.', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            }

        } catch (error) {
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
        // This function is passed to EditDetail screen for handling updates
        console.log('🔄 AccountDetails: updateUserDetails called with key:', key, 'value:', value);
        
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
                default:
                    break;
            }
            console.log('🔄 AccountDetails: Updated localUserData:', updated);
            return updated;
        });
    }, [])

    // Simplified render function
    const renderDetails = ({ item }: { item: { label: string; value: string, key: string } }) => {
        const isEditable = item.key !== 'email';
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
})

export default AccountDetails;