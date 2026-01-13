
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  LogOut, 
  Archive, 
  PlusCircle, 
  Home as HomeIcon,
  ChevronRight,
  Menu,
  X,
  Brain,
  FlaskConical
} from 'lucide-react';
import { Patient, ViewType, PatientStatus, VitalSigns, MedicationEntry, LabResult } from './types';
import RegisterPatient from './components/RegisterPatient';
import HemodynamicMonitoring from './components/HemodynamicMonitoring';
import ExitPatient from './components/ExitPatient';
import ArchiveList from './components/ArchiveList';
import MedicalScores from './components/MedicalScores';
import LabAnalysis from './components/LabAnalysis';

const App: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [activeView, setActiveView] = useState<ViewType>('HOME');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load data from local storage
  useEffect(() => {
    const saved = localStorage.getItem('nursing_platform_data');
    if (saved) {
      setPatients(JSON.parse(saved));
    }
  }, []);

  // Save data to local storage
  useEffect(() => {
    localStorage.setItem('nursing_platform_data', JSON.stringify(patients));
  }, [patients]);

  const addPatient = (newPatient: Patient) => {
    setPatients(prev => [...prev, newPatient]);
    setActiveView('HEMODYNAMIC');
  };

  const updatePatientInfo = (patientId: string, updatedInfo: Partial<Patient>) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId ? { ...p, ...updatedInfo } : p
    ));
  };

  const updatePatientVitals = (patientId: string, vitals: VitalSigns) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId 
        ? { ...p, vitalsHistory: [vitals, ...p.vitalsHistory] } 
        : p
    ));
  };

  const addPatientMedication = (patientId: string, medication: MedicationEntry) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId 
        ? { ...p, medicationsHistory: [medication, ...(p.medicationsHistory || [])] } 
        : p
    ));
  };

  const updatePatientMedication = (patientId: string, medication: MedicationEntry) => {
    setPatients(prev => prev.map(p => {
      if (p.id !== patientId) return p;
      const updatedMeds = p.medicationsHistory.map(m => 
        m.id === medication.id ? medication : m
      );
      return { ...p, medicationsHistory: updatedMeds };
    }));
  };
  
  const updatePatientLab = (patientId: string, labResult: LabResult) => {
    setPatients(prev => prev.map(p => 
        p.id === patientId
        ? { ...p, labHistory: [...(p.labHistory || []), labResult] }
        : p
    ));
  };

  const updateGarde = (patientId: string, garde: any) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId ? { ...p, garde } : p
    ));
  };

  const processExit = (patientId: string, exitData: Partial<Patient>) => {
    setPatients(prev => prev.map(p => 
      p.id === patientId 
        ? { ...p, ...exitData } 
        : p
    ));
  };

  const clearArchives = () => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer définitivement tous les patients archivés ? Cette action est irréversible.")) {
      setPatients(prev => prev.filter(p => p.status === PatientStatus.ACTIVE));
    }
  };

  const activePatients = patients.filter(p => p.status === PatientStatus.ACTIVE);
  const archivedPatients = patients.filter(p => p.status !== PatientStatus.ACTIVE);

  // Helper for correct local date string
  const getTodayString = () => new Date().toLocaleDateString();

  const NavigationItem = ({ view, icon: Icon, label }: { view: ViewType, icon: any, label: string }) => (
    <button
      onClick={() => { setActiveView(view); setIsSidebarOpen(false); }}
      className={`flex items-center space-x-3 w-full p-4 rounded-xl transition-all duration-200 ${
        activeView === view 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'HOME':
        return (
          <div className="space-y-6 page-transition">
            <header className="mb-8">
              <h1 className="text-2xl font-bold text-slate-800">Bonjour, Équipe Médicale</h1>
              <p className="text-slate-500">Gérez le suivi de vos patients efficacement.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <StatsCard title="Patients Actifs" value={activePatients.length} color="bg-blue-500" icon={<Activity className="text-white" />} />
              <StatsCard title="Inscriptions Aujourd'hui" value={patients.filter(p => p.dateEntree === getTodayString()).length} color="bg-emerald-500" icon={<PlusCircle className="text-white" />} />
              <StatsCard title="Archives Totales" value={archivedPatients.length} color="bg-slate-500" icon={<Archive className="text-white" />} />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800 mb-4">Accès Rapide</h2>
              <div className="grid grid-cols-2 gap-4">
                <QuickLink label="Nouveau Patient" onClick={() => setActiveView('REGISTER')} color="bg-blue-50" textColor="text-blue-700" />
                <QuickLink label="Suivi Vital" onClick={() => setActiveView('HEMODYNAMIC')} color="bg-emerald-50" textColor="text-emerald-700" />
                <QuickLink label="Analyses Labo" onClick={() => setActiveView('LAB_ANALYSIS')} color="bg-violet-50" textColor="text-violet-700" />
                <QuickLink label="Scores Médicaux" onClick={() => setActiveView('SCORES')} color="bg-indigo-50" textColor="text-indigo-700" />
                <QuickLink label="Gestion des Sorties" onClick={() => setActiveView('EXIT')} color="bg-amber-50" textColor="text-amber-700" />
              </div>
            </div>
          </div>
        );
      case 'REGISTER':
        return <RegisterPatient onAdd={addPatient} onCancel={() => setActiveView('HOME')} />;
      case 'HEMODYNAMIC':
        return (
          <HemodynamicMonitoring 
            patients={activePatients} 
            onUpdateVitals={updatePatientVitals} 
            onUpdateGarde={updateGarde}
            onAddMedication={addPatientMedication}
            onUpdateMedication={updatePatientMedication}
            onUpdatePatientInfo={updatePatientInfo}
          />
        );
      case 'LAB_ANALYSIS':
        return (
            <LabAnalysis 
                patients={activePatients}
                onUpdatePatient={updatePatientLab}
            />
        );
      case 'EXIT':
        return <ExitPatient patients={activePatients} onExit={processExit} />;
      case 'ARCHIVE':
        return <ArchiveList patients={archivedPatients} onClearArchives={clearArchives} />;
      case 'SCORES':
        return <MedicalScores patients={activePatients} />;
      default:
        return <div>Section en développement...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <div className="md:hidden bg-white border-b p-4 flex items-center justify-between sticky top-0 z-50">
        <h2 className="font-bold text-blue-600 text-lg">Suivi Clinique</h2>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 bg-slate-100 rounded-lg">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <aside className={`
        fixed inset-0 z-40 bg-white transform transition-transform duration-300 md:relative md:translate-x-0 md:w-72 md:border-r md:flex md:flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8 hidden md:block">
          <h1 className="text-xl font-bold text-blue-700 leading-tight">Suivi & Surveillance Clinique</h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 py-8 md:py-0">
          <NavigationItem view="HOME" icon={HomeIcon} label="Tableau de bord" />
          <NavigationItem view="REGISTER" icon={PlusCircle} label="Admission Patient" />
          <NavigationItem view="HEMODYNAMIC" icon={Activity} label="Hémodynamique" />
          <NavigationItem view="LAB_ANALYSIS" icon={FlaskConical} label="Biologie / Labo" />
          <NavigationItem view="SCORES" icon={Brain} label="Scores Médicaux" />
          <NavigationItem view="EXIT" icon={LogOut} label="Sorties / Transferts" />
          <NavigationItem view="ARCHIVE" icon={Archive} label="Archives" />
        </nav>

        <div className="p-4 border-t mt-auto text-xs text-slate-400 text-center">
          v1.3.1 &copy; 2024 Équipe Infirmière
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 lg:p-12 max-w-7xl mx-auto w-full pb-24 md:pb-8">
        {renderContent()}
      </main>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-3 z-40">
        <button onClick={() => setActiveView('HOME')} className={`p-2 rounded-full ${activeView === 'HOME' ? 'text-blue-600' : 'text-slate-400'}`}>
          <HomeIcon size={24} />
        </button>
        <button onClick={() => setActiveView('HEMODYNAMIC')} className={`p-2 rounded-full ${activeView === 'HEMODYNAMIC' ? 'text-blue-600' : 'text-slate-400'}`}>
          <Activity size={24} />
        </button>
        <button onClick={() => setActiveView('LAB_ANALYSIS')} className={`p-2 rounded-full ${activeView === 'LAB_ANALYSIS' ? 'text-blue-600' : 'text-slate-400'}`}>
          <FlaskConical size={24} />
        </button>
        <button onClick={() => setActiveView('EXIT')} className={`p-2 rounded-full ${activeView === 'EXIT' ? 'text-blue-600' : 'text-slate-400'}`}>
          <LogOut size={24} />
        </button>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, color, icon }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
    <div className={`${color} p-4 rounded-xl shadow-inner`}>
      {icon}
    </div>
  </div>
);

const QuickLink = ({ label, onClick, color, textColor }: any) => (
  <button
    onClick={onClick}
    className={`${color} ${textColor} p-4 rounded-xl text-left font-semibold hover:opacity-80 transition-opacity flex items-center justify-between group`}
  >
    {label}
    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
  </button>
);

export default App;
