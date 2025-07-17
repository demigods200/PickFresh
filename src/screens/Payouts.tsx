import React, { useState } from "react";
import { Alert, StyleSheet } from "react-native";
import { ComingSoon } from "../components/molecules";
import { ProfileScreenProps } from "../types/navigation";


const Payouts = ({ navigation }: ProfileScreenProps) => {

    const [visible, setVisible] = useState(false);
    const [accountName, setAccountName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [email, setEmail] = useState('');

    const handleWithdraw = () => {
        // Example: simple validation
        if (!accountName || !accountNumber || !email) {
            Alert.alert('Please fill out all fields.');
            return;
        }

        // Callback to parent
        console.log({ accountName, accountNumber, email });

        // Clear and close
        setAccountName('');
        setAccountNumber('');
        setEmail('');
        setVisible(false)
    };

    // return (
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
return(
    <ComingSoon/>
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

});

export default Payouts;
function alert(arg0: string) {
    throw new Error("Function not implemented.");
}

