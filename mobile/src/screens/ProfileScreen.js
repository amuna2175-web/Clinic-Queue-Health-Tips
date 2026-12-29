import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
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
      if (err.response?.status === 401) {
        await SecureStore.deleteItemAsync("token");
        navigation.replace("Login");
      } else {
        Alert.alert("Error", "Server-ka lama gaari karo", [{ text: "OK", onPress: () => navigation.goBack() }]);
      }
    }
  };

  useEffect(() => { loadProfile(); }, []);

  const handleSave = async () => {
    try {
      const res = await api.put("/auth/profile", { fullName, phone });
      setUser(res.data.user);
      setEditing(false);
      Alert.alert("Success", "Profile updated");
    } catch (err) { Alert.alert("Error", err.response?.data?.message || "Update failed"); }
  };

  const handleLogout = async () => {
    try { await api.post("/auth/logout"); } catch (e) {}
    await SecureStore.deleteItemAsync("token");
    navigation.replace("Login");
  };

  if (!user) return <View className="flex-1 items-center justify-center bg-blue-50"><ActivityIndicator size="large" color="#1565c0" /></View>;

  const fieldClass = "mb-3 rounded-xl border border-slate-200 bg-white p-4 text-slate-800";
  return (
    <ScrollView contentContainerClassName="flex-grow bg-blue-50 px-6 pb-10 pt-16">
      <Text className="mb-8 text-center text-3xl font-bold text-blue-800">My Profile</Text>
      <Text className="mb-1 ml-1 text-slate-600">Full name</Text>
      <TextInput className={`${fieldClass} ${!editing ? "bg-slate-100 text-slate-500" : ""}`} value={fullName} onChangeText={setFullName} editable={editing} />
      <Text className="mb-1 ml-1 text-slate-600">Phone</Text>
      <TextInput className={`${fieldClass} ${!editing ? "bg-slate-100 text-slate-500" : ""}`} value={phone} onChangeText={setPhone} editable={editing} keyboardType="phone-pad" />
      <Text className="mb-1 ml-1 text-slate-600">Email</Text>
      <TextInput className={`${fieldClass} bg-slate-100 text-slate-500`} value={user.email} editable={false} />
      <Text className="mb-1 ml-1 text-slate-600">Role</Text>
      <TextInput className={`${fieldClass} bg-slate-100 text-slate-500`} value={user.role} editable={false} />
      <TouchableOpacity className="mt-2 items-center rounded-xl bg-blue-700 p-4" onPress={editing ? handleSave : () => setEditing(true)}>
        <Text className="font-bold text-white">{editing ? "Save" : "Edit Profile"}</Text>
      </TouchableOpacity>
      <TouchableOpacity className="mt-3 items-center rounded-xl bg-red-600 p-4" onPress={handleLogout}><Text className="font-bold text-white">Logout</Text></TouchableOpacity>
    </ScrollView>
  );
}
