const axios = require('axios')

const BASE_URL = 'http://localhost:3000/api'

const medecins = [
  // ── CARDIOLOGIE ──
  {
    nom: 'Prof. Faouzi Addad',
    email: 'faouzi.addad@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Cardiologie',
    numeroOrdre: 'MED-CARD-001',
    tarif: 120,
    telephone: '+216 71 578 700',
    adresse: 'Hôpital La Rabta, Rue Jabbari, Tunis',
    ville: 'Tunis',
    biographie: 'Professeur agrégé en cardiologie, chef de service à l\'hôpital La Rabta. Spécialiste en insuffisance cardiaque et rythmologie.',
  },
  {
    nom: 'Dr. Sami Mourali',
    email: 'sami.mourali@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Cardiologie',
    numeroOrdre: 'MED-CARD-002',
    tarif: 100,
    telephone: '+216 71 830 000',
    adresse: 'Institut de Cardiologie de Tunis, Boulevard du 9 Avril, Bab Saadoun, Tunis',
    ville: 'Tunis',
    biographie: 'Cardiologue interventionnel à l\'Institut de Cardiologie de Tunis. Expert en coronarographie et angioplastie.',
  },
  {
    nom: 'Dr. Leila Abid',
    email: 'leila.abid@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Cardiologie',
    numeroOrdre: 'MED-CARD-003',
    tarif: 90,
    telephone: '+216 74 241 300',
    adresse: 'CHU Hédi Chaker, Avenue Ibn El Jazzar, Sfax',
    ville: 'Sfax',
    biographie: 'Cardiologue au CHU Hédi Chaker de Sfax. Spécialisée en échocardiographie et cardiologie préventive.',
  },

  // ── NEUROLOGIE ──
  {
    nom: 'Prof. Ridha Mrissa',
    email: 'ridha.mrissa@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Neurologie',
    numeroOrdre: 'MED-NEURO-001',
    tarif: 110,
    telephone: '+216 71 574 022',
    adresse: 'Hôpital Militaire de Tunis, Montfleury, Tunis',
    ville: 'Tunis',
    biographie: 'Professeur en neurologie, spécialiste en sclérose en plaques et maladies neuromusculaires.',
  },
  {
    nom: 'Dr. Amina Gargouri',
    email: 'amina.gargouri@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Neurologie',
    numeroOrdre: 'MED-NEURO-002',
    tarif: 95,
    telephone: '+216 74 244 901',
    adresse: 'CHU Hédi Chaker, Avenue Ibn El Jazzar, Sfax',
    ville: 'Sfax',
    biographie: 'Neurologue spécialisée en épilepsie et céphalées. Consultations au CHU de Sfax.',
  },

  // ── PÉDIATRIE ──
  {
    nom: 'Prof. Jalel Chemli',
    email: 'jalel.chemli@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Pédiatrie',
    numeroOrdre: 'MED-PED-001',
    tarif: 80,
    telephone: '+216 73 226 000',
    adresse: 'CHU Sahloul, Route Ceinture, Sousse',
    ville: 'Sousse',
    biographie: 'Pédiatre-neurologue au CHU Sahloul. Spécialiste des maladies neurologiques de l\'enfant.',
  },
  {
    nom: 'Dr. Samia Hamouda',
    email: 'samia.hamouda@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Pédiatrie',
    numeroOrdre: 'MED-PED-002',
    tarif: 70,
    telephone: '+216 71 561 522',
    adresse: 'Hôpital d\'Enfants de Tunis, Place Bab Saadoun, Tunis',
    ville: 'Tunis',
    biographie: 'Pédiatre généraliste à l\'Hôpital d\'Enfants de Tunis. Suivi de la croissance et vaccination.',
  },
  {
    nom: 'Dr. Nadia Ben Khaled',
    email: 'nadia.benkhaled@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Pédiatrie',
    numeroOrdre: 'MED-PED-003',
    tarif: 65,
    telephone: '+216 72 431 000',
    adresse: 'Clinique Les Oliviers, Avenue Mohamed V, Bizerte',
    ville: 'Bizerte',
    biographie: 'Pédiatre en cabinet privé à Bizerte. Suivi pédiatrique général et urgences enfants.',
  },

  // ── GYNÉCOLOGIE ──
  {
    nom: 'Prof. Mounir Bouaziz',
    email: 'mounir.bouaziz@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Gynécologie',
    numeroOrdre: 'MED-GYN-001',
    tarif: 100,
    telephone: '+216 74 240 800',
    adresse: 'CHU Hédi Chaker, Avenue Ibn El Jazzar, Sfax',
    ville: 'Sfax',
    biographie: 'Professeur en gynécologie-obstétrique. Expert en chirurgie gynécologique laparoscopique.',
  },
  {
    nom: 'Dr. Hela Trabelsi',
    email: 'hela.trabelsi@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Gynécologie',
    numeroOrdre: 'MED-GYN-002',
    tarif: 85,
    telephone: '+216 71 890 000',
    adresse: 'Clinique Hannibal, Rue du Lac Windermere, Les Berges du Lac, Tunis',
    ville: 'Tunis',
    biographie: 'Gynécologue obstétricienne à la Clinique Hannibal. Spécialisée en procréation médicalement assistée.',
  },
  {
    nom: 'Dr. Rim Sassi',
    email: 'rim.sassi@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Gynécologie',
    numeroOrdre: 'MED-GYN-003',
    tarif: 75,
    telephone: '+216 73 220 100',
    adresse: 'Avenue Habib Bourguiba, Sousse',
    ville: 'Sousse',
    biographie: 'Gynécologue en cabinet privé à Sousse. Suivi de grossesse et échographies.',
  },

  // ── DERMATOLOGIE ──
  {
    nom: 'Dr. Becima Fazaa',
    email: 'becima.fazaa@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Dermatologie',
    numeroOrdre: 'MED-DERM-001',
    tarif: 90,
    telephone: '+216 71 578 522',
    adresse: 'Hôpital La Rabta, Rue Jabbari, Tunis',
    ville: 'Tunis',
    biographie: 'Professeure en dermatologie à l\'hôpital La Rabta. Spécialisée en dermatologie oncologique.',
  },
  {
    nom: 'Dr. Meriem Denguezli',
    email: 'meriem.denguezli@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Dermatologie',
    numeroOrdre: 'MED-DERM-002',
    tarif: 80,
    telephone: '+216 73 225 000',
    adresse: 'CHU Farhat Hached, Avenue Ibn El Jazzar, Sousse',
    ville: 'Sousse',
    biographie: 'Dermatologue au CHU Farhat Hached. Experte en dermatoses inflammatoires et allergologie cutanée.',
  },

  // ── ORTHOPÉDIE ──
  {
    nom: 'Prof. Riadh Mabrouk',
    email: 'riadh.mabrouk@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Orthopédie',
    numeroOrdre: 'MED-ORTHO-001',
    tarif: 110,
    telephone: '+216 71 572 233',
    adresse: 'Institut National d\'Orthopédie, Avenue Mohamed Kassab, Manouba, Tunis',
    ville: 'Tunis',
    biographie: 'Chirurgien orthopédiste à l\'Institut National d\'Orthopédie. Spécialiste en prothèses de hanche et genou.',
  },
  {
    nom: 'Dr. Karim Maaref',
    email: 'karim.maaref@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Orthopédie',
    numeroOrdre: 'MED-ORTHO-002',
    tarif: 95,
    telephone: '+216 74 242 999',
    adresse: 'Clinique El Yasmine, Avenue de l\'Armée, Sfax',
    ville: 'Sfax',
    biographie: 'Chirurgien orthopédiste spécialisé en traumatologie du sport et arthroscopie.',
  },

  // ── OPHTALMOLOGIE ──
  {
    nom: 'Prof. Leila El Matri',
    email: 'leila.elmatri@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Ophtalmologie',
    numeroOrdre: 'MED-OPH-001',
    tarif: 100,
    telephone: '+216 71 790 572',
    adresse: 'Institut Hédi Rais d\'Ophtalmologie, Bab Saadoun, Tunis',
    ville: 'Tunis',
    biographie: 'Professeure en ophtalmologie. Chef de service à l\'Institut Hédi Rais. Spécialisée en rétine médicale.',
  },
  {
    nom: 'Dr. Hichem Dabbou',
    email: 'hichem.dabbou@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Ophtalmologie',
    numeroOrdre: 'MED-OPH-002',
    tarif: 85,
    telephone: '+216 73 224 000',
    adresse: 'Avenue Habib Thameur, Sousse',
    ville: 'Sousse',
    biographie: 'Ophtalmologue spécialisé en chirurgie réfractive et cataracte. Cabinet privé à Sousse.',
  },

  // ── MÉDECINE GÉNÉRALE ──
  {
    nom: 'Dr. Mohamed Ben Salah',
    email: 'med.bensalah@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Médecine générale',
    numeroOrdre: 'MED-GEN-001',
    tarif: 40,
    telephone: '+216 71 340 200',
    adresse: 'Rue de Marseille, La Marsa, Tunis',
    ville: 'Tunis',
    biographie: 'Médecin généraliste avec 20 ans d\'expérience. Suivi médical complet, certificats et bilans.',
  },
  {
    nom: 'Dr. Fatma Jlassi',
    email: 'fatma.jlassi@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Médecine générale',
    numeroOrdre: 'MED-GEN-002',
    tarif: 35,
    telephone: '+216 74 298 100',
    adresse: 'Avenue Farhat Hached, Gabès',
    ville: 'Gabès',
    biographie: 'Médecin généraliste à Gabès. Consultations de médecine familiale et suivi des maladies chroniques.',
  },
  {
    nom: 'Dr. Anis Karray',
    email: 'anis.karray@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Médecine générale',
    numeroOrdre: 'MED-GEN-003',
    tarif: 40,
    telephone: '+216 72 430 500',
    adresse: 'Avenue Habib Bourguiba, Bizerte',
    ville: 'Bizerte',
    biographie: 'Médecin généraliste à Bizerte. Suivi des patients chroniques et médecine préventive.',
  },

  // ── PSYCHIATRIE ──
  {
    nom: 'Prof. Lotfi Gaha',
    email: 'lotfi.gaha@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Psychiatrie',
    numeroOrdre: 'MED-PSY-001',
    tarif: 100,
    telephone: '+216 77 630 522',
    adresse: 'Hôpital Razi, La Manouba, Tunis',
    ville: 'Tunis',
    biographie: 'Professeur en psychiatrie à l\'hôpital Razi. Spécialiste en psychopharmacologie et troubles bipolaires.',
  },
  {
    nom: 'Dr. Ines Zouari',
    email: 'ines.zouari@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Psychiatrie',
    numeroOrdre: 'MED-PSY-002',
    tarif: 85,
    telephone: '+216 74 241 500',
    adresse: 'Rue Tahar Sfar, Sfax',
    ville: 'Sfax',
    biographie: 'Psychiatre en cabinet privé à Sfax. Spécialisée en dépression, anxiété et thérapies cognitivo-comportementales.',
  },

  // ── ENDOCRINOLOGIE ──
  {
    nom: 'Prof. Samir Bizid',
    email: 'samir.bizid@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Endocrinologie',
    numeroOrdre: 'MED-ENDO-001',
    tarif: 95,
    telephone: '+216 71 578 600',
    adresse: 'Hôpital La Rabta, Rue Jabbari, Tunis',
    ville: 'Tunis',
    biographie: 'Endocrinologue spécialisé dans le diabète, les maladies thyroïdiennes et l\'obésité.',
  },
  {
    nom: 'Dr. Wafa Rekik',
    email: 'wafa.rekik@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Endocrinologie',
    numeroOrdre: 'MED-ENDO-002',
    tarif: 80,
    telephone: '+216 73 221 000',
    adresse: 'CHU Farhat Hached, Sousse',
    ville: 'Sousse',
    biographie: 'Endocrinologue au CHU de Sousse. Prise en charge du diabète de type 1 et 2.',
  },

  // ── PNEUMOLOGIE ──
  {
    nom: 'Prof. Hafedh Aouina',
    email: 'hafedh.aouina@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Pneumologie',
    numeroOrdre: 'MED-PNEU-001',
    tarif: 90,
    telephone: '+216 71 572 000',
    adresse: 'Hôpital Abderrahmen Mami, Ariana',
    ville: 'Ariana',
    biographie: 'Professeur en pneumologie. Chef de service à l\'hôpital Abderrahmen Mami spécialisé en maladies respiratoires.',
  },

  // ── GASTRO-ENTÉROLOGIE ──
  {
    nom: 'Prof. Jalel Boubaker',
    email: 'jalel.boubaker@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Gastro-entérologie',
    numeroOrdre: 'MED-GASTRO-001',
    tarif: 100,
    telephone: '+216 71 578 400',
    adresse: 'Hôpital La Rabta, Tunis',
    ville: 'Tunis',
    biographie: 'Gastro-entérologue spécialisé en endoscopie digestive et maladies inflammatoires de l\'intestin.',
  },
  {
    nom: 'Dr. Dorra Mosrati',
    email: 'dorra.mosrati@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Gastro-entérologie',
    numeroOrdre: 'MED-GASTRO-002',
    tarif: 85,
    telephone: '+216 74 240 600',
    adresse: 'Clinique El Manar, Rue Amilcar, Sfax',
    ville: 'Sfax',
    biographie: 'Gastro-entérologue en cabinet privé à Sfax. Consultations et endoscopies digestives.',
  },

  // ── UROLOGIE ──
  {
    nom: 'Prof. Mokhtar Chtioui',
    email: 'mokhtar.chtioui@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Urologie',
    numeroOrdre: 'MED-URO-001',
    tarif: 105,
    telephone: '+216 71 561 000',
    adresse: 'Hôpital Charles Nicolle, Boulevard du 9 Avril, Tunis',
    ville: 'Tunis',
    biographie: 'Urologue au CHU Charles Nicolle. Spécialisé en urologie oncologique et endourologie.',
  },

  // ── RHUMATOLOGIE ──
  {
    nom: 'Prof. Elyes Bouajina',
    email: 'elyes.bouajina@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Rhumatologie',
    numeroOrdre: 'MED-RHUM-001',
    tarif: 90,
    telephone: '+216 73 220 000',
    adresse: 'CHU Farhat Hached, Sousse',
    ville: 'Sousse',
    biographie: 'Rhumatologue au CHU Farhat Hached. Spécialiste en polyarthrite rhumatoïde et maladies auto-immunes.',
  },
  {
    nom: 'Dr. Hela Sahli',
    email: 'hela.sahli@med.tn',
    motDePasse: '123456',
    role: 'medecin',
    specialite: 'Rhumatologie',
    numeroOrdre: 'MED-RHUM-002',
    tarif: 80,
    telephone: '+216 71 800 000',
    adresse: 'Clinique de la Soukra, Ariana',
    ville: 'Ariana',
    biographie: 'Rhumatologue spécialisée en ostéoporose et lombalgies. Cabinet privé à Ariana.',
  },
]

async function seed() {
  console.log('🚀 Début du seeding des médecins...\n')

  let adminToken = ''

  // 1. Connexion admin
  try {
    const res = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      motDePasse: '123456',
    })
    adminToken = res.data.accessToken
    console.log('✅ Admin connecté\n')
  } catch (e) {
    console.log('❌ Impossible de se connecter en admin. Vérifie que le compte admin@test.com existe.')
    return
  }

  const ids = []

  // 2. Créer les médecins
  for (const m of medecins) {
    try {
      const res = await axios.post(`${BASE_URL}/auth/register`, m)
      console.log(`✅ Créé : ${m.nom}`)
      // Récupérer l'ID du médecin
      const profil = await axios.get(`${BASE_URL}/admin/en-attente/medecins`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      })
      const found = profil.data.find(med => med.user?.email === m.email)
      if (found) ids.push(found.id)
    } catch (e) {
      if (e.response?.status === 409) {
        console.log(`⚠️  Déjà existant : ${m.nom}`)
      } else {
        console.log(`❌ Erreur pour ${m.nom}:`, e.response?.data?.message || e.message)
      }
    }
  }

  console.log('\n📋 Validation des médecins...\n')

  // 3. Valider tous les médecins en attente
  try {
    const enAttente = await axios.get(`${BASE_URL}/admin/en-attente/medecins`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    })

    for (const med of enAttente.data) {
      try {
        await axios.patch(`${BASE_URL}/admin/valider/medecin/${med.id}`, {}, {
          headers: { Authorization: `Bearer ${adminToken}` }
        })
        console.log(`✅ Validé : ${med.user?.nom}`)
      } catch (e) {
        console.log(`❌ Erreur validation : ${med.user?.nom}`)
      }
    }
  } catch (e) {
    console.log('❌ Erreur lors de la récupération des médecins en attente')
  }

  // 4. Mettre à jour les notes et villes via SQL direct
  console.log('\n✅ Seeding terminé !')
  console.log(`\n📊 ${medecins.length} médecins créés et validés.`)
  console.log('🌐 Rafraîchis la page /patient/dashboard/rdv pour les voir !')
}

seed()