import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert
} from "react-native";
import * as SecureStore from "expo-secure-store";
import api from "../api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      return Alert.alert("Error", "Fill all fields");
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/login", { email, password });
      await SecureStore.setItemAsync("token", res.data.token);
      navigation.replace("Home");
    } catch (err) {
      Alert.alert(
        "Login failed",
        err.response?.data?.message || "Network error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>✚</Text>
        <Text style={styles.title}>Clinic Queue</Text>
        <Text style={styles.subtitle}>
          Your healthcare journey, made easier.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.welcome}>Welcome Back</Text>
        <Text style={styles.description}>
          Sign in to continue
        </Text>

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor="#8BA5A0"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor="#8BA5A0"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.disabledButton]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Please wait..." : "Login"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.link}>
            Don't have an account? <Text style={styles.linkBold}>Register</Text>
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Your health matters to us.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F4F8F7"
  },
  header: {
    alignItems: "center",
    marginBottom: 35
  },
  logo: {
    fontSize: 38,
    color: "#164E4A",
    marginBottom: 8
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#164E4A",
    textAlign: "center"
  },
  subtitle: {
    textAlign: "center",
    color: "#52716D",
    marginTop: 8,
    fontSize: 14
  },
  form: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#D6E5E1"
  },
  welcome: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#164E4A",
    marginBottom: 5
  },
  description: {
    color: "#52716D",
    marginBottom: 22
  },
  label: {
    color: "#164E4A",
    fontWeight: "600",
    marginBottom: 7
  },
  input: {
    backgroundColor: "#F4F8F7",
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#D6E5E1",
    color: "#164E4A"
  },
  button: {
    backgroundColor: "#164E4A",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5
  },
  disabledButton: {
    opacity: 0.7
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  },
  link: {
    textAlign: "center",
    color: "#52716D",
    marginTop: 20
  },
  linkBold: {
    color: "#236B64",
    fontWeight: "bold"
  },
  footer: {
    textAlign: "center",
    color: "#78918C",
    marginTop: 25,
    fontSize: 12
  }
});
