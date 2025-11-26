import api from "./axios";
import type { userUpdateData } from "../schemas/user.schema";

export const getUserRequest = async (id: string) => api.get(`/users/${id}`)
export const updateUserRequest = async(id: string, data: userUpdateData) => api.patch(`/users/${id}`, data)
