import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api";

export default function HomeScreen({ navigation }) {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const [department, setDepartment] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [reason, setReason] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Get Patient Queues
  const fetchQueues = async () => {
    try {
      setLoading(true);
      const res = await api.get("/queues");
      setQueues(res.data.queues || []);
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Could not load queues"
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchQueues();
    }, [])
  );

  // Open Booking Form
  const openBooking = () => {
    setEditingId(null);
    setDepartment("");
    setAppointmentDate("");
    setReason("");
    setModalVisible(true);
  };

  // Create or Update Queue
  const saveQueue = async () => {
    if (!department || !appointmentDate) {
      return Alert.alert("Error", "Please fill department and date");
    }

    const selectedDate = new Date(`${appointmentDate}T09:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      return Alert.alert("Error", "Enter date as YYYY-MM-DD");
    }

    try {
      setLoading(true);

      const queueData = {
        department,
        appointmentDate: selectedDate.toISOString(),
        reason,
      };

      if (editingId) {
        await api.put(`/queues/${editingId}`, queueData);
        Alert.alert("Success", "Queue updated successfully");
      } else {
        await api.post("/queues", queueData);
        Alert.alert("Success", "Queue booked successfully");
      }

      setModalVisible(false);
      setEditingId(null);

      setDepartment("");
      setAppointmentDate("");
      setReason("");

      await fetchQueues();
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Operation failed"
      );
    } finally {
      setLoading(false);
    }
  };

  // Edit Queue
  const editQueue = (queue) => {
    setEditingId(queue._id);
    setDepartment(queue.department);

    setAppointmentDate(
      new Date(queue.appointmentDate).toISOString().slice(0, 10)
    );

    setReason(queue.reason || "");
    setModalVisible(true);
  };

  // Cancel Queue
  const cancelQueue = (id) => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this queue?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/queues/${id}`);
              Alert.alert("Success", "Queue cancelled successfully");
              fetchQueues();
            } catch (error) {
              Alert.alert(
                "Error",
                error.response?.data?.message || "Could not cancel queue"
              );
            }
          },
        },
      ]
    );
  };

  const openPage = (page) => {
    if (page === "Profile") {
      navigation.navigate("Profile");
    } else if (page === "Book a Queue") {
      openBooking();
    } else if (page === "Queue Status") {
      fetchQueues();
    } else {
      Alert.alert(page, `${page} page will be available soon.`);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#EAF4F2" barStyle="dark-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.logoTitle}>Clinic Queue</Text>
            <Text style={styles.logoSubtitle}>
              Health Care Made Easy
            </Text>
          </View>

          <Text style={styles.bell}>🔔</Text>
        </View>

        {/* Welcome Banner */}
        <View style={styles.banner}>
          <View>
            <Text style={styles.welcome}>Welcome!</Text>
            <Text style={styles.name}>Your Health Matters</Text>
            <Text style={styles.tagline}>
              Your health is our priority
            </Text>
          </View>
          <Text style={styles.hospital}>🏥</Text>
        </View>

        {/* Feature Cards */}
        <View style={styles.grid}>
          <Card
            icon="📅"
            title="Book a Queue"
            subtitle="Reserve your turn"
            color="#DCECE8"
            onPress={() => openPage("Book a Queue")}
          />

          <Card
            icon="📋"
            title="My Queue Status"
            subtitle="Check your position"
            color="#FFFFFF"
            onPress={() => openPage("Queue Status")}
          />

          <Card
            icon="💡"
            title="Health Tips"
            subtitle="Stay healthy always"
            color="#FFFFFF"
            onPress={() => openPage("Health Tips")}
          />

          <Card
            icon="🩺"
            title="Our Services"
            subtitle="View services"
            color="#DCECE8"
            onPress={() => openPage("Our Services")}
          />
        </View>

        {/* Queue Section */}
        <View style={styles.queueBox}>
          <View style={styles.queueHeader}>
            <Text style={styles.queueHeaderText}>
              👥 My Queue Status
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#236B64"
              style={{ margin: 25 }}
            />
          ) : queues.length === 0 ? (
            <Text style={styles.emptyText}>
              You have no active bookings.
            </Text>
          ) : (
            queues.map((queue) => (
              <View key={queue._id} style={styles.queueItem}>
                <Text style={styles.queueNumber}>
                  {queue.queueNumber}
                </Text>

                <Text style={styles.department}>
                  {queue.department}
                </Text>

                <Text style={styles.smallText}>
                  Date:{" "}
                  {new Date(queue.appointmentDate).toLocaleDateString()}
                </Text>

                <Text style={styles.status}>
                  Status: {queue.status}
                </Text>

                <View style={styles.actions}>
                  {queue.status !== "Completed" &&
                    queue.status !== "Cancelled" && (
                      <>
                        <TouchableOpacity
                          style={styles.editButton}
                          onPress={() => editQueue(queue)}
                        >
                          <Text style={styles.actionText}>Update</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.cancelButton}
                          onPress={() => cancelQueue(queue._id)}
                        >
                          <Text style={styles.actionText}>Cancel</Text>
                        </TouchableOpacity>
                      </>
                    )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Health Tips */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>📢 Health Tips</Text>
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipImage}>
            <Text style={{ fontSize: 55 }}>🍎</Text>
            <Text style={{ fontSize: 35 }}>🥛🍊</Text>
          </View>

          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Drink Enough Water</Text>
            <Text style={styles.tipDescription}>
              Water helps your body function well and keeps you healthy.
            </Text>
          </View>
        </View>

        <View style={{ height: 25 }} />
      </ScrollView>

      {/* Booking Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>
              {editingId ? "Update Queue" : "Book a Queue"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Department (e.g. General Medicine)"
              value={department}
              onChangeText={setDepartment}
            />

            <TextInput
              style={styles.input}
              placeholder="Appointment Date (YYYY-MM-DD)"
              value={appointmentDate}
              onChangeText={setAppointmentDate}
            />

            <TextInput
              style={[styles.input, styles.reasonInput]}
              placeholder="Reason for appointment"
              value={reason}
              onChangeText={setReason}
              multiline
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveQueue}
              disabled={loading}
            >
              <Text style={styles.actionText}>
                {loading
                  ? "Please wait..."
                  : editingId
                  ? "Update Queue"
                  : "Book Queue"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.activeNav}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openPage("Queue Status")}
        >
          <Text style={styles.navIcon}>📅</Text>
          <Text style={styles.navText}>Queue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openPage("Health")}
        >
          <Text style={styles.navIcon}>💙</Text>
          <Text style={styles.navText}>Health</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => openPage("Profile")}
        >
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Feature Card
const Card = ({ icon, title, subtitle, color, onPress }) => (
  <TouchableOpacity
    style={[styles.card, { backgroundColor: color }]}
    onPress={onPress}
  >
    <Text style={styles.cardIcon}>{icon}</Text>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardSubtitle}>{subtitle}</Text>
    <Text style={styles.arrow}>›</Text>
  </TouchableOpacity>
);

// Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F8F7" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    paddingTop: 25,
  },

  logoTitle: { fontSize: 23, fontWeight: "bold", color: "#164E4A" },
  logoSubtitle: { color: "#52716D", fontSize: 13 },
  bell: { fontSize: 27 },

  banner: {
    marginHorizontal: 18,
    marginBottom: 20,
    padding: 18,
    minHeight: 155,
    backgroundColor: "#DCECE8",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  welcome: { fontSize: 23, fontWeight: "bold", color: "#164E4A" },
  name: { fontSize: 24, fontWeight: "bold", color: "#236B64", marginVertical: 5 },
  tagline: { fontSize: 14, color: "#52716D" },
  hospital: { fontSize: 55 },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: 18,
  },

  card: {
    width: "48%",
    height: 145,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
  },

  cardIcon: { fontSize: 30, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: "bold", color: "#164E4A" },
  cardSubtitle: { fontSize: 12, color: "#52716D", marginTop: 4 },
  arrow: { position: "absolute", right: 14, top: 14, fontSize: 25, color: "#236B64" },

  queueBox: {
    marginHorizontal: 18,
    backgroundColor: "white",
    borderRadius: 18,
    overflow: "hidden",
    elevation: 3,
    marginBottom: 22,
  },

  queueHeader: { backgroundColor: "#164E4A", padding: 14 },
  queueHeaderText: { fontSize: 17, fontWeight: "bold", color: "white" },
  emptyText: { textAlign: "center", padding: 25, color: "#52716D" },

  queueItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#D6E5E1",
  },

  queueNumber: { fontSize: 25, fontWeight: "bold", color: "#236B64" },
  department: { fontSize: 16, fontWeight: "bold", color: "#164E4A", marginVertical: 5 },
  smallText: { fontSize: 13, color: "#52716D" },
  status: { color: "#236B64", fontWeight: "bold", marginTop: 7 },

  actions: { flexDirection: "row", marginTop: 12 },

  editButton: {
    backgroundColor: "#236B64",
    padding: 10,
    borderRadius: 8,
    marginRight: 10,
  },

  cancelButton: {
    backgroundColor: "#D32F2F",
    padding: 10,
    borderRadius: 8,
  },

  actionText: { color: "white", fontWeight: "bold", textAlign: "center" },

  sectionHeader: { marginHorizontal: 20, marginBottom: 14 },
  sectionTitle: { fontSize: 21, fontWeight: "bold", color: "#164E4A" },

  tipCard: {
    flexDirection: "row",
    backgroundColor: "white",
    marginHorizontal: 18,
    borderRadius: 18,
    padding: 12,
    alignItems: "center",
    elevation: 2,
  },

  tipImage: {
    width: 115,
    height: 105,
    backgroundColor: "#EAF4F2",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  tipContent: { flex: 1, paddingLeft: 13 },
  tipTitle: { fontSize: 16, fontWeight: "bold", color: "#164E4A" },
  tipDescription: { fontSize: 13, color: "#52716D", marginTop: 5 },

  bottomNav: {
    height: 72,
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#D6E5E1",
  },

  navItem: { alignItems: "center", flex: 1 },
  navIcon: { fontSize: 23 },
  activeNav: { color: "#164E4A", fontWeight: "bold", fontSize: 12 },
  navText: { color: "#52716D", fontSize: 12 },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },

  modalBox: {
    backgroundColor: "white",
    borderRadius: 18,
    padding: 20,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#164E4A",
    textAlign: "center",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "#F4F8F7",
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#D6E5E1",
  },

  reasonInput: { height: 80, textAlignVertical: "top" },

  saveButton: {
    backgroundColor: "#164E4A",
    padding: 14,
    borderRadius: 10,
    marginTop: 5,
  },

  closeButton: {
    padding: 12,
    marginTop: 8,
  },

  closeText: {
    textAlign: "center",
    color: "#52716D",
    fontWeight: "bold",
  },
});
