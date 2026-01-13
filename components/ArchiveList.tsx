
import React, { useState } from 'react';
import { Search, Archive, User, FileText, Calendar, MapPin, LogOut, Skull, Trash2 } from 'lucide-react';
import { Patient, PatientStatus } from '../types';

interface ArchiveListProps {
  patients: Patient[];
  onClearArchives: () => void;
}

const ArchiveList: React.FC<ArchiveListProps> = ({ patients, onClearArchives }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = patients.filter(p => 
    p.nom.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.numeroAdmission.includes(searchTerm)
  );

  const getStatusBadge = (status: PatientStatus) => {
    switch(status) {
      case PatientStatus.EXITED:
        return <span className="text-[10px] font-bold px-2 py-1 rounded-full uppercase bg-amber-100 text-amber-700">Sorti</span>;
      case PatientStatus.TRANSFERRED:
        return <span className="text-[10px] font-bold px-2 py-1 rounded-full uppercase bg-blue-100 text-blue-700">Transféré</span>;
      case PatientStatus.DECEASED:
        return <span className="text-[10px] font-bold px-2 py-1 rounded-full uppercase bg-slate-200 text-slate-700">Décédé</span>;
      default:
        return null;
    }
  };

  return (
    <div className="page-transition space-y-6">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Historique & Archives</h1>
          <p className="text-slate-500">Tous les patients traités précédemment dans le service.</p>
        </div>
        {patients.length > 0 && (
          <button 
            onClick={onClearArchives}
            className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors border border-red-100 shadow-sm"
          >
            <Trash2 size={18} />
            Vider les Archives
          </button>
        )}
      </header>

      <div className="relative mb-6">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          <Search size={20} />
        </div>
        <input 
          type="text" 
          placeholder="Rechercher dans les archives..."
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-purple-500 outline-none"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
        <table className="w-full text-left min-w-[800px]">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Dates</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Médecin / Service</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Diagnostic</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                  <Archive size={40} className="mx-auto mb-3 opacity-20" />
                  Aucune archive trouvée.
                </td>
              </tr>
            ) : (
              filtered.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${p.status === PatientStatus.DECEASED ? 'bg-slate-200 text-slate-500' : 'bg-slate-100 text-slate-500'}`}>
                        {p.status === PatientStatus.DECEASED ? <Skull size={18} /> : <User size={18} />}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{p.nom}</p>
                        <p className="text-xs text-slate-400">ID: {p.numeroAdmission}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(p.status)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs space-y-1">
                      <div className="flex items-center text-slate-500">
                        <Calendar size={12} className="mr-1" /> Entrée: {p.dateEntree}
                      </div>
                      {p.status === PatientStatus.DECEASED ? (
                         <div className="flex items-center text-slate-700 font-bold">
                           <Skull size={12} className="mr-1" /> Décès: {p.dateDeces} à {p.heureDeces}
                         </div>
                      ) : (
                        <div className="flex items-center text-slate-700 font-medium">
                          <LogOut size={12} className="mr-1" /> {p.status === PatientStatus.EXITED ? 'Sortie:' : 'Transf.:'} {p.dateSortie || p.dateTransfert}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs space-y-1">
                      <div className="flex items-center text-slate-600 font-medium">
                        Dr. {p.medecinTraitant}
                      </div>
                      <div className="flex items-center text-slate-400 italic">
                        <MapPin size={12} className="mr-1" /> 
                        {p.status === PatientStatus.TRANSFERRED ? `Vers ${p.serviceDestination}` : 
                         p.status === PatientStatus.DECEASED ? `Lieu: ${p.lieuDeces}` : 
                         p.serviceAdmission}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-slate-500 max-w-[200px] truncate" title={p.diagnostic}>{p.diagnostic}</p>
                    {p.status === PatientStatus.DECEASED && p.causeDeces && (
                      <p className="text-[10px] text-red-400 mt-1 truncate" title={p.causeDeces}>Cause: {p.causeDeces}</p>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ArchiveList;
