import { create } from 'zustand';

// Types
export type PARStatus = 'Sain' | 'PAR30' | 'PAR90';
export type Segment = 'PME' | 'Grande Entreprise' | 'Particulier';
export type RuleCategory = 'risque' | 'fraude' | 'ops' | 'marche';
export type RuleSeverity = 'critical' | 'high' | 'moderate';
export type RecipientRole = 'dg' | 'directeurRisques' | 'chefAgence' | 'gestionnaire' | 'controleur';

export interface Client {
  id: string;
  nom: string;
  agence: string;
  segment: Segment;
  dateOctroi: Date;
  montantPret: number;
  encours: number; // EAD
  taux: number;
  parStatus: PARStatus;
  historiquePAR: PARStatus[];
  joursRetard: number;
  pd: number; // Probability of Default
  lgd: number; // Loss Given Default
  ecl: number; // Expected Credit Loss
  dernierRemboursement?: Date;
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  sensitivity: number; // 1-5 (Très Strict to Laxiste)
  isCritical: boolean;
  category: RuleCategory;
  severity: RuleSeverity;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  recipients: RecipientRole[];
}

export interface KPIs {
  totalEncours: number;
  totalECL: number;
  percentPAR30: number;
  percentPAR90: number;
  percentSain: number;
  healthScore: number;
  alertCount: number;
}

interface CreditStore {
  clients: Client[];
  rules: Rule[];
  kpis: KPIs;
  disableLogs: { ruleId: string; ruleName: string; reason: string; timestamp: Date }[];
  toggleRule: (ruleId: string) => void;
  updateRuleSensitivity: (ruleId: string, sensitivity: number) => void;
  updateRuleNotifications: (ruleId: string, type: 'email' | 'sms' | 'push', value: boolean) => void;
  updateRuleRecipients: (ruleId: string, recipients: RecipientRole[]) => void;
  logDisable: (ruleId: string, ruleName: string, reason: string) => void;
}

// Helpers pour générer des données réalistes - Cameroun context
const agences = ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Kribi'];
const segments: Segment[] = ['PME', 'Grande Entreprise', 'Particulier'];

const prenoms = ['Jean', 'Marie', 'Pierre', 'Sophie', 'Michel', 'Catherine', 'François', 'Isabelle', 'Alain', 'Nathalie', 'Philippe', 'Christine', 'Laurent', 'Valérie', 'Bernard', 'Sylvie', 'Patrick', 'Monique', 'Claude', 'Anne', 'Tagne', 'Kamdem', 'Fotso', 'Nguemo', 'Mbarga'];
const noms = ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier'];

function generateClients(count: number): Client[] {
  const clients: Client[] = [];
  
  for (let i = 0; i < count; i++) {
    const random = Math.random();
    let parStatus: PARStatus;
    let joursRetard: number;
    
    // Distribution: 70% Sains, 20% PAR30, 10% PAR90
    if (random < 0.7) {
      parStatus = 'Sain';
      joursRetard = Math.floor(Math.random() * 30);
    } else if (random < 0.9) {
      parStatus = 'PAR30';
      joursRetard = 31 + Math.floor(Math.random() * 59);
    } else {
      parStatus = 'PAR90';
      joursRetard = 91 + Math.floor(Math.random() * 180);
    }
    
    // Générer historique PAR cohérent
    const historiquePAR: PARStatus[] = [];
    for (let j = 0; j < 3; j++) {
      if (parStatus === 'PAR90' && j === 2) {
        historiquePAR.push(Math.random() < 0.5 ? 'PAR30' : 'Sain');
      } else if (parStatus === 'PAR30' && j >= 1) {
        historiquePAR.push('Sain');
      } else {
        historiquePAR.push(parStatus);
      }
    }
    
    const segment = segments[Math.floor(Math.random() * segments.length)];
    
    // Montant du prêt selon le segment
    let montantPret: number;
    if (segment === 'Grande Entreprise') {
      montantPret = 500000 + Math.floor(Math.random() * 4500000);
    } else if (segment === 'PME') {
      montantPret = 50000 + Math.floor(Math.random() * 450000);
    } else {
      montantPret = 10000 + Math.floor(Math.random() * 90000);
    }
    
    // Encours (70-100% du montant initial)
    const encours = montantPret * (0.7 + Math.random() * 0.3);
    
    // Taux selon le segment et le risque
    let baseTaux = segment === 'Grande Entreprise' ? 2.5 : segment === 'PME' ? 4.5 : 6.0;
    if (parStatus === 'PAR30') baseTaux += 1.5;
    if (parStatus === 'PAR90') baseTaux += 3.0;
    const taux = baseTaux + Math.random() * 1.5;
    
    // PD cohérent avec le PAR
    let pd: number;
    if (parStatus === 'Sain') {
      pd = 0.005 + Math.random() * 0.025; // 0.5% - 3%
    } else if (parStatus === 'PAR30') {
      pd = 0.10 + Math.random() * 0.15; // 10% - 25%
    } else {
      pd = 0.35 + Math.random() * 0.40; // 35% - 75%
    }
    
    // LGD (Loss Given Default) - typiquement entre 30% et 60%
    const lgd = 0.30 + Math.random() * 0.30;
    
    // ECL = EAD * PD * LGD
    const ecl = encours * pd * lgd;
    
    // Date d'octroi (entre 5 ans et 1 mois)
    const dateOctroi = new Date();
    dateOctroi.setDate(dateOctroi.getDate() - (30 + Math.floor(Math.random() * 1800)));
    
    // Dernier remboursement
    const dernierRemboursement = new Date();
    dernierRemboursement.setDate(dernierRemboursement.getDate() - joursRetard);
    
    clients.push({
      id: `CLT-${String(i + 1).padStart(5, '0')}`,
      nom: `${prenoms[Math.floor(Math.random() * prenoms.length)]} ${noms[Math.floor(Math.random() * noms.length)]}`,
      agence: agences[Math.floor(Math.random() * agences.length)],
      segment,
      dateOctroi,
      montantPret,
      encours,
      taux,
      parStatus,
      historiquePAR,
      joursRetard,
      pd,
      lgd,
      ecl,
      dernierRemboursement,
    });
  }
  
  return clients;
}

// Generate 40 rules with variety
function generateRules(): Rule[] {
  const ruleTemplates: { name: string; description: string; category: RuleCategory; severity: RuleSeverity; isCritical: boolean }[] = [
    // Risque (15)
    { name: 'Détection Chute de Revenus', description: 'Alerte quand les revenus déclarés baissent de plus de 20%', category: 'risque', severity: 'high', isCritical: false },
    { name: 'Passage en PAR30', description: 'Alerte immédiate au passage en retard de 30+ jours', category: 'risque', severity: 'high', isCritical: false },
    { name: 'Passage en PAR90', description: 'Alerte critique au passage en retard de 90+ jours', category: 'risque', severity: 'critical', isCritical: true },
    { name: 'Retard de Paiement > 60j', description: 'Détection des retards de paiement significatifs', category: 'risque', severity: 'critical', isCritical: true },
    { name: 'Dépassement Limite de Crédit', description: "Alerte si l'encours dépasse la limite autorisée", category: 'risque', severity: 'high', isCritical: false },
    { name: 'Changement de Scoring', description: "Notification lors d'une dégradation du score de crédit", category: 'risque', severity: 'moderate', isCritical: false },
    { name: 'Concentration Sectorielle', description: 'Alerte si exposition trop forte sur un secteur', category: 'risque', severity: 'moderate', isCritical: false },
    { name: 'Incident de Paiement Externe', description: "Détection d'incidents de paiement chez d'autres créanciers", category: 'risque', severity: 'high', isCritical: false },
    { name: 'Ratio Endettement Critique', description: 'Taux d\'endettement supérieur à 50%', category: 'risque', severity: 'critical', isCritical: true },
    { name: 'Garantie Dévalorisée', description: 'Baisse significative de la valeur des garanties', category: 'risque', severity: 'high', isCritical: false },
    { name: 'Défaut Croisé', description: 'Défaut sur un autre engagement du même groupe', category: 'risque', severity: 'critical', isCritical: true },
    { name: 'Exposition Groupe > Seuil', description: 'Concentration excessive sur un groupe client', category: 'risque', severity: 'high', isCritical: false },
    { name: 'PD Migration Critique', description: 'Migration de PD supérieure à 3 classes', category: 'risque', severity: 'critical', isCritical: true },
    { name: 'LGD Réévaluation', description: 'Augmentation du LGD estimé de plus de 20%', category: 'risque', severity: 'moderate', isCritical: false },
    { name: 'Covenant Breach', description: 'Non-respect des covenants financiers', category: 'risque', severity: 'high', isCritical: false },
    
    // Fraude (10)
    { name: 'Transaction Suspecte', description: 'Montant ou fréquence anormale de transactions', category: 'fraude', severity: 'critical', isCritical: true },
    { name: 'Changement Coordonnées', description: 'Modification simultanée email + téléphone + adresse', category: 'fraude', severity: 'high', isCritical: false },
    { name: 'Connexion IP Inhabituelle', description: 'Accès depuis une géolocalisation atypique', category: 'fraude', severity: 'high', isCritical: false },
    { name: 'Documents Falsifiés', description: 'Détection de documents potentiellement falsifiés', category: 'fraude', severity: 'critical', isCritical: true },
    { name: 'Identité Synthétique', description: 'Suspicion d\'identité synthétique ou usurpée', category: 'fraude', severity: 'critical', isCritical: true },
    { name: 'Collusion Inter-Comptes', description: 'Mouvements suspects entre comptes liés', category: 'fraude', severity: 'high', isCritical: false },
    { name: 'PEP Détecté', description: 'Personne politiquement exposée identifiée', category: 'fraude', severity: 'high', isCritical: false },
    { name: 'Liste Noire Match', description: 'Correspondance avec une liste de sanctions', category: 'fraude', severity: 'critical', isCritical: true },
    { name: 'Blanchiment Potentiel', description: 'Pattern de transactions type blanchiment', category: 'fraude', severity: 'critical', isCritical: true },
    { name: 'Fraude Interne', description: 'Comportement suspect d\'un employé', category: 'fraude', severity: 'critical', isCritical: true },
    
    // Ops (10)
    { name: 'SLA Dépassé', description: 'Délai de traitement dossier supérieur au SLA', category: 'ops', severity: 'moderate', isCritical: false },
    { name: 'Forçage Manuel', description: 'Décision de crédit forcée malgré avis négatif', category: 'ops', severity: 'high', isCritical: false },
    { name: 'Dossier Incomplet', description: 'Pièces justificatives manquantes après 15j', category: 'ops', severity: 'moderate', isCritical: false },
    { name: 'Échéance Renouvellement', description: 'Ligne de crédit arrivant à échéance sous 30j', category: 'ops', severity: 'moderate', isCritical: false },
    { name: 'Garantie Expirée', description: 'Assurance ou garantie arrivée à expiration', category: 'ops', severity: 'high', isCritical: false },
    { name: 'Anomalie Comptable', description: 'Écart détecté lors du rapprochement', category: 'ops', severity: 'high', isCritical: false },
    { name: 'Workflow Bloqué', description: 'Dossier bloqué sans action depuis 7j', category: 'ops', severity: 'moderate', isCritical: false },
    { name: 'Validation Double', description: 'Même valideur sur deux étapes consécutives', category: 'ops', severity: 'moderate', isCritical: false },
    { name: 'Déblocage Sans Signature', description: 'Fonds débloqués sans signature client', category: 'ops', severity: 'critical', isCritical: true },
    { name: 'Erreur de Saisie', description: 'Incohérence détectée dans les données saisies', category: 'ops', severity: 'moderate', isCritical: false },
    
    // Marché (5)
    { name: 'Secteur en Déclin', description: 'Secteur d\'activité du client en récession', category: 'marche', severity: 'moderate', isCritical: false },
    { name: 'Taux Référence Hausse', description: 'Hausse significative du taux de référence', category: 'marche', severity: 'moderate', isCritical: false },
    { name: 'Devise Volatile', description: 'Forte volatilité sur devise d\'exposition', category: 'marche', severity: 'high', isCritical: false },
    { name: 'Matière Première Chute', description: 'Baisse prix matière première > 20%', category: 'marche', severity: 'moderate', isCritical: false },
    { name: 'Crise Région', description: 'Événement géopolitique impactant une région', category: 'marche', severity: 'high', isCritical: false },
  ];

  return ruleTemplates.map((template, index) => ({
    id: `rule-${index + 1}`,
    ...template,
    enabled: Math.random() > 0.2, // 80% enabled
    sensitivity: Math.floor(Math.random() * 3) + 2, // 2-4
    notifications: {
      email: true,
      sms: template.isCritical || Math.random() > 0.5,
      push: Math.random() > 0.3,
    },
    recipients: template.isCritical 
      ? ['dg', 'directeurRisques', 'chefAgence'] as RecipientRole[]
      : ['gestionnaire', 'chefAgence'] as RecipientRole[],
  }));
}

function calculateKPIs(clients: Client[]): KPIs {
  const totalEncours = clients.reduce((sum, c) => sum + c.encours, 0);
  const totalECL = clients.reduce((sum, c) => sum + c.ecl, 0);
  
  const par30Count = clients.filter((c) => c.parStatus === 'PAR30').length;
  const par90Count = clients.filter((c) => c.parStatus === 'PAR90').length;
  const sainCount = clients.filter((c) => c.parStatus === 'Sain').length;
  
  const percentPAR30 = (par30Count / clients.length) * 100;
  const percentPAR90 = (par90Count / clients.length) * 100;
  const percentSain = (sainCount / clients.length) * 100;
  
  // Health Score: 100 - pénalités (PAR30 = -1 point, PAR90 = -3 points par %)
  const healthScore = Math.max(0, Math.min(100, 100 - percentPAR30 - (percentPAR90 * 3)));
  
  // Alert count basé sur PAR30 + PAR90
  const alertCount = par30Count + par90Count * 2;
  
  return {
    totalEncours,
    totalECL,
    percentPAR30,
    percentPAR90,
    percentSain,
    healthScore,
    alertCount,
  };
}

const initialClients = generateClients(200);
const initialRules = generateRules();

export const useCreditStore = create<CreditStore>((set) => ({
  clients: initialClients,
  rules: initialRules,
  kpis: calculateKPIs(initialClients),
  disableLogs: [],
  
  toggleRule: (ruleId) => set((state) => ({
    rules: state.rules.map((rule) =>
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ),
  })),
  
  updateRuleSensitivity: (ruleId, sensitivity) => set((state) => ({
    rules: state.rules.map((rule) =>
      rule.id === ruleId ? { ...rule, sensitivity } : rule
    ),
  })),
  
  updateRuleNotifications: (ruleId, type, value) => set((state) => ({
    rules: state.rules.map((rule) =>
      rule.id === ruleId
        ? { ...rule, notifications: { ...rule.notifications, [type]: value } }
        : rule
    ),
  })),
  
  updateRuleRecipients: (ruleId, recipients) => set((state) => ({
    rules: state.rules.map((rule) =>
      rule.id === ruleId ? { ...rule, recipients } : rule
    ),
  })),
  
  logDisable: (ruleId, ruleName, reason) => set((state) => ({
    disableLogs: [
      ...state.disableLogs,
      { ruleId, ruleName, reason, timestamp: new Date() },
    ],
  })),
}));
