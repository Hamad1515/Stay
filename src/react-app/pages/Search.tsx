import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import Navbar from '@/react-app/components/Navbar';
import SearchBar from '@/react-app/components/SearchBar';
import PropertyCard from '@/react-app/components/PropertyCard';
import { Property } from '@/shared/types';
import { Filter, SlidersHorizontal } from 'lucide-react';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [propertyType, setPropertyType] = useState(searchParams.get('property_type') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'newest');

  useEffect(() => {
    searchProperties();
    if (user) {
      fetchFavorites();
    }
  }, [searchParams, user]);

  const searchProperties = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/properties?${searchParams.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setProperties(data);
      }
    } catch (error) {
      console.error('Failed to search properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await fetch('/api/favorites');
      if (response.ok) {
        const favoriteProperties = await response.json();
        setFavorites(favoriteProperties.map((p: Property) => p.id));
      }
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    }
  };

  const handleSearch = (filters: { city: string; checkIn: string; checkOut: string; guests: number }) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (filters.city) newParams.set('city', filters.city);
    else newParams.delete('city');
    
    if (filters.checkIn) newParams.set('check_in', filters.checkIn);
    else newParams.delete('check_in');
    
    if (filters.checkOut) newParams.set('check_out', filters.checkOut);
    else newParams.delete('check_out');
    
    if (filters.guests > 1) newParams.set('guests', filters.guests.toString());
    else newParams.delete('guests');

    setSearchParams(newParams);
  };

  const applyFilters = () => {
    const newParams = new URLSearchParams(searchParams);
    
    if (propertyType) newParams.set('property_type', propertyType);
    else newParams.delete('property_type');
    
    if (minPrice) newParams.set('min_price', minPrice);
    else newParams.delete('min_price');
    
    if (maxPrice) newParams.set('max_price', maxPrice);
    else newParams.delete('max_price');
    
    if (sortBy) newParams.set('sort_by', sortBy);
    else newParams.delete('sort_by');

    setSearchParams(newParams);
    setShowFilters(false);
  };

  const clearFilters = () => {
    const newParams = new URLSearchParams();
    // Keep search parameters
    if (searchParams.get('city')) newParams.set('city', searchParams.get('city')!);
    if (searchParams.get('check_in')) newParams.set('check_in', searchParams.get('check_in')!);
    if (searchParams.get('check_out')) newParams.set('check_out', searchParams.get('check_out')!);
    if (searchParams.get('guests')) newParams.set('guests', searchParams.get('guests')!);
    
    setPropertyType('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setSearchParams(newParams);
    setShowFilters(false);
  };

  const toggleFavorite = async (propertyId: number) => {
    if (!user) return;

    try {
      const isFavorite = favorites.includes(propertyId);
      const method = isFavorite ? 'DELETE' : 'POST';
      const response = await fetch(`/api/favorites/${propertyId}`, { method });
      
      if (response.ok) {
        if (isFavorite) {
          setFavorites(prev => prev.filter(id => id !== propertyId));
        } else {
          setFavorites(prev => [...prev, propertyId]);
        }
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const propertyTypes = [
    { value: '', label: 'All Types' },
    { value: 'chalet', label: 'Chalets' },
    { value: 'camp', label: 'Camps' },
    { value: 'farm', label: 'Farms' },
    { value: 'rest_house', label: 'Rest Houses' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <SearchBar onSearch={handleSearch} />
        </div>

        {/* Filters and Results */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                >
                  <SlidersHorizontal className="h-5 w-5" />
                </button>
              </div>

              <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {/* Property Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Property Type
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {propertyTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range (per night)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <button
                    onClick={applyFilters}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Apply Filters
                  </button>
                  <button
                    onClick={clearFilters}
                    className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {loading ? 'Searching...' : `${properties.length} Properties Found`}
              </h2>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-shadow"
              >
                <Filter className="h-5 w-5" />
                <span>Filters</span>
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl shadow-lg animate-pulse">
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
            ) : properties.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Filter className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No properties found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your search criteria or filters
                </p>
                <button
                  onClick={clearFilters}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onToggleFavorite={user ? toggleFavorite : undefined}
                    isFavorite={favorites.includes(property.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
