import React, { useState, useEffect } from 'react';
import { Search, Layers, ExternalLink, Trash2, Eye } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const AdminServicesPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      params.set('page', page);
      params.set('limit', 10);

      const res = await api.get(`/admin/services?${params.toString()}`);
      if (res.data.success) {
        setServices(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [search, status, page]);

  const handleUpdateStatus = async (serviceId, newStatus) => {
    try {
      const res = await api.put(`/admin/services/${serviceId}/status`, { status: newStatus });
      if (res.data.success) {
        setServices((prev) =>
          prev.map((s) => (s._id === serviceId ? { ...s, status: newStatus } : s))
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
            Service Listings Moderation
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Review all published services, adjust compliance status, and manage active listings.
          </p>
        </div>
        <div className="text-xs font-bold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
          Total Services: <span className="text-blue-600 font-extrabold">{pagination.total}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search service title..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="under_review">Under Review</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading marketplace listings..." />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services found"
          description="Try broadening your search or resetting status filters."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Service</th>
                  <th className="py-3.5 px-4">Freelancer</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Starting</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((svc) => (
                  <tr key={svc._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-6 font-bold text-slate-900 max-w-xs truncate">
                      <div className="flex items-center space-x-2 truncate">
                        <span className="truncate">{svc.title}</span>
                        <a
                          href={`/services/${svc._id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-400 hover:text-blue-600 shrink-0"
                          title="Open public page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {svc.freelancer?.name || 'Freelancer'}
                    </td>

                    <td className="py-3.5 px-4 text-teal-600 font-semibold">
                      {svc.category?.name || 'Category'}
                    </td>

                    <td className="py-3.5 px-4 font-extrabold text-slate-900">
                      ${svc.startingPrice}
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={svc.status}
                        onChange={(e) => handleUpdateStatus(svc._id, e.target.value)}
                        className={`text-[10px] font-bold uppercase rounded-lg px-2 py-0.5 border ${
                          svc.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : svc.status === 'paused'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="under_review">Under Review</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <button
                        onClick={async () => {
                          if (window.confirm('Delete this listing permanently?')) {
                            await api.delete(`/services/${svc._id}`);
                            fetchServices();
                          }
                        }}
                        className="text-rose-600 hover:text-rose-800 font-bold"
                      >
                        Delete
                      </button>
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

export default AdminServicesPage;
