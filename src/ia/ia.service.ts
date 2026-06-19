import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Groq from 'groq-sdk';
import { AnalyseIa } from './entities/analyse-ia.entity';
import { MessageChat } from './entities/message-chat.entity';
import { RagService } from './rag.service';
import { NiveauUrgence, Expediteur } from '../common/enums';

@Injectable()
export class IaService {
  private groq: Groq;

  constructor(
    @InjectRepository(AnalyseIa) private analyseRepo: Repository<AnalyseIa>,
    @InjectRepository(MessageChat) private chatRepo: Repository<MessageChat>,
    private config: ConfigService,
    private ragService: RagService,
  ) {
    this.groq = new Groq({ apiKey: this.config.get('GROQ_API_KEY') });
  }

  // ── Chat principal (avec RAG) ──
  async chat(patientId: string, sessionId: string, message: string, imageBase64?: string) {
    // 1. Sauvegarder le message du patient
    await this.chatRepo.save(
      this.chatRepo.create({
        sessionId,
        patient: { id: patientId } as any,
        contenu: message,
        expediteur: Expediteur.PATIENT,
      }),
    );

    // 2. Récupérer l'historique de la session (mémoire)
    const history = await this.chatRepo.find({
      where: { sessionId },
      order: { dateHeure: 'ASC' },
      take: 20,
    });

    const nbEchangesPatient = history.filter(h => h.expediteur === Expediteur.PATIENT).length;
    const aDejaRecommandeSpecialiste = history.some(
      h => h.expediteur === Expediteur.IA && /spécialiste|consulter un|gastroentérologue|cardiologue|neurologue|dermatologue|pneumologue|orienter/i.test(h.contenu),
    );

    // 3. RAG — chercher les maladies pertinentes
    const relevantDiseases = this.ragService.search(message, 3);
    const ragContext = this.ragService.buildContext(relevantDiseases);

    // 4. Construire le prompt système — langue prioritaire + naturel + concis + non répétitif
    const systemPrompt = `RÈGLE ABSOLUE ET PRIORITAIRE SUR TOUTES LES AUTRES :
Tu DOIS répondre EXCLUSIVEMENT dans la même langue que celle utilisée par le patient dans son dernier message ci-dessous : "${message}"
- Si ce message est en arabe, réponds en arabe.
- Si ce message est en arabe tunisien/darija, réponds en darija tunisienne.
- Si ce message est en anglais, réponds en anglais.
- Si ce message est en français, réponds en français.
- Ignore la langue des messages précédents dans l'historique, base-toi UNIQUEMENT sur la langue du dernier message du patient.
- Ne mélange jamais les langues dans ta réponse.

Tu es MediCare IA, un assistant médical conversationnel. Tu discutes avec un patient comme le ferait un humain compétent et à l'écoute — pas comme un robot qui suit un script.

STYLE DE RÉPONSE (TRÈS IMPORTANT) :
- Réponds en 2 à 4 phrases maximum, sauf si une explication plus longue est vraiment nécessaire
- Pas de listes à puces, pas de structure répétitive, pas de paragraphes formatés
- Une seule question de clarification à la fois, jamais une série de questions
- Ne répète JAMAIS une phrase ou une recommandation déjà dite plus haut dans la conversation
- Ne mentionne pas le numéro d'urgence ou "consultez un médecin" à chaque message — c'est déjà affiché en permanence sous le chat, donc inutile de le répéter sauf cas réellement grave
- Adapte ton ton à ce que dit le patient, varie ta formulation naturellement

CONTEXTE DE CONVERSATION :
- Nombre d'échanges du patient jusqu'ici : ${nbEchangesPatient}
- As-tu déjà recommandé un spécialiste : ${aDejaRecommandeSpecialiste ? 'OUI — ne le refais pas, continue juste la discussion normalement' : 'NON'}
${!aDejaRecommandeSpecialiste && nbEchangesPatient >= 2 ? '- Tu peux maintenant, si pertinent, mentionner UNE FOIS quel spécialiste consulter, de façon naturelle et brève, sans en faire une conclusion formelle.' : ''}
${nbEchangesPatient < 2 ? '- Continue simplement à poser une question pour mieux comprendre la situation, sans conclure encore.' : ''}

RÈGLES MÉDICALES :
- Jamais de diagnostic définitif, jamais de prescription précise de médicament
- Si signes d'urgence réelle (douleur thoracique intense, difficulté respiratoire sévère, perte de conscience, fièvre très élevée avec confusion, etc.), dis-le clairement et directement, une seule fois

BASE DE CONNAISSANCES MÉDICALES PERTINENTE (RAG) :
${ragContext}

Réponds maintenant dans la langue du dernier message du patient, de façon naturelle, brève et humaine.`;

    // 5. Construire les messages pour Groq
    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...history.slice(0, -1).map(h => ({
        role: h.expediteur === Expediteur.PATIENT ? 'user' : 'assistant',
        content: h.contenu,
      })),
    ];

    // 6. Si image fournie, utiliser le modèle vision
    if (imageBase64) {
      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: message || "Analyse cette image médicale." },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
        ],
      });

      const completion = await this.groq.chat.completions.create({
        model: this.config.get('GROQ_VISION_MODEL') || 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages,
        temperature: 0.6,
        max_tokens: 500,
      });

      const reply = completion.choices[0]?.message?.content || "Je n'ai pas pu analyser l'image.";

      await this.chatRepo.save(
        this.chatRepo.create({
          sessionId,
          patient: { id: patientId } as any,
          contenu: reply,
          expediteur: Expediteur.IA,
        }),
      );

      return { reply, relevantDiseases: relevantDiseases.map(d => d.disease) };
    }

    // 7. Texte seul — modèle LLaMA standard
    messages.push({ role: 'user', content: message });

    const completion = await this.groq.chat.completions.create({
      model: this.config.get('GROQ_MODEL') || 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.6,
      max_tokens: 500,
    });

    const reply = completion.choices[0]?.message?.content || "Je n'ai pas compris, pouvez-vous reformuler ?";

    // 8. Sauvegarder la réponse de l'IA
    await this.chatRepo.save(
      this.chatRepo.create({
        sessionId,
        patient: { id: patientId } as any,
        contenu: reply,
        expediteur: Expediteur.IA,
      }),
    );

    return { reply, relevantDiseases: relevantDiseases.map(d => d.disease) };
  }

  // ── Générer un rapport médical complet ──
  async analyserSymptomes(patientId: string, symptomes: string) {
    const relevantDiseases = this.ragService.search(symptomes, 5);
    const ragContext = this.ragService.buildContext(relevantDiseases);

    const systemPrompt = `Tu es un assistant médical IA. Analyse les symptômes du patient en t'appuyant sur la base de connaissances ci-dessous.

BASE DE CONNAISSANCES :
${ragContext}

Réponds UNIQUEMENT avec un JSON valide (sans markdown, sans texte autour) au format :
{
  "specialiteRecommandee": "nom de la spécialité",
  "niveauUrgence": "faible" | "modere" | "eleve" | "critique",
  "rapport": "rapport détaillé de 150-200 mots expliquant les hypothèses possibles",
  "hypotheses": ["maladie 1", "maladie 2", "maladie 3"]
}`;

    const completion = await this.groq.chat.completions.create({
      model: this.config.get('GROQ_MODEL') || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Symptômes : ${symptomes}` },
      ],
      temperature: 0.3,
      max_tokens: 600,
      response_format: { type: 'json_object' },
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw);

    const analyse = await this.analyseRepo.save(
      this.analyseRepo.create({
        patient: { id: patientId } as any,
        symptomes,
        specialiteRecommandee: parsed.specialiteRecommandee,
        niveauUrgence: parsed.niveauUrgence as NiveauUrgence,
        rapport: parsed.rapport,
      }),
    );

    return { ...analyse, hypotheses: parsed.hypotheses };
  }

  async getHistoriqueChat(sessionId: string) {
    return this.chatRepo.find({
      where: { sessionId },
      order: { dateHeure: 'ASC' },
    });
  }

  async getHistoriqueAnalyses(patientId: string) {
    return this.analyseRepo.find({
      where: { patient: { id: patientId } as any },
      order: { createdAt: 'DESC' },
    });
  }
 // ── Liste des sessions du patient pour le menu latéral ──
  async getSessionsList(patientId: string) {
    const allMessages = await this.chatRepo.find({
      where: { patient: { id: patientId } as any },
      order: { dateHeure: 'ASC' },
    });

    const sessionsMap = new Map<string, { sessionId: string; titre: string; dateDebut: Date; derniereActivite: Date; nbMessages: number }>();

    for (const msg of allMessages) {
      if (!sessionsMap.has(msg.sessionId)) {
        sessionsMap.set(msg.sessionId, {
          sessionId: msg.sessionId,
          titre: msg.expediteur === Expediteur.PATIENT
            ? msg.contenu.slice(0, 40) + (msg.contenu.length > 40 ? '...' : '')
            : 'Nouvelle conversation',
          dateDebut: msg.dateHeure,
          derniereActivite: msg.dateHeure,
          nbMessages: 0,
        });
      }
      const session = sessionsMap.get(msg.sessionId)!;
      session.derniereActivite = msg.dateHeure;
      session.nbMessages += 1;
      // Le titre prend le premier message du patient s'il n'a pas encore été défini correctement
      if (session.titre === 'Nouvelle conversation' && msg.expediteur === Expediteur.PATIENT) {
        session.titre = msg.contenu.slice(0, 40) + (msg.contenu.length > 40 ? '...' : '');
      }
    }

    return Array.from(sessionsMap.values()).sort(
      (a, b) => new Date(b.derniereActivite).getTime() - new Date(a.derniereActivite).getTime(),
    );
  }

  // ── Générer un rapport médical PDF pour une session ──
  async genererRapportPdf(patientId: string, sessionId: string): Promise<Buffer> {
    const PDFDocument = require('pdfkit');
    const messages = await this.chatRepo.find({
      where: { sessionId, patient: { id: patientId } as any },
      order: { dateHeure: 'ASC' },
    });

    // Résumé de la conversation via le LLM
    const conversationText = messages
      .map(m => `${m.expediteur === Expediteur.PATIENT ? 'Patient' : 'Assistant'}: ${m.contenu}`)
      .join('\n');

    const completion = await this.groq.chat.completions.create({
      model: this.config.get('GROQ_MODEL') || 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `Tu es un assistant médical. À partir de la conversation suivante entre un patient et un assistant IA, génère un rapport médical structuré en français. Réponds UNIQUEMENT en JSON avec le format :
{
  "resumePatient": "résumé en 2-3 phrases de la situation du patient",
  "symptomesIdentifies": ["symptome1", "symptome2"],
  "hypothesesMedicales": ["hypothese1", "hypothese2"],
  "niveauGravite": "faible|modere|eleve|critique",
  "specialisteRecommande": "nom de la spécialité",
  "recommandations": ["recommandation1", "recommandation2"]
}`,
        },
        { role: 'user', content: conversationText },
      ],
      temperature: 0.3,
      max_tokens: 700,
      response_format: { type: 'json_object' },
    });

    const rapport = JSON.parse(completion.choices[0]?.message?.content || '{}');

    // Construction du PDF
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // En-tête
      doc.fontSize(20).fillColor('#1a5276').text('MediCare - Rapport Médical IA', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).fillColor('#666').text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, { align: 'center' });
      doc.moveDown(2);

      doc.fontSize(14).fillColor('#0f6e56').text('Résumé de la situation');
      doc.fontSize(11).fillColor('#222').text(rapport.resumePatient || 'Non disponible');
      doc.moveDown();

      doc.fontSize(14).fillColor('#0f6e56').text('Symptômes identifiés');
      (rapport.symptomesIdentifies || []).forEach((s: string) => doc.fontSize(11).fillColor('#222').text(`• ${s}`));
      doc.moveDown();

      doc.fontSize(14).fillColor('#0f6e56').text('Hypothèses médicales possibles');
      (rapport.hypothesesMedicales || []).forEach((h: string) => doc.fontSize(11).fillColor('#222').text(`• ${h}`));
      doc.moveDown();

      doc.fontSize(14).fillColor('#0f6e56').text('Niveau de gravité');
      doc.fontSize(11).fillColor('#222').text(rapport.niveauGravite || 'Non déterminé');
      doc.moveDown();

      doc.fontSize(14).fillColor('#0f6e56').text('Spécialiste recommandé');
      doc.fontSize(11).fillColor('#222').text(rapport.specialisteRecommande || 'Médecin généraliste');
      doc.moveDown();

      doc.fontSize(14).fillColor('#0f6e56').text('Recommandations');
      (rapport.recommandations || []).forEach((r: string) => doc.fontSize(11).fillColor('#222').text(`• ${r}`));
      doc.moveDown(2);

      doc.fontSize(9).fillColor('#999').text(
        'Ce rapport est généré par une intelligence artificielle à titre informatif uniquement. Il ne remplace pas un diagnostic médical professionnel. En cas d\'urgence, contactez le 15 (SAMU).',
        { align: 'center' },
      );

      doc.end();
    });
  } 
}