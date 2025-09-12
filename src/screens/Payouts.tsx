import moment from "moment";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { TextInput } from "react-native-paper";
import { Button, LineBreaker, Spacer } from "../components/atoms";
import payoutService from "../services/payoutService";
import { config } from "../themes/_config";
import { ProfileScreenProps } from "../types/navigation";

const payoutMockData = [
    { id: 1, date: '2023-10-01', amount: '$100.00', status: 'Completed', method: 'OWasp' },
    { id: 2, date: '2023-09-15', amount: '$200.00', status: 'Pending', method: 'PayPal' },
    { id: 3, date: '2023-08-30', amount: '$150.00', status: 'Failed', method: 'Bank Transfer' },
]

const MANAGE_BANK_INPUTS = [
    {
        label: 'Account Number',
        key: 'account_number',
        type: 'string'
    },
    {
        label: 'Routing Number',
        key: 'routing_number',
        type: 'string'
    },
    { label: 'Account Holder Name', key: 'account_holder_name', type: 'string' },
    { label: 'Country', key: 'country', type: 'string' },
    { label: 'Account Holder Type', key: 'account_holder_type', type: 'dropdown' },
    { label: 'Currency', key: 'currency', type: 'dropdown' },
]

const accountHolderItems = [
    { label: 'Individual', value: 'individual' },
    { label: 'Company', value: 'company' },
];

const currencyItems = [
    { label: 'USD', value: 'usd' },
    { label: 'EUR', value: 'eur' },
];

const countryItems = [
    { label: 'United States', value: 'us' },
];

const Payouts = ({ navigation }: ProfileScreenProps) => {

    console.log("Payouts component called")

    const [visible, setVisible] = useState(false);
    const [accountName, setAccountName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [email, setEmail] = useState('');
    const [showManageBankAccount, setShowManageBankAccount] = useState(false);
    const [state, setState] = useState({
        account_number: '',
        routing_number: '',
        account_holder_name: '',
        account_holder_type: '',
        country: '',
        currency: '',
    });

    const [accountHolderOpen, setAccountHolderOpen] = useState(false);
    const [accountHolder, setAccountHolder] = useState(null);

    const [currencyOpen, setCurrencyOpen] = useState(false);
    const [currency, setCurrency] = useState(null);

    const [countryOpen, setCountryOpen] = useState(false);
    const [country, setCountry] = useState(null);

    const [balance, setBalance] = useState(0);
    const [isLoadingBalance, setIsLoadingBalance] = useState(true);


    useEffect(() => {
        const fetchBalance = async () => {
            setIsLoadingBalance(true);
            try {
                const balance = await payoutService.getBalance();
                setBalance(balance);
            } catch (error) {
                console.error('Error fetching balance:', error);
                setBalance(0); // Set default value on error
            } finally {
                setIsLoadingBalance(false);
            }
        }
        fetchBalance();
        // fetchBalance();
    }, []);

    const handleWithdraw = async () => {
        // Validation logic - check if bank account details are provided
        if (!state.account_number || !state.routing_number || !state.account_holder_name || 
            !accountHolder || !country || !currency) {
            Alert.alert('Please fill out all bank account fields.');
            return;
        }

        // Check if balance is sufficient
        if (balance <= 0) {
            Alert.alert('Insufficient balance for withdrawal.');
            return;
        }

        try {
            // Call the payout service to withdraw to bank
            const response = await payoutService.withdrawToBank(balance);
            console.log("Withdrawal response:", response);
            
            // Show success message
            Alert.alert('Success', 'Withdrawal request submitted successfully!');
            
            // Clear form and close modal
            setState({
                account_number: '',
                routing_number: '',
                account_holder_name: '',
                account_holder_type: '',
                country: '',
                currency: '',
            });
            setAccountHolder(null);
            setCountry(null);
            setCurrency(null);
            setShowManageBankAccount(false);
            
            // Refresh balance after successful withdrawal
            const updatedBalance = await payoutService.getBalance();
            setBalance(updatedBalance);
            
        } catch (error) {
            console.error('Error withdrawing to bank:', error);
            Alert.alert('Error', 'Failed to process withdrawal. Please try again.');
        }
    };

    const handleAddBankAccount = async () => {

      const data = 
            {
                account_number: state.account_number,
                routing_number: state.routing_number,
                account_holder_name: state.account_holder_name,
                account_holder_type: accountHolder || "",
                country: country || "",
                currency: currency || "",
            }
        const response = await payoutService.addBankAccount("dd", data);
        console.log("response", response);
        setShowManageBankAccount(false);
    }

    const renderPayouts = ({ item }: { item: any }) => {
        return (
            <>
                <Spacer size={5} />
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: 14, fontWeight: '400', flex: 0.8, }} numberOfLines={1}>{moment(item.date).format('MMM D')}</Text>
                    <Text style={{ fontSize: 14, fontWeight: '400', flex: 1.4 }} numberOfLines={1}>{item.amount}</Text>
                    <Text style={{ fontSize: 14, fontWeight: '400', flex: 1 }} numberOfLines={1}>{item.status}</Text>
                    <Text style={{ fontSize: 14, fontWeight: '400', flex: 1, textAlign: 'right' }} numberOfLines={1}>{item.method}</Text>
                </View>
                <Spacer size={5} />
                <LineBreaker />
            </>
        )
    }

    //     <View style={styles.container}>
    //         <View>
    //             <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>Balance: $950.00</Text>
    //             <Spacer size={20} />
    //             <Button title="Withdraw" onPress={() => setVisible(true)} />
    //             <Modal
    //                 visible={visible}
    //                 animationType="slide"
    //                 transparent
    //                 onRequestClose={() => setVisible(false)}
    //             >
    //                 <View style={styles.overlay}>
    //                     <View style={styles.modal}>
    //                         <Text style={styles.title}>Bank Details</Text>

    //                         <TextInput
    //                             placeholder="Account Name"
    //                             style={styles.input}
    //                             value={accountName}
    //                             onChangeText={setAccountName}
    //                         />
    //                         <TextInput
    //                             placeholder="Account Number"
    //                             style={styles.input}
    //                             value={accountNumber}
    //                             keyboardType="numeric"
    //                             onChangeText={setAccountNumber}
    //                         />
    //                         <TextInput
    //                             placeholder="Email"
    //                             style={styles.input}
    //                             value={email}
    //                             keyboardType="email-address"
    //                             onChangeText={setEmail}
    //                         />

    //                         <TouchableOpacity style={styles.button} onPress={handleWithdraw}>
    //                             <Text style={styles.buttonText}>Withdraw</Text>
    //                         </TouchableOpacity>

    //                         <Pressable onPress={() => setVisible(false)}>
    //                             <Text style={styles.cancelText}>Cancel</Text>
    //                         </Pressable>
    //                     </View>
    //                 </View>
    //             </Modal>
    //         </View>
    //     </View>
    // );
    return (
        <ScrollView style={{ padding: 15, flex: 1, backgroundColor: 'white' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold' }}>Your Earnings</Text>
            <Spacer />
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Available to Withdraw:</Text>
            <Spacer />
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 30, fontWeight: 'bold', color: config.colors.background, flex: 1 }}>
                    {isLoadingBalance ? 'Loading...' : `$${balance}`}
                </Text>
                <View style={{ flex: 1 }}>
                    <Button title="Withdraw Now" onPress={() => setShowManageBankAccount(true)} />
                </View>
            </View>
            <Spacer />
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Next Scheduled Payout:</Text>
            <Text style={{ fontSize: 16 }}>to Bank of America - 5678</Text>
            <Spacer />
            <LineBreaker />
            <Spacer />
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Recent Payouts</Text>
            <Spacer />
            <View>
                <View style={{ flexDirection: 'row' }}>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', flex: 0.8, }}>Date</Text>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', flex: 1.4, }}>Amount</Text>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', flex: 1, }}>Status</Text>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', flex: 1, textAlign: 'right' }}>Method</Text>
                </View>
                <Spacer size={5} />
                <LineBreaker />
                <FlatList data={payoutMockData} renderItem={renderPayouts} />
            </View>
            <Spacer size={30} />
            <LineBreaker />
            <Spacer />
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Upcoming Earnings</Text>
            <Spacer />
            <View style={{ flexDirection: 'row', flex: 1, justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 14, width: '50%' }}>4 pending orders</Text>
                <Text style={{ fontSize: 14, width: '50%', textAlign: 'right', fontWeight: 'bold' }}>+$32.00</Text>
            </View>
            <Spacer size={10} />
            <Text style={{ fontSize: 14, width: '50%' }}>Next payout on: July 19</Text>
            <Spacer />
            <LineBreaker />
            <Spacer />
            <View style={{ width: '50%' }}>
                <Button title="Manage Bank Account" onPress={() => setShowManageBankAccount(true)} />
            </View>

            <Modal visible={showManageBankAccount} transparent animationType="slide" onRequestClose={() => setShowManageBankAccount(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Apply Button */}
                        <View>
                            <Text style={styles.title}>Manage Bank Account</Text>
                        </View>
                        {MANAGE_BANK_INPUTS.map((item, index) => {

                            const handleOnChangeText = ({ type, input }: { type: any; input: string }) => {
                                setState((prevState) => {
                                    return {
                                        ...prevState,
                                        [item.key]: input
                                    }
                                })
                            }

                            return item.key === 'country' ? (
                                <DropDownPicker
                                    open={countryOpen}
                                    setOpen={(open) => {
                                        setCountryOpen(open);
                                        if (open) {
                                            setAccountHolderOpen(false);
                                            setCurrencyOpen(false);
                                        }
                                    }}
                                    value={country}
                                    setValue={setCountry}
                                    items={countryItems}
                                    zIndex={3000}
                                    listMode="SCROLLVIEW"
                                    style={{ borderColor: config.colors.lightGray, marginTop: 10 }}
                                    dropDownContainerStyle={{ borderColor: config.colors.lightGray }}
                                    textStyle={{ fontSize: 14, fontWeight: '400' }}
                                    itemKey={'value'}
                                    placeholder="Select Country"
                                />
                            ) : item.key === 'account_holder_type' ? (
                                <DropDownPicker
                                    open={accountHolderOpen}
                                    setOpen={(open) => {
                                        setAccountHolderOpen(open);
                                        if (open) {
                                            setCurrencyOpen(false);
                                            setCountryOpen(false);
                                        }
                                    }}
                                    value={accountHolder}
                                    setValue={setAccountHolder}
                                    items={accountHolderItems}
                                    zIndex={2000}
                                    listMode="SCROLLVIEW"
                                    style={{ borderColor: config.colors.lightGray, marginTop: 10 }}
                                    dropDownContainerStyle={{ borderColor: config.colors.lightGray }}
                                    textStyle={{ fontSize: 14, fontWeight: '400' }}
                                    itemKey={'value'}
                                    placeholder="Select Account Holder Type"
                                />
                            ) : item.key === 'currency' ? (
                                <DropDownPicker
                                    open={currencyOpen}
                                    setOpen={(open) => {
                                        setCurrencyOpen(open);
                                        if (open) {
                                            setAccountHolderOpen(false);
                                            setCountryOpen(false);
                                        }
                                    }}
                                    value={currency}
                                    setValue={setCurrency}
                                    items={currencyItems}
                                    zIndex={1000}
                                    listMode="SCROLLVIEW"
                                    style={{ borderColor: config.colors.lightGray, marginTop: 10, marginBottom: 30 }}
                                    dropDownContainerStyle={{ borderColor: config.colors.lightGray }}
                                    textStyle={{ fontSize: 14, fontWeight: '400' }}
                                    itemKey={'value'}
                                    placeholder="Select Currency"
                                />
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
                            )
                        })}
                        <Pressable style={styles.closeButton} onPress={() => {
                            handleAddBankAccount();
                            setShowManageBankAccount(false)}}>
                            <Text style={styles.closeText}>Done</Text>
                        </Pressable>
                        <Spacer size={5} />
                        <Pressable style={[styles.closeButton, { backgroundColor: config.colors.darkGray }]} onPress={() => setShowManageBankAccount(false)}>
                            <Text style={styles.closeText}>Cancel</Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    )
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginHorizontal: 25,
        marginTop: 25
    },
    overlay: {
        flex: 1,
        backgroundColor: '#000000aa',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    modal: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        elevation: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 8,
        marginBottom: 12,
    },
    button: {
        backgroundColor: '#4CAF50',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    cancelText: {
        textAlign: 'center',
        color: '#999',
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: '#000000aa',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
    },
    closeButton: {
        backgroundColor: '#4CAF50',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    closeText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    textInputStyle: {
        borderRadius: 4,
        backgroundColor: 'white',
        borderColor: config.colors.lightGray,
        borderWidth: 1,
        marginVertical: 6
    },

});

export default Payouts;
function alert(arg0: string) {
    throw new Error("Function not implemented.");
}

