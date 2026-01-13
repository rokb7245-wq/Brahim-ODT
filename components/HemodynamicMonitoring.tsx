import React, { useState } from 'react';
import { 
  Activity, 
  Plus,
  ChevronDown,
  ChevronUp,
  Download,
  X,
  History,
  Pill,
  Syringe,
  Clock,
  Brain,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Save,
  MapPin,
  User,
  Calendar,
  Hash
} from 'lucide-react';
import { Patient, VitalSigns, GardeInfo, MedicationEntry } from '../types';
import PDFGeneratorModal from './PDFGeneratorModal';
import { analyzePatientCondition } from '../services/aiService';

interface HemodynamicMonitoringProps {
  patients: Patient[];
  onUpdateVitals: (patientId: string, vitals: VitalSigns) => void;
  onUpdateGarde: (patientId: string, garde: GardeInfo) => void;
  onAddMedication: (patientId: string, medication: MedicationEntry) => void;
  onUpdateMedication: (patientId: string, medication: MedicationEntry) => void;
  onUpdatePatientInfo: (patientId: string, updatedInfo: Partial<Patient>) => void;
}

const TIME_SLOTS = ['Libre', '08h', '12h', '16h', '20h', '22h', '00h'];

const HemodynamicMonitoring: React.FC<HemodynamicMonitoringProps> = ({ 
  patients, 
  onUpdateVitals, 
  onUpdateGarde,
  onAddMedication,
  onUpdateMedication,
  onUpdatePatientInfo
}) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  
  // Modals States
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [isMedsModalOpen, setIsMedsModalOpen] = useState(false);
  const [isPDFModalOpen, setIsPDFModalOpen] = useState(false);
  const [isGardeModalOpen, setIsGardeModalOpen] = useState(false);
  const [isEditPatientModalOpen, setIsEditPatientModalOpen] = useState(false);

  // Edit State
  const [medicationToEdit, setMedicationToEdit] = useState<MedicationEntry | undefined>(undefined);

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  const handleOpenMedModal = (patientId: string, med?: MedicationEntry) => {
    setSelectedPatientId(patientId);
    setMedicationToEdit(med);
    setIsMedsModalOpen(true);
  };

  const handleSaveMedication = (med: MedicationEntry) => {
    if (selectedPatientId) {
      if (medicationToEdit) {
        onUpdateMedication(selectedPatientId, med);
      } else {
        onAddMedication(selectedPatientId, med);
      }
      setIsMedsModalOpen(false);
    }
  };

  return (
    <div className="page-transition space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            Surveillance & IA Médicale <Brain className="text-indigo-600" size={24} />
          </h2>
          <p className="text-slate-500">Suivi hémodynamique assisté par intelligence artificielle.</p>
        </div>
        <button 
          onClick={() => setIsPDFModalOpen(true)}
          className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all"
        >
          <Download size={20} />
          <span>Générer Rapport PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {patients.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center">
            <Activity size={48} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">Aucun patient actif pour le moment.</p>
          </div>
        ) : (
          patients.map(patient => (
            <PatientCard 
              key={patient.id} 
              patient={patient} 
              onAddVitals={() => { setSelectedPatientId(patient.id); setIsVitalsModalOpen(true); }}
              onAddMedication={() => handleOpenMedModal(patient.id)}
              onEditMedication={(med) => handleOpenMedModal(patient.id, med)}
              onAddGarde={() => { setSelectedPatientId(patient.id); setIsGardeModalOpen(true); }}
              onEditPatient={() => { setSelectedPatientId(patient.id); setIsEditPatientModalOpen(true); }}
            />
          ))
        )}
      </div>

      {isVitalsModalOpen && selectedPatient && (
        <VitalsModal 
          patient={selectedPatient} 
          onClose={() => setIsVitalsModalOpen(false)} 
          onSave={(v: VitalSigns) => { onUpdateVitals(selectedPatient.id, v); setIsVitalsModalOpen(false); }} 
        />
      )}

      {isMedsModalOpen && selectedPatient && (
        <MedicationModal 
          patient={selectedPatient} 
          initialData={medicationToEdit}
          onClose={() => setIsMedsModalOpen(false)} 
          onSave={handleSaveMedication} 
        />
      )}

      {isGardeModalOpen && selectedPatient && (
        <GardeModal 
          patient={selectedPatient} 
          onClose={() => setIsGardeModalOpen(false)} 
          onSave={(g: GardeInfo) => { onUpdateGarde(selectedPatient.id, g); setIsGardeModalOpen(false); }} 
        />
      )}
      
      {isEditPatientModalOpen && selectedPatient && (
        <EditPatientModal
          patient={selectedPatient}
          onClose={() => setIsEditPatientModalOpen(false)}
          onSave={(info: Partial<Patient>) => { onUpdatePatientInfo(selectedPatient.id, info); setIsEditPatientModalOpen(false); }}
        />
      )}

      {isPDFModalOpen && (
        <PDFGeneratorModal 
          patients={patients} 
          onClose={() => setIsPDFModalOpen(false)} 
        />
      )}
    </div>
  );
};

const PatientCard: React.FC<{ 
  patient: Patient, 
  onAddVitals: () => void, 
  onAddMedication: () => void,
  onEditMedication: (med: MedicationEntry) => void,
  onAddGarde: () => void,
  onEditPatient: () => void
}> = ({ patient, onAddVitals, onAddMedication, onEditMedication, onAddGarde, onEditPatient }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const lastVitals = patient.vitalsHistory[0];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:border-blue-200 transition-colors">
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
            {patient.nom.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                {patient.nom}
                {patient.vitalsHistory.some(v => v.aiAnalysis) && (
                    <span title="Analyses IA disponibles">
                        <Brain size={16} className="text-indigo-500" />
                    </span>
                )}
                </h3>
                <button onClick={onEditPatient} className="text-slate-300 hover:text-blue-500 transition-colors">
                    <Pencil size={14} />
                </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">ADM: {patient.numeroAdmission}</span>
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-md font-semibold">{patient.medecinTraitant}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button onClick={onAddGarde} className="text-xs bg-purple-50 text-purple-700 px-4 py-3 rounded-xl font-bold hover:bg-purple-100 transition-colors">
            Garde
          </button>
          <button onClick={onAddMedication} className="bg-emerald-50 text-emerald-700 px-4 py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 hover:bg-emerald-100 border border-emerald-200 transition-all">
            <Pill size={16} />
            <span>+ Médicament</span>
          </button>
          <button onClick={onAddVitals} className="bg-blue-600 text-white px-4 py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 hover:bg-blue-700 shadow-md shadow-blue-100">
            <Plus size={16} />
            <span>Nouv. Point</span>
          </button>
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-colors">
            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-5 pb-6 border-t border-slate-50 pt-5 space-y-6 bg-slate-50/30">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Historique Vital */}
            <div className="space-y-4">
              <div className="flex items-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                <Activity size={14} className="mr-1" /> Constantes & Analyses
              </div>
              <div className="overflow-x-auto pb-2 no-scrollbar">
                <div className="flex space-x-3 min-w-max">
                  {patient.vitalsHistory.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4">Aucun point vital.</p>
                  ) : (
                    patient.vitalsHistory.map((v) => (
                      <div key={v.id} className="relative group">
                        <div className={`p-3 rounded-xl border shadow-sm min-w-[200px] transition-all ${v.aiAnalysis ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-200'}`}>
                          <div className="flex justify-between items-center mb-2 border-b pb-1">
                            <span className="text-[10px] font-black text-blue-600">{v.heureSlot}</span>
                            <span className="text-[9px] text-slate-400">{new Date(v.timestamp).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'})}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] mb-2">
                            <div><span className="text-slate-400">TA:</span> <b className="text-slate-700">{v.tensionArterielle}</b></div>
                            <div><span className="text-slate-400">FC:</span> <b className="text-slate-700">{v.frequenceCardiaque}</b></div>
                            <div><span className="text-slate-400">SpO2:</span> <b className="text-slate-700">{v.saturationOxygene}%</b></div>
                            <div><span className="text-slate-400">Diur:</span> <b className="text-slate-700">{v.diurese}</b></div>
                          </div>
                          {v.aiAnalysis && v.includeInPdf && (
                            <div className="mt-2 pt-2 border-t border-indigo-100">
                                <div className="flex items-center gap-1 text-[9px] font-bold text-indigo-600 uppercase mb-1">
                                  <Sparkles size={10} /> Analyse IA
                                </div>
                                <p className="text-[10px] text-slate-600 leading-tight line-clamp-3 group-hover:line-clamp-none transition-all">
                                  {v.aiAnalysis}
                                </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Historique Médicaments */}
            <div className="space-y-4">
              <div className="flex items-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                <Pill size={14} className="mr-1" /> Médicaments Administrés (Cliquer pour éditer)
              </div>
              <div className="overflow-x-auto pb-2 no-scrollbar">
                <div className="flex space-x-3 min-w-max">
                  {!patient.medicationsHistory || patient.medicationsHistory.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4">Aucun médicament saisi.</p>
                  ) : (
                    patient.medicationsHistory.map((m) => (
                      <div 
                        key={m.id} 
                        onClick={() => onEditMedication(m)}
                        className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 shadow-sm min-w-[160px] cursor-pointer hover:bg-emerald-100 hover:shadow-md transition-all relative group"
                      >
                         <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Pencil size={12} className="text-emerald-700" />
                         </div>
                        <div className="flex justify-between items-center mb-2 border-b border-emerald-100 pb-1">
                          <span className="text-[10px] font-black text-emerald-600">{m.heureSlot}</span>
                          <span className="text-[9px] text-emerald-400">{new Date(m.timestamp).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'})}</span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-700 truncate">{m.nom}</p>
                          <p className="text-[10px] text-emerald-600 font-medium">{m.dose} • {m.voie}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const VitalsModal = ({ patient, onClose, onSave }: any) => {
  const [step, setStep] = useState<'INPUT' | 'ANALYZING' | 'RESULT'>('INPUT');
  const [aiResult, setAiResult] = useState<string>('');
  const [includeInPdf, setIncludeInPdf] = useState(true);
  
  const [vitals, setVitals] = useState<Partial<VitalSigns>>({
    heureSlot: 'Libre',
    tensionArterielle: '',
    frequenceCardiaque: '',
    saturationOxygene: '',
    frequenceRespiratoire: '',
    glycemieCapillaire: '',
    temperatureCorporelle: '',
    diurese: '',
    priseEnCharge: ''
  });

  const handleInitialSave = async () => {
    // Basic validation
    if (!vitals.tensionArterielle && !vitals.frequenceCardiaque) {
      alert("Veuillez entrer au moins la TA ou la FC.");
      return;
    }

    setStep('ANALYZING');
    
    // Call AI Service
    const analysis = await analyzePatientCondition(patient, vitals);
    setAiResult(analysis);
    setStep('RESULT');
  };

  const handleFinalConfirm = () => {
    const finalVitals = {
      ...vitals,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      aiAnalysis: aiResult,
      includeInPdf: includeInPdf
    };
    onSave(finalVitals);
  };

  if (step === 'ANALYZING') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-pulse">
          <Brain size={48} className="text-indigo-600 mb-4" />
          <h3 className="text-xl font-bold text-slate-800">Analyse IA en cours...</h3>
          <p className="text-slate-500 text-sm mt-2">Le Dr. IA examine les constantes physiologiques.</p>
        </div>
      </div>
    );
  }

  if (step === 'RESULT') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
          <div className="p-6 bg-indigo-600 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles size={24} />
              <h3 className="text-xl font-bold">Rapport d'Analyse IA</h3>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-indigo-500 rounded-full"><X size={20} /></button>
          </div>
          
          <div className="p-6 space-y-4">
            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-slate-700 text-sm leading-relaxed">
              <p className="font-semibold text-indigo-900 mb-2">Analyse Physiopathologique :</p>
              {aiResult}
            </div>

            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <div 
                onClick={() => setIncludeInPdf(!includeInPdf)}
                className={`w-6 h-6 rounded-md border-2 flex items-center justify-center cursor-pointer transition-colors ${includeInPdf ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 bg-white'}`}
              >
                {includeInPdf && <CheckCircle2 size={16} className="text-white" />}
              </div>
              <div className="flex-1 cursor-pointer" onClick={() => setIncludeInPdf(!includeInPdf)}>
                <p className="font-bold text-slate-800 text-sm">Sauvegarder dans le rapport PDF</p>
                <p className="text-xs text-slate-500">Si coché, cette analyse apparaîtra dans le rapport final du patient.</p>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-slate-100 flex gap-3">
            <button 
              onClick={handleFinalConfirm}
              className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-indigo-700 transition-all flex justify-center items-center gap-2"
            >
              <CheckCircle2 size={18} />
              Confirmer et Sauvegarder
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-6 bg-blue-600 text-white flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold">Nouveau Point Vital</h3>
            <p className="text-blue-100 text-sm">{patient.nom}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-blue-500 rounded-full"><X size={24} /></button>
        </div>
        
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
            <label className="text-sm font-bold text-blue-700 block mb-3">Fiche horaire</label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setVitals({...vitals, heureSlot: slot})}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    vitals.heureSlot === slot 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-100'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <ModalInput label="TA (mmHg)" value={vitals.tensionArterielle} onChange={(v: string) => setVitals({...vitals, tensionArterielle: v})} placeholder="120/80" />
            <ModalInput label="FC (bpm)" value={vitals.frequenceCardiaque} onChange={(v: string) => setVitals({...vitals, frequenceCardiaque: v})} placeholder="75" />
            <ModalInput label="SpO2 (%)" value={vitals.saturationOxygene} onChange={(v: string) => setVitals({...vitals, saturationOxygene: v})} placeholder="98" />
            <ModalInput label="FR (cpm)" value={vitals.frequenceRespiratoire} onChange={(v: string) => setVitals({...vitals, frequenceRespiratoire: v})} placeholder="18" />
            <ModalInput label="Glycémie (g/l)" value={vitals.glycemieCapillaire} onChange={(v: string) => setVitals({...vitals, glycemieCapillaire: v})} placeholder="1.05" />
            <ModalInput label="Temp (°C)" value={vitals.temperatureCorporelle} onChange={(v: string) => setVitals({...vitals, temperatureCorporelle: v})} placeholder="37.2" />
            <ModalInput label="Diurèse (ml)" value={vitals.diurese} onChange={(v: string) => setVitals({...vitals, diurese: v})} placeholder="200" />
          </div>
        </div>

        <div className="p-6 border-t border-slate-100">
          <button 
            onClick={handleInitialSave}
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-indigo-700 transition-all flex justify-center items-center gap-2"
          >
            <Sparkles size={18} />
            Analyser & Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

const MedicationModal = ({ patient, initialData, onClose, onSave }: any) => {
  const [med, setMed] = useState<Partial<MedicationEntry>>(initialData || {
    heureSlot: '08h',
    nom: '',
    dose: '',
    voie: 'IV',
    observations: ''
  });

  const isEditing = !!initialData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-6 bg-emerald-600 text-white flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Pill size={24} />
            <h3 className="text-xl font-bold">{isEditing ? 'Modifier Médicament' : 'Administrer Médicament'}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-emerald-500 rounded-full"><X size={24} /></button>
        </div>
        
        <div className="p-6 space-y-5">
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
            <label className="text-xs font-black text-emerald-700 uppercase block mb-3">Sélectionner l'heure d'administration</label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map(slot => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setMed({...med, heureSlot: slot})}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                    med.heureSlot === slot 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-white text-emerald-600 border border-emerald-200 hover:bg-emerald-50'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <ModalInput label="Nom du médicament" value={med.nom} onChange={(v: string) => setMed({...med, nom: v})} placeholder="Paracétamol, Loxen..." />
          
          <div className="grid grid-cols-2 gap-4">
            <ModalInput label="Dosage" value={med.dose} onChange={(v: string) => setMed({...med, dose: v})} placeholder="1g, 50mg..." />
            <div className="space-y-1">
              <label className="text-sm font-bold text-slate-600">Voie</label>
              <select 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900" 
                value={med.voie} 
                onChange={e => setMed({...med, voie: e.target.value})}
              >
                <option value="IV">Intraveineuse (IV)</option>
                <option value="Per os">Par voie orale (Per os)</option>
                <option value="IM">Intramusculaire (IM)</option>
                <option value="SC">Sous-cutanée (SC)</option>
                <option value="Seringue">PSE / SAP</option>
              </select>
            </div>
          </div>

          <ModalInput label="Observations" value={med.observations} onChange={(v: string) => setMed({...med, observations: v})} placeholder="Vitesse, rinçage..." />
        </div>

        <div className="p-6 border-t border-slate-100">
          <button 
            onClick={() => onSave({ ...med, id: med.id || Date.now().toString(), timestamp: med.timestamp || new Date().toISOString() })}
            className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-emerald-700 transition-all"
          >
            {isEditing ? 'Sauvegarder les modifications' : 'Valider l\'administration'}
          </button>
        </div>
      </div>
    </div>
  );
};

const EditPatientModal = ({ patient, onClose, onSave }: any) => {
    const [info, setInfo] = useState({
        nom: patient.nom,
        age: patient.age,
        diagnostic: patient.diagnostic,
        numeroAdmission: patient.numeroAdmission,
        medecinTraitant: patient.medecinTraitant,
        serviceAdmission: patient.serviceAdmission
    });

    const handleSave = () => {
        onSave(info);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">
                <div className="p-6 bg-slate-800 text-white flex justify-between items-center">
                    <h3 className="text-xl font-bold flex items-center gap-2"><Pencil size={20}/> Modifier Informations Patient</h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full"><X size={24} /></button>
                </div>
                
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <ModalInput label="Nom Complet" value={info.nom} onChange={(v: string) => setInfo({...info, nom: v})} />
                    <ModalInput label="Âge" value={info.age} onChange={(v: string) => setInfo({...info, age: parseInt(v) || 0})} type="number" />
                    
                    <div className="space-y-1">
                         <label className="text-sm font-bold text-slate-600">Diagnostic</label>
                         <textarea 
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 min-h-[80px]"
                            value={info.diagnostic}
                            onChange={(e) => setInfo({...info, diagnostic: e.target.value})}
                         />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <ModalInput label="N° Admission" value={info.numeroAdmission} onChange={(v: string) => setInfo({...info, numeroAdmission: v})} />
                        <ModalInput label="Service" value={info.serviceAdmission} onChange={(v: string) => setInfo({...info, serviceAdmission: v})} />
                    </div>
                    <ModalInput label="Médecin" value={info.medecinTraitant} onChange={(v: string) => setInfo({...info, medecinTraitant: v})} />
                </div>

                <div className="p-6 border-t border-slate-100 flex gap-4">
                    <button onClick={onClose} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-xl">Annuler</button>
                    <button onClick={handleSave} className="flex-1 bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-700 flex items-center justify-center gap-2">
                        <Save size={18}/> Enregistrer
                    </button>
                </div>
            </div>
        </div>
    );
};

const GardeModal = ({ patient, onClose, onSave }: any) => {
  const [garde, setGarde] = useState<GardeInfo>(patient.garde || {
    dateGarde: new Date().toISOString().split('T')[0],
    typeGarde: 'Journée',
    horairesGarde: ''
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-6 bg-purple-600 text-white flex justify-between items-center">
          <h3 className="text-xl font-bold">Informations de Garde</h3>
          <button onClick={onClose} className="p-2 hover:bg-purple-500 rounded-full"><X size={24} /></button>
        </div>
        
        <div className="p-6 space-y-4">
          <ModalInput type="date" label="Date de garde" value={garde.dateGarde} onChange={(v: string) => setGarde({...garde, dateGarde: v})} />
          <div className="space-y-1">
            <label className="text-sm font-bold text-slate-600">Type de garde</label>
            <select className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900" value={garde.typeGarde} onChange={e => setGarde({...garde, typeGarde: e.target.value as any})}>
              <option value="Journée">Journée</option>
              <option value="Nuit">Nuit</option>
            </select>
          </div>
          <ModalInput label="Horaires du garde" value={garde.horairesGarde} onChange={(v: string) => setGarde({...garde, horairesGarde: v})} placeholder="08:00 - 20:00" />
        </div>

        <div className="p-6 border-t border-slate-100">
          <button onClick={() => onSave(garde)} className="w-full bg-purple-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-purple-700">
            Mettre à jour
          </button>
        </div>
      </div>
    </div>
  );
};

const ModalInput = ({ label, value, onChange, placeholder, type = "text" }: any) => (
  <div className="space-y-1">
    <label className="text-sm font-bold text-slate-600">{label}</label>
    <input 
      type={type}
      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  </div>
);

export default HemodynamicMonitoring;