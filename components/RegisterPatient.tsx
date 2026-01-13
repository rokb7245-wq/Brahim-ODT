
import React, { useState } from 'react';
import { UserPlus, Calendar, Shield, Hash, MapPin, UserCheck, ArrowLeft } from 'lucide-react';
import { Patient, PatientStatus } from '../types';

interface RegisterPatientProps {
  onAdd: (patient: Patient) => void;
  onCancel: () => void;
}

const RegisterPatient: React.FC<RegisterPatientProps> = ({ onAdd, onCancel }) => {
  const [formData, setFormData] = useState({
    nom: '',
    age: '',
    sexe: 'Masculin',
    diagnostic: '',
    dateEntree: new Date().toLocaleDateString(),
    medecinTraitant: '',
    numeroAdmission: '',
    serviceAdmission: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom || !formData.age) return;

    // Fixed: Added medicationsHistory to satisfy the Patient type definition
    const newPatient: Patient = {
      id: Math.random().toString(36).substr(2, 9),
      nom: formData.nom,
      age: parseInt(formData.age),
      sexe: formData.sexe as 'Masculin' | 'Féminin',
      diagnostic: formData.diagnostic,
      dateEntree: formData.dateEntree,
      medecinTraitant: formData.medecinTraitant,
      numeroAdmission: formData.numeroAdmission,
      serviceAdmission: formData.serviceAdmission,
      status: PatientStatus.ACTIVE,
      vitalsHistory: [],
      medicationsHistory: [],
      labHistory: []
    };

    onAdd(newPatient);
  };

  return (
    <div className="page-transition max-w-2xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full text-slate-600">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Admission Nouveau Patient</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputGroup label="Nom complet du patient(e)" icon={<UserPlus size={18} />}>
            <input
              type="text"
              required
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-slate-900"
              placeholder="ex: Jean Dupont"
              value={formData.nom}
              onChange={e => setFormData({ ...formData, nom: e.target.value })}
            />
          </InputGroup>

          <InputGroup label="Âge" icon={<Calendar size={18} />}>
            <input
              type="number"
              required
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-slate-900"
              placeholder="Âge"
              value={formData.age}
              onChange={e => setFormData({ ...formData, age: e.target.value })}
            />
          </InputGroup>

          <InputGroup label="Sexe" icon={<UserCheck size={18} />}>
            <select
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none text-slate-900"
              value={formData.sexe}
              onChange={e => setFormData({ ...formData, sexe: e.target.value })}
            >
              <option value="Masculin">Masculin</option>
              <option value="Féminin">Féminin</option>
            </select>
          </InputGroup>

          <InputGroup label="Numéro d'admission" icon={<Hash size={18} />}>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-slate-900"
              placeholder="ex: ADM-10293"
              value={formData.numeroAdmission}
              onChange={e => setFormData({ ...formData, numeroAdmission: e.target.value })}
            />
          </InputGroup>
        </div>

        <InputGroup label="Diagnostic" icon={<Shield size={18} />}>
          <textarea
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all min-h-[100px] text-slate-900"
            placeholder="Description du diagnostic..."
            value={formData.diagnostic}
            onChange={e => setFormData({ ...formData, diagnostic: e.target.value })}
          />
        </InputGroup>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputGroup label="Service d'admission" icon={<MapPin size={18} />}>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-slate-900"
              placeholder="ex: Cardiologie"
              value={formData.serviceAdmission}
              onChange={e => setFormData({ ...formData, serviceAdmission: e.target.value })}
            />
          </InputGroup>

          <InputGroup label="Médecin traitant" icon={<UserCheck size={18} />}>
            <input
              type="text"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-slate-900"
              placeholder="Dr. Nom"
              value={formData.medecinTraitant}
              onChange={e => setFormData({ ...formData, medecinTraitant: e.target.value })}
            />
          </InputGroup>
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors"
          >
            Enregistrer le patient
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-slate-100 text-slate-600 font-bold py-4 rounded-xl hover:bg-slate-200 transition-colors"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
};

const InputGroup = ({ label, icon, children }: any) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-slate-600 block">{label}</label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
        {icon}
      </div>
      {children}
    </div>
  </div>
);

export default RegisterPatient;
