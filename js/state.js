// Saved settings, translations and small shared helpers.

export const KFSH_RIYADH = { lat: 24.6705, lng: 46.6760, mode: 'kfsh' };
// City centres for people who do not use GPS. [id, Arabic, English, lat, lng]
export const CITIES = [
  ['riyadh', 'الرياض', 'Riyadh', 24.7136, 46.6753], ['jeddah', 'جدة', 'Jeddah', 21.4858, 39.1925], ['makkah', 'مكة المكرمة', 'Makkah', 21.4225, 39.8262],
  ['madinah', 'المدينة المنورة', 'Madinah', 24.4672, 39.6111], ['dammam', 'الدمام', 'Dammam', 26.4207, 50.0888], ['khobar', 'الخبر', 'Al Khobar', 26.2172, 50.1971],
  ['ahsa', 'الأحساء', 'Al-Ahsa', 25.3833, 49.5867], ['jubail', 'الجبيل', 'Jubail', 27.0174, 49.6225], ['taif', 'الطائف', 'Taif', 21.2703, 40.4158],
  ['qassim', 'بريدة', 'Buraydah', 26.3260, 43.9750], ['hail', 'حائل', 'Hail', 27.5114, 41.7208], ['tabuk', 'تبوك', 'Tabuk', 28.3835, 36.5662],
  ['abha', 'أبها', 'Abha', 18.2164, 42.5053], ['khamis', 'خميس مشيط', 'Khamis Mushait', 18.3060, 42.7290], ['jazan', 'جازان', 'Jazan', 16.8892, 42.5511],
  ['najran', 'نجران', 'Najran', 17.5656, 44.2289], ['baha', 'الباحة', 'Al-Baha', 20.0129, 41.4677], ['yanbu', 'ينبع', 'Yanbu', 24.0890, 38.0618],
  ['arar', 'عرعر', 'Arar', 30.9753, 41.0381], ['jouf', 'سكاكا', 'Sakaka', 29.9697, 40.2064]
];

const DEFAULTS = {
  lang: 'ar', theme: 'auto', bg: 'paper', scale: 1,
  loc: null, locAuto: true, bedside: false, pinnedVerse: null,   // locAuto: follow GPS every time the app opens
  notify: { fajr: true, sunrise: false, dhuhr: true, asr: true, maghrib: true, isha: true },
  sound: 'makkah', before: 0, azkarRemind: true, kahfRemind: true, eidRemind: true, hadithRemind: true, tasbihRemind: true, duhaRemind: true, wirdRemind: true, witrRemind: true, mulkRemind: true, fastRemind: true, qada: { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
  lastRead: null, bookmark: null, khatma: null, reciter: 'Alafasy_128kbps',
  tasbih: { phrase: 0, target: 33, count: 0, laps: 0, days: {} },
  goals: {}, custom: []
};

let saved = {};
try { saved = JSON.parse(localStorage.getItem('salati') || '{}'); } catch { saved = {}; }
export const S = { ...structuredClone(DEFAULTS), ...saved };
export const save = () => localStorage.setItem('salati', JSON.stringify(S));
// Every reminder that has its own on/off switch in Settings (adhan per prayer is S.notify).
export const REMINDERS = ['azkarRemind', 'hadithRemind', 'tasbihRemind', 'duhaRemind', 'wirdRemind', 'witrRemind', 'mulkRemind', 'fastRemind', 'kahfRemind', 'eidRemind'];
if ('worshipRemind' in S) { if (!S.worshipRemind) S.duhaRemind = S.wirdRemind = S.witrRemind = false; delete S.worshipRemind; }   // one switch became three (Dec 2026)

// Adhan sounds: www/audio/<id>.mp3 (full), www/<id>.caf + android res/raw/<id>.wav (alert clip under 30 s)
export const SOUNDS = ['makkah', 'madinah', 'adhan1', 'adhan2', 'adhan3'];

export const BACKGROUNDS = {
  paper: { light: '#f3f3f1', dark: '#0e1613', ar: 'ورقي', en: 'Paper' },
  mint:  { light: '#e4f1ea', dark: '#0a2a1e', ar: 'نعناعي', en: 'Mint' },
  sand:  { light: '#f5eedd', dark: '#2a2214', ar: 'رملي', en: 'Sand' },
  sky:   { light: '#e5eef5', dark: '#0d2136', ar: 'سماوي', en: 'Sky' },
  rose:  { light: '#f6e8e8', dark: '#2e161c', ar: 'وردي', en: 'Rose' },
  white: { light: '#ffffff', dark: '#000000', ar: 'أبيض', en: 'White', darkAr: 'أسود', darkEn: 'Black' }   // dark mode can't be white, so it says what it shows
};

const T = {
  appName: ['صلاتي KFSH', 'صلاتي KFSH'],
  today: ['اليوم', 'Today'], increase: ['زيادة', 'Increase'], decrease: ['إنقاص', 'Decrease'], previous: ['السابق', 'Previous'], next: ['التالي', 'Next'],
  home: ['الرئيسية', 'Home'], quran: ['القرآن', 'Quran'], azkar: ['الأذكار', 'Azkar'],
  qibla: ['القبلة', 'Qibla'], more: ['المزيد', 'More'], settings: ['الإعدادات', 'Settings'],
  fajr: ['الفجر', 'Fajr'], sunrise: ['الشروق', 'Sunrise'], dhuhr: ['الظهر', 'Dhuhr'], jumuah: ['الجمعة', "Jumu'ah"],
  asr: ['العصر', 'Asr'], maghrib: ['المغرب', 'Maghrib'], isha: ['العشاء', 'Isha'],
  nextPrayer: ['الصلاة القادمة', 'Next prayer'], nextReminder: ['التذكير القادم', 'Next reminder'], in: ['بعد', 'in'],
  qiblaHere: ['من موقعك الآن', 'Your current location'], qiblaSaved: ['تعذّر تحديد موقعك الآن، الاتجاه من', 'Could not get your position; using'], locatingQibla: ['جارٍ تحديد موقعك…', 'Finding your location…'],
  myLocation: ['موقعك الحالي', 'Your location'], orCity: ['أو اختر مدينتك', 'Or choose your city'], autoLoc: ['تتحدّث المواقيت تلقائيًا حسب موقعك كلما فتحت التطبيق.', 'Times update to where you are each time you open the app.'], kfshRiyadh: ['KFSH الرياض', 'KFSH Riyadh'],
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
  locating: ['جارٍ تحديد الموقع…', 'Finding your location…'], gpsFail: ['تعذّر تحديد الموقع. اسمح للتطبيق بالوصول إلى الموقع من إعدادات الهاتف، أو اختر مدينتك.', 'Could not get your location. Allow location access in the phone settings, or choose your city.'],
  notifications: ['التنبيهات', 'Notifications'], adhanSound: ['صوت الأذان', 'Adhan sound'],
  makkah: ['أذان مكة المكرمة', 'Makkah adhan'], madinah: ['أذان المدينة المنورة', 'Madinah adhan'],
  adhan1: ['أذان 1', 'Adhan 1'], adhan2: ['أذان 2 (صباح فخري)', 'Adhan 2 (Sabah Fakhri)'], adhan3: ['أذان 3', 'Adhan 3'], defaultTone: ['نغمة الجهاز', 'Device tone'], reminders: ['تذكيرات', 'Reminders'],
  qisas: ['قصص الأنبياء', "Prophets' stories"], qisasBy: ['ابن كثير · قصص الأنبياء', 'Ibn Kathir · Qisas al-Anbiya'],
  qisasNote: ['من كتاب «قصص الأنبياء» للحافظ ابن كثير، بالنص العربي الكامل. اضغط أي فقرة لتحفظ موضعك، وتفتح القصة عنده في المرة القادمة.', "From Ibn Kathir's Qisas al-Anbiya, full Arabic text. Tap any paragraph to keep your place; the story opens there next time."],
  readMin: ['نحو % دقيقة قراءة', 'about % min reading'],
  nextStory: ['القصة التالية', 'Next story'],
  listen: ['استمع', 'Listen'], needInternetAudio: ['تعذّر تشغيل الصوت. تأكد من اتصال الإنترنت.', 'Could not play the audio. Check your internet connection.'],
  recitation: ['تلاوة', 'Recitation'], wholeQuran: ['القرآن كاملًا', 'Whole Quran'], wholeIntro: ['استمع إلى القرآن كاملًا بالقارئ الذي تختاره، مع حفظ موضع التوقف.', 'Listen to the whole Quran with your chosen reciter. Your place is saved.'], wholeStart: ['ابدأ من الفاتحة', 'Start from Al-Fatiha'], wholeResume: ['أكمل من', 'Continue from'], reciter: ['القارئ', 'Reciter'], needInternet: ['تعذّر تشغيل التلاوة. تأكد من اتصال الإنترنت.', 'Could not play the recitation. Check your internet connection.'],
  play: ['تشغيل', 'Play'], stop: ['إيقاف', 'Stop'], beforeAlert: ['تذكير قبل الصلاة', 'Reminder before prayer'], off: ['بدون', 'Off'], min: ['دقيقة', 'min'],
  hadithRemind: ['حديث يومي صحيح (متفق عليه: رواه البخاري ومسلم)', 'Daily authentic hadith (agreed upon: al-Bukhari and Muslim)'], hadithTitle: ['حديث اليوم', 'Hadith of the day'],
  tasbihRemind: ['تذكير بالتسبيح (بعد الظهر)', 'Tasbih reminder (after Dhuhr)'], tasbihTitle: ['التسبيح', 'Tasbih'], tasbihBody: ['خذ دقيقة للتسبيح وذكر الله', 'Take a minute to glorify and remember Allah'],
  duhaRemind: ['صلاة الضحى (بعد الشروق بنصف ساعة)', 'Duha prayer (30 min after sunrise)'], wirdRemind: ['ورد القرآن اليومي (بعد المغرب)', 'Daily Quran reading (after Maghrib)'], witrRemind: ['صلاة الوتر (بعد العشاء بساعة)', 'Witr prayer (an hour after Isha)'],
  adhanAlerts: ['تنبيهات الأذان', 'Adhan alerts'], remindersTitle: ['التذكيرات', 'Reminders'], allOff: ['إيقاف كل التذكيرات', 'Turn off all reminders'], allOn: ['تشغيل كل التذكيرات', 'Turn on all reminders'],
  sawmGuide: ['صيام المريض', 'Fasting for the sick'],
  pinVerse: ['ثبّت الآية المحددة في الشاشة الرئيسية', 'Pin the selected verse to the home screen'],
  unpinVerse: ['أزل الآية من الشاشة الرئيسية', 'Remove the verse from the home screen'],
  pinnedDone: ['ثُبّتت الآية في الشاشة الرئيسية', 'Verse pinned to the home screen'],
  tafsir: ['التفسير الميسر', 'Tafsir al-Muyassar (Arabic)'], tafsirOf: ['تفسير الآيات', 'Tafsir of verses'],
  waqf: ['رموز الوقف', 'Pause signs (waqf)'],
  guides: ['خطوة بخطوة', 'Step by step'], guidesNote: ['بنص كلام العلماء من كتبهم. للتفصيل أو لحالتك الخاصة اسأل أهل العلم.', "In the scholars' own words (Arabic). For details or your own case, ask a scholar."],
  signLang: ['تفسير السورة بلغة الإشارة', 'Surah tafsir in sign language (Arabic)'],
  tafsirFail: ['تعذّر فتح التفسير. تأكد من اتصال الإنترنت.', 'Could not open the tafsir. Check your internet connection.'],
  pinShort: ['ضعها في الشاشة الرئيسية', 'Put it on the home screen'], unpinShort: ['أزلها من الشاشة الرئيسية', 'Remove it from the home screen'],
  bookmark: ['احفظ موضعي لأكمل من هنا', 'Save my place here'], unbookmark: ['أزل علامة الموضع', 'Remove my saved place'],
  bookmarkDone: ['حُفظ موضعك، تكمل من هنا', 'Place saved. You will continue from here'], bookmarkOff: ['أُزيلت علامة الموضع', 'Saved place removed'],
  picShort: ['صورة للخلفية', 'Picture for wallpaper'],
  wallpaper: ['صورة الآية المحددة لخلفية الهاتف', 'Picture of the selected verse for your phone wallpaper'],
  wallShared: ['بعد «حفظ الصورة» اجعلها خلفية من إعدادات الهاتف', 'After “Save Image”, set it as wallpaper in your phone settings'],
  wallSaved: ['حُفظت الصورة، اجعلها خلفية من إعدادات الجهاز', 'Picture saved. Set it as wallpaper in your device settings'],
  wallTooLong: ['الآية طويلة جدًا لصورة واحدة', 'This verse is too long for one picture'],
  wallFailed: ['تعذّر إنشاء الصورة', 'Could not make the picture'],
  bedside: ['وضع السرير: شاشة مبسّطة بخط كبير للمريض', 'Bedside mode: a simple big-text screen for patients'], bedsideExit: ['الخروج من وضع السرير', 'Exit bedside mode'],
  manageNote: ['اختر ما يصلك من تنبيهات، وأوقف ما لا تريده.', 'Choose which alerts you get and turn off the rest.'],
  duhaTitle: ['صلاة الضحى', 'Duha prayer'], duhaBody: ['دخل وقت صلاة الضحى، وأقلّها ركعتان', 'Duha prayer time has begun; the least is two rak‘ahs'],
  wirdTitle: ['وردك من القرآن', 'Your Quran reading'], wirdBody: ['اقرأ وردك اليومي من القرآن الكريم', 'Read your daily portion of the Quran'],
  mulkRemind: ['سورة الملك قبل النوم (بعد العشاء بساعة ونصف)', 'Surat Al-Mulk before sleep (90 min after Isha)'],
  fastRemind: ['إشعار صيام التطوع قبله بيوم (بعد العشاء): الاثنين والخميس، الأيام البيض، عرفة، عاشوراء، ست شوال', 'Sunnah fast notification the day before (after Isha): Mon & Thu, White Days, Arafah, Ashura, six of Shawwal'],
  fastMon: ['غدًا الاثنين: يُسنّ صيامه', 'Tomorrow is Monday: a sunnah fast'], fastThu: ['غدًا الخميس: يُسنّ صيامه', 'Tomorrow is Thursday: a sunnah fast'],
  fastBody: ['«تُعْرَضُ الأَعْمَالُ يَوْمَ الاِثْنَيْنِ وَالْخَمِيسِ فَأُحِبُّ أَنْ يُعْرَضَ عَمَلِي وَأَنَا صَائِمٌ» رواه الترمذي (747)', 'Deeds are presented on Monday and Thursday, and I love that my deeds be presented while I am fasting. (al-Tirmidhi 747)'],
  fastArafah: ['غدًا يوم عرفة: يُسنّ صيامه لغير الحاج', 'Tomorrow is the Day of Arafah: a sunnah fast (for those not on Hajj)'],
  fastArafahB: ['«صِيَامُ يَوْمِ عَرَفَةَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ وَالسَّنَةَ الَّتِي بَعْدَهُ» رواه مسلم (1162)', 'Fasting the Day of Arafah, I hope from Allah, expiates the year before and the year after. (Muslim 1162)'],
  fastTasua: ['غدًا التاسع من محرم (تاسوعاء): يُسنّ صيامه مع عاشوراء', 'Tomorrow is 9 Muharram: fast it with Ashura'],
  fastTasuaB: ['«لَئِنْ بَقِيتُ إِلَى قَابِلٍ لأَصُومَنَّ التَّاسِعَ» رواه مسلم (1134)', 'If I live until next year, I will fast the ninth. (Muslim 1134)'],
  fastAshura: ['غدًا يوم عاشوراء: يُسنّ صيامه', 'Tomorrow is Ashura: a sunnah fast'],
  fastAshuraB: ['«وَصِيَامُ يَوْمِ عَاشُورَاءَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ» رواه مسلم (1162)', 'Fasting Ashura, I hope from Allah, expiates the year before. (Muslim 1162)'],
  fastShawwal: ['من غدٍ يبدأ صيام الست من شوال', 'From tomorrow you can fast the six days of Shawwal'],
  fastShawwalB: ['«مَنْ صَامَ رَمَضَانَ ثُمَّ أَتْبَعَهُ سِتًّا مِنْ شَوَّالٍ كَانَ كَصِيَامِ الدَّهْرِ» رواه مسلم (1164)', 'Whoever fasts Ramadan and follows it with six days of Shawwal, it is like fasting for a lifetime. (Muslim 1164)'],
  fastBid: ['من غدٍ الأيام البيض: ١٣ و١٤ و١٥', 'From tomorrow: the White Days (13th, 14th, 15th)'],
  fastBidB: ['«إِذَا صُمْتَ شَيْئًا مِنَ الشَّهْرِ فَصُمْ ثَلاَثَ عَشْرَةَ وَأَرْبَعَ عَشْرَةَ وَخَمْسَ عَشْرَةَ» رواه النسائي (2424)', 'If you fast some of the month, fast the 13th, 14th and 15th. (al-Nasa\'i 2424)'],
  mulkTitle: ['قبل النوم: سورة الملك', 'Before sleep: Surat Al-Mulk'], mulkBody: ['اضغط لتستمع إليها', 'Tap to listen'],
  witrTitle: ['صلاة الوتر', 'Witr prayer'], witrBody: ['لا تنسَ صلاة الوتر، ووقتها من بعد العشاء إلى الفجر', 'Do not forget Witr; its time is from after Isha until Fajr'],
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

// The name shown for the place the prayer times are for.
export const placeName = (loc = S.loc) => loc.mode === 'gps' ? t('myLocation') : loc.mode === 'city' ? (c => c ? c[isAr() ? 1 : 2] : t('kfshRiyadh'))(CITIES.find(x => x[0] === loc.city)) : t('kfshRiyadh');
