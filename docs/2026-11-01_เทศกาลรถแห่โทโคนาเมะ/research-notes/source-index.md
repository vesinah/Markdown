# ดัชนีแหล่งข้อมูลกลาง (Central Source Index)
**โครงการ:** 2026-11-01_เทศกาลรถแห่โทโคนาเมะ
**จำนวนเอกสารในระบบ:** 6 รายการ
**การควบคุม OCR:** คอลัมน์ Language และ Script กำหนด routing `-l` สำหรับ Tesseract โดยอัตโนมัติ

---

## 1. บัญชีเอกสารและสถานะการประมวลผล (Document & OCR Status)

| Source ID | ผู้แต่ง / ผู้รับผิดชอบ | ปีพิมพ์ | ชื่อเรื่อง / เอกสาร | ประเภท | ภาษา | อักษร (Script) | แหล่งสืบค้น / Source URL | สถานะข้อความ & OCR Code | บทและหัวข้อที่จับคู่ |
|:---|:---|:---:|:---|:---:|:---:|:---:|:---|:---|:---|
| `S-1978-aichi-01` | Aichi | 1978 | 1978-aichi-pref-owari-dashi | Paper | EN | Latin | - | LOCAL_PDF: UNEXTRACTED | - |
| `S-1983-gifu-01` | Gifu | 1983 | 1983-gifu-otani-houraisha | Paper | EN | Latin | - | LOCAL_PDF: UNEXTRACTED | - |
| `S-1984-tomiyama-01` | Tomiyama | 1984 | 1984-tomiyama-dashi-kozo | Paper | EN | Latin | - | LOCAL_PDF: UNEXTRACTED | - |
| `S-1987-tokoname-01` | Tokoname | 1987 | 1987-tokoname-city-minsoku | Paper | EN | Latin | - | LOCAL_PDF: UNEXTRACTED | - |
| `S-1999-aoi-01` | Aoi | 1999 | 1999-aoi-tomiyama-danbako | Paper | EN | Latin | - | LOCAL_PDF: UNEXTRACTED | - |
| `S-2020-aichi-01` | Aichi | 2020 | 2020-aichi-dashi-gandai-kadai | Paper | EN | Latin | - | LOCAL_PDF: UNEXTRACTED | - |

---

## 2. คู่มือพารามิเตอร์ OCR (Language & Script Routing Table)

| ภาษา / อักษร | Tesseract Flag `-l` | โมเดลในระบบ (`.agent/tessdata/`) | คำสั่งประมวลผลตัวอย่าง |
|:---|:---:|:---:|:---|
| ไทย (Thai) | `-l tha` | `tha.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l tha` |
| สันสกฤต / เทวนาครี | `-l san+hin` | `san.traineddata`, `hin.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l san+hin` |
| พม่า (Burmese) | `-l mya` | `mya.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l mya` |
| สิงหล (Sinhala) | `-l sin` | `sin.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l sin` |
| ทิเบต (Tibetan) | `-l bod` | `bod.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l bod` |
| เยอรมัน (German) | `-l deu` | `deu.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l deu` |
| ฝรั่งเศส (French) | `-l fra` | `fra.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l fra` |
| ดัตช์ (Dutch) | `-l nld` | `nld.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l nld` |
| ญี่ปุ่น (Japanese) | `-l jpn` | `jpn.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l jpn` |
| อังกฤษ / ละติน | `-l eng` | `eng.traineddata` | `python .agent/scripts/pdf_extractor.py doc.pdf --ocr -l eng` |
