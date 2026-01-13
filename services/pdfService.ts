
import { jsPDF } from 'jspdf';
import autoTable, { UserOptions } from 'jspdf-autotable';
import { Patient, LabResult, MedicationEntry, VitalSigns } from '../types';

// --- CONSTANTS & COLORS ---
const COLORS = {
  primary: [24, 49, 83] as [number, number, number], // Dark Blue
  secondary: [52, 152, 219] as [number, number, number], // Light Blue
  accent: [124, 58, 237] as [number, number, number], // Violet
  bgLight: [248, 250, 252] as [number, number, number], // Very Light Slate
  textMain: [30, 41, 59] as [number, number, number], // Slate-800
  textLight: [100, 116, 139] as [number, number, number], // Slate-500
  white: [255, 255, 255] as [number, number, number],
};

const FONTS = {
  header: 'helvetica',
  body: 'helvetica',
};

const LAYOUT = {
  headerHeight: 35,
  marginTop: 45, // Safe start for content
  marginBottom: 20,
  marginLeft: 15,
  marginRight: 15,
};

// --- HELPER FUNCTIONS ---

const cleanMarkdown = (text: string): string => {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/#{1,6}\s?/g, '')
    .replace(/^[\s-]*[-*]\s+/gm, '• ')
    .trim();
};

const addHeader = (doc: jsPDF, title: string, subtitle: string, color: [number, number, number]) => {
  const pageWidth = doc.internal.pageSize.width;
  
  // Top Bar Background
  doc.setFillColor(...color);
  doc.rect(0, 0, pageWidth, LAYOUT.headerHeight, 'F');
  
  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont(FONTS.header, 'bold');
  doc.setFontSize(18);
  doc.text(title.toUpperCase(), pageWidth / 2, 15, { align: 'center' });
  
  // Subtitle
  doc.setFontSize(10);
  doc.setFont(FONTS.body, 'normal');
  doc.text(subtitle, pageWidth / 2, 25, { align: 'center' });
};

const addFooter = (doc: jsPDF, pageNumber: number, totalPages: number) => {
  const width = doc.internal.pageSize.width;
  const height = doc.internal.pageSize.height;
  
  doc.setDrawColor(200, 200, 200);
  doc.line(10, height - 15, width - 10, height - 15);
  
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);

  // Line 1: Confidentiality Warning (Centered)
  doc.text("DOCUMENT CONFIDENTIEL - USAGE MÉDICAL INTERNE UNIQUEMENT", width / 2, height - 11, { align: 'center' });

  // Line 2: Date (Left) and Page (Right)
  doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 15, height - 6);
  doc.text(`Page ${pageNumber} sur ${totalPages}`, width - 15, height - 6, { align: 'right' });
};

// --- GENERATORS ---

export const generateDailyPDF = async (patients: Patient[], nurses: string, generalNotes: string) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  
  let currentY = LAYOUT.marginTop;

  // 1. PATIENTS LOOP
  patients.forEach((patient, index) => {
    
    // --- DYNAMIC PATIENT BANNER CALCULATION ---
    doc.setFont(FONTS.body, 'normal');
    doc.setFontSize(10);
    const diagText = `Diagnostic: ${patient.diagnostic || 'Non spécifié'}`;
    const availableWidth = pageWidth - (LAYOUT.marginLeft * 2) - 8; // padding
    // Split text to fit width
    const diagLines = doc.splitTextToSize(diagText, availableWidth);
    
    // Calculate required height: Base padding (12mm) + Line height (5mm per line)
    const bannerHeight = 14 + (diagLines.length * 5);

    // Check space for Patient Banner + Table Header (approx 20mm extra needed)
    if (currentY + bannerHeight + 20 > pageHeight - LAYOUT.marginBottom) {
      doc.addPage();
      currentY = LAYOUT.marginTop;
    }

    // Draw Banner Background
    doc.setFillColor(...COLORS.bgLight);
    doc.setDrawColor(200, 200, 200);
    doc.roundedRect(LAYOUT.marginLeft, currentY, pageWidth - (LAYOUT.marginLeft * 2), bannerHeight, 2, 2, 'FD');
    
    // Row 1: Name (Left) & ADM/Dr (Right)
    doc.setFont(FONTS.header, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...COLORS.primary);
    doc.text(`${patient.nom.toUpperCase()} (${patient.age} ans)`, LAYOUT.marginLeft + 4, currentY + 7);
    
    doc.setFont(FONTS.body, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.textLight);
    const infoRight = `ADM: ${patient.numeroAdmission} | Dr. ${patient.medecinTraitant}`;
    doc.text(infoRight, pageWidth - LAYOUT.marginRight - 4, currentY + 7, { align: 'right' });
    
    // Row 2: Diagnostic (Multi-line)
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.text(diagLines, LAYOUT.marginLeft + 4, currentY + 14);
    
    // Update Y position to start table BELOW the banner with safe margin
    currentY += bannerHeight + 6;

    // --- VITALS TABLE ---
    const vitalsData = (patient.vitalsHistory || []).sort((a, b) => a.heureSlot!.localeCompare(b.heureSlot!));
    
    if (vitalsData.length > 0) {
      const vitalsBody: any[] = [];
      
      vitalsData.forEach(v => {
        vitalsBody.push([
          v.heureSlot,
          v.tensionArterielle,
          v.frequenceCardiaque,
          v.saturationOxygene + '%',
          v.frequenceRespiratoire,
          v.glycemieCapillaire || '-',
          v.temperatureCorporelle + '°C',
          v.diurese || '-'
        ]);
        
        if (v.aiAnalysis && v.includeInPdf) {
          const cleanAnalysis = cleanMarkdown(v.aiAnalysis);
          vitalsBody.push([{ 
            content: `ANALYSE: ${cleanAnalysis}`, 
            colSpan: 8, 
            styles: { 
              fontStyle: 'normal', 
              textColor: [60, 60, 60], 
              fillColor: [245, 247, 250],
              cellPadding: 4,
              fontSize: 8,
              halign: 'left'
            } 
          }]);
        }
      });

      autoTable(doc, {
        startY: currentY,
        head: [['Heure', 'TA (mmHg)', 'FC (bpm)', 'SpO2', 'FR', 'Glyc', 'Temp', 'Diurèse']],
        body: vitalsBody,
        theme: 'grid',
        headStyles: { 
          fillColor: COLORS.secondary, 
          fontSize: 9, 
          fontStyle: 'bold',
          halign: 'center',
          valign: 'middle'
        },
        bodyStyles: { 
          fontSize: 9, 
          textColor: COLORS.textMain,
          halign: 'center',
          valign: 'middle'
        },
        columnStyles: {
          0: { fontStyle: 'bold', fillColor: [240, 248, 255] }
        },
        margin: { top: LAYOUT.marginTop, bottom: LAYOUT.marginBottom, left: LAYOUT.marginLeft, right: LAYOUT.marginRight },
        pageBreak: 'auto'
      });
      
      currentY = (doc as any).lastAutoTable.finalY + 5;
    } else {
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text("Aucune constante vitale enregistrée.", LAYOUT.marginLeft + 5, currentY + 5);
      currentY += 10;
    }

    // --- MEDICATIONS TABLE ---
    const medsData = (patient.medicationsHistory || []).sort((a, b) => a.heureSlot.localeCompare(b.heureSlot));
    
    if (medsData.length > 0) {
      // Check space
      if (currentY + 25 > pageHeight - LAYOUT.marginBottom) {
        doc.addPage();
        currentY = LAYOUT.marginTop;
      } else {
        currentY += 2;
      }
      
      autoTable(doc, {
        startY: currentY,
        body: [[{ content: 'TRAITEMENTS ADMINISTRÉS', styles: { fontStyle: 'bold', fillColor: [255, 255, 255], textColor: COLORS.primary, fontSize: 9, cellPadding: 0 } }]],
        theme: 'plain',
        margin: { left: LAYOUT.marginLeft, top: LAYOUT.marginTop }
      });
      currentY = (doc as any).lastAutoTable.finalY + 1;

      const medsBody = medsData.map(m => [
        m.heureSlot,
        m.nom,
        m.dose,
        m.voie,
        m.observations || '-'
      ]);

      autoTable(doc, {
        startY: currentY,
        head: [['Heure', 'Médicament', 'Dose', 'Voie', 'Obs.']],
        body: medsBody,
        theme: 'striped',
        headStyles: { fillColor: [71, 85, 105], fontSize: 8 },
        bodyStyles: { fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 20, fontStyle: 'bold' },
          4: { fontStyle: 'italic', textColor: COLORS.textLight }
        },
        margin: { top: LAYOUT.marginTop, bottom: LAYOUT.marginBottom, left: LAYOUT.marginLeft, right: LAYOUT.marginRight }
      });
      
      currentY = (doc as any).lastAutoTable.finalY + 10;
    } else {
      currentY += 5;
    }
  });

  // 2. GENERAL NOTES
  if (generalNotes.trim()) {
     // Check space
     if (currentY + 30 > pageHeight - LAYOUT.marginBottom) {
         doc.addPage();
         currentY = LAYOUT.marginTop;
     }
     
     const cleanNotes = cleanMarkdown(generalNotes);

     autoTable(doc, {
         startY: currentY,
         head: [[{ content: 'NOTES DE SERVICE / TRANSMISSIONS', styles: { fillColor: COLORS.primary, fontSize: 10, halign: 'left', fontStyle: 'bold' } }]],
         body: [[ cleanNotes ]],
         theme: 'grid',
         bodyStyles: { 
             fontSize: 10, 
             cellPadding: 6, 
             lineColor: [200, 200, 200],
             textColor: [50, 50, 50],
             halign: 'left'
         },
         margin: { top: LAYOUT.marginTop, bottom: LAYOUT.marginBottom, left: LAYOUT.marginLeft, right: LAYOUT.marginRight }
     });
  }

  // 3. FINAL PASS: DRAW HEADERS & FOOTERS ON ALL PAGES
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addHeader(doc, 'RAPPORT DE SURVEILLANCE CLINIQUE', `Infirmiers: ${nurses} | Date: ${new Date().toLocaleDateString('fr-FR')}`, COLORS.primary);
    addFooter(doc, i, totalPages);
  }

  doc.save(`Rapport_Global_${new Date().toLocaleDateString('fr-FR').replace(/\//g, '-')}.pdf`);
};

// --- LAB REPORT GENERATOR ---

export const generateLabPDF = (patient: Patient, labResult: LabResult) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const dateStr = new Date(labResult.timestamp).toLocaleDateString('fr-FR');
  const timeStr = new Date(labResult.timestamp).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'});
  const pageHeight = doc.internal.pageSize.height;

  let currentY = LAYOUT.marginTop;

  // 1. PATIENT INFO BOX
  autoTable(doc, {
    startY: currentY,
    body: [
      [
        { content: 'PATIENT', styles: { fontStyle: 'bold', textColor: COLORS.accent } },
        { content: patient.nom.toUpperCase(), styles: { fontStyle: 'bold' } },
        { content: 'MÉDECIN', styles: { fontStyle: 'bold', textColor: COLORS.accent } },
        { content: `Dr. ${patient.medecinTraitant}` }
      ],
      [
        { content: 'ÂGE / SEXE', styles: { fontStyle: 'bold', textColor: COLORS.accent } },
        { content: `${patient.age} ans / ${patient.sexe}` },
        { content: 'DATE PRÉLÈV.', styles: { fontStyle: 'bold', textColor: COLORS.accent } },
        { content: `${dateStr} à ${timeStr}` }
      ],
      [
        { content: 'SERVICE', styles: { fontStyle: 'bold', textColor: COLORS.accent } },
        { content: patient.serviceAdmission },
        { content: 'DIAGNOSTIC', styles: { fontStyle: 'bold', textColor: COLORS.accent } },
        { content: patient.diagnostic }
      ]
    ],
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 3, lineColor: [230, 230, 230] },
    columnStyles: {
      0: { cellWidth: 30, fillColor: [250, 250, 255] },
      2: { cellWidth: 30, fillColor: [250, 250, 255] }
    },
    margin: { top: LAYOUT.marginTop, bottom: LAYOUT.marginBottom, left: LAYOUT.marginLeft, right: LAYOUT.marginRight }
  });

  currentY = (doc as any).lastAutoTable.finalY + 15;

  // 2. RESULTS TABLE
  const rows = labResult.values.map(v => [
    v.name, 
    v.value, 
    v.unit, 
    v.refRange || '-'
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Paramètre', 'Résultat', 'Unité', 'Val. Référence']],
    body: rows,
    theme: 'striped',
    headStyles: { 
      fillColor: COLORS.accent, 
      halign: 'left',
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 'auto' },
      1: { fontStyle: 'bold', halign: 'right', textColor: COLORS.textMain },
      2: { textColor: COLORS.textLight, fontSize: 8 },
      3: { halign: 'right', textColor: COLORS.textLight }
    },
    styles: { cellPadding: 4 },
    margin: { top: LAYOUT.marginTop, bottom: LAYOUT.marginBottom, left: LAYOUT.marginLeft, right: LAYOUT.marginRight }
  });

  currentY = (doc as any).lastAutoTable.finalY + 10;

  // 3. AI INTERPRETATION
  if (labResult.aiInterpretation) {
      // Check space
      if (currentY + 30 > pageHeight - LAYOUT.marginBottom) {
        doc.addPage();
        currentY = LAYOUT.marginTop;
      }

      const cleanInterpretation = cleanMarkdown(labResult.aiInterpretation);

      // Title
      autoTable(doc, {
          startY: currentY,
          body: [[{ content: 'INTERPRÉTATION CLINIQUE DÉTAILLÉE', styles: { fontStyle: 'bold', textColor: COLORS.accent, fontSize: 12, cellPadding: 0 } }]],
          theme: 'plain',
          margin: { left: LAYOUT.marginLeft, top: LAYOUT.marginTop }
      });
      
      currentY = (doc as any).lastAutoTable.finalY + 2;

      // Content Box
      autoTable(doc, {
          startY: currentY,
          body: [[ cleanInterpretation ]],
          theme: 'plain',
          styles: {
              fillColor: [248, 247, 255], 
              textColor: [40, 40, 40],
              fontSize: 10,
              cellPadding: 8,
              overflow: 'linebreak',
              halign: 'left',
              valign: 'top'
          },
          didDrawCell: (data) => {
              doc.setDrawColor(220, 220, 230);
              doc.setLineWidth(0.1);
              doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height);
          },
          margin: { top: LAYOUT.marginTop, bottom: LAYOUT.marginBottom, left: LAYOUT.marginLeft, right: LAYOUT.marginRight }
      });
  }

  // 4. FINAL PASS: HEADERS & FOOTERS
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addHeader(doc, 'RAPPORT D\'ANALYSE BIOLOGIQUE', `Catégorie: ${labResult.category.toUpperCase()}`, COLORS.accent);
    addFooter(doc, i, totalPages);
  }

  doc.save(`Labo_${labResult.category}_${patient.nom}_${dateStr.replace(/\//g, '-')}.pdf`);
};
