import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

export default function Dashboard() {
  const router = useRouter();

  const modules = [
    { name: "Tasks (Reminders)", icon: "alarm-outline", screen: "/reminders", color: ["#FF9800", "#FB8C00"] },
    { name: "Tasks Visualization", icon: "bar-chart-outline", screen: "/task-visualization", color: ["#03A9F4", "#0288D1"] },
    { name: "Birthday Notifications", icon: "gift-outline", screen: "/BirthdayModule", color: ["#E53935", "#C62828"] },
    { name: "Daily Journal", icon: "book-outline", screen: "/JournalHome", color: ["#8E24AA", "#6A1B9A"] },
    { name: "Challenges & Habits", icon: "trophy-outline", screen: "/ChallengesScreen", color: ["#43A047", "#2E7D32"] },
    { name: "Special Activities", icon: "sparkles-outline", screen: "/SpecialActivitiesScreen", color: ["#FFB300", "#F57C00"] },
    { name: "Reward System", icon: "star-outline", screen: "/RewardsScreen", color: ["#3949AB", "#283593"] },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.grid}>
        {modules.map((mod, index) => (
          <TouchableOpacity
            key={index}
            style={styles.cardWrapper}
            onPress={() => router.push(mod.screen)}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={mod.color}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name={mod.icon} size={42} color="#fff" />
              <Text style={styles.cardText}>{mod.name}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    padding: 18,
    paddingTop: 40, // 👈 cards neeche shift karne ke liye space
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  cardWrapper: {
    width: "47%",
    marginBottom: 20,
  },
  card: {
    borderRadius: 20,
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  cardText: {
    marginTop: 14,
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
});
