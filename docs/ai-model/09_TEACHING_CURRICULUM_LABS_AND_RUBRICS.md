# หลักสูตรฝึกสอนและชุดปฏิบัติการ 6 บทพร้อมรูบริกให้คะแนน (Teaching Curriculum, Labs 1–6 & Assessment Rubrics)

> **กลุ่มผู้ใช้งานเป้าหมาย:** อาจารย์ผู้สอนระดับปริญญาตรี–โท, นักศึกษามนุษยศาสตร์ดิจิทัล/บรรณารักษศาสตร์/ประวัติศาสตร์/วิทยาการคอมพิวเตอร์, และผู้ประสานงานทีมทำข้อมูล OCR/HTR
> **จุดเด่นของชุดปฏิบัติการ:** ไฟล์ตัวอย่างทั้งหมดในโฟลเดอร์ [labs/README.md](labs/README.md) ปลอดลิขสิทธิ์และปลอดข้อมูลส่วนบุคคล (`Zero PDPA / Synthetic`) 100% พร้อมสคริปต์ตรวจคำตอบแบบอัตโนมัติ

---

## 1. แผนที่รายวิชา 14 สัปดาห์ และเส้นทาง 4 ระดับ (4-Track Syllabus Map)

| กลุ่มผู้เรียน | เป้าหมายการเรียนรู้ | ปฏิบัติการที่แนะนำ | รายงานหลักที่ต้องอ่านควบคู่ |
|---|---|---|---|
| **Track A: ป.ตรี & ผู้เริ่มต้น (0 พื้นโค้ด)** | คัดแยก PDF, วัด x-height, ปิด PDPA, ใช้โปรแกรมเหมรังษีอ่านภาพด้วย `CloudRTI` และ `Transliteration` | **Lab 01, Lab 02, Lab 04 (ส่วนสายตา)** | [05](05_CONTEMPORARY_AND_THAI_DOCUMENT_OCR_GUIDE.md), [07](07_HEMRANGSRI_TODAY_PRACTITIONER_SOP.md), [11](11_BEGINNER_SETUP_ENVIRONMENT_AND_GLOSSARY.md) |
| **Track B: บรรณารักษ์ / นักจดหมายเหตุ** | วางมาตรฐานสแกน FADGI, ใส่แท็ก `SegmOnto` ถูกต้อง, แยก Diplomatic/Critical XML | **Lab 01, Lab 03, Lab 05** | [06](06_PROFESSIONAL_ARCHIVAL_HTR_AND_METADATA_STANDARD.md), [08](08_EVALUATION_ERROR_ANALYSIS_AND_POST_OCR.md) |
| **Track C: นักอักษรศาสตร์ & ผู้เชี่ยวชาญขอม-ไทยโบราณ** | ถอดความ-ปริวรรต `Logical ↔ Visual`, จัดการพินทุ `ฺ`, ตัดเชิงอรรถ `<sup>` | **Lab 03, Lab 04, Lab 06** | [02](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md), [10](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md) |
| **Track D: ป.โท / วิศวกรฝึกโมเดล OCR-HTR** | สังเคราะห์สมุดไทยดำหมึกทอง, สร้าง `khom_rec_dict`, เทรน Cluster CTC, วิเคราะห์ Confusion Matrix | **Lab 01 – Lab 06 ครบชุด** | [01](01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md), [03](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md), [08](08_EVALUATION_ERROR_ANALYSIS_AND_POST_OCR.md), [10](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md) |

---

## 2. ปฏิบัติการที่ 1 (สัปดาห์ 1–2): คัดแยก PDF 4 ประเภทและดักจับ Broken-CMap

- **โฟลเดอร์ไฟล์:** [labs/lab01_pdf_triage/](labs/lab01_pdf_triage/expected_triage_key.json)
- **ไฟล์ที่ใช้:** `sample_native_clean.pdf`, `sample_broken_cmap_sim.pdf`, `sample_scanned_raster_sim.pdf`
- **วัตถุประสงค์:** แยกให้ออกระหว่างไฟล์ที่ดูดข้อความได้ทันที (`Type A`), ไฟล์ฟอนต์ไทยเก่า CMap พัง (`Type B`), และไฟล์สแกนภาพล้วน (`Type C`)

### ขั้นตอนลงมือทำ
1. เปิดโฟลเดอร์ `labs/lab01_pdf_triage/` แล้วลองเปิดไฟล์ PDF ทั้ง 3 ด้วยเบราว์เซอร์ (Edge/Chrome) ลองใช้เมาส์ลากคลุมข้อความแล้ว Copy–Paste ลง Notepad:
   - สังเกตว่าไฟล์ที่ 2 เห็นตัวอักษรบนหน้าจอ แต่เมื่อ Copy ออกมากลายเป็น `µÑÇÍÑ¡ÉÃ` (Mojibake) หรือไม่?
   - สังเกตว่าไฟล์ที่ 3 คลุมข้อความไม่ได้เลยใช่หรือไม่?
2. รันสคริปต์ Python `classify_pdf_page()` จากรายงาน [05](05_CONTEMPORARY_AND_THAI_DOCUMENT_OCR_GUIDE.md) เทียบกับเฉลยใน [expected_triage_key.json](labs/lab01_pdf_triage/expected_triage_key.json):

```python
import pathlib, fitz
# นำเข้าฟังก์ชัน classify_pdf_page จากรายงาน 05 แล้วรันวนทุกไฟล์ *.pdf ใน labs/lab01_pdf_triage/
for pdf_path in sorted(pathlib.Path("labs/lab01_pdf_triage").glob("*.pdf")):
    doc = fitz.open(pdf_path)
    print(pdf_path.name, "->", len(doc[0].get_images()), "imgs | preview:", repr(doc[0].get_text("text")[:45]))
```

3. **เกณฑ์ความสำเร็จ:** จำแนกทั้ง 3 ไฟล์ตรงกับเฉลย (`Type A`, `Type B`, `Type C`) และอธิบายได้ถูกต้องว่าทำไม `Type B` ห้ามใช้วิธี Copy–Paste เด็ดขาด!

---

## 3. ปฏิบัติการที่ 2 (สัปดาห์ 3–4): ตรวจสอบ PDPA, โครงสร้างตาราง HTML และ TEDS

- **โฟลเดอร์ไฟล์:** [labs/lab02_table_teds_and_pdpa/](labs/lab02_table_teds_and_pdpa/pdpa_redaction_checklist.json)
- **ไฟล์ที่ใช้:** `sample_synthetic_gov_notice.svg`, `gt_table_clean.html`, `pred_table_broken.html`, `pdpa_redaction_checklist.json`
- **วัตถุประสงค์:** ระบุจุดเสี่ยง PDPA ก่อนส่งเอกสารขึ้นคลาวด์ และวินิจฉัยความผิดพลาด 4 จุดในการอ่านตาราง

### ขั้นตอนลงมือทำ
1. เปิดภาพจำลอง [sample_synthetic_gov_notice.svg](labs/lab02_table_teds_and_pdpa/sample_synthetic_gov_notice.svg) ด้วยเบราว์เซอร์:
   - ค้นหาข้อมูลส่วนบุคคลจำลองทั้งหมด (`ชื่อสมมติ`, `เลขบัตร 0-0000-...`, `บัญชีธนาคาร`, `เบอร์โทร`) และกำหนดว่ารูปแบบจริงต้องจัดอยู่ใน **PDPA Tier 2 (Offline Only)** หรือ **Tier 3 (Redacted)**
2. เปิดไฟล์ [gt_table_clean.html](labs/lab02_table_teds_and_pdpa/gt_table_clean.html) เทียบกับ [pred_table_broken.html](labs/lab02_table_teds_and_pdpa/pred_table_broken.html) เพื่อจับความผิดพลาดให้ครบ 3 ประเภท:
   - โครงสร้าง `rowspan="2"` หายไปและรวมข้อความ 2 แถวปนกัน (โครงสร้าง Tree เปลี่ยน $\rightarrow$ คะแนน **TEDS** ตก)
   - กับดักจุลภาคทศนิยม `"9,500,00"` แทน `"9,500.00"` (บทเรียนจาก `OpenThai2.1.4`)
   - เลข `9` เพี้ยนเป็น `5` (`12,500.00` แทน `12,900.00`) และแถวสุดท้าย (`8,250.00`) หายไป
3. ตรวจคำตอบกับ [pdpa_redaction_checklist.json](labs/lab02_table_teds_and_pdpa/pdpa_redaction_checklist.json)

---

## 4. ปฏิบัติการที่ 3 (สัปดาห์ 5–7): แก้ไขแท็ก `SegmOnto`, `PAGE-XML`, `ALTO` และ `TEI P5`

- **โฟลเดอร์ไฟล์:** [labs/lab03_archival_segmonto_pagexml/](labs/lab03_archival_segmonto_pagexml/sample_archival_folio_pagexml.xml)
- **ไฟล์ที่ใช้:** `sample_archival_folio.svg`, `bad_segmonto_example.xml`, `sample_archival_folio_pagexml.xml`, `sample_archival_folio_alto.xml`, `sample_archival_folio_tei.xml`
- **วัตถุประสงค์:** อ่านโครงสร้าง XML ทั้ง 3 ตระกูลให้ขาด และแก้บั๊กอนุกรมวิธาน `SegmOnto` ที่พบบ่อย

### ขั้นตอนลงมือทำ
1. เปิดดูภาพ [sample_archival_folio.svg](labs/lab03_archival_segmonto_pagexml/sample_archival_folio.svg) แล้วระบุว่าแต่ละส่วนควรใช้แท็ก `SegmOnto` ใด (เทียบกับ [รายงาน 06](06_PROFESSIONAL_ARCHIVAL_HTR_AND_METADATA_STANDARD.md))
2. เปิดไฟล์ที่มีบั๊ก [bad_segmonto_example.xml](labs/lab03_archival_segmonto_pagexml/bad_segmonto_example.xml) แล้วแก้ข้อผิดพลาด **3 จุด** ให้ถูกต้องตามไฟล์เฉลย [sample_archival_folio_pagexml.xml](labs/lab03_archival_segmonto_pagexml/sample_archival_folio_pagexml.xml):
   - เปลี่ยน `MarginalLine` $\rightarrow$ **`DefaultLine`** (ภายใน `MarginTextZone`)
   - เติมแท็ก `<Baseline points="..."/>` ที่หายไป
   - เปลี่ยน `HoleZone` $\rightarrow$ **`DamageZone:hole`**
3. เปรียบเทียบ [sample_archival_folio_alto.xml](labs/lab03_archival_segmonto_pagexml/sample_archival_folio_alto.xml) (คำต่อพิกัด `<String WC="..."/>`) กับ [sample_archival_folio_tei.xml](labs/lab03_archival_segmonto_pagexml/sample_archival_folio_tei.xml) ดูวิธีบันทึก `<choice><orig>พะญา</orig><reg>พระยา</reg></choice>`

---

## 5. ปฏิบัติการที่ 4 (สัปดาห์ 8–9): ลำดับ `Logical ↔ Visual` ของอักษรขอม & ไทยโบราณ และวิธีเลี่ยง `BL-01..03`

- **โฟลเดอร์ไฟล์:** [labs/lab04_khom_and_ancient_thai/](labs/lab04_khom_and_ancient_thai/sample_logical_vs_visual.tsv)
- **ไฟล์ที่ใช้:** `synthetic_khom_pali_leaf.svg`, `sample_logical_vs_visual.tsv`
- **วัตถุประสงค์:** เข้าใจความแตกต่างระหว่างลำดับเสียง/การปริวรรต (`Logical`) กับลำดับการเรียงก้อนภาพซ้าย→ขวา (`Visual`) พร้อมทดสอบสะพานแปลงจาก [รายงานที่ 10](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md)

### ขั้นตอนลงมือทำ
1. เปิดภาพใบลานจำลอง [synthetic_khom_pali_leaf.svg](labs/lab04_khom_and_ancient_thai/synthetic_khom_pali_leaf.svg) และไล่อ่านคำว่า **"พุทฺเธ"** และ **"สมฺพุทฺธสฺส"**
2. ตอบด้วยปากเปล่าก่อนดูเฉลยใน [sample_logical_vs_visual.tsv](labs/lab04_khom_and_ancient_thai/sample_logical_vs_visual.tsv):
   - *"เมื่อแตก `พุทฺเธ` เป็น Visual Cluster ที่กล้อง CTC มองเห็นซ้ายไปขวา ได้กี่ก้อน และ `เ` อยู่ตรงไหน?"* $\rightarrow$ คำตอบ: **`["พุ", "เ", "ทฺธ"]`**
   - *"เมื่อแตก `สมฺพุทฺธสฺส` ได้ `["ส", "มฺ", "พุ", "ทฺธ", "สฺส"]` หรือ `["ส", "มฺพุ", "ทฺธ", "สฺส"]`?"* $\rightarrow$ คำตอบ: **`["ส", "มฺพุ", "ทฺธ", "สฺส"]`** เพราะ `พ` ห้อยเป็นเชิงซ้อนใต้ `ม`!
3. ทดลองรัน `clean_rich_text_html()` และ `logical_to_visual_khom_clusters()` จาก [รายงาน 10](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md) กับคอลัมน์ `raw_html_export` ในไฟล์ TSV เพื่อพิสูจน์ว่าเลขเชิงอรรถ `<sup data-footnote-id="f1">1</sup>` ถูกลบทิ้งหมดจด (`BL-03`) และสลับ Logical↔Visual กลับมาตรง 100%

---

## 6. ปฏิบัติการที่ 5 (สัปดาห์ 10–11): คำนวณ `CER`, `gCER`, `NED` และ `Confusion Matrix`

- **โฟลเดอร์ไฟล์:** [labs/lab05_evaluation_cer_gcer/](labs/lab05_evaluation_cer_gcer/gt_eval_batch.tsv)
- **ไฟล์ที่ใช้:** `gt_eval_batch.tsv`, `pred_eval_batch.tsv`
- **วัตถุประสงค์:** คำนวณด้วยมือ 1 ข้อ + รันสคริปต์จับ Error ครบทุกประเภท (รวมทั้ง `๙→๕` และ `พะญา→พระยา`)

### ขั้นตอนลงมือทำ
1. คำนวณด้วยมือสำหรับแถว `EV-08` (`GT: ธรรมะ` vs `Pred: ธรมะา`) แล้วนำตัวเลขไปกรอกตรวจใน **เครื่องคิดเลข CER/gCER เชิงโต้ตอบ** ของ [RESEARCHER_ILLUSTRATED_HANDBOOK.html](RESEARCHER_ILLUSTRATED_HANDBOOK.html)
2. รันฟังก์ชัน `evaluate_ocr_pairs()` จาก [รายงานที่ 08](08_EVALUATION_ERROR_ANALYSIS_AND_POST_OCR.md) กับคู่ไฟล์ `gt_eval_batch.tsv` และ `pred_eval_batch.tsv`:
   - ตรวจหาว่าคู่ไหนเกิดจาก LLM Hypercorrection (`พะญา → พระยา`), คู่ไหนเกิดจากเลขไทย (`๒๔๙๖/๙๕ → ๒๔๕๖/๕๕`), คู่ไหนเกิดจาก Unicode ไม่ Normalize (`เเ` และ `\u200B`), และคู่ไหนเกิดจาก HTML `<sup>` leak (`สมฺพุทฺธสฺส1`)

---

## 7. ปฏิบัติการที่ 6 (สัปดาห์ 12–14): สังเคราะห์ภาพสมุดไทยดำหมึกทองแบบปลอดภัยจาก `BL-04`

- **โฟลเดอร์ไฟล์:** [labs/lab06_synthetic_samut_thai/](labs/lab06_synthetic_samut_thai/synthesis_recipe_sample.json)
- **ไฟล์ที่ใช้:** `samut_thai_black_gold_sim.svg`, `synthesis_recipe_sample.json`
- **วัตถุประสงค์:** ออกแบบข้อมูลสังเคราะห์สำหรับสมุดไทยดำอักษรรงทอง โดยไม่ติดกับดักค่าความสว่างพื้นหลัง (`lum > 70`) และ `use_space_char: false`

### ขั้นตอนลงมือทำ
1. เปิดดู [samut_thai_black_gold_sim.svg](labs/lab06_synthetic_samut_thai/samut_thai_black_gold_sim.svg) และ [synthesis_recipe_sample.json](labs/lab06_synthetic_samut_thai/synthesis_recipe_sample.json)
2. ตรวจสอบพารามิเตอร์สำคัญ 3 ค่าตาม [รายงานที่ 03](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) และ [รายงานที่ 10](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md):
   - สีหมึกทอง `RGB (212, 175, 55)` (`#d4af37`) บนพื้น `#141418` (ห้ามใช้ฟังก์ชัน auto-background `lum > 70` ของ `imageProcessingService.ts` ตามเตือน `BL-04`)
   - พจนานุกรม `khom_rec_dict.txt` บันทึกโทเค็น Visual Cluster พร้อมช่องว่าง `" "` ร่วมกับ `use_space_char: false` เพื่อป้องกันหัวถอดรหัส `KhomClusterCTCLabelDecode` ชนกัน
   - สังเคราะห์ภาพจำลองที่คงข้อมูล **2 กลุ่มสคริปต์หลักเท่านั้น (ขอม & ไทยโบราณ)** ไม่ออกนอกขอบเขตโครงการ

---

## 8. เกณฑ์ประเมินผลประจำหลักสูตร (Grading Rubric — รวม 100 คะแนน)

| เกณฑ์ประเมิน | น้ำหนัก | ระดับดีเยี่ยม (90–100%) | ระดับผ่านเกณฑ์ (70–89%) | ต้องแก้ไข (ต่ำกว่า 70%) |
|---|---|---|---|---|
| **1. การคัดแยก PDF & PDPA Triage** | **20%** | แยก PDF 4 แบบ + จับ Type B/D + ชี้จุด PDPA ได้ครบถ้วน 100% ก่อนรันโมเดล | แยก Type A/B/C ถูก แต่ตกหล่นเงื่อนไข Hybrid/Redaction บางจุด | ก๊อปข้อความจาก Type B มาใช้หรืออัปโหลด PII ขึ้น Cloud |
| **2. ความถูกต้องของโครงสร้าง XML & SegmOnto** | **20%** | PAGE-XML/ALTO/TEI ผ่าน XML Schema 100%, ใช้แท็ก SegmOnto ถูกทั้งหมด + มี `<Baseline>` ครบ | XML parse ผ่าน แต่อาจสลับ Region กับ Line เล็กน้อย | ใช้แท็กที่คิดขึ้นเอง (เช่น `MarginalLine`, `HoleZone`) หรือทำ XML พัง |
| **3. อักขรวิธี Logical vs Visual และการล้าง HTML** | **25%** | แปลง `พุทฺเธ` / `สมฺพุทฺธสฺส` ถูกต้อง 100% + ลบ `<sup>` เชิงอรรถก่อนส่งเข้า Dataset (`BL-01..03`) | แยก Cluster ส่วนใหญ่ถูก แต่พลาดตัวสะกดท้ายหรือช่องว่าง | ปน Logical กับ Visual หรือปล่อยตัวเลขเชิงอรรถปนในเฉลย |
| **4. การวัดผล CER/gCER/Confusion Matrix** | **20%** | คำนวณมือและสคริปต์ถูกครบ วิเคราะห์ Error 7 หมวด และวางแผนแก้ตรงจุด | คำนวณ CER ถูก แต่ไม่ได้แยกวิเคราะห์ gCER หรือ Top Confusions | วัดแค่ Accuracy รวมโดยไม่ Normalized หรือปล่อย LLM แก้คำเงียบๆ |
| **5. ความสามารถใช้เหมรังษีคู่เครื่องมือเปิด** | **15%** | ใช้งานฟีเจอร์ `✅` (`CloudRTI`/`CloudAuto`/`CloudIntra`/`Transliteration`) ร่วมกับ `🌐` โดยไม่สับสน `🚧 GT Studio` | ใช้งานโมดูลหลักได้ แต่อาจเข้าใจสับสนระหว่างป้ายสถานะบางจุด | อ้างฟีเจอร์อนาคต (`🚧`) ว่าคลิกใช้ได้แล้วในแอปปัจจุบัน |
