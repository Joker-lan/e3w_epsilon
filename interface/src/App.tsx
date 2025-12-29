import { useState, useEffect } from 'react';
import { ArrowRight, Shield, Users, TrendingUp } from 'lucide-react';

function App() {
  const [currentSlogan, setCurrentSlogan] = useState(0);

  const slogans = [
    "Le langage commun du risque, du crédit et de la performance",
    "La solution EPSILON, une plateforme intégrée d'intelligence du risque et de la performance",
    "EPSILON : transformer le risque en avantage stratégique"
  ];

  const modules = [
    {
      icon: TrendingUp,
      title: "Credit Origination Intelligence",
      description: "Octroi de crédit intelligent, gestion du risque et dossiers clients bancaires",
      color: "from-[#231e55] to-[#3d3770]"
    },
    {
      icon: Shield,
      title: "Credit Risk Intelligence",
      description: "Évaluation et gestion intelligente du risque crédit",
      color: "from-[#aa8520] to-[#c99d3a]"
    },
    {
      icon: Users,
      title: "Customer Retention Intelligence",
      description: "Stratégies avancées de fidélisation et rétention client",
      color: "from-[#231e55] to-[#3d3770]"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlogan((prev) => (prev + 1) % slogans.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef]">
      <header className="bg-white/80 backdrop-blur-md shadow-sm fixed top-0 w-full z-50 animate-slideInLeft">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="hover:scale-105 transition-transform duration-300">
            <h1 className="text-3xl font-bold">
              <span className="text-[#231e55]">E</span>
              <sup className="text-[#aa8520] text-xl animate-floatBounce">3</sup>
              <span className="text-[#231e55]">W</span>
            </h1>
            <p className="text-xs text-gray-600 mt-0.5 animate-fadeIn delay-200">EPSILON IA</p>
          </div>
          <div className="flex items-center gap-2 animate-fadeIn delay-300">
            <div className="w-2 h-2 rounded-full bg-[#aa8520] animate-dotPulse"></div>
            <span className="text-sm text-gray-600">Système actif</span>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-fadeInUp">
            <div className="inline-block mb-6">
              <span className="text-[#aa8520] text-sm font-semibold uppercase tracking-wider animate-fadeIn delay-100">
                EPSILON EARLY WARNING ENGINE
              </span>
            </div>
            <div className="h-20 flex items-center justify-center relative">
              <p className="text-2xl text-[#231e55] font-light max-w-4xl transition-all duration-700 ease-in-out">
                {slogans.map((slogan, index) => (
                  <span
                    key={index}
                    className={`absolute left-1/2 transform -translate-x-1/2 transition-all duration-1000 ease-in-out ${
                      currentSlogan === index
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-8 pointer-events-none'
                    }`}
                  >
                    {slogan}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {modules.map((module, index) => {
              const getModuleUrl = () => {
                if (module.title === "Credit Origination Intelligence") {
                  return "http://192.168.13.1:8080";
                } else if (module.title === "Credit Risk Intelligence") {
                  return "http://localhost:8081";
                } else if (module.title === "Customer Retention Intelligence") {
                  return "http://localhost:5174";
                }
                return "#";
              };

              const handleClick = () => {
                window.location.href = getModuleUrl();
              };

              return (
              <div
                key={index}
                onClick={handleClick}
                className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden cursor-pointer transform hover:-translate-y-2 animate-fadeInUp ${
                  index === 0 ? 'delay-100' : index === 1 ? 'delay-200' : 'delay-300'
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${module.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>

                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: `linear-gradient(135deg, rgba(170, 133, 32, 0.1) 0%, rgba(35, 30, 85, 0.05) 100%)`
                  }}>
                </div>

                <div className="p-8 relative z-10">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${module.color} flex items-center justify-center mb-6 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 group-hover:shadow-lg`}
                    style={{
                      boxShadow: 'inset 0 2px 8px rgba(255,255,255,0.3)'
                    }}>
                    <module.icon className="w-8 h-8 text-white drop-shadow-sm" />
                  </div>

                  <h3 className="text-xl font-bold text-[#231e55] mb-3 group-hover:text-[#aa8520] transition-colors duration-300">
                    {module.title}
                  </h3>

                  <p className="text-gray-600 text-sm mb-6 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                    {module.description}
                  </p>

                  <div className="flex items-center text-[#aa8520] font-semibold text-sm group-hover:gap-3 gap-2 transition-all duration-300">
                    <span>Accéder</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-2 transition-all duration-300" />
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#231e55] via-[#aa8520] to-[#231e55] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>

                <div className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-[#aa8520] transition-all duration-500 opacity-0 group-hover:opacity-30 pointer-events-none"></div>
              </div>
              );
            })}
          </div>

          <div className="mt-16 text-center animate-fadeInUp delay-400">
            <div className="inline-flex items-center gap-4 bg-white/60 backdrop-blur-sm rounded-full px-8 py-4 shadow-md hover:shadow-lg transition-shadow duration-500 hover:bg-white/80">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-[#231e55] animate-dotPulse" style={{ animationDelay: '0s' }}></div>
                <div className="w-3 h-3 rounded-full bg-[#aa8520] animate-dotPulse" style={{ animationDelay: '0.3s' }}></div>
                <div className="w-3 h-3 rounded-full bg-[#231e55] animate-dotPulse" style={{ animationDelay: '0.6s' }}></div>
              </div>
              <p className="text-sm text-gray-700 transition-colors duration-300">
                Plateforme intégrée d'intelligence du risque et de la performance
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
