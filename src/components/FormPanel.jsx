import React, { useRef } from 'react';
import { Search, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';

export default function FormPanel({
  focusArea,
  setFocusArea,
  emailSubject,
  setEmailSubject,
  emailMessageBody,
  setEmailMessageBody,
  maxLeads,
  setMaxLeads,
  maxEmailsToSend,
  setMaxEmailsToSend,
  scraperMode,
  setScraperMode,
  onSubmit,
  isLoading,
  autoSend,
  setAutoSend
}) {
  const bodyRef = useRef(null);
  const subjectRef = useRef(null);

  const insertVariable = (variableName, targetField) => {
    if (targetField === 'body') {
      const textarea = bodyRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;
      const before = text.substring(0, start);
      const after = text.substring(end, text.length);
      const newValue = before + `{${variableName}}` + after;
      setEmailMessageBody(newValue);
      // Reset focus and cursor
      setTimeout(() => {
        textarea.focus();
        textarea.selectionStart = textarea.selectionEnd = start + variableName.length + 2;
      }, 0);
    } else {
      const input = subjectRef.current;
      if (!input) return;
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const text = input.value;
      const before = text.substring(0, start);
      const after = text.substring(end, text.length);
      const newValue = before + `{${variableName}}` + after;
      setEmailSubject(newValue);
      setTimeout(() => {
        input.focus();
        input.selectionStart = input.selectionEnd = start + variableName.length + 2;
      }, 0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!focusArea.trim()) return;
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl glass-panel border border-slate-800/80 p-6 flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          Outreach Campaign Parameters
        </h2>
      </div>

      {/* Target Niche */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Focus Area / Niche</label>
        <div className="relative">
          <input
            type="text"
            required
            placeholder="e.g. garages in USA, dentists in Austin"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            disabled={isLoading}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg glass-input text-slate-200 placeholder-slate-500 font-medium"
          />
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
        </div>
      </div>

      {/* Scraper Mode & Limits */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Scraper Mode</label>
          <div className="flex bg-slate-900/60 p-0.5 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setScraperMode('demo')}
              disabled={isLoading}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition ${
                scraperMode === 'demo'
                  ? 'bg-gradient-to-r from-indigo-500/80 to-purple-500/80 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Demo Mode
            </button>
            <button
              type="button"
              onClick={() => setScraperMode('real')}
              disabled={isLoading}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition ${
                scraperMode === 'real'
                  ? 'bg-gradient-to-r from-indigo-500/80 to-purple-500/80 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Real Scraper
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Max Leads to Find</label>
          <select
            value={maxLeads}
            onChange={(e) => setMaxLeads(parseInt(e.target.value))}
            disabled={isLoading}
            className="w-full px-3 py-2 rounded-lg glass-input text-slate-200"
          >
            <option value="3">3 leads (Fastest)</option>
            <option value="5">5 leads (Standard)</option>
            <option value="10">10 leads (Thorough)</option>
            <option value="20">20 leads (Deep Crawl)</option>
            <option value="50">50 leads (Super Crawl)</option>
            <option value="100">100 leads (Maximum)</option>
          </select>
        </div>
      </div>

      {/* Bulk Email Sending Count Limit */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Max Emails to Send (Bulk)</label>
        <select
          value={maxEmailsToSend}
          onChange={(e) => setMaxEmailsToSend(parseInt(e.target.value))}
          disabled={isLoading}
          className="w-full px-3 py-2 rounded-lg glass-input text-slate-200"
        >
          <option value="0">All Selected Leads (No Limit)</option>
          <option value="3">Limit to 3 emails</option>
          <option value="5">Limit to 5 emails</option>
          <option value="10">Limit to 10 emails</option>
          <option value="25">Limit to 25 emails</option>
          <option value="50">Limit to 50 emails</option>
        </select>
      </div>

      {/* Email Template Subject */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Subject Template</label>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => insertVariable('company_name', 'subject')}
              className="text-[10px] bg-slate-900/80 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded px-1.5 py-0.5 hover:bg-slate-800/80 transition"
              title="Insert Company Name"
            >
              + Company Name
            </button>
          </div>
        </div>
        <input
          type="text"
          ref={subjectRef}
          required
          placeholder="e.g. Partnership Opportunity for {company_name}"
          value={emailSubject}
          onChange={(e) => setEmailSubject(e.target.value)}
          disabled={isLoading}
          className="w-full px-3 py-2 rounded-lg glass-input text-slate-200 placeholder-slate-500 font-medium text-sm"
        />
      </div>

      {/* Email Template Body */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Message Body Template</label>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => insertVariable('company_name', 'body')}
              className="text-[10px] bg-slate-900/80 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded px-1.5 py-0.5 hover:bg-slate-800/80 transition"
            >
              + Company Name
            </button>
            <button
              type="button"
              onClick={() => insertVariable('website', 'body')}
              className="text-[10px] bg-slate-900/80 text-indigo-400 hover:text-indigo-300 border border-slate-800 rounded px-1.5 py-0.5 hover:bg-slate-800/80 transition"
            >
              + Website
            </button>
          </div>
        </div>
        <textarea
          ref={bodyRef}
          required
          rows={6}
          placeholder="Hi there,

We found your website {website} and loved the work you're doing at {company_name}. 

We help business niches like yours increase conversions..."
          value={emailMessageBody}
          onChange={(e) => setEmailMessageBody(e.target.value)}
          disabled={isLoading}
          className="w-full flex-1 px-3 py-2 rounded-lg glass-input text-slate-200 placeholder-slate-500 text-sm resize-none custom-scrollbar min-h-[140px]"
        />
      </div>

      {/* Auto-Send Outreach Option */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/40 border border-slate-800/80">
        <div className="flex flex-col gap-0.5 pr-2">
          <label htmlFor="autoSendToggle" className="text-xs font-semibold text-slate-200 cursor-pointer">
            Auto-Send Outreach Emails
          </label>
          <span className="text-[10px] text-slate-500 leading-normal">
            Automatically trigger email campaigns immediately after leads are discovered.
          </span>
        </div>
        <button
          type="button"
          id="autoSendToggle"
          onClick={() => setAutoSend(!autoSend)}
          disabled={isLoading}
          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            autoSend ? 'bg-indigo-500' : 'bg-slate-800'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              autoSend ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !focusArea.trim()}
        className="w-full py-2.5 bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 hover:from-indigo-600 hover:via-indigo-700 hover:to-purple-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-indigo-500/20 active:scale-95 disabled:scale-100 disabled:opacity-50 transition flex items-center justify-center gap-2"
      >
        <Search className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        {isLoading 
          ? (scraperMode === 'real' ? 'Crawling & Personalizing...' : 'Simulating Lead Hunt...') 
          : 'Discover & Personalize Leads'
        }
      </button>

      {scraperMode === 'real' && (
        <div className="text-[10px] text-slate-500 flex items-center gap-1 bg-slate-900/40 border border-slate-800/50 rounded-lg p-2 leading-normal select-none">
          <AlertCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
          <span>Real crawling spins up a Puppeteer browser instance on the server, visits target sites, and parses emails. It may take up to 2-3 minutes.</span>
        </div>
      )}
    </form>
  );
}
