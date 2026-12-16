import React from 'react';
import ChatInterface from '../../components/common/ChatInterface';

const FreelancerMessagesPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Messages</h2>
        <p className="text-xs text-slate-500 mt-1">
          Chat with clients, discuss custom proposals, and share project updates in real time.
        </p>
      </div>

      <ChatInterface />
    </div>
  );
};

export default FreelancerMessagesPage;
