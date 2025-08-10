import { useMutation } from "@apollo/client";
import React, { useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { TextInput } from "react-native-paper";
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import user from "../api/gaphql/mutations/user";
import { Button, Spacer } from "../components/atoms";
import { signUpWithGoogle } from "../services/firebase";
import { storage } from "../storage";
import { config } from "../themes/_config";
import { ApplicationScreenProps } from "../types/navigation";

const CREATE_ACCOUNT_INPUTS = [
	{
		label: 'Email',
		key: 'email',
		type: 'email'
	},
	// {
	// 	label: 'First Name',
	// 	key: 'first_name',
	// 	type: 'string'
	// },
	// {
	// 	label: 'Last Name',
	// 	key: 'last_name',
	// 	type: 'string'

	// },
	{
		label: 'Password',
		key: 'password',
		type: 'password'
	},
	{
		label: 'Confirm Password',
		key: 'confirm_password',
		type: 'password'
	},
	// {
	// 	label: 'Date of Birth',
	// 	key: 'dob',
	// 	type: 'dob'
	// },
	// {
	// 	label: 'Contact Number',
	// 	key: 'contact_number',
	// 	type: 'number'
	// },
	// { label: 'Street', key: 'street', type: 'string' },
	// { label: 'City', key: 'city', type: 'string' },
	// { label: 'State', key: 'state', type: 'string' },
	// { label: 'Country', key: 'country', type: 'string' },
	// { label: 'Zip Code', key: 'zipCode', type: 'string' },
	// { label: 'Gender', key: 'gender', type: 'gender' },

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

const CreateAccountScreen = ({ navigation }: ApplicationScreenProps) => {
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
	const [signInWithFirebase] = useMutation(user.SIGN_IN_WITH_FIREBASE);
	const [validateToken] = useMutation(user.VALIDATE_TOKEN)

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
									onPress={() => setState((prev) => ({ ...prev, gender: option as 'MALE' | 'FEMALE' }))}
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
		if (!isChecked) {
			Alert.alert("Error", "Please agree to our Terms of Service and Privacy Policy");
			return;
		}

		const { email, password, confirm_password } = state;
		if (!email || !password || !confirm_password) {
			Alert.alert("Error", "Please fill in all required fields");
			return;
		}

		if (!isValidEmail(email)) {
			Alert.alert("Error", "Please enter a valid email address");
			return;
		}

		if (!isValidPassword(password)) {
			Alert.alert("Error", "Password must be at least 6 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
			return;
		}

		if (password !== confirm_password) {
			Alert.alert("Error", "Passwords do not match");
			return;
		}

		setIsLoading(true);
		try {
			// const res = await registerUser({
			// 	variables: {
			// 		input: {
			// 			addressInfo: {
			// 				city: state.city,
			// 				country: state.country,
			// 				state: state.state,
			// 				street: state.street,
			// 				zipCode: state.zipCode
			// 			},
			// 			contactInfo: {
			// 				email: state.email,
			// 				phoneNumber: state.contact_number
			// 			},
			// 			password: state.password,
			// 			userInfo: {
			// 				dateOfBirth: state.dob,
			// 				firstName: state.first_name,
			// 				gender: state.gender,
			// 				lastName: state.last_name,
			// 			}
			// 		}
			// 	}
			// })

			const user = await registerUser({
				variables: {
					input: {
						email: state.email,
						password: state.password,
					}
				}
			});
			console.log('Google sign-up response: ', JSON.stringify(user));

			if (user.errors) {
				console.log(user)
				Alert.alert("Error", user.errors[0].message || "Failed to create account");
				return;
			} else {

				try{
					const validationRes = await validateToken({
						variables: {
							input: {
								token: user.data.registerUser.auth.token
							}
						}
					})

					console.log("Token validation success: ", validationRes.data.validateToken);
					if(validationRes.data.validateToken.id){
						storage.set('id', validationRes.data.validateToken.id);
						navigation.navigate('Main');
					}
				}catch{
					Alert.alert("Token Validation Error", "Failed to validate token.");
				}
				
			}
		} catch (error: any) {
			Alert.alert("Error2", error.message || "Failed to create account");
		} finally {
			setIsLoading(false);
		}
	};

	const handleGoogleSignUp = async () => {
		if (!isChecked) {
			Alert.alert("Error", "Please agree to our Terms of Service and Privacy Policy");
			return;
		}

		setIsGoogleLoading(true);
		try {
			const user = await signUpWithGoogle();

			const res = await signInWithFirebase({
				variables: {
					idToken: user
				}
			})

			if (res.data.signInWithFirebase.auth.token) {
				console.log("Firebase sign-in success: ", res.data.signInWithFirebase.auth.token);
				try {
					const validationRes = await validateToken({
						variables: {
							input: {
								token: res.data.signInWithFirebase.auth.token
							}
						}
					})
					if (validationRes.data) {
						console.log("Token validation success: ", validationRes.data.validateToken);
						storage.set('id', validationRes.data.validateToken.id);
						navigation.navigate('Main');
					}
				} catch (error) {
					console.log("Token validation error: ", JSON.stringify(error));
				}
			}

			console.log('Google sign-up response----: ', JSON.stringify(res));
		} catch (error: any) {
			console.log('Google sign-up error::::::: ', error);
			Alert.alert("Google Sign-up Error", error.message || "Google sign-up failed");
		} finally {
			setIsGoogleLoading(false);
		}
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
					<Text>By continuing, you agree to our </Text>
					<TouchableOpacity onPress={() => navigation.navigate('Terms', { id: 'terms' })}>
						<Text style={{ color: 'green', textDecorationLine: 'underline' }}>Terms of Service </Text>
					</TouchableOpacity>
					<Text> and </Text>
					<TouchableOpacity onPress={() => navigation.navigate('Terms', { id: 'privacy' })}>
						<Text style={{ color: 'green', textDecorationLine: 'underline' }}>Privacy Policy.</Text>
					</TouchableOpacity>
				</View>
				<Spacer size={20} />
				{isLoading ? (
					<Button title="Creating Account..." onPress={() => { }} />
				) : (
					<Button title="Create Account" onPress={handleCreateAccount} />
				)}
				<Spacer size={20} />
				<View style={styles.otherOptions}>
					<View
						style={{
							borderColor: config.colors.darkGray,
							height: 1,
							flex: 1,
							borderWidth: 1,
						}}
					/>
					<Text style={{ marginHorizontal: 10 }}>
						OR
					</Text>
					<View
						style={{
							borderColor: config.colors.darkGray,
							height: 1,
							flex: 1,
							borderWidth: 1,
						}}
					/>
				</View>
				<Spacer size={20} />
				<TouchableOpacity
					style={styles.googleButton}
					onPress={handleGoogleSignUp}
					disabled={isGoogleLoading}
				>
					<View style={{ flexDirection: "row" }}>
						{isGoogleLoading ? (
							<ActivityIndicator size="small" color="#4285F4" style={{ marginRight: 10 }} />
						) : (
							<>
								<Image
									source={require("../images/google-logo.png")}
									style={{ width: 18, height: 18 }}
								/>
								<Spacer size={10} horizontal />
							</>
						)}
						<Text style={styles.googleButtonText}>
							{isGoogleLoading ? "Signing up..." : "Sign up with Google"}
						</Text>
					</View>
				</TouchableOpacity>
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

			<DateTimePickerModal
				isVisible={datePickerVisible}
				mode="date"
				onConfirm={handleConfirm}
				onCancel={hideDatePicker}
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

export default CreateAccountScreen;
