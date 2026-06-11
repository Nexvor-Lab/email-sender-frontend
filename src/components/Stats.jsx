import React from 'react';
import { Users, Send, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function Stats({ leads }) {
  const totalLeads = leads.length;
  const sentLeads = leads.filter(l => l.status === 'Sent').length;
  const pendingLeads = leads.filter(l => l.status === 'Pending').length;
  const sendingLeads = leads.filter(l => l.status === 'Sending').length;
  const failedLeads = leads.filter(l => l.status === 'Failed').length;
  
  // Calculate success rate based on attempted sends (sent vs failed)
  const attempted = sentLeads + failedLeads;
  const successRate = attempted > 0 ? Math.round((sentLeads / attempted) * 100) : 0;

  const cards = [
    {
      label: 'Leads Discovered',
      value: totalLeads,
      icon: Users,
      colorClass: 'text-indigo-400',
      bgGlow: 'from-indigo-500/10 to-transparent',
      borderColor: 'group-hover:border-indigo-500/30'
    },
    {
      label: 'Emails Sent',
      value: sentLeads,
      icon: Send,
      colorClass: 'text-emerald-400',
      bgGlow: 'from-emerald-500/10 to-transparent',
      borderColor: 'group-hover:border-emerald-500/30'
    },
    {
      label: 'Outreach Pending',
      value: pendingLeads + sendingLeads,
      icon: Clock,
      colorClass: 'text-amber-400',
      bgGlow: 'from-amber-500/10 to-transparent',
      borderColor: 'group-hover:border-amber-500/30'
    },
    {
      label: 'Failed Deliveries',
      value: failedLeads,
      icon: AlertTriangle,
      colorClass: 'text-rose-400',
      bgGlow: 'from-rose-500/10 to-transparent',
      borderColor: 'group-hover:border-rose-500/30'
    },
    {
      label: 'Delivery Success Rate',
      value: `${successRate}%`,
      icon: CheckCircle2,
      colorClass: 'text-purple-400',
      bgGlow: 'from-purple-500/10 to-transparent',
      borderColor: 'group-hover:border-purple-500/30'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, i) => {
        const IconComponent = card.icon;
        return (
          <div 
            key={i} 
            className={`group relative overflow-hidden rounded-xl glass-card border border-slate-800/80 p-5 hover:translate-y-[-2px] transition-all duration-300 shadow-sm`}
          >
            {/* Background Glow */}
            <div className={`absolute inset-0 bg-gradient-to-br ${card.bgGlow} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
            
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{card.label}</p>
                <p className="text-2xl font-bold text-slate-100 tracking-tight">{card.value}</p>
              </div>
              <div className={`p-2.5 rounded-lg bg-slate-900/50 border border-slate-800/60 ${card.colorClass} group-hover:scale-110 transition duration-300`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
            
            {/* Active Border Accent */}
            <div className={`absolute bottom-0 left-0 right-0 h-[2px] bg-slate-800 group-hover:bg-slate-700 transition duration-300`} />
          </div>
        );
      })}
    </div>
  );
}
