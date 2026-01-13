
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Brain, 
  Info, 
  Activity, 
  Zap, 
  Wind, 
  Thermometer, 
  ShieldAlert,
  Layers
} from 'lucide-react';
import { Patient } from '../types';

interface MedicalScoresProps {
  patients: Patient[];
}

const GlasgowScale = {
  eyes: [
    { value: 4, label: 'Spontanée', detail: 'Ouvre les yeux sans stimulation' },
    { value: 3, label: 'À la voix', detail: 'Ouvre les yeux à la demande' },
    { value: 2, label: 'À la douleur', detail: 'Ouvre les yeux à la pression' },
    { value: 1, label: 'Aucune', detail: 'Pas d\'ouverture des yeux' },
  ],
  verbal: [
    { value: 5, label: 'Orientée', detail: 'Sait qui il est, où il est et la date' },
    { value: 4, label: 'Confuse', detail: 'Parle mais est désorienté' },
    { value: 3, label: 'Inappropriée', detail: 'Mots intelligibles mais sans sens' },
    { value: 2, label: 'Incompréhensible', detail: 'Gémissements ou cris' },
    { value: 1, label: 'Aucune', detail: 'Pas de réponse verbale' },
  ],
  motor: [
    { value: 6, label: 'Obéit', detail: 'Exécute des ordres simples' },
    { value: 5, label: 'Localise', detail: 'Mouvement ciblé vers la douleur' },
    { value: 4, label: 'Retrait', detail: 'Évitement à la douleur' },
    { value: 3, label: 'Flexion (Décortication)', detail: 'Réponse lente et anormale' },
    { value: 2, label: 'Extension (Décérébration)', detail: 'Rigidité anormale' },
    { value: 1, label: 'Aucune', detail: 'Pas de mouvement' },
  ]
};

const BradenScaleData = {
  sensory: [
    { value: 1, label: 'Limitée (1)', detail: 'Ne répond pas à la douleur' },
    { value: 2, label: 'Très limitée (2)', detail: 'Répond seulement à la douleur' },
    { value: 3, label: 'Légère (3)', detail: 'Répond aux ordres verbaux' },
    { value: 4, label: 'Normale (4)', detail: 'Réponse complète' },
  ],
  moisture: [
    { value: 1, label: 'Constante (1)', detail: 'Peau toujours mouillée' },
    { value: 2, label: 'Souvent (2)', detail: 'Humidité fréquente' },
    { value: 3, label: 'Occasionnelle (3)', detail: 'Draps changés 1x/jour' },
    { value: 4, label: 'Rare (4)', detail: 'Peau sèche' },
  ],
  activity: [
    { value: 1, label: 'Alité (1)', detail: 'Confiné au lit' },
    { value: 2, label: 'Fauteuil (2)', detail: 'Ne peut pas marcher' },
    { value: 3, label: 'Occasionnelle (3)', detail: 'Marche peu' },
    { value: 4, label: 'Fréquente (4)', detail: 'Marche normalement' },
  ],
  mobility: [
    { value: 1, label: 'Immobile (1)', detail: 'Aucun changement' },
    { value: 2, label: 'Très limitée (2)', detail: 'Légers changements' },
    { value: 3, label: 'Légère (3)', detail: 'Changements fréquents' },
    { value: 4, label: 'Normale (4)', detail: 'Se déplace seul' },
  ],
  nutrition: [
    { value: 1, label: 'Très pauvre (1)', detail: 'Mange < 1/3' },
    { value: 2, label: 'Inadéquate (2)', detail: 'Mange environ 1/2' },
    { value: 3, label: 'Adéquate (3)', detail: 'Mange plus de la moitié' },
    { value: 4, label: 'Excellente (4)', detail: 'Mange tout' },
  ],
  friction: [
    { value: 1, label: 'Problème (1)', detail: 'Besoin d\'aide totale' },
    { value: 2, label: 'Potentiel (2)', detail: 'Aide minime requise' },
    { value: 3, label: 'Aucun (3)', detail: 'Se déplace seul' },
  ]
};

const MedicalScores: React.FC<MedicalScoresProps> = ({ patients }) => {
  const [activeTab, setActiveTab] = useState<'GLASGOW' | 'NEWS2' | 'BRADEN'>('NEWS2');
  const [selectedPatientId, setSelectedPatientId] = useState<string>("");

  const [gcs, setGcs] = useState({ e: 4, v: 5, m: 6 });
  const [news, setNews] = useState({ rr: 18, spo2: 98, scale2: false, suppO2: false, sbp: 120, hr: 70, avpu: 'A', temp: 37 });
  const [braden, setBraden] = useState({ sensory: 4, moisture: 4, activity: 4, mobility: 4, nutrition: 4, friction: 3 });

  useEffect(() => {
    if (selectedPatientId) {
      const p = patients.find(p => p.id === selectedPatientId);
      if (p && p.vitalsHistory.length > 0) {
        const last = p.vitalsHistory[0];
        setNews(prev => ({
          ...prev,
          rr: parseInt(last.frequenceRespiratoire) || 18,
          spo2: parseInt(last.saturationOxygene) || 98,
          hr: parseInt(last.frequenceCardiaque) || 70,
          temp: parseFloat(last.temperatureCorporelle) || 37,
          sbp: parseInt(last.tensionArterielle.split('/')[0]) || 120
        }));
      }
    }
  }, [selectedPatientId, patients]);

  const gcsTotal = gcs.e + gcs.v + gcs.m;
  const gcsInterp = useMemo(() => {
    if (gcsTotal >= 13) return { label: 'Léger', color: 'text-emerald-600 bg-emerald-50', border: 'border-emerald-200' };
    if (gcsTotal >= 9) return { label: 'Modéré', color: 'text-amber-600 bg-amber-50', border: 'border-amber-200' };
    return { label: 'Grave (Coma)', color: 'text-red-600 bg-red-50', border: 'border-red-200' };
  }, [gcsTotal]);

  const newsScore = useMemo(() => {
    let s = 0;
    const { rr, spo2, scale2, suppO2, sbp, hr, avpu, temp } = news;
    if (rr <= 8 || rr >= 25) s += 3; else if (rr >= 21) s += 2; else if (rr <= 11) s += 1;
    if (!scale2) {
      if (spo2 <= 91) s += 3; else if (spo2 <= 93) s += 2; else if (spo2 <= 95) s += 1;
    } else {
      if (spo2 <= 83) s += 3; else if (spo2 <= 85) s += 2; else if (spo2 <= 87) s += 1;
      if (suppO2) {
        if (spo2 >= 97) s += 3; else if (spo2 >= 95) s += 2; else if (spo2 >= 93) s += 1;
      }
    }
    if (suppO2) s += 2;
    if (sbp <= 90 || sbp >= 220) s += 3; else if (sbp <= 100) s += 2; else if (sbp <= 110) s += 1;
    if (hr <= 40 || hr >= 131) s += 3; else if (hr >= 111) s += 2; else if (hr <= 50 || hr >= 91) s += 1;
    if (avpu !== 'A') s += 3;
    if (temp <= 35.0) s += 3; else if (temp >= 39.1) s += 2; else if (temp <= 36.0 || temp >= 38.1) s += 1;
    return s;
  }, [news]);

  const newsInterp = useMemo(() => {
    if (newsScore >= 7) return { label: 'CRITIQUE', color: 'text-red-700 bg-red-100', border: 'border-red-300' };
    if (newsScore >= 5) return { label: 'ÉLEVÉ', color: 'text-orange-700 bg-orange-100', border: 'border-orange-300' };
    return { label: 'FAIBLE', color: 'text-emerald-700 bg-emerald-100', border: 'border-emerald-300' };
  }, [newsScore]);

  const bradenTotal = braden.sensory + braden.moisture + braden.activity + braden.mobility + braden.nutrition + braden.friction;
  const bradenInterp = useMemo(() => {
    if (bradenTotal >= 19) return { label: 'Aucun risque', color: 'text-emerald-700 bg-emerald-50', border: 'border-emerald-200' };
    if (bradenTotal >= 15) return { label: 'Risque faible', color: 'text-blue-700 bg-blue-50', border: 'border-blue-200' };
    if (bradenTotal >= 13) return { label: 'Risque modéré', color: 'text-amber-700 bg-amber-50', border: 'border-amber-200' };
    if (bradenTotal >= 10) return { label: 'Risque élevé', color: 'text-orange-700 bg-orange-50', border: 'border-orange-200' };
    return { label: 'RISQUE TRÈS ÉLEVÉ', color: 'text-red-700 bg-red-50', border: 'border-red-200' };
  }, [bradenTotal]);

  return (
    <div className="page-transition space-y-6 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Scores & Évaluations</h1>
          <p className="text-slate-500">Calculateurs cliniques validés.</p>
        </div>
        
        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
          <Zap size={16} className="text-amber-500" />
          <span className="text-xs font-bold text-slate-500 uppercase">Patient :</span>
          <select 
            className="text-sm font-bold text-blue-600 outline-none bg-transparent"
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
          >
            <option value="">Sélectionner...</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
          </select>
        </div>
      </header>

      <div className="flex bg-slate-100 p-1 rounded-2xl w-full md:w-fit overflow-x-auto no-scrollbar">
        <TabBtn active={activeTab === 'NEWS2'} label="NEWS2" onClick={() => setActiveTab('NEWS2')} />
        <TabBtn active={activeTab === 'BRADEN'} label="Braden" onClick={() => setActiveTab('BRADEN')} />
        <TabBtn active={activeTab === 'GLASGOW'} label="Glasgow" onClick={() => setActiveTab('GLASGOW')} />
      </div>

      {activeTab === 'NEWS2' && (
        <div className="space-y-6">
          <ScoreBanner icon={<ShieldAlert size={32}/>} title="NEWS2 Score" score={newsScore} max={20} interp={newsInterp} />
          <div className="bg-white p-6 rounded-3xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ScoreIn label="Fréq. Resp." value={news.rr} onChange={v => setNews({...news, rr: parseInt(v) || 0})} icon={<Wind size={16}/>}/>
            <ScoreIn label="SpO2 (%)" value={news.spo2} onChange={v => setNews({...news, spo2: parseInt(v) || 0})} icon={<Activity size={16}/>}/>
            <ScoreIn label="PA Systolique" value={news.sbp} onChange={v => setNews({...news, sbp: parseInt(v) || 0})} icon={<Zap size={16}/>}/>
            <ScoreIn label="Fréq. Cardiaque" value={news.hr} onChange={v => setNews({...news, hr: parseInt(v) || 0})} icon={<Activity size={16}/>}/>
            <ScoreIn label="Température" value={news.temp} onChange={v => setNews({...news, temp: parseFloat(v) || 0})} icon={<Thermometer size={16}/>}/>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase">Options O2</label>
              <div className="flex gap-2">
                <Toggle active={news.suppO2} label="O2" onClick={() => setNews({...news, suppO2: !news.suppO2})} />
                <Toggle active={news.scale2} label="S2" onClick={() => setNews({...news, scale2: !news.scale2})} />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'BRADEN' && (
        <div className="space-y-6">
          <ScoreBanner icon={<Layers size={32}/>} title="Mise en garde (Braden)" score={bradenTotal} max={23} interp={bradenInterp} />
          <div className="bg-white p-6 rounded-3xl border border-slate-100 space-y-6">
            <BradenRow title="Perception Sensorielle" value={braden.sensory} options={BradenScaleData.sensory} onSelect={v => setBraden({...braden, sensory: v})} />
            <BradenRow title="Humidité" value={braden.moisture} options={BradenScaleData.moisture} onSelect={v => setBraden({...braden, moisture: v})} />
            <BradenRow title="Activité" value={braden.activity} options={BradenScaleData.activity} onSelect={v => setBraden({...braden, activity: v})} />
            <BradenRow title="Mobilité" value={braden.mobility} options={BradenScaleData.mobility} onSelect={v => setBraden({...braden, mobility: v})} />
            <BradenRow title="Nutrition" value={braden.nutrition} options={BradenScaleData.nutrition} onSelect={v => setBraden({...braden, nutrition: v})} />
            <BradenRow title="Friction / Cisaillement" value={braden.friction} options={BradenScaleData.friction} onSelect={v => setBraden({...braden, friction: v})} />
          </div>
        </div>
      )}

      {activeTab === 'GLASGOW' && (
        <div className="space-y-6">
          <ScoreBanner icon={<Brain size={32}/>} title="GCS Score" score={gcsTotal} max={15} interp={gcsInterp} />
          <div className="bg-white p-6 rounded-3xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
            <GcsBox title="Yeux (E)" value={gcs.e} options={GlasgowScale.eyes} onSelect={v => setGcs({...gcs, e: v})} color="blue" />
            <GcsBox title="Verbal (V)" value={gcs.v} options={GlasgowScale.verbal} onSelect={v => setGcs({...gcs, v: v})} color="purple" />
            <GcsBox title="Moteur (M)" value={gcs.m} options={GlasgowScale.motor} onSelect={v => setGcs({...gcs, m: v})} color="emerald" />
          </div>
        </div>
      )}
    </div>
  );
};

const TabBtn = ({ active, label, onClick }: any) => (
  <button onClick={onClick} className={`px-8 py-2.5 rounded-xl font-bold text-sm transition-all ${active ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{label}</button>
);

const ScoreBanner = ({ icon, title, score, max, interp }: any) => (
  <div className={`p-6 rounded-3xl border-2 flex items-center justify-between transition-all duration-300 ${interp.border} ${interp.color}`}>
    <div className="flex items-center space-x-4">
      <div className="p-3 bg-white/50 rounded-2xl">{icon}</div>
      <div>
        <h2 className="font-bold text-lg">{title}</h2>
        <p className="text-xs font-black uppercase tracking-widest opacity-70">{interp.label}</p>
      </div>
    </div>
    <div className="text-3xl font-black bg-white/40 px-5 py-2 rounded-2xl">{score} <span className="text-sm opacity-50">/{max}</span></div>
  </div>
);

const ScoreIn = ({ label, value, onChange, icon }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black text-slate-400 uppercase flex items-center">{icon} <span className="ml-1">{label}</span></label>
    <input type="number" step="any" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-blue-600 outline-none" value={value || ''} onChange={e => onChange(e.target.value)} />
  </div>
);

const Toggle = ({ active, label, onClick }: any) => (
  <button onClick={onClick} className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all border ${active ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>{label}</button>
);

const BradenRow = ({ title, options, value, onSelect }: any) => (
  <div className="space-y-2">
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</h3>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
      {options.map((opt: any) => (
        <button key={opt.value} onClick={() => onSelect(opt.value)} className={`p-3 rounded-xl text-left border transition-all ${value === opt.value ? 'bg-blue-600 border-blue-600 text-white shadow-sm' : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'}`}>
          <div className="text-xs font-bold">{opt.label}</div>
          <div className={`text-[9px] mt-0.5 opacity-70 ${value === opt.value ? 'text-white' : 'text-slate-400'}`}>{opt.detail}</div>
        </button>
      ))}
    </div>
  </div>
);

const GcsBox = ({ title, options, value, onSelect, color }: any) => (
  <div className="space-y-3">
    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</h3>
    <div className="space-y-2">
      {options.map((opt: any) => (
        <button key={opt.value} onClick={() => onSelect(opt.value)} className={`w-full p-3 rounded-xl text-left border transition-all ${value === opt.value ? `bg-${color === 'blue' ? 'blue' : color === 'purple' ? 'purple' : 'emerald'}-600 text-white border-transparent shadow-md` : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
          <div className="flex justify-between items-center text-xs font-bold">
            <span>{opt.label}</span>
            <span className="opacity-60">{opt.value}</span>
          </div>
        </button>
      ))}
    </div>
  </div>
);

export default MedicalScores;
