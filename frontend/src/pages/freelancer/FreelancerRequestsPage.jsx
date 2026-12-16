import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Inbox,
  Check,
  X,
  Clock,
  DollarSign,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const FreelancerRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [declining, setDeclining] = useState(false);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    try {
      const res = await api.get('/projects/freelancer');
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (id) => {
    try {
      const res = await api.put(`/projects/${id}/accept`);
      if (res.data.success) {
        fetchRequests();
        navigate('/freelancer/projects/active');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDecline = (id) => {
    setSelectedRequestId(id);
    setDeclineReason('');
    setDeclineModalOpen(true);
  };

  const handleConfirmDecline = async (e) => {
    e.preventDefault();
    setDeclining(true);
    try {
      const res = await api.put(`/projects/${selectedRequestId}/reject`, {
        reason: declineReason || 'Freelancer schedule currently full'
      });
      if (res.data.success) {
        setDeclineModalOpen(false);
        fetchRequests();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeclining(false);
    }
  };

  const filtered = requests.filter((r) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'accepted') return ['accepted', 'in_progress'].includes(r.status);
    if (activeTab === 'rejected') return r.status === 'rejected';
    return true;
  });

  if (loading) return <LoadingSpinner text="Loading incoming project requests..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Incoming Client Requests
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Review project proposals, accept jobs to begin work, or decline requests with a polite message.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {['pending', 'accepted', 'rejected', 'all'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
              activeTab === tab
                ? 'bg-[#142B4A] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requests in this view"
          description="You don't have any requests matching the selected category."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <div
              key={req._id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      req.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : req.status === 'rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {req.status}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Received {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-[11px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                    Tier: {req.tier || 'standard'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{req.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">{req.description}</p>

                {req.requirements && (
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
                    <span className="font-bold text-slate-900">Client Requirements: </span>
                    {req.requirements}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400">Client:</span>
                    <span className="font-bold text-slate-800">{req.client?.name}</span>
                  </div>
                  <span>•</span>
                  <div>
                    <span className="text-slate-400">Offered Budget:</span>{' '}
                    <span className="font-extrabold text-teal-600">${req.budget}</span>
                  </div>
                  <span>•</span>
                  <div>
                    <span className="text-slate-400">Delivery:</span>{' '}
                    <span className="font-semibold text-slate-800">{req.deliveryDays} Days</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2 shrink-0">
                {req.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleOpenDecline(req._id)}
                      className="px-3.5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors flex items-center space-x-1"
                    >
                      <X className="w-4 h-4 text-rose-500" />
                      <span>Decline</span>
                    </button>
                    <button
                      onClick={() => handleAccept(req._id)}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Accept Project</span>
                    </button>
                  </>
                )}

                {['accepted', 'in_progress'].includes(req.status) && (
                  <Link
                    to="/freelancer/projects/active"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    Go to Active Work
                  </Link>
                )}

                <button
                  onClick={async () => {
                    const res = await api.post('/messages/start', { recipientId: req.client._id, projectId: req._id });
                    if (res.data.success) navigate('/freelancer/messages', { state: { conversationId: res.data.data._id } });
                  }}
                  className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl"
                  title="Message Client"
                >
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Decline Reason Modal */}
      <Modal
        isOpen={declineModalOpen}
        onClose={() => setDeclineModalOpen(false)}
        title="Decline Project Request"
      >
        <form onSubmit={handleConfirmDecline} className="space-y-4">
          <p className="text-xs text-slate-600">
            Provide a courtesy reason for declining this request. The client will be informed politely.
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Reason (Optional)</label>
            <textarea
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="e.g. Current workload is at capacity or scope falls outside primary domain..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setDeclineModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={declining}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-xs"
            >
              {declining ? 'Declining...' : 'Confirm Decline'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FreelancerRequestsPage;
