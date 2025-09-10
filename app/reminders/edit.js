import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getReminder, updateReminder } from "../../firebase";

export default function EditReminder() {
  const { id } = useLocalSearchParams(); // ✅ Correct hook for params
  const router = useRouter();
  const [text, setText] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    if (id) {
      getReminder(id).then((reminder) => {
        if (reminder) {
          setText(reminder.text);
          setTime(reminder.time);
        }
      });
    }
  }, [id]);

  const handleUpdate = async () => {
    if (!text || !time) {
      Alert.alert("Error", "Please fill all fields!");
      return;
    }
    try {
      await updateReminder(id, { text, time });
      Alert.alert("Success", "Reminder updated!");
      router.back();
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <LinearGradient colors={["#E3F2FD", "#FFFFFF"]} style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>✏️ Edit Reminder</Text>
      </View>

      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Reminder text"
          value={text}
          onChangeText={setText}
        />
        <TextInput
          style={styles.input}
          placeholder="Time (e.g. 8:00 AM)"
          value={time}
          onChangeText={setTime}
        />

        <TouchableOpacity onPress={handleUpdate}>
          <LinearGradient colors={["#4CAF50", "#2E7D32"]} style={styles.btn}>
            <Ionicons name="save-outline" size={22} color="#fff" />
            <Text style={styles.btnText}>Update Reminder</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  headerCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#3949AB",
    textAlign: "center",
  },
  form: { backgroundColor: "#fff", padding: 20, borderRadius: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    fontSize: 16,
  },
  btn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    marginLeft: 8,
    letterSpacing: 0.5,
  },
});
