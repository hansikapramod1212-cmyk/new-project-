import api from './api';

export interface Refund {
  _id: string;
  referenceCode: string;
  complaintId?: any;
  bookingId: any;
  customerId: any;
  amount: number;
  currency: string;
  reason: string;
  status: string;
  processedBy?: any;
  processedAt?: string;
  paymentChannel?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const refundService = {
  getAll: async (filters?: any) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/refunds?${params}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/refunds/${id}`);
    return response.data;
  },

  create: async (refundData: any) => {
    const response = await api.post('/refunds', refundData);
    return response.data;
  },

  updateStatus: async (id: string, updateData: any) => {
    const response = await api.patch(`/refunds/${id}/status`, updateData);
    return response.data;
  }
};
