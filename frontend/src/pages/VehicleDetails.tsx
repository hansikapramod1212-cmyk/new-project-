import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Car, Calendar, Users, Fuel, Gauge, Cog, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import { vehicleService } from '@/services/vehicles';
import { API_ORIGIN } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

interface Vehicle {
  _id: string;
  plateNumber: string;
  make: string;
  model: string;
  type: string;
  year: number;
  color: string;
  transmission: string;
  fuelType: string;
  dailyRate: number;
  hourlyRate: number;
  seatingCapacity: number;
  mileage: number;
  status: 'available' | 'rented' | 'maintenance' | 'out-of-service';
  features: string[];
  location: string;
  description?: string;
  images?: string[];
}

const VehicleDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    const fetchVehicle = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await vehicleService.getVehicleById(id);
        if (response.data) {
          setVehicle(response.data);
        } else {
          setError('Vehicle not found');
        }
      } catch (err) {
        setError('Failed to load vehicle details');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate(`/auth/login?redirect=/vehicles/${id}`);
      return;
    }
    // TODO: Navigate to booking form
    navigate(`/bookings/new?vehicleId=${id}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'rented': return 'bg-blue-100 text-blue-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || 'Vehicle not found'}</AlertDescription>
        </Alert>
        <Button onClick={() => navigate('/vehicles')} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Vehicles
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/vehicles')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Vehicles
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-3xl">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </CardTitle>
                  <p className="text-muted-foreground mt-2">{vehicle.plateNumber}</p>
                </div>
                <Badge className={getStatusColor(vehicle.status)}>
                  {vehicle.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {/* Vehicle Image Gallery */}
              <div className="mb-6">
                {vehicle.images && vehicle.images.length > 0 ? (
                  <div className="space-y-4">
                    {/* Main Image */}
                    <div className="w-full h-80 rounded-lg overflow-hidden">
                      <img
                        src={`${API_ORIGIN}${vehicle.images[selectedImageIndex]}`}
                        alt={`${vehicle.make} ${vehicle.model}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    {/* Thumbnail Images */}
                    {vehicle.images.length > 1 && (
                      <div className="grid grid-cols-5 gap-2">
                        {vehicle.images.map((image, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`h-20 rounded-lg overflow-hidden border-2 transition-all ${
                              selectedImageIndex === index
                                ? 'border-indigo-500 ring-2 ring-indigo-200'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <img
                              src={`${API_ORIGIN}${image}`}
                              alt={`Thumbnail ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-80 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <Car className="h-32 w-32 text-indigo-300" />
                  </div>
                )}
              </div>

              {/* Specifications Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Seats</p>
                    <p className="font-medium">{vehicle.seatingCapacity}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Fuel className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Fuel</p>
                    <p className="font-medium capitalize">{vehicle.fuelType}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Cog className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Transmission</p>
                    <p className="font-medium capitalize">{vehicle.transmission}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Gauge className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Mileage</p>
                    <p className="font-medium">{vehicle.mileage.toLocaleString()} km</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              {vehicle.description && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground">{vehicle.description}</p>
                </div>
              )}

              {/* Features */}
              <div>
                <h3 className="font-semibold mb-3">Features & Amenities</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {vehicle.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pricing Card */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">Daily Rate</span>
                  <span className="text-2xl font-bold">LKR {vehicle.dailyRate.toLocaleString()}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">per day</p>
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted-foreground">Hourly Rate</span>
                  <span className="text-xl font-semibold">LKR {vehicle.hourlyRate.toLocaleString()}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">per hour</p>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center space-x-2 text-sm mb-4">
                  <MapPin className="h-4 w-4 text-gray-500" />
                  <span className="text-muted-foreground">{vehicle.location}</span>
                </div>

                {vehicle.status === 'available' ? (
                  <Button onClick={handleBookNow} className="w-full" size="lg">
                    <Calendar className="mr-2 h-4 w-4" />
                    Book Now
                  </Button>
                ) : (
                  <Button disabled className="w-full" size="lg">
                    Not Available
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Additional Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Vehicle Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type</span>
                <span className="font-medium capitalize">{vehicle.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Color</span>
                <span className="font-medium capitalize">{vehicle.color}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Year</span>
                <span className="font-medium">{vehicle.year}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;
