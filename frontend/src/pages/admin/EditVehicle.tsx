import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, AlertCircle, CheckCircle, X } from 'lucide-react';
import { vehicleService } from '@/services/vehicles';
import { API_ORIGIN } from '@/services/api';

const EditVehicle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    plateNumber: '',
    make: '',
    model: '',
    type: 'sedan',
    year: new Date().getFullYear(),
    color: '',
    transmission: 'automatic',
    fuelType: 'petrol',
    dailyRate: '',
    hourlyRate: '',
    seatingCapacity: 5,
    mileage: '',
    status: 'available',
    features: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    if (id) {
      fetchVehicle();
    }
  }, [id]);

  const fetchVehicle = async () => {
    try {
      setLoading(true);
      const response = await vehicleService.getVehicleById(id!);
      // Backend returns { success: true, data: vehicle }
      if (response && response.success && response.data) {
        const vehicle = response.data;
        setFormData({
          plateNumber: vehicle.plateNumber || '',
          make: vehicle.make || '',
          model: vehicle.model || '',
          type: vehicle.type || 'sedan',
          year: vehicle.year || new Date().getFullYear(),
          color: vehicle.color || '',
          transmission: vehicle.transmission || 'automatic',
          fuelType: vehicle.fuelType || 'petrol',
          dailyRate: vehicle.dailyRate != null ? vehicle.dailyRate.toString() : '',
          hourlyRate: vehicle.hourlyRate != null ? vehicle.hourlyRate.toString() : '',
          seatingCapacity: vehicle.seatingCapacity != null ? vehicle.seatingCapacity : 5,
          mileage: vehicle.mileage != null ? vehicle.mileage.toString() : '',
          status: vehicle.status || 'available',
          features: Array.isArray(vehicle.features) ? vehicle.features.join(', ') : (vehicle.features || ''),
          location: vehicle.location || '',
          description: vehicle.description || ''
        });
        setExistingImages(vehicle.images || []);
      } else if (response && response.data) {
        // Fallback if backend doesn't wrap in success
        const vehicle = response.data;
        setFormData({
          plateNumber: vehicle.plateNumber || '',
          make: vehicle.make || '',
          model: vehicle.model || '',
          type: vehicle.type || 'sedan',
          year: vehicle.year || new Date().getFullYear(),
          color: vehicle.color || '',
          transmission: vehicle.transmission || 'automatic',
          fuelType: vehicle.fuelType || 'petrol',
          dailyRate: vehicle.dailyRate != null ? vehicle.dailyRate.toString() : '',
          hourlyRate: vehicle.hourlyRate != null ? vehicle.hourlyRate.toString() : '',
          seatingCapacity: vehicle.seatingCapacity != null ? vehicle.seatingCapacity : 5,
          mileage: vehicle.mileage != null ? vehicle.mileage.toString() : '',
          status: vehicle.status || 'available',
          features: Array.isArray(vehicle.features) ? vehicle.features.join(', ') : (vehicle.features || ''),
          location: vehicle.location || '',
          description: vehicle.description || ''
        });
        setExistingImages(vehicle.images || []);
      } else {
        setError(response?.error || 'Vehicle not found');
      }
    } catch (err: any) {
      console.error('Fetch vehicle error:', err);
      setError(err?.message || 'Failed to load vehicle');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    
    // Validate file types
    const validFiles = fileArray.filter(file => {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      return validTypes.includes(file.type);
    });

    if (validFiles.length !== fileArray.length) {
      setError('Only JPEG, PNG, and WebP images are allowed');
      return;
    }

    // Limit to 5 images total (existing + new)
    const totalImages = existingImages.length + selectedImages.length + validFiles.length;
    if (totalImages > 5) {
      setError('Maximum 5 images allowed in total');
      return;
    }

    setSelectedImages([...selectedImages, ...validFiles]);

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    setError('');
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      // Create FormData for multipart/form-data submission
      const formDataToSend = new FormData();
      
      // Append vehicle data
      formDataToSend.append('plateNumber', formData.plateNumber);
      formDataToSend.append('make', formData.make);
      formDataToSend.append('model', formData.model);
      formDataToSend.append('type', formData.type);
      formDataToSend.append('year', formData.year.toString());
      formDataToSend.append('color', formData.color);
      formDataToSend.append('transmission', formData.transmission);
      formDataToSend.append('fuelType', formData.fuelType);
      formDataToSend.append('dailyRate', formData.dailyRate);
      formDataToSend.append('hourlyRate', formData.hourlyRate);
      formDataToSend.append('seatingCapacity', formData.seatingCapacity.toString());
      formDataToSend.append('mileage', formData.mileage);
      formDataToSend.append('status', formData.status);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('description', formData.description);
      
      // Append features as JSON array
      const features = formData.features.split(',').map(f => f.trim()).filter(f => f);
      formDataToSend.append('features', JSON.stringify(features));

      // Append existing images
      formDataToSend.append('existingImages', JSON.stringify(existingImages));

      // Append new images
      selectedImages.forEach((image) => {
        formDataToSend.append('images', image);
      });

      const response = await vehicleService.updateVehicle(id!, formDataToSend);

      if (response && response.success && response.data) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/admin/vehicles');
        }, 2000);
      } else {
        setError(response?.error || response?.message || 'Failed to update vehicle');
      }
    } catch (err: any) {
      console.error('Update vehicle error:', err);
      setError(err?.message || 'Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Button variant="ghost" onClick={() => navigate('/admin/vehicles')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Vehicles
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Vehicle</CardTitle>
        </CardHeader>
        <CardContent>
          {success ? (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Vehicle updated successfully! Redirecting...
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="plateNumber">Plate Number *</Label>
                  <Input
                    id="plateNumber"
                    value={formData.plateNumber}
                    onChange={(e) => handleChange('plateNumber', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="make">Make *</Label>
                  <Input
                    id="make"
                    value={formData.make}
                    onChange={(e) => handleChange('make', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="model">Model *</Label>
                  <Input
                    id="model"
                    value={formData.model}
                    onChange={(e) => handleChange('model', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="year">Year *</Label>
                  <Input
                    id="year"
                    type="number"
                    value={formData.year}
                    onChange={(e) => handleChange('year', parseInt(e.target.value))}
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="type">Vehicle Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sedan">Sedan</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="truck">Truck</SelectItem>
                      <SelectItem value="van">Van</SelectItem>
                      <SelectItem value="electric">Electric</SelectItem>
                      <SelectItem value="luxury">Luxury</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="color">Color *</Label>
                  <Input
                    id="color"
                    value={formData.color}
                    onChange={(e) => handleChange('color', e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="transmission">Transmission *</Label>
                  <Select value={formData.transmission} onValueChange={(value) => handleChange('transmission', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="automatic">Automatic</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="fuelType">Fuel Type *</Label>
                  <Select value={formData.fuelType} onValueChange={(value) => handleChange('fuelType', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="petrol">Petrol</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="electric">Electric</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="dailyRate">Daily Rate (LKR) *</Label>
                  <Input
                    id="dailyRate"
                    type="number"
                    value={formData.dailyRate}
                    onChange={(e) => handleChange('dailyRate', e.target.value)}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="hourlyRate">Hourly Rate (LKR) *</Label>
                  <Input
                    id="hourlyRate"
                    type="number"
                    value={formData.hourlyRate}
                    onChange={(e) => handleChange('hourlyRate', e.target.value)}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="seatingCapacity">Seating Capacity *</Label>
                  <Input
                    id="seatingCapacity"
                    type="number"
                    value={formData.seatingCapacity}
                    onChange={(e) => handleChange('seatingCapacity', parseInt(e.target.value))}
                    min="1"
                    max="50"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="mileage">Mileage (km) *</Label>
                  <Input
                    id="mileage"
                    type="number"
                    value={formData.mileage}
                    onChange={(e) => handleChange('mileage', e.target.value)}
                    min="0"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="status">Status *</Label>
                  <Select value={formData.status} onValueChange={(value) => handleChange('status', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="rented">Rented</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="out-of-service">Out of Service</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="features">Features (comma-separated)</Label>
                <Input
                  id="features"
                  value={formData.features}
                  onChange={(e) => handleChange('features', e.target.value)}
                  placeholder="e.g., Bluetooth, Backup Camera, GPS"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  rows={4}
                />
              </div>

              {/* Image Management Section */}
              <div className="space-y-4">
                <div>
                  <Label>Vehicle Images (Max 5 total)</Label>
                  
                  {/* Existing Images */}
                  {existingImages.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-muted-foreground mb-2">Current Images:</p>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {existingImages.map((image, index) => (
                          <div key={`existing-${index}`} className="relative group">
                            <img
                              src={`${API_ORIGIN}${image}`}
                              alt={`Existing ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
                            />
                            <button
                              type="button"
                              onClick={() => removeExistingImage(index)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* New Image Upload */}
                  {(existingImages.length + selectedImages.length) < 5 && (
                    <div className="mt-4">
                      <Input
                        id="images"
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        onChange={handleImageChange}
                        className="cursor-pointer"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        Add new images (JPEG, PNG, WebP). Max 5 images total, 5MB each.
                      </p>
                    </div>
                  )}

                  {/* New Image Previews */}
                  {imagePreviews.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-muted-foreground mb-2">New Images:</p>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {imagePreviews.map((preview, index) => (
                          <div key={`new-${index}`} className="relative group">
                            <img
                              src={preview}
                              alt={`New ${index + 1}`}
                              className="w-full h-32 object-cover rounded-lg border-2 border-green-200"
                            />
                            <button
                              type="button"
                              onClick={() => removeNewImage(index)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={saving} className="flex-1">
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/admin/vehicles')}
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

export default EditVehicle;
