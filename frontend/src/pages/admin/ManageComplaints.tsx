import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, AlertCircle, Eye, User, Clock, FileText, UserCheck, DollarSign } from 'lucide-react';
import { complaintService } from '@/services/complaints';

interface Complaint {
  _id: string;
  complaintCode: string;
  customerId: {
    _id: string;
    name: string;
    email: string;
  };
  bookingId?: {
    _id: string;
    vehicleId: {
      make: string;
      model: string;
      plateNumber: string;
    };
    startDate: string;
    endDate: string;
  };
  vehicleId?: {
    make: string;
    model: string;
    plateNumber: string;
  };
  category: string;
  description: string;
  status: 'filed' | 'acknowledged' | 'investigating' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
  history: Array<{
    status: string;
    comment: string;
    changedBy: {
      name: string;
      role: string;
    };
    changedAt: string;
  }>;
  resolutionSummary?: string;
  createdAt: string;
  updatedAt: string;
}

const ManageComplaints: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [processingRefund, setProcessingRefund] = useState(false);
  const [showRefundDialog, setShowRefundDialog] = useState(false);
  const [refundData, setRefundData] = useState({
    refundLevel: 25,
    reason: ''
  });
  const [updateData, setUpdateData] = useState({
    status: '',
    priority: '',
    comment: '',
    resolutionSummary: ''
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await complaintService.getAll();
      // Handle both response formats
      const data = response?.data || response;
      if (Array.isArray(data)) {
        setComplaints(data);
      } else if (data && Array.isArray(data.data)) {
        setComplaints(data.data);
      } else {
        setComplaints([]);
      }
    } catch (err: any) {
      console.error('Failed to load complaints', err);
      setError('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setUpdateData({
      status: complaint.status,
      priority: complaint.priority,
      comment: '',
      resolutionSummary: complaint.resolutionSummary || ''
    });
    setShowDetails(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedComplaint) return;

    try {
      setUpdating(true);
      const updatePayload: any = {};
      
      if (updateData.status !== selectedComplaint.status) {
        updatePayload.status = updateData.status;
      }
      if (updateData.priority !== selectedComplaint.priority) {
        updatePayload.priority = updateData.priority;
      }
      if (updateData.comment.trim()) {
        updatePayload.comment = updateData.comment;
      }
      if (updateData.resolutionSummary !== selectedComplaint.resolutionSummary) {
        updatePayload.resolutionSummary = updateData.resolutionSummary;
      }

      await complaintService.updateStatus(selectedComplaint._id, updatePayload);
      
      // Refresh the complaint details
      const response = await complaintService.getById(selectedComplaint._id);
      const updatedComplaint = response?.data || response;
      setSelectedComplaint(updatedComplaint);
      
      // Refresh the main list
      fetchComplaints();
      
      // Clear comment after successful update
      setUpdateData(prev => ({ ...prev, comment: '' }));
    } catch (err: any) {
      console.error('Failed to update complaint', err);
      setError('Failed to update complaint');
    } finally {
      setUpdating(false);
    }
  };

  const handleProcessRefund = async () => {
    if (!selectedComplaint) return;

    try {
      setProcessingRefund(true);
      await complaintService.processRefund(selectedComplaint._id, refundData);
      
      // Refresh the complaint details
      const response = await complaintService.getById(selectedComplaint._id);
      const updatedComplaint = response?.data || response;
      setSelectedComplaint(updatedComplaint);
      
      // Refresh the main list
      fetchComplaints();
      
      setShowRefundDialog(false);
      setRefundData({ refundLevel: 25, reason: '' });
    } catch (err: any) {
      console.error('Failed to process refund', err);
      setError(err?.message || 'Failed to process refund');
    } finally {
      setProcessingRefund(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'filed': return 'bg-blue-100 text-blue-800';
      case 'acknowledged': return 'bg-yellow-100 text-yellow-800';
      case 'investigating': return 'bg-orange-100 text-orange-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryDisplay = (category: string) => {
    switch (category) {
      case 'vehicle_condition': return 'Vehicle Condition';
      case 'service_quality': return 'Service Quality';
      case 'billing': return 'Billing Issue';
      case 'staff_behavior': return 'Staff Behavior';
      case 'other': return 'Other';
      default: return category;
    }
  };

  const filteredComplaints = complaints.filter(complaint => {
    const statusMatch = statusFilter === 'all' || complaint.status === statusFilter;
    const priorityMatch = priorityFilter === 'all' || complaint.priority === priorityFilter;
    return statusMatch && priorityMatch;
  });

  if (showDetails && selectedComplaint) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => setShowDetails(false)}
              className="mb-4"
            >
              ← Back to Complaints
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Manage Complaint</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Complaint Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Overview */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <FileText className="h-5 w-5" />
                      <span>Complaint #{selectedComplaint.complaintCode}</span>
                    </CardTitle>
                    <div className="flex space-x-2">
                      <Badge className={getPriorityColor(selectedComplaint.priority)}>
                        {selectedComplaint.priority.toUpperCase()}
                      </Badge>
                      <Badge className={getStatusColor(selectedComplaint.status)}>
                        {selectedComplaint.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Customer</p>
                      <p className="font-medium">{selectedComplaint.customerId.name}</p>
                      <p className="text-sm text-gray-500">{selectedComplaint.customerId.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Category</p>
                      <p className="font-medium">{getCategoryDisplay(selectedComplaint.category)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Filed Date</p>
                      <p className="font-medium">{new Date(selectedComplaint.createdAt).toLocaleDateString()}</p>
                    </div>
                    {selectedComplaint.assignedTo && (
                      <div>
                        <p className="text-sm text-gray-600">Assigned To</p>
                        <p className="font-medium">{selectedComplaint.assignedTo.name}</p>
                        <p className="text-sm text-gray-500">{selectedComplaint.assignedTo.email}</p>
                      </div>
                    )}
                  </div>
                  
                  {selectedComplaint.bookingId && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Related Booking</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Vehicle</p>
                          <p className="font-medium">
                            {selectedComplaint.bookingId.vehicleId.make} {selectedComplaint.bookingId.vehicleId.model}
                          </p>
                          <p className="text-sm text-gray-500">{selectedComplaint.bookingId.vehicleId.plateNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Booking Period</p>
                          <p className="font-medium">
                            {new Date(selectedComplaint.bookingId.startDate).toLocaleDateString()} - {new Date(selectedComplaint.bookingId.endDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-sm text-gray-600 mb-2">Description</p>
                    <p className="text-gray-900">{selectedComplaint.description}</p>
                  </div>

                  {selectedComplaint.resolutionSummary && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Resolution Summary</p>
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-green-900">{selectedComplaint.resolutionSummary}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Activity History</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedComplaint.history.map((entry, index) => (
                      <div key={index} className="flex items-start space-x-3 border-l-2 border-gray-200 pl-4 py-2">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <Badge className={getStatusColor(entry.status)}>
                              {entry.status.toUpperCase()}
                            </Badge>
                            <span className="text-sm text-gray-500">
                              {new Date(entry.changedAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-gray-900 mt-1">{entry.comment}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            by {entry.changedBy.name} ({entry.changedBy.role})
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Update Panel */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <UserCheck className="h-5 w-5" />
                    <span>Update Complaint</span>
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
                        <SelectItem value="filed">Filed</SelectItem>
                        <SelectItem value="acknowledged">Acknowledged</SelectItem>
                        <SelectItem value="investigating">Investigating</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Priority</Label>
                    <Select
                      value={updateData.priority}
                      onValueChange={(value) => setUpdateData(prev => ({ ...prev, priority: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Comment</Label>
                    <Textarea
                      placeholder="Add a comment or update..."
                      value={updateData.comment}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, comment: e.target.value }))}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Resolution Summary</Label>
                    <Textarea
                      placeholder="Provide resolution summary if complaint is resolved..."
                      value={updateData.resolutionSummary}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, resolutionSummary: e.target.value }))}
                      rows={3}
                    />
                  </div>

                  <Button
                    onClick={handleUpdateStatus}
                    disabled={updating}
                    className="w-full"
                  >
                    {updating ? 'Updating...' : 'Update Complaint'}
                  </Button>
                </CardContent>
              </Card>

              {/* Refund Processing */}
              {selectedComplaint.bookingId && selectedComplaint.status !== 'closed' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5" />
                      <span>Process Refund</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Check if refund already exists */}
                    {selectedComplaint.refund ? (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-green-900 font-medium">Refund Already Processed</p>
                        <p className="text-green-700">Reference: {selectedComplaint.refund.referenceCode}</p>
                        <p className="text-green-700">Amount: LKR {selectedComplaint.refund.amount.toLocaleString()}</p>
                        <p className="text-green-700">Status: {selectedComplaint.refund.status}</p>
                      </div>
                    ) : (
                      <>
                        <div>
                          <Label>Refund Level</Label>
                          <Select
                            value={refundData.refundLevel.toString()}
                            onValueChange={(value) => setRefundData(prev => ({ ...prev, refundLevel: parseInt(value) }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="25">25% Refund</SelectItem>
                              <SelectItem value="50">50% Refund</SelectItem>
                              <SelectItem value="100">100% Full Refund</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label>Reason (Optional)</Label>
                          <Textarea
                            placeholder="Reason for refund..."
                            value={refundData.reason}
                            onChange={(e) => setRefundData(prev => ({ ...prev, reason: e.target.value }))}
                            rows={2}
                          />
                        </div>

                        {selectedComplaint.bookingId && (
                          <div className="bg-gray-50 p-3 rounded-lg text-sm">
                            <p>Booking Total: LKR {selectedComplaint.bookingId.totalAmount?.toLocaleString() || 'N/A'}</p>
                            <p>Refund Amount: LKR {Math.round((selectedComplaint.bookingId.totalAmount || 0) * refundData.refundLevel / 100).toLocaleString()}</p>
                          </div>
                        )}

                        <Button
                          onClick={() => setShowRefundDialog(true)}
                          variant="outline"
                          className="w-full"
                        >
                          Process {refundData.refundLevel}% Refund
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Refund Confirmation Dialog */}
          {showRefundDialog && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                <h3 className="text-lg font-semibold mb-4">Confirm Refund Processing</h3>
                <p className="text-gray-600 mb-4">
                  Are you sure you want to process a {refundData.refundLevel}% refund for complaint #{selectedComplaint.complaintCode}?
                </p>
                {selectedComplaint.bookingId && (
                  <div className="bg-gray-50 p-3 rounded-lg mb-4 text-sm">
                    <p>Refund Amount: LKR {Math.round((selectedComplaint.bookingId.totalAmount || 0) * refundData.refundLevel / 100).toLocaleString()}</p>
                  </div>
                )}
                <div className="flex space-x-3">
                  <Button
                    onClick={() => setShowRefundDialog(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleProcessRefund}
                    disabled={processingRefund}
                    className="flex-1"
                  >
                    {processingRefund ? 'Processing...' : 'Confirm Refund'}
                  </Button>
                </div>
              </div>
            </div>
          )}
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
            <h1 className="text-2xl font-bold text-gray-900">Manage Complaints</h1>
            <p className="text-gray-600 mt-1">Review and respond to customer complaints</p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label className="text-sm mb-2 block">Filter by Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="filed">Filed</SelectItem>
                    <SelectItem value="acknowledged">Acknowledged</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <Label className="text-sm mb-2 block">Filter by Priority</Label>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Complaints List */}
        {filteredComplaints.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No complaints found</h3>
              <p className="text-gray-600">
                {statusFilter !== 'all' || priorityFilter !== 'all' ? 'Try adjusting your filters' : 'All clear!'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredComplaints.map((complaint) => (
              <Card key={complaint._id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="font-semibold text-gray-900">
                          Complaint #{complaint.complaintCode}
                        </h3>
                        <Badge className={getStatusColor(complaint.status)}>
                          {complaint.status.toUpperCase()}
                        </Badge>
                        <Badge className={getPriorityColor(complaint.priority)}>
                          {complaint.priority.toUpperCase()}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-600">Customer</p>
                          <p className="font-medium">{complaint.customerId.name}</p>
                          <p className="text-sm text-gray-500">{complaint.customerId.email}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Category</p>
                          <p className="font-medium">{getCategoryDisplay(complaint.category)}</p>
                        </div>
                        {complaint.bookingId && (
                          <div>
                            <p className="text-sm text-gray-600">Vehicle</p>
                            <p className="font-medium">
                              {complaint.bookingId.vehicleId.make} {complaint.bookingId.vehicleId.model}
                            </p>
                            <p className="text-sm text-gray-500">{complaint.bookingId.vehicleId.plateNumber}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-sm text-gray-600">Filed Date</p>
                          <p className="font-medium">{new Date(complaint.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>

                      <p className="text-gray-700 mb-4 line-clamp-2">{complaint.description}</p>

                      {complaint.assignedTo && (
                        <p className="text-sm text-gray-600">
                          Assigned to: {complaint.assignedTo.name}
                        </p>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDetails(complaint)}
                      className="flex items-center space-x-2"
                    >
                      <Eye className="h-4 w-4" />
                      <span>Manage</span>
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

export default ManageComplaints;
