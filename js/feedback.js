/* RadiEye feedback chat.
   One static file: no server, no key, nothing leaves the page until the person sends it. The
   launcher opens a panel; the panel answers from the Q&A base below, which is written from this
   build. When nothing matches, it composes a report, shows it, and offers to open it as a GitHub
   issue in the person's own browser - there is no mailbox and no address anywhere on the site.

   The issue is opened on the repository's own issue form, so nothing is sent from this page and no
   token exists in the client.
   To add or edit an answer, edit FAQ below: every entry needs q (the question it shows),
   a (the answer), and k (the words that should find it), in Arabic and English. */
(function () {
  "use strict";

  var ISSUE_URL = "https://github.com/mousakarem14-cpu/radieye/issues/new";

  /* ------------------------------------------------------------------ */
  /* The answers. Written from the build, not from what the site might do. */
  /* ------------------------------------------------------------------ */
  var FAQ = [
    {
      id: "enter",
      q: { ar: "إزاي أبدأ وأدخل على المجسم؟", en: "How do I start and get into the model?" },
      a: {
        ar: "شاشة البداية صورة للمجسم نفسه. دوس عليها، أو على أي مكان في الصفحة، تدخل، وبعدين دوس على الصورة مرة تانية والمجسم يفتح بكل أدواته.",
        en: "The start screen is a still of the same model. Tap it, or anywhere on the page, to come in; then tap the figure again and the body opens with its tools."
      },
      k: ["ادخل", "ابدأ", "البدايه", "مش عارف ابدأ", "enter", "start", "begin", "welcome screen", "get in"]
    },
    {
      id: "rotate",
      q: { ar: "إزاي أحرك المجسم وأقرّب؟", en: "How do I move and zoom the body?" },
      a: {
        ar: "اسحب بإصبع واحد تدوّر المجسم، وبإصبعين تقرّب أو تبعد. على الكمبيوتر: بالماوس تسحب للدوران وعجلة الماوس للتقريب.",
        en: "Drag with one finger to turn the body, and pinch with two to zoom. On a computer, drag with the mouse to rotate and use the wheel to zoom."
      },
      k: ["احرك", "حرك المجسم", "لف", "دوران", "زوم", "اقرب", "ابعد", "rotate", "drag", "zoom", "move the body", "spin"]
    },
    {
      id: "mistake",
      q: { ar: "لقيت غلطة أو حاجة مش شغالة، أبلّغ إزاي؟", en: "I found a mistake or something is broken, how do I report it?" },
      a: {
        ar: "اكتبها هنا في الشات بالتفصيل: الجزء اللي فيه المشكلة، والصفحة اللي إنت عليها، وإيه اللي حصل. هيتعمل تقرير فيه كلامك والصفحة والجهاز، ودوس «ابعتها لـRadiEye» وهي توصلنا على البريد. لو حابب رد، سيب بريدك في الخانة الاختيارية.",
        en: "Write it here with the detail: the part involved, the screen you were on, and what happened. A report is put together with your words, the page and the device, and you can send it straight to RadiEye from here. If you want an answer, leave your email in the optional box."
      },
      k: ["غلط", "غلطه", "خطا", "مشكله", "مشكله في", "باج", "عيب", "مش شغال", "مش شغاله", "مش بيعمل", "تصحيح", "wrong", "mistake", "error", "bug", "problem", "not working", "doesn't work", "broken", "report"]
    },
    {
      id: "views",
      q: { ar: "الأوضاع Front وSide وBack معناها إيه؟", en: "What do Front, Side and Back do?" },
      a: {
        ar: "Front وSide وBack بينقلوا الكاميرا للوضع الأمامي والجانبي والخلفي. Reset view، تحت Lite في نفس العمود، بيرجّع الكاميرا للتأطير الافتراضي.",
        en: "Front, Side and Back move the camera to those views. Reset view, under Lite in the same column, returns the camera to the default framing."
      },
      k: ["front", "side", "back", "الاوضاع", "وضع امامي", "الامامي", "الجانبي", "الخلفي", "reset view", "view"]
    },
    {
      id: "tools",
      q: { ar: "الأدوات فين؟", en: "Where are the tools?" },
      a: {
        ar: "زرار Tools آخر الشريط تحت بيفتح ست مجموعات: Anatomy وImaging وRadiation وCases وLearning وProgress. كل واحدة بتفتح لوحة فوق المجسم فيها زرار Back to model. على الديسكتوب نفس المجموعات في الهيدر فوق.",
        en: "The Tools button at the end of the bar opens six groups: Anatomy, Imaging, Radiation, Cases, Learning and Progress. Each opens a panel over the model with a Back to model button. On a desktop the same groups sit in the header."
      },
      k: ["الادوات", "ادوات", "tools", "فين الادوات", "where are the tools", "القائمه", "menu"]
    },
    {
      id: "layers",
      q: { ar: "إزاي أطفي طبقة أو أخليها شفافة؟", en: "How do I hide a layer or fade it?" },
      a: {
        ar: "الشريط تحت فيه Skin وMuscles وBones وOrgans وVessels، وكل واحد بيشغّل أو يطفي طبقته. لو عايز تخفف طبقة بدل ما تطفيها، افتح Tools ← 3D layers وفيه شريحة شفافية لكل طبقة.",
        en: "The bar carries Skin, Muscles, Bones, Organs and Vessels; each turns its layer on or off. To fade a layer instead of hiding it, open Tools → 3D layers, where each layer has an opacity slider."
      },
      k: ["طبقات", "طبقه", "skin", "muscles", "bones", "organs", "vessels", "layer", "hide", "opacity", "اخفي", "اخفاء", "اظهر", "شفاف"]
    },
    {
      id: "xray",
      q: { ar: "زرار X-ray بيعمل إيه؟", en: "What does the X-ray button do?" },
      a: {
        ar: "X-ray بيقدّر سماكة الأنسجة (نموذج Beer-Lambert) وبيعدّي شريط على الجسم يوضح إيه اللي بيحجب الأشعة. ده تقدير على المجسم مش صورة أشعة حقيقية. لو الشريحة الرسومية قديمة، الموقع بيقول إن العرض ده محتاج شريحة أحدث.",
        en: "X-ray estimates tissue thickness with a Beer-Lambert model and sweeps a band across the body to show what would block the beam. It is an estimate on the model, not a real radiograph. On an older graphics chip it says this view needs a newer one."
      },
      k: ["xray", "x-ray", "اشعه", "الكثافه", "radiography", "plain film", "حجب الاشعه"]
    },
    {
      id: "angle",
      q: { ar: "إزاي أقيس زاوية؟", en: "How do I measure an angle?" },
      a: {
        ar: "دوس Angle، وبعدين دوس تلات نقط على المجسم: بداية، ورأس الزاوية، ونهاية. الزاوية بتظهر بالدرجات، وهي مقاسة على المجسم نفسه، فخدها كتقدير.",
        en: "Press Angle, then tap three points on the model: start, the corner, and the end. The angle appears in degrees; it is measured on the model itself, so treat it as an estimate."
      },
      k: ["angle", "زاويه", "اقيس الزاويه", "degrees", "measure angle"]
    },
    {
      id: "lite",
      q: { ar: "زرار Lite بيعمل إيه؟", en: "What does Lite do?" },
      a: {
        ar: "Lite بيقلل دقة الرسم لـ1x ويطفي الظلال، فبيبقى أسرع على الموبايل من غير ما شكل الجسم يتغير. نفس الزرار بيرجّعه.",
        en: "Lite drops the render resolution to 1x and turns off shadows, which makes it smoother on a phone without changing the body. The same button turns it back."
      },
      k: ["lite", "quality", "جوده", "دقه", "خفيف"]
    },
    {
      id: "imaging",
      q: { ar: "Imaging بيعرض إيه؟", en: "What does Imaging show?" },
      a: {
        ar: "Imaging بيعرض الجزء المختار بثلاث معالجات: X-ray للعظم والهوا، CT للعظم بقوة، MRI للأنسجة اللينة. وفيه Cut a plane بيقطع مستوى في الجزء تشوف عنده المقطع. دي معالجات لسطح المجسم مش شرائح فوكسل، واللوحة بتقول ده بنفسها.",
        en: "Imaging shows the selected part three ways: X-ray weighted for bone and air, CT weighted hard for bone, and MRI weighted for soft tissue. Cut a plane takes a section through the part at a depth you choose. These are weightings of the model's surface, not voxel slices, and the panel says so."
      },
      k: ["imaging", "ct", "mri", "modality", "تصوير", "مقطع", "cut a plane", "slice", "شرائح"]
    },
    {
      id: "dicom",
      q: { ar: "أفتح ملف DICOM إزاي؟", en: "How do I open a DICOM file?" },
      a: {
        ar: "Tools ← DICOM viewer: اختار ملف .dcm من جهازك، وهو بيتقرأ جوه المتصفح، مفيش حاجة بتترفع ولا بتخرج من الجهاز. الملفات متعددة الإطارات بتتقلب بشرائح، وفيه لينك للعارض المحلي الكامل.",
        en: "Tools → DICOM viewer: pick a .dcm file from your device and it is read inside the browser; nothing is uploaded and no file leaves the device. Multi-frame files step with a slider, and there is a link to the full local viewer."
      },
      k: ["dicom", "dcm", "سكان", "اشعه مقطعيه", "open a scan", "ملف طبي"]
    },
    {
      id: "articles",
      q: { ar: "المقالات فين؟", en: "Where are the articles?" },
      a: {
        ar: "المقالات في Learning ← Articles، أو من كارت Articles على الشاشة الرئيسية. الكارت بيوريك العنوان والمادة والمدة، واسم الكاتب بيظهر لما تفتح المقال.",
        en: "Articles are under Learning → Articles, or from the Articles card on the home screen. A card shows the title, subject and length; the author's name shows when you open the article."
      },
      k: ["مقالات", "مقال", "articles", "article", "قرايه"]
    },
    {
      id: "cases",
      q: { ar: "الحالات السريرية فين؟", en: "Where are the clinical cases?" },
      a: {
        ar: "Cases ← Cases فيها الحالات المكتوبة، وSpotter بيديك حالة تختار فيها الجزء المصاب على المجسم.",
        en: "Cases → Cases holds the written cases, and Spotter gives you a finding to pick out on the model."
      },
      k: ["cases", "clinical cases", "حاله", "حالات", "spotter", "سبوتر"]
    },
    {
      id: "quiz",
      q: { ar: "فيه أسئلة أتدرب عليها؟", en: "Is there a quiz?" },
      a: {
        ar: "Learning ← Quiz: أسئلة، ولما تختار الجواب بيشرح نفسه. النتيجة بتتحسب في التاب ده بس.",
        en: "Learning → Quiz: questions, and once you pick an answer it explains itself. The score is counted in this tab only."
      },
      k: ["quiz", "كويز", "امتحان", "اسئله", "questions", "test"]
    },
    {
      id: "progress",
      q: { ar: "فيه حساب أو تسجيل دخول؟", en: "Is there an account or a sign-in?" },
      a: {
        ar: "لأ، مفيش تسجيل ولا حساب. Progress بيعرض اللي عملته في الجلسة دي على الجهاز ده، ومفيش حاجة بتتخزن على سيرفر ومفيش حاجة بتتبعت.",
        en: "No. There is no sign-in and no account. Progress shows what you worked through in this session on this device, nothing is stored on a server and nothing is sent."
      },
      k: ["progress", "حساب", "تسجيل", "login", "sign in", "account", "بياناتي", "تقدمي"]
    },
    {
      id: "search",
      q: { ar: "إزاي أدوّر على جزء أو موضوع؟", en: "How do I search?" },
      a: {
        ar: "زرار Search بيفتح خانة بتدوّر في أجزاء الجسم وفي محتوى الموقع (مقالات وحالات ومواضيع) في نفس الوقت، وبتتعامل مع العربي والاختصارات.",
        en: "The Search button opens one box that searches body parts and the site's content (articles, cases, topics) at once, and it handles Arabic spelling and abbreviations."
      },
      k: ["search", "بحث", "ابحث", "دور على", "search box"]
    },
    {
      id: "theme",
      q: { ar: "إزاي أغير الوضع الليلي؟", en: "How do I switch day and night?" },
      a: {
        ar: "زرار Night/Day في الهيدر بيقلب بين الوضع الليلي والنهاري، والاختيار بيفضل محفوظ في المتصفح.",
        en: "The Night/Day button in the header switches between the dark and light theme, and the choice stays in the browser."
      },
      k: ["night", "day", "ليلي", "نهاري", "دارك", "theme", "الوان", "مظهر"]
    },
    {
      id: "language",
      q: { ar: "إزاي أخلي الموقع عربي؟", en: "How do I switch to Arabic?" },
      a: {
        ar: "زرار EN/AR في الهيدر بيقلب الواجهة بين الإنجليزي والعربي، والاتجاه بيتقلب معاها. الترجمة بتغطي الواجهة والأدوات، وفيه تسميات لسه بتترجم.",
        en: "The EN/AR button in the header switches the interface between English and Arabic, and the direction flips with it. The translation covers the interface and the tools; a few labels are still being translated."
      },
      k: ["عربي", "انجليزي", "لغه", "language", "arabic", "english", "rtl", "ترجمه"]
    },
    {
      id: "track",
      q: { ar: "المسار (Track) بيعمل إيه؟", en: "What does the track chip do?" },
      a: {
        ar: "الزرار اللي جنب البحث (مكتوب عليه Explore all أو اسم المسار) بيفتح اختيار المسار: Explore all وMedical students وRadiography وRadiology وPhysiotherapy. المسار بيحدد الأدوات والمحتوى اللي تظهر، وتقدر تغيّره في أي وقت من نفس الزرار.",
        en: "The chip beside Search (it reads Explore all, or your track's name) opens the track choice: Explore all, Medical students, Radiography, Radiology and Physiotherapy. The track decides which tools and content appear, and you can change it any time from the same chip."
      },
      k: ["track", "مسار", "المسار", "explore all", "تخصص", "medical students"]
    },
    {
      id: "slow",
      q: { ar: "الموقع بطيء على الموبايل، أعمل إيه؟", en: "The site is slow on my phone, what can I do?" },
      a: {
        ar: "أول مرة تفتح المجسم بينزل حوالي 5 ميجا من ملفات المجسم، مرة واحدة بس. بعد كده شغّل Lite، واقفل التابات التانية، وقلل عدد الطبقات الظاهرة. لو لسه بطيء، ابعت تقرير وفيه نوع الموبايل.",
        en: "The first time you open the body it downloads about 5 MB of model files, once. After that, turn Lite on, close other tabs, and show fewer layers. If it is still slow, send a report with the phone model."
      },
      k: ["بطيء", "بطيئ", "بطئ", "لاج", "بيهنج", "بيسخن", "تقيل", "slow", "lag", "stutter", "hot", "heating", "freeze", "fps"]
    },
    {
      id: "nomodel",
      q: { ar: "المجسم مش بيظهر", en: "The body does not appear" },
      a: {
        ar: "استنى شوية، أول تحميل بياخد وقت. اتأكد إن الشبكة شغالة، وبعدين اقفل الصفحة وافتحها تاني. لو ظهرت رسالة إن المجسم مش قادر يحمّل، ابعت تقرير وفيه الجهاز اللي عليه المشكلة.",
        en: "Give it a moment: the first load takes time. Check the connection, then close and reopen the page. If it says the 3D body could not load, send a report with the device you are on."
      },
      k: ["مش بيظهر", "مش ظاهر", "فاضي", "مش بيفتح", "مش بيحمل", "blank", "not loading", "does not appear", "black screen", "empty"]
    },
    {
      id: "offline",
      q: { ar: "الموقع بيفتح من غير نت؟", en: "Does it work offline?" },
      a: {
        ar: "الموقع بيسجل نفسه كتطبيق ويب، فبعد أول زيارة الصفحة وأصولها بتتخزن وتفتح من غير شبكة. المجسم والصور بيتم تحميلهم أول مرة تفتحهم، وبيبقوا بعد كده.",
        en: "The site registers as a web app, so after the first visit the page and its assets are cached and open without a connection. The body and the images come the first time you open them and stay after that."
      },
      k: ["offline", "اوفلاين", "من غير نت", "بدون انترنت", "انترنت", "install", "تطبيق", "نزله"]
    },
    {
      id: "rights",
      q: { ar: "الحقوق والمصادر فين؟", en: "Where are the rights and sources?" },
      a: {
        ar: "صفحة الحقوق والمصادر هي rights.html، ومتاحة من فوتر الموقع ومن قائمة الحقوق. فيها تراخيص المجسم (BodyParts3D بترخيص CC BY 4.0، MakeHuman، Open Anatomy) وكل صورة بترخيصها.",
        en: "The rights and sources page is rights.html, linked from the site footer and the credits list. It carries the model's licences (BodyParts3D, CC BY 4.0; MakeHuman; Open Anatomy) and each image's own licence."
      },
      k: ["حقوق", "ترخيص", "تراخيص", "مصادر", "rights", "licence", "license", "sources", "attribution", "مصدر الصور"]
    },
    {
      id: "who",
      q: { ar: "مين المسؤول عن المحتوى؟", en: "Who is responsible for the content?" },
      a: {
        ar: "المحتوى منشور باسم RadiEye، والمراجعة الطبية لسه مش موقعة، والموقع بيقول ده على صفحة الحقوق. أي شكوى أو اقتراح بيوصلنا من الشات ده، ومنه تقدر تفتحه كمسألة على صفحة المشروع.",
        en: "The content is published under RadiEye. The medical review is not signed off yet, and the site says so on the rights page. A complaint or suggestion reaches us from this chat, and from there you can open it as an issue on the project page."
      },
      k: ["مين المسؤول", "المسؤول عن", "من المسؤول", "responsible", "who runs", "medical review", "مراجعه طبيه", "contact", "ايميل", "email"]
    },
    {
      id: "sex",
      q: { ar: "إزاي أغير بين الجسم الذكر والأنثى؟", en: "How do I switch the male and female body?" },
      a: {
        ar: "Anatomy ← Switch male and female بيعيد تحميل المجسم كجسم تاني. الاختيار في عنوان الصفحة، فأي لينك بيفتح بالجسم اللي اتعمل عليه.",
        en: "Anatomy → Switch male and female reloads the body as the other sex. The choice lives in the page address, so a link opens with whichever body it was made on."
      },
      k: ["male", "female", "ذكر", "انثى", "جسم تاني", "switch male"]
    },
    {
      id: "teeth",
      q: { ar: "الأسنان فين؟", en: "Where are the teeth?" },
      a: {
        ar: "Anatomy ← Teeth فيه الأسنان بترقيمها وأسمائها.",
        en: "Anatomy → Teeth has the teeth with their numbering and names."
      },
      k: ["teeth", "اسنان", "ضرس", "dental", "ترقيم الاسنان"]
    },
    {
      id: "muscle",
      q: { ar: "فيه أطلس للعضلات؟", en: "Is there a muscle atlas?" },
      a: {
        ar: "Anatomy ← Muscle atlas بيعرض العضلات بالمنطقة والحركة.",
        en: "Anatomy → Muscle atlas lists muscles by region and action."
      },
      k: ["muscle atlas", "عضلات", "عضله", "اطلس العضلات", "muscles list"]
    },
    {
      id: "measure",
      q: { ar: "فيه أداة قياس على المجسم؟", en: "Can I measure on the model?" },
      a: {
        ar: "Imaging ← Measurements بيقيس على المجسم، وAngle بيقيس الزوايا.",
        en: "Imaging → Measurements measures on the model, and Angle measures angles."
      },
      k: ["measure", "measurements", "قياس", "مسطره", "اقيس المسافه"]
    },
    {
      id: "radiation",
      q: { ar: "الجرعة الإشعاعية موجودة؟", en: "Is radiation dose covered?" },
      a: {
        ar: "Radiation ← Dose per study بيعرض الجرعة لكل فحص، وفيه محاكي kVp وmAs.",
        en: "Radiation → Dose per study gives the dose for each study, with a kVp and mAs simulator."
      },
      k: ["dose", "جرعه", "جرعة", "kvp", "mas", "radiation", "اشعاع", "الجرعه الشعاعيه"]
    },
    {
      id: "poses",
      q: { ar: "إزاي أحرك المفاصل؟", en: "How do I move the joints?" },
      a: {
        ar: "Physiotherapy ← Movement، ومكتوب في القائمة Poses and movement: بيحرك المفاصل داخل المدى الطبيعي بشرائح.",
        en: "Physiotherapy → Movement, listed as Poses and movement: it moves the joints through their normal range with sliders."
      },
      k: ["poses", "movement", "حركه المفاصل", "مفاصل", "joints", "physio", "مدي حركه"]
    },
  ];

  var UI = {
    en: {
      launch: "Help",
      title: "RadiEye help",
      back: "\u2190 Back to the model",
      ph: "Ask about a tool, a view, or a problem\u2026",
      send: "Send",
      common: "Common questions",
      didHelp: "Did that answer it?",
      yes: "Yes, that's it",
      no: "No, still a problem",
      thanks: "Good. Ask again any time.",
      noAnswer: "I don't have this one in the site's help. Send it to RadiEye with the details of what you were doing?",
      sendReport: "Send to RadiEye",
      askOther: "Ask it another way",
      askOtherHint: "Try different words, or pick one of the questions below.",
      reportIntro: "This is the report. Check it, then open it as a GitHub issue or copy it.",
      openIssue: "Open it as a GitHub issue",
      copy: "Copy the report",
      copied: "Copied. Paste it into any mail.",
      reportNote: "There is no server here and no mailbox: the issue opens on the project page in your own browser, and nothing is stored on the site.",
      directReport: "Problem rather than a question? Send a report",
      greeting: "I answer from the site's own help: tools, layers, views, how it runs on a phone, the rights page. If I can't answer, your message goes to RadiEye.",
      close: "Close",
      failed: "The report could not be built. Try again.",
      sendNow: "Send it to RadiEye",
      sending: "Sending\u2026",
      sent: "Sent. Thank you \u2014 it reached RadiEye.",
      sendFailed: "It did not send. Check the connection and try again, or copy it and send it from your own mail.",
      contactLabel: "Your email, only if you want an answer (optional)",
      privacy: "Your message, the page you were on and your device go to RadiEye, and nothing else is kept.",
      writeFirst: "Type the problem in the box first, then send it."
    },
    ar: {
      launch: "مساعدة",
      title: "مساعدة RadiEye",
      back: "← رجوع للمجسم",
      ph: "اسأل عن أداة أو عرض أو اكتب مشكلة…",
      send: "ابعت",
      common: "أسئلة متكررة",
      didHelp: "ده جاوب سؤالك؟",
      yes: "أيوه",
      no: "لأ، لسه عندي مشكلة",
      thanks: "تمام. لو ظهرت حاجة تانية اسأل في أي وقت.",
      noAnswer: "مفيش عندي إجابة للسؤال ده في مساعدة الموقع. أبعته لـRadiEye مع تفاصيل اللي كنت بتعمله؟",
      sendReport: "ابعت لـRadiEye",
      askOther: "أسأل بطريقة تانية",
      askOtherHint: "اكتب سؤالك بكلمات تانية، أو اختار من الأسئلة تحت.",
      reportIntro: "ده التقرير اللي هيتبعت. راجعه، بعدين افتحه في تطبيق الإيميل أو انسخه.",
      openIssue: "افتحه كمسألة على GitHub",
      copy: "انسخ التقرير",
      copied: "اتنسخ. الصقه في أي بريد.",
      reportNote: "مفيش سيرفر: التقرير بيخرج من بريدك إنت، ومفيش حاجة بتتسجل على الموقع.",
      directReport: "عندك مشكلة مش سؤال؟ ابعت تقرير",
      greeting: "بجاوب من مساعدة الموقع نفسها: الأدوات والطبقات والأوضاع، الأداء على الموبايل، وصفحة الحقوق. لو ملقيتش إجابة، رسالتك بتوصل لـRadiEye.",
      close: "إغلاق",
      failed: "حصلت مشكلة في بناء التقرير. جرّب تاني.",
      sendNow: "ابعتها لـRadiEye",
      sending: "بتبعت…",
      sent: "وصلت. شكرًا، التقرير وصل لـRadiEye",
      sendFailed: "مابعتتش. اتأكد من النت وجرّب تاني، أو انسخ التقرير وابعته من بريدك.",
      contactLabel: "بريدك، بس لو عايز رد (اختياري)",
      privacy: "كلامك والصفحة اللي كنت عليها وجهازك بيروحوا لـRadiEye ومفيش حاجة تانية بتتسجل.",
      writeFirst: "اكتب المشكلة في الخانة الأول، وبعدين ابعتها."
    }
  };

  /* The four questions the panel offers when it opens, per language. */
  var PICKS = {
    en: ["Move the body", "Where are the tools", "Slow on my phone", "Who is responsible"],
    ar: ["أحرك المجسم", "الأدوات فين", "بطيء على الموبايل", "مين المسؤول"]
  };

  /* ------------------------------------------------------------------ */
  /* state                                                              */
  /* ------------------------------------------------------------------ */
  var lang = "en";
  var log = [];
  var actions = [];
  var seq = 0;
  var root, launcher, panel, logEl, form, input, sendBtn, reportShown = null;

  function curLang() {
    return document.documentElement.lang === "ar" ? "ar" : "en";
  }
  function t(key) {
    var L = UI[curLang()] || UI.en;
    return L[key] || UI.en[key] || key;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ------------------------------------------------------------------ */
  /* matching: Arabic is normalised first, so spelling of hamza, ta     */
  /* marbuta and the harakat does not decide whether a question is met. */
  /* ------------------------------------------------------------------ */
  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u064b-\u0652\u0670\u0640]/g, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
      .replace(/\u0649/g, "\u064a")
      .replace(/\u0624/g, "\u0648")
      .replace(/\u0626/g, "\u064a")
      .replace(/\u0629/g, "\u0647")
      .replace(/[^\p{L}\p{N}\s]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function match(query) {
    var q = norm(query);
    if (q.length < 2) return null;
    var best = null, bestScore = 0;
    for (var i = 0; i < FAQ.length; i++) {
      var f = FAQ[i], score = 0;
      for (var j = 0; j < f.k.length; j++) {
        var k = norm(f.k[j]);
        if (k.length < 4) continue;
        if (q.indexOf(k) < 0) continue;
        score += (k.indexOf(" ") >= 0 ? 2 : 1) + Math.min(1, k.length / 16);
      }
      if (score > bestScore) { bestScore = score; best = f; }
    }
    return bestScore >= 1 ? best : null;
  }

  /* ------------------------------------------------------------------ */
  /* what the person was doing, for the report                          */
  /* ------------------------------------------------------------------ */
  function siteState() {
    var s = {
      screen: "anatomy", tool: "", part: "", layers: "", toggles: [],
      lang: curLang(), theme: document.documentElement.classList.contains("day") ? "day" : "night",
      track: document.documentElement.getAttribute("data-track") || "",
      w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1,
      build: window.RADIEYE_BUILD || "", url: location.pathname + location.search,
      ua: navigator.userAgent, at: new Date().toISOString()
    };
    var b = document.body.classList;
    if (b.contains("w")) s.screen = "welcome";
    else if (b.contains("h")) s.screen = "home";
    if (b.contains("tool")) {
      var d = document.getElementById("dtitle");
      if (d && d.textContent) s.tool = d.textContent;
    }
    var A = window.RadiEye3D;
    if (A) {
      try {
        var sel = A.selected && A.selected();
        if (sel && sel.label) s.part = sel.label;
        var ly = A.layers && A.layers();
        if (ly) s.layers = Object.keys(ly).map(function (k) { return k + " " + (+ly[k]).toFixed(2); }).join(", ");
      } catch (e) {}
    }
    ["sweep", "angle", "perf"].forEach(function (id) {
      var e = document.getElementById(id);
      if (e && e.getAttribute("aria-pressed") === "true") s.toggles.push(id);
    });
    return s;
  }

  function transcript(limit) {
    var out = [];
    for (var i = 0; i < log.length; i++) {
      var m = log[i];
      if (m.kind === "report") continue;
      var who = m.who === "me" ? "them" : "help";
      out.push(who + ": " + String(m.text()).replace(/\s+/g, " "));
    }
    var txt = out.join("\n");
    if (limit && txt.length > limit) txt = "\u2026" + txt.slice(txt.length - limit);
    return txt;
  }

  function buildReport(userText) {
    var s = siteState();
    var last = userText || "";
    var body = [
      "RadiEye feedback",
      "Sent from the site on " + s.at,
      "",
      "What they wrote:",
      last,
      "",
      "Conversation (most recent last):",
      transcript(1400),
      "",
      "Where they were:",
      "screen: " + s.screen,
      "tool panel: " + (s.tool || "none"),
      "selected part: " + (s.part || "none"),
      "layers: " + (s.layers || "n/a"),
      "view toggles on: " + (s.toggles.length ? s.toggles.join(", ") : "none"),
      "language: " + s.lang,
      "theme: " + s.theme,
      "track: " + (s.track || "not chosen"),
      "",
      "Device:",
      s.w + " x " + s.h + " @" + s.dpr,
      s.ua,
      "build " + (s.build || "unknown"),
      "url " + s.url
    ].join("\n");
    var subject = "RadiEye feedback: " + (last || "a problem on the site").replace(/\s+/g, " ").slice(0, 70);
    var issue = ISSUE_URL + "?labels=feedback&title=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    return { body: body, subject: subject, issue: issue, fields: s, words: last };
  }

  /* ------------------------------------------------------------------ */
  /* the conversation                                                   */
  /* ------------------------------------------------------------------ */
  function say(who, text, extra) {
    var m = { id: ++seq, who: who, text: text, kind: "text", actions: [] };
    if (extra) for (var k in extra) m[k] = extra[k];
    log.push(m);
    return m;
  }

  function pushAnswer(f) {
    say("bot", function () { return f.a[curLang()] || f.a.en; }, { kind: "answer", faq: f.id });
    var m = say("bot", function () { return t("didHelp"); }, { kind: "ask" });
    m.actions = [
      { label: function () { return t("yes"); }, run: function () { answerYes(m); } },
      { label: function () { return t("no"); }, run: function () { answerNo(); } }
    ];
    render();
  }

  function answerYes(m) {
    m.actions = [];
    say("bot", function () { return t("thanks"); });
    render();
  }

  function answerNo() {
    var last = "";
    for (var i = log.length - 1; i >= 0; i--) {
      if (log[i].who === "me") { last = String(log[i].text()); break; }
    }
    offerReport(last);
  }

  function offerReport(userText) {
    var m = say("bot", function () { return t("noAnswer"); }, { kind: "offer" });
    m.actions = [
      { label: function () { return t("sendReport"); }, primary: true, run: function () { showReport(userText); } },
      { label: function () { return t("askOther"); }, run: askOther }
    ];
    render();
  }

  function askOther() {
    var m = say("bot", function () { return t("askOtherHint"); }, { picks: true });
    m.actions = pickActions();
    render();
    if (input) input.focus();
  }

  /* the questions the panel offers: chips on the greeting, and again when a question misses */
  function pickActions() {
    return (PICKS[curLang()] || PICKS.en).map(function (q) {
      return { label: function () { return q; }, run: function () { send(q); } };
    });
  }

  function greet() {
    var m = say("bot", function () { return t("greeting"); }, { picks: true });
    m.actions = pickActions();
    render();
  }

  function showReport(userText) {
    var r;
    try { r = buildReport(userText); } catch (e) {
      say("bot", function () { return t("failed"); });
      render();
      return;
    }
    var m = say("bot", function () { return t("reportIntro"); }, { kind: "report", report: r });
    m.actions = api()
      ? [
          { label: function () { return t("sendNow"); }, primary: true, run: function () { sendReport(m, r); } },
          { label: function () { return t("copy"); }, run: function () { copyReport(r.body); } }
        ]
      : [
          { label: function () { return t("openIssue"); }, primary: true, href: r.issue },
          { label: function () { return t("copy"); }, run: function () { copyReport(r.body); } }
        ];
    render();
    reportShown = r;
  }

  /* The one place a report leaves the page. The address it goes to is held by the
     server-side function, never here: this file only knows the endpoint and the
     project's public key. */
  function api() {
    var b = window.RadiEyeBackend;
    return b && b.ready && b.ready() ? b : null;
  }

  function sendReport(m, r) {
    var B = api();
    if (!B) return;
    var s = r.fields || {};
    m.actions = [];
    m.pending = true;
    var note = say("bot", function () { return t("sending"); }, { kind: "status" });
    render();
    B.submit({
      body: r.body,
      subject: r.subject,
      screen: s.screen, tool: s.tool, part: s.part, layers: s.layers,
      lang: s.lang, theme: s.theme, device: (s.w || "") + "x" + (s.h || "") + " " + (s.ua || ""),
      build: s.build, page_url: s.url, contact: r.contact || ""
    }).then(function (res) {
      note.kind = "status";
      if (res && res.ok) {
        note.text = function () { return t("sent"); };
        m.sent = true;
        m.actions = [{ label: function () { return t("copy"); }, run: function () { copyReport(r.body); } }];
      } else {
        note.text = function () { return t("sendFailed"); };
        m.actions = [
          { label: function () { return t("sendNow"); }, primary: true, run: function () { sendReport(m, r); } },
          { label: function () { return t("copy"); }, run: function () { copyReport(r.body); } }
        ];
      }
      m.pending = false;
      render();
    });
  }

  function copyReport(text) {
    var done = function () { say("bot", function () { return t("copied"); }); render(); };
    var fallback = function () {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      } catch (e) {
        say("bot", function () { return t("failed"); });
        render();
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  function send(text) {
    var v = String(text || "").trim();
    if (!v) return;
    for (var i = 0; i < log.length; i++) if (log[i].picks) log[i].actions = [];
    say("me", function () { return v; });
    render();
    var f = match(v);
    if (f) pushAnswer(f);
    else offerReport(v);
  }

  /* ------------------------------------------------------------------ */
  /* rendering                                                          */
  /* ------------------------------------------------------------------ */
  function render() {
    if (!logEl) return;
    logEl.innerHTML = "";
    actions = [];
    for (var i = 0; i < log.length; i++) {
      var m = log[i];
      var row = el("div", "fbrow " + (m.who === "me" ? "me" : "bot"));
      var bub = el("div", "fbb");
      bub.appendChild(document.createTextNode(String(m.text())));
      if (m.kind === "report" && m.report) bub.appendChild(reportBlock(m.report));
      if (m.actions && m.actions.length) bub.appendChild(actionRow(m.actions));
      row.appendChild(bub);
      logEl.appendChild(row);
    }
    /* the greeting is the first thing a person sees: show it from its own top, not
       scrolled to its last line, which cut the starter questions on a short phone */
    logEl.scrollTop = log.length <= 1 ? 0 : logEl.scrollHeight;
  }

  function actionRow(list) {
    var wrap = el("div", "fbacts");
    list.forEach(function (a) {
      var node;
      if (a.href) {
        node = document.createElement("a");
        node.href = a.href;
        node.setAttribute("role", "button");
        node.style.cssText = "display:inline-flex;align-items:center;text-decoration:none;border-radius:9px;min-height:32px;padding:0 12px;border:1px solid var(--fb-line);font-size:11.5px";
        if (a.primary) { node.setAttribute("data-primary", ""); node.style.background = "var(--fb-acc)"; node.style.borderColor = "var(--fb-acc)"; node.style.color = "var(--bg,#0b1016)"; node.style.fontWeight = "600"; }
      } else {
        node = el("button", "", a.label());
        node.type = "button";
        if (a.primary) node.setAttribute("data-primary", "");
      }
      node.textContent = a.label();
      if (a.run) {
        var idx = actions.length;
        actions.push(a.run);
        node.onclick = function () { actions[idx](); };
      }
      wrap.appendChild(node);
    });
    return wrap;
  }

  function reportBlock(r) {
    var wrap = el("div", "fbrep");
    var pre = el("pre", "", r.body);
    pre.setAttribute("dir", "ltr");
    wrap.appendChild(pre);
    if (api()) {
      /* optional, and only for a reply: the report itself carries no name */
      var box = el("input", "fbcontact");
      box.type = "email";
      box.autocomplete = "email";
      box.placeholder = t("contactLabel");
      box.setAttribute("aria-label", t("contactLabel"));
      box.style.cssText = "display:block;box-sizing:border-box;width:100%;max-width:100%;margin:6px 0 0;padding:7px 10px;border-radius:8px;border:1px solid var(--fb-line);background:transparent;color:inherit;font:inherit;font-size:11.5px";
      box.value = r.contact || "";
      box.oninput = function () { r.contact = box.value; };
      wrap.appendChild(box);
      wrap.appendChild(el("p", "fbnote", t("privacy")));
    } else {
      wrap.appendChild(el("p", "fbnote", t("reportNote")));
    }
    return wrap;
  }


  /* ------------------------------------------------------------------ */
  /* open / close, and the model reframe                                */
  /* ------------------------------------------------------------------ */
  function modelBox() {
    var d = window.__dbg;
    if (!d || !d.meshes || !d.cam) return null;
    var cam = d.cam();
    if (!cam || !cam.projectionMatrix || !cam.matrixWorldInverse) return null;
    var meshes = d.meshes(), m = cam.projectionMatrix.elements, w = cam.matrixWorldInverse.elements;
    var minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, any = false;
    for (var i = 0; i < meshes.length; i++) {
      var o = meshes[i];
      if (!o.visible || !o.geometry) continue;
      var g = o.geometry;
      if (!g.boundingBox) { try { g.computeBoundingBox(); } catch (e) { continue; } }
      var bb = g.boundingBox;
      if (!bb) continue;
      var mw = o.matrixWorld.elements;
      for (var k = 0; k < 8; k++) {
        var x = (k & 1) ? bb.max.x : bb.min.x, y = (k & 2) ? bb.max.y : bb.min.y, z = (k & 4) ? bb.max.z : bb.min.z;
        var wx = mw[0] * x + mw[4] * y + mw[8] * z + mw[12];
        var wy = mw[1] * x + mw[5] * y + mw[9] * z + mw[13];
        var wz = mw[2] * x + mw[6] * y + mw[10] * z + mw[14];
        var vx = w[0] * wx + w[4] * wy + w[8] * wz + w[12];
        var vy = w[1] * wx + w[5] * wy + w[9] * wz + w[13];
        var vz = w[2] * wx + w[6] * wy + w[10] * wz + w[14];
        var cx = m[0] * vx + m[4] * vy + m[8] * vz + m[12];
        var cy = m[1] * vx + m[5] * vy + m[9] * vz + m[13];
        var cw = m[3] * vx + m[7] * vy + m[11] * vz + m[15];
        if (cw <= 0.0001) continue;
        var sx = (cx / cw * 0.5 + 0.5) * window.innerWidth;
        var sy = (-cy / cw * 0.5 + 0.5) * window.innerHeight;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
        any = true;
      }
    }
    return any ? { x0: minX, y0: minY, x1: maxX, y1: maxY } : null;
  }

  /* The panel takes a strip of the screen, so the model is scaled and moved into what is left
     rather than sitting behind it. Measured from the camera, not guessed. */
  function reframe() {
    var cv = document.querySelector("canvas");
    if (!cv || !panel || panel.hidden) return;
    if (window.innerWidth < 340) return;
    var p = panel.getBoundingClientRect();
    var head = document.querySelector("header");
    var hb = head && head.getBoundingClientRect().height ? head.getBoundingClientRect().bottom : 82;
    var vw = window.innerWidth, vh = window.innerHeight;

    /* the view column on a phone runs down the end edge; the panel stops under it rather than
       sit on it, and gives up its own extras when that leaves it short */
    var wide = window.matchMedia("(min-width: 900px)").matches;
    var rail = document.getElementById("tools");
    if (!wide && rail) {
      var rr = rail.getBoundingClientRect();
      var vertical = rr.width > 0 && rr.width < 140 && rr.height > 120 && rr.top < vh * 0.5;
      var bottom = p.bottom;
      var want = vertical ? rr.bottom + 12 : hb + 8;
      var room = Math.max(180, Math.round(bottom - want));
      var cap = Math.round(Math.min(room, vh * 0.52));
      if (panel.style.maxHeight !== cap + "px") {
        panel.style.maxHeight = cap + "px";
        panel.classList.toggle("fbshort", cap < 270);
        p = panel.getBoundingClientRect();
        if (logEl) logEl.scrollTop = logEl.scrollHeight;
      }
    }

    if (wide) {
      if (panel.style.maxHeight) panel.style.maxHeight = "";
      panel.classList.remove("fbshort");
    }

    var free;
    if (!wide) free = { x: 0, y: hb + 4, w: vw, h: p.top - hb - 12 };
    else free = { x: 0, y: 0, w: p.left - 8, h: vh };
    var b = modelBox();
    if (!b || free.w < 80 || free.h < 80) { cv.style.transform = ""; cv.style.transformOrigin = ""; return; }
    var bw = b.x1 - b.x0, bh = b.y1 - b.y0;
    var fits = b.x0 >= free.x && b.x1 <= free.x + free.w && b.y0 >= free.y && b.y1 <= free.y + free.h;
    if (fits) { cv.style.transform = ""; cv.style.transformOrigin = ""; return; }
    var s = Math.min(1, free.w / bw, free.h / bh);
    s = Math.max(0.28, s * 0.98);
    var cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    var tx = free.x + free.w / 2 - cx * s;
    var ty = free.y + free.h / 2 - cy * s;
    cv.style.transformOrigin = "0 0";
    cv.style.transform = "translate(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
  }

  function openPanel() {
    if (!panel) return;
    panel.hidden = false;
    document.documentElement.classList.add("fb-open");
    launcher.setAttribute("aria-expanded", "true");
    if (!log.length) greet();
    requestAnimationFrame(function () { reframe(); });
    setTimeout(reframe, 320);
    setTimeout(reframe, 800);
    if (input) setTimeout(function () { input.focus(); }, 60);
  }

  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    panel.style.maxHeight = "";
    panel.classList.remove("fbshort");
    document.documentElement.classList.remove("fb-open");
    launcher.setAttribute("aria-expanded", "false");
    var cv = document.querySelector("canvas");
    if (cv) { cv.style.transform = ""; cv.style.transformOrigin = ""; }
    if (launcher) launcher.focus();
  }

  /* ------------------------------------------------------------------ */
  /* build                                                              */
  /* ------------------------------------------------------------------ */
  function build() {
    if (root) return;

    /* the launcher and the empty panel come from index.html; everything inside the panel
       is built here, so the page carries three lines of markup and no copy of its own */
    root = document.getElementById("fbroot");
    if (!root) {
      root = el("div");
      root.id = "fbroot";
      document.body.appendChild(root);
    }
    launcher = document.getElementById("fblaunch");
    if (!launcher) {
      launcher = el("button");
      launcher.id = "fblaunch";
      launcher.type = "button";
      launcher.setAttribute("aria-controls", "fbpanel");
      launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H8l-5 3 1.6-4.3A8 8 0 0 1 13 4a8 8 0 0 1 8 8Z"/><path d="M9 11h.01M13 11h.01M17 11h.01"/></svg>';
      launcher.appendChild(el("span", "", t("launch")));
      root.appendChild(launcher);
    }
    if (!launcher.querySelector("span")) launcher.appendChild(el("span", "", t("launch")));
    launcher.setAttribute("aria-expanded", "false");

    panel = document.getElementById("fbpanel");
    if (!panel) {
      panel = el("section");
      panel.id = "fbpanel";
      panel.setAttribute("role", "dialog");
      root.appendChild(panel);
    }
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", t("title"));
    panel.innerHTML = "";

    var head = el("div");
    head.id = "fbhead";
    var tb = el("div", "fbt");
    var title = el("b", "", t("title"));
    tb.appendChild(title);
    var close = el("button", "", t("back"));
    close.id = "fbclose";
    close.type = "button";
    close.onclick = closePanel;
    head.appendChild(tb);
    head.appendChild(close);

    logEl = el("div");
    logEl.id = "fblog";
    logEl.setAttribute("role", "log");
    logEl.setAttribute("aria-live", "polite");

    form = el("form");
    form.id = "fbf";
    input = el("textarea");
    input.id = "fbq";
    input.rows = 1;
    input.setAttribute("aria-label", t("ph"));
    input.placeholder = t("ph");
    sendBtn = el("button", "", t("send"));
    sendBtn.id = "fbsend";
    sendBtn.type = "submit";
    form.appendChild(input);
    form.appendChild(sendBtn);
    form.onsubmit = function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = "";
      send(v);
    };
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        var v = input.value;
        input.value = "";
        send(v);
      }
    });

    panel.appendChild(head);
    panel.appendChild(logEl);
    panel.appendChild(form);

    launcher.onclick = function () {
      if (panel.hidden) openPanel(); else closePanel();
    };

    addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel && !panel.hidden) closePanel();
    });

    /* the site's own language switch sets html lang/dir, so the panel follows it */
    var relabel = function () {
      var L = curLang();
      if (L !== lang) {
        lang = L;
        launcher.lastChild.textContent = t("launch");
        panel.setAttribute("aria-label", t("title"));
        panel.querySelector("#fbhead b").textContent = t("title");
        close.textContent = t("back");
        input.placeholder = t("ph");
        input.setAttribute("aria-label", t("ph"));
        sendBtn.textContent = t("send");
        render();
        setTimeout(reframe, 60);
      }
    };
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });

    /* a tool panel opening takes the same strip of screen; the chat steps aside */
    new MutationObserver(function () {
      if (document.body.classList.contains("tool") && panel && !panel.hidden) closePanel();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

    if (window.ResizeObserver) {
      new ResizeObserver(function () { if (panel && !panel.hidden) reframe(); }).observe(panel);
    }
    addEventListener("resize", function () { if (panel && !panel.hidden) reframe(); });

    /* a problem, not a question: the composer row carries the direct route */
    var direct = el("button", "fbnote", t("directReport"));
    direct.id = "fbdirect";
    direct.type = "button";
    direct.style.cssText = "background:none;border:0;padding:6px 12px 0;text-align:start;cursor:pointer;text-decoration:underline;text-underline-offset:2px;font:inherit;font-size:11px;color:var(--fb-mut)";
    direct.onclick = function () {
      /* With nothing typed a report would carry only the greeting, which helps nobody. */
      var mine = "";
      for (var i = log.length - 1; i >= 0; i--) if (log[i].who === "me") { mine = String(log[i].text()); break; }
      if (!mine) { say("bot", function () { return t("writeFirst"); }); render(); if (input) input.focus(); return; }
      showReport(mine);
    };
    panel.insertBefore(direct, form);
    root.__direct = direct;
    var relabel2 = function () { if (direct) direct.textContent = t("directReport"); };
    new MutationObserver(relabel2).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    lang = curLang();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();

  /* exposed for tests and for the owner's own checks; not used by the site */
  window.RadiEyeFeedback = {
    open: openPanel,
    close: closePanel,
    ask: send,
    state: siteState,
    box: modelBox,
    reframe: reframe,
    faq: function () { return FAQ.length; }
  };
})();
