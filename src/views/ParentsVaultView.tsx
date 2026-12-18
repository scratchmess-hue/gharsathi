import React, { useState } from 'react';
import {
  Building2,
  Droplet,
  Edit3,
  MapPin,
  Phone,
  Pill,
  Plus,
  X,
} from 'lucide-react';
import { Language, ParentProfile } from '../types';
import { NEPAL_CITIES, NEPAL_HOSPITALS } from '../data/seedData';
import { formatDualDate } from '../utils/bsDate';
import { t } from '../utils/i18n';

interface ParentsVaultViewProps {
  parents: ParentProfile[];
  lang: Language;
  onSaveParent: (parent: ParentProfile) => void;
  onBookRefill: (parentId: string) => void;
}

export const ParentsVaultView: React.FC<ParentsVaultViewProps> = ({
  parents,
  lang,
  onSaveParent,
  onBookRefill,
}) => {
  const [editing, setEditing] = useState<ParentProfile | null>(null);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');

  const openNewParent = () => {
    setEditing({
      id: `par-${Date.now()}`,
      name: '',
      nameNe: '',
      age: 65,
      relationship: 'Parent',
      city: NEPAL_CITIES[0],
      tole: '',
      landmark: '',
      bloodGroup: 'O+',
      primaryHospital: NEPAL_HOSPITALS[0],
      emergencyContactName: '',
      emergencyContactPhone: '+977 98',
      chronicConditions: [],
      medications: [],
      quickHealthNotes: '',
      avatarInitials: 'NP',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const initials = editing.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');
    onSaveParent({
      ...editing,
      nameNe: editing.nameNe.trim() || editing.name.trim(),
      avatarInitials: initials || 'NP',
    });
    setEditing(null);
  };

  const handleAddMedication = () => {
    if (!editing || !newMedName.trim()) return;
    setEditing({
      ...editing,
      medications: [
        ...editing.medications,
        {
          id: `med-${Date.now()}`,
          name: newMedName.trim(),
          dosage: newMedDosage.trim() || '1 tab daily',
          schedule: 'Daily',
          refillDueDate: '2026-12-30',
          remainingDays: 11,
        },
      ],
    });
    setNewMedName('');
    setNewMedDosage('');
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#1C1917]">{t(lang, 'medicalVault')}</h1>
        <button
          type="button"
          onClick={openNewParent}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#115E59]"
        >
          <Plus className="h-4 w-4" />
          {t(lang, 'addParent')}
        </button>
      </div>

      <div className="space-y-4">
        {parents.map((parent) => (
          <div
            key={parent.id}
            className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F766E] text-sm font-bold text-white">
                  {parent.avatarInitials}
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#1C1917]">
                    {lang === 'ne' ? parent.nameNe : parent.name}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {parent.relationship} • Age {parent.age} •{' '}
                    <span className="font-semibold text-rose-700">
                      <Droplet className="inline h-3 w-3" /> {parent.bloodGroup}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditing(parent)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E7E5E4] px-3 py-1.5 text-xs font-bold text-stone-700 hover:border-[#0F766E]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {t(lang, 'editParent')}
              </button>
            </div>

            <div className="grid gap-2 rounded-2xl bg-[#FAF9F6] p-3.5 text-xs text-stone-700 sm:grid-cols-2">
              <p className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                <span>
                  {parent.city}, {parent.tole} ({parent.landmark})
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                <span>{parent.primaryHospital}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                <span>
                  {parent.emergencyContactName} ({parent.emergencyContactPhone})
                </span>
              </p>
            </div>

            {/* Medications */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500">
                  <Pill className="h-3.5 w-3.5 text-[#0F766E]" /> Recurring Medications
                </h3>
                <button
                  type="button"
                  onClick={() => onBookRefill(parent.id)}
                  className="text-xs font-bold text-[#D97706] hover:underline"
                >
                  + Book Rx Refill
                </button>
              </div>
              {parent.medications.length === 0 ? (
                <p className="text-xs text-stone-500">No recurring medications added.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {parent.medications.map((med) => (
                    <div
                      key={med.id}
                      className="flex items-center justify-between rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] p-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#1C1917]">{med.name}</p>
                        <p className="text-[11px] text-stone-500">{med.dosage}</p>
                        <p className="mt-0.5 text-[10px] text-stone-500">
                          {t(lang, 'refillReminder')}: {formatDualDate(med.refillDueDate, lang)}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          med.remainingDays <= 5
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {med.remainingDays}d left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Parent Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <form
            onSubmit={handleSave}
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF9F6] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-white px-5 py-4">
              <h2 className="text-base font-bold text-[#1C1917]">Parent Profile &amp; Medical Vault</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-bold text-stone-600">Full Name *</span>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-stone-600">Age</span>
                  <input
                    type="number"
                    min={40}
                    max={110}
                    value={editing.age}
                    onChange={(e) => setEditing({ ...editing, age: Number(e.target.value) || 65 })}
                    className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-bold text-stone-600">City / Area</span>
                  <select
                    value={editing.city}
                    onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                  >
                    {NEPAL_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="font-bold text-stone-600">Blood Group</span>
                  <input
                    value={editing.bloodGroup}
                    onChange={(e) => setEditing({ ...editing, bloodGroup: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-bold text-stone-600">Tole / Ward &amp; Landmark</span>
                <input
                  value={editing.tole}
                  onChange={(e) => setEditing({ ...editing, tole: e.target.value })}
                  placeholder="e.g., New Baneshwor, Ward 10"
                  className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                />
              </label>

              <label className="block">
                <span className="font-bold text-stone-600">Preferred Hospital</span>
                <select
                  value={editing.primaryHospital}
                  onChange={(e) => setEditing({ ...editing, primaryHospital: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                >
                  {NEPAL_HOSPITALS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-bold text-stone-600">Emergency Contact</span>
                  <input
                    value={editing.emergencyContactName}
                    onChange={(e) => setEditing({ ...editing, emergencyContactName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-bold text-stone-600">Nepal Phone (+977)</span>
                  <input
                    value={editing.emergencyContactPhone}
                    onChange={(e) => setEditing({ ...editing, emergencyContactPhone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-bold text-stone-600">Quick Health Notes</span>
                <textarea
                  rows={2}
                  value={editing.quickHealthNotes}
                  onChange={(e) => setEditing({ ...editing, quickHealthNotes: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E7E5E4] bg-white p-2.5 text-sm"
                />
              </label>

              {/* Quick Add Medication */}
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-3 space-y-2">
                <span className="font-bold text-stone-600">Add Medication ({editing.medications.length})</span>
                <div className="flex gap-2">
                  <input
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    placeholder="Medicine name"
                    className="flex-1 rounded-lg border border-[#E7E5E4] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    placeholder="Dosage"
                    className="w-28 rounded-lg border border-[#E7E5E4] px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddMedication}
                    className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E7E5E4] bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#E7E5E4] px-4 py-2 text-xs font-bold text-stone-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#0F766E] px-5 py-2 text-xs font-bold text-white"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
