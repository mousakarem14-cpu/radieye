# RadiEye — القاموس المفتوح للمصطلحات العربية (v391)

مُستخرج بالكامل من `js/ar-dicts.js` و`data.public.json` لتوحيد المصطلحات الطبية والواجهة وتدارك الأخطاء الشائعة.
المرجع المعتمد في المشروع: **المعجم الطبي الموحد (WHO Unified Medical Dictionary — UMD)**.

## ملخص القاموس
- **AR_ORGANS**: 50 مصطلح
- **AR_UI**: 434 مصطلح
- **AR_TERMS**: 50 مصطلح
- **AR_ALIAS**: 25 مصطلح
- **AR_EXTRA**: 35 مصطلح
- **AR_MOD**: 5 مصطلح
- **AR_SYS**: 10 مصطلح
- **AR_UI2**: 176 مصطلح
- **AR_UI3**: 69 مصطلح
- **إجمالي المدخلات:** 854 مدخل
- **تعارضات بين قواميس الواجهة والأعضاء:** 7
- **فروق بين الاسم الشائع ومصطلح المعجم الموحد (UMD) أو خانة UMD فارغة:** 37

## 1. تعارضات مباشرة بين القواميس
| English | القواميس والترجمات |
|---|---|
| skeleton | AR_UI: «العظام» · AR_EXTRA: «الهيكل العظمي» |
| reset | AR_UI: «إعادة ضبط العرض» · AR_UI: «إعادة ضبط» |
| learn | AR_UI: «التعلّم» · AR_EXTRA: «تعلّم» |
| positions | AR_UI: «وضعيات التصوير» · AR_EXTRA: «وضعيات المريض» |
| DICOM | AR_UI: «DICOM» · AR_UI: «عارض DICOM» |
| Topics | AR_UI: «موضوعات تعليمية» · AR_UI: «الموضوعات» |
| Modality ladders | AR_UI: «سلالم الوسائل» · AR_UI2: «السلالم التشخيصية» |

## 2. فروق بين التسمية الشائعة والمعجم الطبي الموحد (UMD)
| English | الاسم المعروض (label) | المعجم الموحد (UMD) |
|---|---|---|
| brain | المخ | دِمَاغ |
| thyroid | الغدة الدرقية | الدَّرَقِيَّة |
| lungs | الرئتان | رِئَة |
| kidneys | الكليتان | *(ناقص)* |
| bowel | الأمعاء | مِعى |
| bladder | المثانة البولية | مَثانَة |
| trachea | القصبة الهوائية | الرُّغَامَى |
| aorta | الأورطى | الأَبْهَر |
| adrenal | الغدة الكظرية | غُدَّة الكُظْر |
| appendix | الزائدة الدودية | زَائِدَة |
| mandible | الفك السفلي | فَكْ |
| spinal_cord | الحبل الشوكي | النُّخَاع |
| cervical_spine | الفقرات العنقية | *(ناقص)* |
| thoracic_spine | الفقرات الصدرية | *(ناقص)* |
| lumbar_spine | الفقرات القطنية | *(ناقص)* |
| scapula | لوح الكتف | عَظْم الكَتِف |
| ribs_sternum | الأضلاع وعظمة القص | *(ناقص)* |
| humerus | عظمة العضد | عَضُدَان |
| forearm | الكعبرة والزند | *(ناقص)* |
| hand_bones | عظام اليد والرسغ | *(ناقص)* |
| femur | عظمة الفخذ | عَظم الفَخْذ |
| knee_leg | الرضفة والقصبة والشظية | *(ناقص)* |
| rotator_cuff | الكفة المدورة | *(ناقص)* |
| pectorals | عضلات الصدر | *(ناقص)* |
| upper_arm_muscles | عضلات العضد | *(ناقص)* |
| forearm_muscles | عضلات الساعد | *(ناقص)* |
| abdominal_muscles | عضلات جدار البطن | *(ناقص)* |
| diaphragm | الحجاب الحاجز | حِجاب |
| gluteal | عضلات الأرداف | الأَلَويَّة |
| quadriceps | العضلة الرباعية | *(ناقص)* |
| hamstrings | عضلات الفخذ الخلفية | *(ناقص)* |
| calf | عضلات السمانة | *(ناقص)* |
| back_muscles | عضلات الظهر | *(ناقص)* |
| carotid | الشرايين السباتية | *(ناقص)* |
| vena_cava | الوريد الأجوف العلوي والسفلي | وَريِد الأجَوْف |
| coronary_arteries | الشرايين التاجية | *(ناقص)* |
| pulmonary_vessels | الأوعية الرئوية | *(ناقص)* |

## AR_ORGANS (50)
| English / Key | العربي |
|---|---|
| Brain | المخ |
| Thyroid Gland | الغدة الدرقية |
| Lungs | الرئتان |
| Heart | القلب |
| Liver | الكبد |
| Gallbladder | المرارة |
| Pancreas | البنكرياس |
| Stomach | المعدة |
| Spleen | الطحال |
| Kidneys | الكليتان |
| Intestines | الأمعاء |
| Urinary Bladder | المثانة البولية |
| Trachea | القصبة الهوائية |
| Aorta | الأورطى |
| Adrenal Glands | الغدة الكظرية |
| Appendix | الزائدة الدودية |
| Skull (Cranium) | الجمجمة |
| Mandible (Jaw) | الفك السفلي |
| Cerebellum | المخيخ |
| Spinal Cord | الحبل الشوكي |
| Cervical Spine (C1–C7) | الفقرات العنقية |
| Thoracic Spine (T1–T12) | الفقرات الصدرية |
| Lumbar Spine (L1–L5) | الفقرات القطنية |
| Clavicle (Collarbone) | الترقوة |
| Scapula (Shoulder Blade) | لوح الكتف |
| Ribs & Sternum | الأضلاع وعظمة القص |
| Humerus | عظمة العضد |
| Radius & Ulna (Forearm) | الكعبرة والزند |
| Hand & Wrist Bones | عظام اليد والرسغ |
| Pelvis (Hip Ring) | الحوض |
| Femur (Thigh Bone) | عظمة الفخذ |
| Patella, Tibia & Fibula | الرضفة والقصبة والشظية |
| Deltoid Muscle | العضلة الدالية |
| Rotator Cuff | الكفة المدورة |
| Chest Muscles (Pectoralis) | عضلات الصدر |
| Trapezius | العضلة شبه المنحرفة |
| Upper Arm Muscles | عضلات العضد |
| Forearm Muscles | عضلات الساعد |
| Abdominal Wall Muscles | عضلات جدار البطن |
| Diaphragm | الحجاب الحاجز |
| Gluteal Muscles | عضلات الأرداف |
| Quadriceps Femoris | العضلة الرباعية |
| Hamstrings | عضلات الفخذ الخلفية |
| Calf Muscles | عضلات السمانة |
| Back Muscles (Erector Spinae) | عضلات الظهر |
| Carotid Arteries | الشرايين السباتية |
| Vena Cava (SVC & IVC) | الوريد الأجوف العلوي والسفلي |
| Coronary Arteries | الشرايين التاجية |
| Pulmonary Vessels | الأوعية الرئوية |
| Esophagus | المريء |

## AR_UI (434)
| English / Key | العربي |
|---|---|
| teeth | الأسنان |
| Menu | القائمة |
| Track | المسار |
| Day | نهار |
| Home | الرئيسية |
| Explore all | استكشف الكل |
| Medical students | طلاب الطب |
| Radiography | فنيو الأشعة |
| Radiology | علم الأشعة |
| Physiotherapy | العلاج الطبيعي |
| skin | الجلد |
| muscles | العضلات |
| skeleton | العظام |
| organs | الأعضاء |
| vessels | الأوعية |
| more | الأدوات |
| reset | إعادة ضبط العرض |
| home | الرئيسية |
| front | أمام |
| side | جانب |
| back_v | خلف |
| angle | زاوية |
| lite | خفيف |
| xray | أشعة سينية |
| search | بحث |
| night | ليلي |
| day | نهار |
| learn | التعلّم |
| img | التصوير |
| anat | التشريح |
| positions | وضعيات التصوير |
| Organ map | خريطة الأعضاء |
| Anatomy space | مساحة التشريح |
| Movement & positions | الحركة والوضعيات |
| Layers | الطبقات |
| Poses | الأوضاع |
| Imaging | التصوير |
| DICOM | DICOM |
| Review due | مراجعة مستحقة |
| Progress | التقدم |
| My progress | تقدمي |
| Learning Lab | مختبر التعلم |
| Spotter | اختبار التعرف |
| Cases | الحالات |
| Clinical Cases | حالات سريرية |
| Articles | المقالات |
| Sources & review | المصادر والمراجعة |
| Privacy & data | الخصوصية والبيانات |
| Positioning | وضعيات التصوير |
| Physiology | الفسيولوجيا |
| Topics | موضوعات تعليمية |
| Quick review (10 Qs) | مراجعة سريعة (10 أسئلة) |
| DICOM Viewer (local) | عارض DICOM (محلي) |
| Account and sync | الحساب والمزامنة |
| Sections | الأقسام |
| Contact | التواصل |
| Enter workspace | دخول مساحة العمل |
| Search | بحث |
| Filter | تصفية |
| Scan level | مستوى المقطع |
| Path | المسار |
| Clear | مسح |
| Next organ | العضو التالي |
| Reset progress | إعادة التقدم |
| Test yourself | اختبر نفسك |
| Male | ذكر |
| Female | أنثى |
| Section cut on · clear | القطع مفعل · مسح |
| Isolate | عزل |
| Open sheet | فتح البطاقة |
| Open organ | فتح العضو |
| Auto-rotate | دوران تلقائي |
| Zoom in | تكبير |
| Zoom out | تصغير |
| Reset view | إعادة ضبط العرض |
| Hide tools | إخفاء الأدوات |
| Show tools | إظهار الأدوات |
| Reset pose | إعادة الوضعية |
| Save pose | حفظ الوضعية |
| Export | تصدير |
| Import | استيراد |
| Close | إغلاق |
| Reset | إعادة ضبط |
| Delete | حذف |
| Rename | إعادة تسمية |
| Copy link | نسخ الرابط |
| Show all | إظهار الكل |
| Refresh live feed | تحديث التغذية الحية |
| Reveal the finding | اكشف النتيجة |
| Start | ابدأ |
| Stop | إيقاف |
| Open full tab | فتح في تبويب كامل |
| Split View | عرض مقسم |
| Full Overlay | تراكب كامل |
| Show in 3D | إظهار في المجسم |
| Locate in 3D | تحديد الموقع في المجسم |
| Report a problem | الإبلاغ عن مشكلة |
| Report an issue with this organ | الإبلاغ عن مشكلة في هذا العضو |
| Start 10-question review | ابدأ مراجعة من 10 أسئلة |
| New 10 questions | 10 أسئلة جديدة |
| Sync slice to selected organ | مزامنة المقطع مع العضو المحدد |
| Auto-Scan | مسح تلقائي |
| Stop Scan | إيقاف المسح |
| X-ray beam FX | تأثير شعاع الأشعة |
| Mirror left and right | عكس اليمين واليسار |
| Delete all local data | حذف كل البيانات المحلية |
| Walk | مشي |
| Raise arms | رفع الذراعين |
| Breathe | تنفس |
| Heartbeat | نبض القلب |
| Open Local DICOM Viewer inside workspace | فتح عارض DICOM المحلي داخل مساحة العمل |
| Front | أمام |
| Side | جانب |
| Back | خلف |
| Axial | محوري |
| Sagittal | سهمي |
| Coronal | إكليلي |
| Section cut | القطع |
| No cut | بلا قطع |
| Projection | المسقط |
| Projection Lab | مختبر المساقط |
| Projection Lab · X-ray | مختبر المساقط · الأشعة السينية |
| Close Projection Lab | إغلاق مختبر المساقط |
| Projection Lab: X-ray aligned to | مختبر المساقط: الأشعة السينية موجهة إلى |
| Quality: Auto | الجودة: تلقائي |
| Quality: | الجودة: |
| Quality criteria | معايير الجودة |
| Criteria | المعايير |
| Collimation | التحجيم |
| Position: | الوضع: |
| Beam direction: | اتجاه الشعاع: |
| Structures this view should show: | البنى التي يجب أن يظهرها هذا المنظر: |
| Structures | البنى |
| Layer transparency (opacity) | شفافية الطبقات |
| Animate: | تحريك: |
| Animations | تحريكات |
| Layer: | الطبقة: |
| Body skin disabled: | جلد الجسم معطل: |
| Tap a layer to show or hide it and read what it does. | اضغط طبقة لإظهارها أو إخفائها وقراءة وظيفتها. |
| Skin follows the pose (blended between joints). Lower the Skin slider in Layers to see the muscles and bones underneath. | الجلد يتبع الوضعية (ممزوج بين المفاصل). اخفض شريط الجلد في الطبقات لرؤية العضلات والعظام تحته. |
| Search organs and notes | ابحث في الأعضاء والملاحظات |
| Search a structure, in English or Arabic | ابحث عن بنية، بالعربية أو الإنجليزية |
| Type an organ name… | اكتب اسم عضو… |
| Nothing matches that. | لا نتائج مطابقة. |
| Show Arabic name alongside English medical term | إظهار الاسم العربي بجانب المصطلح الإنجليزي |
| RadiEye | RadiEye |
| Anatomy & medical imaging reference | مرجع في التشريح والتصوير الطبي |
| Tap a glowing point | اضغط نقطة مضيئة |
| Colour by system | التلوين حسب الجهاز |
| Each point opens one organ | كل نقطة تفتح عضوا |
| Drag to explore the body | اسحب لاستكشاف الجسم |
| Explore the model | استكشف المجسم |
| Body regions | مناطق الجسم |
| Core topics | الموضوعات الأساسية |
| Error cases | حالات الخطأ |
| Interactive physiology labs | مختبرات الفسيولوجيا التفاعلية |
| Positioning quiz bank (15 projections) | بنك أسئلة الوضعيات (15 مسقطا) |
| References & review status | المراجع وحالة المراجعة |
| Structured learning paths | مسارات تعلم منظمة |
| 3-week starter study path | مسار بداية لثلاثة أسابيع |
| Drag to scan from head to pelvis and see the organs at each level. | اسحب للفحص من الرأس إلى الحوض لترى أعضاء كل مستوى. |
| Choose an imaging modality to see how the organ looks in it. | اختر وسيلة تصوير لترى شكل العضو فيها. |
| Imaging modality | وسيلة التصوير |
| System | الجهاز |
| Region | المنطقة |
| Learning path | مسار التعلم |
| Interactive teaching reference for radiology students, radiographers and clinicians. Not for clinical diagnosis | مرجع تعليمي تفاعلي لطلاب الأشعة وفنييها والأطباء. ليس للتشخيص السريري. |
| For educational use only. Check protocols with your institution. | للاستخدام التعليمي فقط. تحقق من البروتوكولات المعتمدة في مؤسستك. |
| Estimated X-ray from 3D view direction — rotate carefully to inspect beam overlap. | صورة أشعة تقديرية من اتجاه العرض ثلاثي الأبعاد — دور بعناية لفحص تراكب الشعاع. |
| X-ray is a projection estimated from tissue thickness, not a clinical image. CT, MRI and ultrasound are symbolic colour overlays only | الأشعة السينية مسقط تقديري من سماكة الأنسجة وليست صورة سريرية. أما التصوير المقطعي والرنين المغناطيسي والموجات فوق الصوتية فتراكبات لونية رمزية فقط. |
| Drag to rotate · pinch or scroll to zoom | اسحب للتدوير · قرب بإصبعين أو بالتمرير |
| Drag to rotate · pinch or scroll to zoom · loading the inner layers… | اسحب للتدوير · قرب بإصبعين أو بالتمرير · جار تحميل الطبقات الداخلية… |
| Loading 3D body… | جار تحميل الجسم ثلاثي الأبعاد… |
| Preparing the model… | جارٍ تجهيز المجسم… |
| The 3D body stopped loading, so this tool opens in its own page. | توقف تحميل الجسم ثلاثي الأبعاد، لذا تُفتح هذه الأداة في صفحتها الخاصة. |
| The 3D body did not load on this device, so this tool opens in its own page. | لم يُحمَّل الجسم ثلاثي الأبعاد على هذا الجهاز، لذا تُفتح هذه الأداة في صفحتها الخاصة. |
| Open it in its own page | افتحها في صفحتها الخاصة |
| Loading model… | جار تحميل المجسم… |
| Loading the 3D engine… | جار تحميل محرك العرض… |
| Preparing the pose tools… | جار تجهيز أدوات الوضعيات… |
| Anatomy | التشريح |
| Action | الفعل |
| Innervation | التعصيب |
| Common conditions | الحالات الشائعة |
| When to see a doctor | متى تراجع الطبيب |
| Example exercises (check with a clinician first) | تمارين نموذجية (استشر طبيبا أولا) |
| Quiz accuracy | دقة الاختبارات |
| Questions | الأسئلة |
| Question | سؤال |
| Answer | إجابة |
| Score | النتيجة |
| Correct! | إجابة صحيحة! |
| Correct answer. | الإجابة صحيحة. |
| Incorrect | إجابة خاطئة |
| Not correct. | غير صحيحة. |
| Perfect score! | نتيجة كاملة! |
| Session complete | انتهت الجلسة |
| Next Question → | السؤال التالي ← |
| Bonus question (2/2) | سؤال إضافي (2/2) |
| Quick check | تحقق سريع |
| Quick 10-question review | مراجعة سريعة من 10 أسئلة |
| Related clinical cases | حالات سريرية ذات صلة |
| Open in Cases | فتح في الحالات |
| No case for this region yet. | لا توجد حالة لهذه المنطقة بعد. |
| Related organs in | أعضاء ذات صلة في |
| Images | الصور |
| What the image shows | ما تظهره الصورة |
| Affected root | الجذر المصاب |
| Expected findings at | النتائج المتوقعة عند |
| Dermatome | المنطقة الجلدية |
| Myotome | المنطقة العضلية |
| Reflex | المنعكس |
| Source for the expected findings: | مصدر النتائج المتوقعة: |
| Think about the image before revealing the answer. | فكر في الصورة قبل كشف الإجابة. |
| Highlight the | إظهار |
| region in the model | في المجسم |
| the textbook expectation for this level, not this case's own findings | التوقع المرجعي لهذا المستوى، وليس نتائج هذه الحالة |
| the source does not name one | المصدر لا يسميه |
| Compared with normal | بالمقارنة مع الطبيعي |
| Comparison with normal and a tip | المقارنة مع الطبيعي ونصيحة |
| Tip: | نصيحة: |
| Clue | تلميح |
| Review Due Now | مستحق للمراجعة الآن |
| Spaced Repetition · Due Now ( | التكرار المتباعد · مستحق الآن ( |
| Study Progress | تقدم الدراسة |
| Accuracy | الدقة |
| Answered | تمت الإجابة |
| Reading the image | قراءة الصورة |
| Progressive Quizzes (by Difficulty) | اختبارات متدرجة (حسب الصعوبة) |
| Beginner ( | مبتدئ ( |
| Intermediate ( | متوسط ( |
| Advanced ( | متقدم ( |
| Needs focus (quiz under 70%) | يحتاج تركيزا (اختبار أقل من 70%) |
| Needs review (unexplored) | يحتاج مراجعة (لم يستكشف) |
| Nothing below 70% yet | لا شيء تحت 70% بعد |
| Added to Spaced Repetition queue | أضيف إلى قائمة التكرار المتباعد |
| No missed organs are currently due. Answer quizzes or try the Spotter exam to build your review queue. | لا توجد أعضاء متأخرة مستحقة الآن. أجب عن الاختبارات أو جرب اختبار التعرف لبناء قائمة المراجعة. |
| Interactive Spotter Exam | اختبار التعرف التفاعلي |
| Interactive imaging spotter exam | اختبار تعرف تفاعلي على الصور |
| Video and lessons | فيديوهات ودروس |
| Clinical cases reviewed | الحالات السريرية المراجعة |
| Clinical review | المراجعة السريرية |
| Attribution | الإسناد |
| Licence | الترخيص |
| Full attribution list (ATTRIBUTION.md) | قائمة الإسناد الكاملة (ATTRIBUTION.md) |
| Questions and problems | الأسئلة والمشكلات |
| Local storage by default | التخزين المحلي افتراضيا |
| Imported files | ملفات مستوردة |
| Educational use only | للاستخدام التعليمي فقط |
| RadiEye is not for clinical diagnosis | RadiEye ليس للتشخيص السريري |
| RadiEye is not for clinical diagnosis. Never upload or enter real patient-identifiable data | RadiEye ليس للتشخيص السريري. لا ترفع أو تدخل بيانات مرضى حقيقية تعرف بهم. |
| Arabic medical terminology reference: WHO Unified Medical Dictionary (UMD). | مرجع المصطلحات الطبية العربية: المعجم الطبي الموحد (UMD). |
| Core temperature | درجة الحرارة المركزية |
| Respiratory rate | معدل التنفس |
| Inspired oxygen | الأكسجين المستنشق |
| Inspired O₂ (FiO₂) | الأكسجين المستنشق (FiO₂) |
| Serum creatinine | كرياتينين المصل |
| Typical adult guideline | الدليل النموذجي للبالغين |
| Normal core range is roughly 36.5–37.5 °C | المدى الطبيعي للحرارة المركزية نحو 36.5–37.5 °م |
| Below typical range (can occur with lower muscle mass). | أقل من المدى المعتاد (قد يحدث مع كتلة عضلية أقل). |
| Educational model only — normal adult resting rate is ~12–20 breaths/min; room air FiO₂ is 21% | نموذج تعليمي فقط — معدل التنفس الطبيعي للبالغ في الراحة نحو 12–20 نفسا/دقيقة، وFiO₂ في هواء الغرفة 21%. |
| Move the slider to compare the angle with the normal range | حرك المؤشر لمقارنة الزاوية بالمدى الطبيعي |
| Adjust respiratory rate and inspired oxygen | اضبط معدل التنفس والأكسجين المستنشق |
| Simplified educational trend (actual eGFR depends on age, sex, muscle mass, and lab method) | اتجاه تعليمي مبسط (معدل الترشيح الفعلي يعتمد على العمر والجنس والكتلة العضلية وطريقة المختبر) |
| Heart ~72 bpm | القلب ~72 نبضة/دقيقة |
| Breathing ~14/min | التنفس ~14/دقيقة |
| Email | البريد الإلكتروني |
| Password | كلمة المرور |
| Password (6 or more characters) | كلمة المرور (6 أحرف أو أكثر) |
| Signed in as | مسجل الدخول باسم |
| Sign in to keep progress on every device. Without an account, progress stays on this device. | سجل الدخول لحفظ تقدمك على كل أجهزتك. بدون حساب، يبقى التقدم على هذا الجهاز. |
| An account with this email already exists. Sign in instead. | يوجد حساب بهذا البريد بالفعل. سجل الدخول بدلا من ذلك. |
| RadiEye Local DICOM Viewer | عارض DICOM المحلي في RadiEye |
| Local DICOM Viewer (Workspace Dock) | عارض DICOM المحلي (رصيف مساحة العمل) |
| A file this screen needs could not be loaded. Check the connection and try again. | تعذر تحميل ملف تحتاجه هذه الشاشة. تحقق من الاتصال وحاول مرة أخرى. |
| This image is not available offline. Open the source link below when you are connected. | هذه الصورة غير متاحة دون اتصال. افتح رابط المصدر أدناه عند الاتصال. |
| 3D graphics context restored. | تمت استعادة سياق الرسوميات ثلاثية الأبعاد. |
| 3D graphics context was lost (low memory or GPU reset). Waiting to restore… | فقد سياق الرسوميات ثلاثية الأبعاد (ذاكرة منخفضة أو إعادة تهيئة كرت الرسوميات). في انتظار الاستعادة… |
| The 3D engine could not be loaded ( | تعذر تحميل محرك العرض ثلاثي الأبعاد ( |
| A pose with this name already exists. | توجد وضعية بهذا الاسم بالفعل. |
| This is not a valid poses file. | هذا ليس ملف وضعيات صالحا. |
| File too large (max 512 KB). | الملف كبير جدا (الحد 512 ك.ب). |
| Delete all saved progress, quizzes, and poses stored on this device? | هل تريد حذف كل التقدم والاختبارات والوضعيات المحفوظة على هذا الجهاز؟ |
| Local data deleted. | تم حذف البيانات المحلية. |
| Link copied: | تم نسخ الرابط: |
| Select an organ first, then tap Sync slice to selected organ. | اختر عضوا أولا، ثم اضغط مزامنة المقطع مع العضو المحدد. |
| Approximate pose: the 3D model cannot show the exact positioning of every projection. | وضعية تقريبية: لا يستطيع المجسم إظهار الوضع الدقيق لكل مسقط. |
| No matching pose preset in this build: the body stays where it is. Set the position with the joint sliders in Poses. | لا توجد وضعية محفوظة مطابقة في هذه النسخة: يبقى الجسم كما هو. اضبط الموضع بمؤشرات المفاصل في الأوضاع. |
| Pose JSON imports are parsed locally in your browser with a 512 KB limit and key sanitization | تقرأ ملفات الوضعيات JSON محليا في متصفحك بحد 512 ك.ب مع تنقية المفاتيح |
| 3D model | المجسم ثلاثي الأبعاد |
| Loading 3D model… | جار تحميل المجسم ثلاثي الأبعاد… |
| Content status | حالة المحتوى |
| Core concepts | المفاهيم الأساسية |
| Imaging positions | وضعيات التصوير |
| Joint ranges and body regions | مدى المفاصل ومناطق الجسم |
| Projections and error cases | المساقط وحالات الخطأ |
| Performance & LOD quality tier | مستوى الأداء وتفصيل النموذج (LOD) |
| Open 3D Poses | فتح الأوضاع ثلاثية الأبعاد |
| Learning Lab & Student Progress | مختبر التعلم وتقدم الطالب |
| Disclaimer: RadiEye is for educational study only and does not replace local imaging protocols or clinical supervision | إخلاء مسؤولية: RadiEye للدراسة التعليمية فقط، ولا يغني عن بروتوكولات التصوير المعتمدة محليا أو الإشراف السريري. |
| Explore Lungs, Heart, Liver, Kidneys & Bowel, then practice PA/Lateral Chest and Erect Abdomen in the Projection Lab | استكشف الرئتين والقلب والكبد والكليتين والأمعاء، ثم تدرب على الصدر (PA وجانبي) والبطن واقفا في مختبر المساقط. |
| Study Cervical, Thoracic & Lumbar Spine, Pelvis, and CT Hounsfield Units; review the 6 Error Cases | ادرس الفقرات العنقية والصدرية والقطنية والحوض ووحدات هاونسفيلد في التصوير المقطعي، وراجع حالات الخطأ الست. |
| Review the 13 muscular organs (Origin/Insertion/Action/Innervation), Brain/Cerebellum MRI, and complete all 15 projection quizzes | راجع الأعضاء العضلية الثلاثة عشر (المنشأ والمدغم والفعل والتعصيب)، ورنين المخ والمخيخ، وأكمل أسئلة المساقط الخمسة عشر. |
| Progress, quiz answers, and saved poses stay on this device ( | يبقى التقدم وإجابات الاختبارات والوضعيات المحفوظة على هذا الجهاز ( |
| ). Cloud sync (Firebase) is disabled unless you configure your own project. | ). المزامنة السحابية (Firebase) معطلة ما لم تعد مشروعك الخاص. |
| The report form fills in the section, the app version and your browser, and you see and can edit the whole message before anything is sent | يملأ نموذج الإبلاغ القسم وإصدار التطبيق ومتصفحك، وترى الرسالة كاملة وتستطيع تعديلها قبل إرسال أي شيء. |
| Organs at current slice | الأعضاء عند المقطع الحالي |
| Progressive quizzes, weak points & functional anatomy | اختبارات متدرجة ونقاط ضعف وتشريح وظيفي |
| study streak | أيام الدراسة المتتالية |
| © Dr. Zahraa Jamal · د. زهراء جمال | © د. زهراء جمال |
| all rights reserved. RadiEye is her site, and her lectures, lessons, posts and documents are published here as the owner's own material | جميع الحقوق محفوظة. RadiEye موقع الدكتورة زهراء جمال، وتنشر فيه محاضراتها ودروسها ومنشوراتها ووثائقها بصفتها صاحبة الموقع. |
| Dr. Zahraa Jamal · د. زهراء جمال — her own work | د. زهراء جمال · أعمالها الخاصة |
| Appearance | المظهر |
| Every licence | جميع التراخيص |
| Every type | جميع الأنواع |
| How the site uses it | كيف يستخدمه الموقع |
| Loading the audit… | جارٍ تحميل سجل المصادر… |
| No system finished yet | لم تكتمل دراسة أي جهاز بعد |
| Progress, quiz answers, saved poses and your study streak stay on this device ( | يبقى تقدمك وإجابات الاختبارات والوضعيات المحفوظة وأيام الدراسة المتتالية على هذا الجهاز ( |
| source code | الشفرة المصدرية |
| Status | الحالة |
| Streak and badges | أيام الدراسة المتتالية والشارات |
| Study streak | أيام الدراسة المتتالية |
| The choice is kept on this device. Dark is the default | يحفظ اختيارك على هذا الجهاز. الوضع الداكن هو الافتراضي. |
| Third-party sources and assets, used under their licences | مصادر ومواد من جهات أخرى، تستخدم وفق تراخيصها |
| What the status and use words mean | معاني أوصاف الحالة والاستخدام |
| An organ counts as explored once you have opened its page. Answering a question about it does not count yet | يعد العضو مستكشفا عند فتح صفحته. الإجابة عن سؤال عنه لا تحتسب استكشافا حاليا. |
| Building the pose rig… | جارٍ تجهيز هيكل تحريك الوضعيات… |
| Geometry: BodyParts3D (DBCLS), CC BY 4.0, adapted with MakeHuman (CC0). Rendering and text: RadiEye, © Dr. Zahraa Jamal. | المجسم: BodyParts3D ‏(DBCLS) بترخيص CC BY 4.0، وعدل باستخدام MakeHuman ‏(CC0). العرض والنص: RadiEye، © د. زهراء جمال. |
| Loading | جارٍ التحميل |
| Loading the inner layers | جارٍ تحميل الطبقات الداخلية |
| Blend between the 3D model and the X-ray estimate | المزج بين المجسم ثلاثي الأبعاد وتقدير الأشعة السينية |
| Blend: 3D model → X-ray estimate | المزج: من المجسم ثلاثي الأبعاد إلى تقدير الأشعة السينية |
| Density probe | مسبار الكثافة |
| Model: BodyParts3D (DBCLS) CC BY 4.0 · MakeHuman CC0 | المجسم: BodyParts3D ‏(DBCLS) بترخيص CC BY 4.0 · MakeHuman بترخيص CC0 |
| One slider, one picture: the model and the estimate are drawn from the same camera and the same frame, so the structures stay in register while it moves | مؤشر واحد وصورة واحدة: يرسم المجسم والتقدير من الكاميرا نفسها وفي الإطار نفسه، لتظل البنى متطابقة المواضع أثناء تحريك المؤشر. |
| Probe a point on the plate | افحص نقطة على اللوحة |
| The left end is a shaded 3D surface model; the right end is an estimate of attenuation from tissue thickness, not a radiograph | يعرض الطرف الأيسر مجسما سطحيا مظللا، ويعرض الطرف الأيمن تقديرا للتوهين من سماكة الأنسجة، لا صورة شعاعية. |
| They are not the same kind of image | هاتان صورتان من نوعين مختلفين. |
| This view controls what is shown: the projection's structure list wins over the layer chips while it is active | يتحكم هذا العرض في المحتوى الظاهر: ما دام مفعلا، تكون الأولوية لقائمة بنى المسقط على أزرار الطبقات. |
| Filter credits by licence | تصفية الإسناد حسب الترخيص |
| Filter credits by owner | تصفية الإسناد حسب المالك |
| Filter credits by type | تصفية الإسناد حسب النوع |
| Search credits | ابحث في الإسناد |
| Search titles, owners, licences, links | ابحث في العناوين والملاك والتراخيص والروابط |
| Effects & motion | المؤثرات والحركة |
| Credits & licences | الإسناد والتراخيص |
| Light, dark, night, or follow the device | فاتح، داكن، ليلي، أو حسب إعداد الجهاز |
| Every source, its licence and how the site uses it | كل مصدر وترخيصه وطريقة استخدامه في الموقع |
| Isolated: | البنية المعزولة: |
| What the source reports | ما يورده المصدر |
| Teaching note | ملاحظة تعليمية |
| Correlation point | نقطة الربط السريري |
| Arabic | العربية |
| Language | اللغة |
| Both | اللغتان |
| English | الإنجليزية |
| Effects on | المؤثرات تعمل |
| Effects off | المؤثرات متوقفة |
| Effects on, but your device is set to reduce motion | المؤثرات مفعلة، لكن جهازك مضبوط على تقليل الحركة |
| Case for this region: | حالة لهذه المنطقة: |
| Light | فاتح |
| Dark | داكن |
| Night | ليلي |
| Follow device | حسب إعداد الجهاز |
| Tools | الأدوات |
| articles | المقالات |
| cases | الحالات |
| ladders | سلالم الوسائل |
| positioning | وضعيات التصوير |
| physio | الحركة |
| topics | الموضوعات |
| lab | مختبر التعلم |
| progress | التقدم |
| imaging | التصوير |
| dicom | عارض DICOM |
| quiz | اختبار |
| sheet | بطاقة العضو |
| layers | الطبقات |
| poses | الأوضاع |
| radiation | الإشعاع |
| review | مراجعة مستحقة |
| spotter | اختبار التعرف |
| measure | القياسات |
| muscle | أطلس العضلات |
| dissect | التشريح الطبقي |
| lab3 | مختبر التشريح |
| 3D anatomy lab | مختبر التشريح ثلاثي الأبعاد |
| Radiation | الإشعاع |
| Learning | التعلّم |
| Body Lab | مختبر الجسم |
| 3D layers | الطبقات ثلاثية الأبعاد |
| Positions and poses | الأوضاع والوضعيات |
| Organ sheet | بطاقة العضو |
| Dissection | التشريح الطبقي |
| Muscle atlas | أطلس العضلات |
| Teeth | الأسنان |
| Switch male and female | التبديل بين الذكر والأنثى |
| Dose per study | الجرعة لكل فحص |
| X-ray, CT and MRI | الأشعة السينية والمقطعي والرنين |
| Modality ladders | سلالم الوسائل |
| DICOM viewer | عارض DICOM |
| Measurements | القياسات |
| Quiz | اختبار |
| Movement | الحركة |
| Clinical cases | حالات سريرية |
| Imaging ladders | سلالم التصوير |
| Open | فتح |
| Back to the menu | العودة إلى القائمة |
| On the one model | على المجسم الواحد |
| The model loads when you enter | يُحمَّل المجسم عند الدخول |
| backmodel | ← العودة إلى المجسم |
| Layers, poses and dissection | الطبقات والأوضاع والتشريح |
| Turn skin, muscle, bone and organs on or off | إظهار أو إخفاء الجلد والعضلات والعظام والأعضاء |
| Projections and what each one shows | المساقط وما يظهره كل منها |
| Practise positioning on the body | تدرّب على التموضع على الجسم |
| Move the body through its normal ranges | حرّك الجسم في مداه الطبيعي |
| One organ at a time, on the model | عضو واحد في كل مرة، على المجسم |
| Peel from skin to the deep structures | انزل من الجلد إلى البنى العميقة |
| Muscles by region and action | العضلات حسب المنطقة والفعل |
| Dental anatomy and numbering | تشريح الأسنان وترقيمها |
| Dose for each study, with a kVp and mAs simulator | جرعة كل فحص، مع محاكي kVp وmAs |
| See the selection in the modality you pick | اعرض البنية المحددة بوسيلة التصوير التي تختارها |
| Step through the sequence for a finding | تدرّج في التسلسل للوصول إلى النتيجة |
| Open a scan from this device | افتح فحصًا من هذا الجهاز |
| Measure on the model | قِس على المجسم |
| Worked cases and their findings | حالات محلولة ونتائجها |
| Find the abnormality on the model | اعثر على الشذوذ في المجسم |
| Questions with the answer explained | أسئلة مع شرح الإجابة |
| Browse by subject | تصفّح حسب الموضوع |
| Read and filter by topic | اقرأ وصفِّ حسب الموضوع |
| Joints and normal ranges | المفاصل والمدى الطبيعي |
| What you have worked through | ما أنجزته |
| Questions to go back over | أسئلة تعود إليها |

## AR_TERMS (50)
| English / Key | العربي |
|---|---|
| brain | المخ (UMD: دِمَاغ) |
| thyroid | الغدة الدرقية (UMD: الدَّرَقِيَّة) |
| lungs | الرئتان (UMD: رِئَة) |
| heart | القلب (UMD: قَلْب) |
| liver | الكبد (UMD: كَبِد) |
| gallbladder | المرارة (UMD: مَرَارَة) |
| pancreas | البنكرياس (UMD: بَنكرِياس) |
| stomach | المعدة (UMD: مَعِدَة) |
| spleen | الطحال (UMD: طِحَال) |
| kidneys | الكليتان (UMD: —) |
| bowel | الأمعاء (UMD: مِعى) |
| bladder | المثانة البولية (UMD: مَثانَة) |
| trachea | القصبة الهوائية (UMD: الرُّغَامَى) |
| aorta | الأورطى (UMD: الأَبْهَر) |
| adrenal | الغدة الكظرية (UMD: غُدَّة الكُظْر) |
| appendix | الزائدة الدودية (UMD: زَائِدَة) |
| skull | الجمجمة (UMD: جُمجُمة) |
| mandible | الفك السفلي (UMD: فَكْ) |
| cerebellum | المخيخ (UMD: مخّيخ) |
| spinal_cord | الحبل الشوكي (UMD: النُّخَاع) |
| cervical_spine | الفقرات العنقية (UMD: —) |
| thoracic_spine | الفقرات الصدرية (UMD: —) |
| lumbar_spine | الفقرات القطنية (UMD: —) |
| clavicle | الترقوة (UMD: تَرْقُوة) |
| scapula | لوح الكتف (UMD: عَظْم الكَتِف) |
| ribs_sternum | الأضلاع وعظمة القص (UMD: —) |
| humerus | عظمة العضد (UMD: عَضُدَان) |
| forearm | الكعبرة والزند (UMD: —) |
| hand_bones | عظام اليد والرسغ (UMD: —) |
| pelvis | الحوض (UMD: حَوضْ) |
| femur | عظمة الفخذ (UMD: عَظم الفَخْذ) |
| knee_leg | الرضفة والقصبة والشظية (UMD: —) |
| deltoid | العضلة الدالية (UMD: عَضَلَة الدَّاليَّة) |
| rotator_cuff | الكفة المدورة (UMD: —) |
| pectorals | عضلات الصدر (UMD: —) |
| trapezius | العضلة شبه المنحرفة (UMD: عَضَلَةُ شبه المُنحَرفَة) |
| upper_arm_muscles | عضلات العضد (UMD: —) |
| forearm_muscles | عضلات الساعد (UMD: —) |
| abdominal_muscles | عضلات جدار البطن (UMD: —) |
| diaphragm | الحجاب الحاجز (UMD: حِجاب) |
| gluteal | عضلات الأرداف (UMD: الأَلَويَّة) |
| quadriceps | العضلة الرباعية (UMD: —) |
| hamstrings | عضلات الفخذ الخلفية (UMD: —) |
| calf | عضلات السمانة (UMD: —) |
| back_muscles | عضلات الظهر (UMD: —) |
| carotid | الشرايين السباتية (UMD: —) |
| vena_cava | الوريد الأجوف العلوي والسفلي (UMD: وَريِد الأجَوْف) |
| coronary_arteries | الشرايين التاجية (UMD: —) |
| pulmonary_vessels | الأوعية الرئوية (UMD: —) |
| esophagus | المريء (UMD: مريء) |

## AR_ALIAS (25)
| English / Key | العربي |
|---|---|
| brain | الدماغ / المخ |
| pancreas | المعثكلة |
| kidneys | الكلوة |
| bowel | المعى الدقيق |
| bladder | المثانة / المثانة البولية |
| trachea | الرغامى |
| aorta | الأبهر / الأورطى / الشريان الأورطي |
| adrenal | الغدة الجاركلوية / الغدة الكظرية / الغدتان الكظريتان |
| skull | القحف |
| spinal_cord | النخاع |
| thoracic_spine | الفقرات الظهرية |
| scapula | عظم الكتف / لوح الكتف |
| ribs_sternum | الأضلاع والقص / الأضلاع وعظمة القص / الضلوع / عظم القص |
| humerus | عظم العضد / عظمة العضد |
| forearm | الكعبرة والزند / عظما الساعد |
| femur | عظم الفخذ / عظمة الفخذ |
| knee_leg | الرضفة والظنبوب والشظية / الرضفة والقصبة والشظية / الظنبوب والشظية / القصبة والشظية / رضفة الركبة |
| pectorals | العضلة الصدرية الكبرى / عضلات الصدر |
| abdominal_muscles | جدار البطن |
| gluteal | العضلات الألوية / عضلات الأرداف |
| quadriceps | العضلة الرباعية / العضلة رباعية الرؤوس |
| hamstrings | العضلات المأبضية / المأبض / عضلات الفخذ الخلفية |
| calf | عضلات الربلة / عضلات السمانة |
| back_muscles | العضلات الظهرية |
| vena_cava | الوريد الأجوف العلوي والسفلي / الوريدان الأجوفان |

## AR_EXTRA (35)
| English / Key | العربي |
|---|---|
| Body | الجسم |
| Learn | تعلّم |
| Map | الخريطة |
| Positions | وضعيات المريض |
| Injury | إصابة |
| CONTROLS | أدوات التحكم |
| Controls | أدوات التحكم |
| Model credit | حقوق المجسم |
| credits | الحقوق |
| 3D model · not an image | مجسم ثلاثي الأبعاد · ليس صورة |
| Estimated X-ray · not a radiograph | أشعة سينية تقديرية · ليست صورة شعاعية |
| CT look · overlay, not an acquisition | مظهر مقطعي · تراكب، وليس تصويرًا |
| MRI look · overlay, not an acquisition | مظهر رنيني · تراكب، وليس تصويرًا |
| Ultrasound look · overlay, not an acquisition | مظهر موجات فوق صوتية · تراكب، وليس تصويرًا |
| Standing | واقف |
| Supine | مستلقٍ |
| Prone | منبطح |
| Right side | الجانب الأيمن |
| Left side | الجانب الأيسر |
| Fowler's | فاولر |
| Trendelenburg | ترندلنبورغ |
| Explore | استكشاف |
| Practice | تدريب |
| Quality: Low | الجودة: منخفضة |
| Quality: High | الجودة: عالية |
| Quality: Auto | الجودة: تلقائي |
| YouTube channel | قناة يوتيوب |
| Telegram channel | قناة تلغرام |
| Respiratory · Thorax | التنفسي · الصدر |
| Skin | الجلد |
| Skeleton | الهيكل العظمي |
| Muscles | العضلات |
| Organs | الأعضاء |
| Vessels | الأوعية |
| Nerves | الأعصاب |

## AR_MOD (5)
| English / Key | العربي |
|---|---|
| X-ray | الأشعة السينية |
| CT | التصوير المقطعي |
| MRI | الرنين المغناطيسي |
| Ultrasound | الموجات فوق الصوتية |
| Contrast | التباين |

## AR_SYS (10)
| English / Key | العربي |
|---|---|
| All | الكل |
| Nervous | العصبي |
| Endocrine | الصماوي |
| Respiratory | التنفسي |
| Cardiovascular | القلبي الوعائي |
| Digestive | الهضمي |
| Lymphatic | اللمفي |
| Urinary | البولي |
| Skeletal | الهيكلي |
| Muscular | العضلي |

## AR_UI2 (176)
| English / Key | العربي |
|---|---|
| Skip to main content | تخطَّ إلى المحتوى الرئيسي |
| Show or hide the controls | إظهار أدوات التحكم أو إخفاؤها |
| An organ is a whole organ (a brain, a kidney); a structure is any named part inside one, so the same body has more structures than organs. An organ counts as explored once you have opened its page. | العضو كيان كامل (مخ، كلية)؛ والبنية كل جزء مسمى داخله، فالجسم الواحد فيه بنى أكثر من الأعضاء. ويعد العضو مستكشفا عند فتح صفحته. |
| 3D view | العرض ثلاثي الأبعاد |
| Credits and licences | الإسناد والتراخيص |
| Organ map organs | أعضاء خريطة الأعضاء |
| ✕ Close | ✕ إغلاق |
| All tools | كل الأدوات |
| Quick search | بحث سريع |
| X-ray beam effect | تأثير شعاع الأشعة |
| Probe a point | افحص نقطة |
| Auto-scan slices | مسح المقاطع تلقائيا |
| Graphics quality | جودة الرسوميات |
| English + Arabic | الإنجليزية والعربية |
| Guess the diagnosis | خمّن التشخيص |
| See the image first, then choose. Needs a connection for new pictures. | انظر إلى الصورة أولا ثم اختر. يحتاج إلى اتصال لجلب صور جديدة. |
| Watch organ video | شاهد فيديو العضو |
| Content status: educational draft, not yet reviewed by a clinical expert. | حالة المحتوى: مسودة تعليمية لم يراجعها خبير سريري بعد. |
| 3D anatomy model | مجسم التشريح ثلاثي الأبعاد |
| Viewer mode | وضع العارض |
| Close the sheet | إغلاق البطاقة |
| Anatomical position | الوضع التشريحي |
| Arms up | رفع الذراعين |
| T-pose | وضعية T |
| Forward bend | الانحناء للأمام |
| Reach forward | المد للأمام |
| Squat | القرفصاء |
| Step | خطوة |
| Outside normal range | خارج المدى الطبيعي |
| Spread fingers | بسط الأصابع |
| Fists | قبضتا اليد |
| Curled toes | ثني أصابع القدم |
| Seated 90/90 | جلوس 90/90 |
| Arms crossed | تقاطع الذراعين |
| Hands on hips | اليدان على الخاصرة |
| Salute | تحية عسكرية |
| Prayer / Namaste | وضع الصلاة |
| Lunge | الاندفاع |
| High knee march | رفع الركبة أثناء المشي |
| One-leg balance | التوازن على قدم واحدة |
| Jaw open | فتح الفم |
| Cervical flexion | ثني الفقرات العنقية |
| Cervical extension | بسط الفقرات العنقية |
| Head turn right | إدارة الرأس يمينا |
| Head turn left | إدارة الرأس يسارا |
| Lumbar lateral bend | انحناء قطني جانبي |
| Biceps curl | ثني الكوع بالثقل |
| Forearm supinated | الساعد في وضع الاستلقاء |
| Forearm pronated | الساعد في وضع الانبطاح |
| Pinch grip | قبضة كماشية |
| Pointing index | الإشارة بالسبابة |
| Dorsiflexed ankles | ثني الكاحل للخلف |
| Head & Jaw | الرأس والفك |
| Neck flexion / extension | ثني الرقبة وبسطها |
| Neck lateral tilt | إمالة الرقبة جانبا |
| Neck rotation | إدارة الرقبة |
| Jaw opening (mandible) | فتح الفك (الفك السفلي) |
| Joint angle | زاوية المفصل |
| Pick a projection above: the blend fades to the plate that projection is drawn on. | اختر مسقطا من الأعلى: يمضي المزج تدريجيا إلى اللوحة التي يرسم عليها ذلك المسقط. |
| Tap the plate: what the beam crossed at that point, nearest first, with how much of the attenuation each structure accounts for. Thickness is in model units, the same units the estimate integrates; the model declares no physical scale. | اضغط اللوحة: ما عبره الشعاع عند تلك النقطة، الأقرب أولا، ونصيب كل بنية من التوهين. السماكة بوحدات المجسم، وهي الوحدات نفسها التي يكاملها التقدير؛ والمجسم لا يعلن مقياسا فيزيائيا. |
| Normal | الطبيعي |
| The model's original anatomical colours, grouped by system. | ألوان المجسم التشريحية الأصلية، مجمعة حسب الجهاز. |
| Search organs, bones, muscles, cases… | ابحث في الأعضاء والعظام والعضلات والحالات… |
| Mastered (streak ≥ 2) | متقن (سلسلة ≥ 2) |
| Needs Focus | يحتاج تركيزا |
| Not Tested Yet | لم يُختبر بعد |
| Needs focus | يحتاج تركيزا |
| Progress is saved on this device. Cloud sync is not set up yet (see README). | التقدم محفوظ على هذا الجهاز. المزامنة السحابية غير مهيأة بعد (انظر README). |
| Needs review | يحتاج مراجعة |
| Beginner (26) | مبتدئ |
| Intermediate (16) | متوسط |
| Advanced (8) | متقدم |
| No joint records loaded. | لا توجد سجلات مفاصل محملة. |
| Beginner | مبتدئ |
| Intermediate | متوسط |
| Advanced | متقدم |
| Origin | المنشأ |
| Insertion | المدغم |
| Modality ladders | السلالم التشخيصية |
| One case, several modalities | حالة واحدة عبر عدة وسائل تصوير |
| Shows: | يظهر: |
| Cannot show: | لا يظهر: |
| Commonly expected wrongly: | يُتوقع خطأ في الغالب: |
| source | المصدر |
| Article | مقال |
| cropped from a multi-panel source | مقصوصة من مصدر متعدد اللوحات |
| comparable case | حالة مماثلة |
| Show pose in 3D | أظهر الوضعية في المجسم |
| See X-ray | اعرض الأشعة السينية |
| Practice all 15 projection questions | تدرّب على أسئلة المساقط الخمسة عشر |
| Test collimation, CR angle, rotation, and criteria | اختبر التحجيم وزاوية الشعاع المركزي والدوران والمعايير |
| Spot the error | اكتشف الخطأ |
| Goniometry basics | أساسيات قياس المدى |
| How to measure a joint angle | كيف تقيس زاوية المفصل |
| A goniometer has a centre (fulcrum), a fixed arm and a moving arm. Place the fulcrum over the joint's axis of motion, align the fixed arm with the bone that stays still and the moving arm with the bone that moves. | للمنقلة المفصلية مركز (محور) وذراع ثابت وذراع متحرك. ضع المركز على محور حركة المفصل، وحاذِ الذراع الثابت مع العظم الثابت والذراع المتحرك مع العظم المتحرك. |
| Measure at the start position, usually 0° for a neutral joint, and again at the end of the range. Record the angle in degrees, keep the same position each time, and compare both sides when possible. | قِس عند وضع البداية، ويكون صفرا عادة للمفصل المحايد، ثم عند نهاية المدى. سجّل الزاوية بالدرجات، والتزم الوضع نفسه في كل مرة، وقارن الجانبين إن أمكن. |
| Common conditions, exercises and when to see a doctor | الحالات الشائعة والتمارين ومتى تراجع الطبيب |
| Safety and red flags | السلامة والعلامات التحذيرية |
| When to stop, and when to get urgent care | متى تتوقف، ومتى تطلب رعاية عاجلة |
| Stop an exercise if pain is sharp, gets worse during the movement, or lasts longer than a day afterwards. | أوقف التمرين إذا كان الألم حادا، أو يزداد أثناء الحركة، أو يستمر أكثر من يوم بعده. |
| Seek urgent care | اطلب رعاية عاجلة |
| for sudden severe pain, chest pain or breathlessness, new weakness or numbness, loss of bladder or bowel control, a hot swollen joint with fever, or pain after a serious injury. | عند ألم مفاجئ شديد، أو ألم صدر أو ضيق نفس، أو ضعف أو تنميل جديد، أو فقدان التحكم في المثانة أو الأمعاء، أو مفصل ساخن متورم مع حمى، أو ألم بعد إصابة خطيرة. |
| This section is educational. It does not replace assessment by a doctor or physiotherapist. | هذا القسم تعليمي، ولا يغني عن تقييم طبيب أو أخصائي علاج طبيعي. |
| Gas exchange & ventilation | تبادل الغازات والتهوية |
| Normal resting ventilation · Room air | تهوية طبيعية في الراحة · هواء الغرفة |
| Renal filtration & clearance | الترشيح الكلوي والتصفية |
| Explore how rising creatinine reflects lower filtration | استكشف كيف يعكس ارتفاع الكرياتينين انخفاض الترشيح |
| Typical normal range (~0.6–1.3 mg/dL in adults): healthy clearance trend. | المدى الطبيعي المعتاد (~0.6–1.3 mg/dL للبالغين): اتجاه تصفية سليم. |
| Thermoregulation | تنظيم الحرارة |
| Observe body responses across core temperatures | راقب استجابة الجسم عند درجات الحرارة المركزية |
| Thermoneutral zone — balanced heat production and loss. | المنطقة المعتدلة حراريا — توازن إنتاج الحرارة وفقدها. |
| Flexion angle | زاوية الثني |
| Extension angle | زاوية البسط |
| Abduction angle | زاوية الإبعاد |
| Dorsiflexion angle | زاوية الثني الظهري |
| Plantarflexion angle | زاوية الثني الأخمصي |
| Follow a focused sequence from core chest/abdomen to MSK | اتبع تسلسلا مركزا من الصدر والبطن إلى الجهاز العضلي الهيكلي |
| Week 1 — Chest & Abdomen: | الأسبوع 1 — الصدر والبطن: |
| Week 2 — Spine & Trauma: | الأسبوع 2 — العمود الفقري والرضح: |
| Week 3 — MSK & Neuro: | الأسبوع 3 — العضلي الهيكلي والعصبي: |
| Sources &amp; last reviewed | المصادر وآخر مراجعة |
| Radiology teaching links: Radiopaedia articles and linked YouTube lectures inside each topic. Image entries are sourced from Wikimedia Commons (verify live links & licenses before publishing). | روابط تعليمية في الأشعة: مقالات Radiopaedia ومحاضرات يوتيوب مرتبطة داخل كل موضوع. مداخل الصور من ويكيميديا كومنز (تحقق من الروابط والتراخيص قبل النشر). |
| Bright room, dark text on a pale page | غرفة مضيئة، ونص داكن على صفحة فاتحة |
| The default: dark surfaces, light text | الافتراضي: أسطح داكنة ونص فاتح |
| Dimmer than dark, for a dark room | أخفت من الداكن، لغرفة مظلمة |
| Use the device's own light or dark setting | استخدم إعداد الجهاز نفسه للفاتح أو الداكن |
| educational draft, not yet reviewed by a clinical expert. No clinical reviewer has signed off this content yet. | مسودة تعليمية لم يراجعها خبير سريري بعد. لم يعتمد هذا المحتوى أي مراجع سريري حتى الآن. |
| Sources and review | المصادر والمراجعة |
| . The report form fills in the section, the app version and your browser, and you see and can edit the whole message before anything is sent. | . يملأ نموذج الإبلاغ القسم وإصدار التطبيق ومتصفحك، وترى الرسالة كاملة وتستطيع تعديلها قبل إرسال أي شيء. |
| Privacy and data | الخصوصية والبيانات |
| Case image | صورة الحالة |
| — the textbook expectation for this level, not this case's own findings | — توقع الكتاب المرجعي لهذا المستوى، وليس نتائج هذه الحالة |
| Mark as reviewed | وسم كمراجَع |
| clean | سليم |
| — The licence allows this use and the site shows the attribution the licence requires. | — الترخيص يسمح بهذا الاستخدام والموقع يعرض الإسناد الذي يشترطه الترخيص. |
| attribution missing | إسناد ناقص |
| — The licence allows the use but the site does not show what the licence requires: a missing author, a missing licence name or link, or the wrong licence version. | — الترخيص يسمح بالاستخدام لكن الموقع لا يعرض ما يشترطه: مؤلف ناقص، أو اسم الترخيص أو رابطه ناقص، أو نسخة ترخيص خاطئة. |
| permission unverified | إذن غير موثق |
| — The site reproduces the author's own words and claims her permission, but no written permission is on file. Record the permission or stop reproducing the text. | — الموقع يعيد كلمات المؤلف نفسه ويدّعي إذنه، ولا يوجد إذن مكتوب في الملف. سجّل الإذن أو أوقف إعادة النشر. |
| must come out | يجب إزالته |
| — The licence does not allow this use as it stands. | — الترخيص لا يسمح بهذا الاستخدام في وضعه الحالي. |
| embeds | تضمين |
| — framed from the original platform; nothing is hosted here | — مؤطر من المنصة الأصلية؛ لا شيء مستضاف هنا |
| links | روابط |
| — a link to the original | — رابط إلى الأصل |
| reproduces | إعادة نشر |
| — a copy of the original text is stored and shown | — نسخة من النص الأصلي محفوظة ومعروضة |
| paraphrases | إعادة صياغة |
| — the facts are restated in new sentences | — الحقائق معاد صياغتها في جمل جديدة |
| hosts | استضافة |
| — the file itself is in the repository | — الملف نفسه في المستودع |
| embeds + reproduces | تضمين وإعادة نشر |
| — framed from the original platform, and a 236-character excerpt of the original text is stored and shown | — مؤطر من المنصة الأصلية، ومقتطف من 236 حرفا من النص الأصلي محفوظ ومعروض |
| links + reproduces | روابط وإعادة نشر |
| — a link to the original, and a 236-character excerpt of the original text is stored and shown | — رابط إلى الأصل، ومقتطف من 236 حرفا من النص الأصلي محفوظ ومعروض |
| — all rights reserved. RadiEye is her site, and her lectures, lessons, posts and documents are published here as the owner's own material. | — جميع الحقوق محفوظة. RadiEye موقعها، وتنشر فيه محاضراتها ودروسها ومنشوراتها ووثائقها بصفتها صاحبة الموقع. |
| channel content | محتوى القناة |
| framed from the original platform; nothing is hosted here | مؤطر من المنصة الأصلية؛ لا شيء مستضاف هنا |
| withheld | محجوب |
| article | مقال |
| not recorded | غير مسجل |
| needs a rewrite | يحتاج إعادة كتابة |
| article source | مصدر مقال |
| · paraphrases | · إعادة صياغة |
| the facts are restated in new sentences | الحقائق معاد صياغتها في جمل جديدة |
| code | شفرة |
| image | صورة |
| model | مجسم |
| 3D body model (Open Anatomy 3D, adapted from BodyParts3D) | مجسم الجسم ثلاثي الأبعاد (Open Anatomy 3D، مقتبس من BodyParts3D) |
| Base human mesh | شبكة الجسم الأساسية |
| Spinal cord reference organ | المرجع التشريحي للحبل الشوكي |
| site asset | ملف من الموقع |
| app icon | أيقونة التطبيق |
| link-preview image | صورة معاينة الرابط |
| screenshot | لقطة شاشة |
| The licence allows this use and the site shows the attribution the licence requires. | الترخيص يسمح بهذا الاستخدام والموقع يعرض الإسناد الذي يشترطه الترخيص. |

## AR_UI3 (69)
| English / Key | العربي |
|---|---|
| Nervous | العصبي |
| Endocrine | الصماوي |
| Respiratory | التنفسي |
| Cardiovascular | القلبي الوعائي |
| Digestive | الهضمي |
| Lymphatic | اللمفي |
| Urinary | البولي |
| Skeletal | الهيكلي |
| Muscular | العضلي |
| All | الكل |
| Head | الرأس |
| Neck | الرقبة |
| Thorax | الصدر |
| Abdomen | البطن |
| Pelvis | الحوض |
| Upper limb | الطرف العلوي |
| Lower limb | الطرف السفلي |
| Sections | الأقسام |
| Organ map | خريطة الأعضاء |
| Brain | المخ |
| Thyroid Gland | الغدة الدرقية |
| Lungs | الرئتان |
| Heart | القلب |
| Liver | الكبد |
| Gallbladder | المرارة |
| Pancreas | البنكرياس |
| Stomach | المعدة |
| Spleen | الطحال |
| Kidneys | الكليتان |
| Intestines | الأمعاء |
| Urinary Bladder | المثانة البولية |
| Trachea | القصبة الهوائية |
| Aorta | الأورطى |
| Adrenal Glands | الغدة الكظرية |
| Appendix | الزائدة الدودية |
| Skull (Cranium) | الجمجمة |
| Mandible (Jaw) | الفك السفلي |
| Cerebellum | المخيخ |
| Spinal Cord | الحبل الشوكي |
| Cervical Spine (C1–C7) | الفقرات العنقية |
| Thoracic Spine (T1–T12) | الفقرات الصدرية |
| Lumbar Spine (L1–L5) | الفقرات القطنية |
| Clavicle (Collarbone) | الترقوة |
| Scapula (Shoulder Blade) | لوح الكتف |
| Ribs & Sternum | الأضلاع وعظمة القص |
| Humerus | عظمة العضد |
| Radius & Ulna (Forearm) | الكعبرة والزند |
| Hand & Wrist Bones | عظام اليد والرسغ |
| Pelvis (Hip Ring) | الحوض |
| Femur (Thigh Bone) | عظمة الفخذ |
| Patella, Tibia & Fibula | الرضفة والقصبة والشظية |
| Deltoid Muscle | العضلة الدالية |
| Rotator Cuff | الكفة المدورة |
| Chest Muscles (Pectoralis) | عضلات الصدر |
| Trapezius | العضلة شبه المنحرفة |
| Upper Arm Muscles | عضلات العضد |
| Forearm Muscles | عضلات الساعد |
| Abdominal Wall Muscles | عضلات جدار البطن |
| Diaphragm | الحجاب الحاجز |
| Gluteal Muscles | عضلات الأرداف |
| Quadriceps Femoris | العضلة الرباعية |
| Hamstrings | عضلات الفخذ الخلفية |
| Calf Muscles | عضلات السمانة |
| Back Muscles (Erector Spinae) | عضلات الظهر |
| Carotid Arteries | الشرايين السباتية |
| Vena Cava (SVC & IVC) | الوريد الأجوف العلوي والسفلي |
| Coronary Arteries | الشرايين التاجية |
| Pulmonary Vessels | الأوعية الرئوية |
| Esophagus | المريء |
