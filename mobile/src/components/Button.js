import React from "react";
import { Text, TouchableOpacity } from "react-native";

export default function Button({ title, onPress, color = "bg-blue-700" }) {
  return (
    <TouchableOpacity className={`mr-2 mt-2 rounded-lg px-4 py-3 ${color}`} onPress={onPress}>
      <Text className="text-center font-bold text-white">{title}</Text>
    </TouchableOpacity>
  );
}
