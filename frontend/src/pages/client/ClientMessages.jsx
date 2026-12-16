import React from 'react';
import ChatInterface from '../../components/common/ChatInterface';

const ClientMessages = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Messages</h2>
        <p className="text-xs text-slate-500 mt-1">
          Real-time communications with freelancers regarding your requests and active contracts.
        </p>
      </div>

      <ChatInterface />
    </div>
  );
};

export default ClientMessages;
