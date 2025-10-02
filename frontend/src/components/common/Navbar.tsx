import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Car, Menu, User, LogOut, MessageSquare } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ConnectionStatus } from '@/components/common/ConnectionStatus';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user?.role) return '/';
    return user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard';
  };

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Car className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Vehicle Rental
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isAuthenticated && user?.role === 'admin' ? (
              // Admin Navigation
              <>
                <Link to="/admin/bookings" className="text-gray-700 hover:text-indigo-600 transition-colors">
                  Manage Bookings
                </Link>
                <Link to="/admin/vehicles" className="text-gray-700 hover:text-indigo-600 transition-colors">
                  Manage Vehicles
                </Link>
                <Link to="/admin/complaints" className="text-gray-700 hover:text-indigo-600 transition-colors">
                  Complaints
                </Link>
                <Link to="/admin/refunds" className="text-gray-700 hover:text-indigo-600 transition-colors">
                  Refunds
                </Link>
              </>
            ) : (
              // Customer Navigation
              <>
                <Link to="/vehicles" className="text-gray-700 hover:text-indigo-600 transition-colors">
                  Browse Vehicles
                </Link>
                {isAuthenticated && (
                  <>
                    <Link to="/bookings" className="text-gray-700 hover:text-indigo-600 transition-colors">
                      My Bookings
                    </Link>
                    <Link to="/customer/complaints" className="text-gray-700 hover:text-indigo-600 transition-colors">
                      My Complaints
                    </Link>
                  </>
                )}
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {import.meta.env.DEV && <ConnectionStatus />}
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.avatar} alt={user?.name} />
                        <AvatarFallback>
                          {user?.name?.charAt(0) || <User className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium hidden md:block">{user?.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-1.5 text-sm font-semibold">
                      {user?.email}
                    </div>
                    <div className="px-2 py-1 text-xs text-gray-500">
                      {user?.role === 'admin' ? 'Administrator' : 'Customer'}
                    </div>
                    <DropdownMenuItem asChild>
                      <Link to={getDashboardPath()} className="flex items-center">
                        <User className="mr-2 h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === 'admin' ? (
                      <DropdownMenuItem asChild>
                        <Link to="/admin/bookings" className="flex items-center">
                          <Car className="mr-2 h-4 w-4" />
                          Manage Bookings
                        </Link>
                      </DropdownMenuItem>
                    ) : (
                      <>
                        <DropdownMenuItem asChild>
                          <Link to="/bookings" className="flex items-center">
                            <Car className="mr-2 h-4 w-4" />
                            My Bookings
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/customer/complaints" className="flex items-center">
                            <MessageSquare className="mr-2 h-4 w-4" />
                            My Complaints
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuItem onClick={handleLogout} className="flex items-center">
                      <LogOut className="mr-2 h-4 w-4" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="ghost" asChild>
                  <Link to="/auth/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link to="/auth/register">Sign Up</Link>
                </Button>
              </div>
            )}
            
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
