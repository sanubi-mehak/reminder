import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  FlatList,
  Alert,
  SafeAreaView,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
// ❗ NOTE: You will need to create the `deleteBirthday` function in your firebase.js file.
// Change it to this:
import { getBirthdays, saveBirthday, deleteBirthday } from "../firebase";

export default function BirthdayModule() {
  const [birthdays, setBirthdays] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Change it to this:
const unsubscribe = getBirthdays((list) => setBirthdays(list));
    return () => unsubscribe();
  }, []);

  // MODIFIED: This function now returns the notification's unique identifier.
  const scheduleBirthdayReminder = async (birthday) => {
    try {
      const trigger = {
        month: new Date(birthday.date).getMonth() + 1,
        day: new Date(birthday.date).getDate(),
        hour: 9, // 9 AM
        minute: 0,
        repeats: true,
      };

      const identifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: "🎂 Birthday Reminder!",
          body: `Today is ${birthday.name}'s birthday. Don't forget to wish them!`,
          data: { name: birthday.name, phone: birthday.phone },
        },
        trigger,
      });
      console.log('Scheduled notification with ID:', identifier);
      return identifier; // Return the ID so we can save it
    } catch (error) {
      console.error("Error scheduling notification:", error);
      return null;
    }
  };

  // MODIFIED: This function now saves the notificationId to Firestore.
  const handleAdd = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter a name.");
      return;
    }
    
    // Schedule notification first to get an ID for it
    const notificationId = await scheduleBirthdayReminder({ name: name.trim(), date: date.toISOString() });

    if (notificationId) {
      const newBirthday = {
        name: name.trim(),
        phone,
        date: date.toISOString(),
        notificationId: notificationId, // 👈 Store the notification ID
      };

      // ❗ NOTE: Your `saveBirthday` function in firebase.js must be able to store this new `notificationId` field.
      const savedBirthday = await saveBirthday(newBirthday);
      if (savedBirthday) {
          Alert.alert("Reminder Set", `We'll remind you on ${newBirthday.name}'s birthday every year.`);
          setName("");
          setPhone("");
          setDate(new Date());
      }
    } else {
        Alert.alert("Error", "Could not set the reminder notification.");
    }
  };

  // NEW: Function to handle deleting a birthday and its notification.
  const handleDelete = (item) => {
    Alert.alert(
      "Delete Reminder",
      `Are you sure you want to delete the reminder for ${item.name}? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // 1. Cancel the scheduled notification using its stored ID
              if (item.notificationId) {
                await Notifications.cancelScheduledNotificationAsync(item.notificationId);
              }
              // 2. Delete the record from Firestore
              await deleteBirthday(item.id);
              Alert.alert("Success", `Reminder for ${item.name} has been deleted.`);
            } catch (error) {
              console.error("Error deleting birthday:", error);
              Alert.alert("Error", "Could not delete the reminder.");
            }
          },
        },
      ]
    );
  };


  const handlePickerChange = (event, selectedDate) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <LinearGradient colors={["#afe2cfff", "#c5dff4ff"]} style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Birthday Reminders</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add a New Birthday</Text>
            <TextInput
              placeholder="Name"
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholderTextColor="#999"
            />
            <TextInput
              placeholder="Phone (Optional)"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              onPress={() => setShowPicker(true)}
              style={styles.dateBtn}
            >
              <Ionicons name="calendar-outline" size={20} color="#333" />
              <Text style={styles.dateBtnText}>
                {date.toDateString()}
              </Text>
            </TouchableOpacity>
            {showPicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                onChange={handlePickerChange}
              />
            )}
            <TouchableOpacity onPress={handleAdd} style={styles.addBtn}>
              <Text style={styles.addBtnText}>Save & Set Reminder</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.listTitle}>Saved Birthdays</Text>
          <FlatList
            data={birthdays}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.listItem}>
                <Ionicons name="gift-sharp" size={24} color="#E53935" />
                <View style={styles.listItemTextContainer}>
                  <Text style={styles.listItemName}>{item.name}</Text>
                  <Text style={styles.listItemDate}>{new Date(item.date).toDateString()}</Text>
                </View>
                {/* NEW: Delete button for each item */}
                <TouchableOpacity onPress={() => handleDelete(item)} style={styles.deleteButton}>
                    <Ionicons name="trash-bin-outline" size={20} color="#E53935" />
                </TouchableOpacity>
              </View>
            )}
            ListEmptyComponent={<Text style={styles.emptyListText}>No birthdays saved yet.</Text>}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 10,
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        color: "#fff",
    },
    content: {
        flex: 1,
        padding: 20,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 15,
        padding: 20,
        marginBottom: 30,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 8,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
        textAlign: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 10,
        padding: 12,
        marginBottom: 12,
        backgroundColor: '#f9f9f9'
    },
    dateBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        padding: 12,
        borderRadius: 10,
        justifyContent: 'center',
    },
    dateBtnText: {
        marginLeft: 10,
        fontSize: 16,
        fontWeight: '500',
        color: '#333'
    },
    addBtn: {
        backgroundColor: "#03A9F4",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 15,
    },
    addBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
    listTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10,
        marginLeft: 5,
    },
    listItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        justifyContent: 'space-between',
    },
    listItemTextContainer: {
        marginLeft: 15,
        flex: 1, // Allows text to grow and push delete button to the end
    },
    listItemName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    listItemDate: {
        fontSize: 14,
        color: '#666',
    },
    deleteButton: {
        padding: 8,
        marginLeft: 10,
    },
    emptyListText: {
        textAlign: 'center',
        color: '#fff',
        marginTop: 20,
    }
});
