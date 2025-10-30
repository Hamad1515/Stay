import { Link } from 'react-router';
import { MapPin, Star, Users, Heart } from 'lucide-react';
import { Property } from '@/shared/types';
import { useState } from 'react';

interface PropertyCardProps {
  property: Property;
  onToggleFavorite?: (propertyId: number) => void;
  isFavorite?: boolean;
}

export default function PropertyCard({ property, onToggleFavorite, isFavorite = false }: PropertyCardProps) {
  const [imageError, setImageError] = useState(false);

  const images = property.images ? JSON.parse(property.images) : [];
  const amenities = property.amenities ? JSON.parse(property.amenities) : [];
  const mainImage = images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=300&fit=crop';

  const propertyTypeLabels = {
    chalet: 'Chalet',
    camp: 'Camp',
    farm: 'Farm',
    rest_house: 'Rest House',
    sports_field: 'Sports Field'
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(property.id);
    }
  };

  return (
    <Link to={`/property/${property.id}`} className="group block">
      <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
        {/* Image */}
        <div className="relative h-48 md:h-56 overflow-hidden">
          <img
            src={imageError ? 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=300&fit=crop' : mainImage}
            alt={property.name}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Property Type Badge */}
          <div className="absolute top-3 left-3">
            <span className="bg-white/90 backdrop-blur-sm text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
              {propertyTypeLabels[property.property_type]}
            </span>
          </div>

          {/* Favorite Button */}
          {onToggleFavorite && (
            <button
              onClick={handleFavoriteClick}
              className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
            >
              <Heart 
                className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} 
              />
            </button>
          )}

          {/* Instant Booking Badge */}
          {property.instant_booking && (
            <div className="absolute bottom-3 left-3">
              <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                Instant Book
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
              {property.name}
            </h3>
            <div className="flex items-center space-x-1 ml-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium text-gray-700">4.8</span>
            </div>
          </div>

          <div className="flex items-center text-gray-500 mb-3">
            <MapPin className="h-4 w-4 mr-1" />
            <span className="text-sm">{property.city}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                <span>{property.max_guests} guests</span>
              </div>
              {property.bedrooms > 0 && (
                <span>{property.bedrooms} bed{property.bedrooms > 1 ? 's' : ''}</span>
              )}
            </div>
          </div>

          {/* Amenities */}
          {amenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {amenities.slice(0, 3).map((amenity: string, index: number) => (
                <span
                  key={index}
                  className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                >
                  {amenity}
                </span>
              ))}
              {amenities.length > 3 && (
                <span className="text-gray-500 text-xs">+{amenities.length - 3} more</span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xl font-bold text-gray-900">
                  ${property.price_per_night}
                </span>
                <span className="text-gray-500 ml-1">/ night</span>
              </div>
              <span className="text-sm text-blue-600 font-medium">View Details</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
