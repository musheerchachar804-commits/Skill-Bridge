import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Star,
  FileText,
  ExternalLink,
  MessageSquare,
  Award,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import RatingStars from '../../components/ui/RatingStars';

const ClientCompletedProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [confirmingId, setConfirmingId] = useState(null);

  const fetchCompleted = async () => {
    try {
      const res = await api.get('/projects/client?status=completed');
      if (res.data.success) {
        setProjects(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCompletion = async (projectId) => {
    setConfirmingId(projectId);
    try {
      const res = await api.put(`/projects/${projectId}/confirm-completion`);
      if (res.data.success) {
        fetchCompleted();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setConfirmingId(null);
    }
  };

  useEffect(() => {
    fetchCompleted();
  }, []);

  const handleOpenReview = (project) => {
    setSelectedProject(project);
    setRating(5);
    setComment('');
    setReviewError('');
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setReviewError('Please provide a review comment describing your experience.');
      return;
    }

    setSubmittingReview(true);
    setReviewError('');

    try {
      const res = await api.post('/reviews', {
        projectId: selectedProject._id,
        rating,
        comment: comment.trim()
      });

      if (res.data.success) {
        setReviewSuccess(true);
        setTimeout(() => {
          setReviewModalOpen(false);
          setReviewSuccess(false);
          fetchCompleted();
        }, 1500);
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading completed projects..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Completed Projects</h2>
        <p className="text-xs text-slate-500 mt-1">
          Review delivered work, inspect historical project deliverables, and provide ratings.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed projects yet"
          description="Projects will appear here once finalized and confirmed by you."
          actionText="View Active Projects"
          actionLink="/client/projects/active"
        />
      ) : (
        <div className="space-y-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                      Completed & Delivered
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Completed: {new Date(proj.completedAt || proj.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{proj.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Paid Amount</span>
                  <span className="text-xl font-extrabold text-slate-900">${proj.budget}</span>
                </div>
              </div>

              {/* Freelancer Info */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div className="flex items-center space-x-3">
                  {proj.freelancer?.avatar ? (
                    <img src={proj.freelancer.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center uppercase">
                      {proj.freelancer?.name?.charAt(0) || 'F'}
                    </div>
                  )}
                  <div>
                    <span className="font-bold text-slate-900 block">{proj.freelancer?.name}</span>
                    <span className="text-slate-400">{proj.freelancer?.email}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!proj.completionConfirmedByClient && (
                    <button
                      onClick={() => handleConfirmCompletion(proj._id)}
                      disabled={confirmingId === proj._id}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5 disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{confirmingId === proj._id ? 'Confirming...' : 'Confirm Delivery'}</span>
                    </button>
                  )}

                  {proj.isReviewed ? (
                    <span className="inline-flex items-center space-x-1 px-3 py-1 bg-amber-50 text-amber-700 font-bold rounded-lg border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>Reviewed</span>
                    </span>
                  ) : proj.completionConfirmedByClient ? (
                    <button
                      onClick={() => handleOpenReview(proj)}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
                    >
                      <Star className="w-4 h-4" />
                      <span>Leave a Rating &amp; Review</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Deliverables section */}
              {proj.deliverables && proj.deliverables.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-700">Project Deliverables:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {proj.deliverables.map((deliv, idx) => (
                      <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                          <span className="font-semibold text-slate-800 truncate">{deliv.title}</span>
                        </div>
                        {deliv.fileUrl && (
                          <a
                            href={deliv.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center space-x-1 shrink-0 ml-2"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Rate & Review Completed Project"
      >
        {reviewSuccess ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">Review Submitted!</h4>
            <p className="text-xs text-slate-500">
              Thank you for providing verified feedback for {selectedProject?.freelancer?.name}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <span className="font-bold text-slate-900 block">{selectedProject?.title}</span>
              <span className="text-slate-500">Freelancer: {selectedProject?.freelancer?.name}</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Your Rating (1 to 5 Stars)
              </label>
              <div className="flex items-center space-x-2">
                <RatingStars
                  rating={rating}
                  interactive={true}
                  onRatingChange={(newVal) => setRating(newVal)}
                  size="w-7 h-7"
                />
                <span className="text-sm font-bold text-amber-500 ml-2">{rating} / 5</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Your Review Feedback
              </label>
              <textarea
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe communication quality, technical skill, responsiveness, and delivery..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            {reviewError && (
              <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{reviewError}</p>
            )}

            <div className="pt-2 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg shadow-xs"
              >
                {submittingReview ? 'Submitting...' : 'Post Verified Review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ClientCompletedProjects;
