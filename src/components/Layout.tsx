import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  BriefcaseMedical,
  ClipboardPlus,
  HeartHandshake,
  HeartPulse,
  Menu,
  PhoneCall,
  Sparkles,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: HeartPulse },
  { to: '/handbook', label: 'Handbook', icon: BookOpen },
  { to: '/first-aid', label: 'First Aid Kit', icon: BriefcaseMedical },
  { to: '/tracker', label: 'Family Log', icon: ClipboardPlus },
  { to: '/mela', label: 'Quiz & Wall', icon: Sparkles },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#17312A]">
      {/* Event Announcement Bar */}
      <div className="bg-[#17312A] text-[#FAF7F2] text-xs py-2 px-4 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#C86442] text-white font-semibold tracking-wide text-[11px]">
              <HeartHandshake className="w-3 h-3" />
              KAUSHAL MELA
            </span>
            <span className="text-[#DCE6E1] hidden sm:inline">
              Culminating Event Showcase · Interactive Family Health Handbook
            </span>
          </div>
          <Link
            to="/mela"
            className="text-[#F5C6B4] hover:text-white transition-colors font-medium underline underline-offset-4"
          >
            Take the Class Quiz →
          </Link>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#E0D8C9] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-3 group shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-10 h-10 rounded-2xl bg-[#17312A] text-[#FAF7F2] flex items-center justify-center shadow-sm group-hover:bg-[#2B6A5B] transition-colors">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-serif-display text-lg font-semibold tracking-tight text-[#17312A]">
                Family Health Handbook
              </div>
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A6058]">
                Kaushal Mela Edition
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#17312A] text-[#FAF7F2] shadow-sm'
                      : 'text-[#4A6058] hover:text-[#17312A] hover:bg-[#EDE7DA]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Action CTA & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/contacts"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold bg-[#C86442] text-white hover:bg-[#B25232] transition-colors shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span className="hidden sm:inline">SOS & Contacts</span>
              <span className="sm:hidden">SOS</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl border border-[#E0D8C9] bg-white text-[#17312A] hover:bg-[#F1ECE2]"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E0D8C9] bg-[#FAF7F2] px-4 py-4 space-y-1.5 shadow-lg">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#17312A] text-[#FAF7F2]'
                      : 'text-[#17312A] hover:bg-[#EDE7DA]'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/contacts"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold bg-[#FBECE7] text-[#9F3D20]"
            >
              <PhoneCall className="w-4.5 h-4.5" />
              Emergency Contacts Directory
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="mt-20 bg-[#17312A] text-[#DCE6E1] border-t border-[#254A3F] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#254A3F]">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#2B6A5B] text-white flex items-center justify-center">
                  <HeartPulse className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-serif-display text-xl text-white font-semibold">
                    Family Health Handbook
                  </div>
                  <div className="text-xs uppercase tracking-[0.14em] text-[#98B4A8]">
                    Kaushal Mela · Culminating Event
                  </div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#B9CCC4] max-w-md">
                A living, full-stack digital handbook crafted to empower families with clear
                first-aid steps, balanced nutrition, preventive routines, wellness tracking, and
                instant emergency preparedness.
              </p>
              <p className="text-xs text-[#90ABA0] bg-[#1F3F36] border border-[#2C5549] rounded-xl p-3 max-w-md">
                Educational showcase note: Information in this handbook is for family health
                awareness and classroom learning. Always consult a qualified doctor for medical
                emergencies or diagnosis.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#98B4A8]">
                Explore Handbook
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/handbook" className="hover:text-white transition-colors">
                    All Chapters & Guides
                  </Link>
                </li>
                <li>
                  <Link to="/first-aid" className="hover:text-white transition-colors">
                    First-Aid Kit Checklist
                  </Link>
                </li>
                <li>
                  <Link to="/tracker" className="hover:text-white transition-colors">
                    Family Health Logbook
                  </Link>
                </li>
                <li>
                  <Link to="/contacts" className="hover:text-white transition-colors">
                    Emergency Contacts
                  </Link>
                </li>
                <li>
                  <Link to="/mela" className="hover:text-white transition-colors">
                    Class Quiz & Pledge Wall
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#98B4A8]">
                Quick Emergency Helplines
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-[#1F3F36] border border-[#2C5549] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-[#98B4A8]">
                    National Emergency
                  </div>
                  <div className="font-mono text-xl font-bold text-white mt-0.5 tabular-nums">
                    112
                  </div>
                </div>
                <div className="rounded-2xl bg-[#1F3F36] border border-[#2C5549] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-[#98B4A8]">
                    Ambulance
                  </div>
                  <div className="font-mono text-xl font-bold text-white mt-0.5 tabular-nums">
                    108 / 102
                  </div>
                </div>
                <div className="rounded-2xl bg-[#1F3F36] border border-[#2C5549] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-[#98B4A8]">
                    Fire Service
                  </div>
                  <div className="font-mono text-xl font-bold text-white mt-0.5 tabular-nums">
                    101
                  </div>
                </div>
                <div className="rounded-2xl bg-[#1F3F36] border border-[#2C5549] p-3.5">
                  <div className="text-[11px] uppercase tracking-wider text-[#98B4A8]">
                    Child Helpline
                  </div>
                  <div className="font-mono text-xl font-bold text-white mt-0.5 tabular-nums">
                    1098
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-[#B9CCC4]">
              © {new Date().getFullYear()} Kaushal Mela — Family Health Handbook
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#24473D] border border-[#326154] text-sm font-semibold text-[#FAF7F2]">
              <span className="w-2 h-2 rounded-full bg-[#C86442]" />
              Made by Reyansh Nanwani
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
