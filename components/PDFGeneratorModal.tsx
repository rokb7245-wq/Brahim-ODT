
import React, { useState } from 'react';
import { X, FileText, Download, UserPlus, MessageSquare } from 'lucide-react';
import { Patient } from '../types';
import { generateDailyPDF } from '../services/pdfService';

interface PDFGeneratorModalProps {
  patients: Patient[];
  onClose: () => void;
}

const PDFGeneratorModal: React.FC<PDFGeneratorModalProps> = ({ patients, onClose }) => {
  const [nurses, setNurses] = useState('');
  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    if (!nurses.trim()) {
      alert("Veuillez entrer le nom des infirmiers de garde.");
      return;
    }
    
    setIsGenerating(true);
    try {
      await generateDailyPDF(patients, nurses, notes);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Une erreur est survenue lors de la génération du PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-6 bg-emerald-600 text-white flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <FileText size={24} />
            <h3 className="text-xl font-bold">Rapport Quotidien</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-emerald-500 rounded-full"><X size={24} /></button>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 flex items-center">
              <UserPlus size={16} className="mr-2" /> Infirmier(s) de Garde
            </label>
            <input 
              type="text"
              required
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Noms des infirmiers (ex: Julie & Marc)"
              value={nurses}
              onChange={e => setNurses(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 flex items-center">
              <MessageSquare size={16} className="mr-2" /> Notes Générales & Observations
            </label>
            <textarea 
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 min-h-[120px]"
              placeholder="Observations sur le service, incidents notables, remarques pour l'équipe suivante..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
            <p className="text-xs text-emerald-800">
              Le rapport inclura automatiquement les informations cliniques et hémodynamiques les plus récentes pour les <strong>{patients.length} patients actifs</strong>.
            </p>
          </div>
        </div>

        <div className="p-8 border-t border-slate-100 pt-6">
          <button 
            disabled={isGenerating}
            onClick={handleDownload}
            className={`w-full font-bold py-4 rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all ${
              isGenerating ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {isGenerating ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-400"></div>
            ) : (
              <>
                <Download size={20} />
                <span>Télécharger le Rapport (.pdf)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFGeneratorModal;
