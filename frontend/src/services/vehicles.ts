import api from './api';

export interface Vehicle {
  _id: string;
  plateNumber: string;
  make: string;
  model: string;
  type: string;
  year: number;
  color?: string;
  transmission: string;
  fuelType: string;
  dailyRate: number;
  hourlyRate?: number;
  seatingCapacity: number;
  mileage: number;
  status: string;
  features: string[];
  images: string[];
  location?: string;
  maintenanceSchedule?: any[];
  createdAt?: string;
  updatedAt?: string;
}

export const vehicleService = {
  getAll: async (filters?: any) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/vehicles?${params}`);
    return response.data;
  },

  // alias used by some pages
  getAllVehicles: async (filters?: any) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/vehicles?${params}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/vehicles/${id}`);
    return response.data;
  },

  // alias expected by EditVehicle page
  getVehicleById: async (id: string) => {
    const response = await api.get(`/vehicles/${id}`);
    return response.data;
  },

  // Create vehicle - accepts either plain object (JSON) or FormData for image uploads
  create: async (data: any) => {
    // let api handle JSON bodies; if caller passes FormData, ApiService will still stringify
    // TODO: support raw FormData properly in ApiService when needed
    const response = await api.post('/vehicles', data);
    return response.data;
  },

  // alias used by AddVehicle page
  createVehicle: async (data: any) => {
    const response = await api.post('/vehicles', data);
    return response.data;
  },

  // Update vehicle - accepts plain object (JSON) or FormData
  update: async (id: string, data: any) => {
    const response = await api.put(`/vehicles/${id}`, data);
    return response.data;
  },

  // alias used by EditVehicle page
  updateVehicle: async (id: string, data: any) => {
    const response = await api.put(`/vehicles/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/vehicles/${id}`);
    return response.data;
  },

  // alias used by some pages
  deleteVehicle: async (id: string) => {
    const response = await api.delete(`/vehicles/${id}`);
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/vehicles/${id}/status`, { status });
    return response.data;
  },

  addMaintenance: async (id: string, maintenanceData: any) => {
    const response = await api.post(`/vehicles/${id}/maintenance`, maintenanceData);
    return response.data;
  }
};
