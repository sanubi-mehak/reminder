import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Dimensions, FlatList } from "react-native";
import { PieChart, BarChart } from "react-native-chart-kit";
import { listenReminders, toggleReminderStatus } from "../firebase";

export default function TaskVisualization() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const unsubscribe = listenReminders(setTasks);
    return unsubscribe;
  }, []);

  // ✅ Safe counts
  const completed = tasks.filter((t) => t.completed === true).length;
  const incomplete = tasks.filter((t) => t.completed === false).length;

  const chartData = [
    {
      name: "Completed",
      count: completed,
      color: "#4CAF50",
      legendFontColor: "#333",
      legendFontSize: 14,
    },
    {
      name: "Incomplete",
      count: incomplete,
      color: "#F44336",
      legendFontColor: "#333",
      legendFontSize: 14,
    },
  ];

  const renderItem = ({ item }) => (
    <View style={styles.taskCard}>
      <Text style={styles.taskText}>{item.text}</Text>
      <Text style={styles.timeText}>
        ⏰{" "}
        {item?.createdAt?.toDate
          ? item.createdAt.toDate().toLocaleString()
          : "No Date"}
      </Text>
      <Text
        style={{
          marginTop: 5,
          color: item.completed ? "#4CAF50" : "#F44336",
          fontWeight: "700",
        }}
        onPress={() => toggleReminderStatus(item.id, !item.completed)}
      >
        {item.completed ? "Mark Incomplete" : "Mark Complete"}
      </Text>
    </View>
  );

  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={{ paddingBottom: 20, paddingHorizontal: 20 }}
      ListHeaderComponent={
        <>
          <Text style={styles.heading}>📊 Task Visualization</Text>

          {/* Pie Chart */}
          <PieChart
            data={chartData.map((d) => ({
              name: d.name,
              population: d.count,
              color: d.color,
              legendFontColor: d.legendFontColor,
              legendFontSize: d.legendFontSize,
            }))}
            width={Dimensions.get("window").width - 40}
            height={220}
            chartConfig={{
              color: () => "#000",
              labelColor: () => "#333",
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />

          {/* Bar Chart */}
          <BarChart
            data={{
              labels: ["Completed", "Incomplete"],
              datasets: [{ data: [completed, incomplete] }],
            }}
            width={Dimensions.get("window").width - 40}
            height={220}
            chartConfig={{
              backgroundGradientFrom: "#E3F2FD",
              backgroundGradientTo: "#FFFFFF",
              color: () => "#3949AB",
              labelColor: () => "#333",
            }}
            style={{ marginVertical: 16, borderRadius: 12 }}
          />

          <Text style={styles.subHeading}>📝 Task List</Text>
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 16,
    textAlign: "center",
    color: "#3949AB",
  },
  subHeading: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 12,
    color: "#212121",
  },
  taskCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  taskText: { fontSize: 18, fontWeight: "600", color: "#212121" },
  timeText: { fontSize: 14, color: "#555", marginTop: 4 },
});
