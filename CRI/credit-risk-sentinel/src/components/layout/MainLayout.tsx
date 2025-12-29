import { ReactNode, useState, useEffect } from "react";
import { AppSidebar } from "./AppSidebar";
import { Chatbot } from "@/components/Chatbot";
import { ExportButton } from "@/components/ExportButton";
import { formatDateTime } from "@/lib/formatters";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header with Export */}
        <header className="h-14 border-b bg-background/95 backdrop-blur flex items-center justify-between px-4 md:px-6 flex-shrink-0 gap-4 print:hidden">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = "http://localhost:5173"}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Retour à l'accueil</span>
            </Button>
            <div className="text-xs md:text-sm text-muted-foreground truncate">
              Dernière mise à jour : {formatDateTime(lastUpdate)}
            </div>
          </div>
          <ExportButton />
        </header>
        <main className="flex-1 overflow-auto print:overflow-visible">
          {children}
        </main>
      </div>
      <Chatbot />
    </div>
  );
}
