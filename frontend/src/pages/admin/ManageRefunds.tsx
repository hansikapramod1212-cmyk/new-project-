import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DollarSign, AlertCircle, Eye, MessageSquare, User } from 'lucide-react';
import { refundService } from '@/services/refunds';

interface Refund {
  _id: string;
  referenceCode: string;
  complaintId?: {
    _id: string;
    complaintCode: string;
    category: string;
  };
  bookingId: {
    _id: string;
    vehicleId: {
      make: string;
      model: string;
      plateNumber: string;
    };
    totalAmount: number;
    startDate: string;
    endDate: string;
  };
  customerId: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  currency: string;
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'processing' | 'paid';
  processedBy?: {
    _id: string;
    name: string;
    email: string;
  };
  processedAt?: string;
  paymentChannel?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const ManageRefunds: React.FC = () => {
  const [refunds, setRefunds] = useState<Refund[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedRefund, setSelectedRefund] = useState<Refund | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [updateData, setUpdateData] = useState({
    status: '',
    notes: '',
    paymentChannel: ''
  });

  useEffect(() => {
    fetchRefunds();
  }, []);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const response = await refundService.getAll();
      // Handle both response formats
      const data = response?.data || response;
      if (Array.isArray(data)) {
        setRefunds(data);
      } else if (data && Array.isArray(data.data)) {
        setRefunds(data.data);
      } else {
        setRefunds([]);
      }
    } catch (err: any) {
      console.error('Failed to load refunds', err);
      setError('Failed to load refunds');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (refund: Refund) => {
    setSelectedRefund(refund);
    setUpdateData({
      status: refund.status,
      notes: refund.notes || '',
      paymentChannel: refund.paymentChannel || ''
    });
    setShowDetails(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedRefund) return;

    try {
      setUpdating(true);
      await refundService.updateStatus(selectedRefund._id, updateData);
      
      // Refresh the refund details
      const response = await refundService.getById(selectedRefund._id);
      const updatedRefund = response?.data || response;
      setSelectedRefund(updatedRefund);
      
      // Refresh the main list
      fetchRefunds();
    } catch (err: any) {
      console.error('Failed to update refund', err);
      setError('Failed to update refund');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'requested': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'processing': return 'bg-orange-100 text-orange-800';
      case 'paid': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRefundPercentage = (refund: Refund) => {
    if (!refund.bookingId.totalAmount) return 'N/A';
    const percentage = Math.round((refund.amount / refund.bookingId.totalAmount) * 100);
    return `${percentage}%`;
  };

  const filteredRefunds = statusFilter === 'all' 
    ? refunds 
    : refunds.filter(r => r.status === statusFilter);

  if (showDetails && selectedRefund) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => setShowDetails(false)}
              className="mb-4"
            >
              ← Back to Refunds
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Refund Details</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Refund Details */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5" />
                      <span>Refund #{selectedRefund.referenceCode}</span>
                    </CardTitle>
                    <Badge className={getStatusColor(selectedRefund.status)}>
                      {selectedRefund.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Customer</p>
                      <p className="font-medium">{selectedRefund.customerId.name}</p>
                      <p className="text-sm text-gray-500">{selectedRefund.customerId.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Refund Amount</p>
                      <p className="font-medium text-lg">{selectedRefund.currency} {selectedRefund.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">{getRefundPercentage(selectedRefund)} of booking total</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Requested Date</p>
                      <p className="font-medium">{new Date(selectedRefund.createdAt).toLocaleDateString()}</p>
                    </div>
                    {selectedRefund.processedBy && (
                      <div>
                        <p className="text-sm text-gray-600">Processed By</p>
                        <p className="font-medium">{selectedRefund.processedBy.name}</p>
                        <p className="text-sm text-gray-500">{selectedRefund.processedBy.email}</p>
                      </div>
                    )}
                  </div>

                  {/* Related Complaint */}
                  {selectedRefund.complaintId && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Related Complaint</p>
                      <div className="flex items-center space-x-2">
                        <MessageSquare className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">#{selectedRefund.complaintId.complaintCode}</span>
                        <Badge variant="outline">{selectedRefund.complaintId.category}</Badge>
                      </div>
                    </div>
                  )}

                  {/* Booking Details */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">Booking Information</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Vehicle</p>
                        <p className="font-medium">
                          {selectedRefund.bookingId.vehicleId.make} {selectedRefund.bookingId.vehicleId.model}
                        </p>
                        <p className="text-sm text-gray-500">{selectedRefund.bookingId.vehicleId.plateNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Booking Total</p>
                        <p className="font-medium">{selectedRefund.currency} {selectedRefund.bookingId.totalAmount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Booking Period</p>
                        <p className="font-medium">
                          {new Date(selectedRefund.bookingId.startDate).toLocaleDateString()} - {new Date(selectedRefund.bookingId.endDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-2">Reason</p>
                    <p className="text-gray-900">{selectedRefund.reason}</p>
                  </div>

                  {selectedRefund.notes && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Processing Notes</p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-blue-900">{selectedRefund.notes}</p>
                      </div>
                    </div>
                  )}

                  {selectedRefund.paymentChannel && (
                    <div>
                      <p className="text-sm text-gray-600">Payment Channel</p>
                      <p className="font-medium">{selectedRefund.paymentChannel}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Update Panel */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Update Refund</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Status</Label>
                    <Select
                      value={updateData.status}
                      onValueChange={(value) => setUpdateData(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="requested">Requested</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Payment Channel</Label>
                    <Select
                      value={updateData.paymentChannel}
                      onValueChange={(value) => setUpdateData(prev => ({ ...prev, paymentChannel: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                        <SelectItem value="credit_card">Credit Card Reversal</SelectItem>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="check">Check</SelectItem>
                        <SelectItem value="digital_wallet">Digital Wallet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Processing Notes</Label>
                    <Textarea
                      placeholder="Add processing notes..."
                      value={updateData.notes}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                    />
                  </div>

                  <Button
                    onClick={handleUpdateStatus}
                    disabled={updating}
                    className="w-full"
                  >
                    {updating ? 'Updating...' : 'Update Refund'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Manage Refunds</h1>
            <p className="text-gray-600 mt-1">Process and track customer refunds</p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex-1">
              <Label className="text-sm mb-2 block">Filter by Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-64">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="requested">Requested</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Refunds List */}
        {filteredRefunds.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No refunds found</h3>
              <p className="text-gray-600">
                {statusFilter !== 'all' ? 'Try adjusting your filter' : 'No refund requests yet'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredRefunds.map((refund) => (
              <Card key={refund._id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="font-semibold text-gray-900">
                          Refund #{refund.referenceCode}
                        </h3>
                        <Badge className={getStatusColor(refund.status)}>
                          {refund.status.toUpperCase()}
                        </Badge>
                        {refund.complaintId && (
                          <Badge variant="outline" className="flex items-center space-x-1">
                            <MessageSquare className="h-3 w-3" />
                            <span>COMPLAINT</span>
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Customer</p>
                          <p className="font-medium">{refund.customerId.name}</p>
                          <p className="text-sm text-gray-500">{refund.customerId.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Amount</p>
                          <p className="font-medium text-lg">{refund.currency} {refund.amount.toLocaleString()}</p>
                          <p className="text-sm text-gray-500">{getRefundPercentage(refund)} of booking</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Vehicle</p>
                          <p className="font-medium">
                            {refund.bookingId.vehicleId.make} {refund.bookingId.vehicleId.model}
                          </p>
                          <p className="text-sm text-gray-500">{refund.bookingId.vehicleId.plateNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Requested Date</p>
                          <p className="font-medium">{new Date(refund.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <p className="text-gray-700 mb-4 line-clamp-2">{refund.reason}</p>

                      {refund.processedBy && (
                        <p className="text-sm text-gray-600">
                          Processed by: {refund.processedBy.name}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetails(refund)}
                      className="flex items-center space-x-2"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Details</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default ManageRefunds;
