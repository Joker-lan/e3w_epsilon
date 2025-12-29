import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Cockpit from "./pages/Cockpit";
import Sentinel from "./pages/Sentinel";
import Alertes from "./pages/Alertes";
import Analyse from "./pages/Analyse";
import Supervision from "./pages/Supervision";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Cockpit />} />
          <Route path="/sentinel" element={<Sentinel />} />
          <Route path="/alertes" element={<Alertes />} />
          <Route path="/analyse" element={<Analyse />} />
          <Route path="/supervision" element={<Supervision />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
