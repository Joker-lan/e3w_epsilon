import { useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useCreditStore } from "@/stores/creditStore";
import { useAlertStore } from "@/stores/alertStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MapPin, AlertTriangle, Clock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact } from "@/lib/formatters";

// Cameroon cities for heatmap
const cameroonCities = [
  { name: 'Douala', region: 'Littoral' },
  { name: 'Yaoundé', region: 'Centre' },
  { name: 'Bafoussam', region: 'Ouest' },
  { name: 'Garoua', region: 'Nord' },
  { name: 'Kribi', region: 'Sud' },
];

export default function Supervision() {
  const clients = useCreditStore((state) => state.clients);
  const alerts = useAlertStore((state) => state.alerts);

  // Calculate city statistics
  const cityStats = useMemo(() => {
    return cameroonCities.map((city) => {
      const cityClients = clients.filter((c) => c.agence === city.name);
      const cityAlerts = alerts.filter((a) => {
        const client = clients.find((c) => c.id === a.clientId);
        return client?.agence === city.name;
      });
      const criticalAlerts = cityAlerts.filter((a) => a.criticality === 'critical' && a.status === 'active');
      const activeAlerts = cityAlerts.filter((a) => a.status === 'active');
      const totalECL = cityClients.reduce((sum, c) => sum + c.ecl, 0);
      const par30Count = cityClients.filter((c) => c.parStatus === 'PAR30').length;
      const par90Count = cityClients.filter((c) => c.parStatus === 'PAR90').length;

      return {
        ...city,
        clientCount: cityClients.length,
        activeAlerts: activeAlerts.length,
        criticalAlerts: criticalAlerts.length,
        totalECL,
        par30Count,
        par90Count,
        riskLevel: criticalAlerts.length > 5 ? 'critical' : criticalAlerts.length > 2 ? 'high' : activeAlerts.length > 5 ? 'medium' : 'low',
      };
    });
  }, [clients, alerts]);

  // Simulated process anomalies (forced credit approvals)
  const processAnomalies = useMemo(() => {
    return cameroonCities.map((city) => ({
      agency: city.name,
      forcedCredits: Math.floor(Math.random() * 8),
      negativeOpinions: Math.floor(Math.random() * 12),
      bypassedControls: Math.floor(Math.random() * 3),
    })).filter((a) => a.forcedCredits > 0 || a.bypassedControls > 0);
  }, []);

  // Average resolution times by agency
  const bottlenecks = useMemo(() => {
    return cameroonCities.map((city) => {
      const avgDays = Math.floor(2 + Math.random() * 10);
      return {
        agency: city.name,
        avgResolutionDays: avgDays,
        pendingAlerts: Math.floor(Math.random() * 15),
        status: avgDays > 7 ? 'critical' : avgDays > 4 ? 'warning' : 'good',
      };
    }).sort((a, b) => b.avgResolutionDays - a.avgResolutionDays);
  }, []);

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-destructive text-destructive-foreground';
      case 'high':
        return 'bg-orange-500 text-white';
      case 'medium':
        return 'bg-yellow-500 text-black';
      default:
        return 'bg-green-500 text-white';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'text-destructive';
      case 'warning':
        return 'text-orange-500';
      default:
        return 'text-green-500';
    }
  };

  return (
    <MainLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Supervision</h1>
          <p className="text-muted-foreground">Monitoring des agences Cameroun</p>
        </div>

        {/* Heatmap Cameroun */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" />
              Heatmap Cameroun
            </CardTitle>
            <CardDescription>Situation des risques par ville</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {cityStats.map((city, index) => (
                <div
                  key={city.name}
                  className={cn(
                    "relative p-4 rounded-xl text-center transition-all duration-300 hover:scale-105 cursor-pointer animate-fade-in",
                    getRiskColor(city.riskLevel)
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="absolute -top-2 -right-2">
                    {city.criticalAlerts > 0 && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-bold animate-pulse">
                        {city.criticalAlerts}
                      </span>
                    )}
                  </div>
                  <MapPin className="h-8 w-8 mx-auto mb-2 opacity-80" />
                  <div className="font-bold truncate">{city.name}</div>
                  <div className="text-xs opacity-90 truncate">{city.region}</div>
                  <div className="mt-2 text-xs">
                    <span className="font-medium">{city.clientCount}</span> clients
                  </div>
                  <div className="text-xs">
                    <span className="font-medium">{city.activeAlerts}</span> alertes
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-destructive" />
                <span>Critique (&gt;5 alertes critiques)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-orange-500" />
                <span>Élevé (3-5 critiques)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-yellow-500" />
                <span>Moyen (&gt;5 actives)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-500" />
                <span>Sous contrôle</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Anomalies Processus */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Anomalies Processus
              </CardTitle>
              <CardDescription>Forçages d'octroi et contrôles contournés</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto -mx-6">
                <div className="min-w-[400px] px-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Agence</TableHead>
                        <TableHead className="text-center">Crédits Forcés</TableHead>
                        <TableHead className="text-center">Avis Négatifs</TableHead>
                        <TableHead className="text-center">Contrôles</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {processAnomalies.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            Aucune anomalie détectée
                          </TableCell>
                        </TableRow>
                      ) : (
                        processAnomalies.map((anomaly) => (
                          <TableRow key={anomaly.agency}>
                            <TableCell className="font-medium">{anomaly.agency}</TableCell>
                            <TableCell className="text-center">
                              <Badge variant={anomaly.forcedCredits > 3 ? 'destructive' : 'secondary'}>
                                {anomaly.forcedCredits}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <span className="text-muted-foreground">{anomaly.negativeOpinions}</span>
                            </TableCell>
                            <TableCell className="text-center">
                              {anomaly.bypassedControls > 0 ? (
                                <Badge variant="destructive">
                                  <Zap className="h-3 w-3 mr-1" />
                                  {anomaly.bypassedControls}
                                </Badge>
                              ) : (
                                <span className="text-green-500">✓</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Goulots d'étranglement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-500" />
                Goulots d'Étranglement
              </CardTitle>
              <CardDescription>Temps moyen de résolution par agence</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {bottlenecks.map((item) => (
                  <div
                    key={item.agency}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          "w-2 h-8 rounded-full flex-shrink-0",
                          item.status === 'critical' ? 'bg-destructive' :
                          item.status === 'warning' ? 'bg-orange-500' : 'bg-green-500'
                        )}
                      />
                      <div className="min-w-0">
                        <div className="font-medium truncate">{item.agency}</div>
                        <div className="text-xs text-muted-foreground">
                          {item.pendingAlerts} alertes en attente
                        </div>
                      </div>
                    </div>
                    <div className={cn("text-right flex-shrink-0 ml-2", getStatusColor(item.status))}>
                      <div className="text-xl font-bold">{item.avgResolutionDays}j</div>
                      <div className="text-xs opacity-70">moy.</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* City Stats Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Récapitulatif par Agence</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-6">
              <div className="min-w-[600px] px-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ville</TableHead>
                      <TableHead className="text-right">Clients</TableHead>
                      <TableHead className="text-right">PAR30</TableHead>
                      <TableHead className="text-right">PAR90</TableHead>
                      <TableHead className="text-right">ECL Total</TableHead>
                      <TableHead className="text-right">Alertes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cityStats.map((city) => (
                      <TableRow key={city.name}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <div className={cn("w-2 h-2 rounded-full", getRiskColor(city.riskLevel))} />
                            <span className="truncate">{city.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{city.clientCount}</TableCell>
                        <TableCell className="text-right text-orange-500">{city.par30Count}</TableCell>
                        <TableCell className="text-right text-destructive">{city.par90Count}</TableCell>
                        <TableCell className="text-right whitespace-nowrap">{formatCurrencyCompact(city.totalECL)}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant={city.activeAlerts > 5 ? 'destructive' : 'secondary'}>
                            {city.activeAlerts}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
