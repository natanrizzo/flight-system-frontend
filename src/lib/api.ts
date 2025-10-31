import axios, { AxiosInstance } from "axios";
import { authStorage } from "./auth";

const API_BASE_URL = "http://localhost:3001";

// Criar instância do Axios com configurações padrão
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Interceptor de REQUEST: Adiciona o token JWT automaticamente
axiosInstance.interceptors.request.use(
  (config) => {
    const token = authStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("[API Request Error]", error);
    return Promise.reject(error);
  }
);

// Interceptor de RESPONSE: Log de respostas e tratamento de erros
axiosInstance.interceptors.response.use(
  (response) => {
    console.log(
      `[API Response] ${response.status} ${response.config.url}`,
      response.data
    );
    return response;
  },
  (error) => {
    console.error(
      `[API Error] ${error.response?.status} ${error.config?.url}`,
      error.response?.data
    );

    // Se receber 401, limpar o token (usuário não autorizado)
    if (error.response?.status === 401) {
      authStorage.removeToken();
      authStorage.removeUser();
    }

    return Promise.reject(error);
  }
);

export const api = {
  // Auth
  async register(data: any) {
    const response = await axiosInstance.post("/auth/register", data);
    return response.data;
  },

  async login(username: string, password: string) {
    const response = await axiosInstance.post("/auth/login", {
      username,
      password,
    });
    return response.data;
  },

  // Flights
  async searchFlights(
    originAirportCode: string,
    destinationAirportCode: string,
    departureDate: string
  ) {
    const response = await axiosInstance.get("/flights", {
      params: {
        originAirportCode,
        destinationAirportCode,
        departureDate,
      },
    });
    return response.data;
  },

  async searchFlightsByDateRange(
    originAirportCode: string,
    destinationAirportCode: string,
    startDate: string,
    endDate: string
  ) {
    // Since the API only supports single date, we'll fetch multiple days in parallel
    // and aggregate the results
    const dates: string[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      dates.push(`${year}-${month}-${day}`);
    }

    // Fetch all flights for each date
    const responses = await Promise.all(
      dates.map((date) =>
        this.searchFlights(
          originAirportCode,
          destinationAirportCode,
          date
        ).catch(() => [])
      )
    );

    // Merge and deduplicate by flight ID
    const allFlights = responses.flat();
    const uniqueFlights = Array.from(
      new Map(allFlights.map((flight) => [flight.id, flight])).values()
    );

    return uniqueFlights.sort(
      (a, b) =>
        new Date(a.departureDateTime).getTime() -
        new Date(b.departureDateTime).getTime()
    );
  },

  async getFlight(id: number) {
    const response = await axiosInstance.get(`/flights/${id}`);
    return response.data;
  },

  async getSeatMap(flightId: number) {
    const response = await axiosInstance.get(`/flights/${flightId}/seat-map`);
    return response.data;
  },

  // Get all airports for search
  async getAllAirports() {
    const response = await axiosInstance.get("/admin/airport");
    return response.data;
  },

  // Reservations
  async createReservation(data: any) {
    const response = await axiosInstance.post("/reservations", data);
    return response.data;
  },

  async getReservations() {
    const response = await axiosInstance.get("/reservations");
    return response.data;
  },

  async getReservation(id: number) {
    const response = await axiosInstance.get(`/reservations/${id}`);
    return response.data;
  },

  async cancelReservation(id: number) {
    const response = await axiosInstance.post(`/reservations/${id}/cancel`, {});
    return response.data;
  },

  // Payments
  async processPayment(reservationId: number, data: any) {
    const response = await axiosInstance.post(
      `/payments/${reservationId}`,
      data
    );
    return response.data;
  },

  // Admin - Airports
  async createAirport(data: any) {
    const response = await axiosInstance.post("/admin/airport", data);
    return response.data;
  },

  async getAirports() {
    const response = await axiosInstance.get("/admin/airport");
    return response.data;
  },

  async updateAirport(id: number, data: any) {
    const response = await axiosInstance.put(`/admin/airport/${id}`, data);
    return response.data;
  },

  async deleteAirport(id: number) {
    const response = await axiosInstance.delete(`/admin/airport/${id}`);
    return response.data;
  },

  // Admin - Aircraft Types
  async createAircraftType(data: any) {
    const response = await axiosInstance.post("/admin/aircraft/types", data);
    return response.data;
  },

  async getAircraftTypes() {
    const response = await axiosInstance.get("/admin/aircraft/types");
    return response.data;
  },

  async updateAircraftType(id: number, data: any) {
    const response = await axiosInstance.put(
      `/admin/aircraft/types/${id}`,
      data
    );
    return response.data;
  },

  async deleteAircraftType(id: number) {
    const response = await axiosInstance.delete(`/admin/aircraft/types/${id}`);
    return response.data;
  },

  // Admin - Aircraft
  async createAircraft(data: any) {
    const response = await axiosInstance.post("/admin/aircraft", data);
    return response.data;
  },

  async getAircraft() {
    const response = await axiosInstance.get("/admin/aircraft");
    return response.data;
  },

  async updateAircraft(id: number, data: any) {
    const response = await axiosInstance.put(`/admin/aircraft/${id}`, data);
    return response.data;
  },

  async deleteAircraft(id: number) {
    const response = await axiosInstance.delete(`/admin/aircraft/${id}`);
    return response.data;
  },

  // Admin - Employees
  async createEmployee(data: any) {
    const response = await axiosInstance.post("/admin/employees", data);
    return response.data;
  },

  async getEmployees() {
    const response = await axiosInstance.get("/admin/employees");
    return response.data;
  },

  async updateEmployee(id: number, data: any) {
    const response = await axiosInstance.put(`/admin/employees/${id}`, data);
    return response.data;
  },

  async deleteEmployee(id: number) {
    const response = await axiosInstance.delete(`/admin/employees/${id}`);
    return response.data;
  },

  // Admin - Flights
  async createFlight(data: any) {
    const response = await axiosInstance.post("/admin/flights", data);
    return response.data;
  },

  async getAllFlights() {
    const response = await axiosInstance.get("/admin/flights");
    return response.data;
  },

  async updateFlight(id: number, data: any) {
    const response = await axiosInstance.put(`/admin/flights/${id}`, data);
    return response.data;
  },

  async deleteFlight(id: number) {
    const response = await axiosInstance.delete(`/admin/flights/${id}`);
    return response.data;
  },
};
