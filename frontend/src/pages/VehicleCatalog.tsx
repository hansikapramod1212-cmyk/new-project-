import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { vehicleService, Vehicle } from '@/services';
import { API_ORIGIN } from '@/services/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import './VehicleCatalog.css';

export default function VehicleCatalog() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    minRate: '',
    maxRate: '',
    status: 'available'
  });

  useEffect(() => {
    fetchVehicles();
  }, [filters]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const response = await vehicleService.getAll(filters);
      // Backend returns { success: true, data: vehicles[] }
      if (response && response.success && response.data) {
        setVehicles(response.data);
      } else if (response && response.data) {
        // Fallback
        setVehicles(response.data);
      } else {
        setVehicles([]);
      }
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      available: 'bg-green-500',
      reserved: 'bg-yellow-500',
      maintenance: 'bg-orange-500',
      retired: 'bg-gray-500'
    };
    return colors[status] || 'bg-gray-500';
  };

  const vehicleTypes = ['sedan', 'suv', 'truck', 'van', 'convertible', 'sports', 'electric', 'hybrid'];

  return (
    <div className="vehicle-catalog">
      <div className="catalog-header">
        <h1>Available Vehicles</h1>
        <p>Browse our fleet and find the perfect vehicle for your needs</p>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <Input
            type="text"
            placeholder="Search by make, model, or plate..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="filter-select"
          >
            <option value="">All Types</option>
            {vehicleTypes.map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <Input
            type="number"
            placeholder="Min Rate"
            value={filters.minRate}
            onChange={(e) => setFilters({ ...filters, minRate: e.target.value })}
            className="rate-input"
          />
          <Input
            type="number"
            placeholder="Max Rate"
            value={filters.maxRate}
            onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
            className="rate-input"
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading vehicles...</div>
      ) : (
        <div className="vehicles-grid">
          {vehicles.length === 0 ? (
            <div className="no-vehicles">
              <p>No vehicles found matching your criteria</p>
            </div>
          ) : (
            vehicles.map((vehicle) => (
              <Card key={vehicle._id} className="vehicle-card">
                <CardHeader>
                  <div className="vehicle-image">
                      {vehicle.images && vehicle.images.length > 0 ? (
                      <img 
                        src={`${API_ORIGIN}${vehicle.images[0]}`} 
                        alt={`${vehicle.make} ${vehicle.model}`}
                      />
                    ) : (
                      <div className="no-image">No Image</div>
                    )}
                  </div>
                  <CardTitle>{vehicle.make} {vehicle.model}</CardTitle>
                  <CardDescription>
                    {vehicle.year} • {vehicle.transmission} • {vehicle.fuelType}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="vehicle-details">
                    <div className="detail-item">
                      <span className="label">Type:</span>
                      <span className="value">{vehicle.type}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Seats:</span>
                      <span className="value">{vehicle.seatingCapacity}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Status:</span>
                      <Badge className={getStatusColor(vehicle.status)}>
                        {vehicle.status}
                      </Badge>
                    </div>
                    <div className="price">
                      <span className="amount">LKR {vehicle.dailyRate.toLocaleString()}</span>
                      <span className="period">/day</span>
                    </div>
                    {vehicle.features && vehicle.features.length > 0 && (
                      <div className="features">
                        {vehicle.features.slice(0, 3).map((feature, idx) => (
                          <Badge key={idx} variant="outline">{feature}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter>
                  <Link to={`/vehicles/${vehicle._id}`} className="full-width">
                    <Button className="w-full">View Details</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
