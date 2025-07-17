import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ComingSoon } from '../components/molecules';
import { config } from '../themes/_config';

const mockMessages = [
  {
    id: '1',
    name: 'Jane Doe',
    lastMessage: 'See you soon!',
    time: '10:45 AM',
  },
  {
    id: '2',
    name: 'PickFresh Seller',
    lastMessage: 'Order is ready for pickup.',
    time: '9:30 AM',
  },
  {
    id: '3',
    name: 'John Appleseed',
    lastMessage: 'Thanks for the update!',
    time: 'Yesterday',
  },
];

const MessagesScreen = ({navigation}) => {
  const handlePress = (item) => {
    console.log('Selected message:', item);
    navigation.navigate('Conversation', {name: item.name});
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.itemContainer} onPress={() => handlePress(item)}>
      <View style={styles.iconContainer}>
        <MIcons name="message-text" size={24} color={config.colors.brandGreen} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.preview} numberOfLines={1}>{item.lastMessage}</Text>
      </View>
      <Text style={styles.time}>{item.time}</Text>
    </TouchableOpacity>
  );

  return (
    // <View style={styles.container}>
    //   <FlatList
    //     data={mockMessages}
    //     keyExtractor={(item) => item.id}
    //     renderItem={renderItem}
    //     ItemSeparatorComponent={() => <View style={styles.separator} />}
    //   />
    // </View>
    <ComingSoon/>
  );
};

export default MessagesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFF',
  },
  iconContainer: {
    marginRight: 12,
    backgroundColor: '#D9EBBA',
    borderRadius: 25,
    padding: 10,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  preview: {
    fontSize: 14,
    color: '#666',
  },
  time: {
    fontSize: 12,
    color: '#999',
    marginLeft: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#EEE',
    marginLeft: 70,
  },
});
