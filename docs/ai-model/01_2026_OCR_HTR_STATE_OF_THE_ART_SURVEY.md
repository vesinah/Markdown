# รายงานสำรวจเทคโนโลยีและกรณีศึกษา OCR / HTR ปี 2569 (พ.ค.–พ.ย. 2026) — ฉบับเจาะลึกเชิงปฏิบัติการ

> **วัตถุประสงค์:** รวบรวมและถอดรหัสกระบวนการทำงานเชิงลึกรายโปรเจกต์ของระบบ OCR และ HTR ในช่วง **6 เดือนล่าสุดของปี 2569 (พ.ค.–พ.ย. 2026)** จากการเข้าสำรวจ Repository บน GitHub, Model/Dataset Cards บน Hugging Face, ไฟล์ Config YAML, Release Notes และเอกสารวิจัยบน arXiv / CVF Open Access โดยตรง — ครอบคลุมตั้งแต่ **วิธีเตรียมข้อมูล ปริมาณข้อมูลจริง สถาปัตยกรรมและพารามิเตอร์การเทรน ผลวัดความแม่นยำ/ความเร็ว ไปจนถึงบทเรียนที่นำไปประยุกต์ใช้กับอักษรขอมบนใบลานในโปรแกรมเหมรังษี**  
> **เอกสารแม่บทที่เกี่ยวข้อง:** [00_MASTER_ROADMAP_INDEX.md](00_MASTER_ROADMAP_INDEX.md) | [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) | [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) | [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md)

---

## หมายเหตุด้านระเบียบวิธีวิจัยและความโปร่งใสของข้อมูล (Verification Transparency)

ข้อมูลตัวเลข สูตร Loss ค่า Hyperparameters และผลการทดสอบทั้งหมดในเอกสารฉบับนี้สกัดจากหน้าเว็บต้นทางโดยตรงในวันที่ 25 พฤศจิกายน 2569 โดยมีข้อสังเกตด้านการเข้าถึงแหล่งข้อมูลดังนี้:
- **แหล่งข้อมูลที่เข้าถึงและตรวจสอบโดยตรง:** `github.com`, `raw.githubusercontent.com`, `huggingface.co`, `arxiv.org`, `ihdia.iiit.ac.in` และ `openaccess.thecvf.com`
- **จุดที่ต้องระบุความโปร่งใส:**
  1. หากเอกสารต้นทางของโปรเจกต์ใดไม่ได้เปิดเผยรายละเอียดบางหัวข้อ (เช่น ไม่ปล่อยชุดข้อมูลเทรนหรือค่า Learning Rate) รายงานนี้จะระบุชัดเจนว่า **"ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง"** โดยไม่คาดเดาเติมแต่งตัวเลข
  2. รีโพ `github.com/tadad/midf-sanskrit-ocr` คืนค่า HTTP 404 (โค้ด เปเปอร์ `paper/manuscript.tex` และไฟล์คอนฟิกจริงทั้งหมดเผยแพร่อยู่บน `huggingface.co/tadad/midf-sanskrit-ocr` และ `huggingface.co/datasets/tadad/midf-egangotri-sanskrit`)
  3. รีโพ `github.com/NDarayut/Netra-OCR-V2` คืนค่า HTTP 404 (ตรวจสอบผ่าน `huggingface.co/Darayut/netra-ocr-v2` โดยตรง)
  4. ชุดข้อมูล `huggingface.co/datasets/fwgpiyawudk/Thai_e-Government_Procurement_OCR` เป็น Gated Dataset ที่ต้องล็อกอินขอสิทธิ์ จึงอ่านได้เฉพาะ Metadata สาธารณะและรายชื่อไฟล์ Parquet ใน `/tree/main/data`
  5. เอกสาร `arXiv:2611.27494v2` (`Typhoon OCR V2`) ได้นำเข้าไฟล์ PDF ฉบับเต็มครบทั้ง 22 หน้า (รวมภาคผนวก A–I และตารางที่ 1–13) และแปลเป็น [article.th.md](research-library/papers/05_typhoon_ocr2_2611.27494/article.th.md) แล้ว ทำให้ยืนยันพารามิเตอร์ SFT/GRPO (`Table 6`), `12,993` GRPO prompts (`Table 7`), กฎรางวัล 8 ตระกูล (`Table 8`), สถิติกู้คืนหน้า (`Table 11`) และการตรวจปนเปื้อน MD5 `367,000` ไฟล์ (`Appendix E`) ได้ครบถ้วน ส่วนโค้ดในรีโพ `github.com/srn-source/evaluation_thai_ocr` และ `srn-source/typhoon-ocr2` อ้างอิงขอบเขตและคำสั่งใช้งานจากภาคผนวก E ของเปเปอร์และ Model Card บน Hugging Face เป็นหลัก (เนื่องจากไม่ได้เชื่อมต่อ GitHub CLI `gh` ในสภาพแวดล้อมเครื่อง)

---

## 1. ภาพรวมแนวโน้มใหญ่ของวงการ OCR / HTR ในช่วง พ.ค.–พ.ย. 2569

จากการเปรียบเทียบโปรเจกต์กว่า 40 โครงการข้าม 4 สกุลอักษรและเครื่องมือสากลในปี 2569 พบจุดเปลี่ยนทางวิศวกรรมที่สำคัญยิ่ง 5 ประการ:

1. **Grapheme-Cluster / Akshara Tokenization กลายเป็นมาตรฐานจริงของอักษรซ้อนเชิง:** ทั้งสายไทย (`AksonOCR-Lite` 2,455 คลาส), เขมร (`Chakkhu-OCR-Khmer` 3,402 คลาส, `UKTR` 11,899 คลาส, `Netra-OCR` 2,101 คลาส), และเทวนาครี (`gemma-4-31b` ใช้เมตริก `gCER`, `ERL-Labs/grapheme-kit`) ยืนยันตรงกันว่าการอ่านทั้งเสาแนวตั้งใน 1 จังหวะลดข้อผิดพลาดเรื่องลำดับสระและเชิงซ้อนได้เด็ดขาด
2. **Modular HTR เอาชนะ Frontier VLM ขาดลอยบนเอกสารโบราณ:** `MIDF Sanskrit OCR` (ก.ย. 2569) ใช้ Kraken BLLA + PP-OCRv6 ทำได้ **3.71% CER** (3.45–3.55% บน `M00638`) ชนะ Gemini 3.1 Pro Preview (**9.86% CER**) และทิ้งห่างเอนจินเก่า (30–48% CER); ขณะที่ `devanagari-manuscript-ocr` (พ.ย. 2569) ใช้ U-Net + CNN-BiLSTM CTC ทำได้ถึง **1.70% CER** จากข้อมูลจริงเพียง ~4,200–4,500 บรรทัด
3. **จุดอิ่มตัวของข้อมูลสังเคราะห์และความสำคัญของการดัดโค้ง:** งานวิจัย `CURIO` (WACV 2026) พิสูจน์ว่าการขยายข้อมูลสังเคราะห์แบบดัดโค้งบนพื้นหลังจริง (`CBA`) จาก 0.1M → 1.0M บรรทัดลด CER จาก 10.4%/14.8% เหลือ 6.9%/9.1% แต่เมื่อเพิ่มเป็น 2.5M และ 5.0M กราฟกลับนิ่งสนิท ชี้ว่า **"คุณภาพความเหมือนจริงของความโค้งและพื้นผิวสำคัญกว่าปริมาณบรรทัดสังเคราะห์มหาศาล"**
4. **ข้อควรระวังในการรวมโมเดล (Model Merging) และ VLM Hallucination:** `TIES-IndicOCR-Omni-v1` (พ.ย. 2569) พิสูจน์ว่าการนำน้ำหนักโมเดลต่างสกุลอักษรมารวมกันทำให้ CER พังจาก `0.0998` เป็น `1.0000` จึงต้องใช้ **Routed Specialist ONNX** แทน; ส่วน `ByT5-Sanskrit` เผยว่าตัวแก้คำผิดหลัง OCR แอบแก้บรรทัดที่ถูกอยู่แล้วถึง **~11%**; และสายคัมภีร์โบราณ (`Sansar OCR 2B`, `Khmer-Pali OCR`) ห้ามใช้ฉลากจาก LLM เชิงพาณิชย์เพื่อป้องกันอคติการแอบเปลี่ยนอักขรวิธีโบราณ
5. **Kraken รุ่นที่ 7.0–7.2 ยกเครื่องสู่สถาปัตยกรรมยุคใหม่:** Kraken 7.1 (ส.ค. 2569) เปลี่ยนแกนตัวอ่านเป็นแนว **PP-OCRv6** (Tiny/Small/Medium) และรุ่น 7.2 (พ.ย. 2569) อัปเกรด BLLA Segmentation ด้วย compound loss บน 11,200 หน้า (รวมอักษรนอกละติน) คู่กับปลั๊กอิน `dfine_kraken` (แทน `YALTAI`), `party` (อ่านทั้งหน้าด้วย Swin + Llama), และ `diffu2` (สร้างหน้าสังเคราะห์ 2 MP ด้วย Diffusion)

---

## 2. กลุ่มอักษรไทย (Thai OCR / HTR — 7 กรณีศึกษาเจาะลึก)

### ตารางสรุปเปรียบเทียบกรณีศึกษากลุ่มอักษรไทย
| โครงการ / โมเดล | สถาปัตยกรรมหลัก | ปริมาณข้อมูลฝึกสอน | รูปแบบ GT / Token | ผลลัพธ์ความแม่นยำ & ความเร็วเด่น |
|---|---|---|---|---|
| **AksonOCR-Lite** | Modular 7 โมดูล (~81M) + `PP-OCRv6_tiny_rec` (1.5M) | ไม่ได้เปิดเผย (469 crops ประเมินผล) | **2,455 คลาส** (2,149 คลัสเตอร์ไทย) | `MDPBench-th` 85.6 (`--dewarp`), `pv_hi` 88.6% exact, **8.1 ms/บรรทัด CPU** |
| **Typhoon OCR V2 (2B/0.8B)** | Qwen3.5 VLM (SFT + **LoRA GRPO**) + EAGLE-3 | **420,327** ตัวอย่าง SFT (34.9% ไทย) + **12,993** Prompts GRPO | Layout JSON 13 หมวด → Markdown | 2B (4-run avg): `MDPBench` 79.3 (**80.7 TH**), `ThaiOCRBench` **59.91**, `OmniDoc v1.6` 90.97, GRPO ลด Loop **3.2%→0.7%** *(10.3→2.3 หน้า)* |
| **OpenThai 2.1 Markdown (0.63B)** | `Nemotron-3.5-Parse` (C-RADIOv4 + mBART) | **77,900** หน้า (รวมภาพจำลองมือถือ) | Markdown + HTML Table + `$$` + `U+0E33` | `th-docs-tables` 94.0, `MDPBench` 82.5, **1.5 s/หน้า H100** |
| **OpenThai 2.1 Text (1.60M)** | `PP-OCRv6-tiny` det + **Dual Rec** (`rec` + `rec2`) | **410,270** บรรทัดจริง + สังเคราะห์ | **530 CTC คลาส** (528 ตัวอักษร) | เอกสารพิมพ์เฉลี่ย 88.3%, **0.39 s/หน้า CPU** (950 หน้า/นาที Xeon) |
| **P220-ThaiOCR-9B** | `Qwen3.5-9B` LoRA Merged (Thinking off) | ไม่ได้เปิดเผย (`mekpro`, `iapp`, synth) | Image → Plain/Markdown/HTML | `ThaiOCRBench` **0.696**, พิมพ์ 0.72% CER, **ลายมือ iApp 16.79% CER** |
| **thai-ocr-dots-mocr-lora** | `dots.mocr` (~3B) LM-only LoRA (Vision frozen) | **3,600** ตัวอย่าง (`mekpro`+`iapp`+synth) | Image ≤1.0 MP → Plain/Markdown | `clean-ref` CER 0.1101 (แต่ลายมือแย่ลง 0.4457→0.4855) |
| **HippoCraft Thai Rec v1** | `PP-OCRv6-tiny` (แก้เฉพาะท้าย Backbone + Head) | **198** ภาพตรวจมือ + 32 replay/step | **530 CTC คลาส** (จุดแก้เลข `๙` vs `๕`) | เทรน **2 นาที** บน Apple GPU; เลข `๙` ถูก **8/8** (จาก 1/8) |

---

### 2.1 `Remtir/AksonOCR-Lite` — ต้นแบบสายเบา Cluster-CTC บน ONNX CPU
- **แหล่งอ้างอิง:** `https://github.com/Remtir/AksonOCR-Lite`, `https://huggingface.co/Remtir/AksonOCR-Lite`, `https://huggingface.co/spaces/hugging-apps/aksonocr-lite`
- **ก. การเตรียมข้อมูล (Data Preparation Pipeline):**
  - ข้อมูลเทรนและสคริปต์เทรนของ `rec.onnx` **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง** (`MODEL_CARD.md` ระบุชัดเจนว่าไม่เผยแพร่ชุดเทรน)
  - ชุดทดสอบภายใน `pv_hi` (469 ภาพตัดบรรทัด: เอกสาร 184, ภาพถ่าย 285) สร้าง Ground Truth ด้วยหลักฉันทามติจากผู้อ่านอิสระ 4 รายต้องตรงกันอย่างน้อย 3 ราย
  - **การเตรียมภาพตอนอ่านจริง (`rec.py`, `pipeline.py`):** แปลง PDF ที่ `150 dpi`, แปลงแถบบรรทัดเป็น BGR, ย่อความสูงเป็น **`H = 48 px`** คงอัตราส่วนความกว้าง `min(3200, max(8, ceil(48 * w / max(h, 1))))` และ Normalize พิกเซลเป็นช่วง `[-1, 1]` ด้วยสูตร `((x / 255.0) - 0.5) / 0.5`
- **ข. ปริมาณข้อมูลและพจนานุกรม:**
  - ปริมาณข้อมูลฝึกสอน: **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง**
  - ขนาดพจนานุกรม (`rec_charset.json`): **2,455 คลาส** (เป็นก้อนคลัสเตอร์ภาษาไทย พยัญชนะ+สระบน/ล่าง+วรรณยุกต์ จำนวน **2,149 คลาส** ส่วนที่เหลือเป็นอักขระเดี่ยว)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - ไปป์ไลน์รวม ~81M พารามิเตอร์ (~330 MB น้ำหนัก ONNX; หากเปิด `--dewarp` เพิ่ม ~290 MB) รันบน ONNX Runtime ล้วน (ไม่ต้องติดตั้ง PyTorch หรือ PaddlePaddle) ประกอบด้วย 7 โมดูล:
    1. `PP-LCNet_x1_0_doc_ori` (ตรวจทิศทางหน้า)
    2. `dewarp_mask.onnx` + `dewarp_grid.onnx` (พอร์ตเป็น ONNX โดยผู้สร้าง `AksonOCR-Lite` จากโค้ด Preprocessor ของ `MonkeyOCRv2` — ดูรายละเอียดความต่างใน §5.6 จ — ทางเลือก `--dewarp`)
    3. `PP-DocLayoutV3` (`layout_threshold=0.1` จัดลำดับการอ่าน)
    4. `PP-OCRv6_medium_det` (`det_limit_side_len=1280`, `det_unclip_ratio=2.0`)
    5. `PP-LCNet_x1_0_textline_ori` (ตรวจทิศทางบรรทัด)
    6. `rec.onnx` — Fine-tune จาก `PP-OCRv6_tiny_rec` (**`PPLCNetV4` + `SVTR` Neck + CTC Head**, ขนาดเพียง **1.5M พารามิเตอร์ / 4.5 MB**)
    7. `microsoft/table-transformer-structure-recognition-v1.1-all` (`table_min_score=0.9`)
  - ค่า Hyperparameters, Loss, Optimizer และฮาร์ดแวร์ตอนเทรน: **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง** (ตรวจสอบเพียงว่าไฟล์ ONNX มีค่าความต่างความน่าจะเป็นสูงสุดไม่เกิน `1e-4` เทียบกับเฟรมเวิร์กต้นฉบับ)
- **ง. ผลลัพธ์ความแม่นยำ ความเร็ว และกลเม็ดตอนรันจริง:**
  - **MDPBench-th (160 หน้า):** ค่าเริ่มต้น **79.5** (ดิจิทัล 89.5 / ภาพถ่าย 76.2), เปิด `--dewarp` พุ่งเป็น **85.6** (ดิจิทัล 89.5 / ภาพถ่าย 84.3)
  - **ThaiOCRBench Document Parsing (211 ตัวอย่าง, STEDS):** **0.640** (เปิด `--dewarp` **0.641**)
  - **SEA-DocBench-th (1,506 หน้า):** Text NED **0.0580** ↓, Table TEDS **0.749** ↑ (`0.757` เมื่อเปิด dewarp)
  - **ชุดบรรทัด `pv_hi` (469 ภาพ):** Recognizer เดี่ยวอ่านถูกตรงเป๊ะ (Exact Match) **88.6% / 1.15 NED×100** (เทียบกับ OpenThai 2.0-Text 38.1% / 4.20)
  - **ความเร็ว (AMD EPYC 7763 + RTX 5090):** เฉลี่ยทั้งหน้า **1.48 วิ/หน้า** บน CPU (1 process × 16 threads) หรือ **1.76 หน้า/วินาที** แบบ Batched CPU; เฉพาะตัวอ่านบรรทัดใช้เวลาเพียง **8.1 ms/บรรทัด** (1 thread) และ **15.6 ms/บรรทัด** เมื่อเปิดตรวจกลับหัว 180°
  - **Runtime Tricks ที่ต้องถอดแบบมาใช้ในเหมรังษี:** (1) `small_device="cpu"` เลี่ยง overhead ของ CUDA ~50 ms/shape บนเน็ตขนาดเล็ก, (2) **Width Bucketing (`bucket=16`)** เพราะการ Pad ขวาไม่เท่ากันทำให้ Global Attention ของ SVTR คลาดเคลื่อน ~3 จุด, (3) `rec_budget=3_000_000` พิกเซล/batch, (4) ตัด Timestep เหนือ Padding `T = max(1, ceil(w/W * T_out))`, และ (5) ตรวจกลับหัว 180° ด้วยเกณฑ์ `flip_margin=0.05` บน `log(conf)/len`
- **บทเรียนสำหรับเหมรังษี:** พิสูจน์ทั้งสถาปัตยกรรม `PP-OCRv6` + Grapheme-Cluster CTC และกลเม็ด ONNX Runtime ทั้ง 5 ข้อว่ารันบน CPU ของเครื่องผู้ใช้ทั่วไปได้เร็วระดับมิลลิวินาที

---

### 2.2 `typhoon-ai/typhoon-ocr2-2b` และ `0.8b` (`arXiv:2611.27494v2`) — VLM OCR กับ GRPO หยุดอาการวนลูป
- **แหล่งอ้างอิง:** Collection รวม [`typhoon-ai/typhoon-ocr-2`](https://huggingface.co/collections/typhoon-ai/typhoon-ocr-2) (`https://huggingface.co/typhoon-ai/typhoon-ocr2-2b`, `https://huggingface.co/typhoon-ai/typhoon-ocr2-0.8b`), Evaluation Harness [`srn-source/evaluation_thai_ocr`](https://github.com/srn-source/evaluation_thai_ocr), แพ็กเกจ [`srn-source/typhoon-ocr2`](https://github.com/srn-source/typhoon-ocr2), เปเปอร์ [`arXiv:2611.27494v2`](https://arxiv.org/abs/2611.27494) | คลังออฟไลน์: [ฉบับแปลไทย (article.th.md)](research-library/papers/05_typhoon_ocr2_2611.27494/article.th.md) / [ต้นฉบับ (article.md)](research-library/papers/05_typhoon_ocr2_2611.27494/article.md)
- **ก. การเตรียมข้อมูล (Data Preparation Pipeline):**
  - ผสม 2 แหล่งหลัก: (1) ข้อมูลเก่าจาก Typhoon OCR 1.5 ที่คัดกรองด้วยกฎเชิงกำหนด (ตรวจไวยากรณ์, การวนซ้ำของโทเคน, รูปแบบ LaTeX/ตาราง, กรอบ BBox และข้อมูลซ้ำ) และ (2) ข้อมูลภาษาไทยที่ติดฉลากขึ้นใหม่จาก PDF, ภาพเว็บ, หนังสือพิมพ์, อีบุ๊ก ผ่านท่อ 3 ขั้นคือ **Automated Labeling** (`Infinity-Parser2-Pro` สร้าง Layout JSON + VLM อื่นสร้าง Markdown/KIE) → **Rule Checks & LLM Judge** ให้คะแนนคุณภาพเทียบกับภาพ (สุ่มตรวจ `7,933` หน้า: ผ่านตรง `3,941`, ผ่านหลังแก้ไม่เกิน 2 รอบ `3,138`, คัดทิ้ง `854`) → **Targeted Human Review** ให้คนตรวจ `4,562` หน้าที่มี Text-mask ครอบคลุมต่ำและแก้กรอบ BBox `1,961` หน้า (ข้อมูลภายในองค์กรที่ทำฉลากเต็มหน้าเป็นภาพสแกน 49%, ดิจิทัล 23%, ภาพถ่าย 16%, ภาพหน้าจอ 12%)
  - คัดกรอง PII อัตโนมัติ, ตรวจการปนเปื้อนข้ามชุดข้อมูลด้วย **MD5 Hash** เทียบภาพฝึกสอน ~**367,000 ไฟล์** กับ MDPBench, SEA-DocBench และ ThaiOCRBench (พบ **0** การตรงกันระดับไบต์), และทำ Data Augmentation ตอน SFT (หมุน, ย่อขนาด, ปรับแสงสี โดยแปลงพิกัด BBox ตามทุกประการ)
  - *หมายเหตุข้อจำกัดที่ผู้สร้างเปิดเผย:* เลือก Checkpoint จาก SFT ด้วยคะแนน MDPBench โดยตรง (ไม่ได้แยก Parsing Validation Split ออกต่างหาก) และชุดข้อมูลยังมีอคติคำอธิบายประกอบจาก Teacher VLM เพราะมนุษย์ตรวจเฉพาะ BBox
- **ข. ปริมาณข้อมูล:**
  - **ชุดข้อมูล SFT (ก่อนกรองความยาว): 420,327 ตัวอย่าง** แบ่งเป็น **ชุดภาษาไทย 146,647 (34.9%)** [ข้อมูล Typhoon 1.5 ที่กรองจาก `155,403` เหลือ `99,616` + ข้อมูลไทยติดฉลากใหม่รวม derived/synth/blank `47,031`] และ **ชุดสาธารณะส่วนใหญ่ EN/ZH `273,680` (65.1%)** [เอกสารหลายงาน `237,000` + VQA และข้อความ `36,680`]
  - Taxonomy การจัดวางมี **13 หมวด** (`header`, `title`, `text`, `figure`, `table`, `formula`, `*_caption`, `*_footnote`, `footer`) พิกัด BBox `[x1, y1, x2, y2]` Normalize ช่วง `0–1000`
  - **ชุดข้อมูลขั้น GRPO (Table 7, ภาคผนวก D): `12,993` Prompts รวมข้าม 12 ภารกิจ** (คัดหน้าไทยคะแนน LLM-Judge ≥ 90 และตัวอย่างสาธารณะที่แยกไว้ไม่ใช้ใน SFT) แบ่งเป็น Full-page layout JSON **`5,993`** (ไทยภายในองค์กร `2,993` + สาธารณะ `3,000`), Table→HTML `1,000`, Formula→LaTeX `1,000`, DocQA `1,000`, และอีก 8 ภารกิจอย่างละ `500` (Layout boxes, Full-page Markdown, Table→MD, Chart→JSON/table/code, SMILES, General image QA)
- **ค. สถาปัตยกรรมและวิธีการเทรน (ยืนยันครบจากภาคผนวก C–G):**
  - **รุ่น 2B:** ต่อยอดจาก `infly/Infinity-Parser2-Flash` (`Qwen3_5ForConditionalGeneration`, `hidden_size=2048`, Hybrid `linear_attention` + `full_attention` ทุก 4 เลเยอร์)
  - **รุ่น 0.8B:** ต่อยอดจาก `ATH-MaaS/OvisOCR2` (`Qwen3_5ForConditionalGeneration`, `hidden_size=1024`, `intermediate_size=3584`)
  - **Stage 1 (SFT — Table 6):** ปรับพารามิเตอร์ทั้งหมด (`Axolotl`, AdamW 8-bit, **LR `1×10⁻⁵` one-cycle** + 1% warm-up, **Batch `64`**, Max Seq **`14,000` tokens**, Pixels **`2,048–4,194,304`** (~4 MP), `bf16` + FlashAttention-2 + gradient checkpointing) ใช้ **`4 × H100` (~81 ชม.)** สำหรับ 2B (รุ่น 0.8B ใช้ `2 GPUs` + gradient accumulation รักษา batch 64)
  - **Stage 2 (GRPO — Table 6, D & G):** เทรน **LoRA (`rank 64`, `α=128` บน q/k/v/o + MLP projections)** ด้วย **AdamW (`LR 5×10⁻⁶` cosine)**, Batch **`8 prompts × 8 rollouts = 64 completions`**, Max Completion **`6,144` tokens**, ใช้ **DAPO token-level loss (`ε_low=0.2`, `ε_high=0.28`)**, KL **`0.01`**, Rollout `T=0.8` (2B) / `T=0.6` (0.8B) บน **`2 × H100` (ฝึก) + `2 × H100` (vLLM)** ใช้เวลา ~**5.6 ชม.** (`500` steps / `32,000` rollouts; รุ่น 0.8B ใช้ `1+1 GPU`) จากนั้น **Merge ใน FP32 ก่อนบันทึกเป็น BF16**
  - **ฟังก์ชันรางวัล GRPO (`Eq. 1` + `Table 8`):** ให้ **`r = 0`** ทันทีเมื่อคำตอบชนเพดาน 6,144 โทเค็นโดยไม่มี `EOS` (หรือ parse ไม่ได้) มิฉะนั้นคำนวณ `m_task(ŷ, y) · max(0.6, 1 - 0.1·k(ŷ))` โดยหักคะแนนตาม **8 ตระกูลกฎโครงสร้าง** (`Repetition` [30-char >30% / `zlib < 6%` / 10 บรรทัดซ้ำ], `Table HTML/MD`, `LaTeX`, `BBox` นอก 0–1000 หรือ IoU≥0.6/0.9, `Swapped axes`, `13 Categories`, `Python chart syntax`, และ **`Thai combining-mark > 2 ตัวไม่มีฐาน` + `U+FFFD`**) — การทดลองนำร่อง (ภาคผนวก G) ยังยืนยันว่าการอัปเดตน้ำหนักทั้งโมเดลทำ GRPO ไม่เสถียร (วนลูป 35 หน้า เทียบ 5 หน้าของ LoRA)
  - **การส่งออก (12 คลังย่อยบน Hugging Face, `Apache 2.0` + OpenTyphoon TAC):** BF16 Safetensors, **GGUF** (`Q8_0` 2.01 GB, `f16` 3.78 GB, `Q4_K_M` 1.27 GB + `mmproj-f16` 668 MB), **MLX** (`BF16`, `8-bit` 2.68 GB, `4-bit` 1.74 GB), Ollama (`SuraponOCR/typhoon-ocr2-2b`/`0.8b`), และ **EAGLE-3 Speculative Draft Heads** (`typhoon-ocr2-2b-eagle3` และ `0.8b-eagle3` สำหรับ `vLLM >= 0.33.0`)
- **ง. ผลลัพธ์ความแม่นยำ ความเร็ว และกลเม็ดตอนรันจริง:**
  - **ผลทางการในรายงาน `arXiv:2611.27494v2` (ค่าเฉลี่ย 4 รอบรัน, `vLLM 0.33.0`, max 16,384 tokens, ≤16.7 MP):**
    - **รุ่น 2B:** `MDPBench` **`79.3`** (**ไทย `80.7`** / อังกฤษ `78.0` / ดิจิทัล `81.2` / ภาพถ่าย `79.0`; *หมายเหตุ: ตัวเลข `87.0 (85.0 TH)` ที่อ้างในเอกสารเปรียบเทียบของ OpenThai 2.1 เกิดจากการวัดโหมดละเว้น CDM ต่างจากเกณฑ์ทางการของรายงานนี้*), `ThaiOCRBench` **`59.91`** (13 ภารกิจ; สูงสุดใน Open Models แม้ยังมีข้อจำกัดใน KIE `21.0` และ Parsing `38.1` — หากขยายภาพด้านยาว ≥1,600 px ตาม Model Card คะแนนรวมเพิ่มเป็น **`62.9`**), `SEA-DocBench NED` **`0.106` TH / `0.115` All** (Text NED เฉพาะภาษาไทย `0.065` ใน Table 13), `olmOCR-bench` **`84.7`**, `OmniDocBench v1.6` **`90.97`**; GRPO ลดหน้าวนลูปบน MDPBench จาก **`10.3 หน้า (3.2%) → 2.3 หน้า (0.7%)`** (ช่วง `1–3` หน้า) และกู้คืนหน้าที่เคยพังได้เฉลี่ย **`13.8 หน้า`** (คิดเป็น **84%** ของการลด Text Edit Distance)
    - **รุ่น 0.8B:** `MDPBench` **`76.8`** (ไทย `76.8` / อังกฤษ `76.8` / ดิจิทัล `82.1` / ภาพถ่าย `75.0`), `ThaiOCRBench` **`36.43`** (เหมาะใช้เป็น Page Parser เท่านั้น), `SEA-DocBench NED` **`0.100` TH / `0.108` All** (ต่ำสุดในกลุ่มเปิดเทียบเคียง), `olmOCR-bench` **`81.7`**, `OmniDocBench v1.6` **`89.37`**; GRPO ลดลูปจาก `12.8 → 8.5 หน้า`
    - *หมายเหตุ Model Card (`vLLM 0.27.1 eager`, รันครั้งเดียว):* รุ่น 2B รายงาน `MDPBench 79.8 (81.3 TH)` และ Quantized `GGUF Q8_0 = 79.5 (80.4 TH)`, `MLX 8-bit = 79.3 (80.6 TH)`, `Ollama int8 = 78.1`; ส่วนชุด `srn-source/evaluation_thai_ocr` เปิดโค้ดทำซ้ำ `MDPBench`, `ThaiOCRBench`, `SEA-DocBench`, `olmOCR-bench`, `OmniDocBench` ได้ครบทุกโมเดลเปรียบเทียบ
  - **ความเร็ว:** **EAGLE-3 2B (`num_speculative_tokens=3`)** เร่งบน `vLLM 0.33.0` H100 ได้ **1.9–2.6×** (962 vs 380 tok/s @ b1, 2,403 vs 1,297 tok/s @ b16, MDPBench 57s vs 149s, อัตราตอบรับ **82%** / **3.5 tok/step**; รุ่น 0.8B ได้ **1.5–1.7×** / 3.1 tok/step) หรือเฉลี่ย **1.00 วิ/หน้า** บน H100 (เทียบ 1.60 วิ/หน้าไม่ใช้ EAGLE-3) และ **5.11 วิ/หน้า** บน RTX 5090 ตามชุดวัดของ AksonOCR
  - **Runtime Tricks:** บังคับ Upscale ภาพให้ด้านยาว **≥ 1,600 px** ด้วย `Image.LANCZOS` (รวมใน `pip install typhoon-ocr2`), ใช้ `parse_elements` ตัด JSON ท้ายข้อความที่ขาดตอนกรณีชนขีดจำกัดโทเค็น, หลีกเลี่ยง `vLLM 0.27.0` (พบผลผิดเพี้ยน ให้ใช้ `>= 0.30.0`/`0.33.0`), และใช้ Heuristic จับการวนลูป (บรรทัดซ้ำ >50% ใน ≥30 บรรทัด หรือ `zlib` <8% บนข้อความ >3,000 ไบต์)
- **บทเรียนสำหรับเหมรังษี:** กลไก SFT → LoRA GRPO (DAPO + `r=0` เมื่อชนเพดานไม่มี `EOS` + กฎตรวจ Combining-mark > 2 ตัว & `zlib` compression check) รวมถึงแนวทางเทียบซ้ำมาตรฐานผ่าน `evaluation_thai_ocr` เป็นต้นแบบสำคัญหากทีมทำวิจัย Track C (VLM) แต่ขนาดความจุ 0.8B–2B, การพึ่งพา Teacher-Judge ในข้อมูลเทรน และความเร็ว CPU ยังทำให้ VLM ไม่เหมาะเป็นตัวอ่านหลักแบบออฟไลน์สำหรับใบลานขอม (ควรใช้ `PP-OCRv6` Cluster-CTC ONNX ตาม Track A)

---

### 2.3 `iapp/OpenThai2.1-OCR-Markdown-20261118` — VLM ขนาดกะทัดรัด 0.63B + Unlikelihood Loss
- **แหล่งอ้างอิง:** `https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118`, `https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118-GGUF`
- **ก. การเตรียมข้อมูล:**
  - ยึดหลัก **"ใช้ข้อความจริงเท่านั้น ไม่เคยใช้คำอ่านของโมเดลอื่นเป็น Ground Truth"**
  - ปรับข้อมูล OpenThai 2.0 ให้อยู่ในระดับความละเอียดเดียวกับ `Nemotron-3.5-Parse`, เพิ่มหน้าเว็บเรนเดอร์ด้วย Chromium 9 รูปแบบจากวิกิพีเดียไทย/อังกฤษ (มีสูตร KaTeX, แผนภูมิ, ไดอะแกรม, เชิงอรรถ), เพิ่มภาพจำลองการถ่ายจากมือถือ (กระดาษโค้งงอ ยับ มีรอยพับ เงามือ ถ่ายหน้าจอ), และสร้าง **ชุด Anti-loop** (หนังสือสาธารณสมบัติ Wikisource, ใบเสร็จจำลอง และหน้ารัฐสภา 1 หน้าที่รุ่นก่อนหน้าวนลูป ติดป้ายเป็น Negative Targets)
  - ตรวจการรั่วไหลของข้อมูลด้วย **Character 8-gram** และ **Perceptual Hash** เทียบกับ Benchmark ทุกชุด
- **ข. ปริมาณข้อมูล:**
  - **77,900 แถวฝึกสอนทั้งหมด:** OpenThai 2.0 Mix `54,615` [เอกสารสังเคราะห์ไทย `26,408` + PDF รัฐบาล/ราชกิจจาฯ `14,939` + FinTabNet/PubTabNet `4,748` + ภาพดอตแมทริกซ์ `3,520` + Replay ลายมือ/อังกฤษ/สลาก `5,000`] + หน้า Chromium 9 รูปแบบ `14,013` (เป็นภาพมือถือจำลอง `11,990`) + ภาพมือถือจำลองเอกสารราชการ `4,352` + ภาพมือถือจำลองเอกสารสังเคราะห์ `4,657` + แถว Anti-loop `263`
  - ชุด Dev/คัดเลือกโมเดล: 60 หน้าตารางราชการจริง + 300 FinTabNet/PubTabNet val + 360 หน้าใหม่สังเคราะห์ + 259 ภาพมือถือสังเคราะห์ + 5,255 หน้าไม่มีฉลากสำหรับเช็กอาการวนลูป
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - ปรับจูนเต็มรูปจาก `nvidia/Nemotron-3.5-Parse` (`RadioMBartPrefixForCausalLM`, **630.8M พารามิเตอร์**: Vision Encoder `C-RADIOv4-SO400M` 439.0M + Decoder `mBART` 10 เลเยอร์ 191.8M) รับภาพขนาด **`1,664 × 2,048`**
  - **Optimizer & Hyperparameters:** **AdamW**, Peak LR **`1e-5`** (ส่วน Vision ใช้ `0.5×`), **1 Epoch (`2,435` steps)**, Batch Size **`32`** บน **1× NVIDIA H100**; เพิ่ม **Unlikelihood Loss (น้ำหนัก 1)** บนช่วงข้อความที่วนลูป และทำ **WiSE-FT 70:30** (ผสมน้ำหนัก Checkpoint step 2,250 70% กับ Base Model 30%)
  - **Export:** Safetensors FP32 (2.52 GB) และ GGUF (`q8_0` 204 MB / `f16` 382 MB + `mmproj` F16 917 MB)
- **ง. ผลลัพธ์ความแม่นยำ ความเร็ว และกลเม็ดตอนรันจริง:**
  - `th-docs-tables v1` (65 หน้า) **94.0**, ThaiOCRBench Tables **69.5**, ข้อความพิมพ์ไทย (12 ชุด) **90.2**, `MDPBench` **82.5** (ไม่คิด CDM / **80.4** เมื่อรวม CDM), `OmniDocBench v1.6` **79.6**
  - **ความเร็ว:** **1.5 วิ/หน้า** บน 1× H100 และ **~6 วิ/หน้า** บน Apple M3 Max (GGUF Metal)
  - **Runtime Tricks:** ตัวตรวจจับหน้าเปล่า (`skip_blank=True` ผิดพลาด 0 หน้าจาก 15,329 หน้า), บังคับรวม `U+0E4D U+0E32 → U+0E33` (สระอำ), และโยน `GenerationError` เมื่อชนขีดจำกัดโทเคน
- **บทเรียนสำหรับเหมรังษี:** แสดงให้เห็นว่า (1) การรวม `U+0E4D + U+0E32 → U+0E33` เป็นมาตรฐานที่โมเดลไทยปลายปี 2569 ทำจริง, และ (2) Unlikelihood Loss + WiSE-FT 70:30 ช่วยกันอาการวนลูปและรักษาความรู้เดิมได้ผลดี

---

### 2.4 `iapp/OpenThai2.1-OCR-Text-20261118` (Dual Recognizer) และ `thai_handwriting_dataset`
- **แหล่งอ้างอิง:** `https://huggingface.co/iapp/OpenThai2.1-OCR-Text-20261118`, `https://huggingface.co/datasets/iapp/thai_handwriting_dataset`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - เทรนตัวอ่านหลัก (`rec.onnx`) บน **410,270 บรรทัดจริง** (สำนวนศาลปกครอง, เอกสารงบประมาณ, หนังสือเก่า Wikisource) ร่วมกับบรรทัดสังเคราะห์; และเทรนตัวอ่านที่สอง (`rec2.onnx` / `rec-tiny-v9`) เพิ่มเติมด้วยฟอนต์ไทยไม่มีหัว (Kanit, Prompt, Sukhumvit Set)
  - พจนานุกรม `rec_dict.txt` มี **528 อักขระ** → **530 คลาส CTC** (รวม Blank และ Space)
  - ชุดข้อมูลลายมือ `iapp/thai_handwriting_dataset`: **13,550 แถว** (9.12 GB Parquet) รวม NECTEC BEST 2019 + Wang Thai Handwritten Free Dataset (4,920 ประโยคจากผู้เขียน 2,026 คน)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - **รวมทั้งระบบเพียง 1.60M พารามิเตอร์:** Detector `PP-OCRv6-tiny` (`det.onnx` 1.8 MB, 428K params) + ตัวอ่านหลัก (`rec.onnx` 2.4 MB, 587K params) + **ตัวอ่านเสริม (`rec2.onnx` 2.4 MB, 587K params)** รับอินพุต `[N, 3, 48, W]` ออก Softmax `[N, W/8, 530]`
  - ค่า LR/Epochs/Hardware ตอนเทรน: **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง** (แต่ปล่อยน้ำหนัก PyTorch `pytorch/rec_weights.pt` ให้ Fine-tune ต่อได้)
- **ง. ผลลัพธ์ความแม่นยำ ความเร็ว และกลเม็ดตอนรันจริง:**
  - ความแม่นยำเฉลี่ย 12 ชุดเอกสารพิมพ์ **88.3%** (คำพิพากษาศาล **97.0%**, ราชกิจจานุเบกษา **96.3%**, งบประมาณ **99.6%**, หนังสือเก่า **78.8%**, ThaiOCRBench **84.1%**; ส่วนลายมือได้เพียง 10.3% เนื่องจากอยู่นอกขอบเขตโมเดล)
  - **ความเร็ว:** **0.39 วิ/หน้า** (1 Process) หรือ **~950 หน้า/นาที** บน 8 Core Intel Xeon 8468 ใช้ RAM ~450 MB/Worker
  - **Runtime Tricks สุดฉลาด:** (1) **Floating Tone-mark Box Attachment & Constrained Re-read:** แนบกรอบวรรณยุกต์/สระบนที่ลอยหลุดกรอบบรรทัดกลับเข้าไปแล้วอ่านซ้ำอย่างมีกรอบจำกัด ทำให้หนังสือเก่าปี พ.ศ. 2478 (1935) ลด CER จาก **21.5% เหลือ 5.9%** (ลดวรรณยุกต์ตกจาก 128 เหลือ 23 ตัว!), และ (2) **Dual Recognizer Re-read:** หาก `rec.onnx` อ่านคำไทยแล้วมีอักษรละตินแทรก ให้ `rec2.onnx` อ่านซ้ำและรับผลที่หลุดละตินน้อยกว่า (ลดข้อผิดพลาดอักษรละตินปนจาก 58 เหลือ 11 จุด)
- **บทเรียนสำหรับเหมรังษี:** กลยุทธ์ (1) **แยกโมเดล Specialist (Dual Recognizer)** เพื่ออ่านกรณีเฉพาะทาง, (2) การขยายกรอบบน-ล่างครอบคลุมสระลอย/นิคหิต, และ (3) การเปิดให้ Fine-tune น้ำหนักจาก PyTorch checkpoint เป็นต้นแบบการทำ Active Learning

---

### 2.5 `PorsukR/P220-ThaiOCR-9B`
- **แหล่งอ้างอิง:** `https://huggingface.co/PorsukR/P220-ThaiOCR-9B`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - ต่อยอดข้อมูลจาก `P110-ThaiOCR-4B`: เอกสารสังเคราะห์ไทยหลายรูปแบบ + เอกสารไทยสาธารณะที่ตรวจคำอ่านแล้ว + `mekpro/ocr_th` + `iapp/thai_handwriting_dataset` (กันซ้ำกับ ThaiOCRBench); ปริมาณตัวอย่างฝึกสอนรวม **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง**
  - ชุดประเมินผลแยกถือครอง: 10% ของ `mekpro/ocr_th` (400 ชิ้น) และ 10% ของ `iapp` ลายมือ (1,355 ชิ้น)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - ปรับจูน **`Qwen/Qwen3.5-9B`** ด้วย LoRA แล้ว Merge กลับ (ปิดโหมด thinking ใน chat template)
  - ค่า LR / Batch / LoRA rank / Hardware: **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง**
  - ส่งออกครบทุกระดับความแม่นยำ (BF16 19.3 GB, FP8, W4A16 GPTQ, NVFP4, GGUF Q8_0–Q2_K โดยใช้ Thai OCR imatrix ในการ Calibrate)
- **ง. ผลลัพธ์ความแม่นยำ:**
  - **ThaiOCRBench (2,808 ตัวอย่าง, thinking off):** คะแนนเฉลี่ย 13 งาน **0.696** (สูงสุดในกลุ่ม Open Model ที่ทดสอบ เทียบ base 0.462), งานถอดความ 5 หมวด **0.662**, งานลายมือ **0.546**
  - **CER (NFC + รวม `ํ+า→ำ` + ลบช่องว่างทั้งหมด):** `mekpro/ocr_th` **0.72%**, Gov PDF Set A **2.31%**, Gov PDF Set B **5.82%**, **`iapp` ลายมือ 16.79%**
  - แสดงผลกระทบของการ Quantize ต่อลายมือ/สิ่งพิมพ์: BF16 (`16.78% / 0.75%`) → Q4_K_M (`17.46% / 0.86%`) → Q2_K (`20.63% / 1.49%`)
- **บทเรียนสำหรับเหมรังษี:** แม้ VLM ระดับ 9B จะอ่านเอกสารพิมพ์ไทยได้เกือบ 99.3% แต่เมื่อเจอลายมือ (iApp) อัตราผิดพลาดยังสูงถึง **16.79% CER** ยืนยันว่า HTR ลายมือโบราณจำเป็นต้องใช้ Line-CTC เฉพาะทาง

---

### 2.6 `BoomBigNoseLab/thai-ocr-dots-mocr-lora` — กรณีศึกษา LoRA บน Apple Silicon และจุดอ่อนเรื่องลายมือ
- **แหล่งอ้างอิง:** `https://huggingface.co/BoomBigNoseLab/thai-ocr-dots-mocr-lora`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - **ชุดฝึกสอน 3,600 ตัวอย่าง:** `mekpro/ocr_th` (`1,200` ภาพ, เสริม Noise กล้อง 50%) + `iapp/thai_handwriting_dataset` (`900` ภาพ, เสริม Noise 30%) + เอกสารสังเคราะห์สร้างเอง (`1,500` ภาพจาก 30 Google Fonts, เสริม Noise 45%)
  - ตรวจ Zero-Overlap MD5 กับชุดทดสอบ (`val60` 60 ตัวอย่าง, `full444` 444 ภาพ, `subset150` 150 ภาพ, `clean-ref` 83 ภาพ) และย่อภาพทั้งหมดให้ **≤ 1.0 MP** (`1,003,520 px`, ~1,280 vision tokens)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - ฐาน **`dots-studio/dots.mocr` (~3B)** ใช้ `mlx-vlm` รุ่น `0.8.0` บน MacBook (Apple Silicon)
  - **LoRA เฉพาะส่วน LM (`adapter_config.json`):** `rank=16`, `alpha=32`, `dropout=0.05`, ทุก 28 เลเยอร์ของ LM, **ตรึง Vision Tower ทั้งหมด**; AdamW LR `1e-4` ลดแบบ Cosine ถึง `1e-5`, Warmup 50 steps, **Batch Size 1**, Completion-only Loss, รัน **3,600 steps (1 Epoch)** เลือก Checkpoint ที่ **step 3,000** (73.9 MB)
- **ง. ผลลัพธ์ความแม่นยำ:**
  - `clean-ref` CER **0.1101** (ภาพถ่าย `mekpro` ดีขึ้น `0.0844 → 0.0463`, `openthaigpt-eval` ดีขึ้น `0.1328 → 0.0788`) **แต่ภาพถ่ายลายมือ iApp แย่ลงจาก `0.4457 → 0.4855`** (เพราะ Vision Tower ถูกตรึงไว้และข้อมูลลายมือน้อยเกินไป)
- **บทเรียนสำหรับเหมรังษี:** หากทำ VLM Fine-tuning กับลายมือใบลานที่ตาโมเดลไม่คุ้น การตรึง Vision Encoder และใช้ข้อมูลน้อยเพียงหลักร้อยบรรทัดจะไม่ช่วยให้อ่านลายมือดีขึ้น

---

### 2.7 `dojojin/hippocraft-thai-ocr-rec` และชุดข้อมูลราชการไทย (`thai-govern-test-ocr`, `Thai_e-Government_Procurement_OCR`)

#### ก. `dojojin/hippocraft-thai-ocr-rec` — ต้นแบบ "Surgical Fine-Tuning" แก้คลัสเตอร์สับสนใน 2 นาที
- **แหล่งอ้างอิง:** `https://huggingface.co/dojojin/hippocraft-thai-ocr-rec`
- **การเตรียมข้อมูลและปริมาณ:** ใช้เพียง **198 ภาพตัดบรรทัดตัวเลข** จากราชกิจจานุเบกษาปี 1953–1977 (ติดฉลากโดยไม่ต้องใช้โมเดลช่วย อิงเลขมาตราเรียงลำดับ `มาตรา ๑, ๒, ๓…` แล้วให้มนุษย์ตรวจซ้ำตัวเลข `๙` และ `๕` ครบ 100%) ร่วมกับ **32 บรรทัดจริงต่อ Step** ที่ไม่ได้มี `๕/๙` สำหรับทำ Replay กันความจำเสื่อม (ใช้ฉลากจากโมเดลเดิม); พจนานุกรม **530 คลาส** (528 ตัวอักษร + Blank + Space)
- **วิธีการเทรน:** เริ่มจาก `OpenThai 2.1 Text` (`PPOCRV6TinyRecForTextRecognition`, `pp_lcnet_v4` + `hidden_size=80`), **ปลดล็อกเฉพาะ Head และ Backbone Stage สุดท้าย** (ตรึง Stage ต้นๆ), เทรน **400 steps**, AdamW LR **`3e-5`**, Batch Size **`16`**, Loss = **`CTC Loss + KL Divergence (weight = 40)`** เทียบกับโมเดลเดิม (ใช้เวลาเพียง **~2 นาทีบน Apple GPU**) ส่งออก ONNX opset 17 ขนาด **2.39 MB**
- **ผลลัพธ์:** การอ่านเลข `๙` บนหน้าทดสอบพุ่งจาก **1/8 เป็น 8/8 (100%)**, เลข `๕` ไม่โดนทายเพี้ยนเป็น `๙` เลย (`0/7` จากเดิม `7/8`), ขณะที่ CER บนเอกสารสังเคราะห์ทั่วไปคลาดเคลื่อนไม่เกิน **0.07 จุด**
- **บทเรียนสำหรับเหมรังษี:** เป็นพิมพ์เขียว **Targeted Hard-Case Fine-Tuning** ที่ดีที่สุด เมื่อผู้ใช้เหมรังษีพบว่า `khom_rec.onnx` สับสนคลัสเตอร์คู่ใด (เช่น `ตฺถ` vs `ตฺต`) สามารถเก็บตัวอย่างเฉพาะจุด 100–200 บรรทัดมาจูนด้วย **CTC + KL Retention** ได้ในไม่กี่นาทีโดยไม่ทำให้ความรู้เดิมพัง

#### ข. ชุดข้อมูลราชการไทย (`narawit16/thai-govern-test-ocr` และ `Thai_e-Government_Procurement_OCR`)
- **`narawit16/thai-govern-test-ocr`** (`https://huggingface.co/datasets/narawit16/thai-govern-test-ocr`): รวม **3,028 แถว** (3.87 GB, 200–300 DPI) ผ่านการตรวจ SHA256 กันซ้ำ และกรอง PDPA/PII (รวมตรวจเลขบัตรประชาชน 13 หลัก) แบ่งเป็น 6 ชุดย่อย มี **`461` หน้าที่มนุษย์ตรวจรับรองแล้ว (`human_verified`)** พร้อมคอลัมน์ `gt_kie_json`, `layout_complexity_score` และ Markdown + HTML Table บนชุด Golden Set `saraban_6types` (N=114) `gemini-4-hydrogen` ได้ CER 3.53% / Table TEDS 96.88%
- **`fwgpiyawudk/Thai_e-Government_Procurement_OCR`** (`https://huggingface.co/datasets/fwgpiyawudk/Thai_e-Government_Procurement_OCR`): เป็น Gated Dataset ขนาด **1.82 GB** (4 ไฟล์ Parquet: `train_ovis` และ `train_surya` ที่ระบุใน commit message ว่าแก้แถวที่โมเดล hallucinate กลับเป็น GT จริง — รายละเอียดสคริปต์และ Split ต้องขอสิทธิ์ก่อนอ่านจึงไม่ได้เปิดเผยในหน้าสาธารณะ)


---

## 3. กลุ่มอักษรกัมพูชา / เขมร (Khmer OCR / HTR — 9 กรณีศึกษาเจาะลึก)

อักษรกัมพูชาเป็นญาติสนิททางสายวิวัฒนาการและการซ้อนเชิง (Coeng) ที่ใกล้เคียงกับอักษรขอมมากที่สุด การศึกษาขั้นตอนการทำงานของทั้ง 9 โครงการด้านล่างจึงเปรียบเสมือน **"พิมพ์เขียวคู่ขนานที่พิสูจน์ผลแล้วใน พ.ย. 2569"**

### ตารางสรุปเปรียบเทียบกรณีศึกษากลุ่มอักษรกัมพูชา
| โครงการ / โมเดล | สถาปัตยกรรมหลัก | ปริมาณข้อมูลฝึกสอน | รูปแบบ Token / พจนานุกรม | ผลลัพธ์ความแม่นยำ & ความเร็วเด่น |
|---|---|---|---|---|
| **Chakkhu-OCR-Khmer (`full6`)** | ResNet + 6L Transformer Enc + **Dual CTC (0.3) + 3L Dec (0.7)** (18.6M) | **300k** สังเคราะห์ + **4,539** จริง + 4 ชุดเปิด | **3,402 คลาสคลัสเตอร์** (`khnormal`, `H=64`) | KHOB 4,018 บรรทัด: **3.60% CER** (+ 5-gram LM); **23 ms/บรรทัด** (ONNX int8 CTC) |
| **Lekha-HTR-Khmer** | แผนขยาย Chakkhu สู่ลายมือ (~14M int8 ONNX) | ยังไม่เผยแพร่น้ำหนัก | ใช้คลัสเตอร์ 3,402 คลาสชุดเดียวกับ Chakkhu | อยู่ในสถานะ WIP |
| **Netra-OCR (V1)** | **SE-CNN** + 2L Enc + BiLSTM seam + 2L AR Dec (19.2M) | **1.3M** บรรทัดสังเคราะห์ล้วน (`48×100` chunks) | **2,101 คลาส** (คลัสเตอร์เขมร+อังกฤษ) | KHOB **0.96% CER**, Legal 5.31%, Printed 2.95%, **~13 ms/บรรทัด** ONNX |
| **Netra-OCR-V2** | CBAM-VGG + Enc + **Supervised MAFS (5 slots)** + Dec Router (22.6M) | 10 แหล่งบน HF (สแนปชอต Phase A epoch 26) | ขยายจาก UKTR + 30% Token Masking | ยังไม่มีผลวัดอย่างเป็นทางการ (ไม่จบ Phase B) |
| **UKTR (`arXiv:2603.00702`)** | ResNet + 3L Enc + **MAFS (`n=5`)** + Dual CTC + Dec (46.6M) | Phase 1: **3.39M** (`D`); Phase 2: **51,058** (`S&H`) + `D` | **11,899 คลาส KCC** + อังกฤษ | KHOB **2.37%**, KhmerST 2.19%, GKST 3.34%, **KHT ลายมือ 6.10% CER** |
| **Khmer-Sala OCR (`DeepSeek-OCR-2`)** | `DeepSeek-OCR-2` 3B 16-bit LoRA (`r=16, alpha=16`) | **14,030** หน้า train / **1,746** val (Gemini KD) / **100** test จริง | Free OCR Markdown + LaTeX (`khmer_norm`) | **13.25% CER** (vs Teacher 7.57% / Zero-shot >100%; ฟอนต์ Muol พัง 45–100%) |
| **Practical-ML-OCR** | เปรียบเทียบ CRNN (2.89M) vs SVTRv2-Tiny (2.55M) vs PARSeq (2.40M) | **2.0M** บรรทัด (เทรนจากศูนย์ 5M samples) | **793 คลาส** (ระดับ Code-point, `48×2208`) | KEPTA 3,383 บรรทัดจริง: CRNN **2.02% CER** (**7.9 ms CPU**), SVTRv2-Tiny 2.23% |
| **anaksor-ocr (`rec-v4`)** | Mobile DBNet++ + **SVTRv2-B (21M)** + GTCCount/RCTC | 62k พิมพ์ + 4.2k ลายมือ + KhmerST + 300k synth | **211 ตัว + space** (UTN #61) | 3,878 บรรทัดจริง: **1.38% CER (เขมร 0.73%)**; KHOB 2.39% CER |
| **khmer-pali-ocr (`-cc0`)** | **Tesseract 5.5.2 LSTM** (`--psm 13`, ปิด DAWG) ใน WASM | **73,663** บรรทัดจริง (33.6k บาลี + 40k เขมร) | พระไตรปิฎกเขมร 1927–1969 | บาลี **1.7% CER** / เขมร **1.2% CER**; รักษาอักขรวิธีเขมร (แก้เป็น CST แค่ 1/47) |
| **SADA & PalmLeaf-VQA** | Syllable Grammar Augmentation + Zero-shot VLM Eval | `PalmLeaf-VQA`: **923 ภาพ / 7,384 QA** (155 เขมร) | โครงสร้างพยางค์ 8 รูป (`C..CVC`) / 8 หมวด VQA | มนุษย์ **87.50% EM** vs Gemini 3.5 Flash 58.00% vs Open VLM 46.00% |

---

### 3.1 `muyleanging/Chakkhu-OCR-Khmer`, `Chakkhu-OCR-Khmer-Data` และ `Lekha-HTR-Khmer`
- **แหล่งอ้างอิง:** `https://huggingface.co/muyleanging/Chakkhu-OCR-Khmer`, `https://huggingface.co/muyleanging/Chakkhu-OCR-Khmer-ONNX`, `https://huggingface.co/datasets/muyleanging/Chakkhu-OCR-Khmer-Data`, `https://huggingface.co/muyleanging/Lekha-HTR-Khmer`
- **ก. การเตรียมข้อมูล (Data Preparation Pipeline):**
  - สังเคราะห์ภาพบรรทัดด้วย **Pillow + RAQM** ครอบคลุม **10 สไตล์ภาพ** ได้แก่ `document`, `scan`, `Messenger-compressed`, `screenshot`, `photo`, `night`, `tiny blurry print`, `old print` (หมึกซึม ตัวพิมพ์สึก กระดาษเหลือง ตัวหนังสือทะลุหลัง), `typewriter` (พิมพ์ทีละคลัสเตอร์ให้ Baseline เด้งและหมึกไม่สม่ำเสมอ) และ `sign` (ตัวนูน 3 มิติ ตัวอักษรแกะสลักบนหิน/คอนกรีตมีรอยร้าว ข้อความโค้ง ป้ายไฟกลางคืน และตัวพิมพ์ใหญ่เว้นระยะ)
  - ปรับบรรทัดฐานด้วย **`chakkhu/khnormal.py`** บังคับลำดับเดียวภายในทุกคลัสเตอร์เขมร รวมสระแยก และลบรหัสที่มองไม่เห็นให้ตรงตามลำดับการพิมพ์คีย์บอร์ด
  - รวมชุดข้อมูลลิขสิทธิ์เปิด (`Chanrith123333/khmer_english_ocr_image_line`, `SoyVitou/62k-images-khmer-printed-dataset`, `Sokheng/khmer-synthetic-ocr-v1-100k`, `Thareah/khmer-handwriting`) และคัดออกเฉพาะชุดที่จำกัดสิทธิ์ (`KhmerST`, `khmer-hanuman-100k`, `KhmerSynthetic1M`)
  - **ข้อมูลเอกสารเก่า:** นำหน้ากฎหมายและพระราชกฤษฎีกากัมพูชาปี 1993–2003 จำนวน 89 หน้า ให้ **Gemini** อ่านแล้ว **กรองเก็บเฉพาะบรรทัดที่ Gemini อ่านตรงกับ Chakkhu** (Consensus Filtering!)
- **ข. ปริมาณข้อมูลและพจนานุกรม:**
  - `Chakkhu-OCR-Khmer-Data`: **300,000** train + **3,000** val บรรทัดสังเคราะห์ (Grayscale, `H=64 px`, กว้าง `16–4,096 px`) จาก **35 Google Fonts**, **380,280** ประโยคจาก Akkhara, **213,008** ประโยควิกิพีเดียเขมร, **1,826** คำอังกฤษ และ **206** คำป้ายเขมร
  - ข้อมูลจริงที่เติมเพิ่ม: **2,311** บรรทัดลายมือ (`Thareah/khmer-handwriting`) + **2,228** บรรทัดจากเอกสารกฎหมายเก่า 89 หน้า
  - **พจนานุกรม:** **3,402 โทเคน** (ก้อนคลัสเตอร์เขมร + อังกฤษ + ตัวเลข + เครื่องหมายวรรคตอน; คลัสเตอร์หายากมากตกไปใช้ตัวอักษรเดี่ยว)
  - ชุดทดสอบที่แยกขาด 100%: **4,018** บรรทัด KHOB, **120** ภาพป้ายถนน KHOB, **200** บรรทัดฟอนต์ Mac, **30** ตารางวาด, **12** หน้าเอกสารกฎหมายเก่า
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - **สถาปัตยกรรม (`config.json`, 18.6M พารามิเตอร์ / 74.3 MB):** รับภาพ Grayscale `H=64 px` (`max_cols=512, max_len=256`) → บล็อก ResNet CNN (`64 × W → 2 × W/8`) → **Transformer Encoder 6 เลเยอร์** (`d=320, 8 heads, ffn=1280, dropout=0.1`) → **2 หัวคู่ขนาน: CTC Head + Transformer Decoder 3 เลเยอร์** (ซึ่ง Pre-train เป็น Text LM มาก่อน)
  - **Loss & Optimizer:** **`0.3 · CTC + 0.7 · Cross-Entropy`** (`smooth=0.05`), **AdamW**
  - **ตารางเทรน 5 รอบ (~5 ชั่วโมง GPU เช่า 24 GB + ~12 ชั่วโมง Apple M4 Pro 48 GB):**
    - Run 1 (From Scratch): ~4 ชม. (`bf16`, batch 96) บน GPU 24 GB
    - Run 2 (+ เอกสารเก่า): 1 ชม. (`LR 2e-4`, 500 warmup)
    - Run 3 (+ สไตล์ป้าย): 6 ชม. บน M4 Pro (54k steps, 1.6M บรรทัด, `LR 4e-4`, `fp32`, batch ≤ 48, 76 บรรทัด/วิ)
    - Run 4 (+ ป้ายแกะสลัก): 3 ชม. บน M4 Pro (28k steps, 0.84M บรรทัด, `LR 2e-4`)
    - Run 5 (+ Crop ตัวตรวจจับ): 3 ชม. บน M4 Pro (27k steps, 0.83M บรรทัด, `LR 2e-4`)
  - **ตัวตรวจคำ (Word Checker):** **Cluster 5-gram LM** ขนาด **30 MB** สร้างจาก 593k ประโยคภายใน 35 วินาทีบน CPU ใช้ RapidFuzz + คะแนนภาพซ้ำ; Layout ทั้งหน้าใช้ `PP-DocLayoutV3`
  - **ONNX Export:** FP32 (`51 MB + 25 MB`) และ **INT8 (`26 MB + 13 MB = 39 MB`)**
- **ง. ผลลัพธ์ความแม่นยำ ความเร็ว และข้อสังเกต `Lekha-HTR-Khmer`:**
  - **KHOB 4,018 บรรทัด (`full6`):** Reader เดี่ยว **3.89% CER** (61.0% exact); รวม Word Checker ลดเหลือ **3.60% CER** (65.1% exact; เอกสารสะอาด **1.70%**, สแกน 2.02%, ภาพถ่ายมือถือ 2.54%, กลางคืน 10.17%, อังกฤษล้วน 18.35%)
  - **ความเร็ว ONNX (CPU โน้ตบุ๊ก, ชุดทดสอบย่อย KHOB 300 บรรทัด):** ONNX INT8 (beam 4 + CTC) ได้ **4.18% CER** (~200 ms/บรรทัด) ส่วน **ONNX INT8 CTC-Only เร็วถึง ~23 ms/บรรทัด** (4.40% CER)
  - **`muyleanging/Lekha-HTR-Khmer`:** ยังอยู่ในสถานะวางแผน (ยังไม่มีน้ำหนักโมเดลหรือ Benchmark) โดยตั้งเป้าเป็นโหมดลายมือขนาด **~14M int8 ONNX** ที่ใช้คลัสเตอร์ **3,402 คลาส** ชุดเดียวกับ Chakkhu
- **บทเรียนสำหรับเหมรังษี:** (1) การที่ CTC-Only บน ONNX INT8 ได้ความแม่นยำใกล้เคียง Beam+Decoder (4.40% vs 4.18%) แต่เร็วกว่าเกือบ **9 เท่า (23 ms vs 200 ms)** ตอกย้ำว่า Track หลักใน Electron ควรรัน CTC ONNX, และ (2) แนวทาง 10 สไตล์สังเคราะห์ + Cluster 5-gram LM ใช้ประยุกต์ได้ทันที

---

### 3.2 `netra-ai-lab/Netra-OCR` (V1) และ `Darayut/netra-ocr-v2`
- **แหล่งอ้างอิง:** `https://github.com/netra-ai-lab/Netra-OCR`, `https://huggingface.co/Netra-Lab/Netra-OCR`, `https://huggingface.co/Darayut/netra-ocr-v2` *(หมายเหตุ: `github.com/NDarayut/Netra-OCR-V2` คืนค่า HTTP 404)*
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล (`Netra-OCR V1`):**
  - **สังเคราะห์ล้วน 1.3 ล้านบรรทัด:** `khmer-document-synthetic-low-res` (`100,000`) + `khmer-scene-text-synthetic-contrast` (`100,000` ใน 11 ฟอนต์) + `KhmerSynthetic1M` (`1,000,000`) + `khmer-hanuman-100k` (`100,000`)
  - หั่นภาพบรรทัด `H=48 px` ออกเป็นชิ้นย่อย **`48 × 100 px` ซ้อนทับกัน `16 px`** (Overlapping Chunks); พจนานุกรม **2,101 โทเคน** (ผสมคลัสเตอร์เขมร+อักษรอังกฤษ สั้นลง ~43% เทียบ Code-point)
  - ชุดทดสอบ: KHOB `325` บรรทัด, ภาพถ่ายมือถือเอกสารกฎหมายจริง `220` บรรทัด, คำพิมพ์ `500` บรรทัด
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - **V1 (`19.2M`):** Parallel Chunk Encoder (VGG 5 บล็อกพร้อม **Height-only 1D Squeeze-and-Excitation** ในบล็อก 3–5 + Patch Conv `d=384` + Transformer Encoder 2 เลเยอร์) → ต่อ Chunk กลับแล้วผ่าน **BiLSTM 1 เลเยอร์ (Seam Smoother)** เชื่อมรอยต่อระหว่างชิ้น → **Transformer Decoder 2 เลเยอร์** + ทางเลือก Stern Blockwise Parallel Decoder (`block_size=4`)
  - สคริปต์เทรนมาตรฐาน: `CrossEntropyLoss`, **Adam** (`lr=1e-4`, Linear Warmup 5 epochs + Cosine decay ถึง `1e-6`, `epochs=100`, `batch_size=32`); ส่งออก ONNX (~120 MB รวมระบบ) คู่ `yolo26s_best` ตรวจจับบรรทัด
  - **`Darayut/netra-ocr-v2` (22.6M พารามิเตอร์):** สแนปชอต Phase A Epoch 26 (ยังไม่จบ Phase B, ยังไม่เคลมผลวัด) ปรับ Backbone เป็น **CBAM-refined VGG**, เพิ่ม **Supervised MAFS (5 slots)** โดย 3 ช่องแรกกำกับด้วยป้าย `document / scene / handwritten`, และ **Learned Decoder Router** เทรนด้วย `l_CTC + l_TR` + 30% Token Masking บนข้อมูล 10 ชุดจาก HF
- **ง. ผลลัพธ์ความแม่นยำ & ความเร็ว (`V1`):**
  - KHOB **0.96% CER / 86.2% exact**, Legal Docs (ภาพถ่ายมือถือจริง) **5.31% CER / 67.3% exact**, Printed Words **2.95% CER** (เทียบกับ Tesseract 5 `5.12% / 41.78%`, Surya `14.52% / 51.16%`, Qwen2.5-VL-3B LoRA `89.21% / 84.63%`)
  - Blockwise (`k=4`) เร็วขึ้น **1.55×** บน PyTorch (`17.60 → 11.35 ms/บรรทัด`) และ ONNX Runtime KV-cache ทำได้ **~13 ms/บรรทัด** (~1.1 วิ/หน้าบน Docker CPU)

---

### 3.3 `UKTR` — *Towards Universal Khmer Text Recognition* (`arXiv:2603.00702v1`)
- **แหล่งอ้างอิง:** `https://arxiv.org/abs/2603.00702` (`2603.00702v1` HTML)
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - สร้างชุดข้อมูลภาพถ่ายสมาร์ตโฟนและลายมือจริง 2 ชุดใหม่ คือ **GKST** (ภาพป้าย/สภาพแวดล้อมกว้างไม่ตัดชิด) และ **KHT** (ลายมือบนสูติบัตร ข้อสอบ สมุดโน้ต กระดานไวท์บอร์ด)
  - **Phase 1 — Document (`D`, 3,388,726 ภาพ):** สังเคราะห์ Buoy et al. `2.8M` (1.5M doc + 1.3M scene, 11 ฟอนต์) + SynthText `70,000` (บัตรประชาชนจำลอง) + `HierText` ละติน `518,726` บรรทัด
  - **Phase 2 — Scene & Handwritten (`S&H`, 51,058 ภาพ):** `WildKhmerST` `29,601` + `KH` `3,991` + **`GKST` `4,009`** + **`KHT` `13,457`** โดย **สุ่มผสมภาพ `D` ในจำนวนเท่ากันทุก Epoch** เพื่อกันอาการลืมเอกสารพิมพ์
  - ชุดประเมินผล: KHOB `1,318`, KhmerST `3,022`, KH eval `211`, GKST eval `212`, **KHT eval `711`**
  - **พจนานุกรม:** **11,899 โทเคน** (KCC: Khmer Character Clusters + อังกฤษ)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - Backbone + Encoder (**22.5M**): ResNet 6 บล็อก (13.0M) + Transformer Encoder 3 เลเยอร์ (`d=512`, 9.5M)
  - **MAFS (Modality-Aware Adaptive Feature Selection):** ชุด Adapter `n=5` ช่อง (`p=128` bottleneck) + Router ขนาดเล็กปรับน้ำหนักคุณลักษณะตามโดเมน (ทดลองเทียบ `n=3, 5, 8`)
  - Joint Decoders (**24.08M**): **CTC Head + Transformer Decoder 3 เลเยอร์** พร้อม **30% Input-Token Masking** ตอนเทรน (`l_Total = l_CTC + l_TR`), Adam + Grad Clip `50`
  - **ตารางเทรน:** Phase 1 **5 epochs** (`bs=32`, cyclic LR `1e-5 → 1e-4`), Phase 2 **50 epochs** (cyclic LR `1e-6 → 1e-5`)
- **ง. ผลลัพธ์ความแม่นยำ (CER % ↓):**
  - **UKTR (`D + S&H`, `n=5`, Transformer / CTC):** KHOB **2.37% / 2.46%**, KhmerST **2.19% / 3.02%**, KH **4.11% / 5.89%**, GKST **3.34% / 4.41%**, **KHT ลายมือ 6.10% / 9.52%**
  - **Ablation พิสูจน์คุณค่า Phase 2 และ MAFS:** ถ้าเทรนแค่ `D Only` ลายมือ `KHT` พังถึง `52.52% CER`; และถ้าเอา `MAFS` ออก (`w/o MAFS`) KHOB แย่ลงจาก `2.37% → 3.93%` และ `KHT` แย่ลงจาก `6.10% → 7.66%`
- **บทเรียนสำหรับเหมรังษี:** การสุ่มผสมข้อมูลเก่า 1:1 ใน Phase 2 + MAFS Adapter เป็นต้นแบบชัดเจนหากต้องการเทรนโมเดลเดียวให้อ่านได้ทั้งใบลานจารและสมุดไทย/เอกสารพิมพ์

---

### 3.4 `IDRI-LAB/khmer-sala-ocr` (`deepseek-ocr-2-khmer-lora-16k` & `khmer-sala-ocr-16k`)
- **แหล่งอ้างอิง:** `https://github.com/IDRI-LAB/khmer-sala-ocr`, `https://huggingface.co/CADT-IDRI/deepseek-ocr-2-khmer-lora-16k`, `https://huggingface.co/datasets/CADT-IDRI/khmer-sala-ocr-16k`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - กวาดแบบเรียนดิจิทัลกัมพูชา **5,515 เล่ม** → คัดเฉพาะ PDF ที่มี Unicode และหน้าไม่เสียเหลือ **706 เล่ม (82,130 หน้า)** → กรองเหลือ `76,528` → สุ่มออกมา **15,876 หน้า** แบ่งเป็น **`train` 14,030 หน้า** (16.77M อักขระ) + **`val` 1,746 หน้า** ที่ติดฉลากด้วย **Gemini 3 Flash Preview (Response-based KD)**, และ **`test` 100 หน้า** ที่ **ตรวจทานโดยมนุษย์ 100%** (10 หน้ามีสมการ LaTeX) พร้อมชุด **`multi_font` 393 หน้า** (10 ฟอนต์เขมร OS)
  - ลบ Layout Tags (`<|ref|>`, `<|det|>`) ใช้ Prompt เดี่ยว `<image>\nFree OCR.` และวัดผลด้วย `khmer_norm.py` (`KHCWER`)
  - *ข้อจำกัดที่เปิดเผย:* สุ่มแบ่งระดับหน้า ทำให้หนังสือทุกเล่มในชุด Test มีหน้าอื่นอยู่ในชุด Train ด้วย
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - `unsloth/DeepSeek-OCR-2` (3B) **16-bit LoRA** (`r=16, lora_alpha=16`, `q/k/v/o/gate/up/down_proj`), AdamW 8-bit LR **`2.0e-4`**, Linear warmup 5 steps, Batch รวม **`24`** (`4 × 6 grad accum`), **2 Epochs**, เทรนบน **1× NVIDIA DGX Spark (GB10, 128 GB)** นาน **19 ชม. 23 นาที**
- **ง. ผลลัพธ์ความแม่นยำ:**
  - บน Test 100 หน้า: Zero-shot DeepSeek-OCR-2 **>100% CER** → หลัง LoRA **13.25% CER / 21.82% WER** (Teacher Gemini 3 Flash **7.57% CER**)
  - **กับดักความหลากหลายของฟอนต์ (`multi_font` 393 หน้า):** ฟอนต์มาตรฐาน (`Siemreap`, `Battambong`, `Khmer OS`) ได้ **3.8–8.5% CER** แต่ฟอนต์ศิลป์/ลายมือ/มูล (`Freehand`, `Bokor`, **`Muol`**, **`Muol Pali`**) **พังถึง 45–100% CER!**
- **บทเรียนสำหรับเหมรังษี:** ผลลัพธ์บน `Muol Pali` (ซึ่งหน้าตาใกล้เคียงอักษรขอมมากที่สุด) เป็นหลักฐานชัดเจนว่า Knowledge Distillation จาก VLM บนตัวพิมพ์สมัยใหม่ใช้กับอักษรมูล/ขอมไม่ได้ผลถ้าขาดข้อมูลลายมือจริง

---

### 3.5 `SoyVitouPro/Practical-Machine-Learning-OCR` — การประลอง 3 สถาปัตยกรรมจากศูนย์
- **แหล่งอ้างอิง:** `https://github.com/SoyVitouPro/Practical-Machine-Learning-OCR`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - กองข้อมูลเทรน **~2.0 ล้านบรรทัด** จาก 6 แหล่ง (สุ่ม **1,000,000 ตัวอย่าง/Epoch** ตามน้ำหนัก: ผสม KH+EN สังเคราะห์ `600k` [30%], `KhmerSynthetic1M` `399k` [25%], อังกฤษสังเคราะห์ `400k` [20%], `Union14M-L` `200k` [10%], `MJSynth` `200k` [7.5%], `SynthText` `200k` [7.5%]) + `Val` `20,000` บรรทัด
  - ชุด Test จริง **`KEPTA` 3,383 บรรทัดสแกน** (เขมร 1,602 / อังกฤษ 1,647 / ผสม 134) ตรวจ **Leakage Report** ยืนยันไม่มีบรรทัดเทรน >10 ตัวอักษรที่ตรงกับ KEPTA; พจนานุกรม **793 สัญลักษณ์** (ระดับ Code-point), ภาพสูง **`48 px`** ยาวสูงสุด **`2,208 px`**
- **ค. สถาปัตยกรรมและวิธีการเทรน (เทรนจากศูนย์เหมือนกันทุกประการ บน 1× RTX 5060 Ti 8 GB):**
  - AdamW `lr=0.0005`, `wd=0.05`, `bf16`, `batch_size=256`, 5 epochs (`5.0M` samples; PARSeq หยุดที่ `3.84M`)
  - เปรียบเทียบ 3 รุ่น: **CRNN (`2.89M`, 1.15 GFLOPs)** vs **SVTRv2-Tiny (`2.55M`, 2.48 GFLOPs)** vs **PARSeq (`2.40M`, 2.51 GFLOPs, 48×2208 fixed)**
- **ง. ผลลัพธ์ความแม่นยำ & ความเร็ว ONNX 1.32 (Ryzen 7 7800X3D CPU / RTX 5060 Ti GPU):**
  - **KEPTA Test (3,383 บรรทัดจริง):** **CRNN ชนะ 2.02% CER / 65.30% line acc** (เขมร 3.01% CER; 49 บรรทัดผิดเพราะความคล้ายเชิง `្ដ` vs `្ត`), **SVTRv2-Tiny ได้ 2.23% CER / 63.23%** (เขมร 3.58%), **PARSeq พัง 57.54% CER** (เพราะ Padding 48×2208 ตายตัวและยังไม่ลู่เข้า)
  - **ความเร็ว CPU (batch 1 p50 / batch 32 throughput):** **CRNN 7.9 ms/บรรทัด (224 lines/s)** เร็วกว่า **SVTRv2-Tiny 49.7 ms/บรรทัด (22 lines/s)** กว่า **6 เท่า** และเร็วกว่า PARSeq 202.7 ms เกือบ 26 เท่า!
- **บทเรียนสำหรับเหมรังษี:** ในระดับน้ำหนักเบา <3M บน CPU ของผู้ใช้จริง **Conv+BiLSTM/CTC (CRNN)** เร็วกว่า Transformer/SVTR บริสุทธิ์หลายเท่า และช่วยเตือนให้ระวังคู่เชิงอักษรหน้าตาใกล้เคียง (`្ដ`/`្ត` เทียบเท่า `ฎ`/`ฏ` ในขอม)

---

### 3.6 `SokhengDin/anaksor-ocr` (`rec-v4-det-dbpp-v1`)
- **แหล่งอ้างอิง:** `https://github.com/SokhengDin/anaksor-ocr`, `https://huggingface.co/Sokheng/anaksor-ocr` (`rec_latest.yml`)
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - ปรับลำดับตาม **UTN #61**, พจนานุกรม **211 ตัวอักษร + Space** (`max_text_length=140`), เทรนด้วย `KhmerST` + `62k` พิมพ์ + `4.2k` ลายมือ + `khmer-hanuman-100k` + `HierText` + `300k` สังเคราะห์ พร้อมเพิ่ม `--jitter 0.4` ตอนตัดกรอบบรรทัด; ชุด `Val` จริง **`3,878` บรรทัด** (`2,497` เขมร, `982` ละติน, `331` ผสม) + `3,000` บรรทัดยาวสังเคราะห์
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - **Detector:** Mobile DBNet++ (`RepViT` + RSEFPN + Adaptive Scale Fusion)
  - **Recognizer (`rec-v4`):** โอนถ่ายน้ำหนัก Encoder 220 เทนเซอร์จาก **`openocr_svtrv2_ch.pth`** (`SVTRv2-B` **21M params, 51 GFLOPs**, `dims=[128,256,384], depths=[6,6,6], H=48`) + **`GTCCountDecoder`** (`SMTRDecoder` + `count_head` + `RCTCDecoder`), `GTCLoss`, AdamW `lr=0.0003`, `OneCycleLR`, **30 epochs**; ส่งออก ONNX (~95 MB)
- **ง. ผลลัพธ์ความแม่นยำ:**
  - ชุดจริง 3,878 บรรทัด: **1.38% CER (เขมรล้วน 0.73% CER / 90.1% line acc)**, บรรทัดยาวสังเคราะห์ 0.39% CER; **บนชุดทดสอบอิสระ KHOB (4,018 บรรทัดจากตารางของ Chakkhu):** `rec-v4` ได้ **2.39% CER / 72.1% exact** (ชนะ Chakkhu `3.60%` และ Netra `5.87%`)
- **บทเรียนสำหรับเหมรังษี:** พิสูจน์พลังของ **OpenOCR `SVTRv2` + `GTCCountDecoder` + Transfer Learning จาก OpenOCR จีน** ว่าใช้สร้างตัวอ่านที่มีความแม่นยำสูงมากได้จริง

---

### 3.7 `0x1d1e/ocr-foundry` (Synthetic Data Generator & Offline Evaluator)
- **แหล่งอ้างอิง:** `https://github.com/0x1d1e/ocr-foundry` (`docs/EVALUATION.md`)
- **ก. การเตรียมข้อมูล & ความสามารถเด่น:** เป็น **เครื่องมือผลิตภาพสังเคราะห์และตัวประเมินผลออฟไลน์** (ไม่ใช่ตัวเทรนโมเดล) ใช้ **Pillow + RAQM** พร้อม `--cluster-font-fallback`, **28 รูปแบบ Augmentation** (ตัวอักษรนูน 3D, แสงขอบ, Affine/Perspective/Elastic), สูตร `multilingual-realistic.yml` (`25%` ภาพสะอาด, เกณฑ์ความสูงหมึกขั้นต่ำ `12 px`, `khmernormalizer`), แกน Rust (`khocr-gen-core`), ส่งออก **LMDB** + `provenance.jsonl` และมีชุดทดสอบออฟไลน์ `real_doc_v1` (`103` บรรทัดจาก `6` เอกสาร)

---

### 3.8 `siliconwat/khmer-pali-ocr` และ `khmer-pali-ocr-cc0` — กรณีศึกษาพระไตรปิฎกบาลี-เขมร
- **แหล่งอ้างอิง:** `https://huggingface.co/siliconwat/khmer-pali-ocr`, `https://huggingface.co/siliconwat/khmer-pali-ocr-cc0`, `https://github.com/SiliconWat/ocr.siliconwat.dev`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - ใช้พระไตรปิฎกฉบับพุทธศาสนบัณฑิต พนมเปญ (ค.ศ. 1927–1969) จับคู่กับคำพิมพ์ของ **Se Mong Ly**: รวม **73,663 บรรทัดพิมพ์** (`33,658` บรรทัดบาลีจาก `2,031` หน้า + `40,005` บรรทัดเขมรจาก `2,257` หน้า) และชุดทดสอบแยกเล่ม **160 หน้า** (80 บาลี + 80 เขมร จาก 4 เล่มที่โมเดลไม่เคยเห็น) พร้อมชุดตรวจสอบอักขรวิธีเขมร vs พม่า (CST) 47–48 จุด
  - **การตัดบรรทัด (`lines.ts`):** แก้เอียงหน้า แล้วตัดด้วย **Horizontal Ink-Profile Projection** — หากพบบรรทัดสูงผิดปกติ (เพราะเชิงซ้อน/สระบนล่างติดกัน) จะผ่าตรงแถวพิกเซลที่มีหมึกบางที่สุด
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - **Tesseract 5.5.2 LSTM (`tesstrain`)** 2 รุ่น: (1) `khmer-pali-ocr` (Apache-2.0) Fine-tune จาก `khm tessdata_best`, และ (2) `khmer-pali-ocr-cc0` (CC0) เทรนจากศูนย์บนข้อมูลผู้ปริวรรตล้วน (ขนาด integer compact **`1.0 MB`** รันในเบราว์เซอร์ผ่าน `tesseract.js` WASM); **ตอนอ่านปิดพจนานุกรมระบบทิ้งทั้งหมด (`--psm 13 -c load_system_dawg=0 -c load_freq_dawg=0`)**
- **ง. ผลลัพธ์ความแม่นยำ:**
  - `khmer-pali-ocr`: **บาลี 1.7% median CER / 90% words right**, **เขมร 1.2% median CER** (compact `1.1%`); **แอบแก้คำเขมรเป็น CST พม่าเพียง 1 จาก 47 จุด** (รุ่น CC0 ได้บาลี 2.1% / เขมร 2.3% / แก้เป็น CST 2 จาก 48 จุด)
- **บทเรียนสำหรับเหมรังษี:** ตอกย้ำกฎ **Zero Silent Overwrite** ของเหมรังษี — การปิดพจนานุกรมไม่ให้โมเดลเดาคำใหม่ ช่วยอนุรักษ์อักขรวิธีดั้งเดิมของคัมภีร์ได้อย่างแม่นยำ

---

### 3.9 `back-kh/SADA` และ `Backkh/PalmLeaf-VQA` (`arXiv:2609.31651v1`)
- **แหล่งอ้างอิง:** `https://github.com/back-kh/SADA-Ancient-Palm-Leaf-Manuscripts-Recognitions`, `https://huggingface.co/datasets/Backkh/PalmLeaf-VQA`, `https://arxiv.org/abs/2609.31651`
- **ก. `SADA` (KH-SADA & PALM-SADA):**
  - แทนที่การสุ่มต่อภาพอักขระด้วย **Grammar-Aware Syllable Synthesis**: ใช้พจนานุกรมรูปอักขระและโครงสร้างพยางค์ 8 แบบ (`C`, `CV`, `VC`, `CC`, `VV`, `CCC`, `CVC`, `VCV`) ประกอบคำสังเคราะห์แบบพยางค์เดียวและหลายพยางค์บนใบลานเขมร บาหลี ซุนดา (โค้ดสาธารณะใน GitHub เป็นของ `KH-SADA` ที่ใช้ Python 2.7/Theano `batch_size=8, patience=15`; ส่วน `PALM-SADA` 2025 ใช้ CNN-Transformer แต่จำกัดสิทธิ์ภายใน)
- **ข. `PalmLeaf-VQA` (WACV 2027 accepted):**
  - **923 ภาพใบลาน / 7,384 คำถาม QA** across 8 คลัง (เขมร 155 ภาพ, บาหลี, ครันถะ, กันนาดา, ซุนดา, ทมิฬ ฯลฯ; แบ่ง `553 train / 92 val / 278 test`, เผยแพร่ 278 ภาพทดสอบบน HF) ทดสอบ 8 หมวดกายภาพ (รูร้อยลาน, จำนวนบรรทัด, สภาพชำรุด, เส้นขอบ, ภาพวาด) แบบ Zero-shot
  - **ผลลัพธ์ (2,224 Test QA):** **มนุษย์ทำได้ 87.50% EM**, Gemini 3.5 Flash **58.00% EM**, ChatGPT 5.5 **55.40% EM**, ส่วน Open-weight VLM ดีที่สุดคือ `InternVL3.5-4B` (**46.00% EM**) และ `InternVL3.5-8B` (46.8% บนชุดเขมร) — ยืนยันว่าแม้แต่งานวิเคราะห์ภาพใบลานทั่วไป VLM เชิงพาณิชย์และ Open-weight ก็ยังห่างชั้นมนุษย์มาก


---

## 4. กลุ่มอักษรเทวนาครี สันสกฤต อินเดีย และใบลาน (Devanagari / Indic / Palm-Leaf — 8 กรณีศึกษาเจาะลึก)

กลุ่มนี้รวบรวมหลักฐานเชิงประจักษ์ที่สำคัญที่สุดต่อโครงการเหมรังษี ทั้งด้าน **การผลิต GT ด้วย Forced Alignment (`MIDF`)**, **การจัดการรูร้อยเชือกและ Balanced Multi-Hand Pool (`devanagari-manuscript-ocr`)**, **การสังเคราะห์และดัดโค้งเอกสารโบราณ (`CURIO` WACV 2026)**, และ **การป้องกันโมเดลพังเมื่อรวมน้ำหนัก (`TIES-IndicOCR-Omni-v1`)**

### ตารางสรุปเปรียบเทียบกรณีศึกษากลุ่มเทวนาครี สันสกฤต และใบลาน
| โครงการ / โมเดล | สถาปัตยกรรมหลัก | ปริมาณข้อมูลฝึกสอน | เทคนิคเตรียมข้อมูล / จุดเด่น | ผลลัพธ์ความแม่นยำเด่น |
|---|---|---|---|---|
| **MIDF / eGangotri Sanskrit** | **Kraken 7.1.1 BLLA** + **PP-OCRv6 small** (`H=96, W=4096`) | **1,916** หน้า train / **734** val / **229** test (**31,215** บรรทัด) | Browser AI-Assisted Forced Alignment + `SlantCurveAugmenter` | **3.71% CER** รวม (`M00638`: **3.45%–3.55%**) vs Gemini 3.1 Pro **9.86%** |
| **devanagari-manuscript-ocr** | **U-Net 4 ระดับ (`tseg`, 1.2–1.9M)** + **CNN-BiLSTM CTC** | `LDII_85885`: **4,218–4,509** บรรทัด (`tseg`: 2,929 หน้า) | **Puṣpikā Hole Bridging** + Marginal LogReg + **`pool` 3,000/pass** | **1.70% CER** (Kraken cut) / **1.87% CER** (U-Net 0.13 s/หน้า) |
| **CURIO (WACV 2026)** | **ResNet-18 + 4L Transformer CTC** (54M) + Null Act. + Sparse Attn | จริง **212 หน้า / 2,704 บรรทัด** + **1.0M** สังเคราะห์ CBA | **Curvature-Aligned TPS Warping** บนพื้นหลัง Diffusion Inpaint | **6.9% UUV / 9.1% SLA CER** (ชนะ HTR-ViT, PyLaia, Kraken, Qwen2.5-VL) |
| **Sansar OCR 2B** | Full Fine-tune **`Qwen3.5-2B`** (ไม่มี Thinking) | **19,377** หน้า (1,057 เล่ม; twin + text + AIR + synth) | **Zero Commercial AI Labels** + ทาขาวปิดเลขหน้า/เชิงอรรถ | **1.05% median CER** (ชนะ Google Vision 1.69% ใน 39/54 หน้า) |
| **Gemma-4 31B Tamil-Devanagari** | `gemma-4-31B-it` **NF4 QLoRA** (`r=32`, Vision frozen) | **13,117** หน้า (KD Gemini 3.7 Flash) → optimize 4,000 ตัวอย่าง | วัดด้วย **`gCER`** + Oversampling ทมิฬ + Repetition Guard | Public bench **0.965% Devanagari gCER**; 80p gate 374.74%→25.68% |
| **TIES-IndicOCR-Omni-v1** | **Routed MoE** เหนือ **32 Specialist ONNX** (`H=48, W=256`) | 13 ภาษา × 3 โหมด (Mozhi, IIIT-INDIC-HW, IndicSTR12) | พิสูจน์การ Merge น้ำหนักทำพัง (**0.0998 → 1.0000 CER**) | พิมพ์ 0.64–1.94% CER; ลายมือ 1.72–12.40%; IndicDLP 0.2553 |
| **ByT5-Sanskrit Post-OCR** | Full Fine-tune **`google/byt5-small`** (300M) | **67,984** คู่ (จาก 436k ประโยค Wiki + Render Tesseract) | กวน Noise Calibrated 69/17/13 + ฟอนต์ลายมือ Kalam | สแกนจริง **9.6% → 7.7% CER** (แต่แก้ทับบรรทัดถูก ~**11%**) |
| **IndicPhotoOCR (IJDAR 2026)** | `TextBPN++` → `ViT-Base` Script ID → `PARSeq` 11 ภาษา | BSTD จริง **6,582 ภาพ / 106k คำ** + **60.39M** คำสังเคราะห์ | 3-Stage Semi-auto (14 ผู้เชี่ยวชาญ 10 เดือน) | Word WRR พุ่ง `0.47 → 0.73` (Hindi 0.71, Marathi 0.86) |

---

### 4.1 `tadad/midf-sanskrit-ocr` และ `midf-egangotri-sanskrit` — สูตร SOTA เอกสารโบราณ 3.71% CER
- **แหล่งอ้างอิง:** `https://huggingface.co/tadad/midf-sanskrit-ocr` (`paper/manuscript.tex`, `segmentation/training.json`, `recognition/training.json`), `https://huggingface.co/datasets/tadad/midf-egangotri-sanskrit` *(หมายเหตุ: `github.com/tadad/midf-sanskrit-ocr` คืนค่า HTTP 404)*
- **ก. การเตรียมข้อมูล (Data Preparation Pipeline):**
  - คัดกรองคลัง PDF เอกสารกระดาษโบราณ MIDF Smriti (**2,107** รายการ; 269,542 หน้าดิบ) ทำ MD5 Deduplication เหลือ 191,678 หน้าไม่ซ้ำ และกรองเฉพาะ PDF เทวนาครีได้ **1,488 เล่ม (182,402 หน้า)** แล้วจับคู่กับ **คำปริวรรตเชิงวิชาการของสถาบัน Muktabodha 27 ชุด**
  - **AI-Assisted & Human Forced Alignment:** ใช้ระบบจับคู่อัตโนมัติ + **Browser Alignment Editor** เสนอขอบเขตหน้าและเส้นบรรทัด จากนั้นผู้วิจัยตรวจสอบรับรอง (2,480 หน้า) และรุ่น `v0.3–v0.4` ใช้ **Gemini 3.1 Pro** ช่วยเทียบผู้สมัครและตรวจยืนยัน Local Repairs บนคำอ่านวิชาการเดิม
  - **นโยบาย Body-Only (`v0.5`):** ตัด Sigla วิ่งหัวหน้า 648 จุด, เลขลาน, หมายเหตุขอบ/แทรก, แผนภาพ, และส่วนขีดฆ่าออก; เก็บใน PAGE-XML เป็น Quadratic Bézier Toplines + Polygon ที่ Kraken ขยายรอบรอยหมึก, Text เป็น **NFC**
  - **Augmentation (`SlantCurveAugmenter`):** หมุนสูงสุด 6° + เฉือน 2° (50%), ดัดแถวโค้งแนวตั้งอย่างนุ่มนวล (33%), เบลอ (20%), สี (30%) และ **Oversample 2×** ให้กับ 467 หน้าที่เอียง >1° หรือโก่ง >1%
- **ข. ปริมาณข้อมูล (`v1.1` ที่ผ่านการตรวจแล้ว):**
  - **2,879 หน้าตัวบท** (+ 144 หน้าเปล่า) จาก **24 คัมภีร์**, รวม **31,215 บรรทัด (1.66 ล้านอักขระ)**
  - **Splits ระดับคัมภีร์:** `Train` **1,916 หน้า / 18,990 บรรทัด / 1.12M อักขระ** (2,383 entries/epoch หลัง oversample); `Val` **734 หน้า (3 คัมภีร์) / 9,514 บรรทัด**; **`Test` 229 หน้า / 2,711 บรรทัด / 193,911 อักขระ** (`M00638` 220 หน้า + `M00626`/`M00664` 9 หน้า — *ข้อสังเกตจากรายงานชุดข้อมูลต้นทาง: เฉพาะตัวแบ่งบรรทัด BLLA สืบทอดน้ำหนักรุ่นก่อนที่เคยเห็นบางส่วนของ `M00638` มาก่อน แต่ตัวรู้จำ `PP-OCRv6` ไม่เคยเห็น `M00638` เลย*)
  - **การล้างข้อมูลจริง (Data Hygiene Audit):** คัดเอกสารผิดสคริปต์ 5 เล่ม (`392` หน้า), รวม PDF ซ้ำด้วย MD5 16 เล่ม (`5,639` หน้า), และบันทึกการแก้ไขหน้าที่หมุนผิด (`MS_1056` p.44 หมุน 90°) พร้อมตัวจัดลำดับคิวตรวจทาน **Reference-free Review Priority** (รวมคะแนนความมั่นใจกับความผิดปกติเชิงเรขาคณิต)
- **ค. สถาปัตยกรรมและวิธีการเทรน (ต้นทุนรวมน้อยกว่า USD 17 บน A100!):**
  - **ตัวแบ่งบรรทัด (`v1.2`):** **Kraken 7.1.1 BLLA** Topline Segmenter (`LR 5e-5`, `reduceonplateau` patience 2 factor 0.5, `line_width=12`, `bf16-mixed`, 4 epochs, รัน 14,874 วิ ~**USD 10.33** บน A100); ตอนอ่านใช้ `input_height=1200`, `min_line_length=0.2`
  - **ตัวอ่านบรรทัด (`v1.0`):** **PP-OCRv6 small CTC** (Zenodo `21788405` ของ Kraken 7.1, Fine-tune ด้วย **`input_height=96`, `max_width=4096`, `batch_size=8`, `LR 1e-4`, `warmup 200`, `cosine 100 epochs`, `NFC`**, 8 epochs, รัน 9,527 วิ ~**USD 6.62** บน A100)
  - **หมายเหตุเส้นทาง VLM ที่ถูกละทิ้ง:** ทดลอง Fine-tune `Qwen3.5-0.8B` (LoRA) และ `2B` แล้วพบ **อาการวนลูปข้อความ และ CER พุ่งถึง 20.71%** (เทียบ Gemini 3.1 Pro ที่ 10.49%) จึงยกเลิกสาย VLM!
- **ง. ผลลัพธ์ความแม่นยำ (Page-Level CER ลบช่องว่าง, NFC):**
  - **ชุดทดสอบ 229 หน้า:** รวม **3.71% CER** (`median 3.42%`); เฉพาะ `M00638` 220 หน้าได้ **3.45% CER** (ในตารางการ์ดรุ่น `v1.2` / **3.55% CER** ในเปเปอร์) **ชนะ Gemini 3.1 Pro Preview (9.86% CER — ลดข้อผิดพลาดลง 64%!)** และทิ้งห่างเอนจินเก่า (AnciDev Tesseract 30.06%, Attention-LSTM 46.33%, CNN-RNN 48.59%, EasyOCR 78.25%)
  - **BLLA `v1.2`** จับจำนวนบรรทัดได้แม่นเป๊ะ **228 จาก 229 หน้า** (Line F1 **0.983 val / 0.970 test**); **ความผิดพลาดหลัก 3 คู่** (`ब→व`, `य→प`, `प→य`) คิดเป็น 20.6% ของการแก้ทั้งหมด
- **บทเรียนสำหรับเหมรังษี:** (1) พิสูจน์ด้วยต้นทุนเทรนจริง ~USD 17 ว่า **BLLA + PP-OCRv6 small (`H=96`, `W=4096`)** เอาชนะ Gemini 3.1 Pro ขาดลอย, (2) **Forced Alignment จากคำปริวรรตที่มีอยู่แล้ว** คือกุญแจเร่งผลิต GT 31k บรรทัด

---

### 4.2 `drdhaval2785/devanagari-manuscript-ocr` (Manuscribe รุ่น 0.13.1, พ.ย. 2026) — 1.70% CER และสูตร Balanced Pool
- **แหล่งอ้างอิง:** `https://github.com/drdhaval2785/devanagari-manuscript-ocr` (`msocr/pipeline.json`, `msocr/gt.py`, `msocr/recognizer.py`, `msocr/tseg.py`)
- **ก. การเตรียมข้อมูล (นวัตกรรมเฉพาะทางระดับคลังคัมภีร์):**
  - **TEI Ink-on-Page Extraction (`msocr/gt.py`):** แปลง TEI XML ตามหลักพิกเซลจริง (`<choice><orig>X</orig><corr>Y</corr></choice> → X`, เก็บ `<surplus>/<unclear>/<add>`, ตัด `<del>/<supplied>/<note>/<corr>`) และแยก `text` (ไม่เว้นวรรค) กับ `text_spaced` (สำหรับโมเดล `sanskrit_spacer`)
  - **Puṣpikā Binding-Hole Bridging:** เมื่อรูร้อยเชือกแบ่งบรรทัดเป็นซีกซ้าย-ขวาและกล่องข้อความเดิมคลุมฝั่งเดียว ระบบจะจับคู่ชิ้นส่วนบรรทัดในระดับความสูงเดียวกันฝั่งตรงข้ามเพื่อขยายบล็อกข้อความข้ามรูร้อยลาน (และอ่านอักษรที่เขียนแทรกในบริเวณรูให้อยู่กลางบรรทัด)
  - **ตัวคัดแยก Marginal Commentary (`COMMENTARY_W`):** ใช้ **Logistic Regression บน 8 คุณลักษณะ** (`density, stem, pen, gap_in, gap_out, position, filled, no_hand`) ตรวจ 4 แถวบน/ล่างสุดของหน้า เทรนจาก `1,447` แถวขอบใน 13 คัมภีร์ (จับอรรถกถาขอบหน้าได้ **56/62**, False Positive แค่ **4/1,385**)
  - **Quality Gates (`linequality.py`):** ตรวจความสูง PNG (16–160 px), อักษร NFC เทวนาครี ≥2 ตัว, อัตราส่วนกว้าง 8–24 px/ตัว, และใช้ตัวอ่าน `ft4` คัดทิ้งซองที่ผิด >60%
- **ข. ปริมาณข้อมูล:**
  - คัมภีร์เอก `LDII_85885`: **286 หน้า / 5,421 บรรทัด** (`train`: 266 หน้า Kraken = **4,218 บรรทัด** หรือ 282 หน้า U-Net = **4,509 บรรทัด**; `val`: 25 หน้า; `test`: **19 หน้า**)
  - ชุดเทรนตัวแบ่งบรรทัด U-Net (`tseg1`): **2,929 หน้า** (+ Test 210 หน้า: 124 linear, 65 tripāṭha, 21 pañcapāṭha)
  - **การเทรนร่วมหลายลายมือ (`recognizer.pool`):** สุ่ม **3,000 บรรทัด/รอบ (`per_pass=3000`) โดยแบ่งโควตาเท่ากันทุกคัมภีร์/ลายมือ** จำกัดการวนซ้ำลายมือที่บริจาคมาไม่เกิน `3×` และมี **`OWN_GUARD`** ปฏิเสธ Checkpoint ที่ทำให้ลายมือหลักแย่ลง >0.5 จุด CER (กำลังขยายเพิ่มอีก 8 ลายมือ + 71 หน้าตรวจแก้)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - **Segmenter (`tseg.py`):** **4-level U-Net** (`base=24` → `[24, 48, 96, 192]`, ~1.2M–1.9M พารามิเตอร์) รับภาพสูง `640 px` ทำนาย 3 แผนที่ (`baseline, up, down`); เทรน `24 epochs, batch=8, AdamW lr=1e-3` — **เร็วถึง 0.13 วิ/หน้า** (เทียบ Kraken 7.2 BLLA บน CPU/MPS 4.4–45 วิ/หน้า)
  - **Line Recognizer (`recognizer.py`):** **CNN 4 บล็อก** (`1→32→64→96→128`, ลดความสูง `48→3`, stride แนวนอน `4`) + **2-layer BiLSTM** (`hidden=192`, `dropout=0.2`) + **Linear CTC**; **เทรน 2 ขั้น:** ขั้นที่ 1 `"pieces"` (หั่นบรรทัดเป็น 3–6 ท่อน `batch=16` จน Val CER < 30%) → ขั้นที่ 2 `"lines"` (`batch=8`, `max_passes=80`, `AdamW lr=1e-3, wd=1e-4`, `zero_infinity=True`)
  - **รันในเบราว์เซอร์:** ส่งออก ONNX 3 ชิ้น (`segmenter`, `recogniser`, `spacer`) รวม **~73 MB** (45 MB WebGPU / 30 MB WASM)
- **ง. ผลลัพธ์ความแม่นยำ:**
  - `LDII_85885` (19 หน้าทดสอบ): **1.70% CER** (Kraken lines) / **1.87% CER** (U-Net lines)
  - `LDII_19634` (`ft3`): **~1% CER** (อ่านทั้งคัมภีร์ 360 หน้าใน ~3 นาที)
  - `tseg1` U-Net (210 หน้าทดสอบ): Agreement กับ Kraken **`0.975`** (linear 0.970, tripāṭha 0.979, pañcapāṭha **0.990**)
- **บทเรียนสำหรับเหมรังษี:** (1) **`pool` Equal-per-Hand Sampling + `OWN_GUARD`** ป้องกันปัญหาโมเดลลืมลายมือเก่าเมื่อเติมข้อมูลใหม่, (2) **2-Stage `"pieces" → "lines"`** ช่วยให้ BiLSTM/CTC ลู่เข้าเร็ว, และ (3) พิสูจน์ว่าชุดเทรนจริง ~4,200–4,500 บรรทัดก็สร้างโมเดล <2% CER ได้

---

### 4.3 `CURIO` (WACV 2026, IIIT Hyderabad) — Curvature-Aligned OCR สำหรับคัมภีร์โบราณโค้งงอ
- **แหล่งอ้างอิง:** `https://ihdia.iiit.ac.in/curio/` และเปเปอร์ฉบับเต็มบน CVF Open Access `https://openaccess.thecvf.com/content/WACV2026/papers/Gunda_CURIO_Curvature-Aligned_and_Efficient_OCR_for_Low-Resource_Historical_Manuscripts_WACV_2026_paper.pdf`
- **ก. การเตรียมข้อมูล (Paradigm B — Curvature-Background Aware: CBA):**
  - ข้อมูลจริงอักษร **Sharada** 2 ชุด (`UUV` ศตวรรษที่ 9–10 และ `SLA`) แบ่งบรรทัดด้วย `LineTR`, ลบเศษบรรทัดข้างเคียงด้วยการ Inpaint, ขยาย Polygon ($P' = P \oplus B_\epsilon$) แล้วทำ **Piecewise-Linear Rectification** ลดความสูงส่วนเกิน (เช่น `106 px → 70 px`)
  - **การสร้างชุดสังเคราะห์แบบ `CBA` (4 ขั้นตอน):**
    1. ดึงบทสันสกฤตเปิด (GRETIL, DCS, DSBC — ไม่ซ้ำ Test) แปลงเป็น Sharada ด้วย Aksharamukha โดยจับคู่ความยาวอักขระใกล้เคียงบรรทัดอ้างอิง ($|l_{\text{syn}} - l_{\text{ref}}| \le 5$)
    2. ประมาณขนาดฟอนต์จริงจากความหนาเฉลี่ยของ Reference Polygon ด้วย Concave Hull + Euclidean Distance Transform (±10%) เรนเดอร์ด้วยฟอนต์ `Satisar Sharada`
    3. **Curvature Warping:** ดัดข้อความตรงลงบนวิถีเส้นโค้งจริงของใบลานตามระยะโค้ง $\mathbf{c}(s) + v \cdot \mathbf{n}(s)$ โดย $s = \frac{u}{W} L$
    4. **Background Compositing:** มาส์กตัวอักษรเดิมด้วย **Hi-SAM** แล้วลบด้วย **Latent Diffusion Inpainting** ก่อน Alpha-blend ข้อความสังเคราะห์ทับลงพื้นผิวจริง และเสริมความเสื่อมด้วย Albumentations + Augraphy
- **ข. ปริมาณข้อมูล:**
  - **ข้อมูลจริงรวม 212 หน้า / 2,704 บรรทัด** (แบ่งระดับหน้า 60/20/20 = `1,622` train / `541` val / `541` test): `UUV` 89 หน้า / 1,340 บรรทัด (ความโค้งก่อนดัด 2.3°–612.8°), `SLA` 123 หน้า / 1,364 บรรทัด (ความโค้ง 6.8°–428.4°)
  - **ข้อมูลสังเคราะห์:** สร้างทดสอบ 4 ขนาดคือ **0.1M**, **1.0M (ค่ามาตรฐาน)**, **2.5M**, และ **5.0M** บรรทัด
- **ค. สถาปัตยกรรมและวิธีการเทรน (54M พารามิเตอร์):**
  - ย่อความสูง **`H = 68 px`**, Pad ความกว้าง **`W = 1,800 px`** → **ResNet-18** → Vertical Pooling → Linear `d_model=768` + Sinusoidal Pos Enc → **4-layer, 6-head Transformer Encoder** → **CTC Loss**
  - **กลไกเพิ่มประสิทธิภาพ 2 อย่าง:** (1) **Padding-Aware Null Activations** (มาส์กบริเวณ Padding ให้เป็น Null เพื่อไม่ให้ Context เสียจาก Padding ยาวๆ), และ (2) **Sparse Sliding-Window Attention** (แต่ละโทเคนมองเฉพาะเพื่อนบ้าน **$\pm 15$ ช่อง [window=30]**, ลดเวลาต่อ Step จาก `380 ms → 283 ms`)
  - เทรน 2 ขั้น: Pretrain 1.0M สังเคราะห์ → Fine-tune บนจริง `UUV+SLA` (`Adam lr=2e-4`, Cosine, Dropout `0.1`, `bf16`, Patience `20 epochs`, **2× NVIDIA H100**)
- **ง. ผลลัพธ์ความแม่นยำ & Ablation ที่น่าทึ่ง:**
  - **CER (งบ Pretrain 1.0M):** **CURIO CBA ได้ `6.9%` (UUV) / `9.1%` (SLA)** เทียบกับ Standard Baseline (`10.4% / 14.1%`) และชนะ HTR-ViT CBA (`8.6% / 10.5%`), PyLaia (`12.0 / 17.4%`), Kraken (`20.3 / 24.7%`), Surya (`18.0 / 19.8%`), Qwen2.5-VL 3B (`21.0 / 23.0%`) และ TrOCR (`24.4 / 28.9%`)
  - **ความทนทานต่อความโค้งสุดขั้ว (`450°–612.8°`):** Standard ร่วงเป็น `12.2% CER` แต่ CURIO CBA รักษาได้ที่ **`7.5% CER`**
  - **Ablation จุดอิ่มตัวข้อมูลสังเคราะห์ (Table 3):** (ก) *ถ้าไม่ Pretrain สังเคราะห์ โมเดลไม่ลู่เข้าเลย*, (ข) ขยายจาก `0.1M → 1.0M` ลด CER `10.4/14.8 → 6.9/9.1`, **แต่เพิ่มเป็น `2.5M` และ `5.0M` ค่า CER กลับคงที่ที่ `6.9/9.1`!** (ค) ความสำคัญทีละขั้น: สังเคราะห์ตรง (`10.4/14.1`) → +พื้นหลังจริง (`9.5/12.1`) → +ดัดโค้ง (`8.0/10.3`) → +Fine-tune ภาพที่ Rectify แล้ว (`6.9/9.1`)

---

### 4.4 `MuseMesh/sansar-ocr-2b` — ปฏิเสธ Commercial AI Labels สู่ 1.05% Median CER
- **แหล่งอ้างอิง:** `https://huggingface.co/MuseMesh/sansar-ocr-2b`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - **นโยบาย Zero-Commercial-AI-Labels 100%:** ห้ามใช้ฉลากจาก Google Vision, Claude หรือ OpenAI โดยเด็ดขาด ใช้ **4 แหล่งที่สะอาด:** (1) `"twin"` หน้าสแกน archive.org จับคู่ข้อความ e-text เปิด (`11,074` หน้า, น้ำหนัก 1.5, **ทาขาวปิดหัวกระดาษ เลขหน้า และเชิงอรรถออก**), (2) หนังสือเรียนดิจิทัล NCERT/Kerala (`3,367` หน้า), (3) ข่าวสันสกฤต AIR (`3,839` หน้า), (4) หน้าสังเคราะห์จาก GRETIL/DCS (`1,097` หน้า)
  - **รวม 19,377 หน้า train (1,057 เล่ม)** + `711` หน้า val (31 เล่ม) + `54` หน้า test (53 เล่ม; แยกเล่ม 100%), ย่อภาพ ≤ `1.8 MP` (พหุคูณ 32), **NFC + ลบ ZWJ/ZWNJ**, ตรวจ Leakage (ตัดหน้าที่แชร์ 16-letter window ≥ 3 จุดทิ้ง)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - Full Fine-tune **`Qwen/Qwen3.5-2B`** (`2,000 steps × 16 pages = 32,000 samples / 80.7M tokens`; **15% ท้ายดึงจาก Gold Sources เท่านั้น**), **8-bit AdamW** LR `1.5e-5` (Vision `5e-6`), Context `6,144`, `bfloat16`, บน **1× A100-40GB นาน 7.6 ชม. (ต้นทุน USD 9.9!)**, ปิดโหมด Thinking
- **ง. ผลลัพธ์ความแม่นยำ (Test 54 หน้า):**
  - **Sansar OCR 2B ได้ 1.05% median CER** (mean 2.31%; ชนะ Google Cloud Vision 1.69% ใน **39 จาก 54 หน้า**, ชนะ archive.org 9.03% และ Base Qwen3.5-2B 18.54%); vLLM batch 64 เร็วถึง **9,216–15,104 หน้า/ชม.** บน A100

---

### 4.5 `kailasa-ngpt/gemma-4-31b-tamil-devanagari-ocr-bf16` — มาตรวัด `gCER` และ Oversampling ภาษา
- **แหล่งอ้างอิง:** `https://huggingface.co/kailasa-ngpt/gemma-4-31b-tamil-devanagari-ocr-bf16`, `https://huggingface.co/datasets/kailasa-ngpt/gemini-3.7-flash-ocr-26-aug-2026`
- **ก. การเตรียมข้อมูล & ข. ปริมาณข้อมูล:**
  - เรนเดอร์หนังสือพิมพ์เทวนาครี/ทมิฬที่ 200 DPI Grayscale JPEG (`q90`) แล้วทำ KD จาก `google/gemini-3.7-flash` ได้ **13,117 หน้า (872 เล่ม, 21.38M อักขระ)** แบ่งระดับเล่ม (`12,508 train / 609 val`) คัดเฉพาะเทวนาครี (`8,374`) + ทมิฬ (`4,066`) แล้ว **Oversample ทมิฬให้สมดุลเป็น 16,748 ตัวอย่าง** (Optimize จริง 4,000 ตัวอย่าง)
- **ค. สถาปัตยกรรมและวิธีการเทรน:**
  - `google/gemma-4-31B-it` **NF4 QLoRA** (`r=32, alpha=32`, 410 LM targets, **Vision Tower ถูกตรึง**, `1,120` vision tokens), LR **`1e-4` cosine**, `bs=4`, **1,000 steps** (ดีสุดที่ step 950) บน **1× RTX PRO 6000 96GB** (ใช้ VRAM สูงสุด `31.13 GiB`) ก่อน Merge กลับเป็น BF16
- **ง. ผลลัพธ์ความแม่นยำ (วัดด้วย Extended-Grapheme-Cluster CER: `gCER`):**
  - **Independent 80-page Gate:** Mean gCER ลดจาก **`374.74% → 25.68%`** (Median **`17.56% → 11.12%`**, ชนะ Base 66/80 หน้า)
  - **Public Benchmark (350 กรณีข้อความธรรมชาติ):** รวม `3.238% gCER` (**เทวนาครี `0.965% gCER`**, ทมิฬ `5.512% gCER`) พร้อมใส่ **Grapheme Repetition Guard** ในไคลเอนต์ vLLM

---

### 4.6 `TIESresearch/TIES-IndicOCR-Omni-v1` — หลักฐานความพินาศของการ Merge น้ำหนักข้ามสกุลอักษร
- **แหล่งอ้างอิง:** `https://huggingface.co/TIESresearch/TIES-IndicOCR-Omni-v1`
- **ก. ข้อมูลและสถาปัตยกรรม:** รวม **32 โมเดล ONNX เฉพาะทาง** ครอบคลุม **13 ภาษาอินเดีย × 3 โหมด** (Printed จาก `Mozhi`, Handwritten จาก `IIIT-INDIC-HW-WORDS`/`UC`, Scene จาก `IndicSTR12`) อินพุต `H=48 px, max_width=256 px` พื้นขาว `[-1,1]` โหลดแบบ **Lazy Routing ตามคู่ `(language, modality)`** (Hindi HTR ตั้ง Confidence Cutoff `0.65` จาก 50 หน้า dev)
- **ข. บทพิสูจน์สำคัญที่สุด (Weight Merging Collapse):**
  - ทีมวิจัยทดลองนำน้ำหนักโมเดลต่างภาษา/โดเมนมา Merge รวมกันตรงๆ ผลคือ **CER ภาษาฮินดีพังยับจาก `0.0998` กลายเป็น `1.0000` (ใช้งานไม่ได้ 100%)** จึงเลือกสถาปัตยกรรม **Routed Specialist ONNX** แทน
- **ค. ผลลัพธ์:** โหมดพิมพ์ดีมาก (`0.64%–1.94% CER` เช่น Marathi 0.64%, Hindi 1.23%), โหมดลายมือ (`Kannada 1.72%`, `Malayalam 3.12%`, `Hindi 10.11%`), และลดผิดพลาด End-to-end บน DohaScript 150 หน้าจาก `0.7394 → 0.4953 CER`

---

### 4.7 `ByT5-Sanskrit Post-OCR` และชุดข้อมูล `himalaya-ai`
- **`MrunalYewatkar45/byt5-small-sanskrit-post-ocr`** (`https://huggingface.co/MrunalYewatkar45/byt5-small-sanskrit-post-ocr`, `https://github.com/Mrunal31-Stark/OCR_Extraction_indic_text`):
  - **ข้อมูล:** สังเคราะห์คู่ Error จาก `436k` บรรทัด Sanskrit Wiki (`67,984` คู่เทรน, `1,500` dev, `1,500` test + `5` หน้าสแกนตำราอายุรเวทจริง 705 อักขระ) ทั้งแบบ Rule Noise (สัดส่วน Sub/Del/Ins `69/17/13` ตามสถิติผิดพลาดจริงของ Tesseract) และ Render-then-OCR (6,000 บรรทัด เรนเดอร์ด้วย Pillow+RAQM โดย 50% ใช้ฟอนต์ลายมือ `Kalam` แล้วส่งให้ Tesseract อ่านได้ ~10–15% CER)
  - **เทรน & ผลลัพธ์:** Full Fine-tune **`google/byt5-small` (300M)** (`Adafactor LR 5e-4, bs=32, max_length=384 bytes` บน Colab T4); ลด CER บนหน้าสแกนจริงจาก **`9.6% → 7.7%` (beam 4)** และฟอนต์ลายมือ Kalam **`15.2% → 12.2%`**, **แต่พบข้อควรระวังใหญ่คือตัวแก้ข้อความแอบแก้บรรทัดที่ถูกอยู่แล้ว ~`11%` (Over-correction)** — เป็นหลักฐานสนับสนุนกฎ **Dual-Output Non-Destructive Layer** ของเหมรังษี!
- **`himalaya-ai/devanagari_ocr_graphemes`** (`https://huggingface.co/datasets/himalaya-ai/devanagari_ocr_graphemes`): **57.3k** ภาพ PNG ระดับ 1 กราฟีม ในรูปแบบ ShareGPT JSON สำหรับ LLaMA-Factory (`<image>OCR:` → `<grapheme text>`)
- **`himalaya-ai/devanagari-glue-ocr`** (`https://huggingface.co/datasets/himalaya-ai/devanagari-glue-ocr`): **130,000** แถบบรรทัดสังเคราะห์ (สูง `73–80 px`, กว้างถึง `4,096 px`, 2.4 GB Parquet) ประกอบทีละตัวอักษรข้าม **108 ไฟล์ฟอนต์ Noto** พร้อมระบบ **Linguistic Rule Engine** ฉีดอักษรซ้อนเชิง (Conjuncts) และสระ (Matras)

---

### 4.8 `Bhashini-IITJ/IndicPhotoOCR` (`arXiv:2511.23071v2`, IJDAR 2026)
- **แหล่งอ้างอิง:** `https://github.com/Bhashini-IITJ/IndicPhotoOCR`, `https://arxiv.org/abs/2511.23071`
- **การเตรียมภาพและปริมาณ:** เก็บภาพจริงจาก Wikimedia Commons กรองเหลือ **BSTD Real Dataset 6,582 ภาพ (`5,263 train / 1,319 test`) / 126,292 กรอบ (`106,478` คำติดฉลาก)** โดยใช้ผู้เชี่ยวชาญ 14 คนตลอด 10 เดือน คงภาพฉากว่างไร้ข้อความ `53` ภาพเพื่อลด False Positive ร่วมกับ **คลังคำสังเคราะห์ `SynthText` กว่า `60.39M` train / `6.64M` test** (เช่น ภาษาฮินดี 8.36M คำ, 101 ฟอนต์)
- **สถาปัตยกรรม 3 ขั้น, `Error Propagation`, และผลลัพธ์:** (1) `TextBPN++` ตรวจจับกรอบ (F1 **0.77**), (2) `google/vit-base-patch16-224-in21k` แยก 12 ภาษา (`AdamW LR 2e-4, bs=16`, แม่นยำ **80.5%**), (3) `PARSeq` (`32×128`) เฉพาะภาษา (Pretrain SynthText → Fine-tune BSTD) ดันความแม่นยำระดับคำ (WRR) จาก **`0.47 → 0.73`** (Marathi `0.44 → 0.86`, Hindi `0.43 → 0.71`; แบบ End-to-End ได้ 0.36 WRR / 0.54 CRR) พบ **Error Propagation** ชัดเจน (ภาษาอังกฤษอ่านคำเดี่ยวแม่น `92%` แต่ End-to-End ตกเหลือ `0.48 F1`) และความสับสนข้ามภาษาที่แชร์บล็อก Unicode ร่วมกัน (`อัสสัม↔เบงกาลี`, `ฮินดี↔มราฐี`) *(หมายเหตุสายงาน: สำหรับรายละเอียดสายร่วมสมัยและจดหมายเหตุ ดูที่ [`05`](05_CONTEMPORARY_AND_THAI_DOCUMENT_OCR_GUIDE.md) และ [`06`](06_PROFESSIONAL_ARCHIVAL_HTR_AND_METADATA_STANDARD.md))*


---

## 5. กลุ่มเฟรมเวิร์ก HTR และเอนจิน OCR สากลปี 2569 (15 เครื่องมือและโมเดลเจาะลึก)

### 5.1 ระบบนิเวศ `mittagessen/kraken` รุ่น 7.0 – 7.2, `party`, `dfine_kraken` และ `pangoline`

#### ก. `mittagessen/kraken` (รุ่น 7.0, 7.1, 7.2 — อัปเดต 20 พ.ย. 2569)
- **แหล่งอ้างอิง:** `https://github.com/mittagessen/kraken`, `https://github.com/mittagessen/kraken/releases`
- **ก. การเตรียมข้อมูล & รูปแบบ GT:**
  - รองรับ **ALTO XML, PageXML, abbyyXML, hOCR** และไฟล์รายการ `.lst` (`--training-data` / `--evaluation-data`)
  - **การเปลี่ยนแปลงสำคัญในรุ่น 7.0:** ตัวอ่าน XML **ไม่คัดบรรทัดที่มีเฉพาะ Baseline แต่ไม่มี Polygon ทิ้งอีกต่อไป** (รักษาเส้น Baseline ไว้ครบทุกบรรทัด), อ่านขนาดภาพจากไฟล์จริงเมื่อ PageXML บันทึกผิด, และยกเครื่องตัวอ่าน Reading Order หลายระดับ
  - **คำเตือนรุ่น 7.2:** ถอดตัวสกัด Polygon แบบเก่า (`--legacy-polygons`) ทิ้งแล้ว และถอดค่า `--resize add/both` เหลือเพียง `union` และ `new`
- **ข. ปริมาณข้อมูลฝึกสอนโมเดลพื้นฐานปี 2569:**
  - **รุ่น 7.1 PP-OCRv6 Multilingual Base Models (ส.ค. 2569 — Zenodo `21788403` / `21788405` / `21788410`):** เทรนจากคลัง ATR ประวัติศาสตร์เปิดทั้งหมด + ข้อมูลปิด + ข้อมูลสังเคราะห์จาก `pangoline` (จำนวนบรรทัดรวมไม่ได้เปิดเผยบนหน้า Release แต่ประเมินผลบน **42 ภาษา + Multilingual รวม 108,010 บรรทัด**)
  - **รุ่น 7.2 Default BLLA Segmentation Model (20 พ.ย. 2569 — Zenodo `22879549`):** เทรนใหม่ด้วย **Compound Loss** บน **11,200 หน้า** ขยายครอบคลุมหนังสือพิมพ์ ภาพถ่ายมือถือ และ **อักษรนอกละติน** (ส่วนใหญ่เป็นอาหรับ)
- **ค. สถาปัตยกรรมและคำสั่ง CLI/YAML รุ่นที่ 7:**
  - เปลี่ยนเป็น Python 3.10–3.14 + Lightning 2.6.6, ค่าเริ่มต้นน้ำหนักเป็น **`.safetensors`** (แทน CoreML), ใช้ไฟล์ **YAML** (`ketos --config experiments.yml segtrain`), และแยก Plugin entry-points สำหรับโมเดลจากภายนอก
  - **รุ่น 7.1 เปลี่ยนสถาปัตยกรรม Recognizer เป็นแนว `PP-OCRv6` (`arxiv:2606.13108`)** มี 3 ขนาด (`tiny`, `small`, `medium`); รุ่น 7.2 เพิ่ม GPU PyTorch Sato Filter และเร่ง Region Boundary Tracing เร็วขึ้น **10×**
  - คำสั่งเทรนและอ่านมาตรฐาน: `ketos train -t train.lst -e val.lst` (รองรับ `--resume`, `--load`, `--precision bf16-mixed`); อ่านจริง `kraken -i page.tif page.xml --device cuda:0 --precision bf16-mixed segment -bl ocr -m model.safetensors -B 64 --num-line-workers 8`
- **ง. ผลลัพธ์ความแม่นยำและข้อควรระวัง:**
  - **รุ่น 7.0:** เร็วขึ้น ~80% บน CPU ด้วย Batched Recognition + Parallel Line Extraction
  - **รุ่น 7.1 (108,010 บรรทัด 42 ภาษา):** `Tiny` = **8.71% micro CER** / 30.00% WER, `Small` = **5.43% micro CER** / 20.22% WER, **`Medium` = 3.91% micro CER / 14.98% WER** (เยอรมัน 1.62%, ละติน 6.45%, อาหรับ 9.38%, **มาลายาลัม 26.18%** — แสดงว่านอกกลุ่มยุโรป/อาหรับ/ฮีบรู ฐานข้อมูลยังไม่สมดุลและต้อง Fine-tune เฉพาะทาง)

#### ข. `mittagessen/party` (Page-wise Recognition of Text-y)
- **แหล่งอ้างอิง:** `https://github.com/mittagessen/party`
- **การเตรียมข้อมูล:** แปลง PageXML / ALTO XML ที่มีข้อความและพิกัด Baseline/BBox เป็น **Apache Arrow** ด้วยคำสั่ง `party compile -o dataset.arrow *.xml` (ติดป้ายภาษาด้วย `party set-lang`)
- **สถาปัตยกรรม & วิธีเทรน:** **Swin Vision Transformer + Baseline Positional Embeddings + Tiny Llama Decoder ที่ใช้ Octet Tokenization** (อ่านทั้งหน้าโดยไม่ต้องตัด Polygon!) เทรนด้วย `party train --load-from-repo 10.5281/zenodo.14616980 --workers 32 -t train.lst -e val.lst --prompt-mode curves --precision bf16-mixed` แล้วแปลงเป็น safetensors ด้วย `ketos convert` *(ปริมาณข้อมูลเทรนโมเดลฐาน 518.4 MB และค่า Benchmark ไม่ได้เปิดเผยใน README)*

#### ค. `mittagessen/dfine_kraken` (แทนที่ `PonteIneptique/YALTAI` ที่ถูก Archive แล้ว)
- **แหล่งอ้างอิง:** `https://github.com/mittagessen/dfine_kraken`
- **รายละเอียด:** ปลั๊กอิน Object Detector **D-FINE** เทรนบนชุดข้อมูล **LADaS** ครอบคลุม **37 SegmOnto Region Classes** ร่วมกับ Text Lines (`dfine -d cuda:0 train *.xml`, 50 epochs)
- **Benchmark (mAP@50 บน LADaS):** `nano` (15 MB) `0.2960` → `small` (42 MB) `0.3864` → `medium` (79 MB) `0.3915` → **`large` (126 MB) `0.4308` (แนะนำสูงสุด)** → `extra_large` (252 MB) `0.4164` (เริ่ม Overfit)

#### ง. `mittagessen/pangoline`
- **แหล่งอ้างอิง:** `https://github.com/mittagessen/pangoline`
- **รายละเอียด:** เรนเดอร์ข้อความ `.txt` ด้วย **Pango/Cairo + `pypdfium2`** เป็น Vector PDF + ALTO XML (พร้อมพิกัด Baseline และ BBox) แล้ว Rasterize เป็น PNG **300 DPI** ซ้อนทับบนพื้นกระดาษเปล่า 70 แบบ ใช้สร้างข้อมูลเทรนส่วนหนึ่งของ Kraken 7.1 (มีข้อจำกัด 32-bit integer Pango y-offset ที่ความยาวรวม ~739.8 เมตร หรือ ~3,000 หน้าต่อไฟล์)

---

### 5.2 เอนจินระดับสากลสาย Line-CTC: `PaddleOCR (PP-OCRv6)` และ `Topdu/OpenOCR (SVTRv2 / RepSVTR)`

#### ก. `PaddlePaddle/PaddleOCR` (`PP-OCRv6` รุ่น 3.7.0 มิ.ย. 2569 และ `PaddleOCR-VL-1.6`)
- **แหล่งอ้างอิง:** `https://github.com/PaddlePaddle/PaddleOCR`, `https://github.com/PaddlePaddle/PaddleOCR/blob/main/configs/rec/PP-OCRv6/PP-OCRv6_medium_rec.yml`
- **การเตรียมข้อมูล (จาก YAML จริง):** `MultiScaleDataSet` (`SimpleDataSet` สำหรับ eval) ด้วย `MultiScaleSampler` (`[[320, 32], [320, 48], [320, 64]]`, `first_bs: 64`) และ Augmentation **`RecConAug` (`prob: 0.5`)** + `RecAug` + `MultiLabelEncode` (`NRTRLabelEncode` สำหรับ Teacher); ปริมาณชุดข้อมูลเทรนรวม **ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง** แต่ครอบคลุม **50 ภาษา** + จอดิจิทัล/ดอตแมทริกซ์
- **สถาปัตยกรรมจริงของ `PP-OCRv6`:**
  - **Backbone:** `PPLCNetV4` (`model_size: tiny [1.5M] / small [7.7M] / medium [34.5M]`)
  - **Head:** `MultiHead` รวม **(1) `CTCHead`** ที่ใช้ Neck ชื่อ **`lightsvtr`** (`dims: 192, depth: 2, mlp_ratio: 4.0, local_kernel: 7, fc_decay: 1e-5`) + **(2) `NRTRHead`** (`nrtr_dim: 512`) เป็นครูนำทางตอนเทรน (ตัดทิ้งตอน Export)
  - **Loss & Optimizer:** `MultiLoss (CTCLoss + NRTRLoss)`, Adam (`Cosine lr=0.0005, warmup=5, L2=3e-5, 100 epochs`)
- **ผลลัพธ์:** `PP-OCRv6 Medium` (34.5M) เหนือกว่า `PP-OCRv5_server` ถึง **+4.6% Det / +5.1% Rec**, **เร็วขึ้น 5.2× บน CPU (OpenVINO)** และ 6.1× บน Apple M4 (`tiny`); ส่วน **`PaddleOCR-VL-1.6` (0.9B)** ได้ **96.33% บน OmniDocBench v1.6** และ **HPD-Parsing** (ก.ค. 2569) ทำได้ 4,752 tokens/s

#### ข. `Topdu/OpenOCR` (`SVTRv2`, `RepSVTR`, `OpenDoc-0.1B`)
- **แหล่งอ้างอิง:** `https://github.com/Topdu/OpenOCR`, `https://github.com/Topdu/OpenOCR/blob/main/configs/rec/svtrv2/svtrv2_smtr_gtc_rctc.yml`, `repsvtr_ch.yml`
- **การเตรียมข้อมูลและปริมาณ:** ใช้ไฟล์ **LMDB** จาก **`Union14M-L-Filter` (3,224,143 ภาพ** ที่คัดกรอง 6,599 ภาพซ้ำกับ Test ออกแล้ว) แปลงด้วย `RatioDataSetTVResize` (`ds_width: True`, `padding: false`); ในปี 2569 เพิ่มชุด `UniRec40M` (40M ตัวอย่าง ม.ค. 2569) และ `ScriptMoE` (ก.ย. 2569)
- **กลไกหลักของ `SVTRv2`:** (1) **MSR (Multi-Size Resizing)** ปรับสเกลแบบหลายขนาด, (2) **FRM (Feature Rearrangement Module)** จัดแนวคุณลักษณะ 2D เข้ากับ CTC 1D, (3) **SGM (Semantic Guidance Module)** สอนบริบททางภาษาตอนเทรนแล้ว **ตัดทิ้งตอน Inference (0 ms overhead)**
- **การเทรน 2 ขั้น (`svtrv2_rctc.yml` → `svtrv2_smtr_gtc_rctc.yml`):** `SVTRv2LNConvTwo33` (`dims=[128,256,384], depths=[6,6,6]`) + `GTCDecoder` (`SMTRDecoder` + `RCTCDecoder`), **20 epochs, AdamW `lr=0.00065`, max batch `1,024`, OneCycle, ~6 ชม. บน 4× RTX 4090**; ส่วนรุ่นเบาใช้ `algorithm: SVTRv2_mobile` (`RepSVTREncoder` + `CTCDecoder`, `batch=256`)
- **ผลลัพธ์:** `SVTRv2-T / S / B` (5.13M / 11.25M / 19.76M params; ความเร็ว 5.0 / 5.3 / 7.0 ms GPU) ทำคะแนน Common Benchmarks **94.78% / 96.13% / 96.57%** และ Union14M-L **79.05% / 83.70% / 86.14%**; `RepSVTR Mobile` ได้ **67.22%** (vs PP-OCRv4 62.77%); และ `OpenDoc-0.1B` ได้ **90.57% บน OmniDocBench v1.5**

---

### 5.3 การสังเคราะห์หน้าเอกสารด้วย Diffusion และ Render-Back Verifier (`diffu2` & `diffu-minicpm-ocr-htr-jev`)

#### ก. `Borg93/diffu2` (`Gabriel/diffu-moss-above`) — สร้างหน้าลายมือโบราณ 2 MP ใน 8 Steps
- **แหล่งอ้างอิง:** `https://github.com/Borg93/diffu2` (`docs/MOSS.md`, `docs/MOSS_RUNS.md`)
- **ก. การเตรียมข้อมูล & ปริมาณ:** รับ PAGE/ALTO XML + ข้อความ + **ภาพหน้าตัวอย่าง (Sample Page)** เพื่อโอนย้ายเนื้อกระดาษและน้ำหนักลายมือ; แบ่ง `page_pairs` ที่ **2.0 MP** ได้ **143,375 แถวฝึกสอน** (จาก 49,504 หน้า + 95,709 windows) + `11,919` แถวทดสอบ; `diffu-moss-above` เทรนบน `27,350` คู่หน้าต่าง + `27,350` ทั้งหน้า พร้อม Data Restyling (ขยาย/บีบเส้น -0.5 ถึง +1 px, เฉือน ≤10°)
- **ข. สถาปัตยกรรมและวิธีการเทรน:** **MOSS-Image (5B single-stream DiT, 42 blocks)** + Frozen **`Qwen3.5-9B`** Text Encoder + **128-ch VAE** วาง Sample Latents ไว้ด้านบน (`--reference-place above`); Full Fine-tune **`10,257` steps บน 8× A100 64GB** (Muon optimizer `momentum 0.95` + AdamW `lr=5e-5`, EMA `0.999`) แล้วทำ **8-Step Unguided LoRA Distillation (`rank=128/64, lr=1e-4, 400 steps`)** ลดการรัน DiT จาก **100 รอบเหลือ 8 รอบ**
- **ค. ผลลัพธ์และข้อจำกัด:** Read-back CER เฉลี่ย **0.030–0.034** (Guidance 2.0 ลด Ink Delta-E จาก `11.0 → 5.2`) **แต่ข้อจำกัดคือรูปทรงตัวอักษรจริงยังไม่เลียนแบบสไตล์หน้าตัวอย่างได้สม่ำเสมอ** (เหมาะกับการวิจัยสร้างพื้นผิวทั้งหน้ามากกว่าการปั้นรูปอักขระขอมเฉพาะตัว)

#### ข. `Gabriel/diffu-minicpm-ocr-htr-jev` — ตัวตรวจความตรงแบบ Render-Back Verification
- **แหล่งอ้างอิง:** `https://huggingface.co/Gabriel/diffu-minicpm-ocr-htr-jev`, `https://github.com/Borg93/diffu2/blob/main/docs/HTR_TRAIN.md`
- **ก. การเตรียมข้อมูล & ปริมาณ:** จับคู่ **(1) ภาพบรรทัดจริง `H=48 px` ที่ถมขาวนอก Polygon** กับ **(2) ภาพที่เรนเดอร์จากข้อความผู้สมัครด้วย Pillow + FreeType (ฟอนต์ DejaVu)**; สร้างคู่เทรนขนาดมหาศาลถึง **3.0 ล้านคู่** จากคลังลายมือสวีเดน GT-Lejonet (มีคู่ผิดจากตัวอ่านจริง `35,578` คู่ [1.2%] + คู่ผิดที่สุ่มกวนด้วยกฎ) และทดสอบบน `2,000` คู่
- **ข. วิธีการเทรน:** Full Fine-tune LLM ของ `MiniCPM-OCR-Jev` (ตรึง Vision Encoder และ Aligner) เป็นตัวจำแนก 2 คลาส (`match / mismatch`) ด้วย `ms-swift`, `lr=1e-5`, ZeRO-3, **2 epochs**, `128 pairs/step` บน **2× RTX PRO 6000 Blackwell**
- **ค. ผลลัพธ์และข้อจำกัดสำคัญ:**
  - เทียบกับข้อผิดพลาดจากกฎ (คำหาย/สลับบรรทัด/บรรทัดผิด): **AUROC สูงถึง `0.988`** (เก็บถูก 96.9%, จับผิดได้ 93.9%) — **เหมาะมากสำหรับตรวจ Alignment เลื่อนใน Forced Alignment!**
  - **แต่เทียบกับข้อผิดพลาดเล็กน้อยของตัวอ่าน (~5% CER near-misses): `AUROC` ตกเหลือเพียง `0.624`** (จับได้แค่ 6.6% ที่ threshold 0.5) จึงใช้แทนการตรวจทานรายละเอียดตัวสะกดโดยมนุษย์ไม่ได้

---

### 5.4 ชุดข้อมูลคลังเอกสารโบราณ เครื่องมือ QA และมาตรฐานข้อมูล (`lassberg`, `Loghi`, `grapheme-kit`, `HTRVX`)

| เครื่องมือ / ชุดข้อมูล | แหล่งอ้างอิง | รายละเอียดเชิงเทคนิคและวิธีใช้งานจริง |
|---|---|---|
| **`dh-unibe/lassberg-letters-htr`** (พ.ย. 2026) | `huggingface.co/datasets/dh-unibe/lassberg-letters-htr` | ต้นแบบการจัดเก็บชุดข้อมูล HTR ยุคใหม่: **392 หน้า** (`313 train / 40 val / 39 test`, ภาพ ≥12 MP) ใน **Parquet 14 คอลัมน์** ที่รวมทั้ง `image`, `text`, `lines[]` และ **`page_xml` (PcGts 2013-07-15) ดิบทั้งฉบับ** ไว้ในตารางเดียว |
| **`knaw-huc/loghi` & `loghi-htr`** (รุ่น 2.3.2, ต.ค. 2026) | `github.com/knaw-huc/loghi` | สแต็ก Docker แบบโมดูล: `Laypa` (ResNet+FPN บน Detectron2) → `Loghi Tooling` ตัดบรรทัดเป็น `lines.txt` → `Loghi HTR` (VGSL `vgslify` + Keras/TensorFlow + `CTCWordBeamSearch`) ผูกกับ Linux + NVIDIA Docker |
| **`ERL-Labs/grapheme-kit`** | `github.com/ERL-Labs/grapheme-kit` | ไลบรารี Python (`pip install grapheme-kit`) สำหรับคำนวณ **`CER`, `GraphemeCHRF`, `charbleu`, `levenshtein`** บนระดับ **Extended Grapheme Clusters** (`Graphemizer`) แทน Code-point เพื่อวัดผลอักษรซ้อนตระกูลพราหมีอย่างเที่ยงธรรม |
| **`HTR-United/HTRVX`** | `github.com/HTR-United/HTRVX` | เครื่องมือ CLI มาตรฐานตรวจคุณภาพ XML: `htrvx PATH --format page --segmonto --xsd --check-empty --check-image` บังคับผ่าน XSD, คำศัพท์ SegmOnto, และตรวจความครบถ้วนของไฟล์ภาพ |

---

### 5.5 เอนจิน VLM OCR และ Long-Context ยุคปลายปี 2569 (`Xiaomi-OCR-0`, `Unlimited-OCR-2`, `Surya 2.5`, `Chandra 2`)

1. **`xiaomi-research/Xiaomi-OCR-0` (ต.ค. 2569 — 0.8B `Qwen3.5-0.8B-Base`):**
   - **Data Engine:** สร้างชุดข้อมูลขนาดมหึมา **`~170 ล้าน` ตัวอย่าง** ด้วย **(1) Ensemble Triplet Consensus** จาก 8 โมเดลผู้เชี่ยวชาญ, **(2) Render-Guided Refine-and-Judge** เรนเดอร์ตาราง/สมการเทียบภาพต้นฉบับ, และ **(3) Targeted Synthesis**
   - **สูตรเทรน 3 ขั้น:** `(1) Q-Mask text anchoring → (2) OCR Continued Pretraining (CPT) → (3) Mix-RL` พร้อม Verifiable Rewards
   - **ผลลัพธ์ & ข้อจำกัด (`Negative Transfer`):** ทำคะแนน **`96.83` บน OmniDocBench v1.6** (#2), **`95.24` บน Real5-OmniDocBench** (#1), **`73` (`0.73`) บน Chronicles-OCR (ลายมือพู่กันประวัติศาสตร์)** แต่ยังอ่อนบนใบแจ้งหนี้ (**`65.00%` เทียบ `Qwen3.5-2B 77.00%`** ตาราง 9); **ข้อค้นพบ `Negative Transfer`:** การเติมข้อมูล OCR-VQA เร็วเกินไปตอนสัดส่วน Parsing เพียง 9% ทำให้คะแนนรวมตกจาก **`93.594 → 93.264` (`-0.330`)** จึงต้องฝึก Parsing ให้ถึง ~29% ก่อนจึงค่อยเติม VQA (`+0.639`)
2. **`baidu/Unlimited-OCR-2` (พ.ย. 2569 — 3B, MIT License):**
   - ใช้ **SR-SWA (Sparse Reference Sliding Window Attention)** บีบอัดการโต้ตอบระหว่างภาพกับข้อความข้ามเอกสารยาวให้เหลือ Working References คงที่ (เช่น `512 tokens`) ทำให้อ่านเอกสารยาว **100+ หน้า (ถึง 300 หน้า)** ได้ภายใต้ KV Cache เพียง **`1.77 GB` (ลดจาก `47.00 GB`)**
   - **ผลลัพธ์บน `MarathonDocBench` (103–300 หน้า):** ได้ **`77.06` Overall** (ทิ้งห่าง Frontier VLM ที่ Context เจือจางอย่าง **`Gemini 3.1 Pro = 26.97`** และ **`Qwen3.8-Max = 22.93`**), แต่ยังคงอ่อนเรื่องโครงสร้างหัวข้อข้ามเอกสาร (**`Heading TEDS = 48.20`**) เนื่องจากความสนใจแบบเบาบางยังไม่เก็บสารสนเทศรวมทั้งเล่ม; เสิร์ฟผ่าน SGLang (`MAX_PAGE_TOKENS=20000`, `DeepseekOCRNoRepeatNGramLogitProcessor` `ngram_size=35`)
3. **`datalab-to/surya` (Surya 2.5 — รุ่น 0.24.0, พ.ย. 2569):**
   - VLM ขนาด **689M** (`Qwen3.5-style`) ออกแบบ Client แบบ **Zero-PyTorch Orchestrator** สั่งรัน `vllm` / `llama-server` / `mlx_vlm.server`; ทำคะแนน **`85.9` บน OmniParseBench** และ **`83.7%` บน olmOCR-bench** ที่ความเร็ว **`4.52 หน้า/วิ` บน 1× H100** (ลด output tokens ลง 3 เท่าเหลือ ~1,514 tok/หน้า จึงเร็วกว่า Surya 2 ถึง 1.7×)
4. **`datalab-to/chandra` (Chandra OCR 2 — รุ่น 0.3.0, พ.ย. 2569):**
   - ประเมิน **90 ภาษา (`FULL_BENCHMARKS.md`)** ได้ **`72.7% ± 1.2%`** ชนะ Gemini 2.5 Flash (`60.8% ± 1.3%`) รองรับ vLLM (`--batch-size 28`) และส่งออก Markdown/HTML/JSON พร้อม Layout Chunks

---

### 5.6 ระบบฟื้นฟูพื้นผิวหลากหลาย (Multi-Surface Restoration), การดัดหน้า/เส้นโค้ง (Dewarping) และข้อความเอียงทแยง/ไม่ตรงบรรทัด

ปัญหาจริงของ **คัมภีร์ใบลานและสมุดไทย** ไม่ได้มีเฉพาะรูปอักษรซ้อนเชิง แต่ยังเผชิญความท้าทาย 2 มิติพร้อมกัน คือ **(ก) พื้นผิวหลากหลายและขั้วสีกลับด้าน** (ใบลานน้ำตาลคล้ำ/คราบน้ำมันยาง/เขม่า, พื้นดำอักษรขาว-เหลือง-ทองในสมุดไทยดำ, พื้นขาวหมึกซึม/ทะลุหลังในสมุดไทยขาว, แสงเงาไม่สม่ำเสมอ) และ **(ข) เรขาคณิตบรรทัดไม่ปกติ** (โค้งงอ, เอียงทแยง `30°–60°`, แนวตั้ง `90°`, กลับหัว `180°`, รอยพับสมุดไทย) จากการสำรวจเทคโนโลยีและงานวิจัยต้นทางปี 2569 พบ 6 ระบบสำคัญที่เป็นแนวทางโดยตรงดังนี้:

#### ก. `UniLipi` (`https://arxiv.org/abs/2608.28195`, IIIT Hyderabad, ส.ค. 2569 — ภาคต่อของ `CURIO`)
- **ขอบเขตและพื้นผิว:** ครอบคลุม **13 สกุลอักษรอินเดีย** บน **ใบลาน (Palm-Leaf) และกระดาษทำมือ** ที่มีคราบ รู หมึกจาง และภาพประกอบ; ชุดจริงมี **`50–600` หน้า/อักษร (`500–3,000` บรรทัด/อักษร, แบ่ง 90/10 ระดับหน้า)** เสริมด้วยข้อมูลสังเคราะห์ **`32.5 ล้านบรรทัด` (`2.5M`/อักษร)**
- **การสังเคราะห์บนพื้นผิวหลากหลาย (`Reference-Conditioned Synthesis`):**
  1. แบ่งบรรทัดด้วย `LineTR` แล้วใช้ **Hi-SAM** สกัด Writing Mask `M` ของรอยหมึกเดิม
  2. ใช้ **Text-Guided Latent Diffusion Inpainting** ลบหมึกเดิมทิ้งโดย **เก็บรักษาสีพื้นใบลาน/กระดาษ คราบสกปรก และรูมอด (`B`) ไว้ครบถ้วน**
  3. สกัด **สีหมึกมัธยฐานจริง (`C_ink`)** และขนาดอักษรตามบล็อบจริง แล้ววางข้อความสังเคราะห์ (อักษร Roman WX losslessly) ก่อนเสริมความเสื่อมสภาพด้วย **`Augraphy` + `Albumentations`**
- **สถาปัตยกรรมและการจัดการบรรทัดโค้งยาว (`85M` พารามิเตอร์, `0.3 วิ/บรรทัด`):** รับภาพบรรทัด `H=68 px, W_max=3200 px` → ResNet + Vertical Pooling → ต่อท้ายด้วย 2 Latent Tokens (`e_script`, `e_count`) → **6-Layer Windowed Self-Attention Transformer** (หน้าต่างเฉพาะที่คงที่สำหรับบรรทัดยาว) → **CTC Text Head + Script Head + Auxiliary Glyph-Count Head (`MAE`, $\lambda=0.4$)**
- **ผลลัพธ์ความแม่นยำ:**
  - **UniLipi-13 ได้ `6.9% CER` (Count-MAE `1.1`)** เหนือกว่าโมเดลแยกอักษรเดี่ยว (`8.6%`), `HTR-ConvText` (`12.9%`), `TrOCR 385M` (`14.7%`), `PyLaia` (`24.3%`), `Kraken` (`28.5%`) และ `Tesseract` (`32.4%`)
  - **Ablation สำคัญ:** การถอด Auxiliary Count Head ทำให้ CER แย่ลงจาก **`6.9% → 9.3%`**! และการทดสอบ Cross-domain transfer สู่ **ใบลานเขมร (`SleukRith`) ทำได้ `15.3% CER`**

#### ข. `DocRes` (`https://github.com/ZZZHANG-jx/DocRes`, `https://arxiv.org/abs/2405.04408`) — ฟื้นฟู 5 สภาพพื้นผิวในโมเดลเดียวด้วย DTSPrompt
- **สถาปัตยกรรมและกลไก `DTSPrompt`:** ใช้ **Restormer (`15.2M`, `183.0 GFLOPs`, รองรับความละเอียดถึง `1,600×1,600`)** รับภาพ 3 ช่องรวมกับ Visual Prompt `G(I_s, task)` อีก 3 ช่อง (รวมเป็น **6-Channel Input**) เพื่อทำ 5 งานในโมเดลเดียว (หรือรันต่อเนื่องแบบ `end2end`):
  1. **`dewarping`:** `[P_m(I_s), P_cx, P_cy]` (หน้ากากขอบเอกสารจากโมเดล MBD + แผนที่พิกัด x/y มาตรฐาน)
  2. **`deshadowing`:** `P_bg(I_s)` (สกัดพื้นหลังคงเงาด้วย Morphological Dilation ลบตัวอักษร + Median Filter)
  3. **`appearance` (ปรับแสง/ความสว่างพื้นผิวสกปรกให้สม่ำเสมอ):** **`P_diff(I_s) = 255 - |I_s - P_bg(I_s)|`**
  4. **`deblurring`:** `[P_g, P_g, P_g]` (แผนที่ Gradient ภาพต้นฉบับ 3 ชั้น)
  5. **`binarization`:** `[P_b, P_t, P_g]` (แผนที่ Sauvola binarization + แผนที่ Threshold + Gradient)
- **ชุดข้อมูลและผลลัพธ์:** เทรนด้วย Doc3D (`100K`), Doc3DShade (`90K`), FSDSRD (`14.2K`) + RDD (`4.37K`), TDD (`40K`), และ (H)-DIBCO / Bickley Diary / PHIDB / Multispectral (`MSI`) บน 8× A6000 (`AdamW lr=2e-4, bs=80`, L1 loss + CE สำหรับ binarization); ได้ DIR300 Dewarp MS-SSIM `0.6264`, Kligler Deshadow SSIM `0.9005`, DIBCO'18 Binarization FM `89.82` *(หมายเหตุ: เอกสารต้นทางของ `DocRes` ไม่ได้เปิดเผยตารางวัดผล OCR/CER โดยตรง)*
- **บทเรียนสำหรับเหมรังษี:** สูตรคำนวณ **`P_diff = 255 - |I_s - P_bg|`** (Background Illumination Flattening) มีต้นทุนต่ำมากใน OpenCV/Sharp และช่วยลดความต่างแสงบนพื้นใบลาน/สมุดไทยโดยไม่ทำลายลายเส้นจางเหมือน Hard Binarization

#### ค. `UVDoc` (`https://github.com/tanguymagne/UVDoc`) และ `docuwarp` (`https://github.com/pstwh/docuwarp`)
- **สถาปัตยกรรม (`8M` พารามิเตอร์ + ONNX Runtime Wrapper):** Dual-head FCN รับภาพ RGB `488×712` ทำนาย Coarse **`45×31` 2D Unwarping Grid** (`[-1, 1]` ขยายด้วย Bilinear ไปยังภาพเต็มความละเอียด) คู่กับ `45×31` 3D Shape Mesh (ใช้คุม L1 regularizer ตอนเทรน); รีโพ `pstwh/docuwarp` หุ้มเป็นแพ็กเกจ **`ONNX Runtime` (`docuwarp[cpu]`/`CUDA`)** พร้อมใช้งานทันที *(ความเร็ว ms/หน้า ไม่ได้เปิดเผยในหน้าเอกสารต้นทาง)*
- **ข้อมูลและผลลัพธ์ OCR (Tesseract 4.0.0):** เทรนจาก **UVDoc `20,000` ภาพ** (สแกนทรงกระดาษจริง `1,008` แบบที่พิมพ์จุดหมึก UV 395nm ด้วย RealSense SR305) ร่วมกับ **Doc3D `100K`**; บนชุด `DocUNet` (63 เอกสาร) ได้ **`CER 0.172 / ED 707`** (ชนะ DewarpNet `0.217`, DocTr `0.181`, DocGeoNet `0.190` ทั้งที่เล็กกว่า 3–10 เท่า)
- **ข้อค้นพบวิกฤตเรื่องแสงเงา (Shading Impact):** บนชุดทดสอบ UVDoc พบว่า **"แสงเงาเพียงอย่างเดียว"** ดันค่า CER จาก **`0.004` (ไร้เงา) พุ่งเป็น `0.439` (มีเงา)** — พิสูจน์ว่าการดัดรูปทรงอย่างเดียวไม่พอ ต้องแก้การกระจายแสงพื้นหลังควบคู่กันเสมอ!

#### ง. `Augraphy` (`https://github.com/sparkfish/augraphy`) — โรงงานจำลองพื้นผิวสกปรก-ดำ-น้ำตาล 3 เฟส
- **กลไก 3 เฟส (`AugraphyPipeline(ink_phase, paper_phase, post_phase)`):** มี **41 ตัวแปรระดับพิกเซล** และ **9 ตัวแปรระดับเรขาคณิต (`spatial`)** ที่อัปเดต `mask`, `keypoints`, และ `bounding_boxes` ตามให้โดยอัตโนมัติ:
  - **`ink_phase`:** จำลองลักษณะหมึก/รอยจาร เช่น `InkColorSwap` *(เปลี่ยนสีหมึกเป็นขาว/เหลืองหรดาล/ทอง สำหรับจำลองสมุดไทยดำ)*, `InkBleed`, `BleedThrough` *(หมึกทะลุจากหน้าหลัง)*, `InkMottling`, `Hollow`, `InkShifter`
  - **`paper_phase`:** สร้างพื้นผิวกระดาษ/ใบลานสีน้ำตาล-ดำ-เหลือง-เก่า (`ColorPaper`, `NoiseTexturize`, `BrightnessTexturize`, `VoronoiTessellation`, `DelaunayTessellation`)
  - **`post_phase`:** รวมหมึกและพื้นหลังแล้วใส่สิ่งรบกวนจริง (`Stains` คราบสกปรก, `ShadowCast`, `LightingGradient`, `LowLightNoise`, `Folding`, `BookBinding` รอยโค้งสันพับ, `Geometric`, `Squish`)

#### จ. `MonkeyOCRv2` (`https://github.com/Yuliang-Liu/MonkeyOCRv2`, `https://arxiv.org/abs/2607.11562`)
- **ข้อเท็จจริงจากโค้ดต้นทาง:** ในรีโพ `MonkeyOCR` / `MonkeyOCRv2` **ไม่มีโมดูล `dewarp_mask`/`dewarp_grid` แยกเฉพาะ** แต่ใช้วิธี **Pretrain Document-Native Vision Encoder (`0.03B–0.1B`)** บนชุดข้อมูล **`MonkeyDoc v2` (`113 ล้านภาพ`: 61M จริง + 52M สังเคราะห์)** ด้วย Objective แบบคู่คือ Image-to-Text + **Pixel MSE และ Stroke/Edge-Distance-Aware Reconstruction**
- **ผลลัพธ์บนเอกสารยับ/โค้ง/เอียง (`wrinkle`, `bend-in/out`, `crease`, `oblique`, `shadow`):** `MonkeyOCRv2-B-Parsing` (0.7B) ได้ **`MDPBench Photo 81.7`** (#1 Open-source); และเมื่อนำ Vision Encoder ของ `MonkeyOCRv2-S` ไปเปลี่ยนแทน ViT เดิมใน **CRNN** พบว่าความแม่นยำกลุ่ม **`Curve` พุ่งจาก `48.1 → 71.1` (+23.0!)** และกลุ่ม **`Multi-Oriented` พุ่งจาก `60.4 → 72.1` (+11.7!)** *(ไม่ได้เปิดเผยค่า CER ในเปเปอร์)*

#### ฉ. เปรียบเทียบ Geometry-Based GCS (`PINTO0309/doc-dewarping`) vs Neural Grid Dewarping (`DocGeoNet` / `UVDoc`)
- **`PINTO0309/doc-dewarping` (NumPy + OpenCV Headless, 0 ML Weights):** สกัด Connected Components + LSD Line Segments เพื่อ Fit พื้นผิวทรงกระบอกทั่วไป (GCS) ผ่าน Levenberg–Marquardt (`1200–2200 px`) — คมชัดไม่เบลอเนื้อภาพ **แต่ล้มเหลวทันทีเมื่อเจอ รอยพับหักมุม (Folds), หน้าฉีกขาด, หรือหน้าที่มีตัวอักษรเบาบาง**
- **Neural Grid (`fh2019ustc/DocGeoNet` `24.8M` / `UVDoc` `8M`):** `DocGeoNet` ได้ `DIR300 CER 0.2189` / `DocUNet CER 0.1509–0.1821` และรับมือรอยพับยับได้ดีกว่า แต่สำหรับเหมรังษีซึ่งมีพิกัด `PL-CurvSeam` ระดับบรรทัดอยู่แล้ว **การทำ Line-Level Directed Deskew & Curved Rectification จะแม่นยำและรักษารอยเหล็กจารได้คมกว่าการบิดทั้งหน้า** (ยกเว้นหน้าสมุดไทยถ่ายมือถือที่ยับ/พับมาก ซึ่งอาจเสริม `UVDoc/docuwarp` เป็น Pre-Dewarp ทางเลือก)


---

## 6. การสังเคราะห์เชิงปริมาณข้ามโปรเจกต์และ 5 แกนเทคนิคสมัยใหม่สำหรับเหมรังษี

### 6.1 ตารางสังเคราะห์ที่ 1 — ปริมาณข้อมูลจริง vs ข้อมูลสังเคราะห์ vs ความแม่นยำ (Benchmark Reality Check)

ข้อมูลจริงจากกรณีศึกษาปี 2569 ชี้ชัดว่า **โครงการเอกสารโบราณไม่จำเป็นต้องมีภาพจริงหลักแสนบรรทัด** แต่ต้องมี "ข้อมูลจริงคุณภาพสูงระดับ 2,000–5,000+ บรรทัด" คู่กับ "ข้อมูลสังเคราะห์ที่จำลองความโค้งและพื้นผิวสมจริงระดับ ~300k–1.0M บรรทัด":

| โครงการ (สกุลอักษร) | ข้อมูลจริงที่ใช้เทรน | ข้อมูลสังเคราะห์ที่ใช้ | CER บนชุดทดสอบจริง | บทเรียนเชิงปริมาณ |
|---|---|---|---|---|
| **HippoCraft Rec v1** (ไทย) | **198 บรรทัด** (+ 32 replay/step) | ไม่มี | เลข `๙` 1/8 → **8/8** | แก้จุดสับสนเฉพาะคลาสด้วย KL Retention ใช้ตัวอย่างเพียง ~200 บรรทัดและเวลา 2 นาที |
| **CURIO** (Sharada โบราณ) | **1,622 บรรทัด** (รวมชุด 2,704) | **1.0M บรรทัด CBA** *(จุดอิ่มตัว)* | **6.9% / 9.1% CER** | ขยายจาก 0.1M → 1.0M ลด CER ชัด แต่ **2.5M–5.0M นิ่งสนิท** (คุณภาพดัดโค้งสำคัญกว่าปริมาณ) |
| **devanagari-manuscript-ocr** | **4,218–4,509 บรรทัด** (`LDII_85885`) | ไม่มี (`pieces → lines`) | **1.70% – 1.87% CER** | บรรทัดจริง ~4,500 บรรทัดที่ตัดเส้นโค้งแม่น + curriculum + `pool` ทำ < 2% CER ได้จริง |
| **Chakkhu-OCR-Khmer** | **4,539 บรรทัดจริง** + 4 ชุดเปิด | **300,000 บรรทัด** (10 สไตล์) | **3.60% CER** (KHOB) | 300k สังเคราะห์ + 4.5k จริง + 5-gram cluster LM ได้ < 4% CER และรัน ONNX int8 23 ms |
| **MIDF / eGangotri Sanskrit** | **18,990 บรรทัด** (1,916 หน้า train) | Augmentation เท่านั้น | **3.71% CER** (`M00638` 3.45%) | Forced Alignment จากคำปริวรรตที่มีอยู่แล้ว ช่วยขยายข้อมูลระดับหมื่นบรรทัดในงบ USD 17 |
| **Khmer-Pali OCR** | **73,663 บรรทัดพิมพ์** | ไม่มี | **1.7% บาลี / 1.2% เขมร** | คลังเฉพาะทาง ~70k บรรทัด + ปิด DAWG รักษาอักขรวิธีเขมร-บาลีได้เกือบสมบูรณ์ |
| **Netra-OCR V1** (เขมร) | 0 (ทดสอบ 220 ภาพมือถือจริง) | **1.3M บรรทัด** (`H=48`) | **0.96% KHOB / 5.31% Legal** | สังเคราะห์ล้วน 1.3M อ่านพิมพ์ได้ดีมาก แต่ภาพถ่ายจริงยังต้องอาศัย Fine-tune ข้ามโดเมน |
| **Practical-ML-OCR** (เขมร) | 0 (เทียบ KEPTA 3,383 จริง) | **2.0M บรรทัด** | **2.02% CER** (CRNN 2.89M) | CRNN 2.89M เทรนจากศูนย์ชนะ SVTRv2-Tiny และเร็วกว่าบน CPU ถึง 6× (`7.9 ms/บรรทัด`) |

---

### 6.2 ตารางสังเคราะห์ที่ 2 — กลยุทธ์ Tokenization และความเร็วประมวลผลบน CPU / GPU

| สายสถาปัตยกรรม | ขนาดโมเดล | รูปแบบ Token & ขนาดพจนานุกรม | ความเร็วประมวลผลที่วัดได้จริง | ข้อพิจารณาสำหรับ Electron Desktop (`เหมรังษี`) |
|---|---|---|---|---|
| **CRNN + CTC** (`Practical-ML-OCR`) | 2.89M | Code-point (`793` คลาส) | **7.9 ms/บรรทัด CPU** (224 lines/s @ b32) | เร็วที่สุดบน CPU แต่ต้องแปลงเป็น Cluster-CTC เพื่อแก้พินทุตกในอักษรขอม |
| **PP-OCRv6 Tiny + Cluster-CTC** (`AksonOCR-Lite`) | 1.5M (4.5 MB) | **2,455 คลาส** (2,149 คลัสเตอร์) | **8.1 ms/บรรทัด CPU** (15.6 ms w/ 180° flip) | **เหมาะที่สุดสำหรับสายหลัก Track A** ของเหมรังษี (ปรับเป็น `PP-OCRv6 Small` 7.7M + `H=64`) |
| **Netra-OCR V1 ONNX** | 19.2M (~120 MB) | **2,101 คลาส** (คลัสเตอร์+เดี่ยว) | **~13 ms/บรรทัด** (CPU/CUDA KV-cache) | ใช้ Chunks `100 px` + BiLSTM เชื่อมรอยต่อ |
| **Chakkhu ONNX int8 (CTC-only)** | 18.6M (39 MB int8) | **3,402 คลาสคลัสเตอร์** | **~23 ms/บรรทัด CPU** (`200 ms` ถ้าใช้ Beam 4) | ยืนยันว่า ONNX int8 CTC-only เร็วกว่า AR Decoder 9× โดยเสีย CER แค่ 0.22 จุด |
| **SVTRv2-Tiny ONNX** | 2.55M | Code-point (`793` คลาส) | **49.7 ms/บรรทัด CPU** / `18.3 ms` GPU | ช้ากว่า CRNN/PPLCNetV4 บน CPU จึงเหมาะกับ GPU Lab หรือเทียบความแม่นยำ Track B |
| **Compact VLMs** (`Typhoon 2`, `OpenThai 2.1 MD`, `Surya 2.5`, `Sansar 2B`) | 0.63B – 3B | Subword BPE | **1.0 – 5.1 วิ/หน้า** (บน A100 / H100 / RTX 5090); ~6 วิ/หน้า (Apple M3 Max) | ไม่เหมาะเป็น Runtime CPU หลักใน Electron แต่มีคุณค่าสำหรับสายวิจัย `hf-vlm-jsonl` |

---

### 6.3 ตารางสังเคราะห์ที่ 3 — กับดักความล้มเหลวที่พิสูจน์แล้วในปี 2569 และมาตรการป้องกันของเหมรังษี

| ความเสี่ยง / กับดักที่พบจริงในโครงการปี 2569 | หลักฐานเชิงประจักษ์จากกรณีศึกษา | มาตรการป้องกันที่บรรจุลงในมาตรฐานเหมรังษี |
|---|---|---|
| **1. การรวมน้ำหนักโมเดลข้ามโดเมน/สกุลอักษร (Weight Merging Collapse)** | `TIES-IndicOCR-Omni-v1` พบว่า Weight Fusion ทำ CER พังจาก `0.0998 → 1.0000` | ใช้ **Routed Specialist ONNX** แยกโมเดลตามโหมด (`thai-khom` vs `khmer-unicode` หรือใบลาน vs สมุดไทย) ใน [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) |
| **2. ตัวแก้คำผิดหลัง OCR แอบแก้บรรทัดที่อ่านถูกอยู่แล้ว** | `ByT5-Sanskrit` แอบแก้ไขบรรทัดที่ถูกอยู่แล้ว ~`11%`; `Khmer-Pali OCR` ต้องปิด DAWG เพื่อกันถูกแก้เป็นบาลีพม่า | บังคับสถาปัตยกรรม **Dual-Output Linguistic Layer (Zero Silent Overwrite)** Output A = Raw CTC, Output B = Optional KenLM/ByT5 Suggestion |
| **3. VLM หลุดวนลูปและเพี้ยนบนฟอนต์โบราณ/ลายมือ** | `Khmer-Sala OCR` พัง 45–100% บนฟอนต์ `Muol / Muol Pali`; `MIDF` ทิ้ง Qwen3.5 (20.71% CER + loops); `P220-ThaiOCR-9B` ลายมือยัง 16.79% CER | ใช้ **Modular Line-CTC (`H=64`)** เป็นแกนหลัก และหากวิจัย Track C (VLM) ต้องใส่ **GRPO / Unlikelihood / Repetition Guard** |
| **4. ข้อมูลรั่วไหลระหว่าง Train และ Test ระดับหนังสือ/ผูก** | `Khmer-Sala OCR` ยอมรับว่าหนังสือทุกเล่มใน Test อยู่ใน Train ด้วย; `Sansar`/`Practical-ML`/`MIDF` ต้องตรวจ Leakage | บังคับ **Manuscript-Level Stratified Split (80/10/10)** และด่านตรวจ Zero Leakage Gate ใน `gtPreFlightValidator.ts` |
| **5. Render-Back Verifier จับความผิดพลาดละเอียดไม่เก่ง** | `diffu-minicpm-ocr-htr-jev` ได้ `AUROC 0.988` กับคำหาย/สลับบรรทัด **แต่ได้เพียง `0.624` กับผิด ~5% CER** | ใช้เครื่องมือแนว Render-Back / Anomalous Length Score เฉพาะการตรวจจับ **Gross Mismatch (Alignment เลื่อน)** ใน `forcedAlignmentHelper.ts` ไม่ใช่แทนคนตรวจตัวสะกด |
| **6. ฉลากจาก Commercial LLM ทำให้ข้อมูลคัมภีร์เสียสัจจะ** | `Sansar OCR 2B` ห้ามใช้ฉลาก Commercial AI; `PalmLeaf-VQA` ชี้ว่า Gemini 3.5 Flash ยังได้แค่ 58% EM บนใบลาน | บังคับนโยบาย **Zero-Commercial-AI-Labels** สำหรับสถานะ `verified_gold` และ Val/Test Split |
| **7. แสงเงาและขั้วสีกลับด้าน (พื้นดำ-ตัวขาว/ทอง) ทำลายความแม่นยำทันที** | `UVDoc` ชี้ว่าแสงเงาเพียงอย่างเดียวทำให้ CER พุ่งจาก `0.004 → 0.439`; เอกสารพื้นดำ-อักษรขาวทำตัวแบ่งสีพื้นขาวพัง | ห้าม Hard Binarize, ใช้ Adaptive Background Polygon Inpaint (ถมสีพื้นจริงไม่ใช่สีขาว), ทำ Illumination Flattening (`DocRes P_diff`) และ Polarity Augmentation/Normalization |
| **8. ข้อความเอียงทแยง/แนวตั้ง/โค้งหลุดกรอบเมื่อแก้เอียงแค่มุมเล็ก** | `PINTO0309/doc-dewarping` พังกับรอยพับ; ตัวหมุนมุมแคบใช้ไม่ได้กับข้อความทแยง `30°–60°` หรือแนวตั้ง `90°` บนขอบ/ยันต์ | บังคับ **Directed Baseline Vector (จุดเริ่มต้น → จุดสิ้นสุด)** เพื่อคำนวณมุมหมุนเต็ม **`0°–360°`** คู่กับ Curved TPS/Piecewise Unwarp และ `SVTRv2 FRM` / `UniLipi` Count Head |

---

### 6.4 สรุป 5 แกนเทคนิคสมัยใหม่ที่นำเข้าสู่พิมพ์เขียวเหมรังษี

```mermaid
flowchart TD
    P1["แกนที่ 1: จับคู่แนวตั้ง (Vertical Cluster-CTC)\nยุบ 6 ชั้นแนวดิ่งเป็น 1 คลาสใน khom_rec_charset.json\nH=64..80 px + Compositional Weight-Tied Head + Count Head"] --> Core["หัวใจโมเดลอ่านอักษรขอมเหมรังษี\nTrack A: PP-OCRv6 Small (PPLCNetV4+lightsvtr)\nTrack B: OpenOCR SVTRv2 (FRM) / Kraken 7.2"]
    P2["แกนที่ 2: คลังศัพท์แยกชั้น (Dual-Output LM)\nOutput A = Diplomatic Raw (Zero Overwrite)\nOutput B = pyctcdecode + KenLM (เมื่อ conf < 0.70)"] --> Core
    P3["แกนที่ 3: สอน 3 ระดับ + เรขาคณิต 0–360 องศา\nบรรทัดโค้ง/ทแยง/ตั้ง + หลบรูร้อยลาน + PAGE-XML 2019\nพร้อม Equal-per-Hand Pool Sampling"] --> Core
    P4["แกนที่ 4: สังเคราะห์พื้นผิวหลากหลาย (CURIO + UniLipi + Augraphy)\nDiffusion Blank Leaf/Black Samut Khoi + สีหมึกจริง C_ink\nTPS Curvature + Polarity RandomInvert (งบคุ้มค่า ~1.0M)"] --> Core
    P5["แกนที่ 5: เร่งผลิต GT 5–10 เท่าแบบปลอดภัย\nForced Alignment (MIDF) + Surgical KL Fine-Tune (HippoCraft)\nตรวจวัดด้วย gCER (ERL-Labs) และ HTRVX XSD"] --> Core
```

1. **แกนที่ 1 — จับคู่แนวตั้ง (Vertical Grapheme-Cluster CTC + Auxiliary Count Head):** ยืนยันจาก `AksonOCR-Lite`, `Chakkhu-OCR-Khmer`, `UKTR`, และ `gemma-4-31b` ว่าสำหรับอักษรซ้อนเชิง การทายทั้งคอลัมน์เป็น 1 คลาสใน `khom_rec_charset.json` (ที่ความสูง `H=64` หรือ `80 px`) ร่วมกับ Compositional Weight Tying, `Width-Bucketed Batching`, และ Auxiliary Count Head (`UniLipi`: ลด CER `9.3% → 6.9%`) คือทางเลือกที่แม่นยำและเร็วที่สุดบน CPU
2. **แกนที่ 2 — สร้างคลังศัพท์แบบไม่แตะต้องต้นฉบับ:** ใช้ `KenLM` (จากพระไตรปิฎกเปิด + `.hemr` จริง) และแนวทาง `ByT5` ในชั้น Suggestion (`Output B`) เท่านั้น เพื่อเลี่ยงปัญหา Over-correction 11% และรักษาอักขรวิธีใบลาน
3. **แกนที่ 3 — สอน 3 ระดับ + รองรับพื้นผิวหลากหลายและเรขาคณิต `0°–360°`:** ผสมบรรทัดเต็มหน้า + ช่วงหลบรูร้อยลาน (`Split at Hole` / `Puṣpikā Bridging`) + Directed Baseline Deskew (`0°–360°`) / Curved Rectification + Adaptive Background Polygon Inpaint + Polarity Normalization (สำหรับสมุดไทยดำ/ขาวและใบลานทุกสี) พร้อมส่งออก `PAGE-XML 2019-07-15` ที่ผ่าน `HTRVX` และสุ่มถ่วงดุลทุกลายมือแบบ `pool`
4. **แกนที่ 4 — สังเคราะห์ข้อมูลตามความโค้งและพื้นผิวสมจริง (`CURIO` + `UniLipi` + `Augraphy` + `Intranetr`):** ใช้จุดโค้งจริงจาก `PL-CurvSeam`, ชิ้นส่วนจริงจาก `Intranetr`, สีหมึกจริง (`C_ink`) และความเสื่อมสภาพ 3 เฟสจาก `Augraphy` (`ColorPaper`, `InkColorSwap`, `Stains`, `ShadowCast`, `BleedThrough`, `Folding`) ในงบ ~300k–1.0M บรรทัด (ไม่จำเป็นต้องขยายเกินจุดอิ่มตัว)
5. **แกนที่ 5 — เร่งผลิต GT ด้วย Forced Alignment & Surgical Fine-Tuning:** จับคู่คำปริวรรตที่มีอยู่แล้วเข้ากับบรรทัดที่ `PL-CurvSeam` ตรวจจับได้ (`MIDF` pattern), ส่งเข้าตรวจใน GT Studio Workbench, และใช้ `KL-Regularized Surgical Fine-Tuning` (`HippoCraft` pattern) แก้คู่คลัสเตอร์ที่สับสนเฉพาะจุดได้อย่างรวดเร็ว

> **ขั้นตอนการอ่านถัดไป:**  
> - สำหรับกฎเตรียม Ground Truth, Canonicalizer 6 ชั้น, Sanitizer ทุกไวยากรณ์, และสเปก Export 4 รูปแบบ → อ่านต่อที่ **[02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md)**  
> - สำหรับคอนฟิก YAML แยก Track A/B/C และสูตรเทรนโมเดล → อ่านต่อที่ **[03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md)**  
> - สำหรับพิมพ์เขียวสถาปัตยกรรมโค้ด GT Studio ในเหมรังษี → อ่านต่อที่ **[04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md)**
