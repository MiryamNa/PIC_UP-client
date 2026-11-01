import api from "../api/api";
import type { Stats } from "../models/Stats";

export const getStats = async (): Promise<Stats> => {
  const response = await api.get<Stats>("/stats");
  return response.data;
};
