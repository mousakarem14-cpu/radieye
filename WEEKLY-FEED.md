# التحديث الأسبوعي وقسم المقالات

هذا الملف يشرح الحاجة الوحيدة اللي بتعملها كل أسبوع، واللي بيحصل لوحده.

## الخلاصة في سطرين

كل يوم اثنين الساعة 7 صباحًا بتوقيت القاهرة، GitHub بيجيب آخر المقالات المفتوحة من Europe PMC، بيتأكد من ترخيص كل مقال، وبيحطها في `content/feed.json` بحالة `pending` ويفتح Pull Request. **مفيش حاجة بتظهر على الموقع غير لما توافق عليها بنفسك وتعمل merge.**

## اللي بتعمله كل أسبوع (5 دقايق)

1. افتح الـ Pull Request اللي اسمه **«Weekly feed: N pending article(s) to review»** (البرانش اسمه `automation/weekly-feed-<التاريخ>`).
2. اقرأ كل مقال في القائمة. الـ Pull Request فيه ملخص الـ abstract لكل واحد عشان تكتب منه.
3. لكل مقال عايزه: اكتب في `summary_ar` ملخص من 2 لـ 3 جمل **بصياغتك أنت**، مش نسخ. لو ترجمت الـ abstract نفسه، خلي `"is_translation": true` عشان الصفحة تقول إنه ترجمة.
4. اللي مش عايزه: غيّر `status` بتاعه لـ `"rejected"`، أو امسحه من المصفوفة.
5. اللي عايزه: غيّر `status` بتاعه لـ `"editorially_checked"`، وغيّر `updatedAt` لتاريخ النهاردة، وبعدين **Merge**.

بعد الـ merge بدقيقة أو دقيقتين، الـ Service Worker بيجيب `content/feed.json` من الشبكة الأول (network-first)، فالمقالات بتظهر على طول. قسم «مقالات أسبوعية» بيظهر في القائمة لوحده لما يكون فيه مقال واحد معتمد على الأقل.

## شكل العنصر في `content/feed.json`

```json
{
  "id": "epmc:43217552",
  "status": "pending",
  "title": "Interpreting Changes on Serial MRI in Branch-Duct Intraductal Papillary Mucinous Neoplasms",
  "journal": "Cureus",
  "date": "2026-12-17",
  "url": "https://europepmc.org/article/MED/43217552",
  "doi": "10.7759/cureus.xxxxx",
  "pmid": "43217552",
  "authors": "Ali A, et al.",
  "source": "Europe PMC",
  "licence": "CC BY",
  "licence_url": "https://creativecommons.org/licenses/by/4.0/",
  "retrieved": "2026-12-21",
  "summary_ar": "",
  "is_translation": false
}
```

الموقع بيرفض يعرض أي مقال فيه:
- `status` مش `approved`، أو
- `url` مش `https`، أو
- `summary_ar` فاضي، أو
- ترخيص مش واحد من: `CC BY` / `CC0` / `Public domain`.

يعني حتى لو غلطت واعتمدت حاجة ترخيصها مش مسموح، مش هتظهر. والـ `scripts/validate-feed.mjs` بيمسك الغلط ده في الـ Pull Request قبل الـ merge.

## الخطوط الحمراء (اللي البايبلاين ميعملهاش أبدًا)

- **ما يكتبش ملخص عربي لوحده.** الملخص بيتكتب في المراجعة، لأن نص طبي آلي من غير مراجعة خطر مش ميزة.
- **ما يعتمدش حاجة.** مفيش أي مسار في الكود بيحول `pending` لـ `approved`.
- **ما يلمسش مقال معتمد.** السكربت بيضيف بس، وبيتأكد قبل ما يكتب إن المعتمد ما اتغيرش، وإلا بيوقف.
- **ما ينشرش أسبوع فاضي بصمت.** لو الـ API فشل أو رجع صفر نتايج، الـ job بيفشل بصوت عالي.
- **ما يسحبش من Radiopaedia أو RSNA أو أي مصدر ترخيصه مش مسموح.** الـ allow-list جوه السكربت.
- **ما ينشرش محتوى سريري أو نصايح علاج.** المقالات عرض وتلخيص لتطورات المجال، مش بروتوكول.

## إضافة أخبار هيئات (IAEA، MedlinePlus، غيرهم)

مفيش RSS موثّق بترخيص لكل خبر عند الهيئات دي، فالقناة دي مكتوبة بالإيد ومقصودة:

1. افتح `sources/news.json`.
2. ضيف عنصر في `items` بالشكل اللي في `_example` (title, url, source, date, licence).
3. سيب `status` مش موجود (بيبقى `pending` تلقائيًا) — أو حطه `pending` صريح.

السكربت بيحوّلها لمقالات `pending` في نفس الـ Pull Request، وبيتحقق من الترخيص والـ https. لو الترخيص مش في الـ allow-list، الـ job بيفشل ويقولك العنصر رقم كام.

## أمان مراجعتك

- كل تشغيل بيعمل برانش جديد باسم `automation/weekly-feed-<التاريخ>`، ومفيش **force push** خالص في الـ workflow.
- لو فيه PR لسه مفتوح، التشغيل اللي بعده **بيقف قبل ما يجيب أي حاجة** ومش بيلمس أي برانش ولا أي كوميت. يعني الملخصات والموافقات اللي كتبتها مستحيل تضيع.
- ولو الـ check نفسه فشل (شبكة أو API)، الـ job بيقف كمان: الأصل إنه ما يخمّنش إن مفيش مراجعة معلّقة.
- البرانش اللي موجود بالفعل ما بيتكتبش عليه أبدًا. لو حصل تعارض، الـ job بيحذّرك وبيسيب البرانش زي ما هو.

## إعدادات الريبو

**مش محتاج توسّع صلاحيات الـ Actions على مستوى الريبو.** الـ workflow بيعلن الصلاحيات اللي محتاجها بنفسه (`contents: write` و`pull-requests: write`)، فسيب *Workflow permissions* على الوضع المقيّد الافتراضي.

كل اللي تحت اختياري:

1. **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**: لو سايبها مقفولة، الـ job بيرفع البرانش وبعدها بيقف ويطبع لينك المقارنة، وتفتح الـ PR بضغطة واحدة. مش شرط تشغلها.
2. **Settings → General → Automatically delete head branches**: عشان برانشات `automation/weekly-feed-<date>` ما تتكدّسش بعد الـ merge.
3. **Settings → Branches → حماية على `main`**: تمنع الـ force push وتخلي الـ merge محتاج مراجعتك. ده اللي بيخلي «مفيش نشر من غير موافقتك» قاعدة مش وعد.

## التجربة محليًا

```bash
node scripts/fetch-feed.mjs --dry-run     # بيجيب ويعرض، ومبيكتبش حاجة
node scripts/fetch-feed.mjs               # بيكتب pending في content/feed.json
node scripts/validate-feed.mjs            # بيتأكد إن الملف سليم
python3 -m http.server 8080               # وبعدين افتح http://localhost:8080
```

## الملفات

| ملف | وظيفته |
| --- | --- |
| `.github/workflows/weekly-feed.yml` | الـ job الأسبوعي: فحص مراجعة معلّقة، جلب، تحقق، فتح Pull Request |
| `scripts/pending-review.mjs` | بيتأكد إن مفيش PR مفتوح قبل أي حاجة، وبيقف لو الـ API مش متاح |
| `.github/workflows/validate-feed.yml` | بيتأكد من `content/feed.json` في كل Pull Request |
| `scripts/fetch-feed.mjs` | الجلب من Europe PMC + فلترة الترخيص + كتابة pending |
| `scripts/validate-feed.mjs` | نفس قواعد الموقع، لكن قبل الـ merge |
| `sources/news.json` | قناة أخبار الهيئات المكتوبة بالإيد |
| `articles.js` | قسم المقالات في التطبيق |
| `content/feed.json` | المحتوى الحي |

---

# English summary

A GitHub Action runs every Monday at 05:00 UTC (07:00 Cairo in winter, 08:00 in summer). It first checks whether a weekly-feed pull request is still open and, if one is, stops without touching any branch. Otherwise it queries Europe PMC for open-access radiology and medical-imaging papers from the last seven days, keeps only items whose licence is CC BY, CC0 or public domain, appends up to six of them to `content/feed.json` with `status: "pending"`, and opens a pull request from a dated branch (`automation/weekly-feed-<date>`). It never force-pushes and never reuses a branch, so a reviewer's edits cannot be overwritten. Nothing reaches the site until you fill in `summary_ar`, set `status: "approved"` and merge. The app additionally refuses to render anything that is not approved, has no https link, has no Arabic summary, or carries a licence outside that allow-list. Society and agency news has no machine-readable licence feed, so it enters through `sources/news.json` rather than a scraper.
