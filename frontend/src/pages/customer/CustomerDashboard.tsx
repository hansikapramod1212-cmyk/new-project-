import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const CustomerDashboard: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">My Dashboard</h1>
        <div className="space-x-2">
          <Link to="/vehicles">
            <Button variant="outline">Browse Vehicles</Button>
          </Link>
          <Link to="/bookings">
            <Button>My Bookings</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">You have no upcoming bookings yet.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Rentals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No active rentals.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Update your profile and preferences.</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row gap-3">
            <Link to="/vehicles">
              <Button className="w-full md:w-auto">Find Vehicles</Button>
            </Link>
            <Link to="/bookings">
              <Button variant="outline" className="w-full md:w-auto">Manage Bookings</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerDashboard;
