import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import { complaintService } from '@/services/complaints';
import { bookingService } from '@/services/bookings';

const FileComplaint: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('bookingId');

  const [formData, setFormData] = useState({
    bookingId: bookingId || '',
    category: '',
    description: ''
  });

  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // If bookingId is provided, fetch that specific booking
    if (bookingId) {
      const fetchBooking = async () => {
        try {
          const response = await bookingService.getById(bookingId);
          // bookingService returns the parsed server JSON (e.g. { success, data })
          const booking = response?.data || response;
          setSelectedBooking(booking);
          setFormData(prev => ({ ...prev, bookingId: bookingId }));
        } catch (err) {
          console.error('Failed to load booking', err);
          setError('Failed to load booking details');
        }
      };
      fetchBooking();
    } else {
      // Fetch user bookings for dropdown (fallback)
      const fetchBookings = async () => {
        try {
          const response = await bookingService.getMyBookings();
          const list = response?.data || response;
          setBookings(list || []);
        } catch (err) {
          console.error('Failed to load bookings', err);
          setError('Failed to load your bookings');
        }
      };
      fetchBookings();
    }
  }, [bookingId]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBookingSelect = (bookingId: string) => {
    // Fetch the full booking to ensure vehicle details are populated
    const fetchSelected = async () => {
      try {
        const resp = await bookingService.getById(bookingId);
        // bookingService returns server response { success, data }
        const booking = resp?.data || resp;
        setSelectedBooking(booking);
        setFormData(prev => ({ ...prev, bookingId }));
      } catch (err) {
        console.error('Failed to fetch selected booking', err);
        // fallback to whichever minimal booking we have
        const booking = bookings.find(b => b._id === bookingId);
        setSelectedBooking(booking);
        setFormData(prev => ({ ...prev, bookingId }));
      }
    };

    fetchSelected();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const complaintData = {
        bookingId: formData.bookingId,
        category: formData.category,
        description: formData.description
      };

      const resp = await complaintService.createComplaint(complaintData);
      // complaintService returns parsed server JSON (e.g. { success, data })
      const ok = resp?.success ?? resp?.data;
      if (ok) {
        setSuccess(true);
        // Redirect after a short delay
        setTimeout(() => {
          navigate('/customer/complaints');
        }, 2000);
      } else {
        const message = resp?.message || resp?.error || 'Failed to submit complaint';
        setError(message);
      }
    } catch (err: any) {
      console.error('Failed to submit complaint', err);
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Complaint Submitted</h2>
              <p className="text-gray-600 mb-4">Your complaint has been successfully submitted. You will be redirected shortly.</p>
              <Button onClick={() => navigate('/customer/complaints')} className="w-full">
                View My Complaints
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">File a Complaint</h1>
          <p className="text-gray-600 mt-1">Report an issue with your vehicle rental</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Complaint Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Booking Selection */}
              {bookingId ? (
                // Show selected booking details if bookingId is provided
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Related Booking</Label>
                    {selectedBooking ? (
                      <div className="mt-2 p-4 bg-gray-50 rounded-lg border">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Vehicle</p>
                            <p className="font-medium">{(selectedBooking.vehicleId?.make && selectedBooking.vehicleId?.model) ? `${selectedBooking.vehicleId.make} ${selectedBooking.vehicleId.model}` : (selectedBooking.vehicleId?.name || 'N/A')}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Booking Period</p>
                            <p className="font-medium">
                              {new Date(selectedBooking.startDate).toLocaleDateString()} - {new Date(selectedBooking.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Status</p>
                            <p className="font-medium capitalize">{selectedBooking.status}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Total Amount</p>
                            <p className="font-medium">LKR {Number(selectedBooking.totalAmount || 0).toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 p-4 bg-gray-100 rounded-lg">
                        <p className="text-gray-600">Loading booking details...</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Show booking dropdown if no bookingId provided
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="booking-select">Select Booking *</Label>
                    <Select value={formData.bookingId} onValueChange={handleBookingSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a booking to complain about" />
                      </SelectTrigger>
                      <SelectContent>
                        {bookings.map((booking) => (
                          <SelectItem key={booking._id} value={booking._id}>
                            {(booking.vehicleId?.make && booking.vehicleId?.model) ? `${booking.vehicleId.make} ${booking.vehicleId.model}` : (booking.vehicleId?.name || 'Unknown Vehicle')} - {new Date(booking.startDate).toLocaleDateString()} to {new Date(booking.endDate).toLocaleDateString()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedBooking && (
                    <div className="p-4 bg-gray-50 rounded-lg border">
                      <h3 className="font-medium mb-2">Selected Booking Details</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Vehicle</p>
                          <p className="font-medium">{(selectedBooking.vehicleId?.make && selectedBooking.vehicleId?.model) ? `${selectedBooking.vehicleId.make} ${selectedBooking.vehicleId.model}` : (selectedBooking.vehicleId?.name || 'N/A')}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Booking Period</p>
                          <p className="font-medium">
                            {new Date(selectedBooking.startDate).toLocaleDateString()} - {new Date(selectedBooking.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Status</p>
                          <p className="font-medium capitalize">{selectedBooking.status}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Total Amount</p>
                          <p className="font-medium">LKR {Number(selectedBooking.totalAmount || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Complaint Category */}
              <div>
                <Label htmlFor="category">Complaint Category *</Label>
                <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select complaint category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vehicle_condition">Vehicle Condition</SelectItem>
                    <SelectItem value="service_quality">Service Quality</SelectItem>
                    <SelectItem value="billing">Billing Issue</SelectItem>
                    <SelectItem value="staff_behavior">Staff / Service Behavior</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Complaint Description */}
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Please describe your complaint in detail..."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={6}
                  className="resize-none"
                />
              </div>

              {/* Error Message */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={loading || !formData.bookingId || !formData.category || !formData.description}
              >
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FileComplaint;
