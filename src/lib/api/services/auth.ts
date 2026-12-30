import "server-only";
import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { Credentials, LoginResponse } from "@/types/auth";

export const login = (credentials: Credentials) => api.post<LoginResponse>(endpoints.login, credentials);
export const logout = () => api.post<void>(endpoints.logout);
export const requestPasswordReset = (email: string) => api.post<void>(endpoints.forgotPassword, { email });
export const checkHealth = () => api.get<unknown>(endpoints.health);
