import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Zap,
  Star,
  Users,
  Briefcase,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import api from '../../services/api';
import ServiceCard from '../../components/cards/ServiceCard';
import FreelancerCard from '../../components/cards/FreelancerCard';
import CategoryCard from '../../components/cards/CategoryCard';
import { CardSkeleton } from '../../components/common/LoadingSpinner';

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [topFreelancers, setTopFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [catRes, servRes, freeRes] = await Promise.all([
          api.get('/categories'),
          api.get('/services?limit=6&sort=rating'),
          api.get('/freelancers?limit=4&sort=rating')
        ]);

        if (catRes.data.success) setCategories(catRes.data.data.slice(0, 8));
        if (servRes.data.success) setFeaturedServices(servRes.data.data);
        if (freeRes.data.success) setTopFreelancers(freeRes.data.data);
      } catch (err) {
        console.error('Home data load error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/services?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/services');
    }
  };

  return (
    <div className="space-y-16 lg:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-[#142B4A] via-[#12243e] to-[#F8FAFC] text-white pt-16 pb-24 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 bg-slate-800/80 border border-teal-500/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-teal-300">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span>Smart Freelance & Local Services Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
              Discover Top Freelancers &{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                Local Experts
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Connect directly with verified software engineers, UI/UX designers, plumbers, marketers, and local professionals. Submit requests, collaborate in real time, and get work done.
            </p>

            {/* Main Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-2 bg-white/95 backdrop-blur-md p-2 rounded-2xl shadow-2xl border border-slate-200"
            >
              <div className="relative flex-1 w-full flex items-center pl-3">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search for any service, skill (e.g. MERN, Figma, Plumbing)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Popular tags */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-slate-400">Popular:</span>
              {['Web Development', 'UI/UX Design', 'Emergency Plumbing', 'Mobile Apps', 'SEO Copywriting'].map((item) => (
                <button
                  key={item}
                  onClick={() => navigate(`/services?search=${encodeURIComponent(item)}`)}
                  className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700 rounded-md border border-slate-700 transition-colors text-slate-300"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-14 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center">
            <div>
              <div className="text-2xl font-bold text-white">100%</div>
              <div className="text-xs text-slate-400 mt-0.5">Verified Pros</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-teal-300">Fast Delivery</div>
              <div className="text-xs text-slate-400 mt-0.5">Track Milestones</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-400">Real-Time</div>
              <div className="text-xs text-slate-400 mt-0.5">Socket Chat & Alerts</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-300">4.9 ★</div>
              <div className="text-xs text-slate-400 mt-0.5">Average Satisfaction</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Categories</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Explore Professional Services
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse across top freelance industries and essential local trade expertise.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center space-x-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            categories.map((cat) => <CategoryCard key={cat._id} category={cat} />)
          )}
        </div>
      </section>

      {/* Featured Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Marketplace</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Service Listings
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Hand-picked high-demand digital and local services with upfront pricing.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center space-x-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <span>Explore All Services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array(3).fill(0).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            featuredServices.map((service) => <ServiceCard key={service._id} service={service} />)
          )}
        </div>
      </section>

      {/* Top-Rated Freelancers */}
      <section className="bg-slate-100/60 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Top Talent</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Highest-Rated Service Providers
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Collaborate with verified freelancers with proven ratings and delivered projects.
              </p>
            </div>
            <Link
              to="/freelancers"
              className="inline-flex items-center space-x-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>See All Freelancers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              Array(4).fill(0).map((_, i) => <CardSkeleton key={i} />)
            ) : (
              topFreelancers.map((profile) => (
                <FreelancerCard key={profile._id} profile={profile} />
              ))
            )}
          </div>
        </div>
      </section>

      {/* How SkillBridge Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Streamlined Workflow</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            How SkillBridge Works
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            A transparent, professional lifecycle from initial discovery to successful milestone completion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 font-bold text-lg flex items-center justify-center mx-auto">
              1
            </div>
            <h3 className="text-base font-bold text-slate-900">Discover & Submit Request</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Browse services or find specialized freelancers. Submit your exact project requirements, delivery timeline, and budget.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 font-bold text-lg flex items-center justify-center mx-auto">
              2
            </div>
            <h3 className="text-base font-bold text-slate-900">Direct Chat & Milestone Progress</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Freelancer reviews and accepts the request. Track deliverables, upload project assets, and chat in real-time with Socket.IO.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 font-bold text-lg flex items-center justify-center mx-auto">
              3
            </div>
            <h3 className="text-base font-bold text-slate-900">Confirm & Review</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Once deliverables are submitted, confirm completion, release payout credit, and submit a transparent verified review.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#142B4A] to-[#1E3A5F] rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to take your projects to the next level?
            </h3>
            <p className="text-sm text-slate-300 max-w-lg">
              Sign up today as a client to hire talent or publish your services as a verified freelancer.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/register"
              className="px-6 py-3 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm rounded-xl shadow transition-all text-center"
            >
              Get Started Free
            </Link>
            <Link
              to="/services"
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl border border-white/20 transition-all text-center"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
