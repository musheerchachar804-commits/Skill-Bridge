import React from 'react';
import { ShieldCheck, Database, Lock, Award } from 'lucide-react';
import AccountSettings from '../../components/common/AccountSettings';

const AdminSettingsPage = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <AccountSettings />

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Platform Governance & Security</h3>
            <p className="text-xs text-slate-500">
              System configuration and administrative security policies for SkillBridge.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-700 font-bold">
              <Lock className="w-4 h-4 text-blue-600" />
              <span>Admin Registration</span>
            </div>
            <p className="text-slate-500">Public admin self-registration is strictly disabled at the API layer.</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-700 font-bold">
              <Database className="w-4 h-4 text-teal-600" />
              <span>Database Storage</span>
            </div>
            <p className="text-slate-500">MongoDB + Mongoose ODM with indexed collections and JWT cookie sessions.</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
            <div className="flex items-center space-x-1.5 text-slate-700 font-bold">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Project Team</span>
            </div>
            <p className="text-slate-500">Musheer Ahmed (527748) & Jind Wado (767166)</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
