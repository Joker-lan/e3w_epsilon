// Données réalistes pour 30 000 clients camerounais - ERP E3W

export interface Client {
  id: string;
  nom: string;
  prenom?: string; // Optionnel pour les entreprises
  type: 'Individu' | 'Entreprise';
  ville: string;
  agence: string;
  segment: 'Salariés' | 'Indépendants' | 'Entreprises';
  secteurActivite?: string; // Pour entreprises et indépendants
  employeur?: string; // Pour salariés
  encoursCreditFCFA: number;
  scoreDormance: number;
  scoreChurn: number;
  ancienneteAnnees: number;
  derniereTransactionJours: number;
  fluxEntrantsEvolutionPct: number;
  revenuMensuelFCFA: number; // Salaire pour salariés, CA mensuel pour entreprises
  nombreTransactionsMois: number;
}

// Noms de famille camerounais réalistes
const patronymes = [
  'Ndongo', 'Abena', 'Kamga', 'Mballa', 'Ekedi', 'Nkotto', 'Fouda', 'Owona',
  'Ebogo', 'Biya', 'Njoya', 'Mboua', 'Tchoumi', 'Atangana', 'Essomba', 'Ndam',
  'Ndi', 'Ngono', 'Manga', 'Mani', 'Foka', 'Mvondo', 'Biwole', 'Bekono',
  'Feudjio', 'Tchaptchet', 'Djoumessi', 'Kuate', 'Talla', 'Fotso', 'Temgoua',
  'Njikam', 'Pouokam', 'Dongmo', 'Kengne', 'Tamekou', 'Wafo', 'Kenfack',
  'Moukouri', 'Dika', 'Bella', 'Essindi', 'Eba', 'Zambo', 'Nguini', 'Bisseck',
  'Ibrahim', 'Simplice', 'Marthe'
];

const prenoms = [
  'Éronique', 'Jean-Claude', 'Marie-Claire', 'Amadou', 'Fatima', 'Olivier',
  'Christine', 'Paul', 'Angèle', 'David', 'Sylvie', 'Henri', 'Jacqueline',
  'François', 'Berthe', 'Michel', 'Rosine', 'André', 'Claudine', 'Pierre',
  'Antoinette', 'Joseph', 'Véronique', 'Roger', 'Hélène', 'Pascal', 'Marceline',
  'Emmanuel', 'Brigitte', 'Alain', 'Thérèse', 'Charles', 'Odette', 'Marc',
  'Justine', 'Louis', 'Colette', 'Patrick', 'Simone', 'Bernard', 'Ibrahim',
  'Simplice', 'Marthe', 'Béatrice', 'Éric', 'Nadine', 'Rodrigue'
];

// Entreprises réelles/réalistes camerounaises
const entreprises = {
  grandesEntreprises: [
    { nom: 'SABC', secteur: 'Industrie Brassicole' },
    { nom: 'Eneo Cameroun', secteur: 'Énergie' },
    { nom: 'Camtel', secteur: 'Télécommunications' },
    { nom: 'Cimencam', secteur: 'Cimenterie' },
    { nom: 'Tradex', secteur: 'Distribution' },
    { nom: 'Canal 2 International', secteur: 'Médias' },
    { nom: 'Orange Cameroun', secteur: 'Télécoms' },
    { nom: 'MTN Cameroon', secteur: 'Télécoms' },
    { nom: 'SCDP', secteur: 'Distribution Pétrolière' },
    { nom: 'Société Forestière et Industrielle', secteur: 'Exploitation Forestière' },
    { nom: 'Alucam', secteur: 'Métallurgie' },
    { nom: 'Guinness Cameroun', secteur: 'Boissons' },
    { nom: 'Nestlé Cameroun', secteur: 'Agroalimentaire' }
  ],
  pme: [
    'ETS Talla & Fils', 'Quincaillerie du Centre', 'Pharmacie de la Côte',
    'Boulangerie Acropole', 'Transport Voyages Express', 'Hôtel Le Paradis',
    'Menuiserie Moderne', 'Imprimerie du Littoral', 'Garage Auto Plus',
    'Restaurant Chez Ndongo', 'Boutique Mode & Beauté', 'Librairie Le Savoir',
    'Clinique Médicale Saint-Joseph', 'Cabinet Comptable Kamga',
    'Société de Gardiennage Sécurité Plus', 'Entreprise BTP Fotso',
    'Pressing de l\'Étoile', 'Épicerie du Quartier', 'Ferronnerie Artistique',
    'Agence Immobilière Douala Logis', 'Bureau d\'Études Technique Mballa',
    'Société Import-Export Njoya', 'Cyber Café Connect', 'Atelier Couture Élégance',
    'Pâtisserie Le Délice', 'Société Transport Marchandises', 'Négoce Café Cacao',
    'Entreprise Nettoyage Pro Clean', 'Magasin Électroménager Casa',
    'Société Informatique Digital Solutions'
  ]
};

const secteursIndependants = [
  'Commerce Général', 'Vente Produits Vivriers', 'Coiffure', 'Mécanique Auto',
  'Menuiserie', 'Couture', 'Restauration', 'Commerce Téléphonie',
  'Vente Pièces Détachées', 'Pharmacie', 'Transport', 'Agriculture',
  'Élevage', 'Pêche', 'Artisanat', 'Bâtiment', 'Électricité', 'Plomberie'
];

const employeurs = [
  'Fonction Publique', 'Ministère de la Santé', 'Ministère de l\'Éducation',
  'Enseignement Privé', 'Banque Commerciale', 'Entreprise Télécoms',
  'Société Pétrolière', 'Hôpital Général', 'Université de Yaoundé',
  'Société de Transport', 'ONG Internationale', 'Entreprise Agroalimentaire',
  'Compagnie d\'Assurance', 'Cabinet d\'Avocat', 'Société de BTP'
];

// Distribution pondérée des villes (40% Douala, 35% Yaoundé, 25% autres)
const villes = [
  { nom: 'Douala', poids: 40 },
  { nom: 'Yaoundé', poids: 35 },
  { nom: 'Bafoussam', poids: 8 },
  { nom: 'Garoua', poids: 5 },
  { nom: 'Kribi', poids: 4 },
  { nom: 'Bamenda', poids: 3 },
  { nom: 'Limbé', poids: 2 },
  { nom: 'Edéa', poids: 2 },
  { nom: 'Ngaoundéré', poids: 1 }
];

// Agences par ville
const agencesParVille: Record<string, string[]> = {
  'Douala': ['Douala Akwa', 'Douala Bonabéri', 'Douala Bonanjo', 'Douala Bépanda'],
  'Yaoundé': ['Yaoundé Centre', 'Yaoundé Bastos', 'Yaoundé Nlongkak', 'Yaoundé Mvan'],
  'Bafoussam': ['Bafoussam Centre', 'Bafoussam Marché'],
  'Garoua': ['Garoua Centre'],
  'Kribi': ['Kribi Centre'],
  'Bamenda': ['Bamenda Commercial'],
  'Limbé': ['Limbé Centre'],
  'Edéa': ['Edéa Centre'],
  'Ngaoundéré': ['Ngaoundéré Centre']
};

// Génération d'un client aléatoire avec distribution réaliste
function genererClient(id: number): Client {
  // Sélection ville pondérée
  const randomVille = Math.random() * 100;
  let cumulatif = 0;
  let ville = 'Douala';
  for (const v of villes) {
    cumulatif += v.poids;
    if (randomVille <= cumulatif) {
      ville = v.nom;
      break;
    }
  }
  
  const agencesVille = agencesParVille[ville] || [ville + ' Centre'];
  const agence = agencesVille[Math.floor(Math.random() * agencesVille.length)];
  
  // Distribution : 45% Salariés, 40% Indépendants, 15% Entreprises
  const segmentRandom = Math.random();
  let segment: 'Salariés' | 'Indépendants' | 'Entreprises';
  let type: 'Individu' | 'Entreprise';
  let nom: string;
  let prenom: string | undefined;
  let secteurActivite: string | undefined;
  let employeur: string | undefined;
  let encoursCreditFCFA: number;
  let revenuMensuelFCFA: number;
  let idPrefix: string;
  
  if (segmentRandom < 0.45) {
    // Salariés
    segment = 'Salariés';
    type = 'Individu';
    idPrefix = 'PART';
    nom = patronymes[Math.floor(Math.random() * patronymes.length)];
    prenom = prenoms[Math.floor(Math.random() * prenoms.length)];
    employeur = employeurs[Math.floor(Math.random() * employeurs.length)];
    encoursCreditFCFA = Math.floor(Math.random() * 8000000) + 2000000; // 2M - 10M
    revenuMensuelFCFA = Math.floor(Math.random() * 800000) + 250000; // 250K - 1.05M
  } else if (segmentRandom < 0.85) {
    // Indépendants
    segment = 'Indépendants';
    type = 'Individu';
    idPrefix = 'PART';
    nom = patronymes[Math.floor(Math.random() * patronymes.length)];
    prenom = prenoms[Math.floor(Math.random() * prenoms.length)];
    secteurActivite = secteursIndependants[Math.floor(Math.random() * secteursIndependants.length)];
    encoursCreditFCFA = Math.floor(Math.random() * 5000000) + 500000; // 500K - 5.5M
    revenuMensuelFCFA = Math.floor(Math.random() * 1500000) + 300000; // 300K - 1.8M (CA variable)
  } else {
    // Entreprises
    segment = 'Entreprises';
    type = 'Entreprise';
    idPrefix = 'CORP';
    
    // 30% grandes entreprises, 70% PME
    if (Math.random() < 0.3) {
      const entreprise = entreprises.grandesEntreprises[
        Math.floor(Math.random() * entreprises.grandesEntreprises.length)
      ];
      nom = entreprise.nom;
      secteurActivite = entreprise.secteur;
      encoursCreditFCFA = Math.floor(Math.random() * 500000000) + 100000000; // 100M - 600M
      revenuMensuelFCFA = Math.floor(Math.random() * 50000000) + 10000000; // 10M - 60M CA
    } else {
      nom = entreprises.pme[Math.floor(Math.random() * entreprises.pme.length)];
      secteurActivite = secteursIndependants[Math.floor(Math.random() * secteursIndependants.length)];
      encoursCreditFCFA = Math.floor(Math.random() * 30000000) + 5000000; // 5M - 35M
      revenuMensuelFCFA = Math.floor(Math.random() * 5000000) + 1000000; // 1M - 6M CA
    }
  }
  
  // Scores réalistes avec corrélation
  const ancienneteAnnees = Math.floor(Math.random() * 15) + 1;
  const derniereTransactionJours = Math.floor(Math.random() * 180);
  
  // Plus de jours sans transaction = score dormance plus élevé
  const scoreDormance = Math.min(95, Math.max(5, derniereTransactionJours * 0.5 + Math.random() * 20));
  
  // Évolution des flux entrants (peut être négative)
  const fluxEntrantsEvolutionPct = Math.floor((Math.random() - 0.4) * 100);
  
  // Score churn : influencé par la baisse des flux et la dormance
  let scoreChurn = Math.floor(Math.random() * 100);
  if (fluxEntrantsEvolutionPct < -30) scoreChurn += 20;
  if (scoreDormance > 70) scoreChurn += 15;
  if (ancienneteAnnees > 5) scoreChurn -= 10;
  scoreChurn = Math.min(95, Math.max(5, scoreChurn));
  
  const nombreTransactionsMois = Math.max(0, Math.floor(30 - (derniereTransactionJours / 6)));
  
  return {
    id: `${idPrefix}-${String(id).padStart(6, '0')}`,
    nom,
    prenom,
    type,
    ville,
    agence,
    segment,
    secteurActivite,
    employeur,
    encoursCreditFCFA,
    scoreDormance: Math.floor(scoreDormance),
    scoreChurn: Math.floor(scoreChurn),
    ancienneteAnnees,
    derniereTransactionJours: Math.floor(derniereTransactionJours),
    fluxEntrantsEvolutionPct,
    revenuMensuelFCFA,
    nombreTransactionsMois
  };
}

// Générer 30 000 clients
export const generateClients = (): Client[] => {
  const clients: Client[] = [];
  for (let i = 1; i <= 30000; i++) {
    clients.push(genererClient(i));
  }
  return clients;
};

// Formater les montants en FCFA
export const formatFCFA = (montant: number, compact = false): string => {
  if (compact) {
    if (montant >= 1000000000) {
      return `${(montant / 1000000000).toFixed(1)} Md FCFA`;
    }
    if (montant >= 1000000) {
      return `${(montant / 1000000).toFixed(1)} M FCFA`;
    }
    return `${(montant / 1000).toFixed(0)} K FCFA`;
  }
  return `${montant.toLocaleString('fr-FR')} FCFA`;
};

// Générer timeline historique sur 12 mois
export const generateTimeline = (client: Client) => {
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  const timeline = [];
  
  for (let i = 0; i < 12; i++) {
    const variance = (Math.random() - 0.5) * 20;
    timeline.push({
      mois: months[i],
      scoreDormance: Math.max(0, Math.min(100, client.scoreDormance + variance)),
      scoreChurn: Math.max(0, Math.min(100, client.scoreChurn + variance)),
      action: i % 4 === 0 ? ['SMS envoyé', 'Appel gestionnaire', 'Offre promo', null][Math.floor(Math.random() * 4)] : null
    });
  }
  
  return timeline;
};

// Générer les facteurs explicatifs (XAI)
export const generateFacteurs = (client: Client) => {
  const facteursNegatifs = [];
  const facteursPositifs = [];
  
  if (client.segment === 'Entreprises') {
    if (client.derniereTransactionJours > 90) {
      facteursNegatifs.push(`Aucune opération de trésorerie depuis ${client.derniereTransactionJours} jours`);
    }
    if (client.fluxEntrantsEvolutionPct < -30) {
      facteursNegatifs.push(`Baisse du chiffre d'affaires de ${Math.abs(client.fluxEntrantsEvolutionPct)}%`);
    }
    if (client.nombreTransactionsMois < 5) {
      facteursNegatifs.push(`Faible activité bancaire : ${client.nombreTransactionsMois} opérations/mois`);
    }
    facteursNegatifs.push('⚠️ Pas de commande de chéquier depuis 6 mois');
  } else if (client.segment === 'Salariés') {
    if (client.derniereTransactionJours > 60) {
      facteursNegatifs.push('📉 Salaire non domicilié ce mois-ci');
    }
    if (client.fluxEntrantsEvolutionPct < -40) {
      facteursNegatifs.push('⚠️ Retrait total de l\'épargne détecté');
    }
    if (client.nombreTransactionsMois < 3) {
      facteursNegatifs.push(`Seulement ${client.nombreTransactionsMois} transactions ce mois`);
    }
  } else {
    // Indépendants
    if (client.derniereTransactionJours > 90) {
      facteursNegatifs.push(`Aucun versement espèces depuis ${client.derniereTransactionJours} jours`);
    }
    if (client.fluxEntrantsEvolutionPct < -30) {
      facteursNegatifs.push(`📉 Baisse des versements espèces de ${Math.abs(client.fluxEntrantsEvolutionPct)}%`);
    }
  }
  
  if (client.ancienneteAnnees > 5) {
    facteursPositifs.push(`Ancienneté de ${client.ancienneteAnnees} ans (client fidèle)`);
  }
  
  if (client.encoursCreditFCFA > 10000000) {
    facteursPositifs.push(`Encours élevé de ${formatFCFA(client.encoursCreditFCFA, true)}`);
  }
  
  if (client.segment === 'Entreprises' && client.encoursCreditFCFA > 50000000) {
    facteursPositifs.push('Client Corporate à forte valeur');
  }
  
  return { facteursNegatifs, facteursPositifs };
};

// Générer recommandations marketing segmentées
export const generateRecommandations = (client: Client): string[] => {
  const recommandations = [];
  
  if (client.segment === 'Salariés') {
    if (client.scoreDormance > 70) {
      recommandations.push('Proposer crédit scolaire (rentrée à venir)');
      recommandations.push('Offrir avance sur salaire à taux réduit');
    }
    if (client.scoreChurn > 70) {
      recommandations.push('Appel du conseiller clientèle particuliers');
      recommandations.push('Proposer carte de crédit avec plafond augmenté');
    }
    recommandations.push('Envoyer SMS offre épargne retraite');
  } else if (client.segment === 'Indépendants') {
    if (client.scoreDormance > 70) {
      recommandations.push('Proposer solution de collecte journalière (Bayam Sellam)');
      recommandations.push('Offrir terminal de paiement mobile gratuit 3 mois');
    }
    if (client.scoreChurn > 70) {
      recommandations.push('Visite terrain du chargé de clientèle');
      recommandations.push('Proposer micro-crédit express (24h)');
    }
    recommandations.push('Formation gratuite sur la banque digitale');
  } else {
    // Entreprises
    if (client.scoreDormance > 70 || client.scoreChurn > 70) {
      recommandations.push('🔴 URGENT : Visite du Chargé d\'Affaires Entreprises');
      recommandations.push('Proposer offre Leasing Équipement (taux préférentiel)');
    }
    recommandations.push('Invitation Petit-Déjeuner Business Club');
    recommandations.push('Analyse gratuite des flux de trésorerie');
    if (client.encoursCreditFCFA > 50000000) {
      recommandations.push('Rattacher au Pôle Grandes Entreprises');
    }
  }
  
  if (recommandations.length === 0) {
    recommandations.push('Continuer le suivi standard');
    recommandations.push('Envoyer newsletter mensuelle');
  }
  
  return recommandations;
};

// Interface pour les logs d'historique
export interface ActionLog {
  id: string;
  dateHeure: Date;
  utilisateur: string;
  typeAction: 'Analyse' | 'Action Marketing' | 'Appel Client' | 'SMS' | 'Email' | 'Visite';
  detail: string;
  clientId: string;
  clientNom: string;
  impactMesure?: string;
}

// Générer des logs d'historique factices
export const generateActionLogs = (clients: Client[]): ActionLog[] => {
  const logs: ActionLog[] = [];
  const utilisateurs = ['Admin', 'Marie Kamga', 'Paul Ndongo', 'Sylvie Abena', 'Jean Fotso'];
  const actions: Array<{ type: ActionLog['typeAction']; detail: string; impact?: string }> = [
    { type: 'Analyse', detail: 'Lancement analyse Churn segment Salariés', impact: '450 clients à risque détectés' },
    { type: 'SMS', detail: 'Envoi campagne réactivation', impact: 'Client réactivé (+2 trx)' },
    { type: 'Appel Client', detail: 'Appel de suivi satisfaction', impact: 'RDV planifié' },
    { type: 'Email', detail: 'Envoi offre crédit personnalisé', impact: 'Email ouvert' },
    { type: 'Visite', detail: 'Visite terrain entreprise', impact: 'Nouveau crédit signé: 15M FCFA' },
    { type: 'Action Marketing', detail: 'Activation offre parrainage', impact: '2 nouveaux clients acquis' }
  ];
  
  // Générer 50 logs
  for (let i = 0; i < 50; i++) {
    const client = clients[Math.floor(Math.random() * Math.min(100, clients.length))];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    date.setHours(8 + Math.floor(Math.random() * 10));
    date.setMinutes(Math.floor(Math.random() * 60));
    
    logs.push({
      id: `LOG-${String(i + 1).padStart(4, '0')}`,
      dateHeure: date,
      utilisateur: utilisateurs[Math.floor(Math.random() * utilisateurs.length)],
      typeAction: action.type,
      detail: action.detail,
      clientId: client.id,
      clientNom: client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`,
      impactMesure: action.impact
    });
  }
  
  return logs.sort((a, b) => b.dateHeure.getTime() - a.dateHeure.getTime());
};
