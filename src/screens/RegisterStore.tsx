import { useMutation } from "@apollo/client";
import React, { useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-paper";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import user from "../api/gaphql/mutations/user";
import { Button, Spacer } from "../components/atoms";
import { storage } from "../storage";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

const CREATE_ACCOUNT_INPUTS = [
	{
		label: 'Store Name',
		key: 'store',
		type: 'string'
	},
	{
		label: 'Full Name (Store Owner)',
		key: 'full_name',
		type: 'string'
	},
	// {
	// 	label: 'Bank Name',
	// 	key: 'bank',
	// 	type: 'string'

	// },
	// {
	// 	label: 'Account Number',
	// 	key: 'account_number',
	// 	type: 'number'
	// },
	// {
	// 	label: 'Email',
	// 	key: 'email',
	// 	type: 'email'
	// },
	{ label: 'Street', key: 'street', type: 'string' },
	{ label: 'City', key: 'city', type: 'string' },
	{ label: 'State', key: 'state', type: 'string' },
	{ label: 'Country', key: 'country', type: 'string' },
	{ label: 'Zip Code', key: 'zipCode', type: 'string' },
    { label: 'Store Description', key: 'description', type: 'string' },
]

type ProfileInput = {
	email: string;
	first_name: string;
	last_name: string;
	password: string;
	confirm_password: string;
	dob: Date | string;
	contact_number: string;
	street: string;
	city: string;
	state: string;
	country: string;
	zipCode: string;
	gender: 'MALE' | 'FEMALE' | '';

}

const RegisterStore = ({ navigation }: ProfileScreenProps) => {
	const [state, setState] = useState<ProfileInput>({
		email: "",
		first_name: "",
		last_name: "",
		password: "",
		confirm_password: "",
		dob: "",
		contact_number: "",
		street: "",
		city: "",
		state: "",
		country: "",
		zipCode: "",
		gender: '',

	});
	const [isChecked, setIsChecked] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isGoogleLoading, setIsGoogleLoading] = useState(false);

	const [datePickerVisible, setDatePickerVisible] = useState(false)

	const hideDatePicker = () => {
		setDatePickerVisible(false);
	};

	const [registerUser] = useMutation(user.REGISTER_USER)

	function isValidEmail(email: string) {
		const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		return regex.test(email);
	}

	function isValidPassword(password: string) {
		const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/;
		return regex.test(password);
	}

	const renderInputs = ({ item }: { item: { label: string; key: string; type: string } }) => {
		const handleOnChangeText = ({ type, input }: { type: any; input: string }) => {
			setState((prevState) => {
				return {
					...prevState,
					[item.key]: input
				}
			})
		}

		return (
			<View key={item.key}>
				{item.key === 'street' && (
					<Text style={styles.sectionTitle}>Address</Text>
				)}
                {item.key === 'bank' && (
					<Text style={styles.sectionTitle}>Bank Details</Text>
				)}
                {item.key === 'description' && (
					<Text style={styles.sectionTitle}>Description</Text>
				)}
				{item.key === 'dob' ? (
					<TouchableOpacity onPress={() => setDatePickerVisible(true)} >
						<TextInput
							label={item.label}
							mode="flat"
							style={styles.textInputStyle}
							autoComplete="off"
							underlineColor="transparent"
							autoCapitalize="none"
							returnKeyType="next"
							allowFontScaling={false}
							keyboardType={item.type === 'number' ? 'phone-pad' : 'default'}
							secureTextEntry={item.type === 'password'}
							disabled
							value={state.dob === '' ? '' : new Date(state.dob).toLocaleDateString()}
						/>
					</TouchableOpacity>
				) : item.key === 'gender' ? (
					<View key={item.key} style={{ marginVertical: 6 }}>
						<Text style={{ marginBottom: 5 }}>{item.label}</Text>
						<View style={styles.genderContainer}>
							{['MALE', 'FEMALE'].map((option) => (
								<TouchableOpacity
									key={option}
									onPress={() => setState((prev) => ({ ...prev, gender: option as'MALE' | 'FEMALE' }))}
									style={[
										styles.genderButton,
										state.gender === option && styles.genderButtonSelected
									]}
								>
									<Text
										style={{
											color: state.gender === option ? 'white' : 'black',
											fontWeight: state.gender === option ? 'bold' : 'normal'
										}}
									>
										{option}
									</Text>
								</TouchableOpacity>
							))}
						</View>
					</View>

				) : (
					<TextInput
						label={item.label}
						mode="flat"
						style={styles.textInputStyle}
						autoComplete="off"
						underlineColor="transparent"
						autoCapitalize="none"
						returnKeyType="next"
						allowFontScaling={false}
						keyboardType={item.type === 'number' ? 'phone-pad' : 'default'}
						secureTextEntry={item.type === 'password'}
						onChangeText={(text) => handleOnChangeText({ type: item.type, input: text })}
					/>
				)}
			</View>
		)

	}

	const handleCreateAccount = async () => {
		// if (!isChecked) {
		// 	Alert.alert("Error", "Please agree to our Terms of Service and Privacy Policy");
		// 	return;
		// }

		// const { email, password, confirm_password } = state;
		// if (!email || !password || !confirm_password) {
		// 	Alert.alert("Error", "Please fill in all required fields");
		// 	return;
		// }

		// if (!isValidEmail(email)) {
		// 	Alert.alert("Error", "Please enter a valid email address");
		// 	return;
		// }

		// if (!isValidPassword(password)) {
		// 	Alert.alert("Error", "Password must be at least 6 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
		// 	return;
		// }

		// if (password !== confirm_password) {
		// 	Alert.alert("Error", "Passwords do not match");
		// 	return;
		// }
		storage.set('isRegistered', true);
		navigation.reset({
			index: 1,
			routes: [{ name: 'Profile' }, { name: 'StoreLogin' }]
		})
	};

	
	const handleConfirm = (date: Date) => {
		setState((prevState) => ({ ...prevState, dob: date }))
		hideDatePicker();
	};


	const renderFooter = () => {
		return (
			<View style={styles.footerContainer}>
				<View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
					<TouchableOpacity onPress={() => setIsChecked(!isChecked)}>
						<MIcons name={isChecked ? "checkbox-marked-outline" : "checkbox-blank-outline"} size={20} />
					</TouchableOpacity>
					<Spacer horizontal size={5} />
					<Text>I agree to receive payouts via bank transfer and accept the</Text>
					<TouchableOpacity onPress={() => {}}>
						<Text style={{ color: 'green', textDecorationLine: 'underline' }}>PickFresh Seller Terms</Text>
					</TouchableOpacity>
				</View>
				<Spacer size={20} />
				{isLoading ? (
					<Button title="Registering Store..." onPress={() => { }} />
				) : (
					<Button title="Register Store" onPress={handleCreateAccount} />
				)}
			</View>
		)
	}

	return (
		<View style={styles.container}>
			<FlatList
				data={CREATE_ACCOUNT_INPUTS}
				renderItem={renderInputs}
				ListFooterComponent={renderFooter}
				contentContainerStyle={{ paddingBottom: 40 }}
				showsVerticalScrollIndicator={false}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		marginHorizontal: 25,
		marginTop: 25
	},
	textInputStyle: {
		borderRadius: 4,
		backgroundColor: 'white',
		borderColor: config.colors.lightGray,
		borderWidth: 1,
		marginVertical: 6
	},
	footerContainer: {
		marginTop: '40%'
	},
	otherOptions: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
	},
	googleButton: {
		backgroundColor: '#4285F4',
		padding: 10,
		borderRadius: 4,
		alignItems: 'center',
	},
	googleButtonText: {
		color: 'white',
		fontWeight: 'bold',
	},
	sectionTitle: {
		fontWeight: 'bold',
		fontSize: 14,
		marginTop: 20,
		marginBottom: 5,
		color: config.colors.darkGray,
	},
	genderContainer: {
		flexDirection: 'row',
		marginTop: 5,
		
	},
	genderButton: {
		paddingVertical: 10,
		paddingHorizontal: 20,
		borderRadius: 4,
		borderWidth: 1,
		borderColor: '#ccc',
		backgroundColor: 'white',
		marginRight: 5
	},
	genderButtonSelected: {
		backgroundColor: '#4caf50',
		borderColor: '#4caf50',
	},

});

export default RegisterStore;
