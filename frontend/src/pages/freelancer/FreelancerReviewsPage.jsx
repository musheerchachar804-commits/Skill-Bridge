import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, CheckCircle2, CornerDownRight, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import RatingStars from '../../components/ui/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const FreelancerReviewsPage = () => {
  const { user, freelancerProfile } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  const fetchReviews = async () => {
    try {
      if (user?._id) {
        const res = await api.get(`/reviews/freelancer/${user._id}`);
        if (res.data.success) {
          setReviews(res.data.data);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [user]);

  const handleOpenReply = (rev) => {
    setSelectedReview(rev);
    setResponseText(rev.response || '');
    setReplyModalOpen(true);
  };

  const handleSaveReply = async (e) => {
    e.preventDefault();
    setSubmittingReply(true);
    try {
      const res = await api.put(`/reviews/${selectedReview._id}/reply`, {
        response: responseText
      });
      if (res.data.success) {
        setReplyModalOpen(false);
        fetchReviews();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReply(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading client reviews..." />;

  const avgRating = freelancerProfile?.rating || 5.0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Client Ratings & Reviews
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Build your reputation by delivering quality work and responding to client testimonials.
          </p>
        </div>

        <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold flex items-center space-x-2">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>Overall Rating: {avgRating} / 5.0 ({reviews.length} reviews)</span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No client reviews yet"
          description="Deliver completed projects to receive verified star ratings and testimonials from your clients."
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {rev.client?.avatar ? (
                    <img src={rev.client.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {rev.client?.name?.charAt(0) || 'C'}
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">{rev.client?.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <RatingStars rating={rev.rating} />
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    {rev.rating}.0
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed pl-12">
                "{rev.comment}"
              </p>

              {rev.response ? (
                <div className="ml-12 p-3.5 bg-teal-50/50 border-l-2 border-teal-500 rounded-r-xl text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-teal-800">Your Response:</span>
                    <button
                      onClick={() => handleOpenReply(rev)}
                      className="text-[11px] text-blue-600 hover:underline font-semibold"
                    >
                      Edit Response
                    </button>
                  </div>
                  <p className="text-slate-600">{rev.response}</p>
                </div>
              ) : (
                <div className="ml-12 pt-1">
                  <button
                    onClick={() => handleOpenReply(rev)}
                    className="inline-flex items-center space-x-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" />
                    <span>Reply to Testimonial</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reply Modal */}
      <Modal
        isOpen={replyModalOpen}
        onClose={() => setReplyModalOpen(false)}
        title="Reply to Client Review"
      >
        <form onSubmit={handleSaveReply} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
            <span className="font-bold text-slate-900">Client: {selectedReview?.client?.name}</span>
            <p className="text-slate-600 italic">"{selectedReview?.comment}"</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Your Public Response</label>
            <textarea
              rows={3}
              required
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Thank the client for their feedback or provide clarification..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setReplyModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReply}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs"
            >
              {submittingReply ? 'Saving...' : 'Post Response'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FreelancerReviewsPage;
