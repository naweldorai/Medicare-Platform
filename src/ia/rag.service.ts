import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface Disease {
  id: string;
  disease: string;
  symptoms: string[];
  causes: string[];
  risk_factors: string[];
  differential_diagnosis: string[];
  treatments: string[];
  specialist: string;
  severity: string;
  urgency: boolean;
  red_flags: string[];
  body_parts: string[];
  definition: string;
}

@Injectable()
export class RagService {
  private knowledgeBase: Disease[] = [];

  constructor() {
    // Cherche le fichier à la racine du projet (src) peu importe l'environnement
    const possiblePaths = [
      path.join(process.cwd(), 'src', 'ia', 'data', 'maladies.json'),
      path.join(__dirname, 'data', 'maladies.json'),
      path.join(__dirname, '..', '..', 'src', 'ia', 'data', 'maladies.json'),
    ];

    let loaded = false;
    for (const filePath of possiblePaths) {
      if (fs.existsSync(filePath)) {
        this.knowledgeBase = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        loaded = true;
        break;
      }
    }

    if (!loaded) {
      console.error('Base de connaissances médicales introuvable. Chemins testés:', possiblePaths);
      this.knowledgeBase = [];
    }
  }

  search(symptomsText: string, topK = 3): Disease[] {
    const text = symptomsText.toLowerCase();
    const words = text.split(/\s+/).filter(w => w.length > 2);

    const scored = this.knowledgeBase.map(disease => {
      let score = 0;
      const diseaseText = [
        ...disease.symptoms,
        disease.disease,
        disease.definition,
      ].join(' ').toLowerCase();

      words.forEach(word => {
        if (diseaseText.includes(word)) score += 1;
      });

      disease.symptoms.forEach(symptom => {
        if (text.includes(symptom.toLowerCase())) score += 3;
      });

      return { disease, score };
    });

    return scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(s => s.disease);
  }

  buildContext(diseases: Disease[]): string {
    if (diseases.length === 0) {
      return "Aucune correspondance trouvée dans la base de connaissances médicales.";
    }
    return diseases.map(d => `
Maladie: ${d.disease}
Définition: ${d.definition}
Symptômes typiques: ${d.symptoms.join(', ')}
Spécialiste recommandé: ${d.specialist}
Gravité: ${d.severity}
Urgence: ${d.urgency ? 'OUI - urgence médicale' : 'Non'}
Signaux d'alerte: ${d.red_flags.join(', ')}
    `.trim()).join('\n\n---\n\n');
  }
}