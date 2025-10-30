import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import Navbar from '@/react-app/components/Navbar';
import { User, Mail, Calendar, MapPin, Settings, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const { user, logout, isPending } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalSpent: 0,
    favoriteCities: [],
    joinDate: ''
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      fetchUserStats();
    }
  }, [user, isPending, navigate]);

  const fetchUserStats = async () => {
    try {
      // Fetch user bookings to calculate stats
      const bookingsResponse = await fetch('/api/bookings');
      if (bookingsResponse.ok) {
        const bookings = await bookingsResponse.json();
        const totalSpent = bookings.reduce((sum: number, booking: any) => sum + booking.total_price, 0);
        
        setStats({
          totalBookings: bookings.length,
          totalSpent,
          favoriteCities: [],
          joinDate: user?.created_at || ''
        });
      }
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="h-8 bg-gray-200 rounded mb-4 w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded mb-2 w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <img
                src={user.google_user_data.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.google_user_data.name || user.email)}&background=3b82f6&color=fff&size=128`}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-blue-100"
              />
              <div className="absolute bottom-0 right-0 bg-green-500 w-6 h-6 rounded-full border-2 border-white"></div>
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                {user.google_user_data.name || 'User'}
              </h1>
              <div className="flex items-center text-gray-600 mt-2">
                <Mail className="h-5 w-5 mr-2" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center text-gray-600 mt-1">
                <Calendar className="h-5 w-5 mr-2" />
                <span>Member since {new Date(user.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <button className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors">
                <Settings className="h-5 w-5" />
                <span>Edit Profile</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{stats.totalBookings}</h3>
            <p className="text-gray-600">Total Bookings</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-green-600">$</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">${stats.totalSpent.toFixed(0)}</h3>
            <p className="text-gray-600">Total Spent</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="bg-purple-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">5+</h3>
            <p className="text-gray-600">Cities Visited</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => navigate('/bookings')}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow text-left group"
          >
            <div className="bg-blue-50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">My Bookings</h3>
            <p className="text-gray-600 text-sm">View and manage your reservations</p>
          </button>

          <button
            onClick={() => navigate('/favorites')}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow text-left group"
          >
            <div className="bg-red-50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-red-100 transition-colors">
              <User className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Favorites</h3>
            <p className="text-gray-600 text-sm">Your saved properties</p>
          </button>

          <button
            onClick={() => navigate('/notifications')}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow text-left group"
          >
            <div className="bg-yellow-50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-yellow-100 transition-colors">
              <Settings className="h-6 w-6 text-yellow-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Notifications</h3>
            <p className="text-gray-600 text-sm">Manage your alerts</p>
          </button>

          <button
            onClick={() => navigate('/search')}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow text-left group"
          >
            <div className="bg-green-50 w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
              <MapPin className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Explore</h3>
            <p className="text-gray-600 text-sm">Discover new places</p>
          </button>
        </div>

        {/* Account Information */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="bg-gray-50 px-3 py-2 rounded-lg text-gray-900">
                {user.google_user_data.name || 'Not provided'}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="bg-gray-50 px-3 py-2 rounded-lg text-gray-900">
                {user.email}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Verified
              </label>
              <div className="bg-gray-50 px-3 py-2 rounded-lg text-gray-900">
                {user.google_user_data.email_verified ? (
                  <span className="text-green-600 font-medium">✓ Verified</span>
                ) : (
                  <span className="text-yellow-600 font-medium">⚠ Not verified</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Sign In
              </label>
              <div className="bg-gray-50 px-3 py-2 rounded-lg text-gray-900">
                {new Date(user.last_signed_in_at).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
