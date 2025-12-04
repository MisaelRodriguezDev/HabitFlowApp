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
  createHabitLogRequest,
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



// ---------------------------------------------------
// 👉 NUEVO: Función para comparar fechas según frecuencia
// ---------------------------------------------------
function shouldCreateNewLog(lastDate: string, frequency: string): boolean {
  const last = new Date(lastDate);
  const now = new Date();

  switch (frequency) {
    case "daily":
      return last.toDateString() !== now.toDateString();

    case "weekly":
      const lastWeek = last.getFullYear() + "-" + getWeekNumber(last);
      const currentWeek = now.getFullYear() + "-" + getWeekNumber(now);
      return lastWeek !== currentWeek;

    case "monthly":
      return (
        last.getFullYear() !== now.getFullYear() ||
        last.getMonth() !== now.getMonth()
      );

    default:
      return false;
  }
}

// Helper para semana del año
function getWeekNumber(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}



interface HabitContextType {
  habits: Habit[];
  habitLogs: HabitLog[];
  loading: boolean;
  error: string | null;

  totalHabits: number;
  completionRate: number;
  activeHabits: number;
  dailyProgress: number;

  fetchHabits: (userId: string) => Promise<void>;
  fetchHabitLogs: (userId: string) => Promise<void>;
  fetchHabitProgress: (habitId: string) => Promise<number>;
  reloadAll: () => Promise<void>;

  // 👉 NUEVOS:
  getLatestLogForHabit: (habitId: string) => HabitLog | null;
  ensureHabitLogIsUpToDate: (habit: Habit) => Promise<void>;
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);



export function HabitProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);



  // ---------------------------------------------------
  // Obtener hábitos del usuario
  // ---------------------------------------------------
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



  // ---------------------------------------------------
  // Obtener logs del usuario
  // ---------------------------------------------------
  const fetchHabitLogs = useCallback(async (userId: string) => {
    try {
      setLoading(true);

      const res = await getHabitLogsByUser(userId);
      const data = res;

      const validated = data.map((l: any) => HabitLogReadSchema.parse(l));

      setHabitLogs(validated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando logs");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);


    // ---------------------------------------------------
  // Recargar todo
  // ---------------------------------------------------
  const reloadAll = useCallback(async () => {
    if (!user?.id) return;

    await Promise.all([fetchHabits(user.id), fetchHabitLogs(user.id)]);
  }, [user?.id, fetchHabits, fetchHabitLogs]);



  // Cargar al inicio
  useEffect(() => {
    if (user?.id) reloadAll();
  }, [user, reloadAll]);

  // ---------------------------------------------------
  // NUEVO: Obtener el habitLog más reciente por habit_id
  // ---------------------------------------------------
  const getLatestLogForHabit = useCallback(
    (habitId: string): HabitLog | null => {
      const logsForHabit = habitLogs
        .filter((l) => l.habit_id === habitId)
        .sort((a, b) => new Date(b.log_date).getTime() - new Date(a.log_date).getTime());

      return logsForHabit[0] ?? null;
    },
    [habitLogs]
  );



  // ---------------------------------------------------
  // NUEVO: Crear habitLogs automáticamente por frecuencia
  // ---------------------------------------------------
  const ensureHabitLogIsUpToDate = useCallback(
    async (habit: Habit) => {
      if (!user?.id) return;

      const lastLog = getLatestLogForHabit(habit.id);
      const todayISO = new Date().toISOString().slice(0, 10);

      console.log("date", todayISO)
      // Si no existe log → crear uno
      if (!lastLog) {
        await createHabitLogRequest({
          habit_id: habit.id,
          user_id: user.id,
          log_date: todayISO,
          progress_value: 0,
          status: "in_progress",
        });
        await reloadAll();
        return;
      }

      // Si ya existe pero es viejo → crear nuevo según frecuencia
      if (shouldCreateNewLog(lastLog.log_date, habit.goal_type)) {
        await createHabitLogRequest({
          habit_id: habit.id,
          user_id: user.id,
          log_date: todayISO,
          progress_value: 0,
          status: "in_progress",
        });

        await reloadAll();
      }
    },
    [user?.id, getLatestLogForHabit, reloadAll]
  );



  // ---------------------------------------------------
  // Progreso del hábito (hoy)
  // ---------------------------------------------------
  const fetchHabitProgress = useCallback(async (habitId: string) => {
    const today = new Date().toISOString().split("T")[0];

    const log = habitLogs.find(
      (l) => l.habit_id === habitId && l.log_date.split("T")[0] === today
    );

    return log ? log.progress_value : 0;
  }, [habitLogs]);




  // ---------------------------------------------------
  // KPI
  // ---------------------------------------------------
  const totalHabits = habits.length;

  const completionRate = useMemo(() => {
    if (habitLogs.length === 0) return 0;
    const completed = habitLogs.filter((l) => l.status === "completed").length;
    return Math.round((completed / habitLogs.length) * 100);
  }, [habitLogs]);

  const activeHabits = habits.filter((h) => h.enabled).length;

  const dailyProgress = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];

    const todayLogs = habitLogs.filter(
      (log) => log.log_date.split("T")[0] === today
    );
    if (todayLogs.length === 0) return 0;

    const total = todayLogs.reduce((sum, log) => sum + log.progress_value, 0);
    return Math.round(total / todayLogs.length);
  }, [habitLogs]);



  // ---------------------------------------------------
  // Context value
  // ---------------------------------------------------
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
      reloadAll,

      getLatestLogForHabit,
      ensureHabitLogIsUpToDate,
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
      reloadAll,
      getLatestLogForHabit,
      ensureHabitLogIsUpToDate,
    ]
  );



  return (
    <HabitContext.Provider value={value}>
      {children}
    </HabitContext.Provider>
  );
}



// ---------------------------------------------------
// Hook
// ---------------------------------------------------
export function useHabits() {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error("useHabits debe usarse dentro de HabitProvider");
  return ctx;
}
