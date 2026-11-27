# คู่มือการวัดผล การวิเคราะห์ความผิดพลาด และจริยธรรมการตรวจแก้หลัง OCR/HTR (Evaluation, Error Propagation, Confusion Matrix & Post-OCR Governance)

> **กลุ่มผู้ใช้งานเป้าหมาย:** นิสิตระดับตรี–โท, นักวิจัยผู้ตรวจรับงานจ้างสแกน/OCR, และวิศวกรประเมินคุณภาพโมเดลทั้ง 3 สายงาน (ร่วมสมัย, จดหมายเหตุ, เอกสารโบราณ)
> **สถานะเทคโนโลยี:** `🌐 เครื่องมือเปิดสากล` (Python 3.12 + `rapidfuzz` / `jiwer` + `THAI_KHOM_VISUAL_CLUSTER_REGEX`) | `✅ เชื่อมโยงระบบเหมรังษี` (ใช้วัดผลเปรียบเทียบข้อความจาก `Transliteration Studio` หรือผล OCR ภายนอก)

---

## 1. หลักคิดพื้นฐาน: "อย่าเชื่อค่าเฉลี่ยหน้าตาดีเพียงตัวเดียว"

เวลาเห็นรายงานโฆษณาว่า **"โมเดลแม่นยำ 95%!"** (CER = 5%) นักวิจัยมืออาชีพจะไม่เชื่อทันทีจนกว่าจะถาม **4 คำถาม**:
1. *วัดจากข้อความแบบไหน?* — ถ้าเป็นข้อความขอม/ไทยที่เรียง `Visual` เทียบกับ `Logical` โดยไม่ Normalize หรือตัด `<sup data-footnote-id>` ออก ตัวเลขจะผิดไปทันที 10–30%!
2. *5% ที่ผิดนั้น "สำคัญแค่ไหน"?* — ถ้าผิดเฉพาะช่องว่างหรือเครื่องหมายวรรคตอนไม่กระทบความหมาย แต่ถ้าผิดแบบ `HippoCraft` ที่อ่าน **`พ.ศ. ๒๔๙๖` เป็น `พ.ศ. ๒๔๕๖`** ด้วยความมั่นใจ `92%` ทั้งบรรทัดผิดแค่ 1 ตัวอักษร (CER ต่ำมาก) แต่**ความหมายทางประวัติศาสตร์และกฎหมายพังพินาศ!**
3. *ความผิดพลาดเกิดจากขั้นตอนไหน?* — เกิดจากภาพเบลอ, กรอบบรรทัดตัดครึ่งสระ, ลำดับคอลัมน์สลับ, หรือตัวรู้จำจำอักษรสลับกัน?
4. *ชุดทดสอบปนกับชุดฝึกหรือเปล่า?* — หากปล่อยหน้าซ้ำหรือสมุดเล่มเดียวกันไปอยู่ใน Train และ Test คะแนนจะสูงหลอกตา (เช่นบทเรียน `MIDF M00638` ที่พบหน้าซ้ำถึง 5,639 หน้า)

---

## 2. คณิตศาสตร์ฉบับจับมือทำ: `Levenshtein`, `CER`, `gCER`, `WER`, `TEDS` และ `IoU/F1`

### 2.1 ระยะแก้ไข Levenshtein ($S + I + D$) และการคำนวณทีละช่อง
ให้เปรียบเทียบ **ข้อความที่โมเดลอ่านได้ (`Pred`)** กับ **ข้อความเฉลยมาตรฐาน (`GT`)** โดยนับการแก้ไขขั้นต่ำ 3 ชนิด:
- **$S$ (Substitution):** อ่านผิดตัว (แทนที่อักษรผิด)
- **$D$ (Deletion):** อ่านตกหล่น (หายไปจากเฉลย)
- **$I$ (Insertion):** อ่านเกิน/งอกขยะเพิ่ม (มีใน `Pred` แต่ไม่มีใน `GT`)

$$\mathrm{CER} = \frac{S + D + I}{N_{\mathrm{GT}}}, \qquad \mathrm{Character\ Accuracy} = \max(0, 1 - \mathrm{CER})$$

> **ตัวอย่างคำนวณมือทีละขั้น (Worked Example):**
> - **เฉลย (`GT`):** `ธรรมะ` (มี 5 อักขระ Unicode: `ธ`, `ร`, `ร`, `ม`, `ะ` $\rightarrow$ $N_{\mathrm{GT}} = 5$)
> - **ผลอ่าน (`Pred`):** `ธรมะา` (มี 5 อักขระ: `ธ`, `ร`, `ม`, `ะ`, `า`)
> - จัดแนวเทียบทีละช่อง:
>   `[ธ=ธ]` · `[ร=ร]` · `[ร → ถูกลบ D]` · `[ม=ม]` · `[ะ=ะ]` · `[เพิ่ม า = I]`
> - ได้ $S = 0, D = 1, I = 1$ $\longrightarrow$ $\mathrm{CER} = \frac{0 + 1 + 1}{5} = \frac{2}{5} = \mathbf{0.40}$ (**40.0%**) หรือความแม่นยำเพียง **60.0%**!

### 2.2 ทำไมงานอักษรขอม/ไทยต้องวัด **`gCER` (Grapheme/Akson Cluster Error Rate)** ควบคู่กับ `CER`?

ในอักษรขอม ไทย และบาลี ตัวอักษร 1 ตัวอาจประกอบด้วยอักขระหลายรหัสซ้อนกัน เช่น `"พุทฺเธ"` (`6` รหัส Unicode) แต่อ่านเชิงภาพเพียง `3` กลุ่มคลัสเตอร์ (`["พุ", "เ", "ทฺธ"]`):
- **ปัญหาของ `CER` ระดับ Unicode code point:** หากโมเดลอ่าน `"พู"` เป็น `"พุ"` ผิดสระตัวเดียว 10 คะแนน, แต่ถ้าโมเดลสลับลำดับจุดพินทุ+สระ หรือลากคำว่า `"ทฺธ"` หายทั้งก้อน `CER` จะลงโทษต่างกันไม่สะท้อนภาระการแก้ของมนุษย์!
- **สูตรของ `gCER` (Cluster-level Error Rate):** ใช้ Tokenizers แตกทั้ง `GT` และ `Pred` เป็น **อาร์เรย์ของคลัสเตอร์** (`tokens_gt`, `tokens_pred`) ด้วย `THAI_KHOM_VISUAL_CLUSTER_REGEX` หรือ `Grapheme Cluster (\X)` แล้วจึงรัน Levenshtein Edit Distance บนลิสต์ของคลัสเตอร์นั้น:

$$\mathrm{gCER} = \frac{\mathrm{Levenshtein}(\mathrm{clusters}(\mathrm{Pred}),\ \mathrm{clusters}(\mathrm{GT}))}{|\mathrm{clusters}(\mathrm{GT})|}$$

- **ข้อดีสำคัญ:** `gCER` ใช้ตรวจจับได้ทันทีว่าโมเดลผิดระดับ *"การจับก้อนพยัญชนะ-เชิง-สระ"* หรือผิดเพียงสระเล็กน้อย และสะท้อนสอดคล้องกับการทำงานของหัว **`KhomClusterCTCLabelDecode`** ใน [รายงานที่ 03](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) และ [รายงานที่ 10](10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md)

### 2.3 เมตริกอื่นที่ต้องรู้ตามสายงาน

| เมตริก | ใช้วัดอะไร | วิธีคิดแบบสรุปเข้าใจง่าย | ข้อควรระวังสำหรับภาษาไทย/โบราณ |
|---|---|---|---|
| **`WER` (Word Error Rate)** | ความผิดพลาดระดับคำ | $\frac{S_{\text{word}} + D_{\text{word}} + I_{\text{word}}}{N_{\text{GT words}}}$ (ผิดแม้ 1 อักขระในคำ = ผิดทั้งคำ!) | **⚠️ ภาษาไทยและบาลีไม่มีช่องว่างคั่นคำ!** ห้ามตัดคำด้วย `.split()` ตรงๆ สำหรับไทย ต้องผ่าน Tokenizer มาตรฐานเดียวกันทั้ง Pred และ GT (เช่น PyThaiNLP `newmm`) และมักจะ sensitive เกินเหตุ — แนะนำรายงาน `CER + gCER` เป็นหลัก และใช้ `WER` เฉพาะเอกสารอังกฤษหรือคำที่ตัดด้วยกติกาเดียวกัน |
| **`IoU` (`Precision / Recall / F1`)** | คุณภาพกรอบล้อม (Layout / TextLine) | $\mathrm{IoU} = \frac{\text{Area}(A \cap B)}{\text{Area}(A \cup B)}$ มักวัดที่เกณฑ์ **`IoU@0.50`** หรือ **`IoU@0.75`** | งาน `BLLA` / `SegmOnto` วัด `Precision`, `Recall`, `F1` ตามคลาสแยก (เช่น `DefaultLine`, `MainZone`, `MarginTextZone`) เพื่อดูว่ากรอบบรรทัดหายหรือกินขอบซ้อนกันหรือไม่ |
| **`TEDS` (Tree Edit Distance Similarity)** | คุณภาพตาราง HTML | $\mathrm{TEDS} = 1 - \frac{\mathrm{EditDist}(T_{\text{pred}}, T_{\text{gt}})}{\max(|T_{\text{pred}}|, |T_{\text{gt}}|)}$ วัดทั้งโครงสร้าง `<tr>`/`<td>`/`rowspan`/`colspan` และข้อความข้างใน | เป็นมาตรฐานทองสำหรับเอกสารงบประมาณและตารางราชการไทย (ใช้ใน `OpenThai2.1` และ `Typhoon OCR 2`) |
| **`ANLS / NED`** | ระยะแก้ไขมาตรฐานและถามตอบ (`VQA/KIE`) | $\mathrm{NED} = \frac{\mathrm{EditDist}(\mathrm{Pred}, \mathrm{GT})}{\max(|\mathrm{Pred}|, |\mathrm{GT}|)} \in [0, 1]$ (ยิ่งใกล้ 0 ยิ่งดี) | ต่างจาก CER ตรงตัวหารใช้ `max(|Pred|, |GT|)` เพื่อไม่ให้ค่าเกิน 1.0 เมื่อโมเดลเกิด **Repetition Loop** ยาวเหยียด! |

---

## 3. กฎการแพร่ความผิดพลาด 4 ด่าน (Error Propagation Pipeline)

ความผิดพลาดของระบบ OCR/HTR ไม่ได้เกิดขึ้นที่ตัวโมเดล AI เพียงอย่างเดียว แต่สะสมแบบทวีคูณผ่าน 4 ขั้นตอนต่อเนื่องกัน:

$$A_{\text{end-to-end}} \approx A_{\text{image}} \times A_{\text{layout}} \times A_{\text{line-seg}} \times A_{\text{recognizer}}$$

ลองพิจารณาตารางจำลองเทียบ **ก่อนแก้ (`Baseline หยาบ`)** กับ **หลังทำความสะอาดท่อข้อมูล (`Clean Pipeline`)** โดยใช้ตัวรู้จำ OCR ตัวเดิม 100%:

| ด่านประมวลผล | ท่อ A: ภาพ 150 DPI + Otsu Binarization + ลืมแยก `StampZone` | ท่อ B: ภาพ 400 DPI + `Binarization-free Seam` + SegmOnto Mask | สาเหตุที่เกิดในโลกจริง (จากงานวิจัย 2026) |
|---|---|---|---|
| **1. คุณภาพภาพ / DPI** (`A_image`) | `0.88` (สระบน-ล่างเบลอ/ขาดจาก Otsu) | `0.99` (คงภาพสี/เกรย์สเกล 400 PPI) | Otsu บนใบลานทำลายความถูกต้องให้ร่วงต่ำกว่า 50% (รายงาน `02`, `06_cloudauto`) |
| **2. ตรวจจับโซน/เรียงคอลัมน์** (`A_layout`) | `0.85` (อ่านตราประทับปน, คอลัมน์ซ้าย-ขวาปนกัน) | `0.98` (แยก `StampZone` และ `MarginTextZone`) | **IndicPhotoOCR** พลาด crop/ภาพว่าง 53 รูป จน F1 รวมร่วงจาก 92% เหลือ `0.48`! |
| **3. ตัดแยกบรรทัด** (`A_line-seg`) | `0.90` (เส้นตรงตัดสระบนทิ้ง + ซ้อนกัน) | `0.97` (`DP Seam Carving` / `BLLA Baseline`) | **MIDF M00638** ปล่อยโพลีกอน BLLA ซ้อนกันบน 392 หน้า |
| **4. ตัวรู้จำอักขระ (`A_rec`)** | `0.95` (ตัวโมเดลเก่ง 95%!) | `0.95` (โมเดลเดิมเป๊ะ!) | — |
| **ความถูกต้องสุทธิที่ผู้ใช้ได้รับ (`A_e2e`)** | **$0.88 \times 0.85 \times 0.90 \times 0.95 = \mathbf{64.0\%}$ (CER ~36%!)** | **$0.99 \times 0.98 \times 0.97 \times 0.95 = \mathbf{89.4\%}$** | **แค่ซ่อมด่านภาพและกรอบ 3 ด่านแรก ความแม่นยำพุ่งขึ้น +25.4% โดยไม่ต้องเปลี่ยนโมเดล AI!** |

> [!TIP]
> **ข้อคิดสำหรับผู้สอนและหัวหน้าโครงการ:** เมื่อโมเดลอ่านผิด จงอย่าเพิ่งโทษ "โมเดลไม่ฉลาด" หรือสั่งเทรนใหม่ ให้ไล่เปิดดูภาพตัดบรรทัด (`Line Crops`) 20 บรรทัดแรกก่อนเสมอ ในโครงการจริงกว่า 60% ของปัญหา CER สูงเกิดจากภาพตัดบรรทัดแหว่ง วรรณยุกต์หลุดกรอบ หรือลำดับการอ่านสลับคอลัมน์!

---

## 4. วิธีสร้าง Confusion Matrix, Error Taxonomy 7 หมวด และสคริปต์ Python 3.12 พร้อมรัน

เมื่อคำนวณ `CER/gCER` ได้แล้ว ขั้นต่อมาคือการสกัด **Top-K Confusable Pairs (คู่ตัวอักษรที่โมเดลจำสลับกันบ่อยที่สุด)** เพื่อส่งกลับไปปรับปรุงข้อมูลฝึกสอนหรือสร้าง Rule/Surgical Fine-tuning (แบบ `HippoCraft` แก้เลข `๙ → ๕`)

### 4.1 อนุกรมวิธานความผิดพลาด 7 หมวด (Error Taxonomy)
1. **Shape Confusion (รูปทรงคล้ายกัน):** ขอม `ท/ธ`, `ข/ช`, ไทยพิมพ์ `พ/ผ`, `ด/ต`, เลข `๕/๙`, อังกฤษ `0/O`, `1/l/I`
2. **Diacritic & Mark Dropping (สระ/วรรณยุกต์/พินทุหล่น):** ลืมใส่พินทุ `ฺ`, ลืมอนุสวาระ `ํ`, วรรณยุกต์ `-่/-้` หล่นเพราะ `x-height` ต่ำหรือกรอบบรรทัดตัดหัว
3. **Cluster / Visual-Logical Order Mismatch:** เขียนสลับตำแหน่งสระหน้า `เ/แ/โ/ไ/ใ` กับตัวเชิง (เช่น `พุทฺเธ` vs `เ+พุทฺธ`)
4. **Line Cut / Merge Error:** ตัดบรรทัดครึ่งตัว หรือรวบ 2 บรรทัดติดกันเป็น 1 ข้อความ
5. **Reading Order Swap:** อ่านข้ามคอลัมน์หรือดึง `MarginTextZone` / `NumberingZone` มาปนกลางย่อหน้า
6. **Hallucination / Repetition Loop:** โมเดล VLM พูดคำซ้ำวนไม่รู้จบจนชนเพดานโทเคน (แก้ด้วย **GRPO** แบบ `Typhoon OCR 2` หรือกรองหน้าเปล่าแบบ `OpenThai2.1`)
7. **Unicode Normalization Drift:** เช่น `ํ+า` vs `ำ` (`U+0E33`), `เ+เ` vs `แ`, หรือแท็ก `<sup>1</sup>` หลุดรอดจากซอฟต์แวร์ถอดความ

### 4.2 สคริปต์ Python 3.12 คำนวณ Levenshtein, `CER`, `gCER`, `NED`, และสร้าง Confusion Matrix
สคริปต์นี้เขียนด้วย **Pure Python 3.12 Standard Library** (รันได้ทันทีโดยไม่ต้องลงไลบรารีหนัก หรือใช้ `rapidfuzz` เมื่อข้อมูลใหญ่ขึ้น):

```python
from __future__ import annotations
import re
import unicodedata
from collections import Counter

# ใช้รูปแบบ Visual Cluster Regex มาตรฐานจากรายงาน 10 เพื่อนับหน่วยก้อนอักษร
KHOM_THAI_CLUSTER_RE = re.compile(
    r"[\u0E40-\u0E44]?[\u0E01-\u0E2E](?:\u0E3A[\u0E01-\u0E2E])*[\u0E30-\u0E39\u0E45\u0E47-\u0E4E]*|"
    r"[\u17C1-\u17C3]?[\u1780-\u17A2](?:\u17D2[\u1780-\u17A2])*[\u17B6-\u17C0\u17C4-\u17D3]*|"
    r"\s+|.",
    re.UNICODE,
)

def levenshtein_ops(ref: list[str], hyp: list[str]) -> tuple[int, list[tuple[str, str, str]]]:
    """คืนค่าระยะแก้ไข Levenshtein และลิสต์คู่เทียบ ('eq'|'sub'|'del'|'ins', ref_tok, hyp_tok)"""
    n, m = len(ref), len(hyp)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    back: list[list[str]] = [[""] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        dp[i][0], back[i][0] = i, "del"
    for j in range(1, m + 1):
        dp[0][j], back[0][j] = j, "ins"
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            cost = 0 if ref[i - 1] == hyp[j - 1] else 1
            cands = (
                (dp[i - 1][j - 1] + cost, "eq" if cost == 0 else "sub"),
                (dp[i - 1][j] + 1, "del"),
                (dp[i][j - 1] + 1, "ins"),
            )
            best_cost, best_op = min(cands, key=lambda x: x[0])
            dp[i][j], back[i][j] = best_cost, best_op

    ops: list[tuple[str, str, str]] = []
    i, j = n, m
    while i > 0 or j > 0:
        op = back[i][j]
        if op in ("eq", "sub"):
            ops.append((op, ref[i - 1], hyp[j - 1]))
            i -= 1
            j -= 1
        elif op == "del":
            ops.append(("del", ref[i - 1], "∅"))
            i -= 1
        else:
            ops.append(("ins", "∅", hyp[j - 1]))
            j -= 1
    ops.reverse()
    return dp[n][m], ops

def evaluate_ocr_pairs(pairs: list[tuple[str, str]]) -> dict[str, object]:
    """วัด CER, gCER, NED พร้อมรวบรวม Top Confusion Matrix จากคู่ (gt, pred)"""
    total_chars = total_char_err = 0
    total_clusters = total_cluster_err = 0
    ned_sum = 0.0
    confusions: Counter[tuple[str, str]] = Counter()

    for gt_raw, pred_raw in pairs:
        gt = unicodedata.normalize("NFC", gt_raw.strip())
        pred = unicodedata.normalize("NFC", pred_raw.strip())

        dist_c, ops_c = levenshtein_ops(list(gt), list(pred))
        total_chars += max(1, len(gt))
        total_char_err += dist_c
        ned_sum += dist_c / max(1, len(gt), len(pred))

        for op, r_tok, h_tok in ops_c:
            if op != "eq":
                confusions[(r_tok, h_tok)] += 1

        gt_cl = [c for c in KHOM_THAI_CLUSTER_RE.findall(gt) if c]
        pred_cl = [c for c in KHOM_THAI_CLUSTER_RE.findall(pred) if c]
        dist_g, _ = levenshtein_ops(gt_cl, pred_cl)
        total_clusters += max(1, len(gt_cl))
        total_cluster_err += dist_g

    return {
        "cer": round(total_char_err / max(1, total_chars), 4),
        "gcer": round(total_cluster_err / max(1, total_clusters), 4),
        "mean_ned": round(ned_sum / max(1, len(pairs)), 4),
        "top_confusions": confusions.most_common(10),
    }
```

---

## 5. การตรวจแก้หลัง OCR (`Post-OCR`) และกฎเหล็ก `Zero Silent Overwrite`

หลังจากได้ผลลัพธ์ OCR ดิบแล้ว เรามักใช้ 3 กลไกช่วยแก้ไขข้อผิดพลาด:
1. **Unicode & Rule Normalization:** แก้ `เ+เ → แ`, ช่องว่างล่องหน, รูปแบบตัวเลข/จุลภาคทศนิยม (`"280,00" → "280.00"`).
2. **Dictionary / Morpho-Lexicon & Visual Re-verify (แบบ `Chakkhu checker/`):** ใช้ Language Model ระดับคลัสเตอร์/พจนานุกรมบาลี–ไทย เสนอคำใกล้เคียง **พร้อมนำผู้สมัครกลับมาตรวจความคล้ายกับภาพต้นฉบับซ้ำอีกครั้ง** เพื่อลดโอกาสแก้คำถูกให้กลายเป็นคำผิด!
3. **Surgical Fine-Tuning (`HippoCraft KL=40`) แทนการใช้ LLM แต่งข้อความตามอำเภอใจ:**
   - **บทเรียน HippoCraft:** เมื่อพบว่าโมเดลเดิมผิดซ้ำจุดเดิมอย่างมั่นใจ (เช่น `๙ → ๕` บนเอกสารพิมพ์ดีด) วิธีที่ยั่งยืนที่สุดคือคัด `198` ตัวอย่างจริงมาปรับจูนโมเดลเฉพาะจุดพร้อมรักษาน้ำหนักเดิมด้วย **KL Divergence (`40`)** ภายใน `2` นาที แทนที่จะใช้ LLM ปลายน้ำมาเดาเลขปี พ.ศ. เอาเอง

> [!CAUTION]
> **กฎเหล็ก `Zero Silent Overwrite & No Blind LLM Rewriting`:**
> 1. **ห้ามนำ LLM มาแก้ไขข้อความ OCR ทับไฟล์ต้นฉบับโดยไม่มีรอยตรวจสอบ (`Audit Diff Log`) เด็ดขาด!** โดยเฉพาะในเอกสารประวัติศาสตร์ คัมภีร์โบราณ เอกสารกฎหมาย และงบประมาณทางการเงิน
> 2. **อันตรายของ Hypercorrection (การแก้เกินจริงของ LLM):** LLM มักเผลอแก้คำโบราณหรือศัพท์เฉพาะถิ่นที่ถูกต้องตามต้นฉบับ (เช่น `"บ่มิ"`, `"กฤฎีกา"`, `"ทสฺสนํ"`) ให้กลายเป็นภาษาไทยสมัยใหม่ (*"ไม่"`, *"กฤษฎีกา"`, *"ทัศนัม"*) ซึ่งทำลายคุณค่าทางนิรุกติศาสตร์!
> 3. **Risk-Stratified Confidence Threshold:** จัดเก็บผลลัพธ์อย่างน้อย 3 สถานะเสมอคือ `raw_ocr_text` (ผลดิบ), `post_corrected_text` (ผลหลังตรวจแก้), และ `human_verified` (รหัสผู้ตรวจแก้ + timestamp) พร้อมขีดเส้นให้มนุษย์ตรวจซ้ำ 100% ทุกตัวเลข วันเดือนปี มาตรา และชื่อเฉพาะที่ค่าความมั่นใจต่ำกว่าเกณฑ์ (เช่น `< 0.90`)
