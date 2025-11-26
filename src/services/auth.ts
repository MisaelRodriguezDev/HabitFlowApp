import api from "./axios";
import type { userLoginData, userCreateData } from "../schemas/user.schema";

export const loginRequest = async(data: userLoginData) => api.post('/auth/login', data)
export const registerRequest = async(data: userCreateData) => api.post('/users', data)