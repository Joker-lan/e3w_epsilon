import { useState } from "react";
import { MessageSquare, X, Send, Bot, User, Plus, History, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useCreditStore } from "@/stores/creditStore";
import { useChatStore } from "@/stores/chatStore";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact, formatCurrency } from "@/lib/formatters";

const suggestions = [
  "Quel est le PAR30 global ?",
  "Montre-moi les clients risqués",
  "Analyse Agence Douala",
  "Résumé portefeuille",
];

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const kpis = useCreditStore((state) => state.kpis);
  const clients = useCreditStore((state) => state.clients);

  const { threads, activeThreadId, createThread, addMessage, setActiveThread } = useChatStore();
  const activeThread = threads.find((t) => t.id === activeThreadId);

  const generateResponse = (question: string): string => {
    const lowerQ = question.toLowerCase().trim();

    // Search for specific client
    const searchMatch = lowerQ.match(/(?:montre|cherche|trouve|affiche|voir).*?([a-zéèêëàâäùûüôöîï]+)$/i) ||
      lowerQ.match(/^([a-zéèêëàâäùûüôöîï]{3,})$/i);
    
    if (searchMatch) {
      const searchTerm = searchMatch[1].toLowerCase();
      const foundClients = clients.filter((c) =>
        c.nom.toLowerCase().includes(searchTerm)
      );

      if (foundClients.length > 0) {
        const clientsList = foundClients.slice(0, 5).map((c) => 
          `📋 **${c.nom}** (${c.id})\n   • Agence: ${c.agence}\n   • Statut: ${c.parStatus}\n   • Encours: ${formatCurrencyCompact(c.encours)}\n   • ECL: ${formatCurrencyCompact(c.ecl)}\n   • Retard: ${c.joursRetard}j`
        ).join('\n\n');
        return `🔍 Résultats pour "${searchTerm}" (${foundClients.length} client${foundClients.length > 1 ? 's' : ''}):\n\n${clientsList}`;
      }
    }

    // Analyze specific agency
    const agencyMatch = lowerQ.match(/(?:analyse|analyser|voir|montre).*?(?:agence|ville)?\s*(douala|yaoundé|yaounde|bafoussam|garoua|kribi)/i);
    if (agencyMatch) {
      const agencyName = agencyMatch[1].charAt(0).toUpperCase() + agencyMatch[1].slice(1).toLowerCase();
      const normalizedName = agencyName === 'Yaounde' ? 'Yaoundé' : agencyName;
      const agencyClients = clients.filter((c) => c.agence.toLowerCase().includes(normalizedName.toLowerCase()));

      if (agencyClients.length > 0) {
        const totalEncours = agencyClients.reduce((sum, c) => sum + c.encours, 0);
        const totalECL = agencyClients.reduce((sum, c) => sum + c.ecl, 0);
        const par30 = agencyClients.filter((c) => c.parStatus === 'PAR30').length;
        const par90 = agencyClients.filter((c) => c.parStatus === 'PAR90').length;

        return `📊 **Analyse Agence ${normalizedName}**\n\n` +
          `• Nombre de clients: **${agencyClients.length}**\n` +
          `• Encours Total: **${formatCurrencyCompact(totalEncours)}**\n` +
          `• ECL Provisionné: **${formatCurrencyCompact(totalECL)}**\n` +
          `• PAR30: **${par30}** clients\n` +
          `• PAR90: **${par90}** clients\n` +
          `• Taux de risque: **${(((par30 + par90) / agencyClients.length) * 100).toFixed(1)}%**`;
      } else {
        return `❌ Aucun client trouvé pour l'agence "${normalizedName}". Les agences disponibles sont: Douala, Yaoundé, Bafoussam, Garoua, Kribi.`;
      }
    }

    // PAR30
    if (lowerQ.includes('par30') || lowerQ.includes('par 30')) {
      const par30Clients = clients.filter((c) => c.parStatus === 'PAR30');
      return `📊 **PAR30 Global**\n\n• Pourcentage: **${kpis.percentPAR30.toFixed(1)}%**\n• Nombre: **${par30Clients.length}** clients\n• Retard: 31-90 jours`;
    }

    // PAR90
    if (lowerQ.includes('par90') || lowerQ.includes('par 90')) {
      const par90Clients = clients.filter((c) => c.parStatus === 'PAR90');
      return `⚠️ **PAR90 Global**\n\n• Pourcentage: **${kpis.percentPAR90.toFixed(1)}%**\n• Nombre: **${par90Clients.length}** clients critiques\n• Retard: >90 jours`;
    }

    // ECL
    if (lowerQ.includes('ecl') || lowerQ.includes('perte')) {
      return `💰 **Expected Credit Loss**\n\n• Total ECL: **${formatCurrencyCompact(kpis.totalECL)}**\n• Encours Total: **${formatCurrencyCompact(kpis.totalEncours)}**\n• Ratio ECL/Encours: **${((kpis.totalECL / kpis.totalEncours) * 100).toFixed(2)}%**`;
    }

    // Risky clients
    if (lowerQ.includes('risqué') || lowerQ.includes('risque') || lowerQ.includes('risques')) {
      const riskyClients = clients.filter((c) => c.parStatus !== 'Sain').slice(0, 5);
      const clientsList = riskyClients.map((c) => `• **${c.nom}** (${c.parStatus}, ${c.joursRetard}j, ${formatCurrencyCompact(c.ecl)})`).join('\n');
      return `🚨 **Top 5 Clients à Risque**\n\n${clientsList}\n\n_Total: ${clients.filter((c) => c.parStatus !== 'Sain').length} clients à risque_`;
    }

    // Portfolio summary
    if (lowerQ.includes('santé') || lowerQ.includes('résumé') || lowerQ.includes('portefeuille') || lowerQ.includes('resume')) {
      const healthEmoji = kpis.healthScore > 75 ? '🟢' : kpis.healthScore > 50 ? '🟡' : '🔴';
      return `${healthEmoji} **Résumé du Portefeuille**\n\n` +
        `• Health Score: **${kpis.healthScore.toFixed(0)}/100**\n` +
        `• Encours Total: **${formatCurrencyCompact(kpis.totalEncours)}**\n` +
        `• Clients Sains: **${kpis.percentSain.toFixed(1)}%**\n` +
        `• PAR30: **${kpis.percentPAR30.toFixed(1)}%**\n` +
        `• PAR90: **${kpis.percentPAR90.toFixed(1)}%**\n` +
        `• ECL: **${formatCurrencyCompact(kpis.totalECL)}**`;
    }

    // Greeting
    if (lowerQ.includes('bonjour') || lowerQ.includes('salut') || lowerQ.includes('hello')) {
      return "👋 Bonjour ! Je suis l'assistant EPSILON.\n\nJe peux:\n• Chercher un client (ex: \"Montre-moi Tagne\")\n• Analyser une agence (ex: \"Analyse Agence Douala\")\n• Donner les KPIs (PAR30, ECL, résumé...)";
    }

    return "🤔 Je n'ai pas compris. Essayez:\n• **Chercher un client**: \"Montre-moi Dupont\"\n• **Analyser une agence**: \"Analyse Agence Douala\"\n• **KPIs**: \"PAR30\", \"ECL\", \"Résumé portefeuille\"";
  };

  const handleSend = (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText || !activeThreadId) return;

    addMessage(activeThreadId, { role: 'user', content: messageText });
    setInputValue("");

    setTimeout(() => {
      addMessage(activeThreadId, { role: 'bot', content: generateResponse(messageText) });
    }, 400);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const handleNewThread = () => {
    createThread();
    setShowHistory(false);
  };

  return (
    <>
      {/* FAB Button */}
      <Button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg transition-all duration-300 z-50",
          "bg-primary hover:bg-primary/90 hover:scale-110",
          isOpen && "scale-0 opacity-0"
        )}
        size="icon"
      >
        <MessageSquare className="h-6 w-6" />
      </Button>

      {/* Chat Window */}
      <Card
        className={cn(
          "fixed bottom-6 right-6 w-[95vw] sm:w-[450px] h-[80vh] sm:h-[550px] shadow-2xl transition-all duration-300 flex z-50",
          "border-primary/20",
          isOpen ? "scale-100 opacity-100" : "scale-0 opacity-0 pointer-events-none"
        )}
      >
        {/* Sidebar for threads */}
        <div
          className={cn(
            "absolute inset-0 bg-background z-10 transition-transform duration-300 flex flex-col",
            showHistory ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="p-3 border-b flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setShowHistory(false)}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="font-medium">Historique</span>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {threads.map((thread) => (
                <button
                  key={thread.id}
                  onClick={() => {
                    setActiveThread(thread.id);
                    setShowHistory(false);
                  }}
                  className={cn(
                    "w-full text-left p-3 rounded-lg transition-colors",
                    "hover:bg-muted/80",
                    thread.id === activeThreadId && "bg-muted"
                  )}
                >
                  <div className="font-medium truncate text-sm">{thread.title}</div>
                  <div className="text-xs text-muted-foreground truncate">
                    {thread.messages.length} message{thread.messages.length > 1 ? 's' : ''}
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Main Chat */}
        <div className="flex flex-col flex-1 min-w-0">
          <CardHeader className="bg-primary text-primary-foreground rounded-t-lg py-3 px-4 flex-shrink-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Bot className="h-5 w-5" />
                <span className="truncate">Assistant EPSILON</span>
              </CardTitle>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
                  onClick={handleNewThread}
                  title="Nouvelle discussion"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
                  onClick={() => setShowHistory(true)}
                  title="Historique"
                >
                  <History className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {activeThread?.messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-2",
                      message.role === 'user' ? "justify-end" : "justify-start"
                    )}
                  >
                    {message.role === 'bot' && (
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "rounded-lg px-3 py-2 max-w-[85%] text-sm whitespace-pre-wrap break-words",
                        message.role === 'user'
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      )}
                    >
                      {message.content.split('**').map((part, i) =>
                        i % 2 === 1 ? <strong key={i}>{part}</strong> : part
                      )}
                    </div>
                    {message.role === 'user' && (
                      <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Suggestions */}
            <div className="px-4 py-2 border-t bg-muted/30 flex-shrink-0 overflow-x-auto">
              <div className="flex gap-1 min-w-max">
                {suggestions.map((suggestion) => (
                  <Badge
                    key={suggestion}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-xs whitespace-nowrap flex-shrink-0"
                    onClick={() => handleSend(suggestion)}
                  >
                    {suggestion}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-3 border-t flex gap-2 flex-shrink-0">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Posez votre question..."
                className="flex-1 min-w-0"
              />
              <Button size="icon" onClick={() => handleSend()} className="flex-shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>
    </>
  );
}
