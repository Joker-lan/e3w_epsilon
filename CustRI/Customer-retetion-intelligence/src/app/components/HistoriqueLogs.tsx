import { Calendar, User, Activity, TrendingUp } from 'lucide-react';
import { ActionLog } from '../data/clientsData';

interface HistoriqueLogsProps {
  logs: ActionLog[];
}

export function HistoriqueLogs({ logs }: HistoriqueLogsProps) {
  const getTypeColor = (type: ActionLog['typeAction']) => {
    switch (type) {
      case 'Analyse': return 'bg-blue-100 text-blue-700';
      case 'Action Marketing': return 'bg-purple-100 text-purple-700';
      case 'Appel Client': return 'bg-green-100 text-green-700';
      case 'SMS': return 'bg-orange-100 text-orange-700';
      case 'Email': return 'bg-cyan-100 text-cyan-700';
      case 'Visite': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  // Statistiques
  const totalActions = logs.length;
  const actionsAvecImpact = logs.filter(log => log.impactMesure).length;
  const tauxSucces = totalActions > 0 ? ((actionsAvecImpact / totalActions) * 100).toFixed(0) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 style={{ color: '#201b54' }}>Historique & Traçabilité</h1>
        <p className="text-gray-500 mt-1">Journal complet des actions effectuées sur la plateforme</p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5" style={{ color: '#201b54' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Actions</p>
          </div>
          <p style={{ color: '#201b54' }}>{totalActions}</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Avec Impact</p>
          </div>
          <p className="text-green-600">{actionsAvecImpact}</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-5 h-5" style={{ color: '#cca026' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Utilisateurs Actifs</p>
          </div>
          <p style={{ color: '#cca026' }}>
            {new Set(logs.map(l => l.utilisateur)).size}
          </p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5" style={{ color: '#201b54' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Taux de Succès</p>
          </div>
          <p style={{ color: '#201b54' }}>{tauxSucces}%</p>
        </div>
      </div>

      {/* Tableau des logs */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Date/Heure
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Utilisateur
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Type d'Action
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Détail
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Client
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Impact Mesuré
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, idx) => (
                <tr 
                  key={log.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">
                        {formatDate(log.dateHeure)}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white"
                        style={{ backgroundColor: '#201b54' }}
                      >
                        {log.utilisateur.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm text-gray-700">{log.utilisateur}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-xs px-3 py-1 rounded-full ${getTypeColor(log.typeAction)}`}>
                      {log.typeAction}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-700">
                    {log.detail}
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-sm text-gray-700">{log.clientNom}</p>
                      <p className="text-xs text-gray-500">{log.clientId}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {log.impactMesure ? (
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-green-700">{log.impactMesure}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Affichage de 1 à {Math.min(50, logs.length)} sur {logs.length} entrées
          </p>
          <div className="flex gap-2">
            <button 
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors disabled:opacity-50"
              disabled
            >
              Précédent
            </button>
            <button 
              className="px-4 py-2 rounded-lg text-sm text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: '#201b54' }}
            >
              Suivant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
