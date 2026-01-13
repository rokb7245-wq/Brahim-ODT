
import { GoogleGenAI } from "@google/genai";
import { Patient, VitalSigns, LabResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// --- HELPERS TO EXTRACT CONTEXT ---

const getLastVitalsContext = (patient: Patient): string => {
  if (!patient.vitalsHistory || patient.vitalsHistory.length === 0) return "Aucune donnée hémodynamique récente disponible.";
  
  // Vitals are stored as [newest, ..., oldest] in App.tsx
  const last = patient.vitalsHistory[0]; 
  return `
    - Date: ${new Date(last.timestamp).toLocaleDateString('fr-FR')} ${new Date(last.timestamp).toLocaleTimeString('fr-FR')}
    - TA: ${last.tensionArterielle} mmHg
    - FC: ${last.frequenceCardiaque} bpm
    - SpO2: ${last.saturationOxygene}%
    - Temp: ${last.temperatureCorporelle}°C
    - Diurèse: ${last.diurese} ml
  `.trim();
};

const getLastLabContext = (patient: Patient): string => {
  if (!patient.labHistory || patient.labHistory.length === 0) return "Aucun bilan biologique récent disponible.";

  // Labs are stored as [...oldest, newest] in App.tsx usually, but let's grab the last item
  const lastLab = patient.labHistory[patient.labHistory.length - 1];
  
  const valuesSummary = lastLab.values
    .slice(0, 6) // Take top 6 important values to save tokens
    .map(v => `${v.name}: ${v.value} ${v.unit}`)
    .join(', ');

  return `
    - Date: ${new Date(lastLab.timestamp).toLocaleDateString('fr-FR')}
    - Type: ${lastLab.category}
    - Résumé: ${valuesSummary}...
    - Interprétation précédente: ${lastLab.aiInterpretation ? "Oui" : "Non"}
  `.trim();
};

// --- ANALYZE FUNCTIONS ---

// 1. ANALYSE DES CONSTANTES VITALES (Prend en compte le Labo)
export const analyzePatientCondition = async (patient: Patient, vitals: Partial<VitalSigns>): Promise<string> => {
  try {
    const labContext = getLastLabContext(patient);

    const prompt = `
      Agis comme un médecin réanimateur expert. Analyse les constantes vitales actuelles en les corrélant avec le dernier bilan biologique connu.

      PATIENT: ${patient.nom}, ${patient.age} ans, ${patient.diagnostic}.

      1. CONSTANTES ACTUELLES (À analyser) :
      - TA: ${vitals.tensionArterielle}
      - FC: ${vitals.frequenceCardiaque}
      - SpO2: ${vitals.saturationOxygene}
      - FR: ${vitals.frequenceRespiratoire}
      - Temp: ${vitals.temperatureCorporelle}
      - Glycémie: ${vitals.glycemieCapillaire}

      2. CONTEXTE BIOLOGIQUE RÉCENT (Pour éclairer l'analyse) :
      ${labContext}

      TACHE :
      Rédige un rapport physiopathologique court et précis (max 80 mots).
      INSTRUCTION CRUCIALE : Si le bilan biologique explique une instabilité vitale (ex: Anémie expliquant une tachycardie, Sepsis expliquant une fièvre/hypotension), mentionne ce lien explicitement.
      Sinon, concentre-toi sur l'état hémodynamique actuel.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { temperature: 0.3 }
    });

    return response.text || "Analyse indisponible.";
  } catch (error) {
    console.error("Erreur IA Vitals:", error);
    return "Erreur lors de l'analyse.";
  }
};

// 2. ANALYSE DES RÉSULTATS LABO (Prend en compte les Constantes)
export const analyzeLabResults = async (patient: Patient, labData: Partial<LabResult>): Promise<string> => {
  try {
    const valuesStr = labData.values?.map(v => `- ${v.name}: ${v.value} ${v.unit} (Ref: ${v.refRange || 'Standard'})`).join('\n');
    const vitalsContext = getLastVitalsContext(patient);
    
    const prompt = `
      Agis comme un Médecin Biologiste / Pathologiste Clinique Senior.
      Analyse ce bilan biologique en le mettant en perspective avec l'état hémodynamique actuel du patient.

      CONTEXTE CLINIQUE:
      - Patient: ${patient.nom} (${patient.age} ans, ${patient.sexe})
      - Diagnostic: ${patient.diagnostic}
      - Type de Bilan: ${labData.category}

      CONTEXTE HÉMODYNAMIQUE RÉCENT (Signes vitaux):
      ${vitalsContext}

      RÉSULTATS BIOLOGIQUES À ANALYSER:
      ${valuesStr}

      INSTRUCTIONS STRICTES POUR L'ANALYSE:
      1. ANALYSE CROISÉE : Ne regarde pas les chiffres isolément. Regarde si les signes vitaux (Fièvre, Choc, Tachycardie...) sont expliqués par ce bilan (Infection, Anémie, Deshydratation...).
      2. IDENTIFICATION : Identifie les anomalies majeures.
      3. SYNTHÈSE DIAGNOSTIQUE : Fournis une hypothèse qui lie le bilan labo aux signes vitaux.
      4. RECOMMANDATIONS : Suggère la conduite à tenir immédiate.

      FORMAT DE RÉPONSE:
      Utilise un format structuré (puces), professionnel, médical et concis.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { temperature: 0.4 }
    });

    return response.text || "Interprétation indisponible.";
  } catch (error) {
    console.error("Erreur Lab IA:", error);
    return "Erreur de connexion au module d'analyse biologique.";
  }
};
