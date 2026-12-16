import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code,
  Palette,
  Smartphone,
  Megaphone,
  FileText,
  Wrench,
  Zap,
  Camera,
  Layers,
  ArrowRight
} from 'lucide-react';

const iconMap = {
  Code,
  Palette,
  Smartphone,
  Megaphone,
  FileText,
  Wrench,
  Zap,
  Camera,
  Layers
};

const CategoryCard = ({ category }) => {
  if (!category) return null;
  const IconComponent = iconMap[category.icon] || Layers;

  return (
    <Link
      to={`/services?category=${category._id}`}
      className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-lg transition-all duration-300 flex items-center space-x-4 group hover:-translate-y-1 hover:border-blue-300"
    >
      <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
        <IconComponent className="w-6 h-6" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
          {category.name}
        </h4>
        <p className="text-xs text-slate-500 mt-0.5">
          {category.serviceCount !== undefined ? `${category.serviceCount} services` : 'Explore skills'}
        </p>
      </div>

      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
    </Link>
  );
};

export default CategoryCard;
