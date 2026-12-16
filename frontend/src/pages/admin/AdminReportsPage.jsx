import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  User,
  Layers,
  Clock,
  MessageSquare
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('resolved');
  const [updating, setUpdating] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const url = statusFilter ? `/reports?status=${statusFilter}` : '/reports';
      const res = await api.get(url);
      if (res.data.success) {
        setReports(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [statusFilter]);

  const handleOpenReview = (report, defaultStatus) => {
    setSelectedReport(report);
    setAdminNotes(report.adminNotes || '');
    setNextStatus(defaultStatus || report.status || 'resolved');
  };

  const handleUpdateReport = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;
    setUpdating(true);
    try {
      const res = await api.put(`/reports/${selectedReport._id}`, {
        status: nextStatus,
        adminNotes
      });
      if (res.data.success) {
        setSelectedReport(null);
        fetchReports();
      }
    } catch (err) {
      console.error('Failed to update report:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleBlockTargetUser = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/status`, { status: 'blocked' });
      if (res.data.success) {
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePauseTargetService = async (serviceId) => {
    try {
      const res = await api.put(`/admin/services/${serviceId}/status`, { status: 'paused' });
      if (res.data.success) {
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Reports & Flagged Content
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Investigate user complaints, flagged service listings, and compliance escalations.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {['', 'pending', 'resolved', 'dismissed'].map((st) => (
            <button
              key={st || 'all'}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-[#142B4A] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading moderation queue..." />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No reports in queue"
          description="There are no flagged users or services matching the selected filter."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div
              key={report._id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        report.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : report.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {report.status}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold uppercase">
                      Target: {report.targetType}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{report.reason}</h3>
                  {report.details && (
                    <p className="text-xs text-slate-600 leading-relaxed">{report.details}</p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <div className="flex items-center space-x-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Reporter: <strong className="text-slate-800">{report.reporter?.name || 'User'}</strong>
                      </span>
                    </div>

                    {report.targetUser && (
                      <div className="flex items-center space-x-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                        <span>
                          Flagged User:{' '}
                          <strong className="text-slate-800">
                            {report.targetUser.name} ({report.targetUser.status})
                          </strong>
                        </span>
                      </div>
                    )}

                    {report.targetService && (
                      <div className="flex items-center space-x-1.5">
                        <Layers className="w-3.5 h-3.5 text-blue-500" />
                        <span>
                          Flagged Service:{' '}
                          <strong className="text-slate-800">
                            {report.targetService.title} ({report.targetService.status})
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {report.adminNotes && (
                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-700">
                      <span className="font-bold text-slate-900">Admin Note: </span>
                      {report.adminNotes}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenReview(report, 'resolved')}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Resolve / Update</span>
                  </button>

                  {report.targetUser && report.targetUser.status !== 'blocked' && (
                    <button
                      onClick={() => handleBlockTargetUser(report.targetUser._id)}
                      className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Block User</span>
                    </button>
                  )}

                  {report.targetService && report.targetService.status === 'active' && (
                    <button
                      onClick={() => handlePauseTargetService(report.targetService._id)}
                      className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Pause Service</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        title="Review Flagged Report"
      >
        <form onSubmit={handleUpdateReport} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Resolution Status</label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Administrator Notes</label>
            <textarea
              rows={4}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Document investigation findings or moderation action taken..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setSelectedReport(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updating}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-xs disabled:opacity-50"
            >
              {updating ? 'Saving...' : 'Save Decision'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminReportsPage;
