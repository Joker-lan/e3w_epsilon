import { useState } from 'react';
import { X, ChevronRight, CheckCircle2, Loader } from 'lucide-react';

interface AnalysisWizardProps {
  onClose: () => void;
  onComplete: (segments: string[]) => void;
}

export function AnalysisWizard({ onClose, onComplete }: AnalysisWizardProps) {
  const [step, setStep] = useState(1);
  const [selectedSegments, setSelectedSegments] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const toggleSegment = (segment: string) => {
    if (selectedSegments.includes(segment)) {
      setSelectedSegments(selectedSegments.filter(s => s !== segment));
    } else {
      setSelectedSegments([...selectedSegments, segment]);
    }
  };

  const handleNext = () => {
    if (step === 1 && selectedSegments.length > 0) {
      setStep(2);
      startAnalysis();
    }
  };

  const startAnalysis = () => {
    setAnalyzing(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setAnalyzing(false);
            setStep(3);
          }, 500);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  const handleFinish = () => {
    onComplete(selectedSegments);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl">
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-200" style={{ backgroundColor: '#201b54' }}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-white">Lancer une Nouvelle Analyse</h2>
              <p className="text-white/80 text-sm mt-1">Wizard de configuration - Étape {step}/3</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center gap-2 mt-6">
            <div className="flex items-center gap-2 flex-1">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                  step >= 1 ? 'bg-white text-[#201b54]' : 'bg-white/20 text-white/60'
                }`}
              >
                {step > 1 ? <CheckCircle2 className="w-5 h-5" /> : '1'}
              </div>
              <div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-white' : 'bg-white/20'}`} />
            </div>
            <div className="flex items-center gap-2 flex-1">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                  step >= 2 ? 'bg-white text-[#201b54]' : 'bg-white/20 text-white/60'
                }`}
              >
                {step > 2 ? <CheckCircle2 className="w-5 h-5" /> : '2'}
              </div>
              <div className={`flex-1 h-1 rounded ${step >= 3 ? 'bg-white' : 'bg-white/20'}`} />
            </div>
            <div 
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                step >= 3 ? 'bg-white text-[#201b54]' : 'bg-white/20 text-white/60'
              }`}
            >
              3
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Step 1: Ciblage */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 style={{ color: '#201b54' }} className="mb-2">Quel segment souhaitez-vous analyser ?</h3>
                <p className="text-gray-500 text-sm">
                  Sélectionnez un ou plusieurs segments pour détecter les clients à risque
                </p>
              </div>

              <div className="space-y-3">
                {/* Salariés */}
                <button
                  onClick={() => toggleSegment('Salariés')}
                  className={`w-full p-6 border-2 rounded-xl text-left transition-all ${
                    selectedSegments.includes('Salariés')
                      ? 'border-[#cca026] bg-[#cca026]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div 
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            selectedSegments.includes('Salariés')
                              ? 'border-[#cca026] bg-[#cca026]'
                              : 'border-gray-300'
                          }`}
                        >
                          {selectedSegments.includes('Salariés') && (
                            <CheckCircle2 className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <h4 style={{ color: '#201b54' }}>Salariés</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-8">
                        Particuliers avec revenus domiciliés (fonctionnaires, employés du privé)
                      </p>
                      <p className="text-xs text-gray-500 ml-8 mt-1">
                        ℹ️ Analyse basée sur la régularité des salaires et l'épargne
                      </p>
                    </div>
                  </div>
                </button>

                {/* Indépendants */}
                <button
                  onClick={() => toggleSegment('Indépendants')}
                  className={`w-full p-6 border-2 rounded-xl text-left transition-all ${
                    selectedSegments.includes('Indépendants')
                      ? 'border-[#cca026] bg-[#cca026]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div 
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            selectedSegments.includes('Indépendants')
                              ? 'border-[#cca026] bg-[#cca026]'
                              : 'border-gray-300'
                          }`}
                        >
                          {selectedSegments.includes('Indépendants') && (
                            <CheckCircle2 className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <h4 style={{ color: '#201b54' }}>Indépendants</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-8">
                        Commerçants, professions libérales, secteur informel structuré (Bayam Sellam)
                      </p>
                      <p className="text-xs text-gray-500 ml-8 mt-1">
                        ℹ️ Analyse basée sur les versements espèces et la fréquence des transactions
                      </p>
                    </div>
                  </div>
                </button>

                {/* Entreprises */}
                <button
                  onClick={() => toggleSegment('Entreprises')}
                  className={`w-full p-6 border-2 rounded-xl text-left transition-all ${
                    selectedSegments.includes('Entreprises')
                      ? 'border-[#cca026] bg-[#cca026]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div 
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            selectedSegments.includes('Entreprises')
                              ? 'border-[#cca026] bg-[#cca026]'
                              : 'border-gray-300'
                          }`}
                        >
                          {selectedSegments.includes('Entreprises') && (
                            <CheckCircle2 className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <h4 style={{ color: '#201b54' }}>Entreprises</h4>
                      </div>
                      <p className="text-sm text-gray-600 ml-8">
                        PME et grandes entreprises (SABC, Eneo, Tradex, etc.)
                      </p>
                      <p className="text-xs text-orange-600 ml-8 mt-1">
                        ⚙️ L'analyse portera sur les flux de trésorerie (CA) plutôt que les salaires
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleNext}
                  disabled={selectedSegments.length === 0}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-white hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: '#cca026' }}
                >
                  Suivant
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Exécution */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <Loader className="w-16 h-16 mx-auto mb-4 animate-spin" style={{ color: '#cca026' }} />
                <h3 style={{ color: '#201b54' }} className="mb-2">Analyse en cours...</h3>
                <p className="text-gray-500">
                  Traitement de {selectedSegments.join(', ')} - 30 000 enregistrements
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Progression</span>
                  <span style={{ color: '#201b54' }}>{progress}%</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-300 rounded-full"
                    style={{ 
                      width: `${progress}%`,
                      backgroundColor: '#cca026'
                    }}
                  />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
                <p className="text-sm text-blue-900">Étapes en cours :</p>
                <ul className="text-xs text-blue-800 space-y-1 ml-4">
                  <li className={progress > 20 ? 'line-through opacity-60' : ''}>✓ Extraction des données clients</li>
                  <li className={progress > 40 ? 'line-through opacity-60' : ''}>✓ Calcul des scores de risque</li>
                  <li className={progress > 60 ? 'line-through opacity-60' : ''}>✓ Détection des anomalies comportementales</li>
                  <li className={progress > 80 ? 'line-through opacity-60' : ''}>✓ Génération des recommandations</li>
                  <li className={progress === 100 ? 'line-through opacity-60' : ''}>✓ Finalisation du rapport</li>
                </ul>
              </div>
            </div>
          )}

          {/* Step 3: Résultat */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#22c55e20' }}>
                  <CheckCircle2 className="w-12 h-12 text-green-600" />
                </div>
                <h3 style={{ color: '#201b54' }} className="mb-2">Analyse terminée avec succès !</h3>
                <p className="text-gray-500">
                  Les résultats sont prêts à être consultés
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-center">
                  <p className="text-xs text-red-600 mb-1">Risque Critique</p>
                  <p className="text-red-700">127 clients</p>
                </div>
                <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl text-center">
                  <p className="text-xs text-orange-600 mb-1">Risque Moyen</p>
                  <p className="text-orange-700">453 clients</p>
                </div>
                <div className="p-4 bg-green-50 border border-green-100 rounded-xl text-center">
                  <p className="text-xs text-green-600 mb-1">Risque Faible</p>
                  <p className="text-green-700">2 890 clients</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-900 mb-2">Segments analysés :</p>
                <div className="flex flex-wrap gap-2">
                  {selectedSegments.map(segment => (
                    <span 
                      key={segment}
                      className="px-3 py-1 rounded-lg text-sm text-white"
                      style={{ backgroundColor: '#201b54' }}
                    >
                      {segment}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleFinish}
                  className="px-6 py-3 rounded-xl text-white hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: '#cca026' }}
                >
                  Voir les résultats
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
