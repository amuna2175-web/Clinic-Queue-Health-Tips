import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import * as SecureStore from "expo-secure-store";
import api from "../api";

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [editing, setEditing] = useState(false);

  const loadProfile = async () => {
    try {
      const res = await api.get("/auth/profile");
      setUser(res.data.user);
      setFullName(res.data.user.fullName);
      setPhone(res.data.user.phone);
    } catch (err) {
      await SecureStore.deleteItemAsync("token");
      navigation.replace("Login");
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async () => {
    try {
      const res = await api.put("/auth/profile", { fullName, phone });
      setUser(res.data.user);
      setEditing(false);
      Alert.alert("Success", "Profile updated");
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Update failed");
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {}
    await SecureStore.deleteItemAsync("token");
    navigation.replace("Login");
  };

  if (!user) return <ActivityIndicator style={{ flex: 1 }} size="large" color="#1565c0" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>

      <Text style={styles.label}>Full name</Text>
      <TextInput style={[styles.input, !editing && styles.disabled]} value={fullName} onChangeText={setFullName} editable={editing} />

      <Text style={styles.label}>Phone</Text>
      <TextInput style={[styles.input, !editing && styles.disabled]} value={phone} onChangeText={setPhone} editable={editing} keyboardType="phone-pad" />

      <Text style={styles.label}>Email</Text>
      <TextInput style={[styles.input, styles.disabled]} value={user.email} editable={false} />

      <Text style={styles.label}>Role</Text>
      <TextInput style={[styles.input, styles.disabled]} value={user.role} editable={false} />

      {editing ? (
        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Save</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.button} onPress={() => setEditing(true)}>
          <Text style={styles.buttonText}>Edit Profile</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={[styles.button, styles.logout]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#f0f7ff", paddingTop: 60 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1565c0", textAlign: "center", marginBottom: 20 },
  label: { color: "#555", marginBottom: 4, marginLeft: 4 },
  input: { backgroundColor: "#fff", borderRadius: 10, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: "#ddd" },
  disabled: { backgroundColor: "#eee", color: "#777" },
  button: { backgroundColor: "#1565c0", padding: 15, borderRadius: 10, alignItems: "center", marginTop: 6 },
  logout: { backgroundColor: "#d32f2f" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});