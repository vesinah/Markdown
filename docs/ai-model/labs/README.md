# ชุดฝึกปฏิบัติการปลอดลิขสิทธิ์และปลอด PDPA (`Hemrangsri AI-HTR Labs`)

> **หลักฐานจริยธรรมข้อมูล:** ไฟล์ทั้งหมดในโฟลเดอร์ `labs/` นี้สร้างขึ้นใหม่เพื่อการศึกษา (**Synthetic / Public-Domain Simulation 100%**) ไม่มีข้อมูลส่วนบุคคลของบุคคลจริง ไม่มีเลขบัตรประชาชนจริง ไม่ละเมิดลิขสิทธิ์หนังสือหรือคลังใดๆ นิสิตนักศึกษารวมถึงผู้สอนสามารถแจกจ่าย ทำซ้ำ และทดลองแก้ไขได้เต็มที่ในชั้นเรียน
> **หลักสูตรและเฉลยครบชุด:** อ่านวิธีทำและเกณฑ์ให้คะแนนทั้ง 6 ปฏิบัติการใน [../09_TEACHING_CURRICULUM_LABS_AND_RUBRICS.md](../09_TEACHING_CURRICULUM_LABS_AND_RUBRICS.md)

---

## แผนที่ชุดไฟล์ตัวอย่างทั้ง 6 ปฏิบัติการ

| ปฏิบัติการ | โฟลเดอร์ย่อย | ไฟล์ตัวอย่างภายใน | สายงาน / ระดับ |
|---|---|---|---|
| **Lab 01: คัดแยก PDF 4 ประเภท & ตรวจ Broken-CMap** | [lab01_pdf_triage/](lab01_pdf_triage/expected_triage_key.json) | `sample_native_clean.pdf`, `sample_broken_cmap_sim.pdf`, `sample_scanned_raster_sim.pdf`, `expected_triage_key.json` | ร่วมสมัย · ป.ตรี (สัปดาห์ 1–2) |
| **Lab 02: ปิดบัง PDPA, สกัดตาราง HTML & วัด TEDS** | [lab02_table_teds_and_pdpa/](lab02_table_teds_and_pdpa/pdpa_redaction_checklist.json) | `sample_synthetic_gov_notice.svg`, `gt_table_clean.html`, `pred_table_broken.html`, `pdpa_redaction_checklist.json` | ร่วมสมัย · ป.ตรี–โท (สัปดาห์ 3–4) |
| **Lab 03: กายวิภาค SegmOnto, PAGE-XML, ALTO & TEI P5** | [lab03_archival_segmonto_pagexml/](lab03_archival_segmonto_pagexml/sample_archival_folio_pagexml.xml) | `sample_archival_folio.svg`, `sample_archival_folio_pagexml.xml`, `bad_segmonto_example.xml`, `sample_archival_folio_alto.xml`, `sample_archival_folio_tei.xml` | จดหมายเหตุ · ป.โท (สัปดาห์ 5–7) |
| **Lab 04: อักษรขอม & ไทยโบราณ Logical ↔ Visual** | [lab04_khom_and_ancient_thai/](lab04_khom_and_ancient_thai/sample_logical_vs_visual.tsv) | `synthetic_khom_pali_leaf.svg`, `sample_logical_vs_visual.tsv` | เอกสารโบราณ · ป.โท/ทีมเหมรังษี (สัปดาห์ 8–9) |
| **Lab 05: วัดผล CER / gCER & Confusion Matrix** | [lab05_evaluation_cer_gcer/](lab05_evaluation_cer_gcer/gt_eval_batch.tsv) | `gt_eval_batch.tsv`, `pred_eval_batch.tsv` | ทุกสายงาน · ป.ตรี–โท (สัปดาห์ 10–11) |
| **Lab 06: สังเคราะห์สมุดไทยดำหมึกทอง (BL-04 Safe)** | [lab06_synthetic_samut_thai/](lab06_synthetic_samut_thai/synthesis_recipe_sample.json) | `samut_thai_black_gold_sim.svg`, `synthesis_recipe_sample.json` | เอกสารโบราณ · วิจัยขั้นสูง (สัปดาห์ 12–14) |
