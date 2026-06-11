import React, { useState, useEffect } from 'react';
import { X, Settings, Server, Mail, ShieldCheck, Key } from 'lucide-react';
import { saveBackendSettings } from '../api';

export default function SettingsModal({ isOpen, onClose, settings, onSaveSettings }) {
  const [activeTab, setActiveTab] = useState(settings.mode || 'smtp');
  const [smtpForm, setSmtpForm] = useState(settings.smtp || {});
  const [resendForm, setResendForm] = useState(settings.resend || {});
  const [sendgridForm, setSendgridForm] = useState(settings.sendgrid || {});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(settings.mode || 'smtp');
      setSmtpForm(settings.smtp || {});
      setResendForm(settings.resend || {});
      setSendgridForm(settings.sendgrid || {});
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setIsSaving(true);
    const updatedSettings = {
      mode: activeTab,
      smtp: smtpForm,
      resend: resendForm,
      sendgrid: sendgridForm
    };

    try {
      await saveBackendSettings(updatedSettings);
      onSaveSettings(updatedSettings);
      onClose();
    } catch (err) {
      alert('Failed to save settings: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl glass-panel shadow-glass border border-slate-700/50 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-indigo-400 animate-spin-slow" />
            <h2 className="text-xl font-bold tracking-wide">Outreach Settings</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900/30">
          <button
            onClick={() => setActiveTab('smtp')}
            className={`flex-1 py-3 px-4 text-center font-medium border-b-2 flex items-center justify-center gap-2 transition ${
              activeTab === 'smtp'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <Server className="w-4 h-4" />
            SMTP Server
          </button>
          <button
            onClick={() => setActiveTab('resend')}
            className={`flex-1 py-3 px-4 text-center font-medium border-b-2 flex items-center justify-center gap-2 transition ${
              activeTab === 'resend'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <Mail className="w-4 h-4" />
            Resend API
          </button>
          <button
            onClick={() => setActiveTab('sendgrid')}
            className={`flex-1 py-3 px-4 text-center font-medium border-b-2 flex items-center justify-center gap-2 transition ${
              activeTab === 'sendgrid'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            SendGrid API
          </button>
        </div>

        {/* Forms body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-4 text-sm">
          
          {activeTab === 'smtp' && (
            <div className="space-y-4">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-lg text-xs leading-relaxed">
                <strong>Notice:</strong> If you leave these SMTP settings empty, the app automatically generates a test <strong>Ethereal SMTP Account</strong>. Emails are simulated, and a clickable link to view the delivered test mail will print directly in your Log Window.
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-slate-400 font-medium mb-1.5">SMTP Host</label>
                  <input
                    type="text"
                    placeholder="smtp.example.com"
                    value={smtpForm.host || ''}
                    onChange={(e) => setSmtpForm({ ...smtpForm, host: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Port</label>
                  <input
                    type="text"
                    placeholder="587"
                    value={smtpForm.port || ''}
                    onChange={(e) => setSmtpForm({ ...smtpForm, port: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Username / User Email</label>
                  <input
                    type="text"
                    placeholder="user@example.com"
                    value={smtpForm.user || ''}
                    onChange={(e) => setSmtpForm({ ...smtpForm, user: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={smtpForm.pass || ''}
                    onChange={(e) => setSmtpForm({ ...smtpForm, pass: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 py-1">
                <input
                  type="checkbox"
                  id="smtpSecure"
                  checked={smtpForm.secure || false}
                  onChange={(e) => setSmtpForm({ ...smtpForm, secure: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-indigo-500/30 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="smtpSecure" className="text-slate-300 font-medium cursor-pointer">
                  Use SSL/TLS (Secure Connection on Port 465)
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Sender Name</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={smtpForm.senderName || ''}
                    onChange={(e) => setSmtpForm({ ...smtpForm, senderName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Sender Email Address</label>
                  <input
                    type="email"
                    placeholder="john@yourdomain.com"
                    value={smtpForm.senderEmail || ''}
                    onChange={(e) => setSmtpForm({ ...smtpForm, senderEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'resend' && (
            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-indigo-400" />
                  Resend API Key
                </label>
                <input
                  type="password"
                  placeholder="re_••••••••••••"
                  value={resendForm.apiKey || ''}
                  onChange={(e) => setResendForm({ ...resendForm, apiKey: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Sender Name</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={resendForm.senderName || ''}
                    onChange={(e) => setResendForm({ ...resendForm, senderName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Sender Email Address</label>
                  <input
                    type="email"
                    placeholder="onboarding@resend.dev"
                    value={resendForm.senderEmail || ''}
                    onChange={(e) => setResendForm({ ...resendForm, senderEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">
                By default, Resend allows sending to your own email address only using the sandbox domain <strong>onboarding@resend.dev</strong>. To send to other domains, you must verify your custom domain in Resend dashboard.
              </p>
            </div>
          )}

          {activeTab === 'sendgrid' && (
            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-indigo-400" />
                  SendGrid API Key
                </label>
                <input
                  type="password"
                  placeholder="SG.••••••••••••"
                  value={sendgridForm.apiKey || ''}
                  onChange={(e) => setSendgridForm({ ...sendgridForm, apiKey: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Sender Name</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={sendgridForm.senderName || ''}
                    onChange={(e) => setSendgridForm({ ...sendgridForm, senderName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Verified Sender Email</label>
                  <input
                    type="email"
                    placeholder="john@yourdomain.com"
                    value={sendgridForm.senderEmail || ''}
                    onChange={(e) => setSendgridForm({ ...sendgridForm, senderEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg glass-input text-slate-100 placeholder-slate-500"
                  />
                </div>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed">
                SendGrid requires you to verify your sender identity. Make sure the <strong>Sender Email</strong> matches the Single Sender Verification or Domain Authentication set up on your SendGrid dashboard.
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-slate-800 bg-slate-900/20">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 active:scale-95 disabled:scale-100 disabled:opacity-50 text-white font-medium rounded-lg shadow-lg hover:shadow-indigo-500/20 transition flex items-center gap-1.5"
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

      </div>
    </div>
  );
}
