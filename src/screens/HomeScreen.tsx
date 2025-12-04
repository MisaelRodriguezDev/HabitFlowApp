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
import { habitReadData } from "../schemas/habit.schema";
import { habitLogReadData } from "../schemas/habitLog.schema";

export default function HomeScreen() {
  const router = useRouter();

  const {
    habits,
    loading,
    reloadAll,
    getLatestLogForHabit,
    ensureHabitLogIsUpToDate,
  } = useHabits();

  const [selectedHabit, setSelectedHabit] = useState<habitReadData | null>(null);
  const [selectedHabitLog, setSelectedHabitLog] =
    useState<habitLogReadData | null>(null);

  /** 🔹 Progreso del hábito en el día */
  const getHabitProgress = (habitId: string) => {
    const hl = getLatestLogForHabit(habitId)
    console.log(hl)
    return hl ? hl.progress_value : 0
  };

  /** 🔹 Abrir detalle */
  const handleOpenHabit = async (habit: habitReadData) => {
    setSelectedHabit(null);
    setSelectedHabitLog(null);

    // 1. Asegurar que el log esté actualizado
    await ensureHabitLogIsUpToDate(habit);

    // 2. Obtener el log más reciente
    const latestLog = getLatestLogForHabit(habit.id);

    setSelectedHabit(habit);
    setSelectedHabitLog(latestLog);
  };

  /** 🔹 Guardar */
  const handleSaveHabit = () => {
    setSelectedHabit(null);
    setSelectedHabitLog(null);
  };

  /** 🔹 Eliminar hábito */
  const handleDeleteHabit = async (habitId: string) => {
    try {
      await deleteHabitRequest(habitId);
      reloadAll()
    } catch (error) {
      console.error(error);
      Alert.alert("Error al eliminar el hábito");
    }
    setSelectedHabit(null);
    setSelectedHabitLog(null);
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

      {/* FAB crear hábito */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push("/create-habit")}
      />

      <BottomNav />

      {/* Modal detalle */}
      {selectedHabit && selectedHabitLog && (
        <Modal visible animationType="slide">
          <HabitDetailScreen
            habit={selectedHabit}
            initialProgress={getHabitProgress(selectedHabit.id)}
            habitLog={selectedHabitLog}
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
  fab: { position: "absolute", right: 20, bottom: 120, backgroundColor: "#6C63FF" },
});
