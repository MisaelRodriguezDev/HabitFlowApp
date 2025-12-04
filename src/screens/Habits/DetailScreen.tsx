import React, { useState } from 'react';
import { StyleSheet, Alert, View } from 'react-native';
import { Button, TextInput, Text, Card, Divider } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { habitReadData } from '@/src/schemas/habit.schema';
import type { habitLogCreateData } from "@/src/schemas/habitLog.schema";
import { updateHabitsRequest, deleteHabitRequest, updateHabitLogRequest } from '@/src/services/habit';
import { z } from 'zod';
import { HabitUpdateSchema } from '@/src/schemas/habit.schema';
import { HabitLogUpdateSchema, habitLogReadData } from '@/src/schemas/habitLog.schema';
import { useHabits } from '@/src/context/HabitProvider';

interface HabitDetailScreenProps {
  habit: habitReadData;
  initialProgress?: number;
  habitLog: habitLogReadData;
  onSave?: (updatedHabit: habitReadData, progress: number, newLog: habitLogCreateData) => void;
  onDelete?: (habitId: string) => void;
}

export const HabitDetailScreen: React.FC<HabitDetailScreenProps> = ({
  habit: initialHabit,
  initialProgress = 0,
  habitLog,
  onSave,
  onDelete,
}) => {
  const router = useRouter();
  const [habit, setHabit] = useState<habitReadData>(initialHabit);
  const [progress, setProgress] = useState<number>(initialProgress);
  const [loading, setLoading] = useState(false);
  const { reloadAll } = useHabits();

  /** 🔹 Actualiza hábito y log */
  const handleUpdate = async () => {
    setLoading(true);
    try {
      const habitData = HabitUpdateSchema.parse({
        title: habit.title,
        category: habit.category,
        goal_type: habit.goal_type,
        goal_value: habit.goal_value,
        enabled: habit.enabled,
      });

      await updateHabitsRequest(habit.id, habitData);

      const logData = HabitLogUpdateSchema.parse({
        progress_value: progress,
        status: progress === 100 ? 'completed' : 'in_progress',
      });

      const newLog = await updateHabitLogRequest(habitLog.id, logData);

      if (onSave) onSave(habit, progress, newLog);
      router.push("/home");
    } catch (err) {
      if (err instanceof z.ZodError) {
        Alert.alert('Error de validación', err.errors.map(e => e.message).join('\n'));
      } else if (err instanceof Error) {
        Alert.alert('Error', err.message);
      } else {
        Alert.alert('Error', 'Ocurrió un error al actualizar el hábito');
      }
    } finally {
      reloadAll();
      setLoading(false);
    }
  };

  /** 🔹 Eliminar hábito con alerta */
  const handleDelete = () => {
    Alert.alert(
      "Eliminar hábito",
      "¿Estás seguro de que deseas eliminar este hábito?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: confirmDelete,
        },
      ],
      { cancelable: true }
    );
  };

  /** 🔹 Confirmación de eliminación */
  const confirmDelete = async () => {
    setLoading(true);
    try {
      await deleteHabitRequest(habit.id);
      if (onDelete) onDelete(habit.id);
      router.push("/home");
    } catch (error) {
      console.error("Error eliminando hábito:", error);
      Alert.alert("Error", "No se pudo eliminar el hábito");
    } finally {
      reloadAll();
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.title}>Detalles del hábito</Text>
          <Divider style={styles.divider} />

          <TextInput
            label="Nombre"
            value={habit.title}
            onChangeText={(t) => setHabit({ ...habit, title: t })}
            style={styles.input}
            mode="outlined"
          />

          <TextInput
            label="Categoría"
            value={habit.category}
            onChangeText={(t) => setHabit({ ...habit, category: t })}
            style={styles.input}
            mode="outlined"
          />

          <TextInput
            label={`Meta (${habit.goal_type})`}
            value={String(habit.goal_value)}
            keyboardType="numeric"
            onChangeText={(v) => setHabit({ ...habit, goal_value: Number(v) })}
            style={styles.input}
            mode="outlined"
          />

          <TextInput
            label="Progreso actual (%)"
            value={String(progress)}
            keyboardType="numeric"
            onChangeText={(v) => setProgress(Number(v))}
            style={styles.input}
            mode="outlined"
          />

          <View style={styles.buttonGroup}>
            <Button
              mode="contained"
              onPress={handleUpdate}
              style={styles.saveButton}
              labelStyle={styles.buttonLabel}
              loading={loading}
              disabled={loading}
            >
              Guardar cambios
            </Button>

            <Button
              mode="outlined"
              onPress={() => onDelete?.(habit.id)}
              textColor="#ff3b30"
              style={styles.deleteButton}
              disabled={loading}
            >
              Eliminar hábito
            </Button>

            <Button
              mode="text"
              onPress={() => router.push("/home")}
              textColor="#555"
              style={styles.backButton}
              disabled={loading}
            >
              Volver
            </Button>
          </View>
        </Card.Content>
      </Card>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eef1f7', padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, elevation: 3, paddingVertical: 8 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center', color: '#2d2d2d' },
  divider: { marginBottom: 16, backgroundColor: '#d0d0d0' },
  input: { marginBottom: 14, backgroundColor: '#fff', color: '#000' },
  buttonGroup: { marginTop: 12, gap: 10 },
  saveButton: { backgroundColor: '#6c63ff', borderRadius: 8, paddingVertical: 4 },
  deleteButton: { borderColor: '#ff3b30', borderWidth: 1, borderRadius: 8 },
  backButton: { alignSelf: 'center', marginTop: 4 },
  buttonLabel: { fontWeight: '600' },
});
