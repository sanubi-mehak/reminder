import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { listenReminders, toggleReminder, deleteReminder } from "../../firebase";

export default function Reminders() {
  const router = useRouter();
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    const unsubscribe = listenReminders(setReminders);
    return unsubscribe;
  }, []);

  // 🗑 Delete confirmation
  const handleDelete = (id) => {
    Alert.alert("Delete Reminder", "Are you sure you want to delete this reminder?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteReminder(id),
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View>
          <Text style={styles.reminderText}>{item.text}</Text>
          <Text style={styles.timeText}>⏰ {item.time}</Text>
        </View>

        {/* Edit + Delete Icons */}
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity onPress={() => router.push(`/reminders/edit?id=${item.id}`)} style={styles.iconBtn}>
            <Ionicons name="create-outline" size={22} color="#1976D2" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={22} color="#E53935" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Complete/Incomplete Button */}
      <TouchableOpacity
        onPress={() => toggleReminder(item.id, !item.completed)}
        style={[
          styles.actionBtn,
          { backgroundColor: item.completed ? "#FFC107" : "#4CAF50" },
        ]}
      >
        <Text style={{ color: "#fff", fontWeight: "700" }}>
          {item.completed ? "Mark Incomplete" : "Mark Complete"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient colors={["#E3F2FD", "#FFFFFF"]} style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>⏰ Reminders</Text>
        <Text style={styles.subtitle}>Manage your reminders with notifications.</Text>

        <TouchableOpacity onPress={() => router.push("/reminders/add")}>
          <LinearGradient colors={["#FF9800", "#F57C00"]} style={styles.btn}>
            <Ionicons name="add-circle-outline" size={22} color="#fff" />
            <Text style={styles.btnText}>Add Reminder</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 20 }}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  headerCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 12,
    color: "#3949AB",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 24,
    fontSize: 16,
    color: "#424242",
    textAlign: "center",
    lineHeight: 22,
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
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  reminderText: { fontSize: 18, fontWeight: "600", color: "#212121" },
  timeText: { fontSize: 14, color: "#616161", marginVertical: 6 },
  actionBtn: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  iconBtn: { marginLeft: 12 },
});
