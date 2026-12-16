// Seeds /content/*.json from the PureMinds Profile 2027 (95 pp.) and the brand guide.
// After seeding, the JSON files are the source of truth and are edited through the CMS (/admin).
// Every record carries `verification` so nothing unverified is presented as confirmed fact.
//   "profile"      = stated in the company profile
//   "caption"      = only a photo caption exists in the profile (no scope/outcome data)
//   "inferred"     = editorial inference by the web team (e.g. city of a well-known event) — must be confirmed
//   "conflict"     = the profile states different values in different places
import { writeFileSync, mkdirSync, rmSync } from "node:fs";

const out = (p, d) => writeFileSync(new URL(`../content/${p}`, import.meta.url), JSON.stringify(d, null, 2) + "\n");
const bi = (ar, en) => ({ ar, en });
const split = (shared, ar, en) => ({ ar: { ...shared, ...ar }, en: { ...shared, ...en } });

/* ---------------- company ---------------- */
out("company.json", split(
  {
    contact: { email: "Bd@pureminds.com.sa", phone: "+966114856188", fax: "+966114851712", address: null },
    profilePdf: null,
    stats: [
      { id: "employees", value: "275+", verification: "profile", source: "pp. 4, 9, 29" },
      { id: "saudi", value: "90%", verification: "profile", source: "pp. 4, 9, 29" },
      { id: "partners", value: "120+", verification: "conflict", source: "p. 9 & p. 31 say 120+; p. 4 says 45+" },
      { id: "sales", value: "25+", verification: "profile", source: "pp. 4, 9" },
      { id: "ops", value: "24/7", verification: "profile", source: "pp. 4, 9 (written 7/24)" },
      { id: "studio", value: "300 m²", verification: "profile", source: "pp. 11, 19 (20 m × 15 m)" },
    ],
  },
  {
    name: "بيورمايندز",
    positioning: "PUREMINDS CREATIVE CO.",
    statement: "PURE-MINDS WITH AUTHENTIC IMPACT.",
    statementLatin: "PURE-MINDS WITH AUTHENTIC IMPACT.",
    tagline: "من الفكرة إلى الأثر.. مالنا حدود",
    entity: "الكيان",
    lede: "بيورمايندز مجموعة سعودية متكاملة تعمل في تصميم وإدارة وتنفيذ التجارب والفعاليات والحملات الاتصالية.",
    system: { title: "منظومة الخدمات", kicker: "من الفكرة والتخطيط إلى الإنتاج والتشغيل وصناعة الأثر", body: "تعمل بيورمايندز كمنظومة خدمات تغطي دورة المشروع كاملة. تعمل هذه القدرات في مسار واحد يربط الاستراتيجية بالإبداع، والإنتاج بالتشغيل، والمحتوى بالتوثيق؛ لتصل تجربة العميل مكتملة الرسالة وواضحة المخرجات." },
    chain: ["الفكرة الإبداعية", "التخطيط", "الإنتاج", "التصنيع", "التشغيل", "التوثيق"],
    why: "لماذا بيور مايندز؟",
    unique: "Unique perspectives that redefine Creative Standards",
    about: "بيورمايندز مجموعة سعودية متكاملة تعمل في تصميم وإدارة وتنفيذ التجارب والفعاليات والحملات الاتصالية. تجمع داخل منظومتها بين الفكرة الإبداعية، والتخطيط، والإنتاج، والتصنيع، والتشغيل، والتوثيق؛ لتمنح الجهات الحكومية والمؤسسات الكبرى شريكًا قادرًا على إدارة المشروع من بدايته حتى اكتمال أثره.",
    approach: "نبدأ بفهم الرسالة والجمهور وسياق المشاركة، ثم نصوغ المفهوم، ونبني التجربة، ونقود التنفيذ الميداني وصولًا إلى مخرجات واضحة قابلة للتوثيق والقياس.",
    statLabels: { employees: "موظف", saudi: "كوادر وطنية", partners: "شريك نجاح", sales: "شريك مبيعات", ops: "جاهزية تشغيلية", studio: "استوديو إنتاج" },
  },
  {
    name: "PureMinds",
    positioning: "PUREMINDS CREATIVE CO.",
    statement: "PURE-MINDS WITH AUTHENTIC IMPACT.",
    statementLatin: "PURE-MINDS WITH AUTHENTIC IMPACT.",
    tagline: "From idea to impact — no limits.",
    entity: "The Entity",
    lede: "An integrated Saudi group that designs, manages and delivers experiences, events and communication campaigns.",
    system: { title: "The Service System", kicker: "From idea and planning to production, operations and impact", body: "PureMinds works as a service system that covers the full project cycle. Its capabilities run along one path that links strategy with creativity, production with operations, and content with documentation — so the client's experience arrives with a complete message and clear outcomes." },
    chain: ["Creative idea", "Planning", "Production", "Fabrication", "Operations", "Documentation"],
    why: "Why PureMinds?",
    unique: "Unique perspectives that redefine Creative Standards",
    about: "PureMinds is an integrated Saudi group that designs, manages and delivers experiences, events and communication campaigns. Its ecosystem brings creative thinking, planning, production, fabrication, operations and documentation under one roof — giving government entities and major organisations a partner able to run a project from its first idea to its full impact.",
    approach: "We start by understanding the message, the audience and the context of participation. Then we shape the concept, build the experience and lead on-ground delivery — through to clear outcomes that can be documented and measured.",
    statLabels: { employees: "Employees", saudi: "Saudi talent", partners: "Success partners", sales: "Sales partners", ops: "Operational readiness", studio: "Production studio" },
  },
));

/* ---------------- values (p. 9) ---------------- */
out("values.json", {
  ar: { items: [
    { id: "comprehensiveness", name: "الشمولية", color: "cyan", metrics: [["7+", "شمولية الخدمات"], ["35+ سنة", "شمولية الخبرات والمعارف"], ["7+", "الخبرة في التسويق الإعلاني"]] },
    { id: "passion", name: "الشغف", color: "amber", metrics: [["24/7", "خدمة على مدار الساعة"], ["90%", "كوادر وطنية"], ["45+", "تواجد عالمي"]] },
    { id: "sustainability", name: "الاستدامة", color: "orange", metrics: [["120+", "شريك نجاح"], ["275+", "موظف"], ["42+", "برنامج مستدام"]] },
    { id: "partnership", name: "الشراكة", color: "teal", metrics: [["50+", "متدرب (أكاديمية الترفيه)"], ["25+", "شريك مبيعات"], ["3000 م²", "صيانة لشاشات P1–P2"]] },
  ] },
  en: { items: [
    { id: "comprehensiveness", name: "Comprehensiveness", color: "cyan", metrics: [["7+", "Service lines"], ["35+ yrs", "Combined expertise"], ["7+", "Years in advertising"]] },
    { id: "passion", name: "Passion", color: "amber", metrics: [["24/7", "Round-the-clock service"], ["90%", "Saudi talent"], ["45+", "Global presence"]] },
    { id: "sustainability", name: "Sustainability", color: "orange", metrics: [["120+", "Success partners"], ["275+", "Employees"], ["42+", "Sustainable programmes"]] },
    { id: "partnership", name: "Partnership", color: "teal", metrics: [["50+", "Trainees (Entertainment Academy)"], ["25+", "Sales partners"], ["3,000 m²", "P1–P2 screen maintenance"]] },
  ] },
  verification: "profile",
  notes: "Metrics as printed on p. 9. '45+ global presence' and '35+ years' need definition before publication; p. 12 lists 10 countries.",
});

/* ---------------- capabilities (pp. 14–17) ---------------- */
const caps = [
  { slug: "events", world: "01", color: "amber", scene: "events", cover: "/media/gosh7-cover.webp",
    ar: { name: "تصميم وتنفيذ المعارض والمؤتمرات والفعاليات", short: "المعارض والفعاليات", kicker: "من التخطيط والتصميم إلى التشغيل الكامل للحدث",
      intro: "إدارة المعارض والمؤتمرات والفعاليات عبر منظومة متكاملة تبدأ بتخطيط المشاركة وتصميم تجربة الزائر، وتمتد إلى تصميم الأجنحة والمنصات والتجهيزات التقنية، وصولًا إلى التشغيل الميداني وإدارة الضيوف والخدمات اللوجستية والتوثيق؛ بما يضمن تجربة متماسكة في جميع تفاصيلها.",
      services: ["تخطيط وتصميم وتنفيذ المعارض والأجنحة ومناطق التجربة", "تنظيم المؤتمرات والمنتديات والفعاليات الحكومية والمؤسسية", "الشاشات وأنظمة الصوت والإضاءة والحلول التفاعلية", "الحلول التفاعلية والتجارب الغامرة", "التشغيل الميداني وإدارة الضيوف والخدمات اللوجستية", "إدارة الجودة والسلامة وفرق العمل"],
      closing: "حضور يعكس الهوية، وتجربة تنسج تفاصيلها من لحظة الوصول حتى ختام الحدث." },
    en: { name: "Exhibitions, Conferences & Events", short: "Events & Experiences", kicker: "From planning and design to full event operation",
      intro: "We manage exhibitions, conferences and events through an integrated system: participation planning and visitor-experience design, through pavilion, stage and technical design, to on-ground operations, guest management, logistics and documentation — so every detail of the experience holds together.",
      services: ["Planning, design and build of exhibitions, pavilions and experience zones", "Government and corporate conferences, forums and events", "Screens, audio, lighting and interactive systems", "Interactive solutions and immersive experiences", "On-ground operations, guest management and logistics", "Quality, safety and workforce management"],
      closing: "A presence that reflects identity — an experience woven from the moment of arrival to the final close." } },
  { slug: "campaigns", world: "02", color: "cyan", scene: "campaigns", cover: "/media/sera-consumer.webp",
    ar: { name: "الحملات والمراكز الإعلامية", short: "الحملات والإعلام", kicker: "حضور إعلامي يبدأ برسالة واضحة ويستمر بالأثر",
      intro: "نبني الحضور انطلاقًا من فهم الأهداف والجمهور المستهدف، ثم نطوّر الرسائل والمحتوى، ونختار القنوات المناسبة، وندير الظهور الإعلامي والرقمي بما يعزز الوصول ويمنح كل حملة حضورًا متسقًا ومؤثرًا.",
      services: ["الحملات الإعلانية والتسويقية: تطوير المفاهيم الإبداعية وصناعة المحتوى، ثم إدارة الحملات عبر القنوات الرقمية والتقليدية وصولًا إلى قياس التفاعل والأثر", "الإعلام والتسويق الرقمي وإدارة المنصات: إدارة المنصات والحسابات الرقمية، والإعلانات المدفوعة، والتعاون مع المؤثرين، إلى جانب الرصد والتحليل وصناعة المحتوى اليومي", "المراكز الإعلامية والعلاقات العامة: إدارة التغطيات الإعلامية والتنسيق الصحفي والتواصل المؤسسي، وتوثيق الحضور من خلال المحتوى والتقارير الإعلامية الختامية"],
      closing: "" },
    en: { name: "Campaigns & Media Centers", short: "Communications & Campaigns", kicker: "Media presence that starts with a clear message and lasts through impact",
      intro: "We build presence from a clear understanding of objectives and audiences — then develop messages and content, choose the right channels and run media and digital visibility that extends reach and gives every campaign a consistent, effective presence.",
      services: ["Advertising & marketing campaigns: creative concepts and content, run across digital and traditional channels through to measuring engagement and impact", "Digital media & platform management: platforms and accounts, paid media, influencer collaboration, monitoring, analysis and daily content", "Media centers & public relations: media coverage, press coordination and corporate communication, documented through content and closing media reports"],
      closing: "" } },
  { slug: "production", world: "03", color: "teal", scene: "production", cover: "/media/studio-stage.webp",
    ar: { name: "الإنتاج والحلول الإبداعية", short: "الإنتاج والإبداع", kicker: "قدرات تحوّل الفكرة إلى محتوى وتجربة",
      intro: "تجمع بيورمايندز بين الفكر الإبداعي والقدرات الإنتاجية لصناعة محتوى وتجارب بصرية تعبر عن الفكرة وتمنحها حضورها؛ من المفهوم والهوية والسرد البصري، إلى الفيلم والمحتوى الرقمي والتجارب التفاعلية.",
      services: ["الإنتاج الإعلامي والسينمائي والبث: إنتاج الإعلانات والأفلام والبرامج والبودكاست، والتصوير الاحترافي والبث المباشر، وصولًا إلى المونتاج ومراحل ما بعد الإنتاج", "الأفكار الإبداعية وصناعة المحتوى: تطوير المفاهيم والهويات والسرد البصري، وتصميم المحتوى التسويقي والرقمي والتجارب التفاعلية بما يخدم رسالة المشروع وهويته", "الحلول الإبداعية والتجارب التفاعلية: تصميم حلول بصرية ورقمية وتفاعلية تربط المحتوى بالتقنية، وتمنح الجمهور تجربة أكثر حضورًا وتفاعلًا"],
      closing: "" },
    en: { name: "Production & Creative Solutions", short: "Production & Creative", kicker: "Capabilities that turn an idea into content and experience",
      intro: "PureMinds combines creative thinking with production capability to make content and visual experiences that express an idea and give it presence — from concept, identity and visual storytelling to film, digital content and interactive experiences.",
      services: ["Media, cinematic production & broadcast: commercials, films, programmes and podcasts; professional filming and live broadcast; editing and post-production", "Creative concepts & content: concepts, identities and visual storytelling; marketing, digital and interactive content that serves the project's message and identity", "Creative solutions & interactive experiences: visual, digital and interactive solutions that connect content with technology for a more engaged audience"],
      closing: "" } },
];
out("capabilities.json", { ar: { items: caps.map(c => ({ slug: c.slug, world: c.world, color: c.color, scene: c.scene, cover: c.cover, ...c.ar })) }, en: { items: caps.map(c => ({ slug: c.slug, world: c.world, color: c.color, scene: c.scene, cover: c.cover, ...c.en })) }, verification: "profile", source: "pp. 14–17" });

/* ---------------- ecosystem (p. 7) ---------------- */
const eco = [
  { slug: "globalmind", relation: "owned", ar: { name: "GlobalMind", role: "التصنيع", desc: "تصنيع الأجنحة والمعارض والمنصات، الديكورات، الأكريليك، النجارة والحدادة، القص والتشكيل CNC." }, en: { name: "GlobalMind", role: "Fabrication", desc: "Fabrication of pavilions, exhibitions and stages; set décor, acrylic, carpentry and metalwork; CNC cutting and forming." }, caps: ["events"] },
  { slug: "dv-advertising", relation: "owned", ar: { name: "dv Advertising Agency", role: "الإنتاج المرئي", desc: "إنتاج الأفلام والتلفزيون، التصوير السينمائي والإخراج، الإعلانات التجارية والأفلام الوثائقية." }, en: { name: "dv Advertising Agency", role: "Film & TV production", desc: "Film and television production, cinematography and directing, commercials and documentaries." }, caps: ["production"] },
  { slug: "wordup", relation: "partner", ar: { name: "WordUp Creative Studio", role: "الإبداع والهوية", desc: "المفاهيم الإبداعية، التوجيه الفني في الحملات الإعلانية، الهوية البصرية والعلامات التجارية." }, en: { name: "WordUp Creative Studio", role: "Creative & identity", desc: "Creative concepts, art direction for advertising campaigns, visual identity and brands." }, caps: ["campaigns", "production"] },
  { slug: "heron", relation: "owned", ar: { name: "Heron", role: "التسويق الرقمي", desc: "التسويق الرقمي وإدارة الإعلانات الممولة، العلاقات العامة، استراتيجية الاتصال وبناء الهوية." }, en: { name: "Heron", role: "Digital marketing", desc: "Digital marketing and paid-media management, public relations, communication strategy and identity building." }, caps: ["campaigns"] },
  { slug: "kees", relation: "owned", ar: { name: "Kees", role: "الطباعة", desc: "حلول الطباعة الرقمية والأوفست، البنرات واللوحات الإرشادية، التغليف والمطبوعات الدعائية." }, en: { name: "Kees", role: "Print", desc: "Digital and offset print, banners and wayfinding signage, packaging and promotional print." }, caps: ["events", "campaigns"] },
  { slug: "think", relation: "partner", ar: { name: "Think", role: "العلامة والتسويق", desc: "بناء هوية العلامة التجارية، الإعلان، التسويق الرقمي والتقليدي، إدارة وسائل التواصل الاجتماعي." }, en: { name: "Think", role: "Brand & marketing", desc: "Brand identity building, advertising, digital and traditional marketing, social media management." }, caps: ["campaigns"] },
];
out("ecosystem.json", {
  ar: { items: eco.map(e => ({ slug: e.slug, relation: e.relation, caps: e.caps, ...e.ar, relationLabel: e.relation === "owned" ? "مملوكة" : "شريك" })) },
  en: { items: eco.map(e => ({ slug: e.slug, relation: e.relation, caps: e.caps, ...e.en, relationLabel: e.relation === "owned" ? "Owned company" : "Partner" })) },
  verification: "profile", source: "p. 7 — labels 'مملوكة' (owned) and 'شريك' (partner) as printed. Ownership structure and logos to be confirmed by PureMinds.",
});

/* ---------------- operational assets (pp. 18–24) ---------------- */
out("assets.json", {
  ar: { studio: { name: "استوديو بيورمايندز", desc: "استوديو إنتاج احترافي متعدد الاستخدامات، صُمم وفق أعلى المعايير التقنية والإبداعية لتقديم تجربة متكاملة للإنتاج الإعلامي، والفعاليات، وصناعة المحتوى، والبث المباشر.", area: "300 م² (20م × 15م)", specs: ["شاشة عرض رقمية متطورة (Video Wall)", "نظام تعليق وممرات سقفية احترافية (Grid System)", "أنظمة صوت احترافية (Professional Audio Systems)", "تجهيزات وتقنيات تفاعلية للفعاليات والمعارض والمؤتمرات"] },
    units: [
      { id: "pure-daily", name: "PURE DAILY", desc: "وحدات متخصصة في إنتاج المحتوى الإعلامي اليومي وصناعة المحتوى الرقمي، تعنى بتوثيق الأحداث والفعاليات بأسلوب إبداعي، وتحويلها إلى فيديوهات احترافية وإنتاج أفلام وثائقية عالية الجودة.", features: ["المونتاج الاحترافي عبر وحدات مونتاج احترافية متعددة", "التصوير الجوي بالدرون", "التغطيات المصورة: فوتوغرافي + فيديو", "التصوير الفوتوغرافي الاحترافي", "الموشن جرافيك ثنائي وثلاثي الأبعاد"] },
      { id: "pure-post", name: "PURE POST", desc: "حلول متكاملة في مرحلة ما بعد الإنتاج، تشمل المونتاج والمعالجة البصرية والصوتية، وتصحيح الألوان، والمؤثرات البصرية المتقدمة، وفق أعلى المعايير العالمية.", features: [] },
      { id: "pure-sound", name: "pure Sound", desc: "استديو تسجيل الصوت", features: [] },
      { id: "pure-color-stage", name: "pure Color Stage", desc: "أعمال المونتاج وتصحيح الألوان", features: [] },
      { id: "pure-score", name: "pure Score", desc: "استديو العزف والتلحين الموسيقي، وعرض الموسيقى التصويرية والمؤثرات السينمائية", features: [] },
      { id: "pure-fx", name: "pure FX", desc: "وحدة المؤثرات والخدع البصرية (D3، VFX، Animation)", features: [] },
      { id: "pure-ai-lab", name: "pure AI Lab", desc: "مختبر الذكاء الاصطناعي الإبداعي", features: [] },
    ] },
  en: { studio: { name: "PureMinds Studio", desc: "A professional multi-purpose production studio, built to high technical and creative standards for media production, events, content creation and live broadcast.", area: "300 m² (20 m × 15 m)", specs: ["Advanced digital display (video wall)", "Professional rigging grid and catwalks", "Professional audio systems", "Interactive technology for events, exhibitions and conferences"] },
    units: [
      { id: "pure-daily", name: "PURE DAILY", desc: "Units dedicated to daily media and digital content — documenting events creatively and turning them into professional films and high-quality documentaries.", features: ["Professional editing across multiple edit suites", "Aerial drone filming", "Photo and video coverage", "Professional photography", "2D and 3D motion graphics"] },
      { id: "pure-post", name: "PURE POST", desc: "End-to-end post-production: editing, picture and sound finishing, colour grading and advanced visual effects to international standards.", features: [] },
      { id: "pure-sound", name: "pure Sound", desc: "Sound recording studio", features: [] },
      { id: "pure-color-stage", name: "pure Color Stage", desc: "Editing and colour grading", features: [] },
      { id: "pure-score", name: "pure Score", desc: "Music performance and composition studio; film score and cinematic effects", features: [] },
      { id: "pure-fx", name: "pure FX", desc: "Visual effects unit (D3, VFX, animation)", features: [] },
      { id: "pure-ai-lab", name: "pure AI Lab", desc: "Creative artificial-intelligence lab", features: [] },
    ] },
  verification: "profile", source: "pp. 18–24. Studio specification photos on pp. 18 & 20 appear to be illustrative/stock and are NOT used on the site until confirmed.",
});

/* ---------------- awards (p. 8) ---------------- */
out("awards.json", {
  ar: { items: [
    { id: "gptw", name: "Great Place To Work — الخليج", detail: "شهادة بيئة عمل مميزة", date: "2026", verification: "conflict" },
    { id: "classification", name: "تصنيف الدرجة الأولى", detail: "BBB+ — وزارة البلديات والإسكان، تقييم فني 94", date: "22/08/2024", verification: "profile" },
    { id: "iso", name: "ISO 9001:2015", detail: "نظام إدارة الجودة لأنشطة الفعاليات والمعارض والإنتاج", date: "03/04/2026", verification: "profile" },
    { id: "local-content", name: "شهادة المحتوى المحلي", detail: "هيئة المحتوى المحلي والمشتريات الحكومية — 55.38%", date: "حتى 31/07/2027", verification: "profile" },
    { id: "kotler", name: "Kotler Awards 2025", detail: "الفائز بجائزة أفضل حملة تواصل (بابا يقول) إعلامي رقمي", date: "2025", verification: "profile" },
  ] },
  en: { items: [
    { id: "gptw", name: "Great Place To Work — GCC", detail: "Workplace certification", date: "2026", verification: "conflict" },
    { id: "classification", name: "First-Grade Classification", detail: "BBB+ — Ministry of Municipalities and Housing; technical score 94", date: "22/08/2024", verification: "profile" },
    { id: "iso", name: "ISO 9001:2015", detail: "Quality management system for events, exhibitions and production", date: "03/04/2026", verification: "profile" },
    { id: "local-content", name: "Local Content Certificate", detail: "Local Content & Government Procurement Authority — 55.38%", date: "Valid to 31/07/2027", verification: "profile" },
    { id: "kotler", name: "Kotler Awards 2025", detail: "Best communication campaign ('Baba Yaqool'), digital media", date: "2025", verification: "profile" },
  ] },
  notes: "GPTW card is titled 'GCC 2024' but dated 2026 and the certificate image reads 2026 — confirm year and exact ranking before publication.",
});

/* ---------------- leaders (pp. 5–6, 95) ---------------- */
out("leaders.json", {
  ar: { items: [
    { id: "alsulaim", name: "عبدالله السليم", title: "رئيس مجلس الإدارة", photo: "/media/leader-alsulaim.webp", bio: null, verification: "conflict" },
    { id: "zaiter", name: "محمد خير زعيتر", title: "الرئيس التنفيذي", photo: "/media/leader-zaiter.webp", bio: null, verification: "profile" },
  ] },
  en: { items: [
    { id: "alsulaim", name: "Abdullah Al-Sulaim", title: "Chairman of the Board", photo: "/media/leader-alsulaim.webp", bio: null, verification: "conflict" },
    { id: "zaiter", name: "Mohammad Khair Zaiter", title: "Chief Executive Officer", photo: "/media/leader-zaiter.webp", bio: null, verification: "profile" },
  ] },
  notes: "Bios in the profile are Lorem Ipsum and are withheld. p. 5 titles Abdullah Al-Sulaim 'Chairman'; p. 95 titles him 'General Manager'. English name spellings need confirmation.",
});

/* ---------------- locations (p. 12 + project captions) ---------------- */
out("locations.json", {
  items: [
    { id: "riyadh", lat: 24.71, lng: 46.68, kind: "base", name: bi("الرياض", "Riyadh"), country: bi("المملكة العربية السعودية", "Saudi Arabia"), projects: ["gosh7", "cityscape-global-2025", "leap-2024", "world-defense-show-2024", "cop16-icesco-pavilion"], verification: "inferred", note: "HQ city inferred from +966 11 numbers; office address not in profile." },
    { id: "taif", lat: 21.27, lng: 40.42, kind: "project", name: bi("الطائف", "Taif"), country: bi("المملكة العربية السعودية", "Saudi Arabia"), projects: ["taif-airport-terminal"], verification: "inferred" },
    { id: "aljouf", lat: 29.97, lng: 40.2, kind: "project", name: bi("الجوف", "Al-Jouf"), country: bi("المملكة العربية السعودية", "Saudi Arabia"), projects: ["aljouf-airport"], verification: "inferred" },
    { id: "kharj", lat: 24.15, lng: 47.31, kind: "project", name: bi("الخرج", "Al-Kharj"), country: bi("المملكة العربية السعودية", "Saudi Arabia"), projects: ["kharj-industrial-forum"], verification: "inferred" },
    { id: "dubai", lat: 25.2, lng: 55.27, kind: "international", name: bi("دبي", "Dubai"), country: bi("الإمارات", "UAE"), projects: [], event: bi("إكسبو 2020 دبي", "Expo 2020 Dubai"), verification: "profile" },
    { id: "osaka", lat: 34.69, lng: 135.5, kind: "international", name: bi("أوساكا", "Osaka"), country: bi("اليابان", "Japan"), projects: ["expo-2025-osaka"], event: bi("إكسبو 2025 أوساكا كانساي", "Expo 2025 Osaka, Kansai"), verification: "profile" },
    { id: "munich", lat: 48.14, lng: 11.58, kind: "international", name: bi("ميونخ", "Munich"), country: bi("ألمانيا", "Germany"), projects: [], event: bi("IFAT ميونخ 2024", "IFAT Munich 2024"), verification: "profile" },
    { id: "hannover", lat: 52.37, lng: 9.73, kind: "international", name: bi("هانوفر", "Hannover"), country: bi("ألمانيا", "Germany"), projects: [], event: bi("هانوفر ميسي", "Hannover Messe"), verification: "conflict", note: "p. 12 lists Hannover Messe; p. 69 photos are captioned as Hannover Messe 'World of Industry' – Istanbul (WIN). Confirm which event(s)." },
    { id: "istanbul", lat: 41.01, lng: 28.98, kind: "international", name: bi("إسطنبول", "Istanbul"), country: bi("تركيا", "Türkiye"), projects: ["win-istanbul-saudi-pavilion"], verification: "caption" },
    { id: "baku", lat: 40.41, lng: 49.87, kind: "international", name: bi("باكو", "Baku"), country: bi("أذربيجان", "Azerbaijan"), projects: ["cop29-saudi-pavilion"], verification: "inferred" },
    { id: "manama", lat: 26.22, lng: 50.58, kind: "international", name: bi("المنامة", "Manama"), country: bi("البحرين", "Bahrain"), projects: ["gcc-power-2024"], verification: "conflict", note: "GCC Power 2024 photos show Gulf Hotel Bahrain, but Bahrain is not among the 10 flags on p. 12." },
    { id: "china", lat: 35.0, lng: 104.0, kind: "country", name: bi("الصين", "China"), country: bi("الصين", "China"), projects: [], verification: "profile", note: "Flag only; no project detail in profile." },
    { id: "oman", lat: 21.5, lng: 57.0, kind: "country", name: bi("سلطنة عمان", "Oman"), country: bi("سلطنة عمان", "Oman"), projects: [], verification: "profile", note: "Flag only." },
    { id: "singapore", lat: 1.35, lng: 103.82, kind: "country", name: bi("سنغافورة", "Singapore"), country: bi("سنغافورة", "Singapore"), projects: [], verification: "profile", note: "Flag only." },
    { id: "switzerland", lat: 46.8, lng: 8.2, kind: "country", name: bi("سويسرا", "Switzerland"), country: bi("سويسرا", "Switzerland"), projects: [], verification: "profile", note: "Flag only." },
    { id: "egypt", lat: 26.8, lng: 30.8, kind: "country", name: bi("مصر", "Egypt"), country: bi("مصر", "Egypt"), projects: [], verification: "profile", note: "Flag only." },
  ],
});

/* ---------------- categories (p. 33) ---------------- */
out("categories.json", { items: [
  { id: "conferences-events", n: "01", name: bi("المؤتمرات والفعاليات", "Conferences & Events") },
  { id: "exhibitions-booths", n: "02", name: bi("المعارض والأجنحة", "Exhibitions & Booths") },
  { id: "strategy-consulting", n: "03", name: bi("الخدمات الاستراتيجية والاستشارية", "Strategic & Consulting Services") },
  { id: "advertising-campaigns", n: "04", name: bi("الحملات الإعلانية", "Advertising Campaigns") },
  { id: "media-centers", n: "05", name: bi("المراكز الإعلامية", "Media Centers") },
  { id: "marketing-designs", n: "06", name: bi("التصاميم التسويقية", "Marketing Designs") },
  { id: "identities", n: "07", name: bi("الهويات البصرية والمواد الإبداعية", "Visual Identities & Creative Materials") },
], notes: "Categories 03–07 are empty placeholders in the profile (pp. 85–94)." });

out("sectors.json", { items: [
  { id: "energy", name: bi("الطاقة والمرافق", "Energy & Utilities") },
  { id: "government", name: bi("القطاع الحكومي", "Government") },
  { id: "aviation", name: bi("الطيران والخدمات اللوجستية", "Aviation & Logistics") },
  { id: "defense", name: bi("الدفاع والأمن", "Defence & Security") },
  { id: "industry", name: bi("الصناعة والبيئة", "Industry & Environment") },
  { id: "education", name: bi("التعليم والشباب", "Education & Youth") },
  { id: "economy", name: bi("الاقتصاد والتمويل", "Economy & Finance") },
  { id: "urban", name: bi("العقار والتطوير الحضري", "Real Estate & Urban") },
  { id: "technology", name: bi("التقنية والابتكار", "Technology & Innovation") },
], notes: "Sector taxonomy is an editorial proposal by the web team — PureMinds to approve." });

/* ---------------- projects ---------------- */
rmSync(new URL("../content/projects/", import.meta.url), { recursive: true, force: true });
mkdirSync(new URL("../content/projects/", import.meta.url), { recursive: true });
const P = (slug, o) => {
  const shared = { slug, category: o.cat, sector: o.sector, year: o.year ?? null, location: o.loc ?? null, cover: `/media/${o.cover}.webp`,
    gallery: (o.pages || []).map(p => `/media/collage/p${p}.webp`), featured: !!o.featured, order: o.order ?? 99, published: true,
    verification: o.v ?? "caption", sourcePages: o.pages, scopeKnown: !!o.scope,
    // Case-study fields are intentionally empty until PureMinds supplies approved content.
    challenge: null, objectives: null, approach: null, methodology: null, outcomes: null, video: null };
  writeFileSync(new URL(`../content/projects/${slug}.json`, import.meta.url), JSON.stringify({
    ar: { ...shared, title: o.ar, client: o.clientAr ?? null, scope: o.scope?.ar ?? [] },
    en: { ...shared, title: o.en, client: o.clientEn ?? null, scope: o.scope?.en ?? [] },
  }, null, 2) + "\n");
};
const EV = "conferences-events", EX = "exhibitions-booths";
P("gosh7", { cat: EV, sector: "government", year: 2025, cover: "gosh7-cover", pages: [35], featured: true, order: 1, v: "profile",
  ar: "المؤتمر الدولي السابع للسلامة والصحة المهنية (GOSH7)", en: "7th International Conference on Occupational Safety & Health (GOSH7)",
  scope: { ar: ["إدارة", "تنفيذ", "تشغيل"], en: ["Management", "Execution", "Operations"] } });
P("expo-2025-osaka", { cat: EX, sector: "government", year: 2025, loc: bi("أوساكا، اليابان", "Osaka, Japan"), cover: "expo-osaka-1", pages: [52, 53], featured: true, order: 2, ar: "إكسبو 2025 أوساكا", en: "Expo 2025 Osaka" });
P("cop29-saudi-pavilion", { cat: EX, sector: "energy", year: 2024, loc: bi("باكو، أذربيجان", "Baku, Azerbaijan"), cover: "cop29", pages: [70, 71], featured: true, order: 3, clientAr: "وزارة الطاقة", clientEn: "Ministry of Energy",
  ar: "جناح المملكة في مؤتمر COP29 — مجال الطاقة المتجددة ومكافحة تغير المناخ", en: "Saudi Pavilion at COP29 — Renewable Energy & Climate Action" });
P("win-istanbul-saudi-pavilion", { cat: EX, sector: "industry", loc: bi("إسطنبول، تركيا", "Istanbul, Türkiye"), cover: "win-hannover", pages: [69], featured: true, order: 4, v: "conflict",
  ar: "مشاركة المملكة في معرض هانوفر ميسي «عالم الصناعة» — إسطنبول", en: "Saudi participation at Hannover Messe 'World of Industry' — Istanbul" });
P("world-defense-show-2024", { cat: EX, sector: "defense", year: 2024, loc: bi("الرياض", "Riyadh"), cover: "wds-2024", pages: [72], featured: true, order: 5, ar: "معرض الدفاع العالمي 2024", en: "World Defense Show 2024" });
P("king-abdulaziz-quality-award", { cat: EV, sector: "government", cover: "kaqa", pages: [41], featured: true, order: 6, ar: "جائزة الملك عبدالعزيز للجودة", en: "King Abdulaziz Quality Award" });
P("cityscape-global-2025", { cat: EV, sector: "urban", year: 2025, loc: bi("الرياض", "Riyadh"), cover: "cityscape-2025", pages: [51], featured: true, order: 7, ar: "سيتي سكيب العالمي 2025", en: "Cityscape Global 2025" });
P("saudi-exim-global-partners-forum", { cat: EV, sector: "economy", cover: "saudi-exim", pages: [46], featured: true, order: 8, ar: "المنتدى العالمي لشركاء بنك التصدير والاستيراد السعودي", en: "Saudi EXIM Bank Global Partners Forum" });
P("taif-airport-terminal", { cat: EV, sector: "aviation", loc: bi("الطائف", "Taif"), cover: "taif-airport", pages: [47, 48], featured: true, order: 9, ar: "حفل تدشين الصالة الإضافية بمطار الطائف الدولي", en: "Inauguration of the Additional Terminal, Taif International Airport" });
P("leap-2024", { cat: EX, sector: "technology", year: 2024, loc: bi("الرياض", "Riyadh"), cover: "leap-2024", pages: [74], featured: true, order: 10, ar: "معرض ليب 2024", en: "LEAP 2024" });
P("aljouf-airport", { cat: EV, sector: "aviation", loc: bi("الجوف", "Al-Jouf"), cover: "aljouf-airport", pages: [40], order: 11, ar: "حفل تدشين مطار الجوف الدولي الجديد", en: "Inauguration of the New Al-Jouf International Airport" });
P("ceo-excellence-award", { cat: EV, sector: "energy", cover: "ceo-award", pages: [36], order: 12, clientAr: "السعودية للطاقة", clientEn: "As captioned: “السعودية للطاقة”",
  ar: "حفل جائزة التميز CEO", en: "CEO Excellence Award Ceremony" });
P("nsmo-2026", { cat: EV, sector: "education", year: 2026, cover: "nsmo-2026", pages: [37, 38], order: 13, ar: "أولمبياد العلوم والرياضيات الوطني (نسمو 2026)", en: "National Science & Mathematics Olympiad (NSMO 2026)" });
P("consumer-protection-model", { cat: EV, sector: "energy", cover: "sera-consumer", pages: [39], order: 14, ar: "حفل إطلاق نموذج حماية المستهلك", en: "Consumer Protection Model Launch" });
P("argpf", { cat: EV, sector: "economy", cover: "argpf", pages: [42], order: 15, ar: "منتدى برامج الضمان العربي والإقليمي", en: "Arab & Regional Guarantee Programs Forum (ARGPF)" });
P("sera-transformation-program", { cat: EV, sector: "energy", cover: "sera-transformation", pages: [43], order: 16, clientAr: "الهيئة السعودية لتنظيم الكهرباء", clientEn: "Saudi Electricity Regulatory Authority",
  ar: "حفل إطلاق برنامج التحول — الهيئة السعودية لتنظيم الكهرباء", en: "Transformation Program Launch — Saudi Electricity Regulatory Authority" });
P("engineering-quality-of-life-forum", { cat: EV, sector: "urban", year: 2024, cover: "engineering-qol", pages: [44], order: 17, ar: "منتدى الهندسة وجودة الحياة 2024", en: "Engineering & Quality of Life Forum 2024" });
P("digital-government-launches", { cat: EV, sector: "government", cover: "dga-launches", pages: [45], order: 18, ar: "حفل إطلاقات الحكومة الرقمية", en: "Digital Government Launches Ceremony" });
P("international-engineering-conference-3", { cat: EV, sector: "urban", cover: "sce-conference", pages: [49], order: 19, ar: "المؤتمر الهندسي الدولي الثالث", en: "3rd International Engineering Conference & Exhibition" });
P("sera-annual-ceremony", { cat: EV, sector: "energy", cover: "sera-annual", pages: [50], order: 20, clientAr: "الهيئة السعودية لتنظيم الكهرباء", clientEn: "Saudi Electricity Regulatory Authority", ar: "الحفل السنوي — الهيئة السعودية لتنظيم الكهرباء", en: "Annual Ceremony — Saudi Electricity Regulatory Authority" });
P("food-loss-waste-results", { cat: EV, sector: "government", cover: "food-loss", pages: [54], order: 21, ar: "حفل إعلان نتائج قياس الفقد والهدر الغذائي الثاني", en: "Second Food Loss & Waste Measurement Results Ceremony" });
P("electrathon-2025", { cat: EV, sector: "energy", year: 2025, cover: "electrathon-2025", pages: [55], order: 22, ar: "إلكتراثون 2025", en: "Electrathon 2025" });
P("kotler-awards", { cat: EV, sector: "economy", cover: "kotler-awards", pages: [56], order: 23, ar: "حفل جوائز كوتلر", en: "Kotler Awards Ceremony" });
P("great-futures-ncc", { cat: EV, sector: "economy", cover: "ncc-great-future", pages: [57], order: 24, clientAr: "المركز الوطني للتنافسية", clientEn: "National Competitiveness Center", ar: "Great Futures | المركز الوطني للتنافسية", en: "Great Futures | National Competitiveness Center" });
P("cop16-icesco-pavilion", { cat: EX, sector: "industry", year: 2024, loc: bi("الرياض", "Riyadh"), cover: "cop16-icesco", pages: [58], order: 25, ar: "مؤتمر الأطراف السادس عشر — جناح الإيسيسكو", en: "UNCCD COP16 — ICESCO Pavilion" });
P("gcc-power-2024", { cat: EV, sector: "energy", year: 2024, loc: bi("البحرين", "Bahrain"), cover: "gcc-power-2024", pages: [59], order: 26, v: "conflict", ar: "مؤتمر كهرباء الخليج GCC Power 2024", en: "GCC Power 2024" });
P("sec-cybersecurity", { cat: EV, sector: "energy", cover: "sec-cyber", pages: [60], order: 27, clientAr: "الشركة السعودية للكهرباء", clientEn: "Saudi Electricity Company", ar: "مؤتمر الأمن السيبراني — الشركة السعودية للكهرباء", en: "Cybersecurity Event — Saudi Electricity Company" });
P("waste-management-investment-forum", { cat: EV, sector: "industry", cover: "mwan-forum", pages: [61], order: 28, clientAr: "المركز الوطني لإدارة النفايات (موان)", clientEn: "National Center for Waste Management (MWAN)", ar: "ملتقى الاستثمار في قطاع إدارة النفايات", en: "Investment Forum in the Waste Management Sector" });
P("special-integrated-logistics-zone", { cat: EV, sector: "aviation", cover: "silz-launch", pages: [62], order: 29, ar: "حفل تدشين المنطقة اللوجستية المتكاملة", en: "Special Integrated Logistics Zone Launch" });
P("gasgi-eid-celebration", { cat: EV, sector: "government", cover: "gasgi-eid", pages: [63], order: 30, clientAr: "الهيئة العامة للمساحة والمعلومات الجيومكانية", clientEn: "General Authority for Survey and Geospatial Information", ar: "حفل معايدة منسوبي الجيومكانية بمناسبة عيد الفطر المبارك", en: "Eid Al-Fitr Staff Celebration — GASGI" });
P("kharj-industrial-forum", { cat: EX, sector: "industry", loc: bi("الخرج", "Al-Kharj"), cover: "kharj-forum", pages: [73], order: 31, ar: "منتدى الخرج الصناعي", en: "Al-Kharj Industrial Forum" });
P("pavilions-selected-builds", { cat: EX, sector: "government", cover: "gaca-matarat", pages: [75, 76, 77, 78, 79, 80, 81, 82, 83, 84], order: 32, v: "caption",
  ar: "أجنحة ومعارض — مجموعة مختارة", en: "Pavilions & Booths — Selected Builds" });

console.log("content seeded");
