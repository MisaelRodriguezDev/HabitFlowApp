import api from "./axios";
import type { habitCreateData, habitUpdateData } from "../schemas/habit.schema";
import type { habitLogCreateData, habitLogUpdateData } from "../schemas/habitLog.schema";

export const getHabitsByUserRequest = async(id: string) => await api.get(`/habits/user/${id}`)
export const createHabitsRequest = async(data: habitCreateData) => {
    //esperar a la respuesta de esto y acceder a response.id y retornar la respuesta
    const response = await api.post('/habits', data)
    // en log_date, el servidor (fastapi) espera un date
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    await createHabitLogRequest({habit_id: response.id, user_id:data.user_id, status: 'pending', log_date: today, progress_value: 0 })
    return response
}
export const updateHabitsRequest = async(id: string, data: habitUpdateData) => api.patch(`/habits/${id}`, data)
export const deleteHabitRequest = async(id: string) => await api.delete(`/habits/${id}`)

export const getHabitLogRequest = async(id: string) => await api.get(`/habits/${id}/logs`)
export const getHabitLogsByUser = async(id: string) => await api.get(`/habits/user/${id}/logs`)
export const createHabitLogRequest = async(data: habitLogCreateData) => await api.post('/habits/logs', data)
export const updateHabitLogRequest = async(id: string, data: habitLogUpdateData) => await api.patch(`/habits/logs/${id}`, data)
export const deleteHabitLogRequest = async(id: string) => await api.delete(`/habits/logs/${id}`)