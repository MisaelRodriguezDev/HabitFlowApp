import React, { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, Text, Menu } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { HabitCreateSchema, type habitCreateData as HabitCreate } from '@/src/schemas/habit.schema';
import { createHabitsRequest, createHabitLogRequest } from '@/src/services/habit';
import { useAuth } from '@/src/context/AuthProvider';
import { useHabits } from '@/src/context/HabitProvider';

const CATEGORIES = ['Fitness', 'Salud', 'Alimentación', 'Crecimiento'];
const GOAL_TYPES = ['daily', 'weekly', 'monthly'];

export default function CreateHabitScreen() {
  const router = useRouter();
  const {user} = useAuth();
  const {reloadAll} = useHabits();

  const { control, handleSubmit, formState: { errors } } = useForm<HabitCreate>({
    resolver: zodResolver(HabitCreateSchema),
    defaultValues: {
      user_id: user?.id, // reemplazar con usuario real
      title: '',
      category: '',
      goal_type: 'daily',
      goal_value: 0,
    },
  });

  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [goalTypeMenuVisible, setGoalTypeMenuVisible] = useState(false);

  const onSubmit = async (data: HabitCreate) => {
    try {
      const res = await createHabitsRequest(data)
      console.log(res)
      Alert.alert("Hábito creado exitosamente")
      console.log(res)
      router.push("/home")
    } catch (error) {
      console.error(error)
      Alert.alert("Error al crear el hábito")
    } finally {
      reloadAll()
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Crear nuevo hábito</Text>

      {/* Título */}
      <Controller
        control={control}
        name="title"
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Nombre del hábito"
            value={value}
            onChangeText={onChange}
            style={styles.input}
            mode="outlined"
            error={!!errors.title}
          />
        )}
      />
      {errors.title && <Text style={styles.errorText}>{errors.title.message}</Text>}

      {/* Categoría */}
      <Controller
        control={control}
        name="category"
        render={({ field: { onChange, value } }) => (
          <Menu
            visible={categoryMenuVisible}
            onDismiss={() => setCategoryMenuVisible(false)}
            anchor={
              <TextInput
                label="Categoría"
                value={value}
                mode="outlined"
                style={styles.input}
                showSoftInputOnFocus={false} // evitar teclado
                onFocus={() => setCategoryMenuVisible(true)}
                error={!!errors.category}
              />
            }
          >
            {CATEGORIES.map((cat) => (
              <Menu.Item key={cat} onPress={() => { onChange(cat); setCategoryMenuVisible(false); }} title={cat} />
            ))}
          </Menu>
        )}
      />
      {errors.category && <Text style={styles.errorText}>{errors.category.message}</Text>}

      {/* Tipo de meta */}
      <Controller
        control={control}
        name="goal_type"
        render={({ field: { onChange, value } }) => (
          <Menu
            visible={goalTypeMenuVisible}
            onDismiss={() => setGoalTypeMenuVisible(false)}
            anchor={
              <TextInput
                label="Tipo de meta"
                value={value}
                mode="outlined"
                style={styles.input}
                showSoftInputOnFocus={false}
                onFocus={() => setGoalTypeMenuVisible(true)}
                error={!!errors.goal_type}
              />
            }
          >
            {GOAL_TYPES.map((type) => (
              <Menu.Item key={type} onPress={() => { onChange(type); setGoalTypeMenuVisible(false); }} title={type} />
            ))}
          </Menu>
        )}
      />
      {errors.goal_type && <Text style={styles.errorText}>{errors.goal_type.message}</Text>}

      {/* Valor de meta */}
      <Controller
        control={control}
        name="goal_value"
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Valor de meta"
            value={value.toString()}
            onChangeText={(text) => onChange(Number(text))}
            style={styles.input}
            mode="outlined"
            keyboardType="numeric"
            error={!!errors.goal_value}
          />
        )}
      />
      {errors.goal_value && <Text style={styles.errorText}>{errors.goal_value.message}</Text>}

      <Button mode="contained" onPress={handleSubmit(onSubmit)} style={styles.button}>
        Guardar hábito
      </Button>
      <Button onPress={() => router.back()} mode="text" style={styles.cancelButton}>
        Cancelar
      </Button>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f7fa' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  input: { marginBottom: 16, backgroundColor: '#fff', color: '#000' },
  button: { backgroundColor: '#6c63ff', marginTop: 8 },
  cancelButton: { marginTop: 8 },
  errorText: { color: '#ff3b30', marginBottom: 8 },
});
