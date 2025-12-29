import { create } from 'zustand';
import { useCreditStore, Client } from './creditStore';

export type AlertStatus = 'active' | 'observation' | 'resolved';
export type AlertCriticality = 'critical' | 'high' | 'medium' | 'low';

export interface AlertClient {
  clientId: string;
  clientName: string;
  agence: string;
  encours: number;
  ecl: number;
  joursRetard: number;
  dernierRemboursement?: Date;
  garant?: { id: string; nom: string; relation: string };
  parrain?: { id: string; nom: string; relation: string };
  raci: {
    responsible: string;
    accountable: string;
    consulted: string[];
    informed: string[];
  };
}

export interface GroupedAlert {
  id: string;
  label: string;
  criticality: AlertCriticality;
  status: AlertStatus;
  date: Date;
  ruleTriggered: string;
  clients: AlertClient[];
}

// Legacy single alert interface for backward compatibility
export interface Alert {
  id: string;
  clientId: string;
  clientName: string;
  label: string;
  criticality: AlertCriticality;
  status: AlertStatus;
  date: Date;
  ruleTriggered: string;
  garant?: { id: string; nom: string; relation: string };
  parrain?: { id: string; nom: string; relation: string };
  raci: {
    responsible: string;
    accountable: string;
    consulted: string[];
    informed: string[];
  };
}

interface AlertStore {
  alerts: Alert[];
  groupedAlerts: GroupedAlert[];
  updateAlertStatus: (alertId: string, status: AlertStatus) => void;
  updateGroupedAlertStatus: (groupId: string, status: AlertStatus) => void;
  markAsFalsePositive: (alertId: string) => void;
  sendSMS: (alertId: string) => void;
  blockAccount: (alertId: string) => void;
}

const alertTypes = [
  { label: 'Passage en PAR30', rule: 'rule-2', crit: 'high' as AlertCriticality },
  { label: 'Passage en PAR90', rule: 'rule-3', crit: 'critical' as AlertCriticality },
  { label: 'Retard de paiement significatif', rule: 'rule-4', crit: 'high' as AlertCriticality },
  { label: 'Dégradation du scoring', rule: 'rule-6', crit: 'medium' as AlertCriticality },
  { label: 'Incident de paiement externe', rule: 'rule-8', crit: 'medium' as AlertCriticality },
  { label: 'Détection Chute de Revenus', rule: 'rule-1', crit: 'high' as AlertCriticality },
  { label: 'Transaction Suspecte', rule: 'rule-16', crit: 'critical' as AlertCriticality },
  { label: 'Covenant Breach', rule: 'rule-15', crit: 'high' as AlertCriticality },
  { label: 'Ratio Endettement Critique', rule: 'rule-9', crit: 'critical' as AlertCriticality },
];

const responsables = ['Jean Dupont (Analyste)', 'Marie Martin (Gestionnaire)', 'Pierre Leroy (Senior)', 'Sophie Bernard (Manager)'];
const accountables = ['Direction Risques', 'Comité Crédit', 'Direction Générale'];
const consulted = ['Service Juridique', 'Conformité', 'Audit Interne', 'Direction Commerciale'];
const informed = ['Directeur Agence', 'Chargé de Compte', 'Équipe Recouvrement'];

function generateAlertsFromClients(clients: Client[]): { alerts: Alert[]; groupedAlerts: GroupedAlert[] } {
  const riskyClients = clients.filter(c => c.parStatus !== 'Sain' || c.joursRetard > 30);
  
  const alerts: Alert[] = [];
  const groupedMap = new Map<string, GroupedAlert>();
  
  riskyClients.forEach((client, index) => {
    // Determine alert type based on client status
    let alertType = alertTypes[0];
    let status: AlertStatus = 'active';
    
    if (client.parStatus === 'PAR90') {
      alertType = alertTypes[1];
    } else if (client.joursRetard > 60) {
      alertType = alertTypes[2];
    } else if (client.parStatus === 'PAR30') {
      alertType = alertTypes[0];
    } else {
      alertType = alertTypes[Math.floor(Math.random() * 4) + 3];
    }
    
    // Status distribution
    const statusRand = Math.random();
    if (statusRand > 0.5) {
      status = 'active';
    } else if (statusRand > 0.2) {
      status = 'observation';
    } else {
      status = 'resolved';
    }
    
    // Generate date within last 30 days (grouped by specific dates)
    const daysAgo = Math.floor(Math.random() * 15); // Fewer dates for better grouping
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - daysAgo);
    
    const hasGarant = Math.random() > 0.6;
    const hasParrain = Math.random() > 0.7;
    
    const garant = hasGarant ? {
      id: `GAR-${Math.floor(Math.random() * 1000)}`,
      nom: `${['Jean', 'Marie', 'Pierre', 'Sophie'][Math.floor(Math.random() * 4)]} ${['Martin', 'Bernard', 'Dubois'][Math.floor(Math.random() * 3)]}`,
      relation: 'Garant Personnel'
    } : undefined;
    
    const parrain = hasParrain ? {
      id: `PAR-${Math.floor(Math.random() * 1000)}`,
      nom: `${['Michel', 'Catherine', 'François'][Math.floor(Math.random() * 3)]} ${['Leroy', 'Moreau', 'Simon'][Math.floor(Math.random() * 3)]}`,
      relation: 'Parrain Commercial'
    } : undefined;
    
    const raci = {
      responsible: responsables[Math.floor(Math.random() * responsables.length)],
      accountable: accountables[Math.floor(Math.random() * accountables.length)],
      consulted: consulted.slice(0, 2 + Math.floor(Math.random() * 2)),
      informed: informed.slice(0, 1 + Math.floor(Math.random() * 2)),
    };
    
    // Create individual alert
    alerts.push({
      id: `ALT-${String(index + 1).padStart(4, '0')}`,
      clientId: client.id,
      clientName: client.nom,
      label: alertType.label,
      criticality: alertType.crit,
      status,
      date,
      ruleTriggered: alertType.rule,
      garant,
      parrain,
      raci,
    });
    
    // Group by label + date
    const dateKey = date.toISOString().split('T')[0];
    const groupKey = `${alertType.label}|${dateKey}`;
    
    if (!groupedMap.has(groupKey)) {
      groupedMap.set(groupKey, {
        id: `GRP-${groupedMap.size + 1}`,
        label: alertType.label,
        criticality: alertType.crit,
        status,
        date,
        ruleTriggered: alertType.rule,
        clients: [],
      });
    }
    
    const group = groupedMap.get(groupKey)!;
    group.clients.push({
      clientId: client.id,
      clientName: client.nom,
      agence: client.agence,
      encours: client.encours,
      ecl: client.ecl,
      joursRetard: client.joursRetard,
      dernierRemboursement: client.dernierRemboursement,
      garant,
      parrain,
      raci,
    });
    
    // Update group status (most severe wins)
    if (status === 'active' && group.status !== 'active') {
      group.status = 'active';
    } else if (status === 'observation' && group.status === 'resolved') {
      group.status = 'observation';
    }
  });
  
  const groupedAlerts = Array.from(groupedMap.values()).sort((a, b) => {
    const critOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    if (critOrder[a.criticality] !== critOrder[b.criticality]) {
      return critOrder[a.criticality] - critOrder[b.criticality];
    }
    return b.date.getTime() - a.date.getTime();
  });
  
  return { alerts, groupedAlerts };
}

const initialClients = useCreditStore.getState().clients;
const { alerts: initialAlerts, groupedAlerts: initialGrouped } = generateAlertsFromClients(initialClients);

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: initialAlerts,
  groupedAlerts: initialGrouped,
  
  updateAlertStatus: (alertId, status) => set((state) => ({
    alerts: state.alerts.map((alert) =>
      alert.id === alertId ? { ...alert, status } : alert
    ),
  })),
  
  updateGroupedAlertStatus: (groupId, status) => set((state) => ({
    groupedAlerts: state.groupedAlerts.map((group) =>
      group.id === groupId ? { ...group, status } : group
    ),
  })),
  
  markAsFalsePositive: (alertId) => set((state) => ({
    alerts: state.alerts.map((alert) =>
      alert.id === alertId ? { ...alert, status: 'resolved' as AlertStatus } : alert
    ),
  })),
  
  sendSMS: (alertId) => {
    console.log(`📱 SMS envoyé pour l'alerte ${alertId}`);
  },
  
  blockAccount: (alertId) => set((state) => {
    console.log(`🔒 Compte bloqué pour l'alerte ${alertId}`);
    return {
      alerts: state.alerts.map((alert) =>
        alert.id === alertId ? { ...alert, status: 'observation' as AlertStatus } : alert
      ),
    };
  }),
}));
