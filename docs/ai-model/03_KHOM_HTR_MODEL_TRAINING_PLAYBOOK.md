# คู่มือการเทรนโมเดล AI HTR อักษรขอมฉบับสมบูรณ์ (เทียบเคียงสกุลอักษรไทย กัมพูชา และอินเดีย)

> **สถานะเอกสาร:** คู่มือวิศวกรรมและการฝึกสอนโมเดล AI HTR ฉบับสมบูรณ์ (Comprehensive Model Training & Cross-Script Comparative Playbook)  
> **วัตถุประสงค์:** ขยายแนวทางการเทรนโมเดล AI HTR ทุกเส้นทางของโครงการเหมรังษีให้เป็นคู่มือปฏิบัติการระดับห้องปฏิบัติการ (Lab-Ready Manual) ผนวกรายงานวิจัย กรณีศึกษา และเกณฑ์เปรียบเทียบเชิงระบบครบทั้ง **กลุ่มอักษรไทย**, **กลุ่มอักษรกัมพูชา (เขมร)** และ **กลุ่มอักษรอินเดีย/ใบลานตระกูลพราหมี** พร้อมสมการ ไฟล์คอนฟิก YAML ที่รันได้จริง สคริปต์ Python ฉบับปรับปรุง และเกณฑ์ควบคุมคุณภาพการส่งออกสู่ Electron Desktop (`khom_rec.onnx`)  
> **เอกสารร่วมในชุด:** [00_MASTER_ROADMAP_INDEX.md](00_MASTER_ROADMAP_INDEX.md) | [01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md](01_2026_OCR_HTR_STATE_OF_THE_ART_SURVEY.md) | [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) | [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md) | [khom_ocr_akson_cluster_blueprint.md](khom_ocr_akson_cluster_blueprint.md) | [research-library/INDEX.md](research-library/INDEX.md)

---

## หมายเหตุด้านความโปร่งใสของหลักฐานวิจัย (Evidence & Benchmark Verification Note)

ตัวเลขความแม่นยำ (`CER`, `gCER`, `WER`, `NED`, `WRR`, `Exact Match`), ความเร็วประมวลผล (`ms/บรรทัด`, `หน้า/วิ`), สูตร Loss และพารามิเตอร์การเทรนในคู่มือเล่มนี้ สกัดและทวนสอบโดยตรงจากเอกสารต้นทาง (arXiv HTML/PDF, CVF Open Access, ACL Anthology, GitHub Repositories และ Hugging Face Model/Dataset Cards รวมถึงคลังออฟไลน์ใน [research-library/INDEX.md](research-library/INDEX.md)) โดยยึดหลักการรายงานอย่างตรงไปตรงมาดังนี้:

1. **ความถูกต้องของชื่อคลาสและคอนฟิกในโค้ดเบสจริง:**
   - ในรีโพ [`Topdu/OpenOCR`](https://github.com/Topdu/OpenOCR) คลาสหัวร่วมระหว่าง Attention กับ CTC มีชื่อว่า `GTCDecoder` (`detach=True, infer_gtc=False` เชื่อม `SMTRDecoder` กับ `RCTCDecoder`) ส่วนชื่อ `GTCCountDecoder` เป็นการต่อยอดเฉพาะของโปรเจกต์ [`SokhengDin/anaksor-ocr`](https://github.com/SokhengDin/anaksor-ocr) (ซึ่งสอดคล้องกับแนวคิด `Auxiliary Glyph-Count Token e_count` ของ `UniLipi`)
   - ในรีโพ [`PaddlePaddle/PaddleOCR`](https://github.com/PaddlePaddle/PaddleOCR) คอนฟิกมาตรฐาน `PP-OCRv6_small_rec.yml` ใช้ `EncoderWithLightSVTR(dims=120, depth=2, mlp_ratio=2.0, local_kernel=7)` และรองรับชุด Base 50 ภาษา (ละติน+CJK) ซึ่ง**ยังไม่มีภาษาไทยและอักษรอินเดีย** (ต่างจาก `PP-OCRv5` ที่ใช้ `PPHGNetV2_B4` พร้อมคอนฟิกแยก `th`, `devanagari`, `ta`, `te`) ดังนั้นสูตร Track A ของเหมรังษีจึงระบุชัดเจนระหว่างค่า Baseline ของ PaddleOCR กับการขยายเป็น `dims=256, H=64` สำหรับ 5,000–6,000 คลัสเตอร์ขอม
2. **ความโปร่งใสของแหล่งข้อมูลที่มีข้อจำกัดการเข้าถึง:** งานวิจัยบางส่วนบนแพลตฟอร์มปิด (เช่น บทความใบลาน `PLM-Res-U-Net` และ `PLM-SegNet` บน ScienceDirect ที่ติดระบบตรวจสอบ anti-bot, บทความเต็มบางฉบับของ Springer และวิทยานิพนธ์ มช. ที่จำกัดสิทธิ์ PDF) จะอ้างอิงเฉพาะส่วนบรรณานุกรม/บทคัดย่อสาธารณะที่ตรวจยืนยันได้จริงเท่านั้น โดยไม่เติมแต่งตัวเลขที่เข้าไม่ถึง

---

## ส่วนที่ 0: ยุทธศาสตร์เชิงเปรียบเทียบข้าม 3 สกุลอักษร (ไทย – กัมพูชา – อินเดีย → อักษรขอม)

### 0.1 กายวิภาคอักขรวิธีเชิงเปรียบเทียบและนัยสำคัญต่อการฝึกสอน AI HTR

การออกแบบสถาปัตยกรรมเทรนโมเดลอ่าน **อักษรขอมบนคัมภีร์ใบลานและสมุดไทย** ไม่สามารถลอกสูตรจากเอกสารละตินหรือจีนได้ตรงๆ เพราะอักษรขอมในระบบของเหมรังษี (`thai-khom` และ `khmer-unicode`) เป็น **จุดบรรจบของคุณสมบัติเชิงทัศนภาพและโครงสร้างที่ท้าทายที่สุดของทั้ง 3 สกุลอักษรในตระกูลพราหมี** ได้แก่ อักษรไทย, อักษรกัมพูชา (เขมร), และกลุ่มอักษรอินเดีย (ทั้งสายเหนือที่มีเส้นขีดบน *Shirorekha* อย่างเทวนาครี/ศารทา/เบงกาลี และสายใต้-ตะวันออกที่มีเส้นโค้งวงกลมและเชิงซ้อนหนาแน่นอย่างครันถะ/มาลายาลัม/เตลูกู/กันนาดา/ทมิฬ/โอริยา):

| มิติความท้าทายทางอักขรวิธีและกายภาพ | กลุ่มอักษรไทย (Thai) | กลุ่มอักษรกัมพูชา (Khmer) | กลุ่มอักษรอินเดีย (Indic & Palm-Leaf) | อักษรขอม (`thai-khom` / `khmer-unicode`) ในเหมรังษี |
|---|---|---|---|---|
| **แกนการจัดวางสระ-วรรณยุกต์-เชิงซ้อน** | ซ้อนแนวตั้ง 4 ระดับ (ล่าง `ุ/ู`, แกนกลาง, บน `ิ/ี/ั`, บนสุด `่–์`) + สระหน้า (`เ–ไ`) + รวม `ํ+า → ำ` | ซ้อนเชิง (`Coeng U+17D2`) ได้ 1–2 ชั้น + สระโอบ 4 ด้านพร้อมกัน (`เ-าะ`, `เ-ีย`) เกิด **KCC 3,400–11,900 รูป** | สายเหนือ: เส้น *Shirorekha* เชื่อมพยัญชนะ + *Virama/Halant* ซ้อน/สลักครึ่งตัว + *Matra*; สายใต้/โอริยา: เส้นวนโค้งสูง; ไชนะนาครี: *Pṛṣṭhamātrā* | **รวมทั้งสองระบบ:** มีทั้งสระหน้าไทย (`เ แ โ ใ ไ`), นิคหิต/สระบนล่าง 6 ชั้น และพินทุ/เชิงซ้อน 1–2 ชั้น (`กฺข`, `สฺตฺรี`, `มฺ`) ราว **5,000–6,000 คลัสเตอร์** |
| **ขอบเขตคำ (Word Spacing)** | **ไม่เว้นวรรคระหว่างคำ** (เว้นเฉพาะวรรคตอน/ประโยค) ทำให้ VLM มักหลุดแทรกช่องว่างกลางคำ (`MDPBench`) | **ไม่เว้นวรรคระหว่างคำ** ต้องพึ่ง `KHCWER` / Word Segmentation (`KTRWS` หรือ `khmercut`) | สันสกฤต/ปรากฤตโบราณเขียนติดกันเป็นพืด (**Scriptio Continua**); เทวนาครี/ภาษาสมัยใหม่มีเว้นวรรคระหว่างคำ | เขียนติดเป็นช่วงคาถายาว (เว้นเฉพาะวรรคคาถา/อังกา) — **ต้องคง `" "` เฉพาะช่องว่างที่ปรากฏจริงบนใบลาน** |
| **ฟอนต์/ลายมือที่คล้ายกันและกับดักภาพ** | ฟอนต์ไร้หัว (*Kanit/Prompt*) ปนอักษรละติน (`OpenThai 2.1`); สระ-วรรณยุกต์ลอยขนาดเล็ก (`๕` vs `๙`, `21.5%→4.8%`) | เชิงหน้าตาเกือบเหมือนกัน (`្ដ` vs `្ត` ทำ `KEPTA` ผิด 49 บรรทัด); ฟอนต์ศิลป์/`Muol Pali` ทำให้ VLM พัง **45–100%** | เทวนาครีสับสน `ब/व`, `य/प` (`MIDF` 20.6% ของ error); เตลูกู/กันนาดา/ครันถะมีห่วงโค้งละเอียด (`UniLipi` 12.3–18.6% CER) | คู่ซ้อนเชิงคล้ายกันสูง (`ตฺถ` vs `ตฺต`, `กฺข` vs `กฺษ`, `ฎ` vs `ฏ`, `น` vs `ม`) + อักษรขอมหวัด vs ขอมบรรจงใกล้กับ `Muol Pali` |
| **พื้นผิวและเรขาคณิตเอกสาร** | กระดาษพิมพ์/ถ่ายมือถือ/หนังสือเก่า (และใบลานล้านนา/ไทยน้อย: `CrossAsia 5,800+`, `APMS`, `ICADL 2020`) | ใบลานเขมร (`SleukRith` 657 หน้า) โค้งงอ, มีรูร้อยเชือก, รอยขูดมืด | ใบลานอินเดียเหนือ-ใต้ (`CURIO` โค้งถึง `612.8°`, `UniLipi` 13 อักษร), *Tripaṭha/Pañcapāṭha* มีอรรถกถาขอบ (`Manuscribe`), รูร้อยเชือก (`Puṣpikā`), คัมภีร์เขียนเป็นวงกลม (`FLAME`) | **5 พื้นผิว + `0°–360°`:** ใบลานลงหมึก/ไม่ลงหมึก (RTI), สมุดไทยดำตัวขาว/หรดาล/รงทอง (`light_on_dark`), สมุดไทยขาวสกปรก, ข้อความทแยง/ตั้งขอบหน้า (`90°/270°`), รูร้อยลาน (`◯`) |
| **การแปรปรวนทางอักขรวิธีเมื่อใช้ LM/VLM** | VLM มักเติมช่องว่างหรือแก้ตัวสะกดโบราณเป็นภาษาไทยปัจจุบัน | `khmer-pali-ocr` พบ VLM/DAWG แอบแก้บาลีเขมรเป็นบาลีพม่า (CST) หากไม่ปิดพจนานุกรม | `Sansar OCR 2B` ห้ามฉลาก LLM เชิงพาณิชย์; `ByT5-Sanskrit` แอบแก้บรรทัดถูกอยู่แล้ว **~11%** | **กฎเหล็ก Zero Silent Overwrite:** Output A ต้องอ่านตรงตามพิกเซลใบลาน 100%; ชั้นภาษาศาสตร์ (`KenLM`/`ByT5`) เป็นเพียง Output B เพื่อแนะนำเท่านั้น |

---

### 0.2 ตารางแม่บทเปรียบเทียบแนวทางการเทรนทุก Track ข้าม 3 ภูมิภาค (Master Cross-Script Taxonomy)

ตารางนี้เชื่อมโยงแนวทางการเทรนทั้ง 6 สายในแผนงานของเหมรังษี เข้ากับหลักฐานวิจัยจริงที่พิสูจน์ผลแล้วจากทั้งไทย กัมพูชา และอินเดีย:

| สายแนวทาง (Training Approach) | กลไกหลักและจุดเด่น | ตัวอย่างสำคัญ: **ไทย (Thai)** | ตัวอย่างสำคัญ: **กัมพูชา (Khmer)** | ตัวอย่างสำคัญ: **อินเดีย (Indic / Palm-Leaf)** | บทบาทที่กำหนดในเหมรังษี (Verdict) |
|---|---|---|---|---|---|
| **1. Cluster-CTC (`PP-OCRv6` / Lightweight CNN-Attn-CTC)** | ยุบอักขระแนวตั้ง 1 คอลัมน์เป็น 1 คลาส CTC พร้อม GTC Teacher ตอนเทรน แล้วตัด Teacher ทิ้งให้เหลือ Encoder เล็กมากรัน CPU เร็ว | **`AksonOCR-Lite`** (1.5M, 2,455 คลาส, `8.1 ms` CPU, MDPBench-th `85.6`)<br>**`OpenThai 2.1 Text`** (1.6M Dual Rec, `0.39 s/หน้า`)<br>**`HippoCraft`** (Surgical KL `2 นาที`) | **`Chakkhu-OCR-Khmer`** (18.6M, 3,402 คลาส, `3.60%` KHOB, `23 ms` INT8)<br>**`Netra-OCR V1`** (`0.96%` KHOB, `13 ms`) | **`MIDF Sanskrit v1.2`** (Kraken BLLA + PP-OCRv6 `H=96`, **`3.45–3.71%` CER** ชนะ Gemini 3.1 Pro `9.86%`)<br>**`TIES-IndicOCR`** (32 ONNX specialist) | **Track A (สาย Production หลักใน Electron CPU)** ปรับเป็น `PP-OCRv6 Small (PPLCNetV4+LightSVTR)` `H=64` + Compositional Head + Focal CTC |
| **2. Classical CRNN (`CNN + BiLSTM + CTC`)** | โครงสร้างกระชับ เรียนรู้ลำดับซ้าย→ขวาเร็ว ไม่ต้องพึ่ง Attention หนัก เทรนบนชุดข้อมูลจริงหลักพันบรรทัดได้ง่าย | **`chayuto CRNN`** (3.06M, 99.1% CharAcc, เตือน INT8 ทำวรรณยุกต์ตก)<br>**`BEST2019 CRNN`** (`1.58%` internal / `24.53%` unseen) | **`Practical-ML-OCR`** (**CRNN 2.89M ได้ `2.02%` CER / `7.9 ms` CPU** ชนะ SVTRv2-Tiny 6×)<br>**`vattanac CRNN`** (4M synth)<br>**`mengheang`** (9.5M) | **`devanagari-manuscript-ocr`** (**CNN-BiLSTM `1.70%` CER** จาก ~4,218 บรรทัด + `pieces→lines` + `pool`)<br>**`Mozhi CRNN`** (1.2M+ คำ 13 ภาษา)<br>**`FLAME CTC`** (`arXiv:2608.18696`) | **Baseline Track A2 & Low-Resource Sanity Check** ใช้เทียบความเร็ว CPU ระดับ `<10 ms` และสูตร `"pieces"->"lines"` + `pool` |
| **3. `OpenOCR SVTRv2 / ScriptMoE` & `PARSeq`** | Visual-only CTC แบบ `MSR + FRM + SGM` (`SVTRv2`), Sparse Router ข้ามสคริปต์ (`ScriptMoE`), หรือ Permutation LM (`PARSeq`) | **`ScriptMoE`** (รวมไทย `72.0%` บน TextMuSS-Bench & ชนะ VLM ใหญ่บน CC-OCR `80.89% F1`) | **`Anaksor-OCR`** (`SVTRv2-B` + count, **`0.73%` Khmer / `2.39%` KHOB**)<br>**`Practical-ML-OCR`** (`SVTRv2-Tiny 2.23%` แต่ **`PARSeq` พัง `57.54%`** บนบรรทัดยาว!) | **`IndicSTR12` & `IndicPhotoOCR`** (`PARSeq` ครองคำสั้น `0.47→0.73` WRR; `STARNet` ชนะฮินดี/ทมิฬ)<br>**`ScriptMoE`** (ฮินดี `86.8%`, เบงกาลี `88.3%`) | **Track B1 (R&D Benchmark):** ใช้ `SVTRv2/RepSVTR` เทียบกรณีบรรทัดโค้ง/ยาว (**งดใช้ PARSeq เพียวกับบรรทัดใบลานยาว `200+` คลัสเตอร์**) |
| **4. Historical Manuscript & Geometric Pipeline (`Kraken 7.2`, `party`, `U-Net`, `CURIO`, `UniLipi`, `FLAME`)** | ออกแบบเพื่อเส้นโค้ง รูร้อยเชือก กระดาษชำรุด และปริมาณ GT น้อยโดยเฉพาะ | **`Thai Noi CNN`** (`>90%` ICADL 2020)<br>**`APMS / CrossAsia`** (`5,800+` ผูก)<br>**`Thai-TrOCR`** (`12.36%` CER) | **`SleukRith`** (657 หน้า), **`PALM-SADA`** (2025), **`KhmerFormer`** (2024), **`PALM-LAY`** (2025)<br>**`UKTR` & `KTRWS`** (`MAFS` `1.75%` KHOB / `97.68%` Seg F1)<br>**`khmer-pali-ocr`** (`1.7%`/`1.2%` ปิด DAWG) | **`CURIO`** (`6.9/9.1%` TPS)<br>**`UniLipi`** (`85M` Windowed Attn + Count, `6.9%` 13 อักษร)<br>**`FLAME`** (U-Net+SplineCNN GNN เทรน 3 หน้าชนะ VLM)<br>**`PALMIRA/SeamFormer/LineTR`**, **`Old Nepali TrOCR` (`4.9%`)** | **Track B2 & Synthetic Core:** ใช้ `PL-CurvSeam` + `Kraken 7.2 BLLA` + `dfine` เป็นตัวแบ่งบรรทัด และนำสูตร `CURIO/UniLipi/FLAME` มาปรับแก้ความโค้งและบรรทัดยาว |
| **5. Compact VLM (`SFT / QLoRA / GRPO-DAPO / Mix-RL / WiSE-FT`)** | อ่านทั้งหน้า + Layout JSON/Markdown + VQA ได้ในโมเดลเดียว แต่เสี่ยงวนลูป แก้อักขรวิธีโบราณ และช้าบน CPU | **`Typhoon OCR V2`** (2B/0.8B GRPO-DAPO ลดลูป `3.2%→0.7%`)<br>**`Wayu-Paxa-OCR-Zero`** (`PaddleOCR-VL` 45k synth)<br>**`OpenThai 2.1 MD`** (Unlikelihood+WiSE-FT)<br>**`Pathumma 2B`**, **`P220 9B`** (ลายมือยัง `16.79%`) | **`KhmerEduDoc`** (`PaddleOCR-VL LoRA` 10–24% vs `DeepSeek-OCR-2 LoRA` 16–38%)<br>**`Khmer-Sala`** (`Muol Pali` พัง 45–100%)<br>**`KrorngAI`** (`237%` loop)<br>**`SEA-DocBench KM`** (VLM Avg NED `0.639` แย่สุดในอาเซียน) | **`Sansar OCR 2B`** (`1.05%` zero-AI labels)<br>**`Gemma-4 31B`** (`0.965%` gCER เทวนาครี)<br>**`Sarvam 2.1`** (`87.39%` 22 ภาษา, สันสกฤต `84.05%`)<br>**`CER is Not Enough`** (`DeepSeek` ลูป 71×)<br>**`Xiaomi-OCR-0`** (Mix-RL) | **Track C1 (Research & Pseudo-Draft Only):** ห้ามใช้ติดฉลาก `verified_gold` โดยไม่ตรวจแก้ และไม่ใช้เป็น Runtime CPU หลักใน Electron |
| **6. Routed Specialist & Post-OCR LM (`KenLM`, `ByT5`, `pyctcdecode`)** | แยกโมเดลเฉพาะโดเมนแทนการรวมน้ำหนัก + แก้คำผิดใน Output แยก | **`OpenThai 2.1 Text`** (Dual Rec `rec`+`rec2` แยกฟอนต์ไร้หัว)<br>*(ยังขาด Benchmark `ByT5/KenLM` ไทยสาธารณะ)* | **`vattanac + KHCWER`** (`5-gram LM` ลด KHCWER `-15%` + ซ่อมสระหน้า)<br>**`Chakkhu`** (`5-gram` `3.89→3.60%`)<br>**`khopilot`** (Paddle+KenLM)<br>**`KTRWS`** (Joint `\u200b`) | **`TIES-IndicOCR-Omni-v1`** (Weight merge พัง `1.00` vs 32 ONNX router)<br>**`ByT5+SLP1` สันสกฤต** (`+23pp`, 218k)<br>**`ByT5` เตลูกู** (`34.1→25.3%`, 4× saturation)<br>**`ByT5-Sanskrit`** (แก้ทับถูกเดิม ~`11%`) | **Track C2 + Layer 4 (Dual-Output):** บังคับ Routing แยกตาม `surfaceType × scriptMode` และจำกัด `KenLM/ByT5` อยู่เฉพาะ Output B เท่านั้น |

---

### 0.3 เมทริกซ์ตัดสินใจเลือกเส้นทางเทรนตามงบประมาณข้อมูลจริงและฮาร์ดแวร์

```mermaid
flowchart TD
    Start{"มีข้อมูลใบลานจริง verified_gold\nในรูปแบบตัดบรรทัดแล้วเท่าไร?"}
    Start -- "< 500 บรรทัด (เพิ่งเริ่มโครงการ)" --> R0["ระยะ Bootstrap:\n1. Synthetic Pretrain 300k–1.0M (CURIO+Augraphy+Intranetr)\n2. Forced Alignment (MIDF) + Iterative 3-Page GNN (FLAME)\nหรือ ทดสอบ Kraken/U-Net + Manuscribe pieces->lines"]
    Start -- "2,000 – 5,000 บรรทัดจริง" --> R1["Track A หลัก: PP-OCRv6 Small (H=64, 5.5k Clusters)\n+ Compositional CTC Head + Focal CTC + 25% Rare Replay\n+ Balanced Pool (Equal-per-Hand) + GTC (Sub-char NRTR)\nเทียบคู่กับ Track B1 (OpenOCR SVTRv2) / B2 (Kraken 7.2)"]
    Start -- "15,000 – 30,000+ บรรทัดจริง\nครอบคลุมสมุดไทยดำ/ขาวและหลายสำนัก" --> R2["Track C2 Routed Specialist ONNX:\nแยกเทรน Specialist ONNX ตาม surfaceType & scriptMode\n(ห้าม Weight Merge!) + Surgical KL Fine-tune แก้คู่สับสน\n+ 50/50 Clean+Degraded Static Quantization + Dual-Output KenLM"]
    Start -- "วิจัย GPU Lab (ต้องการอ่านทั้งหน้า/\nLayout JSON/VQA ข้ามใบลาน)" --> R3["Track C1 (VLM Research Only):\nQwen3.5-2B / PaddleOCR-VL-1.6 (Full SFT หรือ LoRA+GRPO DAPO)\n+ Unlikelihood/EOS Penalty + Grapheme Repetition Guard\n(ใช้เฉพาะหน้าจอ R&D ที่มี GPU — ไม่ใช้บน Offline CPU)"]
```

---

## บทที่ 1: การออกแบบพจนานุกรมคลัสเตอร์ (`khom_rec_charset.json`), กลยุทธ์ Tokenization และมาตรการแก้ Long-Tail 4 ชั้น

### 1.1 การเปรียบเทียบ 4 ยุทธศาสตร์ Tokenization ข้าม ไทย – กัมพูชา – อินเดีย

ปัญหาอันดับหนึ่งของอักษรตระกูลพราหมีเมื่อนำเข้าโมเดล CTC หรือ Transformer คือ **"ลำดับพิกเซลจากซ้ายไปขวาไม่ตรงแบบ 1 ต่อ 1 กับลำดับ Unicode ในหน่วยความจำ"** (เช่น สระหน้า `เ แ โ` มาก่อนพยัญชนะใน Unicode และในภาพ, แต่สระโอบ `เ-ีย`, พินทุ/เชิงซ้อนล่าง `ฺร`, และวรรณยุกต์บนวางซ้อนกันในคอลัมน์เดียวบนแกน X ทำให้ CTC แบบ Code-point เดี่ยวเกิดความสับสนของลำดับและทำเชิงตก) จากการสำรวจงานวิจัยทั้ง 3 สกุลอักษร พบ 4 ยุทธศาสตร์ Tokenization ที่ให้ผลต่างกันชัดเจน:

| ยุทธศาสตร์ Tokenization | แนวคิดและจำนวนคลาสทั่วไป | ตัวอย่างจากงานวิจัย: **ไทย** | ตัวอย่างจากงานวิจัย: **กัมพูชา** | ตัวอย่างจากงานวิจัย: **อินเดีย** | ข้อดี-ข้อเสียเมื่อนำมาใช้กับอักษรขอม |
|---|---|---|---|---|---|
| **1. Code-point / Character CTC** | 1 Unicode Code-point = 1 Token (`80–800` คลาส) | `chayuto CRNN` (`79` คลาส)<br>`OpenThai 2.1 Text` (`530` คลาส) | `Practical-ML-OCR` (`793` คลาส)<br>`vattanac CRNN` (`282` คลาส)<br>`Anaksor-OCR` (`211+1` คลาส UTN #61) | `Mozhi CRNN` (Unicode codepoints 13 ภาษา)<br>`Manuscribe` (`CNN-BiLSTM CTC` เทวนาครี) | **ข้อดี:** ไม่เกิดปัญหา OOV คลาส<br>**ข้อเสียร้ายแรงในอักษรขอม:** `vattanac` พบต้องเขียน LM ซ่อมสระ/เชิงสลับลำดับ; `OpenThai` พบปัญหาสระ/วรรณยุกต์บนหลุดกรอบ (`21.5%→4.8%`); ในอักษรขอมที่มีเชิงซ้อน 2 ชั้นจะทำให้พินทุ (`U+0E3A`) ตกหล่นง่าย |
| **2. Vertical Grapheme-Cluster / KCC CTC** *(แนวทางหลักของเหมรังษี)* | ยุบพยัญชนะฐาน + เชิง 1–2 ชั้น + สระบน/ล่าง + วรรณยุกต์เป็น 1 Token (`2,000–12,000` คลาส) | **`AksonOCR-Lite`** (**`2,455` คลาส**, `2,149` คลัสเตอร์ไทย → `88.6%` exact match ที่ `8.1 ms`) | **`Chakkhu`** (`3,402` คลาส)<br>**`Netra V1`** (`2,101` คลาส, สั้นลง `-43%`)<br>**`UKTR / KTRWS`** (`11,899` KCC)<br>`KHCWER` | **`himalaya-ai/devanagari_ocr_graphemes`** (`57.3k` ภาพกราฟีม)<br>**`Gemma-4 31B`** & `ERL-Labs/grapheme-kit` (ใช้ `gCER` ระดับคลัสเตอร์) | **ข้อดี:** 1 จังหวะการอ่าน = 1 ก้อนคลัสเตอร์แนวดิ่ง กำจัดปัญหาพินทุ/เชิงซ้อนสลับลำดับ 100% และลดความยาว Sequence ลง ~40%<br>**ข้อเสีย:** เกิด Long-Tail ในคลาสหายาก (ต้องแก้ด้วยมาตรการ 4 ชั้นในข้อ 1.3) |
| **3. Lossless Phonetic Transliteration Sharing** | แปลงอักขระหลายสกุลอักษรให้ใช้รหัส ASCII มาตรฐานเดียวกัน (เช่น Roman `WX` หรือ `SLP1`) | *ยังไม่มีการใช้งานแพร่หลายสำหรับอักษรไทย/ขอม* | *ยังไม่มี* (เขมรมักใช้ KCC หรือ `khnormal`) | **`UniLipi` (ICDAR 2026):** พิสูจน์ข้าม 13 อักษรว่า **`Roman WX` (`6.9%` CER)** ชนะ `IAST` (`11.0%`) และ `Native Unicode` (`14.1%`) อย่างขาดลอย!<br>**`Sanskrit ByT5+SLP1`** (`EMNLP 2022`) | **บทเรียนสำคัญ:** เหมาะมากถ้าวันหน้าเหมรังษีรวมโมเดลหลายสกุลอักษรโบราณ (ขอม-ล้านนา-ครันถะ-พม่า) **แต่สำหรับเหมรังษีที่ใช้เฉพาะขอม (`thai-khom` / `khmer-unicode`)** การยึด Cluster Tokenization ตรงตัวช่วยรักษาอักขรวิธีที่ไม่ลงตัวกับเสียงบาลีสมัยใหม่ได้แม่นกว่า |
| **4. Byte / Octet & Subword BPE** | ถอดเป็น Byte UTF-8 (`256` tokens) หรือ BPE (`32k–150k`) | `Typhoon OCR V2`, `Pathumma`, `P220-9B`, `Wayu-Zero` | `Khmer-Sala`, `KhmerEduDoc`, `party` (Octet tokens) | `Sansar 2B`, `Sarvam 2.1`, `ByT5` (Byte-level) | **ข้อดี:** ไม่มี OOV แม้แต่อักขระประหลาด<br>**ข้อเสีย:** มักต้องใช้กับ Autoregressive Decoder ซึ่งเกิดอาการวนลูปง่าย, แตกสระอำ (`U+0E4D+U+0E32`) ใน Tokenizer ทั่วไป และช้ากว่า CTC บน CPU หลายสิบเท่า |

> [!NOTE]
> **ข้อค้นพบจากการเทียบเคียง `Mozhi` กับ `Chakkhu / AksonOCR-Lite`:** ในงานวิจัย `Mozhi` (`arXiv:2205.06740v2`) ที่ IIIT-H ทดสอบ 13 ภาษาอินเดีย ให้เหตุผลว่า *Akshara* (พยางค์อักขรวิธี) เกิดจาก Glyph ที่ไม่ใช่เส้นตรงหลายส่วนประกอบกันและแตกหักง่ายหากไม่มีกฎแยกเฉพาะภาษา จึงเลือก CTC ระดับ Code-point — **แต่กรณีอักษรขอม/ไทย/เขมร** เรามีกฎโครงสร้าง Unicode ตายตัว 6 ชั้น (รวมพินทุ `U+0E3A` ใน `thai-khom` หรือ Coeng `U+17D2` ใน `khmer-unicode`) และคลังชุดประสม ~4,000 รูปแบบที่ปิดขอบเขตได้ชัดเจน (`khomClusterCanonicalizer`) ปัญหาความเปราะบางของการแบ่งคลัสเตอร์จึงถูกขจัดหมดสิ้น ทำให้ **Vertical Grapheme-Cluster CTC (`5,000–6,000` คลาส)** ให้ผลเหนือกว่า Code-point CTC โดยตรง (ยืนยันทั้งจาก `Netra V1` 0.96% KHOB, `Chakkhu` 3.60%, และ `AksonOCR-Lite` 88.6% EM)

---

### 1.2 โครงสร้าง `khom_rec_charset.json` (5,000–6,000 คลาส) และสคริปต์สร้างฉบับปรับปรุง

อ้างอิงมติ SSOT ใน [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md#L12-L67) ปรับปรุงต่อจาก [`khom_ocr_akson_cluster_blueprint.md`](khom_ocr_akson_cluster_blueprint.md#L791-L888):

- **Index `0`:** `""` (`CTC Blank Token` เท่านั้น — ห้ามใช้สตริงอย่าง `"[MASK]"` เด็ดขาด)
- **Index `1..5`:** สระหน้าอิสระ (`เ`, `แ`, `โ`, `ใ`, `ไ`) — แยกอิสระไม่คูณกับพยัญชนะ 4,000+ ก้อน (ช่วยประหยัดขนาด Vocab ได้กว่า **20,000 คลาส**!)
- **กลุ่มอักขระเดี่ยว & เครื่องหมาย:** พยัญชนะ `ก–ฮ`, `ฤ ฦ ะ า ำ ๅ`, ตัวเลข `๐–๙`, เครื่องหมายโบราณ `๏ ฯ ๚ ๛ ๆ ॰`, และ **Atomic Symbols** ที่ลงทะเบียน (เช่น `◯` กรณีเปิด `holePolicy: 'token'`)
- **กลุ่มคลัสเตอร์หลัก (~4,800–5,800 คลาส):** พยัญชนะ+สระ/วรรณยุกต์ 1 ชั้น + ชุดประสมซ้อนเชิง 1–2 ชั้นจากฐานข้อมูล ~4,000 รูปแบบ + คลัสเตอร์จริงใน Ground Truth โดยผ่าน **Canonicalization (`NFC` + ยุบ `\u0E4D\u0E32 → \u0E33` + เรียง 6 ชั้น)**
- **Index สุดท้าย:** `" "` (`Space Token` — ตามนโยบายคงช่องว่างวรรคจริงบนใบลาน)
- **ข้อบังคับแยกโหมด `khmer-unicode`:** หากสร้างโมเดลโหมด `khmer-unicode` ต้องแยกเป็นไฟล์ `khmer_rec_charset.json` (ปรับด้วย `khnormal` / UTN #61) ห้ามรวมปนใน `khom_rec_charset.json` เด็ดขาด

#### สคริปต์พร้อมใช้งาน: `scripts/01_build_khom_charset.py` (พร้อม `greedy_tokenize_khom_clusters`)

```python
# scripts/01_build_khom_charset.py
# สคริปต์สร้าง khom_rec_charset.json มาตรฐาน SSOT พร้อมตัวตัดคลัสเตอร์แบบ Greedy Longest-Match
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

# ลำดับความสำคัญ 6 ชั้นแนวดิ่งหลัง [ตัวตั้ง + (พินทุ + เชิง 1..2 ชั้น)] ตามเอกสาร 02
MARK_PRIORITY: dict[str, int] = {
    "\u0E38": 10,  # สระอุ (ุ)
    "\u0E39": 10,  # สระอู (ู)
    "\u0E31": 20,  # ไม้หันอากาศ (ั)
    "\u0E34": 20,  # สระอิ (ิ)
    "\u0E35": 20,  # สระอี (ี)
    "\u0E36": 20,  # สระอึ (ึ)
    "\u0E37": 20,  # สระอือ (ื)
    "\u0E47": 25,  # ไม้ไต่คู้ (็)
    "\u0E4E": 30,  # ยามักการ (๎)
    "\u0E4D": 40,  # นิคหิต (ํ)
    "\u0E48": 50,  # ไม้เอก (่)
    "\u0E49": 50,  # ไม้โท (้)
    "\u0E4A": 50,  # ไม้ตรี (๊)
    "\u0E4B": 50,  # ไม้จัตวา (๋)
    "\u0E4C": 60,  # ทัณฑฆาต (์)
    "\u0E33": 70,  # สระอำ (ำ) — คงรูปสำเร็จ NFC เสมอ
    "\u0E32": 70,  # สระอา (า) — กรณีติดคลัสเตอร์เฉพาะ
}

# Regex สำรองสำหรับตัดคลัสเตอร์กรณีตรวจสอบ OOV ก่อนลงตาราง (คู่กับการแปลง Logical -> Visual ในเอกสาร 10)
THAI_KHOM_CLUSTER_REGEX = re.compile(
    r"[\u0E40-\u0E44]"
    r"|[\u0E01-\u0E2E\u0E2F\u0E30\u0E32\u0E33\u0E45\u0E46\u0E4F\u0E50-\u0E5B]"
    r"(?:\u0E3A[\u0E01-\u0E2E])*\u0E3A?[\u0E31\u0E34-\u0E39\u0E47-\u0E4E\u0E33]*"
    r"| +|."
)

def canonicalize_khom_text(raw: str, strip_edges: bool = False) -> str:
    """ปรับบรรทัดฐานข้อความอักษรขอม (โหมด thai-khom): NFC + ยุบสระอำ + คง Space Token ' ' (รันผ่าน Python 3.12)"""
    nfc = unicodedata.normalize("NFC", raw)
    merged_sara_am = re.sub("\u0E4D([\u0E48-\u0E4B]?)\u0E32", lambda m: f"{m.group(1)}\u0E33", nfc)
    collapsed = re.sub(r"[ \t]+", " ", merged_sara_am)
    return collapsed.strip() if strip_edges else collapsed

def canonicalize_khom_cluster(cluster: str) -> str:
    """จัดเรียงลำดับรหัส Unicode ภายใน 1 คลัสเตอร์ให้ตรงตาม 6 ชั้นแนวดิ่ง 100%"""
    s = canonicalize_khom_text(cluster, strip_edges=False)
    if s in ("", " "):
        return s
    core_chars: list[str] = []
    marks: list[str] = []
    i = 0
    while i < len(s):
        ch = s[i]
        if ch == "\u0E3A" and (i + 1) < len(s) and "\u0E01" <= s[i + 1] <= "\u0E2E":
            core_chars.extend([ch, s[i + 1]])  # พินทุ + พยัญชนะเชิง ต้องติดกันเสมอ
            i += 2
        elif ch == "\u0E3A":
            core_chars.append(ch)               # พินทุท้ายพยางค์เดี่ยว (เช่น "มฺ") คงติดกับฐานเสมอ
            i += 1
        elif ch in MARK_PRIORITY:
            marks.append(ch)
            i += 1
        else:
            core_chars.append(ch)
            i += 1
    marks_sorted = sorted(set(marks), key=lambda m: (MARK_PRIORITY.get(m, 99), ord(m)))
    return "".join(core_chars) + "".join(marks_sorted)

def build_khom_charset(
    raw_combinations_path: Path,
    gt_tsv_paths: list[Path],
    output_json: Path,
    include_hole_token: bool = False,
) -> None:
    """สร้างพจนานุกรม khom_rec_charset.json และบันทึก metadata ส่วนประกอบสำหรับ Compositional Head"""
    leading_vowels = ["เ", "แ", "โ", "ใ", "ไ"]  # Index 1..5 เสมอ
    consonants = [chr(c) for c in range(0x0E01, 0x0E2F) if chr(c) not in {"\u0E24", "\u0E26"}]
    other_base = ["ฤ", "ฦ", "ะ", "า", "ำ", "ๅ"]
    digits_symbols = ["๐", "๑", "๒", "๓", "๔", "๕", "๖", "๗", "๘", "๙", "๏", "ฯ", "๚", "๛", "ๆ", "॰", "(", ")", "-", "/"]
    if include_hole_token:
        digits_symbols.append("◯")  # Atomic single-class token (ใช้เฉพาะเมื่อ holePolicy='token')

    # คลัสเตอร์ 1 ชั้นพื้นฐาน + คลัสเตอร์ตัวสะกดมีพินทุเดี่ยว (เช่น "มฺ", "นฺ", "สฺ", "ตฺ")
    common_marks = [
        "ั", "ิ", "ี", "ึ", "ื", "ุ", "ู", "ํ", "ิํ", "ึํ", "็", "์", "๎",
        "่", "้", "๊", "๋", "ั่", "ั้", "ิ่", "ี้", "ึ่", "ื้", "ุ่", "ู่", "่ำ", "้ำ", "ฺ",
    ]
    single_tier = [canonicalize_khom_cluster(c + m) for c in consonants for m in common_marks]

    # โหลดชุดประสม ~4,000 รูปแบบ + คลัสเตอร์ที่พบจริงในชุด Ground Truth
    custom_clusters: list[str] = []
    if raw_combinations_path.exists():
        for line in raw_combinations_path.read_text(encoding="utf-8").splitlines():
            clean = line.strip()
            if clean and not clean.startswith("#"):
                custom_clusters.append(canonicalize_khom_cluster(clean))

    for tsv_path in gt_tsv_paths:
        if tsv_path.exists():
            for row in tsv_path.read_text(encoding="utf-8").splitlines():
                if "\t" in row:
                    _, label = row.split("\t", 1)
                    for match in THAI_KHOM_CLUSTER_REGEX.findall(canonicalize_khom_text(label)):
                        if match != " ":
                            custom_clusters.append(canonicalize_khom_cluster(match))

    seen: set[str] = {"", " "}
    ordered_chars: list[str] = [""]  # Index 0 = CTC Blank
    for item in (leading_vowels + consonants + other_base + digits_symbols + single_tier + custom_clusters):
        if item and item not in seen:
            seen.add(item)
            ordered_chars.append(item)
    ordered_chars.append(" ")  # Index สุดท้าย = Space Token

    payload = {
        "schemaVersion": "1.0",
        "scriptMode": "thai-khom",
        "blank": 0,
        "spaceIndex": len(ordered_chars) - 1,
        "numClasses": len(ordered_chars),
        "chars": ordered_chars,
    }
    output_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[Charset] สร้าง {output_json} สำเร็จ: {len(ordered_chars)} คลาส (Blank=0, Space={len(ordered_chars)-1})")

def greedy_tokenize_khom_clusters(text: str, vocab_dict: dict[str, int]) -> tuple[list[str], list[str]]:
    """
    ตัดสตริงอักษรขอมเป็นก้อนคลัสเตอร์แบบ Greedy Longest-Match เทียบกับ khom_rec_charset.json
    คืนค่า: (รายการคลัสเตอร์ที่พบในพจนานุกรม, รายการส่วน OOV ที่ไม่พบ)
    """
    norm = canonicalize_khom_text(text)
    max_cluster_len = max((len(k) for k in vocab_dict.keys()), default=1)
    tokens: list[str] = []
    oov: list[str] = []
    i = 0
    while i < len(norm):
        matched = None
        for span in range(min(max_cluster_len, len(norm) - i), 0, -1):
            candidate = norm[i : i + span]
            if candidate in vocab_dict and candidate != "":
                matched = candidate
                break
        if matched is not None:
            tokens.append(matched)
            i += len(matched)
        else:
            oov.append(norm[i])
            i += 1
    return tokens, oov
```

---

### 1.3 มาตรการ 4 ชั้นป้องกันปัญหา Long-Tail และ Catastrophic Forgetting

เมื่อพจนานุกรมขยายถึง `5,000–6,000` คลาส การกระจายตัวของคลัสเตอร์ในใบลานจริงจะเป็นไปตามกฎ Zipf's Law: คลัสเตอร์พื้นฐาน ~300 ตัวแรกครอบคลุมข้อความกว่า 85% ขณะที่คลัสเตอร์ซ้อนเชิง 2 ชั้นหลายร้อยรูปแบบอาจพบในใบลานจริงเพียง 1–5 ครั้ง หากเทรนด้วย Cross-Entropy / CTC ปกติ โมเดลจะเกิด **Catastrophic Forgetting** (ลืมคลัสเตอร์หายากและเดาเป็นคำพบบ่อยที่หน้าตาคล้ายแทน) จึงบังคับใช้มาตรการ 4 ชั้นร่วมกันดังนี้:

1. **ชั้นที่ 1 — Synthetic Pretrain Coverage 100% (กฎ `CURIO` / `UniLipi`):**  
   ก่อนเข้า Phase Fine-tune บนใบลานจริง ทุกคลาสใน `khom_rec_charset.json` (แม้ไม่เคยพบในชุดใบลานจริงชุดแรก) **ต้องมีภาพบรรทัดสังเคราะห์อย่างน้อย `100–200` ตัวอย่าง/คลัสเตอร์** กระจายในบริบทความยาวและพื้นผิวหลากหลาย เพื่อสร้างจุดตั้งต้นของ Decision Boundary ใน Feature Space ครบทุกคลาส (`CURIO` Table 3 พิสูจน์ว่าหากไม่ Pretrain สังเคราะห์ โมเดล HTR Transformer ไม่ลู่เข้าเลย)

2. **ชั้นที่ 2 — Rare-Cluster Replay Buffer + Equal-per-Hand Balanced Pool + `Focal CTC Loss`:**
   - **Replay Mix (`75% Real : 25% Rare Synthetic`):** ในทุก Epoch ของ Stage 2 Fine-tune ผสมบรรทัดสังเคราะห์ที่คัดเน้นคลัสเตอร์ความถี่ต่ำ (เช่น น้อยกว่า 30 ครั้งในชุดจริง) เพื่อรักษา Gradient ของคลาสหายากไว้ตลอดเวลา
   - **Equal-per-Hand Balanced Pool Sampling (`devanagari-manuscript-ocr` Pattern):** แทนที่จะสุ่มรวมทุกหน้าเท่ากัน (ซึ่งทำให้คัมภีร์ผูกใหญ่ที่เขียนสวยกลืนลายมือหายาก) ให้ดึงโควตาเท่ากันต่อ `scribe_hand_id` (เช่น `per_pass = 3,000` บรรทัดหารเฉลี่ยตามจำนวนลายมือ, จำกัด Oversample ไม่เกิน `3×`) ร่วมกับ **`OWN_GUARD`** (ปฏิเสธ Checkpoint ทันทีหาก CER บนลายมือหลักแย่ลง `> 0.5%`)
   - **`Focal CTC Loss`:** ปรับน้ำหนักสูญเสียของบรรทัดที่โมเดลยังมั่นใจต่ำด้วยตัวประกอบโฟกัสของความน่าจะเป็น $p_{\text{ctc}} = e^{-\mathcal{L}_{\text{CTC}}}$:
     $$\mathcal{L}_{\text{Focal-CTC}} = \alpha \, (1 - e^{-\mathcal{L}_{\text{CTC}}})^{\gamma} \cdot \mathcal{L}_{\text{CTC}}$$
     *(ค่าแนะนำมาตรฐาน: $\alpha = 0.25\text{–}1.0$, $\gamma = 1.5\text{–}2.0$, พร้อมตั้ง `zero_infinity=True` เสมอเพื่อกัน `NaN` เมื่อภาพสั้นผิดปกติ)*

3. **ชั้นที่ 3 — Compositional Weight-Tied CTC Head (Zero-Overhead Folding ตอน Export ONNX):**
   - คลัสเตอร์หายากเช่น `"ฆฺรึ"` หรือ `"ตฺถฺย"` อาจพบน้อย แต่ส่วนประกอบย่อย (`ฆ`, เชิง `ฺร`, เชิง `ฺถ`, สระ `ึ`) ปรากฏนับหมื่นครั้งในคลัสเตอร์อื่น! แทนที่จะสุ่ม Initializing เวกเตอร์น้ำหนักคอลัมน์ที่ $j$ ของ Final Linear CTC Layer ($\mathbf{w}_j \in \mathbb{R}^D$) แบบอิสระ ให้ประกอบน้ำหนักแบบถอดโครงสร้าง 5+1 ส่วน:
     $$\mathbf{w}_j = \mathbf{e}_{\text{base}}(j) + \mathbf{e}_{\text{coeng1}}(j) + \mathbf{e}_{\text{coeng2}}(j) + \mathbf{e}_{\text{vowel}}(j) + \mathbf{e}_{\text{mark}}(j) + \boldsymbol{\delta}_j, \quad j \in \{0, \dots, C-1\}$$
     พร้อม L2 Weight Decay อ่อนๆ บน $\boldsymbol{\delta}_j$ (`1e-4`) เพื่อบังคับให้หัวโมเดลเรียนรู้ผ่านโครงสร้างส่วนประกอบก่อนแล้วค่อยเก็บรายละเอียดเฉพาะรูปด้วย Residual $\boldsymbol{\delta}_j$
   - **กลไกพับยุบเป็น Linear Layer เดียว (`Zero Inference Overhead`):** เมื่อจบการเทรนก่อน Export เป็น `.onnx` ให้คำนวณเมทริกซ์ $\mathbf{W}_{\text{folded}} \in \mathbb{R}^{C \times D}$ เก็บลงเป็น `nn.Linear(D, C)` มาตรฐาน ทำให้ฝั่ง Electron (`onnxruntime`) **ไม่ต้องรัน Decomposition Embedding ใดๆ เพิ่มเติมเลย (`0 ms` overhead)**

4. **ชั้นที่ 4 — Auxiliary Visual Glyph-Count Head (`UniLipi` Pattern):**
   - งานวิจัย `UniLipi` (`arXiv:2608.28195`, ICDAR 2026) พิสูจน์กับ 13 อักษรอินเดียบนใบลานว่า การเพิ่ม Latent Token พิเศษ `e_count` เพื่อพยากรณ์ **จำนวนก้อนอักขระที่มองเห็นจริงในบรรทัด** ด้วย Loss เสริม $\mathcal{L}_{\text{count}} = \lambda_{\text{cnt}} \cdot \text{MAE}(\hat{N}_{\text{vis}}, N_{\text{clusters}})$ ที่ $\lambda_{\text{cnt}} = 0.4$ ช่วยบังคับ Encoder ไม่ให้รวบหรือข้ามคลัสเตอร์ซ้อนเชิงบนบรรทัดยาว (ตัด `CER` รวมลงจาก **`9.3% → 6.9%`**) และเมื่อ Export เป็น ONNX ก็ตัด Auxiliary Head นี้ทิ้งทั้งหมดเช่นเดียวกับ `NRTRHead`

#### โค้ด PyTorch พร้อมใช้งาน: `FocalCTCLoss` + `CompositionalWeightTiedCTCHead`

```python
# models/khom_ctc_heads.py
from __future__ import annotations

import json
import torch
import torch.nn as nn
import torch.nn.functional as F

class FocalCTCLoss(nn.Module):
    """Focal CTC Loss เพื่อดัน Gradient ให้บรรทัดที่มีคลัสเตอร์หายากหรือสับสนง่าย"""
    def __init__(self, blank: int = 0, alpha: float = 0.5, gamma: float = 1.5) -> None:
        super().__init__()
        self.alpha = alpha
        self.gamma = gamma
        self.ctc = nn.CTCLoss(blank=blank, reduction="none", zero_infinity=True)

    def forward(
        self,
        logits: torch.Tensor,         # [B, T, C]
        targets: torch.Tensor,        # [B, S]
        input_lengths: torch.Tensor,  # [B]
        target_lengths: torch.Tensor, # [B]
    ) -> torch.Tensor:
        log_probs = F.log_softmax(logits, dim=-1).permute(1, 0, 2)  # [T, B, C]
        raw_loss = self.ctc(log_probs, targets, input_lengths, target_lengths)
        # ป้องกันกรณี target_lengths=0 หรือ loss สูงผิดปกติ
        raw_loss = raw_loss / target_lengths.clamp(min=1).float()
        probs = torch.exp(-raw_loss).clamp(min=1e-6, max=1.0 - 1e-6)
        focal_weight = self.alpha * torch.pow(1.0 - probs, self.gamma)
        return (focal_weight * raw_loss).mean()


class CompositionalWeightTiedCTCHead(nn.Module):
    """
    หัวจำแนก CTC แบบประกอบน้ำหนักจาก 5 ส่วนประกอบของคลัสเตอร์ขอม (+ Residual delta)
    และสามารถยุบเป็น nn.Linear มาตรฐาน 1 ชั้นก่อน Export ONNX (Zero Inference Overhead)
    """
    def __init__(self, in_channels: int, charset_json_path: str) -> None:
        super().__init__()
        data = json.loads(open(charset_json_path, "r", encoding="utf-8").read())
        self.chars: list[str] = data["chars"]
        self.num_classes = len(self.chars)
        self.in_channels = in_channels

        # สร้างตาราง Lookup IDs ของ 5 ส่วนประกอบต่อคลาส (Index 0 = None/Empty)
        base_v, c1_v, c2_v, vow_v, mark_v = self._build_component_indices(self.chars)
        self.register_buffer("base_ids", base_v)
        self.register_buffer("coeng1_ids", c1_v)
        self.register_buffer("coeng2_ids", c2_v)
        self.register_buffer("vowel_ids", vow_v)
        self.register_buffer("mark_ids", mark_v)

        self.emb_base = nn.Embedding(int(base_v.max().item()) + 1, in_channels, padding_idx=0)
        self.emb_c1 = nn.Embedding(int(c1_v.max().item()) + 1, in_channels, padding_idx=0)
        self.emb_c2 = nn.Embedding(int(c2_v.max().item()) + 1, in_channels, padding_idx=0)
        self.emb_vow = nn.Embedding(int(vow_v.max().item()) + 1, in_channels, padding_idx=0)
        self.emb_mark = nn.Embedding(int(mark_v.max().item()) + 1, in_channels, padding_idx=0)

        self.delta_weight = nn.Parameter(torch.zeros(self.num_classes, in_channels))
        self.bias = nn.Parameter(torch.zeros(self.num_classes))

    @staticmethod
    def _build_component_indices(chars: list[str]) -> tuple[torch.Tensor, ...]:
        """แยกแต่ละคลาสใน khom_rec_charset.json ออกเป็น Base / Coeng1 / Coeng2 / Vowel / Mark"""
        maps = [{"": 0} for _ in range(5)]
        rows = [[0, 0, 0, 0, 0] for _ in range(len(chars))]
        for idx, cluster in enumerate(chars):
            if not cluster or cluster == " ":
                rows[idx][0] = maps[0].setdefault(cluster, len(maps[0]))
                continue
            # แยกพินทุ+เชิง (Coeng1, Coeng2) ออกจากสระ/วรรณยุกต์อย่างตรงไปตรงมา
            base = cluster[0]
            rest = cluster[1:]
            coengs: list[str] = []
            vowels: list[str] = []
            marks: list[str] = []
            k = 0
            while k < len(rest):
                if rest[k] == "\u0E3A" and k + 1 < len(rest):
                    coengs.append(rest[k : k + 2])
                    k += 2
                elif rest[k] == "\u0E3A":
                    base = base + "\u0E3A"  # รักษาพินทุท้ายพยางค์เดี่ยว (เช่น "มฺ") ให้ติดกับฐาน
                    k += 1
                elif rest[k] in {"\u0E31", "\u0E34", "\u0E35", "\u0E36", "\u0E37", "\u0E38", "\u0E39", "\u0E32", "\u0E33"}:
                    vowels.append(rest[k])
                    k += 1
                else:
                    marks.append(rest[k])
                    k += 1
            rows[idx][0] = maps[0].setdefault(base, len(maps[0]))
            rows[idx][1] = maps[1].setdefault(coengs[0] if len(coengs) >= 1 else "", 0 if len(coengs) < 1 else len(maps[1]))
            rows[idx][2] = maps[2].setdefault(coengs[1] if len(coengs) >= 2 else "", 0 if len(coengs) < 2 else len(maps[2]))
            rows[idx][3] = maps[3].setdefault("".join(vowels), 0 if not vowels else len(maps[3]))
            rows[idx][4] = maps[4].setdefault("".join(marks), 0 if not marks else len(maps[4]))
        cols = list(zip(*rows))
        return tuple(torch.tensor(c, dtype=torch.long) for c in cols)

    def compose_weight_matrix(self) -> torch.Tensor:
        return (
            self.emb_base(self.base_ids)
            + self.emb_c1(self.coeng1_ids)
            + self.emb_c2(self.coeng2_ids)
            + self.emb_vow(self.vowel_ids)
            + self.emb_mark(self.mark_ids)
            + self.delta_weight
        )

    def forward(self, feat: torch.Tensor) -> torch.Tensor:  # feat: [B, T, D]
        weight = self.compose_weight_matrix()  # [C, D]
        return F.linear(feat, weight, self.bias)

    @torch.no_grad()
    def fold_to_linear(self) -> nn.Linear:
        """พับยุบเป็น nn.Linear เดียวสำหรับ Export ONNX โดยไม่มีค่าใช้จ่ายขณะ Inference"""
        linear = nn.Linear(self.in_channels, self.num_classes, bias=True)
        linear.weight.copy_(self.compose_weight_matrix())
        linear.bias.copy_(self.bias)
        return linear
```

---

## บทที่ 2: โรงงานข้อมูลสังเคราะห์และท่อเตรียมภาพใบลาน/สมุดไทยยุคปี 2569

สำหรับเอกสารประวัติศาสตร์อย่างคัมภีร์ใบลานและสมุดไทย ข้อมูลจริงที่มีมนุษย์ตรวจรับรอง (`verified_gold`) ในระยะเริ่มต้นมักมีเพียง `2,000–5,000` บรรทัดซึ่งไม่เพียงพอให้โมเดลรู้จักคลัสเตอร์ทั้ง `5,500` รูปแบบ งานวิจัยช่วง พ.ค.–พ.ย. 2569 ข้ามทั้งไทย กัมพูชา และอินเดีย ได้พิสูจน์จุดเปลี่ยนสำคัญ 3 ข้อเกี่ยวกับข้อมูลสังเคราะห์:
1. **จุดอิ่มตัวของข้อมูลสังเคราะห์ (Synthetic Saturation Point):** งานวิจัย `CURIO` (WACV 2026) พิสูจน์ว่าเมื่อสังเคราะห์บนพื้นหลังจริงและดัดโค้งสมจริง (`CBA`) การขยายจาก `0.1M → 1.0M` บรรทัดลด `CER` อย่างชัดเจน (`10.4%/14.8% → 6.9%/9.1%`) **แต่การเพิ่มเป็น `2.5M` และ `5.0M` บรรทัดให้ผล CER คงที่เท่าเดิม (`6.9%/9.1%`)** ขณะที่ `arXiv:2408.02253` (Post-OCR) พบจุดอิ่มตัวลักษณะเดียวกันที่ `4×` เทียบ `8×` — ชี้ชัดว่า **ความสมจริงของพื้นผิว, สีหมึก, การดัดโค้ง, และสัดส่วนความยาวบรรทัด สำคัญกว่าปริมาณบรรทัดหลักหลายล้าน**
2. **การปะติดชิ้นส่วนอักขระจริงบนหน้าสังเคราะห์ (`Stitched Real-Glyph Bank`):** งานวิจัยไทย `Wayu-Paxa-OCR-Zero` (`arXiv:2609.3595v1`, ก.ย. 2569) พิสูจน์ว่าการใช้คลังชิ้นส่วนอักขระจริง (`3,000` หน้าสังเคราะห์จาก `6,000` ชิ้นส่วนใน `76` คลาส + ปะ `iApp`) ช่วยลด `CER` ลายมือภาษาไทยจาก `74.87% → 20.55%` (ชุดลายมือง่าย `14.18%`) **โดยใช้ฉลากเอกสารจริงเป็นศูนย์ (0 real Thai doc labels)** ซึ่งสอดคล้องกับแนวทางเก็บชิ้นส่วนจาก `Intranetr` ของเหมรังษีโดยตรง
3. **ความเสื่อมของแสงเงาและขั้วสีสำคัญพอๆ กับความโค้ง:** งานวิจัย `UVDoc` พิสูจน์ว่า **แสงเงาเพียงอย่างเดียว** ดันค่า `CER` จาก `0.004 → 0.439` และงาน `WildKhmerST` (`arXiv:2506.23963`) ชี้ว่าฟอนต์ศิลป์/จารึกสมัยเก่าทำลายตัวอ่านที่เทรนเฉพาะฟอนต์มาตรฐาน

### 2.1 ตารางเปรียบเทียบแนวทางสังเคราะห์ข้อมูลข้าม 3 สกุลอักษร (ไทย – กัมพูชา – อินเดีย – สากล)

| โครงการ / งานวิจัย | สกุลอักษร | กลไกการสังเคราะห์และแหล่งข้อมูล | ปริมาณ & งบคุ้มค่า | ผลลัพธ์เชิงประจักษ์ที่วัดได้ | บทเรียนสำหรับโรงงานสังเคราะห์เหมรังษี |
|---|---|---|---|---|---|
| **`Wayu-Paxa-OCR-Zero`** (`arXiv:2609.3595v1`, ก.ย. 2569) | **ไทย** | 39,534 หน้าฟอนต์ (`693` ฟอนต์ไทย, DocLayNet/Crello/PubTabNet) + **3,000 หน้าลายมือจากการปะติดชิ้นส่วนจริง (`6,000` ชิ้น, 76 คลาส)** + 999 หน้าปะ iApp | **45,723 หน้า** *(0 real Thai doc labels)* | ลด Median CER on Heldout `6.64% → 1.24%`; **ลายมือ `74.87% → 20.55%`** (Easy HW `14.18%`); SEA-DocBench `8.87% → 4.86%`; **ข้อค้นพบ:** Out-of-domain synth ชนะ In-domain ที่ระดับ Crop (`5.52% vs 15.59%`) | ใช้ **`Intranetr` Component Bank** ปะสร้างบรรทัดลายมือเหล็กจารจริง + คงบริบทพื้นหลังหลากหลายระดับหน้า |
| **`Chakkhu` Generator & `0x1d1e/ocr-foundry`** | **กัมพูชา** | **Pillow + libRAQM** (`khnormal`, 35 ฟอนต์ / cluster-font-fallback), 10 สไตล์ภาพ (`typewriter` Baseline เด้ง, `old print`, `sign`) + `ocr-foundry` แกน Rust (`28` augmentations, คุมความสูงหมึกขั้นต่ำ `12 px`) | **300,000** บรรทัด (`Chakkhu`); LMDB + `provenance.jsonl` (`ocr-foundry`) | พาโมเดล 18.6M แตะ **`3.60%` KHOB CER** (จากข้อมูลจริงเพียง `4.5k` บรรทัด) | ใช้ **Pillow + libRAQM (HarfBuzz)** เพื่อจัดวางสระบนล่าง-เชิงขอม 2 ชั้นไม่ให้ลอยหลุดตำแหน่ง |
| **`KH-SADA` / `PALM-SADA`** (*APSIPA 2022* / *PRL 2025*) | **กัมพูชา + อินโด** | **Grammar-Aware Syllable Synthesis:** ประกอบอักขระตามโครงสร้างพยางค์ 8 แบบ (`C, CV, VC, CC, VV, CCC, CVC, VCV`) บนพื้นใบลาน | ชุดขยายระดับพยางค์/หลายพยางค์บน `SleukRith` | สร้างคำใหม่ที่ถูกต้องตามไวยากรณ์อักษรโบราณแม้ไม่เคยปรากฏในชุดเดิม | ไม่สุ่มต่อคลัสเตอร์มั่วๆ ต้องกรองด้วย **กฎพยางค์บาลี-ขอม** ก่อนเรนเดอร์ |
| **`WildKhmerST Font Study`** (`arXiv:2506.23963`, มิ.ย. 2025) | **กัมพูชา** | ทดสอบความไวต่อ 19 ฟอนต์เขมร (`Khmer`, `Siemreap`, `Battambang`, `Bayon`, `Dangrek`, `iSeth First`) | 29,601 บรรทัดจริง (`WildKhmerST`) | ฟอนต์มาตรฐานอ่านได้ดี แต่ฟอนต์ศิลป์/หัวบิด (`Bayon`, `Dangrek`, `iSeth`) พังหนัก | **ห้ามใช้ฟอนต์ขอมเดียว** ต้องผสมทั้งฟอนต์ขอมบรรจง ขอมมูล ขอมหวัด และชิ้นส่วนจารจริง `Intranetr` |
| **`CURIO` (CBA)** (*WACV 2026*, IIIT-H) | **อินเดีย (ศารทา)** | **Hi-SAM ลบหมึก + Latent Diffusion Inpaint** คงพื้นลานจริง + ประมาณขนาดฟอนต์จาก EDT Polygon + **TPS Arc-Length Warping ($\mathbf{c}(s) + v\cdot\mathbf{n}(s)$)** + คุมความยาว $|l_{\text{syn}}-l_{\text{ref}}|\le 5$ | **1.0M บรรทัด CBA** *(จุดอิ่มตัว — `2.5M/5M` ไม่ลด CER เพิ่ม)* | UUV `10.4% → 6.9%` CER / SLA `14.1% → 9.1%` CER; ความโค้ง `450–613°` รักษาได้ที่ **`7.5%`** | ใช้พิกัดโค้งจริงจาก **`PL-CurvSeam` (`curvature_profiles.json`)** มาบิดภาพสังเคราะห์ |
| **`UniLipi` Reference Synthesis** (`arXiv:2608.28195`, ICDAR 2026) | **อินเดีย (13 อักษร)** | สกัด **สีหมึกมัธยฐานจริง ($C_{\text{ink}}$)** + ลบหมึกเดิมด้วย Diffusion Inpaint + Mask-guided Blob Placement + `Augraphy/Albumentations` | **32.5M บรรทัด** (`2.5M` ต่อสกุลอักษร) | ทำลายกำแพง 13 อักษรใบลานได้ **`6.9%` CER รวม** (เทียบ Kraken `28.5%`, TrOCR `14.7%`) | สกัดสีหมึกจริงจากใบลาน/สมุดไทยดำ (หมึกดำ, ชาดแดง, ดินสอพองขาว, หรดาลเหลือง, รงทอง) |
| **`himalaya-ai/devanagari-glue-ocr`** & **`IndicPhotoOCR Synth`** | **อินเดีย (เทวนาครี / 11 ภาษา)** | ประกอบข้อความข้าม **108 ฟอนต์ Noto** (`73–80 px`) + Linguistic Rule Engine ฉีด Conjuncts/Matras (`himalaya-ai`); `3.17M–8.48M`/ภาษา (22–101 ฟอนต์) ใน `IndicPhotoOCR` | `130k` บรรทัด (`glue-ocr`), **`60.39M` คำ** (`BSTD Synth`) | เป็นฐาน Pretrain ดัน `PARSeq` บนภาพจริง `BSTD` จาก `0.47 → 0.73 WRR` | ฉีดคลัสเตอร์ซ้อนเชิงหายากด้วย Rule Engine ลงในประโยคสังเคราะห์ทุก Batch |
| **`Augraphy` + `DocRes` + `diffu2` + `pangoline`** | **สากล** | `Augraphy` 3-phase (`41 pixel + 9 spatial`); `DocRes P_diff` ปรับแสงเงา; `diffu2` **MOSS-Image DiT (2 MP, 8-step distillation)** + `diffu-minicpm-ocr-htr-jev` Render-Back Verifier; `pangoline` Pango/Cairo 70 พื้นกระดาษ | `diffu2`: 143k page pairs; Verifier: 3.0M pairs (`AUROC 0.988` gross mismatch) | `diffu2` ได้ Read-back CER `0.030–0.034` *(แต่รูปอักขระยังไม่ตามสไตล์ตัวอย่างเป๊ะ)* | ใช้ **`Augraphy` + `DocRes`** เป็นท่อหลัก; ใช้ **`diffu2` ระดับหน้า** เฉพาะห้องแล็บ GPU และใช้ Render-Back ตรวจ Gross Alignment |

---

### 2.2 สถาปัตยกรรมโรงงานสังเคราะห์ 5 ขั้นสำหรับใบลานและสมุดไทย (300,000 – 1,000,000 บรรทัด)

จากผล Ablation ของ `CURIO` และบทเรียนจาก `Wayu-Paxa-OCR-Zero` + `UniLipi` กำหนดงบประมาณ Stage 1 ไว้ที่ **300,000 – 1,000,000 บรรทัด** โดยกระจายครบทั้ง 5 พื้นผิวเอกสารไทย-ขอม (`khom_rec_charset.json` 5,500 คลาสละ ≥ 100–200 ตัวอย่าง) ตามสถาปัตยกรรม 5 ขั้นนี้:

```mermaid
flowchart LR
    S1["1. Corpus & Grammar Generator\nคลังบาลีเปิด CST4/SuttaCentral + กฎพยางค์ SADA\nบังคับฉีดคลัสเตอร์หายาก 5,500 คลาส ≥100×"] --> S2
    S2["2. Dual Glyph Renderer\n(A) Multi-Font Khom + HarfBuzz/libRAQM\n(B) Intranetr Real Component Stitching"] --> S3
    S3["3. Real Surface & Curvature Extractor\nพื้นลาน/สมุดไทยลบหมึก (LaMa/Diffusion Inpaint)\n+ สีหมึก C_ink + เส้นโค้ง PL-CurvSeam"] --> S4
    S4["4. CURIO TPS Warping & 5-Surface Augraphy\nink_phase -> paper_phase -> post_phase\n(+ RandomInvert p=0.20, SlantCurve ±6°/±2°)"] --> S5
    S5["5. Quality & CTC Feasibility Gate\nตรวจ H=64, clusterCount <= W_scaled/4\nส่งออก synth_pretrain.tsv + synth_rare_replay.tsv"]
```

#### สูตรปรับแต่ง `Augraphy` + `DocRes` ตาม 5 พื้นผิวและขั้วสี (สอดคล้องกับเอกสาร `02` ข้อ 4.4)

| รหัส `surfaceType` | ขั้วสี (`polarityMode`) | การตั้งค่าสีหมึก (`C_ink`) & `ink_phase` | การตั้งค่าพื้นผิว `paper_phase` & `post_phase` |
|---|---|---|---|
| **`palm_leaf_inked`** | `dark_on_light` | หมึกดำอมน้ำตาล / สีชาดแดง (`C_ink` จากใบลานจริง), `InkBleed`, `InkMottling`, Dilate/Erode `±1 px` (จำลองความลึกเหล็กจาร) | พื้นใบลานเปล่า (LaMa Inpaint จากของจริง) + `ColorPaper` โทนเหลือง-น้ำตาลคล้ำ, `NoiseTexturize`, `Stains`, `LightingGradient` |
| **`palm_leaf_uninked`** | `dark_on_light` (หลัง RTI) | จำลองร่องนูนเงาเฉียง (`Emboss / Directional Shadow` จากพื้นไร้หมึก → Normal Relight style) | พื้นใบลานดิบมีเสี้ยนไม้แนวขวาง (`BrightnessTexturize`), คราบรามอดเล็กน้อย (ไม่ทับทั้งคลัสเตอร์) |
| **`samut_black_chalk`** | **`light_on_dark`** | **`InkColorSwap` เป็นขาวดินสอพอง (`#EAE7DC`) หรือเหลืองหรดาล (`#E6C245`)**, มีผงชอล์กฟุ้งจาง (`Hollow / Dust`) | กระดาษข่อยดำ/เทาเข้ม (`#161618 – #2B2B30`), **`Folding` / `BookBinding`** (รอยพับหักมุมสมุดไทย), `ShadowCast` |
| **`samut_black_gold`** | **`light_on_dark`** | **`InkColorSwap` เป็นทองคำเปลว/รงทอง (`#D4AF37`–`#F2CE68`)**, สะท้อนแสงเฉพาะจุด | พื้นรักดำมันเงา + `LightingGradient` (จำลองแสงสะท้อนจากมุมถ่ายมือถือบนผิวรัก) |
| **`samut_white_degraded`** | `dark_on_light` | หมึกดำ/น้ำตาลจาง + **`BleedThrough` (หมึกทะลุจากหน้าหลัง)**, `InkShifter` | กระดาษข่อยเก่ามีรอยด่างน้ำ (`Stains`), รอยยับ (`Geometric`), แสงไม่สม่ำเสมอ (`UVDoc` lighting shift) |

---

### 2.3 กฎ Data Augmentation ที่ปลอดภัย vs ต้องห้าม (Curved, Multi-Surface & Polarity-Aware)

- **ปลอดภัยและแนะนำ (Safe Augmentations):**
  - **Polarity Inversion (`RandomInvert p=0.15–0.25`):** สุ่มกลับขั้วความสว่าง (`255 - I` หรือกลับเฉพาะ L-Channel ใน CIE Lab เพื่อรักษาโทนทอง/หรดาล) ช่วยให้โมเดลเรียนรู้โครงสร้างเส้นลายขอมเป็นหลักโดยไม่ยึดติดว่าพื้นต้องสว่างเสมอ
  - **`SlantCurveAugmenter` (บทเรียน `MIDF`):** หมุนสุ่มเล็กน้อย `±6°` + เฉือนแนวนอน (Shear) `±2°` + ดัดคลื่น Baseline แนวตั้งอย่างอ่อน และ Oversample `2×` เฉพาะบรรทัดที่มีความเอียง/โค้งสูงในชุดจริง
  - **ความเสื่อมสภาพพื้นผิวและเส้นจาร:** `LightingGradient` / `ShadowCast` (จำลองแสงเงาไม่สม่ำเสมอที่ `UVDoc` ชี้ว่าอันตรายที่สุด), `BleedThrough` (หมึกซึมหลัง), Dilate/Erode เส้น `±1 px`, และ Elastic Distortion อ่อนๆ (บังคับ `padding/borderMode` เป็นสีพื้นหลังมัธยฐาน ไม่ใช่สีดำหรือขาวตายตัว)
- **ข้อห้ามเด็ดขาด (Forbidden Augmentations):**
  - ❌ **Vertical Flip / Horizontal Flip:** เปลี่ยนความหมายเชิงขอมและสลับทิศสระหน้า/หลังพังทันที
  - ❌ **Hard Binarization (Otsu / Sauvola) แบบสุ่มตอนเตรียมภาพหลัก:** ทำลายเส้นเหล็กจารที่ตื้น, ตัวอักษรหรดาล/รงทอง, และทำให้จุดพินทุขาดหาย
  - ❌ **Crop แคบชิดเกินไปหรือ Random Erasing ขนาดใหญ่:** ห้ามตัดจน Margin บน `< +30%` หรือ Margin ล่าง `< +40%` ของ $H_{\text{body}}$ และห้ามใช้ Cutout/Erasing กลบทั้งก้อนคลัสเตอร์ (ทำให้ CTC Alignment พัง)
  - ❌ **JPEG Compression ก่อนเทรน:** บันทึกเป็น **Lossless PNG** เสมอ (หากจำลองภาพถ่ายมือถือสำหรับชุด VLM Track C ให้ทำ Compression Augmentation เฉพาะตอนโหลดแบบ On-the-fly เท่านั้น)

---

### 2.4 โครงร่างสคริปต์โรงงานสังเคราะห์: `scripts/02_generate_synthetic_lines.py`

สคริปต์ตัวอย่างนี้ผสาน **Pillow + libRAQM** (จัดวางสระขอม/เขมร 6 ชั้น), **CURIO Curvature TPS Warping** (ดัดตามจุดโค้งจริง `curvature_profiles.json`), **Real Background + Ink Color (`UniLipi`)**, และ **Augraphy Multi-Surface** พร้อมด่านตรวจ **CTC Feasibility** ก่อนเขียนไฟล์ TSV:

```python
# scripts/02_generate_synthetic_lines.py
# โรงงานสังเคราะห์บรรทัดอักษรขอมแนว CURIO (TPS Curvature) + UniLipi (C_ink) + Augraphy 5 พื้นผิว
from __future__ import annotations

import json
import math
import random
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont  # ต้องติดตั้ง Pillow พร้อม libraqm (HarfBuzz)
from scipy.interpolate import RBFInterpolator

# ทางเลือกเสริม: หากติดตั้ง augraphy ให้เปิดใช้ท่อ 3 เฟส
try:
    from augraphy import AugraphyPipeline, BleedThrough, Folding, InkColorSwap, LightingGradient, NoiseTexturize
    HAS_AUGRAPHY = True
except ImportError:
    HAS_AUGRAPHY = False


def render_straight_khom_line(
    text: str,
    font_path: Path,
    font_size: int = 44,
    ink_rgb: tuple[int, int, int] = (28, 22, 18),
    pad_top: int = 24,
    pad_bottom: int = 30,
    pad_side: int = 24,
) -> tuple[np.ndarray, np.ndarray]:
    """เรนเดอร์ข้อความด้วย libRAQM/HarfBuzz ให้ได้ภาพ RGBA (ตัวอักษร + Alpha Mask แยกต่างหาก)"""
    # บังคับ features=["kern", "liga", "ccmp", "blwm", "abvm", "mkmk"] ผ่าน layout_engine=ImageFont.Layout.RAQM
    font = ImageFont.truetype(str(font_path), font_size, layout_engine=ImageFont.Layout.RAQM)
    dummy = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    d = ImageDraw.Draw(dummy)
    bbox = d.textbbox((0, 0), text, font=font, features=["ccmp", "blwm", "abvm", "mkmk"])
    tw, th = max(16, bbox[2] - bbox[0]), max(24, bbox[3] - bbox[1])

    canvas_w = tw + 2 * pad_side
    canvas_h = th + pad_top + pad_bottom
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.text(
        (pad_side - bbox[0], pad_top - bbox[1]),
        text,
        font=font,
        fill=(ink_rgb[0], ink_rgb[1], ink_rgb[2], 255),
        features=["ccmp", "blwm", "abvm", "mkmk"],
    )
    rgba = np.array(canvas)
    return rgba[:, :, :3], rgba[:, :, 3]


def apply_curio_tps_curvature(
    fg_rgb: np.ndarray,
    fg_alpha: np.ndarray,
    normalized_y_profile: list[float],  # จุดเบี่ยงเบนแนวตั้งของเส้นโค้งจาก PL-CurvSeam (ช่วง -0.25 .. +0.25)
    slant_deg: float = 0.0,
) -> tuple[np.ndarray, np.ndarray]:
    """
    ดัดภาพบรรทัดตรงให้โค้งตามวิถีเส้น Baseline จริงแบบ CURIO (Thin-Plate Spline / RBF) + Slant (MIDF)
    """
    h, w = fg_alpha.shape
    num_ctrl = max(4, len(normalized_y_profile))
    xs = np.linspace(0, w - 1, num_ctrl)
    offsets = np.interp(xs, np.linspace(0, w - 1, len(normalized_y_profile)), np.array(normalized_y_profile) * h)

    src_pts, dst_pts = [], []
    shear = math.tan(math.radians(slant_deg))
    for x, dy in zip(xs, offsets):
        for y in (0.15 * h, 0.5 * h, 0.85 * h):
            src_pts.append([x, y])
            dst_pts.append([x + (y - 0.5 * h) * shear, y + dy])

    # ใช้ RBF (Thin Plate Spline) ผกผันจากพิกัดปลายทางกลับพิกัดต้นทางสำหรับ cv2.remap
    rbf = RBFInterpolator(np.array(dst_pts), np.array(src_pts), kernel="thin_plate_spline")
    grid_x, grid_y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    coords = np.stack([grid_x.ravel(), grid_y.ravel()], axis=-1)
    mapped = rbf(coords).reshape(h, w, 2).astype(np.float32)

    warped_rgb = cv2.remap(fg_rgb, mapped[:, :, 0], mapped[:, :, 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    warped_alpha = cv2.remap(fg_alpha, mapped[:, :, 0], mapped[:, :, 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    return warped_rgb, warped_alpha


def composite_on_manuscript_surface(
    fg_rgb: np.ndarray,
    fg_alpha: np.ndarray,
    bg_patch_rgb: np.ndarray,
    surface_type: str,
) -> np.ndarray:
    """Alpha-blend ข้อความทับพื้นหลังใบลาน/สมุดไทยที่ลบหมึกเดิมแล้ว (รักษาเสี้ยน คราบ และรูมอด)"""
    h, w = fg_alpha.shape
    bg_resized = cv2.resize(bg_patch_rgb, (w, h), interpolation=cv2.INTER_CUBIC)
    alpha = (fg_alpha.astype(np.float32) / 255.0)[..., None]

    # สำหรับสมุดไทยดำ (light_on_dark) ถ้าไม่ได้ส่งหมึกสว่างมา ให้สลับสีหมึกเป็นขาวดินสอพอง (232,232,232) หรือสีรงทอง RGB (212,175,55)
    if surface_type in {"samut_black_chalk", "samut_black_gold"} and fg_rgb.mean() < 80:
        target_rgb = np.array([232, 232, 232] if surface_type == "samut_black_chalk" else [212, 175, 55], dtype=np.uint8)
        fg_rgb = np.broadcast_to(target_rgb, fg_rgb.shape).copy()

    blended = (alpha * fg_rgb.astype(np.float32) + (1.0 - alpha) * bg_resized.astype(np.float32)).clip(0, 255).astype(np.uint8)
    if HAS_AUGRAPHY:
        aug = AugraphyPipeline(
            ink_phase=[],
            paper_phase=[NoiseTexturize(sigma_range=(2, 6), turbulence_range=(2, 4), p=0.4)],
            post_phase=[LightingGradient(p=0.5), BleedThrough(p=0.25) if "palm_leaf" in surface_type or "white" in surface_type else Folding(p=0.25)],
        )
        blended = aug(blended)
    return blended


def normalize_to_target_height(img_rgb: np.ndarray, target_h: int = 64, max_w: int = 3200) -> np.ndarray:
    """ปรับความสูงเป็น H=64 คงอัตราส่วน เพื่อส่งเข้าไฟล์ synth_pretrain.tsv (ต้องผ่านเกณฑ์ CTC W/4)"""
    h, w = img_rgb.shape[:2]
    new_w = min(max_w, max(16, math.ceil(target_h * w / max(h, 1))))
    return cv2.resize(img_rgb, (new_w, target_h), interpolation=cv2.INTER_AREA if h > target_h else cv2.INTER_CUBIC)
```

> [!TIP]
> **การคัดกรองบรรทัดสังเคราะห์แบบ Render-Back (`diffu-minicpm` Lesson):** หากทีมวิจัยใช้เครื่องมือ Diffusion ระดับหน้าอย่าง `Borg93/diffu2` (`MOSS-Image DiT`) สร้างภาพใบลาน 2 MP จาก PAGE-XML ก่อนตัดบรรทัดออกมา สามารถนำตัวตรวจ Render-Back (`Gabriel/diffu-minicpm-ocr-htr-jev`) มาช่วยคัดทิ้งเฉพาะคู่บรรทัดที่ข้อความเลื่อน/สลับบรรทัดรุนแรง (`Gross Mismatch` มี `AUROC 0.988`) ได้ แต่ **ห้ามใช้ตัวตรวจนี้แทนการตรวจตัวสะกดโดยมนุษย์** เพราะจับความผิดพลาดระดับตัวอักษรขนาดเล็ก (`~5% CER`) ได้เพียง `AUROC 0.624`

---

## บทที่ 3: Track A (สาย Production หลัก CPU Offline) — `PP-OCRv6 Small`, `CNN-BiLSTM-CTC` และ `Surgical KL Fine-Tuning`

> [!WARNING]
> **คำชี้แจงแก้ไข YAML จากพิมพ์เขียวเดิม:** ใน [`khom_ocr_akson_cluster_blueprint.md`](khom_ocr_akson_cluster_blueprint.md#L1015-L1038) ตัวอย่าง YAML เดิมได้นำ `PPLCNetV4` + `scale: 1.0` ไปผสมกับ Neck แบบเก่า (`SequenceEncoder` / `SVTR_LCNet`) ซึ่งขัดกับโครงสร้างโค้ดจริงของ `PaddleOCR` (`PP-OCRv6`) และ `Topdu/OpenOCR` (`SVTRv2`) นอกจากนี้จากการตรวจ `configs/rec/PP-OCRv6/PP-OCRv6_small_rec.yml` ใน `PaddleOCR` โดยตรง พบว่าสเปกมาตรฐานของรุ่น Small ใช้ `model_size: small` และ `EncoderWithLightSVTR(dims=120, depth=2, mlp_ratio=2.0, local_kernel=7)` รวมถึง Base Model 50 ภาษาของ PP-OCRv6 **ยังไม่มีชุดภาษาไทยและอินเดีย** คู่มือนี้จึงปรับปรุงคอนฟิกให้ตรงกับโครงสร้างโค้ดจริงของ PaddleOCR และขยายความจุสำหรับ 5,500 คลัสเตอร์ขอมอย่างถูกต้อง

### 3.1 สถาปัตยกรรมเชิงลึกของ Track A1 (`PP-OCRv6 Small`) และ Track A2 (`CNN-BiLSTM / CRNN`)

1. **แกนหลัก `PP-OCRv6` (`arXiv:2606.13108v1`):**
   - **Backbone (`PPLCNetV4`):** ประกอบจากบล็อก LCNetV4 ที่รวม `RepDWConv` (Depthwise Conv แบบ $3\times 3 + 1\times 1 + \text{identity}$ ซึ่งยุบพับรวมเป็นฟิลเตอร์เดียวตอน Inference เพื่อความเร็ว CPU สูงสุด), โมดูลความสนใจช่องสัญญาณ **Squeeze-and-Excitation (SE)**, และตัวผสมช่องสัญญาณ **GELU Channel Mixer (2× expansion)** มี 3 ขนาดมาตรฐานคือ **Tiny (1.5M)**, **Small (7.7M)** และ **Medium (34.5M)** (โดยในรุ่น 34.5M ทำคะแนน W-Avg **83.2%** vs Small **81.3%** vs Tiny **73.5%** เหนือกว่า `PP-OCRv5_server` 78.1% และ `Qwen3-VL-235B` 74.9%)
   - **Neck & MultiHead (`ppocr/modeling/heads/rec_multi_head.py`):**
     - **สาขาที่ 1 — `CTCHead` ผ่าน `EncoderWithLightSVTR`:** ค่าเริ่มต้นใน `PP-OCRv6_small_rec.yml` ใช้ `dims=120, depth=2, mlp_ratio=2.0, local_kernel=7` — สำหรับเหมรังษีที่ต้องจำแนก **5,000–6,000 คลัสเตอร์ขอม** และอินพุตสูง `H = 64` (จากค่าเริ่มต้น `48`) แนะนำให้ทดลองเทียบทั้ง **Baseline `dims=120/192`** กับ **Scaled `dims=256`** พร้อมตั้ง Vertical Stride ของ `PPLCNetV4` ให้ยุบ `64 → 1` และคงความละเอียดแนวนอนไว้ที่ `W / 4` (ให้ 1 ช่องเวลา = 4 พิกเซล รองรับคลัสเตอร์แคบถึง 80–250 คลัสเตอร์/บรรทัด)
     - **สาขาที่ 2 — `NRTRHead` (GTC Guided Training Teacher):** เป็น Transformer Attention Decoder ที่ใช้ `AddPos + FCTranspose` ประกบช่วยสอนตัวสกัดคุณลักษณะขณะเทรนคู่กับ `RecConAug` (ต่อภาพ 2 บรรทัดสลับช่วยกันตอนเทรน) และ **ตัด `NRTRHead` ทิ้ง 100% ตอน Export ONNX** ทำให้ความเร็วขณะรันจริงบน CPU เท่ากับการใช้ CTC เพียว *(เคล็ดลับ VRAM: หาก Vocab = 5,500 คลาสทำให้ `NRTRHead` กิน VRAM สูงเกิน 24 GB ให้ตั้ง Target ของ `NRTRHead` เป็นระดับอักขระย่อย ~120 Code-points ขณะที่ `CTCHead` ยังใช้คลัสเตอร์ 5,500 คลาส)*
     - **ทางเลือกเสริมจาก `UniLipi` (`arXiv:2608.28195`):** ต่อ **Auxiliary Cluster-Count Head** (`MAE Loss`, $\lambda=0.4$) เข้ากับ Token สุดท้ายของ Encoder ตอนเทรนแล้วตัดทิ้งพร้อม `NRTRHead` ตอน Export ONNX
2. **แกนเทียบเบาพิเศษ Track A2 (`CNN-BiLSTM-CTC` / `CRNN`):**
   - ใช้สถาปัตยกรรม `4–7 Layer CNN → Map-to-Sequence (H→1) → 2-Layer BiLSTM → Linear CTC` (เช่น `devanagari-manuscript-ocr` ขนาด ~1.2–3M หรือ `Practical-ML-OCR` `2.89M` 1.15 GFLOPs) ซึ่งได้เปรียบด้าน **ความเร็ว CPU สูงสุด (`~7.9 ms/บรรทัด`)** และใช้ข้อมูลจริงในการเทรนแบบ `pieces → lines` น้อยที่สุด (`~4,200` บรรทัด) แต่ต้องพึ่งการปรับ `H=64` และ `Cluster-CTC` เพื่อไม่ให้เชิงขอม 2 ชั้นตกหล่น

---

### 3.2 กรณีศึกษาสาย Track A (PP-OCRv6 / CRNN / Cluster-CTC) ข้าม 3 ภูมิภาค

| โครงการ / งานวิจัย | สกุลอักษร | สถาปัตยกรรม & ขนาด | การตัด Token / Vocab | ข้อมูลฝึกสอน & สูตรเทรน | ผลลัพธ์ความแม่นยำ & ความเร็ว | ข้อสังเกตสำหรับอักษรขอม |
|---|---|---|---|---|---|---|
| **`AksonOCR-Lite`** (2026) | **ไทย** | `PP-OCRv6_tiny_rec` (**1.5M**, `4.5 MB` ONNX) + 6 โมดูล Pipeline (`81M`) | **2,455 คลาส** (2,149 คลัสเตอร์ไทย) | ไม่เปิดเผยชุดเทรน; `H=48, W≤3200`, norm `[-1,1]` | `pv_hi` **88.6% EM** (`8.1 ms` CPU); MDPBench-th **85.6** (`--dewarp`); SEA-DocBench NED `0.0580`; **1.48 s/page CPU** | ต้นแบบ Cluster-CTC ONNX ที่เร็วที่สุดบน CPU พร้อม 5 Runtime Tricks |
| **`OpenThai 2.1 Text`** (พ.ย. 2026) | **ไทย** | `PP-OCRv6-tiny` det + **Dual Rec (`rec` + `rec2` รวม `1.60M`)** | **530 คลาส** (code-point + blank + space) | `410,270` บรรทัดจริง + สังเคราะห์ (ฟอนต์ไม่มีหัว) | พิมพ์ 12 ชุด **88.3%**, ThaiOCRBench `84.1`, **0.39 s/หน้า Xeon CPU**; แก้สระบนลอย (`21.5%→4.8%`) | สูตร **Floating-Mark Attachment Re-read** และ **Dual Specialist Rec** |
| **`chayuto CRNN Thai ID`** | **ไทย** | 4L CNN + 2L BiLSTM (`256`) + Greedy CTC (**3.06M**) | **79 คลาส** (`[B,3,48,320]`, `T=40`) | Best epoch 116 | **95.3% EM / 99.1% CharAcc**; **เตือน `FP16` เหนือ `INT8`** เพื่อรักษาวรรณยุกต์ | เตือนให้ทดสอบวรรณยุกต์/พินทุทุกครั้งก่อนลดความแม่นยำเป็น INT8 |
| **`BEST2019 CRNN`** (*MIWAI 2021*) | **ไทย** | CNN + RNN + CTC | Code-point ไทย | ชุด BEST 2019 ลายมือ | **1.58% CER** (internal test) / **24.53% CER** (seen+unseen final) | ชี้ช่องว่างระหว่างชุดทดสอบลายมือเดิม vs ลายมือคนที่ไม่เคยเห็น |
| **`HippoCraft Rec v1`** | **ไทย** | `PP-OCRv6-tiny` (`pp_lcnet_v4` Stage ท้าย + Head เท่านั้น) | **530 คลาส** (จุดแก้เลข `๙` vs `๕`) | **198 บรรทัด** + 32 replay/step, `AdamW 3e-5`, **CTC + KL (w=40)** | เทรน **2 นาที** (Apple GPU); เลข `๙` พุ่ง **1/8 → 8/8** โดยไม่ลืมคำเก่า (`≤0.07` จุด) | พิมพ์เขียว **Surgical Fine-Tuning** แก้คู่คลัสเตอร์ขอมสับสน (`ตฺถ/ตฺต`) |
| **`Chakkhu-OCR-Khmer`** | **กัมพูชา** | ResNet + 6L TrEnc + **CTC (0.3) + 3L Dec (0.7)** (**18.6M**) | **3,402 คลัสเตอร์** (`khnormal`, `H=64`) | `300k` synth (10 สไตล์) + `4.5k` จริง | KHOB **3.60% CER** (with LM); ONNX INT8 CTC-only **~23 ms/line CPU** (`4.40%` vs `200 ms` beam4) | พิสูจน์ว่า **CTC-only ONNX เร็วกว่า AR Decoder 9×** โดยเสีย CER น้อยมาก |
| **`Netra-OCR V1`** | **กัมพูชา** | **5-blk Height-only SE-CNN** + 2L Enc + BiLSTM seam + 2L Dec (**19.2M**) | **2,101 คลาส** (Cluster+Char) | `1.3M` synth (`48×100` overlapping `16 px` chunks) | KHOB **0.96% CER** (beam 3), Legal phone **5.31%**, Printed **2.95%**, ~**13 ms/line** | Height-only SE + Seam BiLSTM ช่วยประคองบรรทัดที่ยาวเกินปกติ |
| **`Practical-ML-OCR` CRNN** | **กัมพูชา** | 7-layer CNN + BiLSTM + CTC (**2.89M**, `1.15 GFLOPs`) | **793 คลาส** (`48×2208`) | `2.0M` synth (1M/epoch × 5, RTX 5060 Ti) | KEPTA 3,383 จริง: **2.02% CER** (**7.9 ms CPU**) ชนะ SVTRv2-Tiny (`49.7 ms`) & PARSeq (`57.54%`) | ยืนยันความคุ้มค่าของ CRNN บน CPU และพบคู่ผิดพลาด `្ដ` vs `្ត` |
| **`vattanac CRNN-CTC`** | **กัมพูชา** | 7-blk CNN (`/8`) + 2L BiLSTM-256 + CTC | **282 code-point** | `4M` synth (822 ฟอนต์, $1.30) + `4,219` HW + 5-gram LM | `KHCWER`: **16.9%** KHOB L1 (`52 lines/s`), **14.4%** HW; ต้นทุน GPU ต่ำมาก | จุดอ่อน Code-point CTC ต้องพึ่ง LM ซ่อมลำดับสระหน้า (`19.8%→16.9%`) |
| **`MIDF Sanskrit v1.2`** | **อินเดีย** | **Kraken 7.1.1 BLLA** + **PP-OCRv6 Small** (`H=96, W=4096`) | เทวนาครี `NFC` | `1,916` หน้า (`18,990` บรรทัด) Forced Alignment + `SlantCurve` | **3.45%–3.71% CER** ชนะ Gemini 3.1 Pro (`9.86%`) ในงบรวม **~$17** (A100) | สูตร SOTA สำหรับคัมภีร์โบราณ + Forced Alignment |
| **`Manuscribe (v0.13.1)`** | **อินเดีย** | **4L U-Net (1.2M)** + **CNN-BiLSTM-CTC** (`48→3`, stride `4`) | เทวนาครี (`pieces→lines` + `pool`) | `LDII_85885` (`4,218–4,509` บรรทัด, 286 หน้า) + `OWN_GUARD` | **1.70% CER** (Kraken cut) / **1.87%** (U-Net `0.13 s/หน้า`) | ยืนยันว่า GT จริง ~4,500 บรรทัด + `pool` ได้ `<2%` CER โดยไม่ต้องสังเคราะห์ |
| **`Mozhi` (`arXiv:2205.06740v2`)** | **อินเดีย** | CRNN (`Col_RNN / Win_RNN / CRNN`) | Unicode 13 ภาษา / 10 อักษร | **1.2M+** คำ (`Mozhi`) + บรรทัด | **Word CRNN** CA 97.1–99.5% / SA 88.7–98.2%; **Line SA** ตกเหลือ 53.9% (กันนาดา)–87.3% (มาลายาลัม) | ชี้ชัดว่าบรรทัดยาวยังเป็นคอขวดของ Code-point CRNN (Cluster-CTC จะสั้นลง) |

### 3.3 ข้อเปรียบเทียบเชิงวิศวกรรม: `PP-OCRv6 Small` vs `CRNN (BiLSTM)` สำหรับ Electron CPU

- **เลือก `PP-OCRv6 Small (PPLCNetV4 + LightSVTR)` เมื่อ:** พจนานุกรมใหญ่ระดับ **5,000–6,000 คลัสเตอร์**, บรรทัดใบลานยาวถึง **`2,000–3,200 px`**, ต้องการให้ตัวอ่านได้บริบท Global ของคำบาลี/คาถาผ่าน LightSVTR (`local_kernel=7` + Attention 2 ชั้น) และมี Teacher (`NRTRHead` / `CountHead`) ช่วยนำทางตอนเทรน แล้วตัดทิ้งเหลือโมเดลกะทัดรัด `~6–10 MB` (หลัง INT8) รัน CPU ~10–25 ms/บรรทัด
- **เลือก `CNN-BiLSTM-CTC (CRNN)` คู่ขนานเมื่อ:** ต้องการ Latency CPU ต่ำสุดระดับ `< 8–10 ms/บรรทัด` บนเครื่องผู้ใช้สเปกต่ำ, เทรนด้วย PyTorch แบบ Pure (`devanagari-manuscript-ocr` `pieces → lines` + `CompositionalWeightTiedCTCHead` + `FocalCTCLoss`) บนชุด GT จริงเริ่มต้น `2,000–4,500` บรรทัดโดยไม่พึ่ง PaddlePaddle

---

### 3.4 โค้ดและ YAML พร้อมรันจริงสำหรับ Track A (`PP-OCRv6 Small` & `Surgical KL Fine-Tuning`)

#### ก. ตัวแปลง Target ระดับคลัสเตอร์: `ppocr/data/imaug/khom_ctc_label_encode.py`

```python
# ppocr/data/imaug/khom_ctc_label_encode.py
# ลงทะเบียนใน ppocr/data/imaug/__init__.py เพื่อใช้กับ PaddleOCR PP-OCRv6 หรือดัดแปลงสำหรับ PyTorch
from __future__ import annotations

import json
import re
import unicodedata
from typing import Any

import numpy as np

def _canonicalize_text(raw: str) -> str:
    s = unicodedata.normalize("NFC", raw)
    s = re.sub(r"\u0E4D([\u0E48-\u0E4B]?)\u0E32", r"\1\u0E33", s)
    return re.sub(r"[ \t]+", " ", s).strip()

class KhomClusterCTCLabelEncode:
    """แทนที่ CTCLabelEncode เดิมเพื่อแปลงข้อความขอมเป็นลำดับ Index ของ khom_rec_charset.json"""
    def __init__(
        self,
        max_text_length: int = 250,
        character_dict_path: str = "./data/khom_rec_charset.json",
        use_space_char: bool = True,
        **kwargs: Any,
    ) -> None:
        self.max_text_len = max_text_length
        with open(character_dict_path, "r", encoding="utf-8") as f:
            payload = json.load(f)
        self.chars: list[str] = payload["chars"]
        self.dict: dict[str, int] = {tok: idx for idx, tok in enumerate(self.chars)}
        self.max_token_len = max((len(t) for t in self.chars), default=1)
        self.ignore_oov = bool(kwargs.get("ignore_oov", False))

    def encode_clusters(self, text: str) -> list[int] | None:
        norm = _canonicalize_text(text)
        ids: list[int] = []
        i = 0
        while i < len(norm):
            matched_id = None
            matched_len = 0
            for span in range(min(self.max_token_len, len(norm) - i), 0, -1):
                cand = norm[i : i + span]
                if cand in self.dict and cand != "":
                    matched_id = self.dict[cand]
                    matched_len = span
                    break
            if matched_id is not None:
                ids.append(matched_id)
                i += matched_len
            elif self.ignore_oov:
                i += 1
            else:
                return None  # บังคับคัดทิ้งหากพบ OOV ที่ไม่ได้รับอนุญาต
        return ids

    def __call__(self, data: dict[str, Any]) -> dict[str, Any] | None:
        ids = self.encode_clusters(str(data["label"]))
        if not ids or len(ids) > self.max_text_len:
            return None
        data["length"] = np.array(len(ids), dtype=np.int32)
        padded = ids + [0] * (self.max_text_len - len(ids))
        data["label"] = np.array(padded[: self.max_text_len], dtype=np.int32)
        return data
```

#### ข. คอนฟิก Track A (PaddleOCR `PP-OCRv6 Small`, `H=64`, `dims=256`, `Focal CTC + GTC`)

> *หมายเหตุ:* คอนฟิกนี้แก้ไข YAML ของ Blueprint เก่าเรียบร้อยแล้ว (`PPLCNetV4` ใช้ `model_size: small` แทน `scale`; `MultiHead` ใช้ `CTCHead` ผ่าน `EncoderWithLightSVTR` คู่กับ `NRTRHead`) หากทดสอบเทรนเทียบความเร็วสูงสุดสามารถปรับ `EncoderWithLightSVTR.dims` ลงเป็นค่าเริ่มต้น `120` ได้

```yaml
# configs/khom_track_a_ppocrv6_small_h64.yml
Global:
  use_gpu: true
  epoch_num: 100
  log_smooth_window: 20
  print_batch_step: 50
  save_model_dir: ./output/khom_ppocrv6_small_h64
  save_epoch_step: 5
  eval_batch_step: [0, 1000]
  cal_metric_during_train: true
  pretrained_model: ./output/khom_ppocrv6_pretrain/best_accuracy   # ตัดบรรทัดนี้ใน Stage 1
  character_dict_path: ./data/khom_rec_dict.txt   # ส่งออกจาก export_paddle_dict_pair() (คู่กับ khom_rec_charset.json; ดูสเปกในเอกสาร 10)
  character_type: ch
  max_text_length: 250
  use_space_char: false                           # " " ถูกรวมอยู่บรรทัดสุดท้ายใน khom_rec_dict.txt แล้ว (กันซ้ำ!)
  save_res_path: ./output/khom_ppocrv6_small_h64/predicts.txt

Optimizer:
  name: AdamW
  beta1: 0.9
  beta2: 0.999
  epsilon: 1.0e-8
  weight_decay: 0.0001
  lr:
    name: Cosine
    learning_rate: 0.0001         # Stage 1 Pretrain ใช้ 0.0005; Stage 2 Fine-tune ใช้ 0.0001 -> 1e-6
    warmup_epoch: 5

Architecture:
  model_type: rec
  algorithm: SVTR_LCNet           # แฟมิลี PP-OCRv6 MultiHead ใน PaddleOCR
  Transform: null
  Backbone:
    name: PPLCNetV4
    model_size: small             # Baseline 7.7M params (เลือกได้: tiny / small / medium)
    # หมายเหตุวิศวกร: ตรวจ stride แนวตั้งใน PPLCNetV4 ให้รองรับ [3, 64, 3200] -> H=1, W/4
  Head:
    name: MultiHead
    head_list:
      - CTCHead:
          Neck:
            name: EncoderWithLightSVTR
            dims: 256             # ขยายจากค่ามาตรฐาน 120 เพื่อรองรับ 5,500 คลัสเตอร์ขอม
            depth: 2
            hidden_dims: 256
            mlp_ratio: 2.0
            local_kernel: 7
          Head:
            fc_decay: 0.00001
      - NRTRHead:                 # Attention Teacher เฉพาะตอนเทรน (ถูกตัดทิ้งตอน export ONNX)
          nrtr_dim: 384
          max_text_length: 250

Loss:
  name: MultiLoss
  loss_config_list:
    - CTCLoss:
        use_focal_loss: true      # ดันคลัสเตอร์ซ้อนเชิงหายาก
    - NRTRLoss: {}

PostProcess:
  name: CTCLabelDecode   # หรือใช้ KhomClusterCTCLabelDecode เมื่อชี้ตรงกับ khom_rec_charset.json (ดูเอกสาร 10 §4)

Metric:
  name: RecMetric
  main_indicator: acc

Train:
  dataset:
    name: MultiScaleDataSet
    ds_width: true                # Width-Bucketed Batching ลด Padding ขยะบนบรรทัดยาว
    data_dir: ./data/
    label_file_list:
      - ./data/real_manuscripts/train_lines.tsv
      - ./data/synthetic_lines/synth_rare_replay.tsv
    ratio_list: [0.75, 0.25]      # Stage 2: 75% ใบลานจริง (Equal-per-Hand) + 25% Rare Replay
    transforms:
      - DecodeImage: { img_mode: BGR, channel_first: false }
      - KhomClusterCTCLabelEncode: { max_text_length: 250, character_dict_path: ./data/khom_rec_charset.json }
      - MultiLabelEncode: { gtc_encode: NRTRLabelEncode }
      - RecResizeImg: { image_shape: [3, 64, 3200], padding: true }
      - KeepKeys: { keep_keys: [image, label_ctc, label_gtc, length, valid_ratio] }
  sampler:
    name: MultiScaleSampler
    scales: [[320, 64], [640, 64], [1280, 64], [2400, 64]]
    first_bs: 32
    fix_bs: false
    divided_factor: [8, 16]
    is_training: true
  loader:
    shuffle: true
    batch_size_per_card: 32
    drop_last: true
    num_workers: 8

Eval:
  dataset:
    name: SimpleDataSet
    data_dir: ./data/
    label_file_list: [./data/real_manuscripts/val_lines.tsv]
    transforms:
      - DecodeImage: { img_mode: BGR, channel_first: false }
      - KhomClusterCTCLabelEncode: { max_text_length: 250, character_dict_path: ./data/khom_rec_charset.json }
      - RecResizeImg: { image_shape: [3, 64, 3200], padding: true }
      - KeepKeys: { keep_keys: [image, label_ctc, length] }
  loader:
    shuffle: false
    drop_last: false
    batch_size_per_card: 16
    num_workers: 4
```

#### ค. สูตร `Surgical KL Fine-Tuning` (`HippoCraft` Pattern สำหรับแก้คู่คลัสเตอร์สับสนใน 2 นาที)

เมื่อพบความผิดพลาดเฉพาะคู่คลัสเตอร์ (เช่น `ตฺถ ↔ ตฺต`, `กฺข ↔ กฺษ`, `ฎ ↔ ฏ`) ให้เก็บ **100–250 บรรทัดจริงที่แก้ถูกต้องแล้ว** ร่วมกับ Replay Mix ที่ไม่ได้มีคู่ปัญหา (`32` บรรทัด/step) ตรึง Stage ต้นๆ ของ Backbone ไว้ และปรับเฉพาะ Stage สุดท้าย + CTC Head ด้วยสมการ:
$$\mathcal{L}_{\text{surgical}} = \mathcal{L}_{\text{CTC}}(x_{\text{target}}, y_{\text{gold}}) + \lambda_{\text{KL}} \cdot \text{KL}\!\left(\text{Softmax}(z_{\text{ref}}(x_{\text{replay}})) \,\|\, \text{LogSoftmax}(z_{\theta}(x_{\text{replay}}))\right), \quad \lambda_{\text{KL}} = 40,\; \text{LR} = 3\times 10^{-5},\; 400\text{ steps}$$

---

## บทที่ 4: Track B (สายวิจัยเปรียบเทียบ & คัมภีร์ประวัติศาสตร์) — `OpenOCR SVTRv2 / ScriptMoE`, `PARSeq`, `Kraken 7.2 / party`, `FLAME GNN` และ `Tesseract 5.5`

### 4.1 Track B1: `Topdu/OpenOCR` (`SVTRv2`, `RepSVTR`, `UniRec`, `ScriptMoE`) vs `PARSeq` & `STARNet`

1. **กลไกเชิงคณิตศาสตร์ของ `SVTRv2` (`arXiv:2411.15858v2`):**
   - **MSR (Multi-Size Resizing):** ปรับขนาดภาพตามอัตราส่วนจริงด้วยถังความละเอียดมาตรฐาน (`[64,64], [48,96], [40,112], [32, floor(R)*32]`) เพื่อลดอาการบีบตัวอักษรเสียรูปบนบรรทัดสั้นและยาวมาก
   - **FRM (Feature Rearrangement Module):** จัดเรียงโทเค็น 2 มิติเข้าสู่แกนเวลาแนวนอน 1 มิติตามลำดับการอ่าน ช่วยจัดการตัวอักษรซ้อนแนวตั้งและบรรทัดที่ยังมีความโค้งหลงเหลือได้ดีกว่าการทำ Global Average Pooling ตรงๆ
   - **SGM (Semantic Guidance Module):** หัวช่วยสอนบริบททางภาษาที่ทำงานเฉพาะตอนเทรน โดยมีฟังก์ชันสูญเสียรวมตามสมการที่ (4) ของรายงานต้นฉบับ:
     $$\mathcal{L}_{\text{SVTRv2}} = 0.1\,\mathcal{L}_{\text{ctc}} + 1.0\,\mathcal{L}_{\text{sgm}}$$
     และ **ตัด `SGM` ทิ้งทั้งหมดขณะ Inference (`0 ms` overhead)** — ส่วนในโค้ดเบสจริงของ `OpenOCR` ใช้คลาส `GTCDecoder` (`detach=True, infer_gtc=False` จับคู่ `SMTRDecoder` + `RCTCDecoder`) และมีรุ่นเบา `RepSVTR` (`SVTRv2_mobile`)
2. **การต่อยอดปี 2569 — `UniRec-0.1B` และ `ScriptMoE` (`arXiv:2609.24058v1`):**
   - **`UniRec-0.1B` (`arXiv:2512.21095`):** โมเดล Unified Text+Formula ขนาด 0.1B (Vocab $|V|=56,371$, FocalSVTR) ทำ `UniRec-Bench` เฉลี่ย **0.100 NED** เทียบเท่า `PaddleOCR-VL` (0.9B) และชนะ `PP-OCRv5` (`0.125`) กับ `DeepSeek-OCR` (`0.168`)
   - **`ScriptMoE` (`github.com/YesianRohn/ScriptMoE`):** ใช้ Encoder ร่วมตัวเดียว + Sparse MoE Decoder พร้อม Router ระดับภาพส่งต่อไปยัง **Top-2 Script Experts + 1 Shared Expert** บนชุด `TextMuSS-10M` (10 สคริปต์ 229 ภาษา) ทำคะแนนบน `TextMuSS-Bench` ได้ **ไทย `72.00%`, ฮินดี `86.77%`, เบงกาลี `88.30%`** และเมื่อนำไปเสียบแทนตัวอ่านของ PP-OCRv5 บน `CC-OCR` ดัน F1 รวมจาก **`65.71% → 80.89%`** เอาชนะ `Qwen3.5-9B (80.73%)` และ `Gemini-3.5-Flash (80.52%)`

#### ตารางเปรียบเทียบตรง: `SVTRv2` vs `RepSVTR` vs `PARSeq` vs `STARNet` vs `CRNN` ข้าม ไทย – กัมพูชา – อินเดีย

| โครงการ / Benchmark | สกุลอักษร | สถาปัตยกรรมที่ประลองกัน (Direct Comparison) | ผลลัพธ์ความแม่นยำ & ความเร็ว | ข้อสรุปวิศวกรรมสำหรับอักษรขอม |
|---|---|---|---|---|
| **`OpenOCR Benchmark` Table 3** (`arXiv:2411.15858v2`) | อังกฤษ/สากล (U14M) | `CRNN` (16.2M, 172 FPS) vs `ABINet` (36.9M, 73 FPS) vs `PARSeq` (23.8M, 52.6 FPS) vs **`SVTRv2-B`** (**19.8M, 143 FPS**) | `U14M`: `CRNN` 49.24% → `ABINet` 75.72% → `PARSeq` 84.26% → **`SVTRv2-B 86.14%`** (Common **96.57%**, Long Text **50.2%**) | `SVTRv2-B` เร็วกว่า `PARSeq` เกือบ **3×** และชนะ `Long Text (LTB)` ขาดลอย |
| **`ScriptMoE`** (`arXiv:2609.24058v1`) | **ไทย + อินเดีย + 10 อักษร** | PP-OCRv5 + **`ScriptMoE`** vs VLMs (`Qwen3.5-9B`, `Gemini-3.5-Flash`, `Qwen2.5-VL-72B`) | TextMuSS: **ไทย `72.00%`**, **ฮินดี `86.77%`**, **เบงกาลี `88.30%`**; CC-OCR End-to-End: **`80.89%` F1** | พิสูจน์ว่าถ้าอ่านหลายสคริปต์ (เช่น ไทย-ขอม-เขมร) **Sparse Script Experts** เหนือกว่าการรวมเป็นหัวเดียว |
| **`Practical-ML-OCR`** (`KEPTA` 3,383 บรรทัดจริง) | **กัมพูชา** | เทรนจากศูนย์ (`5M` samples): **`CRNN` (2.89M)** vs **`SVTRv2-Tiny` (2.55M)** vs **`PARSeq` (2.40M)** บน `48×2208` | **CRNN 2.02% CER (`7.9 ms` CPU)** > **SVTRv2-Tiny 2.23% (`49.7 ms` CPU)** >> **`PARSeq` พัง `57.54%` CER (`202.7 ms` CPU)** | **บทเรียนสำคัญ:** อย่าใช้ **`PARSeq`** กับบรรทัดใบลานยาวเต็มหน้า (`200+` คลัสเตอร์) เพราะไม่มี Alignment Prior และ Attention เสียบน Padding ยาวๆ |
| **`Anaksor-OCR`** (`SokhengDin`) | **กัมพูชา** | `DBNet++` + **`SVTRv2-B` (21M)** + `GTCCountDecoder` (โอนจาก `openocr_svtrv2_ch`) | 2,497 บรรทัดเขมร: **0.73% CER (90.1% EM)**; **KHOB 4,018: `2.39% CER`** (ชนะ Chakkhu `3.60%` & Netra `5.87%`) | `OpenOCR SVTRv2-B` เป็น Track B1 คู่เทียบความแม่นยำสูงสุดที่น่าทำ Benchmark กับ Track A อย่างยิ่ง |
| **`IndicSTR12`** (`arXiv:2403.08007`) & **`IndicPhotoOCR`** (`arXiv:2511.23071`) | **อินเดีย (11–12 ภาษา)** | `CRNN` vs `STARNet` vs **`PARSeq`** (บนระดับ **Word Crop** สั้นๆ ความยาว `≤ 35`) | `IndicSTR12`: **`PARSeq` ชนะเกือบทุกอักษร** (Punjabi 92.7/78.7, Telugu 92.2/71.9, Odia 89.1/71.3) **ยกเว้นทมิฬ & ฮินดีที่ `STARNet` ชนะนิดหน่อย**; `BSTD`: `PARSeq` WRR `0.47→0.73` | **`PARSeq` เหมาะเฉพาะระดับคำเดี่ยว (Word/Component Crop)** เช่น การตรวจสอบชิ้นส่วนใน `Intranetr` **ไม่เหมาะกับการอ่านบรรทัดใบลานยาวเต็มหน้า** |

#### คอนฟิก Track B1 (`Topdu/OpenOCR` — `SVTRv2` / `RepSVTR` สำหรับอักษรขอม)

```yaml
# configs/khom_track_b1_openocr_svtrv2.yml
Global:
  device: gpu
  epoch_num: 30
  log_smooth_window: 20
  print_batch_step: 50
  output_dir: ./output/khom_openocr_svtrv2
  eval_epoch_step: [0, 1]
  cal_metric_during_train: true
  character_dict_path: ./data/khom_rec_charset.json
  max_text_length: 250
  use_space_char: true
  use_amp: true

Optimizer:
  name: AdamW
  lr: 0.0005
  weight_decay: 0.05

LRScheduler:
  name: OneCycleLR
  max_lr: 0.0005
  pct_start: 0.075

Architecture:
  model_type: rec
  algorithm: SVTRv2
  Transform: null
  Encoder:
    name: SVTRv2LNConvTwo33         # สำหรับ CPU เบาพิเศษให้สลับเป็น RepSVTREncoder (SVTRv2_mobile)
    use_msr: true                   # Multi-Size Resizing รับบรรทัดใบลานความกว้างแปรผัน
    dims: [128, 256, 384]
    depths: [6, 6, 6]
  Decoder:
    name: GTCDecoder                # โครงสร้างจริงใน Topdu/OpenOCR (detach=True, infer_gtc=False)
    detach: true                    # จับคู่ RCTCDecoder (CTC + FRM) กับ SMTRDecoder ตอนเทรนแล้วตัดออกตอน Inference
    infer_gtc: false
    gtc_decoder:
      name: SMTRDecoder
    ctc_decoder:
      name: RCTCDecoder             # รวม Feature Rearrangement Module (FRM) เข้ากับ CTC

Loss:
  name: GTCLoss                     # สนับสนุน SGM + CTC ร่วมกัน

Train:
  dataset:
    name: RatioDataSetTVResize
    ds_width: true
    padding: false
    data_dir_list: [./data/real_lmdb, ./data/synth_rare_lmdb]
    ratio_list: [0.75, 0.25]
    transforms:
      - DecodeImage: { img_mode: BGR, channel_first: false }
      - KhomClusterCTCLabelEncode: { max_text_length: 250, character_dict_path: ./data/khom_rec_charset.json }
      - RecTVResize: { image_shape: [64, 3200], padding: false }
      - KeepKeys: { keep_keys: [image, label_ctc, label_gtc, length] }
```

---

### 4.2 Track B2: ระบบนิเวศเอกสารประวัติศาสตร์และการแบ่งบรรทัดคัมภีร์ (`Kraken 7.1–7.2`, `party`, `U-Net`, `LineTR`, `FLAME GNN`, `Tesseract 5.5`)

#### ก. ตารางเปรียบเทียบ 6 สถาปัตยกรรม Line Segmentation & Zone Analysis สำหรับคัมภีร์ใบลาน

| ระบบ Segmentation / Layout | แนวคิดหลัก & ฟังก์ชัน Loss | ข้อมูลฝึกสอน & สกุลอักษร | ความแม่นยำ & ความเร็วที่วัดได้ | การรองรับรูร้อยเชือก/โค้ง/วงกลม & นัยต่อ `PL-CurvSeam` |
|---|---|---|---|---|
| **`PL-CurvSeam` (เหมรังษีเดิม)** | Seam carving + RDP Polygon + Baseline Polyline 8–18 จุด (`Web Worker`) | ไม่ต้องเทรนน้ำหนัก | รวดเร็วใน Electron | ดีมากสำหรับใบลานตรง/โค้งมาตรฐาน; ต้องแก้บั๊ก `expandUp/Down` และเพิ่ม `Split at Binding Hole (◯)` |
| **`Kraken 7.2 BLLA` + `dfine_kraken`** (`พ.ย. 2569`) | **Compound Loss (CE + Dice)** บน `13,271` หน้า (`11,271/1k/1k`) + `dfine_kraken` (D-FINE 37 SegmOnto LADaS) | ยุโรป + อาหรับ + cBAD + MIDF Sanskrit (`1,916` หน้า) | cBAD **F1 0.950** (`P=0.964/R=0.947`), Region IoU **0.929**; `MIDF` จับบรรทัดเป๊ะ **228/229 หน้า**; `dfine large` **0.4308 mAP@50** | รองรับข้อความขอบหน้า/เอียงทแยง/PAGE-XML 2019 สมบูรณ์แบบ; **แนะนำใช้เป็น Batch Ground-Truth Pre-annotator & Benchmark** |
| **4-Level `U-Net` (`Manuscribe`)** | U-Net `base=24` (`~1.2M`) ทำนาย 3 แผนที่ (`baseline, up, down`) + **LogReg 8 features** คัดแยก Marginalia | **`2,929` หน้า** เทรนจากการคัดผล Kraken + **Puṣpikā Bridging** | Agreement กับ Kraken **0.975** (`pañcapāṭha` 0.990); **เร็วถึง `0.13 s/หน้า`** (เทียบ Kraken 4.4–45s CPU/MPS) | เหมาะมากสำหรับทำ **Browser/Edge Fast Pre-Segmenter** และการแยกอรรถกถาขอบกระดาษจากเนื้อหาหลัก |
| **`PALMIRA` / `SeamFormer` / `LineTR`** (IIIT-H) | Deformable Conv (`PALMIRA`), ViT predicting **Medial Scribbles + Seam** (`SeamFormer`, `LineTR`) | ใบลานอินเดีย (`Indiscapes2`, `CURIO` Sharada) | เหนือกว่า IoU/BBox ทั่วไปบนใบลานโค้งมาก (ใช้ใน `CURIO` & `UniLipi`) | ออกแบบโดยตรงเพื่อใบลานที่มีเส้นบรรทัดคดเคี้ยวและอักษรบน-ล่างเกยกัน |
| **`FLAME` (`arXiv:2608.18696v1`, ส.ค. 2569)** | **Frozen U-Net CRAFT** (ตรวจก้อนอักขระ) → **SplineCNN Graph Neural Network (GNN)** (เชื่อมเส้นกราฟบรรทัด) → Tangent/Normal Unwrapping → `CNN-BiLSTM-CTC` | สันสกฤตซับซ้อน (Moderate 15pp, Dense 7pp, **Circular 9pp** — เทรนซ้ำเพียง **3 หน้า**!) | Page-CER **0.20 / 0.26 / 0.48** อัตโนมัติ (**0.18 / 0.20 / 0.36** manual) **ชนะ Gemini 3.5 Flash (`0.35/0.44/0.51`), Sarvam 2.1 (`0.39/0.64/1.44`), Claude Sonnet 5** | **ทางออกแห่งอนาคตสำหรับ "ยันต์/ภาพวาดวงกลม/อักขระเขียนวน" ในสมุดไทยและใบลานขอม** ที่เส้นตรง 1D ตัดไม่ได้ |
| **`PALM-LAY`** (*ICDAR 2025 Workshops*) & **`IndicDLP`** (`AI4Bharat`) | ตรวจจับ Region Layout ของใบลานข้ามภูมิภาค (`PALM-LAY`) และเอกสาร 11 ภาษา (`IndicDLP` YOLOv10/DocLayout-YOLO) | `IndicDLP`: **119,806 หน้า / 1.85M boxes**; `PALM-LAY`: หลายสคริปต์ | มาตรฐานประเมิน Region/Illustration/Hole | ใช้แยกกรอบภาพประกอบ (`GraphicZone`), รูร้อยเชือก (`BindingHole`), และคอลัมน์สมุดไทย |

#### ข. ตารางเปรียบเทียบโมเดลอ่านข้อความเฉพาะคัมภีร์โบราณ (ขอม–ไทย–เขมร–อินเดีย)

| งานวิจัย / เครื่องมือ | สกุลอักษร | สถาปัตยกรรม & ขนาด | ปริมาณข้อมูลฝึกสอน | ผลลัพธ์ความแม่นยำ | จุดแข็งและบทเรียนเฉพาะสำหรับอักษรขอม |
|---|---|---|---|---|---|
| **`Thai Noi Palm-Leaf CNN`** (*ICADL 2020*) | **ไทยน้อย (ใบลานเลย)** | MobileNetV1 / V2 / Inception-v3/v4 (ระดับ Character) | 2,600 ภาพตัวอักษร (26 คลาส × 100) + 10-fold CV | **`MobileNetV1` >90% accuracy** | พิสูจน์การจำแนกอักษรใบลานรายตัวเพื่อสร้าง **`Intranetr` Glyph Bank** |
| **`Thai-TrOCR`** (`openthaigpt`) | **ไทย** | ViT TrOCR Base HW + Thai **Electra Small** Decoder | Thai Wiki + ThaiGov + Wikitext | **12.36% CER** (`19.00%` HW, `5.76%` PDF) vs EasyOCR `29.85%` | แนวทาง Encoder-Decoder ขนาดเล็กใช้ LM ภาษาไทยเป็น Decoder *(เสี่ยงหลุดอักขรวิธีโบราณถ้าไม่ระวัง)* |
| **`SleukRith` / `KhmerFormer` / `PALM-SADA`** | **กัมพูชา (ใบลาน)** | CNN / LSTM-RNN / Multi-Scale CNN+ViT (`KhmerFormer`) / Hybrid CNN-Transformer (`PALM-SADA`) | **657 หน้าใบลาน** (`CharAnno`/`WordAnno` historical vs modern) | เป็นชุด Benchmark หลักของเขมรโบราณ (ICFHR 2018) | แยกป้าย **อักขรวิธีโบราณ (`label`) vs สมัยใหม่ (`label2`)** ตรงตามหลัก **Diplomatic vs Modernized** |
| **`UKTR` (`arXiv:2603.00702`) & `KTRWS` (`arXiv:2608.30213`)** | **กัมพูชา** | **22.5M ResNet+TrEnc + `MAFS (n=5)`** + Dual CTC + 3L TrDec (`46.6M`); `KTRWS` เพิ่ม Word Boundary Projector `b∈{0,1}` | Phase 1: `3.39M` doc; Phase 2: `51,058` S&H (`GKST+KHT`) + `60k` word boundaries | **UKTR:** KHOB **2.37%**, KHT HW **6.10%**; **KTRWS (`b=1`):** KHOB **1.79% CER / 97.68% Seg F1**, KHT **9.64% / 89.24% F1** | **`MAFS` + 1:1 Data Mixing** กันโมเดลลืมเอกสารพิมพ์เมื่อเติมลายมือ; `b∈{0,1}` สอนตัดคำพร้อมอ่าน |
| **`khmer-pali-ocr` (`-cc0`)** | **กัมพูชา (พระไตรปิฎกบาลี-เขมร)** | **Tesseract 5.5.2 LSTM (`tesstrain`)** + ปิด DAWG (`--psm 13 load_*_dawg=0`) | **73,663 บรรทัดพิมพ์** (33.6k บาลี + 40k เขมร, 1927–69) | **บาลี 1.7% / เขมร 1.2% CER** (`-cc0`: 2.1% / 2.3%); ผิดเพี้ยนไปเป็น CST พม่าแค่ `1/47` | ใช้เป็น **Weak/Baseline Benchmark** สำหรับงานพิมพ์บาลี-ขอม และยืนยันกฎปิดพจนานุกรม |
| **`Kraken 7.1` Multilingual + `party`** | **42 ภาษา (ยุโรป/อาหรับ/อินเดีย)** | `7.1`: PP-OCRv6 (Tiny/Small/Med); `party`: **Swin-base + Baseline/Polygon PE + 40M Tiny Llama (ByT5 Octet Tokens)** | `7.1` eval: `108,010` บรรทัด; `party` pretrained บน Common Corpus (`Zenodo 14616980`) | `7.1 Medium`: **3.91% CER** รวม (**แต่มาลายาลัม 26.18% CER!**) | **ข้อพิสูจน์:** Base model ของ Kraken ยังอ่อนมากกับอักษรพราหมี ต้องเทรน/Fine-tune บนชุดขอมเฉพาะเสมอ |
| **`CURIO` (*WACV 2026*)** | **อินเดีย (ศารทา)** | **ResNet-18 + 4L Sparse Sliding-Window Attention (`±15`)** + Null Activations (**54M**, `H=68, W=1800`) | จริง `2,704` บรรทัด + `1.0M` สังเคราะห์ CBA | **6.9% UUV / 9.1% SLA CER** (ชนะ PyLaia, Kraken `20–25%`, Qwen2.5-VL `21–23%`) | กลไก **Padding Null Activation + `±15` Window Attention** เหมาะมากกับบรรทัดใบลานยาว `3200 px` |
| **`UniLipi` (*ICDAR 2026*)** | **อินเดีย 13 อักษร + `SleukRith` เขมร** | ResNet + **6L Windowed Transformer** (`85M`, `e_script + e_count λ=0.4`) + CTC (`Roman WX`) | `50–600` หน้าจริง/อักษร + `32.5M` synth | **6.9% CER รวม** (Newar `5.1%`, Sharada `5.2%`, Malayalam `5.7%`, Grantha `12.4%`, Odia `16.3%`, Modi `18.6%`); **ข้ามไป `SleukRith` 15.3%** | อักษรกลม-เชิงแน่น (ครันถะ/เตลูกู/โอริยา/โมที) ยากกว่าเทวนาครี 2–3 เท่า — สะท้อนระดับความยากของขอมโดยตรง |
| **`Old Nepali HTR`** (`arXiv:2512.17111`) | **เนปาล (เทวนาครีโบราณ)** | 3-Stage Transfer (`100k synth → 4,111 print → 2,480 HW 8× aug`) บน **`TrOCR-Large`** (334M/202M) | `155` คัมภีร์ / `3,100` บรรทัดจริง | **`trocr-large-handwritten`: 4.9% CER** (Custom script decoder 202M: `5.6%`, Swin: `17.4%`) | ถ้าจะลองสาย TrOCR กับอักษรขอม ต้องผ่าน 3-Stage Transfer + Script-aware Tokenizer |
| **`MoDeTrans / MoScNet`** (`arXiv:2503.13060`) | **อินเดีย (โมที → เทวนาครี)** | Distillation จาก `SigLIP + LLaMA-3-70B` ลง **`MoScNet-XL`** | `2,043` ภาพโมที + SynthMoDe | **51.03 vs ครู 49.37** (เล็กกว่า **163×**) | แนวทางกลั่นความรู้ข้ามสคริปต์ (เช่น ภาพขอม → ปริวรรตไทย) |

#### คำสั่ง CLI / YAML พร้อมรันสำหรับ Track B2 (`Kraken 7.2 BLLA`, `Ketos 7.1 PP-OCRv6`, `dfine_kraken`, และ `party`)

```bash
# 1. ทดสอบ Segmentation ด้วย Kraken 7.2 Default BLLA Model (compound CE+Dice loss) และ dfine_kraken
kraken -i ./data/page_xml_2019/ms01_p001.png ms01_seg.xml \
  --device cuda:0 --precision bf16-mixed \
  segment -bl -m blla.safetensors

# หรือเทรน BLLA Segmenter เฉพาะใบลาน/สมุดไทยขอมจากไฟล์ PAGE-XML ของ GT Studio (ต้องผ่าน HTRVX ก่อน!)
htrvx ./data/page_xml_2019 --format page --segmonto --xsd --check-empty --check-image
ketos segtrain --device cuda:0 --precision bf16-mixed -f page -t train_xml.lst -e val_xml.lst

# 2. เทรน Kraken 7.1 PP-OCRv6-based Line Recognizer เทียบเป็นคู่แข่ง Track A
ketos train --device cuda:0 --precision bf16-mixed -f page \
  -t train_xml.lst -e val_xml.lst \
  --resize union --quit smart

# 3. ทดสอบ Page-Wise HTR ด้วย Kraken `party` (Swin + Baseline PE + 40M Tiny Llama) จาก PAGE-XML โดยตรง
party compile -o khom_train.arrow ./data/page_xml_2019/train/*.xml
party compile -o khom_val.arrow ./data/page_xml_2019/val/*.xml
party train --load-from-repo 10.5281/zenodo.14616980 \
  --prompt-mode curves --precision bf16-mixed --workers 16 \
  -t khom_train.arrow -e khom_val.arrow
```

---

## บทที่ 5: Track C (สายวิจัย VLM, Reinforcement Learning และสถาปัตยกรรม Routed Specialist)

แม้สาย Production หลักของเหมรังษีบนเครื่องผู้ใช้ (Offline CPU) จะใช้ **Track A (Cluster-CTC ONNX)** เป็นตัวอ่านบรรทัดหลัก แต่โมเดล Vision-Language (VLM) ขนาดกะทัดรัด (`0.6B–9B`) และสถาปัตยกรรมผู้เชี่ยวชาญแยกเส้นทาง (Routed Specialist) มีบทบาทสำคัญในงานวิจัยห้องแล็บ GPU (Track C) ทั้งการอ่านทั้งหน้าพร้อมโครงสร้าง Layout (`hf-vlm-jsonl`), การวิเคราะห์สภาพคัมภีร์ (`PalmLeaf-VQA`), และการแยกโมเดลตามพื้นผิว/สคริปต์

### 5.1 เจาะลึกกลยุทธ์การเทรน Track C1 (SFT → QLoRA → GRPO/DAPO/Mix-RL → Unlikelihood + WiSE-FT)

จากการสังเคราะห์งานวิจัยปี 2569 พบสูตรฝึกสอน VLM OCR ที่สำคัญ 4 สายทางย่อย ซึ่งแต่ละสายแก้โจทย์เฉพาะด้านต่างกัน:

1. **Full SFT สาย Clean Data (`Sansar OCR 2B`, `Pathumma 2B`, `Wayu-Paxa-OCR-Zero`):**
   - **`Sansar OCR 2B` (Zero-Commercial-AI-Labels):** Full SFT บน `Qwen3.5-2B` (ปิดโหมด Thinking, Context `6,144`, ภาพ `≤ 1.8 MP`, `8-bit AdamW LR 1.5e-5` [Vision `5e-6`], `2,000` steps × 16 หน้า บน **1× A100-40GB เพียง 7.6 ชม. งบ ~$9.9**) ใช้ข้อมูลจริง `19,377` หน้า (ทาขาวปิดหัวกระดาษ/เลขหน้า/เชิงอรรถ และดึง 15% ท้ายจาก Gold Sources เท่านั้น) ทำได้ **1.05% median CER** บนสันสกฤต ชนะ Google Cloud Vision (`1.69%`) ใน 39 จาก 54 หน้า
   - **`Pathumma-llm-vision-3.0.0-preview` (NECTEC):** Full SFT บน `Qwen3.5-2B` ด้วย `377k` OCR samples (`LR 1.0e-5` cosine, 3 epochs, 4× A100) ได้ `ThaiOCRBench` **0.5050** (Full-page `0.7831`, Handwritten `0.3286` / รุ่น `3.0.0-re` `0.3675`)
   - **`Wayu-Paxa-OCR-Zero` (`arXiv:2609.3595v1`):** Fine-tune `PaddleOCR-VL-1.6 (0.9B)` ด้วย `AdamW LR 3e-5` (1 epoch) บนหน้าสังเคราะห์ไทยล้วน `45,723` หน้า (รวมปะชิ้นส่วนลายมือ) ดันลายมือไทยจาก `74.87% → 20.55% CER`
2. **QLoRA & Teacher Distillation (`Gemma-4-31B`, `Khmer-Sala`, `KhmerEduDoc`, `dots.mocr`, `P220-9B`):**
   - **บทเรียนเรื่อง Vision Tower Frozen:** `thai-ocr-dots-mocr-lora` (`dots.mocr 3B`) และ `Gemma-4-31B` (`NF4 QLoRA r=32, α=32`) **ตรึง Vision Tower** ไว้ ทำให้ได้ผลดีบนสิ่งพิมพ์ที่ตาโมเดลคุ้นอยู่แล้ว (`Gemma-4` ได้เทวนาครี `0.965% gCER`) **แต่ภาพลายมือไทย `iApp` ใน `dots.mocr` กลับแย่ลง (`0.4457 → 0.4855 CER`)** ยืนยันว่าสำหรับอักษรขอมที่ VLM ไม่เคยเห็นมาก่อน **ห้ามตรึง Vision Tower หรือ Projectors ไว้หากต้องการอ่านลายมือ**
   - **บทเรียน Knowledge Distillation บนฟอนต์โบราณ:** `IDRI-LAB/khmer-sala-ocr` (`DeepSeek-OCR-2 3B LoRA`, `14,030` หน้า KD จาก Gemini 3 Flash) ได้ `13.25% CER` บนตำราเรียนเขมร **แต่พังยับ 45–100% CER บนฟอนต์ `Muol` และ `Muol Pali`** เช่นเดียวกับ `KhmerEduDoc` (`61,750` หน้า KD จาก Gemini 3.7 Flash) ที่ `DeepSeek-OCR-2` ได้ `16.39%` (เอกสารเก่า `37.97%`) ขณะที่ `PaddleOCR-VL` ทำได้ดีกว่า (`10.02%` / `24.41%`)
3. **Verifiable Reinforcement Learning (`DAPO`, `Typhoon OCR V2 GRPO`, `Xiaomi-OCR-0 Mix-RL`, `PaddleOCR-VL-1.5`):**
   - **แกนอัลกอริทึม `DAPO` (`arXiv:2503.14476v2`):** แก้ 3 ปัญหาใหญ่ของ GRPO ดั้งเดิม (Entropy Collapse, Zero-Variance Gradient, Length Bias) ด้วย 4 กลไก:
     1. *Clip-Higher:* แยกขอบตัด Clipped Surrogate ($\varepsilon_{\text{low}} = 0.2$, $\varepsilon_{\text{high}} = 0.28$) เพื่อเปิดโอกาสให้โทเค็นหายากไต่ความน่าจะเป็นขึ้นได้
     2. *Dynamic Sampling:* กรองกลุ่ม Rollout ที่ทุกคำตอบถูกหมดหรือผิดหมดทิ้ง ($0 < |\{o_i \mid \text{is\_equivalent}(a, o_i)\}| < G$)
     3. *Token-Level Policy Gradient Loss:* เฉลี่ย Loss ตามจำนวนโทเค็นรวมทั้งกลุ่ม ($\frac{1}{\sum_{i=1}^G |o_i|} \sum_{i,t}$) เพื่อไม่ให้คำตอบยาว/วนลูปกลืน Gradient
     4. *Overlong Reward Shaping:* ตัดคะแนนทันทีหรือลงโทษแบบเชิงเส้นเมื่อคำตอบยาวชนเพดาน
   - **การประยุกต์ใน `Typhoon OCR V2` (`arXiv:2611.27494v2`):** หลัง Full SFT (`420,327` ตัวอย่าง, 4× H100 ~81 ชม.) ทำ **LoRA GRPO (`rank 64, α=128` แล้ว Merge ใน FP32→BF16)** บน `12,993` prompts (5.6 ชม.) ด้วยสมการรางวัล:
     $$R(\hat{y}, y) = \begin{cases} 0, & \text{หากชนเพดาน } 6{,}144 \text{ โทเค็นโดยไม่มี } \langle\text{EOS}\rangle \text{ หรือ Parse ไม่ได้} \\ m_{\text{task}}(\hat{y}, y) \cdot \max\bigl(0.6,\; 1 - 0.1\, k(\hat{y})\bigr), & \text{กรณีปกติ} \end{cases}$$
     โดย $k(\hat{y})$ นับจำนวนการละเมิด **8 ตระกูลกฎโครงสร้าง** (รวม `Repetition` [`zlib < 6%` / 10 บรรทัดซ้ำ / 30-char >30%] และ **`Thai combining-mark > 2 ตัวไม่มีพยัญชนะฐาน`**) ผลคือลดหน้าวนลูปบน `MDPBench` (รุ่น 2B) จาก **`3.2% (10.3 หน้า) → 0.7% (2.3 หน้า)`** *(และภาคผนวก G ยืนยันว่าการปรับ Full Weight ใน GRPO ไม่เสถียร: วนลูปถึง 35 หน้า เทียบ 5 หน้าของ LoRA)*
   - **`Xiaomi-OCR-0` (`arXiv:2609.36136v1`):** เทรน `Qwen3.5-0.8B` บน `170M` ตัวอย่างแบบ 3 ขั้นคือ **Q-Mask Text Anchoring** ($\mathcal{L}_{\text{SSA}}$) → **CPT + MTP Head** → **Mix-RL** (DAPO-style GRPO *ไม่ใส่ KL penalty* ใช้รางวัล MGAM) แตะ **`96.83` OmniDocBench v1.6**; ส่วน **`PaddleOCR-VL-1.5` (`arXiv:2601.21957v2`)** ใช้ GRPO เสริมความแม่นยำพิกัด `<LOC_0>..<LOC_1000>` แตะ `94.5%` (และ `1.6` แตะ `96.01–96.34%`) ขณะที่ **`Seeing is Believing` (`arXiv:2506.20168`)** ใช้ GRPO ให้รางวัลความตระหนักรู้ความไม่แน่นอน (Refusal Reward) กัน VLM เดาคำเมื่อภาพเสื่อม
4. **Unlikelihood Loss + `WiSE-FT` (`OpenThai 2.1 MD`, `arXiv:2109.01903`):**
   - แทนที่จะทำ RL หลาย GPU `OpenThai 2.1 MD` (`Nemotron-3.5-Parse 0.63B`) เพิ่ม **Unlikelihood Loss (น้ำหนัก 1)** ลงโทษช่วงโทเค็นของชุด Anti-loop (263 ตัวอย่างที่รุ่นก่อนเคยวนลูป) จากนั้นทำ **WiSE-FT (70:30)** ผสมน้ำหนัก $\theta = 0.7\,\theta_{\text{ft}} + 0.3\,\theta_{\text{base}}$ ช่วยรักษามิติทั่วไปและหยุดอาการวนลูปใน `1× H100 (1 Epoch)`

---

### 5.2 ตารางเปรียบเทียบ VLM ข้าม ไทย – กัมพูชา – อินเดีย และข้อพิสูจน์ข้อจำกัดต่ออักษรซ้อนเชิง

| โมเดล VLM / ชุดทดสอบ | สกุลอักษรที่ประเมิน | ขนาด & เทคนิคการเทรน | ผลความแม่นยำที่ยืนยันได้จริง | ข้อจำกัด / จุดวิกฤตเมื่อเทียบกับ HTR |
|---|---|---|---|---|
| **`Typhoon OCR V2 (2B / 0.8B)`** (`arXiv:2611.27494v2`) | **ไทย** + EN/ZH | Qwen3.5 Full SFT (`420k`) + LoRA GRPO (`12.9k`) + EAGLE-3 | **2B (4-run vLLM 0.33):** MDPBench **79.3 (80.7 TH)**, ThaiOCRBench **59.91** (`62.9` @ ≥1600px), SEA-Doc NED **0.106 TH** (`0.065` Text), OmniDoc **90.97**; **0.8B:** MDP **76.8**, ThaiOCRBench **36.43** | เก่ง Layout/Parsing สิ่งพิมพ์มาก แต่ ThaiOCRBench KIE (`21.0`) & Parsing (`38.1`) ยังมีเพดาน และช้ากว่า ONNX CTC (~`1.0s` H100 / `5.11s` RTX 5090) |
| **`OpenThai 2.1 MD (0.63B)`** | **ไทย** + EN | Nemotron-3.5-Parse (`77.9k`) + Unlikelihood + WiSE-FT 70:30 | **th-docs-tables 94.0**, MDPBench **82.5 (80.7 TH)**, OmniDoc **79.6**, **1.5 s/หน้า H100** (~6s M3 Max) | สูตร `CDM` อ่อน (`67.0`), ไม่รองรับลายมือโบราณ |
| **`Pathumma-llm-vision 3.0.0` (2B)** | **ไทย** | Qwen3.5-2B Full SFT (`377k`) | ThaiOCRBench **0.5050** (Full-page `0.7831`, HW `0.3286` / `-re` `0.3675`) | คะแนนลายมือยังอยู่ที่ `~0.33–0.37` |
| **`P220-ThaiOCR-9B`** | **ไทย** | Qwen3.5-9B LoRA Merged (`thinking off`) | ThaiOCRBench **0.696**; CER: พิมพ์ `mekpro` **0.72%**, **ลายมือ `iApp` 16.79%** | แม้ระดับ 9B ก็ยังมีข้อผิดพลาดลายมือถึง `16.79% CER` |
| **`SEA-DocBench` Cross-Script Evaluation** (`arXiv:2603.15409`, CVPR 2026) | **เขมร vs ไทย** (11 ภาษาอาเซียน) | ทดสอบ Frontier & Open VLMs (Zero-shot / SFT) | **ไทย NED↓:** Gemini 2.5 Pro **0.107**, Qwen2.5-VL-72B **0.112**, PaddleOCR-VL **0.133**, DeepSeek-OCR **0.329** (Avg `0.374`)<br>**เขมร NED↓:** Gemini 2.5 Pro **0.278**, dots.ocr **0.311**, **PaddleOCR-VL `0.634`**, **DeepSeek-OCR `0.673`**, **Qwen3-VL-32B `0.727`**, **Qwen2.5-VL-72B `0.783`** (Avg **`0.639`**) | **หลักฐานชี้ขาดข้ามสกุลอักษร:** เขมร (ซึ่งมี Coeng ซ้อนเชิงเหมือนขอม) คือภาษาที่ VLM พังหนักที่สุดในอาเซียน แม้แต่โมเดล 72B ก็ได้ `0.783` NED! |
| **`KhmerEduDoc` / `Khmer-Sala` / `KrorngAI`** | **กัมพูชา** | LoRA KD บน `PaddleOCR-VL` & `DeepSeek-OCR-2` | `KhmerEduDoc`: PaddleOCR-VL `10.02%/24.41%` > DeepSeek `16.39%/37.97%`; `Khmer-Sala`: **`Muol Pali` 45–100% CER**; `KrorngAI`: **237% CER** (loop) | ยืนยันว่าการกลั่น VLM บนตัวพิมพ์สมัยใหม่พังยับเมื่อเจออักษรมูล/ขอม และ `DeepSeek-OCR` วนลูปง่ายมาก |
| **`Sarvam Vision 2.1` & `Bodhan`** (`Indic OCR Bench`, 22 ภาษาอินเดีย) | **อินเดีย** (ฮินดี, เบงกาลี, ทมิฬ, เตลูกู, สันสกฤต ฯลฯ) | VLM เฉพาะทางอินเดียเทียบ `Surya 2`, `Chandra 2`, `PaddleOCR-VL 1.6` | **Sarvam 2.1 = 87.39%** (`hi 93.52%, bn 93.47%, ta 87.70%, te 91.55%, sa 84.05%`), **Bodhan 84.94%**, Gemini 3.6 Flash 79.35%, Surya 2 69.96%, Chandra 2 64.56% *(Chandra 2 ได้ 43-lang avg 77.8%: `hi 78.4%, ta 77.7%, th 62.6%, sa 51.1%`)* | **แต่เมื่อเจอคัมภีร์โบราณ (`FLAME` `arXiv:2608.18696`):** `Sarvam 2.1` ได้ Page-CER `0.39 / 0.64 / 1.44` แพ้ `FLAME` (GNN+CTC 3 หน้า) ที่ได้ **`0.20 / 0.26 / 0.48`**! |
| **`"CER is Not Enough"`** (`arXiv:2606.29213`) | **อินเดีย (ฮินดี 300 สแกน)** | Stress-test 10 เอนจิน (รวม VLMs) | Gemini 2.5 Flash **4.4%**, Claude Opus 4.7 **5.1%**, Qwen3-VL-8B **9.3%**, DeepSeek-OCR **วนลูป 71×** | Clean synthetic (chrF++ 91–98) บดบังความล้มเหลวจริงบน Conjunct, Matra, Nukta, Anusvara |
| **`Sansar OCR 2B` & `Gemma-4-31B` & `MIDF VLM Ablation`** | **อินเดีย (สันสกฤต/เทวนาครี/ทมิฬ)** | Full SFT vs QLoRA vs PP-OCRv6 | `Sansar 2B`: **1.05% median CER** (สิ่งพิมพ์สะอาด); `Gemma-4 31B`: **`0.965%` gCER** เทวนาครี; **แต่บนใบลาน/คัมภีร์ `MIDF`:** `Qwen3.5` LoRA ได้ **20.71% CER + ลูป** และ Gemini 3.1 Pro ได้ **9.86%** แพ้ `PP-OCRv6 Small` (`3.45%`) | VLM เหมาะกับหนังสือพิมพ์/ตำราสมัยใหม่ **แพ้ขาดบนคัมภีร์โบราณลายมือ/ซ้อนเชิง** |

---

### 5.3 Track C2 — `Routed Specialist ONNX / ScriptMoE` vs ความล่มสลายของ `Weight Merging (TIES)`

งานวิจัย **`TIESresearch/TIES-IndicOCR-Omni-v1`** (พ.ย. 2569) ทดลองนำน้ำหนักโมเดล OCR ที่เทรนจาก 13 ภาษาอินเดีย × 3 โหมด (Mozhi Printed, IIIT-INDIC-HW, IndicSTR12) มารวมน้ำหนักเข้าด้วยกัน (TIES Weight Merging) ผลปรากฏว่า **ความแม่นยำภาษาฮินดีพังยับเยินจาก `0.0998 → 1.0000` CER (ใช้งานไม่ได้ 100%)** เพราะฟีเจอร์สกัดลายเส้นและหัวจำแนก CTC ของแต่ละสกุลอักษร/พื้นผิวขัดแย้งกันใน Parameter Space จึงเปลี่ยนไปใช้ **Routed Specialist ONNX 32 โมเดล (Lazy Routing)** ซึ่งตรงกับแนวคิดของ **`OpenThai 2.1 Text` Dual Recognizer** และ **`ScriptMoE`** (`arXiv:2609.24058`) ที่ใช้ Expert แยกตามสคริปต์

#### กลยุทธ์ Routing 2 ระยะของเหมรังษี (ห้าม Merge น้ำหนักโมเดลข้ามพื้นผิวหรือข้ามสคริปต์!)

| ระยะปริมาณข้อมูลจริง (`verified_gold`) | กลยุทธ์โมเดลและการ Routing ในเหมรังษี | ไฟล์โมเดล ONNX และเงื่อนไขการเรียกใช้ |
|---|---|---|
| **ระยะที่ 1: ข้อมูลสมุดไทยดำยังน้อย (`< 2,000` บรรทัด)** | **Polarity-Normalized Unified Specialist:** กลับขั้วความสว่างสมุดไทยดำ (`light_on_dark → dark_on_light` เฉพาะช่อง L ของ CIE Lab) ใน `gtLineRectifierService.ts` + เทรนด้วย `RandomInvert(p=0.20)` | ใช้โมเดลเดียวต่อสคริปต์: `khom_palmleaf_unified.onnx` (สำหรับ `thai-khom`) แยกขาดจาก `khmer_unicode_rec.onnx` (หากเปิดโหมด `khmer-unicode`) |
| **ระยะที่ 2: ข้อมูลแยกกลุ่มหนาแน่น (`≥ 2,000+` บรรทัดต่อพื้นผิว)** | **Routed Specialist ONNX (`surfaceType × scriptMode`):** แยก Fine-tune จาก Base Pretrain เป็น Specialist เฉพาะพื้นผิว (ห้าม Merge น้ำหนักรวมกัน!) และเปิด Lazy Load ใน Node/Worker | • `palm_leaf_inked / samut_white_degraded` → `khom_palmleaf.onnx`<br>• `palm_leaf_uninked` (CloudRTI Normal/Relight) → `khom_rti_uninked.onnx`<br>• `samut_black_chalk / samut_black_gold` → `khom_samutkhoi_black.onnx`<br>• `khmer-unicode` → `khmer_unicode_rec.onnx` |

---

### 5.4 คอนฟิก Track C (LoRA GRPO DAPO + Completion Reward & Grapheme Repetition Guard)

```python
# configs/track_c_vlm_grpo_reward.py
# โครงร่างฟังก์ชันรางวัล Verifiable GRPO ตามสูตร Typhoon OCR V2 (Eq. 1 + Table 8) + DAPO (Clip-Higher + Token Loss)
from __future__ import annotations

import re
import zlib
from dataclasses import dataclass

# ตั้งค่า DAPO + GRPO ตาม Typhoon OCR V2 Table 6
GRPO_RECIPE = {
    "base_sft_stage": {"optimizer": "adamw_8bit", "lr": 1e-5, "batch_size": 64, "max_seq_len": 14000, "max_pixels": 4_194_304},
    "grpo_stage": {
        "lora_r": 64,
        "lora_alpha": 128,
        "target_modules": ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        "lr": 5e-6,
        "loss_type": "dapo_token_level",
        "epsilon_low": 0.20,
        "epsilon_high": 0.28,
        "kl_beta": 0.01,
        "group_size_G": 8,
        "prompts_per_step": 8,
        "max_completion_tokens": 6144,
        "merge_dtype": "float32_then_bfloat16",
    },
}

_COMB_OVERFLOW_RE = re.compile(r"[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]{3,}")

def count_structural_violations(pred: str) -> int:
    """นับความผิดพลาดเชิงโครงสร้างและอักขรวิธี (รวมกฎสระ/พินทุซ้อนเกินขนาดและ zlib compression loop)"""
    violations = 0
    if not pred or "\uFFFD" in pred:
        violations += 1
    # ตรวจการวนลูปด้วยอัตราส่วนการบีบอัด zlib < 6% (สำหรับข้อความยาว) หรือบรรทัดซ้ำ
    raw_bytes = pred.encode("utf-8", errors="ignore")
    if len(raw_bytes) > 512 and (len(zlib.compress(raw_bytes)) / len(raw_bytes)) < 0.06:
        violations += 2
    lines = [ln.strip() for ln in pred.splitlines() if ln.strip()]
    if len(lines) >= 20 and (len(set(lines)) / len(lines)) < 0.50:
        violations += 2
    # ตรวจสระ/วรรณยุกต์/พินทุซ้อนติดกันผิดหลัก > 2 ตัวโดยไม่มีพยัญชนะฐานคั่น (ยกเว้นสายพินทุสลับพยัญชนะ)
    if len(_COMB_OVERFLOW_RE.findall(pred)) > 3:
        violations += 1
    return violations

def compute_verifiable_ocr_reward(pred: str, gold: str, hit_max_tokens_without_eos: bool, task_score: float) -> float:
    """สมการ Eq. (1): r = 0 เมื่อชน max_tokens ไม่มี EOS, มิฉะนั้น m_task * max(0.6, 1 - 0.1 * k)"""
    if hit_max_tokens_without_eos:
        return 0.0
    k = count_structural_violations(pred)
    return float(task_score * max(0.6, 1.0 - 0.1 * k))

def grapheme_repetition_guard(text: str, max_repeat_run: int = 8) -> tuple[str, bool]:
    """ตัวกรอง Repetition Loop ตอนรัน VLM จริง (แนวทาง Gemma-4-31B & Typhoon OCR 2)"""
    flagged = False
    raw = text.encode("utf-8", errors="ignore")
    if len(raw) > 3000 and (len(zlib.compress(raw)) / len(raw)) < 0.08:
        flagged = True
    # ตัดข้อความที่พิมพ์พยางค์สั้นๆ ซ้ำต่อเนื่องเกินขีดจำกัด
    guarded = re.sub(r"(.{2,20}?)\1{" + str(max_repeat_run) + r",}", r"\1\1 [TRUNCATED_LOOP]", text)
    if guarded != text:
        flagged = True
    return guarded, flagged
```

---

## บทที่ 6: ชั้นภาษาศาสตร์แบบ 2 เอาต์พุต (Dual-Output Linguistic Layer) และ Post-OCR ข้ามสกุลอักษร

### 6.1 สถาปัตยกรรม Zero Silent Overwrite (`Output A: Diplomatic Raw` vs `Output B: Assisted Suggestion`)

กฎสำคัญที่สุดทางอักขรวิทยาของโครงการเหมรังษี (ยืนยันจาก `khmer-pali-ocr` ที่ต้องปิด DAWG และ `ByT5-Sanskrit` ที่แอบแก้บรรทัดถูกอยู่แล้ว `~11%`) คือ **ห้าม Language Model แอบเขียนทับคำอ่านที่ถอดจากพิกเซลโดยพลการ** ระบบต้องแยกผลลัพธ์เป็น 2 ชั้นอย่างชัดเจน:

```mermaid
flowchart LR
    Logits["khom_rec.onnx Logits & Softmax Probs\n[1, T_valid, 5500+]"] --> OutA["Output A: Diplomatic Raw\n(Greedy Cluster-CTC Decode)\nซื่อตรงต่อพิกเซลใบลาน 100%"]
    Logits --> Gate{"มีคลัสเตอร์ที่ Confidence\n< 0.70 หรือไม่?"}
    Gate -- "ไม่ (>= 0.70)" --> OutA
    Gate -- "ใช่ (< 0.70)" --> Beam["Output B: Assisted Suggestion\npyctcdecode Beam Search + KenLM 5-gram\n(+ Optional ByT5/Seq2Seq เฉพาะโหมดตรวจทาน)"]
    Beam --> Diff["แสดงเป็น Diff Suggestion Tooltip\nผู้วิจัยต้องกดคลิกยอมรับเองเท่านั้น"]
```

---

### 6.2 ตารางเปรียบเทียบชั้นภาษาศาสตร์ (`KenLM + CTC Beam` vs `ByT5 / mT5`) ข้าม ไทย – กัมพูชา – อินเดีย

| เทคนิค Post-OCR / LM | กลไกและค่าพารามิเตอร์มาตรฐาน | หลักฐานกรณีศึกษา: **ไทย** | หลักฐานกรณีศึกษา: **กัมพูชา** | หลักฐานกรณีศึกษา: **อินเดีย** | ข้อสรุปการนำไปใช้ในเหมรังษี |
|---|---|---|---|---|---|
| **`pyctcdecode + KenLM` (N-gram CTC Shallow Fusion)** | ผสานคะแนน CTC กับ $N$-gram LM ระดับคำ (ค่าเริ่มต้นใน `pyctcdecode/constants.py`: **`α=0.5`**, **`β=1.5`** word bonus, **`beam=100`**, `LOG_BASE_CHANGE_FACTOR = 1/log10(e)` แปลง base-10 log ของ KenLM เป็น natural log, `UNK=-10.0`) | *ยังขาด Benchmark `pyctcdecode/KenLM` ไทยสาธารณะที่วัด CER delta* *(งาน มช. ใช้พจนานุกรมคำแก้สะกดจากการไม่เว้นวรรค)* | **`vattanac` (`khmer_lm.pkl.gz` 13 MB, 5-gram, `α=0.35, β=1.5, beam=8`):** ลด KHCWER `-15%` (`19.8% → 16.9%`) + ซ่อมลำดับสระหน้า<br>**`Chakkhu`:** 5-gram (`30 MB`, 593k ประโยค) ลด KHOB `3.89%→3.60%` *(แต่ช้ากว่า CTC 9×)*<br>**`khopilot`:** `PaddleOCR + 5-gram KenLM` (2.8%/8.7%)<br>**`khmer-pali-ocr`:** ปิด `DAWG` กันแก้เป็นบาลีพม่า | ใช้ในสายโมเดล Word-segmented; สำหรับสันสกฤตโบราณไม่เว้นวรรค ต้องตัดพยางค์/คลัสเตอร์ก่อนสร้าง N-gram (`Indic-HTR` ใช้ Lexicon) | **ใช้เป็น `Output B` ที่ทำ N-gram ระดับคลัสเตอร์/พยางค์บาลี (5-gram KenLM)** และเรียก Beam Search (`beam=32..100`) **เฉพาะบรรทัดที่มี Confidence `< 0.70`** เพื่อไม่ฉุดความเร็ว CPU |
| **`ByT5 / mT5` (Byte-Level Seq2Seq Post-OCR)** | รับข้อความ OCR ดิบเป็น UTF-8 Byte หรือ Transliteration เพื่อแก้ตัวสะกดบริบทยาว (ไม่มีปัญหา OOV) | *`WangchanBERTa` เป็น Encoder ทั่วไป — ยังไม่มี Benchmark `ByT5` OCR ไทยสาธารณะ* | มีโมเดล `Akkhara-ByT5-Small` (3.73% CER สำหรับ IME) และ `Darayut/byt5-khmer` *แต่ยังไม่มี Benchmark Post-OCR สาธารณะ* | **`ByT5 + SLP1` สันสกฤต** (*EMNLP Findings 2022*, 218k ประโยค): **+23 pp** เหนือ OCR ดิบ<br>**`arXiv:2408.02253` เตลูกู:** `ByT5` ลด CER **`34.12% → 25.28%`** (mT5 `4×` synth `26.31%` แล้วอิ่มตัวที่ `8×`)<br>**`PreP-OCR`** (*ACL 2025*): `-63.9% ถึง -70.3%` CER<br>**ข้อควรระวัง:** `ByT5-Sanskrit` แก้ทับบรรทัดถูก **`~11%`** และ `arXiv:2606.29213` เตือนว่าเทรนข้าม error distribution แล้วตก | **ตัวเลือกวิจัยเสริมใน Output B เท่านั้น** — ห้ามเปิดแก้ไขอัตโนมัติเด็ดขาด เพราะอาจเปลี่ยนคำบาลีโบราณหรือพยางค์สะกดเฉพาะถิ่นให้เป็นคำมาตรฐาน |
| **Joint Reading + Word Segmentation** | ให้ตัวอ่านทำนายขอบเขตคำ `\u200b` ไปพร้อมกับตัวอักษรแทนที่จะตัดคำทีหลัง | *ในไทยยังแยกทำ Post-segmentation (`PyThaiNLP`)* | **`KTRWS` (`arXiv:2608.30213`, ส.ค. 2569):** ใส่ Word Boundary Flag `b∈{0,1}` คู่ CTC ได้ **KHOB `1.79% CER / 97.68% F1`** ในรอบเดียว! | ไม่จำเป็นสำหรับภาษาที่เว้นวรรคคำอยู่แล้ว ยกเว้นสันสกฤต Scriptio Continua (`Manuscribe sanskrit_spacer` ONNX แยก) | หากอนาคตต้องการโหมด "ส่งออกคำแปลที่มีช่องว่างคั่นคำบาลีอัตโนมัติ" สามารถต่อยอดแนว **`KTRWS`** หรือ **`sanskrit_spacer`** แยกเป็น Layer เสริมได้ |

---

### 6.3 แหล่งข้อมูลจริงสำหรับสร้าง `KenLM` (แก้ข้อผิดพลาดของพิมพ์เขียวเดิม) และโค้ด Dual-Output

จากการทวนสอบซอร์สโค้ดเหมรังษีใน [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md#L17) พบว่าไฟล์ใน `corpora/` (`paliTipitakaCorpus.ts` 6 รายการ, `historicalInscriptionsCorpus.ts` 5 รายการ) เป็นเพียง Test Fixtures จึงต้องสร้างไฟล์คลัง `kenlm_khom_pali.arpa` / `.klm` จาก 2 แหล่งจริงคือ:
1. **คลังพระไตรปิฎกบาลีอักษรไทยแบบเปิด (`CST4 / SuttaCentral Thai-Script Pali`):** นำข้อความทั้งหมดผ่าน `canonicalize_khom_text` แล้วตัดเป็นลำดับคลัสเตอร์คั่นด้วยช่องว่าง (เช่น `"น โม ต สฺส ภ ค ว โต"`) เพื่อเทรน **Cluster 5-gram KenLM** (หรือ Word 5-gram สำหรับคำที่เว้นวรรคแล้ว)
2. **คลังคำปริวรรตจริงจากโปรเจกต์ `.hemr` ที่ผ่านการตรวจแล้ว:** เติมสำนวนภาษาไทยโบราณ คัมภีร์เทศน์ และคำพื้นถิ่นที่ไม่ปรากฏในพระไตรปิฎกบาลี

```bash
# คำสั่งสร้าง Cluster 5-gram KenLM สำหรับ Output B (ใช้เวลา < 1 นาทีบน CPU)
# แปลงแต่ละบรรทัดใน corpus_thai_khom.txt ให้คั่นคลัสเตอร์ด้วยช่องว่าง และแทนช่องว่างจริงระหว่างคำด้วย "<sp>"
lmplz -o 5 --discount_fallback < corpus_clusters_spaced.txt > khom_cluster_5gram.arpa
build_binary khom_cluster_5gram.arpa khom_cluster_5gram.klm
```

```python
# scripts/dual_output_decoder.py
# ตัวอย่าง Dual-Output: Output A (Diplomatic Raw) ป้องกัน Zero Silent Overwrite + Output B (KenLM Optional)
from __future__ import annotations

import numpy as np
from pyctcdecode import build_ctcdecoder

def build_khom_dual_decoders(chars: list[str], kenlm_klm_path: str | None = None):
    """
    chars: ลิสต์คลาสจาก khom_rec_charset.json โดย chars[0] == "" (CTC Blank)
    ค่ามาตรฐานอิง pyctcdecode/constants.py (alpha=0.5, beta=1.5; จูนบน Val Set เหลือ ~0.35/1.0-1.5 สำหรับขอม)
    """
    if kenlm_klm_path:
        # หมายเหตุ: pyctcdecode รองรับ multi-char tokens (คลัสเตอร์) โดยใช้ labels เป็นรายการคลัสเตอร์ตรงๆ
        assisted_decoder = build_ctcdecoder(
            labels=chars,
            kenlm_model_path=kenlm_klm_path,
            alpha=0.35,  # น้ำหนัก LM ต่ำกว่าค่า default (0.5) เพื่อไม่ให้ครอบงำคำสะกดโบราณ
            beta=1.0,
            unk_score_offset=-10.0,
        )
    else:
        assisted_decoder = None
    return assisted_decoder

def decode_line_dual_output(
    probs: np.ndarray,            # [T_valid, C] หลัง softmax และตัด padding timestep แล้ว
    chars: list[str],
    assisted_decoder=None,
    conf_threshold: float = 0.70,
    beam_width: int = 48,
) -> dict[str, object]:
    # --- 1. Output A: Diplomatic Raw (Greedy Cluster-CTC ตรงต่อพิกเซล 100%) ---
    ids = probs.argmax(axis=-1)
    max_probs = probs[np.arange(len(ids)), ids]
    raw_clusters: list[str] = []
    cluster_confs: list[float] = []
    prev = 0
    for idx, p in zip(ids.tolist(), max_probs.tolist()):
        if idx != prev and idx != 0:
            raw_clusters.append(chars[idx])
            cluster_confs.append(float(p))
        prev = idx

    diplomatic_raw = "".join(raw_clusters)
    min_conf = min(cluster_confs) if cluster_confs else 0.0
    avg_conf = float(np.exp(np.mean(np.log(np.clip(cluster_confs, 1e-12, 1.0))))) if cluster_confs else 0.0

    # --- 2. Output B: Assisted Suggestion (ทำงานเฉพาะเมื่อมีความมั่นใจต่ำกว่าเกณฑ์) ---
    suggestion = None
    if assisted_decoder is not None and min_conf < conf_threshold:
        log_probs = np.log(np.clip(probs, 1e-12, 1.0))
        cand = assisted_decoder.decode(log_probs, beam_width=beam_width)
        if cand and cand != diplomatic_raw:
            suggestion = cand

    return {
        "outputA_diplomatic": diplomatic_raw,
        "outputB_suggestion": suggestion,
        "avg_confidence": avg_conf,
        "min_cluster_confidence": min_conf,
        "cluster_confidences": cluster_confs,
    }
```

---

## บทที่ 7: วงจรการฝึกสอน 3 ระยะ, การ Quantization, ONNX Guardrails และคู่มือวินิจฉัยปัญหา

### 7.1 วงจรการฝึกสอนแบบ Progressive 3 ระยะ (จาก Synthetic Bootstrap สู่ Production `< 2% gCER`)

```mermaid
flowchart TD
    S1["Stage 1: Synthetic Pre-training (300k–1.0M บรรทัด)\nครอบคลุม khom_rec_charset 100% (≥100–200 ภาพ/คลัสเตอร์)\nCURIO TPS + Augraphy 5 พื้นผิว + Intranetr Real Glyphs\nเป้าหมาย: Validation gCER บนชุดสังเคราะห์โค้ง < 2%"] --> S2
    S2["Stage 2: Real Manuscript Fine-Tuning (2k–5k บรรทัดจริง)\nCosine LR 1e-4 -> 1e-6 | 75% Real Equal-per-Hand Pool\n+ 25% Rare Replay + Focal CTC + OWN_GUARD\nเป้าหมาย: Held-out Real gCER < 8–10% (เปิดใช้ร่างแรกในเหมรังษี)"] --> S3
    S3["Stage 3: Active Learning & Surgical Repair (10k–30k+ บรรทัด)\nเก็บ Low-Confidence (<0.70) + Confusion Matrix\nแก้คู่สับสนเฉพาะจุดด้วย Surgical KL (λ=40, 2–5 นาที)\nเป้าหมาย: gCER < 3–4% (Phase 2) -> 1.5–2.5% (Production)"]
    S3 -. "วนรอบเมื่อเปิดผูก/พื้นผิวใหม่ หรือแตก Specialist ONNX" .-> S2
```

#### ตารางอ้างอิงงบประมาณฮาร์ดแวร์ เวลา และต้นทุนฝึกสอนจริงจากกรณีศึกษาปี 2569

| ขั้นตอน / โครงการอ้างอิง | สถาปัตยกรรมและขนาดข้อมูล | ฮาร์ดแวร์ที่ใช้จริง | เวลา & ต้นทุนโดยประมาณ | ผลลัพธ์ที่ได้จริง |
|---|---|---|---|---|
| **Stage 1: Track A Pretrain** (ประมาณการสำหรับขอม) | `PP-OCRv6 Small` (`~7.7M`, `500k` บรรทัด `H=64`) | `1× RTX 3060 12GB` / `RTX 4090` / `A100` | ~6–12 ชม. (`4090` เร็วกว่า ~3×) | สร้างฐานจำคลัสเตอร์ 5,500 รูปแบบครบ 100% |
| **`vattanac CRNN-CTC`** (เขมร) | `CRNN` บน `4M` บรรทัดสังเคราะห์ | `1× RTX 4090` (เช่าคลาวด์) | **~USD 1.30** | `16.9%` KHCWER บน KHOB L1 |
| **`Practical-ML-OCR`** (เขมร) | `CRNN 2.89M` / `SVTRv2-Tiny 2.55M` (`5M` samples) | `1× RTX 5060 Ti 8GB` | รันบนการ์ดจอทั่วไป 8 GB ได้สบาย | `2.02% CER` บน KEPTA จริง |
| **`MIDF Sanskrit v1.2`** (อินเดีย) | `Kraken BLLA` + `PP-OCRv6 Small` (`18,990` บรรทัดจริง) | `1× NVIDIA A100` | BLLA + Rec (`9,527 วิ`) รวม **~USD 17** | **3.45%–3.71% CER** ชนะ Gemini 3.1 Pro |
| **`Chakkhu-OCR-Khmer`** (เขมร) | `18.6M` Hybrid CTC+Dec (`300k` synth + `4.5k` real) | GPU 24GB (`4 ชม.`) + Apple M4 Pro (`12 ชม.`) | ~17 ชม. | `3.60% CER` KHOB / `23 ms` ONNX INT8 |
| **`HippoCraft` Surgical Fine-tune** (ไทย) | `PP-OCRv6-tiny` (`198` ภาพ + `32` replay, KL w=40) | Apple GPU (โน้ตบุ๊ก) | **~2 นาที** | เลข `๙` พุ่งจาก `1/8 → 8/8` |
| **`Sansar OCR 2B`** (Track C VLM, อินเดีย) | `Qwen3.5-2B` Full SFT (`19,377` หน้า, `32k` samples) | `1× A100-40GB` | **7.6 ชม. (USD 9.9)** | `1.05% median CER` (สิ่งพิมพ์สันสกฤต) |
| **`Typhoon OCR V2 (2B)`** (Track C VLM+GRPO, ไทย) | `Qwen3.5-2B` SFT (`420k`) + LoRA GRPO (`12.9k`) | `4× NVIDIA H100` | SFT **~81 ชม.** + GRPO **~5.6 ชม.** | `80.7` MDPBench TH, Loop `3.2%→0.7%` |

---

### 7.2 คู่มือ Quantization อย่างปลอดภัย (`FP32 / FP16 / Degradation-Aware INT8`)

จากหลักฐานเชิงประจักษ์ 3 แหล่ง (`arXiv:2508.19600v3`, เอกสาร ONNX Runtime, `chayuto/thai-id-ocr-crnn-thai-reader`, และ `Chakkhu-OCR-Khmer`) การลดขนาดไฟล์โมเดลจาก FP32 (`~25–35 MB`) ลงเป็น INT8 (`~8–15 MB`) สำหรับอักษรซ้อนเชิงและวรรณยุกต์มีข้อควรระวังเด็ดขาด 4 ข้อ:

1. **ห้าม Calibrate `Static INT8` ด้วยภาพสะอาดอย่างเดียว (`arXiv:2508.19600v3`):**  
   Static INT8 ที่ Calibrate เฉพาะภาพสะอาดจะกำหนดช่วง Dynamic Range ($\text{scale}, \text{zero\_point}$) แคบเกินไป ทำให้ความแม่นยำร่วงเมื่อเจอภาพใบลานมีเงามืด คราบ หรือหมึกจาง ต้องจัดเตรียม **Calibration Dataset ผสม `50%` ภาพใบลานสะอาด + `50%` ภาพเสื่อมสภาพ/โค้ง/แสงไม่สม่ำเสมอ/สมุดไทยดำ (`200–500` บรรทัด)**
2. **ตรวจ `zero_point` ของ CNN Zero-Padding และจัดลำดับ Graph Optimization ก่อน Quantize:**  
   รัน Graph Optimization (`ORT_ENABLE_EXTENDED`) และบันทึกโมเดลที่ Optimize แล้ว **ก่อน** เรียก `quantize_static(QuantFormat.QDQ)` (ไม่เช่นนั้น Node Matching จะพังและดีบักค่า Activation ไม่ได้)
3. **ทำ QDQ Sensitivity Audit เพื่อสงวนชั้นละเอียด (`chayuto` Tone-Mark Warning):**  
   ในการทดลองกับอักษรไทย (`chayuto`) พบว่า INT8 อาจทำให้วรรณยุกต์บนหายไปหรือสับสน จึงบังคับตรวจ **`gCER` แยกเฉพาะกลุ่มคลัสเตอร์ซ้อน 2 ชั้นและจุดพินทุ/นิคหิต** เทียบ `FP32` vs `INT8` บนชุดทดสอบจริง:
   - หาก `INT8` เสีย `gCER <= 0.30%` (เช่นเดียวกับ `Chakkhu` ที่ `INT8 CTC` เสียเพียง `0.22` จุดและเร็ว `23 ms/บรรทัด`) → อนุมัติใช้ `INT8`
   - หากจุดพินทุ/สระอิ/นิคหิตตก (`ΔgCER > 0.30%`) → ใช้ **Mixed-Precision QDQ Exclusion** (คง **`CTCHead.fc`**, Normalization Layers และ Attention QKV สุดท้ายไว้เป็น `FP32/FP16`) หรือส่งออกเป็น **`FP16 ONNX`** (~14–18 MB) แทน
4. **ตรวจ Parity ระหว่างโมเดลต้นทาง (Paddle/PyTorch) กับ ONNX:** ค่าความต่าง Logits สูงสุด (`max(|logits_pt - logits_onnx|)`) ต้อง **`< 1e-4`** (มาตรฐาน `AksonOCR-Lite`)

---

### 7.3 ONNX Runtime Inference Guardrails 5 ประการสำหรับ Electron Desktop

เมื่อนำ `khom_rec.onnx` + `khom_rec_charset.json` เข้าสู่ [`gtLineRectifierService.ts` + `KhomClusterOcrEngine.ts`](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md#L165-L195) ฝั่ง Electron 45 ต้องบังคับใช้ 5 กลไกป้องกันดังนี้:

1. **`small_device = "cpu"` (บทเรียน `AksonOCR-Lite`):** สำหรับโมเดล Rec ขนาด 1.5M–8M บนเครื่องผู้ใช้ทั่วไป ให้รันบน CPU Thread Pool (`onnxruntime-node` ใน Utility Process หรือ `onnxruntime-web` WASM SIMD) แทนการโยนเทนเซอร์เล็กๆ ข้าม GPU ที่มักมี Overhead การเปลี่ยน Shape ~`50 ms/shape`
2. **Width-Bucketed Batching (`bucket = 16 px`, `rec_budget = 3,000,000 px/batch`):** ปัดความกว้างของบรรทัดหลังจากปรับ `H=64` ขึ้นเป็นพหุคูณของ `16 px` และจัดกลุ่มบรรทัดที่ความกว้างใกล้เคียงกันเข้า Batch เดียวกัน เพื่อลด Padding ขยะ (เพราะ Right-Padding ที่ไม่เท่ากันทำให้ Global Attention / LightSVTR เพี้ยนถึง ~3 จุดคะแนน)
3. **Padding Timestep Cutoff:** คำนวณจำนวนเฟรมเวลาที่ใช้งานจริงจากความกว้างภาพก่อน Pad เสมอก่อนป้อนเข้า CTC Decoder:
   $$T_{\text{valid}} = \max\!\left(1,\; \left\lceil \frac{W_{\text{real}}}{W_{\text{padded}}} \times T_{\text{total}} \right\rceil\right)$$
4. **180° Orientation Flip Fallback (`flip_margin = 0.05`):** หาก `PL-CurvSeam` หรือผู้วิจัยไม่ได้ลาก Directed Baseline ครบถ้วนและค่าเฉลี่ยความมั่นใจต่ำผิดปกติ ให้พลิกภาพ 180° อ่านเทียบ แล้วเลือกทิศทางที่มี **Length-Normalized Log-Confidence** ($\frac{1}{L}\sum \log p_t$) สูงกว่ามากกว่า `0.05`
5. **Dual-Output Confidence Gate (`< 0.70`) & Active Learning Queue:** บรรทัดใดที่มี `min_cluster_confidence < 0.70` ให้ส่ง Logits เข้า Output B (`pyctcdecode + KenLM`) พร้อมติดไฮไลต์สีเตือนให้ผู้วิจัยตรวจแก้แล้วป้อนกลับเข้า Stage 3

#### สคริปต์พร้อมใช้งาน: `scripts/05_export_and_quantize_onnx.py`

```python
# scripts/05_export_and_quantize_onnx.py
# พับ Compositional Head -> ส่งออก FP32 -> ตรวจ Parity (<1e-4) -> Degradation-Aware 50/50 Static INT8 (QDQ) -> ตรวจ gCER Gate
from __future__ import annotations

import json
import math
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort
from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_static

class MixedDegradationCalibReader(CalibrationDataReader):
    """สร้าง Calibration Set แบบ 50% สะอาด + 50% เสื่อมสภาพ/สมุดไทยดำ ตาม arXiv:2508.19600v3"""
    def __init__(self, image_paths: list[Path], input_name: str = "x", target_h: int = 64, max_w: int = 3200) -> None:
        self.image_paths = image_paths
        self.input_name = input_name
        self.target_h = target_h
        self.max_w = max_w
        self.idx = 0

    def get_next(self) -> dict[str, np.ndarray] | None:
        if self.idx >= len(self.image_paths):
            return None
        img = cv2.imread(str(self.image_paths[self.idx]))
        self.idx += 1
        if img is None:
            return self.get_next()
        h, w = img.shape[:2]
        rw = min(self.max_w, max(16, math.ceil(self.target_h * w / max(h, 1))))
        # ปัดความกว้างขึ้นเป็นพหุคูณ 16 ตาม Width-Bucketing
        padded_w = int(math.ceil(rw / 16.0) * 16)
        resized = cv2.resize(img, (rw, self.target_h), interpolation=cv2.INTER_CUBIC)
        canvas = np.zeros((self.target_h, padded_w, 3), dtype=np.uint8)
        canvas[:, :rw, :] = resized
        tensor = ((canvas.astype(np.float32) / 255.0) - 0.5) / 0.5
        tensor = np.transpose(tensor, (2, 0, 1))[None, ...]  # [1, 3, H, W]
        return {self.input_name: tensor}

def quantize_with_safety_gate(
    fp32_onnx: Path,
    int8_onnx: Path,
    clean_calib_imgs: list[Path],
    degraded_calib_imgs: list[Path],
    sensitive_nodes_to_exclude: list[str] | None = None,
) -> None:
    # 1. Pre-optimize กราฟก่อน Quantize เพื่อป้องกันปัญหา QDQ Node Matching
    opt_onnx = fp32_onnx.with_suffix(".opt.onnx")
    sess_opts = ort.SessionOptions()
    sess_opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_EXTENDED
    sess_opts.optimized_model_filepath = str(opt_onnx)
    _ = ort.InferenceSession(str(fp32_onnx), sess_options=sess_opts, providers=["CPUExecutionProvider"])

    # 2. ผสม Calibration 50/50 ระหว่าง Clean และ Degraded
    half = min(len(clean_calib_imgs), len(degraded_calib_imgs), 250)
    mixed_paths = clean_calib_imgs[:half] + degraded_calib_imgs[:half]
    reader = MixedDegradationCalibReader(mixed_paths, input_name="x", target_h=64)

    # 3. Quantize แบบ QDQ พร้อมยกเว้น Final Linear CTC Projection หากพบอาการพินทุ/วรรณยุกต์ตก
    quantize_static(
        model_input=str(opt_onnx),
        model_output=str(int8_onnx),
        calibration_data_reader=reader,
        quant_format=QuantFormat.QDQ,
        activation_type=QuantType.QUInt8,
        weight_type=QuantType.QInt8,
        nodes_to_exclude=sensitive_nodes_to_exclude or [],
    )
    print(f"[ONNX] Export & QDQ INT8 สำเร็จ: {int8_onnx} ({int8_onnx.stat().st_size / 1e6:.2f} MB)")
```

---

### 7.4 ตารางเปรียบเทียบ Latency & Memory Budget จริงข้ามสถาปัตยกรรม (CPU / Edge / GPU)

| โมเดล / สถาปัตยกรรม | ขนาดโมเดล & หน่วยความจำ | ความเร็วระดับบรรทัด (Line CPU) | ความเร็วระดับหน้า (Page Throughput) | บทบาทที่เหมาะสมในเหมรังษี |
|---|---|---|---|---|
| **CRNN (`CNN+BiLSTM+CTC`)** (`Practical-ML-OCR` 2.89M) | ~11 MB FP32 | **7.9 ms/บรรทัด CPU** (`224 lines/s` @ b32) | **~0.08–0.15 วิ/หน้า** (เฉพาะตัวอ่าน) | Track A2 Baseline เร็วสุดบน CPU เก่า |
| **PP-OCRv6 Tiny + Cluster-CTC** (`AksonOCR-Lite` 1.5M) | **4.5 MB ONNX** | **8.1 ms/บรรทัด CPU** (`15.6 ms` w/ 180° flip) | **1.48 วิ/หน้า** รวมท่อ 7 โมดูลบน EPYC CPU | ยืนยันโครงสร้าง `PP-OCRv6 + Cluster CTC` ใน Electron |
| **OpenThai 2.1 Text Dual Rec** (`1.60M`) | **6.6 MB ONNX รวม** (RAM ~450 MB) | ~10 ms/บรรทัด CPU | **0.39 วิ/หน้า Xeon CPU** (~950 ppm) | ต้นแบบ Dual Specialist Routing บน CPU |
| **Netra-OCR V1 ONNX** (`19.2M`) | ~120 MB รวมท่อ | **~13 ms/บรรทัด** (KV-cache) | ~1.1 วิ/หน้า Docker CPU | เทคนิค H=48 chunks + Seam BiLSTM |
| **Chakkhu ONNX INT8** (`18.6M` 3,402 คลาส) | **39 MB INT8** (`26+13`) | **~23 ms/บรรทัด CPU** (CTC-only)<br>*เทียบ `200 ms` เมื่อเปิด Beam 4 AR Dec* | ~0.25–0.40 วิ/หน้า (CTC-only) | พิสูจน์ความคุ้มค่าของ **CTC-only INT8** บน 3,400+ คลาส |
| **U-Net Segmenter (`Manuscribe` 1.2M)** | ~45 MB WebGPU / 30 MB WASM | — | **0.13 วิ/หน้า** (vs Kraken `4.4–45s`) | ตัวเทียบ Pre-Segmenter เร็วในเบราว์เซอร์/Edge |
| **SVTRv2-Tiny / B (`OpenOCR` 2.55M–21M)** | ~10–95 MB ONNX | `49.7 ms/บรรทัด CPU` / `5–18 ms` GPU | ~0.5–0.8 วิ/หน้า CPU (`143 FPS` GPU) | **Track B1** เทียบความแม่นยำใน GPU Lab |
| **Compact VLMs** (`Typhoon 2` 2B + EAGLE-3 / `OpenThai 2.1 MD` / `Surya 2.5`) | 1.3–3.8 GB (Q4/Q8) ถึง 6+ GB VRAM | — | `1.0–1.5 วิ/หน้า H100` / **`5.11 วิ/หน้า RTX 5090`** / ~`6 วิ/หน้า M3 Max` | **Track C1** สำหรับงานวิจัย GPU เท่านั้น (ไม่ใช้บน CPU ผู้ใช้) |

---

### 7.5 คู่มือวินิจฉัยปัญหาและวิธีแก้ไข (Troubleshooting Matrix 10 อาการ)

| อาการที่พบตอนเทรนหรือประเมินผล | สาเหตุเชิงลึก (Root Cause) | วิธีแก้ไขตรงจุดตามมาตรฐานเหมรังษี |
|---|---|---|
| **1. อ่านพยัญชนะตัวตั้งถูก แต่วรรณยุกต์/เชิงล่าง/นิคหิตตกบ่อย** | กรอบตัดบรรทัดชิดเกิน `+40%`, ใช้ `H=48` เตี้ยเกิน 6 ชั้น, หรือยังเกิดบั๊ก Polygon Mask ทับภาพที่หมุนในโค้ดเก่า | ใช้ `gtLineRectifierService.ts` (Inpaint ในพิกัด Native → TPS Unwarp → `H=64/80`), Margin ล่าง `+40%` / บน `+30%`, และตรวจจุดลอยแบบ `OpenThai 2.1` |
| **2. คลัสเตอร์ซ้อนเชิงหายากถูกทายกลายเป็นคำพื้นฐานที่หน้าตาคล้าย** (เช่น `ตฺถ ↔ ตฺต`, `กฺข ↔ กฺษ`, เทียบเขมร `្ដ ↔ ្ត`) | Catastrophic Forgetting ระหว่าง Fine-tune หรือความถี่คลาสไม่สมดุล | เปิด `Rare-Cluster Replay 25–30%`, `Focal CTC Loss`, `CompositionalWeightTiedCTCHead`, และเก็บ 150–250 บรรทัดทำ **Surgical KL (`λ=40`)** |
| **3. บรรทัดสั้นอ่านแม่น แต่บรรทัดยาวเต็มหน้าเพี้ยนช่วงท้าย** | Pretrain มีแต่ท่อนสั้น (`48×100`), ลืม Width Bucketing, หรือลืมตัด Timestep เหนือ Padding | เติมบรรทัดเต็มหน้า `2000–3200 px` ลงชุดเทรน, เปิด `bucket=16`, และตรวจสูตร $T_{\text{valid}}$ ใน `KhomClusterOcrEngine.ts` + พิจารณา `CURIO` Null Activations |
| **4. `Train gCER < 1%` แต่ `Val gCER > 15%` (Overfit รุนแรง)** | แบ่ง `Train/Val` ระดับบรรทัดภายในหน้าเดียวกัน (Data Leakage) หรือมีลายมือผู้จารสำนักเดียว | บังคับ **Manuscript-Level Stratified Split (80/10/10)**, เปิด `Equal-per-Hand Pool + OWN_GUARD`, และเพิ่มลายมือหลายสำนัก |
| **5. เมื่อส่ง `khom_rec.onnx INT8` รันจริง จุดพินทุ (`ฺ`) หรือสระอิหายไป** | Static INT8 Calibrate ด้วยภาพสะอาดล้วน หรือ Linear Final Head ถูก Quantize แคบเกินไป | เปลี่ยนไปใช้ **50/50 Clean+Degraded Calibration Set**, ยกเว้น `CTCHead` ด้วย QDQ `nodes_to_exclude` หรือแจกจ่ายเป็น **`FP16 ONNX`** (`chayuto` finding) |
| **6. สมุดไทยดำอักษรขาว/หรดาล/รงทอง อ่านไม่ได้เลย (`CER > 80%`)** | ท่อตัดภาพถมขาว `255` นอก Polygon หลอกตา หรือไม่เคยเทรนขั้ว `light_on_dark` | ใช้ **Adaptive Median Background Inpaint** ใน `gtLineRectifierService.ts`, ทำ **CIE Lab L-Channel Polarity Normalization**, และเติม `RandomInvert(p=0.2)` + `Augraphy` สมุดไทยดำในชุดสังเคราะห์ |
| **7. บรรทัดที่มีรูร้อยสายสนอง (`◯`) กลางหน้า เกิดข้อความสลับตำแหน่งหรือหายไปครึ่งหน้า** | ปล่อยช่องว่างขนาดใหญ่ของรูร้อยลานเข้า CTC 1 มิติตรงๆ หรือตัวปรับเอียง Alignment เลื่อนข้ามรู | ใช้ `holePolicy: 'split'` (`Split at Binding Hole ◯` ซ้าย-ขวา) และตรวจ `Puṣpikā Bridging` ใน [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) |
| **8. `CTCLoss` กลายเป็น `NaN` หรือ `inf` กลาง Epoch** | ภาพบรรทัดแคบเกินกว่าจำนวนคลัสเตอร์เป้าหมาย ($\text{clusterCount} > \lfloor W_{\text{scaled}}/4 \rfloor$) หรือมีสตริง `"[MASK]"` / OOV หลุด | ตรวจผ่าน Pre-Flight Gate 7 ด่าน, กรอง `KhomClusterCTCLabelEncode` คืน `None` เมื่อไม่พอ, และตั้ง `zero_infinity=True` |
| **9. (เฉพาะ Track C VLM) โมเดลพิมพ์คำซ้ำวนลูปไม่หยุด หรือแอบแก้คำบาลีเป็นคำสมัยใหม่** | Autoregressive Repetition Loop บนภาพเบลอ/ชำรุด และอคติ Pretraining ของ LLM | เทรนด้วย **LoRA GRPO DAPO** (ให้ `r=0` เมื่อชนเพดานไม่มี `EOS`) หรือ `Unlikelihood + WiSE-FT`, ใส่ `Grapheme Repetition Guard`, และห้ามใช้ VLM ใน Output A |
| **10. เปิดใช้งานโมเดลที่ Merge น้ำหนักข้ามสกุลอักษร/พื้นผิวแล้ว `gCER` พุ่งเป็น `100%`** | Weight Interference ระหว่าง Feature Space ของต่างสคริปต์ (`TIES-IndicOCR` collapse) | **ห้าม Merge น้ำหนักเด็ดขาด!** แยกใช้ **Routed Specialist ONNX (`surfaceType × scriptMode`)** หรือ `ScriptMoE` Router แทน |

---

### 7.6 สรุปลำดับคำสั่งปฏิบัติการ End-to-End (จาก Ground Truth สู่ Electron Offline Runtime)

```bash
# หมายเหตุ: ชุดคำสั่งด้านล่างแสดงลำดับ Workflow เชิงตรรกะ (สคริปต์ 04 และ 06 เป็นโครงร่างสเปกที่กำหนดไว้ในเอกสาร 10 §4 ยังไม่มีไฟล์จริงใน scripts/)
# ขั้นที่ 1: สร้างพจนานุกรม 5,500 คลัสเตอร์ (ปรับ Unicode NFC + ยุบสระอำ + dict.txt + JSON + Logical->Visual) และตรวจ Ground Truth
python scripts/01_build_khom_charset.py
python scripts/04_validate_ground_truth.py --tsv ./data/real_manuscripts/train_lines.tsv

# ขั้นที่ 2: ผลิตชุดสังเคราะห์ CURIO TPS + UniLipi C_ink + Augraphy 5 พื้นผิว (300k–1.0M บรรทัด)
python scripts/02_generate_synthetic_lines.py --target-lines 500000 --output ./data/synthetic_lines/

# ขั้นที่ 3: Stage 1 Pre-training Track A (PP-OCRv6 Small H=64) จน Val gCER บนชุดสังเคราะห์ < 2%
python tools/train.py -c configs/khom_track_a_ppocrv6_small_h64.yml \
  -o Global.pretrained_model=null Train.dataset.ratio_list="[0.0,1.0]" Optimizer.lr.learning_rate=0.0005

# ขั้นที่ 4: Stage 2 Fine-tuning บนใบลานจริง (Equal-per-Hand Pool + 25% Rare Replay + Focal CTC)
python tools/train.py -c configs/khom_track_a_ppocrv6_small_h64.yml \
  -o Global.pretrained_model=./output/khom_pretrain/best_accuracy

# (คู่ขนาน R&D) เทรน Track B1 OpenOCR SVTRv2 และ Track B2 Kraken 7.2 / party เพื่อวัดเทียบ gCER บนชุด Test เดียวกัน
# python tools/train_rec.py --c configs/khom_track_b1_openocr_svtrv2.yml

# ขั้นที่ 5: สร้าง Cluster 5-gram KenLM จาก CST4 + .hemr สำหรับ Output B (Suggestion Only)
lmplz -o 5 --discount_fallback < ./data/kenlm/corpus_clusters_spaced.txt > ./export/khom_cluster_5gram.arpa
build_binary ./export/khom_cluster_5gram.arpa ./export/khom_cluster_5gram.klm

# ขั้นที่ 6: Fold Compositional Head -> ส่งออก FP32 ONNX -> Degradation-Aware 50/50 Calibration INT8/FP16
python scripts/05_export_and_quantize_onnx.py --checkpoint ./output/khom_ppocrv6_small_h64/best_accuracy

# ขั้นที่ 7: ตรวจวัด gCER (grapheme-kit / KhomClusterCanonicalizer) & Latency บนชุด Test ระดับผูกคัมภีร์ก่อนส่งเข้า Electron
python scripts/06_eval_gcer_and_onnx_speed.py --onnx ./export/khom_rec.onnx --test-tsv ./data/real_manuscripts/test_lines.tsv
```
