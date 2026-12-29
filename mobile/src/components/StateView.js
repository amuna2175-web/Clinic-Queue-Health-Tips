import React from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";

export default function StateView({ loading, error, empty, onRetry }) {
  if (loading) return <ActivityIndicator size="large" color="#1d4ed8" className="m-6" />;
  if (error) return (
    <View className="items-center p-6">
      <Text className="mb-3 text-center text-red-600">{error}</Text>
      <TouchableOpacity className="rounded-lg bg-blue-700 px-5 py-3" onPress={onRetry}>
        <Text className="font-bold text-white">Retry</Text>
      </TouchableOpacity>
    </View>
  );
  return empty ? <Text className="p-6 text-center text-slate-600">{empty}</Text> : null;
}
