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
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  listenPersonalJournals,
  addPersonalJournal,
  updatePersonalJournal,
  deletePersonalJournal,
} from "../firebase"; // Ensure path is correct

//================================================================
// 1. CONFIGURATION & HELPERS
//================================================================

const MOODS = ["😊", "🙂", "😐", "😔", "😢"];

// Helper function to format Firestore Timestamps
const formatDate = (timestamp) => {
  if (!timestamp) return "No date";
  // Firestore timestamps have a toDate() method
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  return new Date(timestamp).toLocaleDateString();
};

//================================================================
// 2. MAIN SCREEN COMPONENT
//================================================================

export default function PersonalJournalScreen({ user }) {
  //--------------------------------
  // A. STATE MANAGEMENT
  //--------------------------------
  const [entries, setEntries] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  
  // State for which entry is being edited or viewed
  const [currentEntry, setCurrentEntry] = useState(null);

  // State for the form fields
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState(MOODS[0]);

  const userId = user?.uid || null;

  //--------------------------------
  // B. LIFECYCLE & DATA FETCHING
  //--------------------------------
  useEffect(() => {
    if (!userId) return;
    // Listen to real-time changes and update the state
    const unsubscribe = listenPersonalJournals(userId, setEntries);
    // Cleanup listener on component unmount
    return () => unsubscribe();
  }, [userId]);

  //--------------------------------
  // C. HANDLER FUNCTIONS
  //--------------------------------

  // Reset form and open modal for a new entry
  const handleOpenNew = () => {
    setCurrentEntry(null);
    setTitle("");
    setContent("");
    setMood(MOODS[0]);
    setModalVisible(true);
  };

  // Populate form with existing data and open modal for editing
  const handleOpenEdit = (entry) => {
    setCurrentEntry(entry);
    setTitle(entry.title || "");
    setContent(entry.content || "");
    setMood(entry.mood || MOODS[0]);
    setModalVisible(true);
  };
  
  // Set the entry to view and open the details modal
  const handleOpenView = (entry) => {
    setCurrentEntry(entry);
    setViewModalVisible(true);
  };

  // Save or Update an entry in Firebase
  const handleSave = async () => {
    if (!title.trim() && !content.trim()) {
      return Alert.alert("Error", "Please enter a title or some content.");
    }
    const payload = { userId, title: title.trim(), content: content.trim(), mood };
    
    try {
      if (currentEntry) { // If there's a current entry, we're updating
        await updatePersonalJournal(currentEntry.id, payload);
        Alert.alert("Success", "Your entry has been updated.");
      } else { // Otherwise, we're adding a new one
        await addPersonalJournal(payload);
        Alert.alert("Success", "Your entry has been saved.");
      }
    } catch (e) {
      console.error("Save error:", e);
      Alert.alert("Error", "Could not save the entry.");
    }
    setModalVisible(false);
  };

  // Show confirmation and delete an entry
  const handleDelete = (id) => {
    Alert.alert("Delete Entry", "Are you sure you want to delete this journal entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deletePersonalJournal(id);
            Alert.alert("Deleted", "The entry has been deleted.");
          } catch (e) {
             console.error("Delete error:", e);
             Alert.alert("Error", "Could not delete the entry.");
          }
        },
      },
    ]);
  };

  //--------------------------------
  // D. RENDER METHOD (UI)
  //--------------------------------
  
  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleOpenView(item)}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title || "Untitled"}</Text>
        <Text style={styles.cardMood}>{item.mood || ""}</Text>
      </View>
      <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
      <Text numberOfLines={2} style={styles.cardPreview}>
        {item.content || "No content"}
      </Text>
      <View style={styles.cardActions}>
        <TouchableOpacity onPress={() => handleOpenEdit(item)} style={styles.actionBtn}>
          <Ionicons name="create-outline" size={20} color="#333" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={[styles.actionBtn, { marginLeft: 10 }]}
        >
          <Ionicons name="trash-outline" size={20} color="#E53935" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No journal entries yet. Tap '+' to add one.</Text>
        }
      />

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={handleOpenNew}>
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      {/* Modal for Add/Edit */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
        >
          <ScrollView>
            <Text style={styles.modalTitle}>
              {currentEntry ? "Edit Entry" : "New Entry"}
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
              style={[styles.input, { height: 150, textAlignVertical: 'top' }]}
              multiline
            />
            <Text style={styles.moodLabel}>How are you feeling?</Text>
            <View style={styles.moodSelector}>
              {MOODS.map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMood(m)}
                  style={[styles.moodBtn, mood === m && styles.moodBtnActive]}
                >
                  <Text style={styles.moodText}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={[styles.button, { backgroundColor: "#A9A9A9" }]}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                style={[styles.button, { backgroundColor: "#1976D2" }]}
              >
                <Text style={styles.buttonText}>{currentEntry ? "Update" : "Save"}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal for View Full Journal */}
      <Modal visible={viewModalVisible} animationType="slide" onRequestClose={() => setViewModalVisible(false)}>
        <ScrollView style={styles.modalContainer}>
            <View style={styles.viewHeader}>
                <Text style={styles.viewTitle}>{currentEntry?.title}</Text>
                <Text style={styles.viewMood}>{currentEntry?.mood}</Text>
            </View>
          <Text style={styles.viewDate}>
            {formatDate(currentEntry?.createdAt)}
          </Text>
          <Text style={styles.viewContent}>{currentEntry?.content}</Text>
        </ScrollView>
        <TouchableOpacity
          onPress={() => setViewModalVisible(false)}
          style={[styles.button, styles.closeButton]}
        >
          <Text style={styles.buttonText}>Close</Text>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

//================================================================
// 3. STYLESHEET
//================================================================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  // Card Styles
  card: { backgroundColor: "#fff", padding: 15, borderRadius: 12, marginBottom: 12, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: 'center' },
  cardTitle: { fontWeight: "700", fontSize: 18, flex: 1 },
  cardMood: { fontSize: 24 },
  cardDate: { color: "#666", fontSize: 12, marginVertical: 6 },
  cardPreview: { color: "#333", lineHeight: 20 },
  cardActions: { flexDirection: "row", marginTop: 12, justifyContent: 'flex-end' },
  actionBtn: { padding: 8, borderRadius: 20, backgroundColor: "#f4f6f8" },
  // FAB
  fab: { position: "absolute", right: 20, bottom: 20, backgroundColor: "#1976D2", width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center", elevation: 8 },
  emptyText: { textAlign: "center", marginTop: 40, color: '#888', fontSize: 16 },
  // Modal Common
  modalContainer: { flex: 1, padding: 20, paddingTop: Platform.OS === 'android' ? 20 : 50 },
  modalTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  modalActions: { flexDirection: "row", justifyContent: "space-around", marginTop: 20 },
  button: { paddingVertical: 14, borderRadius: 10, alignItems: "center", flex: 1, marginHorizontal: 10 },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  // Add/Edit Modal
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16 },
  moodLabel: { fontSize: 16, color: '#333', marginBottom: 10 },
  moodSelector: { flexDirection: "row", justifyContent: 'space-around', marginBottom: 20 },
  moodBtn: { padding: 10, borderRadius: 25, width: 50, height: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f0f0' },
  moodBtnActive: { backgroundColor: "#d0e4ff", borderColor: "#1976D2", borderWidth: 1 },
  moodText: { fontSize: 24 },
  // View Modal
  viewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10 },
  viewTitle: { fontSize: 26, fontWeight: "bold", flex: 1 },
  viewMood: { fontSize: 32 },
  viewDate: { color: "#666", marginVertical: 10, fontStyle: 'italic' },
  viewContent: { fontSize: 18, lineHeight: 28, color: '#333' },
  closeButton: { backgroundColor: "#1976D2", margin: 20 },
});

