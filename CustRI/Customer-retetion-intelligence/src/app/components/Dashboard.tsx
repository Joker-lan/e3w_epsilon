import { TrendingDown, AlertTriangle, DollarSign, Users, Play, Filter } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';

interface DashboardProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onLaunchAnalysis: () => void;
}

export function Dashboard({ clients, onSelectClient, onLaunchAnalysis }: DashboardProps) {
  const [selectedSegment, setSelectedSegment] = useState<string>('Tout');
  const [selectedAgence, setSelectedAgence] = useState<string>('Toutes');

  // Extraire toutes les agences uniques
  const agences = ['Toutes', ...Array.from(new Set(clients.map(c => c.agence))).sort()];
  
  // Filtrer les clients selon les sélections
  const filteredClients = clients.filter(c => {
    const segmentMatch = selectedSegment === 'Tout' || c.segment === selectedSegment;
    const agenceMatch = selectedAgence === 'Toutes' || c.agence === selectedAgence;
    return segmentMatch && agenceMatch;
  });

  // Calculs KPI
  const totalClients = filteredClients.length;
  const clientsEnChurn = filteredClients.filter(c => c.scoreChurn > 70).length;
  const clientsEnDormance = filteredClients.filter(c => c.scoreDormance > 70).length;
  const tauxChurn = totalClients > 0 ? ((clientsEnChurn / totalClients) * 100).toFixed(1) : '0.0';
  const tauxDormance = totalClients > 0 ? ((clientsEnDormance / totalClients) * 100).toFixed(1) : '0.0';
  
  const encoursTotal = filteredClients.reduce((sum, c) => sum + c.encoursCreditFCFA, 0);
  const encoursRisque = filteredClients
    .filter(c => c.scoreChurn > 70 || c.scoreDormance > 70)
    .reduce((sum, c) => sum + c.encoursCreditFCFA, 0);

  // TOP 10 clients critiques (Haut revenu + Haut risque) - MÉLANGER ENTREPRISES ET PARTICULIERS
  const clientsCritiques = filteredClients
    .filter(c => c.scoreChurn > 60 || c.scoreDormance > 60)
    .sort((a, b) => b.encoursCreditFCFA - a.encoursCreditFCFA)
    .slice(0, 10);

  // Distribution par segment (triée par ordre décroissant)
  const segmentsCount = filteredClients.reduce((acc, c) => {
    acc[c.segment] = (acc[c.segment] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const segmentsData = Object.entries(segmentsCount)
    .map(([segment, count]) => ({ segment, count }))
    .sort((a, b) => b.count - a.count);

  // Répartition du portefeuille par segment (avec encours à risque)
  const portfolioRisqueData = ['Salariés', 'Indépendants', 'Entreprises'].map(segment => {
    const clientsSegment = filteredClients.filter(c => c.segment === segment);
    const clientsRisque = clientsSegment.filter(c => c.scoreChurn > 70 || c.scoreDormance > 70);
    return {
      segment,
      total: clientsSegment.length,
      risque: clientsRisque.length
    };
  }).sort((a, b) => b.total - a.total);

  const COLORS = ['#201b54', '#cca026', '#60a5fa', '#f97316'];
  
  // Badge de couleur pour le segment
  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Salariés': return 'bg-blue-100 text-blue-700';
      case 'Indépendants': return 'bg-gray-100 text-gray-700';
      case 'Entreprises': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header avec Filtres */}
      <div className="flex items-start justify-between">
        <div>
          <h1 style={{ color: '#201b54' }}>Dashboard Exécutif - E3W</h1>
          <p className="text-gray-500 mt-1">
            Vue d'ensemble Customer Retention - {totalClients.toLocaleString('fr-FR')} clients
            {selectedSegment !== 'Tout' && ` (${selectedSegment})`}
            {selectedAgence !== 'Toutes' && ` - ${selectedAgence}`}
          </p>
        </div>
      </div>

      {/* Filtres Globaux */}
      <div className="flex items-center gap-4 p-6 bg-white border border-gray-200 rounded-xl">
        <Filter className="w-5 h-5 text-gray-400" />
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Segment :</label>
          <select
            value={selectedSegment}
            onChange={(e) => setSelectedSegment(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
            style={{ '--tw-ring-color': '#cca026' } as React.CSSProperties}
          >
            <option value="Tout">Tout</option>
            <option value="Salariés">Salariés</option>
            <option value="Indépendants">Indépendants</option>
            <option value="Entreprises">Entreprises</option>
          </select>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Agence :</label>
          <select
            value={selectedAgence}
            onChange={(e) => setSelectedAgence(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 transition-all"
            style={{ '--tw-ring-color': '#cca026' } as React.CSSProperties}
          >
            {agences.map(agence => (
              <option key={agence} value={agence}>{agence}</option>
            ))}
          </select>
        </div>

        <div className="flex-1" />

        <button 
          onClick={onLaunchAnalysis}
          className="flex items-center gap-2 px-6 py-2 rounded-xl text-white hover:opacity-90 transition-opacity"
          style={{ backgroundColor: '#cca026' }}
        >
          <Play className="w-4 h-4" />
          Lancer nouvelle analyse
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#fee2e2' }}>
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Taux de Churn</p>
          <p className="text-red-600 mb-1">{tauxChurn}%</p>
          <p className="text-xs text-gray-500">{clientsEnChurn.toLocaleString('fr-FR')} clients à risque</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#fef3c7' }}>
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Taux de Dormance</p>
          <p className="text-orange-600 mb-1">{tauxDormance}%</p>
          <p className="text-xs text-gray-500">{clientsEnDormance.toLocaleString('fr-FR')} clients inactifs</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#dbeafe' }}>
              <DollarSign className="w-6 h-6" style={{ color: '#201b54' }} />
            </div>
          </div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Encours Total</p>
          <p style={{ color: '#201b54' }} className="mb-1">{formatFCFA(encoursTotal, true)}</p>
          <p className="text-xs text-gray-500">Portefeuille total</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#fee2e2' }}>
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Encours à Risque</p>
          <p className="text-red-600 mb-1">{formatFCFA(encoursRisque, true)}</p>
          <p className="text-xs text-gray-500">
            {encoursTotal > 0 ? ((encoursRisque/encoursTotal)*100).toFixed(1) : 0}% du total
          </p>
        </div>
      </div>

      {/* TOP 10 Clients Critiques */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="mb-4" style={{ color: '#201b54' }}>
          🔴 TOP 10 Clients à Risque (Mélange Particuliers & Entreprises)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200" style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">ID</th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Type</th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Agence</th>
                <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">
                  {selectedSegment === 'Entreprises' ? 'CA Mensuel' : 'Revenu/CA'}
                </th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Churn</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Dormance</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody>
              {clientsCritiques.map((client, idx) => (
                <tr 
                  key={client.id} 
                  className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                  onClick={() => onSelectClient(client)}
                >
                  <td className="py-3 px-4 text-sm text-gray-500">{client.id}</td>
                  <td className="py-3 px-4">
                    <p className="text-sm">
                      {client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`}
                    </p>
                    {client.secteurActivite && (
                      <p className="text-xs text-gray-500">{client.secteurActivite}</p>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded ${getSegmentColor(client.segment)}`}>
                      {client.segment === 'Salariés' ? 'Salarié' : 
                       client.segment === 'Indépendants' ? 'Indépendant' : 
                       'Entreprise'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-700">{client.agence}</td>
                  <td className="py-3 px-4 text-sm text-right">{formatFCFA(client.revenuMensuelFCFA, true)}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs px-2 py-1 rounded ${
                      client.scoreChurn > 70 ? 'bg-red-100 text-red-700' :
                      client.scoreChurn > 40 ? 'bg-orange-100 text-orange-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {client.scoreChurn}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs px-2 py-1 rounded ${
                      client.scoreDormance > 70 ? 'bg-red-100 text-red-700' :
                      client.scoreDormance > 40 ? 'bg-orange-100 text-orange-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {client.scoreDormance}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button 
                      className="text-xs px-3 py-1 rounded-lg text-white hover:opacity-90"
                      style={{ backgroundColor: '#cca026' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectClient(client);
                      }}
                    >
                      Détails
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Graphiques Analytics */}
      <div className="grid grid-cols-2 gap-6">
        {/* Répartition Portefeuille par Segment */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="mb-4" style={{ color: '#201b54' }}>
            Répartition du Portefeuille par Segment
          </h3>
          <p className="text-xs text-gray-500 mb-4">Combien de Salariés vs Entreprises à risque ?</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={portfolioRisqueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="segment" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="total" fill="#201b54" radius={[8, 8, 0, 0]} name="Total Clients" />
              <Bar dataKey="risque" fill="#ef4444" radius={[8, 8, 0, 0]} name="Clients à Risque" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribution par Segment */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="mb-4" style={{ color: '#201b54' }}>Distribution par Segment</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={segmentsData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ segment, count }) => `${segment}: ${count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {segmentsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}