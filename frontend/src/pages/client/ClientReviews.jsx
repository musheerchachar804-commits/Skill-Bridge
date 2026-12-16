import React, { useState, useEffect } from 'react';
import { Star, CornerDownRight } from 'lucide-react';
import api from '../../services/api';
import RatingStars from '../../components/ui/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const ClientReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.get('/reviews/my-reviews');
        if (res.data.success) {
          setReviews(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  if (loading) return <LoadingSpinner text="Loading your submitted reviews..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Reviews</h2>
        <p className="text-xs text-slate-500 mt-1">
          Ratings and testimonials you submitted for completed freelancer contracts.
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews submitted yet"
          description="Once you complete projects and submit reviews for freelancers, they will appear here."
          actionText="View Completed Projects"
          actionLink="/client/projects/completed"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {rev.project?.title || rev.service?.title || 'Completed Project'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Freelancer:{' '}
                    <span className="font-semibold text-slate-800">{rev.freelancer?.name}</span>
                  </p>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <RatingStars rating={rev.rating} />
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg">
                    {rev.rating}.0
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
                "{rev.comment}"
              </div>

              {rev.response && (
                <div className="p-3.5 bg-teal-50/50 border-l-2 border-teal-500 rounded-r-xl text-xs space-y-1">
                  <span className="font-bold text-teal-800 flex items-center space-x-1">
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>Freelancer Response:</span>
                  </span>
                  <p className="text-slate-600">{rev.response}</p>
                </div>
              )}

              <div className="text-[10px] text-slate-400">
                Submitted on {new Date(rev.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClientReviews;
