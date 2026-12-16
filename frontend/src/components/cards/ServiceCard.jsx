import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Star, MapPin } from 'lucide-react';
import RatingStars from '../ui/RatingStars';

const ServiceCard = ({ service }) => {
  if (!service) return null;

  const fallbackImage = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80';
  const displayImage = service.coverImage || (service.images && service.images[0]) || fallbackImage;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group hover:-translate-y-1">
      {/* Cover Image */}
      <Link to={`/services/${service._id}`} className="relative block h-48 overflow-hidden bg-slate-100">
        <img
          src={displayImage}
          alt={service.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = fallbackImage; }}
        />
        {service.category && (
          <span className="absolute top-3 left-3 bg-[#142B4A]/90 backdrop-blur-xs text-white text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-xs">
            {service.category.name}
          </span>
        )}
        {service.location?.city && (
          <span className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded flex items-center space-x-1">
            <MapPin className="w-3 h-3 text-teal-400" />
            <span>{service.location.city}</span>
          </span>
        )}
      </Link>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Freelancer info */}
          <div className="flex items-center space-x-2.5 mb-3">
            {service.freelancer?.avatar ? (
              <img
                src={service.freelancer.avatar}
                alt={service.freelancer.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center uppercase">
                {service.freelancer?.name?.charAt(0) || 'F'}
              </div>
            )}
            <span className="text-xs font-semibold text-slate-800 hover:text-blue-600 transition-colors">
              {service.freelancer?.name || 'Freelancer'}
            </span>
          </div>

          {/* Title */}
          <Link
            to={`/services/${service._id}`}
            className="block text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug mb-2"
          >
            {service.title}
          </Link>

          {/* Rating */}
          <div className="flex items-center space-x-1 mb-3">
            <RatingStars rating={service.rating || 5.0} reviewsCount={service.reviewsCount || 0} />
          </div>

          {/* Tags */}
          {service.tags && service.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {service.tags.slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer info: Delivery + Price */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center text-slate-500 space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{service.pricing?.basic?.deliveryDays || 3} days delivery</span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block uppercase font-medium">Starting at</span>
            <span className="text-base font-bold text-slate-900 text-teal-600">
              ${service.startingPrice || service.pricing?.basic?.price || 25}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
