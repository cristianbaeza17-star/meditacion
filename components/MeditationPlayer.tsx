import React, { useState, useRef, useEffect } from 'react';
import type { MeditationData } from '../types';
import { decode, decodeAudioData, bufferToWave } from '../utils/audioUtils';
import { PlayIcon } from './icons/PlayIcon';
import { PauseIcon } from './icons/PauseIcon';
import { BackIcon } from './icons/BackIcon';

interface MeditationPlayerProps {
  meditationData: MeditationData;
  onBack: () => void;
}

const MeditationPlayer: React.FC<MeditationPlayerProps> = ({ meditationData, onBack }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    const setupAudio = async () => {
      setIsAudioLoading(true);
      if (meditationData.audioBase64) {
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const decodedBytes = decode(meditationData.audioBase64);
          const audioBuffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
          const wavBlob = bufferToWave(audioBuffer, audioBuffer.length);
          objectUrl = URL.createObjectURL(wavBlob);
          setAudioSrc(objectUrl);
        } catch (e) {
          console.error("Error processing audio:", e);
        } finally {
          setIsAudioLoading(false);
        }
      }
    };
    setupAudio();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [meditationData.audioBase64]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  return (
    <div className="fixed inset-0 w-full h-full">
      <img src={meditationData.imageUrl} alt="Fondo de meditación" className="w-full h-full object-cover animate-fade-in" />
      <div className="absolute inset-0 bg-black bg-opacity-50" />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-white">
        <div className="absolute top-6 left-6">
          <button onClick={onBack} className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
            <BackIcon />
          </button>
        </div>
        
        <div className="text-center">
            <h2 className="text-4xl font-bold mb-4 capitalize">{meditationData.theme}</h2>
            <p className="text-lg mb-8">Cierra los ojos y concéntrate en tu respiración.</p>
            
            <button
              onClick={togglePlayPause}
              disabled={isAudioLoading || !audioSrc}
              className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-all disabled:opacity-50 disabled:cursor-wait"
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
            >
              {isAudioLoading ? (
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
              ) : isPlaying ? <PauseIcon /> : <PlayIcon />}
            </button>
        </div>
      </div>
      
      {audioSrc && <audio ref={audioRef} src={audioSrc} onEnded={() => setIsPlaying(false)} />}
    </div>
  );
};

export default MeditationPlayer;