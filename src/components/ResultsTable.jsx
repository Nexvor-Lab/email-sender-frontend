import React, { useState } from 'react';
import { Mail, Eye, Download, CheckSquare, Square, Edit2, Check, X, ExternalLink, RefreshCw, HelpCircle } from 'lucide-react';

export default function ResultsTable({
  leads,
  onUpdateLeadEmail,
  onSendEmail,
  onPreviewLead,
  selectedLeads,
  setSelectedLeads,
  onSendBulk,
  isBulkSending,
  maxEmailsToSend
}) {
  const [editingId, setEditingId] = useState(null);
  const [editVal, setEditVal] = useState('');

  // Row selection helpers
  const handleSelectAll = () => {
    if (selectedLeads.length === leads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(leads.map(l => l.id));
    }
  };

  const handleSelectRow = (id) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter(item => item !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  const startEdit = (lead) => {
    setEditingId(lead.id);
    setEditVal(lead.emailAddress);
  };

  const saveEdit = (id) => {
    if (!editVal.trim()) return;
    onUpdateLeadEmail(id, editVal.trim());
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  // CSV Export helper
  const exportToCSV = () => {
    const targetLeads = selectedLeads.length > 0
      ? leads.filter(l => selectedLeads.includes(l.id))
      : leads;
    
    if (targetLeads.length === 0) return;

    const headers = ['Company Name', 'Email Address', 'Website', 'Outreach Status', 'Niche'];
    const rows = targetLeads.map(l => [
      l.companyName,
      l.emailAddress,
      l.website,
      l.status,
      l.niche
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `discovered_leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (lead) => {
    switch (lead.status) {
      case 'Sending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <RefreshCw className="w-3 h-3 animate-spin" />
            Sending
          </span>
        );
      case 'Sent':
        return (
          <div className="flex flex-col gap-1 items-start">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Sent
            </span>
            {lead.testUrl && (
              <a 
                href={lead.testUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[10px] text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-0.5"
                title="View in Ethereal Sandbox"
              >
                View Sent Mail <ExternalLink className="w-2.5 h-2.5" />
              </a>
            )}
          </div>
        );
      case 'Failed':
        return (
          <div className="flex flex-col gap-1 items-start max-w-[150px]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20" title={lead.error}>
              Failed
            </span>
            {lead.error && (
              <span className="text-[10px] text-slate-500 truncate w-full" title={lead.error}>
                {lead.error}
              </span>
            )}
          </div>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-800">
            Pending
          </span>
        );
    }
  };

  return (
    <div className="rounded-xl glass-panel border border-slate-800/80 overflow-hidden flex flex-col flex-1 relative min-h-[300px]">
      
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/20">
        <div>
          <h2 className="text-base font-bold text-slate-100">Discovered Outreach Targets</h2>
          <p className="text-xs text-slate-400 mt-0.5">Manage and send personalized campaigns to leads.</p>
        </div>
        
        {leads.length > 0 && (
          <button
            onClick={exportToCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV ({selectedLeads.length > 0 ? selectedLeads.length : leads.length})
          </button>
        )}
      </div>

      {/* Leads Table */}
      <div className="flex-1 overflow-x-auto custom-scrollbar">
        {leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center text-slate-500 space-y-3">
            <div className="p-4 bg-slate-900/40 rounded-full border border-slate-800">
              <Mail className="w-8 h-8 text-indigo-400/70" />
            </div>
            <div>
              <p className="font-semibold text-slate-300">No leads compiled yet</p>
              <p className="text-xs max-w-sm mx-auto mt-1">
                Enter a target focus area in the parameters form (e.g. "bakeries in Los Angeles") and click search to start gathering outreach data.
              </p>
            </div>
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800/60 bg-slate-900/40 text-slate-400 font-semibold text-xs tracking-wider uppercase select-none">
                <th className="py-3.5 px-6 w-12 text-center">
                  <button onClick={handleSelectAll} className="text-slate-400 hover:text-slate-200 transition">
                    {selectedLeads.length === leads.length ? (
                      <CheckSquare className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3.5 px-4">Company Name</th>
                <th className="py-3.5 px-4 w-[280px]">Email Address</th>
                <th className="py-3.5 px-4">Website</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 bg-slate-900/5">
              {leads.map((lead) => (
                <tr 
                  key={lead.id} 
                  className={`group transition hover:bg-slate-900/20 ${selectedLeads.includes(lead.id) ? 'bg-indigo-500/5' : ''}`}
                >
                  {/* Checkbox */}
                  <td className="py-4 px-6 text-center select-none">
                    <button onClick={() => handleSelectRow(lead.id)} className="text-slate-400 group-hover:text-slate-300 transition">
                      {selectedLeads.includes(lead.id) ? (
                        <CheckSquare className="w-4 h-4 text-indigo-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-600 group-hover:text-slate-400" />
                      )}
                    </button>
                  </td>

                  {/* Company Name */}
                  <td className="py-4 px-4 font-semibold text-slate-200">
                    <div className="flex flex-col">
                      <span>{lead.companyName}</span>
                      {lead.isDemo && (
                        <span className="text-[9px] text-purple-400 font-mono tracking-wider mt-0.5">DEMO DATA</span>
                      )}
                      {!lead.isDemo && !lead.emailFound && (
                        <span className="text-[9px] text-amber-500 font-mono tracking-wider mt-0.5" title="Fallback domain email was generated.">FALLBACK EMAIL</span>
                      )}
                    </div>
                  </td>

                  {/* Email Address (Editable) */}
                  <td className="py-4 px-4 font-mono text-xs text-indigo-300">
                    {editingId === lead.id ? (
                      <div className="flex items-center gap-1.5 bg-slate-950/80 px-2 py-1 rounded-lg border border-slate-700 w-full">
                        <input
                          type="text"
                          value={editVal}
                          onChange={(e) => setEditVal(e.target.value)}
                          className="bg-transparent border-none outline-none text-slate-200 w-full font-mono text-xs focus:ring-0 p-0"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(lead.id);
                            if (e.key === 'Escape') cancelEdit();
                          }}
                        />
                        <button onClick={() => saveEdit(lead.id)} className="text-emerald-400 hover:text-emerald-300 transition">
                          <Check className="w-4 h-4" />
                        </button>
                        <button onClick={cancelEdit} className="text-slate-400 hover:text-slate-300 transition">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 group/email justify-between pr-4">
                        <span className="truncate max-w-[200px]" title={lead.emailAddress}>{lead.emailAddress}</span>
                        <button 
                          onClick={() => startEdit(lead)} 
                          className="opacity-0 group-hover/email:opacity-100 hover:text-white text-slate-500 transition p-0.5 rounded hover:bg-slate-800"
                          title="Edit Email"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </td>

                  {/* Website Link */}
                  <td className="py-4 px-4 text-xs text-slate-400">
                    {lead.website ? (
                      <a
                        href={lead.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-indigo-400 hover:underline transition max-w-[150px] truncate"
                      >
                        {lead.website.replace(/^https?:\/\/(www\.)?/, '')}
                        <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
                      </a>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>

                  {/* Status Badge */}
                  <td className="py-4 px-4">{getStatusBadge(lead)}</td>

                  {/* Actions */}
                  <td className="py-4 px-6 text-right select-none">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onPreviewLead(lead)}
                        className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-slate-800 text-slate-400 hover:text-white transition"
                        title="Preview Personalized Email"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onSendEmail(lead)}
                        disabled={lead.status === 'Sending' || isBulkSending}
                        className="p-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 active:scale-95 disabled:scale-100 disabled:opacity-50 transition"
                        title="Send Email Now"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Floating Selected Bulk Action Bar */}
      {selectedLeads.length > 0 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 w-11/12 max-w-xl py-3 px-5 rounded-full bg-slate-900 border border-indigo-500/30 shadow-2xl flex items-center justify-between text-xs font-semibold animate-in slide-in-from-bottom-2 duration-300 z-10">
          <div className="flex items-center gap-2 text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
            <span>
              {selectedLeads.length} leads selected
              {maxEmailsToSend > 0 && ` (limit: first ${Math.min(maxEmailsToSend, selectedLeads.length)})`}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedLeads([])}
              className="text-slate-400 hover:text-white font-medium"
            >
              Cancel
            </button>
            <button
              onClick={onSendBulk}
              disabled={isBulkSending}
              className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white rounded-full flex items-center gap-1.5 transition active:scale-95 disabled:scale-100"
            >
              <Mail className="w-3.5 h-3.5" />
              {isBulkSending ? 'Sending Bulk...' : 'Send Outreach'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
