import { useState, useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useCreditStore } from "@/stores/creditStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, AlertTriangle, DollarSign, ArrowRight, ArrowDown, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact } from "@/lib/formatters";

type MigrationState = 'Sain' | 'Surveillé' | 'Douteux';

interface MigrationCell {
  from: MigrationState;
  to: MigrationState;
  count: number;
  percentage: number;
}

export default function Analyse() {
  const clients = useCreditStore((state) => state.clients);
  const kpis = useCreditStore((state) => state.kpis);
  
  const [pdIncrease, setPdIncrease] = useState(0);
  
  // Map PAR status to migration states
  const getState = (parStatus: string): MigrationState => {
    switch (parStatus) {
      case 'Sain': return 'Sain';
      case 'PAR30': return 'Surveillé';
      case 'PAR90': return 'Douteux';
      default: return 'Sain';
    }
  };
  
  // Calculate migration matrix from historical data
  const migrationMatrix = useMemo(() => {
    const states: MigrationState[] = ['Sain', 'Surveillé', 'Douteux'];
    const matrix: MigrationCell[] = [];
    
    // Count transitions from M-1 to M using historiquePAR
    const transitions: Record<string, number> = {};
    const fromCounts: Record<MigrationState, number> = { 'Sain': 0, 'Surveillé': 0, 'Douteux': 0 };
    
    clients.forEach(client => {
      if (client.historiquePAR.length >= 2) {
        const fromState = getState(client.historiquePAR[1]); // M-1
        const toState = getState(client.parStatus); // M
        const key = `${fromState}-${toState}`;
        transitions[key] = (transitions[key] || 0) + 1;
        fromCounts[fromState]++;
      }
    });
    
    states.forEach(from => {
      states.forEach(to => {
        const key = `${from}-${to}`;
        const count = transitions[key] || 0;
        const percentage = fromCounts[from] > 0 ? (count / fromCounts[from]) * 100 : 0;
        matrix.push({ from, to, count, percentage });
      });
    });
    
    return matrix;
  }, [clients]);
  
  // What-If simulation: recalculate ECL with increased PD
  const simulatedECL = useMemo(() => {
    const multiplier = 1 + (pdIncrease / 100);
    return clients.reduce((sum, client) => {
      const newPD = Math.min(1, client.pd * multiplier);
      return sum + (client.encours * newPD * client.lgd);
    }, 0);
  }, [clients, pdIncrease]);
  
  const eclDifference = simulatedECL - kpis.totalECL;
  const eclDifferencePercent = (eclDifference / kpis.totalECL) * 100;
  
  // Improved color logic based on severity
  const getCellColor = (from: MigrationState, to: MigrationState, percentage: number) => {
    const states: MigrationState[] = ['Sain', 'Surveillé', 'Douteux'];
    const fromIdx = states.indexOf(from);
    const toIdx = states.indexOf(to);
    
    // Diagonal (stable) = blue/neutral
    if (from === to) {
      if (from === 'Sain') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      if (from === 'Surveillé') return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
    }
    
    // Improvement (moving left/up) = green
    if (toIdx < fromIdx) {
      const intensity = (fromIdx - toIdx) * 20;
      return `bg-green-${Math.min(500, 200 + intensity)}/30 text-green-700 dark:text-green-400`;
    }
    
    // Degradation (moving right/down) = red with intensity based on severity
    // Sain -> Douteux is MOST severe (2 steps) = darkest red
    // Sain -> Surveillé or Surveillé -> Douteux (1 step) = medium red
    const severity = toIdx - fromIdx;
    
    if (severity >= 2) {
      // Sain -> Douteux: MOST CRITICAL - dark red
      return 'bg-red-600 text-white dark:bg-red-700';
    } else if (severity === 1 && from === 'Sain') {
      // Sain -> Surveillé: Orange
      return 'bg-orange-200 text-orange-800 dark:bg-orange-800/50 dark:text-orange-200';
    } else {
      // Surveillé -> Douteux: Red
      return 'bg-red-300 text-red-800 dark:bg-red-800/50 dark:text-red-200';
    }
  };
  
  const getCellIcon = (from: MigrationState, to: MigrationState) => {
    const states: MigrationState[] = ['Sain', 'Surveillé', 'Douteux'];
    const fromIdx = states.indexOf(from);
    const toIdx = states.indexOf(to);
    
    if (fromIdx === toIdx) return <ArrowRight className="h-3 w-3 opacity-50" />;
    if (toIdx < fromIdx) return <ArrowUpRight className="h-3 w-3 text-green-600" />;
    return <ArrowDown className="h-3 w-3 text-red-600" />;
  };
  
  const states: MigrationState[] = ['Sain', 'Surveillé', 'Douteux'];
  
  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Labo d'Analyse</h1>
          <p className="text-muted-foreground">Matrices de migration et simulations de stress</p>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Migration Matrix */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Matrice de Migration (Roll Rate)
              </CardTitle>
              <CardDescription>
                Transitions entre états de risque de M-1 vers M
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto -mx-6 px-6">
                <div className="min-w-[350px]">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="p-2 text-left text-sm font-bold text-muted-foreground border-b whitespace-nowrap">
                          M-1 \ M
                        </th>
                        {states.map(state => (
                          <th key={state} className="p-2 text-center text-sm font-bold border-b min-w-[90px]">
                            <Badge 
                              variant="outline"
                              className={cn(
                                "text-xs font-semibold",
                                state === 'Sain' && 'border-green-500 text-green-600',
                                state === 'Surveillé' && 'border-yellow-500 text-yellow-600',
                                state === 'Douteux' && 'border-red-500 text-red-600'
                              )}
                            >
                              {state}
                            </Badge>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {states.map(fromState => (
                        <tr key={fromState}>
                          <td className="p-2 text-sm font-bold border-r">
                            <Badge 
                              variant="outline"
                              className={cn(
                                "text-xs font-semibold",
                                fromState === 'Sain' && 'border-green-500 text-green-600',
                                fromState === 'Surveillé' && 'border-yellow-500 text-yellow-600',
                                fromState === 'Douteux' && 'border-red-500 text-red-600'
                              )}
                            >
                              {fromState}
                            </Badge>
                          </td>
                          {states.map(toState => {
                            const cell = migrationMatrix.find(c => c.from === fromState && c.to === toState);
                            const colorClass = getCellColor(fromState, toState, cell?.percentage || 0);
                            
                            return (
                              <td 
                                key={toState} 
                                className={cn(
                                  "p-3 text-center border transition-all hover:scale-105 cursor-default rounded-sm",
                                  colorClass
                                )}
                              >
                                <div className="flex items-center justify-center gap-1">
                                  {getCellIcon(fromState, toState)}
                                  <span className="font-bold text-lg">{cell?.count || 0}</span>
                                </div>
                                <div className="text-xs opacity-80 font-medium">
                                  {(cell?.percentage || 0).toFixed(1)}%
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500/30" />
                  <span>Amélioration</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900/30" />
                  <span>Stable Sain</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-orange-200" />
                  <span>Dégradation légère</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-300" />
                  <span>Dégradation</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-600" />
                  <span className="font-semibold">Critique (Sain→Douteux)</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* What-If Simulation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Simulation What-If
              </CardTitle>
              <CardDescription>
                Impact d'une augmentation de la probabilité de défaut
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Augmentation PD</span>
                  <Badge variant="outline" className="text-lg px-3">
                    +{pdIncrease}%
                  </Badge>
                </div>
                <Slider
                  value={[pdIncrease]}
                  onValueChange={(value) => setPdIncrease(value[0])}
                  max={20}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>+0%</span>
                  <span>+5%</span>
                  <span>+10%</span>
                  <span>+15%</span>
                  <span>+20%</span>
                </div>
              </div>
              
              {/* Results */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <DollarSign className="h-4 w-4" />
                      <span className="truncate">ECL Actuel</span>
                    </div>
                    <div className="text-xl md:text-2xl font-bold break-words">
                      {formatCurrencyCompact(kpis.totalECL)}
                    </div>
                  </CardContent>
                </Card>
                
                <Card className={cn(
                  "transition-all",
                  pdIncrease > 0 ? "bg-destructive/10 border-destructive/30" : "bg-muted/50"
                )}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <TrendingUp className="h-4 w-4" />
                      <span className="truncate">ECL Simulé</span>
                    </div>
                    <div className="text-xl md:text-2xl font-bold break-words">
                      {formatCurrencyCompact(simulatedECL)}
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Impact */}
              {pdIncrease > 0 && (
                <Card className="bg-gradient-to-r from-destructive/5 to-destructive/10 border-destructive/20 animate-fade-in">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <div className="text-sm text-muted-foreground">Impact sur l'ECL</div>
                        <div className="text-lg md:text-xl font-bold text-destructive flex items-center gap-2">
                          <TrendingDown className="h-5 w-5 rotate-180 flex-shrink-0" />
                          <span className="break-words">+{formatCurrencyCompact(eclDifference)}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Variation</div>
                        <Badge variant="destructive" className="text-base md:text-lg">
                          +{eclDifferencePercent.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* Warning */}
              {pdIncrease >= 10 && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 animate-fade-in">
                  <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm min-w-0">
                    <p className="font-medium text-amber-700">Scénario de stress élevé</p>
                    <p className="text-amber-600/80 break-words">
                      Une augmentation de +{pdIncrease}% de la PD représente un scénario de stress significatif.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-green-500/10">
            <CardContent className="p-4 text-center">
              <div className="text-2xl md:text-3xl font-bold text-green-600">
                {migrationMatrix.find(c => c.from === 'Surveillé' && c.to === 'Sain')?.count || 0}
              </div>
              <div className="text-sm text-muted-foreground font-medium">Clients améliorés</div>
              <div className="text-xs text-green-600 flex items-center justify-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3" />
                Surveillé → Sain
              </div>
            </CardContent>
          </Card>
          <Card className="bg-blue-500/10">
            <CardContent className="p-4 text-center">
              <div className="text-2xl md:text-3xl font-bold text-blue-600">
                {migrationMatrix.filter(c => c.from === c.to).reduce((sum, c) => sum + c.count, 0)}
              </div>
              <div className="text-sm text-muted-foreground font-medium">Clients stables</div>
              <div className="text-xs text-blue-600 flex items-center justify-center gap-1 mt-1">
                <ArrowRight className="h-3 w-3" />
                Même catégorie
              </div>
            </CardContent>
          </Card>
          <Card className="bg-red-500/10">
            <CardContent className="p-4 text-center">
              <div className="text-2xl md:text-3xl font-bold text-red-600">
                {migrationMatrix.find(c => c.from === 'Sain' && c.to === 'Douteux')?.count || 0}
              </div>
              <div className="text-sm text-muted-foreground font-medium">Dégradation Critique</div>
              <div className="text-xs text-red-600 flex items-center justify-center gap-1 mt-1">
                <ArrowDown className="h-3 w-3" />
                Sain → Douteux
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
