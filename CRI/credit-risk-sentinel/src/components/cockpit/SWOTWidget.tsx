import { TrendingUp, TrendingDown, Target, AlertTriangle } from "lucide-react";
import { useCreditStore } from "@/stores/creditStore";

interface SWOTItem {
  text: string;
}

export function SWOTWidget() {
  const kpis = useCreditStore((state) => state.kpis);

  // Generate SWOT content based on actual data
  const generateSWOT = () => {
    const forces: SWOTItem[] = [];
    const faiblesses: SWOTItem[] = [];
    const opportunites: SWOTItem[] = [];
    const menaces: SWOTItem[] = [];

    // Forces
    if (kpis.percentSain > 65) {
      forces.push({ text: `${kpis.percentSain.toFixed(0)}% du portefeuille en situation saine` });
    }
    if (kpis.healthScore > 70) {
      forces.push({ text: "Score de santé global satisfaisant" });
    }
    forces.push({ text: "Diversification géographique sur 5 agences" });

    // Faiblesses
    if (kpis.percentPAR30 > 15) {
      faiblesses.push({ text: `Taux PAR30 élevé (${kpis.percentPAR30.toFixed(1)}%)` });
    }
    if (kpis.percentPAR90 > 8) {
      faiblesses.push({ text: `Concentration de créances douteuses (${kpis.percentPAR90.toFixed(1)}%)` });
    }
    faiblesses.push({ text: "Provisions ECL en augmentation" });

    // Opportunités
    opportunites.push({ text: "Refinancement des clients sains à taux avantageux" });
    opportunites.push({ text: "Renforcement du scoring prédictif" });
    if (kpis.percentSain > 60) {
      opportunites.push({ text: "Expansion prudente du portefeuille" });
    }

    // Menaces
    if (kpis.alertCount > 10) {
      menaces.push({ text: `${kpis.alertCount} alertes actives requièrent attention` });
    }
    menaces.push({ text: "Contexte macroéconomique incertain" });
    if (kpis.percentPAR90 > 5) {
      menaces.push({ text: "Risque de défaut sur créances anciennes" });
    }

    return { forces, faiblesses, opportunites, menaces };
  };

  const swot = generateSWOT();

  const sections = [
    {
      title: "Forces",
      items: swot.forces,
      icon: TrendingUp,
      bgClass: "bg-success/10",
      borderClass: "border-success/30",
      iconClass: "text-success",
    },
    {
      title: "Faiblesses",
      items: swot.faiblesses,
      icon: TrendingDown,
      bgClass: "bg-destructive/10",
      borderClass: "border-destructive/30",
      iconClass: "text-destructive",
    },
    {
      title: "Opportunités",
      items: swot.opportunites,
      icon: Target,
      bgClass: "bg-accent/10",
      borderClass: "border-accent/30",
      iconClass: "text-accent",
    },
    {
      title: "Menaces",
      items: swot.menaces,
      icon: AlertTriangle,
      bgClass: "bg-warning/10",
      borderClass: "border-warning/30",
      iconClass: "text-warning",
    },
  ];

  return (
    <div className="bg-card rounded-xl border shadow-sm p-6 animate-fade-in stagger-4">
      <h3 className="text-lg font-semibold text-foreground mb-4">Analyse SWOT</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <div
              key={section.title}
              className={`p-4 rounded-lg border ${section.bgClass} ${section.borderClass}`}
              style={{ animationDelay: `${(index + 1) * 100}ms` }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Icon className={`h-4 w-4 ${section.iconClass}`} />
                <h4 className="font-medium text-foreground">{section.title}</h4>
              </div>
              <ul className="space-y-2">
                {section.items.map((item, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-xs mt-1">•</span>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
