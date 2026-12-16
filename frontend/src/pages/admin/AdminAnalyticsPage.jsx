import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, Users, Layers, FolderKanban, DollarSign, Star } from 'lucide-react';
import api from '../../services/api';
import StatCard from '../../components/ui/StatCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const COLORS = ['#2563EB', '#14B8A6', '#F59E0B', '#8B5CF6', '#EC4899', '#10B981'];

const AdminAnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner text="Loading platform analytics..." />;

  const {
    counts = {},
    monthlyProjects = [],
    categoryDistribution = [],
    projectStatusBreakdown = [],
    topFreelancers = []
  } = stats || {};

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center space-x-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
            Live Database Telemetry
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
          Platform Analytics & Insights
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Real-time MongoDB aggregations across user growth, project lifecycles, and marketplace categories.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard title="Completed Volume" value={`$${counts.totalPlatformVolume || 0}`} icon={DollarSign} color="emerald" />
        <StatCard title="Active Contracts" value={counts.activeProjects || 0} icon={FolderKanban} color="blue" />
        <StatCard title="Total Reviews" value={counts.totalReviews || 0} icon={Star} color="amber" />
        <StatCard title="Open Reports" value={counts.pendingReports || 0} icon={TrendingUp} color="rose" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Monthly Project Volume ($)</h3>
            <p className="text-xs text-slate-500">Contract value created per month</p>
          </div>
          {monthlyProjects.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              No monthly project records yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyProjects}>
                  <defs>
                    <linearGradient id="analyticsVol" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="_id" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="volume" stroke="#14B8A6" strokeWidth={3} fill="url(#analyticsVol)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Project Status Breakdown</h3>
            <p className="text-xs text-slate-500">Distribution across workflow states</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatusBreakdown}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="status" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Services by Category</h3>
            <p className="text-xs text-slate-500">Active marketplace supply</p>
          </div>
          {categoryDistribution.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400">
              No category service data yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {categoryDistribution.map((entry, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Top Performing Freelancers</h3>
            <p className="text-xs text-slate-500">Ranked by earnings and client ratings</p>
          </div>

          {topFreelancers.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No freelancer records available.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {topFreelancers.map((fp) => (
                <div key={fp._id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    {fp.user?.avatar ? (
                      <img src={fp.user.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center">
                        {fp.user?.name?.charAt(0) || 'F'}
                      </div>
                    )}
                    <div>
                      <span className="font-bold text-slate-900 block">{fp.user?.name}</span>
                      <span className="text-[11px] text-slate-500">{fp.title}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-emerald-600 block">${fp.earnings || 0}</span>
                    <span className="text-[11px] text-amber-500 font-bold">
                      ★ {fp.rating || 5.0} ({fp.completedProjectsCount || 0} jobs)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
