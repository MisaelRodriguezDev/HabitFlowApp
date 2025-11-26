import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Text as RNText, StyleSheet, View } from 'react-native';
import { AnimatedCircularProgress } from 'react-native-circular-progress';
import { Card, Chip, useTheme } from 'react-native-paper';
import type { habitReadData } from '@/src/schemas/habit.schema'; // tipo inferido de tu esquema Zod

interface HabitCardProps {
  habit: habitReadData;
  progress?: number; // valor entre 0 y 1, opcional
  onPress?: () => void;
}

const categoryColors: Record<string, string> = {
  Fitness: '#6c63ff',
  Salud: '#FF6B6B',
  Alimentación: '#4caf50',
  Crecimiento: '#ff9800',
  Default: '#2196f3',
};

export const HabitCard: React.FC<HabitCardProps> = ({ habit, progress = 0, onPress }) => {
  const theme = useTheme();

  const { title, category, goal_type, goal_value, enabled } = habit;

  // Color del progreso según la categoría
  const progressColor = categoryColors[category] || categoryColors.Default;

  return (
    <Card style={styles.card} elevation={3} onPress={onPress}>
      <Card.Content style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          {/* Nombre y categoría */}
          <View style={styles.iconAndName}>
            <MaterialCommunityIcons name="check-circle-outline" size={28} color={theme.colors.primary} />
            <RNText style={styles.name}>{title}</RNText>
          </View>

          <RNText style={styles.description}>{`Meta: ${goal_value} ${goal_type}`}</RNText>

          {/* Categorías */}
          <View style={styles.categories}>
            <Chip style={styles.chip} mode="outlined">{category}</Chip>
          </View>

          {/* Estado habilitado */}
          {!enabled && <RNText style={{ color: 'red', fontSize: 12 }}>Deshabilitado</RNText>}
        </View>

        {/* Progreso circular */}
        <AnimatedCircularProgress
          size={60}
          width={6}
          fill={progress * 100} // 0-100%
          tintColor={progressColor}
          backgroundColor="#e0e0e0"
          rotation={0}
          lineCap="round"
        >
          {(fill: number) => <RNText style={styles.progressText}>{Math.round(fill)}%</RNText>}
        </AnimatedCircularProgress>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  iconAndName: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  name: { fontSize: 16, fontWeight: 'bold', marginLeft: 8, color: '#333' },
  description: { color: '#555', marginBottom: 6 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  chip: { marginRight: 5, marginBottom: 5, backgroundColor: '#f2f2f2' },
  progressText: { fontSize: 12, fontWeight: 'bold', color: '#333' },
});
