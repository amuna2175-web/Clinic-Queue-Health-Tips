
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";

export default function HomeScreen({ navigation }) {
  const [queues, setQueues] = useState([]);
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [department, setDepartment] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [reason, setReason] = useState("");
  const [editingId, setEditingId] = useState(null);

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

  useFocusEffect(
    useCallback(() => {
      api.get("/health-tips")
        .then((res) => setTips(res.data.tips || []))
        .catch(() => {});
    }, [])
  );

  const openBooking = () => {
    setEditingId(null);
    setDepartment("");
    setAppointmentDate("");
    setReason("");
    setModalVisible(true);
  };

  const saveQueue = async () => {
    if (!department.trim() || !appointmentDate.trim()) {
      return Alert.alert(
        "Missing Information",
        "Please enter department and appointment date."
      );
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(appointmentDate)) {
      return Alert.alert("Invalid Date", "Use YYYY-MM-DD format.");
    }

    const selectedDate = new Date(`${appointmentDate}T09:00:00`);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate.toISOString().slice(0, 10) !== appointmentDate
    ) {
      return Alert.alert("Invalid Date", "Please enter a valid date.");
    }

    try {
      setLoading(true);

      const queueData = {
        department: department.trim(),
        appointmentDate: selectedDate.toISOString(),
        reason: reason.trim(),
      };

      if (editingId) {
        await api.put(`/queues/${editingId}`, queueData);
        Alert.alert("Success", "Queue updated successfully!");
      } else {
        await api.post("/queues", queueData);
        Alert.alert("Success", "Queue booked successfully!");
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

  const editQueue = (queue) => {
    setEditingId(queue._id);
    setDepartment(queue.department);
    setAppointmentDate(
      new Date(queue.appointmentDate).toISOString().slice(0, 10)
    );
    setReason(queue.reason || "");
    setModalVisible(true);
  };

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
              Alert.alert("Success", "Queue cancelled successfully!");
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
    if (page === "Profile") navigation.navigate("Profile");
    else if (page === "Book a Queue") openBooking();
    else if (page === "Queue Status") navigation.navigate("Queue");
    else if (page === "Health Tips") navigation.navigate("HealthTips");
    else Alert.alert(page, `${page} page will be available soon.`);
  };

  const getStatusColor = (status) => {
    if (status === "Completed") return "bg-green-100 text-green-700";
    if (status === "Cancelled") return "bg-red-100 text-red-700";
    return "bg-blue-100 text-blue-700";
  };

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar backgroundColor="#F8FAFC" barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pb-5 pt-8">
          <View>
            <Text className="text-2xl font-extrabold text-blue-950">
              Clinic Queue
            </Text>
            <Text className="mt-1 text-sm text-slate-500">
              Health Care Made Easy
            </Text>
          </View>

          <TouchableOpacity
            className="h-12 w-12 items-center justify-center rounded-full bg-white"
            onPress={() => Alert.alert("Notifications", "No new notifications.")}
          >
            <Ionicons name="notifications-outline" size={25} color="#1D4ED8" />
          </TouchableOpacity>
        </View>

        {/* Welcome Banner */}
        <View className="mx-4 mb-6 overflow-hidden rounded-3xl bg-blue-700 p-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-sm font-semibold text-blue-100">
                WELCOME TO CLINIC QUEUE
              </Text>

              <Text className="mt-3 text-2xl font-extrabold text-white">
                Your Health{"\n"}Matters!
              </Text>

              <Text className="mt-2 text-sm text-blue-100">
                Book your appointment easily.
              </Text>

              <TouchableOpacity
                className="mt-5 self-start rounded-xl bg-white px-5 py-3"
                onPress={openBooking}
              >
                <Text className="font-bold text-blue-700">
                  Book Appointment
                </Text>
              </TouchableOpacity>
            </View>

            <View className="ml-2 h-24 w-24 items-center justify-center rounded-full bg-blue-600">
              <Ionicons name="medkit" size={60} color="white" />
            </View>
          </View>
        </View>

        {/* Section Title */}
        <View className="mb-3 px-5">
          <Text className="text-lg font-extrabold text-blue-950">
            Quick Services
          </Text>
          <Text className="mt-1 text-sm text-slate-500">
            What would you like to do today?
          </Text>
        </View>

        {/* Feature Cards */}
        <View className="mx-4 mb-6 flex-row flex-wrap justify-between">
          <FeatureCard
            icon="calendar"
            title="Book a Queue"
            subtitle="Reserve your turn"
            color="#2563EB"
            background="#DBEAFE"
            onPress={openBooking}
          />

          <FeatureCard
            icon="clipboard"
            title="Queue Status"
            subtitle="Check your position"
            color="#059669"
            background="#D1FAE5"
            onPress={() => openPage("Queue Status")}
          />

          <FeatureCard
            icon="bulb"
            title="Health Tips"
            subtitle="Stay healthy"
            color="#D97706"
            background="#FEF3C7"
            onPress={() => openPage("Health Tips")}
          />

          <FeatureCard
            icon="pulse"
            title="Our Services"
            subtitle="View services"
            color="#7C3AED"
            background="#EDE9FE"
            onPress={() => openPage("Our Services")}
          />
        </View>

        {/* Queue Status */}
        <View className="mx-4 mb-6 overflow-hidden rounded-2xl bg-white">
          <View className="flex-row items-center justify-between bg-blue-700 p-4">
            <View className="flex-row items-center">
              <Ionicons name="people" size={22} color="white" />
              <Text className="ml-2 text-lg font-bold text-white">
                My Queue Status
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => openPage("Queue Status")}
            >
              <Text className="text-sm font-bold text-blue-100">
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#2563EB"
              className="m-8"
            />
          ) : queues.length === 0 ? (
            <View className="items-center px-5 py-9">
              <Ionicons
                name="calendar-outline"
                size={45}
                color="#94A3B8"
              />
              <Text className="mt-3 text-base font-bold text-slate-700">
                No Active Bookings
              </Text>
              <Text className="mt-1 text-center text-sm text-slate-500">
                You have not booked a queue yet.
              </Text>

              <TouchableOpacity
                className="mt-4 rounded-xl bg-blue-700 px-5 py-3"
                onPress={openBooking}
              >
                <Text className="font-bold text-white">
                  Book Now
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            queues.map((queue) => (
              <View
                key={queue._id}
                className="border-b border-slate-100 p-4"
              >
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-xs font-semibold text-slate-500">
                      QUEUE NUMBER
                    </Text>
                    <Text className="mt-1 text-2xl font-extrabold text-blue-700">
                      {queue.queueNumber}
                    </Text>
                  </View>

                  <View
                    className={`rounded-full px-3 py-2 ${getStatusColor(queue.status).split(" ")[0]}`}
                  >
                    <Text className="text-xs font-bold text-blue-700">
                      {queue.status}
                    </Text>
                  </View>
                </View>

                <Text className="mt-3 text-base font-bold text-blue-950">
                  {queue.department}
                </Text>

                <View className="mt-2 flex-row items-center">
                  <Ionicons
                    name="calendar-outline"
                    size={17}
                    color="#64748B"
                  />
                  <Text className="ml-2 text-sm text-slate-500">
                    {new Date(queue.appointmentDate).toLocaleDateString()}
                  </Text>
                </View>

                {queue.status !== "Completed" &&
                  queue.status !== "Cancelled" && (
                    <View className="mt-4 flex-row">
                      <TouchableOpacity
                        className="mr-3 flex-1 flex-row items-center justify-center rounded-xl bg-blue-700 py-3"
                        onPress={() => editQueue(queue)}
                      >
                        <Ionicons
                          name="create-outline"
                          size={18}
                          color="white"
                        />
                        <Text className="ml-2 font-bold text-white">
                          Update
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        className="flex-1 flex-row items-center justify-center rounded-xl bg-red-50 py-3"
                        onPress={() => cancelQueue(queue._id)}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#DC2626"
                        />
                        <Text className="ml-2 font-bold text-red-600">
                          Cancel
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
              </View>
            ))
          )}
        </View>

        {/* Health Tips */}
        <View className="mb-4 flex-row items-center justify-between px-5">
          <View>
            <Text className="text-lg font-extrabold text-blue-950">
              Health Tips
            </Text>
            <Text className="mt-1 text-sm text-slate-500">
              Tips for a healthier life
            </Text>
          </View>

          <Ionicons name="heart" size={26} color="#2563EB" />
        </View>

        {tips.length === 0 ? (
          <View className="mx-4 mb-5 items-center rounded-2xl bg-white p-6">
            <Ionicons
              name="information-circle-outline"
              size={35}
              color="#94A3B8"
            />
            <Text className="mt-2 text-sm text-slate-500">
              No health tips available yet.
            </Text>
          </View>
        ) : (
          tips.map((tip) => (
            <View
              key={tip._id}
              className="mx-4 mb-3 flex-row items-center rounded-2xl bg-white p-3"
            >
              <View className="h-20 w-20 items-center justify-center rounded-xl bg-green-50">
                <Ionicons
                  name={
                    tip.category === "Exercise"
                      ? "walk"
                      : tip.category === "Hygiene"
                      ? "water"
                      : "nutrition"
                  }
                  size={40}
                  color="#15803D"
                />
              </View>

              <View className="flex-1 pl-3">
                <Text className="text-base font-bold text-blue-950">
                  {tip.title}
                </Text>

                <Text className="mt-1 text-sm leading-5 text-slate-500">
                  {tip.content}
                </Text>
              </View>
            </View>
          ))
        )}

        <View className="h-5" />
      </ScrollView>

      {/* Booking Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center bg-black/50 px-5">
          <View className="rounded-3xl bg-white p-6">
            <View className="mb-5 items-center">
              <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-blue-100">
                <Ionicons
                  name="calendar"
                  size={28}
                  color="#2563EB"
                />
              </View>

              <Text className="text-2xl font-extrabold text-blue-950">
                {editingId ? "Update Queue" : "Book a Queue"}
              </Text>

              <Text className="mt-1 text-sm text-slate-500">
                Enter your appointment details
              </Text>
            </View>

            <Text className="mb-2 font-bold text-slate-700">
              Department
            </Text>

            <TextInput
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800"
              placeholder="e.g. General Medicine"
              placeholderTextColor="#94A3B8"
              value={department}
              onChangeText={setDepartment}
            />

            <Text className="mb-2 font-bold text-slate-700">
              Appointment Date
            </Text>

            <TextInput
              className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800"
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              value={appointmentDate}
              onChangeText={setAppointmentDate}
            />

            <Text className="mb-2 font-bold text-slate-700">
              Reason for Appointment
            </Text>

            <TextInput
              className="mb-5 h-24 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800"
              placeholder="Enter your reason..."
              placeholderTextColor="#94A3B8"
              value={reason}
              onChangeText={setReason}
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              className="rounded-xl bg-blue-700 p-4"
              onPress={saveQueue}
              disabled={loading}
            >
              <Text className="text-center font-bold text-white">
                {loading
                  ? "Please wait..."
                  : editingId
                  ? "Update Queue"
                  : "Confirm Booking"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-3 rounded-xl bg-slate-100 p-4"
              onPress={() => setModalVisible(false)}
            >
              <Text className="text-center font-bold text-slate-600">
                Close
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Bottom Navigation */}
      <View className="h-[72px] flex-row items-center justify-around border-t border-slate-200 bg-white">
        <NavItem
          icon="home"
          label="Home"
          active
        />

        <NavItem
          icon="calendar"
          label="Queue"
          onPress={() => openPage("Queue Status")}
        />

        <NavItem
          icon="heart"
          label="Health"
          onPress={() => openPage("Health Tips")}
        />

        <NavItem
          icon="person"
          label="Profile"
          onPress={() => openPage("Profile")}
        />
      </View>
    </View>
  );
}

// Feature Card
function FeatureCard({
  icon,
  title,
  subtitle,
  color,
  background,
  onPress,
}) {
  return (
    <TouchableOpacity
      className="mb-3 w-[48%] rounded-2xl bg-white p-4"
      style={{ elevation: 3 }}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View
        className="mb-3 h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: background }}
      >
        <Ionicons name={icon} size={27} color={color} />
      </View>

      <Text className="text-base font-extrabold text-blue-950">
        {title}
      </Text>

      <Text className="mt-1 text-xs text-slate-500">
        {subtitle}
      </Text>

      <View className="absolute right-3 top-4">
        <Ionicons
          name="chevron-forward"
          size={18}
          color={color}
        />
      </View>
    </TouchableOpacity>
  );
}

// Bottom Navigation Item
function NavItem({ icon, label, active, onPress }) {
  return (
    <TouchableOpacity
      className="flex-1 items-center justify-center"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons
        name={active ? icon : `${icon}-outline`}
        size={24}
        color={active ? "#2563EB" : "#64748B"}
      />

      <Text
        className={`mt-1 text-xs ${
          active
            ? "font-extrabold text-blue-700"
            : "font-medium text-slate-500"
        }`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
