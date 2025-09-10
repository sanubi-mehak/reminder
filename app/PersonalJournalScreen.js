// app/PersonalJournalScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  listenPersonalJournals,
  addPersonalJournal,
  updatePersonalJournal,
  deletePersonalJournal,
} from "../firebase";

const MOODS = ["😊", "🙂", "😐", "😔", "😢"];

const formatDate = (ts) => {
  if (!ts) return "";
  if (ts.toDate) return ts.toDate().toLocaleString();
  return new Date(ts).toLocaleString();
};

export default function PersonalJournalScreen({ user }) {
  const [entries, setEntries] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewEntry, setViewEntry] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState(MOODS[0]);

  const userId = user?.uid || null;

  useEffect(() => {
    if (!userId) return;
    const unsub = listenPersonalJournals(userId, setEntries);
    return unsub;
  }, [userId]);

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setContent("");
    setMood(MOODS[0]);
    setModalVisible(true);
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setTitle(entry.title || "");
    setContent(entry.content || "");
    setMood(entry.mood || MOODS[0]);
    setModalVisible(true);
  };

  const openView = (entry) => {
    setViewEntry(entry);
    setViewModalVisible(true);
  };

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) return Alert.alert("Error", "Please enter something!");
    const payload = { userId, title: title.trim(), content: content.trim(), mood };
    try {
      if (editing) {
        await updatePersonalJournal(editing.id, payload);
        Alert.alert("Updated", "Entry updated successfully!");
      } else {
        await addPersonalJournal(payload);
        Alert.alert("Saved", "Entry saved successfully!");
      }
    } catch (e) {
      console.log("Save error:", e);
    }
    setModalVisible(false);
  };

  const handleDelete = (id) => {
    Alert.alert("Confirm", "Delete this entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deletePersonalJournal(id);
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => openView(item)}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={styles.cardTitle}>{item.title || "Untitled"}</Text>
        <Text style={{ fontSize: 18 }}>{item.mood || ""}</Text>
      </View>
      <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
      <Text numberOfLines={2} style={styles.cardPreview}>
        {item.content || "No content"}
      </Text>
      <View style={styles.cardActions}>
        <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionBtn}>
          <Ionicons name="create-outline" size={18} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={[styles.actionBtn, { marginLeft: 8 }]}
        >
          <Ionicons name="trash-outline" size={18} color="#d63031" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <FlatList
        data={entries}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 20 }}>No journals yet</Text>
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={openNew}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Modal for Add/Edit */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={{ flex: 1, padding: 16 }}>
          <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 12 }}>
            {editing ? "Edit Journal" : "New Journal"}
          </Text>
          <TextInput
            placeholder="Title"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
          <TextInput
            placeholder="Write your thoughts..."
            value={content}
            onChangeText={setContent}
            style={[styles.input, { minHeight: 120 }]}
            multiline
          />
          <Text style={{ marginBottom: 8 }}>Mood</Text>
          <View style={{ flexDirection: "row", marginBottom: 16 }}>
            {MOODS.map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setMood(m)}
                style={[styles.moodBtn, mood === m && styles.moodBtnActive]}
              >
                <Text style={{ fontSize: 20 }}>{m}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={[styles.btn, { backgroundColor: "#ccc" }]}
            >
              <Text>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[styles.btn, { backgroundColor: "#1976D2" }]}
            >
              <Text style={{ color: "#fff" }}>{editing ? "Update" : "Save"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal for View Full Journal */}
      <Modal visible={viewModalVisible} animationType="slide">
        <ScrollView style={{ flex: 1, padding: 16 }}>
          <Text style={{ fontSize: 22, fontWeight: "700", marginBottom: 8 }}>
            {viewEntry?.title}
          </Text>
          <Text style={{ color: "#666", marginBottom: 8 }}>
            {formatDate(viewEntry?.createdAt)} | {viewEntry?.mood}
          </Text>
          <Text style={{ fontSize: 16, lineHeight: 24 }}>{viewEntry?.content}</Text>
        </ScrollView>
        <TouchableOpacity
          onPress={() => setViewModalVisible(false)}
          style={[styles.btn, { margin: 16, backgroundColor: "#1976D2" }]}
        >
          <Text style={{ color: "#fff", textAlign: "center" }}>Close</Text>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", padding: 12, borderRadius: 10, marginBottom: 10, elevation: 2 },
  cardTitle: { fontWeight: "700", fontSize: 16 },
  cardDate: { color: "#666", fontSize: 12, marginTop: 4 },
  cardPreview: { marginTop: 8, color: "#333" },
  cardActions: { flexDirection: "row", marginTop: 8 },
  actionBtn: { padding: 6, borderRadius: 6, backgroundColor: "#f4f6f8" },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 18,
    backgroundColor: "#1976D2",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, marginBottom: 12 },
  btn: { padding: 12, borderRadius: 10, alignItems: "center", paddingHorizontal: 20 },
  moodBtn: { padding: 8, marginRight: 8, borderRadius: 8, borderWidth: 1, borderColor: "#eee" },
  moodBtnActive: { backgroundColor: "#e8f3ff", borderColor: "#1976D2" },
});
