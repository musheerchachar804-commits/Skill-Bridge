import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CheckCircle,
  Briefcase,
  Star,
  Send,
  MessageSquare,
  Globe,
  Award,
  ExternalLink,
  Calendar,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import RatingStars from '../../components/ui/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ServiceCard from '../../components/cards/ServiceCard';

const FreelancerDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Proposal modal state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState(250);
  const [deliveryDays, setDeliveryDays] = useState(7);
  const [requirements, setRequirements] = useState('');

  useEffect(() => {
    const fetchFreelancer = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/freelancers/${id}`);
        if (res.data.success) {
          setData(res.data.data);
          setTitle(`Project proposal for ${res.data.data.profile.user?.name || 'Freelancer'}`);
        }
      } catch (err) {
        console.error('Error fetching freelancer profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFreelancer();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <LoadingSpinner text="Loading freelancer profile..." size="lg" />
      </div>
    );
  }

  if (!data || !data.profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Profile Not Found</h2>
        <p className="text-xs text-slate-500 mt-2">The freelancer profile requested does not exist.</p>
        <Link to="/freelancers" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg">
          Back to Freelancers
        </Link>
      </div>
    );
  }

  const { profile, services, reviews } = data;
  const freelancerUser = profile.user || {};

  const handleOpenProposal = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/freelancers/${id}`);
      return;
    }
    if (freelancerUser._id === user._id) {
      setErrorMsg('You cannot submit a project proposal to yourself.');
      return;
    }
    setRequestModalOpen(true);
  };

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await api.post('/projects', {
        freelancerId: freelancerUser._id,
        title,
        description,
        budget: Number(budget),
        deliveryDays: Number(deliveryDays),
        requirements
      });

      if (res.data.success) {
        setSuccessMsg(true);
        setTimeout(() => {
          setRequestModalOpen(false);
          setSuccessMsg(false);
          navigate('/client/requests');
        }, 1500);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit proposal.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartChat = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/freelancers/${id}`);
      return;
    }
    try {
      const res = await api.post('/messages/start', {
        recipientId: freelancerUser._id
      });
      if (res.data.success) {
        const routePrefix = role === 'freelancer' ? '/freelancer' : '/client';
        navigate(`${routePrefix}/messages`, { state: { conversationId: res.data.data._id } });
      }
    } catch (err) {
      console.error('Error starting conversation:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Profile Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <div className="relative">
              {freelancerUser.avatar ? (
                <img
                  src={freelancerUser.avatar}
                  alt={freelancerUser.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-slate-50 shadow-md"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 text-white font-extrabold text-3xl flex items-center justify-center uppercase shadow-md">
                  {freelancerUser.name?.charAt(0) || 'F'}
                </div>
              )}
              <span className="absolute bottom-1 right-1 w-5 h-5 bg-teal-500 border-2 border-white rounded-full" title="Available for hire" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{freelancerUser.name}</h1>
                <CheckCircle className="w-5 h-5 text-blue-600" title="Verified Provider" />
              </div>

              <p className="text-sm font-semibold text-teal-600">{profile.title}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{profile.location?.city || freelancerUser.location?.city || 'Remote'}, {profile.location?.country || 'Global'}</span>
                </div>
                <span>•</span>
                <RatingStars rating={profile.rating || 5} reviewsCount={profile.reviewsCount || 0} />
                <span>•</span>
                <div className="flex items-center space-x-1 text-slate-700 font-medium">
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  <span>{profile.completedProjectsCount || 0} Projects Completed</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <div className="text-center md:text-right px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Rate</span>
              <span className="text-2xl font-extrabold text-slate-900">${profile.hourlyRate || 45}</span>
              <span className="text-xs text-slate-500">/hr</span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleStartChat}
                className="flex-1 sm:flex-none px-4 py-3 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors flex items-center justify-center space-x-1.5"
              >
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Message</span>
              </button>
              <button
                onClick={handleOpenProposal}
                className="flex-1 sm:flex-none px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center space-x-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Hire / Propose Project</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Details + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Overview */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Professional Overview</h3>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {profile.overview || freelancerUser.bio}
            </div>

            {/* Skills */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <span className="text-xs font-bold text-slate-800">Skills & Expertise:</span>
              <div className="flex flex-wrap gap-2">
                {(profile.skills || []).map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-slate-100 text-slate-800 text-xs font-semibold rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Portfolio Showcase */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-6">
            <h3 className="text-base font-bold text-slate-900">Portfolio & Case Studies</h3>
            {profile.portfolio && profile.portfolio.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.portfolio.map((item, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-xl overflow-hidden group hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    {item.image && (
                      <div className="h-40 overflow-hidden bg-slate-100">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-1">{item.description}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex flex-wrap gap-1">
                          {(item.technologies || []).slice(0, 3).map((t, ti) => (
                            <span key={ti} className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {t}
                            </span>
                          ))}
                        </div>
                        {item.projectUrl && (
                          <a
                            href={item.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
                          >
                            <span>Live</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-slate-500">
                No portfolio items published yet.
              </div>
            )}
          </div>

          {/* Active Services by this Freelancer */}
          {services && services.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">
                Services Offered by {freelancerUser.name}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {services.map((svc) => (
                  <ServiceCard key={svc._id} service={svc} />
                ))}
              </div>
            </div>
          )}

          {/* Reviews List */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-base font-bold text-slate-900">Client Reviews</h3>
              <RatingStars rating={profile.rating || 5} reviewsCount={reviews?.length || 0} />
            </div>

            {reviews && reviews.length > 0 ? (
              <div className="divide-y divide-slate-100 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                          {rev.client?.name?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-900">{rev.client?.name}</span>
                          <span className="text-[10px] text-slate-400 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating} />
                    </div>
                    <p className="text-xs text-slate-700 pl-10">"{rev.comment}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-4">No reviews recorded yet.</p>
            )}
          </div>
        </div>

        {/* Right Info Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Profile Summary
            </h4>

            <div className="space-y-3 text-xs divide-y divide-slate-100">
              <div className="flex items-center justify-between pt-2 first:pt-0">
                <span className="text-slate-500">Experience Level</span>
                <span className="font-bold text-slate-900">{profile.experienceLevel || 'Expert'}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500">Languages</span>
                <span className="font-bold text-slate-900">{(profile.languages || ['English']).join(', ')}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500">Member Since</span>
                <span className="font-bold text-slate-900">
                  {new Date(freelancerUser.createdAt || Date.now()).getFullYear()}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500">Completed Orders</span>
                <span className="font-bold text-teal-600">{profile.completedProjectsCount || 0} Projects</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Proposal Modal */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title={`Submit Project Request to ${freelancerUser.name}`}
      >
        {successMsg ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">Proposal Dispatched!</h4>
            <p className="text-xs text-slate-500">
              Your request was delivered to {freelancerUser.name}. Check your client dashboard for updates.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitProposal} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Project Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Budget ($)
                </label>
                <input
                  type="number"
                  required
                  min="10"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Timeline (Days)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={deliveryDays}
                  onChange={(e) => setDeliveryDays(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Project Scope & Deliverables
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what needs to be created, milestones, or services requested..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Requirements & References
              </label>
              <textarea
                rows={2}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Link to designs, specifications, API endpoints..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{errorMsg}</p>
            )}

            <div className="pt-2 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setRequestModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : `Send Proposal ($${budget})`}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default FreelancerDetailPage;
