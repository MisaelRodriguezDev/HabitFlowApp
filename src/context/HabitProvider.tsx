import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import {
  getHabitsByUserRequest,
  getHabitLogsByUser,
  getHabitLogRequest,
} from "@/src/services/habit";
import {
  HabitReadSchema,
  type habitReadData as Habit,
} from "@/src/schemas/habit.schema";
import {
  HabitLogReadSchema,
  type habitLogReadData as HabitLog,
} from "@/src/schemas/habitLog.schema";
import { useAuth } from "@/src/context/AuthProvider";

interface HabitContextType {
  habits: Habit[];
  habitLogs: HabitLog[];
  loading: boolean;
  error: string | null;

  // 🔹 KPI
  totalHabits: number;
  completionRate: number;
  activeHabits: number;
  dailyProgress: number;

  // 🔹 Métodos
  fetchHabits: (userId: string) => Promise<void>;
  fetchHabitLogs: (userId: string) => Promise<void>;
  fetchHabitProgress: (habitId: string) => Promise<number>;
  reloadAll: () => Promise<void>; // 🔹 NUEVA FUNCIÓN
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

export function HabitProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** 🔹 Obtener hábitos del usuario */
  const fetchHabits = useCallback(async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getHabitsByUserRequest(userId);
      const data = res.data ?? res;
      const validated = data.map((h: any) => HabitReadSchema.parse(h));
      setHabits(validated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando hábitos");
      throw err; 
    } finally {
      setLoading(false);
    }
  }, []);

  /** 🔹 Obtener logs del usuario */
  const fetchHabitLogs = useCallback(async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await getHabitLogsByUser(userId);
      const data = res.data ?? res;
      const validated = data.map((l: any) => HabitLogReadSchema.parse(l));
      setHabitLogs(validated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando logs");
      throw err; // 🔹 Relanzar error para manejo en reloadAll
    } finally {
      setLoading(false);
    }
  }, []);

  /** 🔹 Obtener progreso de un hábito (log del día actual) */
  const fetchHabitProgress = useCallback(async (habitId: string) => {
    try {
      const res = await getHabitLogRequest(habitId);
      const data = res.data ?? res;
      const validated = data.map((l: any) => HabitLogReadSchema.parse(l));
      const today = new Date().toISOString().split("T")[0];
      const todayLog = validated.find(
        //@ts-ignore
        (log) => log.log_date.split("T")[0] === today
      );
      return todayLog ? todayLog.progress_value : 0;
    } catch {
      return 0;
    }
  }, []);

  /** 🔹 NUEVA FUNCIÓN: Recargar todos los datos */
  const reloadAll = useCallback(async () => {
    if (!user?.id) {
      console.warn("No hay usuario para recargar datos");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      console.log("🔃 Recargando todos los datos...");

      // Ejecutar ambas peticiones en paralelo
      await Promise.all([
        fetchHabits(user.id),
        fetchHabitLogs(user.id)
      ]);

      console.log("✅ Datos recargados exitosamente");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Error recargando datos";
      setError(errorMessage);
      console.error("❌ Error en reloadAll:", errorMessage);
      throw err; // Opcional: relanzar el error si quieres manejarlo externamente
    } finally {
      setLoading(false);
    }
  }, [user?.id, fetchHabits, fetchHabitLogs]);

  /** 🔹 Cargar automáticamente si hay usuario */
  useEffect(() => {
    if (user?.id) {
      // Usar reloadAll en lugar de llamadas individuales
      reloadAll();
    }
  }, [user, reloadAll]); // 🔹 Ahora depende de reloadAll

  /** 🔹 Cálculo de KPIs */
  const totalHabits = habits.length;
  const completionRate = useMemo(() => {
    if (habitLogs.length === 0) return 0;
    const completed = habitLogs.filter((l) => l.status === "completed").length;
    return Math.round((completed / habitLogs.length) * 100);
  }, [habitLogs]);

  const activeHabits = habits.filter((h) => h.enabled).length;

  /** 🔹 Progreso diario total (promedio del día actual) */
  const dailyProgress = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayLogs = habitLogs.filter(
      (log) => log.log_date.split("T")[0] === today
    );
    if (todayLogs.length === 0) return 0;
    const total = todayLogs.reduce((sum, log) => sum + log.progress_value, 0);
    return Math.round(total / todayLogs.length);
  }, [habitLogs]);

  const value = useMemo(
    () => ({
      habits,
      habitLogs,
      loading,
      error,
      totalHabits,
      completionRate,
      activeHabits,
      dailyProgress,
      fetchHabits,
      fetchHabitLogs,
      fetchHabitProgress,
      reloadAll, // 🔹 Incluir en el contexto
    }),
    [
      habits,
      habitLogs,
      loading,
      error,
      totalHabits,
      completionRate,
      activeHabits,
      dailyProgress,
      fetchHabits,
      fetchHabitLogs,
      fetchHabitProgress,
      reloadAll, // 🔹 Incluir en las dependencias
    ]
  );

  return <HabitContext.Provider value={value}>{children}</HabitContext.Provider>;
}

/** Hook para usar el contexto */
export function useHabits() {
  const context = useContext(HabitContext);
  if (!context)
    throw new Error("useHabits debe usarse dentro de un HabitProvider");
  return context;
}