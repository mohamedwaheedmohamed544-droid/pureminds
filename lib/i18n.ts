export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ar";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");
export const other = (l: Locale): Locale => (l === "ar" ? "en" : "ar");
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.pureminds.com.sa").replace(/\/$/, "");

/** Build a locale-prefixed path. Always ends with "/" (trailingSlash: true). */
export const href = (l: Locale, path = "") => {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${l}/${clean}/` : `/${l}/`;
};

export const nav = [
  { key: "about", path: "about" },
  { key: "capabilities", path: "capabilities" },
  { key: "work", path: "work" },
  { key: "ecosystem", path: "ecosystem" },
  { key: "inside", path: "inside" },
  { key: "footprint", path: "footprint" },
  { key: "innovation", path: "innovation" },
  { key: "people", path: "people" },
  { key: "insights", path: "insights" },
  { key: "careers", path: "careers" },
  { key: "contact", path: "contact" },
] as const;

const ar = {
  meta: { title: "بيورمايندز | من الفكرة إلى الأثر", description: "بيورمايندز مجموعة إبداعية سعودية متكاملة لتصميم وإدارة وتنفيذ المعارض والمؤتمرات والفعاليات والحملات الإعلامية والإنتاج الإبداعي." },
  nav: { home: "الرئيسية", about: "عن بيورمايندز", capabilities: "القدرات", work: "أعمالنا", ecosystem: "المنظومة", inside: "داخل بيورمايندز", footprint: "بصمتنا حول العالم", innovation: "الابتكار والذكاء الاصطناعي", people: "الناس والثقافة", insights: "رؤى", careers: "الوظائف", contact: "تواصل معنا", start: "ابدأ مشروعك", menu: "القائمة", close: "إغلاق", privacy: "سياسة الخصوصية", terms: "شروط الاستخدام", cookies: "ملفات الارتباط" },
  ui: { skip: "انتقل إلى المحتوى", lang: "English", langLabel: "التبديل إلى الإنجليزية", soundOn: "تشغيل الصوت", soundOff: "إيقاف الصوت", sound: "الصوت", explore: "استكشف عالمنا", start: "ابدأ مشروعك", viewProject: "عرض المشروع", viewAll: "كل الأعمال", learnMore: "اعرف المزيد", back: "رجوع", scroll: "مرّر للاستكشاف", chapter: "الفصل", all: "الكل", filterBy: "تصفية حسب", category: "التصنيف", sector: "القطاع", year: "السنة", location: "الموقع", client: "الجهة", scope: "نطاق الخدمات", gallery: "معرض الصور", related: "مشاريع ذات صلة", owned: "مملوكة", partner: "شريك", projects: "مشروع", noProjects: "يجري توثيق مشاريع هذا التصنيف حاليًا.", pending: "قيد التحقق", reducedMotion: "تم تقليل الحركة وفق إعدادات جهازك.", webglOff: "يتم عرض نسخة مبسطة لأن جهازك لا يدعم الرسوميات ثلاثية الأبعاد.", worlds: "ثلاثة عوالم، منظومة واحدة", list: "عرض كقائمة", network: "عرض كشبكة", select: "اختر", capabilitiesLinked: "قدرات مرتبطة", downloadProfile: "تحميل الملف التعريفي", profilePending: "الملف التعريفي المعتمد قيد الإعداد", book: "احجز اجتماعًا تعريفيًا", proposal: "اطلب عرضًا", bd: "تواصل مع فريق تطوير الأعمال", email: "البريد الإلكتروني", phone: "الهاتف", copy: "© بيورمايندز. جميع الحقوق محفوظة.", photosFrom: "الصور من الملف التعريفي لبيورمايندز 2027", conceptual: "تصوّر رقمي مفاهيمي — ليس تمثيلًا للمرافق الفعلية", caseInPrep: "تفاصيل دراسة الحالة قيد الإعداد مع فريق بيورمايندز.", mapAlt: "خريطة بصمة بيورمايندز", locationsList: "المواقع", noLocProjects: "مذكورة في الملف التعريفي — تفاصيل المشاريع قيد التحقق.", internationalEvent: "خبرة دولية", base: "المقر", projectSite: "موقع مشروع", country: "دولة" },
  home: {
    heroEyebrow: "PUREMINDS CREATIVE CO.",
    heroLine: "PURE-MINDS WITH AUTHENTIC IMPACT.",
    heroSub: "بيورمايندز مجموعة سعودية متكاملة تعمل في تصميم وإدارة وتنفيذ التجارب والفعاليات والحملات الاتصالية.",
    worldsTitle: "منظومة الخدمات",
    worldsIntro: "ثلاث خدمات رئيسية تحت مظلة واحدة، تديرها منظومة من الشركات والمرافق والكفاءات.",
    workTitle: "أعمال مختارة",
    workIntro: "مشاريع وطنية ومشاركات دولية تعكس اتساع التجربة.",
    ecoTitle: "المنظومة المتصلة",
    ecoIntro: "منظومة من الشركات المملوكة والشركاء تغطي التصنيع، والإنتاج السينمائي، والتسويق الرقمي، والطباعة.",
    insideTitle: "داخل بيورمايندز",
    insideIntro: "الأصول التشغيلية: الاستوديو، ومعدات الإنتاج الفني، والشاشات والإضاءة والصوت.",
    footTitle: "بصمتنا حول العالم",
    footIntro: "خبرات ومشاريع داخل المملكة وخارجها.",
    peopleTitle: "الناس وراء الأثر",
    peopleIntro: "نخبة من العقول الشغوفة — لكل تجربة استثنائية… فريق استثنائي.",
    closeTitle: "من الفكرة إلى الأثر.. مالنا حدود", // profile p. 95 (verbatim)
    closeIntro: "نتطلع للشراكة معكم في مشروعكم القادم.",
  },
  brief: {
    title: "ابدأ مشروعك", intro: "أخبرنا عن مشروعك في خطوات قصيرة، وسنقترح القدرات الأنسب ونعود إليك.",
    steps: ["الخدمات", "المشروع", "الجهة", "المراجعة"],
    org: "اسم الجهة", name: "الاسم الكامل", email: "البريد الإلكتروني", phone: "رقم الجوال", orgType: "نوع الجهة",
    orgTypes: { government: "جهة حكومية", semi: "شبه حكومية", private: "قطاع خاص", nonprofit: "قطاع غير ربحي", international: "جهة دولية" },
    services: "الخدمات المطلوبة", objectives: "أهداف المشروع", timeline: "الإطار الزمني المتوقع",
    timelines: { urgent: "خلال شهر", q: "١–٣ أشهر", h: "٣–٦ أشهر", later: "أكثر من ٦ أشهر" },
    budget: "نطاق الميزانية التقديري", budgets: { b1: "أقل من ٥٠٠ ألف ريال", b2: "٥٠٠ ألف – ٢ مليون ريال", b3: "٢ – ٥ ملايين ريال", b4: "أكثر من ٥ ملايين ريال", na: "لم يُحدد بعد" },
    location: "موقع المشروع", extra: "متطلبات إضافية", files: "مستندات داعمة (اختياري)", filesHelp: "PDF أو DOCX أو PPTX أو صور، حتى ١٠ ميجابايت لكل ملف، بحد أقصى ٣ ملفات.",
    consent: "أوافق على معالجة بياناتي للرد على طلبي وفق سياسة الخصوصية.", marketing: "أرغب في تلقي أخبار بيورمايندز (اختياري).",
    next: "التالي", prev: "السابق", submit: "إرسال الطلب", sending: "جارٍ الإرسال…",
    recommended: "القدرات المقترحة لمشروعك", recommendNone: "اختر خدمة واحدة على الأقل لعرض التوصيات.",
    success: "تم استلام طلبك.", successBody: "رقم الطلب", successNext: "سيتواصل معك فريق تطوير الأعمال قريبًا.",
    previewNote: "وضع المعاينة: لم يتم إرسال أي بيانات. تم حفظ الطلب في هذا المتصفح فقط لأغراض العرض.",
    errorGeneric: "تعذر إرسال الطلب. حاول مرة أخرى أو راسلنا مباشرة.", required: "هذا الحقل مطلوب", invalidEmail: "أدخل بريدًا إلكترونيًا صحيحًا", invalidPhone: "أدخل رقمًا صحيحًا", fixErrors: "يرجى تصحيح الحقول المحددة.",
    serviceOptions: { strategy: "استراتيجية الفعالية والتخطيط", exhibitions: "المعارض وتصميم الأجنحة", conferences: "المؤتمرات والفعاليات المؤسسية", visitor: "تصميم تجربة الزائر", interactive: "الحلول التفاعلية والتجارب الغامرة", technical: "الإنتاج الفني (شاشات، صوت، إضاءة)", logistics: "التشغيل والخدمات اللوجستية", campaigns: "الحملات الإعلانية والتسويقية", digital: "التسويق الرقمي وإدارة المنصات", pr: "العلاقات العامة والمراكز الإعلامية", film: "الإنتاج الإعلامي والسينمائي", content: "الأفكار الإبداعية وصناعة المحتوى", broadcast: "البث المباشر", post: "ما بعد الإنتاج والمؤثرات البصرية", ai: "الإنتاج المدعوم بالذكاء الاصطناعي", print: "الطباعة والمطبوعات", fabrication: "التصنيع والديكور" },
  },
  v3: {
    chapters: ["الذكاء الإبداعي", "قوة الترابط", "عالم الفعاليات", "عالم الاتصال", "عالم الإنتاج", "من الفكرة إلى الواقع", "معرض المشاريع", "المنظومة", "داخل بيورمايندز", "الأثر حول العالم", "العنصر البشري", "الأثر"],
    rail: "فصول الرحلة",
    explore: "استكشف عالم بيورمايندز",
    hotspot: "تفعيل النواة",
    connectionTitle: "قوة الترابط",
    worldLabel: "العالم",
    conceptToReal: "من المفهوم إلى المشروع المنفَّذ",
    realityTitle: "من الفكرة إلى الواقع",
    realityIntro: "مشاريع حقيقية نفذتها بيورمايندز — يتحول فيها المفهوم إلى تجربة على أرض الواقع.",
    realityHint: "مرّر للتقدم عبر المعرض",
    galleryTitle: "معرض المشاريع",
    immersive: "عرض غامر",
    grid: "عرض شبكي",
    prev: "السابق",
    next: "التالي",
    exploreWork: "استكشف أعمالنا",
    contactUs: "تواصل مع بيورمايندز",
    scope: "النطاق",
  },
  contact: { title: "تواصل معنا", intro: "لطلبات المشاريع والشراكات والاستفسارات العامة.", topic: "الموضوع", topics: { project: "مشروع جديد", proposal: "طلب عرض", meeting: "اجتماع تعريفي", media: "استفسار إعلامي", careers: "الوظائف", other: "أخرى" }, message: "الرسالة", send: "إرسال", address: "العنوان", addressPending: "العنوان قيد التحديث" },
};

type Dict = typeof ar;

const en: Dict = {
  meta: { title: "PureMinds | From Idea to Impact", description: "PureMinds is an integrated Saudi creative group designing, managing and delivering exhibitions, conferences, events, media campaigns and creative production." },
  nav: { home: "Home", about: "About", capabilities: "Capabilities", work: "Work", ecosystem: "Ecosystem", inside: "Inside PureMinds", footprint: "Global Footprint", innovation: "Innovation & AI", people: "People & Culture", insights: "Insights", careers: "Careers", contact: "Contact", start: "Start a Project", menu: "Menu", close: "Close", privacy: "Privacy Policy", terms: "Terms of Use", cookies: "Cookies" },
  ui: { skip: "Skip to content", lang: "العربية", langLabel: "Switch to Arabic", soundOn: "Turn sound on", soundOff: "Turn sound off", sound: "Sound", explore: "Explore Our World", start: "Start a Project", viewProject: "View project", viewAll: "All work", learnMore: "Learn more", back: "Back", scroll: "Scroll to explore", chapter: "Chapter", all: "All", filterBy: "Filter by", category: "Category", sector: "Sector", year: "Year", location: "Location", client: "Organisation", scope: "Scope of services", gallery: "Gallery", related: "Related projects", owned: "Owned", partner: "Partner", projects: "projects", noProjects: "Projects in this category are being documented.", pending: "Pending verification", reducedMotion: "Motion is reduced to match your device settings.", webglOff: "A simplified view is shown because your device does not support 3D graphics.", worlds: "Three Worlds, One Ecosystem", list: "List view", network: "Network view", select: "Select", capabilitiesLinked: "Linked capabilities", downloadProfile: "Download company profile", profilePending: "Approved company profile in preparation", book: "Book an introductory meeting", proposal: "Request a proposal", bd: "Contact business development", email: "Email", phone: "Phone", copy: "© PureMinds. All rights reserved.", photosFrom: "Photography from the PureMinds Profile 2027", conceptual: "Conceptual digital visualisation — not a depiction of the actual facilities", caseInPrep: "Full case-study details are being prepared with the PureMinds team.", mapAlt: "PureMinds footprint map", locationsList: "Locations", noLocProjects: "Listed in the company profile — project details pending verification.", internationalEvent: "International experience", base: "Home base", projectSite: "Project location", country: "Country" },
  home: {
    heroEyebrow: "PUREMINDS CREATIVE CO.",
    heroLine: "PURE-MINDS WITH AUTHENTIC IMPACT.",
    heroSub: "PureMinds is an integrated Saudi group that designs, manages and delivers experiences, events and communication campaigns.",
    worldsTitle: "The Service System",
    worldsIntro: "Three core services under one roof, powered by an ecosystem of companies, facilities and talent.",
    workTitle: "Selected Work",
    workIntro: "National projects and international participations that show the breadth of our experience.",
    ecoTitle: "The Connected Ecosystem",
    ecoIntro: "Owned companies and partners covering fabrication, film production, digital marketing and print.",
    insideTitle: "Inside PureMinds",
    insideIntro: "Our operational assets: the studio, production equipment, screens, lighting and sound.",
    footTitle: "Global Footprint",
    footIntro: "Experience and projects across the Kingdom and beyond.",
    peopleTitle: "The People Behind the Impact",
    peopleIntro: "A collective of passionate minds — an exceptional team for every exceptional experience.",
    closeTitle: "From idea to impact — no limits.", // translation of the p. 95 tagline
    closeIntro: "We look forward to partnering with you on your next project.",
  },
  brief: {
    title: "Start a Project", intro: "Tell us about your project in a few short steps. We'll suggest the right capabilities and get back to you.",
    steps: ["Services", "Project", "Organisation", "Review"],
    org: "Organisation name", name: "Full name", email: "Email", phone: "Mobile number", orgType: "Organisation type",
    orgTypes: { government: "Government", semi: "Semi-government", private: "Private sector", nonprofit: "Non-profit", international: "International" },
    services: "Required services", objectives: "Project objectives", timeline: "Expected timeline",
    timelines: { urgent: "Within 1 month", q: "1–3 months", h: "3–6 months", later: "6+ months" },
    budget: "Indicative budget range", budgets: { b1: "Under SAR 500K", b2: "SAR 500K – 2M", b3: "SAR 2M – 5M", b4: "Over SAR 5M", na: "Not defined yet" },
    location: "Project location", extra: "Additional requirements", files: "Supporting documents (optional)", filesHelp: "PDF, DOCX, PPTX or images — up to 10 MB each, max 3 files.",
    consent: "I agree to the processing of my data to respond to this request, as described in the Privacy Policy.", marketing: "Send me PureMinds news (optional).",
    next: "Next", prev: "Back", submit: "Submit brief", sending: "Sending…",
    recommended: "Recommended capabilities for your project", recommendNone: "Select at least one service to see recommendations.",
    success: "Your brief has been received.", successBody: "Reference", successNext: "Our business development team will be in touch shortly.",
    previewNote: "Preview mode: no data was sent. The brief was stored in this browser only, for demonstration.",
    errorGeneric: "We couldn't send your brief. Please try again or email us directly.", required: "This field is required", invalidEmail: "Enter a valid email address", invalidPhone: "Enter a valid phone number", fixErrors: "Please correct the highlighted fields.",
    serviceOptions: { strategy: "Event strategy & planning", exhibitions: "Exhibitions & booth design", conferences: "Conferences & corporate events", visitor: "Visitor experience design", interactive: "Interactive & immersive experiences", technical: "Technical production (screens, audio, lighting)", logistics: "Operations & logistics", campaigns: "Advertising & marketing campaigns", digital: "Digital marketing & platforms", pr: "Public relations & media centers", film: "Media & cinematic production", content: "Creative concepts & content", broadcast: "Live broadcast", post: "Post-production & VFX", ai: "AI-assisted production", print: "Print & collateral", fabrication: "Fabrication & set build" },
  },
  v3: {
    chapters: ["The Creative Intelligence", "The Power of Connection", "World of Events", "World of Communication", "World of Production", "From Imagination to Reality", "Project Gallery", "The Ecosystem", "Inside PureMinds", "Global Impact", "The Human Element", "The Impact"],
    rail: "Journey chapters",
    explore: "Explore the PureMinds Universe",
    hotspot: "Activate the nucleus",
    connectionTitle: "The Power of Connection",
    worldLabel: "World",
    conceptToReal: "From concept to delivered project",
    realityTitle: "From Imagination to Reality",
    realityIntro: "Real projects delivered by PureMinds — where a concept becomes an experience on the ground.",
    realityHint: "Scroll to move through the gallery",
    galleryTitle: "Project Gallery",
    immersive: "Immersive view",
    grid: "Grid view",
    prev: "Previous",
    next: "Next",
    exploreWork: "Explore our work",
    contactUs: "Contact PureMinds",
    scope: "Scope",
  },
  contact: { title: "Contact", intro: "For projects, partnerships and general enquiries.", topic: "Topic", topics: { project: "New project", proposal: "Request a proposal", meeting: "Introductory meeting", media: "Media enquiry", careers: "Careers", other: "Other" }, message: "Message", send: "Send", address: "Address", addressPending: "Address to be confirmed" },
};

export const dict: Record<Locale, Dict> = { ar, en };
export type { Dict };
export const t = (l: Locale) => dict[l];
