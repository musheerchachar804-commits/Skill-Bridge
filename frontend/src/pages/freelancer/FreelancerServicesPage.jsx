import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Layers,
  PlusCircle,
  Edit,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const FreelancerServicesPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const navigate = useNavigate();

  const fetchServices = async () => {
    try {
      const res = await api.get('/services/my-services');
      if (res.data.success) {
        setServices(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/services/${id}`);
      if (res.data.success) {
        setServices((prev) => prev.filter((s) => s._id !== id));
        setDeleteConfirmId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      const res = await api.put(`/services/${id}`, { status: nextStatus });
      if (res.data.success) {
        setServices((prev) =>
          prev.map((s) => (s._id === id ? { ...s, status: nextStatus } : s))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner text="Loading published services..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Services</h2>
          <p className="text-xs text-slate-500 mt-1">
            Manage your service listings, packages, tiered pricing, and active status.
          </p>
        </div>

        <Link
          to="/freelancer/services/add"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center space-x-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Service</span>
        </Link>
      </div>

      {services.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No services published yet"
          description="Create and publish your first service package to start receiving client orders."
          actionText="Create Service Now"
          actionLink="/freelancer/services/add"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-slate-100 relative overflow-hidden">
                  <img
                    src={svc.coverImage || (svc.images && svc.images[0]) || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80'}
                    alt={svc.title}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      svc.status === 'active'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {svc.status}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-black/70 text-white px-2 py-0.5 rounded text-xs font-extrabold">
                    From ${svc.startingPrice}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 block">
                    {svc.category?.name || 'Category'}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 line-clamp-2">{svc.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{svc.description}</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs bg-slate-50/50">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleToggleStatus(svc._id, svc.status)}
                    className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 underline"
                  >
                    {svc.status === 'active' ? 'Pause' : 'Activate'}
                  </button>
                  <Link
                    to={`/services/${svc._id}`}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center space-x-0.5"
                  >
                    <span>Preview</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                <div className="flex items-center space-x-1">
                  <Link
                    to={`/freelancer/services/edit/${svc._id}`}
                    className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg"
                    title="Edit Service"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>

                  {deleteConfirmId === svc._id ? (
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleDelete(svc._id)}
                        className="px-2 py-1 bg-red-600 text-white text-[10px] font-bold rounded"
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-2 py-1 bg-slate-200 text-slate-700 text-[10px] font-bold rounded"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(svc._id)}
                      className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-lg"
                      title="Delete Service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FreelancerServicesPage;
