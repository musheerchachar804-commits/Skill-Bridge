import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  PlayCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import {
  AreaChart,
  Area,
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

const ClientDashboardOverview = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects/client');
        if (res.data.success) {
          setProjects(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching client projects:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading client analytics..." />;
  }

  // Calculate stats from actual DB records
  const totalRequests = projects.length;
  const pendingRequests = projects.filter((p) => p.status === 'pending').length;
  const activeProjects = projects.filter((p) => ['accepted', 'in_progress'].includes(p.status)).length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;

  // Aggregate real monthly spending and project counts from DB records
  const monthlyMap = new Map();
  projects.forEach((p) => {
    const d = new Date(p.createdAt || Date.now());
    const key = d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    const entry = monthlyMap.get(key) || { month: key, spending: 0, projects: 0, sortKey: d.getFullYear() * 100 + d.getMonth() };
    entry.spending += Number(p.budget) || 0;
    entry.projects += 1;
    monthlyMap.set(key, entry);
  });
  const chartData = Array.from(monthlyMap.values()).sort((a, b) => a.sortKey - b.sortKey);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">Pending</span>;
      case 'in_progress':
      case 'accepted':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">In Progress</span>;
      case 'completed':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">Completed</span>;
      case 'rejected':
      case 'cancelled':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-100 text-rose-800">{status}</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {user?.name}! 👋
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track your ongoing requests, active development milestones, and project budgets.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/services"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            Explore Services
          </Link>
          <Link
            to="/freelancers"
            className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors"
          >
            Find Talent
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Requests"
          value={totalRequests}
          icon={Send}
          color="blue"
        />
        <StatCard
          title="Pending Approval"
          value={pendingRequests}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Active Projects"
          value={activeProjects}
          icon={PlayCircle}
          color="indigo"
        />
        <StatCard
          title="Completed Work"
          value={completedProjects}
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Analytics Chart */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Project Expenditure & Activity</h3>
            <p className="text-xs text-slate-500">Monthly budget volume in USD</p>
          </div>
          <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-md">
            Live Aggregated
          </span>
        </div>

        <div className="h-64 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No project expenditure data yet. Submit a project request to see live metrics.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="spending"
                  stroke="#2563EB"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSpend)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Projects Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-base font-bold text-slate-900">Recent Projects & Requests</h3>
          <Link
            to="/client/requests"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All Requests</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500">
            You have not submitted any project requests yet.{' '}
            <Link to="/services" className="text-blue-600 font-bold underline">
              Browse services now
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Project Title</th>
                  <th className="py-3 px-4">Freelancer</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.slice(0, 5).map((proj) => (
                  <tr key={proj._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">
                      {proj.title}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        {proj.freelancer?.avatar ? (
                          <img src={proj.freelancer.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                            {proj.freelancer?.name?.charAt(0) || 'F'}
                          </div>
                        )}
                        <span className="font-medium text-slate-700">{proj.freelancer?.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">${proj.budget}</td>
                    <td className="py-3 px-4">{getStatusBadge(proj.status)}</td>
                    <td className="py-3 px-4 text-right">
                      {proj.status === 'in_progress' ? (
                        <Link
                          to="/client/projects/active"
                          className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-bold"
                        >
                          Track Work
                        </Link>
                      ) : proj.status === 'completed' ? (
                        <Link
                          to="/client/projects/completed"
                          className="px-3 py-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg font-bold"
                        >
                          Review & Details
                        </Link>
                      ) : (
                        <Link
                          to="/client/requests"
                          className="px-3 py-1 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-lg font-semibold"
                        >
                          View Request
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboardOverview;
