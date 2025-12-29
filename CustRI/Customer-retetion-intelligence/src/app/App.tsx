import { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { SearchBar } from './components/SearchBar';
import { ClientModal } from './components/ClientModal';
import { AnalysisWizard } from './components/AnalysisWizard';
import { HistoriqueLogs } from './components/HistoriqueLogs';
import { generateClients, generateActionLogs, Client } from './data/clientsData';
import { ArrowLeft } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showWizard, setShowWizard] = useState(false);

  // Générer les clients et logs une seule fois
  const clients = useMemo(() => generateClients(), []);
  const actionLogs = useMemo(() => generateActionLogs(clients), [clients]);

  const handleLaunchAnalysis = () => {
    setShowWizard(true);
  };

  const handleCompleteAnalysis = (segments: string[]) => {
    console.log('Analyse complétée pour les segments:', segments);
    // Ici on pourrait filtrer les résultats selon les segments sélectionnés
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F4F6F9' }}>
      {/* Sidebar */}
      <Sidebar activeView={activeView} setActiveView={setActiveView} />

      {/* Main Content */}
      <div className="ml-64 min-h-screen">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.location.href = "http://localhost:5173"}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-[#201b54] transition-colors bg-white hover:bg-gray-50 rounded-lg border border-gray-200 hover:border-[#201b54]/30 shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour à l'accueil
              </button>
              <SearchBar clients={clients} onSelectClient={setSelectedClient} />
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Dernière mise à jour</p>
                <p className="text-xs text-gray-400">29 Déc 2025, 10:45</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-8">
          {activeView === 'dashboard' && (
            <Dashboard 
              clients={clients} 
              onSelectClient={setSelectedClient}
              onLaunchAnalysis={handleLaunchAnalysis}
            />
          )}
          
          {activeView === 'clients' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="mb-4" style={{ color: '#201b54' }}>Listing Complet des Clients</h2>
              <p className="text-gray-500 mb-6">
                Base de données complète : {clients.length.toLocaleString('fr-FR')} clients
              </p>
              
              {/* Tableau des clients */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ backgroundColor: '#F4F6F9' }}>
                      <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">ID</th>
                      <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                      <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Type</th>
                      <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Agence</th>
                      <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Churn</th>
                      <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Dormance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.slice(0, 50).map((client, idx) => (
                      <tr 
                        key={client.id}
                        onClick={() => setSelectedClient(client)}
                        className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                          idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                        }`}
                      >
                        <td className="py-3 px-4 text-sm text-gray-500">{client.id}</td>
                        <td className="py-3 px-4 text-sm">
                          {client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-1 rounded ${
                            client.segment === 'Salariés' ? 'bg-blue-100 text-blue-700' :
                            client.segment === 'Indépendants' ? 'bg-gray-100 text-gray-700' :
                            'bg-purple-100 text-purple-700'
                          }`}>
                            {client.segment === 'Salariés' ? 'Salarié' : 
                             client.segment === 'Indépendants' ? 'Indépendant' : 
                             'Entreprise'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-700">{client.agence}</td>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                Affichage de 1 à 50 sur {clients.length.toLocaleString('fr-FR')} clients
              </p>
            </div>
          )}
          
          {activeView === 'churn' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="mb-4" style={{ color: '#201b54' }}>Analyse Approfondie du Churn</h2>
              <p className="text-gray-500">Module d'analyse détaillée à venir</p>
            </div>
          )}
          
          {activeView === 'dormance' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="mb-4" style={{ color: '#201b54' }}>Analyse de la Dormance</h2>
              <p className="text-gray-500">Module d'analyse détaillée à venir</p>
            </div>
          )}
          
          {activeView === 'analytics' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="mb-4" style={{ color: '#201b54' }}>Analytics Avancés</h2>
              <p className="text-gray-500">Tableaux de bord personnalisés à venir</p>
            </div>
          )}
          
          {activeView === 'historique' && (
            <HistoriqueLogs logs={actionLogs} />
          )}
          
          {activeView === 'settings' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="mb-4" style={{ color: '#201b54' }}>Paramètres</h2>
              <p className="text-gray-500">Configuration du système</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Client */}
      {selectedClient && (
        <ClientModal 
          client={selectedClient} 
          onClose={() => setSelectedClient(null)} 
        />
      )}

      {/* Wizard d'Analyse */}
      {showWizard && (
        <AnalysisWizard 
          onClose={() => setShowWizard(false)}
          onComplete={handleCompleteAnalysis}
        />
      )}
    </div>
  );
}
