# Clinical review record (RadiEye)

Please read the review sheet first: `RadiEye-expert-review-pack-v378.csv`. Fill its `expert_decision` and `expert_note` columns.
Then fill `review/signoff.json` (copy of `review/signoff.template.json`) and return it with the sheet.

## What your signature means
- You checked the items in your scope for clinical accuracy and for anything that could lead a student to act wrongly.
- You are not signing for images' licences, copyright, or the site's design.
- If you could not verify something, write it in `notes`; it stays visible as pending.

## Fields
| Field | What to write |
|---|---|
| `reviewers` | Your name, credentials, and the specialty you reviewed for. At least one name is required. |
| `date` | The date you finished the review, as YYYY-MM-DD. |
| `scope` | What you reviewed, specifically. A vague scope is refused. |
| `items.cases` | `"all"` or the titles of the cases you reviewed. |
| `items.images` | Image numbers (the order in `data.json` `IMAGES`), or `"all"`. |
| `items.articles` | Article ids from `content/feed.json` that you reviewed. |
| `notes` | Corrections made, what you could not verify, and conditions. |

## Decisions in the sheet
- `ok`: nothing clinical to do.
- `caution`: tells the student to stop or see a clinician. Always shown.
- `clinical_action`: tells the student what to do clinically. Hidden until reviewed.
- `reviewed`: you approved the wording of a clinical-action sentence. Shown.
- `fix`: you want the sentence changed. Write the change in `expert_note`.
- `remove`: the sentence should not be shown.

## Sign-off
Reviewer: ____________________   Date: ____________   Signature: ____________________
