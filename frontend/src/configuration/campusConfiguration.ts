
import { apiClient } from "./authConfiguration";

import type {
  Campus,
  CampusListResponse,
  CreateCampusPayload,
  UpdateCampusPayload,
} from "../types/campus";



export const createCampus = (data: CreateCampusPayload) => {
  const payload = {
    ...data,
    website: data.website?.trim() || null,
  };

  return apiClient.post<{ success: boolean; message: string; data: Campus; }>("/campus", payload);
};



// Get campuses created by the logged-in user
export const getMyCampuses = () => {
  return apiClient.get<{
    success: boolean;
    message: string;
    data: Campus[];
  }>("/campus/my");
};

// Get public campuses
export const getCampuses = (params?: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  return apiClient.get<{
    success: boolean;
    message: string;
    data: CampusListResponse;
  }>("/campus", { params });
};

// Get campus by ID
export const getCampusById = (id: string) => {
  return apiClient.get<{
    success: boolean;
    message: string;
    data: Campus;
  }>(`/campuse/${id}`);
};

// Get campus by slug
export const getCampusBySlug = (slug: string) => {
  return apiClient.get<{
    success: boolean;
    message: string;
    data: Campus;
  }>(`/campus/slug/${slug}`);
};

// Update campus
export const updateCampus = (
  id: string,
  data: UpdateCampusPayload
) => {
  const payload = {
    ...data,
    ...(data.website !== undefined
      ? { website: data.website?.trim() || null }
      : {}),
  };

  return apiClient.patch<{
    success: boolean;
    message: string;
    data: Campus;
  }>(`/campus/${id}`, payload);
};

// Archive campus
export const deleteCampus = (id: string) => {
  return apiClient.delete<{
    success: boolean;
    message: string;
    data: { message: string };
  }>(`/campus/${id}`);
};
