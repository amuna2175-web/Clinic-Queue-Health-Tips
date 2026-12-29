import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import * as SecureStore from "expo-secure-store";
import api from "../api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Fill all fields");
    try {
      setLoading(true);
      const res = await api.post("/auth/login", { email, password });
      await SecureStore.setItemAsync("token", res.data.token);
      navigation.replace("Home");
    } catch (err) {
      Alert.alert("Login failed", err.response?.data?.message || "Network error");
    } finally { setLoading(false); }
  };

  return (
    <View className="flex-1 justify-center bg-blue-50 px-6">
      <Text className="text-center text-4xl font-bold text-blue-800">Clinic Queue</Text>
      <Text className="mb-8 mt-2 text-center text-base text-slate-600">Sign in to continue</Text>
      <TextInput className="mb-3 rounded-xl border border-slate-200 bg-white p-4 text-base" placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput className="mb-4 rounded-xl border border-slate-200 bg-white p-4 text-base" placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <TouchableOpacity className="items-center rounded-xl bg-blue-700 p-4" onPress={handleLogin} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-base font-bold text-white">Login</Text>}
      </TouchableOpacity>
      <TouchableOpacity className="mt-5" onPress={() => navigation.navigate("Register")}>
        <Text className="text-center font-semibold text-blue-700">Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}
