import React, { useState, useEffect, useRef } from 'react';
import { Maximize2, Heart, Sparkles, ChevronLeft, ChevronRight, Film, Grid, Volume2, VolumeX, Eye, EyeOff, Lock, Unlock, KeyRound, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { createPortal } from 'react-dom';
import { PhotoEffect, hasPhotoEffect } from './PhotoEffect.tsx';

interface MemoryItem {
  id: number;
  type: 'image';
  src: string;
  secondarySrc?: string;
  title: string;
  caption: string;
  tag: string;
  interactionType: 'spotlight' | 'frost' | 'ribbon' | 'wax_seal' | 'padlock' | 'curtains' | 'petals' | 'scratch';
  interactionTitle: string;
  interactionInstruction: string;
  coverBg: string;
  coverIcon: string;
  rotation?: string;
}

const PERFECT_AUDIO_SRC = '/assets/aistudio/Ed_Sheeran_-_Perfect__Official_Music_Video__M4A_128K__8dc035ff.m4a';

interface LyricLine {
  start: number;
  end: number;
  en: string;
  az: string;
}

const PERFECT_LYRICS: LyricLine[] = [
  { start: 20.0, end: 27.6, en: "I found a love for me...", az: "Özüm üçün bir sevgi tapdım..." },
  { start: 27.6, end: 35.5, en: "Darling, just dive right in and follow my lead...", az: "Əzizim, sadəcə qəlbinə inan və mənə etibar et..." },
  { start: 35.5, end: 43.55, en: "Well, I found a girl, beautiful and sweet...", az: "Çox gözəl və şirin bir qız tapdım..." },
  { start: 43.55, end: 49.7, en: "Oh, I never knew you were the someone waiting for me...", az: "Heç vaxt bilməzdim ki, məni gözləyən məhz sən imişsən..." },
  { start: 49.7, end: 58.9, en: "'Cause we were just kids when we fell in love, not knowing what it was...", az: "Biz aşiq olanda sadəcə uşaq idik, nə olduğunu bilmirdik..." },
  { start: 58.9, end: 66.3, en: "I will not give you up this time...", az: "Amma bu dəfə səndən əsla vaz keçməyəcəyəm..." },
  { start: 66.3, end: 73.9, en: "Darling, just kiss me slow, your heart is all I own...", az: "Məni incəliklə öp, qəlbin sahib olduğum ən dəyərli şeydir..." },
  { start: 73.9, end: 79.85, en: "And in your eyes, you're holding mine...", az: "Və gözlərində mənim qəlbimi saxlayırsan..." },
  { start: 79.85, end: 91.05, en: "Baby, I'm dancing in the dark with you between my arms...", az: "Qaranlıqda, səni qollarımın arasında tutaraq rəqs edirəm..." },
  { start: 91.05, end: 98.5, en: "Barefoot on the grass, listening to our favourite song...", az: "Ayaqyalın otların üzərində, sevimli mahnımıza qulaq asırıq..." },
  { start: 98.5, end: 106.35, en: "When you said you looked a mess, I whispered underneath my breath...", az: "Özünü səliqəsiz hiss etdiyini deyəndə, pıçıldadım:" },
  { start: 106.35, end: 118.5, en: "You look perfect tonight...", az: "Bu gecə sən tək kəlməylə möhtəşəmsən..." },
  { start: 118.5, end: 126.3, en: "Well, I found a woman, stronger than anyone I know...", az: "Tanıdığım hər kəsdən daha güclü bir qadın tapdım..." },
  { start: 126.3, end: 134.0, en: "She shares my dreams, I hope that someday I'll share her home...", az: "Xəyallarımı bölüşür, ümid edirəm bir gün həyatımızı birləşdirəcəyik..." },
  { start: 134.0, end: 142.0, en: "I found a lover, to carry more than just my secrets...", az: "Sirlərimdən daha artığını daşıyacaq bir sevgili tapdım..." },
  { start: 142.0, end: 148.3, en: "To carry love, to carry children of our own...", az: "Sevgimizi daşıyacaq, birlikdə gələcəyimizi quracağımız bir ömür-gün yoldaşı..." },
  { start: 148.3, end: 157.25, en: "We are still kids, but we're so in love, fighting against all odds...", az: "Biz hələ də uşaq kimiyik, amma bütün çətinliklərə rəğmən sevirik..." },
  { start: 157.25, end: 164.5, en: "I know we'll be alright this time...", az: "Bilirəm ki, bu dəfə hər şey möhtəşəm olacaq..." },
  { start: 164.5, end: 172.0, en: "Darling, just hold my hand, be my girl, I'll be your man...", az: "Sadəcə əlimdən tut, ömür boyu yanımda ol..." },
  { start: 172.0, end: 178.5, en: "I see my future in your eyes...", az: "Gözlərində gələcəyimizi görürəm..." },
  { start: 178.5, end: 193.5, en: "Baby, I'm dancing in the dark with you between my arms...", az: "Qaranlıqda, səni qollarımın arasında tutaraq rəqs edirəm..." },
  { start: 193.5, end: 220.0, en: "Listening to our favourite song, you look perfect tonight...", az: "Sevimli mahnımıza qulaq asırıq, sən hər an mükəmməlsən..." }
];

interface RomanticMemoriesProps {
  isActiveTab?: boolean;
}

export const RomanticMemories: React.FC<RomanticMemoriesProps> = ({ isActiveTab = true }) => {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'slideshow'>('grid');
  const [slideshowIndex, setSlideshowIndex] = useState(0);

  // Totally opaque reveal states per memory item
  const [revealedItems, setRevealedItems] = useState<Record<number, boolean>>({});

  // Card 1: Spotlight position
  const [spotlightPos, setSpotlightPos] = useState<{ x: number; y: number } | null>(null);
  const [card1ActivePhoto, setCard1ActivePhoto] = useState<'drawing' | 'drawings'>('drawings');

  // Card 3: Ribbon opening animation
  const [ribbonOpening, setRibbonOpening] = useState(false);

  // Card 5: Padlock secret password ("Minnoş")
  const [lockPassword, setLockPassword] = useState('');
  const [lockError, setLockError] = useState(false);
  const [lockSuccess, setLockSuccess] = useState(false);

  // Card 7: Rose petals scatter animation
  const [petalsScattered, setPetalsScattered] = useState(false);

  // Card 8: Realistic scratch-off
  const [isScratching, setIsScratching] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchCountRef = useRef(0);

  // Automatic Audio playback for Memories & Dance section
  const [songTime, setSongTime] = useState(22);
  const songAudioRef = useRef<HTMLAudioElement | null>(null);

  // Videos mute states
  const [snowMuted, setSnowMuted] = useState(true);
  const [kissMuted, setKissMuted] = useState(true);

  // Heart reactions
  const [likedPhotos, setLikedPhotos] = useState<Record<number, boolean>>({});
  const [heartExplosion, setHeartExplosion] = useState<{ id: number; x: number; y: number } | null>(null);

  // 8 Unique Memory Cards
  const memories: MemoryItem[] = [
    {
      id: 1,
      type: 'image',
      src: '/assets/aistudio/1000371687_50c10adb.jpg',
      secondarySrc: '/assets/aistudio/1000363383_07ce57d8.jpg',
      title: 'Birlikdə Rənglədiyimiz',
      caption: 'Birlikdə boyadığımız şirin nağıl qəhrəmanlarımız və rəngli anlarımız.',
      tag: 'Birlikdə Rəngləyirik',
      interactionType: 'spotlight',
      interactionTitle: 'Barmaq İşığı ilə Kəşf Et',
      interactionInstruction: 'Barmağını toxundur, rəsmlərimizi göstərəcək 🔦',
      coverBg: 'from-[#3D1424] via-[#5C1E36] to-[#2B0E19]',
      coverIcon: '🎨',
      rotation: 'rotate-1',
    },
    {
      id: 2,
      type: 'image',
      src: '/assets/aistudio/1000256068_8bff3fa8.jpg',
      title: 'Qış Gecəsinin Ən İsti Təbəssümü',
      caption: 'Şaxtalı havanı belə gülüşünlə isidirsən.',
      tag: 'Qış Xatirəsi',
      interactionType: 'frost',
      interactionTitle: 'Dumanlı Şüşəni Təmizlə',
      interactionInstruction: 'Dumanı barmağınla silərək aç ❄️',
      coverBg: 'from-[#FCE7F3] via-[#FBCFE8] to-[#F472B6]',
      coverIcon: '❄️',
      rotation: 'rotate-2',
    },
    {
      id: 3,
      type: 'image',
      src: '/assets/aistudio/1000422037_e6683ab5.jpg',
      title: 'Şirin və Səmimi Anlarımız',
      caption: 'Səninlə ən adi gün belə şirin nağıla dönür.',
      tag: '',
      interactionType: 'ribbon',
      interactionTitle: 'Qırmızı İpək Lenti Aç',
      interactionInstruction: 'Lentə toxun, sürpriz qutu açılsın 🎀',
      coverBg: 'from-[#FFF0F4] via-[#FFE4EC] to-[#FCD5DF]',
      coverIcon: '🎀',
      rotation: '-rotate-2',
    },
    {
      id: 4,
      type: 'image',
      src: '/assets/aistudio/1000311004_1fe3ce19.jpg',
      title: 'Uşaq Kimi Şən və Azad',
      caption: 'Birlikdə olarkən ürəkdən güldüyümüz dəqiqələr.',
      tag: 'Xoşbəxtlik',
      interactionType: 'wax_seal',
      interactionTitle: 'Qızılı Möhürü Sındır',
      interactionInstruction: 'Möhürə toxun və zərfi aç 📜',
      coverBg: 'from-[#FFF9FB] via-[#FDE8EE] to-[#FCD6E0]',
      coverIcon: '👑',
      rotation: 'rotate-1',
    },
    {
      id: 5,
      type: 'image',
      src: '/assets/aistudio/1000348052_0ea24931.jpg',
      title: 'Yanında Tapdığım Ən Doğma Rahatlıq',
      caption: 'Bütün dünyanın yorğunluğunu unudub, yalnız sənin yanında əsl hüzur tapıram.',
      tag: 'Bizim Sonsuz Sevgi Nağılımız',
      interactionType: 'padlock',
      interactionTitle: 'Sevgi Kilidini Aç',
      interactionInstruction: 'İlk istifadə etdiyim sözlə açılır bu şəkil',
      coverBg: 'from-[#FFF0F5] via-[#FFE4EC] to-[#FDD3DF]',
      coverIcon: '🔐',
      rotation: '-rotate-1',
    },
    {
      id: 6,
      type: 'image',
      src: '/assets/aistudio/1000272157_350fe1e2.jpg',
      title: 'Gözlərindəki Ulduzlar və Sakitlik',
      caption: 'Gecənin qaranlığında ən parlaq ulduzum sənsən.',
      tag: '',
      interactionType: 'curtains',
      interactionTitle: 'Məxmər Pərdəni Çək',
      interactionInstruction: 'Pərdəni iki yana çəkərək aç 🎭',
      coverBg: 'from-[#4A1525] via-[#631B32] to-[#360F1B]',
      coverIcon: '✨',
      rotation: 'rotate-2',
    },
    {
      id: 7,
      type: 'image',
      src: '/assets/aistudio/1000418304_cbe1bf56.jpg',
      title: 'Hər Baxışında Yenidən Aşiq Olduğum',
      caption: 'O gözəl baxışların mənim üçün dünyalara dəyər.',
      tag: 'Baxışların',
      interactionType: 'petals',
      interactionTitle: 'Qızılgül Ləçəklərini Dağıt',
      interactionInstruction: 'Ləçəklərə toxun, ətrafa uçuşsunlar 🌹',
      coverBg: 'from-[#FFEBF0] via-[#FED6E2] to-[#FCB3C7]',
      coverIcon: '🌹',
      rotation: '-rotate-1',
    },
    {
      id: 8,
      type: 'image',
      src: '/assets/aistudio/1000438555_290aa56f.png',
      title: 'Bizim Əbədi Sevgi Nağılımız',
      caption: 'Hər yeni günümüz bir əvvəlkindən daha gözəl və sevgi dolu olsun.',
      tag: 'Sonsuzadək',
      interactionType: 'scratch',
      interactionTitle: 'Ekranı Barmağınla Silərək Aç',
      interactionInstruction: 'Barmağınla örtüyü sil və şəkli üzə çıxar ✨',
      coverBg: 'from-[#FFD1DC] via-[#F472B6] to-[#E11D48]',
      coverIcon: '✨',
      rotation: 'rotate-1',
    },
  ];

  // Card 8: Realistic scratch-off surface initialization
  const initScratchCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill with rose-gold metallic scratch foil
    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#E5A4B4');
    grad.addColorStop(0.5, '#F472B6');
    grad.addColorStop(1, '#C47488');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Decorative golden speckles
    ctx.fillStyle = '#FBBF24';
    for (let i = 0; i < 75; i++) {
      const rx = Math.random() * canvas.width;
      const ry = Math.random() * canvas.height;
      ctx.beginPath();
      ctx.arc(rx, ry, Math.random() * 2 + 1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = 'bold 16px serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText('Barmağınla Sil ✨', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#FFF1F2';
    ctx.fillText('Şəkil Hissə-Hissə Açılacaq', canvas.width / 2, canvas.height / 2 + 14);
  };

  useEffect(() => {
    if (!revealedItems[8]) {
      const timer = setTimeout(initScratchCanvas, 60);
      return () => clearTimeout(timer);
    }
  }, [revealedItems]);

  // Measure actual cleared canvas pixels accurately
  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;

    try {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      let clearedCount = 0;
      // Sample every 16th pixel (stride = 64 bytes) for instant 60fps performance
      const stride = 64;
      const totalSampled = Math.floor(data.length / stride);
      for (let i = 3; i < data.length; i += stride) {
        if (data[i] === 0) {
          clearedCount++;
        }
      }
      const percent = Math.min(100, Math.round((clearedCount / totalSampled) * 100));
      setScratchProgress(percent);
      if (percent >= 70) {
        setRevealedItems((r) => ({ ...r, 8: true }));
      }
      return percent;
    } catch {
      return 0;
    }
  };

  // Scratch action - strictly progressive revealing without sudden early snapping
  const scratchAtPoint = (clientX: number, clientY: number) => {
    if (revealedItems[8]) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    scratchCountRef.current++;
    // Sample every 4 stroke moves to keep UI 60fps responsive
    if (scratchCountRef.current % 4 === 0) {
      checkScratchPercentage();
    }
  };

  // Card 3: Red Silk Ribbon Untie & Open
  const handleOpenRibbon = () => {
    if (ribbonOpening || revealedItems[3]) return;
    setRibbonOpening(true);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#E11D48', '#FB7185', '#F59E0B', '#FBBF24'],
    });

    setTimeout(() => {
      setRevealedItems((prev) => ({ ...prev, 3: true }));
      setRibbonOpening(false);
    }, 650);
  };

  // Card 5: Unlock padlock with password "Minnoş"
  const handleUnlockPadlock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = lockPassword.trim().toLowerCase();
    
    // Check if input matches "minnoş" or variations
    if (cleaned === 'minnoş' || cleaned === 'minnos' || cleaned === 'mınnoş' || cleaned === 'minnosh') {
      setLockSuccess(true);
      setLockError(false);
      
      confetti({
        particleCount: 60,
        spread: 70,
        colors: ['#F59E0B', '#FBBF24', '#E11D48', '#FFFFFF'],
      });

      setTimeout(() => {
        setRevealedItems((prev) => ({ ...prev, 5: true }));
      }, 700);
    } else {
      setLockError(true);
      setTimeout(() => setLockError(false), 2000);
    }
  };

  // Card 7: Scatter rose petals
  const handleScatterPetals = () => {
    if (petalsScattered || revealedItems[7]) return;
    setPetalsScattered(true);

    confetti({
      particleCount: 45,
      spread: 80,
      shapes: ['circle'],
      colors: ['#E11D48', '#FB7185', '#FDA4AF', '#BE123C'],
    });

    setTimeout(() => {
      setRevealedItems((prev) => ({ ...prev, 7: true }));
      setPetalsScattered(false);
    }, 600);
  };

  // Audio setup for Ed Sheeran - Perfect
  useEffect(() => {
    const audio = new Audio(PERFECT_AUDIO_SRC);
    audio.preload = 'auto';
    songAudioRef.current = audio;

    // 10 readings a second keeps the lyric line on the beat ('timeupdate' is ~4/s)
    const timer = window.setInterval(() => {
      if (!audio.paused) setSongTime(audio.currentTime);
    }, 100);

    const onEnded = () => {
      audio.currentTime = 22;
      audio.play().catch(() => {});
    };

    // iPhones ignore a seek made before metadata loads: start at 0:22 once it has
    const onMeta = () => {
      if (audio.currentTime < 22) audio.currentTime = 22;
    };
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnded);

    return () => {
      window.clearInterval(timer);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    };
  }, []);

  // When user enters this section / tab: automatic play starting specifically at 0:22
  useEffect(() => {
    if (isActiveTab && songAudioRef.current) {
      if (songAudioRef.current.currentTime < 22 || songAudioRef.current.paused) {
        songAudioRef.current.currentTime = 22;
      }
      songAudioRef.current
        .play()
        .catch(() => {});
    } else if (!isActiveTab && songAudioRef.current) {
      songAudioRef.current.pause();
    }
  }, [isActiveTab]);

  const toggleReveal = (id: number) => {
    setRevealedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const revealAllPhotos = () => {
    const allRevealed: Record<number, boolean> = {};
    memories.forEach((m) => (allRevealed[m.id] = true));
    setRevealedItems(allRevealed);
  };

  const hideAllPhotos = () => {
    setRevealedItems({});
  };

  const resetAllToInitial = () => {
    setRevealedItems({});
    setScratchProgress(0);
    scratchCountRef.current = 0;
    setIsScratching(false);
    setRibbonOpening(false);
    setLockPassword('');
    setLockError(false);
    setLockSuccess(false);
    setPetalsScattered(false);
    setSpotlightPos(null);
    setCard1ActivePhoto('drawings');
    setSelectedPhotoIndex(null);
    setTimeout(initScratchCanvas, 80);
  };

  const activeLyric = PERFECT_LYRICS.find(
    (l) => songTime >= l.start && songTime <= l.end
  ) || {
    en: "I found a love for me...",
    az: "Özüm üçün bir sevgi tapdım..."
  };

  const handleLike = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setLikedPhotos((prev) => ({ ...prev, [id]: !prev[id] }));
    const rect = e.currentTarget.getBoundingClientRect();
    setHeartExplosion({ id, x: rect.left + rect.width / 2, y: rect.top });
    setTimeout(() => setHeartExplosion(null), 900);
  };

  const nextPhoto = () => {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((selectedPhotoIndex + 1) % memories.length);
  };

  const prevPhoto = () => {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((selectedPhotoIndex - 1 + memories.length) % memories.length);
  };

  return (
    <div id="memories-section" className="w-full max-w-5xl mx-auto flex flex-col items-center">
      {/* Heart Explosion */}
      {heartExplosion && (
        <div
          className="fixed z-50 pointer-events-none animate-ping text-white drop-shadow-lg font-bold text-3xl"
          style={{ left: heartExplosion.x, top: heartExplosion.y }}
        >
          🤍
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedPhotoIndex !== null && (
        createPortal(
<div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedPhotoIndex(null)}
        >
          <button
            onClick={() => setSelectedPhotoIndex(null)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/80 hover:text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-all z-20"
          >
            ✕
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevPhoto();
            }}
            className="absolute left-2 sm:left-6 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all z-20"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              nextPhoto();
            }}
            className="absolute right-2 sm:right-6 text-white/80 hover:text-white p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all z-20"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-2xl w-full bg-white p-4 sm:p-5 pb-6 rounded-3xl shadow-2xl text-rose-950 animate-scaleIn select-none border border-pink-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] sm:aspect-[4/4.5] bg-black">
              <img
                src={selectedPhotoIndex === 0 && memories[0].secondarySrc && card1ActivePhoto === 'drawings' ? memories[0].secondarySrc : memories[selectedPhotoIndex].src}
                alt={memories[selectedPhotoIndex].title}
                className={`w-full h-full object-contain sm:object-cover ${hasPhotoEffect(memories[selectedPhotoIndex].id) ? 'photo-kenburns' : ''}`}
                referrerPolicy="no-referrer"
              />
              {hasPhotoEffect(memories[selectedPhotoIndex].id) && (
                <PhotoEffect key={`lb-${memories[selectedPhotoIndex].id}`} id={memories[selectedPhotoIndex].id} />
              )}
            </div>

            {/* Dual Photo Switch in Lightbox for Card 1 */}
            {selectedPhotoIndex === 0 && memories[0].secondarySrc && (
              <div className="flex items-center justify-center gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setCard1ActivePhoto('drawings')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    card1ActivePhoto === 'drawings'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-pink-100 text-rose-800 hover:bg-pink-200'
                  }`}
                >
                  Rəsmlərimiz 🖍️
                </button>
                <button
                  type="button"
                  onClick={() => setCard1ActivePhoto('drawing')}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    card1ActivePhoto === 'drawing'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-pink-100 text-rose-800 hover:bg-pink-200'
                  }`}
                >
                  Çəkdiyimiz An 🎨
                </button>
              </div>
            )}

            <div className="pt-3 text-center">
              {memories[selectedPhotoIndex].tag && (
                <span className="text-[11px] font-mono uppercase tracking-widest text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  {memories[selectedPhotoIndex].tag}
                </span>
              )}
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-rose-950 mt-2">
                {memories[selectedPhotoIndex].title}
              </h3>
              <p className="text-sm text-rose-900/75 font-light mt-1">
                {memories[selectedPhotoIndex].caption}
              </p>
              <p className="text-[11px] text-rose-400 mt-2 font-mono">
                {selectedPhotoIndex + 1} / {memories.length}
              </p>
            </div>
          </div>
        </div>,
        document.body,
      )
      )}

      {/* Section Header */}
      <div className="text-center mb-8 sm:mb-10 w-full">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100 border border-pink-200/80 text-rose-800 text-xs font-medium tracking-wide mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Xatirələr & Romantik Rəqs</span>
        </div>
        <h2 className="text-2xl sm:text-4xl font-serif font-bold text-rose-950 tracking-tight">
          Səninlə Yaşanan Ən Şirin Nağıl
        </h2>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
          <button
            onClick={resetAllToInitial}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 hover:from-rose-600 hover:to-pink-600 text-white text-xs font-semibold shadow-md shadow-pink-200/80 transition-all active:scale-95 cursor-pointer"
            title="Bütün örtükləri, kilidləri və effektləri ilk halına qaytar"
          >
            <RotateCcw className="w-3.5 h-3.5 text-white" />
            <span>İlk Halına Qaytar ↺</span>
          </button>
          <button
            onClick={revealAllPhotos}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-pink-200/80 text-xs font-medium text-rose-900 shadow-xs transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-amber-500" />
            <span>Hamısını Aç</span>
          </button>
          <button
            onClick={hideAllPhotos}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-pink-200/80 text-xs font-medium text-rose-900 shadow-xs transition-colors cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5 text-rose-500" />
            <span>Hamısını Gizlə</span>
          </button>

          <div className="h-4 w-px bg-pink-200 mx-1 hidden sm:block" />

          <button
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              viewMode === 'grid'
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs'
                : 'text-rose-900/80 hover:text-rose-950 bg-white/70 border border-pink-200/80'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>8 Xatirə Kartı</span>
          </button>
          <button
            onClick={() => setViewMode('slideshow')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              viewMode === 'slideshow'
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs'
                : 'text-rose-900/80 hover:text-rose-950 bg-white/70 border border-pink-200/80'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Slayd-Şou</span>
          </button>
        </div>
      </div>

      {/* Synchronized Romantic Lyrics Display */}
      <div className="w-full max-w-3xl mb-12 bg-white/90 backdrop-blur-2xl border border-pink-200/80 rounded-3xl p-5 sm:p-7 shadow-xl shadow-pink-100/60 relative overflow-hidden text-center">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-52 h-20 bg-pink-300/30 blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center justify-center">
          <p className="font-serif italic text-lg sm:text-2xl text-rose-950 font-bold leading-relaxed max-w-2xl transition-all duration-500">
            "{activeLyric.az}"
          </p>
          <p className="text-xs sm:text-sm text-rose-600/75 font-light mt-1.5 tracking-wide">
            {activeLyric.en}
          </p>
        </div>
      </div>

      {/* The 2 Romantic Couple Videos (Snow Dance & Sweet Kiss Selfie) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 w-full mb-14">
        {/* Video 1: Snow Dance */}
        <div className="relative bg-white/90 backdrop-blur-2xl border border-pink-200/80 rounded-3xl p-4 sm:p-5 shadow-xl shadow-pink-100/50 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-pink-100">
            <div className="flex items-center gap-2">
              <span className="text-xl">❄️</span>
              <div>
                <h4 className="font-serif text-base font-bold text-rose-950">Qarlar Altında Rəqsimiz</h4>
                <p className="text-[11px] text-rose-800/70">Soyuq qış gecəsinin ən unudulmaz xatirəsi</p>
              </div>
            </div>
            <button
              onClick={() => setSnowMuted(!snowMuted)}
              className="p-1.5 rounded-full bg-pink-50 hover:bg-pink-100 text-rose-700 border border-pink-200 transition-colors"
              title={snowMuted ? "Səsi aç" : "Səsi bağla"}
            >
              {snowMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-[9/13] bg-black shadow-inner border border-pink-200/60">
            <video
              src="/assets/aistudio/1000257469_72333e65.mp4"
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted={snowMuted}
              playsInline
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 inset-x-3 pointer-events-none">
              <p className="font-serif italic text-sm text-white drop-shadow">
                "Səninlə rəqs edərkən bütün dünya dayanır..."
              </p>
            </div>
          </div>
        </div>

        {/* Video 2: Sweet Kiss Selfie Video */}
        <div className="relative bg-white/90 backdrop-blur-2xl border border-pink-200/80 rounded-3xl p-4 sm:p-5 shadow-xl shadow-pink-100/50 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-pink-100">
            <div className="flex items-center gap-2">
              <span className="text-xl">✨</span>
              <div>
                <h4 className="font-serif text-base font-bold text-rose-950">Bizim Ən Şirin Anlarımız</h4>
                <p className="text-[11px] text-rose-800/70">Ürəkdən gələn ən səmimi və xoşbəxt anlar</p>
              </div>
            </div>
            <button
              onClick={() => setKissMuted(!kissMuted)}
              className="p-1.5 rounded-full bg-pink-50 hover:bg-pink-100 text-rose-700 border border-pink-200 transition-colors"
              title={kissMuted ? "Səsi aç" : "Səsi bağla"}
            >
              {kissMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-[9/13] bg-black shadow-inner border border-pink-200/60">
            <video
              src="/assets/aistudio/Video_Project_6a1ca06a.mp4"
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted={kissMuted}
              playsInline
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 inset-x-3 pointer-events-none">
              <p className="font-serif italic text-sm text-white drop-shadow">
                "Hər baxışında dünyalar qədər sevgi var..."
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW 1: 8 Distinct Interactive Touch / Reveal Cards */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 w-full">
          {memories.map((item, index) => {
            const isLiked = likedPhotos[item.id];
            const isRevealed = revealedItems[item.id];

            return (
              <div
                key={item.id}
                className={`relative group transition-all duration-500 select-none ${item.rotation || ''}`}
              >
                {/* Polaroid Frame */}
                <div className="relative bg-white p-3 sm:p-3.5 pb-4 sm:pb-5 rounded-2xl shadow-xl shadow-pink-100/60 border border-pink-200/70 overflow-hidden transform transition-all duration-500 hover:rotate-0 hover:scale-[1.02]">
                  {/* Top Washi Tape */}
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 bg-pink-200/80 backdrop-blur-xs border-x border-pink-300 shadow-xs rotate-1 z-30 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-rose-400 shadow-inner" />
                  </div>

                  {/* Photo & Individual Interactive Concealment Container */}
                  <div
                    className="relative overflow-hidden rounded-xl aspect-[4/5] bg-pink-50 border border-pink-100 cursor-pointer"
                    onClick={() => {
                      if (!isRevealed) {
                        // Card-specific click handlers
                        if (item.id === 3) handleOpenRibbon();
                        else if (item.id === 7) handleScatterPetals();
                        else if (item.interactionType !== 'scratch' && item.id !== 5) {
                          toggleReveal(item.id);
                        }
                      } else {
                        setSelectedPhotoIndex(index);
                      }
                    }}
                  >
                    {/* The Real High-Res Photo (Always rendered; visible as covers untie or scratch) */}
                    <img
                      src={item.id === 1 && item.secondarySrc && card1ActivePhoto === 'drawings' ? item.secondarySrc : item.src}
                      alt={item.title}
                      className={`w-full h-full object-cover transition-all duration-700 ${
                        isRevealed || item.interactionType === 'scratch'
                          ? 'opacity-100 scale-100 filter-none'
                          : 'opacity-0 scale-95 pointer-events-none'
                      } ${isRevealed && hasPhotoEffect(item.id) ? 'photo-kenburns' : ''}`}
                      referrerPolicy="no-referrer"
                    />

                    {/* Living effect for revealed photos (cards 2, 3, 4, 6, 7) */}
                    {isRevealed && hasPhotoEffect(item.id) && <PhotoEffect key={`fx-${item.id}`} id={item.id} />}

                    {/* Dual photo switch for Card 1 when revealed */}
                    {item.secondarySrc && isRevealed && (
                      <div
                        className="absolute top-2 left-2 z-20 flex items-center bg-white/80 backdrop-blur-md rounded-full p-0.5 border border-pink-200 text-[10px] shadow-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCard1ActivePhoto((prev) => (prev === 'drawing' ? 'drawings' : 'drawing'));
                        }}
                      >
                        <button
                          type="button"
                          className={`px-2 py-0.5 rounded-full transition-all ${
                            card1ActivePhoto === 'drawings' ? 'bg-rose-600 text-white font-medium shadow-xs' : 'text-rose-800'
                          }`}
                        >
                          Rəsmlər 🖍️
                        </button>
                        <button
                          type="button"
                          className={`px-2 py-0.5 rounded-full transition-all ${
                            card1ActivePhoto === 'drawing' ? 'bg-rose-600 text-white font-medium shadow-xs' : 'text-rose-800'
                          }`}
                        >
                          Çəkdiyimiz An 🎨
                        </button>
                      </div>
                    )}

                    {/* INTERACTION 1: Spotlight (Barmaq işığı) on Card 1 */}
                    {!isRevealed && item.interactionType === 'spotlight' && (
                      <div
                        className="absolute inset-0 z-20 bg-gradient-to-br from-[#3D1424] via-[#5C1E36] to-[#2B0E19] flex flex-col items-center justify-center p-4 text-center overflow-hidden"
                        onMouseMove={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setSpotlightPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                        }}
                        onTouchMove={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setSpotlightPos({
                            x: e.touches[0].clientX - rect.left,
                            y: e.touches[0].clientY - rect.top,
                          });
                        }}
                      >
                        {spotlightPos && (
                          <div
                            className="absolute pointer-events-none rounded-full w-28 h-28 border-2 border-pink-300 shadow-[0_0_50px_rgba(244,114,182,0.8)] overflow-hidden"
                            style={{
                              left: `${spotlightPos.x - 56}px`,
                              top: `${spotlightPos.y - 56}px`,
                            }}
                          >
                            <img
                              src={item.id === 1 && item.secondarySrc && card1ActivePhoto === 'drawings' ? item.secondarySrc : item.src}
                              alt=""
                              className="w-[320px] h-[400px] max-w-none object-cover"
                              style={{
                                transform: `translate(-${spotlightPos.x - 56}px, -${spotlightPos.y - 56}px)`,
                              }}
                            />
                          </div>
                        )}

                        <div className="w-12 h-12 rounded-2xl bg-pink-500/20 text-pink-200 flex items-center justify-center text-xl mb-2">
                          🔦
                        </div>
                        <p className="text-white font-serif font-bold text-sm">
                          {item.interactionTitle}
                        </p>
                        <p className="text-[11px] text-pink-200/90 mt-1">
                          {item.interactionInstruction}
                        </p>

                        <button
                          onClick={() => toggleReveal(item.id)}
                          className="mt-3 px-3.5 py-1 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-medium shadow-md transition-colors"
                        >
                          Şəkli Aç ✨
                        </button>
                      </div>
                    )}

                    {/* INTERACTION 2: Frost / Steam wipe (Dumanlı şüşə) */}
                    {!isRevealed && item.interactionType === 'frost' && (
                      <div className="absolute inset-0 z-20 bg-gradient-to-br from-[#FCE7F3] via-[#FBCFE8] to-[#F472B6] flex flex-col items-center justify-center p-4 text-center group-hover:brightness-105 transition-all">
                        <div className="w-12 h-12 rounded-full bg-white/70 text-rose-600 flex items-center justify-center text-2xl mb-2 animate-pulse shadow-sm">
                          ❄️
                        </div>
                        <p className="text-rose-950 font-serif font-bold text-sm">
                          {item.interactionTitle}
                        </p>
                        <p className="text-[11px] text-rose-800/80 mt-1">
                          {item.interactionInstruction}
                        </p>
                        <div className="mt-3 px-3 py-1 rounded-full bg-white/80 text-rose-800 text-[10px] font-medium flex items-center gap-1 shadow-xs border border-pink-200">
                          <Sparkles className="w-3 h-3 text-pink-500" />
                          <span>Toxunaraq ərit</span>
                        </div>
                      </div>
                    )}

                    {/* INTERACTION 3: Red Silk Ribbon with real untying & opening animation */}
                    {!isRevealed && item.interactionType === 'ribbon' && (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenRibbon();
                        }}
                        className="absolute inset-0 z-20 bg-gradient-to-br from-[#FFF5F8] via-[#FFE4EC] to-[#FCD5DF] flex flex-col items-center justify-center p-4 text-center overflow-hidden cursor-pointer"
                      >
                        {/* Vertical Ribbon (Splits and slides away on open) */}
                        <div className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-red-600 via-rose-500 to-red-700 shadow-md border-x border-pink-300 transition-transform duration-700 ${
                          ribbonOpening ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-100'
                        }`}>
                          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-amber-200/80" />
                        </div>

                        {/* Horizontal Ribbon (Splits and slides away on open) */}
                        <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 h-8 bg-gradient-to-b from-red-600 via-rose-500 to-red-700 shadow-md border-y border-pink-300 transition-transform duration-700 ${
                          ribbonOpening ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
                        }`}>
                          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-amber-200/80" />
                        </div>

                        {/* Central Satin Ribbon Bow (Pops off when untied) */}
                        <div className={`relative z-10 flex flex-col items-center transition-all duration-500 ${
                          ribbonOpening ? 'scale-150 -translate-y-6 opacity-0' : 'scale-100 opacity-100'
                        }`}>
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-500 via-rose-600 to-red-700 text-white font-bold flex items-center justify-center text-2xl shadow-xl border-2 border-pink-200 animate-bounce">
                            🎀
                          </div>
                          <p className="text-rose-950 font-serif font-bold text-sm mt-3 drop-shadow-xs">
                            Qırmızı İpək Lenti Aç
                          </p>
                          <span className="text-[10px] text-rose-800 mt-1 font-semibold bg-white/90 px-3 py-0.5 rounded-full border border-pink-200 shadow-xs">
                            Lenti çək və şəkli aç ✨
                          </span>
                        </div>
                      </div>
                    )}

                    {/* INTERACTION 4: Wax Seal Envelope (Qızılı möhürlü zərf) */}
                    {!isRevealed && item.interactionType === 'wax_seal' && (
                      <div className="absolute inset-0 z-20 bg-gradient-to-br from-[#FFF9FB] via-[#FDE8EE] to-[#FCD6E0] flex flex-col items-center justify-center p-4 text-center">
                        <div className="absolute top-0 inset-x-0 h-28 border-b-2 border-pink-300/60 bg-pink-200/30" />
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 border-2 border-amber-200 text-rose-950 font-bold flex items-center justify-center text-xl shadow-xl z-10">
                          👑
                        </div>
                        <p className="text-rose-950 font-serif font-bold text-sm mt-3 z-10">
                          {item.interactionTitle}
                        </p>
                        <p className="text-[11px] text-rose-800/80 mt-1 z-10">
                          {item.interactionInstruction}
                        </p>
                      </div>
                    )}

                    {/* INTERACTION 5: Golden Padlock with Secret Password ("Minnoş") */}
                    {!isRevealed && item.interactionType === 'padlock' && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 z-20 bg-gradient-to-br from-[#FFF5F8] via-[#FFE4EC] to-[#FDD3DF] flex flex-col items-center justify-center p-4 text-center select-text"
                      >
                        {/* Lock Icon */}
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-200 text-white flex items-center justify-center shadow-xl mb-2 transition-transform ${
                          lockSuccess ? 'scale-125 rotate-12' : lockError ? 'animate-shake' : 'hover:scale-105'
                        }`}>
                          {lockSuccess ? <Unlock className="w-7 h-7 text-white" /> : <Lock className="w-7 h-7 text-white" />}
                        </div>

                        {/* ONLY the exact user-specified text */}
                        <p className="text-rose-950 font-serif font-bold text-sm leading-snug max-w-[220px]">
                          İlk istifadə etdiyim sözlə açılır bu şəkil
                        </p>

                        {/* Secret Password Input Form */}
                        <form
                          onSubmit={handleUnlockPadlock}
                          className="mt-3 flex flex-col items-center gap-2 w-full max-w-[200px]"
                        >
                          <div className="relative w-full">
                            <input
                              type="text"
                              value={lockPassword}
                              onChange={(e) => setLockPassword(e.target.value)}
                              placeholder="O sirli söz..."
                              className={`w-full px-3 py-1.5 text-xs text-center rounded-xl bg-white border outline-none font-medium text-rose-950 placeholder:text-rose-300 shadow-inner transition-colors ${
                                lockError ? 'border-red-500 bg-red-50/50' : 'border-pink-300 focus:border-rose-500'
                              }`}
                            />
                            <KeyRound className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-rose-400 pointer-events-none" />
                          </div>

                          <button
                            type="submit"
                            onClick={() => handleUnlockPadlock()}
                            className="w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white text-xs font-semibold shadow-md shadow-pink-200 transition-transform active:scale-95"
                          >
                            Kilidi Aç 🔐
                          </button>
                        </form>

                        {lockError && (
                          <span className="text-[10px] text-red-600 font-medium mt-1 animate-pulse">
                            O söz deyil, bir daha xatırla... ✨
                          </span>
                        )}
                        {lockSuccess && (
                          <span className="text-[10px] text-emerald-600 font-bold mt-1">
                            Doğrudur, canım! Açılır... 🤍
                          </span>
                        )}
                      </div>
                    )}

                    {/* INTERACTION 6: Velvet Curtains (Məxmər pərdə) */}
                    {!isRevealed && item.interactionType === 'curtains' && (
                      <div className="absolute inset-0 z-20 flex">
                        <div className="w-1/2 h-full bg-gradient-to-r from-rose-900 via-rose-800 to-pink-900 border-r border-pink-300/40 flex items-center justify-end pr-2">
                          <span className="text-pink-200 text-xs">◀</span>
                        </div>
                        <div className="w-1/2 h-full bg-gradient-to-l from-rose-900 via-rose-800 to-pink-900 border-l border-pink-300/40 flex items-center justify-start pl-2">
                          <span className="text-pink-200 text-xs">▶</span>
                        </div>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-3 text-center">
                          <div className="w-10 h-10 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center text-lg mb-1 shadow-lg">
                            🎭
                          </div>
                          <p className="text-white font-serif font-bold text-xs drop-shadow">
                            {item.interactionTitle}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* INTERACTION 7: Rose Petals (Qızılgül ləçəklərini dağıdan effekt) */}
                    {!isRevealed && item.interactionType === 'petals' && (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          handleScatterPetals();
                        }}
                        className="absolute inset-0 z-20 bg-gradient-to-br from-[#FFEBF0] via-[#FED6E2] to-[#FCB3C7] flex flex-col items-center justify-center p-4 text-center overflow-hidden cursor-pointer"
                      >
                        {/* Floating Rose Petals Layer */}
                        <div className={`absolute inset-0 pointer-events-none transition-all duration-700 ${
                          petalsScattered ? 'scale-150 opacity-0' : 'scale-100 opacity-100'
                        }`}>
                          <span className="absolute top-4 left-6 text-2xl animate-float">🌹</span>
                          <span className="absolute top-10 right-8 text-xl animate-float" style={{ animationDelay: '0.4s' }}>🌸</span>
                          <span className="absolute bottom-12 left-8 text-2xl animate-float" style={{ animationDelay: '0.8s' }}>🌹</span>
                          <span className="absolute bottom-6 right-6 text-xl animate-float" style={{ animationDelay: '1.2s' }}>🌸</span>
                          <span className="absolute top-1/2 left-3 text-lg animate-float" style={{ animationDelay: '0.6s' }}>🌹</span>
                          <span className="absolute top-1/3 right-4 text-xl animate-float" style={{ animationDelay: '1.0s' }}>🌹</span>
                        </div>

                        <div className={`relative z-10 flex flex-col items-center transition-all duration-500 ${
                          petalsScattered ? 'scale-125 opacity-0' : 'scale-100 opacity-100'
                        }`}>
                          <div className="w-14 h-14 rounded-full bg-white/90 text-rose-600 flex items-center justify-center text-3xl shadow-lg border border-pink-200 mb-2">
                            🌹
                          </div>
                          <p className="text-rose-950 font-serif font-bold text-sm">
                            Qızılgül Ləçəklərini Dağıt
                          </p>
                          <span className="text-[10px] text-rose-800 mt-1 font-semibold bg-white/80 px-3 py-0.5 rounded-full border border-pink-200 shadow-xs">
                            Toxunaraq ləçəkləri uçur ✨
                          </span>
                        </div>
                      </div>
                    )}

                    {/* INTERACTION 8: True Progressive Scratch-Off Surface (Hissə-hissə silinərək açılan örtük) */}
                    {!isRevealed && item.interactionType === 'scratch' && (
                      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                        <canvas
                          ref={canvasRef}
                          width={320}
                          height={400}
                          className="w-full h-full cursor-crosshair touch-none select-none"
                          onMouseDown={() => setIsScratching(true)}
                          onMouseUp={() => {
                            setIsScratching(false);
                            checkScratchPercentage();
                          }}
                          onMouseLeave={() => {
                            setIsScratching(false);
                            checkScratchPercentage();
                          }}
                          onMouseMove={(e) => {
                            if (isScratching) scratchAtPoint(e.clientX, e.clientY);
                          }}
                          onTouchStart={() => setIsScratching(true)}
                          onTouchEnd={() => {
                            setIsScratching(false);
                            checkScratchPercentage();
                          }}
                          onTouchMove={(e) => {
                            if (e.touches[0]) scratchAtPoint(e.touches[0].clientX, e.touches[0].clientY);
                          }}
                        />

                        {/* Button to fully reveal when desired */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setRevealedItems((r) => ({ ...r, 8: true }));
                          }}
                          className="absolute bottom-3 px-3.5 py-1 rounded-full bg-white/90 hover:bg-white text-rose-900 text-[10px] font-semibold backdrop-blur-md border border-pink-200 shadow-sm transition-transform active:scale-95"
                        >
                          Tam Göstər ✨ ({Math.min(100, Math.round(scratchProgress))}%)
                        </button>
                      </div>
                    )}

                    {/* Overlay controls when photo is revealed */}
                    {isRevealed && (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        {/* Expand Icon */}
                        <div className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 text-rose-800 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </div>

                        {/* Heart Reaction Button */}
                        <button
                          onClick={(e) => handleLike(e, item.id)}
                          className={`absolute bottom-2 right-2 p-2 rounded-full backdrop-blur-md transition-all shadow-md z-10 ${
                            isLiked
                              ? 'bg-rose-500 text-white scale-110 shadow-pink-300'
                              : 'bg-white/90 text-rose-300 hover:scale-110'
                          }`}
                          title="Bu anı sev"
                        >
                          <Heart className="w-3.5 h-3.5 fill-white text-white drop-shadow-xs" />
                        </button>

                        {/* Tag */}
                        {item.tag && (
                          <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/80 backdrop-blur-sm text-rose-900 text-[9px] font-medium border border-pink-200">
                            {item.tag}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Caption & Title */}
                  <div className="mt-3 text-center px-1">
                    <h4
                      className={`font-serif text-sm sm:text-base font-bold text-rose-950 truncate transition-all duration-300 ${
                        isRevealed ? 'opacity-100' : 'opacity-40 select-none'
                      }`}
                    >
                      {isRevealed ? item.title : `Xatirə #${item.id}`}
                    </h4>
                    <p
                      className={`text-[11px] text-rose-800/70 font-light mt-0.5 truncate transition-all duration-300 ${
                        isRevealed ? 'opacity-100' : 'opacity-40 select-none'
                      }`}
                    >
                      {isRevealed ? item.caption : 'Toxunduqda açılacaq...'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Quick reset button below the grid */}
          <div className="col-span-full flex justify-center pt-4 pb-2">
            <button
              onClick={resetAllToInitial}
              className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-white/90 hover:bg-white border border-pink-300 text-rose-950 text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg shadow-pink-200/60 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-rose-500 transition-transform group-hover:-rotate-90 duration-300" />
              <span>Bütün Şəkilləri və Örtükləri İlk Halına Qaytar ↺</span>
            </button>
          </div>
        </div>
      )}

      {/* VIEW 2: Slideshow Mode */}
      {viewMode === 'slideshow' && (
        <div className="w-full max-w-2xl relative select-none">
          <div className="relative bg-white p-4 sm:p-6 pb-8 rounded-3xl shadow-xl shadow-pink-100/60 border border-pink-200/70 text-rose-950 overflow-hidden">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-pink-200/80 backdrop-blur-sm border-x border-pink-300 shadow-xs z-20 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-inner" />
            </div>

            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] sm:aspect-[4/4.5] bg-pink-50 border border-pink-100">
              <img
                src={memories[slideshowIndex].src}
                alt={memories[slideshowIndex].title}
                className={`w-full h-full object-cover transition-all duration-1000 ease-in-out transform scale-100 hover:scale-105 ${hasPhotoEffect(memories[slideshowIndex].id) ? 'photo-kenburns' : ''}`}
                referrerPolicy="no-referrer"
              />
              {hasPhotoEffect(memories[slideshowIndex].id) && (
                <PhotoEffect key={`ss-${memories[slideshowIndex].id}`} id={memories[slideshowIndex].id} />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

              <button
                onClick={() => setSlideshowIndex((slideshowIndex - 1 + memories.length) % memories.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/70 hover:bg-white text-rose-900 backdrop-blur-sm transition-all shadow-md"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSlideshowIndex((slideshowIndex + 1) % memories.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/70 hover:bg-white text-rose-900 backdrop-blur-sm transition-all shadow-md"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 text-center">
              {memories[slideshowIndex].tag && (
                <span className="text-[11px] font-mono uppercase tracking-widest text-rose-600 bg-pink-50 px-3 py-0.5 rounded-full border border-pink-200">
                  {memories[slideshowIndex].tag}
                </span>
              )}
              <h3 className="font-serif text-2xl font-bold text-rose-950 mt-2">
                {memories[slideshowIndex].title}
              </h3>
              <p className="text-sm text-rose-900/75 font-light mt-1">
                {memories[slideshowIndex].caption}
              </p>

              <div className="flex items-center justify-center gap-1.5 mt-4">
                {memories.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideshowIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === slideshowIndex ? 'w-6 bg-rose-600' : 'w-1.5 bg-pink-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
