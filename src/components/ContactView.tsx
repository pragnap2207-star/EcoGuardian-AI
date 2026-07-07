import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Phone, Mail, MapPin, Send, CheckCircle, Info, ShieldAlert } from 'lucide-react';

export default function ContactView() {
  const { t } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ward, setWard] = useState('112');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  const helplines = [
    { title: 'BBMP Zonal Control Room (East)', number: '+91 80 2297 5800', note: '24/7 Sanitation emergencies' },
    { title: 'KSPCB Smog & Crop Burning Cell', number: '1800 425 2212', note: 'State-level industrial violations' },
    { title: 'Solid Waste Division (Ward 112)', number: '+91 80 2521 3450', note: 'Direct Indiranagar inspector' },
    { title: 'EcoGuardian AI Zonal Helpdesk', number: 'support@nocturne.ai', note: 'App telemetry & account queries', isEmail: true }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setName('');
      setEmail('');
      setMsg('');
      setSent(false);
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-10 text-white">
      {/* Header */}
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-sans font-bold tracking-tight bg-gradient-to-r from-white to-emerald-400 bg-clip-text text-transparent">
          {t.contact}
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Need immediate support or have structural feedback? Reach our municipal partners or team Nocturne AI.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Left column (2 cols): Helpline Directory */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="font-sans font-bold text-sm uppercase tracking-wide text-slate-400 flex items-center space-x-1.5 border-b border-slate-800 pb-3">
              <ShieldAlert className="h-4.5 w-4.5 text-emerald-400" />
              <span>Helpline Directory</span>
            </h2>

            <div className="space-y-4">
              {helplines.map((help, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-xs font-sans text-slate-300 font-semibold">{help.title}</p>
                  <div className="flex items-center space-x-1.5 text-xs font-mono font-bold text-emerald-400">
                    {help.isEmail ? <Mail className="h-3.5 w-3.5 text-slate-400" /> : <Phone className="h-3.5 w-3.5 text-slate-400" />}
                    <span>{help.number}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono">{help.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl flex items-start space-x-2">
            <Info className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-500 leading-normal">
              *BBMP (Bruhat Bengaluru Mahanagara Palike) officers respond directly to ticket notifications generated through EcoGuardian AI automatically. Helplines should be used for urgent followups.
            </p>
          </div>
        </div>

        {/* Right column (3 cols): Feedback contact form */}
        <div className="md:col-span-3">
          {sent ? (
            <div className="bg-gradient-to-br from-emerald-950/20 to-slate-900 border border-emerald-500/20 rounded-2xl p-8 h-full flex flex-col items-center justify-center text-center space-y-4 animate-in zoom-in-95 duration-200">
              <CheckCircle className="h-12 w-12 text-emerald-400 animate-bounce" />
              <div className="space-y-1.5">
                <h3 className="font-sans font-bold text-base text-white">Feedback Logged Successfully</h3>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Thank you! Your message has been routed to the Indiranagar Zonal Health supervisor and team Nocturne AI.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-5">
              <h2 className="font-sans font-bold text-sm uppercase tracking-wide text-slate-400 flex items-center space-x-1.5 border-b border-slate-800 pb-3">
                <Send className="h-4.5 w-4.5 text-emerald-400" />
                <span>Zonal Feedback Dispatch</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Reporter Name</label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh"
                      className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">E-Mail Address</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. ramesh@gmail.com"
                      className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Assigned Ward Council</label>
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    <option value="112">Ward 112 - Indiranagar</option>
                    <option value="113">Ward 113 - Domlur</option>
                    <option value="114">Ward 114 - HAL</option>
                    <option value="151">Ward 151 - Koramangala</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Detail message</label>
                  <textarea
                    required
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    rows={4}
                    placeholder="Provide any feedback regarding app usability, reporting speed, or municipal actions..."
                    className="w-full bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-slate-700 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center justify-center space-x-1.5"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Feedback Ticket</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
