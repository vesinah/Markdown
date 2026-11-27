# AksonOCR-Lite: ไปป์ไลน์ CTC ONNX ระดับกลุ่มอักขระไทยและผลการทดสอบเกณฑ์มาตรฐาน (AksonOCR-Lite: Thai Grapheme-Cluster CTC ONNX Pipeline & Benchmarks)

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Remtir | GitHub (`README`, `MODEL_CARD`, `BENCHMARKS`)
> - **แหล่งต้นทางออนไลน์:** <https://github.com/Remtir/AksonOCR-Lite>
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - ไปป์ไลน์ 7 โมดูล ONNX (ประมาณ `81M` พารามิเตอร์) ที่ใช้ **`PP-OCRv6_tiny_rec` (`1.5M` / `4.5 MB`)** อ่านหน่วยความหมายเชิงรูปอักขระจำนวน `2,455` คลาส (`2,149` คลัสเตอร์ภาษาไทย)
>   - ความเร็ว `8.1 ms/บรรทัด CPU` (`1.48 วินาที/หน้า`), คะแนน `MDPBench-th 85.6` (`--dewarp`), `pv_hi 88.6% exact match`
>   - แหล่งอ้างอิงสำคัญสำหรับ **การแบ่งกลุ่มความกว้าง (Width Bucketing: `bucket=16`), ข้อควรระวังเรื่อง Padding Cutoff และ 180° Flip Check**

---

## เอกสารหลัก README (`Remtir/AksonOCR-Lite`)

> **ต้นทาง:** <https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/README.md>

![โลโก้ AksonOCR](images/doc_01.svg)

# AksonOCR-Lite

**ลิงก์โครงการที่เกี่ยวข้อง:** [ทดลองใช้งานบนเบราว์เซอร์](https://aksonocr.com/lite-demo) | [สถานะ CI](https://github.com/Remtir/AksonOCR-Lite/actions/workflows/ci.yml) | [ใบอนุญาต LICENSE](https://github.com/Remtir/AksonOCR-Lite/blob/main/LICENSE) | [Hugging Face Hub](https://huggingface.co/Remtir/AksonOCR-Lite) | [เกณฑ์มาตรฐาน (BENCHMARKS)](#benchmarks-benchmarksmd)

ระบบรู้จำอักขระด้วยแสงสำหรับ**เอกสารภาษาไทย**แบบเปิดเผยซอร์สที่ทำงานรวดเร็วด้วยตัวรู้จำ CTC ระดับกลุ่มอักขระ (grapheme-cluster CTC recognizer) สามารถแปลงไฟล์ PDF และภาพให้เป็น Markdown, ข้อความธรรมดา (plain text) หรือ JSON พร้อมบล็อกโครงร่าง (layout blocks), ลำดับการอ่าน (reading order), กรอบบรรทัดข้อความ และตาราง ทำงานบน **ONNX Runtime** ทั้งบนหน่วยประมวลผลกลาง (CPU) หรือหน่วยประมวลผลกราฟิก (GPU) โดยไม่จำเป็นต้องติดตั้ง PyTorch หรือ PaddlePaddle แต่อย่างใด

> [!TIP]
> **[ทดลองใช้งานบนเบราว์เซอร์ →](https://aksonocr.com/lite-demo)** อัปโหลดภาพหน้าเอกสารหรือไฟล์ PDF (ขนาดสูงสุด `7 MB`) เพื่อดูผลลัพธ์ Markdown, โครงร่างการจัดหน้า และตารางได้ทันทีโดยไม่ต้องติดตั้ง

> **พารามิเตอร์ 81M ทำงานบน CPU:** เร็วกว่า OCR VLM ขนาด `2B` พารามิเตอร์บน GPU ประมาณ `3×` เท่าต่อหน้า และแม่นยำกว่า VLM โดยเฉลี่ยข้ามเกณฑ์มาตรฐาน `MDPBench`, `ThaiOCRBench` และ `SEA-DocBench` (ดูรายละเอียดที่ [เกณฑ์มาตรฐาน](#benchmarks-benchmarksmd))

```bash
pip install git+https://github.com/Remtir/AksonOCR-Lite
aksonocr invoice.pdf > invoice.md
```

*หมายเหตุ: แพ็กเกจบน PyPI (`pip install aksonocr-lite`) กำลังจะเปิดตัวเร็ว ๆ นี้ ในระหว่างนี้ให้ติดตั้งจาก GitHub ตามคำสั่งด้านบน*

- **มุ่งเน้นภาษาไทยเป็นอันดับแรก (Thai first):** ตัวรู้จำข้อความได้รับการฝึกสอนสำหรับภาษาไทย (ร่วมกับภาษาอังกฤษ) โดยทำนาย**กลุ่มอักขระทั้งก้อน (whole grapheme cluster)** เพื่อให้สระซ้อนบน/ล่างและวรรณยุกต์เรียงลำดับออกมาอย่างถูกต้องเสมอ
- **โครงสร้างเอกสาร (Document structure):** รองรับคลาสโครงร่าง `25` ประเภท (หัวข้อ, ย่อหน้า, ตาราง, ภาพประกอบ, ส่วนหัว/ส่วนท้ายกระดาษ ฯลฯ) และลำดับการอ่านจาก `PP-DocLayoutV3` โดยตารางจะถูกแปลงเป็น HTML พร้อมการผสานแถวและคอลัมน์ (row/column spans)
- **รองรับภาพถ่ายด้วย (Photos too):** มีระบบปรับแก้ทิศทางหน้ากระดาษ (page-orientation correction), การตรวจจับบรรทัดกลับหัว (upside-down line detection) และการปรับความโค้ง/เอียงของหน้ากระดาษแบบเลือกเปิดใช้ได้ (optional page dewarping)
- **น้ำหนักเบา (Light):** น้ำหนักโมเดล (weights) ตามค่าเริ่มต้นมีขนาดประมาณ `330 MB` (หรือประมาณ `620 MB` เมื่อรวมโมดูลปรับความโค้ง) โดยดึงจาก Hugging Face Hub อัตโนมัติในการรันครั้งแรก

![บล็อกโครงร่างและบรรทัดข้อความบนหนังสือราชการภาษาไทย](images/doc_02.gif)
![บล็อกโครงร่างและบรรทัดข้อความบนภาพถ่ายหน้ากระดาษลายมือเขียน](images/doc_03.gif)
![บล็อกโครงร่างและบรรทัดข้อความบนงบการเงิน](images/doc_04.gif)

> **คำอธิบายภาพ:** แสดงบล็อกโครงร่างตามลำดับการอ่าน เซลล์ตาราง (เส้นกริดจาก TATR) และบรรทัดข้อความที่ตรวจจับได้ สร้างด้วยสคริปต์ `tools/visualize_gif.py`

### ผลการทดสอบเกณฑ์มาตรฐาน (Benchmarks)

**MDPBench-th 85.6** เมื่อใช้ `--dewarp` (`79.5` ตามค่าเริ่มต้น) · **ThaiOCRBench DP 0.640** · **SEA-DocBench-th text NED 0.058** · **ความเร็ว 1.5 วินาทีต่อหน้าบน CPU เพียงอย่างเดียว**

![ความแม่นยำของ AksonOCR-Lite เทียบกับระบบ Thai OCR อื่นอีก 12 ระบบ โดยเฉลี่ยจาก MDPBench-th, ThaiOCRBench Document parsing และ SEA-DocBench-th](images/doc_05.png)

![ความเร็วของ AksonOCR-Lite เทียบกับ VLM 3 รุ่น โดยเฉลี่ยข้าม 3 เกณฑ์มาตรฐาน แสดงเวลาวินาทีต่อหน้าแบบประมวลผลทีละหน้า และจำนวนหน้าต่อวินาทีแบบประมวลผลเป็นแบตช์](images/doc_06.png)

ค่าเฉลี่ยคำนวณข้าม `MDPBench-th`, `ThaiOCRBench Document parsing` และ `SEA-DocBench-th` ดูรายละเอียดทั้งหมดที่ **[เกณฑ์มาตรฐานฉบับเต็ม →](#benchmarks-benchmarksmd)** ซึ่งประกอบด้วยแผนภูมิแยกรายเกณฑ์มาตรฐาน, การเปรียบเทียบค่าเริ่มต้นกับ `--dewarp`, ตารางความเร็ว และผลทดสอบเฉพาะส่วนการรู้จำข้อความ

### ความต้องการของระบบ (Requirements)

| รายการ | ข้อกำหนด |
|---|---|
| **Python** | รุ่น `3.10` หรือใหม่กว่า (ระบบ CI ทดสอบกับรุ่น `3.10` และ `3.13`) |
| **ระบบปฏิบัติการ (OS)** | Linux, macOS (Apple Silicon) ส่วนระบบ Windows ยังไม่ผ่านการทดสอบในขณะนี้ |
| **ฮาร์ดแวร์ (Hardware)** | ซีพียู x86-64 หรือ ARM64 ทุกรุ่น ไม่จำเป็นต้องใช้ GPU แต่สามารถเลือกใช้ NVIDIA GPU ได้ (ดูหัวข้อ [GPU](#gpu)) |
| **หน่วยความจำ (RAM)** | ใช้สูงสุดประมาณ `1.3 GB` ต่อหนึ่งหน้า และประมาณ `2.8 GB` เมื่อเปิดใช้ `--dewarp` |
| **พื้นที่จัดเก็บ (Disk)** | น้ำหนักโมเดลประมาณ `330 MB` และเพิ่มอีก `290 MB` สำหรับ `--dewarp` ในแคชของ Hugging Face (`~/.cache/huggingface`) |
| **เครือข่าย (Network)** | ต้องการเชื่อมต่อเฉพาะการรันครั้งแรกเพื่อดาวน์โหลดน้ำหนักโมเดล สามารถกำหนดตัวแปร [`AKSONOCR_WEIGHTS`](#การใช้งานแบบออฟไลน์และน้ำหนักโมเดลกำหนดเอง-offline--custom-weights) สำหรับเครื่องที่ทำงานแบบออฟไลน์สมบูรณ์ |

ไม่จำเป็นต้องติดตั้ง PyTorch, PaddlePaddle หรือแพ็กเกจระดับระบบใด ๆ โดย `pip` จะติดตั้งไลบรารีที่จำเป็นทั้งหมดให้โดยอัตโนมัติ ได้แก่ `onnxruntime`, `numpy`, `opencv-python-headless`, `pillow`, `pypdfium2` (สำหรับเรนเดอร์ PDF), `pyclipper`, `shapely` และ `huggingface_hub`

สำหรับชุดติดตั้งรองรับ GPU (`onnxruntime-gpu`): จำเป็นต้องมีไดรเวอร์ NVIDIA ที่รองรับ **CUDA 12** และ **cuDNN 9** ซึ่งเป็นรุ่นที่แพ็กเกจ `onnxruntime-gpu` ในปัจจุบันคอมไพล์มาเพื่อใช้งานด้วย

### การใช้งาน (Usage)

#### บรรทัดคำสั่ง (Command line)

```bash
aksonocr page.jpg                        # แสดงผล Markdown ออกทาง stdout
aksonocr report.pdf --out out/           # สร้างไฟล์ out/report.md (ครอบคลุมทุกหน้าของ PDF)
aksonocr scan.png -f json -o out/        # ส่งออกพิกัดกรอบ, บล็อก, บรรทัด และค่าความมั่นใจ
aksonocr photo.jpg --dewarp              # ปรับหน้ากระดาษภาพถ่ายหรือหน้ากระดาษที่โค้งงอให้แบนเรียบ
aksonocr doc.pdf --device cpu --dpi 200 --max-pages 10
```

#### การใช้งานผ่าน Python

```python
import aksonocr_lite

conv = aksonocr_lite.load()                 # device="auto" | "cpu" | "cuda", dewarp=False, tables=True, ...
for page in conv.convert("report.pdf"):     # รองรับ path, bytes, PIL.Image หรือ BGR numpy array
    print(page.markdown)
    for block in page.blocks:               # เรียงตามลำดับการอ่าน
        print(block.label, block.bbox, block.text or block.html)
    for line in page.lines:
        print(line.text, line.confidence, line.poly)

lines = conv.ocr(bgr_image)                  # อ่านเฉพาะบรรทัดข้อความโดยไม่วิเคราะห์โครงร่าง
```

ฟิลด์ในอ็อบเจกต์ `Page` ประกอบด้วย: `markdown`, `text`, `blocks` (`label`, `bbox`, `score`, `order`, `text`, `html`, `line_ids`), `lines` (`text`, `confidence`, `bbox`, `poly`), `rotation`, `dewarped`, `width`, `height` และ `timings` พิกัดทั้งหมดอยู่ในปริภูมิพิกเซล (pixel space) ของภาพหน้าเอกสารที่ผ่านการหมุนและปรับความโค้งแล้ว

#### การใช้งาน GPU

การติดตั้งตามค่าเริ่มต้นจะทำงานบน CPU สำหรับ Linux และ macOS (Apple Silicon) หากต้องการใช้งานบน CUDA ให้สลับแพ็กเกจ ONNX Runtime เป็นรุ่น GPU ดังนี้:

```bash
pip uninstall -y onnxruntime && pip install onnxruntime-gpu
```

เมื่อกำหนด `device="auto"` ระบบจะเลือกใช้ CUDA โดยอัตโนมัติ เนื่องจากภาพนำเข้ามีขนาดแปรผัน (variable shapes) เส้นทางการประมวลผลบน CPU จึงมักทำความเร็วได้ทัดเทียมกันสำหรับการประมวลผลทีละหน้า ส่วน GPU จะเห็นผลชัดเจนที่สุดเมื่อเปิดใช้งานการดัดความโค้ง (`dewarping`) และการทำงานแบบแบตช์ขนาดใหญ่

#### การใช้งานแบบออฟไลน์และน้ำหนักโมเดลกำหนดเอง (Offline / custom weights)

กำหนดตัวแปรสภาพแวดล้อม `AKSONOCR_WEIGHTS=/path/to/dir` เพื่อโหลดโมเดลจากโฟลเดอร์ในเครื่องแทน Hugging Face Hub โฟลเดอร์ดังกล่าวต้องประกอบด้วยไฟล์ `layout.onnx`, `det.onnx`, `doc_ori.onnx`, `textline_ori.onnx`, `rec.onnx`, `rec_charset.json`, `tatr.onnx` รวมถึงไฟล์ `dewarp_mask.onnx` และ `dewarp_grid.onnx` หากต้องการใช้งาน `--dewarp`

### กลไกการทำงาน (How it works)

```
ภาพหน้าเอกสาร ─┬─ (dewarp: ตัวประมวลผลเบื้องต้นของ MonkeyOCRv2)             [เลือกเปิดได้]
              ├─ ทิศทางหน้ากระดาษ: PP-LCNet doc_ori                        0/90/180/270
              ├─ โครงร่าง + ลำดับการอ่าน: PP-DocLayoutV3                    ┐
              ├─ บรรทัดข้อความ: PP-OCRv6_medium_det (DB)                   │ ทำงานบนภาพหน้าเดียวกัน
              │    └─ ทิศทางบรรทัด (PP-LCNet textline_ori)                  │
              │    └─ การรู้จำ: AksonOCR Thai CTC (+อ่านซ้ำกลับหัว 180°, เลือกผลที่มั่นใจกว่า)
              ├─ ตาราง: ตรวจจับข้อความใหม่ในกรอบตาราง → กริด TATR v1.1 → เติมเซลล์ด้วยบรรทัด OCR → HTML
              └─ การผสานผล: บรรทัดแต่ละเส้น → บล็อกโครงร่างที่ครอบคลุมจุดศูนย์กลาง (หรือบล็อกใกล้สุดเป็นทางเลือกสำรอง),
                             เรียงบล็อกตามลำดับการอ่าน → Markdown
```

#### ตัวรู้จำภาษาไทย: CTC ระดับกลุ่มอักขระ (grapheme-cluster CTC)

ภาษาไทยมีลักษณะการวางซ้อนสระและวรรณยุกต์บนพยัญชนะ ทำให้หนึ่งกลิฟ (glyph) อาจประกอบด้วยรหัสยูนิโค้ด `2–3` จุด (เช่น `ผู้` = `ผ + ู + ้`) แทนที่จะปล่อยผลลัพธ์ออกมาทีละรหัสอักขระ ตัวรู้จำนี้เลือกทำนาย**กลุ่มอักขระทั้งก้อนเป็นโทเคนเดียว (whole cluster as one token)**

![การทำงานทีละขั้นตอนของตัวรู้จำ](images/doc_07.gif)

> **คำอธิบายภาพ:** ผลลัพธ์จริงจาก CTC ของตัวรู้จำบนบรรทัดภาพถ่าย สร้างด้วยสคริปต์ `tools/cluster_gif.py`

- **ลำดับถูกต้องเสมอ (Correct order, always):** เครื่องหมายประกอบภายในกลุ่มอักขระจะถูกส่งออกตามลำดับยูนิโค้ดที่ถูกต้องเสมอ ไม่มีทางสลับตำแหน่งกัน
- **ไม่มีผลลัพธ์ที่เป็นไปไม่ได้ (No impossible output):** ในคลังคำศัพท์บรรจุเฉพาะกลุ่มอักขระที่เกิดขึ้นได้จริงเท่านั้น (`2,149` จากทั้งหมด `2,455` คลาส)
- **ความยาวลำดับสั้นกว่า (Shorter sequence):** หนึ่งโทเคนต่อหนึ่งกลิฟ (`15` เทียบกับ `22` โทเคนในบรรทัดตัวอย่างด้านบน)
- **ขนาดเล็กและรวดเร็ว (Tiny and fast):** มีเพียง `1.5M` พารามิเตอร์ ทำความแม่นยำแบบตรงตัวทุกอักขระ (exact match) ได้ `88.6%` ด้วยความเร็ว `8 ms` ต่อบรรทัดบนเธรด CPU เดี่ยว (ดู [การเปรียบเทียบ](#เฉพาะการรู้จำข้อความ-text-recognition-only))

**รายละเอียดทางเทคนิคที่ควรทราบ:**

- ข้อความภายในตารางถูกอ่านด้วยตัวรู้จำภาษาไทยนี้ ไม่ได้อ่านด้วยโมเดลตาราง โดย `TATR` ทำหน้าที่สร้างเฉพาะเส้นกริดโครงสร้างตารางเท่านั้น
- ตัวตรวจจับข้อความมักครอบกรอบเฉพาะตัวสระหรือวรรณยุกต์ภาษาไทยที่ลอยเดี่ยว ๆ ออกมาด้วย ดังนั้นเศษชิ้นส่วนขนาดเล็กเหล่านั้นจะถูกคัดทิ้งก่อนเข้าสู่ขั้นตอนการรู้จำ
- บรรทัดข้อความจะถูกจัดกลุ่มเป็นแบตช์เฉพาะกับบรรทัดที่มีความกว้างใกล้เคียงกันเท่านั้น การเติมขอบ (`padding`) ทำให้กลไกการใส่ใจ (attention) ของตัวรู้จำเปลี่ยนแปลงไป และทำให้ความแม่นยำแบบ exact match ลดลงประมาณ `3` จุดเมื่อนำบรรทัดความกว้างต่างกันมาผสมรวมกันอย่างอิสระ

### ข้อจำกัด (Limitations)

- **ภาพถ่ายหน้าเอกสารยากกว่าเอกสารดิจิทัล:** บนเกณฑ์มาตรฐาน `MDPBench-th` ไปป์ไลน์ค่าเริ่มต้นได้คะแนน `89.5` บนหน้าเอกสารดิจิทัล แต่ได้ `76.2` บนภาพถ่าย (ที่มีความโค้งงอ เงา แสงสะท้อน และความบิดเบี้ยวเชิงทัศนมิติ) การเปิดใช้ `--dewarp` ช่วยยกระดับคะแนนภาพถ่ายเป็น `84.3` โดยแลกกับขนาดน้ำหนักโมเดลที่เพิ่มขึ้นเกือบสองเท่าและเวลาประมวลผลต่อหน้าเพิ่มขึ้น อย่างไรก็ตาม ภาพถ่ายที่มืดมาก พับยับ หรือเบลอมากยังคงมีโอกาสสูญเสียข้อความได้
- **ความสามารถด้านลายมือเขียนยังอ่อน (Handwriting is weak):** ตัวรู้จำได้รับการฝึกสอนสำหรับตัวพิมพ์ภาษาไทยและภาษาอังกฤษเป็นหลัก บันทึกลายมือเขียนและข้อความที่กรอกด้วยมือในแบบฟอร์มจึงมักเกิดความผิดพลาดมาก
- **ยังไม่เข้าใจสูตรคณิตศาสตร์หรือภาพประกอบ (No formula or picture understanding):** นิพจน์คณิตศาสตร์จะถูกอ่านเป็นบรรทัดข้อความธรรมดา (ไม่แปลงเป็น LaTeX) ส่วนรูปภาพและแผนภูมิจะกลายเป็นบล็อก `<figure>` ที่บรรจุเฉพาะข้อความที่พิมพ์อยู่ภายในรูปโดยไม่มีคำอธิบายภาพ
- **โครงร่างหลายคอลัมน์ที่หนาแน่น (Dense multi-column layouts)** เช่น หน้าหนังสือพิมพ์ มักเกิดความผิดพลาดในการเรียงลำดับการอ่านหรือการแบ่งคอลัมน์
- **รองรับเฉพาะภาษาไทยและภาษาอังกฤษเท่านั้น (Thai and English only):** ยังไม่รองรับชุดอักษรภาษาอื่นและข้อความแนวตั้ง

### แบบจำลองและสัญญาอนุญาต (Models and licenses)

| ขั้นตอน (Stage) | แบบจำลอง (Model) | สัญญาอนุญาต (License) |
|---|---|---|
| โครงร่าง + ลำดับการอ่าน (Layout + reading order) | [PP-DocLayoutV3](https://huggingface.co/PaddlePaddle/PP-DocLayoutV3_onnx) | Apache-2.0 |
| การตรวจจับข้อความ (Text detection) | [PP-OCRv6_medium_det](https://huggingface.co/PaddlePaddle/PP-OCRv6_medium_det_onnx) | Apache-2.0 |
| ทิศทางหน้า / ทิศทางบรรทัด (Page / line orientation) | [PP-LCNet_x1_0_doc_ori](https://huggingface.co/PaddlePaddle/PP-LCNet_x1_0_doc_ori_onnx), [textline_ori](https://huggingface.co/PaddlePaddle/PP-LCNet_x1_0_textline_ori_onnx) | Apache-2.0 |
| การรู้จำข้อความ (Text recognition) | AksonOCR Thai recognizer (ปรับละเอียดจาก PP-OCRv6_tiny_rec), [บัตรข้อมูลแบบจำลอง](#บัตรข้อมูลแบบจำลอง-model_cardmd) | Apache-2.0 |
| โครงสร้างตาราง (Table structure) | [Table Transformer v1.1-all](https://huggingface.co/microsoft/table-transformer-structure-recognition-v1.1-all) (Microsoft) | MIT |
| การปรับแก้ความโค้ง/เอียง (Dewarping - เลือกเปิดใช้) | ตัวประมวลผลเบื้องต้นเอกสารของ [MonkeyOCRv2](https://github.com/Yuliang-Liu/MonkeyOCRv2) | Apache-2.0 |

น้ำหนักโมเดลทั้งหมดดาวน์โหลดจากคลัง Hugging Face เพียงแห่งเดียวคือ [Remtir/AksonOCR-Lite](https://huggingface.co/Remtir/AksonOCR-Lite) โดยแบบจำลองของ PaddlePaddle ในคลังดังกล่าวเป็นสำเนาที่ไม่ถูกดัดแปลงแก้ไขจากไฟล์ ONNX อย่างเป็นทางการตามลิงก์ด้านบน ซอร์สโค้ดเผยแพร่ภายใต้สัญญาอนุญาต Apache-2.0 (ดู `LICENSE`[^1]) และการอ้างอิงซอฟต์แวร์บุคคลที่สามอยู่ใน `NOTICE`[^1] โมเดลทุกตัวมีสัญญาอนุญาตแบบเปิดกว้าง (permissive licenses) จึงสามารถนำ **AksonOCR-Lite** ไปใช้ในเชิงพาณิชย์ได้ ส่วนการเรนเดอร์ไฟล์ PDF ใช้ไลบรารี `pypdfium2` (Apache-2.0/BSD) แทน PyMuPDF (AGPL)

### การพัฒนาต่อยอด (Development)

```bash
pip install -e .[dev]
pytest -m "not e2e"          # การทดสอบระดับหน่วย (unit tests) โดยไม่ต้องดาวน์โหลดน้ำหนักโมเดล
pytest                       # รวมการทดสอบครบวงจร (end-to-end test, มีการดาวน์โหลดน้ำหนักโมเดล)
```

โฟลเดอร์ `tools/` เก็บสคริปต์ที่ใช้สร้างไฟล์ ONNX (ซึ่งต้องอาศัย PaddlePaddle/PyTorch และไม่ได้รวมเป็นส่วนหนึ่งของแพ็กเกจติดตั้ง): `export_tatr.py`, `export_dewarp.py`

### กิตติกรรมประกาศ (Acknowledgements)

AksonOCR-Lite พัฒนาขึ้นบนรากฐานงานวิจัยแบบเปิดของหลายทีมวิจัย ได้แก่:

- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) (PaddlePaddle): สำหรับ PP-DocLayoutV3, ตัวตรวจจับข้อความ PP-OCRv6, ตัวรู้จำขนาดจิ๋วที่ใช้ปรับละเอียดมาเป็นโมเดลภาษาไทย, โมเดลตรวจสอบทิศทาง PP-LCNet และอัลกอริทึมหลังการประมวลผลแบบ DB / CTC ที่โค้ดชุดนี้ถ่ายโอนมา
- [Table Transformer](https://github.com/microsoft/table-transformer) (Microsoft) สำหรับการจำแนกโครงสร้างตาราง
- [MonkeyOCRv2](https://github.com/Yuliang-Liu/MonkeyOCRv2) สำหรับตัวประมวลผลเบื้องต้นเพื่อปรับแก้ความโค้งหน้ากระดาษ
- [ONNX Runtime](https://onnxruntime.ai) และ [pypdfium2](https://github.com/pypdfium2-team/pypdfium2) ที่ช่วยให้การติดตั้งปราศจากการพึ่งพาเฟรมเวิร์กขนาดใหญ่เป็นจริงได้
- คณะผู้สร้างเกณฑ์มาตรฐาน: [MDPBench](https://github.com/Yuliang-Liu/MultimodalOCR) (ร่วมกับตัวประเมิน OmniDocBench), [ThaiOCRBench](https://github.com/scb-10x/ThaiOCRBench) และ [SEA-Vision / SEA-DocBench](https://huggingface.co/datasets/xingranzhao/SEA-Vision)

### การอ้างอิง (Citation)

```bibtex
@software{aksonocr_lite,
  author = {Jaknamon, Teetouch},
  title  = {AksonOCR-Lite: Thai Document OCR with Grapheme-Cluster CTC Recognition},
  version = {1.0.0},
  year   = {2026},
  url    = {https://github.com/Remtir/AksonOCR-Lite}
}
```

---

## บัตรข้อมูลแบบจำลอง (`MODEL_CARD.md`)

> **ต้นทาง:** <https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/MODEL_CARD.md>

น้ำหนักโมเดลที่ใช้ในแพ็กเกจ [AksonOCR-Lite](https://github.com/Remtir/AksonOCR-Lite) (`pip install git+https://github.com/Remtir/AksonOCR-Lite`) ทำงานทั้งหมดบน ONNX Runtime โดยไม่จำเป็นต้องพึ่งพา PyTorch หรือ PaddlePaddle

| ไฟล์ (File) | หน้าที่การทำงาน (What it is) | แหล่งที่มา (Origin) | สัญญาอนุญาต (License) |
|---|---|---|---|
| `rec.onnx`, `rec_charset.json` | ตัวรู้จำบรรทัดข้อความภาษาไทย + อังกฤษ (พัฒนาเอง) | ปรับละเอียดจาก `PP-OCRv6_tiny_rec` ของ PaddlePaddle | Apache-2.0 |
| `tatr.onnx` | โครงสร้างตาราง (แถว, คอลัมน์, ส่วนหัว, การผสานเซลล์) | แปลงจาก `microsoft/table-transformer-structure-recognition-v1.1-all` | MIT |
| `dewarp_mask.onnx`, `dewarp_grid.onnx` | การแบ่งส่วนหน้ากระดาษ + ตารางกริดดัดความโค้ง (เลือกเปิดใช้) | แปลงจากตัวประมวลผลเบื้องต้นเอกสาร MonkeyOCRv2 | Apache-2.0 |
| `layout.onnx`, `det.onnx`, `doc_ori.onnx`, `textline_ori.onnx` | โครงร่าง, การตรวจจับข้อความ, ทิศทางหน้าและทิศทางบรรทัด | สำเนาไม่ดัดแปลงจากไฟล์ ONNX อย่างเป็นทางการของ PaddlePaddle (`PP-DocLayoutV3`, `PP-OCRv6_medium_det`, `PP-LCNet_x1_0_doc_ori` / `textline_ori`) | Apache-2.0 |

### ตัวรู้จำข้อความ (`rec.onnx`)

- **สถาปัตยกรรม:** `PP-OCRv6 tiny` (โครงสร้างหลัก `PPLCNetV4` + ส่วนคอ `SVTR`) ร่วมกับหัวถอดรหัส `CTC` มีพารามิเตอร์ประมาณ `1.5M` และขนาดไฟล์ `4.5 MB`
- **คลังคำศัพท์ผลลัพธ์:** `2,455` คลาส โดยภาษาไทยถูกทำนายเป็น **กลุ่มอักขระ (grapheme clusters)** (พยัญชนะรวมกับสระบน/ล่างและวรรณยุกต์เป็น 1 คลาส) ทำให้เครื่องหมายซ้อนทับไม่สามารถเรียงผิดลำดับได้ ทั้งนี้ไฟล์ `rec_charset.json` จะจับคู่ดัชนีคลาสแต่ละตัวเข้ากับสตริงผลลัพธ์โดยตรง
- **ข้อมูลนำเข้า:** ภาพตัดครอบบรรทัดระบบสี BGR ที่ปรับขนาดความสูงเป็น `48` พิกเซล (คงสัดส่วนความกว้าง สูงสุด `3200`) แล้วปรับมาตราส่วนเป็นช่วง `[-1, 1]`
- **ข้อมูลฝึกสอน:** บรรทัดข้อความภาษาไทยและภาษาอังกฤษ โดยข้อมูลและสูตรฝึกสอนไม่ได้เผยแพร่สู่สาธารณะ

#### ความแม่นยำระดับบรรทัด (Line-level accuracy: exact match, %)

| ชุดข้อมูลย่อย (Split) | จำนวนบรรทัด (Lines) | ตรงทุกตัวอักษร (Exact %) | หมายเหตุ (Notes) |
|---|---:|---:|---|
| เอกสารตัวพิมพ์ (`pv_hi_doc`) | 184 | 87.5 | ชุดข้อมูลภายในองค์กร เฉลยผ่านการเห็นพ้องของผู้อ่านอิสระอย่างน้อย 3 ใน 4 คน |
| ภาพถ่ายตัวพิมพ์ (`pv_hi_photo`) | 285 | 89.1 | เช่นเดียวกัน |
| ใบเสร็จรับเงิน SROIE (test) | 1,500 | 48.9 | เฉลยเป็นตัวพิมพ์ใหญ่ทั้งหมด (ALL CAPS) แต่ภาพจริงมีทั้งพิมพ์ใหญ่และพิมพ์เล็ก การต่างกันของตัวพิมพ์เล็ก-ใหญ่จึงนับเป็นความผิดพลาด |

วัดผลบนไฟล์ที่ส่งออกเป็น ONNX ด้วยระบบจัดแบตช์ของแพ็กเกจเอง (`Recognizer`, `bucket 16`, ไม่เปิดใช้วิธีพลิกอ่าน `180°`)

#### ข้อจำกัดของตัวรู้จำ (Limitations)

- สมรรถนะด้านลายมือเขียนยังอ่อน เนื่องจากแบบจำลองมุ่งเป้าไปที่ข้อความตัวพิมพ์
- ความสับสนที่ยังคงพบได้ทั่วไปมักเกิดขึ้นระหว่างอักขระภาษาไทยที่มีรูปลักษณ์คล้ายคลึงกัน ได้แก่: `ต/ด`, `ค/ด`, `่/้`, `ั/ิ`, `ส/ล`, `น/บ`, `ข/บ`, `ช/ซ`
- ไม่รองรับข้อความแนวตั้งและชุดอักษรที่ไม่ใช่ภาษาไทยหรือภาษาอังกฤษ

### การแปลงโมเดล (Conversion)

สคริปต์ `tools/export_tatr.py` และ `tools/export_dewarp.py` ในคลังซอร์สโค้ดใช้สำหรับสร้างไฟล์ ONNX ของ `TATR` และ `dewarp` ซ้ำได้ การส่งออกโมเดลทุกตัวรวมถึงตัวรู้จำข้อความได้รับการตรวจสอบเทียบกับเฟรมเวิร์กต้นฉบับบนข้อมูลจริงแล้ว (ความต่างสัมบูรณ์สูงสุดของค่าความน่าจะเป็นอยู่ที่ประมาณ `1e-4` สำหรับตัวรู้จำ, ประมาณ `1e-5` สำหรับ TATR และพิกเซลหลังการดัดความโค้งต่างกันเฉลี่ยไม่เกิน `1` ระดับเฉดเทา)

---

## เกณฑ์มาตรฐาน (`BENCHMARKS.md`)

> **ต้นทาง:** <https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/BENCHMARKS.md>

[← กลับไปหน้า README](#เอกสารหลัก-readme-remtiraksonocr-lite)

ตัวเลขทั้งหมดในหน้านี้นำ **AksonOCR-Lite** มาเปรียบเทียบกับระบบ OCR ภาษาไทยอีก `12` ระบบ (ได้แก่ Typhoon OCR V2/1.5, OpenThai2.0, Nemotron 3.5 Parse, dots.mocr, Chandra OCR 2, Surya OCR 2.5, Indra OCR, Gemini 4 Hydrogen, Claude Haiku 5.5) โดยแต่ละระบบถูกรันตามคำแนะนำของผู้พัฒนาและให้คะแนนด้วยตัววัดผลอย่างเป็นทางการชุดเดียวกัน รายละเอียดวิธีการรันแต่ละระบบและคำอธิบายทุกคอลัมน์ดูได้จากเอกสารประกอบ[^2] ได้แก่ `bench/RESULTS.md` (ความแม่นยำ) และ `bench/SPEED.md` (ความเร็ว) รวมถึงสคริปต์ใน `bench/` ทั้งนี้โลโก้ต่าง ๆ (นำมาจากโปรไฟล์ Hugging Face ของผู้พัฒนาแต่ละราย) เป็นเครื่องหมายการค้าของเจ้าของสิทธิ์และใช้เพื่อระบุชื่อระบบเท่านั้น

**สารบัญหัวข้อ:**
- [AksonOCR-Lite: ค่าเริ่มต้น เทียบกับ `--dewarp`](#aksonocr-lite-ค่าเริ่มต้น-เทียบกับ---dewarp)
- [ความแม่นยำ (Accuracy)](#ความแม่นยำ-accuracy): ค่าเฉลี่ย, MDPBench-th, ThaiOCRBench DP, SEA-DocBench-th
- [ความเร็ว (Speed)](#ความเร็ว-speed): ค่าเฉลี่ย, รายเกณฑ์มาตรฐาน
- [เฉพาะการรู้จำข้อความ (Text recognition only)](#เฉพาะการรู้จำข้อความ-text-recognition-only)

### AksonOCR-Lite: ค่าเริ่มต้น เทียบกับ `--dewarp`

**MDPBench ภาษาไทย (`160` หน้า: เอกสารดิจิทัล `40` หน้า, ภาพถ่าย `120` หน้า)** วัดด้วยตัวให้คะแนนอย่างเป็นทางการ:

| การตั้งค่า (Setting) | ภาพรวม (Overall) $\uparrow$ | ดิจิทัล (Digital) $\uparrow$ | ภาพถ่าย (Photo) $\uparrow$ |
|---|---:|---:|---:|
| `--dewarp` (แนะนำสำหรับภาพถ่าย) | **85.6** | 89.5 | 84.3 |
| ค่าเริ่มต้น (ไม่เปิดใช้ dewarp) | 79.5 | 89.5 | 76.2 |

เมื่อเปิดใช้ `--dewarp` หน้าเอกสารที่ภาพเต็มเฟรมอยู่แล้ว (เช่น งานสแกน หรือเอกสารดิจิทัลแท้) จะไม่ถูกดัดแปลงสภาพ มีเพียงภาพถ่ายที่มีพื้นหลังรอบหน้ากระดาษเท่านั้นที่จะถูกดัดให้แบนราบ

| เกณฑ์มาตรฐาน (Benchmark) | ตัวชี้วัด (Metric) | ค่าเริ่มต้น (default) | `--dewarp` |
|---|---|---:|---:|
| [ThaiOCRBench](https://github.com/scb-10x/ThaiOCRBench) — การพาร์ซเอกสาร (`211` ตัวอย่าง) | STEDS $\uparrow$ | 0.640 | **0.641** |
| [SEA-DocBench](https://huggingface.co/datasets/xingranzhao/SEA-Vision) ภาษาไทย (`1,506` หน้า) | text NED $\downarrow$ | **0.0580** | 0.0595 |
| SEA-DocBench ภาษาไทย | table TEDS $\uparrow$ | 0.749 | **0.757** |

### ความแม่นยำ (Accuracy)

#### ค่าเฉลี่ยข้ามเกณฑ์มาตรฐานทั้ง 3 ชุด

คะแนนทั้ง 3 ชุดถูกปรับเป็นมาตราส่วน `0–100` แล้วหาค่าเฉลี่ย ได้แก่ `MDPBench-th` (คะแนนรวมจากดิจิทัล `40` หน้า + ภาพถ่าย `120` หน้า), `ThaiOCRBench Document parsing` (คูณ `100` โดยใช้ค่าที่ดีกว่าระหว่างโหมดถามตอบรายรายการกับโหมดพาร์ซทั้งหน้า) และความแม่นยำข้อความของ `SEA-DocBench-th` (`100 − NED×100`)

![ความแม่นยำเฉลี่ยข้ามเกณฑ์มาตรฐาน 3 ชุด](images/doc_08.png)

#### เกณฑ์มาตรฐาน MDPBench-th

![คะแนนรวม MDPBench-th](images/doc_09.png)

#### เกณฑ์มาตรฐาน ThaiOCRBench (Document parsing)

![ผลลัพธ์ ThaiOCRBench Document parsing](images/doc_10.png)

#### เกณฑ์มาตรฐาน SEA-DocBench-th

![อัตราความผิดพลาดของข้อความบน SEA-DocBench-th](images/doc_11.png)

แผนภาพความสัมพันธ์ระหว่างความเร็วและความแม่นยำแบบกระจาย (scatter plot): [`speed_accuracy_light.png`](https://github.com/Remtir/AksonOCR-Lite/blob/main/assets/charts/speed_accuracy_light.png)

### ความเร็ว (Speed)

วัดผลภายใต้การตั้งค่าเริ่มต้น (ไม่เปิดใช้ dewarp) โดยจับเวลาแบบครบวงจรตั้งแต่ต้นจนจบ (end to end) บนหน้าเอกสารของแต่ละเกณฑ์มาตรฐาน ได้แก่ `MDPBench-th` `160` หน้า, `ThaiOCRBench DP` `211` หน้า และ `SEA-DocBench-th` `151` หน้า (สุ่มทุก ๆ หน้าที่ `10`) การรันแบบทีละหน้า (`One at a time`): AksonOCR-Lite ใช้ `1` โพรเซส `× 16` เธรด ส่วน VLM ส่งทีละ `1` คำขอ การรันแบบเป็นแบตช์ (`Batched`): AksonOCR-Lite ใช้ `16` โพรเซสแบบเธรดเดี่ยวบน CPU ส่วน VLM รันผ่าน `vLLM` โดยมีคำขอค้างพร้อมกันสูงสุด `256` คำขอบน RTX 5090 หนึ่งใบ (CPU ที่ใช้ทดสอบคือ AMD EPYC 7763)

#### ค่าเฉลี่ยข้ามเกณฑ์มาตรฐานทั้ง 3 ชุด

![ความเร็วเฉลี่ยข้ามเกณฑ์มาตรฐาน 3 ชุด](images/doc_12.png)

| ระบบ (System) | ฮาร์ดแวร์ (Hardware) | วินาที/หน้า (ทีละหน้า) | หน้า/วินาที (แบบแบตช์) |
|---|---|---:|---:|
| **AksonOCR-Lite** | CPU อย่างเดียว (EPYC 7763) | **1.48** | **1.76** |
| **AksonOCR-Lite** | RTX 5090 (`--device cuda`) + ตัวรู้จำบน CPU | **1.08** | – |
| OpenThai2.0-OCR-Markdown | RTX 5090, vLLM | 4.14 | 4.88 |
| Typhoon OCR V2 0.8B | RTX 5090, vLLM | 4.17 | 2.14 |
| Typhoon OCR V2 2B | RTX 5090, vLLM | 5.11 | 1.23 |

#### ความเร็วบน MDPBench-th

![ความเร็วบนหน้าเอกสาร MDPBench-th](images/doc_13.png)

#### ความเร็วบน ThaiOCRBench (Document parsing)

![ความเร็วบนหน้าเอกสาร ThaiOCRBench](images/doc_14.png)

#### ความเร็วบน SEA-DocBench-th

![ความเร็วบนหน้าเอกสาร SEA-DocBench-th](images/doc_15.png)

ตารางแยกรายเกณฑ์มาตรฐาน, ค่ามัธยฐาน/p90, การแยกเวลาแต่ละขั้นตอน และอัตราโทเคน ดูได้จาก `bench/SPEED.md`[^2]

### เฉพาะการรู้จำข้อความ (Text recognition only)

เปรียบเทียบตัวรู้จำเพียงอย่างเดียวกับตัวรู้จำระดับบรรทัดบน CPU ภาษาไทยอีกรุ่นคือ [OpenThai2.0-OCR-Text](https://huggingface.co/iapp/OpenThai2.0-OCR-Text) บนภาพบรรทัดที่ตัดครอบไว้ล่วงหน้าชุดเดียวกันจำนวน `469` บรรทัด (ชุดข้อมูลบรรทัดตัวพิมพ์ภายในองค์กร ประกอบด้วยบรรทัดจากเอกสาร `184` บรรทัด และจากภาพถ่าย `285` บรรทัด) โดยไม่ผ่านการตรวจจับหรือวิเคราะห์โครงร่าง ใช้ CPU เพียงอย่างเดียว (`bench/rec_bench.py`) ทั้งนี้ผลของ AksonOCR-Lite ในส่วนนี้เป็นการรันตัวรู้จำโดยไม่ใช้ระบบอ่านซ้ำแบบหมุน `180°` ซึ่งมีไว้สำหรับบรรทัดกลับหัวภายในเอกสารเต็มหน้า (ผลแบบเปิดใช้การอ่านซ้ำ `180°` อยู่ใน `bench/SPEED.md#text-recognition-only`[^2])

![การเปรียบเทียบเฉพาะส่วนการรู้จำข้อความ](images/doc_16.png)

| ตัวรู้จำ (Recognizer) | ความแม่นยำตรงตัวทุกอักขระ (exact match % $\uparrow$) | ความผิดพลาดระดับอักขระ (NED×100 $\downarrow$) | ms / บรรทัด, 1 เธรด $\downarrow$ | บรรทัด / วินาที, 16 โพรเซส $\uparrow$ |
|---|---:|---:|---:|---:|
| **AksonOCR-Lite** | **88.6** | **1.15** | **8.1** | **1,800** |
| OpenThai2.0-OCR-Text (OpenVINO) | 38.1 | 12.10 | 10.9 | 1,187 |

---

## เชิงอรรถ (Footnotes)

[^1]: ไฟล์สัญญาอนุญาตและประกาศอ้างอิงในคลัง GitHub ต้นทาง: [LICENSE](https://github.com/Remtir/AksonOCR-Lite/blob/main/LICENSE) และ [NOTICE](https://github.com/Remtir/AksonOCR-Lite/blob/main/NOTICE)
[^2]: ตารางและสคริปต์การทดสอบเกณฑ์มาตรฐานฉบับเต็มในคลัง GitHub ต้นทาง: [bench/RESULTS.md](https://github.com/Remtir/AksonOCR-Lite/blob/main/bench/RESULTS.md), [bench/SPEED.md](https://github.com/Remtir/AksonOCR-Lite/blob/main/bench/SPEED.md), [bench/rec_bench.py](https://github.com/Remtir/AksonOCR-Lite/blob/main/bench/rec_bench.py) และโฟลเดอร์ [`bench/`](https://github.com/Remtir/AksonOCR-Lite/tree/main/bench)
