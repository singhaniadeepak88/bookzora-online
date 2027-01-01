import { RouteItem, routesByRegion } from '../data/routes';
import { ALL_CORRIDOR_GUIDES, CorridorSlug } from '../data/southAsiaRoutes';
import { LanguageCode } from './i18n';

export type ZoraReplyLang = LanguageCode | 'hinglish' | 'ne';

export type ZoraAction =
  | { type: 'route'; label: string; route: RouteItem }
  | { type: 'guide'; label: string; slug: CorridorSlug }
  | { type: 'claims'; label: string }
  | { type: 'search'; label: string };

export interface ZoraReply {
  text: string;
  actions?: ZoraAction[];
  lang: ZoraReplyLang;
}

export interface ZoraMessage {
  id: string;
  sender: 'zora' | 'user';
  text: string;
  actions?: ZoraAction[];
}

interface ReplyPack {
  welcome: string;
  greeting: string;
  route: (from: string, to: string, fc: string, tc: string) => string;
  claims: string;
  baggage: string;
  currency: string;
  booking: string;
  gulf: string;
  indiaToWest: string;
  guide: (place: string) => string;
  thanks: string;
  fallback: string;
  btnSearch: string;
  btnClaims: string;
  btnIndia: string;
  btnGulf: string;
  btnWest: string;
  btnRoute: (from: string, to: string) => string;
}

const EN_PACK: ReplyPack = {
  welcome:
    'Hi, I am Zora — your bookzora.online travel assistant. Ask me in any major language about routes (like "London to Delhi"), baggage rules, currency, or delayed flight claims.',
  greeting:
    'Hello! Welcome to bookzora.online. Tell me where you want to fly (like "London to Delhi" or "Delhi to Dubai"), or pick a quick guide below.',
  route: (from, to, fc, tc) =>
    `Got it! Tap below to load ${from} (${fc}) to ${to} (${tc}) straight into the search box and compare airlines and dates.`,
  claims:
    'If your flight was delayed, cancelled, or overbooked, you can check possible compensation with our trusted claims partners (AirHelp & Compensair).',
  baggage:
    'Searching on bookzora.online is 100% free with zero hidden search fees. Baggage rules depend on the airline and fare — always check the final total on the partner website before paying.',
  currency:
    'Tap the currency button in the top-right header for 34+ currencies (including all European currencies). Tap the Globe icon next to it for 198 countries and 18 languages.',
  booking:
    'bookzora.online compares flights across hundreds of airlines and trusted partners with no login required. Final booking, payment, and support happen directly on the selected airline or partner website.',
  gulf:
    'Looking for India to Gulf flights (Dubai, Doha, Abu Dhabi, Riyadh, Jeddah, Muscat, or Kuwait)? Open the India to Gulf guide below.',
  indiaToWest:
    'For flights from India to the UK, USA, Canada, or Europe (great for families and students), check our India to West guide below.',
  guide: (place) =>
    `Compare cheap flights for ${place} from major Western and regional airports using the guide below.`,
  thanks:
    'You are welcome! Wishing you a safe and affordable journey. Tap below anytime to search flights.',
  fallback:
    "I'm sorry, I can only help with travel and bookzora.online topics — I'm not able to chat about outside subjects. Feel free to ask about flights, routes, baggage, currency, or delayed flight claims!",
  btnSearch: 'Search flights',
  btnClaims: 'Flight delay claims',
  btnIndia: 'Flights to India',
  btnGulf: 'India → Gulf',
  btnWest: 'India → West',
  btnRoute: (from, to) => `Search ${from} → ${to}`,
};

const REPLY_PACKS: Record<ZoraReplyLang, ReplyPack> = {
  en: EN_PACK,
  hinglish: {
    welcome:
      'Namaste! Main Zora hoon — aapka bookzora.online travel assistant. Koi bhi route (jaise "London to Delhi"), baggage, currency ya delayed flight claim poochhein — main seedha wahan bhej dunga.',
    greeting:
      'Namaste! bookzora.online mein aapka swagat hai. Batayein kahan jana hai (jaise "Delhi se Dubai" ya "London to Delhi"), ya niche quick button dabayein.',
    route: (from, to, fc, tc) =>
      `Mil gaya! Niche button dabate hi ${from} (${fc}) se ${to} (${tc}) search box mein bhar jayega — wahan aap airlines aur saste dates compare kar sakte hain.`,
    claims:
      'Agar aapki flight delay, cancel ya overbook hui hai, to aap hamare trusted claims partners (AirHelp aur Compensair) par compensation check kar sakte hain.',
    baggage:
      'bookzora.online par search karna 100% free hai — koi hidden search fee nahi. Baggage rule airline aur fare par depend karta hai, isliye payment se pehle partner site par check zaroor karein.',
    currency:
      'Upar right corner mein currency button se 34+ currencies (Europe ki sabhi currencies samet) badal sakte hain. Bagal wale Globe icon se 198 countries aur 18 bhashayein milengi.',
    booking:
      'bookzora.online par login ki zaroorat nahi hai — hum saikdon airlines ke options compare karte hain. Final booking, payment aur customer support seedha airline ya partner website par hoti hai.',
    gulf:
      'India se Gulf (Dubai, Doha, Abu Dhabi, Riyadh, Jeddah, Muscat, Kuwait) ki flights ke liye niche India → Gulf guide kholein.',
    indiaToWest:
      'India se UK, USA, Canada ya Europe jaane ke liye (family aur students ke liye best) niche India → West guide kholein.',
    guide: (place) =>
      `${place} ki sasti flights compare karne ke liye niche guide kholein.`,
    thanks:
      'Aapka shukriya! Aapki yatra surakshit aur khushhaal rahe. Kabhi bhi flights search karne ke liye niche dabayein.',
    fallback:
      'Maaf kijiyega! Meri seema sirf travel aur bookzora.online tak hi hai — main bahar ke topics par baat nahi kar sakta. Aap flights, routes, baggage, currency ya delayed flight claim ke baare mein poochh sakte hain!',
    btnSearch: 'Flights search karein',
    btnClaims: 'Flight delay claim',
    btnIndia: 'India flights guide',
    btnGulf: 'India → Gulf',
    btnWest: 'India → West',
    btnRoute: (from, to) => `${from} → ${to} search karein`,
  },
  hi: {
    welcome:
      'नमस्ते! मैं Zora हूँ — आपका bookzora.online ट्रैवल असिस्टेंट। कोई भी रूट (जैसे "London to Delhi"), बैगेज, करेंसी या फ़्लाइट डिले क्लेम पूछें।',
    greeting:
      'नमस्ते! bookzora.online में आपका स्वागत है। आप कहाँ की फ़्लाइट ढूँढ रहे हैं? नीचे लिखें या त्वरित विकल्प चुनें।',
    route: (from, to, fc, tc) =>
      `तैयार है! नीचे दबाकर ${from} (${fc}) से ${to} (${tc}) सीधे सर्च बॉक्स में भरें और एयरलाइन्स व तारीखें तुलना करें।`,
    claims:
      'यदि आपकी फ़्लाइट लेट, रद्द या ओवरबुक हुई है, तो हमारे विश्वसनीय पार्टनर्स (AirHelp और Compensair) पर मुआवजा जांचें।',
    baggage:
      'bookzora.online पर खोज पूरी तरह मुफ़्त है और कोई छिपा शुल्क नहीं है। बैगेज नियम एयरलाइन पर निर्भर करते हैं — भुगतान से पहले पार्टनर साइट पर जांच लें।',
    currency:
      'ऊपर दाईं ओर करेंसी बटन से 34+ मुद्राएँ (यूरोप सहित) चुनें और बगल के ग्लोब आइकन से देश व 18 भाषाएँ बदलें।',
    booking:
      'bookzora.online बिना लॉगिन के सैकड़ों एयरलाइन्स की तुलना करता है। अंतिम बुकिंग और भुगतान सीधे चुनी गई एयरलाइन या पार्टनर साइट पर होता है।',
    gulf:
      'भारत से खाड़ी देशों (दुबई, दोहा, रियाद, अबू धाबी, मस्कट, कुवैत) के लिए नीचे India → Gulf गाइड खोलें।',
    indiaToWest:
      'भारत से UK, USA, Canada और यूरोप की फ़्लाइट्स के लिए नीचे India → West गाइड खोलें।',
    guide: (place) => `${place} के लिए सस्ती फ़्लाइट्स की तुलना करने हेतु नीचे गाइड खोलें।`,
    thanks: 'धन्यवाद! आपकी यात्रा सुरक्षित और सुखद हो। फ़्लाइट खोजने के लिए नीचे दबाएँ।',
    fallback:
      'माफ़ कीजिएगा! मेरी सीमा केवल यात्रा और bookzora.online तक ही है — मैं बाहर के विषयों पर बात नहीं कर सकता। आप फ़्लाइट्स, रूट्स, बैगेज, करेंसी या क्लेम के बारे में पूछ सकते हैं!',
    btnSearch: 'फ़्लाइट खोजें',
    btnClaims: 'फ़्लाइट डिले क्लेम',
    btnIndia: 'भारत फ़्लाइट गाइड',
    btnGulf: 'भारत → गल्फ',
    btnWest: 'भारत → वेस्ट',
    btnRoute: (from, to) => `${from} → ${to} खोजें`,
  },
  ne: {
    welcome:
      'नमस्ते! म Zora हुँ — तपाईंको bookzora.online यात्रा सहायक। कुनै पनि रुट (जस्तै "London to Kathmandu"), ब्यागेज, मुद्रा वा क्लेमबारे सोध्नुहोस्।',
    greeting:
      'नमस्ते! bookzora.online मा स्वागत छ। तपाईं कहाँ उड्न चाहनुहुन्छ? लेख्नुहोस् वा तलका विकल्प छान्नुहोस्।',
    route: (from, to, fc, tc) =>
      `तयार छ! तल थिचेर ${from} (${fc}) देखि ${to} (${tc}) सिधै खोज बक्समा भर्नुहोस् र उडान तुलना गर्नुहोस्।`,
    claims:
      'यदि तपाईंको उडान ढिला वा रद्द भयो भने AirHelp र Compensair मार्फत क्षतिपूर्ति जाँच गर्नुहोस्।',
    baggage:
      'bookzora.online मा खोजी पूर्णतः निःशुल्क छ। ब्यागेज नियम एयरलाइन अनुसार फरक हुने भएकाले भुक्तानी अघि पार्टनर साइटमा हेर्नुहोस्।',
    currency:
      'माथि दायाँतिरको मुद्रा बटनबाट ३४+ मुद्रा र ग्लोब आइकनबाट देश र भाषा परिवर्तन गर्न सक्नुहुन्छ।',
    booking:
      'अन्तिम बुकिङ र भुक्तानी सिधै एयरलाइन वा पार्टनर वेबसाइटमा हुन्छ।',
    gulf: 'खाडी देशका उडानहरूका लागि तल India → Gulf गाइड खोल्नुहोस्।',
    indiaToWest: 'UK, USA, Canada र युरोपका उडानहरूका लागि तल गाइड खोल्नुहोस्।',
    guide: (place) => `${place} का सस्ता उडानहरू तुलना गर्न तलको गाइड खोल्नुहोस्।`,
    thanks: 'धन्यवाद! तपाईंको यात्रा सुरक्षित र शुभ रहोस्।',
    fallback:
      'माफ गर्नुहोला! म केवल यात्रा र bookzora.online सम्बन्धी विषयमा मात्र मद्दत गर्न सक्छु — बाहिरी विषयमा कुरा गर्न सक्दिन।',
    btnSearch: 'उडान खोज्नुहोस्',
    btnClaims: 'उडान क्लेम',
    btnIndia: 'नेपाल गाइड',
    btnGulf: 'India → Gulf',
    btnWest: 'India → West',
    btnRoute: (from, to) => `${from} → ${to} खोज्नुहोस्`,
  },
  ar: {
    welcome:
      'مرحباً! أنا Zora — مساعد السفر الخاص بـ bookzora.online. اسألني عن أي رحلة (مثل "London to Delhi") أو الأمتعة أو العملة أو تعويض تأخر الرحلات.',
    greeting:
      'أهلاً بك في bookzora.online! أخبرني إلى أين تريد السفر أو اختر من الروابط السريعة أدناه.',
    route: (from, to, fc, tc) =>
      `رائع! اضغط أدناه لتحميل رحلة ${from} (${fc}) إلى ${to} (${tc}) مباشرة في مربع البحث ومقارنة الأسعار.`,
    claims:
      'إذا تأخرت رحلتك أو أُلغيت، يمكنك التحقق من أهليتك للتعويض عبر شركائنا الموثوقين (AirHelp و Compensair).',
    baggage:
      'البحث على bookzora.online مجاني تماماً بدون رسوم خفية. تختلف قواعد الأمتعة حسب شركة الطيران — تأكد دائماً قبل الدفع.',
    currency:
      'يمكنك تغيير العملة (أكثر من 34 عملة) من أعلى اليمين، واختيار البلد واللغة من أيقونة الكرة الأرضية.',
    booking:
      'تتم المقارنة مجاناً بدون تسجيل دخول، بينما يتم الحجز والدفع النهائي مباشرة على موقع شركة الطيران أو الشريك.',
    gulf: 'لرحلات الهند إلى دول الخليج (دبي، الدوحة، الرياض، مسقط، الكويت) افتح الدليل أدناه.',
    indiaToWest: 'لرحلات الهند إلى بريطانيا وأمريكا وكندا وأوروبا افتح الدليل أدناه.',
    guide: (place) => `قارن أرخص رحلات ${place} عبر الدليل أدناه.`,
    thanks: 'على الرحب والسعة! نتمنى لك رحلة آمنة وسعيدة.',
    fallback:
      'عذراً! اختصاصي يقتصر على السفر وخدمات bookzora.online فقط، ولا أستطيع التحدث في مواضيع خارج ذلك. يمكنك سؤالي عن الرحلات أو الأمتعة أو العملة أو تعويض التأخر.',
    btnSearch: 'ابحث عن رحلات',
    btnClaims: 'تعويض تأخر الرحلة',
    btnIndia: 'رحلات إلى الهند',
    btnGulf: 'الهند ← الخليج',
    btnWest: 'الهند ← الغرب',
    btnRoute: (from, to) => `بحث ${from} → ${to}`,
  },
  ur: {
    welcome:
      'السلام علیکم! میں Zora ہوں — آپ کا bookzora.online ٹریول اسسٹنٹ۔ کسی بھی روٹ، بیگیج، کرنسی یا فلائٹ ڈیلے کلیم کے بارے میں پوچھیں۔',
    greeting:
      'خوش آمدید! بتائیں آپ کہاں جانا چاہتے ہیں یا نیچے دیے گئے فوری بٹن دبائیں۔',
    route: (from, to, fc, tc) =>
      `تیار ہے! نیچے دبا کر ${from} (${fc}) سے ${to} (${tc}) سیدھا سرچ باکس میں لوڈ کریں اور قیمتیں موازنہ کریں۔`,
    claims:
      'اگر آپ کی فلائٹ تاخیر یا منسوخ ہوئی ہو تو AirHelp اور Compensair پر معاوضہ چیک کریں۔',
    baggage:
      'bookzora.online پر تلاش 100% مفت ہے۔ بیگیج اصول ایئرلائن پر منحصر ہیں، ادائیگی سے پہلے پارٹنر سائٹ پر چیک کریں۔',
    currency:
      'اوپر کرنسی بٹن سے 34+ کرنسیاں اور گلوب آئکن سے 198 ممالک اور 18 زبانیں منتخب کریں۔',
    booking:
      'آخری بکنگ اور ادائیگی براہ راست ایئرلائن یا پارٹنر ویب سائٹ پر ہوتی ہے۔',
    gulf: 'خلیجی ممالک (دبئی، دوحہ، ریاض، مسقط، کویت) کے لیے نیچے گائیڈ کھولیں۔',
    indiaToWest: 'برطانیہ، امریکہ، کینیڈا اور یورپ کے لیے نیچے گائیڈ کھولیں۔',
    guide: (place) => `${place} کی سستی پروازوں کے لیے نیچے گائیڈ کھولیں۔`,
    thanks: 'شکریہ! آپ کا سفر محفوظ اور خوشگوار رہے۔',
    fallback:
      'معذرت خواہ ہیں! میں صرف سفر اور bookzora.online سے متعلق باتوں میں مدد کر سکتا ہوں — باہر کے موضوعات پر بات نہیں کر سکتا۔',
    btnSearch: 'پروازیں تلاش کریں',
    btnClaims: 'فلائٹ کلیم',
    btnIndia: 'انڈیا گائیڈ',
    btnGulf: 'India → Gulf',
    btnWest: 'India → West',
    btnRoute: (from, to) => `${from} → ${to} تلاش کریں`,
  },
  bn: {
    welcome:
      'নমস্কার/সালাম! আমি Zora — আপনার bookzora.online ভ্রমণ সহায়ক। যেকোনো রুট, ব্যাগেজ, মুদ্রা বা ফ্লাইট বিলম্ব ক্লেইম সম্পর্কে জিজ্ঞাসা করুন।',
    greeting:
      'bookzora.online-এ স্বাগতম! আপনি কোথায় যেতে চান জানান অথবা নিচের দ্রুত বাটন নির্বাচন করুন।',
    route: (from, to, fc, tc) =>
      `হয়ে গেছে! নিচে ক্লিক করে ${from} (${fc}) থেকে ${to} (${tc}) সার্চ বক্সে লোড করুন এবং দাম তুলনা করুন।`,
    claims:
      'ফ্লাইট দেরি বা বাতিল হলে AirHelp ও Compensair-এ ক্ষতিপূরণ যাচাই করুন।',
    baggage:
      'bookzora.online-এ সার্চ সম্পূর্ণ ফ্রি। ব্যাগেজ নিয়ম এয়ারলাইন অনুযায়ী ভিন্ন — পেমেন্টের আগে পার্টনার সাইটে দেখে নিন।',
    currency:
      'উপরের কারেন্সি বাটন থেকে ৩৪+ মুদ্রা এবং গ্লোব আইকন থেকে দেশ ও ভাষা বদলান।',
    booking: 'চূড়ান্ত বুকিং ও পেমেন্ট সরাসরি এয়ারলাইন বা পার্টনার ওয়েবসাইটে সম্পন্ন হয়।',
    gulf: 'গালফ দেশগুলোর ফ্লাইটের জন্য নিচের গাইড খুলুন।',
    indiaToWest: 'যুক্তরাজ্য, যুক্তরাষ্ট্র, কানাডা ও ইউরোপের ফ্লাইটের জন্য নিচের গাইড খুলুন।',
    guide: (place) => `${place}-এর সস্তা ফ্লাইট তুলনা করতে নিচের গাইড খুলুন।`,
    thanks: 'ধন্যবাদ! আপনার যাত্রা নিরাপদ ও আনন্দময় হোক।',
    fallback:
      'দুঃখিত! আমি শুধুমাত্র ভ্রমণ এবং bookzora.online সম্পর্কিত বিষয়েই সাহায্য করতে পারি — বাইরের বিষয়ে কথা বলতে পারি না।',
    btnSearch: 'ফ্লাইট খুঁজুন',
    btnClaims: 'ফ্লাইট ক্লেইম',
    btnIndia: 'ভারত গাইড',
    btnGulf: 'India → Gulf',
    btnWest: 'India → West',
    btnRoute: (from, to) => `${from} → ${to} খুঁজুন`,
  },
  zh: {
    welcome:
      '你好！我是 Zora — bookzora.online 旅行助手。可以询问航线（如 "London to Delhi"）、行李规则、货币或延误理赔。',
    greeting: '欢迎来到 bookzora.online！告诉我你想飞往哪里，或点击下方快捷入口。',
    route: (from, to, fc, tc) =>
      `已找到！点击下方即可将 ${from} (${fc}) 至 ${to} (${tc}) 填入搜索框并比较价格。`,
    claims: '如果航班延误或取消，可通过 AirHelp 和 Compensair 查询赔偿资格。',
    baggage:
      'bookzora.online 搜索完全免费，无隐藏搜索费。行李额取决于航空公司，付款前请在合作网站确认。',
    currency: '点击右上角货币按钮可切换 34+ 货币，点击地球图标可选择 198 个国家和 18 种语言。',
    booking: '无需登录即可比较多家航司；最终预订和付款直接在航空公司或合作平台完成。',
    gulf: '前往海湾地区（迪拜、多哈、利雅得等）请打开下方指南。',
    indiaToWest: '飞往英国、美国、加拿大和欧洲请打开下方指南。',
    guide: (place) => `点击下方指南比较前往 ${place} 的低价航班。`,
    thanks: '不客气！祝你旅途愉快平安。',
    fallback:
      '抱歉！我只能协助解答与旅行及 bookzora.online 相关的问题，无法讨论其他话题。欢迎咨询航班、航线、行李或延误理赔！',
    btnSearch: '搜索航班',
    btnClaims: '延误理赔',
    btnIndia: '印度航线',
    btnGulf: '印度 → 海湾',
    btnWest: '印度 → 欧美',
    btnRoute: (from, to) => `搜索 ${from} → ${to}`,
  },
  ja: {
    welcome:
      'こんにちは！bookzora.online の旅行アシスタント Zora です。ルート検索、手荷物、通貨、遅延補償についてお気軽にお尋ねください。',
    greeting: 'bookzora.online へようこそ！ご希望の出発地・目的地を入力するか、下のボタンをお選びください。',
    route: (from, to, fc, tc) =>
      `準備完了です！下のボタンを押すと ${from} (${fc}) → ${to} (${tc}) が検索欄に入力されます。`,
    claims: '遅延・欠航時は AirHelp または Compensair で補償対象を確認できます。',
    baggage:
      'bookzora.online の検索は完全無料です。手荷物規定は航空会社により異なるため、決済前に提携サイトでご確認ください。',
    currency: '右上の通貨ボタンで34以上の通貨、地球アイコンで国と言語を切り替えられます。',
    booking: '最終予約とお支払いは航空会社または提携サイトで直接行われます。',
    gulf: '湾岸地域（ドバイ・ドーハ等）向けのガイドは下から開けます。',
    indiaToWest: 'イギリス・アメリカ・カナダ・ヨーロッパ方面のガイドは下から開けます。',
    guide: (place) => `${place} 行きの安い航空券を比較するには下のガイドを開いてください。`,
    thanks: 'どういたしまして！安全なご旅行を。',
    fallback:
      '申し訳ありませんが、旅行および bookzora.online に関するご案内のみ対応しており、それ以外の話題はお答えできません。',
    btnSearch: '航空券を検索',
    btnClaims: '遅延補償',
    btnIndia: 'インド行き',
    btnGulf: 'インド → 湾岸',
    btnWest: 'インド → 欧米',
    btnRoute: (from, to) => `${from} → ${to} を検索`,
  },
  ko: {
    welcome:
      '안녕하세요! bookzora.online 여행 도우미 Zora입니다. 노선, 수하물, 통화, 지연 보상 등을 물어보세요.',
    greeting: 'bookzora.online에 오신 것을 환영합니다! 원하시는 노선을 입력하거나 아래 버튼을 선택하세요.',
    route: (from, to, fc, tc) =>
      `아래 버튼을 누르면 ${from} (${fc}) → ${to} (${tc}) 노선이 검색창에 바로 입력됩니다.`,
    claims: '항공편 지연·결항 시 AirHelp 및 Compensair에서 보상 가능 여부를 확인하세요.',
    baggage: '검색은 무료이며 숨겨진 검색 수수료가 없습니다. 수하물 규정은 결제 전 파트너 사이트에서 확인하세요.',
    currency: '우측 상단에서 34개 이상 통화와 198개 국가/18개 언어를 변경할 수 있습니다.',
    booking: '최종 예약 및 결제는 항공사 또는 파트너 웹사이트에서 직접 진행됩니다.',
    gulf: '걸프 지역(두바이, 도하 등) 항공편은 아래 가이드에서 확인하세요.',
    indiaToWest: '영국, 미국, 캐나다, 유럽 항공편은 아래 가이드에서 확인하세요.',
    guide: (place) => `${place} 항공편 비교는 아래 가이드를 열어보세요.`,
    thanks: '천만에요! 안전한 여행 되세요.',
    fallback:
      '죄송합니다. 저는 여행 및 bookzora.online 관련 문의만 도와드릴 수 있으며, 그 외 주제는 답변하기 어렵습니다.',
    btnSearch: '항공권 검색',
    btnClaims: '지연 보상',
    btnIndia: '인도 가이드',
    btnGulf: '인도 → 걸프',
    btnWest: '인도 → 서구권',
    btnRoute: (from, to) => `${from} → ${to} 검색`,
  },
  es: {
    ...EN_PACK,
    welcome:
      '¡Hola! Soy Zora, tu asistente de viaje en bookzora.online. Pregúntame por rutas, equipaje, moneda o reclamaciones por retraso.',
    greeting: '¡Bienvenido a bookzora.online! Dime adónde quieres volar o elige un acceso rápido.',
    route: (from, to, fc, tc) =>
      `¡Listo! Pulsa abajo para cargar ${from} (${fc}) a ${to} (${tc}) en el buscador y comparar precios.`,
    claims: 'Si tu vuelo se retrasó o canceló, comprueba tu posible compensación con AirHelp y Compensair.',
    baggage: 'Buscar es 100% gratis sin cargos ocultos. Verifica el equipaje en la web del socio antes de pagar.',
    currency: 'Cambia entre 34+ monedas arriba a la derecha y usa el globo para elegir país e idioma.',
    booking: 'La reserva final y el pago se realizan directamente en la aerolínea o socio de viaje.',
    thanks: '¡De nada! ¡Buen viaje!',
    fallback:
      'Lo siento, solo puedo ayudar con temas de viaje y bookzora.online — no puedo conversar sobre otros asuntos.',
    btnSearch: 'Buscar vuelos',
    btnClaims: 'Reclamaciones',
    btnRoute: (from, to) => `Buscar ${from} → ${to}`,
  },
  fr: {
    ...EN_PACK,
    welcome:
      'Bonjour ! Je suis Zora, votre assistant bookzora.online. Posez vos questions sur les vols, bagages, devises ou réclamations.',
    greeting: 'Bienvenue sur bookzora.online ! Indiquez votre trajet ou choisissez un guide ci-dessous.',
    route: (from, to, fc, tc) =>
      `C’est prêt ! Appuyez ci-dessous pour rechercher ${from} (${fc}) vers ${to} (${tc}).`,
    claims: 'En cas de retard ou d’annulation, vérifiez votre indemnisation avec AirHelp et Compensair.',
    baggage: 'La recherche est 100% gratuite. Vérifiez les bagages sur le site partenaire avant le paiement.',
    currency: 'Changez la devise (34+) en haut à droite et utilisez le globe pour le pays et la langue.',
    booking: 'La réservation et le paiement se font directement sur le site de la compagnie ou du partenaire.',
    thanks: 'Avec plaisir ! Bon voyage !',
    fallback:
      'Désolé, je peux uniquement répondre aux questions liées au voyage et à bookzora.online — je ne peux pas discuter d’autres sujets.',
    btnSearch: 'Rechercher des vols',
    btnClaims: 'Réclamations',
    btnRoute: (from, to) => `Chercher ${from} → ${to}`,
  },
  de: {
    ...EN_PACK,
    welcome:
      'Hallo! Ich bin Zora — Ihr bookzora.online Reiseassistent. Fragen Sie nach Routen, Gepäck, Währung oder Entschädigung.',
    greeting: 'Willkommen bei bookzora.online! Nennen Sie Ihre Strecke oder wählen Sie einen Guide.',
    route: (from, to, fc, tc) =>
      `Fertig! Tippen Sie unten, um ${from} (${fc}) nach ${to} (${tc}) direkt in die Suche zu laden.`,
    claims: 'Bei Verspätung oder Annullierung prüfen Sie Ansprüche über AirHelp & Compensair.',
    baggage: 'Die Suche ist kostenlos ohne versteckte Gebühren. Prüfen Sie Gepäckregeln vor der Zahlung.',
    currency: 'Oben rechts finden Sie 34+ Währungen und über das Globus-Symbol Land & Sprache.',
    booking: 'Buchung und Zahlung erfolgen direkt bei der Fluggesellschaft oder dem Reisepartner.',
    thanks: 'Gern geschehen! Gute Reise!',
    fallback:
      'Tut mir leid, ich kann nur bei Themen rund um Reisen und bookzora.online helfen — über andere Themen kann ich nicht sprechen.',
    btnSearch: 'Flüge suchen',
    btnClaims: 'Entschädigung',
    btnRoute: (from, to) => `${from} → ${to} suchen`,
  },
  pt: {
    ...EN_PACK,
    welcome:
      'Olá! Sou Zora, seu assistente bookzora.online. Pergunte sobre rotas, bagagem, moedas ou reembolso por atraso.',
    greeting: 'Bem-vindo ao bookzora.online! Diga para onde deseja voar ou escolha um atalho.',
    route: (from, to, fc, tc) =>
      `Pronto! Toque abaixo para carregar ${from} (${fc}) para ${to} (${tc}) na busca.`,
    claims: 'Se seu voo atrasou ou foi cancelado, verifique compensação com AirHelp e Compensair.',
    baggage: 'A busca é 100% gratuita. Confira as regras de bagagem no site parceiro antes de pagar.',
    currency: 'Altere entre 34+ moedas no topo direito e use o globo para país e idioma.',
    booking: 'Reserva final e pagamento acontecem diretamente na companhia aérea ou parceiro.',
    thanks: 'De nada! Boa viagem!',
    fallback:
      'Desculpe, só consigo ajudar com assuntos de viagem e bookzora.online — não posso conversar sobre outros temas.',
    btnSearch: 'Buscar voos',
    btnClaims: 'Reclamações',
    btnRoute: (from, to) => `Buscar ${from} → ${to}`,
  },
  ru: {
    ...EN_PACK,
    welcome:
      'Здравствуйте! Я Zora — помощник bookzora.online. Спросите о маршрутах, багаже, валюте или компенсации за задержку рейса.',
    greeting: 'Добро пожаловать на bookzora.online! Напишите маршрут или выберите раздел ниже.',
    route: (from, to, fc, tc) =>
      `Готово! Нажмите ниже, чтобы подставить ${from} (${fc}) → ${to} (${tc}) в поиск.`,
    claims: 'При задержке или отмене рейса проверьте компенсацию через AirHelp и Compensair.',
    baggage: 'Поиск бесплатный и без скрытых комиссий. Проверяйте норму багажа на сайте партнёра перед оплатой.',
    currency: 'Справа вверху доступны 34+ валюты, а через значок глобуса — страна и 18 языков.',
    booking: 'Финальное бронирование и оплата проходят напрямую у авиакомпании или партнёра.',
    thanks: 'Пожалуйста! Приятного и безопасного полёта!',
    fallback:
      'Извините, я могу помочь только с вопросами о путешествиях и bookzora.online — на другие темы я не общаюсь.',
    btnSearch: 'Найти билеты',
    btnClaims: 'Компенсация',
    btnRoute: (from, to) => `Искать ${from} → ${to}`,
  },
  it: {
    ...EN_PACK,
    welcome:
      'Ciao! Sono Zora, il tuo assistente bookzora.online. Chiedimi rotte, bagagli, valuta o rimborsi per ritardi.',
    greeting: 'Benvenuto su bookzora.online! Scrivimi la tratta o scegli una guida qui sotto.',
    route: (from, to, fc, tc) =>
      `Fatto! Tocca sotto per caricare ${from} (${fc}) → ${to} (${tc}) nella ricerca.`,
    claims: 'In caso di ritardo o cancellazione, verifica il rimborso con AirHelp e Compensair.',
    baggage: 'La ricerca è gratuita senza costi nascosti. Controlla il bagaglio sul sito partner prima di pagare.',
    currency: 'In alto a destra puoi scegliere 34+ valute e dal globo paese e lingua.',
    booking: 'Prenotazione e pagamento avvengono direttamente sul sito della compagnia o del partner.',
    thanks: 'Prego! Buon viaggio!',
    fallback:
      'Mi dispiace, posso aiutare solo con argomenti legati ai viaggi e a bookzora.online — non posso parlare d’altro.',
    btnSearch: 'Cerca voli',
    btnClaims: 'Rimborsi volo',
    btnRoute: (from, to) => `Cerca ${from} → ${to}`,
  },
  tr: {
    ...EN_PACK,
    welcome:
      'Merhaba! Ben Zora — bookzora.online seyahat asistanınız. Rotalar, bagaj, para birimi veya gecikme tazminatı hakkında sorabilirsiniz.',
    greeting: 'bookzora.online’a hoş geldiniz! Nereye uçmak istediğinizi yazın veya aşağıdan seçin.',
    route: (from, to, fc, tc) =>
      `Hazır! ${from} (${fc}) → ${to} (${tc}) rotasını arama kutusuna yüklemek için aşağıya dokunun.`,
    claims: 'Uçuşunuz gecikti veya iptal edildiyse AirHelp ve Compensair ile tazminat kontrolü yapın.',
    baggage: 'Arama tamamen ücretsizdir. Bagaj haklarını ödeme öncesi partner sitede kontrol edin.',
    currency: 'Sağ üstten 34+ para birimi ve küre simgesinden ülke/dil değiştirebilirsiniz.',
    booking: 'Son rezervasyon ve ödeme doğrudan havayolu veya partner sitede tamamlanır.',
    thanks: 'Rica ederim! İyi yolculuklar!',
    fallback:
      'Üzgünüm, yalnızca seyahat ve bookzora.online ile ilgili konularda yardımcı olabilirim; farklı konularda sohbet edemiyorum.',
    btnSearch: 'Uçuş ara',
    btnClaims: 'Tazminat talebi',
    btnRoute: (from, to) => `${from} → ${to} ara`,
  },
  ms: {
    ...EN_PACK,
    welcome:
      'Hai! Saya Zora — pembantu perjalanan bookzora.online anda. Tanya mengenai laluan, bagasi, mata wang atau tuntutan kelewatan.',
    greeting: 'Selamat datang ke bookzora.online! Beritahu destinasi anda atau pilih panduan di bawah.',
    route: (from, to, fc, tc) =>
      `Sedia! Tekan di bawah untuk mengisi ${from} (${fc}) ke ${to} (${tc}) terus ke kotak carian.`,
    claims: 'Jika penerbangan lewat atau dibatalkan, semak pampasan melalui AirHelp & Compensair.',
    baggage: 'Carian adalah 100% percuma. Semak polisi bagasi di laman rakan kongsi sebelum membayar.',
    currency: 'Pilih 34+ mata wang di kanan atas dan gunakan ikon glob untuk negara serta bahasa.',
    booking: 'Tempahan dan bayaran akhir dibuat terus di laman syarikat penerbangan atau rakan kongsi.',
    thanks: 'Sama-sama! Semoga perjalanan anda selamat.',
    fallback:
      'Maaf, saya hanya boleh membantu hal berkaitan perjalanan dan bookzora.online — tidak dapat berbual tentang topik lain.',
    btnSearch: 'Cari penerbangan',
    btnClaims: 'Tuntutan lewat',
    btnRoute: (from, to) => `Cari ${from} → ${to}`,
  },
  id: {
    ...EN_PACK,
    welcome:
      'Halo! Saya Zora — asisten perjalanan bookzora.online. Tanyakan rute, bagasi, mata uang, atau klaim keterlambatan.',
    greeting: 'Selamat datang di bookzora.online! Tulis rute Anda atau pilih panduan di bawah.',
    route: (from, to, fc, tc) =>
      `Siap! Ketuk di bawah untuk mengisi ${from} (${fc}) ke ${to} (${tc}) ke kotak pencarian.`,
    claims: 'Jika penerbangan tertunda atau dibatalkan, cek kompensasi melalui AirHelp & Compensair.',
    baggage: 'Pencarian 100% gratis tanpa biaya tersembunyi. Cek aturan bagasi sebelum membayar.',
    currency: 'Ubah 34+ mata uang di kanan atas dan ketuk ikon bola dunia untuk negara serta bahasa.',
    booking: 'Pemesanan dan pembayaran akhir berlangsung langsung di situs maskapai atau mitra.',
    thanks: 'Sama-sama! Selamat menikmati perjalanan Anda.',
    fallback:
      'Maaf, saya hanya bisa membantu seputar perjalanan dan bookzora.online — tidak dapat membahas topik di luar itu.',
    btnSearch: 'Cari penerbangan',
    btnClaims: 'Klaim keterlambatan',
    btnRoute: (from, to) => `Cari ${from} → ${to}`,
  },
  th: {
    ...EN_PACK,
    welcome:
      'สวัสดี! ฉันคือ Zora ผู้ช่วยเดินทางของ bookzora.online ถามเกี่ยวกับเส้นทาง กระเป๋า สกุลเงิน หรือการเคลมเที่ยวบินล่าช้าได้เลย',
    greeting: 'ยินดีต้อนรับสู่ bookzora.online! พิมพ์เส้นทางที่ต้องการหรือเลือกเมนูด่วนด้านล่าง',
    route: (from, to, fc, tc) =>
      `พร้อมแล้ว! แตะด้านล่างเพื่อใส่ ${from} (${fc}) → ${to} (${tc}) ลงในช่องค้นหาทันที`,
    claims: 'หากเที่ยวบินล่าช้าหรือถูกยกเลิก สามารถตรวจสอบสิทธิ์ชดเชยกับ AirHelp และ Compensair ได้',
    baggage: 'ค้นหาฟรี 100% ไม่มีค่าธรรมเนียมแอบแฝง โปรดตรวจสอบน้ำหนักกระเป๋าก่อนชำระเงิน',
    currency: 'เปลี่ยนสกุลเงินกว่า 34 สกุลได้ที่มุมขวาบน และแตะไอคอนลูกโลกเพื่อเลือกประเทศและภาษา',
    booking: 'การจองและชำระเงินขั้นสุดท้ายทำโดยตรงบนเว็บไซต์สายการบินหรือพาร์ทเนอร์',
    thanks: 'ยินดีครับ! ขอให้เดินทางปลอดภัยและสนุกกับการเดินทาง',
    fallback:
      'ขออภัยครับ ฉันสามารถช่วยได้เฉพาะเรื่องการเดินทางและ bookzora.online เท่านั้น ไม่สามารถสนทนาเรื่องอื่นได้ครับ',
    btnSearch: 'ค้นหาเที่ยวบิน',
    btnClaims: 'เคลมเที่ยวบิน',
    btnRoute: (from, to) => `ค้นหา ${from} → ${to}`,
  },
};

const COMING_SOON_REPLIES: Record<
  ZoraReplyLang,
  { hotel: string; transport: string }
> = {
  en: {
    hotel:
      "I'm really sorry, hotel booking isn't live on bookzora.online just yet — we're working on it and launching soon! In the meantime, I'd be happy to help you find a great flight.",
    transport:
      "I'm sorry, we don't offer bus, train, cab, or car rental bookings just yet — we're starting with flights first and adding more travel options soon! Would you like to compare flights instead?",
  },
  hinglish: {
    hotel:
      'Maaf kijiyega! Abhi hamari website par hotel booking shuru nahi hui hai — hum is par kaam kar rahe hain aur jald hi yeh suvidha laane wale hain. Tab tak main aapko sasti flight dhoondhne mein madad kar sakta hoon!',
    transport:
      'Maaf kijiyega! Abhi bookzora.online par sirf flights ki suvidha hai — hum jald hi bus, train aur cab booking bhi shuru karne wale hain. Filhaal agar aapko flight dekhni ho to batayein!',
  },
  hi: {
    hotel:
      'माफ़ कीजिएगा! अभी हमारी वेबसाइट पर होटल बुकिंग शुरू नहीं हुई है — हम जल्द ही यह सुविधा लाने वाले हैं। तब तक मैं आपको सस्ती फ़्लाइट ढूँढने में मदद कर सकता हूँ!',
    transport:
      'माफ़ कीजिएगा! अभी bookzora.online पर केवल फ़्लाइट्स उपलब्ध हैं — बस, ट्रेन और कैब बुकिंग हम जल्द शुरू करने वाले हैं। क्या मैं आपकी फ़्लाइट खोजने में मदद करूँ?',
  },
  ne: {
    hotel:
      'माफ गर्नुहोला! अहिले हाम्रो वेबसाइटमा होटल बुकिङ सुरु भएको छैन — हामी छिट्टै यो सुविधा ल्याउँदै छौं। अहिले म तपाईंलाई उडान खोज्न मद्दत गर्न सक्छु!',
    transport:
      'माफ गर्नुहोला! अहिले हामीसँग केवल उडान खोज्ने सुविधा छ — बस, ट्रेन र ट्याक्सी बुकिङ छिट्टै आउँदै छ।',
  },
  ar: {
    hotel:
      'نعتذر منك! خدمة حجز الفنادق غير متاحة على bookzora.online حالياً — نعمل على إطلاقها قريباً. في الوقت الحالي يسعدني مساعدتك في العثور على أفضل رحلات الطيران.',
    transport:
      'نعتذر منك! نوفر حالياً مقارنة رحلات الطيران فقط، وسنضيف الحافلات والقطارات وتأجير السيارات قريباً.',
  },
  ur: {
    hotel:
      'معذرت خواہ ہیں! ابھی ہماری ویب سائٹ پر ہوٹل بکنگ شروع نہیں ہوئی ہے — ہم جلد یہ سہولت لا رہے ہیں۔ فی الحال میں آپ کو سستی پرواز تلاش کرنے میں مدد کر سکتا ہوں۔',
    transport:
      'معذرت خواہ ہیں! ابھی صرف فلائٹس دستیاب ہیں، بس اور ٹرین کی بکنگ جلد شامل کی جائے گی۔',
  },
  bn: {
    hotel:
      'দুঃখিত! আমাদের ওয়েবসাইটে এখনো হোটেল বুকিং শুরু হয়নি — আমরা খুব শীঘ্রই এই সুবিধা চালু করছি। আপাতত ফ্লাইট খুঁজতে সাহায্য করতে পারি!',
    transport:
      'দুঃখিত! এখন শুধু ফ্লাইট তুলনার সুবিধা আছে — বাস, ট্রেন ও ক্যাব বুকিং শীঘ্রই আসছে।',
  },
  zh: {
    hotel:
      '非常抱歉！bookzora.online 目前尚未上线酒店预订功能，我们正在筹备中，很快就会推出。现在我可以先帮您查找低价航班！',
    transport:
      '非常抱歉！目前我们仅提供航班比价服务，巴士、火车和用车服务将在不久后上线。',
  },
  ja: {
    hotel:
      '申し訳ありません。現在 bookzora.online ではホテル予約はまだ開始しておりません。まもなく対応予定ですので、今は航空券探しをお手伝いします。',
    transport:
      '申し訳ありません。現在は航空券の比較のみ対応しており、バス・電車・レンタカーは今後追加予定です。',
  },
  ko: {
    hotel:
      '죄송합니다! 현재 bookzora.online에서는 호텔 예약 서비스가 아직 시작되지 않았으며 곧 출시 예정입니다. 지금은 항공권 검색을 도와드릴 수 있습니다.',
    transport:
      '죄송합니다! 현재는 항공권 비교만 지원하며, 버스·기차·렌터카 서비스는 곧 추가될 예정입니다.',
  },
  es: {
    hotel:
      'Lo sentimos, la reserva de hoteles aún no está disponible en bookzora.online — ¡estamos trabajando para lanzarla muy pronto! Mientras tanto puedo ayudarte a buscar vuelos.',
    transport:
      'Lo sentimos, por ahora solo comparamos vuelos; pronto añadiremos autobuses, trenes y alquiler de coches.',
  },
  fr: {
    hotel:
      'Désolé, la réservation d’hôtels n’est pas encore disponible sur bookzora.online — nous la préparons très prochainement ! En attendant, je peux vous aider à trouver un vol.',
    transport:
      'Désolé, nous proposons pour l’instant uniquement les vols ; bus, trains et voitures arriveront bientôt.',
  },
  de: {
    hotel:
      'Tut mir leid, Hotelbuchungen sind auf bookzora.online noch nicht verfügbar — wir starten diesen Service bald! Bis dahin helfe ich Ihnen gern bei der Flugsuche.',
    transport:
      'Tut mir leid, aktuell bieten wir nur Flüge an; Bus, Bahn und Mietwagen folgen in Kürze.',
  },
  pt: {
    hotel:
      'Desculpe! A reserva de hotéis ainda não começou no bookzora.online — em breve teremos essa novidade. Enquanto isso, posso ajudar a comparar voos!',
    transport:
      'Desculpe! Por enquanto oferecemos apenas voos; ônibus, trens e carros chegarão em breve.',
  },
  ru: {
    hotel:
      'Извините, бронирование отелей на bookzora.online пока не запущено — мы скоро добавим эту услугу! А пока я с радостью помогу найти выгодный авиабилет.',
    transport:
      'Извините, сейчас доступны только авиабилеты — автобусы, поезда и аренда авто появятся скоро.',
  },
  it: {
    hotel:
      'Ci dispiace! La prenotazione hotel non è ancora attiva su bookzora.online — arriverà presto. Nel frattempo posso aiutarti a cercare un volo!',
    transport:
      'Ci dispiace! Al momento confrontiamo solo voli; autobus, treni e auto arriveranno presto.',
  },
  tr: {
    hotel:
      'Üzgünüz! bookzora.online üzerinde otel rezervasyonu henüz başlamadı, çok yakında hizmete açıyoruz. Şimdilik uçuş aramanıza yardımcı olabilirim!',
    transport:
      'Üzgünüz! Şu anda yalnızca uçuş karşılaştırma hizmeti veriyoruz; otobüs ve tren seçenekleri yakında eklenecek.',
  },
  ms: {
    hotel:
      'Maaf ya! Tempahan hotel belum bermula di bookzora.online — kami akan melancarkannya tidak lama lagi. Buat masa ini, saya boleh bantu anda cari penerbangan murah!',
    transport:
      'Maaf ya! Buat masa ini kami hanya menawarkan perbandingan penerbangan; bas, kereta api dan kereta sewa akan menyusul.',
  },
  id: {
    hotel:
      'Mohon maaf! Pemesanan hotel belum tersedia di bookzora.online — kami segera menghadirkannya. Sementara itu, saya siap bantu carikan tiket pesawat terbaik!',
    transport:
      'Mohon maaf! Saat ini kami baru melayani perbandingan penerbangan; bus, kereta, dan sewa mobil segera hadir.',
  },
  th: {
    hotel:
      'ขออภัยครับ! ขณะนี้ bookzora.online ยังไม่เปิดให้บริการจองโรงแรม แต่เรากำลังจะเปิดเร็วๆ นี้ ตอนนี้ผมช่วยหาตั๋วเครื่องบินราคาดีให้ก่อนได้นะครับ',
    transport:
      'ขออภัยครับ! ตอนนี้ให้บริการเปรียบเทียบเฉพาะเที่ยวบินเท่านั้น รถบัส รถไฟ และรถเช่าจะเพิ่มเร็วๆ นี้ครับ',
  },
};

export const ZORA_QUICK_SUGGESTIONS: string[] = [
  'Cheap flights to India',
  'India to Dubai & Gulf',
  'Flight delayed claim',
  'Baggage & hidden fees',
];

export function getZoraWelcomeMessage(siteLanguage: LanguageCode = 'en'): ZoraMessage {
  const pack = REPLY_PACKS[siteLanguage] ?? EN_PACK;
  return {
    id: 'welcome',
    sender: 'zora',
    text: pack.welcome,
    actions: [
      { type: 'search', label: pack.btnSearch },
      { type: 'guide', label: pack.btnIndia, slug: 'india' },
      { type: 'guide', label: pack.btnGulf, slug: 'india-to-gulf' },
    ],
  };
}

export const ZORA_WELCOME_MESSAGE: ZoraMessage = getZoraWelcomeMessage('en');

export function detectReplyLanguage(
  rawInput: string,
  fallbackLang: LanguageCode = 'en'
): ZoraReplyLang {
  const text = rawInput.trim();
  if (!text) return fallbackLang;

  // Script-based instant detection
  if (/[\u0980-\u09FF]/.test(text)) return 'bn';
  if (/[\u0E00-\u0E7F]/.test(text)) return 'th';
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(text)) return 'ko';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru';
  if (/[\u0600-\u06FF]/.test(text)) {
    // Urdu-specific characters vs Arabic
    if (/[ٹڈڑںےھگچپژ]/.test(text)) return 'ur';
    return 'ar';
  }
  if (/[\u0900-\u097F]/.test(text)) {
    if (/(छ|छन्|गर्नु|तपाईं|हजुर|कसरी|कति)/.test(text)) return 'ne';
    return 'hi';
  }

  // Latin-script common language hints
  const low = text.toLowerCase();
  if (
    /\b(namaste|kaise|kya|hai|hain|nahi|chahiye|batao|bataiye|sasti|sasta|shukriya|dhanyavad|karna|karein|kahan|mujhe|aap|mera|meri|se\s+[a-z]|bhasha|saman|khadi|desh|paisa|rupay|wala|wali|kamra|chahie|hoga|hogi|kab|milega|maaf)\b/.test(
      low
    )
  ) {
    return 'hinglish';
  }
  if (/\b(hola|vuelos?|equipaje|moneda|retraso|gracias|ayuda|baratos?|donde|como)\b/.test(low)) {
    return 'es';
  }
  if (/\b(bonjour|vols?|bagages?|devise|retard|merci|aide|pas cher|comment)\b/.test(low)) {
    return 'fr';
  }
  if (/\b(hallo|flüge|fluege|gepäck|gepaeck|währung|waehrung|danke|hilfe|günstig)\b/.test(low)) {
    return 'de';
  }
  if (/\b(olá|ola|voos?|bagagem|moeda|obrigado|ajuda|baratos?)\b/.test(low)) {
    return 'pt';
  }
  if (/\b(ciao|voli|bagagli|valuta|grazie|aiuto|ritardo)\b/.test(low)) {
    return 'it';
  }
  if (/\b(merhaba|uçuş|ucus|bagaj|teşekkür|tesekkur|yardım|yardim)\b/.test(low)) {
    return 'tr';
  }
  if (/\b(halo|penerbangan|bagasi|terima kasih|bantuan|murah)\b/.test(low)) {
    return fallbackLang === 'ms' ? 'ms' : 'id';
  }

  return fallbackLang || 'en';
}

// Collect all known routes once for instant offline matching
const ALL_KNOWN_ROUTES: RouteItem[] = (() => {
  const seen = new Set<string>();
  const list: RouteItem[] = [];

  const pushUnique = (route: RouteItem) => {
    const key = `${route.fromCode}-${route.toCode}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push(route);
  };

  for (const guide of ALL_CORRIDOR_GUIDES) {
    for (const item of guide.routes) {
      pushUnique(item.route);
    }
  }
  for (const region of Object.values(routesByRegion)) {
    for (const route of region.routes) {
      pushUnique(route);
    }
  }

  return list;
})();

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingRoute(query: string): RouteItem | null {
  const q = normalize(query);
  if (!q) return null;

  const pairMatch = q.match(/\b([a-z]{3,16})\s+(?:to|se|for|->|vers|nach|para|a)\s+([a-z]{3,16})\b/);
  if (pairMatch) {
    const [, rawFrom, rawTo] = pairMatch;
    const exact = ALL_KNOWN_ROUTES.find((r) => {
      const fromMatches =
        r.fromCity.toLowerCase().includes(rawFrom) ||
        r.fromCode.toLowerCase() === rawFrom;
      const toMatches =
        r.toCity.toLowerCase().includes(rawTo) ||
        r.toCode.toLowerCase() === rawTo;
      return fromMatches && toMatches;
    });
    if (exact) return exact;
  }

  for (const r of ALL_KNOWN_ROUTES) {
    const fromCity = r.fromCity.toLowerCase();
    const toCity = r.toCity.toLowerCase();
    const fromCode = r.fromCode.toLowerCase();
    const toCode = r.toCode.toLowerCase();

    const hasFrom =
      q.includes(fromCity) || new RegExp(`\\b${fromCode}\\b`).test(q);
    const hasTo =
      q.includes(toCity) || new RegExp(`\\b${toCode}\\b`).test(q);

    if (hasFrom && hasTo) {
      const fromPos = Math.min(
        q.indexOf(fromCity) === -1 ? Infinity : q.indexOf(fromCity),
        q.search(new RegExp(`\\b${fromCode}\\b`)) === -1
          ? Infinity
          : q.search(new RegExp(`\\b${fromCode}\\b`))
      );
      const toPos = Math.min(
        q.indexOf(toCity) === -1 ? Infinity : q.indexOf(toCity),
        q.search(new RegExp(`\\b${toCode}\\b`)) === -1
          ? Infinity
          : q.search(new RegExp(`\\b${toCode}\\b`))
      );
      if (fromPos < toPos) return r;
    }
  }

  return null;
}

export function getZoraReply(
  rawInput: string,
  siteLanguage: LanguageCode = 'en'
): ZoraReply {
  const lang = detectReplyLanguage(rawInput, siteLanguage);
  const pack = REPLY_PACKS[lang] ?? EN_PACK;
  const q = normalize(rawInput);
  const raw = rawInput.toLowerCase();

  if (!rawInput.trim()) {
    return { text: pack.fallback, lang };
  }

  // 1. Direct route match
  const matchedRoute = findMatchingRoute(rawInput);
  if (matchedRoute) {
    return {
      lang,
      text: pack.route(
        matchedRoute.fromCity,
        matchedRoute.toCity,
        matchedRoute.fromCode,
        matchedRoute.toCode
      ),
      actions: [
        {
          type: 'route',
          label: pack.btnRoute(matchedRoute.fromCity, matchedRoute.toCity),
          route: matchedRoute,
        },
      ],
    };
  }

  // 1b. Hotels / stays (warm, honest human-style customer care reply — checked BEFORE generic "book"!)
  if (
    /\b(hotel|hotels|resort|resorts|stay|stays|room|rooms|kamra|hostel|lodge|villa|airbnb|motel|accommodation|hoteles|hôtel|hôtels|hotéis|albergo|otel)\b/.test(
      raw
    ) ||
    /(होटल|कमरा|रिसॉर्ट|फंडक|فندق|ہوٹل|کمرہ|হোটেল|রুম|酒店|宾馆|飯店|ホテル|宿泊|호텔|отель|гостиниц|โรงแรม|ที่พัก)/.test(
      raw
    )
  ) {
    return {
      lang,
      text: COMING_SOON_REPLIES[lang].hotel,
      actions: [
        { type: 'search', label: pack.btnSearch },
        { type: 'guide', label: pack.btnIndia, slug: 'india' },
      ],
    };
  }

  // 1c. Bus / train / cab / car rental (warm, honest human-style customer care reply)
  if (
    /\b(bus|buses|train|trains|railway|railways|irctc|cab|cabs|taxi|taxis|car rental|rent a car|car hire|autobús|autobus|tren|voiture|mietwagen|carro|otobüs)\b/.test(
      raw
    ) ||
    /(बस|ट्रेन|रेल|टैक्सी|कार|حافلة|قطار|تاكسي|سيارة|بس|ٹرین|ٹیکسی|বাস|ট্রেন|ট্যাক্সি|巴士|火车|打车|租车|バス|電車|タクシー|버스|기차|택시|автобус|поезд|такси|รถบัส|รถไฟ|แท็กซี่)/.test(
      raw
    )
  ) {
    return {
      lang,
      text: COMING_SOON_REPLIES[lang].transport,
      actions: [{ type: 'search', label: pack.btnSearch }],
    };
  }

  // 2. Delayed / cancelled / overbooked flight claims
  if (
    /\b(delay|delayed|cancel|cancelled|canceled|overbook|overbooked|compensation|claim|airhelp|compensair|refund|retraso|retard|verspätung|gecikme|tuntutan|klaim)\b/.test(
      raw
    ) ||
    /(लेट|रद्द|क्लेम|मुआवजा|تأخر|إلغاء|تعويض|تاخیر|منسوخ|দেরি|বাতিল|延误|取消|理赔|遅延|欠航|지연|결항|задерж|отмен|ล่าช้า)/.test(
      raw
    )
  ) {
    return {
      lang,
      text: pack.claims,
      actions: [{ type: 'claims', label: pack.btnClaims }],
    };
  }

  // 3. Baggage & hidden fees
  if (
    /\b(bag|baggage|luggage|suitcase|weight|kg|saman|hidden|fee|fees|charge|charges|extra|equipaje|bagages|gepäck|gepaeck|bagagem|bagagli|bagaj|bagasi)\b/.test(
      raw
    ) ||
    /(बैगेज|सामान|अतिरिक्त|शुल्क|أمتعة|وزن|بیگیج|ব্যাগেজ|行李|手荷物|수하물|багаж|กระเป๋า)/.test(
      raw
    )
  ) {
    return {
      lang,
      text: pack.baggage,
      actions: [{ type: 'search', label: pack.btnSearch }],
    };
  }

  // 4. Currency & language
  if (
    /\b(currency|rupee|inr|qar|riyal|usd|dollar|gbp|pound|eur|euro|chf|bhasha|language|hindi|arabic|urdu|chinese|japanese|translate|country|desh|moneda|devise|währung|moeda|valuta|dil|bahasa)\b/.test(
      raw
    ) ||
    /(करेंसी|मुद्रा|भाषा|देश|عملة|لغة|کرنسی|زبان|মুদ্রা|ভাষা|货币|语言|通貨|言語|통화|언어|валют|язык|สกุลเงิน|ภาษา)/.test(
      raw
    )
  ) {
    return {
      lang,
      text: pack.currency,
      actions: [{ type: 'search', label: pack.btnSearch }],
    };
  }

  // 5. Booking / payment / support / trust
  if (
    /\b(book|booking|payment|pay|card|upi|ticket|how|kaise|trusted|safe|real|support|contact|help|login|account|signup|ayuda|aide|hilfe|ajuda|aiuto|yardım|bantuan)\b/.test(
      raw
    ) ||
    /(बुकिंग|भुगतान|मदद|सपोर्ट|حجز|دفع|مساعدة|بکنگ|مدد|বুকিং|সাহায্য|预订|付款|帮助|予約|支払|예약|결제|брон|оплат|จอง)/.test(
      raw
    )
  ) {
    return {
      lang,
      text: pack.booking,
      actions: [
        { type: 'search', label: pack.btnSearch },
        { type: 'claims', label: pack.btnClaims },
      ],
    };
  }

  // 6. Gulf corridor
  if (
    /\b(gulf|khadi|dubai|dxb|doha|doh|qatar|uae|abu dhabi|sharjah|saudi|riyadh|jeddah|dammam|muscat|oman|kuwait|middle east)\b/.test(
      raw
    ) ||
    /(दुबई|दोहा|कतर|सऊदी|खाड़ी|دبي|الدوحة|قطر|الخليج|迪拜|多哈|ドバイ)/.test(raw)
  ) {
    return {
      lang,
      text: pack.gulf,
      actions: [
        { type: 'guide', label: pack.btnGulf, slug: 'india-to-gulf' },
        { type: 'search', label: pack.btnSearch },
      ],
    };
  }

  // 7. Greetings (multi-script, checked after specific questions)
  if (
    /^(hi|hello|hey|namaste|salam|salaam|good morning|good evening|hii|helo|hola|bonjour|hallo|ciao|merhaba|olá|ola|halo)\b/.test(
      q
    ) ||
    /(नमस्ते|مرحبا|السلام|নমস্কার|你好|こんにちは|안녕|привет|สวัสดี)/.test(raw)
  ) {
    return {
      lang,
      text: pack.greeting,
      actions: [
        { type: 'search', label: pack.btnSearch },
        { type: 'guide', label: pack.btnIndia, slug: 'india' },
        { type: 'guide', label: pack.btnGulf, slug: 'india-to-gulf' },
      ],
    };
  }

  // 8. India to West corridor
  if (/\b(india to (uk|us|usa|canada|europe|west|london|new york|toronto|paris|frankfurt|amsterdam)|student|intake)\b/.test(q)) {
    return {
      lang,
      text: pack.indiaToWest,
      actions: [
        { type: 'guide', label: pack.btnWest, slug: 'india-to-west' },
        { type: 'search', label: pack.btnSearch },
      ],
    };
  }

  // 9. Country guides
  if (/\b(pakistan|lahore|islamabad|karachi|lhe|isb|khi)\b/.test(raw) || /(पाकिस्तान|لاہور|پاکستان)/.test(raw)) {
    return {
      lang,
      text: pack.guide('Pakistan'),
      actions: [
        { type: 'guide', label: 'Pakistan', slug: 'pakistan' },
        { type: 'search', label: pack.btnSearch },
      ],
    };
  }

  if (/\b(bangladesh|dhaka|sylhet|dac|zyl)\b/.test(raw) || /(বাংলাদেশ|ঢাকা)/.test(raw)) {
    return {
      lang,
      text: pack.guide('Bangladesh'),
      actions: [
        { type: 'guide', label: 'Bangladesh', slug: 'bangladesh' },
        { type: 'search', label: pack.btnSearch },
      ],
    };
  }

  if (/\b(nepal|kathmandu|ktm)\b/.test(raw) || /(नेपाल|काठमाडौं)/.test(raw)) {
    return {
      lang,
      text: pack.guide('Nepal'),
      actions: [
        { type: 'guide', label: 'Nepal', slug: 'nepal' },
        { type: 'search', label: pack.btnSearch },
      ],
    };
  }

  if (/\b(india|delhi|mumbai|amritsar|bengaluru|bangalore|kochi|del|bom|atq|blr|sasti|cheap)\b/.test(raw) || /(भारत|दिल्ली|मुंबई|الهند|印度|インド|인도|инди)/.test(raw)) {
    return {
      lang,
      text: pack.guide('India'),
      actions: [
        { type: 'guide', label: pack.btnIndia, slug: 'india' },
        { type: 'guide', label: pack.btnGulf, slug: 'india-to-gulf' },
        { type: 'guide', label: pack.btnWest, slug: 'india-to-west' },
      ],
    };
  }

  // 10. Western region mentions
  if (/\b(uk|london|manchester|birmingham|usa|america|new york|chicago|san francisco|canada|toronto|vancouver|europe|paris|frankfurt|amsterdam|west)\b/.test(q)) {
    return {
      lang,
      text: pack.indiaToWest,
      actions: [
        { type: 'guide', label: pack.btnIndia, slug: 'india' },
        { type: 'guide', label: pack.btnWest, slug: 'india-to-west' },
      ],
    };
  }

  // 11. Thanks / goodbye
  if (
    /\b(thank|thanks|shukriya|dhanyavad|bye|goodbye|gracias|merci|danke|obrigado|grazie|terima kasih)\b/.test(
      raw
    ) ||
    /(धन्यवाद|शुक्रिया|شكرا|شکریہ|ধন্যবাদ|谢谢|ありがとう|감사|спасибо|ขอบคุณ)/.test(raw)
  ) {
    return {
      lang,
      text: pack.thanks,
      actions: [{ type: 'search', label: pack.btnSearch }],
    };
  }

  // 12. Friendly localized fallback
  return {
    lang,
    text: pack.fallback,
    actions: [
      { type: 'search', label: pack.btnSearch },
      { type: 'guide', label: pack.btnIndia, slug: 'india' },
      { type: 'guide', label: pack.btnGulf, slug: 'india-to-gulf' },
      { type: 'claims', label: pack.btnClaims },
    ],
  };
}
