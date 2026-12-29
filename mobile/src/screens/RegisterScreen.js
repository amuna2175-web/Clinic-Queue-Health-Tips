import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
import api from "../api";

export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName || !email || !phone || !password) return Alert.alert("Error", "Fill all fields");
    try {
      setLoading(true);
      await api.post("/auth/register", { fullName, email, phone, password });
      Alert.alert("Success", "Account created. Please login.");
      navigation.navigate("Login");
    } catch (err) {
      Alert.alert("Registration failed", err.response?.data?.message || "Network error");
    } finally { setLoading(false); }
  };

  return (
    <ScrollView contentContainerClassName="flex-grow justify-center bg-blue-50 px-6 py-10">
      <Text className="mb-8 text-center text-3xl font-bold text-blue-800">Create Account</Text>
      <TextInput className="mb-3 rounded-xl border border-slate-200 bg-white p-4" placeholder="Full name" value={fullName} onChangeText={setFullName} />
      <TextInput className="mb-3 rounded-xl border border-slate-200 bg-white p-4" placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput className="mb-3 rounded-xl border border-slate-200 bg-white p-4" placeholder="Phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <TextInput className="mb-4 rounded-xl border border-slate-200 bg-white p-4" placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <TouchableOpacity className="items-center rounded-xl bg-blue-700 p-4" onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text className="font-bold text-white">Register</Text>}
      </TouchableOpacity>
      <TouchableOpacity className="mt-5" onPress={() => navigation.navigate("Login")}><Text className="text-center font-semibold text-blue-700">Already have an account? Login</Text></TouchableOpacity>
    </ScrollView>
  );
}
