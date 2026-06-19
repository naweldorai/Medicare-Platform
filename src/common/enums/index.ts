export enum Role {
  PATIENT = 'patient',
  MEDECIN = 'medecin',
  LABORATOIRE = 'laboratoire',
  ADMIN = 'admin',
}

export enum StatutRDV {
  PENDING = 'pending',
  CONFIRME = 'confirme',
  ANNULE = 'annule',
  REPORTE = 'reporte',
  TERMINE = 'termine',
  ABSENT = 'absent',
}

export enum TypeRDV {
  CONSULTATION = 'consultation',
  ANALYSE = 'analyse',
}

export enum NiveauUrgence {
  FAIBLE = 'faible',
  MODERE = 'modere',
  ELEVE = 'eleve',
  CRITIQUE = 'critique',
}

export enum TypeOrdonnance {
  MEDICAMENT = 'medicament',
  ANALYSE = 'analyse',
}

export enum Expediteur {
  PATIENT = 'patient',
  IA = 'ia',
}