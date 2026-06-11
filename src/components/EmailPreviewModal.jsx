import React from 'react';
import { X, Send, Eye, FileText, CheckCircle2 } from 'lucide-react';

export default function EmailPreviewModal({ isOpen, onClose, lead, onSend }) {
  if (!isOpen || !lead) return null;

  const handleSend = () => {
    onSend(lead);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl glass-panel shadow-glass border border-slate-700/50 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-purple-400" />
            <div>
              <h2 className="text-lg font-bold tracking-wide">Email Personalization Preview</h2>
              <p className="text-xs text-slate-400">Target Lead: {lead.companyName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview Content */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-4 text-sm">
          {/* Metadata Block */}
          <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-medium w-16">To:</span>
              <span className="text-indigo-300 font-mono select-all">{lead.emailAddress}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-medium w-16">Subject:</span>
              <span className="text-slate-200 font-semibold">{lead.personalizedSubject}</span>
            </div>
            {lead.website && (
              <div className="flex items-center gap-3 text-xs border-t border-slate-800 pt-2 mt-1">
                <span className="text-slate-500 font-medium w-16">Website:</span>
                <a 
                  href={lead.website} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-slate-400 hover:text-indigo-400 hover:underline truncate"
                >
                  {lead.website}
                </a>
              </div>
            )}
          </div>

          {/* Email Body Panel */}
          <div>
            <label className="block text-slate-400 font-medium mb-2 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-purple-400" />
              Outreach Message Body
            </label>
            <div className="w-full bg-slate-900/40 rounded-xl border border-slate-800/80 p-5 font-sans leading-relaxed text-slate-200 whitespace-pre-wrap select-text h-64 overflow-y-auto custom-scrollbar">
              {lead.personalizedBody}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-3">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Variables like <strong>company_name</strong> have been replaced with <strong>"{lead.companyName}"</strong>.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-slate-800 bg-slate-900/20">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            Close
          </button>
          <button
            onClick={handleSend}
            disabled={lead.status === 'Sent' || lead.status === 'Sending'}
            className="px-5 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 active:scale-95 text-white font-medium rounded-lg shadow-lg hover:shadow-purple-500/20 transition flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {lead.status === 'Sent' ? 'Resend Email' : 'Send Email'}
          </button>
        </div>

      </div>
    </div>
  );
}
