// app/(auth)/otp.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function OTP() {
  const router = useRouter();
  const { phone } = useLocalSearchParams();
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  const verifyCode = async () => {
    try {
      if (!global._confirmResult) {
        Alert.alert("Error", "Start again: confirmation missing.");
        router.replace("/(auth)/login");
        return;
      }
      setVerifying(true);
      await global._confirmResult.confirm(code);
      setVerifying(false);
      router.replace("/"); // go to Home
    } catch (e) {
      setVerifying(false);
      Alert.alert("Invalid Code", e?.message || "Verification failed");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Title */}
        <Text style={styles.title}>Enter OTP</Text>
        <Text style={styles.subtext}>Sent to: {phone || ""}</Text>

        {/* OTP Input */}
        <TextInput
          placeholder="Enter 6-digit code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          style={styles.input}
          maxLength={6}
          placeholderTextColor="#aaa"
        />

        {/* Verify Button */}
        <TouchableOpacity
          onPress={verifyCode}
          disabled={verifying}
          style={[styles.button, verifying && { opacity: 0.7 }]}
        >
          {verifying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Verify & Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  subtext: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    padding: 14,
    fontSize: 18,
    textAlign: "center",
    width: "100%",
    letterSpacing: 4,
    backgroundColor: "#f9fafb",
    color: "#111827",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
