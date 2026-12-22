import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  PackageX,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { KitItem } from '../types';
import { useToast } from '../components/Toast';
import { ListSkeleton } from '../components/Skeletons';

const SECTIONS = ['All', 'First Aid', 'OTC Medicines', 'Tools & Devices', 'Hygiene', 'Emergency Gear'];
const STATUS_FILTERS: Array<'All' | 'stocked' | 'low' | 'missing'> = [
  'All',
  'stocked',
  'low',
  'missing',
];

const NEXT_STATUS: Record<KitItem['status'], KitItem['status']> = {
  stocked: 'low',
  low: 'missing',
  missing: 'stocked',
};

const EMPTY_FORM = {
  name: '',
  section: 'First Aid',
  quantity: 1,
  unit: 'pcs',
  status: 'stocked' as KitItem['status'],
  expiry_date: '',
  usage_note: '',
  essential: true,
};

export default function FirstAidPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<KitItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [section, setSection] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'stocked' | 'low' | 'missing'>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getKitItems();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load first-aid kit checklist.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const metrics = useMemo(() => {
    const total = items.length;
    const stocked = items.filter((i) => i.status === 'stocked').length;
    const low = items.filter((i) => i.status === 'low').length;
    const missing = items.filter((i) => i.status === 'missing').length;
    const readiness =
      total > 0 ? Math.round(((stocked + low * 0.45) / total) * 100) : 0;
    const expiringSoon = items.filter((i) => {
      if (!i.expiry_date) return false;
      const diff = new Date(i.expiry_date).getTime() - Date.now();
      return diff < 1000 * 60 * 60 * 24 * 60;
    }).length;
    return { total, stocked, low, missing, readiness, expiringSoon };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const okSec = section === 'All' || item.section === section;
      const okStat = statusFilter === 'All' || item.status === statusFilter;
      return okSec && okStat;
    });
  }, [items, section, statusFilter]);

  const cycleStatus = async (item: KitItem) => {
    const next = NEXT_STATUS[item.status];
    try {
      await api.updateKitItem({ id: item.id, status: next });
      showToast(`"${item.name}" marked as ${next}.`);
      fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const adjustQuantity = async (item: KitItem, delta: number) => {
    const nextQty = Math.max(0, item.quantity + delta);
    const nextStatus: KitItem['status'] =
      nextQty === 0 ? 'missing' : nextQty <= 1 && item.status === 'stocked' ? 'low' : item.status;
    try {
      await api.updateKitItem({ id: item.id, quantity: nextQty, status: nextStatus });
      fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update quantity.', 'error');
    }
  };

  const handleDelete = async (item: KitItem) => {
    try {
      await api.deleteKitItem(item.id);
      showToast(`Removed "${item.name}" from kit checklist.`);
      fetchItems();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete item.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Please enter an item name.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await api.createKitItem({
        name: form.name.trim(),
        section: form.section,
        quantity: Number(form.quantity) || 1,
        unit: form.unit.trim() || 'pcs',
        status: form.status,
        expiry_date: form.expiry_date || null,
        usage_note: form.usage_note.trim() || null,
        essential: form.essential,
      });
      showToast(`Added "${form.name.trim()}" to the family kit.`);
      setForm(EMPTY_FORM);
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save item.');
    } finally {
      setSaving(false);
    }
  };

  const isExpiringSoon = (dateStr: string | null) => {
    if (!dateStr) return false;
    const diff = new Date(dateStr).getTime() - Date.now();
    return diff < 1000 * 60 * 60 * 24 * 60;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header + Readiness Meter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-[#E0D8C9] pb-8">
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
            Home Safety & Preparedness
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#17312A] leading-tight">
            First-Aid & Medicine Cabinet Checklist
          </h1>
          <p className="text-sm sm:text-base text-[#4A6058] max-w-2xl">
            Click any item’s status badge to cycle between <strong>Stocked</strong>,{' '}
            <strong>Low</strong>, and <strong>Missing</strong>. Every update saves live to the
            database and refreshes your home readiness score.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#17312A] hover:bg-[#2B6A5B] text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Kit Supply
            </button>
          </div>
        </div>

        {/* Live Readiness Card */}
        <div className="lg:col-span-5">
          <div className="rounded-[2rem] bg-[#17312A] text-white p-6 sm:p-7 shadow-card-hover flex items-center gap-6">
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#7BD1A5"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(metrics.readiness / 100) * 263.89} 263.89`}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif-display text-2xl font-semibold tabular-nums">
                  {metrics.readiness}%
                </span>
                <span className="text-[10px] uppercase tracking-wider text-[#9EB8AC]">Ready</span>
              </div>
            </div>
            <div className="space-y-2 text-sm flex-1">
              <div className="flex items-center justify-between">
                <span className="text-[#B8CCC3]">Stocked</span>
                <span className="font-mono font-bold text-[#8EE0B6] tabular-nums">
                  {metrics.stocked}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#B8CCC3]">Running Low</span>
                <span className="font-mono font-bold text-[#F5C77E] tabular-nums">
                  {metrics.low}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#B8CCC3]">Missing</span>
                <span className="font-mono font-bold text-[#FFAD96] tabular-nums">
                  {metrics.missing}
                </span>
              </div>
              <div className="pt-2 border-t border-white/12 flex items-center justify-between text-xs">
                <span className="text-[#FFC5B4]">Expiring ≤ 60 days</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {metrics.expiringSoon}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSection(sec)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                section === sec
                  ? 'bg-[#17312A] text-white border-[#17312A]'
                  : 'bg-white text-[#4A6058] border-[#E0D8C9] hover:border-[#2B6A5B]'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        <div className="inline-flex bg-[#EFEAE0] rounded-full p-1 self-start">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-white text-[#17312A] shadow-sm'
                  : 'text-[#5A7068] hover:text-[#17312A]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-[#FBECE7] border border-[#E8B7A6] p-5 flex items-center justify-between gap-4 text-[#8F2D14]">
          <div className="flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
          <button
            type="button"
            onClick={fetchItems}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9F3D20] text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Checklist Rows */}
      {loading ? (
        <ListSkeleton rows={6} />
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-12 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 text-[#2B6A5B] mx-auto" />
          <div className="font-serif-display text-2xl text-[#17312A]">No items match this view</div>
          <p className="text-sm text-[#566C64]">
            Try selecting “All” or add a new supply to track in your family medicine cabinet.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const expiring = isExpiringSoon(item.expiry_date);
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-[#E0D8C9] p-4 sm:p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#C7BFA9] transition-colors"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-[#17312A]">{item.name}</h3>
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F1ECE2] text-[#4A6058]">
                      {item.section}
                    </span>
                    {item.essential && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E7EFEA] text-[#1F5445]">
                        Essential
                      </span>
                    )}
                    {expiring && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FBECE7] text-[#9F3D20]">
                        <AlertTriangle className="w-3 h-3" />
                        Check Expiry
                      </span>
                    )}
                  </div>
                  {item.usage_note && (
                    <p className="text-xs sm:text-sm text-[#566C64]">{item.usage_note}</p>
                  )}
                  {item.expiry_date && (
                    <p className="text-[11px] font-mono text-[#6D827A]">
                      Expiry: {item.expiry_date}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {/* Quantity Adjuster */}
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#F6F2EA] border border-[#E0D8C9] px-2 py-1">
                    <button
                      type="button"
                      onClick={() => adjustQuantity(item, -1)}
                      className="w-7 h-7 rounded-full bg-white hover:bg-[#EAE4D8] text-[#17312A] font-bold text-sm transition-colors"
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      −
                    </button>
                    <span className="font-mono text-xs font-semibold min-w-[3.5rem] text-center tabular-nums">
                      {item.quantity} {item.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustQuantity(item, 1)}
                      className="w-7 h-7 rounded-full bg-white hover:bg-[#EAE4D8] text-[#17312A] font-bold text-sm transition-colors"
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      +
                    </button>
                  </div>

                  {/* Status Cycle Pill */}
                  <button
                    type="button"
                    onClick={() => cycleStatus(item)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold capitalize border transition-all min-w-[6.75rem] justify-center ${
                      item.status === 'stocked'
                        ? 'bg-[#ECF4EC] text-[#1F5C38] border-[#C6DFC8] hover:bg-[#DFF0E0]'
                        : item.status === 'low'
                          ? 'bg-[#FDF4E5] text-[#8C5B16] border-[#EED8AC] hover:bg-[#F9E9CA]'
                          : 'bg-[#FBECE7] text-[#9F3D20] border-[#F0C6B7] hover:bg-[#F6DDD4]'
                    }`}
                    title="Click to cycle status"
                  >
                    {item.status === 'stocked' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {item.status === 'low' && <AlertTriangle className="w-3.5 h-3.5" />}
                    {item.status === 'missing' && <PackageX className="w-3.5 h-3.5" />}
                    {item.status}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-full text-[#7A8D86] hover:text-[#9F3D20] hover:bg-[#FBECE7] transition-colors"
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Item Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF7F2] rounded-3xl border border-[#DED5C5] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-[#E0D8C9] flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#17312A]">
                Add kit supply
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
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A6058]">Supply Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Digital Thermometer"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Section</label>
                  <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  >
                    {SECTIONS.filter((s) => s !== 'All').map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as KitItem['status'] })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  >
                    <option value="stocked">Stocked</option>
                    <option value="low">Low</option>
                    <option value="missing">Missing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Unit</label>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="pcs / rolls"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Expiry</label>
                  <input
                    type="date"
                    value={form.expiry_date}
                    onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A6058]">Usage Note</label>
                <input
                  type="text"
                  value={form.usage_note}
                  onChange={(e) => setForm({ ...form, usage_note: e.target.value })}
                  placeholder="Short note on when and how to use this item"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#17312A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.essential}
                  onChange={(e) => setForm({ ...form, essential: e.target.checked })}
                  className="w-4 h-4 accent-[#2B6A5B]"
                />
                Mark as an essential home emergency supply
              </label>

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
                  {saving ? 'Saving…' : 'Save Supply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
