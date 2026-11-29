// Real projects shown dynamically, as required by the bootcamp.
const projects = [
  {
    id: "mathab", category: "ai", symbol: "✦",
    titleEn: "Mathab — مَثاب", titleAr: "مَثاب",
    typeEn: "Interactive prototype · Masar Al-Qimma", typeAr: "نموذج تفاعلي · معسكر مسار القمة",
    descriptionEn: "An interactive prototype to organize opportunities, schedules, applications and commitments before deciding to join something new.",
    descriptionAr: "نموذج تفاعلي لتنظيم الفرص والمواعيد وطلبات التقديم والالتزامات قبل اتخاذ قرار الانضمام لفرصة جديدة.",
    longEn: "Mathab is an early concept for an agentic assistant that brings opportunities and commitments together. The submitted demonstration includes a presentation, an interactive journey and a clickable prototype with a dashboard, opportunities, tasks and deadlines. It uses simulated scenarios and illustrative decision rules; it is not a live AI system connected to email accounts.",
    longAr: "مَثاب فكرة أولية لمساعد ذكي يجمع الفرص والالتزامات في مكان واحد. تشمل النسخة المقدمة عرضًا تعريفيًا ورحلة تفاعلية ونموذجًا قابلًا للتجربة فيه لوحة تحكم وفرص ومهام ومواعيد وتسليمات. تعتمد التجربة على سيناريوهات محاكاة وقواعد توضيحية لاتخاذ القرار، وليست نظام ذكاء اصطناعي فعليًا متصلًا بالبريد الإلكتروني.",
    team: false, statusEn: "Status: Interactive concept prototype", statusAr: "الحالة: نموذج أولي تفاعلي",
    demo: "mathab-demo/index.html", demoEn: "Explore Mathab", demoAr: "استعراض مشروع مَثاب"
  },
  {
    id: "phishing", category: "cyber", symbol: "◇",
    titleEn: "Phishing & Social Engineering", titleAr: "التصيد والهندسة الاجتماعية",
    typeEn: "Campus cybersecurity awareness booth", typeAr: "ركن جامعي للتوعية بالأمن السيبراني",
    descriptionEn: "A hands-on awareness booth with educational visuals, a presentation and an interactive game about recognizing deception.",
    descriptionAr: "ركن توعوي يتضمن تصميمات ومواد تثقيفية وعرضًا ولعبة تفاعلية لاكتشاف أساليب الخداع.",
    longEn: "A group activity for the Introduction to Cybersecurity course at Umm Al-Qura University. Visitors explored phishing and social-engineering techniques, examples of deceptive messages and practical safety tips through a visual presentation and an interactive game. The booth also featured a poster and printed stickers.",
    longAr: "ركن جماعي ضمن مقرر مقدمة الأمن السيبراني بجامعة أم القرى، يعرّف الزوار بالتصيد والهندسة الاجتماعية وأساليب الخداع وطرق الحماية. تضمن الركن عرضًا توعويًا ولعبة تفاعلية وبوستر وملصقات مطبوعة.",
    team: true, roleEn: "I created the presentation, interactive game, poster and stickers, and presented the booth to visitors.",
    roleAr: "توليت إعداد العرض التقديمي واللعبة التفاعلية والبوستر والملصقات، وقدمت الركن للزوار ضمن عمل جماعي.",
    statusEn: "Status: Completed campus activity", statusAr: "الحالة: نشاط جامعي منفذ",
    demo: "phishing-showcase/index.html", demoEn: "View awareness exhibit", demoAr: "استعراض أعمال الركن"
  },
  {
    id: "cyberaware", category: "web", symbol: "⌘",
    titleEn: "CyberAware", titleAr: "CyberAware",
    typeEn: "PHP & MySQL · Coursework web application", typeAr: "تطبيق ويب تعليمي · PHP وMySQL",
    descriptionEn: "An integrated local cybersecurity-awareness site featuring registration, login, account pages and awareness comments.",
    descriptionAr: "موقع محلي للتوعية السيبرانية يجمع التسجيل وتسجيل الدخول وصفحات الحساب والتعليقات التوعوية.",
    longEn: "An educational web application integrating HTML, CSS, JavaScript, PHP and MySQL lab exercises. It has awareness tips and a form, account signup and login, user sessions, a personal dashboard and profile, comments stored in a database, and an admin-only user-management page. The coursework implementation includes password hashing, prepared statements, CSRF protection and basic access checks. The main user flows were tried locally in XAMPP; this is not a production security service.",
    longAr: "تطبيق ويب تعليمي يجمع تمارين مختبرات HTML وCSS وJavaScript وPHP وMySQL. يحتوي على صفحة توعية ونموذج تفاعلي، وإنشاء حساب وتسجيل دخول وجلسات، ولوحة حساب وملف شخصي وتعليقات محفوظة في قاعدة البيانات، وصفحة لإدارة المستخدمين بصلاحية المشرف. يتضمن تطبيقًا تعليميًا لتجزئة كلمات المرور والاستعلامات المحضّرة وحماية CSRF والتحقق من الصلاحيات. جُرّبت الوظائف الأساسية محليًا باستخدام XAMPP، وليس خدمة أمنية جاهزة للنشر العام.",
    team: false, statusEn: "Status: Locally tested educational app", statusAr: "الحالة: تطبيق تعليمي جُرّب محليًا"
  }
];
