import React, { useState, useCallback } from 'react';
import { AppState, MeditationData, ChatMessage, MessageAuthor } from './types';
import { generateMeditationSession, sendMessageToBot } from './services/geminiService';
import MeditationSetup from './components/MeditationSetup';
import MeditationPlayer from './components/MeditationPlayer';
import LoadingSpinner from './components/LoadingSpinner';
import Chatbot from './components/Chatbot';
import { ChatIcon } from './components/icons/ChatIcon';
import { CloseIcon } from './components/icons/CloseIcon';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [meditationData, setMeditationData] = useState<MeditationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState('');
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { author: MessageAuthor.BOT, text: "¡Hola! Soy tu asistente de bienestar. ¿Cómo puedo ayudarte hoy?" }
  ]);
  const [isBotTyping, setIsBotTyping] = useState(false);

  const handleGenerateSession = useCallback(async (theme: string) => {
    setAppState(AppState.LOADING);
    setError(null);
    try {
      const data = await generateMeditationSession(theme, setLoadingStep);
      setMeditationData({ ...data, theme });
      setAppState(AppState.PLAYING);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido.");
      setAppState(AppState.SETUP);
    } finally {
      setLoadingStep('');
    }
  }, []);

  const handleBackToSetup = useCallback(() => {
    setMeditationData(null);
    setAppState(AppState.SETUP);
  }, []);
  
  const handleSendMessage = useCallback(async (message: string) => {
    setChatHistory(prev => [...prev, { author: MessageAuthor.USER, text: message }]);
    setIsBotTyping(true);
    try {
      const botResponse = await sendMessageToBot(message);
      setChatHistory(prev => [...prev, { author: MessageAuthor.BOT, text: botResponse }]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Lo siento, no pude responder.";
      setChatHistory(prev => [...prev, { author: MessageAuthor.BOT, text: errorMessage }]);
    } finally {
      setIsBotTyping(false);
    }
  }, []);

  const renderContent = () => {
    switch (appState) {
      case AppState.LOADING:
        return <LoadingSpinner text={loadingStep} />;
      case AppState.PLAYING:
        return meditationData && <MeditationPlayer meditationData={meditationData} onBack={handleBackToSetup} />;
      case AppState.SETUP:
      default:
        return <MeditationSetup onGenerate={handleGenerateSession} error={error} />;
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen w-full flex flex-col items-center justify-center transition-colors duration-500 p-4 relative">
      {renderContent()}
      
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-4 shadow-lg transform transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50"
          aria-label={isChatOpen ? 'Cerrar Chat' : 'Abrir Chat'}
        >
          {isChatOpen ? <CloseIcon /> : <ChatIcon />}
        </button>
      </div>

      <Chatbot 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)}
        messages={chatHistory}
        onSendMessage={handleSendMessage}
        isTyping={isBotTyping}
      />
    </div>
  );
};

export default App;