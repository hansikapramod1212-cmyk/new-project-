import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, AlertCircle, CheckCircle, Calendar, MapPin, Car } from 'lucide-react';
import { bookingService } from '@/services/bookings';
import { vehicleService } from '@/services/vehicles';
import { API_ORIGIN } from '@/services/api';

interface Vehicle {
  _id: string;
  make: string;
  model: string;
  year: number;
  plateNumber: string;
  dailyRate: number;
  hourlyRate: number;
  images?: string[];
  type: string;
  seatingCapacity: number;
}

const CreateBooking: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const vehicleId = searchParams.get('vehicleId');

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [totalCost, setTotalCost] = useState(0);

  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    pickupLocation: '',
    dropoffLocation: '',
    notes: ''
  });

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!vehicleId) {
        setError('No vehicle selected');
        return;
      }

      try {
        const response = await vehicleService.getVehicleById(vehicleId);
        if (response.data) {
          setVehicle(response.data);
        } else {
          setError('Vehicle not found');
        }
      } catch (err) {
        setError('Failed to load vehicle details');
      }
    };

    fetchVehicle();
  }, [vehicleId]);

  useEffect(() => {
    if (formData.startDate && formData.endDate && vehicle) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0) {
        setTotalCost(diffDays * vehicle.dailyRate);
      } else {
        setTotalCost(0);
      }
    }
  }, [formData.startDate, formData.endDate, vehicle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.startDate || !formData.endDate) {
      setError('Please select start and end dates');
      setLoading(false);
      return;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      setError('End date must be after start date');
      setLoading(false);
      return;
    }

    if (!formData.pickupLocation) {
      setError('Please enter pickup location');
      setLoading(false);
      return;
    }

    try {
      console.log('Submitting booking data:', {
        vehicleId: vehicleId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        pickupLocation: formData.pickupLocation,
        dropoffLocation: formData.dropoffLocation || formData.pickupLocation,
        notes: formData.notes
      });

      const response = await bookingService.create({
        vehicleId: vehicleId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        pickupLocation: formData.pickupLocation,
        dropoffLocation: formData.dropoffLocation || formData.pickupLocation,
        notes: formData.notes
      });

      console.log('API Response:', response);

      if (response && response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/bookings');
        }, 2000);
      } else {
        setError(response?.message || 'Failed to create booking');
      }
    } catch (err: any) {
      console.error('Booking creation error:', err);
      if (err.response) {
        console.error('Error response:', err.response.data);
        setError(err.response.data?.message || 'Server error. Please try again.');
      } else if (err.request) {
        setError('Network error. Please check your connection.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!vehicleId) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>No vehicle selected. Please select a vehicle first.</AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/vehicles')} className="mt-4">
          Browse Vehicles
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate(`/vehicles/${vehicleId}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Vehicle Details
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Create Booking</CardTitle>
              <p className="text-sm text-muted-foreground">
                Fill in the details below to book your vehicle
              </p>
            </CardHeader>
            <CardContent>
              {success ? (
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    Booking created successfully! Redirecting to your bookings...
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

                  {/* Date Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startDate">
                        <Calendar className="inline h-4 w-4 mr-2" />
                        Pickup Date & Time
                      </Label>
                      <Input
                        id="startDate"
                        name="startDate"
                        type="datetime-local"
                        value={formData.startDate}
                        onChange={handleChange}
                        min={new Date().toISOString().slice(0, 16)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="endDate">
                        <Calendar className="inline h-4 w-4 mr-2" />
                        Return Date & Time
                      </Label>
                      <Input
                        id="endDate"
                        name="endDate"
                        type="datetime-local"
                        value={formData.endDate}
                        onChange={handleChange}
                        min={formData.startDate || new Date().toISOString().slice(0, 16)}
                        required
                      />
                    </div>
                  </div>

                  {/* Location Details */}
                  <div className="space-y-2">
                    <Label htmlFor="pickupLocation">
                      <MapPin className="inline h-4 w-4 mr-2" />
                      Pickup Location
                    </Label>
                    <Input
                      id="pickupLocation"
                      name="pickupLocation"
                      type="text"
                      placeholder="Enter pickup address"
                      value={formData.pickupLocation}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dropoffLocation">
                      <MapPin className="inline h-4 w-4 mr-2" />
                      Drop-off Location (Optional)
                    </Label>
                    <Input
                      id="dropoffLocation"
                      name="dropoffLocation"
                      type="text"
                      placeholder="Same as pickup location"
                      value={formData.dropoffLocation}
                      onChange={handleChange}
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave blank if same as pickup location
                    </p>
                  </div>

                  {/* Additional Notes */}
                  <div className="space-y-2">
                    <Label htmlFor="notes">Additional Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      placeholder="Any special requests or requirements..."
                      value={formData.notes}
                      onChange={handleChange}
                      rows={4}
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex gap-4">
                    <Button
                      type="submit"
                      disabled={loading || !vehicle}
                      className="flex-1"
                      size="lg"
                    >
                      {loading ? 'Creating Booking...' : `Confirm Booking - LKR ${totalCost.toLocaleString()}`}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate(`/vehicles/${vehicleId}`)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Vehicle Summary Sidebar */}
        <div className="lg:col-span-1">
          {vehicle && (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-base">Booking Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Vehicle Image */}
                <div className="w-full h-40 rounded-lg overflow-hidden bg-gray-100">
                  {vehicle.images && vehicle.images.length > 0 ? (
                    <img
                      src={`${API_ORIGIN}${vehicle.images[0]}`}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                      <Car className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Vehicle Details */}
                <div>
                  <h3 className="font-semibold text-lg">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </h3>
                  <p className="text-sm text-muted-foreground">{vehicle.plateNumber}</p>
                </div>

                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type</span>
                    <span className="font-medium capitalize">{vehicle.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Seats</span>
                    <span className="font-medium">{vehicle.seatingCapacity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Daily Rate</span>
                    <span className="font-medium">LKR {vehicle.dailyRate.toLocaleString()}</span>
                  </div>
                </div>

                {totalCost > 0 && (
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total Cost</span>
                      <span className="text-2xl font-bold text-primary">
                        LKR {totalCost.toLocaleString()}
                      </span>
                    </div>
                    {formData.startDate && formData.endDate && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24))} day(s)
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateBooking;
