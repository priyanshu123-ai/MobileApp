import axios from "axios";
import { Platform } from "react-native";

// Android emulator uses 10.0.2.2 to reach host localhost
// iOS simulator uses localhost directly
// Physical device needs the machine's actual IP
const BASE_URL = Platform.select({
  android: "http://10.0.2.2:3000/api",
  ios: "http://localhost:3000/api",
  default: "http://localhost:3000/api",
});

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Create a new support ticket
 */
export const createTicketAPI = async (ticketType: string) => {
  const response = await api.post("/tickets/create", { ticketType });
  return response.data;
};

/**
 * Get the current queue of waiting tickets
 */
export const getQueueAPI = async () => {
  const response = await api.get("/tickets/queue");
  return response.data;
};

/**
 * Get a single ticket by its ticketId
 */
export const getTicketAPI = async (ticketId: string) => {
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};

export default api;
