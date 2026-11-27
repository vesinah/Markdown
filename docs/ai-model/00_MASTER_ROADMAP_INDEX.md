# คู่มือแม่บทและแผนที่นำทาง: ทิศทาง AI HTR อักษรขอมปี 2569, มาตรฐาน Ground Truth และพิมพ์เขียวสตูดิโอเหมรังษี

> **สถานะเอกสาร:** เอกสารแม่บทกำหนดทิศทางทางวิชาการและวิศวกรรม (Master Roadmap & Index)  
> **เวอร์ชันซอฟต์แวร์อ้างอิง:** ดูที่ `package.json` ของโปรเจกต์เหมรังษี  
> **ฐานข้อมูลการสังเคราะห์:** ผลสำรวจกรณีศึกษา OCR/HTR ช่วง พ.ค.–พ.ย. 2569 (2026) บน GitHub, Hugging Face และงานประชุมวิชาการ (WACV 2026, EMNLP 2026), เอกสารพิมพ์เขียวเดิม (`khom_ocr_akson_cluster_blueprint.md`), และการตรวจทานซอร์สโค้ดจริงของโปรแกรมเหมรังษี

---

## 0. เริ่มต้นตรงนี้: ลำดับการอ่านเอกสารและคู่มือทั้งหมด (Recommended Reading Order)

หากท่านต้องการศึกษาภาพรวมทั้งหมดอย่างเป็นระบบตั้งแต่ศูนย์จนถึงขั้นเตรียม Ground Truth เทรนโมเดล AI HTR และพัฒนาโปรแกรมเหมรังษี ขอแนะนำให้ไล่อ่านตามลำดับ **5 ขั้นตอน** ดังนี้ครับ:

### ขั้นที่ 1: ปูพื้นฐานความเข้าใจกลไก AI อ่านอักษรขอม (สำหรับผู้เริ่มต้นหรือทบทวนหลักการ)
1. **อ่านไฟล์นี้ (`00_MASTER_ROADMAP_INDEX.md`) ให้จบหน้า** — เพื่อเห็นภาพเป้าหมาย 3 ระยะของเหมรังษีและข้อตัดสินใจเชิงยุทธศาสตร์ทั้งหมดก่อน
2. **อ่านบทที่ 1–3 ของพิมพ์เขียวพื้นฐาน:** [khom_ocr_akson_cluster_blueprint.md](khom_ocr_akson_cluster_blueprint.md) — ปูพื้นฐานเรื่อง OCR vs HTR, กลไก CTC และเหตุผลที่ต้องใช้ **"จับคู่แนวตั้ง (Vertical Grapheme-Cluster CTC)"** กับอักษรขอม 6 ชั้น *(หมายเหตุ: เมื่อถึงบทที่ 6–8 เรื่องการเตรียมข้อมูล, YAML เทรน, และการแปลงสระอำ/ช่องว่าง ให้ยึดมาตรฐานใหม่ในคู่มือ `02`, `03` และ `10` แทน เพราะได้แก้ไขจุดขัดแย้งและบั๊กของ YAML เดิมแล้ว)*

### ขั้นที่ 2: ศึกษาภูมิทัศน์และกรณีศึกษา OCR/HTR ล่าสุดปี 2569 (ไม่ตกเทรนด์)
3. **อ่านคู่มือสำรวจฉบับเจาะลึก:** [01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md](01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md) — ทำความเข้าใจกรณีศึกษาจริงในรอบ 6 เดือนล่าสุดครบทั้งอักษรไทย กัมพูชา เทวนาครี/ใบลาน เฟรมเวิร์ก Kraken 7.2 / PP-OCRv6 / OpenOCR SVTRv2 รวมถึงวิธีจัดการ **พื้นผิวหลากหลาย (สกปรก/ดำ/ขาว/น้ำตาล)** และ **ข้อความโค้ง/เอียงทแยง**
4. **เลือกอ่านต้นฉบับสำคัญในคลังออฟไลน์ (เรียงตามความสำคัญต่อใบลานขอม):** เปิดจากสารบัญกลาง [research-library/INDEX.md](research-library/INDEX.md) หรือเจาะตรง 6 เรื่องแรกที่ควรอ่านก่อน:
   - [UniLipi (arXiv:2608.28195)](research-library/papers/01_unilipi_2608.28195/article.md) — สังเคราะห์ใบลานหลายพื้นผิว + สีหมึกจริง + Auxiliary Count Head
   - [CURIO (WACV 2026)](research-library/papers/02_curio_wacv2026/article.md) — ดัดเส้นโค้งคัมภีร์โบราณและจุดอิ่มตัวข้อมูลสังเคราะห์ `1.0M`
   - [MIDF / eGangotri Sanskrit](research-library/papers/07_midf_sanskrit_ocr/article.md) — สูตร Forced Alignment + Kraken BLLA + PP-OCRv6 ได้ `3.71% CER`
   - [devanagari-manuscript-ocr](research-library/docs/17_devanagari_manuscript_ocr/article.md) — U-Net `0.13 วิ/หน้า`, Puṣpikā Bridging ข้ามรูร้อยเชือก, `pool` Equal-per-Hand
   - [Chakkhu-OCR-Khmer & Netra-OCR](research-library/docs/16_chakkhu_and_netra_khmer/article.md) และ [UKTR (arXiv:2603.00702)](research-library/papers/03_uktr_2603.00702/article.md) — ต้นแบบ Cluster-CTC อักษรซ้อนเชิงใกล้ชิดขอมที่สุด

### ขั้นที่ 3: กำหนดมาตรฐานการเตรียม Ground Truth (ต้องอ่านก่อนผลิตหรือ Export ข้อมูลจริง)
5. **อ่านคู่มือมาตรฐาน GT (SSOT):** [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) — ศึกษามติปิดข้อขัดแย้ง 4 ข้อ, การปรับบรรทัดฐาน 6 ชั้น, กฎแปลงไวยากรณ์ปริวรรต (รวมลูกศร 6 ทิศ), นโยบาย **5 พื้นผิวและขั้วสี (สมุดไทยดำ/ขาว-ใบลาน)**, มาตรฐานมุม `0°–360°`, สเปกไฟล์ส่งออก 4 รูปแบบ และด่าน QA 7 ข้อ
   - *เอกสารต้นฉบับประกอบ:* [DocRes (ลดแสงเงาพื้นผิว)](research-library/papers/08_docres_2405.04408/article.md), [UVDoc (ผลแสงเงาต่อ CER)](research-library/papers/09_uvdoc_2302.02887/article.md), [Meelen & Griffiths (JOHD 2025 — เวิร์กโฟลว์ตรวจทาน GT 3 ชั้น & IAA)](research-library/papers/21_collaborative_htr_johd2025/article.th.md), และ [KBLab (2025 — เปรียบเทียบ Kraken/Transkribus/YOLO+TrOCR และปัญหา Layout 2 คอลัมน์)](research-library/docs/22_kblab_parchment_to_pixel/article.th.md)

### ขั้นที่ 4: วางแผนโรงงานข้อมูลสังเคราะห์และการเทรนโมเดล AI HTR
6. **อ่านคู่มือเทรนโมเดล AI HTR:** [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) — ออกแบบ `khom_rec_charset.json` + 3 ชั้นแก้ปัญหา Long-Tail, โรงงานสังเคราะห์ (`CURIO` + `UniLipi` + `Augraphy` + `Intranetr`), คอนฟิกแยก Track A (`PP-OCRv6 Small`) / Track B (`OpenOCR SVTRv2` & `Kraken 7.2`) / Track C (VLM & Routed ONNX), ชั้นภาษาศาสตร์ 2 เอาต์พุต (`KenLM` ไม่แก้ต้นฉบับ) และ ONNX Inference Guardrails
   - *เอกสารต้นฉบับประกอบ:* [Augraphy 3-Phase Degradation](research-library/docs/14_augraphy/article.th.md), [PP-OCRv6 Technical Report](research-library/papers/11_ppocrv6_2606.13108/article.th.md), [AksonOCR-Lite](research-library/docs/15_aksonocr_lite/article.th.md), [Kraken 7.0–7.2 Ecosystem](research-library/docs/18_kraken7_ecosystem/article.th.md), [Typhoon OCR V2 (`arXiv:2611.27494v2` — Track C VLM/GRPO & `evaluation_thai_ocr`)](research-library/papers/05_typhoon_ocr2_2611.27494/article.th.md), และ [OpenThai 2.1 / Sansar 2B / HippoCraft / TIES](research-library/docs/20_openthai21_sansar_hippocraft/article.th.md)

### ขั้นที่ 5: ลงมือพัฒนา Ground Truth Studio และ HTR Runtime ในโปรแกรมเหมรังษี
7. **อ่านพิมพ์เขียววิศวกรรมซอฟต์แวร์:** [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md) — ตรวจรายงาน Audit โค้ดจริง (จุดที่ต้องซ่อมในท่อ Sharp Polygon+Deskew), โครงสร้างโมดูล `gt-studio` ตามกฎเหล็ก `AGENTS.md`, แนวทางรัน ONNX บน Electron และแผนลงมือทำ **Phase 0 – Phase 4**

### ทางลัด: เลือกอ่านตามภารกิจเร่งด่วน
| เป้าหมายเร่งด่วนของท่านในวันนี้ | เอกสารที่ควรเปิดอ่านทันที |
|---|---|
| **อยากเข้าใจวิธีเตรียมข้อมูล GT อักษรขอมบนใบลาน/สมุดไทยให้ถูกต้อง 100%** | `00` (ข้อ 2–4) → [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) → [UniLipi](research-library/papers/01_unilipi_2608.28195/article.md) & [MIDF](research-library/papers/07_midf_sanskrit_ocr/article.md) |
| **อยากดูวิธีเทรนโมเดลและสร้างข้อมูลสังเคราะห์ที่ทันสมัยที่สุดปี 2569** | [01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md](01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md) (ข้อ 5.6 + 6) → [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) → [CURIO](research-library/papers/02_curio_wacv2026/article.md) & [Augraphy](research-library/docs/14_augraphy/article.md) |
| **อยากสั่งเริ่มพัฒนาโค้ด Phase 0 (Ground Truth Studio) ในเหมรังษี** | [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md) + บทที่ 3–4 ของ [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) |

---

## 1. ภาพรวมวิสัยทัศน์เหมรังษี 3 เป้าหมาย (Goal 1 → Goal 2 → Goal 3)

โปรแกรม **เหมรังษี (Hemrangsri)** ถูกออกแบบมาเพื่อขับเคลื่อนงานอนุรักษ์และวิจัยคัมภีร์ใบลานและสมุดไทยอักษรขอม-ไทยโบราณครบวงจร 3 ระยะต่อเนื่องกัน:

1. **เป้าหมายที่ 1 — โปรแกรมช่วยศึกษาเอกสารโบราณ (ลุล่วงแล้ว):**
   มีระบบแสดงผลภาพความละเอียดสูงแบบคู่ (Dual OpenSeadragon Viewer), ระบบตัดบรรทัดโค้งใบลานอัตโนมัติ (`PL-CurvSeam`), ระบบบรรณวิภัชและเชื่อมโยงหน้า-บรรทัด (`Bannwiphat`), สตูดิโอปริวรรต (`Parivat`) พร้อมไวยากรณ์อักขรวิธีครบถ้วน, และระบบเก็บชิ้นส่วนอักขระ (`Intranetr`)
2. **เป้าหมายที่ 2 — สตูดิโอสร้างและจัดการ Ground Truth (GT Studio) สำหรับส่งออกเทรน AI HTR (ระยะพัฒนาถัดไป):**
   พัฒนาต่อยอดข้อมูลการตัดบรรทัดและคำปริวรรตที่มีอยู่ในโปรเจกต์ `.hemr` ให้ผ่านการคัดกรองเชิงเรขาคณิต, การแปลงไวยากรณ์เชิงทัศนภาพ (Visual-Faithful Sanitization), และการตรวจคุณภาพระดับคลัสเตอร์อักษร เพื่อส่งออกเป็นชุดข้อมูลมาตรฐานพร้อมเทรน (Cluster-CTC Bundle, PAGE-XML 2019-07-15, HF VLM JSONL และ Component Bank)
3. **เป้าหมายที่ 3 — เอนจินรันโมเดล AI HTR อ่านอักษรขอมแบบออฟไลน์ภายในโปรแกรม (ระยะต่อยอด):**
   นำโมเดลที่เทรนสำเร็จ (`khom_rec.onnx` + `khom_rec_charset.json`) มาประมวลผลบนเครื่องผู้ใช้ภายใน Electron โดยไม่ต้องพึ่งพาเซิร์ฟเวอร์ภายนอก พร้อมส่งบรรทัดที่ความมั่นใจต่ำกลับเข้าคิวตรวจแก้ใน GT Studio เพื่อทำ **Active Learning Loop**

```mermaid
flowchart LR
    G1["เป้าหมายที่ 1 (เสร็จแล้ว)\nศึกษาเอกสาร ตัดบรรทัด PL-CurvSeam\nและปริวรรตอักษรขอม-ไทยโบราณ"] --> G2["เป้าหมายที่ 2 (ระยะพัฒนาถัดไป)\nGround Truth Studio\nซ่อมท่อภาพ + Sanitizer + Pre-Flight QA + Export"]
    G2 --> Train["ห้องแล็บเทรนโมเดล AI HTR (Python/GPU)\nSynthetic CURIO + PP-OCRv6 / SVTRv2\nส่งออก khom_rec.onnx + charset.json"]
    Train --> G3["เป้าหมายที่ 3 (ระยะต่อยอด)\nOffline AI HTR Runtime ในเหมรังษี\nอ่านร่างแรก + Confidence Heatmap"]
    G3 -. "Active Learning Loop:\nส่งบรรทัดความมั่นใจต่ำกลับตรวจแก้เป็น Gold GT" .-> G2
```

---

## 2. มติเชิงยุทธศาสตร์จากพลวัตเทคโนโลยีปี 2569 (พ.ค.–พ.ย. 2026)

ในช่วง 6 เดือนล่าสุดของปี 2569 (พ.ค.–พ.ย. 2026) วงการ OCR/HTR สำหรับอักษรตระกูลพราหมี (ไทย เขมร เทวนาครี/สันสกฤต และใบลานเอเชียใต้-อุษาคเนย์) ได้เกิดจุดเปลี่ยนสำคัญที่พิสูจน์แล้วด้วยผลลัพธ์เชิงประจักษ์หลายโครงการ มติเชิงยุทธศาสตร์สำหรับเหมรังษีจึงสรุปได้ดังนี้:

| แกนยุทธศาสตร์ | แนวทางที่เลือกใช้เป็นสายหลัก (Primary Production) | แนวทางคู่ขนานสำหรับวิจัย (Secondary / R&D) | เหตุผลเชิงประจักษ์จากปี 2569 |
|---|---|---|---|
| **1. สถาปัตยกรรมระบบอ่าน** | **Hybrid Modular Pipeline:**<br>Segment ด้วย `PL-CurvSeam` (หรือ Kraken 7.2 BLLA) + อ่านบรรทัดด้วย **Vertical Grapheme-Cluster CTC (`PP-OCRv6 Small` → ONNX CPU)** | **OpenOCR `SVTRv2`**, **Kraken `party`** (Swin+Llama Page-wise), และ **Compact VLM QLoRA** (`Qwen3.5-2B`, `PaddleOCR-VL-1.6`) | `midf-sanskrit-ocr` (ก.ย. 2026) พิสูจน์ว่า Modular Kraken BLLA + PP-OCRv6 ทำได้ **3.71% CER** ชนะ Frontier VLM อย่าง Gemini (~10% CER); ขณะที่ `Chakkhu-OCR-Khmer` (พ.ย. 2026) และ `AksonOCR-Lite` ยืนยันว่า Cluster-CTC ONNX รันเร็วบน CPU โดยไม่เกิด Hallucination |
| **2. การแทนตัวอักษร (Tokenization)** | **Vertical Grapheme-Cluster Tokenization** (`khom_rec_charset.json` 5,000–6,000 คลาส) | **Routed Specialist ONNX Models** (แยกโมเดลตามสภาพเอกสาร เช่น ใบลานรอยจาร vs สมุดไทย) | ยืนยันข้าม 3 สกุลอักษร: ไทย (`AksonOCR-Lite` 2,455 คลัสเตอร์), เขมร (`Chakkhu-OCR-Khmer` 3,402 คลัสเตอร์ / `UKTR` KCC), เทวนาครี (`gemma-4-31b` ใช้เมตริก `gCER` และ `ERL-Labs/grapheme-kit`) |
| **3. การผลิตข้อมูลสังเคราะห์** | **Curvature-Aligned TPS Warping (`CURIO` WACV 2026)** + **Multi-Surface (`UniLipi` + `Augraphy`)** + **Real Component Stitching (`Intranetr` + `SADA`)** | **Diffusion Full-Page Synthesis (`Borg93/diffu2`)** + Render-Back Verifier (`diffu-minicpm-ocr-htr-jev`) | `CURIO` (WACV 2026) และ `UniLipi` (ส.ค. 2569) แก้ปัญหาใบลานโค้งงอและพื้นผิวมีคราบ/สีต่างกันตรงจุด พร้อม `Augraphy` จำลองสมุดไทยดำ/ขาว |
| **4. แหล่งข้อมูลสอน (Label Purity)** | **Human-Verified Gold GT + Forced Alignment** จากคำปริวรรตที่มีอยู่แล้ว (บทเรียน `midf-sanskrit-ocr`) | ห้ามใช้ Commercial LLM Pseudo-Label (`Zero-Commercial-AI-Labels` แบบ `sansar-ocr-2b`) | `sansar-ocr-2b` และ `khmer-pali-ocr` ชี้ชัดว่า VLM เชิงพาณิชย์มัก "แอบแก้อักขรวิธีโบราณ" (Hallucinated Normalization) ให้กลายเป็นภาษาบาลี/เขมรสมัยใหม่ |
| **5. ชั้นภาษาศาสตร์ (Post-OCR)** | **Dual-Output Non-Destructive Layer:** Output A = Diplomatic Raw (ซื่อตรงต่อพิกเซล), Output B = Optional `pyctcdecode` + `KenLM` Suggestion | **Byte-level Post-Correction (`ByT5`)** ประเมินด้วยชุดทดสอบบาลีแนว `ThaiPaliBench` | รักษาความบริสุทธิ์ของข้อมูลอักขรวิทยาโบราณ ไม่ให้ Language Model แอบแก้คำสะกดจริงบนใบลานโดยพลการ |
| **6. พื้นผิวหลากหลายและข้อความเอียง/โค้ง** | **Adaptive Background Inpaint + Full `0°–360°` Directed Deskew / TPS Unwarp** + Illumination Flatten (`DocRes P_diff`) | Optional Page-Level Pre-Dewarp (`UVDoc` / `docuwarp` ONNX 8M) สำหรับหน้าสมุดไทยถ่ายมือถือ | `UVDoc` พิสูจน์ว่าแสงเงาอย่างเดียวดัน CER `0.004 → 0.439`; เอกสารสมุดไทยดำ (`light_on_dark`) ห้ามถมขาวและห้าม Hard Binarize |

---

## 3. การอัปเกรดจากพิมพ์เขียวเดิมสู่มาตรฐานฉบับปี 2569

เอกสารฉบับนี้ไม่ได้เขียนซ้ำพิมพ์เขียวเดิม [`khom_ocr_akson_cluster_blueprint.md`](khom_ocr_akson_cluster_blueprint.md) แต่ได้ทวนสอบข้อเท็จจริงกับโค้ดเบสเหมรังษีและงานวิจัยช่วง พ.ค.–พ.ย. 2569 เพื่อ **แก้ไขจุดบกพร่องและปิดช่องว่างสำคัญ 9 ประการ** ดังนี้:

1. **ปิดข้อขัดแย้ง 4 จุดระหว่างเอกสารเดิมในคลัง `ai-model/`:** กำหนดมติ Single Source of Truth (SSOT) เรื่อง `NFC` + ยุบ `\u0E4D\u0E32 → \u0E33` (ห้ามใช้ `NFKC`), การคง Space Token, การห้ามใช้สตริง `"[MASK]"` 6 ตัวอักษรเข้า CTC, และรูปแบบ PAGE-XML 2019-07-15 ที่ผ่านด่าน `HTRVX` XSD 100%
2. **แยกคอนฟิกการเทรน `PP-OCRv6` และ `OpenOCR SVTRv2` ให้ถูกต้อง:** แก้ไข YAML ต้นแบบในบทที่ 8.5 ของ Blueprint เดิมที่นำพารามิเตอร์ของสองเฟรมเวิร์กมาปนกัน ให้กลายเป็นสเปกที่รันได้จริงทั้ง Track A (`PPLCNetV4 + lightsvtr + NRTRHead`) และ Track B (`SVTRv2: MSR + FRM + SGM`)
3. **ผนวกรวมความก้าวหน้าล่าสุดของ Kraken 7.1–7.2 และงานวิจัยปี 2569:** เพิ่มแนวทาง `Kraken 7.1` (PP-OCRv6-based recognizer) และ `Kraken 7.2` (compound-loss BLLA เทรนบน 11,200 หน้า), `dfine_kraken` (แทน `YALTAI` ที่ถูก Archive), `party`, `CURIO` (WACV 2026), `Chakkhu-OCR-Khmer` / `Lekha-HTR-Khmer`, `devanagari-manuscript-ocr` (1.70% CER ด้วย `pool` balanced sampling + puṣpikā binding-hole bridging), และ `diffu2`
4. **ค้นพบและวางแผนซ่อมท่อตัดภาพ Sharp ของเหมรังษี:** ตรวจพบว่าท่อตัดภาพปัจจุบัน (`snippetIpcService.ts`, `imageProcessingService.ts`, `snippetBatchService.ts`) ปิด `Polygon Inpaint` ทันทีเมื่อมี `baseline` และ `imageCropNativeService.ts` นำ Polygon ที่ยังไม่หมุนไปมาส์กทับภาพที่หมุนแล้ว — จึงออกแบบ `gtLineRectifierService.ts` ที่ทำ **Native Polygon Inpaint ก่อน → Curved Baseline Rectification → Lossless PNG**
5. **แยก Normalizer ใหม่สำหรับ GT Studio:** ตรวจพบว่า `thaiNormalizer.ts` แตกสระอำและไม่รองรับพินทุ (`\u0E3A`) ส่วน `khmerNormalizer.ts` รองรับเฉพาะช่วง Unicode เขมร จึงกำหนดให้สร้าง `khomClusterCanonicalizer.ts` ใหม่โดยรองรับ **`thai-khom` เป็นค่าเริ่มต้นหลัก** และ **`khmer-unicode` เป็นโหมดเสริม** ที่แยกคอนฟิกชัดเจน
6. **รองรับไวยากรณ์ปริวรรตครบทุกกฎรวมลูกศร 6 ทิศ:** ผนวกการจัดการลูกศร `↖ ↑ ↗ ↙ ↓ ↘` จาก `directionalSyntaxRules.ts` และขั้นตอนล้าง DOM จาก `syntaxCleaners.ts` เข้าในสเปก `diplomaticToHtrSanitizer.ts`
7. **แก้ไขสมมติฐานเรื่องคลัง `KenLM`:** ตรวจพบว่าไฟล์ใน `corpora/` ของโค้ดปัจจุบันเป็นเพียงชุดทดสอบ 5–6 รายการ ไม่ใช่คลังขนาดใหญ่สำหรับเทรน N-gram LM จึงวางแนวทางสร้างคลังจากพระไตรปิฎกบาลีเปิด (เช่น CST4 / Pali Canon Unicode) ร่วมกับฐานข้อมูลโปรเจกต์ `.hemr` จริง
8. **ยึดหลัก Zero-Schema-Breakage กับฐานข้อมูล SQLite ของเหมรังษี:** เก็บข้อมูล GT ระดับบรรทัดลงใน `BannwiphatItem.metadata.gt` และลงทะเบียนการตั้งค่า GT ระดับโปรเจกต์ตามกลไก `CONSOLIDATED_CORE_PROJECT_KEYS` และ `resetAllStores.ts` อย่างเคร่งครัด
9. **รองรับพื้นผิวหลากหลาย (ใบลาน/สมุดไทยดำ-ขาว/พื้นสกปรก) และข้อความเอียงทแยง/โค้งงอ (`0°–360°`):** เพิ่มแนวทางจาก `UniLipi`, `DocRes`, `UVDoc`/`docuwarp`, `Augraphy`, และ `MonkeyOCRv2` — ใช้ Adaptive Background Polygon Inpaint (ไม่ถมขาวตายตัว), Illumination Flattening (`DocRes P_diff`), Polarity Normalization/Augmentation และ Directed Baseline Vector (`0°–360°`) + TPS Unwarp (รายละเอียดในเล่ม `01` ข้อ 5.6, เล่ม `02` ข้อ 4.4–4.5, เล่ม `03` ข้อ 2–3, และเล่ม `04` ข้อ 2.1–2.3)

---

## 4. มติมาตรฐานระบบรหัส Unicode เป้าหมาย (Dual Script Mode Policy)

เพื่อรองรับข้อมูลโครงการเหมรังษีที่บันทึกคำปริวรรตอักษรขอมเป็นอักษรไทย+พินทุเป็นหลัก ขณะเดียวกันก็เปิดทางสำหรับชุดข้อมูลวิจัยที่ใช้รหัสอักษรเขมรโดยไม่ปะปนกัน จึงกำหนดการตั้งค่าระดับโปรเจกต์ (`GtProjectConfig.scriptMode`) ดังนี้:

| โหมด (`scriptMode`) | ช่วงรหัส Unicode ที่อนุญาต | เครื่องหมายซ้อนเชิง | นโยบายการเรียงลำดับและการปรับบรรทัดฐาน |
|---|---|---|---|
| **`thai-khom` (ค่าเริ่มต้นหลัก)** | Thai Block (`U+0E00–U+0E7F`) + ช่องว่างมาตรฐาน + Atomic Symbols ที่ลงทะเบียน | **พินทุ (`U+0E3A`)** | บังคับ `NFC` + ยุบ `\u0E4D\u0E32 → \u0E33` (สระอำ) + เรียง 6 ชั้นตามมาตรฐาน `khom_rec_charset.json` |
| **`khmer-unicode` (โหมดเสริมทางเลือก)** | Khmer Block (`U+1780–U+17FF`) + ช่องว่างมาตรฐาน + Atomic Symbols ที่ลงทะเบียน | **เชิง / Coeng (`U+17D2`)** | ใช้ตัวปรับลำดับมาตรฐานเขมร (`khnormal` / `khmernormalizer`) แยกไฟล์พจนานุกรม (`khmer_rec_charset.json`) และห้ามรวมชุดเทรนปนกับโหมด `thai-khom` |

---

## 5. สารบัญชุดคู่มือและเส้นทางการอ่าน (Documentation Map — ครบ 3 สายงาน & หลักสูตรสอน)

ชุดคู่มือนี้ขยายขอบเขตจากสายใบลานขอมให้ครอบคลุม **เอกสารร่วมสมัย + เอกสารจดหมายเหตุ + เอกสารโบราณ (ขอม & ไทยโบราณ)** รวมถึงคู่มือปฏิบัติการจริงบนโปรแกรมเหมรังษีวันนี้, การคำนวณวัดผล, และหลักสูตรสอนนักศึกษา ป.ตรี–โท โดยมีคู่มือภาพประกอบกลางอยู่ที่ [RESEARCHER_ILLUSTRATED_HANDBOOK.md](RESEARCHER_ILLUSTRATED_HANDBOOK.md) ([ฉบับ HTML โต้ตอบ](RESEARCHER_ILLUSTRATED_HANDBOOK.html)):

```mermaid
flowchart TD
    H["RESEARCHER_ILLUSTRATED_HANDBOOK.md (.html)\nคู่มือภาพประกอบฉบับนักวิจัยและผู้สอน 1 เล่มจบ"] --> M0["00_MASTER_ROADMAP_INDEX.md\nภาพรวมยุทธศาสตร์และสารบัญกลาง"]
    M0 --> M11["11_BEGINNER_SETUP_ENVIRONMENT_AND_GLOSSARY.md\nตั้งค่า Windows/Colab/WSL2 + 30 คำศัพท์"]
    M0 --> M1["01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md\nสำรวจเทคโนโลยี OCR/HTR ปี 2569"]
    M1 --> M5["05_CONTEMPORARY_AND_THAI_DOCUMENT_OCR_GUIDE.md\nสายเอกสารร่วมสมัย & PDF 4 แบบ"]
    M1 --> M6["06_PROFESSIONAL_ARCHIVAL_HTR_AND_METADATA_STANDARD.md\nสายจดหมายเหตุ FADGI/IIIF/XML/PDPA"]
    M1 --> M2["02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md\nมาตรฐาน Ground Truth อักษรขอม (SSOT)"]
    M1 --> M3["03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md\nคู่มือเทรน AI HTR"]
    M2 --> M10["10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md\nสเปก Python 3.12 + Logical vs Visual + ไทยโบราณ"]
    M3 --> M10
    M2 --> M4["04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md\n🚧 แผนสถาปัตยกรรม GT Studio (อนาคต)"]
    M0 --> M7["07_HEMRANGSRI_TODAY_PRACTITIONER_SOP.md\n✅ คู่มือปฏิบัติการเหมรังษีรุ่นปัจจุบัน"]
    M0 --> M8["08_EVALUATION_ERROR_ANALYSIS_AND_POST_OCR.md\nคำนวณ CER/gCER/TEDS & Confusion Matrix"]
    M8 --> M9["09_TEACHING_CURRICULUM_LABS_AND_RUBRICS.md\nหลักสูตร ป.ตรี-โท & Labs 1-6 + labs/"]
```

| เอกสาร | หัวข้อสำคัญภายในเล่ม | เหมาะสำหรับบทบาทใด |
|---|---|---|
| [RESEARCHER_ILLUSTRATED_HANDBOOK.md](RESEARCHER_ILLUSTRATED_HANDBOOK.md) ([HTML](RESEARCHER_ILLUSTRATED_HANDBOOK.html)) | **คู่มือฉบับมีภาพประกอบ 1 เล่มจบ (5 ภาค · 12 บท · 6 ภาคผนวก + 30 SVG):** เชื่อมโยงทุกสายงานสำหรับผู้ไม่มีพื้นฐานและนักศึกษา ป.ตรี–โท | ผู้อ่านทุกคน, ผู้เรียน, ผู้ช่วยวิจัย |
| [01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md](01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md) | ทำเนียบโปรเจกต์/โมเดล/ชุดข้อมูลปี 2569 ครบ 4 กลุ่ม (ไทย, กัมพูชา, เทวนาครี/ใบลาน, Kraken 7.2 / Party / PP-OCRv6 / OpenOCR / diffu2 / VLMs) และการสังเคราะห์ | หัวหน้าโครงการ, นักวิจัย AI, นักอักขรวิทยา |
| [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) | มติปิดข้อขัดแย้ง 4 ข้อ, Canonicalizer 6 ชั้น, Sanitizer 13 กฎ, มาตรฐาน 5 พื้นผิวและมุม `0°–360°`, PAGE-XML 2019 ผ่าน SegmOnto, QA 7 ข้อ, `gCER` | นักอักขรวิทยา, วิศวกรข้อมูล |
| [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) | `khom_rec_charset.json`, 4 ชั้นแก้ Long-Tail, โรงงานสังเคราะห์, Track A/B/C, KenLM Non-Destructive, ONNX Inference Guardrails | วิศวกร AI / ML Engineer |
| [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md) | **🚧 แผนพัฒนาอนาคต:** Audit ซอร์สโค้ดจริง, สถาปัตยกรรม `gt-studio`, ONNX on Electron, แผน Phase 0–4 และ Backlog โค้ดเบส | สถาปนิกซอฟต์แวร์, นักพัฒนา Electron |
| [05_CONTEMPORARY_AND_THAI_DOCUMENT_OCR_GUIDE.md](05_CONTEMPORARY_AND_THAI_DOCUMENT_OCR_GUIDE.md) | PDF 4 ชนิด + กับดักฟอนต์ไทยเก่า CMap พัง, `DPI` vs `x-height`, `Typhoon OCR 2`/`OpenThai 2.1`/`AksonOCR-Lite`, ตาราง `TEDS/CDM`, เอกสารยาวร้อยหน้า | สายเอกสารร่วมสมัย, นักศึกษา ป.ตรี–โท |
| [06_PROFESSIONAL_ARCHIVAL_HTR_AND_METADATA_STANDARD.md](06_PROFESSIONAL_ARCHIVAL_HTR_AND_METADATA_STANDARD.md) | มาตรฐาน `FADGI 1–4 Star`, `ISO 19264-1`, `TIFF/PDF-A`, `IIIF 3.0`, `METS/ALTO/PAGE/TEI P5`, `Dublin Core`, `SegmOnto`, `eScriptorium`/`Transkribus`, `IAA`, `PDPA` | บรรณารักษ์, นักจดหมายเหตุ, นักมนุษยศาสตร์ดิจิทัล |
| [07_HEMRANGSRI_TODAY_PRACTITIONER_SOP.md](07_HEMRANGSRI_TODAY_PRACTITIONER_SOP.md) | **✅ คู่มือปฏิบัติงานจริงบนเหมรังษีวันนี้:** `Library` → `Works` → `CloudAuto` → `Bannwiphat` → `CloudRTI` → `CloudIntra/Intranetr` → `Parivat` → `DocSimulation` → `Texts` → `Research` พร้อมวิธีหลบข้อจำกัดปัจจุบัน | ผู้ใช้เหมรังษีทุกคน, ผู้ช่วยวิจัย |
| [08_EVALUATION_ERROR_ANALYSIS_AND_POST_OCR.md](08_EVALUATION_ERROR_ANALYSIS_AND_POST_OCR.md) | คำนวณ `Levenshtein`, `CER`/`gCER`/`WER`/`TEDS` ด้วยมือ, อ่าน `Confusion Matrix`, `Error Propagation`, `HippoCraft`, และ `Zero Silent Overwrite` | นักศึกษา ป.โท, หัวหน้าทีม, วิศวกร QA |
| [09_TEACHING_CURRICULUM_LABS_AND_RUBRICS.md](09_TEACHING_CURRICULUM_LABS_AND_RUBRICS.md) | หลักสูตรสอน 4 ระดับ + **Labs 1–6** คู่กับโฟลเดอร์ชุดตัวอย่าง [labs/](labs/README.md) + เฉลยและเกณฑ์ให้คะแนน Rubric 0–3 | อาจารย์ผู้สอน, หัวหน้าโครงการ |
| [10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md) | สเปกพหุอักษร (ขอม + สุโขทัย/ฝักขาม/ไทยน้อย/ไทยย่อ), `Logical vs Visual`, โค้ด Python 3.12 ผ่านรันจริง, สีรงทอง RGB, `dict.txt`, `UTN #61`, Backlog โค้ด | วิศวกร AI, นักอักขรวิทยาเชิงคำนวณ |
| [11_BEGINNER_SETUP_ENVIRONMENT_AND_GLOSSARY.md](11_BEGINNER_SETUP_ENVIRONMENT_AND_GLOSSARY.md) | คู่มือตั้งค่าบน Windows 3 ระดับ (`GUI / Colab / WSL2`), สเปกเครื่อง, แก้ปัญหาเบื้องต้น, และพจนานุกรม 30 คำ | ผู้ไม่มีพื้นฐานด้านโปรแกรมมิ่ง |
| [research-library/INDEX.md](research-library/INDEX.md) | **คลังบทความวิจัยและเอกสารเทคนิคออฟไลน์ (22 รายการ — แปลไทยสมบูรณ์ `article.th.md` ครบ 22/22):** PDF ต้นฉบับ (14 ฉบับ) + บทความ + ภาพประกอบ **450 ภาพ** | ทุกบทบาท (อ่านอ้างอิงต้นฉบับแบบออฟไลน์) |
