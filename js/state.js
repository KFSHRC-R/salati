// Saved settings, translations and small shared helpers.

export const KFSH_RIYADH = { lat: 24.6705, lng: 46.6760, mode: 'kfsh' };

const DEFAULTS = {
  lang: 'ar', theme: 'auto', bg: 'paper', scale: 1,
  loc: null,
  notify: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
  sound: 'makkah', before: 0, azkarRemind: true, kahfRemind: true, eidRemind: true, qada: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  lastRead: null, khatma: null, reciter: 'Alafasy_128kbps',
  tasbih: { phrase: 0, target: 33, count: 0, laps: 0, days: {} },
  goals: {}, custom: []
};

let saved = {};
try { saved = JSON.parse(localStorage.getItem('salati') || '{}'); } catch { saved = {}; }
export const S = { ...structuredClone(DEFAULTS), ...saved };
export const save = () => localStorage.setItem('salati', JSON.stringify(S));

// Adhan sounds: www/audio/<id>.mp3 (full), www/<id>.caf + android res/raw/<id>.wav (alert clip under 30 s)
export const SOUNDS = ['makkah', 'madinah', 'adhan1', 'adhan2', 'adhan3'];

export const BACKGROUNDS = {
  paper: { light: '#f3f3f1', dark: '#0e1613', ar: 'ورقي', en: 'Paper' },
  mint:  { light: '#e4f1ea', dark: '#0b1c16', ar: 'نعناعي', en: 'Mint' },
  sand:  { light: '#f5eedd', dark: '#19160f', ar: 'رملي', en: 'Sand' },
  sky:   { light: '#e5eef5', dark: '#0c1620', ar: 'سماوي', en: 'Sky' },
  rose:  { light: '#f6e8e8', dark: '#1c1214', ar: 'وردي', en: 'Rose' },
  white: { light: '#ffffff', dark: '#000000', ar: 'أبيض', en: 'White' }
};

const T = {
  appName: ['صلاتي KFSH', 'صلاتي KFSH'],
  today: ['اليوم', 'Today'], increase: ['زيادة', 'Increase'], decrease: ['إنقاص', 'Decrease'], previous: ['السابق', 'Previous'], next: ['التالي', 'Next'],
  home: ['الرئيسية', 'Home'], quran: ['القرآن', 'Quran'], azkar: ['الأذكار', 'Azkar'],
  qibla: ['القبلة', 'Qibla'], more: ['المزيد', 'More'], settings: ['الإعدادات', 'Settings'],
  fajr: ['الفجر', 'Fajr'], sunrise: ['الشروق', 'Sunrise'], dhuhr: ['الظهر', 'Dhuhr'], jumuah: ['الجمعة', "Jumu'ah"],
  asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'],
  nextPrayer: ['الصلاة القادمة', 'Next prayer'], in: ['بعد', 'in'],
  qiblaHere: ['من موقعك الآن', 'Your current location'], qiblaSaved: ['تعذّر تحديد موقعك الآن، الاتجاه من', 'Could not get your position; using'], locatingQibla: ['جارٍ تحديد موقعك…', 'Finding your location…'],
  myLocation: ['موقعك الحالي', 'Your location'], kfshRiyadh: ['KFSH الرياض', 'KFSH Riyadh'],
  method: ['طريقة الحساب: أم القرى', 'Method: Umm al-Qura'],
  morningAzkar: ['أذكار الصباح', 'Morning azkar'], eveningAzkar: ['أذكار المساء', 'Evening azkar'],
  eidRemind: ['تهنئة العيدين (الفطر والأضحى)', 'Eid greetings (Fitr and Adha)'], eidFitr: ['عيد فطر مبارك', 'Eid al-Fitr Mubarak'], eidAdha: ['عيد أضحى مبارك', 'Eid al-Adha Mubarak'], eidBody: ['تقبّل الله منا ومنكم، وكل عام وأنتم بخير', 'May Allah accept from us and from you'],
  kahfRemind: ['تذكير سورة الكهف يوم الجمعة', 'Friday reminder to read Surat Al-Kahf'], kahfTitle: ['يوم الجمعة: سورة الكهف', 'Friday: Surat Al-Kahf'], kahfBody: ['اقرأ سورة الكهف اليوم', 'Read Surat Al-Kahf today'],
  qada: ['قضاء الصلوات الفائتة', 'Missed prayers'], qadaNote: ['سجّل الصلوات الفائتة واطرح واحدة عند قضائها.', 'Track missed prayers and mark them as you make them up.'], qadaDay: ['أضف يومًا كاملًا', 'Add a whole day'], qadaLeft: ['المتبقي', 'Left to make up'], qadaDone: ['لا يوجد صلوات فائتة', 'Nothing left to make up'],
  saveOffline: ['حفظ السورة للاستماع دون إنترنت', 'Save this sura to listen offline'], savedOffline: ['محفوظة على الجهاز', 'Saved on this phone'],
  downloads: ['التلاوات المحفوظة', 'Saved recitations'], surasN: ['سورة', 'suras'], remove: ['حذف', 'Remove'], noDownloads: ['لا توجد تلاوات محفوظة. اضغط زر الحفظ في مشغّل السورة.', 'Nothing saved yet. Tap the save button in a sura\'s player.'],
  sickDuaa: ['أدعية المرضى', 'Duaa for the sick'], duas: ['أدعية', 'Duas'], sebha: ['السبحة', 'Tasbih beads'], duasSub: ['أدعية مختارة للمرضى', 'Selected duas for the sick'],
  prayed: ['صليت', 'Prayed'], readDone: ['قرأت', 'Read'], sickPrayer: ['صلاة المريض وطهارته', 'How the sick pray'], continueReading: ['متابعة القراءة', 'Continue reading'], continueListening: ['متابعة الاستماع', 'Continue listening'],
  startReading: ['ابدأ القراءة', 'Start reading'], todayGoals: ['عبادات اليوم', "Today's worship"],
  enableNotif: ['فعّل تنبيهات الأذان', 'Turn on adhan alerts'],
  enableNotifWhy: ['ليصلك تنبيه عند دخول وقت كل صلاة.', 'Get an alert when each prayer time begins.'],
  enable: ['تفعيل', 'Turn on'], notifBlocked: ['التنبيهات موقوفة من إعدادات الجهاز.', 'Notifications are blocked in device settings.'],
  suras: ['السور', 'Surahs'], juz: ['الأجزاء', 'Juz'], khatma: ['الختمة', 'Khatma'],
  searchQuran: ['ابحث باسم السورة أو كلمة من الآية', 'Search a surah name or a word'],
  meccan: ['مكية', 'Meccan'], medinan: ['مدنية', 'Medinan'], ayahs: ['آيات', 'ayahs'], ayah: ['آية', 'Ayah'],
  juzN: ['الجزء', 'Juz'], page: ['صفحة', 'Page'], startsAt: ['يبدأ من', 'starts at'],
  saveSpot: ['حفظ موضع القراءة', 'Save my place'], saved: ['تم الحفظ', 'Saved'],
  nextSura: ['السورة التالية', 'Next surah'], prevSura: ['السورة السابقة', 'Previous surah'],
  results: ['نتيجة', 'results'], noResults: ['لا توجد نتائج', 'No results'],
  khatmaPlan: ['خطة ختم القرآن', 'Plan to finish the Quran'],
  khatmaPick: ['اختر عدد الأيام لإتمام الختمة', 'Choose how many days to finish'], days: ['يوم', 'days'],
  startKhatma: ['ابدأ الختمة', 'Start khatma'], todayWird: ['ورد اليوم', "Today's portion"],
  fromPage: ['من صفحة', 'From page'], toPage: ['إلى صفحة', 'to page'], readNow: ['اقرأ الآن', 'Read now'],
  doneWird: ['أنهيت ورد اليوم', 'I finished today'], finishBy: ['موعد الختم المتوقع', 'Expected finish'],
  behind: ['متأخر عن الخطة بـ', 'Behind plan by'], onTrack: ['أنت على الخطة', 'You are on track'],
  khatmaDone: ['ختمت القرآن، تقبّل الله منك', 'Khatma complete. May Allah accept it.'],
  newKhatma: ['ختمة جديدة', 'New khatma'], cancel: ['إلغاء', 'Cancel'], portion: ['الورد', 'Portion'],
  allChapters: ['كل أبواب حصن المسلم', 'All Hisn al-Muslim chapters'], searchAzkar: ['ابحث في الأذكار', 'Search azkar'],
  afterPrayer: ['أذكار بعد الصلاة', 'After prayer'], sleep: ['أذكار النوم', 'Before sleep'], morningEvening: ['الصباح والمساء', 'Morning & evening'],
  ruqya: ['الرقية الشرعية', 'Ruqya'], ruqyaNote: ['آيات من القرآن الكريم، منقولة من نص المصحف كما هو.', 'Verses of the Quran, copied exactly from the Mushaf text.'],
  times: ['مرات', 'times'], once: ['مرة', 'once'], reset: ['إعادة', 'Reset'], done: ['تم', 'Done'], of: ['من', 'of'],
  tapToCount: ['اضغط على الذكر للعدّ', 'Tap a dhikr to count'],
  compassStart: ['تشغيل البوصلة', 'Start compass'], qiblaAngle: ['اتجاه القبلة', 'Qibla direction'],
  fromNorth: ['من الشمال', 'from north'], distance: ['المسافة إلى الكعبة', 'Distance to the Kaaba'], km: ['كم', 'km'],
  facingQibla: ['أنت باتجاه القبلة', 'You are facing the Qibla'], turn: ['أدر الجوال حتى يلتقي السهم بالكعبة', 'Turn until the arrow meets the Kaaba'],
  noCompass: ['لا توجد بوصلة في هذا الجهاز. استخدم الزاوية أعلاه مع بوصلة أخرى.', 'This device has no compass. Use the angle above with another compass.'],
  calibrate: ['إذا اضطربت القراءة، حرّك الجوال على شكل الرقم 8.', 'If the reading jumps, move the phone in a figure 8.'],
  dhikr: ['ذكر', 'dhikr'], tasbihGuided: ['الأذكار', 'Dhikr'], tasbihFree: ['عدّاد حر', 'Counter'], chooseDhikr: ['اختر الذكر', 'Choose dhikr'],
  dhikrVirtue: ['فضل الذكر', 'Virtue'], freeNote: ['اضغط على الدائرة لتعدّ أي ذكر تريده.', 'Tap the circle to count any dhikr you like.'],
  voiceCount: ['بالصوت', 'By voice'], nextDhikr: ['التالي', 'Next'], options: ['الخيارات', 'Options'], close: ['إغلاق', 'Close'],
  vibrate: ['الاهتزاز عند الضغط', 'Vibrate on tap'],
  voiceHelp: ['قل الذكر بوضوح ليُحسب تلقائيًا. لا يُحفظ الصوت.', 'Say the dhikr clearly to count repetitions. Audio is not saved.'],
  voiceListening: ['أستمع… قل الذكر بصوت واضح', 'Listening… say the dhikr clearly'],
  voiceUnavailable: ['التعرّف على الصوت غير متاح. اسمح بالميكروفون والتعرّف على الكلام من إعدادات الهاتف.', 'Voice counting is not available. Allow the microphone and speech recognition in the phone settings.'],
  compass: ['البوصلة', 'Compass'], qiblaMap: ['الخريطة', 'Map'], kaaba: ['الكعبة المشرفة', 'The Kaaba'],
  mapNeedsNet: ['الخريطة تحتاج اتصالًا بالإنترنت، والخط والاتجاه يظهران دونه.', 'The map needs internet; the line and direction still show without it.'],
  tasbih: ['التسبيح', 'Tasbih'], target: ['الهدف', 'Target'], lap: ['الدورة', 'Round'], todayTotal: ['مجموع اليوم', 'Today'],
  goals: ['العبادات اليومية', 'Daily worship'], addGoal: ['أضف هدفًا', 'Add a goal'], add: ['إضافة', 'Add'], last7: ['آخر 7 أيام', 'Last 7 days'],
  calendar: ['التقويم', 'Calendar'], occasion: ['مناسبة', 'Occasion'], whiteDays: ['الأيام البيض', 'White days'], calNote: ['التقويم حسب أم القرى، وقد يختلف موعد المناسبة يومًا بحسب رؤية الهلال.', 'Umm al-Qura calendar. Dates may differ by a day depending on moon sighting.'],
  mosques: ['المساجد القريبة', 'Nearby mosques'], mosquesNote: ['يفتح الخرائط ويبحث عن المساجد حولك.', 'Opens Maps and searches for mosques around you.'],
  about: ['عن التطبيق والمصادر', 'About & sources'],
  display: ['العرض', 'Display'], language: ['اللغة', 'Language'], theme: ['المظهر', 'Theme'],
  light: ['فاتح', 'Light'], dark: ['داكن', 'Dark'], auto: ['تلقائي', 'Auto'],
  background: ['لون الخلفية', 'Background colour'], textSize: ['حجم الخط والتكبير', 'Text size & zoom'],
  preview: ['بسم الله، هذا مثال لحجم الخط.', 'Bismillah. This is how text will look.'],
  location: ['الموقع', 'Location'], useGps: ['استخدم موقعي (GPS)', 'Use my location (GPS)'], useKfsh: ['استخدم KFSH الرياض', 'Use KFSH Riyadh'],
  locating: ['جارٍ تحديد الموقع…', 'Finding your location…'], gpsFail: ['تعذّر تحديد الموقع، تم استخدام KFSH الرياض.', 'Could not get your location. Using KFSH Riyadh.'],
  notifications: ['التنبيهات', 'Notifications'], adhanSound: ['صوت الأذان', 'Adhan sound'],
  makkah: ['أذان مكة المكرمة', 'Makkah adhan'], madinah: ['أذان المدينة المنورة', 'Madinah adhan'],
  adhan1: ['أذان 1', 'Adhan 1'], adhan2: ['أذان 2 (صباح فخري)', 'Adhan 2 (Sabah Fakhri)'], adhan3: ['أذان 3', 'Adhan 3'], defaultTone: ['نغمة الجهاز', 'Device tone'], reminders: ['تذكيرات', 'Reminders'],
  qisas: ['قصص الأنبياء', "Prophets' stories"], qisasBy: ['ابن كثير · قصص الأنبياء', 'Ibn Kathir · Qisas al-Anbiya'],
  qisasNote: ['من كتاب «قصص الأنبياء» للحافظ ابن كثير، بالنص العربي الكامل. اضغط ▶︎ ليقرأها صوت هاتفك، أو اضغط أي فقرة لتبدأ منها.', "From Ibn Kathir's Qisas al-Anbiya, full Arabic text. Press ▶︎ and your phone's voice reads it aloud, or tap any paragraph to start there."],
  listenMin: ['نحو % دقيقة استماع', 'about % min listening'],
  nextStory: ['القصة التالية', 'Next story'], phoneVoice: ['يقرأ بصوت الهاتف', "Read by your phone's voice"],
  noArabicVoice: ['لا يوجد صوت عربي في الهاتف. أضفه من إعدادات الهاتف ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات.', 'No Arabic voice on this device. Add one in the phone settings under Accessibility → Spoken content → Voices.'],
  listen: ['استمع', 'Listen'], needInternetAudio: ['تعذّر تشغيل الصوت. تأكد من اتصال الإنترنت.', 'Could not play the audio. Check your internet connection.'],
  recitation: ['تلاوة', 'Recitation'], wholeQuran: ['القرآن كاملًا', 'Whole Quran'], wholeIntro: ['استمع إلى القرآن كاملًا بالقارئ الذي تختاره، مع حفظ موضع التوقف.', 'Listen to the whole Quran with your chosen reciter. Your place is saved.'], wholeStart: ['ابدأ من الفاتحة', 'Start from Al-Fatiha'], wholeResume: ['أكمل من', 'Continue from'], reciter: ['القارئ', 'Reciter'], needInternet: ['تعذّر تشغيل التلاوة. تأكد من اتصال الإنترنت.', 'Could not play the recitation. Check your internet connection.'],
  play: ['تشغيل', 'Play'], stop: ['إيقاف', 'Stop'], beforeAlert: ['تذكير قبل الصلاة', 'Reminder before prayer'], off: ['بدون', 'Off'], min: ['دقيقة', 'min'],
  azkarRemind: ['تذكير الأذكار (الصباح بعد الفجر، والمساء بعد العصر)', 'Azkar reminders (morning after Fajr, evening after Asr)'],
  testNotif: ['جرّب تنبيهًا بعد 5 ثوانٍ', 'Send a test alert in 5 seconds'], notifOn: ['التنبيهات مفعّلة', 'Notifications are on'],
  exactAlarm: ['للتنبيه في الوقت بالضبط على أندرويد، اسمح بالمنبهات الدقيقة', 'For on-time alerts on Android, allow exact alarms'], allow: ['السماح', 'Allow'],
  webNotifNote: ['في نسخة الموقع تصل التنبيهات فقط والصفحة مفتوحة. للتنبيه الدائم استخدم تطبيق الجوال.', 'On the website, alerts only arrive while the page is open. Use the phone app for alerts at all times.'],
  prayerNow: ['حان الآن وقت صلاة', 'It is time for'], minutesLeft: ['دقيقة على صلاة', 'minutes until'], remain: ['بقي', ''],
  azkarTime: ['وقت الأذكار', 'Time for azkar'],
  testTitle: ['تنبيه تجريبي', 'Test alert'], testSent: ['سيصلك التنبيه بعد 5 ثوانٍ', 'The alert will arrive in 5 seconds'], testBody: ['التنبيهات تعمل بشكل صحيح.', 'Notifications are working.'],
  back: ['رجوع', 'Back']
};

export const t = k => (T[k] ? T[k][S.lang === 'en' ? 1 : 0] : k);
export const isAr = () => S.lang !== 'en';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
export const num = n => String(n); // Western digits everywhere; the Bukra Arabic zero reads like a dot. Ayah markers keep Arabic-Indic (arNum).
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const Cap = window.Capacitor;
export const native = !!Cap?.isNativePlatform?.();
export const platform = Cap?.getPlatform?.() || 'web';
export const plugin = name => (native ? Cap.Plugins[name] : null);

export function haptic(strong = false) {
  const H = plugin('Haptics');
  if (H) H.impact({ style: strong ? 'HEAVY' : 'LIGHT' }).catch(() => {});
  else navigator.vibrate?.(strong ? 40 : 8);
}

export function h(html) { // build elements from a template string
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content;
}

// Where the phone is right now (for the Qibla), or null. Separate from S.loc, which is the prayer-times location the user chose.
export async function here() {
  const opts = { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 };
  const Geo = plugin('Geolocation');
  try {
    const p = Geo ? await Geo.getCurrentPosition(opts)
      : await new Promise((ok, fail) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(ok, fail, opts) : fail());
    return { lat: p.coords.latitude, lng: p.coords.longitude };
  } catch { return null; }
}
