
import React, { useState } from 'react';
import { LogOut, RefreshCcw, Calendar, MapPin, Search, ArrowRight, Skull, Clock, FileText } from 'lucide-react';
import { Patient, PatientStatus } from '../types';

interface ExitPatientProps {
  patients: Patient[];
  onExit: (id: string, exitData: Partial<Patient>) => void;
}

const ExitPatient: React.FC<ExitPatientProps> = ({ patients, onExit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [exitMode, setExitMode] = useState<'DISCHARGE' | 'TRANSFER' | 'DECEASED' | null>(null);
  
  const [formData, setFormData] = useState({
    date: new Date().toLocaleDateString(),
    heure: new Date().toLocaleTimeString(),
    serviceDestination: '',
    lieuDeces: '',
    causeDeces: ''
  });

  const filteredPatients = patients.filter(p => 
    p.nom.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.numeroAdmission.includes(searchTerm)
  );

  const handleProcess = () => {
    if (!selectedPatient) return;

    if (exitMode === 'DISCHARGE') {
      onExit(selectedPatient.id, { 
        status: PatientStatus.EXITED, 
        dateSortie: formData.date 
      });
    } else if (exitMode === 'TRANSFER') {
      onExit(selectedPatient.id, { 
        status: PatientStatus.TRANSFERRED, 
        dateTransfert: formData.date,
        serviceDestination: formData.serviceDestination
      });
    } else if (exitMode === 'DECEASED') {
      onExit(selectedPatient.id, {
        status: PatientStatus.DECEASED,
        dateDeces: formData.date,
        heureDeces: formData.heure,
        lieuDeces: formData.lieuDeces || selectedPatient.serviceAdmission, // Default to current service if empty
        causeDeces: formData.causeDeces
      });
    }

    setSelectedPatient(null);
    setExitMode(null);
    setFormData({ 
      date: new Date().toLocaleDateString(), 
      heure: new Date().toLocaleTimeString(),
      serviceDestination: '',
      lieuDeces: '',
      causeDeces: ''
    });
  };

  return (
    <div className="page-transition space-y-6">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Gestion des Sorties & Transferts</h1>
        <p className="text-slate-500">Mettez fin au suivi actif d'un patient.</p>
      </header>

      {!selectedPatient ? (
        <div className="space-y-4">
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <Search size={20} />
            </div>
            <input 
              type="text" 
              placeholder="Rechercher un patient par nom ou numéro d'admission..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPatients.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200 font-medium">
                Aucun patient trouvé.
              </div>
            ) : (
              filteredPatients.map(p => (
                <button 
                  key={p.id}
                  onClick={() => setSelectedPatient(p)}
                  className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:border-blue-500 transition-all text-left group"
                >
                  <div>
                    <h3 className="font-bold text-slate-800">{p.nom}</h3>
                    <p className="text-xs text-slate-400">ADM: {p.numeroAdmission} • {p.serviceAdmission}</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors text-slate-400">
                    <ArrowRight size={20} />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-xl mx-auto space-y-6 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-slate-900">
          <div className="flex justify-between items-start border-b border-slate-50 pb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800">{selectedPatient.nom}</h3>
              <p className="text-slate-400">Service actuel: {selectedPatient.serviceAdmission}</p>
            </div>
            <button onClick={() => setSelectedPatient(null)} className="text-slate-400 hover:text-slate-600 font-medium text-sm">Changer de patient</button>
          </div>

          {!exitMode ? (
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setExitMode('DISCHARGE')}
                  className="flex flex-col items-center justify-center p-6 bg-amber-50 rounded-2xl border-2 border-transparent hover:border-amber-400 transition-all group"
                >
                  <div className="p-3 bg-amber-400 text-white rounded-full mb-3 shadow-lg shadow-amber-200">
                    <LogOut size={24} />
                  </div>
                  <span className="font-bold text-amber-900">Sortie Définitive</span>
                </button>
                
                <button 
                  onClick={() => setExitMode('TRANSFER')}
                  className="flex flex-col items-center justify-center p-6 bg-blue-50 rounded-2xl border-2 border-transparent hover:border-blue-400 transition-all group"
                >
                  <div className="p-3 bg-blue-500 text-white rounded-full mb-3 shadow-lg shadow-blue-200">
                    <RefreshCcw size={24} />
                  </div>
                  <span className="font-bold text-blue-900">Transfert</span>
                </button>
              </div>

              <button 
                onClick={() => setExitMode('DECEASED')}
                className="flex items-center justify-center space-x-4 p-6 bg-slate-100 rounded-2xl border-2 border-transparent hover:border-slate-400 transition-all group hover:bg-slate-200"
              >
                <div className="p-3 bg-slate-500 text-white rounded-full shadow-lg shadow-slate-300">
                  <Skull size={24} />
                </div>
                <div className="text-left">
                  <span className="font-bold text-slate-900 block">Déclaration de Décès</span>
                  <span className="text-xs text-slate-500">Enregistrer un décès survenu dans le service</span>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
              {/* Header based on mode */}
              <div className="flex items-center space-x-3 mb-4">
                {exitMode === 'DISCHARGE' && <LogOut className="text-amber-500" />}
                {exitMode === 'TRANSFER' && <RefreshCcw className="text-blue-600" />}
                {exitMode === 'DECEASED' && <Skull className="text-slate-600" />}
                <h3 className="text-lg font-bold">
                  {exitMode === 'DISCHARGE' && 'Validation de Sortie'}
                  {exitMode === 'TRANSFER' && 'Détails du Transfert'}
                  {exitMode === 'DECEASED' && 'Constat de Décès'}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-600">Date</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Calendar size={18} /></div>
                    <input 
                      type="date"
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                      value={formData.date}
                      onChange={e => setFormData({...formData, date: e.target.value})}
                    />
                  </div>
                </div>

                {exitMode === 'DECEASED' && (
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-600">Heure du décès</label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Clock size={18} /></div>
                      <input 
                        type="time"
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                        value={formData.heure}
                        onChange={e => setFormData({...formData, heure: e.target.value})}
                      />
                    </div>
                  </div>
                )}
              </div>

              {exitMode === 'TRANSFER' && (
                <div className="space-y-1">
                  <label className="text-sm font-bold text-slate-600">Service de destination</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={18} /></div>
                    <input 
                      type="text"
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                      placeholder="ex: Réanimation, Chirurgie..."
                      value={formData.serviceDestination}
                      onChange={e => setFormData({...formData, serviceDestination: e.target.value})}
                    />
                  </div>
                </div>
              )}

              {exitMode === 'DECEASED' && (
                <>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-600">Lieu du décès</label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><MapPin size={18} /></div>
                      <input 
                        type="text"
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                        placeholder={`ex: ${selectedPatient.serviceAdmission}`}
                        value={formData.lieuDeces}
                        onChange={e => setFormData({...formData, lieuDeces: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-bold text-slate-600">Cause du décès</label>
                    <div className="relative">
                      <div className="absolute left-4 top-3 text-slate-400"><FileText size={18} /></div>
                      <textarea 
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 min-h-[80px]"
                        placeholder="Cause principale ou observations..."
                        value={formData.causeDeces}
                        onChange={e => setFormData({...formData, causeDeces: e.target.value})}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex space-x-3 pt-4">
                <button 
                  onClick={handleProcess}
                  className={`flex-1 ${
                    exitMode === 'DISCHARGE' ? 'bg-amber-500 hover:bg-amber-600' : 
                    exitMode === 'DECEASED' ? 'bg-slate-700 hover:bg-slate-800' :
                    'bg-blue-600 hover:bg-blue-700'
                  } text-white font-bold py-4 rounded-xl shadow-lg transition-colors`}
                >
                  Confirmer
                </button>
                <button 
                  onClick={() => setExitMode(null)}
                  className="bg-slate-100 text-slate-600 px-6 py-4 rounded-xl font-bold"
                >
                  Retour
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExitPatient;
