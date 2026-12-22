import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Copy,
  MapPin,
  PhoneCall,
  Plus,
  Printer,
  RefreshCw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { EmergencyContact } from '../types';
import { useToast } from '../components/Toast';
import { ListSkeleton } from '../components/Skeletons';

const ROLES = ['All', 'Emergency', 'Doctor', 'Hospital', 'Family', 'Pharmacy', 'School', 'Neighbor'];

const EMPTY_FORM = {
  name: '',
  role: 'Doctor',
  phone: '',
  alt_phone: '',
  address: '',
  hours: '',
  notes: '',
  is_primary: false,
};

export default function ContactsPage() {
  const { showToast } = useToast();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getContacts();
      setContacts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load emergency contacts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const filtered = useMemo(() => {
    return contacts.filter((c) => roleFilter === 'All' || c.role === roleFilter);
  }, [contacts, roleFilter]);

  const handleCopy = (phone: string, name: string) => {
    navigator.clipboard?.writeText(phone).then(
      () => showToast(`Copied ${name}'s number (${phone}).`),
      () => showToast(`Number: ${phone}`, 'info')
    );
  };

  const togglePrimary = async (contact: EmergencyContact) => {
    try {
      await api.updateContact({ id: contact.id, is_primary: !contact.is_primary });
      fetchContacts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update contact.', 'error');
    }
  };

  const handleDelete = async (contact: EmergencyContact) => {
    try {
      await api.deleteContact(contact.id);
      showToast(`Deleted "${contact.name}".`);
      fetchContacts();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete contact.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setFormError('Contact name and phone number are required.');
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await api.createContact({
        name: form.name.trim(),
        role: form.role,
        phone: form.phone.trim(),
        alt_phone: form.alt_phone.trim() || null,
        address: form.address.trim() || null,
        hours: form.hours.trim() || null,
        notes: form.notes.trim() || null,
        is_primary: form.is_primary,
      });
      showToast(`Added "${form.name.trim()}" to the emergency directory.`);
      setForm(EMPTY_FORM);
      setModalOpen(false);
      fetchContacts();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save contact.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E0D8C9] pb-8">
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C86442]">
            Fridge-Ready Directory
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#17312A] leading-tight">
            Emergency Contacts & Helplines
          </h1>
          <p className="text-sm sm:text-base text-[#4A6058]">
            Keep doctors, hospitals, pharmacy numbers, neighbors, and family members in one
            printable emergency sheet for every member of your home.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white border border-[#D8CEBC] hover:bg-[#F1ECE2] text-[#17312A] text-sm font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Card
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#C86442] hover:bg-[#B25232] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Role Filter Pills */}
      <div className="flex flex-wrap gap-2 no-print">
        {ROLES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoleFilter(r)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              roleFilter === r
                ? 'bg-[#17312A] text-white border-[#17312A]'
                : 'bg-white text-[#4A6058] border-[#E0D8C9] hover:border-[#C86442]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-2xl bg-[#FBECE7] border border-[#E8B7A6] p-5 flex items-center justify-between gap-4 text-[#8F2D14]">
          <div className="flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
          <button
            type="button"
            onClick={fetchContacts}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#9F3D20] text-white text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Contacts Grid */}
      {loading ? (
        <ListSkeleton rows={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E0D8C9] p-12 text-center space-y-3">
          <div className="font-serif-display text-2xl text-[#17312A]">No contacts in this category</div>
          <p className="text-sm text-[#566C64]">Add a trusted contact to keep your family prepared.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((contact) => {
            const isEmergency = contact.role === 'Emergency';
            return (
              <div
                key={contact.id}
                className={`rounded-3xl border p-6 shadow-card flex flex-col justify-between gap-5 transition-all ${
                  isEmergency
                    ? 'bg-[#521F14] text-white border-[#8E432F]'
                    : 'bg-white text-[#17312A] border-[#E0D8C9]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isEmergency
                          ? 'bg-[#C86442] text-white'
                          : 'bg-[#E7EFEA] text-[#1F5445]'
                      }`}
                    >
                      {contact.role}
                    </span>
                    <div className="flex items-center gap-1 no-print">
                      <button
                        type="button"
                        onClick={() => togglePrimary(contact)}
                        className={`p-1.5 rounded-full transition-colors ${
                          contact.is_primary
                            ? 'text-[#E5A93B]'
                            : isEmergency
                              ? 'text-white/40 hover:text-white'
                              : 'text-[#B5AEA0] hover:text-[#E5A93B]'
                        }`}
                        aria-label="Toggle priority star"
                      >
                        <Star className={`w-4 h-4 ${contact.is_primary ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(contact)}
                        className={`p-1.5 rounded-full transition-colors ${
                          isEmergency
                            ? 'text-white/45 hover:text-white'
                            : 'text-[#9BA8A2] hover:text-[#9F3D20]'
                        }`}
                        aria-label={`Delete ${contact.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-serif-display text-xl font-semibold leading-snug">
                      {contact.name}
                    </h2>
                    <div
                      className={`font-mono text-2xl font-bold mt-2 tabular-nums ${
                        isEmergency ? 'text-[#FFD5C8]' : 'text-[#2B6A5B]'
                      }`}
                    >
                      {contact.phone}
                    </div>
                    {contact.alt_phone && (
                      <div
                        className={`font-mono text-xs mt-0.5 ${
                          isEmergency ? 'text-[#FFC5B4]/80' : 'text-[#6D827A]'
                        }`}
                      >
                        Alt: {contact.alt_phone}
                      </div>
                    )}
                  </div>

                  <div
                    className={`space-y-1.5 text-xs ${
                      isEmergency ? 'text-[#FFE8E0]/90' : 'text-[#566C64]'
                    }`}
                  >
                    {contact.hours && (
                      <div className="flex items-start gap-2">
                        <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />
                        <span>{contact.hours}</span>
                      </div>
                    )}
                    {contact.address && (
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />
                        <span>{contact.address}</span>
                      </div>
                    )}
                    {contact.notes && <p className="pt-1 italic opacity-85">{contact.notes}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-current/10 no-print">
                  <a
                    href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                      isEmergency
                        ? 'bg-white text-[#521F14] hover:bg-[#FBECE7]'
                        : 'bg-[#17312A] text-white hover:bg-[#2B6A5B]'
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(contact.phone, contact.name)}
                    className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                      isEmergency
                        ? 'border-white/25 text-white hover:bg-white/10'
                        : 'border-[#D8CEBC] text-[#17312A] hover:bg-[#F1ECE2]'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Contact Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF7F2] rounded-3xl border border-[#DED5C5] shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-[#E0D8C9] flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#17312A]">
                Add emergency contact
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
                  <label className="text-xs font-semibold text-[#4A6058]">Name / Service *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Dr. Mehta (Pediatrician)"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Category</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  >
                    {ROLES.filter((r) => r !== 'All').map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Primary Phone *</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Alternate Phone</label>
                  <input
                    type="text"
                    value={form.alt_phone}
                    onChange={(e) => setForm({ ...form, alt_phone: e.target.value })}
                    placeholder="Optional backup number"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Hours</label>
                  <input
                    type="text"
                    value={form.hours}
                    onChange={(e) => setForm({ ...form, hours: e.target.value })}
                    placeholder="e.g. 24/7 or 9 AM – 8 PM"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#4A6058]">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Clinic or home landmark"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#4A6058]">Notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Special instructions or relation"
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBC] text-sm focus:outline-none focus:border-[#2B6A5B]"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#17312A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_primary}
                  onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
                  className="w-4 h-4 accent-[#C86442]"
                />
                Pin as a priority contact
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
                  className="px-6 py-2.5 rounded-full bg-[#C86442] hover:bg-[#B25232] text-white text-sm font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving…' : 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
