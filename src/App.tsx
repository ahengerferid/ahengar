import React, { useState, useRef, useEffect } from 'react';
import { TeaserBox } from './components/TeaserBox.tsx';
import { BirthdayCake } from './components/BirthdayCake.tsx';
import { PolaroidCard } from './components/PolaroidCard.tsx';
import { LoveLetter } from './components/LoveLetter.tsx';
import { RomanticMemories } from './components/RomanticMemories.tsx';
import { LoveCounter } from './components/LoveCounter.tsx';
import { RoseBouquet } from './components/RoseBouquet.tsx';
import { PhotoHeart } from './components/PhotoHeart.tsx';
import { FloatingParticles } from './components/FloatingParticles.tsx';
import { DisguisedEntryGate } from './components/DisguisedEntryGate.tsx';
import { Heart, Volume2, VolumeX, RotateCcw, Share2, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

type Section = 'story' | 'cake' | 'memories' | 'letter' | 'bouquet' | 'heart';

const AUDIO_SRC = '/assets/aistudio/R_ssam___Araz_Rafail_-_H_sr_t_Olur_Nec__M4A_128K__375bad18.m4a';
const PHOTO_SRC = '/assets/aistudio/1000438555_290aa56f.png';

const START_TIME = 33; // 0:33
const END_TIME = 64.7; // 1:04.7, the last line ends here (measured from the audio)

export default function App() {
  const [isVerified, setIsVerified] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(START_TIME);
  const [isMuted, setIsMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>('story');
  const [loopChorusOnly, setLoopChorusOnly] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Audio setup and synchronization for 0:33 - 1:04 interval (First song: Rəssam & Araz Rafail)
  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.preload = 'auto';
    audioRef.current = audio;

    // Read the clock 10 times a second instead of relying on 'timeupdate'
    // (browsers fire it only about 4 times a second), so lines change on time.
    const tick = () => {
      if (audio.paused) return;
      const cur = audio.currentTime;
      setCurrentTime(cur);

      // Enforce the 0:33 to 1:04.7 loop if enabled
      if (loopChorusOnly) {
        if (cur >= END_TIME || cur < START_TIME - 1) {
          audio.currentTime = START_TIME;
        }
      }
    };
    const timer = window.setInterval(tick, 100);

    // iPhones ignore a seek made before the file's metadata is loaded
    const onMeta = () => {
      if (loopChorusOnly && audio.currentTime < START_TIME - 1) audio.currentTime = START_TIME;
    };
    audio.addEventListener('loadedmetadata', onMeta);

    const onEnded = () => {
      if (loopChorusOnly) {
        audio.currentTime = START_TIME;
        audio.play().catch(() => {});
      } else {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('ended', onEnded);

    return () => {
      window.clearInterval(timer);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    };
  }, [loopChorusOnly]);

  const handleOpenSurprise = () => {
    setIsRevealed(true);
    document.title = 'Ad Günün Mübarək, Dünyam! 🤍🎉';

    // Play first audio from 33 seconds
    if (audioRef.current && !isMuted) {
      audioRef.current.currentTime = START_TIME;
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.warn('Audio playback error:', err);
        });
    }

    // Celebration confetti
    setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#E11D48', '#FB7185', '#F59E0B', '#FCD34D', '#FFF1F2'],
      });
    }, 400);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  const handleRestartSurprise = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = START_TIME;
    }
    setIsPlaying(false);
    setIsRevealed(false);
    setIsVerified(false);
    setActiveSection('story');
    document.title = 'Şəxsi Giriş Portalı';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // Section switcher with strict, zero-overlap audio synchronization
  const handleSwitchSection = (section: Section) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (section === 'story') {
      // Return to main story view: resume the first romantic chorus song immediately
      if (audioRef.current && !isMuted) {
        if (audioRef.current.currentTime < START_TIME || audioRef.current.currentTime >= END_TIME) {
          audioRef.current.currentTime = START_TIME;
        }
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    } else {
      // When leaving story view for cake, memories, or letter: immediately pause the first song
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // 1. FIRST SCREEN: Disguised Neutral Security Entry Gate (Zero hints of surprise)
  if (!isVerified) {
    return <DisguisedEntryGate onVerified={() => setIsVerified(true)} />;
  }

  // 2. SECOND SCREEN: Romantic Gift Box Unboxing Teaser
  if (!isRevealed) {
    return <TeaserBox onOpen={handleOpenSurprise} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF5F8] via-[#FFF0F4] to-[#FFE8EF] text-[#3B1220] relative selection:bg-rose-500 selection:text-white pb-28">
      {/* Ambient background particles */}
      <FloatingParticles />

      {/* Ambient radial glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-pink-300/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-10 right-10 w-96 h-96 bg-rose-200/40 rounded-full blur-[110px] pointer-events-none" />

      {/* Top Bar: Sticky navigation for clean section switching */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-pink-200/80 shadow-xs px-2 sm:px-8 py-2.5 sm:py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Mark */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-8 h-8 rounded-full bg-pink-100 border border-pink-200 flex items-center justify-center shadow-xs">
              <Heart className="w-4 h-4 fill-white text-rose-300 drop-shadow-xs animate-pulse" />
            </div>
          </div>

          {/* Navigation Filter Tabs: First tab renamed to "Bizim Hekayəmiz" */}
          <nav className="flex items-center gap-1 p-1 bg-pink-50/90 border border-pink-200/80 rounded-xl overflow-x-auto max-w-[calc(100vw-110px)] sm:max-w-none text-xs scrollbar-none">
            <button
              onClick={() => handleSwitchSection('story')}
              className={`px-3 sm:px-3.5 py-1.5 font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                activeSection === 'story'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs font-semibold'
                  : 'text-rose-900/80 hover:text-rose-950 hover:bg-white/80'
              }`}
            >
              Bizim Hekayəmiz ✨
            </button>
            <button
              onClick={() => handleSwitchSection('cake')}
              className={`px-3 sm:px-3.5 py-1.5 font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                activeSection === 'cake'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs font-semibold'
                  : 'text-rose-900/80 hover:text-rose-950 hover:bg-white/80'
              }`}
            >
              Ad Günü Tortu 🎂
            </button>
            <button
              onClick={() => handleSwitchSection('memories')}
              className={`px-3 sm:px-3.5 py-1.5 font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                activeSection === 'memories'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs font-semibold'
                  : 'text-rose-900/80 hover:text-rose-950 hover:bg-white/80'
              }`}
            >
              Xatirələr & Rəqs ❄️
            </button>
            <button
              onClick={() => handleSwitchSection('letter')}
              className={`px-3 sm:px-3.5 py-1.5 font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                activeSection === 'letter'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs font-semibold'
                  : 'text-rose-900/80 hover:text-rose-950 hover:bg-white/80'
              }`}
            >
              Sevgi Məktubu 💌
            </button>
            <button
              onClick={() => handleSwitchSection('bouquet')}
              className={`px-3 sm:px-3.5 py-1.5 font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                activeSection === 'bouquet'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs font-semibold'
                  : 'text-rose-900/80 hover:text-rose-950 hover:bg-white/80'
              }`}
            >
              Gül Buketi 🌹
            </button>
            <button
              onClick={() => handleSwitchSection('heart')}
              className={`px-3 sm:px-3.5 py-1.5 font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                activeSection === 'heart'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs font-semibold'
                  : 'text-rose-900/80 hover:text-rose-950 hover:bg-white/80'
              }`}
            >
              Şəkil Ürəyi 💗
            </button>
          </nav>

          {/* Quick Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={toggleMute}
              className="p-2 rounded-full bg-white/80 hover:bg-white text-rose-900 border border-pink-200/80 shadow-xs transition-colors"
              title={isMuted ? "Səsi aç" : "Səsi bağla"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-rose-700" />}
            </button>

            <button
              onClick={handleCopyLink}
              className="p-2 rounded-full bg-white/80 hover:bg-white text-rose-900 border border-pink-200/80 shadow-xs transition-colors"
              title="Sürpriz linkini kopyala"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4 text-rose-700" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 relative z-10">
        {/* Hero Celebration Headline */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold text-rose-950 tracking-tight leading-tight max-w-3xl mx-auto">
            Ad Günün Mübarək, <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-pink-500 to-rose-500">Dünyam!</span>
          </h1>

          <p className="mt-2.5 text-rose-900/80 text-sm sm:text-base font-normal max-w-xl mx-auto leading-relaxed">
            Həyatıma gəldiyin və hər günümü işıqlandırdığın üçün sənə təşəkkür edirəm.
          </p>
        </div>

        {/* 1. FIRST PAGE: Bizim Hekayəmiz (Clean, Simple, Romantic - Extra Guide Cards Removed, LoveCounter Added) */}
        {activeSection === 'story' && (
          <div className="mb-16 flex flex-col items-center animate-fadeIn">
            {/* Main Polaroid Card & Synchronized Romantic Chorus */}
            <div className="w-full flex justify-center">
              <PolaroidCard
                imageSrc={PHOTO_SRC}
                isPlaying={isPlaying}
                currentTime={currentTime}
              />
            </div>

            {/* Interactive Love Counter */}
            <LoveCounter startDate="2024-11-10T00:00:00" />
          </div>
        )}

        {/* 2. DEDICATED SECTION: Birthday Cake with 15-second Happy Birthday Audio */}
        {activeSection === 'cake' && (
          <div className="mb-16 flex flex-col items-center animate-fadeIn">
            <div className="w-full max-w-xl bg-white/90 backdrop-blur-xl border border-pink-200/80 shadow-xl shadow-pink-100/50 rounded-3xl p-6 sm:p-10">
              <BirthdayCake
                recipientName="Canım"
                isActive={activeSection === 'cake'}
                onAllCandlesBlown={() => {}}
              />
            </div>
          </div>
        )}

        {/* 3. DEDICATED SECTION: Romantic Memories Gallery (Ed Sheeran Song from 0:22) */}
        {activeSection === 'memories' && (
          <div className="mb-16 animate-fadeIn">
            <RomanticMemories isActiveTab={activeSection === 'memories'} />
          </div>
        )}

        {/* 4. DEDICATED SECTION: Heartfelt Love Letter */}
        {activeSection === 'letter' && (
          <div className="mb-16 animate-fadeIn">
            <LoveLetter />
          </div>
        )}

        {/* 5. Rose bouquet: one rose per tap */}
        {activeSection === 'bouquet' && (
          <div className="mb-16 animate-fadeIn">
            <RoseBouquet />
          </div>
        )}

        {/* 6. Photo heart: squares fly in and form a heart */}
        {activeSection === 'heart' && (
          <div className="mb-16 animate-fadeIn">
            <PhotoHeart />
          </div>
        )}

        {/* Replay Mystery Box / Footer Action */}
        <div className="text-center pt-8 border-t border-pink-200/70 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleRestartSurprise}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 hover:bg-white text-rose-900 text-xs font-medium border border-pink-200/80 shadow-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
            <span>Sürprizi yenidən başlanğıcdan bağla</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-600/10 hover:bg-rose-600/20 text-rose-700 text-xs font-medium border border-rose-300/50 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-rose-600" />
            <span>{copied ? 'Link kopyalandı! 🤍' : 'Saytın linkini kopyala'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
