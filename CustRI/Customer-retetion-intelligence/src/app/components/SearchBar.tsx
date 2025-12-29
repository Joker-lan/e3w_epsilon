import { Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Client } from '../data/clientsData';

interface SearchBarProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function SearchBar({ clients, onSelectClient }: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<Client[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (searchTerm.length > 1) {
      const filtered = clients
        .filter(c => 
          c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.id.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 8);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchTerm, clients]);

  const handleSelectClient = (client: Client) => {
    setSearchTerm('');
    setShowSuggestions(false);
    onSelectClient(client);
  };

  return (
    <div className="relative flex-1 max-w-xl">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => searchTerm.length > 1 && setShowSuggestions(true)}
          placeholder="Rechercher un client (nom, prénom, ID)..."
          className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 transition-all"
          style={{ 
            backgroundColor: '#FFFFFF',
            '--tw-ring-color': '#cca026'
          } as React.CSSProperties}
        />
      </div>

      {/* Autocomplétion */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 shadow-xl z-50 overflow-hidden">
          {suggestions.map((client) => (
            <button
              key={client.id}
              onClick={() => handleSelectClient(client)}
              className="w-full px-4 py-3 hover:bg-gray-50 flex items-center justify-between transition-colors border-b border-gray-100 last:border-b-0"
            >
              <div className="text-left">
                <p className="text-sm">
                  {client.prenom} {client.nom}
                </p>
                <p className="text-xs text-gray-500">{client.id} • {client.agence}</p>
              </div>
              <div className="flex gap-2">
                <span 
                  className={`text-xs px-2 py-1 rounded ${
                    client.scoreChurn > 70 ? 'bg-red-100 text-red-700' :
                    client.scoreChurn > 40 ? 'bg-orange-100 text-orange-700' :
                    'bg-green-100 text-green-700'
                  }`}
                >
                  Churn: {client.scoreChurn}%
                </span>
                <span 
                  className={`text-xs px-2 py-1 rounded ${
                    client.scoreDormance > 70 ? 'bg-red-100 text-red-700' :
                    client.scoreDormance > 40 ? 'bg-orange-100 text-orange-700' :
                    'bg-green-100 text-green-700'
                  }`}
                >
                  Dorm: {client.scoreDormance}%
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
