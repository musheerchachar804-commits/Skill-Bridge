import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  RotateCcw,
  CheckCircle,
  Star,
  MapPin,
  ShieldCheck,
  Send,
  MessageSquare,
  AlertCircle,
  Check,
  Share2,
  Flag
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import RatingStars from '../../components/ui/RatingStars';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ServiceCard from '../../components/cards/ServiceCard';

const ServiceDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const [serviceData, setServiceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTier, setActiveTier] = useState('standard');
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Request form state
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectRequirements, setProjectRequirements] = useState('');

  // Report modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  useEffect(() => {
    const fetchService = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/services/${id}`);
        if (res.data.success) {
          setServiceData(res.data.data);
          setProjectTitle(`Request for: ${res.data.data.service.title.substring(0, 50)}`);
        }
      } catch (err) {
        console.error('Failed to load service:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <LoadingSpinner text="Loading service details..." size="lg" />
      </div>
    );
  }

  if (!serviceData || !serviceData.service) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Service not found</h2>
        <p className="text-xs text-slate-500 mt-2">The service listing may have been removed or is temporarily unavailable.</p>
        <Link to="/services" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg">
          Back to Services
        </Link>
      </div>
    );
  }

  const { service, freelancerProfile, reviews, relatedServices } = serviceData;
  const pricing = service.pricing || {};
  const currentPackage = pricing[activeTier] || pricing.basic || { price: service.startingPrice, deliveryDays: 3, revisions: 1, features: [] };

  const handleOpenRequest = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/services/${id}`);
      return;
    }
    if (service.freelancer._id === user._id) {
      setErrorMsg('You cannot submit a project request for your own service.');
      return;
    }
    if (role === 'admin') {
      setErrorMsg('Administrators cannot create project requests.');
      return;
    }
    setRequestModalOpen(true);
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const payload = {
        freelancerId: service.freelancer._id,
        serviceId: service._id,
        title: projectTitle,
        description: projectDesc || currentPackage.description || 'Deliverables as per service tier',
        tier: activeTier,
        budget: currentPackage.price,
        deliveryDays: currentPackage.deliveryDays || 7,
        requirements: projectRequirements
      };

      const res = await api.post('/projects', payload);
      if (res.data.success) {
        setRequestSuccess(true);
        setTimeout(() => {
          setRequestModalOpen(false);
          setRequestSuccess(false);
          navigate('/client/requests');
        }, 1500);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit project request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartChat = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/services/${id}`);
      return;
    }
    try {
      const res = await api.post('/messages/start', {
        recipientId: service.freelancer._id
      });
      if (res.data.success) {
        const routePrefix = role === 'freelancer' ? '/freelancer' : '/client';
        navigate(`${routePrefix}/messages`, { state: { conversationId: res.data.data._id } });
      }
    } catch (err) {
      console.error('Error starting conversation:', err);
    }
  };

  const handleOpenReport = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/services/${id}`);
      return;
    }
    setReportReason('');
    setReportDetails('');
    setReportSuccess(false);
    setReportModalOpen(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setReportSubmitting(true);
    try {
      const res = await api.post('/reports', {
        targetType: 'service',
        targetService: service._id,
        targetUser: service.freelancer._id,
        reason: reportReason,
        details: reportDetails
      });
      if (res.data.success) {
        setReportSuccess(true);
        setTimeout(() => setReportModalOpen(false), 1500);
      }
    } catch (err) {
      console.error('Error submitting report:', err);
    } finally {
      setReportSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-500 flex items-center space-x-2">
        <Link to="/" className="hover:text-blue-600">Home</Link>
        <span>/</span>
        <Link to="/services" className="hover:text-blue-600">Services</Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate max-w-xs">{service.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Details, description, reviews */}
        <div className="lg:col-span-8 space-y-8">
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md">
                {service.category?.name || 'Service'}
              </span>
              <RatingStars rating={service.rating || 5} reviewsCount={service.reviewsCount || 0} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {service.title}
            </h1>

            {/* Freelancer snippet bar */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link
                to={`/freelancers/${freelancerProfile?._id || service.freelancer._id}`}
                className="flex items-center space-x-3 group"
              >
                {service.freelancer.avatar ? (
                  <img
                    src={service.freelancer.avatar}
                    alt={service.freelancer.name}
                    className="w-12 h-12 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-base flex items-center justify-center uppercase">
                    {service.freelancer.name?.charAt(0) || 'F'}
                  </div>
                )}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {service.freelancer.name}
                  </h4>
                  <p className="text-xs text-teal-600 font-medium">
                    {freelancerProfile?.title || 'Professional Service Provider'}
                  </p>
                </div>
              </Link>

              <button
                onClick={handleStartChat}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Contact</span>
              </button>
            </div>
          </div>

          {/* Service Image Gallery */}
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-80 sm:h-96">
            <img
              src={service.coverImage || (service.images && service.images[0]) || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80'}
              alt={service.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">About This Service</h3>
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {service.description}
            </div>

            {/* Tags */}
            {service.tags && service.tags.length > 0 && (
              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                {service.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-md"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* About Freelancer Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">About The Freelancer</h3>
            <div className="flex items-start space-x-4">
              {service.freelancer.avatar ? (
                <img
                  src={service.freelancer.avatar}
                  alt={service.freelancer.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-teal-600 text-white font-bold text-xl flex items-center justify-center uppercase shrink-0">
                  {service.freelancer.name?.charAt(0) || 'F'}
                </div>
              )}
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h4 className="text-base font-bold text-slate-900">{service.freelancer.name}</h4>
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                </div>
                <p className="text-xs text-teal-600 font-medium">{freelancerProfile?.title}</p>
                <div className="flex items-center space-x-3 text-xs text-slate-500 pt-1">
                  <span className="flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{service.location?.city || service.freelancer.location?.city || 'Remote'}</span>
                  </span>
                  <span>•</span>
                  <span>{freelancerProfile?.completedProjectsCount || 0} completed orders</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {freelancerProfile?.overview || service.freelancer.bio}
            </p>
          </div>

          {/* Reviews Section */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Client Reviews</h3>
                <p className="text-xs text-slate-500 mt-0.5">Verified feedback from completed contracts</p>
              </div>
              <RatingStars rating={service.rating || 5} reviewsCount={reviews?.length || 0} />
            </div>

            {reviews && reviews.length > 0 ? (
              <div className="divide-y divide-slate-100 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        {rev.client?.avatar ? (
                          <img src={rev.client.avatar} alt={rev.client.name} className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
                            {rev.client?.name?.charAt(0) || 'C'}
                          </div>
                        )}
                        <div>
                          <div className="text-xs font-bold text-slate-900">{rev.client?.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating} />
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed pl-10">
                      "{rev.comment}"
                    </p>

                    {rev.response && (
                      <div className="ml-10 mt-2 p-3 bg-slate-50 border-l-2 border-teal-500 rounded-r-lg text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Freelancer response: </span>
                        {rev.response}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-slate-500">
                No reviews yet for this listing. Be the first to order!
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Pricing Tier Box & Project Request CTA */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md sticky top-24 overflow-hidden">
            {/* Tier Tabs */}
            <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-center text-xs font-bold">
              {['basic', 'standard', 'premium'].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setActiveTier(tier)}
                  className={`py-3 capitalize transition-colors ${
                    activeTier === tier
                      ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>

            {/* Selected Package Details */}
            <div className="p-6 space-y-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">Fixed Package</span>
                <span className="text-3xl font-extrabold text-slate-900">${currentPackage.price || service.startingPrice}</span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed min-h-[40px]">
                {currentPackage.description || 'Full package deliverable matching the selected tier scope.'}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{currentPackage.deliveryDays || 3} Days Delivery</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <RotateCcw className="w-4 h-4 text-slate-400" />
                  <span>{currentPackage.revisions || 2} Revisions</span>
                </div>
              </div>

              {/* Features List */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-800">What's Included:</span>
                {(currentPackage.features || ['Core Deliverables', 'Commercial License', 'Quality Testing']).map((feat, i) => (
                  <div key={i} className="flex items-center space-x-2 text-xs text-slate-600">
                    <Check className="w-4 h-4 text-teal-500 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Action Button */}
              <button
                onClick={handleOpenRequest}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <span>Request Project (${currentPackage.price || service.startingPrice})</span>
                <Send className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleStartChat}
                  className="text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
                >
                  Message Freelancer
                </button>
                <button
                  type="button"
                  onClick={handleOpenReport}
                  className="inline-flex items-center space-x-1 text-xs font-semibold text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  <span>Report Listing</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Report Service Listing"
      >
        {reportSuccess ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">Report Submitted</h4>
            <p className="text-xs text-slate-500">
              Our moderation team will review this listing shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitReport} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason</label>
              <input
                type="text"
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="e.g. Misleading pricing, prohibited content, or spam"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Additional Details</label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Provide context for the administrator review..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reportSubmitting}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-xs disabled:opacity-50"
              >
                {reportSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Request Modal */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title="Submit Project Request"
      >
        {requestSuccess ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Request Dispatched!</h4>
            <p className="text-xs text-slate-500">
              The freelancer has received your request and will review your specifications.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div className="p-3 bg-blue-50 rounded-xl text-xs text-blue-900 flex items-center justify-between">
              <div>
                <span className="font-bold">Tier:</span> <span className="capitalize">{activeTier}</span> (${currentPackage.price})
              </div>
              <div>
                <span className="font-bold">Delivery:</span> {currentPackage.deliveryDays} Days
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Project Title
              </label>
              <input
                type="text"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Project Description & Scope
              </label>
              <textarea
                rows={3}
                required
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                placeholder="Explain the background, goals, and deliverables needed..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Specific Technical Requirements / Assets
              </label>
              <textarea
                rows={2}
                value={projectRequirements}
                onChange={(e) => setProjectRequirements(e.target.value)}
                placeholder="Repository links, brand colors, mockups, or credentials..."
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
                {submitting ? 'Submitting...' : `Confirm Request ($${currentPackage.price})`}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ServiceDetailPage;
