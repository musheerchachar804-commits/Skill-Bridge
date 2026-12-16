import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Ban,
  ArrowRight
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const ClientProjectRequests = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    try {
      const res = await api.get('/projects/client');
      if (res.data.success) {
        setProjects(res.data.data);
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

  const handleOpenCancel = (projectId) => {
    setSelectedProjectId(projectId);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    setCancelling(true);
    try {
      const res = await api.put(`/projects/${selectedProjectId}/cancel`, {
        reason: cancelReason || 'Cancelled by client'
      });
      if (res.data.success) {
        setCancelModalOpen(false);
        fetchRequests();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(false);
    }
  };

  const filtered = projects.filter((p) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return p.status === 'pending';
    if (activeTab === 'accepted') return ['accepted', 'in_progress'].includes(p.status);
    if (activeTab === 'rejected') return p.status === 'rejected';
    if (activeTab === 'cancelled') return p.status === 'cancelled';
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">Pending Approval</span>;
      case 'accepted':
      case 'in_progress':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">Accepted / Active</span>;
      case 'completed':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">Completed</span>;
      case 'rejected':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-rose-100 text-rose-800">Declined</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  if (loading) return <LoadingSpinner text="Loading your project requests..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            My Project Requests
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track status updates for proposals and service requests submitted to freelancers.
          </p>
        </div>

        <Link
          to="/services"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center space-x-1"
        >
          <span>Request New Service</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {['all', 'pending', 'accepted', 'rejected', 'cancelled'].map((tab) => (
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

      {/* Requests List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No requests in this view"
          description="You don't have any project requests matching the selected status."
          actionText="Browse Available Services"
          actionLink="/services"
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((proj) => (
            <div
              key={proj._id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {getStatusBadge(proj.status)}
                  <span className="text-[11px] font-semibold text-slate-400">
                    Requested on {new Date(proj.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-[11px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded">
                    Tier: {proj.tier || 'standard'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{proj.title}</h3>
                <p className="text-xs text-slate-600 line-clamp-2">{proj.description}</p>

                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400">Freelancer:</span>
                    <span className="font-bold text-slate-800">{proj.freelancer?.name}</span>
                  </div>
                  <span>•</span>
                  <div>
                    <span className="text-slate-400">Budget:</span>{' '}
                    <span className="font-bold text-slate-900">${proj.budget}</span>
                  </div>
                  <span>•</span>
                  <div>
                    <span className="text-slate-400">Timeline:</span>{' '}
                    <span className="font-semibold text-slate-800">{proj.deliveryDays} days</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 shrink-0">
                {proj.status === 'pending' && (
                  <button
                    onClick={() => handleOpenCancel(proj._id)}
                    className="px-3 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors flex items-center space-x-1"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Cancel Request</span>
                  </button>
                )}

                {['accepted', 'in_progress'].includes(proj.status) && (
                  <Link
                    to="/client/projects/active"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    Track Progress
                  </Link>
                )}

                {proj.status === 'completed' && (
                  <Link
                    to="/client/projects/completed"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                  >
                    View Deliverables
                  </Link>
                )}

                <button
                  onClick={async () => {
                    const res = await api.post('/messages/start', { recipientId: proj.freelancer._id, projectId: proj._id });
                    if (res.data.success) navigate('/client/messages', { state: { conversationId: res.data.data._id } });
                  }}
                  className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl"
                  title="Message Freelancer"
                >
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Project Request"
      >
        <form onSubmit={handleConfirmCancel} className="space-y-4">
          <p className="text-xs text-slate-600">
            Are you sure you want to cancel this pending project request? The freelancer will be notified.
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Cancellation Reason (Optional)
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Project scope changed or hired another provider..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setCancelModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Keep Request
            </button>
            <button
              type="submit"
              disabled={cancelling}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ClientProjectRequests;
