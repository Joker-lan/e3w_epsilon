import { useState } from "react";
import { 
  Shield, 
  AlertTriangle, 
  Mail, 
  Smartphone, 
  Bell, 
  Lock, 
  Settings2,
  Flame,
  Info,
  TrendingUp,
  ShieldAlert,
  Gauge,
  Building2
} from "lucide-react";
import { useCreditStore, Rule, RuleCategory, RecipientRole } from "@/stores/creditStore";
import { MainLayout } from "@/components/layout/MainLayout";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const sensitivityLabels = ["Très Strict", "Strict", "Modéré", "Souple", "Laxiste"];

const categoryConfig: Record<RuleCategory, { label: string; icon: React.ElementType; color: string }> = {
  risque: { label: 'Risque', icon: TrendingUp, color: 'text-red-500' },
  fraude: { label: 'Fraude', icon: ShieldAlert, color: 'text-purple-500' },
  ops: { label: 'Opérations', icon: Gauge, color: 'text-blue-500' },
  marche: { label: 'Marché', icon: Building2, color: 'text-amber-500' },
};

const recipientLabels: Record<RecipientRole, string> = {
  dg: 'DG',
  directeurRisques: 'Directeur Risques',
  chefAgence: 'Chef Agence',
  gestionnaire: 'Gestionnaire',
  controleur: 'Contrôleur',
};

const getSeverityIcon = (severity: string, isCritical: boolean) => {
  if (isCritical || severity === 'critical') return <Flame className="h-5 w-5 text-red-500" />;
  if (severity === 'high') return <AlertTriangle className="h-5 w-5 text-orange-500" />;
  return <Info className="h-5 w-5 text-blue-500" />;
};

export default function Sentinel() {
  const { rules, toggleRule, updateRuleSensitivity, updateRuleNotifications, updateRuleRecipients, logDisable } = useCreditStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState<string | null>(null);
  const [pendingRule, setPendingRule] = useState<Rule | null>(null);
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState<RuleCategory | 'all'>('all');
  const { toast } = useToast();

  const handleToggle = (rule: Rule) => {
    if (rule.enabled && rule.isCritical) {
      setPendingRule(rule);
      setModalOpen(true);
      setPassword("");
      setReason("");
      setError("");
    } else {
      toggleRule(rule.id);
      toast({
        title: rule.enabled ? "Règle désactivée" : "Règle activée",
        description: rule.name,
      });
    }
  };

  const confirmDisable = () => {
    if (password !== "EPSILON2025") {
      setError("Mot de passe incorrect.");
      return;
    }
    if (reason.trim().length < 10) {
      setError("Veuillez fournir une justification d'au moins 10 caractères.");
      return;
    }
    if (pendingRule) {
      toggleRule(pendingRule.id);
      logDisable(pendingRule.id, pendingRule.name, reason);
      console.warn(`[SECURITY LOG] Rule "${pendingRule.name}" disabled. Reason: ${reason}`);
      toast({
        title: "Règle critique désactivée",
        description: `${pendingRule.name} - Action enregistrée`,
        variant: "destructive",
      });
    }
    setModalOpen(false);
    setPendingRule(null);
  };

  const handleRecipientToggle = (ruleId: string, recipient: RecipientRole, currentRecipients: RecipientRole[]) => {
    const newRecipients = currentRecipients.includes(recipient)
      ? currentRecipients.filter(r => r !== recipient)
      : [...currentRecipients, recipient];
    updateRuleRecipients(ruleId, newRecipients);
  };

  const filteredRules = activeCategory === 'all' 
    ? rules 
    : rules.filter(r => r.category === activeCategory);

  const stats = {
    total: rules.length,
    active: rules.filter(r => r.enabled).length,
    critical: rules.filter(r => r.isCritical).length,
  };

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Sentinel</h1>
            <p className="text-muted-foreground">Configuration des règles de détection</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-sm">
              <Shield className="h-4 w-4 mr-1 text-accent" />
              {stats.active}/{stats.total} actives
            </Badge>
            <Badge variant="destructive" className="text-sm">
              <Flame className="h-4 w-4 mr-1" />
              {stats.critical} critiques
            </Badge>
          </div>
        </div>

        {/* Category Tabs */}
        <Tabs value={activeCategory} onValueChange={(v) => setActiveCategory(v as RuleCategory | 'all')}>
          <TabsList className="grid grid-cols-5 w-full max-w-2xl">
            <TabsTrigger value="all">Toutes</TabsTrigger>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <TabsTrigger key={key} value={key} className="gap-1">
                <config.icon className={cn("h-4 w-4", config.color)} />
                <span className="hidden sm:inline">{config.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Rules Grid - 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredRules.map((rule, index) => {
            const catConfig = categoryConfig[rule.category];
            const CatIcon = catConfig.icon;
            
            return (
              <Card
                key={rule.id}
                className={cn(
                  "animate-fade-in transition-all",
                  rule.isCritical && "border-l-4 border-l-destructive",
                  !rule.enabled && "opacity-60"
                )}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {getSeverityIcon(rule.severity, rule.isCritical)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <CardTitle className="text-base truncate">{rule.name}</CardTitle>
                          {rule.isCritical && (
                            <Badge variant="destructive" className="text-xs px-1.5 flex-shrink-0">
                              <Lock className="h-3 w-3 mr-1" /> CRITICAL
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            <CatIcon className={cn("h-3 w-3 mr-1", catConfig.color)} />
                            {catConfig.label}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Switch checked={rule.enabled} onCheckedChange={() => handleToggle(rule)} />
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{rule.description}</p>
                </CardHeader>

                {rule.enabled && (
                  <CardContent className="pt-0">
                    <Collapsible open={configOpen === rule.id} onOpenChange={(open) => setConfigOpen(open ? rule.id : null)}>
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground">
                          <Settings2 className="h-4 w-4" />
                          Configuration avancée
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mt-4 space-y-4 animate-fade-in">
                        {/* Sensitivity */}
                        <div>
                          <Label className="text-sm text-muted-foreground">
                            Sensibilité: <span className="font-medium text-foreground">{sensitivityLabels[rule.sensitivity - 1]}</span>
                          </Label>
                          <Slider
                            value={[rule.sensitivity]}
                            min={1}
                            max={5}
                            step={1}
                            onValueChange={([v]) => updateRuleSensitivity(rule.id, v)}
                            className="mt-2"
                          />
                        </div>

                        {/* Notifications */}
                        <div className="space-y-2">
                          <Label className="text-sm text-muted-foreground">Canaux de notification:</Label>
                          <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-2">
                              <Checkbox 
                                checked={rule.notifications.email} 
                                onCheckedChange={(v) => updateRuleNotifications(rule.id, 'email', !!v)} 
                              />
                              <Mail className="h-4 w-4" /><span className="text-sm">Email</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Checkbox 
                                checked={rule.notifications.sms} 
                                onCheckedChange={(v) => updateRuleNotifications(rule.id, 'sms', !!v)} 
                              />
                              <Smartphone className="h-4 w-4" /><span className="text-sm">SMS</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Checkbox 
                                checked={rule.notifications.push} 
                                onCheckedChange={(v) => updateRuleNotifications(rule.id, 'push', !!v)} 
                              />
                              <Bell className="h-4 w-4" /><span className="text-sm">Push</span>
                            </div>
                          </div>
                        </div>

                        {/* Recipients */}
                        <div className="space-y-2">
                          <Label className="text-sm text-muted-foreground">Destinataires des notifications:</Label>
                          <div className="flex flex-wrap gap-2">
                            {(Object.keys(recipientLabels) as RecipientRole[]).map((recipient) => (
                              <Button
                                key={recipient}
                                variant={rule.recipients.includes(recipient) ? "default" : "outline"}
                                size="sm"
                                onClick={() => handleRecipientToggle(rule.id, recipient, rule.recipients)}
                                className="text-xs"
                              >
                                {recipientLabels[recipient]}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Critical Rule Disable Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="border-destructive bg-destructive/5">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" /> Danger - Protection Critique
            </DialogTitle>
            <DialogDescription className="text-destructive/80">
              Vous êtes sur le point de désactiver <strong>{pendingRule?.name}</strong>. Cette action expose le système à des risques majeurs.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Mot de passe de sécurité</Label>
              <Input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="Mot de passe" 
                className="mt-1" 
              />
            </div>
            <div>
              <Label>Justification (obligatoire)</Label>
              <Textarea 
                value={reason} 
                onChange={(e) => setReason(e.target.value)} 
                placeholder="Expliquez pourquoi..." 
                className="mt-1" 
                rows={3} 
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={confirmDisable}>Désactiver la protection</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
