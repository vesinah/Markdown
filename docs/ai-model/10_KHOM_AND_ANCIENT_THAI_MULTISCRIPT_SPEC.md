# สเปกวิศวกรรมอักขรวิธีพหุอักษร: ขอม, ไทยโบราณ, Logical vs Visual และโค้ดปรับบรรทัดฐานฉบับสมบูรณ์

> **สถานะเอกสาร:** สเปกวิศวกรรมฉบับปรับปรุง (SSOT Supplemental Spec — ทดสอบรันบน Python `3.12.10` ผ่านแล้ว)  
> **ความสัมพันธ์กับเอกสารอื่น:** ขยายความและแก้ไขจุดบกพร่องของโค้ดตัวอย่างใน [02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) และ [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) โดยอิงซอร์สโค้ดจริงของเหมรังษีในรุ่นปัจจุบัน (ดูที่ `package.json`)  
> **ขอบเขต Backlog ซอร์สโค้ด:** เอกสารนี้บันทึกคำเตือนและข้อเสนอแนะเชิงวิศวกรรมสำหรับซอร์สโค้ดจริง (`src/`) **โดยยังไม่มีการแก้ไขไฟล์ใน `src/`**

---

## 1. ขอบเขตสกุลอักษรที่รองรับในโครงการเหมรังษี (ขอม + ไทยโบราณ)

อ้างอิงจาก [03_ANNOTATION_PALEOGRAPHY_DEV_GUIDE.md](../features/03_ANNOTATION_PALEOGRAPHY_DEV_GUIDE.md) และ [glyphTagOptions.ts](../../src/renderer/src/constants/glyphTagOptions.ts) โปรแกรมเหมรังษีมุ่งเน้นการศึกษาเอกสารตัวเขียนและจารึกใน **2 ตระกูลอักษรหลัก** (*หมายเหตุตามกฎบัตรโครงการใน `AGENTS.md`: ไม่มีแผนศึกษาอักษรธรรมล้านนาหรืออีสาน แม้โครงสร้าง `SCRIPT_OPTIONS` จะมีป้ายกำกับรองรับไว้ก็ตาม*):

| ตระกูลอักษร | สกุลอักษรในทะเบียนระบบ (`SCRIPT_OPTIONS`) | โครงสร้างเรขาคณิตและนโยบายการประมวลผล AI HTR | โหมดรหัส Unicode แนะนำ |
|---|---|---|---|
| **กลุ่มอักษรขอม** | `อักษรขอม`, `อักษรขอมย่อ`, `อักษรขอมบาลี`, `อักษรขอมไทย`, `อักษรเขมรโบราณสมัยก่อนพระนคร`, `อักษรเขมรโบราณสมัยพระนคร`, `อักษรเขมรสมัยหลังพระนคร` | เจดีย์ซ้อนแนวดิ่งสูงสุด **6 ชั้น** (รวมเชิงชั้น 1–2 + นิคหิต + สระบน/ล่าง); แยกสระหน้า `เ แ โ ใ ไ` เป็นคอลัมน์อิสระ; `H = 64–80 px` + Margin `+30% / +40%` | **`thai-khom`** (หลัก) หรือ **`khmer-unicode`** (แยกไฟล์/โมเดลเด็ดขาด) |
| **ไทยสุโขทัย (พ.ศ. 1826+)** | `อักษรไทยสุโขทัย` | **เรียงสระระดับบรรทัดเดียว (Linear/Visual)** สระบน-ล่างบางรูปวางเสมอบรรทัดพยัญชนะ, เส้นตรงคมสลักหิน/ลาน, ไม่มีเชิงซ้อนแบบขอมแต่มีตัวซ้อนบางกรณี | **`ancient-thai-linear`** / `thai-khom` แยกพจนานุกรม |
| **ฝักขาม & ไทยน้อย & ไทยย่อ** | `อักษรฝักขาม`, `อักษรไทยน้อย`, `อักษรไทยย่อ` | ลายเส้นหางยาว/ตวัด, นิยมใช้วรรณยุกต์โบราณและสระประสมลดรูป (`ไทยย่อ` มีรูปย่อเฉพาะในสมุดไทย, `ไทยน้อย`/`ฝักขาม` มีพยัญชนะตัวตามลดรูปเฉพาะ) | แยก **Specialist Charset + ONNX** ต่อสกุลอักษร (ห้าม Merge น้ำหนักตามบทเรียน `TIES`) |
| **ไทยอยุธยา–รัตนโกสินทร์ (สมุดไทย)** | `อักษรไทย` (ตัวจูง/ตัวอาลักษณ์) | พบร่วมบนหน้าสมุดไทยเดียวกับอักษรขอม (ภาษาไทยปนบาลี), มักเขียนบนสมุดไทยดำ (ดินสอพอง/รงทอง/หรดาล) หรือสมุดไทยขาว | ใช้ Adaptive Median Inpaint + โมเดลสลับสายตาม `surfaceType × scriptMode` |

### กฎจัดการความสับสนข้ามสกุลอักษรที่หน้าตาคล้ายกัน (`Zero Weight Merging`)
จากบทเรียน `IndicPhotoOCR` (`อัสสัม↔เบงกาลี`) และ `TIES-IndicOCR-Omni-v1` (`0.0998 → 1.0000 CER`) ห้ามนำข้อมูลหรือน้ำหนักโมเดลของอักษรขอม อักษรไทยสุโขทัย อักษรฝักขาม และ `khmer-unicode` มารวมในหัวจำแนกเดียวกันโดยเด็ดขาด ต้องใช้กลไก **Routed Specialist Models (`surfaceType × scriptMode`)** หรือแยกคลาสพจนานุกรมตามสกุลเอกสาร

---

## 2. เปรียบเทียบลำดับ `Logical Order` vs `Visual Order` (หัวใจที่ไม่ควรมองข้าม)

ในการพิมพ์คำปริวรรตภาษาไทย-บาลี (รวมถึงผลผลิตจาก `thaiRenderer.ts` ของเหมรังษี) กับตำแหน่งที่ตามองเห็นจริงบนภาพใบลาน **มีลำดับอักขระต่างกันตรงตำแหน่งของสระหน้า (`เ แ โ ใ ไ`)** เมื่อพบกับพยัญชนะซ้อนเชิง (`ทฺธ`, `สฺว`, `ตฺถ`, `ปฺป`):

### 2.1 ตารางเปรียบเทียบแบบคำต่อคำ (Logical vs Visual)

| คำที่ปรากฏบนใบลาน | 1. แบบ `Logical` (การพิมพ์ไทย-บาลี / `thaiRenderer.ts`) | 2. แบบ `Visual` (สิ่งที่พิกเซลสแกนซ้าย→ขวาเจอจริง) | คำอธิบายความต่างและกลไกจัดการของระบบอ่าน |
|---|---|---|---|
| **พุทฺเธ** | `พ + ุ + ท + ฺ + เ + ธ` *(สระ `เ` แทรกอยู่หลัง `ทฺ` หน้าเชิง `ธ`)* | **`["พุ", "เ", "ทฺธ"]`** *(บนใบลาน รูปสระ `เ` ตั้งอยู่ด้านซ้ายของเสา `ทฺธ` ทั้งก้อน)* | หากป้อนสายอักขระ `Logical` ให้โมเดล CTC จะเกิด `Alignment Collapse` เพราะภาพเห็น `เ` ก่อน `ท` แต่เฉลยส่ง `ท` ก่อน `เ` — **ต้องแปลงเป็น `Visual` ก่อนเทรน CTC เสมอ!** |
| **เสฺว** | `ส + เ + ฺ + ว` หรือ `เ + ส + ฺ + ว` (ขึ้นกับคีย์บอร์ดผู้พิมพ์) | **`["เ", "สฺว"]`** | เมื่อบังคับแยกสระหน้า `เ` ออกมาอยู่ซ้ายสุดก่อนก้อนซ้อนเชิง `สฺว` ทั้ง `Logical` และ `Visual` จะสอดคล้องกับสายตา 100% |
| **นโม ตสฺส** | `น + โ + ม + " " + ต + ส + ฺ + ส` | **`["น", "โ", "ม", " ", "ต", "สฺส"]`** | สระ `โ` ตั้งอยู่ซ้ายของ `ม` ในพิกเซลจริง โทเคนในพจนานุกรมจึงแยก `"โ"` อิสระจาก `"ม"` และรวบ `"สฺส"` เป็นเสาเดียว |
| **สมฺพุทฺธสฺส** | `ส + ม + ฺ + พ + ุ + ท + ฺ + ธ + ส + ฺ + ส` | **`["ส", "มฺพุ", "ทฺธ", "สฺส"]`** *(บนใบลานขอมซ้อน `มฺพุ` ในคอลัมน์เดียว)* หรือ `["ส", "มฺ", " ", ...]` เมื่อแยกบรรทัด/พิมพ์พินทุเดี่ยว | **หมายเหตุแก้ไขเอกสาร `02` L44:** บนใบลานขอมจริง `ม` ซ้อนเชิง `พ+ุ` เป็นเสา `มฺพุ` เสมอ (ตรงกับรูปแบบ `ស + ម្ពុ + ទ្ធ + ស្ស` ในอักษรเขมร); ส่วนโทเคนเดี่ยว `"มฺ"` ยังคงมีในพจนานุกรมเพื่อรองรับกรณีตัดแบ่งที่รูร้อยลาน `◯` หรือเอกสารไทยสวมพินทุ |
| **สฺตฺรี** | `ส + ฺ + ต + ฺ + ร + ี` | **`["สฺตฺรี"]`** (1 ก้อนเต็ม 6 ชั้น) | ฝั่ง `Logical` และ `Visual` ตรงกัน เพราะไม่มีสระหน้า มีเฉพาะตัวตั้ง + เชิง 1 (`ฺต`) + เชิง 2 (`ฺร`) + สระบน (`ี`) |

### 2.2 สะพานแปลง `Logical ↔ Visual` ที่ทดสอบจริงบน Python `3.12`

> **ภาพประกอบคู่กัน:** ดูแผนภาพเทียบทีละขั้นตอนได้ใน [ภาพที่ 26: เปรียบเทียบ Logical Order vs Visual Order](./assets/26_thai_logical_vs_visual_khom_bridge.svg)

กฎการทำงานในท่อข้อมูล HTR:
1. **เก็บชั้นวิชาการ (`Parivat` Diplomatic Layer) เป็น `Logical` ตามเดิม** เพื่อให้นักอักขรวิทยาอ่านและค้นหาคำบาลีได้ตรงตามหลักไวยากรณ์
2. **แปลงเป้าหมายสอน AI (`HTR Target`) เป็น `Visual Cluster Sequence` ก่อนเทรน** เพื่อให้ลำดับตรงกับแกน X จากซ้ายไปขวาบนภาพตัดบรรทัด 100%
3. **เมื่อนำโมเดลมาใช้งานจริง (`Inference`):** แปลงผลลัพธ์ `Visual` ของโมเดลกลับเป็น `Logical` เฉพาะเมื่อต้องการส่งเข้าช่องข้อความถอดความ พร้อมคำแนะนำเมื่อมีพยัญชนะซ้อนเชิงหน้าสระ `เ/แ/โ/ใ/ไ` ที่อ่านได้ 2 แบบ (`["เ", "สฺว"] → "เสฺว"` vs `["เ", "ทฺธ"] → "ทฺเธ"`) โดยอิงพจนานุกรมคำพยางค์ประกอบบาลี-สันสกฤต

---

## 3. โค้ดมาตรฐาน Python `3.12` (ฉบับแก้ไขบั๊กจากเอกสาร `03` ครบทุกจุด)

โค้ดชุดนี้ผ่านการทดสอบรันบน Python `3.12.10` เรียบร้อยแล้ว ใช้ทดแทนบล็อกโค้ดที่มีจุดบกพร่องใน [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md):

1. **แก้ `re.error: bad escape \u` (L137) และ `.strip()` ลบ Space `" "` (L138):** ใช้ Callback Function ใน `re.sub` และคง Space `" "` ไว้เมื่อ `strip_edges=False`
2. **แก้ `THAI_KHOM_CLUSTER_REGEX` (L127–131):** รองรับการแยก `Logical → Visual` โดยไม่ฉีกคำอย่าง `'พุทฺเธ'` ผิดก้อน และรองรับ `U+11F47` (`KAWI PUNCTUATION FLOWER` สำหรับสัญลักษณ์ `/ปย/` เมื่อเปิดใช้งาน)
3. **แก้ `_build_component_indices()` (L333–364):** ยึดพินทุท้ายพยางค์เดี่ยว (เช่น `"มฺ"`, `"สฺ"`) ให้อยู่กับ `base` แทนที่จะหล่นไปเป็น `marks`
4. **แก้สีรงทอง `samut_black_gold` (L556):** ใช้สีทอง `(212, 175, 55)` (`#D4AF37`) แทนค่า `212` ที่กลายเป็นสีเทา `(212, 212, 212)`

```python
# khom_multiscript_spec.py (ผ่านการทดสอบจริงบน Python 3.12.10)
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

LEADING_VOWELS = {"\u0E40", "\u0E41", "\u0E42", "\u0E43", "\u0E44"}
SUBSCRIPT_PHINTHU = "\u0E3A"
KAWI_FLOWER_SYMBOL = "\U00011F47"  # KAWI PUNCTUATION FLOWER (สำหรับสัญลักษณ์คั่นคัมภีร์ /ปย/ หากลงทะเบียน)
GOLD_INK_RGB = (212, 175, 55)      # #D4AF37 สีรงทองสำหรับสมุดไทยดำ (แก้จากเทา 212,212,212)

MARK_PRIORITY: dict[str, int] = {
    "\u0E38": 10, "\u0E39": 10,                                       # สระล่าง (ุ ู)
    "\u0E31": 20, "\u0E34": 20, "\u0E35": 20, "\u0E36": 20, "\u0E37": 20,  # สระบน
    "\u0E47": 25,                                                     # ไม้ไต่คู้ (็)
    "\u0E4E": 30,                                                     # ยามักการ (๎)
    "\u0E4D": 40,                                                     # นิคหิต (ํ)
    "\u0E48": 50, "\u0E49": 50, "\u0E4A": 50, "\u0E4B": 50,           # วรรณยุกต์
    "\u0E4C": 60,                                                     # ทัณฑฆาต (์)
    "\u0E33": 70, "\u0E32": 70,                                       # สระอำ / อา
}

# Regex ฉบับปลอดภัยบน Python 3.12 สำหรับตรวจโทเคน Visual
THAI_KHOM_VISUAL_CLUSTER_REGEX = re.compile(
    r"[\u0E40-\u0E44]"
    r"|[\u0E01-\u0E2E\u0E2F\u0E30\u0E32\u0E33\u0E45\u0E46\u0E4F\u0E50-\u0E5B]"
    r"(?:\u0E3A[\u0E01-\u0E2E])*\u0E3A?"
    r"[\u0E31\u0E34-\u0E39\u0E47-\u0E4E\u0E33]*"
    r"| +|."
)

def canonicalize_khom_text(raw: str, strip_edges: bool = False) -> str:
    """ปรับ NFC + ยุบสระอำ + คง Space Token ' ' ไว้แม้ข้อความทั้งช่องจะเป็นช่องว่าง"""
    nfc = unicodedata.normalize("NFC", raw)
    merged = re.sub("\u0E4D([\u0E48-\u0E4B]?)\u0E32", lambda m: f"{m.group(1)}\u0E33", nfc)
    collapsed = re.sub(r"[ \t]+", " ", merged)
    return collapsed.strip() if strip_edges else collapsed

def canonicalize_khom_cluster(cluster: str) -> str:
    """จัดเรียงรหัสภายใน 1 ก้อนคลัสเตอร์ โดยรักษา 'มฺ' เป็นฐานและไม่ดันพินทุลงกลุ่มวรรณยุกต์"""
    s = canonicalize_khom_text(cluster, strip_edges=False)
    if s in ("", " "):
        return s
    core_chars: list[str] = []
    marks: list[str] = []
    i = 0
    while i < len(s):
        ch = s[i]
        if ch == SUBSCRIPT_PHINTHU and (i + 1) < len(s) and "\u0E01" <= s[i + 1] <= "\u0E2E":
            core_chars.extend([ch, s[i + 1]])
            i += 2
        elif ch == SUBSCRIPT_PHINTHU:
            core_chars.append(ch)  # คงพินทุท้ายพยางค์ติดฐานเสมอ
            i += 1
        elif ch in MARK_PRIORITY:
            marks.append(ch)
            i += 1
        else:
            core_chars.append(ch)
            i += 1
    marks_sorted = sorted(set(marks), key=lambda m: (MARK_PRIORITY.get(m, 99), ord(m)))
    return "".join(core_chars) + "".join(marks_sorted)

def logical_to_visual_khom_clusters(logical_text: str) -> list[str]:
    """แปลงข้อความ Logical (เช่น 'พุทฺเธ') เป็นคลัสเตอร์ตามลำดับซ้าย→ขวาบนใบลาน (['พุ', 'เ', 'ทฺธ'])"""
    norm = canonicalize_khom_text(logical_text, strip_edges=False)
    tokens: list[str] = []
    i, n = 0, len(norm)
    while i < n:
        ch = norm[i]
        if ch in LEADING_VOWELS or ch == " ":
            tokens.append(ch)
            i += 1
        elif "\u0E01" <= ch <= "\u0E2E":
            buf = [ch]
            j = i + 1
            pending_leading = None
            while j < n:
                if norm[j] == SUBSCRIPT_PHINTHU:
                    if j + 1 < n and norm[j + 1] in LEADING_VOWELS and j + 2 < n and "\u0E01" <= norm[j + 2] <= "\u0E2E":
                        pending_leading = norm[j + 1]
                        buf.extend([SUBSCRIPT_PHINTHU, norm[j + 2]])
                        j += 3
                    elif j + 1 < n and "\u0E01" <= norm[j + 1] <= "\u0E2E":
                        buf.extend([SUBSCRIPT_PHINTHU, norm[j + 1]])
                        j += 2
                    else:
                        buf.append(SUBSCRIPT_PHINTHU)
                        j += 1
                elif norm[j] in MARK_PRIORITY:
                    buf.append(norm[j])
                    j += 1
                else:
                    break
            if pending_leading is not None:
                tokens.append(pending_leading)
            tokens.append(canonicalize_khom_cluster("".join(buf)))
            i = j
        else:
            tokens.append(ch)
            i += 1
    return tokens

def export_paddle_dict_pair(ordered_chars: list[str], json_out: Path, txt_out: Path) -> None:
    """
    ส่งออก khom_rec_charset.json คู่กับ khom_rec_dict.txt (บรรทัดละ 1 คลัสเตอร์ ไม่รวม blank=0)
    เพื่อให้ใช้งานได้ทั้ง KhomClusterCTCLabelDecode (อ่าน JSON) และ PaddleOCR dict.txt มาตรฐาน
    """
    payload = {
        "schemaVersion": "1.0",
        "scriptMode": "thai-khom",
        "blank": 0,
        "spaceIndex": len(ordered_chars) - 1,
        "numClasses": len(ordered_chars),
        "chars": ordered_chars,
    }
    json_out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    txt_out.write_text("\n".join(ordered_chars[1:]) + "\n", encoding="utf-8", newline="\n")
```

---

## 4. สเปกโมดูลเสริมที่เอกสาร `03` เคยอ้างถึง (`CTCLabelDecode` & สคริปต์ `04`/`06`)

ใน [03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md](03_KHOM_HTR_MODEL_TRAINING_PLAYBOOK.md) (`L759, L1366, L1390`) เคยอ้างองค์ประกอบที่ยังไม่มีโค้ดประกอบไว้ จึงกำหนดสเปกมาตรฐานไว้ที่นี่เพื่อให้ทีมวิศวกรนำไปใช้งานได้จริง:

1. **`KhomClusterCTCLabelDecode` (คู่กับ `khom_rec_charset.json` หรือ `khom_rec_dict.txt`):**
   * **ปัญหาเดิม:** `CTCLabelDecode` มาตรฐานของ PaddleOCR คาดหวังไฟล์ `.txt` รายบรรทัด (`character_dict_path`) แต่ YAML ตั้งชี้ไปที่ `.json` ทำให้เกิด `KeyError` / อ่านอักขระผิด
   * **ทางออก 2 ทางที่เลือกได้:**
     * *ทางที่ 1 (แนะนำสำหรับการเทรนทันที):* ส่งออกไฟล์ `khom_rec_dict.txt` คู่กันด้วยฟังก์ชัน `export_paddle_dict_pair()` แล้วชี้ `Global.character_dict_path: ./data/khom_rec_dict.txt` (ตั้ง `use_space_char: false` เพราะ `" "` รวมอยู่ในบรรทัดสุดท้ายของ `dict.txt` แล้ว เพื่อไม่ให้ Space ถูกเพิ่มซ้ำ!)
     * *ทางที่ 2:* ลงทะเบียนคลาส `KhomClusterCTCLabelDecode` ที่โหลด `payload["chars"]` จาก `.json` โดยตรงและคง Blank ที่ Index `0`
2. **สเปกตรรกะของ `04_validate_ground_truth` (ตรวจ TSV ก่อนฝึกสอน):**
   * ตรวจทุกบรรทัดใน `train_lines.tsv`, `val_lines.tsv`, `test_lines.tsv`: (ก) ไฟล์ภาพมีอยู่จริงและขนาดพิกเซล `W >= 16, H >= 16`, (ข) ไม่มีอักขระ OOV เมื่อรัน `logical_to_visual_khom_clusters` เทียบ `khom_rec_charset.json`, (ค) จำนวนโทเคนไม่เกิน `floor((64 * W / H) / 4)` กัน `CTC NaN`, (ง) ตรวจ MD5 / Page ID ไม่ข้าม Split (`Train / Val / Test`)
3. **สเปกตรรกะของ `06_eval_gcer_and_onnx_speed` (วัด `gCER`, `cCER`, `WER`, และความเร็ว ONNX):**
   * ใช้ `onnxruntime` CPU `InferenceSession` ทำ Padding cutoff `T = max(1, ceil(w/W * T_out))`, คำนวณ Levenshtein บน Visual Clusters (`gCER`) เทียบกับ Unicode Code-points (`cCER`) และระดับคำ (`WER`), พร้อมวัด Latency P50/P95 หน่วยมิลลิวินาทีต่อบรรทัด

---

## 5. แผนปรับปรุงโหมด `khmer-unicode` ตามมาตรฐาน `Unicode UTN #61` และ Backlog ซอร์สโค้ดจริง

### 5.1 มาตรฐานเขมร Unicode (`UTN #61 / khnormal`)
จากการทวนสอบมาตรฐาน **Unicode Technical Note #61 (*Khmer Encoding Structure*)** การปรับลำดับรหัสอักษรเขมรที่สมบูรณ์ต้องเรียงทุกพยางค์ตามลำดับ:
`Base Consonant / Indep Vowel → Robat (U+17C9/U+17CA) → (Coeng U+17D2 + Subscript)* → Shifter (U+17C6–U+17CE) → Dependent Vowels → Signs / Atthacan`

* **สถานะในซอร์สโค้ดปัจจุบัน ([khmerNormalizer.ts](../../src/renderer/src/services/transliteration/engine/normalizers/khmerNormalizer.ts#L34-L39)):** โค้ดปัจจุบันช่วยยุบสระผสมที่พิมพ์เกินหน้า (เช่น `\u17C1\u17BF → \u17BF`) และ `ញ៉ → ញ្ញ` **แต่ยังไม่ได้เรียงลำดับพยางค์เต็มรูปแบบตาม UTN #61** (เช่น `khnormal`) ดังนั้นเมื่อใช้งานโหมด `khmer-unicode` ในงานวิจัย ต้องผ่านตัวปรับบรรทัดฐานตาม UTN #61 เพิ่มเติมก่อนสร้าง `khmer_rec_charset.json`

### 5.2 ตาราง Backlog ซอร์สโค้ดจริงที่ต้องระวังและแก้ไขในเฟสพัฒนา (ยังไม่แตะ `src/`)

| พิกัดซอร์สโค้ดจริง | พฤติกรรมที่ตรวจพบในรุ่นปัจจุบัน | ผลกระทบต่องาน HTR และวิธีหลบเลี่ยงระหว่างรอแก้โค้ด |
|---|---|---|
| [`thaiRenderer.ts`](../../src/renderer/src/services/transliteration/engine/renderers/thaiRenderer.ts#L191) | คืนสตริงแบบ `Logical` (`ทฺเธ`) ไม่ใช่ลำดับสแกน `Visual` | ปกติสำหรับอ่าน/ค้นหา **แต่ต้องผ่าน `logical_to_visual_khom_clusters()` เสมอ** ก่อนเทรน CTC |
| [`khmerNormalizer.ts`](../../src/renderer/src/services/transliteration/engine/normalizers/khmerNormalizer.ts#L34-L39) | ขาดการเรียงลำดับพยางค์ครบตาม UTN #61 (`khnormal`) | โครงการที่ใช้ `khmer-unicode` ให้รัน `khnormal` (Python/JS) ทับหลัง Export |
| [`imageProcessingService.ts`](../../src/main/services/imageProcessingService.ts#L542) | สุ่มเฉพาะพิกเซล `lum > 70 && lum < 248` คำนวณสีพื้นหลัง | **ห้ามใช้โหมด Inpaint พื้นหลังอัตโนมัติบนสมุดไทยดำ** ให้ใช้ Raw Crop / โหมดไม่ถมขาว |
| [`plCurvDetector.ts`](../../src/renderer/src/workers/plCurvDetector.ts#L68) | `dx === 0` คืนค่า `angle = 0°` แทน `90°` หรือ `270°` | ตรวจดูบรรทัดแนวตั้งที่เขียนข้างขอบสมุดไทยด้วยตาเสมอ (หมุนภาพ/กำหนดทิศ `0°–360°` เอง) |
| [`syntaxCleaners.ts`](../../src/renderer/src/utils/transliteration/syntaxCleaners.ts#L57-L122) | ล้างเฉพาะ syntax spans, ไม่ลบ `<sup>`/`<b>`/`<i>`/`<br>` และเนื้อหา `<sup data-footnote-id>` | ก่อนนำคำอ่านไปเทรน AI ต้องรัน Sanitizer ลบ `<sup data-footnote-id>` ทั้งโหนดแล้วค่อยถอด HTML Tags |
