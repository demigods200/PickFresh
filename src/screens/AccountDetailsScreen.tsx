import { useMutation } from "@apollo/client";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { useLayoutEffect, useState } from "react";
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

    const [isUpdating, setIsUpdating] = useState(false)
    const {setUser, user: userStorage} = useUserStore()

    const modalHeaderRight = () => {
        return (
            <TouchableOpacity style={{ marginRight: 10 }} onPress={() => {
                saveUserDetails();
            }} >
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Save</Text>
            </TouchableOpacity>
        )
    }

    const [userDetails, setUserDetails] = useState([
        { label: 'First Name', value: userStorage?.firstName || '', key: 'first_name' },
        { label: 'Last Name', value: userStorage?.lastName || '', key: 'last_name' },
        { label: 'Email', value: userStorage?.email || '', key: 'email' },
        { label: 'Phone Number', value: userStorage?.phoneNumber || '', key: 'phone' },
        // { label: 'Birthday', value: 'March 19, 1978',   key: 'birthday' },
        // { label: 'Gender', value: 'Male', key: 'gender' },
        // { label: 'Location', value: user?.address || '', key: 'location' },
    ])


     const saveUserDetails = async () => {
        setIsUpdating(true);
        try {
            const updateRes = await updateUser({
                variables: {
                    input: {
                        id: userStorage?.id,
                        firstName: userDetails.find(detail => detail.key === 'first_name')?.value || '',
                        lastName: userDetails.find(detail => detail.key === 'last_name')?.value || '',
                        phoneNumber: userDetails.find(detail => detail.key === 'phone')?.value || '',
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

            if (updateRes.data.updateUser) {
                
                setUser({
                    ...userStorage,
                    id: updateRes.data.updateUser.id,
                    email: updateRes.data.updateUser.email,
                    firstName: updateRes.data.updateUser.firstName as string,
                    lastName: updateRes.data.updateUser.lastName as string,
                    phoneNumber: updateRes.data.updateUser.phoneNumber as string,
                })
                Alert.alert('Success', 'User details updated successfully.', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            }

            console.log('User details updated successfully:', updateRes.data.updateUser);

        } catch (error) {
            Alert.alert('Error', 'Failed to update user details. Please try again later.');
            console.log('Error updating user details:', JSON.stringify(error));
        } finally {
            setIsUpdating(false);
        }

    }

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: modalHeaderRight,
        });
    }, [navigation, userDetails, userStorage, saveUserDetails])

   

    const updateUserDetails = (key: string, value: any) => {
        console.log('Updating user details:', key, value);
        setUserDetails(prevDetails => {
            return prevDetails.map(detail => {
                if (detail.key === key) {
                    return { ...detail, value: value };
                }
                return detail;
            });
        });
    }

    const renderDetails = ({ item }: { item: { label: string; value: string, key: string } }) => {
        const isEditable = item.key !== 'email'; // Make email non-editable
        return (
            <TouchableOpacity disabled={!isEditable} onPress={() => navigation.navigate('EditDetail', { title: item.label, value: item.value, key: item.key, updateUserDetails: updateUserDetails })} style={styles.detailsContainer}>
                <Text style={{ fontSize: 14 }}>{item.label}</Text>
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ color: config.colors.darkGray }}>{item.value}</Text>
                    <Spacer horizontal size={5} />
                   { isEditable && <MIcons name="chevron-right" size={20} color={config.colors.darkGray} />}
                </View>
            </TouchableOpacity>
        )
    }


    return (
        <View style={styles.mainContainer}>
            <Spacer />
            <FlatList data={userDetails} renderItem={renderDetails} />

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
        </View>
    )
}

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1, backgroundColor: 'white', paddingHorizontal: 15
    },
    detailsContainer: {
        borderRadius: 4, borderColor: config.colors.lightGray, borderWidth: 1, height: 35, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 4, paddingHorizontal: 10
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
})

export default AccountDetails;