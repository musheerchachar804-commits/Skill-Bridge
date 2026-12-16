import React, { useState, useEffect } from 'react';
import { Search, Briefcase, Star, MapPin, CheckCircle, Ban } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import RatingStars from '../../components/ui/RatingStars';

const AdminFreelancersPage = () => {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchFreelancers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/freelancers?limit=50&search=${encodeURIComponent(search)}`);
      if (res.data.success) {
        setFreelancers(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFreelancers();
  }, [search]);

  const handleToggleUserStatus = async (userObj) => {
    const nextStatus = userObj.status === 'blocked' ? 'active' : 'blocked';
    try {
      const res = await api.put(`/admin/users/${userObj._id}/status`, { status: nextStatus });
      if (res.data.success) {
        setFreelancers((prev) =>
          prev.map((f) => (f.user?._id === userObj._id ? { ...f, user: { ...f.user, status: nextStatus } } : f))
        );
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
            Freelancer Directory
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Audit professional skills, hourly rates, ratings, and account status for all freelancers.
          </p>
        </div>
        <div className="text-xs font-bold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
          Total: <span className="text-teal-600 font-extrabold">{freelancers.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs max-w-md relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Filter freelancers by name, skills, or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
        />
      </div>

      {loading ? (
        <LoadingSpinner text="Loading freelancer profiles..." />
      ) : freelancers.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No freelancers found"
          description="Try broadening your search keywords."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Freelancer</th>
                  <th className="py-3.5 px-4">Rate</th>
                  <th className="py-3.5 px-4">Rating</th>
                  <th className="py-3.5 px-4">Completed</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {freelancers.map((f) => (
                  <tr key={f._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center space-x-3">
                        {f.user?.avatar ? (
                          <img src={f.user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center uppercase">
                            {f.user?.name?.charAt(0) || 'F'}
                          </div>
                        )}
                        <div>
                          <span className="font-bold text-slate-900 block">{f.user?.name}</span>
                          <span className="text-[11px] text-teal-600 font-semibold">{f.title}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-extrabold text-slate-900">
                      ${f.hourlyRate}/hr
                    </td>

                    <td className="py-3.5 px-4">
                      <RatingStars rating={f.rating || 5} reviewsCount={f.reviewsCount || 0} />
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-semibold">
                      {f.completedProjectsCount || 0} orders
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          f.user?.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {f.user?.status || 'Active'}
                      </span>
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      {f.user && (
                        <button
                          onClick={() => handleToggleUserStatus(f.user)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            f.user.status === 'blocked'
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          {f.user.status === 'blocked' ? 'Activate' : 'Block'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFreelancersPage;
