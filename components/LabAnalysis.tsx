
import React, { useState } from 'react';
import { 
  FlaskConical, 
  Search, 
  Plus, 
  Trash2, 
  Brain, 
  FileText, 
  Download, 
  History, 
  ChevronRight, 
  Microscope,
  CheckCircle2,
  AlertTriangle,
  X,
  Save,
  Printer
} from 'lucide-react';
import { Patient, LabResult, LabValue } from '../types';
import { analyzeLabResults } from '../services/aiService';
import { generateLabPDF } from '../services/pdfService';

interface LabAnalysisProps {
  patients: Patient[];
  onUpdatePatient: (patientId: string, labResult: LabResult) => void;
}

// Pre-defined templates for quick entry
const LAB_TEMPLATES = {
  'NFS (Hémogramme)': [
    { name: 'Hémoglobine', unit: 'g/dL', ref: '12-16' },
    { name: 'Hématocrite', unit: '%', ref: '37-47' },
    { name: 'Leucocytes (GB)', unit: '/mm3', ref: '4000-10000' },
    { name: 'Plaquettes', unit: '/mm3', ref: '150000-400000' },
    { name: 'CRP', unit: 'mg/L', ref: '< 5' }
  ],
  'Ionogramme Sanguin': [
    { name: 'Sodium (Na+)', unit: 'mmol/L', ref: '135-145' },
    { name: 'Potassium (K+)', unit: 'mmol/L', ref: '3.5-5.0' },
    { name: 'Chlore (Cl-)', unit: 'mmol/L', ref: '98-106' },
    { name: 'Créatinine', unit: 'µmol/L', ref: '60-110' },
    { name: 'Urée', unit: 'mmol/L', ref: '2.5-7.5' }
  ],
  'Bilan Hépatique': [
    { name: 'ASAT (GOT)', unit: 'UI/L', ref: '< 40' },
    { name: 'ALAT (GPT)', unit: 'UI/L', ref: '< 40' },
    { name: 'GGT', unit: 'UI/L', ref: '< 50' },
    { name: 'Bilirubine Totale', unit: 'µmol/L', ref: '< 17' },
    { name: 'Phosphatase Alc.', unit: 'UI/L', ref: '40-130' }
  ],
  'Gazométrie': [
    { name: 'pH', unit: '', ref: '7.35-7.45' },
    { name: 'PaO2', unit: 'mmHg', ref: '75-100' },
    { name: 'PaCO2', unit: 'mmHg', ref: '35-45' },
    { name: 'HCO3-', unit: 'mmol/L', ref: '22-28' },
    { name: 'Lactates', unit: 'mmol/L', ref: '< 2' }
  ]
};

const LabAnalysis: React.FC<LabAnalysisProps> = ({ patients, onUpdatePatient }) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [view, setView] = useState<'NEW' | 'HISTORY'>('NEW');
  const [analyzing, setAnalyzing] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  
  // Form State
  const [category, setCategory] = useState<string>('NFS (Hémogramme)');
  const [customCategory, setCustomCategory] = useState('');
  const [values, setValues] = useState<LabValue[]>([]);
  const [aiResult, setAiResult] = useState('');

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  // Load template
  const loadTemplate = (templateName: string) => {
    setCategory(templateName);
    const template = LAB_TEMPLATES[templateName as keyof typeof LAB_TEMPLATES];
    if (template) {
      setValues(template.map(t => ({ name: t.name, value: '', unit: t.unit, refRange: t.ref })));
    } else {
      setValues([]);
    }
  };

  const handleValueChange = (index: number, field: keyof LabValue, val: string) => {
    const newValues = [...values];
    newValues[index] = { ...newValues[index], [field]: val };
    setValues(newValues);
  };

  const addField = () => {
    setValues([...values, { name: '', value: '', unit: '', refRange: '' }]);
  };

  const removeField = (index: number) => {
    setValues(values.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (!selectedPatient) return;
    setAnalyzing(true);
    
    // Clean empty values
    const validValues = values.filter(v => v.name && v.value);
    
    const labData = {
      category: category === 'Autre' ? customCategory : category,
      values: validValues
    };

    const analysis = await analyzeLabResults(selectedPatient, labData);
    setAiResult(analysis);
    setAnalyzing(false);
    setShowResultModal(true);
  };

  const createResultObject = (): LabResult => {
    return {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      category: category === 'Autre' ? customCategory : category,
      values: values.filter(v => v.name && v.value),
      aiInterpretation: aiResult
    };
  };

  const handleSave = () => {
    if (!selectedPatient || !aiResult) return;
    const result = createResultObject();
    onUpdatePatient(selectedPatient.id, result);
    
    // Reset but keep patient selected
    setValues([]);
    setAiResult('');
    setShowResultModal(false);
    setView('HISTORY');
  };

  const handleDownloadPreview = () => {
    if (!selectedPatient) return;
    const result = createResultObject();
    generateLabPDF(selectedPatient, result);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
      {/* Sidebar: Patient Selection */}
      <div className="w-full lg:w-1/4 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-violet-50">
          <h3 className="font-bold text-violet-800 flex items-center gap-2">
            <Microscope size={20} /> Patients
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {patients.map(p => (
            <button
              key={p.id}
              onClick={() => { setSelectedPatientId(p.id); setView('NEW'); setAiResult(''); }}
              className={`w-full text-left p-3 rounded-xl transition-all ${
                selectedPatientId === p.id 
                  ? 'bg-violet-600 text-white shadow-md' 
                  : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="font-bold">{p.nom}</div>
              <div className={`text-xs ${selectedPatientId === p.id ? 'text-violet-200' : 'text-slate-400'}`}>
                {p.labHistory?.length || 0} analyses archivées
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        {!selectedPatient ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <FlaskConical size={64} className="mb-4 opacity-20" />
            <p>Sélectionnez un patient pour commencer l'analyse biologique.</p>
          </div>
        ) : (
          <>
            {/* Header Tabs */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">{selectedPatient.nom}</h2>
                <p className="text-sm text-slate-500">{selectedPatient.diagnostic}</p>
              </div>
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setView('NEW')} 
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'NEW' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Nouvelle Analyse
                </button>
                <button 
                  onClick={() => setView('HISTORY')} 
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${view === 'HISTORY' ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Historique & Archives
                </button>
              </div>
            </div>

            {/* View: New Analysis */}
            {view === 'NEW' && (
              <div className="flex-1 overflow-y-auto p-6 relative">
                <div className="max-w-4xl mx-auto space-y-6">
                  <div>
                    <label className="text-sm font-bold text-slate-600 mb-2 block">Type d'examen</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {Object.keys(LAB_TEMPLATES).map(temp => (
                        <button 
                          key={temp} 
                          onClick={() => loadTemplate(temp)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${category === temp ? 'bg-violet-100 text-violet-700 border-violet-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                        >
                          {temp}
                        </button>
                      ))}
                      <button 
                        onClick={() => { setCategory('Autre'); setValues([]); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${category === 'Autre' ? 'bg-violet-100 text-violet-700 border-violet-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                      >
                        Autre
                      </button>
                    </div>
                    {category === 'Autre' && (
                        <input 
                          type="text" 
                          placeholder="Nom de l'examen (ex: Hormonologie)" 
                          className="w-full p-3 border rounded-xl"
                          value={customCategory}
                          onChange={e => setCustomCategory(e.target.value)}
                        />
                    )}
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex justify-between items-center mb-2 text-xs font-bold text-slate-500 uppercase px-2">
                      <span className="w-1/3">Paramètre</span>
                      <span className="w-1/4">Valeur</span>
                      <span className="w-1/4">Unité</span>
                      <span className="w-8"></span>
                    </div>
                    <div className="space-y-2">
                      {values.map((val, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input 
                            placeholder="Nom" 
                            className="w-1/3 p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                            value={val.name}
                            onChange={e => handleValueChange(idx, 'name', e.target.value)}
                          />
                          <input 
                            placeholder="Val" 
                            className="w-1/4 p-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-violet-500 outline-none"
                            value={val.value}
                            onChange={e => handleValueChange(idx, 'value', e.target.value)}
                          />
                          <input 
                            placeholder="Unit" 
                            className="w-1/4 p-3 rounded-xl border border-slate-200 text-sm text-slate-500 focus:ring-2 focus:ring-violet-500 outline-none"
                            value={val.unit}
                            onChange={e => handleValueChange(idx, 'unit', e.target.value)}
                          />
                          <button onClick={() => removeField(idx)} className="w-8 flex items-center justify-center text-red-400 hover:bg-red-50 rounded-lg">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button onClick={addField} className="mt-4 w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-slate-400 font-bold text-sm hover:border-violet-300 hover:text-violet-500 flex items-center justify-center gap-2 transition-colors">
                      <Plus size={16} /> Ajouter un paramètre
                    </button>
                  </div>

                  <button 
                    onClick={handleAnalyze}
                    disabled={analyzing || values.length === 0}
                    className="w-full bg-violet-600 text-white py-5 rounded-2xl font-bold shadow-lg shadow-violet-200 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all text-lg"
                  >
                    {analyzing ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Analyse Intelligente en cours...</span>
                      </div>
                    ) : (
                      <><Brain size={24} /> Lancer l'Analyse IA</>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* View: History / Archive */}
            {view === 'HISTORY' && (
              <div className="flex-1 overflow-y-auto p-6">
                {!selectedPatient.labHistory || selectedPatient.labHistory.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">
                    <History size={48} className="mx-auto mb-4 opacity-20" />
                    <p>Aucune analyse archivée pour ce patient.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {[...selectedPatient.labHistory].reverse().map((lab) => (
                      <div key={lab.id} className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-4">
                          <div>
                            <span className="inline-block bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-xs font-bold uppercase mb-2">
                              {lab.category}
                            </span>
                            <div className="text-sm text-slate-400 flex items-center gap-2">
                              <History size={14} /> {new Date(lab.timestamp).toLocaleDateString('fr-FR')} à {new Date(lab.timestamp).toLocaleTimeString('fr-FR')}
                            </div>
                          </div>
                          <button 
                            onClick={() => generateLabPDF(selectedPatient, lab)}
                            className="bg-slate-100 text-slate-700 hover:bg-violet-600 hover:text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-bold transition-all"
                          >
                            <Download size={18} /> Télécharger PDF
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Values Table */}
                          <div className="bg-slate-50 rounded-lg p-4 text-sm">
                            <table className="w-full">
                              <thead>
                                <tr className="text-left text-xs text-slate-400 uppercase">
                                  <th className="pb-2">Paramètre</th>
                                  <th className="pb-2 font-bold text-right">Résultat</th>
                                  <th className="pb-2 text-right">Réf.</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {lab.values.map((v, i) => (
                                  <tr key={i}>
                                    <td className="py-2">{v.name}</td>
                                    <td className="py-2 text-right font-bold text-slate-700">{v.value} <span className="text-[10px] text-slate-400 font-normal">{v.unit}</span></td>
                                    <td className="py-2 text-right text-xs text-slate-400">{v.refRange}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* AI Interpretation */}
                          <div className="bg-violet-50/50 rounded-lg p-4 border border-violet-100">
                            <h4 className="font-bold text-violet-800 mb-2 flex items-center gap-2 text-sm">
                              <Brain size={14} /> Analyse Clinique
                            </h4>
                            <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                              {lab.aiInterpretation}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Result Modal */}
      {showResultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 bg-violet-600 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <Brain size={28} className="text-violet-200" />
                <div>
                  <h3 className="text-xl font-bold">Rapport d'Analyse IA</h3>
                  <p className="text-violet-200 text-xs">Analyse générée par intelligence artificielle</p>
                </div>
              </div>
              <button onClick={() => setShowResultModal(false)} className="p-2 hover:bg-violet-500 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
               <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                 <h4 className="text-violet-800 font-bold mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                   <FileText size={18} /> Interprétation Détaillée
                 </h4>
                 <div className="prose prose-sm prose-violet max-w-none">
                    <div className="whitespace-pre-line text-slate-700 leading-relaxed font-medium">
                      {aiResult}
                    </div>
                 </div>
               </div>
            </div>

            <div className="p-6 bg-white border-t border-slate-100 shrink-0 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={handleDownloadPreview}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-blue-50 text-blue-700 rounded-xl font-bold hover:bg-blue-100 transition-colors border border-blue-200"
                >
                  <Printer size={20} />
                  Télécharger PDF
                </button>
                <button 
                  onClick={handleSave}
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
                >
                  <Save size={20} />
                  Enregistrer & Archiver
                </button>
              </div>
              <button 
                onClick={() => setShowResultModal(false)}
                className="w-full py-3 text-slate-400 font-semibold hover:text-slate-600 text-sm"
              >
                Fermer sans enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SparklesIcon = () => (
  <svg className="w-12 h-12 text-violet-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
);

export default LabAnalysis;
