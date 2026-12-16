import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  UserCheck,
  Layers,
  FolderKanban,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../../services/api';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const COLORS = ['#2563EB', '#14B8A6', '#F59E0B', '#8B5CF6', '#EC4899', '#10B981'];

const AdminDashboardOverview = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) return <LoadingSpinner text="Aggregating live platform metrics..." />;

  const { counts = {}, monthlyProjects = [], categoryDistribution = [], recentProjects = [], recentUsers = [] } = stats || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
              Admin Control Center
            </span>
            <span className="text-xs text-slate-400">Live Database Synced</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            SkillBridge Platform Overview
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/admin/reports"
            className="px-3.5 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl transition-colors flex items-center space-x-1.5"
          >
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Reports ({counts.pendingReports || 0})</span>
          </Link>
          <Link
            to="/admin/categories"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            Manage Categories
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Total Users"
          value={counts.totalUsers || 0}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Freelancers"
          value={counts.totalFreelancers || 0}
          icon={Briefcase}
          color="teal"
        />
        <StatCard
          title="Clients"
          value={counts.totalClients || 0}
          icon={UserCheck}
          color="indigo"
        />
        <StatCard
          title="Services"
          value={counts.totalServices || 0}
          icon={Layers}
          color="amber"
        />
        <StatCard
          title="Projects"
          value={counts.totalProjects || 0}
          icon={FolderKanban}
          color="rose"
        />
        <StatCard
          title="Volume ($)"
          value={`$${counts.totalPlatformVolume || 0}`}
          icon={DollarSign}
          color="emerald"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Monthly Activity Area Chart */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Project Volume & Activity</h3>
              <p className="text-xs text-slate-500">Aggregated contract creations and budgets</p>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
              Real Aggregations
            </span>
          </div>

          <div className="h-64 w-full">
            {monthlyProjects.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No project activity recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyProjects}>
                  <defs>
                    <linearGradient id="adminVolume" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="_id" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px'
                    }}
                  />
                  <Area type="monotone" dataKey="volume" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#adminVolume)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Category Distribution</h3>
          <p className="text-xs text-slate-500">Service share across categories</p>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {categoryDistribution.map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-slate-700 truncate">{cat.name}</span>
                </div>
                <span className="font-bold text-slate-900">{cat.count} listings</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Platform Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Projects */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Recent Platform Projects</h3>
            <Link to="/admin/projects" className="text-xs font-bold text-blue-600 hover:underline">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {recentProjects.map((p) => (
              <div key={p._id} className="flex items-center justify-between text-xs p-3 bg-slate-50 rounded-2xl">
                <div className="space-y-0.5 truncate pr-2">
                  <span className="font-bold text-slate-900 truncate block">{p.title}</span>
                  <span className="text-[11px] text-slate-500">
                    {p.client?.name} → {p.freelancer?.name}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-extrabold text-teal-600 block">${p.budget}</span>
                  <span className="text-[10px] uppercase font-bold text-slate-500">{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Recent User Registrations</h3>
            <Link to="/admin/users" className="text-xs font-bold text-blue-600 hover:underline">
              Manage Users
            </Link>
          </div>

          <div className="space-y-3">
            {recentUsers.map((u) => (
              <div key={u._id} className="flex items-center justify-between text-xs p-3 bg-slate-50 rounded-2xl">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center uppercase">
                    {u.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 block">{u.name}</span>
                    <span className="text-[11px] text-slate-400">{u.email}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
                    {u.role}
                  </span>
                  <span className="block text-[10px] text-slate-400 mt-0.5">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardOverview;
