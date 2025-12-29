import { useState, useMemo } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useAlertStore, GroupedAlert, AlertClient, AlertStatus, AlertCriticality } from "@/stores/alertStore";
import { useCreditStore } from "@/stores/creditStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  AlertTriangle, 
  Eye, 
  CheckCircle, 
  MessageSquare, 
  Ban, 
  XCircle,
  User,
  Users,
  ArrowRight,
  Search,
  CalendarIcon,
  Download,
  Flame,
  Info,
  Users2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { formatDate, formatCurrency } from "@/lib/formatters";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const criticalityConfig: Record<AlertCriticality, { label: string; className: string; icon: React.ElementType }> = {
  critical: { label: 'CRITIQUE', className: 'bg-destructive text-destructive-foreground', icon: Flame },
  high: { label: 'ÉLEVÉ', className: 'bg-orange-500 text-white', icon: AlertTriangle },
  medium: { label: 'MOYEN', className: 'bg-yellow-500 text-black', icon: Info },
  low: { label: 'FAIBLE', className: 'bg-blue-500 text-white', icon: Info },
};

const statusConfig: Record<AlertStatus, { label: string; icon: React.ElementType; className: string }> = {
  active: { label: 'Actif', icon: AlertTriangle, className: 'text-destructive bg-destructive/10' },
  observation: { label: 'Observation', icon: Eye, className: 'text-orange-500 bg-orange-500/10' },
  resolved: { label: 'Résolu', icon: CheckCircle, className: 'text-green-500 bg-green-500/10' },
};

type CriticalityFilter = 'all' | 'critical' | 'high' | 'moderate';
type StatusFilter = 'all' | 'observation' | 'resolved';

export default function Alertes() {
  const groupedAlerts = useAlertStore((state) => state.groupedAlerts);
  const clients = useCreditStore((state) => state.clients);
  const { updateGroupedAlertStatus } = useAlertStore();
  
  const [selectedGroup, setSelectedGroup] = useState<GroupedAlert | null>(null);
  const [selectedClient, setSelectedClient] = useState<AlertClient | null>(null);
  
  // Filters
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [criticalityFilter, setCriticalityFilter] = useState<CriticalityFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Filtered alerts
  const filteredAlerts = useMemo(() => {
    let result = groupedAlerts;
    
    // Date filter
    if (dateFilter) {
      const filterDate = format(dateFilter, 'yyyy-MM-dd');
      result = result.filter(a => format(a.date, 'yyyy-MM-dd') === filterDate);
    }
    
    // Criticality filter
    if (criticalityFilter !== 'all') {
      if (criticalityFilter === 'moderate') {
        result = result.filter(a => a.criticality === 'medium' || a.criticality === 'low');
      } else {
        result = result.filter(a => a.criticality === criticalityFilter);
      }
    }
    
    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(a => a.status === statusFilter);
    }
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(a => 
        a.label.toLowerCase().includes(query) ||
        a.clients.some(c => c.clientName.toLowerCase().includes(query))
      );
    }
    
    return result;
  }, [groupedAlerts, dateFilter, criticalityFilter, statusFilter, searchQuery]);
  
  // Stats
  const stats = {
    total: groupedAlerts.length,
    totalClients: groupedAlerts.reduce((sum, g) => sum + g.clients.length, 0),
    critical: groupedAlerts.filter(a => a.criticality === 'critical' && a.status === 'active').length,
    high: groupedAlerts.filter(a => a.criticality === 'high' && a.status === 'active').length,
    observation: groupedAlerts.filter(a => a.status === 'observation').length,
    resolved: groupedAlerts.filter(a => a.status === 'resolved').length,
  };

  const handleAction = (action: 'sms' | 'block' | 'falsePositive', client: AlertClient) => {
    switch (action) {
      case 'sms':
        toast.success(`SMS envoyé au client ${client.clientName}`);
        break;
      case 'block':
        toast.warning(`Compte de ${client.clientName} mis en observation`);
        break;
      case 'falsePositive':
        toast.info(`Alerte marquée comme faux positif`);
        break;
    }
  };

  const handleStatusChange = (groupId: string, newStatus: AlertStatus) => {
    updateGroupedAlertStatus(groupId, newStatus);
    toast.success(`Statut mis à jour: ${statusConfig[newStatus].label}`);
  };

  const exportClientsCSV = (group: GroupedAlert) => {
    const headers = ['ID Client', 'Nom', 'Agence', 'Encours', 'ECL', 'Jours Retard'];
    const rows = group.clients.map(c => [
      c.clientId,
      c.clientName,
      c.agence,
      c.encours.toFixed(0),
      c.ecl.toFixed(0),
      c.joursRetard.toString(),
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `alerte_${group.label.replace(/\s+/g, '_')}_${format(group.date, 'yyyy-MM-dd')}.csv`;
    link.click();
    toast.success('Export CSV téléchargé');
  };

  const getClientDetails = (clientId: string) => {
    return clients.find(c => c.id === clientId);
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Centre d'Opérations</h1>
          <p className="text-muted-foreground">Gestion et suivi des alertes de risque</p>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-xs text-muted-foreground">Alertes groupées</div>
              <div className="text-xs text-muted-foreground mt-1">
                <Users2 className="h-3 w-3 inline mr-1" />
                {stats.totalClients} clients
              </div>
            </CardContent>
          </Card>
          <Card className="bg-destructive/10">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-destructive">{stats.critical}</div>
              <div className="text-xs text-muted-foreground">Critiques actives</div>
            </CardContent>
          </Card>
          <Card className="bg-orange-500/10">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-500">{stats.observation}</div>
              <div className="text-xs text-muted-foreground">En observation</div>
            </CardContent>
          </Card>
          <Card className="bg-green-500/10">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-500">{stats.resolved}</div>
              <div className="text-xs text-muted-foreground">Résolues</div>
            </CardContent>
          </Card>
        </div>
        
        {/* Filters - 3 Zones */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Zone 1: Date Picker */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Filtrer par date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <CalendarIcon className="h-4 w-4" />
                      {dateFilter ? format(dateFilter, 'dd MMM yyyy', { locale: fr }) : 'Toutes les dates'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateFilter}
                      onSelect={setDateFilter}
                      locale={fr}
                    />
                    {dateFilter && (
                      <div className="p-2 border-t">
                        <Button variant="ghost" size="sm" className="w-full" onClick={() => setDateFilter(undefined)}>
                          Effacer
                        </Button>
                      </div>
                    )}
                  </PopoverContent>
                </Popover>
              </div>
              
              {/* Zone 2: Criticality Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Criticité</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'all', label: 'Toutes', color: 'bg-primary' },
                    { key: 'critical', label: 'Critiques', color: 'bg-destructive' },
                    { key: 'high', label: 'Élevées', color: 'bg-orange-500' },
                    { key: 'moderate', label: 'Modérées', color: 'bg-yellow-500' },
                  ].map((filter) => (
                    <Button
                      key={filter.key}
                      variant={criticalityFilter === filter.key ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCriticalityFilter(filter.key as CriticalityFilter)}
                      className={cn(
                        "transition-all",
                        criticalityFilter === filter.key && filter.key !== 'all' && filter.color
                      )}
                    >
                      {filter.label}
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Zone 3: Status Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">État</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'all', label: 'Tous', color: 'bg-primary' },
                    { key: 'observation', label: 'Observation', color: 'bg-orange-500' },
                    { key: 'resolved', label: 'Résolues', color: 'bg-green-500' },
                  ].map((filter) => (
                    <Button
                      key={filter.key}
                      variant={statusFilter === filter.key ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setStatusFilter(filter.key as StatusFilter)}
                      className={cn(
                        "transition-all",
                        statusFilter === filter.key && filter.key !== 'all' && filter.color
                      )}
                    >
                      {filter.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Search */}
            <div className="mt-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par titre d'alerte ou nom client..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Grouped Alerts Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Alertes Groupées ({filteredAlerts.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[200px] text-center font-bold">Libellé Alerte</TableHead>
                    <TableHead className="w-[100px] text-center font-bold">Criticité</TableHead>
                    <TableHead className="w-[120px] text-center font-bold">Clients</TableHead>
                    <TableHead className="w-[100px] text-center font-bold">Date</TableHead>
                    <TableHead className="w-[120px] text-center font-bold">Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAlerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Aucune alerte trouvée
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAlerts.map((group) => {
                      const CritIcon = criticalityConfig[group.criticality].icon;
                      const StatusIcon = statusConfig[group.status].icon;
                      return (
                        <TableRow 
                          key={group.id} 
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedGroup(group)}
                        >
                          <TableCell className="font-medium text-center">
                            <div className="flex items-center justify-center gap-2">
                              <CritIcon className={cn("h-4 w-4 flex-shrink-0", 
                                group.criticality === 'critical' && 'text-destructive',
                                group.criticality === 'high' && 'text-orange-500',
                                group.criticality === 'medium' && 'text-yellow-600'
                              )} />
                              <span className="line-clamp-1">{group.label}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge className={cn("text-xs", criticalityConfig[group.criticality].className)}>
                              {criticalityConfig[group.criticality].label}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary" className="gap-1">
                              <Users2 className="h-3 w-3" />
                              {group.clients.length} clients
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center whitespace-nowrap text-sm">
                            {formatDate(group.date)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={cn("gap-1", statusConfig[group.status].className)}>
                              <StatusIcon className="h-3 w-3" />
                              {statusConfig[group.status].label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        {/* Level 1 Modal: Clients List */}
        <Dialog open={!!selectedGroup && !selectedClient} onOpenChange={() => setSelectedGroup(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 flex-wrap">
                <Badge className={selectedGroup ? criticalityConfig[selectedGroup.criticality].className : ''}>
                  {selectedGroup && criticalityConfig[selectedGroup.criticality].label}
                </Badge>
                <span className="break-words">{selectedGroup?.label}</span>
                <span className="text-muted-foreground text-sm">
                  - {selectedGroup && formatDate(selectedGroup.date)}
                </span>
              </DialogTitle>
              <DialogDescription>
                {selectedGroup?.clients.length} clients concernés par cette alerte
              </DialogDescription>
            </DialogHeader>
            
            {selectedGroup && (
              <div className="space-y-4">
                {/* Export Button */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    {selectedGroup.status !== 'resolved' && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="text-green-600 border-green-600"
                          onClick={() => handleStatusChange(selectedGroup.id, 'resolved')}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Résoudre tout
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline" 
                          className="text-orange-600 border-orange-600"
                          onClick={() => handleStatusChange(selectedGroup.id, 'observation')}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Observer
                        </Button>
                      </>
                    )}
                  </div>
                  <Button size="sm" variant="outline" onClick={() => exportClientsCSV(selectedGroup)}>
                    <Download className="h-4 w-4 mr-2" />
                    Exporter CSV
                  </Button>
                </div>
                
                {/* Clients Table */}
                <div className="overflow-x-auto border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-center font-bold">Client</TableHead>
                        <TableHead className="text-center font-bold">Agence</TableHead>
                        <TableHead className="text-center font-bold">Encours</TableHead>
                        <TableHead className="text-center font-bold">ECL</TableHead>
                        <TableHead className="text-center font-bold">Retard</TableHead>
                        <TableHead className="text-center font-bold">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedGroup.clients.map((client) => (
                        <TableRow 
                          key={client.clientId} 
                          className="cursor-pointer hover:bg-muted/50"
                          onClick={() => setSelectedClient(client)}
                        >
                          <TableCell className="text-center">
                            <div className="flex flex-col items-center">
                              <span className="font-medium">{client.clientName}</span>
                              <span className="text-xs text-muted-foreground">{client.clientId}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">{client.agence}</TableCell>
                          <TableCell className="text-center font-medium">
                            {formatCurrency(client.encours)}
                          </TableCell>
                          <TableCell className="text-center text-destructive font-medium">
                            {formatCurrency(client.ecl)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={client.joursRetard > 60 ? 'destructive' : 'secondary'}>
                              {client.joursRetard}j
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex justify-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button size="sm" variant="ghost" onClick={() => handleAction('sms', client)} title="SMS">
                                <MessageSquare className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleAction('block', client)} title="Bloquer">
                                <Ban className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
        
        {/* Level 2 Modal: Client Investigation */}
        <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Fiche d'Investigation
              </DialogTitle>
              <DialogDescription>
                {selectedClient?.clientName} ({selectedClient?.clientId})
              </DialogDescription>
            </DialogHeader>
            
            {selectedClient && (
              <Tabs defaultValue="raci" className="mt-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="raci">Matrice RACI</TabsTrigger>
                  <TabsTrigger value="patient-zero">Patient Zéro</TabsTrigger>
                  <TabsTrigger value="details">Détails</TabsTrigger>
                </TabsList>
                
                <TabsContent value="raci" className="mt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Card className="border-blue-500/30 bg-blue-500/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-blue-600">R - Responsible</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="font-medium break-words">{selectedClient.raci.responsible}</p>
                        <p className="text-xs text-muted-foreground">Exécute la tâche</p>
                      </CardContent>
                    </Card>
                    <Card className="border-purple-500/30 bg-purple-500/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-purple-600">A - Accountable</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="font-medium break-words">{selectedClient.raci.accountable}</p>
                        <p className="text-xs text-muted-foreground">Approuve et valide</p>
                      </CardContent>
                    </Card>
                    <Card className="border-amber-500/30 bg-amber-500/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-amber-600">C - Consulted</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-1">
                          {selectedClient.raci.consulted.map((c, i) => (
                            <li key={i} className="text-sm truncate">• {c}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                    <Card className="border-green-500/30 bg-green-500/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-green-600">I - Informed</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-1">
                          {selectedClient.raci.informed.map((i, idx) => (
                            <li key={idx} className="text-sm truncate">• {i}</li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="patient-zero" className="mt-4">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 py-8">
                    {/* Garant */}
                    {selectedClient.garant ? (
                      <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50 min-w-[120px]">
                        <Users className="h-10 w-10 text-blue-500" />
                        <span className="font-medium text-center break-words">{selectedClient.garant.nom}</span>
                        <Badge variant="outline" className="text-xs">{selectedClient.garant.relation}</Badge>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/30 opacity-50 min-w-[120px]">
                        <Users className="h-10 w-10" />
                        <span className="text-sm text-muted-foreground">Pas de garant</span>
                      </div>
                    )}
                    
                    <ArrowRight className="h-6 w-6 text-muted-foreground hidden sm:block" />
                    
                    {/* Client Principal */}
                    <div className="flex flex-col items-center gap-2 p-6 rounded-lg bg-primary/10 border-2 border-primary min-w-[140px]">
                      <User className="h-12 w-12 text-primary" />
                      <span className="font-bold text-lg text-center break-words">{selectedClient.clientName}</span>
                      <Badge>{selectedClient.clientId}</Badge>
                      <span className="text-xs text-muted-foreground">Patient Zéro</span>
                    </div>
                    
                    <ArrowRight className="h-6 w-6 text-muted-foreground hidden sm:block" />
                    
                    {/* Parrain */}
                    {selectedClient.parrain ? (
                      <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/50 min-w-[120px]">
                        <User className="h-10 w-10 text-amber-500" />
                        <span className="font-medium text-center break-words">{selectedClient.parrain.nom}</span>
                        <Badge variant="outline" className="text-xs">{selectedClient.parrain.relation}</Badge>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 p-4 rounded-lg bg-muted/30 opacity-50 min-w-[120px]">
                        <User className="h-10 w-10" />
                        <span className="text-sm text-muted-foreground">Pas de parrain</span>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="details" className="mt-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="text-sm text-muted-foreground">Encours (EAD)</div>
                          <div className="text-xl font-bold">{formatCurrency(selectedClient.encours)}</div>
                        </CardContent>
                      </Card>
                      <Card className="bg-destructive/10">
                        <CardContent className="p-4">
                          <div className="text-sm text-muted-foreground">Provision (ECL)</div>
                          <div className="text-xl font-bold text-destructive">{formatCurrency(selectedClient.ecl)}</div>
                        </CardContent>
                      </Card>
                    </div>
                    <Card>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Agence</span>
                          <span className="font-medium">{selectedClient.agence}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Jours de retard</span>
                          <Badge variant={selectedClient.joursRetard > 60 ? 'destructive' : 'secondary'}>
                            {selectedClient.joursRetard} jours
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Dernier remboursement</span>
                          <span className="font-medium">
                            {selectedClient.dernierRemboursement 
                              ? formatDate(selectedClient.dernierRemboursement)
                              : 'N/A'}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            )}
            
            {/* Actions */}
            {selectedClient && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
                <Button size="sm" onClick={() => handleAction('sms', selectedClient)}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Envoyer SMS
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleAction('block', selectedClient)}>
                  <Ban className="h-4 w-4 mr-2" />
                  Bloquer Compte
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleAction('falsePositive', selectedClient)}>
                  <XCircle className="h-4 w-4 mr-2" />
                  Faux Positif
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
