import React, { useState } from 'react';

interface MeditationSetupProps {
  onGenerate: (theme: string) => void;
  error: string | null;
}

const MeditationSetup: React.FC<MeditationSetupProps> = ({ onGenerate, error }) => {
  const [theme, setTheme] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (theme.trim()) {
      onGenerate(theme.trim());
    }
  };

  const presetThemes = ["Reducir Ansiedad", "Energía Matutina", "Sueño Profundo", "Mejorar Concentración"];

  return (
    <div className="w-full max-w-lg mx-auto text-center animate-fade-in">
      <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500 mb-4">
        Zenith
      </h1>
      <p className="text-lg text-gray-300 mb-8">
        Crea tu meditación guiada personalizada.
      </p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          type="text"
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          placeholder="¿En qué piensas? Ej: 'Liberar estrés'"
          className="w-full px-5 py-4 bg-gray-800 border-2 border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
        />
        <button
          type="submit"
          disabled={!theme.trim()}
          className="w-full py-4 px-6 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all transform hover:scale-105"
        >
          Generar Sesión
        </button>
      </form>

      {error && <p className="text-red-400 mt-4">{error}</p>}
      
      <div className="mt-8">
        <p className="text-gray-400 mb-3">O prueba un preajuste:</p>
        <div className="flex flex-wrap gap-2 justify-center">
            {presetThemes.map(preset => (
                <button
                    key={preset}
                    onClick={() => onGenerate(preset)}
                    className="px-4 py-2 bg-gray-700 text-gray-200 rounded-full hover:bg-gray-600 transition-colors"
                >
                    {preset}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default MeditationSetup;