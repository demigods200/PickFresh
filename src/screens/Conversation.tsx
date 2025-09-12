import React, { useLayoutEffect, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const automatedMessages = [
    'I am here.',
    'I am outside.',
    'I am outside',
    'I just parked',
    'I am near the pickup spot',
    'I do not see it',
    'I am on the way',
    'Running a little late',
    'Thank you',
    'Appreciate it'
];

const Conversation = ({navigation   , route}: any) => {
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');

    const recipientName = route.params?.name || 'XXXX';

    useLayoutEffect(() => {
        navigation.setOptions({
            title: recipientName,})   
    },[])

    const handleSend = (text: any) => {
        if (!text.trim()) return;
        const newMessage = {
            id: Date.now().toString(),
            text,
            timestamp: new Date(),
            sender: 'user', // or 'seller'
        };
        setMessages((prev: any) => [newMessage, ...prev]);
        setInput('');
    };

    const renderItem = ({ item }: any) => (
        <View
            style={[
                styles.messageContainer,
                item.sender === 'user' ? styles.userMessage : styles.sellerMessage,
            ]}
        >
            <Text style={styles.messageText}>{item.text}</Text>
            <Text style={styles.timestamp}>
                {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ·{' '}
                {item.timestamp.toLocaleDateString()}
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.chatArea}>
                <FlatList
                    data={messages}
                    renderItem={renderItem}
                    keyExtractor={(item: any) => item.id}
                    contentContainerStyle={styles.chatList}
                />
            </View>

          
            <View style={styles.quickReplyWrapper}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.autoButtonsContainer}
                >
                    {automatedMessages.map((msg: any, index: any) => (
                        <TouchableOpacity key={index} style={styles.autoButton} onPress={() => handleSend(msg)}>
                            <MIcons name="message-text" size={16} color="#333" />
                            <Text style={styles.autoButtonText}>{msg}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

           
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={80}
            >
                <View style={styles.inputContainer}>
                    <TextInput
                        value={input}
                        onChangeText={setInput}
                        placeholder="Type a message"
                        style={styles.textInput}
                    />
                    <TouchableOpacity onPress={() => handleSend(input)}>
                        <MIcons name="send" size={28} color="#007AFF" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>

    );
}

export default Conversation;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    chatArea: {
        flex: 1,
    },
    messageContainer: {
        maxWidth: '80%',
        marginVertical: 4,
        padding: 10,
        borderRadius: 12,
    },
    userMessage: {
        backgroundColor: '#DCF8C6',
        alignSelf: 'flex-end',
    },
    sellerMessage: {
        backgroundColor: '#E0E0E0',
        alignSelf: 'flex-start',
    },
    messageText: {
        fontSize: 16,
        color: '#333',
    },
    timestamp: {
        fontSize: 10,
        color: '#777',
        marginTop: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 10,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderColor: '#DDD',
        alignItems: 'center',
    },
    textInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 15,
        marginRight: 10,
        backgroundColor: '#FFF',
    },
    autoButtonsContainer: {
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    autoButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFEFEF',
        borderRadius: 16,
        paddingVertical: 6,
        paddingHorizontal: 12,
        marginRight: 8,
    },
    autoButtonText: {
        marginLeft: 6,
        fontSize: 13,
        color: '#333',
    },
    chatList: {
        flexGrow: 1,
        justifyContent: 'flex-end',
        padding: 10,
    },
    quickReplyWrapper: {
        height: 50, 
        borderTopWidth: 1,
        borderColor: '#E0E0E0',
        backgroundColor: '#FAFAFA',
    },






});
