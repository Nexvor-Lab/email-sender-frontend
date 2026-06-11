import React, { useState, useEffect } from 'react';
import { Mail, Settings, Send, ShieldAlert, Sparkles, Terminal } from 'lucide-react';
import Stats from './Stats';
import FormPanel from './FormPanel';
import ResultsTable from './ResultsTable';
import LogPanel from './LogPanel';
import SettingsModal from './SettingsModal';
import EmailPreviewModal from './EmailPreviewModal';
import { 
  searchLeads, 
  sendOutreachEmail, 
  getBackendSettings, 
  getLogsStreamUrl 
} from '../api';

export default function Dashboard() {
  // Session ID for SSE logs routing
  const [sessionId] = useState(() => 'sess_' + Math.random().toString(36).substring(2, 9));
  
  // App States
  const [focusArea, setFocusArea] = useState('garages in USA');
  const [emailSubject, setEmailSubject] = useState('Partnership opportunity for {company_name}');
  const [emailMessageBody, setEmailMessageBody] = useState(
`Hi there,

We found your website {website} and loved the work you're doing at {company_name}. 

We help business niches like yours increase conversions and generate more customers. I'd love to chat with you briefly about how we can support {company_name}.

Do you have 5 minutes for a quick call sometime this week?

Best regards,
Outreach Team`
  );
  
  const [leads, setLeads] = useState([]);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [logs, setLogs] = useState([]);
  const [maxLeads, setMaxLeads] = useState(5);
  const [maxEmailsToSend, setMaxEmailsToSend] = useState(10);
  const [scraperMode, setScraperMode] = useState('demo');
  const [isLoading, setIsLoading] = useState(false);
  const [isBulkSending, setIsBulkSending] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [previewLead, setPreviewLead] = useState(null);
  const [autoSend, setAutoSend] = useState(false);
  
  const [settings, setSettings] = useState({
    mode: 'smtp',
    smtp: { host: '', port: '587', secure: false, user: '', pass: '', senderName: 'Lead Outreach', senderEmail: '' },
    resend: { apiKey: '', senderName: 'Lead Outreach', senderEmail: 'onboarding@resend.dev' },
    sendgrid: { apiKey: '', senderName: 'Lead Outreach', senderEmail: '' }
  });

  // Load server settings on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const serverSettings = await getBackendSettings();
        if (serverSettings && serverSettings.mode) {
          setSettings(serverSettings);
        }
      } catch (err) {
        console.error('Failed to load server settings:', err);
      }
    }
    loadSettings();
  }, []);

  // Logger helper
  const addLocalLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, message }]);
  };

  // Search Submit Handler
  const handleSearch = async () => {
    setIsLoading(true);
    setSelectedLeads([]);
    setLogs([]); // Reset log console
    
    let eventSource = null;
    try {
      // Connect to Server Sent Events for log streaming
      const sseUrl = getLogsStreamUrl(sessionId);
      eventSource = new EventSource(sseUrl);
      
      eventSource.onmessage = (event) => {
        try {
          const logData = JSON.parse(event.data);
          setLogs(prev => [...prev, logData]);
        } catch (e) {
          console.error('Failed to parse log SSE data:', e);
        }
      };

      eventSource.onerror = () => {
        // SSE might disconnect normally at request end, so handle silently
        if (eventSource) {
          eventSource.close();
        }
      };

      const result = await searchLeads({
        sessionId,
        focusArea,
        emailSubject,
        emailMessageBody,
        maxLeads,
        mode: scraperMode
      });

      const foundLeads = result.leads || [];
      setLeads(foundLeads);
      addLocalLog(`[Success] Discovered ${foundLeads.length} matching leads.`);

      if (eventSource) {
        eventSource.close();
        eventSource = null;
      }
      setIsLoading(false);

      if (autoSend && foundLeads.length > 0) {
        await autoSendCampaign(foundLeads);
      }
    } catch (err) {
      addLocalLog(`[Error] Search process failed: ${err.message}`);
    } finally {
      setIsLoading(false);
      if (eventSource) {
        eventSource.close();
      }
    }
  };

  // Update lead email inline
  const handleUpdateLeadEmail = (id, newEmail) => {
    setLeads(prevLeads => 
      prevLeads.map(lead => {
        if (lead.id === id) {
          // Re-personalize templates for edited email if needed
          const vars = {
            company_name: lead.companyName,
            name: 'Owner',
            website: lead.website,
            email: newEmail,
            niche: lead.niche
          };
          const personalizedSubject = lead.personalizedSubject; // subject generally stays same
          // replace {email} variable if it is in the body
          const personalizedBody = emailMessageBody.replace(/{email}/g, newEmail);

          return {
            ...lead,
            emailAddress: newEmail,
            personalizedBody: lead.personalizedBody.replace(lead.emailAddress, newEmail)
          };
        }
        return lead;
      })
    );
    addLocalLog(`Updated email address for lead.`);
  };

  // Send Single Email
  const handleSendSingleEmail = async (lead) => {
    // Set status to sending
    setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'Sending', error: null } : l));
    addLocalLog(`Outbox: Preparing outreach email to "${lead.companyName}" <${lead.emailAddress}>...`);

    try {
      const response = await sendOutreachEmail({
        recipientEmail: lead.emailAddress,
        subject: lead.personalizedSubject,
        body: lead.personalizedBody,
        settings
      });

      const deliveryInfo = response.result;
      
      setLeads(prev => prev.map(l => {
        if (l.id === lead.id) {
          return { 
            ...l, 
            status: 'Sent', 
            testUrl: deliveryInfo.testUrl || null 
          };
        }
        return l;
      }));

      if (deliveryInfo.testUrl) {
        addLocalLog(`[Success] Email sent to "${lead.companyName}" via ${deliveryInfo.provider}. Test sandbox view: ${deliveryInfo.testUrl}`);
      } else {
        addLocalLog(`[Success] Email successfully delivered to "${lead.companyName}" via ${deliveryInfo.provider}.`);
      }
    } catch (err) {
      setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'Failed', error: err.message } : l));
      addLocalLog(`[Error] Delivery failure to "${lead.companyName}": ${err.message}`);
    }
  };

  // Auto Send Campaign
  const autoSendCampaign = async (leadsToEmail) => {
    setIsBulkSending(true);
    const limit = maxEmailsToSend > 0 ? Math.min(maxEmailsToSend, leadsToEmail.length) : leadsToEmail.length;
    addLocalLog(`[Notice] Auto-Send Campaign: Initiating outreach for ${limit} leads...`);

    let sentCount = 0;
    for (let i = 0; i < leadsToEmail.length; i++) {
      if (maxEmailsToSend > 0 && sentCount >= maxEmailsToSend) {
        addLocalLog(`[Notice] Auto-Send Campaign: Reached limit of ${maxEmailsToSend} emails.`);
        break;
      }

      const lead = leadsToEmail[i];
      if (!lead || lead.status === 'Sent') continue;

      await handleSendSingleEmail(lead);
      sentCount++;

      // Cool-down pause of 1 second between email dispatches
      if (i < limit - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    addLocalLog(`[Notice] Auto-Send Campaign completed. Sent ${sentCount} emails.`);
    setIsBulkSending(false);
  };

  // Bulk Email Delivery
  const handleSendBulk = async () => {
    if (selectedLeads.length === 0) return;
    setIsBulkSending(true);

    const selectedIds = [...selectedLeads];
    // Filter down to leads that are actually pending or failed (not already sent)
    const validLeadsToSend = selectedIds
      .map(id => leads.find(l => l.id === id))
      .filter(lead => lead && lead.status !== 'Sent');

    const limit = maxEmailsToSend > 0 ? Math.min(maxEmailsToSend, validLeadsToSend.length) : validLeadsToSend.length;
    addLocalLog(`[Notice] Starting bulk email campaign for ${limit} of ${validLeadsToSend.length} selected leads...`);

    let sentCount = 0;
    for (let i = 0; i < validLeadsToSend.length; i++) {
      if (maxEmailsToSend > 0 && sentCount >= maxEmailsToSend) {
        addLocalLog(`[Notice] Reached bulk send limit of ${maxEmailsToSend} emails.`);
        break;
      }

      const lead = validLeadsToSend[i];
      await handleSendSingleEmail(lead);
      sentCount++;
      
      // Cool-down pause of 1 second between email dispatches
      if (i < limit - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    addLocalLog(`[Notice] Bulk campaign completed. Sent ${sentCount} emails.`);
    setIsBulkSending(false);
    setSelectedLeads([]);
  };

  return (
    <div className="min-h-screen flex flex-col p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <header className="flex items-center justify-between border-b border-slate-800/60 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/10">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-indigo-200 to-indigo-100">
              OutreachFlow AI
            </h1>
            <p className="text-xs text-slate-400 font-medium">Lead Generation & Automated Outreach Dashboard</p>
          </div>
        </div>

        <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-sm font-semibold hover:bg-slate-800/80 transition duration-200 active:scale-95 shadow-sm"
        >
          <Settings className="w-4 h-4 text-indigo-400 animate-spin-slow" />
          <span>Outreach Configuration</span>
        </button>
      </header>

      {/* Stats Cards Section */}
      <Stats leads={leads} />

      {/* Main Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Parameters Form */}
        <div className="lg:col-span-4 h-full">
          <FormPanel
            focusArea={focusArea}
            setFocusArea={setFocusArea}
            emailSubject={emailSubject}
            setEmailSubject={setEmailSubject}
            emailMessageBody={emailMessageBody}
            setEmailMessageBody={setEmailMessageBody}
            maxLeads={maxLeads}
            setMaxLeads={setMaxLeads}
            maxEmailsToSend={maxEmailsToSend}
            setMaxEmailsToSend={setMaxEmailsToSend}
            scraperMode={scraperMode}
            setScraperMode={setScraperMode}
            onSubmit={handleSearch}
            isLoading={isLoading}
            autoSend={autoSend}
            setAutoSend={setAutoSend}
          />
        </div>

        {/* Right Side: Log Console + Results Table */}
        <div className="lg:col-span-8 flex flex-col space-y-6 h-full min-h-[500px]">
          {/* Logs */}
          <LogPanel logs={logs} onClearLogs={() => setLogs([])} />

          {/* Table */}
          <ResultsTable
            leads={leads}
            onUpdateLeadEmail={handleUpdateLeadEmail}
            onSendEmail={handleSendSingleEmail}
            onPreviewLead={setPreviewLead}
            selectedLeads={selectedLeads}
            setSelectedLeads={setSelectedLeads}
            onSendBulk={handleSendBulk}
            isBulkSending={isBulkSending}
            maxEmailsToSend={maxEmailsToSend}
          />
        </div>
      </div>

      {/* Modals & Dialogs */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
      />

      <EmailPreviewModal
        isOpen={!!previewLead}
        onClose={() => setPreviewLead(null)}
        lead={previewLead}
        onSend={handleSendSingleEmail}
      />
    </div>
  );
}
