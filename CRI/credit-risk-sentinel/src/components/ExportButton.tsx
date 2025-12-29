import { Download, FileText, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCreditStore } from "@/stores/creditStore";
import { useAlertStore } from "@/stores/alertStore";
import { toast } from "sonner";
import { formatCurrency, formatCurrencyCompact, formatDateTime } from "@/lib/formatters";

export function ExportButton() {
  const disableLogs = useCreditStore((state) => state.disableLogs);
  const clients = useCreditStore((state) => state.clients);
  const kpis = useCreditStore((state) => state.kpis);
  const alerts = useAlertStore((state) => state.alerts);

  const exportDailyReportCSV = () => {
    // Headers
    const headers = [
      'ID Client',
      'Nom',
      'Agence',
      'Segment',
      'PAR Status',
      'Jours Retard',
      'Encours (FCFA)',
      'ECL (FCFA)',
      'PD (%)',
      'LGD (%)',
      'Alertes du Jour',
    ];

    // Get today's alerts per client
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const rows = clients.map((client) => {
      const clientAlerts = alerts.filter(
        (a) => a.clientId === client.id && a.date >= today
      );
      const alertLabels = clientAlerts.map((a) => a.label).join(' | ') || 'Aucune';

      return [
        client.id,
        `"${client.nom}"`,
        client.agence,
        client.segment,
        client.parStatus,
        client.joursRetard,
        Math.round(client.encours),
        Math.round(client.ecl),
        (client.pd * 100).toFixed(2),
        (client.lgd * 100).toFixed(2),
        `"${alertLabels}"`,
      ];
    });

    const csvContent = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');

    // Add BOM for Excel UTF-8 compatibility
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `epsilon_rapport_journalier_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast.success('Rapport journalier CSV exporté');
  };

  const exportAuditLogCSV = () => {
    const headers = ['Date', 'Heure', 'Utilisateur', 'Rule ID', 'Règle', 'Motif'];
    const rows = disableLogs.map((log) => [
      log.timestamp.toLocaleDateString('fr-FR'),
      log.timestamp.toLocaleTimeString('fr-FR'),
      'Admin',
      log.ruleId,
      `"${log.ruleName}"`,
      `"${log.reason.replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `epsilon_audit_log_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast.success('Audit Log CSV exporté');
  };

  const printReport = () => {
    window.print();
    toast.success('Impression lancée');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Centre d'Export</span>
          <span className="sm:hidden">Export</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={exportDailyReportCSV}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Rapport Journalier (CSV)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportAuditLogCSV}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Audit Log (CSV)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={printReport}>
          <FileText className="h-4 w-4 mr-2" />
          Imprimer Rapport (PDF)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
