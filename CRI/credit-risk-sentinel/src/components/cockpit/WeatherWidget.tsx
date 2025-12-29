import { Sun, Cloud, CloudLightning, CloudRain } from "lucide-react";

interface WeatherWidgetProps {
  alertCount: number;
}

export function WeatherWidget({ alertCount }: WeatherWidgetProps) {
  const getWeather = (count: number) => {
    if (count < 5) {
      return {
        icon: Sun,
        label: "Temps calme",
        description: "Risques maîtrisés",
        bgClass: "bg-success/10",
        iconClass: "text-success",
        borderClass: "border-success/20",
      };
    }
    if (count < 15) {
      return {
        icon: Cloud,
        label: "Nuageux",
        description: "Vigilance requise",
        bgClass: "bg-warning/10",
        iconClass: "text-warning",
        borderClass: "border-warning/20",
      };
    }
    if (count < 30) {
      return {
        icon: CloudRain,
        label: "Pluvieux",
        description: "Attention renforcée",
        bgClass: "bg-warning/20",
        iconClass: "text-warning",
        borderClass: "border-warning/30",
      };
    }
    return {
      icon: CloudLightning,
      label: "Orage",
      description: "Situation critique",
      bgClass: "bg-destructive/10",
      iconClass: "text-destructive",
      borderClass: "border-destructive/20",
    };
  };

  const weather = getWeather(alertCount);
  const Icon = weather.icon;

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-xl border shadow-sm animate-fade-in stagger-1 ${weather.bgClass} ${weather.borderClass}`}>
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Météo des Risques</h3>
      
      <div className={`p-4 rounded-full ${weather.bgClass}`}>
        <Icon className={`h-16 w-16 ${weather.iconClass}`} />
      </div>
      
      <div className="mt-4 text-center">
        <p className="font-semibold text-foreground">{weather.label}</p>
        <p className="text-sm text-muted-foreground">{weather.description}</p>
      </div>
      
      <div className="mt-3 text-xs text-muted-foreground">
        {alertCount} alerte{alertCount > 1 ? "s" : ""} active{alertCount > 1 ? "s" : ""}
      </div>
    </div>
  );
}
