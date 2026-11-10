# Neytral Giriş Yoxlanışı və Gizli Sürpriz Keçidi

Linkə daxil olan kimi sürprizin dərhal hiss olunmaması üçün ilk növbədə neytral, zərif krem və təmkinli boz tonlarda "Şəxsi Giriş Yoxlanışı" ekranı təqdim edilir. Heç bir birbaşa keçid düyməsi qoyulmur; 3 xana doldurulduqdan sonra giriş təsdiqlənir və əsl ad günü sürprizinə keçid açılır.

## User Review & Critical Decisions

> [!IMPORTANT]
> İstifadəçinin sorğusuna və təsdiq etdiyi cavablara əsasən:
> - **Giriş ekranı prioritet**: Linkə girəndə hər şeydən əvvəl bu ekran açılır. Sürpriz, çəhrayı rənglər və ya ürəklər görünmür.
> - **Mövzu və mesaj**: "Təhlükəsiz Şəxsi Giriş / Giriş İcazəsi Yoxlanışı" üslubunda, tamamilə neytral və rəsmi-zərif başlıq.
> - **Rəng palitrası**: Zərif krem (`#FAF9F6`), fil sümüyü və neytral boz (`slate-600/700`) — sadə, şübhə doğurmayan və estetik.
> - **Keçid qaydası**: "Birbaşa keç" düyməsi ləğv edilir. 3 sualın (ilk tarix, doğum günü və ad) hər üçü doldurulduqda sistem məlumatları təsdiqləyir və sürpriz qutusu üzə çıxır.

---

### 1. Overview & Core Concept
- **Gizli Giriş Qapısı (Disguised Entry Portal)**: Səhifəyə ilk baxışda adi bir təhlükəsizlik və ya şəxsi profil təsdiq sistemi kimi görünür. Başlıq: *"Şəxsi Giriş Portalı — Zəhmət olmasa kimliyinizi təsdiqləyin"*.
- **3 Təsdiq Xanaları**:
  1. *Qeydiyyat / Başlanğıc Tarixi* (Gözlənilən: 10 Noyabr 2024 və ya istənilən tarix)
  2. *Doğum Tarixi*
  3. *Ad / Təxəllüs*
- **Təsdiqlənmə və Keçid Animasiyası**: 3 xana da doldurulub düymə sıxıldıqda kiçik yüklənmə indikatoru ("Məlumatlar yoxlanılır... Giriş təsdiqləndi ✨") işə düşür və ardınca hədiyyə bağlaması açılaraq ad günü nağılı başlayır.

---

### 2. User Experience & Visual Design
- **Rənglər (Giriş Ekranı)**: 
  - Arxa fon: Təmiz krem və yumşaq açıq daş rəngi (`bg-[#FBFBF9]`, `from-[#FAF9F6] to-[#F3F2EE]`).
  - Kart: Minimalist ağ və krem şüşə panel (`bg-white/95 border-stone-200/90 shadow-xl shadow-stone-200/40`).
  - Tipoqrafiya: Neytral və peşəkar `font-sans` başlıqlar və etiketlər (`text-stone-800`, `text-stone-500`).
  - İkonlar: Neytral kilid (`ShieldCheck`, `Lock`, `KeyRound`) — heç bir ürək və ya çəhrayı element yoxdur.
- **Sürprizə Keçid**: Təsdiqdən dərhal sonra zərif açılma animasiyası ilə səhifə parlaq çəhrayı-ağ ad günü hədiyyə qutusuna çevrilir.

---

### 3. Key Product Decisions & Trade-Offs
- **Niyə heç bir çəhrayı/ürək detalı yoxdur?**: İstifadəçinin əsas məqsədi link göndərilən şəxsdə heç bir ilkin şübhə yaratmamaq və onun həqiqətən adi bir təsdiq portalına girdiyini düşünməsini təmin etməkdir.
- **Doğrulama qaydası**: 3 xana da boş qalmadıqda sistem dərhal icazə verir, heç bir xəta bloklaması olmadan axıcı keçid təmin edilir.

---

### 4. Technical Architecture & Component Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. INITIAL LANDING (App.tsx: !isVerified)                   │
│                                                             │
│    ┌──────────────────────────────────────────────────┐     │
│    │ Neutral Disguised Portal (DisguisedEntryGate)    │     │
│    │ Colors: Cream & Neutral Slate · Shield / Lock    │     │
│    │ 3 Verification Inputs: Date, Birthday, Name      │     │
│    │ Action: "Təsdiqlə və Daxil Ol" (No skip button)  │     │
│    └─────────────────────────┬────────────────────────┘     │
│                              │ (When all 3 filled)          │
│                              ▼                              │
│ 2. SURPRISE UNVEILED (isVerified === true)                  │
│                                                             │
│    ┌──────────────────────────────────────────────────┐     │
│    │ TeaserBox: Romantic Gift Unboxing 🎁             │     │
│    │ (Silk Ribbon, Confetti, Happy Birthday Teaser)   │     │
│    └─────────────────────────┬────────────────────────┘     │
│                              │ (When gift box unboxed)      │
│                              ▼                              │
│ 3. MAIN BIRTHDAY APPLICATION                                │
│    - Bizim Hekayəmiz (LoveCounter: 2024-11-10)              │
│    - Tort Bölməsi (BirthdayCake with 15s Song)              │
│    - Xatirələr & Rəqs (8 Cards, Scratch %, White Hearts)    │
│    - Sevgi Məktubu (3D Envelope Reveal ✉️)                  │
└─────────────────────────────────────────────────────────────┘
```
