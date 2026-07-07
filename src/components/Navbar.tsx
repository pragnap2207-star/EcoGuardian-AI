import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SupportedLanguage } from '../types';
import { Shield, Globe, Menu, X, Bell, User } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  unreadCount?: number;
}

export default function Navbar({ currentTab, setCurrentTab, unreadCount = 2 }: NavbarProps) {
  const { language, setLanguage, t } = useLanguage();
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getPredictionsLabel = () => {
    switch (language) {
      case 'hi': return 'AI पूर्वानुमान';
      case 'ta': return 'AI முன்கணிப்பு';
      case 'te': return 'AI అంచనాలు';
      case 'mr': return 'AI अंदाज';
      case 'bn': return 'AI পূর্বাভাস';
      default: return 'AI Predictions';
    }
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'report', label: t.reportPollution },
    { id: 'map', label: t.liveMap },
    { id: 'dashboard', label: t.dashboard },
    { id: 'predictions', label: getPredictionsLabel() },
    { id: 'about', label: t.about },
    { id: 'contact', label: t.contact },
  ];

  const languages: { code: SupportedLanguage; name: string; local: string }[] = [
    { code: 'en', name: 'English', local: 'EN' },
    { code: 'hi', name: 'Hindi', local: 'हिंदी' },
    { code: 'ta', name: 'Tamil', local: 'தமிழ்' },
    { code: 'te', name: 'Telugu', local: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', local: 'मराठी' },
    { code: 'bn', name: 'Bengali', local: 'বাংলা' },
  ];

  const handleLangChange = (code: SupportedLanguage) => {
    setLanguage(code);
    setLangOpen(false);
  };

  const currentLangLabel = languages.find((l) => l.code === language)?.local || 'EN';

  return (
    <nav className="sticky top-0 z-50 bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <div 
            className="flex items-center space-x-2 cursor-pointer group"
            onClick={() => setCurrentTab('home')}
            id="nav-logo-container"
          >
            <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-all duration-300">
              <Shield className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                {t.brandName}
              </span>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase hidden sm:block">
                Nocturne AI • Bengaluru
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  id={`nav-link-${item.id}`}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Controls Menu */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Notification Badge */}
            <button 
              className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors duration-300"
              onClick={() => setCurrentTab('dashboard')}
              title="View Urgent Alerts"
              id="nav-notif-btn"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                id="nav-lang-toggle"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 hover:border-slate-500 bg-slate-900/60 hover:bg-slate-800 text-slate-200 transition-all duration-300"
              >
                <Globe className="h-3.5 w-3.5 text-emerald-400" />
                <span>{currentLangLabel}</span>
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-xl bg-[#0f172a] border border-slate-800 shadow-2xl py-1 z-50 divide-y divide-slate-800 animate-in fade-in slide-in-from-top-2 duration-200">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLangChange(lang.code)}
                      className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between transition-colors ${
                        language === lang.code
                          ? 'text-emerald-400 bg-emerald-500/5 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                      }`}
                    >
                      <span>{lang.name}</span>
                      <span className="text-[10px] font-mono text-slate-500">{lang.local}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile Avatar (Officer/Admin login cue) */}
            <button 
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center space-x-2 p-1.5 bg-slate-800 hover:bg-emerald-500/10 border border-slate-700 hover:border-emerald-500/20 rounded-xl transition-all duration-300"
              id="nav-profile-btn"
            >
              <div className="h-7 w-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                BLR
              </div>
              <span className="text-xs text-slate-300 font-mono hidden lg:inline">Ward 112</span>
            </button>
          </div>

          {/* Mobile hamburger button */}
          <div className="flex items-center space-x-2 md:hidden">
            {/* Quick Lang Selection for Mobile */}
            <div className="relative mr-1">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs bg-slate-900 border border-slate-800 text-slate-300"
              >
                <Globe className="h-3.5 w-3.5 text-emerald-400" />
                <span>{currentLangLabel}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-36 rounded-xl bg-[#0f172a] border border-slate-800 shadow-xl py-1 z-50">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleLangChange(lang.code)}
                      className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      {lang.name} ({lang.local})
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a0f1d] border-b border-slate-800 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 border-l-4 border-emerald-500'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between px-4">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-emerald-400" />
              <span className="text-xs text-slate-400">Officer Smt. Lakshmi</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-1 rounded">
              WARD 112
            </span>
          </div>
        </div>
      )}
    </nav>
  );
}
