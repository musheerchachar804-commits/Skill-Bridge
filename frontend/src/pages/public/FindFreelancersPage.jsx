import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, ArrowUpDown, RotateCcw, Users } from 'lucide-react';
import api from '../../services/api';
import FreelancerCard from '../../components/cards/FreelancerCard';
import { CardSkeleton } from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const FindFreelancersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [freelancers, setFreelancers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [skill, setSkill] = useState(searchParams.get('skill') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [minRate, setMinRate] = useState(searchParams.get('minRate') || '');
  const [maxRate, setMaxRate] = useState(searchParams.get('maxRate') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    api.get('/categories')
      .then((res) => {
        if (res.data.success) setCategories(res.data.data);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const fetchFreelancers = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (category) params.set('category', category);
        if (skill) params.set('skill', skill);
        if (location) params.set('location', location);
        if (minRate) params.set('minRate', minRate);
        if (maxRate) params.set('maxRate', maxRate);
        if (sort) params.set('sort', sort);
        params.set('page', page);
        params.set('limit', 8);

        setSearchParams(params);

        const res = await api.get(`/freelancers?${params.toString()}`);
        if (res.data.success) {
          setFreelancers(res.data.data);
          setPagination(res.data.pagination);
        }
      } catch (err) {
        console.error('Error fetching freelancers:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFreelancers();
  }, [search, category, skill, location, minRate, maxRate, sort, page]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('');
    setSkill('');
    setLocation('');
    setMinRate('');
    setMaxRate('');
    setSort('rating');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Find Freelancers & Local Experts
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse verified talent profiles, compare portfolios, and hire professionals directly.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
          <span className="text-teal-600 font-bold">{pagination.total}</span> professionals available
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by freelancer name, title, or skills..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-4 flex items-center space-x-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value); setPage(1); }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="rating">Top Rated First</option>
              <option value="rate_asc">Hourly Rate: Low to High</option>
              <option value="rate_desc">Hourly Rate: High to Low</option>
              <option value="newest">Recently Joined</option>
            </select>
          </div>
        </div>

        {/* Extended filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white focus:outline-none focus:border-blue-500"
            >
              <option value="">All Fields</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Specific Skill
            </label>
            <input
              type="text"
              placeholder="e.g. React, Figma, Pipe Fitting"
              value={skill}
              onChange={(e) => { setSkill(e.target.value); setPage(1); }}
              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Location / City
            </label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="e.g. Austin, Seattle"
                value={location}
                onChange={(e) => { setLocation(e.target.value); setPage(1); }}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-end space-x-2">
            <div className="flex-1">
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Max Hourly ($)
              </label>
              <input
                type="number"
                placeholder="e.g. 100"
                value={maxRate}
                onChange={(e) => { setMaxRate(e.target.value); setPage(1); }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              onClick={handleResetFilters}
              title="Reset filters"
              className="p-2 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg shrink-0 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Freelancers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : freelancers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No freelancers match your criteria"
          description="Try broadening your skill keywords or resetting your location and rate filters."
          actionText="Reset Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {freelancers.map((profile) => (
            <FreelancerCard key={profile._id} profile={profile} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={pagination.page <= 1}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            Previous
          </button>
          <div className="text-xs font-medium text-slate-600">
            Page <span className="font-bold text-slate-900">{pagination.page}</span> of {pagination.totalPages}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={pagination.page >= pagination.totalPages}
            className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default FindFreelancersPage;
