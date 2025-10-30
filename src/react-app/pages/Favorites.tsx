import { useState, useEffect } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate, Link } from 'react-router';
import Navbar from '@/react-app/components/Navbar';
import PropertyCard from '@/react-app/components/PropertyCard';
import { Property } from '@/shared/types';
import { Heart, Search } from 'lucide-react';

export default function FavoritesPage() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      fetchFavorites();
    }
  }, [user, isPending, navigate]);

  const fetchFavorites = async () => {
    try {
      const response = await fetch('/api/favorites');
      if (response.ok) {
        const data = await response.json();
        setFavorites(data);
        setFavoriteIds(data.map((property: Property) => property.id));
      }
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (propertyId: number) => {
    try {
      const isFavorite = favoriteIds.includes(propertyId);
      const method = isFavorite ? 'DELETE' : 'POST';
      const response = await fetch(`/api/favorites/${propertyId}`, { method });
      
      if (response.ok) {
        if (isFavorite) {
          // Remove from favorites
          setFavorites(prev => prev.filter(property => property.id !== propertyId));
          setFavoriteIds(prev => prev.filter(id => id !== propertyId));
        } else {
          // This shouldn't happen in this context, but handle it just in case
          setFavoriteIds(prev => [...prev, propertyId]);
        }
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-6 w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-lg">
                  <div className="h-48 bg-gray-200 rounded-t-xl"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4 w-2/3"></div>
                    <div className="h-3 bg-gray-200 rounded mb-2 w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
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

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Favorites</h1>
          <p className="text-gray-600">Properties you've saved for later</p>
        </div>

        {favorites.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="h-10 w-10 text-red-500" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">
              No favorites yet
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Start exploring amazing properties and save your favorites for easy access later. 
              Click the heart icon on any property to add it to your favorites.
            </p>
            <Link
              to="/search"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-semibold inline-flex items-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <Search className="h-5 w-5 mr-2" />
              Explore Properties
            </Link>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {favorites.length} Saved Propert{favorites.length === 1 ? 'y' : 'ies'}
              </h2>
              <Link
                to="/search"
                className="text-blue-600 hover:text-blue-700 font-medium flex items-center"
              >
                <Search className="h-4 w-4 mr-1" />
                Find More
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={true}
                />
              ))}
            </div>

            <div className="mt-12 text-center">
              <div className="bg-blue-50 rounded-xl p-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Ready to book?
                </h3>
                <p className="text-gray-600 mb-4">
                  Turn your favorite properties into unforgettable memories
                </p>
                <Link
                  to="/search"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Continue Exploring
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
