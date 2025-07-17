import React, { useState } from "react";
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
import { Button, Spacer } from "../components/atoms";
import { signInWithGoogle } from "../services/firebase";
import { config } from "../themes/_config";
import { ApplicationScreenProps } from "../types/navigation";

const LoginScreen = ({ navigation }: ApplicationScreenProps) => {
	const { width } = Dimensions.get("window");
	const [state, setState] = useState({
		email: "",
		password: "",
	});
	const [isGoogleLoading, setIsGoogleLoading] = useState(false);

	const handleCheckEmail = (email: string) => {
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		return emailRegex.test(email);
	}

	const handleGoogleSignIn = async () => {
		setIsGoogleLoading(true);
		try {
			const user = await signInWithGoogle();
			console.log('Google login success: ', user);
			navigation.navigate('Main');
		} catch (error: any) {
			Alert.alert("Google Sign-in Error", error.message || "Google sign-in failed");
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
				<Button title="Log In" onPress={() =>{ 
					console.log('Login pressed: ', state)
					navigation.navigate('Main')
					}} mode="green" />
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
				<TouchableOpacity style={styles.otherButtons}>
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
				</TouchableOpacity>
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
