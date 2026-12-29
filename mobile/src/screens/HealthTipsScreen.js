import React, { useState, useEffect } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, Alert, Modal, ScrollView } from "react-native";
import api from "../api";
import Button from "../components/Button";
import StateView from "../components/StateView";

const CATS = ["Nutrition", "Exercise", "Hygiene"];
const BLANK = { title: "", content: "", category: "Nutrition" };
const input = "mb-2 rounded-xl border border-blue-100 bg-white p-3";

export default function HealthTipsScreen({ navigation }) {
  const [data, setData] = useState({ tips: [], daily: null, isAdmin: false });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null); // details
  const [form, setForm] = useState(null); // add / edit

  const load = async () => {
    try {
      setError("");
      const res = await api.get("/health-tips", { params: { search, category }, timeout: 10000 });
      setData(res.data);
    } catch (e) { setError(e.response?.data?.message || "Server-ka lama gaari karo"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [search, category]);

  const run = async (action) => {
    try { await action(); setForm(null); setSelected(null); load(); }
    catch (e) { Alert.alert("Error", e.response?.data?.message || "Network error"); }
  };
  const save = () => run(() =>
    form._id ? api.put(`/health-tips/${form._id}`, form) : api.post("/health-tips", form));
  const remove = (id) => Alert.alert("Delete", "Ma hubtaa?", [
    { text: "No" },
    { text: "Yes", onPress: () => run(() => api.delete(`/health-tips/${id}`)) }
  ]);

  const chips = (value, onPick, options) => (
    <View className="mb-2 flex-row flex-wrap">
      {options.map((c) => (
        <Button key={c || "All"} title={c || "All"} onPress={() => onPick(c)}
          color={value === c ? "bg-blue-700" : "bg-slate-400"} />
      ))}
    </View>
  );

  return (
    <View className="flex-1 bg-blue-50 px-4 pt-10">
      <Button title="← Back" onPress={() => navigation.goBack()} />
      <Text className="my-3 text-2xl font-bold text-blue-950">Health Tips</Text>
      <TextInput className={input} placeholder="Search..." value={search} onChangeText={setSearch} />
      {chips(category, setCategory, ["", ...CATS])}
      {data.daily && (
        <TouchableOpacity className="mb-3 rounded-2xl bg-green-100 p-4" onPress={() => setSelected(data.daily)}>
          <Text className="font-bold text-green-800">Daily tip: {data.daily.title}</Text>
        </TouchableOpacity>
      )}
      {data.isAdmin && <Button title="+ Add tip" onPress={() => setForm(BLANK)} />}
      <StateView loading={loading} error={error} onRetry={load}
        empty={!data.tips.length && "Wax talo ah lama helin."} />
      <FlatList className="mt-2" data={data.tips} keyExtractor={(t) => t._id} renderItem={({ item }) => (
        <TouchableOpacity className="mb-3 rounded-2xl bg-white p-4" onPress={() => setSelected(item)}>
          <Text className="font-bold text-blue-950">{item.title}</Text>
          <Text className="text-blue-700">{item.category}</Text>
          <Text numberOfLines={2}>{item.content}</Text>
        </TouchableOpacity>
      )} />

      <Modal visible={!!selected || !!form} animationType="slide" onRequestClose={() => { setSelected(null); setForm(null); }}>
        <ScrollView className="bg-blue-50 p-5">
          {form ? (
            <View>
              <TextInput className={input} placeholder="Title" value={form.title} onChangeText={(title) => setForm({ ...form, title })} />
              <TextInput className={`${input} h-40`} placeholder="Content" multiline textAlignVertical="top" value={form.content} onChangeText={(content) => setForm({ ...form, content })} />
              {chips(form.category, (c) => setForm({ ...form, category: c }), CATS)}
              <Button title="Save" onPress={save} />
            </View>
          ) : selected && (
            <View>
              <Text className="text-2xl font-bold text-blue-950">{selected.title}</Text>
              <Text className="my-2 text-blue-700">{selected.category}</Text>
              <Text className="text-base">{selected.content}</Text>
              {data.isAdmin && <Button title="Edit" onPress={() => { setForm(selected); setSelected(null); }} />}
              {data.isAdmin && <Button title="Delete" color="bg-red-600" onPress={() => remove(selected._id)} />}
            </View>
          )}
          <Button title="Close" color="bg-slate-500" onPress={() => { setSelected(null); setForm(null); }} />
        </ScrollView>
      </Modal>
    </View>
  );
}
