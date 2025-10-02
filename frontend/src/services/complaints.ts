import api from './api';

export interface Complaint {
  _id: string;
  complaintCode: string;
  customerId: any;
  bookingId?: any;
  vehicleId?: any;
  category: string;
  description: string;
  attachments: string[];
  status: string;
  priority: string;
  assignedTo?: any;
  history: any[];
  resolutionSummary?: string;
  refund?: {
    _id: string;
    referenceCode: string;
    amount: number;
    status: string;
    processedAt?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export const complaintService = {
  getAll: async (filters?: any) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/complaints?${params}`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/complaints/${id}`);
    return response.data;
  },

  createComplaint: async (complaintData: any) => {
    const response = await api.post('/complaints', complaintData);
    return response.data;
  },

  create: async (formData: FormData) => {
    const response = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  updateStatus: async (id: string, updateData: any) => {
    const response = await api.patch(`/complaints/${id}/status`, updateData);
    return response.data;
  },

  addComment: async (id: string, comment: string) => {
    const response = await api.post(`/complaints/${id}/comment`, { comment });
    return response.data;
  },

  processRefund: async (id: string, refundData: { refundLevel: number; reason?: string }) => {
    const response = await api.post(`/complaints/${id}/refund`, refundData);
    if ((response as any).error) {
      throw new Error((response as any).error || 'Refund request failed');
    }
    return response.data;
  }
};
