import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  Clock,
  CheckCircle2,
  FileText,
  MessageSquare,
  ExternalLink,
  Send,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const ClientActiveProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [progressNote, setProgressNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const navigate = useNavigate();

  const fetchActive = async () => {
    try {
      const res = await api.get('/projects/client?status=active');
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

  const handleOpenNote = (project) => {
    setSelectedProject(project);
    setProgressNote('');
    setNoteModalOpen(true);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!selectedProject || !progressNote.trim()) return;
    setSavingNote(true);

    try {
      const res = await api.put(`/projects/${selectedProject._id}/progress`, {
        note: progressNote.trim()
      });
      if (res.data.success) {
        setNoteModalOpen(false);
        setProgressNote('');
        fetchActive();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading active client projects..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Active Projects</h2>
        <p className="text-xs text-slate-500 mt-1">
          Monitor real-time development milestones, inspect submitted assets, and confirm completions.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="No active projects running"
          description="You do not have any accepted or in-progress projects at the moment."
          actionText="Explore Services to Hire"
          actionLink="/services"
        />
      ) : (
        <div className="space-y-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
                      Work In Progress
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Started: {new Date(proj.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{proj.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Budget</span>
                    <span className="text-xl font-extrabold text-slate-900">${proj.budget}</span>
                  </div>
                  <button
                    onClick={async () => {
                      const res = await api.post('/messages/start', { recipientId: proj.freelancer._id, projectId: proj._id });
                      if (res.data.success) navigate('/client/messages', { state: { conversationId: res.data.data._id } });
                    }}
                    className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-blue-600"
                    title="Message Freelancer"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Freelancer info banner */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div className="flex items-center space-x-3">
                  {proj.freelancer?.avatar ? (
                    <img src={proj.freelancer.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center uppercase">
                      {proj.freelancer?.name?.charAt(0) || 'F'}
                    </div>
                  )}
                  <div>
                    <span className="font-bold text-slate-900 block">{proj.freelancer?.name}</span>
                    <span className="text-slate-400">{proj.freelancer?.email}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-700">
                    Est. Delivery: {proj.deliveryDays} Days
                  </span>
                </div>
              </div>

              {/* Deliverables Showcase if any submitted */}
              {proj.deliverables && proj.deliverables.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-teal-600">
                    Submitted Deliverables & Files ({proj.deliverables.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {proj.deliverables.map((deliv, idx) => (
                      <div key={idx} className="p-3 bg-teal-50/50 border border-teal-200/60 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2 min-w-0">
                          <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900 truncate block">{deliv.title}</span>
                            <span className="text-[10px] text-slate-500 truncate block">{deliv.notes || 'Submitted by freelancer'}</span>
                          </div>
                        </div>
                        {deliv.fileUrl && (
                          <a
                            href={deliv.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-blue-600 hover:text-blue-800"
                            title="Inspect File"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline progress list */}
              {proj.timeline && proj.timeline.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-700">Activity Timeline:</span>
                  <div className="space-y-1.5 pl-2 border-l-2 border-slate-200 text-xs">
                    {proj.timeline.map((entry, idx) => (
                      <div key={idx} className="relative pl-3">
                        <span className="absolute -left-[19px] top-1.5 w-2 h-2 rounded-full bg-blue-600" />
                        <span className="font-semibold text-slate-800 uppercase text-[10px]">
                          [{entry.status}]
                        </span>{' '}
                        <span className="text-slate-600">{entry.note}</span>{' '}
                        <span className="text-[10px] text-slate-400">
                          ({new Date(entry.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action: Add Progress Update / Awaiting Freelancer Delivery */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  Once the freelancer marks the project completed, you can confirm delivery &amp; submit a review under Completed Projects.
                </span>
                <button
                  onClick={() => handleOpenNote(proj)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-1.5 shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>Post Progress Note</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress Note Modal */}
      <Modal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title="Post Project Progress Note"
      >
        <form onSubmit={handleSaveNote} className="space-y-4 text-xs">
          <p className="text-slate-600">
            Share feedback, clarifications, or milestone notes for{' '}
            <span className="font-bold text-slate-900">"{selectedProject?.title}"</span>.
          </p>
          <textarea
            rows={4}
            required
            value={progressNote}
            onChange={(e) => setProgressNote(e.target.value)}
            placeholder="e.g. Reviewed initial wireframes — approved to move forward with implementation."
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
          />
          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setNoteModalOpen(false)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingNote}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-xs disabled:opacity-50"
            >
              {savingNote ? 'Saving...' : 'Post Note'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ClientActiveProjects;
