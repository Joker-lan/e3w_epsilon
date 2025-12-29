import { X, AlertCircle, CheckCircle2, Calendar, TrendingUp, TrendingDown, Building2, User, Briefcase } from 'lucide-react';
import { Client, formatFCFA, generateTimeline, generateFacteurs, generateRecommandations } from '../data/clientsData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ClientModalProps {
  client: Client;
  onClose: () => void;
}

export function ClientModal({ client, onClose }: ClientModalProps) {
  const timeline = generateTimeline(client);
  const { facteursNegatifs, facteursPositifs } = generateFacteurs(client);
  const recommandations = generateRecommandations(client);

  // Calculer la couleur du score
  const getScoreColor = (score: number) => {
    if (score > 70) return '#ef4444'; // Rouge
    if (score > 40) return '#f97316'; // Orange
    return '#22c55e'; // Vert
  };

  // Badge de couleur pour le segment
  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Salariés': return { bg: '#dbeafe', text: '#1e40af' };
      case 'Indépendants': return { bg: '#e5e7eb', text: '#374151' };
      case 'Entreprises': return { bg: '#e9d5ff', text: '#6b21a8' };
      default: return { bg: '#e5e7eb', text: '#374151' };
    }
  };

  const segmentColors = getSegmentColor(client.segment);
  const isEntreprise = client.type === 'Entreprise';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 px-8 py-6 border-b border-gray-200" style={{ backgroundColor: '#201b54' }}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {isEntreprise ? (
                  <Building2 className="w-6 h-6 text-white" />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
                <h2 className="text-white">
                  {isEntreprise ? client.nom : `${client.prenom} ${client.nom}`}
                </h2>
              </div>
              <div className="flex gap-4 text-sm text-white/80 flex-wrap">
                <span>{client.id}</span>
                <span>•</span>
                <span>{client.agence}</span>
                <span>•</span>
                <span 
                  className="px-3 py-1 rounded text-sm"
                  style={{ 
                    backgroundColor: segmentColors.bg, 
                    color: segmentColors.text 
                  }}
                >
                  {client.segment === 'Salariés' ? 'Salarié' : 
                   client.segment === 'Indépendants' ? 'Indépendant' : 
                   'Entreprise'}
                </span>
                {client.secteurActivite && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      <span>{client.secteurActivite}</span>
                    </div>
                  </>
                )}
                {client.employeur && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      <span>{client.employeur}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8">
          {/* Informations Principales */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Encours Crédit</p>
              <p style={{ color: '#201b54' }}>{formatFCFA(client.encoursCreditFCFA)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                {isEntreprise ? 'CA Mensuel' : client.segment === 'Indépendants' ? 'CA Mensuel' : 'Salaire'}
              </p>
              <p style={{ color: '#201b54' }}>{formatFCFA(client.revenuMensuelFCFA)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Ancienneté</p>
              <p style={{ color: '#201b54' }}>{client.ancienneteAnnees} ans</p>
            </div>
          </div>

          {/* Scores */}
          <div>
            <h3 className="mb-4" style={{ color: '#201b54' }}>Scores de Risque</h3>
            <div className="grid grid-cols-2 gap-6">
              {/* Score Dormance */}
              <div className="p-6 border border-gray-200 rounded-xl">
                <p className="text-sm text-gray-500 mb-4">Score Dormance</p>
                <div className="flex items-center gap-4">
                  <div className="relative w-32 h-32">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke={getScoreColor(client.scoreDormance)}
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        strokeDashoffset={`${2 * Math.PI * 56 * (1 - client.scoreDormance / 100)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl" style={{ color: getScoreColor(client.scoreDormance) }}>
                        {client.scoreDormance}%
                      </span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">
                      {isEntreprise ? 'Dernière opération trésorerie' : 'Dernière transaction'}
                    </p>
                    <p className="text-sm">{client.derniereTransactionJours} jours</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {isEntreprise ? 'Opérations/mois' : 'Transactions/mois'}
                    </p>
                    <p className="text-sm">{client.nombreTransactionsMois}</p>
                  </div>
                </div>
              </div>

              {/* Score Churn */}
              <div className="p-6 border border-gray-200 rounded-xl">
                <p className="text-sm text-gray-500 mb-4">Score Churn</p>
                <div className="flex items-center gap-4">
                  <div className="relative w-32 h-32">
                    <svg className="transform -rotate-90 w-32 h-32">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke={getScoreColor(client.scoreChurn)}
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        strokeDashoffset={`${2 * Math.PI * 56 * (1 - client.scoreChurn / 100)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl" style={{ color: getScoreColor(client.scoreChurn) }}>
                        {client.scoreChurn}%
                      </span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500">
                      {isEntreprise ? 'Évolution CA' : 'Évolution flux entrants'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {client.fluxEntrantsEvolutionPct >= 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600" />
                      )}
                      <span className={client.fluxEntrantsEvolutionPct >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {client.fluxEntrantsEvolutionPct > 0 ? '+' : ''}{client.fluxEntrantsEvolutionPct}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pourquoi ce score ? (XAI) */}
          <div>
            <h3 className="mb-4" style={{ color: '#201b54' }}>
              Pourquoi ce score ? (IA Explicable)
            </h3>
            <div className="grid grid-cols-2 gap-6">
              {/* Facteurs Négatifs */}
              <div className="p-6 bg-red-50 rounded-xl border border-red-100">
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <h4 className="text-red-900">Facteurs de Risque</h4>
                </div>
                <ul className="space-y-2">
                  {facteursNegatifs.length > 0 ? (
                    facteursNegatifs.map((facteur, idx) => (
                      <li key={idx} className="text-sm text-red-800 flex items-start gap-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span>{facteur}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-red-800">Aucun facteur de risque majeur détecté</li>
                  )}
                </ul>
              </div>

              {/* Facteurs Positifs */}
              <div className="p-6 bg-green-50 rounded-xl border border-green-100">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <h4 className="text-green-900">Facteurs Positifs</h4>
                </div>
                <ul className="space-y-2">
                  {facteursPositifs.length > 0 ? (
                    facteursPositifs.map((facteur, idx) => (
                      <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{facteur}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-green-800">Aucun facteur positif remarquable</li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Timeline Historique */}
          <div>
            <h3 className="mb-4" style={{ color: '#201b54' }}>Évolution sur 12 mois</h3>
            <div className="p-6 border border-gray-200 rounded-xl bg-gray-50">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="mois" 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="scoreDormance" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    name="Score Dormance"
                    dot={{ fill: '#ef4444', r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="scoreChurn" 
                    stroke="#201b54" 
                    strokeWidth={2}
                    name="Score Churn"
                    dot={{ fill: '#201b54', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4 flex flex-wrap gap-2">
                {timeline.filter(t => t.action).map((t, idx) => (
                  <div key={idx} className="flex items-center gap-2 px-3 py-1 bg-white rounded-lg text-xs border border-gray-200">
                    <Calendar className="w-3 h-3" style={{ color: '#cca026' }} />
                    <span className="text-gray-700">{t.mois}: {t.action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions Recommandées */}
          <div>
            <h3 className="mb-2" style={{ color: '#201b54' }}>Actions Recommandées</h3>
            <p className="text-sm text-gray-500 mb-4">
              {isEntreprise 
                ? 'Recommandations adaptées aux entreprises' 
                : client.segment === 'Salariés'
                ? 'Recommandations pour les salariés'
                : 'Recommandations pour les indépendants'}
            </p>
            <div className="space-y-3">
              {recommandations.map((reco, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:shadow-md transition-shadow">
                  <p className="text-sm flex-1">{reco}</p>
                  <button 
                    className="px-4 py-2 rounded-lg text-white text-sm hover:opacity-90 transition-opacity whitespace-nowrap ml-4"
                    style={{ backgroundColor: '#cca026' }}
                  >
                    Appliquer
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}