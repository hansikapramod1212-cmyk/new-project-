import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
          if (response.data) {
            setSelectedBooking(response.data);
          }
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
          if (response.data) {
            setBookings(response.data.filter((b: any) => 
              b.status === 'active' || b.status === 'completed'
            ));
          }
        } catch (err) {
          console.error('Failed to load bookings', err);
        }
      };
      fetchBookings();
    }
  }, [bookingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await complaintService.createComplaint({
        bookingId: formData.bookingId,
        category: formData.category,
        description: formData.description
      });

      if (response.data) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/complaints');
        }, 2000);
      } else {
        setError(response.error || 'Failed to submit complaint');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 relative z-10">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/bookings')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {selectedBooking ? 'Back to Booking Details' : 'Back to Bookings'}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedBooking ? 'File Complaint About Booking' : 'File a Complaint'}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {selectedBooking 
              ? `We're sorry to hear you're having issues with your booking (${selectedBooking.bookingCode}). Please provide details about your complaint.`
              : 'We take your feedback seriously and will resolve your issue as soon as possible.'
            }
          </p>
        </CardHeader>
        <CardContent className="relative overflow-visible">
          {success ? (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Complaint submitted successfully! Redirecting...
              </AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div>
                <Label htmlFor="bookingId">Related Booking *</Label>
                {selectedBooking ? (
                  // Display selected booking info
                  <div className="p-4 border rounded-md bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">
                          {selectedBooking.vehicleId?.make} {selectedBooking.vehicleId?.model}
                        </p>
                        <p className="text-sm text-gray-600">
                          Plate: {selectedBooking.vehicleId?.plateNumber} | 
                          Booking: {selectedBooking.bookingCode}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(selectedBooking.startDate).toLocaleDateString()} - {new Date(selectedBooking.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">LKR {selectedBooking.totalAmount?.toLocaleString()}</p>
                        <p className="text-sm text-gray-600 capitalize">{selectedBooking.status}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Fallback dropdown for when no bookingId is provided
                  <Select
                    value={formData.bookingId}
                    onValueChange={(value) => setFormData({ ...formData, bookingId: value })}
                    required
                  >
                    <SelectTrigger className="relative z-20">
                      <SelectValue placeholder="Select a booking" />
                    </SelectTrigger>
                    <SelectContent className="relative z-50" position="popper">
                      {bookings.map((booking) => (
                        <SelectItem key={booking._id} value={booking._id}>
                          {booking.vehicleId.make} {booking.vehicleId.model} - {booking.vehicleId.plateNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                  required
                >
                  <SelectTrigger className="relative z-20">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="relative z-50" position="popper">
                    <SelectItem value="vehicle-condition">Vehicle Condition</SelectItem>
                    <SelectItem value="service-quality">Service Quality</SelectItem>
                    <SelectItem value="billing">Billing Issue</SelectItem>
                    <SelectItem value="delay">Delay/Schedule</SelectItem>
                    <SelectItem value="cleanliness">Cleanliness</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Please provide detailed information about your complaint..."
                  rows={6}
                  required
                />
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Submitting...' : 'Submit Complaint'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/bookings')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default FileComplaint;
