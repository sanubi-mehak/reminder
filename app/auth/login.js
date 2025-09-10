import { View, Text, TouchableOpacity, Modal, StyleSheet, TouchableWithoutFeedback, Image } from "react-native";
import { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons"; // Expo icons

export default function ReminderItem() {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <View>
      {/* Menu Trigger */}
      <TouchableOpacity onPress={() => setMenuVisible(true)}>
        <MaterialIcons name="more-vert" size={28} color="#333" />
      </TouchableOpacity>

      {/* Modal */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.menuContainer}>
                {/* App Logo */}
                <Image source={require("../../assets/logo.png")} style={styles.logo} />

                {/* Options */}
                <View style={styles.menuBox}>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      setMenuVisible(false);
                      // handle edit
                    }}
                  >
                    <MaterialIcons name="edit" size={22} color="#1565C0" />
                    <Text style={styles.menuText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      setMenuVisible(false);
                      // handle delete
                    }}
                  >
                    <MaterialIcons name="delete" size={22} color="#E53935" />
                    <Text style={styles.menuText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  menuContainer: {
    alignItems: "center",
  },
  logo: {
    width: 70,
    height: 70,
    marginBottom: 15,
    borderRadius: 35,
    resizeMode: "contain",
  },
  menuBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 20,
    width: 220,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  menuText: {
    fontSize: 16,
    marginLeft: 12,
    color: "#333",
    fontWeight: "600",
  },
});
