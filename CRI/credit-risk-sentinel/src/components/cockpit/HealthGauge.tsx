import { useCreditStore } from "@/stores/creditStore";

interface HealthGaugeProps {
  score: number;
}

export function HealthGauge({ score }: HealthGaugeProps) {
  // Couleur selon le score
  const getColor = (score: number) => {
    if (score >= 75) return "text-success";
    if (score >= 50) return "text-warning";
    return "text-destructive";
  };

  const getLabel = (score: number) => {
    if (score >= 75) return "Excellent";
    if (score >= 50) return "Modéré";
    return "Critique";
  };

  // Calculate stroke dashoffset for the circular gauge
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-card rounded-xl border shadow-sm animate-fade-in">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Global Health Score</h3>
      
      <div className="relative">
        <svg className="w-40 h-40 transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            className="text-muted/30"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            className={`${getColor(score)} transition-all duration-1000 ease-out`}
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: strokeDashoffset,
            }}
          />
        </svg>
        
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${getColor(score)}`}>
            {Math.round(score)}
          </span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>
      
      <div className={`mt-4 px-3 py-1 rounded-full text-sm font-medium ${
        score >= 75 ? "bg-success/10 text-success" :
        score >= 50 ? "bg-warning/10 text-warning" :
        "bg-destructive/10 text-destructive"
      }`}>
        {getLabel(score)}
      </div>
    </div>
  );
}
