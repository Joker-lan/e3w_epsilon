import { Wallet, AlertTriangle, TrendingUp, Shield } from "lucide-react";
import { useCreditStore } from "@/stores/creditStore";
import { HealthGauge } from "@/components/cockpit/HealthGauge";
import { WeatherWidget } from "@/components/cockpit/WeatherWidget";
import { KPICard } from "@/components/cockpit/KPICard";
import { SWOTWidget } from "@/components/cockpit/SWOTWidget";
import { MainLayout } from "@/components/layout/MainLayout";
import { formatCurrencyCompact } from "@/lib/formatters";

export default function Cockpit() {
  const kpis = useCreditStore((state) => state.kpis);

  return (
    <MainLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-foreground">Cockpit</h1>
            <p className="text-sm text-muted-foreground">Vue d'ensemble du risque crédit</p>
          </div>
        </div>

        {/* Top Row - Health Score & Weather */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <HealthGauge score={kpis.healthScore} />
          <WeatherWidget alertCount={kpis.alertCount} />
          
          {/* KPI Cards in top row */}
          <KPICard
            title="Encours Total"
            value={formatCurrencyCompact(kpis.totalEncours)}
            subtitle="200 crédits actifs"
            icon={Wallet}
            variant="default"
            delay={200}
          />
          <KPICard
            title="Provisions ECL"
            value={formatCurrencyCompact(kpis.totalECL)}
            subtitle="Expected Credit Loss"
            icon={Shield}
            variant="warning"
            trend="up"
            trendValue="+2.3%"
            delay={300}
          />
        </div>

        {/* PAR KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <KPICard
            title="Portefeuille Sain"
            value={`${kpis.percentSain.toFixed(1)}%`}
            subtitle="0-30 jours de retard"
            icon={TrendingUp}
            variant="success"
            delay={400}
          />
          <KPICard
            title="PAR 30"
            value={`${kpis.percentPAR30.toFixed(1)}%`}
            subtitle="31-90 jours"
            icon={AlertTriangle}
            variant="warning"
            trend="up"
            trendValue="+0.8%"
            delay={500}
          />
          <KPICard
            title="PAR 90"
            value={`${kpis.percentPAR90.toFixed(1)}%`}
            subtitle=">90 jours"
            icon={AlertTriangle}
            variant="danger"
            trend="neutral"
            trendValue="stable"
            delay={600}
          />
          <KPICard
            title="Taux Couverture"
            value={`${((kpis.totalECL / kpis.totalEncours) * 100).toFixed(2)}%`}
            subtitle="ECL / Encours"
            icon={Shield}
            variant="default"
            delay={700}
          />
        </div>

        {/* SWOT Analysis */}
        <SWOTWidget />
      </div>
    </MainLayout>
  );
}
