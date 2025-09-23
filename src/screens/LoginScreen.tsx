import { useMutation } from "@apollo/client";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { TextInput } from "react-native-paper";
import user from "../api/gaphql/mutations/user";
import { Button, Spacer } from "../components/atoms";
import { signUpWithGoogle } from "../services/firebase";
import { storage } from "../storage";
import useUserStore from "../store/userStore";
import { config } from "../themes/_config";
import { ApplicationScreenProps } from "../types/navigation";
import { saveUserId } from "../utils/userStorage";

const LoginScreen = ({ navigation }: ApplicationScreenProps) => {
	const { width } = Dimensions.get("window");
	const [state, setState] = useState({
		email: "",
		password: "",
	});
	const [isGoogleLoading, setIsGoogleLoading] = useState(false);
	const [isLoggingIn, setIsLoggingIn] = useState(false);
	
	const [signInByEmailAndPassword] = useMutation(user.SIGN_IN_BY_EMAIL_PASSWORD)
	const [signInWithFirebase] = useMutation(user.SIGN_IN_WITH_FIREBASE);
	const [validateToken] = useMutation(user.VALIDATE_TOKEN)
	
	// User store for state management
	const { setUser, setAuthenticated } = useUserStore();

	const handleCheckEmail = (email: string) => {
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		return emailRegex.test(email);
	}

	const handleGoogleSignIn = async () => {
		setIsGoogleLoading(true);
		try {
			const user = await signUpWithGoogle();

			console.log("user: ", user);

			const res = await signInWithFirebase({
				variables: {
					idToken: user
				}
			})

			if(res.data.signInWithFirebase.auth.token){
				console.log("Firebase sign-in success: ", res.data.signInWithFirebase.auth.token);
				
				// ✅ SAVE AUTH TOKEN TO STORAGE
				storage.set('authToken', res.data.signInWithFirebase.auth.token);
				console.log("✅ Auth token saved to storage");
				console.log("user: ", res.data.signInWithFirebase.user);
				
				try{
					const validationRes = await validateToken({
						variables: {
							input: {
								token: res.data.signInWithFirebase.auth.token
							}
						}
					})
					if(validationRes.data){
						console.log("Token validation success: ", validationRes.data.validateToken);
						saveUserId(validationRes.data.validateToken.id);

						
						// Update user store
						setUser({
							id: validationRes.data.validateToken.id,
							email: validationRes.data.validateToken.email,
							firstName: res.data.signInWithFirebase.user.firstName,
							lastName: res.data.signInWithFirebase.user.lastName,
							phoneNumber: res.data.signInWithFirebase.user.phoneNumber,
							userType: res.data.signInWithFirebase.user.userType,
							address: validationRes.data.validateToken.address || {
								street: '',
								city: '',
								state: '',
								zipcode: '',
								country: 'United States'
							}
						});
						setAuthenticated(true);
						
						navigation.navigate('Main');
					}
				}catch(error){
					console.log("Token validation error: ", JSON.stringify(error));
				}

			}
			// navigation.navigate('Main');
		} catch (error: any) {
			Alert.alert("Sign-in Failed", "Unable to sign in with Google. Please try again or use email login.");
		} finally {
			setIsGoogleLoading(false);
		}
	};

	const renderLogo = () => {
		return (
			<View style={[styles.imageWrapper, { width: width * 0.6 }]}>
				<Image
					source={require("../images/brand.png")}
					style={styles.image}
					resizeMode="contain"
				/>
			</View>
		);
	};

	const handleLogIn = async () => {
		if (!handleCheckEmail(state.email)) {
			Alert.alert("Invalid Email", "Please check your email address and try again.");
			return;
		}
		if (state.password.length < 6) {
			Alert.alert("Password Too Short", "Password must be at least 6 characters long.");
			return;
		}

		setIsLoggingIn(true);

		try{
			const loginResponse = await signInByEmailAndPassword({
				variables:{
					email: state.email,
					password: state.password
				}
			})

			console.log("Login response: ", loginResponse.data);

			if(!loginResponse.data){
				Alert.alert("Login Failed", "Invalid email or password. Please try again.");
				return;
			}else{
				// storage.set('authToken', loginResponse.data.signInByEmailAndPassword.auth.token);
				if(loginResponse.data.signInByEmailAndPassword.auth.token){
					storage.set('authToken', loginResponse.data.signInByEmailAndPassword.auth.token);

					console.log("Token", loginResponse.data.signInByEmailAndPassword.auth.token);

					try{
						const validationRes = await validateToken({
							variables: {
								input: {
									token: loginResponse.data.signInByEmailAndPassword.auth.token
								}
							}
						})

						if(validationRes.data.validateToken.id){
							saveUserId(validationRes.data.validateToken.id);
							console.log("Token validation success: ", validationRes.data.validateToken);
							
							// fetchAndStoreUserData(validationRes.data.validateToken.id);

							// Update user store
							setUser({
								id: validationRes.data.validateToken.id,
								email: validationRes.data.validateToken.email,
								firstName: validationRes.data.validateToken.firstName,
								lastName: validationRes.data.validateToken.lastName,
								phoneNumber: validationRes.data.validateToken.phoneNumber,
								userType: validationRes.data.validateToken.userType,
								address: validationRes.data.validateToken.address || {
									street: '',
									city: '',
									state: '',
									zipcode: '',
									country: 'United States'
								}
							});
							setAuthenticated(true);
							
							navigation.navigate('Main');
						}

						console.log("Token validation response: ", validationRes.data);
					}catch(error){
						Alert.alert("Login Failed", "Unable to complete login. Please try again.");
						console.log("Token validation error: ", JSON.stringify(error));
					}
				}

			}
		}catch (error) {
			console.log("Login error: ", error);
			Alert.alert("Login Failed", "Unable to connect to server. Please check your internet connection and try again.");
			return;
		}finally {
			setIsLoggingIn(false);
		}
	}

	return (
		<SafeAreaView style={styles.loginContainer}>
			{renderLogo()}
			<View style={styles.buttonsContainer}>
				<TextInput
					label={"Email"}
					mode="flat"
					style={styles.textInputStyle}
					autoComplete="off"
					underlineColor="transparent"
					autoCapitalize="none"
					returnKeyType="next"
					keyboardType="email-address"
					allowFontScaling={false}
					onChangeText={(text) => setState(prevState => ({...prevState, email: text }) )}
				/>
				<Spacer />
				<TextInput
					label={"Password"}
					mode="flat"
					style={styles.textInputStyle}
					autoComplete="off"
					underlineColor="transparent"
					autoCapitalize="none"
					returnKeyType="next"
					secureTextEntry={true}
					allowFontScaling={false}
					onChangeText={(text) => setState(prevState => ({...prevState, password: text }) )}
				/>
				<Spacer size={10} />
				<TouchableOpacity style={styles.forgotPassword} onPress={() => navigation.navigate('ResetPassword')}>
					<Text style={{ color: "white" }}>Forgot Password?</Text>
				</TouchableOpacity>
				<Spacer size={40} />
				<Button title={isLoggingIn ? "Logging In..." : "Log In"} onPress={() =>{ 
					handleLogIn();
					}} mode="green"
					disabled={isLoggingIn} />
				<Spacer />
				<View style={styles.otherOptions}>
					<View
						style={{
							borderColor: config.colors.darkGray,
							height: 1,
							flex: 1,
							borderWidth: 1,
						}}
					/>
					<Text style={{ marginHorizontal: 10, color: "white" }}>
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
				<Spacer />
				<TouchableOpacity 
					style={styles.otherButtons}
					onPress={handleGoogleSignIn}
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
						<Text style={styles.otherButtonText}>
							{isGoogleLoading ? "Signing in..." : "Continue with Google"}
						</Text>
					</View>
				</TouchableOpacity>
				<Spacer />
				{/* <TouchableOpacity style={styles.otherButtons}>
					<View style={{ flexDirection: "row" }}>
						<Image
							source={require("../images/apple-logo.png")}
							style={{ width: 18, height: 18 }}
						/>
						<Spacer size={10} horizontal />
						<Text style={styles.otherButtonText}>
							Continue with Apple
						</Text>
					</View>
				</TouchableOpacity> */}
			</View>
			<View style={styles.createAccount}>
				<TouchableOpacity onPress={() => navigation.navigate('CreateAccount')}>
					<Text style={{ color: "white", fontSize: 14 }}>
						Create Account
					</Text>
				</TouchableOpacity>
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	loginContainer: {
		backgroundColor: config.colors.background,
		flex: 1,
	},
	imageWrapper: {
		justifyContent: "center",
		alignItems: "center",
		alignSelf: "center",
		marginTop: 50,
	},
	image: {
		width: "100%",
		height: undefined,
		aspectRatio: 1,
	},
	buttonsContainer: {
		marginHorizontal: 25,
	},
	textInputStyle: {
		borderRadius: 4,
	},
	forgotPassword: {
		alignItems: "flex-end",
	},
	otherOptions: {
		flexDirection: "row",
		alignItems: "center",
	},
	otherButtons: {
		backgroundColor: "white",
		height: 37,
		borderRadius: 4,
		alignItems: "center",
		justifyContent: "center",
	},
	createAccount: {
		flex: 1,
		justifyContent: "flex-end",
		alignItems: "center",
		paddingBottom: 15,
	},
	otherButtonText: {
		fontSize: 14, 
		fontWeight: "bold"
	}
});

export default LoginScreen;