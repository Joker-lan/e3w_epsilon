import { LayoutDashboard, Users, TrendingDown, AlertTriangle, Settings, BarChart3, History } from 'lucide-react';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

export function Sidebar({ activeView, setActiveView }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Listing Clients', icon: Users },
    { id: 'churn', label: 'Analyse Churn', icon: TrendingDown },
    { id: 'dormance', label: 'Dormance', icon: AlertTriangle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'historique', label: 'Historique', icon: History },
    { id: 'settings', label: 'Paramètres', icon: Settings },
  ];

  return (
    <div className="w-64 h-screen fixed left-0 top-0 flex flex-col" style={{ backgroundColor: '#201b54' }}>
      {/* Logo / Header */}
      <div className="p-6 border-b border-white/10">
        <h1 className="text-white tracking-tight">E3W</h1>
        <p className="text-xs text-white/60 mt-1">Customer Retention</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
              style={isActive ? { backgroundColor: '#cca026' } : {}}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: '#cca026' }}>
            AD
          </div>
          <div>
            <p className="text-white text-sm">Admin</p>
            <p className="text-white/60 text-xs">admin@bank.cm</p>
          </div>
        </div>
      </div>
    </div>
  );
}