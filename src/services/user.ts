import api from "./axios";
import type { userUpdateData } from "../schemas/user.schema";

export const getUserRequest = async () => api.get(`/users/me`)
export const updateUserRequest = async(id: string, data: userUpdateData) => api.patch(`/users/${id}`, data)
