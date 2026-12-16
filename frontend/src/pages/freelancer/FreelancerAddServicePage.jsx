import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Layers, Plus, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../../services/api';

const FreelancerAddServicePage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState('');

  // Tiered Packages State
  const [basicPrice, setBasicPrice] = useState(50);
  const [basicDays, setBasicDays] = useState(2);
  const [basicRevisions, setBasicRevisions] = useState(1);
  const [basicDesc, setBasicDesc] = useState('Essential foundational deliverable');
  const [basicFeatures, setBasicFeatures] = useState('Core Feature, Responsive, Source Files');

  const [stdPrice, setStdPrice] = useState(120);
  const [stdDays, setStdDays] = useState(5);
  const [stdRevisions, setStdRevisions] = useState(3);
  const [stdDesc, setStdDesc] = useState('Standard complete package with multiple revisions');
  const [stdFeatures, setStdFeatures] = useState('Core Feature, Multiple Breakpoints, Testing, Support');

  const [premPrice, setPremPrice] = useState(250);
  const [premDays, setPremDays] = useState(10);
  const [premRevisions, setPremRevisions] = useState(6);
  const [premDesc, setPremDesc] = useState('Comprehensive enterprise grade solution with full documentation');
  const [premFeatures, setPremFeatures] = useState('Full Architecture, Priority Delivery, End-to-end Support, Documentation');

  useEffect(() => {
    api.get('/categories')
      .then((res) => {
        if (res.data.success) {
          setCategories(res.data.data);
          if (res.data.data.length > 0) setCategory(res.data.data[0]._id);
        }
      })
      .catch((e) => console.error(e));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        title,
        category,
        description,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        coverImage: coverImage || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
        startingPrice: Number(basicPrice),
        pricing: {
          basic: {
            price: Number(basicPrice),
            deliveryDays: Number(basicDays),
            revisions: Number(basicRevisions),
            description: basicDesc,
            features: basicFeatures.split(',').map((f) => f.trim()).filter(Boolean)
          },
          standard: {
            price: Number(stdPrice),
            deliveryDays: Number(stdDays),
            revisions: Number(stdRevisions),
            description: stdDesc,
            features: stdFeatures.split(',').map((f) => f.trim()).filter(Boolean)
          },
          premium: {
            price: Number(premPrice),
            deliveryDays: Number(premDays),
            revisions: Number(premRevisions),
            description: premDesc,
            features: premFeatures.split(',').map((f) => f.trim()).filter(Boolean)
          }
        }
      };

      const res = await api.post('/services', payload);
      if (res.data.success) {
        navigate('/freelancer/services');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to publish service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <Link
          to="/freelancer/services"
          className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-500"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Add New Service</h2>
          <p className="text-xs text-slate-500">
            Publish a tiered service listing on SkillBridge marketplace.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Info */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Service Overview</h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Service Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. I will design a responsive high-converting SaaS landing page in Figma"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL</label>
              <input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tags (comma separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Figma, UI/UX, Web Design, Responsive, Landing Page"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what the client receives, workflow process, tools used, and guarantees..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* 3-Tier Pricing Packages */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-slate-900">Tiered Pricing Packages</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Basic */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <span className="font-extrabold text-xs uppercase text-slate-700 block">
                Basic Package
              </span>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Price ($)</label>
                <input
                  type="number"
                  required
                  min="5"
                  value={basicPrice}
                  onChange={(e) => setBasicPrice(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Days</label>
                  <input
                    type="number"
                    min="1"
                    value={basicDays}
                    onChange={(e) => setBasicDays(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Revisions</label>
                  <input
                    type="number"
                    min="0"
                    value={basicRevisions}
                    onChange={(e) => setBasicRevisions(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Features</label>
                <textarea
                  rows={2}
                  value={basicFeatures}
                  onChange={(e) => setBasicFeatures(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            {/* Standard */}
            <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/30 space-y-3">
              <span className="font-extrabold text-xs uppercase text-blue-700 block">
                Standard Package (Recommended)
              </span>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Price ($)</label>
                <input
                  type="number"
                  required
                  min="5"
                  value={stdPrice}
                  onChange={(e) => setStdPrice(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Days</label>
                  <input
                    type="number"
                    min="1"
                    value={stdDays}
                    onChange={(e) => setStdDays(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Revisions</label>
                  <input
                    type="number"
                    min="0"
                    value={stdRevisions}
                    onChange={(e) => setStdRevisions(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Features</label>
                <textarea
                  rows={2}
                  value={stdFeatures}
                  onChange={(e) => setStdFeatures(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            {/* Premium */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <span className="font-extrabold text-xs uppercase text-slate-700 block">
                Premium Package
              </span>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Price ($)</label>
                <input
                  type="number"
                  required
                  min="5"
                  value={premPrice}
                  onChange={(e) => setPremPrice(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Days</label>
                  <input
                    type="number"
                    min="1"
                    value={premDays}
                    onChange={(e) => setPremDays(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Revisions</label>
                  <input
                    type="number"
                    min="0"
                    value={premRevisions}
                    onChange={(e) => setPremRevisions(e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Features</label>
                <textarea
                  rows={2}
                  value={premFeatures}
                  onChange={(e) => setPremFeatures(e.target.value)}
                  className="w-full px-2 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3">
          <Link
            to="/freelancer/services"
            className="px-5 py-2.5 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors disabled:opacity-50"
          >
            {loading ? 'Publishing...' : 'Publish Service Listing'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FreelancerAddServicePage;
