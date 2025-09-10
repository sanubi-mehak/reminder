// app/GuidedJournalScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  listenGuidedAnswers,
  addGuidedAnswer,
  updateGuidedAnswer,
  deleteGuidedAnswer,
} from "../firebase";

// Predefined questions (you can edit / expand)
const QUESTIONS = [
  { id: "q1", text: "What made you happy today?" },
  { id: "q2", text: "One small win from today?" },
  { id: "q3", text: "What is one thing you are grateful for?" },
  { id: "q4", text: "One goal for tomorrow?" },
  { id: "q5", text: "What did you learn about yourself today?" },
];

const formatDate = (ts) => {
  if (!ts) return "";
  if (ts.toDate) return ts.toDate().toLocaleString();
  return new Date(ts).toLocaleString();
};

export default function GuidedJournalScreen({ user }) {
  const [answers, setAnswers] = useState([]); // all answers from firestore
  const [modalVisible, setModalVisible] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answerText, setAnswerText] = useState("");

  const userId = user?.uid || null;

  useEffect(() => {
    if (!userId) return;
    const unsub = listenGuidedAnswers(userId, setAnswers);
    return unsub;
  }, [userId]);

  // open modal for question (if existing answer present, open to edit)
  const openForQuestion = (question) => {
    setCurrentQuestion(question);
    // try find previous answer for this question (latest)
    const last = answers.find((a) => a.questionId === question.id);
    setAnswerText(last ? last.answer : "");
    setModalVisible(true);
  };

  const saveAnswer = async () => {
    if (!answerText.trim()) return Alert.alert("Error", "Write an answer.");
    try {
      // check if user already has an answer entry for this question today? For simplicity just create a new record
      await addGuidedAnswer({ userId, questionId: currentQuestion.id, questionText: currentQuestion.text, answer: answerText.trim() });
      setModalVisible(false);
      setAnswerText("");
    } catch (e) {
      console.log("guided save error", e);
      Alert.alert("Error", e.message || "Failed to save");
    }
  };

  const renderQuestion = ({ item }) => {
    const lastAns = answers.find((a) => a.questionId === item.id);
    return (
      <View style={styles.qCard}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontWeight: "700" }}>{item.text}</Text>
          <Text style={{ color: "#666", fontSize: 12 }}>{lastAns ? formatDate(lastAns.createdAt) : ""}</Text>
        </View>
        <Text numberOfLines={2} style={{ marginTop: 8, color: "#333" }}>
          {lastAns ? lastAns.answer : "No answer yet — tap to answer"}
        </Text>
        <View style={{ flexDirection: "row", marginTop: 8 }}>
          <TouchableOpacity onPress={() => openForQuestion(item)} style={styles.actionBtn}>
            <Ionicons name="create-outline" size={18} />
            <Text style={{ marginLeft: 6 }}>Answer</Text>
          </TouchableOpacity>
          {lastAns && (
            <TouchableOpacity
              style={[styles.actionBtn, { marginLeft: 8 }]}
              onPress={() =>
                Alert.alert("Delete", "Delete last answer?", [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                      try {
                        await deleteGuidedAnswer(lastAns.id);
                      } catch (e) {
                        console.log(e);
                      }
                    },
                  },
                ])
              }
            >
              <Ionicons name="trash-outline" size={18} color="#d63031" />
              <Text style={{ marginLeft: 6 }}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      <FlatList data={QUESTIONS} keyExtractor={(i) => i.id} renderItem={renderQuestion} ListEmptyComponent={<Text>No questions</Text>} />

      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={{ flex: 1, padding: 16 }}>
          <Text style={{ fontSize: 20, fontWeight: "700", marginBottom: 12 }}>{currentQuestion?.text}</Text>
          <TextInput multiline placeholder="Write your answer..." style={[styles.input, { minHeight: 180 }]} value={answerText} onChangeText={setAnswerText} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.btn, { backgroundColor: "#ccc" }]}>
              <Text>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={saveAnswer} style={[styles.btn, { backgroundColor: "#1976D2" }]}>
              <Text style={{ color: "#fff" }}>Save Answer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  qCard: { backgroundColor: "#fff", padding: 12, borderRadius: 10, marginBottom: 10 },
  actionBtn: { flexDirection: "row", alignItems: "center", padding: 8, backgroundColor: "#f4f6f8", borderRadius: 8 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12 },
  btn: { padding: 12, borderRadius: 8, alignItems: "center", paddingHorizontal: 18 },
});
