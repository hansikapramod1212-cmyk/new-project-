import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { Plus, MessageSquare, AlertCircle, Clock, CheckCircle, Eye, FileText, DollarSign } from 'lucide-react';
import { complaintService } from '@/services/complaints';

interface Complaint {
  _id: string;
  complaintCode: string;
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
  refund?: {
    _id: string;
    referenceCode: string;
    amount: number;
    status: string;
    processedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
}

const MyComplaints: React.FC = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [addingComment, setAddingComment] = useState(false);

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
    setShowDetails(true);
  };

  const handleAddComment = async () => {
    if (!selectedComplaint || !newComment.trim()) return;

    try {
      setAddingComment(true);
      await complaintService.addComment(selectedComplaint._id, newComment);
      setNewComment('');
      // Refresh the complaint details
      const response = await complaintService.getById(selectedComplaint._id);
      const updatedComplaint = response?.data || response;
      setSelectedComplaint(updatedComplaint);
      // Refresh the main list
      fetchComplaints();
    } catch (err: any) {
      console.error('Failed to add comment', err);
      setError('Failed to add comment');
    } finally {
      setAddingComment(false);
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

  if (showDetails && selectedComplaint) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button
              variant="ghost"
              onClick={() => setShowDetails(false)}
              className="mb-4"
            >
              ← Back to Complaints
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">Complaint Details</h1>
          </div>

          <div className="space-y-6">
            {/* Complaint Overview */}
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
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="font-medium">{getCategoryDisplay(selectedComplaint.category)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Filed Date</p>
                    <p className="font-medium">{new Date(selectedComplaint.createdAt).toLocaleDateString()}</p>
                  </div>
                  {selectedComplaint.bookingId && (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Related Vehicle</p>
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
                    </>
                  )}
                  {selectedComplaint.assignedTo && (
                    <div>
                      <p className="text-sm text-gray-600">Assigned To</p>
                      <p className="font-medium">{selectedComplaint.assignedTo.name}</p>
                      <p className="text-sm text-gray-500">{selectedComplaint.assignedTo.email}</p>
                    </div>
                  )}
                </div>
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
                
                {selectedComplaint.refund && (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Refund Information</p>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-900">Refund Processed</span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><span className="text-gray-600">Reference:</span> {selectedComplaint.refund.referenceCode}</p>
                        <p><span className="text-gray-600">Amount:</span> LKR {selectedComplaint.refund.amount.toLocaleString()}</p>
                        <p><span className="text-gray-600">Status:</span> 
                          <span className={`ml-1 px-2 py-1 rounded text-xs ${
                            selectedComplaint.refund.status === 'paid' ? 'bg-green-100 text-green-800' :
                            selectedComplaint.refund.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {selectedComplaint.refund.status.toUpperCase()}
                          </span>
                        </p>
                        {selectedComplaint.refund.processedAt && (
                          <p><span className="text-gray-600">Processed:</span> {new Date(selectedComplaint.refund.processedAt).toLocaleDateString()}</p>
                        )}
                      </div>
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

            {/* Add Comment */}
            {selectedComplaint.status !== 'closed' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Add Comment</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Textarea
                      placeholder="Add a comment or provide additional information..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={4}
                    />
                    <Button
                      onClick={handleAddComment}
                      disabled={!newComment.trim() || addingComment}
                      className="w-full"
                    >
                      {addingComment ? 'Adding Comment...' : 'Add Comment'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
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
            <h1 className="text-2xl font-bold text-gray-900">My Complaints</h1>
            <p className="text-gray-600 mt-1">View and track your submitted complaints</p>
          </div>
          <Button
            onClick={() => navigate('/customer/file-complaint')}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>File New Complaint</span>
          </Button>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading complaints...</p>
          </div>
        ) : complaints.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Complaints Filed</h3>
                <p className="text-gray-600 mb-4">You haven't filed any complaints yet.</p>
                <Button
                  onClick={() => navigate('/customer/file-complaint')}
                  className="flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>File Your First Complaint</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {complaints.map((complaint) => (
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
                        {complaint.refund && (
                          <Badge className="bg-blue-100 text-blue-800 flex items-center space-x-1">
                            <DollarSign className="h-3 w-3" />
                            <span>REFUND</span>
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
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

export default MyComplaints;