import api from './api';

export interface Booking {
  _id: string;
  bookingCode: string;
  customerId: any;
  vehicleId: any;
  startDate: string;
  endDate: string;
  totalAmount: number;
  status: string;
  pickupLocation?: string;
  dropoffLocation?: string;
  notes?: string;
  paymentStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

export const bookingService = {
  getAll: async () => {
    const response = await api.get('/bookings');
    return response.data;
  },

  getMyBookings: async () => {
    const response = await api.get('/bookings');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  create: async (bookingData: any) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/bookings/${id}/status`, { status });
    return response.data;
  },

  cancel: async (id: string) => {
    const response = await api.post(`/bookings/${id}/cancel`);
    return response.data;
  }
};
