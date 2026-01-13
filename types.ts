
export enum PatientStatus {
  ACTIVE = 'ACTIVE',
  EXITED = 'EXITED',
  TRANSFERRED = 'TRANSFERRED',
  DECEASED = 'DECEASED'
}

export interface VitalSigns {
  id: string;
  timestamp: string;
  heureSlot?: string; 
  tensionArterielle: string;
  frequenceCardiaque: string;
  saturationOxygene: string;
  frequenceRespiratoire: string;
  glycemieCapillaire: string;
  diurese: string;
  temperatureCorporelle: string;
  priseEnCharge: string;
  aiAnalysis?: string;
  includeInPdf?: boolean;
}

export interface MedicationEntry {
  id: string;
  timestamp: string;
  heureSlot: string;
  nom: string;
  dose: string;
  voie: string;
  observations?: string;
}

export interface LabValue {
  name: string; // ex: Hémoglobine
  value: string; // ex: 8.5
  unit: string; // ex: g/dL
  refRange?: string; // ex: 12-16
}

export interface LabResult {
  id: string;
  timestamp: string;
  category: string; // ex: NFS, Biochimie, Bilan Hépatique...
  values: LabValue[];
  aiInterpretation: string;
  clinicalContext?: string;
}

export interface GardeInfo {
  dateGarde: string;
  typeGarde: 'Nuit' | 'Journée';
  horairesGarde: string;
}

export interface Patient {
  id: string;
  nom: string;
  age: number;
  sexe: 'Masculin' | 'Féminin';
  diagnostic: string;
  dateEntree: string;
  medecinTraitant: string;
  numeroAdmission: string;
  serviceAdmission: string;
  status: PatientStatus;
  
  // Dynamic fields
  garde?: GardeInfo;
  vitalsHistory: VitalSigns[];
  medicationsHistory: MedicationEntry[];
  labHistory: LabResult[]; // New field for Labs
  
  // Exit info
  dateSortie?: string;
  dateTransfert?: string;
  serviceDestination?: string;

  // Death info
  dateDeces?: string;
  heureDeces?: string;
  lieuDeces?: string;
  causeDeces?: string;
}

export type ViewType = 'HOME' | 'REGISTER' | 'HEMODYNAMIC' | 'LAB_ANALYSIS' | 'EXIT' | 'ARCHIVE' | 'SCORES';
