import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import './Home.css';

export default function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to Vehicle Rental System</h1>
          <p className="hero-description">
            Find the perfect vehicle for your journey. Choose from our wide selection of cars, SUVs, trucks, and more.
          </p>
          <div className="hero-actions">
            <Link to="/vehicles">
              <Button size="lg" className="cta-button">
                Browse Vehicles
              </Button>
            </Link>
            <Link to="/auth/login">
              <Button size="lg" variant="outline" className="sign-in-button">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-title">Why Choose Us</h2>
        <div className="features-grid">
          <Card>
            <CardHeader>
              <CardTitle>🚗 Wide Selection</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Choose from a diverse fleet of well-maintained vehicles to suit your needs and budget.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>💰 Best Prices</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Competitive daily and hourly rates with transparent pricing and no hidden fees.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🔒 Secure Booking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Easy online booking with secure payment processing and instant confirmation.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🛠️ Quality Maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                All vehicles are regularly inspected and maintained to ensure your safety and comfort.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>⭐ Customer Support</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                24/7 customer support ready to assist you with any questions or concerns.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>📱 Easy Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Manage your bookings, complaints, and refunds all in one convenient platform.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps-grid">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Browse & Select</h3>
            <p>Browse our vehicle catalog and find the perfect match for your trip.</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Book Online</h3>
            <p>Create an account, select your dates, and complete your booking securely.</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Pick Up</h3>
            <p>Arrive at our location, complete the paperwork, and drive away!</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Return</h3>
            <p>Return the vehicle at the agreed time and location. Easy as that!</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Get Started?</h2>
          <p>Sign up today and get access to exclusive deals and offers.</p>
          <Link to="/auth/register">
            <Button size="lg" className="cta-button-secondary">
              Create Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
