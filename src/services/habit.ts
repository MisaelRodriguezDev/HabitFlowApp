import api from "./axios";
import type { habitCreateData, habitUpdateData } from "../schemas/habit.schema";
import type { habitLogCreateData, habitLogUpdateData } from "../schemas/habitLog.schema";

export const getHabitsByUserRequest = async(id: string) => api.get(`/habits/user/${id}`)
export const createHabitsRequest = async(data: habitCreateData) => api.post('/habits', data)
export const updateHabitsRequest = async(id: string, data: habitUpdateData) => api.patch(`/habits/${id}`, data)
export const deleteHabitRequest = async(id: string) => api.delete(`/habits/${id}`)

export const getHabitLogRequest = async(id: string) => api.get(`/habits/${id}/logs`)
export const getHabitLogsByUser = async(id: string) => api.get(`/habits/user/${id}/logs`)
export const createHabitLogRequest = async(data: habitLogCreateData) => api.post('/habits/logs', data)
export const updateHabitLogRequest = async(id: string, data: habitLogUpdateData) => api.patch(`/habits/logs/${id}`, data)
export const deleteHabitLogRequest = async(id: string) => api.delete(`/habits/logs/${id}`)