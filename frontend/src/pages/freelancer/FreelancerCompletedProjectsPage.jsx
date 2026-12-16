import React, { useState, useEffect } from 'react';
import { CheckCircle2, DollarSign, Star, FileText, ExternalLink, Calendar } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import RatingStars from '../../components/ui/RatingStars';

const FreelancerCompletedProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompleted = async () => {
      try {
        const res = await api.get('/projects/freelancer?status=completed');
        if (res.data.success) {
          setProjects(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompleted();
  }, []);

  if (loading) return <LoadingSpinner text="Loading completed contracts..." />;

  const totalEarnings = projects.reduce((acc, p) => acc + (p.budget || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Completed Projects</h2>
          <p className="text-xs text-slate-500 mt-1">
            Historical portfolio of delivered client contracts and accrued revenue.
          </p>
        </div>

        <div className="px-4 py-2 bg-teal-50 border border-teal-200 rounded-xl text-teal-800 text-xs font-bold flex items-center space-x-1.5">
          <DollarSign className="w-4 h-4 text-teal-600" />
          <span>Total Earned: ${totalEarnings}</span>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed projects yet"
          description="Projects you complete will be recorded here for your earnings history."
          actionText="View Active Projects"
          actionLink="/freelancer/projects/active"
        />
      ) : (
        <div className="space-y-6">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800">
                      Successfully Completed
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      Finished {new Date(proj.completedAt || proj.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{proj.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Earned</span>
                  <span className="text-xl font-extrabold text-emerald-600">+${proj.budget}</span>
                </div>
              </div>

              {/* Client Bar */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl text-xs border border-slate-100">
                <div className="flex items-center space-x-3">
                  {proj.client?.avatar ? (
                    <img src={proj.client.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-300 text-slate-700 font-bold flex items-center justify-center">
                      {proj.client?.name?.charAt(0) || 'C'}
                    </div>
                  )}
                  <div>
                    <span className="font-bold text-slate-900 block">{proj.client?.name}</span>
                    <span className="text-slate-400">{proj.client?.email}</span>
                  </div>
                </div>

                {proj.completionConfirmedByClient ? (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                    ✓ Verified by Client
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-slate-500">
                    Awaiting Client Review
                  </span>
                )}
              </div>

              {/* Deliverables */}
              {proj.deliverables && proj.deliverables.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-700">Delivered Assets:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {proj.deliverables.map((deliv, idx) => (
                      <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                          <span className="font-semibold text-slate-800 truncate">{deliv.title}</span>
                        </div>
                        {deliv.fileUrl && (
                          <a
                            href={deliv.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center space-x-1 shrink-0 ml-2"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FreelancerCompletedProjectsPage;
