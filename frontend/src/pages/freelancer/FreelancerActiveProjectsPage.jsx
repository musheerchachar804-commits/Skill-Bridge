import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  Clock,
  CheckCircle2,
  FileText,
  PlusCircle,
  MessageSquare,
  Send,
  UploadCloud,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const FreelancerActiveProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Deliverable modal
  const [deliverableModalOpen, setDeliverableModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [delivTitle, setDelivTitle] = useState('');
  const [delivUrl, setDelivUrl] = useState('');
  const [delivNotes, setDelivNotes] = useState('');
  const [submittingDeliv, setSubmittingDeliv] = useState(false);

  // Complete modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [completeNotes, setCompleteNotes] = useState('');
  const [completing, setCompleting] = useState(false);

  const navigate = useNavigate();

  const fetchActive = async () => {
    try {
      const res = await api.get('/projects/freelancer?status=active');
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
    fetchActive();
  }, []);

  const handleOpenDeliverable = (id) => {
    setSelectedProjectId(id);
    setDelivTitle('');
    setDelivUrl('');
    setDelivNotes('');
    setDeliverableModalOpen(true);
  };

  const handleSubmitDeliverable = async (e) => {
    e.preventDefault();
    setSubmittingDeliv(true);
    try {
      const res = await api.put(`/projects/${selectedProjectId}/progress`, {
        deliverableTitle: delivTitle,
        deliverableFileUrl: delivUrl,
        deliverableNotes: delivNotes,
        note: `Freelancer submitted deliverable: "${delivTitle}"`
      });
      if (res.data.success) {
        setDeliverableModalOpen(false);
        fetchActive();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingDeliv(false);
    }
  };

  const handleOpenComplete = (id) => {
    setSelectedProjectId(id);
    setCompleteNotes('');
    setCompleteModalOpen(true);
  };

  const handleConfirmComplete = async (e) => {
    e.preventDefault();
    setCompleting(true);
    try {
      const res = await api.put(`/projects/${selectedProjectId}/complete`, {
        notes: completeNotes || 'Freelancer submitted final deliverables.'
      });
      if (res.data.success) {
        setCompleteModalOpen(false);
        fetchActive();
        navigate('/freelancer/projects/completed');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading active freelancer contracts..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Active Work</h2>
        <p className="text-xs text-slate-500 mt-1">
          Manage in-progress milestones, submit deliverables for client review, and mark projects complete.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="No active projects currently"
          description="Check your incoming requests to accept pending client orders."
          actionText="View Incoming Requests"
          actionLink="/freelancer/requests"
        />
      ) : (
        <div className="space-y-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
                      In Progress
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Accepted: {new Date(proj.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{proj.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Contract Value</span>
                    <span className="text-xl font-extrabold text-teal-600">${proj.budget}</span>
                  </div>
                  <button
                    onClick={async () => {
                      const res = await api.post('/messages/start', { recipientId: proj.client._id, projectId: proj._id });
                      if (res.data.success) navigate('/freelancer/messages', { state: { conversationId: res.data.data._id } });
                    }}
                    className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-blue-600"
                    title="Message Client"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Client & Requirement Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Client Details</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900">{proj.client?.name}</span>
                    <span className="text-slate-500">({proj.client?.email})</span>
                  </div>
                  <span className="text-slate-500 block">Location: {proj.client?.location?.city || 'Remote'}</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-slate-400 font-bold uppercase text-[10px] block">Timeline Schedule</span>
                  <div className="flex items-center space-x-1.5 font-bold text-slate-900">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>Estimated {proj.deliveryDays} Days</span>
                  </div>
                  <span className="text-slate-500 block">Deliver deliverables before deadline.</span>
                </div>
              </div>

              {/* Deliverables section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Submitted Deliverables ({proj.deliverables?.length || 0})
                  </h4>
                  <button
                    onClick={() => handleOpenDeliverable(proj._id)}
                    className="inline-flex items-center space-x-1 px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Submit New Deliverable</span>
                  </button>
                </div>

                {proj.deliverables && proj.deliverables.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {proj.deliverables.map((deliv, idx) => (
                      <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 truncate">{deliv.title}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(deliv.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                        {deliv.notes && <p className="text-[11px] text-slate-500">{deliv.notes}</p>}
                        {deliv.fileUrl && (
                          <a
                            href={deliv.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 font-semibold hover:underline block pt-1 text-[11px]"
                          >
                            Access Deliverable Link →
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400">
                    No deliverables submitted yet. Upload project assets when ready.
                  </div>
                )}
              </div>

              {/* Final Complete Action */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  Ready to hand over the project? Mark as completed to notify the client for confirmation.
                </span>
                <button
                  onClick={() => handleOpenComplete(proj._id)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-1.5 shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Project as Completed</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Deliverable Modal */}
      <Modal
        isOpen={deliverableModalOpen}
        onClose={() => setDeliverableModalOpen(false)}
        title="Submit Project Deliverable"
      >
        <form onSubmit={handleSubmitDeliverable} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Deliverable Title</label>
            <input
              type="text"
              required
              value={delivTitle}
              onChange={(e) => setDelivTitle(e.target.value)}
              placeholder="e.g. GitHub Repository, Figma Link, ZIP Assets"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Link or File URL</label>
            <input
              type="url"
              required
              value={delivUrl}
              onChange={(e) => setDelivUrl(e.target.value)}
              placeholder="https://github.com/... or https://drive.google.com/..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Instructions</label>
            <textarea
              rows={3}
              value={delivNotes}
              onChange={(e) => setDelivNotes(e.target.value)}
              placeholder="Provide setup instructions, deployment links, credentials or notes..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setDeliverableModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingDeliv}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs"
            >
              {submittingDeliv ? 'Submitting...' : 'Upload Deliverable'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Mark Completed Modal */}
      <Modal
        isOpen={completeModalOpen}
        onClose={() => setCompleteModalOpen(false)}
        title="Complete Project Contract"
      >
        <form onSubmit={handleConfirmComplete} className="space-y-4">
          <p className="text-xs text-slate-600">
            Are you sure you have completed all requirements for this project? The client will be notified to confirm and release your payout credit.
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Final Completion Notes</label>
            <textarea
              rows={3}
              value={completeNotes}
              onChange={(e) => setCompleteNotes(e.target.value)}
              placeholder="Summary of delivered work, handoff notes, or next steps..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setCompleteModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={completing}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs"
            >
              {completing ? 'Submitting...' : 'Mark Project as Completed'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FreelancerActiveProjectsPage;
