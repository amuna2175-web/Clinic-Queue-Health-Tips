import React, { useState, useCallback } from "react";
import { View, Text, FlatList, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api";
import Button from "../components/Button";
import StateView from "../components/StateView";

export default function QueueScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const res = await api.get("/queue-management", { timeout: 10000 });
      setItems(res.data.items);
      setIsAdmin(res.data.isAdmin);
    } catch (e) { setError(e.response?.data?.message || "Server-ka lama gaari karo"); }
    finally { setLoading(false); }
  };

  // 15 ilbiriqsi kasta dib u cusboonaysii (live status)
  useFocusEffect(useCallback(() => {
    load();
    const timer = setInterval(() => load(), 15000);
    return () => clearInterval(timer);
  }, []));

  const change = async (id, status) => {
    try { await api.patch(`/queue-management/${id}/status`, { status }); load(); }
    catch (e) { Alert.alert("Error", e.response?.data?.message || "Network error"); }
  };

  const serving = items.filter((q) => q.status === "In Progress");

  return (
    <View className="flex-1 bg-blue-50 px-4 pt-10">
      <Button title="← Back" onPress={() => navigation.goBack()} />
      <Text className="mt-3 text-2xl font-bold text-blue-950">Queue Management</Text>
      <View className="mb-3 rounded-2xl bg-blue-700 p-4">
        <Text className="text-white">Now serving</Text>
        <Text className="text-xl font-bold text-white">
          {serving.map((q) => `${q.queueNumber} (${q.department})`).join("\n") || "—"}
        </Text>
        <Text className="text-white">Waiting: {items.length - serving.length}</Text>
      </View>
      <StateView loading={loading} error={error} onRetry={() => load()}
        empty={!items.length && "Saf ma jiro."} />
      <FlatList data={items} keyExtractor={(q) => q._id} renderItem={({ item: q }) => (
        <View className={`mb-3 rounded-2xl p-4 ${q.mine ? "bg-green-100" : "bg-white"}`}>
          <Text className="text-lg font-bold text-blue-700">{q.queueNumber}{q.mine ? "  (Adiga)" : ""}</Text>
          <Text>{q.date} • {q.department}{q.patientName ? ` • ${q.patientName}` : ""}</Text>
          <Text className="font-bold">
            {q.status === "In Progress" ? "Serving" : `Waiting • ~${q.waitMinutes} min`}
          </Text>
          {isAdmin && (
            <View className="flex-row">
              {q.status === "Waiting"
                ? <Button title="Call" onPress={() => change(q._id, "In Progress")} />
                : <Button title="Complete" color="bg-green-700" onPress={() => change(q._id, "Completed")} />}
            </View>
          )}
        </View>
      )} />
    </View>
  );
}
