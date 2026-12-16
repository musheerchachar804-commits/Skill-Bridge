import React, { useState, useEffect } from 'react';
import { Image, PlusCircle, Trash2, ExternalLink, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

const FreelancerPortfolioPage = () => {
  const { freelancerProfile, refreshFreelancerProfile } = useAuth();
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // New item form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [image, setImage] = useState('');
  const [technologies, setTechnologies] = useState('');

  useEffect(() => {
    if (freelancerProfile?.portfolio) {
      setPortfolio(freelancerProfile.portfolio);
      setLoading(false);
    } else {
      api.get('/auth/me').then((res) => {
        if (res.data.freelancerProfile) {
          setPortfolio(res.data.freelancerProfile.portfolio || []);
        }
        setLoading(false);
      });
    }
  }, [freelancerProfile]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await api.post('/freelancers/portfolio', {
        title,
        description,
        projectUrl,
        image,
        technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean)
      });

      if (res.data.success) {
        setPortfolio(res.data.data);
        refreshFreelancerProfile();
        setModalOpen(false);
        setTitle('');
        setDescription('');
        setProjectUrl('');
        setImage('');
        setTechnologies('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add portfolio item.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      const res = await api.delete(`/freelancers/portfolio/${itemId}`);
      if (res.data.success) {
        setPortfolio(res.data.data);
        refreshFreelancerProfile();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner text="Loading portfolio items..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Portfolio Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Showcase your best past projects, case studies, and live deliverables to win more clients.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center space-x-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {portfolio.length === 0 ? (
        <EmptyState
          icon={Image}
          title="No portfolio items added yet"
          description="Build credibility by showing prospective clients examples of your previous accomplishments."
          actionText="Add First Project"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolio.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-slate-100 overflow-hidden relative">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80'}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleDeleteItem(item._id)}
                    className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-lg transition-colors"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs bg-slate-50/50">
                <div className="flex flex-wrap gap-1">
                  {(item.technologies || []).slice(0, 3).map((t, idx) => (
                    <span key={idx} className="text-[10px] bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded">
                      {t}
                    </span>
                  ))}
                </div>

                {item.projectUrl && (
                  <a
                    href={item.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-bold hover:underline flex items-center space-x-1"
                  >
                    <span>Live URL</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Portfolio Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Portfolio Project"
      >
        <form onSubmit={handleAddItem} className="space-y-4">
          {error && (
            <div className="p-2.5 bg-red-50 text-red-600 rounded-lg text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Project Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fintech Mobile App Design"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Preview Image URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Project URL / Repository</label>
            <input
              type="url"
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              placeholder="https://github.com/... or https://figma.com/..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Technologies Used (comma separated)</label>
            <input
              type="text"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              placeholder="React, Figma, Tailwind, Docker"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description / Results</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the client problem solved, key features built, and deliverables provided..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-xs"
            >
              {submitting ? 'Adding...' : 'Add Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FreelancerPortfolioPage;
