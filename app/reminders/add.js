// app/reminders/add.js
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from "expo-notifications";
import { saveReminder } from "../../firebase"; // ✅ corrected import
import { useRouter } from "expo-router";

export default function AddReminder() {
  const [text, setText] = useState("");
  const [date, setDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [mode, setMode] = useState("date");
  const router = useRouter();

  const onChange = (event, selectedDate) => {
    if (selectedDate) {
      if (mode === "date") {
        const newDate = new Date(selectedDate);
        setDate(newDate);
        if (Platform.OS === "android") {
          setTimeout(() => {
            setMode("time");
            setShowPicker(true);
          }, 300);
        }
      } else {
        const newDate = new Date(date || new Date());
        newDate.setHours(selectedDate.getHours());
        newDate.setMinutes(selectedDate.getMinutes());
        setDate(newDate);
      }
    }
    setShowPicker(false);
  };

  const handleAdd = async () => {
    if (!text || !date) {
      Alert.alert("Missing Info", "Please enter reminder and select date & time");
      return;
    }

    try {
      // ✅ Save to Firebase
      await saveReminder({ id: Date.now().toString(), text, date });

      // ✅ Schedule local notification
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "⏰ Reminder",
          body: text,
          sound: true,
        },
        trigger: { type: "date", date }, // ✅ correct trigger format
      });

      Alert.alert("✅ Success", `Reminder set for ${date.toLocaleString()}`);
      router.back();
    } catch (err) {
      console.log("Reminder Error:", err);
      Alert.alert("❌ Error", "Failed to set reminder");
    }
  };

  return (
    <LinearGradient colors={["#FFFFFF", "#E3F2FD"]} style={styles.container}>
      <Text style={styles.title}>➕ Add Reminder</Text>

      <TextInput
        placeholder="Enter reminder text"
        style={styles.input}
        value={text}
        onChangeText={setText}
      />

      <TouchableOpacity onPress={() => { setMode("date"); setShowPicker(true); }}>
        <LinearGradient colors={["#03A9F4", "#0288D1"]} style={styles.btn}>
          <Text style={styles.btnText}>
            {date ? `📅 ${date.toLocaleString()}` : "Pick Date & Time"}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={date || new Date()}
          mode={mode}
          display="default"
          onChange={onChange}
        />
      )}

      <TouchableOpacity onPress={handleAdd} style={{ marginTop: 20 }}>
        <LinearGradient colors={["#4CAF50", "#2E7D32"]} style={styles.btn}>
          <Text style={styles.btnText}>Save Reminder</Text>
        </LinearGradient>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 28, fontWeight: "800", color: "#3949AB", textAlign: "center", marginBottom: 24 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
