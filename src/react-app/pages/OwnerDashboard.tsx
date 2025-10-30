import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { 
  Plus, 
  Home, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  Eye,
  Edit
} from 'lucide-react';
import Navbar from '@/react-app/components/Navbar';

interface Property {
  id: number;
  name: string;
  property_type: string;
  city: string;
  price_per_night: number;
  is_active: boolean;
}

interface Booking {
  id: number;
  property_name: string;
  check_in_date: string;
  check_out_date: string;
  guests: number;
  total_price: number;
  status: string;
}

interface Earnings {
  id: number;
  amount: number;
  net_amount: number;
  commission_amount: number;
  payment_date: string;
  status: string;
}

export default function OwnerDashboardPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [, setEarnings] = useState<Earnings[]>([]);
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeBookings: 0,
    totalEarnings: 0,
    monthlyEarnings: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [propertiesRes, bookingsRes, earningsRes] = await Promise.all([
        fetch('/api/owner/properties', { credentials: 'include' }),
        fetch('/api/owner/bookings', { credentials: 'include' }),
        fetch('/api/owner/earnings', { credentials: 'include' })
      ]);

      const [propertiesData, bookingsData, earningsData] = await Promise.all([
        propertiesRes.json(),
        bookingsRes.json(),
        earningsRes.json()
      ]);

      setProperties(propertiesData);
      setBookings(bookingsData);
      setEarnings(earningsData);

      // Calculate stats
      const totalEarnings = earningsData.reduce((sum: number, earning: Earnings) => sum + earning.net_amount, 0);
      const currentMonth = new Date().getMonth();
      const monthlyEarnings = earningsData
        .filter((earning: Earnings) => new Date(earning.payment_date).getMonth() === currentMonth)
        .reduce((sum: number, earning: Earnings) => sum + earning.net_amount, 0);

      setStats({
        totalProperties: propertiesData.length,
        activeBookings: bookingsData.filter((booking: Booking) => booking.status === 'confirmed').length,
        totalEarnings,
        monthlyEarnings
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-black">Owner Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage your properties and track your performance</p>
          </div>
          <Link
            to="/owner/add-property"
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>Add Property</span>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Properties</p>
                <p className="text-2xl font-bold text-black">{stats.totalProperties}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Home className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Bookings</p>
                <p className="text-2xl font-bold text-black">{stats.activeBookings}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Monthly Earnings</p>
                <p className="text-2xl font-bold text-black">{stats.monthlyEarnings.toLocaleString()} SAR</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Earnings</p>
                <p className="text-2xl font-bold text-black">{stats.totalEarnings.toLocaleString()} SAR</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Properties */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-black">Your Properties</h2>
              <Link to="/owner/properties" className="text-blue-600 hover:text-blue-700 font-medium">
                View All
              </Link>
            </div>
            
            <div className="space-y-4">
              {properties.slice(0, 3).map((property) => (
                <div key={property.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <h3 className="font-semibold text-black">{property.name}</h3>
                    <p className="text-sm text-gray-600">{property.city} • {property.property_type}</p>
                    <p className="text-sm font-medium text-black">{property.price_per_night} SAR/night</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      property.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {property.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-black">Recent Bookings</h2>
              <Link to="/owner/bookings" className="text-blue-600 hover:text-blue-700 font-medium">
                View All
              </Link>
            </div>
            
            <div className="space-y-4">
              {bookings.slice(0, 3).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <h3 className="font-semibold text-black">{booking.property_name}</h3>
                    <p className="text-sm text-gray-600">
                      {new Date(booking.check_in_date).toLocaleDateString()} - {new Date(booking.check_out_date).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">{booking.guests} guests</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-black">{booking.total_price} SAR</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
