# คู่มือมาตรฐานการเตรียม Ground Truth อักษรขอมบนใบลาน (SSOT)

> **วัตถุประสงค์:** กำหนดมาตรฐานกลางเพียงหนึ่งเดียว (Single Source of Truth — SSOT) สำหรับการคัดกรอง การตัดภาพบรรทัด การปรับบรรทัดฐาน Unicode การแปลงคำปริวรรตเป็นเป้าหมายเทรน และการส่งออก Ground Truth อักษรขอม-ไทยโบราณในโปรแกรมเหมรังษี  
> **เอกสารที่ยุติข้อขัดแย้ง:** สังเคราะห์และปิดจุดขัดแย้งระหว่าง [khom_ocr_akson_cluster_blueprint.md](khom_ocr_akson_cluster_blueprint.md) กับเอกสารแนวทางเดิมในคลัง ร่วมกับไวยากรณ์จริงในซอร์สโค้ดเหมรังษี *(ดูสเปกโค้ด Python 3.12 และตัวแปลง Logical ↔ Visual ที่ทดสอบรันผ่านแล้วเพิ่มเติมใน [10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md))*

---

## 1. มติปิดข้อขัดแย้ง 4 ประเด็นจากคลังเอกสารเดิม

จากการทวนสอบเอกสารแนวทางเดิม 3 ฉบับในคลัง `ai-model/` พบข้อกำหนดที่ขัดแย้งกันเอง 4 ประเด็นซึ่งส่งผลกระทบโดยตรงต่อความถูกต้องของการเทรนโมเดลและตัวตรวจ XSD จึงกำหนดเป็นมติบังคับของโครงการเหมรังษีดังนี้:

| ประเด็นข้อขัดแย้ง | แนวทางเดิมที่ขัดแย้งกัน | มติ SSOT ของโครงการเหมรังษี | เหตุผลทางเทคนิค |
|---|---|---|---|
| **1. Unicode Normalization (`NFKC` vs `NFC`)** | `5_data_preparation_guideline.md` ใช้ `NFKC` (ซึ่งแตกสระอำ `U+0E33` เป็น `U+0E4D + U+0E32`) ขณะที่ Blueprint บังคับรวม `U+0E33` เป็นตัวเดียว | **ใช้ `NFC` + ยุบ `\u0E4D\u0E32 → \u0E33` เสมอ (ห้ามใช้ `NFKC` เด็ดขาด)** | การใช้ `NFKC` ทำลายการจับคู่คลาสสระอำใน `khom_rec_charset.json` และสร้างคลัสเตอร์ขยะที่ไม่มีอยู่จริง (สอดคล้องกับ `OpenThai 2.1`) |
| **2. นโยบายช่องว่าง (Space Policy)** | สคริปต์เก่าบางส่วนใช้ `\s+ → ""` ลบช่องว่างทั้งหมดทิ้ง ขณะที่ YAML และ Blueprint ตั้ง `use_space_char: true` | **คงช่องว่าง (`" "`) ไว้เป็น Space Token** ตามวรรคจริงบนใบลาน; ยุบช่องว่างซ้อน (`\s+ → " "`) และตัดหัว-ท้าย | การเว้นวรรคในใบลาน (เช่น จบคาถา, จบอังกา, วรรคคั่นบาท) เป็นข้อมูลเชิงทัศนภาพจริงที่ช่วยโมเดลจับจังหวะบริบท |
| **3. โทเคนส่วนชำรุด (`"[MASK]"` vs Atomic Token / Skip)** | `5_data_preparation_guideline.md` แทนที่จุดชำรุดด้วยสตริง `"[MASK]"` (6 ตัวอักษรภาษาอังกฤษ) ซึ่งไม่มีใน `khom_rec_charset.json` | **Phase 1–2 ให้คัดออกด้วยสถานะ `damaged_skip`**; หากใช้ใน Phase ถัดไปต้องลงทะเบียน **Atomic Single-Class Token** (เช่น `Ø` หรือ `◯`) ใน `khom_rec_charset.json` | สตริง `"[MASK]"` จะแตกเป็น 6 โทเคน OOV ทำให้ตัวตรวจ GT ตกทันที และทำลาย CTC Alignment |
| **4. ความถูกต้องตาม XSD ของ PAGE-XML 2019-07-15** | `3_practical_dataset_preparation.md` เขียน `TextLine/@type="MainLine"`, `<TextLineRefIndexed>`, `<UserDefinedRelation>` ที่ไม่ตรงตาม XSD | **ยึด PAGE-XML 2019-07-15 XSD + SegmOnto Controlled Vocabulary 100%** (`custom="structure {type:...;}"`, `custom="readingOrder {index:0;}"`) | ตัวอย่างที่ไม่ตรง XSD จะไม่ผ่านด่านตรวจ `HTRVX` และล้มเหลวเมื่อนำเข้าเครื่องมือตระกูล Kraken 7 / `party` / eScriptorium |

---

## 2. สเปกการปรับบรรทัดฐาน Unicode และคลัสเตอร์ (`khomClusterCanonicalizer`)

> [!IMPORTANT]
> **ข้อค้นพบจากซอร์สโค้ดเหมรังษี:** ห้ามนำ `thaiNormalizer.ts` หรือ `khmerNormalizer.ts` ที่มีอยู่เดิมมาใช้กับงานสร้าง Ground Truth อักษรขอมโดยตรง เพราะ `thaiNormalizer.ts` แตกสระอำ (`\u0E33 → \u0E4D\u0E32`) และไม่รองรับพินทุ (`\u0E3A`) ส่วน `khmerNormalizer.ts` ทำงานเฉพาะช่วง Unicode เขมร (`U+1780–U+17FF`) ดังนั้น GT Studio ต้องมีเอนจิน Pure TypeScript ชื่อ `khomClusterCanonicalizer.ts` แยกเฉพาะและคุมด้วย `scriptMode`

### 2.1 โหมดหลัก (`scriptMode: 'thai-khom'` — ค่าเริ่มต้นโครงการ)

ใช้กับคำปริวรรตอักษรขอมที่บันทึกด้วย **อักษรไทย + พินทุ (`U+0E00–U+0E7F` + `U+0E3A`)**:

1. **Normalization:** แปลงสตริงด้วย `text.normalize('NFC')` แล้วแทนที่ `\u0E4D\u0E32` ด้วย `\u0E33` (รวมถึงกรณีมีวรรณยุกต์คั่น เช่น `\u0E4D([\u0E48-\u0E4B]?)\u0E32 → $1\u0E33` หากพบในข้อมูลเก่า)
2. **การแยกสระหน้า (Leading Vowels):** สระหน้า `เ แ โ ใ ไ` (`\u0E40-\u0E44`) ให้อยู่เป็น **คลัสเตอร์อิสระ 1 ก้อน** (ไม่นำไปคูณกับพยัญชนะ 4,000+ คลัสเตอร์ เพื่อคุมขนาดพจนานุกรมให้อยู่ในช่วง 5,000–6,000 คลาส)
3. **โครงสร้าง 6 ชั้นแนวดิ่งภายใน 1 ก้อนคลัสเตอร์ (Canonical Intra-Cluster Order):**

```text
[1: พยัญชนะตั้งต้น (Base Consonant: ก–ฮ, ฤ ฦ ฯ)]
  + [2: พินทุ + เชิงชั้นที่ 1 (\u0E3A + Coeng1)]          (Optional — สูงสุด 1 คู่)
  + [3: พินทุ + เชิงชั้นที่ 2 (\u0E3A + Coeng2)]          (Optional — สูงสุด 1 คู่)
  + [4: สระบน/สระล่าง (ิ ี ึ ื ุ ู ั ็)]                  (Optional)
  + [5: นิคหิต / ยามักการ / ทัณฑฆาต (ํ ๎ ์)]            (Optional)
  + [6: วรรณยุกต์ (่ ้ ๊ ๋) หรือ สระอา/สระอำ (า ำ)]       (ตามกฎการประสมคลัสเตอร์)
```

4. **ตัวอย่างการตัดก้อนคลัสเตอร์จริง (Cluster Tokenization Examples — ลำดับ `Visual` ซ้าย→ขวาบนภาพ):**
   - `"สมฺพุทฺธสฺส"` → **`["ส", "มฺพุ", "ทฺธ", "สฺส"]`** *(บนใบลานขอม `ม` ซ้อนเชิง `พ+ุ` เป็นคอลัมน์เดียว ส่วนโทเคนเดี่ยวอย่าง `"มฺ"` ยังลงทะเบียนในพจนานุกรมเพื่อรองรับการแบ่งบรรทัดที่รูร้อยลาน `◯` เช่น `"สมฺ ◯ พุทฺธสฺส"` หรือเอกสารไทยสวมพินทุ)*
   - `"สฺตฺรี"` → `["สฺตฺรี"]` (1 ก้อนคลัสเตอร์: ตัวตั้ง `ส` + เชิงชั้น 1 `ฺต` + เชิงชั้น 2 `ฺร` + สระบน `ี`)
   - `"นโม ตสฺส"` → **`["น", "โ", "ม", " ", "ต", "สฺส"]`** (แยกสระหน้า `โ` เป็นโทเคนอิสระหน้า `"ม"` ตามตำแหน่งบนภาพ)
   - `"พุทฺเธ"` (Logical `ทฺเธ`) → **`["พุ", "เ", "ทฺธ"]`** *(ต้องแปลงจาก `Logical` เป็น `Visual` ก่อนเทรน CTC เสมอ — ดูสะพานแปลงในเอกสาร `10`)*
   - `"สฺมิํ"` → `["สฺมิํ"]` (1 ก้อนคลัสเตอร์: `ส` + `ฺม` + `ิ` + `ํ`)

```typescript
// โครงร่างอัลกอริทึม Canonicalize & Segment สำหรับโหมด thai-khom (ดูโค้ด Logical↔Visual ฉบับเต็มในเอกสาร 10)
export const THAI_KHOM_CLUSTER_REGEX =
  /[\u0E40-\u0E44]|[\u0E01-\u0E2E\u0E2F\u0E30\u0E32\u0E33\u0E45\u0E46\u0E4F\u0E50-\u0E5B](?:\u0E3A[\u0E01-\u0E2E])*\u0E3A?[\u0E31\u0E34-\u0E39\u0E47-\u0E4E\u0E33]*| +|./g;

export function canonicalizeThaiKhomText(raw: string, trimEdges = false): string {
  const nfc = raw.normalize('NFC');
  // ยุบ นิคหิต + สระอา (ที่อาจเกิดจากการแปลงเก่า) กลับเป็น สระอำ เดียว
  const mergedSaraAm = nfc.replace(/\u0E4D([\u0E48-\u0E4B]?)\u0E32/g, '$1\u0E33');
  const collapsed = mergedSaraAm.replace(/[ \t]+/g, ' ');
  return trimEdges ? collapsed.trim() : collapsed; // ไม่ trim ช่องว่างเดี่ยว " " ทิ้งเมื่อใช้ประเมิน Space Token
}
```
*(หมายเหตุ: การจับคู่จริงกับพจนานุกรม `khom_rec_charset.json` ต้องใช้ Greedy Longest-Match จากซ้ายไปขวาเทียบกับตารางคลัสเตอร์ที่ลงทะเบียนไว้ เพื่อให้คลัสเตอร์อย่าง `"มฺ"` หรือ `"สฺตฺรี"` จับก้อนได้ตรงกับ Index ในโมเดล 100%)*

### 2.2 โหมดเสริม (`scriptMode: 'khmer-unicode'` — สำหรับชุดข้อมูลอักษรเขมร)

- ใช้เฉพาะเมื่อโปรเจกต์บันทึกคำปริวรรตด้วย **Khmer Unicode Block (`U+1780–U+17FF`)** และใช้ Coeng `U+17D2`
- แปลงลำดับด้วยกฎมาตรฐานเขมร (`khnormal` / `khmerNormalizer` ที่เรียงลำดับ `Base + (Coeng + Subscript)* + RegisterShifter + Vowel + Sign` และไม่แตกสระผสมผิดรูป)
- **ข้อห้าม:** ห้ามนำชุดข้อมูลโหมด `khmer-unicode` มาผสมลงไฟล์ `train_lines.tsv` หรือ `khom_rec_charset.json` เดียวกับโหมด `thai-khom` (ต้องเทรนคนละโมเดลหรือใช้แนวทาง Routed Specialist ONNX ตามบทเรียนจาก `TIES-IndicOCR-Omni-v1`)

---

## 3. กฎการแปลง Dual-Layer: Diplomatic → HTR Sanitizer

ในเหมรังษี นักอักขรวิทยาพิมพ์ข้อมูลในช่อง **Diplomatic Layer (ชั้นอักขรวิธีเชิงวิชาการ)** ซึ่งมีสัญลักษณ์กำกับบรรณาธิการ, วงเล็บซ้อนหลายรูปแบบ (จาก [`bracketSyntaxRules.ts`](../../src/renderer/src/utils/transliteration/bracketSyntaxRules.ts), [`stackedSyntaxRules.ts`](../../src/renderer/src/utils/transliteration/stackedSyntaxRules.ts)), **ลูกศร 6 ทิศ** (จาก [`directionalSyntaxRules.ts`](../../src/renderer/src/utils/transliteration/directionalSyntaxRules.ts)), และแท็ก DOM (จาก [`syntaxCleaners.ts`](../../src/renderer/src/utils/transliteration/syntaxCleaners.ts))

การสร้าง **HTR Target** ต้องยึดหลัก **"Visual-Faithful Pixel Truth"** — เก็บเฉพาะอักขระที่มีรอยจารปรากฏจริงในแถบภาพบรรทัดนั้น และห้ามลบข้อมูลใน Diplomatic Layer ต้นฉบับ:

| ไวยากรณ์ต้นฉบับ (Diplomatic Layer) | ความหมายทางอักขรวิทยา | การแปลงสู่ HTR Target (`diplomaticToHtrSanitizer`) | QA Status / Flag ที่ระบบติดให้ |
|---|---|---|---|
| แท็ก DOM (`<sup>`, `<b>`, `<br>`, `<span>`, `contenteditable`) | โครงสร้างจัดรูปแบบและเชิงอรรถของ Editor | *(ข้อควรทราบ: `stripTransliterationSyntax()` ใน `syntaxCleaners.ts` ลอกเฉพาะ `span[data-translit-syntax]` กับ `.transliteration-delimiter` จึงไม่ลบ `<sup>`/`<b>`/`<br>`)* **Sanitizer จึงต้องลบโหนด `<sup data-footnote-id>` ทั้งโหนดก่อน** แล้วค่อยถอดแท็ก `<b>`/`<i>`/`<br>` เหลือเฉพาะตัวอักษร | ปกติ |
| `{{คำอธิบาย}}`, `\|\|1r\|\|`, `\|1\|`, `[anchor:gx]` | คำแปล/หมายเหตุผู้ปริวรรต, เลขหน้าลาน, เลขบรรทัด, หมุดเชื่อม | **ลบทิ้งทั้งหมด** (ไม่มีพิกเซลปรากฏในแถบภาพบรรทัด) | ปกติ |
| `{คำผิด ?คำถูก}` | ต้นฉบับจารผิด (`คำผิด`) แต่ผู้วิจัยเสนอคำแก้ (`?คำถูก`) | **เก็บเฉพาะ `คำผิด`** (ยึดสิ่งที่ตาโมเดลเห็นบนพิกเซลจริง 100%) | ปกติ |
| `{-คำ}` | ข้อความที่ผู้วิจัยเห็นว่าไม่ควรมี/เกินมา แต่มีรอยจารจริง | **เก็บ `คำ`** (ถอดวงเล็บ `{-` และ `}` ออก) | ปกติ |
| `<<-คำเดิม +คำแก้>>` | มีการขีดฆ่า/ลบ `คำเดิม` แล้วเขียน `คำแก้` แทน | **ค่าเริ่มต้นเก็บ `คำแก้`** (หากขีดฆ่าทับจนภาพอ่านยาก ระบบติดธงให้ผู้ตรวจเลือก `คำแก้` หรือ `damaged_skip`) | `needs_review` (เมื่อพบสัญลักษณ์ขีดฆ่าซ้อน) |
| `<<-คำ>>`, `<<-?คำ>>` | ข้อความถูกลบ/ขีดฆ่าทิ้งโดยไม่มีคำใหม่ | ใน Phase 1–2 ให้ตัดออก (`damaged_skip`); หากเก็บในรุ่นถัดไปใช้ Atomic Token `Ø` | `damaged_skip` |
| `<<+คำ>>`, `<<+?คำ>>`, `[[คำ]]`, `[คำ]`, `(?คำ)`, `((?คำ))` | ข้อความเติม/แทรก, เลือนรางเดาจากบริบท, พูดซ้ำ | ถอดวงเล็บออกและ **ถอดลูกศร 6 ทิศ (`↖ ↑ ↗ ↙ ↓ ↘`)** ที่นำหน้าออก (สำหรับ `((?คำ))` ให้ตรวจสอบภาพจริงว่าพอมองเห็นร่องรอยอักขระหรือไม่) | ปกติ (ยกเว้นมีลูกศรขึ้น/ลงนอกบรรทัด) |
| `<<++คำ>>`, `<<++?คำ>>` หรือพบลูกศร `↖ ↑ ↗` / `↙ ↓ ↘` ที่เป็นบรรทัดแทรก | คำจารแทรกระหว่างบรรทัด (Interlinear Gloss — `Rule 6–7` ใน `bracketSyntaxRules.ts`) | **แยกเป็น `TextLine` ย่อย** (`SegmOnto: InterlinearLine` + `parentLineId`) ห้ามปนในบรรทัดหลัก (กรณีมี `?` ให้ผู้ตรวจตรวจเทียบภาพว่าอ่านชัดหรือไม่) | `needs_review` → แยก `InterlinearLine` |
| `/ปย/` | สัญลักษณ์ไปยาล / ดอกไม้คั่นคัมภีร์ (`kawi-flower-symbol`) | แปลงเป็น Atomic Symbol ที่ลงทะเบียนใน `khom_rec_charset.json` (เช่น `ฯ` หรือสัญลักษณ์ดอกไม้ที่กำหนด) ห้ามปล่อยสตริง `/ปย/` | ปกติ |
| `^{บน/กลาง/ล่าง^`, `^บน/กลาง/ล่าง}^`, `^บน/กลาง/ล่าง^` | ข้อความเขียนซ้อนกันหลายแถวย่อยในแนวตั้ง | **Flag ห้ามส่งเข้า Line-CTC ตรงๆ** ต้องแยกครอปเป็นบรรทัดย่อยแต่ละชั้น (เพราะ CTC กวาด 1 มิติอ่าน 2 แถวซ้อนไม่ได้) | `needs_review` |
| `◯` | รูร้อยสายสนองกลางใบลาน | **ค่าเริ่มต้น (`holePolicy: 'split'`):** ใช้เป็นจุดตัดแบ่ง `BannwiphatItem` เป็น Segment ซ้าย และ Segment ขวา (ไม่เหลือ `◯` ใน HTR Target) | `hole_split_candidate` |
| `+`, `..`, `…`, `///` | เนื้อลานแตก/ขาด/มอดกิน อ่านไม่ได้ | **Phase 1–2:** ติดธงคัดออกจากชุดเทรน (`damaged_skip`) เพื่อให้ Gradient สะอาด | `damaged_skip` |

---

## 4. มาตรฐานเรขาคณิตภาพบรรทัดใบลาน (Line Geometry & Rectification)

### 4.1 กฎระยะเผื่อขอบภาพ (Margin Policy สำหรับอักษรขอม 6 ชั้น)
เนื่องจากอักษรขอมมีเชิงซ้อน 2 ชั้นด้านล่างและนิคหิต/สระบนด้านบน บ่อยครั้งปัญหา "ทายเชิงตก" เกิดจากการตัดภาพชิดตัวอักษรเกินไป:
- **ความสูงมาตรฐานหลังปรับขนาด (`cropHeightPx`):** **`64 px`** (หรือ `80 px` สำหรับผูกที่จารแน่นมากและมีเชิงซ้อน 2 ชั้นถี่)
- **ระยะเผื่อจากแกนตัวตั้ง (Core Body Height $H_{\text{body}}$):**
  - ขอบบน (Ascender Margin): อย่างน้อย **`+30%`** ของ $H_{\text{body}}$
  - ขอบล่าง (Descender Margin): อย่างน้อย **`+40%`** ของ $H_{\text{body}}$
  - ขอบซ้าย-ขวา: เผื่อข้างละ `12–16 px` ในพิกัดก่อนย่อ เพื่อไม่ให้หางสระหน้าหรือตัวแรก/ตัวสุดท้ายชิดขอบ

### 4.2 ลำดับการประมวลผลภาพที่ถูกต้อง (Rectification Pipeline)
เพื่อขจัดรอยหมึกของบรรทัดบนและบรรทัดล่างที่ห้อยลงมาเกย (Inter-line Overlap) โดยไม่ทำให้มาส์กบิดเบี้ยว การตัดภาพบรรทัดทุกใบใน GT Studio **ต้องทำตามลำดับ 4 ขั้นนี้เท่านั้น**:

```mermaid
flowchart LR
    S1["1. Native Padded Crop\nตัดกรอบเผื่อขอบในพิกัดภาพต้นฉบับ"] --> S2["2. Native Polygon Inpainting\nถมสีพื้นลานเฉลี่ยทับพื้นที่นอก Polygon\n(ทำในพิกัด Native ก่อนหมุนเสมอ!)"]
    S2 --> S3["3. Curved Baseline Rectification\nดัดเส้นโค้งให้ตรงด้วย Piecewise Strip / TPS Unwarp\nตามจุด 8–18 จุดของ Baseline"]
    S3 --> S4["4. Lossless PNG Output\nบันทึกเป็น PNG 24-bit/Grayscale\n(ห้ามบีบอัด JPEG เพื่อรักษาเส้นรอยจาร)"]
```

> [!WARNING]
> **ข้อห้ามเด็ดขาด:** ห้ามหมุนภาพ (`rect.angle` Deskew) ก่อนแล้วค่อยนำ `polygon` ในพิกัดเดิมมาทำ Inpainting (จะทำให้มาส์กตัดทับตัวอักษรผิดตำแหน่ง) และห้ามส่งออกภาพตัดบรรทัดเป็น `.jpg` เพราะรอยแตกของการบีบอัด (JPEG ringing artifacts) ทำให้หัวขอมหยักและจุดพินทุพร่ามัว

### 4.3 นโยบายจัดการรูร้อยสายสนอง (`◯`) และเส้นขอบเขต
1. **นโยบายหลัก — Split at Binding Hole (`holePolicy: 'split'`):** แบ่งบรรทัดที่มีรูร้อยสายสนองกลางหน้าออกเป็น **Segment ซ้าย** และ **Segment ขวา** พร้อมจับคู่ข้อความก่อน `◯` และหลัง `◯` ช่วยป้องกันไม่ให้วงกลมรูร้อยลานรบกวน CTC และป้องกันปัญหา Alignment เลื่อนข้ามช่วงว่างกว้างกลางหน้า
2. **นโยบายเสริม — Puṣpikā / Hole Bridging (`holePolicy: 'token'`):** ใช้เฉพาะกรณีรูแคบมากหรือสำหรับงานวิจัยเปรียบเทียบ โดยลงทะเบียน `◯` เป็น Atomic Token ใน charset หรือคำนวณระยะเชื่อมต่อตามแนวทาง `devanagari-manuscript-ocr` (เฉพาะ `Zone/Page-level` PAGE-XML สามารถระบุ Region ประเภท `BindingHole` ไว้แยกต่างหากได้)

### 4.4 มาตรฐานการจัดการพื้นผิวหลากหลายและขั้วสี (Multi-Surface, Dirty Substrate & Polarity Policy)

เอกสารใบลานและสมุดไทยในเหมรังษีมีความหลากหลายของสีพื้นผิว คราบสกปรก และขั้วสีหมึกอย่างมาก การเตรียมภาพ GT จึงต้องยึดกฎ 4 ข้อต่อไปนี้ (สังเคราะห์จาก `UniLipi`, `DocRes`, `UVDoc`, `OpenThai 2.1`):

1. **ห้าม Hard Binarization (Otsu / Sauvola) เป็นไฟล์ GT ต้นฉบับเด็ดขาด:** การแปลงเป็นภาพขาว-ดำล้วนตั้งแต่ขั้นตอนตัดภาพจะทำลายรอยเหล็กจารที่ตื้น คราบสีทอง/หรดาล และเส้นสระจางอย่างถาวร ให้ส่งออกภาพบรรทัดเป็น **Lossless RGB/Grayscale PNG** เสมอ
2. **การติดป้ายประเภทพื้นผิว (`surfaceType`) และขั้วสี (`polarityMode`) ประจำหน้า/บรรทัด:**

| รหัส `surfaceType` | ลักษณะเอกสารจริง | ขั้วสี (`polarityMode`) | กฎการถมสี Inpaint และ Normalization ก่อนส่งเทรน |
|---|---|---|---|
| **`palm_leaf_inked`** | ใบลานลงหมึกดำ/ล่องชาด บนพื้นน้ำตาล-เหลือง-คล้ำ | `dark_on_light` | ถมพื้นนอก Polygon ด้วย **สีพื้นลานมัธยฐานเฉพาะกรอบ** + เปิด Illumination Flattening เมื่อมีเงามืด |
| **`palm_leaf_uninked`** | ใบลานจารเปล่าไม่ลงหมึก (เส้นนูน/ร่อง) | `dark_on_light` (หลังแปลง RTI) | ใช้ภาพสังเคราะห์แสงเฉียง/Normal Map จากสตูดิโอ **CloudRTI** เป็นภาพต้นทางสำหรับ GT |
| **`samut_black_chalk`** | สมุดไทยดำเขียนด้วยดินสอพอง (สีขาว) หรือหรดาล (สีเหลือง) | **`light_on_dark`** | ถมนอก Polygon ด้วย **สีดำ/เทาเข้มของกระดาษข่อยดำ (ห้ามถมขาว!)** + ใช้ `polarityMode` |
| **`samut_black_gold`** | สมุดไทยดำเขียนด้วยน้ำหมึกรงทอง (สีทองบนพื้นดำ) | **`light_on_dark`** | ถมนอก Polygon ด้วยสีดำของกระดาษ + หาก Invert ขั้วสีให้ **Invert เฉพาะช่องความสว่าง (CIE Lab L-Channel)** เพื่อรักษาคอนทราสต์ทอง-ดำ |
| **`samut_white_degraded`** | สมุดไทยขาว/กระดาษข่อยสกปรก หมึกทะลุหลัง มีคราบ | `dark_on_light` | ถมสีพื้นกระดาษรอบขอบ + ใช้ Illumination Flattening ลดเงา/คราบจาง (แนวทาง `DocRes P_diff`) |

3. **Adaptive Background Polygon Inpainting (แก้ข้อจำกัดการถมสีตายตัว):** ขอบนอก Polygon ที่ตัดทับหมึกบรรทัดบน-ล่างต้องคำนวณ **ค่ามัธยฐาน (Median) ของพิกเซลพื้นหลังเฉพาะในขอบในของกรอบบรรทัดนั้น** แทนการถมสีขาว `255` ตายตัว เพื่อให้สมุดไทยดำยังคงพื้นหลังสีดำสนิทและใบลานสีน้ำตาลไม่เกิดขอบปะสีขาวหลอกตาโมเดล
4. **การจัดการแสงเงาไม่สม่ำเสมอ (Illumination Flattening — บทเรียน `UVDoc` & `DocRes`):** เนื่องจากแสงเงาเพียงอย่างเดียวทำให้ CER พุ่งขึ้นได้ถึง `0.004 → 0.439` ระบบจึงรองรับโหมด **`illuminationFlatten`** แบบไม่ทำลายเส้น (เช่น `P_diff = 255 - |I - P_bg|` สำหรับพื้นสว่าง หรือการลบพื้นหลังความถี่ต่ำใน `OpenThai 2.1`) โดยบันทึกเป็น Flag เสริมใน Manifest เพื่อให้ปรับเทียบผลก่อน-หลังได้

### 4.5 มาตรฐานข้อความไม่ตรงบรรทัด เอียงทแยง แนวตั้ง กลับหัว และโค้งงอ (`0°–360°` Geometry Policy)

สำหรับข้อความที่ไม่ได้วางตัวในแนวนอนตรง เช่น คำแทรกแนวทแยง (`30°–60°`), เลข/หมายเหตุแนวตั้งขอบหน้า (`90°`/`270°`), ข้อความกลับหัว (`180°`), หรือบรรทัดใบลานและสมุดไทยที่โค้ง/หักมุมตามรอยพับ กำหนดมาตรฐานการกำหนดพิกัดและดัดภาพดังนี้:

1. **กฎ Directed Baseline Vector:** ลำดับจุดใน `baseline.points = [p_0, p_1, ..., p_n]` **ต้องลากจากจุดเริ่มต้นการอ่าน (`p_0`) ไปยังจุดสิ้นสุดการอ่าน (`p_n`) เสมอ** เพื่อให้ระบบรู้ทิศทางการอ่านจริงครบ **`0°–360°`** โดยอัตโนมัติ (ไม่สับสนระหว่างแนวตั้ง `90°` กับ `270°` หรือ `0°` กับ `180°`)
2. **เมทริกซ์การเลือกวิธีดัดภาพ 3 ระดับ (`orientationType`):**

| `orientationType` | ตัวอย่างกรณีจริงในใบลานและสมุดไทย | วิธีประมวลผลภาพใน `gtLineRectifierService.ts` |
|---|---|---|
| **`horizontal_straight`** | บรรทัดตรงปกติ (เอียงเล็กน้อย ≤ 10°) | Native Polygon Inpaint → 2-Stage Deskew ตามมุม `baseline` → Lossless PNG |
| **`diagonal_or_vertical`** | ข้อความเอียงทแยง `15°–75°`, แนวตั้งขอบหน้า `90°`/`270°`, หรือกลับหัว `180°` | Native Polygon Inpaint → **Full `0°–360°` Directed Affine Rotation** ด้วยมุม $\theta = -\text{atan2}(y_n - y_0, x_n - x_0)$ → ครอบกรอบชิดและ Lossless PNG |
| **`curved_or_folded`** | บรรทัดใบลานโก่งงอ, ข้อความคร่อมรอยพับสมุดไทย, เส้นคดไม่สม่ำเสมอ | (ทางเลือก: Page-level Dewarp ด้วย `UVDoc`/`docuwarp` ONNX สำหรับหน้ายับหนัก) → Native Polygon Inpaint → **Piecewise Strip / TPS Arc-Length Rectification** ตามจุดโค้ง 8–18 จุด ($\mathbf{c}(s) + v\cdot\mathbf{n}(s)$ แบบ `CURIO`) |

> [!TIP]
> การบังคับทิศทาง `baseline.points` ให้ชี้ตามทิศการอ่านจริง + การใช้ `0°–360°` Directed Affine Deskew ทำให้โมเดล Line-CTC ไม่ต้องสิ้นเปลืองกำลังไปกับการทายข้อความกลับหัวหรือเอียง 45° และลดปัญหาคำอ่านสลับลำดับใน `diagonal` และ `vertical` ลงจนเป็นศูนย์

---

## 5. สเปกมาตรฐานการส่งออก 4 รูปแบบคู่ขนาน (Export Schemas)

GT Studio จะส่งออกชุดข้อมูลจากฐานความจริงเดียวกัน (Single Gold Source) ออกเป็น 4 รูปแบบ เพื่อรองรับทั้งสาย Production ONNX, สาย Classical HTR (`Kraken 7.2` / `party`), สาย VLM และโรงงานข้อมูลสังเคราะห์:

### รูปแบบที่ 1: `cluster-ctc-bundle` (สายหลัก — PaddleOCR `PP-OCRv6` / `OpenOCR SVTRv2`)
โครงสร้างโฟลเดอร์ส่งออก:
```text
dataset_export_bundle/
├── images/
│   ├── ms01_p001_r_l01.png        # Lossless PNG (Rectified + Polygon-Inpainted)
│   └── ...
├── train_lines.tsv                # คั่นด้วย Tab: images/ms01_p001_r_l01.png\tนโม ตสฺส...
├── val_lines.tsv
├── test_lines.tsv
├── khom_rec_charset.json          # พจนานุกรมคลัสเตอร์ที่ตรวจ OOV = 0 แล้ว
├── dataset_manifest.json          # สถิติจำนวนบรรทัด, scriptMode, split seed, checksums
└── configs/
    ├── ppocrv6_khom_h64.yml       # คอนฟิกพร้อมรัน Track A
    └── openocr_svtrv2_khom.yml    # คอนฟิกพร้อมรัน Track B
```

### รูปแบบที่ 2: `page-xml-2019` (สาย Archival & Kraken 7.2 / `party` / `dfine_kraken`)
ยึดตาม XSD `http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15` และคำศัพท์ควบคุม **SegmOnto** เพื่อให้ผ่าน `HTRVX` 100%:
- ระดับ Region (`<TextRegion>` / `<GraphicRegion>`): ใช้ `type="paragraph"` หรือ `"marginalia"` บน XSD Attribute และระบุ SegmOnto Zone ใน `custom="structure {type:MainZone;}"` (`MainZone`, `MarginTextZone`, `MarginTextZone:notes`, `NumberingZone`, `GraphicZone`, และใช้ `<GraphicRegion custom="structure {type:DamageZone:hole;}">` สำหรับรูร้อยสายสนองแทนคำว่า `BindingHole` ที่ไม่มีใน SegmOnto)
- ระดับบรรทัด (`<TextLine>`): **ห้าม**ใส่แอตทริบิวต์ `type` ที่ไม่มีใน XSD และห้ามใช้ `MarginalLine` (ไม่มีใน SegmOnto); ให้ใช้ `DefaultLine` สำหรับทุกบรรทัดทั้งในเขตหลักและเขตขอบหน้า หรือ `InterlinearLine` / `HeadingLine` ผ่าน `custom="readingOrder {index:0;} structure {type:DefaultLine;}"` เพื่อให้ผ่าน `htrvx --segmonto` 100%
- เก็บพิกัดทั้ง `<Coords points="..."/>` (Polygon) และ `<Baseline points="..."/>` (Polyline 8–18 จุด)
- เก็บ `<TextEquiv index="0">` (HTR Target ที่ Canonicalize แล้ว) และสามารถเก็บ `<TextEquiv index="1" conf="...">` (Diplomatic Layer ดิบ) เพื่อเก็บประวัติสมบูรณ์
- แนบไฟล์ `htr-united.yml` และมีสคริปต์เสริมสำหรับแพ็กเป็น **Hugging Face Parquet** (บรรจุ `image`, `text`, `lines[]`, และ `page_xml` ตามมาตรฐาน `dh-unibe/lassberg-letters-htr`)

### รูปแบบที่ 3: `hf-vlm-jsonl` (สายวิจัย Compact VLMs — `Qwen3.5-2B` / `Typhoon OCR V2` / `PaddleOCR-VL-1.6`)
ไฟล์ `train.jsonl` / `val.jsonl` / `test.jsonl` โดยแต่ละบรรทัดเป็น Conversation Record (ระดับหน้า หรือระดับบรรทัด) ที่มี `image_path`, `script_mode`, `reading_order_lines[]` (รองรับกรอบพิกัด Normalize ช่วง `0–1000` แบบ `[x1, y1, x2, y2]` ตามแนวทาง Layout JSON ของ [Typhoon OCR V2](research-library/papers/05_typhoon_ocr2_2611.27494/article.th.md) ควบคู่กับ `ground_truth_markdown` สำหรับวิจัยสาย SFT/GRPO ที่มี GPU เท่านั้น)

### รูปแบบที่ 4: `component-bank` (สายโรงงานข้อมูลสังเคราะห์ `CURIO` + `SADA` + `Intranetr`)
ส่งออก (ก) ภาพชิ้นส่วนอักขระจริงจาก `Intranetr` (`PNG` + `Alpha Mask` + Canonical Cluster Label) และ (ข) ไฟล์ `curvature_profiles.json` ที่สกัดจุด Polyline Baseline โค้งจริงจาก `PL-CurvSeam` เพื่อนำไปสร้างภาพสังเคราะห์ดัดโค้งแบบ `CURIO` (WACV 2026)

---

## 6. ด่าน QA 7 ข้อ, การแบ่งชุดข้อมูล, เมตริก `gCER` และวงจรเร่งผลิต GT

### 6.1 ระบบตรวจ Pre-Flight QA 7 ด่านก่อนอนุญาต Export
GT Studio จะบล็อกการส่งออกหากตรวจพบข้อผิดพลาดใน 7 ด่านต่อไปนี้:
1. **Image Integrity:** ไฟล์ภาพต้นฉบับมีอยู่จริง พิกัด Polygon/Baseline ไม่หลุดออกนอกขนาดภาพกว้าง×ยาว
2. **Margin & Polygon Safety:** มีข้อมูล Polygon หรือ Baseline ครบ และระยะ Margin บน ≥ 25% / ล่าง ≥ 35% ของความสูงตัวตั้ง (แจ้งเตือนหากเสี่ยงเชิงขาด)
3. **CTC Timestep Feasibility:** ตรวจสอบสมการ $\text{clusterCount} \le \lfloor \frac{\text{cropHeight} \times W / H}{4} \rfloor$ เพื่อป้องกัน CTC Loss เป็น `NaN`/`inf` จากภาพที่แคบเกินไปเมื่อเทียบกับจำนวนคลัสเตอร์
4. **Zero-OOV Charset Audit:** คลัสเตอร์ทุกก้อนใน HTR Target ต้องมีอยู่ใน `khom_rec_charset.json` (หรือรายงานรายการ OOV ให้อัปเดตพจนานุกรมก่อน)
5. **Status Purity Gate:** เฉพาะบรรทัดสถานะ `verified_gold` เท่านั้นที่เข้าชุด `Train / Val / Test` (ห้าม `draft`, `ai_suggested`, `damaged_skip` ปนเข้าชุดประเมินผล)
6. **Zero Data Leakage Gate:** ตรวจสอบว่าไม่มี `imageId` หรือโฟลเดอร์ผูกคัมภีร์เดียวกันอยู่ข้ามระหว่าง `train`, `val`, และ `test`
7. **Reading Order & Interlinear Relation Check:** ลำดับ `readingOrder` ไม่ซ้ำซ้อน และบรรทัด `InterlinearLine` ต้องมี `parentLineId` ชี้อย่างถูกต้อง

### 6.2 การแบ่งชุดข้อมูลและการสุ่มสมดุล (Stratified Split & Balanced Pool)
- **Manuscript-Level Stratified Split (80% Train / 10% Val / 10% Test):** แบ่งระดับ "ผูกคัมภีร์ / สำนักลายมือ" เท่านั้น ห้ามสุ่มแบ่งระดับบรรทัดภายในหน้าเดียวกัน (ป้องกันโมเดลจำลายมือและพื้นผิวใบลานของหน้าทดสอบ) พร้อมเกลี่ยคลัสเตอร์หายากให้ปรากฏใน `train`
- **Equal-per-Hand Balanced Sampling (บทเรียนจาก `devanagari-manuscript-ocr`):** ในไฟล์ Manifest ควรติดป้าย `scribe_hand_id` (รหัสลายมือ/ผูก) เพื่อให้ตัวโหลดข้อมูลตอนเทรนสามารถทำ Balanced Sampling (เช่น 3,000 บรรทัด/รอบ แบ่งโควตาเท่าๆ กันตามจำนวนลายมือ) ป้องกันไม่ให้คัมภีร์ที่จารสวยและมีจำนวนหน้ามากกลืนลายมือหายาก

### 6.3 เมตริกวัดผลมาตรฐาน: Grapheme-Cluster CER (`gCER`)
นำแนวคิดจาก `ERL-Labs/grapheme-kit` และ `kailasa-ngpt/gemma-4-31b-tamil-devanagari-ocr` มาใช้โดยวัดผล 3 ค่าคู่กันทุกครั้ง:
- **`gCER` (Grapheme-Cluster CER — เมตริกหลัก):** คำนวณ Edit Distance (Levenshtein) ในระดับ **ก้อนคลัสเตอร์** ตามตัวตัดของ `khomClusterCanonicalizer` (สะท้อนความผิดพลาดจริงเชิงอักขรวิธี เพราะการทายคลัสเตอร์ผิด 1 ก้อนนับเป็น 1 ความผิดพลาด ไม่ใช่บิดเบือนคะแนนจากความยาว Code-point)
- **`cCER` (Code-point CER):** คำนวณระดับ Unicode Code-point เพื่อเทียบกับงานวิจัยภายนอก
- **`WER` (Word Error Rate):** คำนวณระดับคำ (แบ่งด้วยช่องว่าง `" "`)

### 6.4 กลไกเร่งผลิต Ground Truth 5–10 เท่า และเป้าหมายเชิงปริมาณ

| ระยะ | เป้าหมายจำนวนบรรทัดจริง (`verified_gold`) | กลไกการผลิตหลัก | เป้าหมาย `gCER` บน Held-out Test Set |
|---|---|---|---|
| **Phase 1 (Bootstrap)** | **2,000 – 3,000 บรรทัด** (คัด 3–5 ลายมือที่คมชัด, ~400–600 หน้า) + 300k–500k สังเคราะห์ | **Forced Alignment** จากคำปริวรรตที่พิมพ์ไว้แล้วในโปรเจกต์เหมรังษี (`midf-sanskrit-ocr` pattern) + ตรวจผ่าน GT Workbench | **< 8 – 10%** (เพียงพอเปิดใช้เป็น AI ร่างคำอ่าน) |
| **Phase 2 (Active Learning)** | **10,000 – 15,000 บรรทัด** (ขยายครอบคลุมหลายสำนักลายมือ) | ใช้โมเดล Phase 1 อ่านนำร่อง แล้วคัดเฉพาะบรรทัด **Low-Confidence (`< 0.70`)** และ **Rare-Cluster** ส่งเข้าคิวตรวจแก้ | **< 3 – 4%** (ใช้งานช่วยงานวิจัยได้จริง) |
| **Phase 3 (Production Scale)** | **30,000+ บรรทัด** (รวมใบลานชำรุดปานกลาง + สมุดไทยดำ/ขาว) | วนรอบ Active Learning + Hard-Case Mining จาก Confusion Matrix (`HippoCraft` pattern) | **< 1.5 – 2.5%** บนใบลานมาตรฐาน |

> [!CAUTION]
> **นโยบาย Zero-Commercial-AI-Labels:** ห้ามนำข้อความที่เจนจาก LLM เชิงพาณิชย์ (เช่น Gemini / GPT / Claude) มาบันทึกเป็น `verified_gold` โดยเด็ดขาด หากนำมาใช้ช่วยร่างข้อความเบื้องต้นต้องติดสถานะ `ai_suggested` และบังคับให้นักอักขรวิทยาตรวจแก้เทียบพิกเซลใบลานจริงครบทุกบรรทัดก่อนจึงจะปรับเป็น `verified_gold` ได้
