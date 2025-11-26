import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  Modal,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FAB } from "react-native-paper";
import { useRouter } from "expo-router";

import { BottomNav } from "@/src/components/BottomNav";
import { HabitCard } from "@/src/components/HabitCard";
import { HabitDetailScreen } from "@/src/screens/Habits/DetailScreen";

import { useHabits } from "@/src/context/HabitProvider";
import { deleteHabitRequest } from "../services/habit";

export default function HomeScreen() {
  const router = useRouter();
  const { habits, habitLogs, loading, totalHabits, completionRate, activeHabits } = useHabits();

  const [selectedHabit, setSelectedHabit] = useState<typeof habits[0] | null>(null);

  /** 🔹 Obtener el progreso del día de cada hábito */
  const getHabitProgress = (habitId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const log = habitLogs.find(
      (l) => l.habit_id === habitId && l.log_date.slice(0, 10) === today
    );
    return log ? log.progress_value : 0;
  };

  const handleOpenHabit = (habit: typeof habits[0]) => {
    setSelectedHabit(habit);
  };

  const handleSaveHabit = (
    updatedHabit: typeof habits[0],
    progress: number,
    newLog: any
  ) => {
    // Aquí podrías actualizar estado global si quieres
    setSelectedHabit(null);
  };

  const handleDeleteHabit = async (habitId: string) => {
    try {
      await deleteHabitRequest(habitId)
    } catch (error) {
      console.error(error)
      Alert.alert("Error al eliminar el hábito")
    }
    setSelectedHabit(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Tus hábitos</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
        ) : habits.length === 0 ? (
          <Text style={styles.emptyText}>Aún no tienes hábitos registrados.</Text>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              progress={getHabitProgress(habit.id)}
              onPress={() => handleOpenHabit(habit)}
            />
          ))
        )}


      </ScrollView>

      {/* FAB para crear hábito */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push("/create-habit")}
      />

      <BottomNav />

      {/* Modal detalle hábito */}
      {selectedHabit && (
        <Modal visible animationType="slide">
          <HabitDetailScreen
            habit={selectedHabit}
            initialProgress={getHabitProgress(selectedHabit.id)}
            onSave={handleSaveHabit}
            onDelete={handleDeleteHabit}
          />
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f7fa" },
  scrollContainer: { padding: 16, paddingBottom: 100 },
  title: { fontSize: 22, fontWeight: "700", color: "#111827", marginBottom: 20 },
  emptyText: { fontSize: 14, color: "#9CA3AF", textAlign: "center", marginTop: 20 },
  kpiContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: "#EDE9FE",
    borderRadius: 12,
  },
  kpiText: { fontSize: 14, color: "#4B5563", marginBottom: 6 },
  fab: { position: "absolute", right: 20, bottom: 120, backgroundColor: "#6C63FF" },
});
