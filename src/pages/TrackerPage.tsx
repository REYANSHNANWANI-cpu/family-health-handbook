import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Droplets,
  Moon,
  Plus,
  RefreshCw,
  Smile,
  Stethoscope,
  Thermometer,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { HealthLog } from '../types';
import { useToast } from '../components/Toast';
import { ListSkeleton } from '../components/Skeletons';

const LOG_TYPES = ['Water', 'Sleep', 'Temperature', 'Steps', 'Mood', 'Checkup'];

const DEFAULT_UNITS: Record<string, string> = {
  Water: 'glasses',
  Sleep: 'hrs',
  Temperature: '°F',
  Steps: 'steps',
  Mood: 'mood',
  Checkup: 'visit',
};

function LogIcon({ type }: { type: string }) {
  switch (type) {
    case 'Water':
      return <Droplets className="w-4 h-4 text-[#2E778E]" />;
    case 'Sleep':
      return <Moon className="w-4 h-4 text-[#5D4C86]" />;
    case 'Temperature':
      return <Thermometer className="w-4 h-4 text-[#C86442]" />;
    case 'Steps':
      return <Activity className="w-4 h-4 text-[#367E54]" />;
    case 'Mood':
      return <Smile className="w-4 h-4 text-[#C78524]" />;
    default:
      return <Stethoscope className="w-4 h-4 text-[#2B6A5B]" />;
  }
}

export default function TrackerPage() {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<HealthLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [memberFilter, setMemberFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    member_name: '',
    member_role: 'Student',
    log_type: 'Water',
    value_num: '8',
    value_text: '8 glasses',
    unit: 'glasses',
    notes: '',
    logged_date: new Date().toISOString().slice(0, 10),
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getLogs();
      setLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load family health logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const members = useMemo(() => {
    const names = Array.from(new Set(logs.map((l) => l.member_name)));
    return ['All', ...names];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      const okMember = memberFilter === 'All' || l.member_name === memberFilter;
      const okType = typeFilter === 'All' || l.log_type === typeFilter;
      return okMember && okType;
    });
  }, [logs, memberFilter, typeFilter]);

  const summary = useMemo(() => {
    const waterLogs = filteredLogs.filter((l) => l.log_type === 'Water' && l.value_num != null);
    const sleepLogs = filteredLogs.filter((l) => l.log_type === 'Sleep' && l.value_num != null);
    const stepLogs = filteredLogs.filter((l) => l.log_type === 'Steps' && l.value_num != null);
    const avgWater =
      waterLogs.length > 0
        ? (waterLogs.reduce((acc, l) => acc + (l.value_num || 0), 0) / waterLogs.length).toFixed(1)
        : '—';
    const avgSleep =
      sleepLogs.length > 0
        ? (sleepLogs.reduce((acc, l) => acc + (l.value_num || 0), 0) / sleepLogs.length).toFixed(1)
        : '—';
    const avgSteps =
      stepLogs.length > 0
        ? Math.round(
            stepLogs.reduce((acc, l) => acc + (l.value_num || 0), 0) / stepLogs.length
          ).toLocaleString()
        : '—';
    return { avgWater, avgSleep, avgSteps, totalEntries: filteredLogs.length };
  }, [filteredLogs]);

  const waterChartData = useMemo(() => {
    return filteredLogs
      .filter((l) => l.log_type === 'Water' && l.value_num != null)
      .slice(0, 7)
      .reverse();
  }, [filteredLogs]);

  const sleepChartData = useMemo(() => {
    return filteredLogs
      .filter((l) => l.log_type === 'Sleep' && l.value_num != null)
      .slice(0, 7)
      .reverse();
  }, [filteredLogs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.member_name.trim()) {
      setFormError('Please enter a family member name.');
      return;
    }
    const textVal =
      form.log_type === 'Mood' || form.log_type === 'Checkup'
        ? form.value_text.trim()
        : form.value_num
          ? `${form.value_num} ${form.unit}`.trim()
          : form.value_text.trim();
    if (!textVal) {
      setFormError('Please enter a reading or note value.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await api.createLog({
        member_name: form.member_name.trim(),
        member_role: form.member_role.trim() || 'Family Member',
        log_type: form.log_type,
        value_num:
          form.log_type !== 'Mood' && form.log_type !== 'Checkup' && form.value_num !== ''
            ? Number(form.value_num)
            : null,
        value_text: textVal,
        unit: form.unit.trim() || null,
        notes: form.notes.trim() || null,
        logged_date: form.logged_date,
      });
      showToast(`Logged ${form.log_type.toLowerCase()} entry for ${form.member_name.trim()}.`);
      setModalOpen(false);
      setForm({
        ...form,
        notes: '',
      });
      fetchLogs();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save log entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (log: HealthLog) => {
    try {
      await api.deleteLog(log.id);
      showToast('Log entry deleted.');
      fetchLogs();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete entry.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E0D8C9] pb-8">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
            Daily Wellness Tracker
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#17312A] leading-tight">
            Family Health Logbook
          </h1>
          <p className="text-sm sm:text-base text-[#4A6058]">
            Track hydration, sleep hours, fever readings, daily steps, mood, and routine checkups
            for every family member — stored persistently in the database.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setModalOpen(true);
          }}
          className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Health Entry
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-5 shadow-card">
          <div className="text-xs font-semibold text-[#647870] uppercase tracking-wider">
            Avg. Water
          </div>
          <div className="font-serif-display text-3xl text-[#2E778E] font-semibold mt-1 tabular-nums">
            {summary.avgWater}{' '}
            <span className="text-sm font-sans text-[#6D827A] font-normal">glasses</span>
          </div>
        </div>
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-5 shadow-card">
          <div className="text-xs font-semibold text-[#647870] uppercase tracking-wider">
            Avg. Sleep
          </div>
          <div className="font-serif-display text-3xl text-[#5D4C86] font-semibold mt-1 tabular-nums">
            {summary.avgSleep}{' '}
            <span className="text-sm font-sans text-[#6D827A] font-normal">hrs</span>
          </div>
        </div>
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-5 shadow-card">
          <div className="text-xs font-semibold text-[#647870] uppercase tracking-wider">
            Avg. Steps
          </div>
          <div className="font-serif-display text-3xl text-[#367E54] font-semibold mt-1 tabular-nums">
            {summary.avgSteps}
          </div>
        </div>
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-5 shadow-card">
          <div className="text-xs font-semibold text-[#647870] uppercase tracking-wider">
            Total Entries
          </div>
          <div className="font-serif-display text-3xl text-[#17312A] font-semibold mt-1 tabular-nums">
            {summary.totalEntries}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {members.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMemberFilter(m)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                memberFilter === m
                  ? 'bg-[#17312A] text-white border-[#17312A]'
                  : 'bg-white text-[#4A6058] border-[#E0D8C9] hover:border-[#2B6A5B]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2 rounded-full bg-white border border-[#D8CEBC] text-xs font-semibold text-[#17312A] focus:outline-none focus:border-[#2B6A5B] self-start"
          aria-label="Filter by log type"
        >
          <option value="All">All Log Types</option>
          {LOG_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Simple Editorial Trend Charts */}
      {(waterChartData.length > 0 || sleepChartData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {waterChartData.length > 0 && (
            <div className="rounded-3xl bg-white border border-[#E0D8C9] p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#17312A]">
                  <Droplets className="w-4 h-4 text-[#2E778E]" />
                  Recent Hydration (Goal: 8 glasses)
                </div>
                <span className="text-xs font-mono text-[#6D827A]">glasses/day</span>
              </div>
              <div className="h-44 flex items-end gap-3 pt-4">
                {waterChartData.map((entry) => {
                  const pct = Math.min(100, Math.round(((entry.value_num || 0) / 10) * 100));
                  return (
                    <div key={entry.id} className="flex-1 flex flex-col items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#2E778E] tabular-nums">
                        {entry.value_num}
                      </span>
                      <div className="w-full h-28 bg-[#EDF4F7] rounded-xl overflow-hidden flex items-end">
                        <div
                          className="w-full bg-[#2E778E] rounded-t-xl transition-all duration-500"
                          style={{ height: `${Math.max(10, pct)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#647870] truncate max-w-full">
                        {entry.member_name.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {sleepChartData.length > 0 && (
            <div className="rounded-3xl bg-white border border-[#E0D8C9] p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#17312A]">
                  <Moon className="w-4 h-4 text-[#5D4C86]" />
                  Recent Sleep Duration (Goal: 8 hrs)
                </div>
                <span className="text-xs font-mono text-[#6D827A]">hours</span>
              </div>
              <div className="h-44 flex items-end gap-3 pt-4">
                {sleepChartData.map((entry) => {
                  const pct = Math.min(100, Math.round(((entry.value_num || 0) / 10) * 100));
                  return (
                    <div key={entry.id} className="flex-1 flex flex-col items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#5D4C86] tabular-nums">
                        {entry.value_num}
                      </span>
                      <div className="w-full h-28 bg-[#F2EEF6] rounded-xl overflow-hidden flex items-end">
                        <div
                          className="w-full bg-[#6F5292] rounded-t-xl transition-all duration-500"
                          style={{ height: `${Math.max(10, pct)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#647870] truncate max-w-full">
                        {entry.member_name.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-[#FBECE7] border border-[#E8B7A6] p-5 flex items-center justify-between gap-4 text-[#8F2D14]">
          <div className="flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
          <button
            type="button"
            onClick={fetchLogs}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9F3D20] text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* History List */}
      {loading ? (
        <ListSkeleton rows={6} />
      ) : filteredLogs.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-12 text-center space-y-3">
          <div className="font-serif-display text-2xl text-[#17312A]">No entries logged yet</div>
          <p className="text-sm text-[#566C64]">
            Click “New Health Entry” to record your first family wellness reading.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-[#E0D8C9] shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6F2EA] border-b border-[#E0D8C9] text-[11px] uppercase tracking-wider text-[#5A7068]">
                  <th className="py-3.5 px-5 font-semibold">Date</th>
                  <th className="py-3.5 px-5 font-semibold">Family Member</th>
                  <th className="py-3.5 px-5 font-semibold">Category</th>
                  <th className="py-3.5 px-5 font-semibold">Reading</th>
                  <th className="py-3.5 px-5 font-semibold">Notes</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0] text-sm">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs text-[#647870] whitespace-nowrap tabular-nums">
                      {log.logged_date}
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <div className="font-semibold text-[#17312A]">{log.member_name}</div>
                      <div className="text-[11px] text-[#6D827A]">{log.member_role}</div>
                    </td>
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F1ECE2] text-[#17312A]">
                        <LogIcon type={log.log_type} />
                        {log.log_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-[#2B6A5B] whitespace-nowrap tabular-nums">
                      {log.value_text}
                    </td>
                    <td className="py-3.5 px-5 text-[#566C64] max-w-xs truncate">
                      {log.notes || '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDelete(log)}
                        className="p-2 rounded-full text-[#7A8D86] hover:text-[#9F3D20] hover:bg-[#FBECE7] transition-colors"
                        aria-label="Delete log entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Log Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF7F2] rounded-3xl border border-[#DED5C5] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-[#E0D8C9] flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#17312A]">
                Log health check-in
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F1ECE2] text-[#4A6058]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="text-xs font-medium text-[#9F3D20] bg-[#FBECE7] border border-[#F0C6B7] rounded-xl px-3 py-2">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Family Member *</label>
                  <input
                    type="text"
                    value={form.member_name}
                    onChange={(e) => setForm({ ...form, member_name: e.target.value })}
                    placeholder="e.g. Reyansh"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Role</label>
                  <input
                    type="text"
                    value={form.member_role}
                    onChange={(e) => setForm({ ...form, member_role: e.target.value })}
                    placeholder="Student / Parent / Grandparent"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Log Type</label>
                  <select
                    value={form.log_type}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setForm({
                        ...form,
                        log_type: nextType,
                        unit: DEFAULT_UNITS[nextType] || '',
                        value_text:
                          nextType === 'Mood'
                            ? 'Calm & Energized'
                            : nextType === 'Checkup'
                              ? 'Annual Checkup'
                              : '',
                      });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  >
                    {LOG_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Date</label>
                  <input
                    type="date"
                    value={form.logged_date}
                    onChange={(e) => setForm({ ...form, logged_date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
              </div>

              {form.log_type === 'Mood' || form.log_type === 'Checkup' ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Entry Summary *</label>
                  <input
                    type="text"
                    value={form.value_text}
                    onChange={(e) => setForm({ ...form, value_text: e.target.value })}
                    placeholder={
                      form.log_type === 'Mood'
                        ? 'e.g. Happy & Well-rested'
                        : 'e.g. Dental Cleaning — All clear'
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#4A6058]">Value *</label>
                    <input
                      type="number"
                      step="0.1"
                      value={form.value_num}
                      onChange={(e) => setForm({ ...form, value_num: e.target.value })}
                      placeholder="e.g. 8"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#4A6058]">Unit</label>
                    <input
                      type="text"
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A6058]">Notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional observation or doctor advice"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold text-[#4A6058] hover:bg-[#EDE7DA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
