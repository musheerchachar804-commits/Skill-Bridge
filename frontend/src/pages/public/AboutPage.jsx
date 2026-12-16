import React from 'react';
import {
  Award,
  Users,
  Code,
  ShieldCheck,
  Zap,
  Cpu,
  Layers,
  Database,
  Globe,
  CheckCircle2
} from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center space-x-2 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-700">
          <Award className="w-4 h-4 text-blue-600" />
          <span>Academic Final Year Software Engineering Project</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
          About <span className="text-blue-600">SkillBridge</span>
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          SkillBridge is an enterprise-grade freelance marketplace and local services platform architected with modern MERN-stack technologies, providing real-time collaboration, role-based governance, and end-to-end milestone management.
        </p>
      </div>

      {/* Authors / Contributors Card */}
      <div className="bg-gradient-to-tr from-[#142B4A] via-[#1A365D] to-[#0F2942] rounded-3xl p-8 sm:p-10 text-white shadow-xl border border-slate-700">
        <div className="max-w-4xl mx-auto">
          <div className="text-center space-y-2 mb-8">
            <span className="text-xs uppercase tracking-widest text-teal-400 font-bold">
              Project Development Team
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">The Engineers Behind SkillBridge</h2>
            <p className="text-xs text-slate-300 max-w-xl mx-auto">
              Developed as a comprehensive final-year software development project by two software engineers dedicated to high-standard software architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Musheer Ahmed */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center font-extrabold text-2xl text-white shadow-lg">
                  MA
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Musheer Ahmed</h3>
                  <div className="inline-block mt-0.5 px-2.5 py-0.5 bg-teal-500/20 text-teal-300 rounded text-xs font-semibold">
                    Roll Number: 527748
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Full-Stack Architecture, RESTful API Engineering, Database Schema Optimization, Security Controls, and Real-Time Socket Systems.
              </p>
            </div>

            {/* Jind Wado */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-blue-500 flex items-center justify-center font-extrabold text-2xl text-white shadow-lg">
                  JW
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Jind Wado</h3>
                  <div className="inline-block mt-0.5 px-2.5 py-0.5 bg-teal-500/20 text-teal-300 rounded text-xs font-semibold">
                    Roll Number: 767166
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                UI/UX Design Systems, Responsive Dashboard Engineering, Frontend State Management, Analytics Visualizations, and Quality Assurance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Stack Showcase */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase tracking-wider text-blue-600 font-bold">Tech Stack</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Engineered with Modern Technologies
          </h2>
          <p className="text-xs text-slate-500">
            A production-proven technology stack designed for performance, modularity, and high maintainability.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center space-y-2 shadow-xs">
            <Code className="w-6 h-6 text-blue-600 mx-auto" />
            <h4 className="text-sm font-bold text-slate-900">React & Vite</h4>
            <p className="text-xs text-slate-500">Lightning fast hot module replacement and client-side rendering.</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center space-y-2 shadow-xs">
            <Layers className="w-6 h-6 text-teal-600 mx-auto" />
            <h4 className="text-sm font-bold text-slate-900">Tailwind CSS</h4>
            <p className="text-xs text-slate-500">Utility-first, responsive, and cohesive SaaS design system.</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center space-y-2 shadow-xs">
            <Cpu className="w-6 h-6 text-indigo-600 mx-auto" />
            <h4 className="text-sm font-bold text-slate-900">Node & Express</h4>
            <p className="text-xs text-slate-500">RESTful MVC backend architecture with JWT authentication.</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center space-y-2 shadow-xs">
            <Database className="w-6 h-6 text-emerald-600 mx-auto" />
            <h4 className="text-sm font-bold text-slate-900">MongoDB & Mongoose</h4>
            <p className="text-xs text-slate-500">Robust schema validations, complex aggregations, and indexes.</p>
          </div>
        </div>
      </div>

      {/* Core Objectives */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 space-y-6">
        <h3 className="text-xl font-bold text-slate-900">Platform Core Capabilities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
          <div className="flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
            <span><strong>Multi-Role Permissions:</strong> Distinct portals for Clients, Freelancers, and Administrators.</span>
          </div>
          <div className="flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
            <span><strong>Real-Time Sockets:</strong> Live chat, presence, typing indicators, and instant notification alerts.</span>
          </div>
          <div className="flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
            <span><strong>Milestone Lifecycle:</strong> Full project request workflow (Pending → In Progress → Deliverables → Confirmation → Reviews).</span>
          </div>
          <div className="flex items-start space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
            <span><strong>Rich Analytics:</strong> Recharts data visualization backed by live MongoDB aggregation pipelines.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
