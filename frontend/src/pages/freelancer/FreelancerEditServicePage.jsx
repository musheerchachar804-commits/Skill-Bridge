import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const FreelancerEditServicePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [status, setStatus] = useState('active');

  // Tiered Packages
  const [basicPrice, setBasicPrice] = useState(50);
  const [basicDays, setBasicDays] = useState(2);
  const [basicRevisions, setBasicRevisions] = useState(1);
  const [basicDesc, setBasicDesc] = useState('');
  const [basicFeatures, setBasicFeatures] = useState('');

  const [stdPrice, setStdPrice] = useState(120);
  const [stdDays, setStdDays] = useState(5);
  const [stdRevisions, setStdRevisions] = useState(3);
  const [stdDesc, setStdDesc] = useState('');
  const [stdFeatures, setStdFeatures] = useState('');

  const [premPrice, setPremPrice] = useState(250);
  const [premDays, setPremDays] = useState(10);
  const [premRevisions, setPremRevisions] = useState(6);
  const [premDesc, setPremDesc] = useState('');
  const [premFeatures, setPremFeatures] = useState('');

  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        const [catRes, servRes] = await Promise.all([
          api.get('/categories'),
          api.get(`/services/${id}`)
        ]);

        if (catRes.data.success) setCategories(catRes.data.data);
        if (servRes.data.success) {
          const s = servRes.data.data.service;
          setTitle(s.title || '');
          setCategory(s.category?._id || s.category || '');
          setDescription(s.description || '');
          setTags((s.tags || []).join(', '));
          setCoverImage(s.coverImage || '');
          setStatus(s.status || 'active');

          const p = s.pricing || {};
          if (p.basic) {
            setBasicPrice(p.basic.price || s.startingPrice || 50);
            setBasicDays(p.basic.deliveryDays || 2);
            setBasicRevisions(p.basic.revisions || 1);
            setBasicDesc(p.basic.description || '');
            setBasicFeatures((p.basic.features || []).join(', '));
          }
          if (p.standard) {
            setStdPrice(p.standard.price || 120);
            setStdDays(p.standard.deliveryDays || 5);
            setStdRevisions(p.standard.revisions || 3);
            setStdDesc(p.standard.description || '');
            setStdFeatures((p.standard.features || []).join(', '));
          }
          if (p.premium) {
            setPremPrice(p.premium.price || 250);
            setPremDays(p.premium.deliveryDays || 10);
            setPremRevisions(p.premium.revisions || 6);
            setPremDesc(p.premium.description || '');
            setPremFeatures((p.premium.features || []).join(', '));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchServiceData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        title,
        category,
        description,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        coverImage,
        status,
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

      const res = await api.put(`/services/${id}`, payload);
      if (res.data.success) {
        navigate('/freelancer/services');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update service.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading service details..." />;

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
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Edit Service</h2>
          <p className="text-xs text-slate-500">Update packages, scope, and pricing details.</p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Service Core Info</h3>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="text-xs font-bold border border-slate-200 rounded-lg px-2.5 py-1 bg-white"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Service Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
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
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-slate-900">Pricing Packages</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Basic */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <span className="font-extrabold text-xs uppercase text-slate-700 block">Basic Package</span>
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
              <span className="font-extrabold text-xs uppercase text-blue-700 block">Standard Package</span>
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
              <span className="font-extrabold text-xs uppercase text-slate-700 block">Premium Package</span>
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
            disabled={saving}
            className="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors disabled:opacity-50"
          >
            {saving ? 'Updating...' : 'Save Service Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FreelancerEditServicePage;
