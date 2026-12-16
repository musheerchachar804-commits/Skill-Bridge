import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, CheckCircle, ArrowRight, Briefcase } from 'lucide-react';
import RatingStars from '../ui/RatingStars';

const FreelancerCard = ({ profile }) => {
  if (!profile) return null;

  const user = profile.user || {};
  const city = profile.location?.city || user.location?.city || 'Remote';
  const country = profile.location?.country || user.location?.country || 'Available';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1">
      <div>
        {/* Top header: Avatar + Rate */}
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-100 shadow-sm"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 text-white font-bold text-xl flex items-center justify-center uppercase shadow-sm">
                {user.name?.charAt(0) || 'F'}
              </div>
            )}
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-teal-500 border-2 border-white rounded-full" title="Available for projects" />
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-400 block font-medium">Hourly Rate</span>
            <span className="text-xl font-bold text-slate-900">${profile.hourlyRate || 40}</span>
            <span className="text-xs text-slate-500">/hr</span>
          </div>
        </div>

        {/* Name and Title */}
        <div className="mb-3">
          <div className="flex items-center space-x-1.5">
            <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              {user.name}
            </h4>
            <CheckCircle className="w-4 h-4 text-blue-600" title="Verified Professional" />
          </div>
          <p className="text-xs font-medium text-teal-600 mt-0.5">{profile.title}</p>
        </div>

        {/* Location & Rating */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{city}, {country}</span>
          </div>
          <RatingStars rating={profile.rating || 5.0} reviewsCount={profile.reviewsCount || 0} />
        </div>

        {/* Overview Snippet */}
        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
          {profile.overview || user.bio || 'Experienced provider offering high-grade work on SkillBridge.'}
        </p>

        {/* Skills Chips */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {(profile.skills || []).slice(0, 4).map((skill, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[11px] font-medium rounded-md"
            >
              {skill}
            </span>
          ))}
          {(profile.skills || []).length > 4 && (
            <span className="px-2 py-1 bg-slate-50 text-slate-400 text-[10px] font-medium rounded-md">
              +{profile.skills.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500 flex items-center space-x-1">
          <Briefcase className="w-3.5 h-3.5 text-teal-600" />
          <span>{profile.completedProjectsCount || 0} completed</span>
        </span>

        <Link
          to={`/freelancers/${profile._id}`}
          className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:text-blue-700 group/btn"
        >
          <span>View Profile</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export default FreelancerCard;
