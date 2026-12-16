import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Inbox,
  PlayCircle,
  CheckCircle2,
  Star,
  DollarSign,
  PlusCircle,
  ArrowRight,
  Clock,
  Check,
  X
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const FreelancerDashboardOverview = () => {
  const { user, freelancerProfile } = useAuth();
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [projRes, servRes] = await Promise.all([
        api.get('/projects/freelancer'),
        api.get('/services/my-services')
      ]);

      if (projRes.data.success) setProjects(projRes.data.data);
      if (servRes.data.success) setServices(servRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleAccept = async (id) => {
    try {
      const res = await api.put(`/projects/${id}/accept`);
      if (res.data.success) fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id) => {
    try {
      const res = await api.put(`/projects/${id}/reject`, { reason: 'Schedule busy' });
      if (res.data.success) fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner text="Loading freelancer metrics..." />;

  const incomingRequests = projects.filter((p) => p.status === 'pending');
  const activeProjects = projects.filter((p) => ['accepted', 'in_progress'].includes(p.status));
  const completedProjects = projects.filter((p) => p.status === 'completed');
  const totalEarnings = completedProjects.reduce((acc, p) => acc + (p.budget || 0), 0);

  // Aggregate real monthly earnings from completed orders
  const monthlyMap = new Map();
  completedProjects.forEach((p) => {
    const d = new Date(p.completedAt || p.updatedAt || p.createdAt || Date.now());
    const key = d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    const entry = monthlyMap.get(key) || { month: key, earnings: 0, sortKey: d.getFullYear() * 100 + d.getMonth() };
    entry.earnings += Number(p.budget) || 0;
    monthlyMap.set(key, entry);
  });
  const chartData = Array.from(monthlyMap.values()).sort((a, b) => a.sortKey - b.sortKey);

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Freelancer Workspace
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Monitor client requests, active project deliverables, and track your revenue growth.
          </p>
        </div>

        <Link
          to="/freelancer/services/add"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center space-x-1.5 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publish New Service</span>
        </Link>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Active Services"
          value={services.length}
          icon={Layers}
          color="blue"
        />
        <StatCard
          title="Incoming Requests"
          value={incomingRequests.length}
          icon={Inbox}
          color="amber"
        />
        <StatCard
          title="In Progress"
          value={activeProjects.length}
          icon={PlayCircle}
          color="indigo"
        />
        <StatCard
          title="Completed"
          value={completedProjects.length}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Total Earnings"
          value={`$${totalEarnings}`}
          icon={DollarSign}
          color="teal"
        />
      </div>

      {/* Analytics Chart */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Revenue & Contract Volume</h3>
            <p className="text-xs text-slate-500">Monthly completed project revenue</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700">Rating:</span>
            <span className="text-xs font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded">
              ★ {freelancerProfile?.rating || 5.0} / 5.0
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No completed project earnings yet. Completed contracts will be charted here.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="earnings" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Pending Requests Alert & Quick Actions */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-slate-900">Incoming Project Requests</h3>
            {incomingRequests.length > 0 && (
              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-[10px] font-bold">
                {incomingRequests.length} Pending
              </span>
            )}
          </div>
          <Link
            to="/freelancer/requests"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {incomingRequests.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-500">
            No pending requests. Make sure your services are active and optimized!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {incomingRequests.map((req) => (
              <div key={req._id} className="py-4 first:pt-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-900">{req.title}</span>
                    <span className="text-xs font-extrabold text-teal-600">${req.budget}</span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1">{req.description}</p>
                  <div className="text-[11px] text-slate-400">
                    From client <span className="font-semibold text-slate-700">{req.client?.name}</span> • Timeline: {req.deliveryDays} Days
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => handleReject(req._id)}
                    className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-lg flex items-center space-x-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Decline</span>
                  </button>
                  <button
                    onClick={() => handleAccept(req._id)}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Accept Request</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FreelancerDashboardOverview;
