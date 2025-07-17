import { useState } from "react";
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ProfileScreenProps } from "../types/navigation";


const notifications = [
    {
      id: "1",
      title: "Order Received",
      message: "You have a new order for 5kg of mangoes from a buyer in Lagos.",
      timestamp: "2 hrs ago",
      isRead: false,
    },
    {
      id: "2",
      title: "Pickup Confirmed",
      message: "The pickup for your cabbage order has been confirmed. Expect driver at 2 PM.",
      timestamp: "1 day ago",
      isRead: true,
    },
    {
      id: "3",
      title: "Payment Received",
      message: "Payment for 10 trays of eggs has been received. Check your wallet.",
      timestamp: "3 days ago",
      isRead: false,
    },
  ];
const Notifications = ({navigation}: ProfileScreenProps) => {

    const [selectedNotification, setSelectedNotification] = useState(null);

    const renderItem = ({ item }) => (
        <TouchableOpacity
          style={styles.tile}
          onPress={() => setSelectedNotification(item)}
        >
          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{item.title}</Text>
              {!item.isRead && <View style={styles.unreadBadge} />}
            </View>
            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.preview}>
              {item.message}
            </Text>
            <Text style={styles.timestamp}>{item.timestamp}</Text>
          </View>
        </TouchableOpacity>
      );

    return (
        <View style={styles.container}>
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
        />
  
        <Modal
          visible={!!selectedNotification}
          transparent
          animationType="slide"
          onRequestClose={() => setSelectedNotification(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {selectedNotification?.title}
              </Text>
              <Text style={styles.modalMessage}>
                {selectedNotification?.message}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSelectedNotification(null)}
              >
                <Text style={styles.closeText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f9f9f9",
        paddingTop: 16,
      },
      tile: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 10,
        borderRadius: 4,
        elevation: 2,
      },
      icon: {
        marginRight: 12,
      },
      textContainer: {
        flex: 1,
      },
      title: {
        fontSize: 16,
        fontWeight: "600",
      },
      timestamp: {
        fontSize: 12,
        color: "#666",
        marginTop: 4,
      },
      modalOverlay: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 24,
      },
      modalContent: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 24,
      },
      modalTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 12,
      },
      modalMessage: {
        fontSize: 15,
        color: "#333",
        marginBottom: 20,
      },
      closeButton: {
        alignSelf: "flex-end",
        backgroundColor: "#4CAF50",
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
      },
      closeText: {
        color: "#fff",
        fontWeight: "600",
      },
      titleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      },
      preview: {
        fontSize: 14,
        color: "#555",
        marginTop: 4,
      },
      unreadBadge: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: "red",
        marginLeft: 5,
        position: "absolute",
        top: -10,
        right: -10,
      },
})

export default Notifications