# มาตรฐานสากลสำหรับงานเอกสารจดหมายเหตุมืออาชีพ (Professional Archival HTR & Metadata Standard)

> **กลุ่มผู้ใช้งานเป้าหมาย:** บรรณารักษ์ หอจดหมายเหตุ พิพิธภัณฑ์ นักวิจัยประวัติศาสตร์/มานุษยวิทยา และนักศึกษาบัณฑิตศึกษาที่ต้องผลิตชุดข้อมูลมาตรฐานสากล
> **สถานะเทคโนโลยีในระบบ:** `🌐 เครื่องมือเปิดสากล` (`FADGI`, `ISO 19264`, `IIIF`, `METS/ALTO`, `PAGE-XML`, `TEI P5`, `SegmOnto`, `Kraken 7.x / eScriptorium`) | `✅ ใช้ได้วันนี้ในเหมรังษี` (จัดการคอลัมน์บรรณวิภัช, ถ่ายภาพสตรีม IIIF CrossAsia/EFEO, ซูม Deep Zoom OSD, ถอดความ-ปริวรรต) | `🚧 แผนอนาคต` (Export เป็น PAGE-XML / ALTO / TEI โดยตรงจาก GT Studio ใน [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md))

---

## 1. กรอบงานจดหมายเหตุ 4 ชั้น: ต่างจาก OCR ทั่วไปอย่างไร?

เอกสารจดหมายเหตุ (ลายมือเขียนจดหมายเหตุ พงศาวดาร ใบบอก สมุดบันทึก หนังสือเก่ากระดาษกรอบ หรือเอกสารราชการยุคพิมพ์ดีดกึ่งลายมือ) มีอายุหลายสิบถึงหลายร้อยปี หลักการสำคัญของหอจดหมายเหตุมืออาชีพไม่ใช่แค่ "ถอดคำออกมาให้เร็วที่สุด" แต่คือการสร้าง **มรดกดิจิทัลที่ตรวจสอบย้อนกลับถึงพิกัดภาพได้ในอีก 50 ปีข้างหน้า** ภายใต้กรอบ 4 ชั้น:

1. **Image Preservation Layer:** ถ่ายภาพ/สแกนไม่บิดเบือน ไม่ครอบตัดเกินจริง และเก็บสำเนาแม่บทไร้อัลกอริทึมบีบอัดทำลายภาพ (**FADGI / ISO 19264**)
2. **Interoperable Delivery Layer:** เสิร์ฟภาพความละเอียดมหาศาลโดยไม่ต้องดาวน์โหลดไฟล์ต้นฉบับทั้งก้อนผ่าน **IIIF API**
3. **Standardized Structural & Textual Encoding Layer:** เก็บพิกัดกรอบ รอยเส้นบรรทัดฐาน (`Baseline`) ลำดับการอ่าน และคำถอดความลงในมาตรฐาน XML เปิด (**PAGE-XML**, **METS/ALTO**, **TEI P5**) ด้วยคำศัพท์โครงร่างกลาง (**SegmOnto**)
4. **Scientific Quality & Ethics Governance Layer:** วัดความเห็นพ้องระหว่างผู้เชี่ยวชาญ (**IAA**) แยกข้อความดิบจากข้อความชำระ และคุ้มครองสิทธิส่วนบุคคล/เอกสารจำกัดสิทธิ์ (**PDPA & Access Tiers**)

---

## 2. มาตรฐานการสแกนและถ่ายภาพเพื่อการอนุรักษ์ (`FADGI` & `ISO 19264-1`)

องค์กรระดับโลกอย่างหอสมุดรัฐสภาสหรัฐฯ (**FADGI — Federal Agencies Digital Guidelines Initiative**) และมาตรฐาน **ISO 19264-1** แบ่งคุณภาพภาพสแกนออกเป็น 4 ระดับดาว (`1-Star` ถึง `4-Star`) สำหรับงานจดหมายเหตุและการฝึก HTR เชิงวิชาการให้ยึดระดับ **3-Star ถึง 4-Star** เป็นเกณฑ์:

| ตัวชี้วัดคุณภาพภาพ | ระดับอนุรักษ์มาตรฐาน (`FADGI 3-Star`) | ระดับวิจัยชั้นสูง / เอกสารจิ๋ว (`FADGI 4-Star`) | สิ่งที่ห้ามทำโดยเด็ดขาดในหอจดหมายเหตุ |
|---|---|---|---|
| **ความละเอียดแท้ (Uninterpolated PPI)** | **300–400 PPI** บนขนาดวัตถุจริง (Scale 1:1) | **400–600 PPI** (เหมาะกับใบลาน จารึก ลายเซ็น ตราประทับ) | ห้ามใช้ Software Upscale เพื่อปั่นเลข DPI หลอก! |
| **รูปแบบไฟล์ต้นฉบับ (Preservation Master)** | **Uncompressed TIFF** (`8-bit` หรือ `16-bit` per channel, `sRGB`/`AdobeRGB`/`Gray Gamma 2.2`) | **16-bit Uncompressed TIFF** + ค่าแฮช **SHA-256** กำกับทุกไฟล์ | ห้ามเก็บเฉพาะ JPEG คุณภาพต่ำเป็นไฟล์หลักเพียงไฟล์เดียว |
| **ไฟล์เผยแพร่ / ใช้ฝึก HTR (Access / Working)** | **JPEG 2000 / WebP / High-Q JPEG ($\ge 92$)** หรือแปลงเป็นไทล์ **IIIF / PTIF** | ควรสกัดจาก TIFF ต้นฉบับใหม่ทุกครั้งเมื่อฝึกโมเดลที่เน้นรอยเส้นตื้น | ห้ามปรับ Sharpen / Binarize (ขาว-ดำแข็ง) ทับไฟล์ Master! |
| **ความแม่นยำสีและความสม่ำเสมอแสง** | $\Delta E_{2000} \le 5.0$ (มีแถบสี **ColorChecker / GoldenThread** วางข้างวัตถุ) | $\Delta E_{2000} \le 3.0$, ความสว่างขอบต่อกลางภาพเพี้ยน $\le 5\%$ | ห้ามเปิด Auto Contrast / Auto White Balance ต่างกันระหว่างหน้า |
| **ความบิดเบี้ยวเชิงเรขาคณิต & ขอบเผื่อ** | คงขอบวัตถุรอบด้าน $\ge 3\text{–}5\%$ เพื่อให้เห็นขอบกระดาษ/ขอบใบลาน | ถ่ายระนาบขนาน + ใช้กระจกทับไร้แสงสะท้อนหรือแท่นจับมุมเอียง V-cradle | ห้ามตัดกรอบขอบแผ่นกระดาษออก (Crop Tight) จนไม่เห็นรอยฉีก/เลขหน้าเดิม |

---

## 3. มาตรฐาน IIIF และสามสกุล XML ของโลกจดหมายเหตุ (`IIIF`, `PAGE-XML`, `METS/ALTO`, `TEI P5`)

เมื่อมีภาพมาตรฐานแล้ว ข้อมูลคำถอดความและกรอบพิกัดจะต้องถูกแลกเปลี่ยนข้ามโปรแกรม (เช่น ระหว่าง **eScriptorium**, **Kraken**, **Transkribus** และโครงการใน **เหมรังษี**) ได้โดยไม่ติดกรอบซอฟต์แวร์เจ้าใดเจ้าหนึ่ง

### 3.1 IIIF (`Image API v3` & `Presentation API v3`)
- **หน้าที่:** แยกการจัดเก็บไฟล์ยักษ์ไว้บนเซิร์ฟเวอร์ แล้วส่งออก URL มาตรฐานให้ Viewer โหลดเฉพาะชิ้นส่วนที่ซูมดู (`tile`) ผ่านรูปแบบ `{scheme}://{server}{/prefix}/{identifier}/{region}/{size}/{rotation}/{quality}.{format}`
- **การใช้งานร่วมกับเหมรังษีวันนี้ (`✅`):** โปรแกรมเหมรังษีรันเซิร์ฟเวอร์ IIIF ท้องถิ่นภายในตัวสำหรับการแสดงผลใน `MainViewerOSD` และสามารถเปิดอ่านคัมภีร์กว่า **21,236 รายการ** จากคลัง **CrossAsia** ผ่านโมดูล `Stream Mode` ด้วยโปรโตคอล IIIF ได้โดยตรง

### 3.2 ตารางเปรียบเทียบ `PAGE-XML 2019-07-15` vs `METS/ALTO v4` vs `TEI P5`

| มิติเปรียบเทียบ | `PAGE-XML (2019-07-15)` | `METS / ALTO v4` | `TEI P5 (Text Encoding Initiative)` |
|---|---|---|---|
| **บทบาทหลัก** | มาตรฐานแม่บทระหว่าง **Layout Analysis & HTR** | มาตรฐานการส่งมอบสู่ **Digital Library / Full-Text Search** | มาตรฐาน **อักขรวิธานและนิรุกติศาสตร์ระดับวิชาการ (Critical Edition)** |
| **ความละเอียดพิกัด** | โพลีกอนโซน (`TextRegion`), โพลีกอนบรรทัด (`Coords`), และ **เส้นบรรทัดฐาน (`Baseline`)** | กรอบสี่เหลี่ยมระดับย่อหน้า บรรทัด (`TextLine`) และ **รายคำ (`<String CONTENT="..."/>`)** พร้อมคะแนนความมั่นใจ (`WC`) | เชื่อม `<surface>` / `<zone>` ผ่าน `<facsimile>` ได้ แต่มุ่งอธิบายโครงสร้างภาษาศาสตร์มากกว่าพิกัด |
| **รองรับความหมายเชิงวิชาการ** | เก็บแท็ก `custom="structure {type:...}"` ตามอนุกรมวิธาน `SegmOnto` | เก็บ `<NamedEntity>`, ประเภทบล็อก `TAGREFS`, ภาษา | แยก `<abbr>`/`<expan>` (คำย่อ), `<del>`/`<add>` (รอยขูดลบ-แทรก), `<gap reason="damage"/>`, `<supplied>` |
| **ซอฟต์แวร์หลักที่รองรับ** | **Kraken 7.x**, **party**, **eScriptorium**, **Transkribus**, `dfine_kraken` | eScriptorium, Kraken (`pangoline`), ABBYY, Library of Congress / Europeana | แพลตฟอร์มมนุษยศาสตร์ดิจิทัล, XML Databases (`eXist-db`), LaTeX/Web Editions |

ตัวอย่างโครงสร้าง **`PAGE-XML 2019-07-15`** ที่ถูกต้องสมบูรณ์ (รองรับทั้ง **Kraken 7.x / eScriptorium** และใช้ออกแบบสคีมาของโครงการ):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<PcGts xmlns="http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15"
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:schemaLocation="http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15 http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15/pagecontent.xsd">
  <Metadata>
    <Creator>Hemrangsri Archival Lab</Creator>
    <Created>2026-11-25T10:00:00Z</Created>
    <LastChange>2026-11-25T10:00:00Z</LastChange>
  </Metadata>
  <Page imageFilename="sample_archival_01.jpg" imageWidth="2400" imageHeight="1600">
    <ReadingOrder>
      <OrderedGroup id="ro_1" caption="ลำดับการอ่านหลัก">
        <RegionRefIndexed index="0" regionRef="r_main"/>
        <RegionRefIndexed index="1" regionRef="r_margin"/>
      </OrderedGroup>
    </ReadingOrder>
    <TextRegion id="r_main" custom="structure {type:MainZone;}">
      <Coords points="120,140 2200,140 2200,1320 120,1320"/>
      <TextLine id="l_01" custom="structure {type:DefaultLine;}">
        <Coords points="150,200 2100,200 2100,295 150,295"/>
        <Baseline points="155,275 1100,278 2090,274"/>
        <TextEquiv>
          <Unicode>ศุภมัสดุ พระพุทธศักราช ๒๔๕๐ วันพฤหัสบดี เดือนอ้าย</Unicode>
        </TextEquiv>
      </TextLine>
    </TextRegion>
    <TextRegion id="r_margin" custom="structure {type:MarginTextZone;}">
      <Coords points="40,180 110,180 110,600 40,600"/>
      <TextLine id="l_m1" custom="structure {type:DefaultLine;}">
        <Coords points="45,210 105,210 105,360 45,360"/>
        <Baseline points="55,340 100,340"/>
        <TextEquiv>
          <Unicode>หมายเหตุฉบับคัด</Unicode>
        </TextEquiv>
      </TextLine>
    </TextRegion>
  </Page>
</PcGts>
```

> [!TIP]
> **ทำไม `Baseline` จึงสำคัญกว่ากรอบสี่เหลี่ยม `Bounding Box`?** ในลายมือเขียนจดหมายเหตุและใบลาน สระบน-วรรณยุกต์ของบรรทัดล่างมักพุ่งชนหางพยัญชนะหรือเชิงล่างของบรรทัดบน การใช้กล่องสี่เหลี่ยม (`rect`) จะตัดทับกันเละ แต่เส้น **Baseline** ลากเลื้อยไปตามท้องตัวอักษรแต่ละบรรทัดแล้วปล่อยให้อัลกอริทึม (เช่น `BLLA Seam` หรือ `dpSeam` ใน `CloudAuto`) คำนวณโพลีกอนอ้อมหางอักษรให้เองโดยอัตโนมัติ

---

## 4. อนุกรมวิธานโครงร่าง `SegmOnto` (Controlled Vocabulary Rules)

ปัญหาใหญ่ที่สุดเมื่อหลายมหาวิทยาลัยทำ Ground Truth ด้วยตัวเองคือ **"ตั้งชื่อประเภทกรอบตามใจฉัน"** (เช่น ทีม ก เรียก `MarginNote`, ทีม ข เรียก `Marginalia`, ทีม ค เรียก `MarginalLine`) ส่งผลให้เมื่อนำข้อมูลมารวมกันฝึกโมเดล Detector (เช่น `dfine_kraken` ที่มี `37` คลาสมาตรฐาน `SegmOnto`) โปรแกรมจะมองว่าเป็นคนละคลาสหรือตัดทิ้งกลางคัน!

โครงการนี้จึงยึด **SegmOnto Controlled Vocabulary** อย่างเคร่งครัด ([02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md](02_KHOM_GROUND_TRUTH_PREPARATION_STANDARD.md) และ [04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md](04_HEMRANGSRI_GT_STUDIO_ARCHITECTURE_PLAN.md)):

| ระดับชั้น (`Level`) | แท็กมาตรฐาน `SegmOnto` ที่อนุญาต | ความหมายและการใช้งานในเอกสารจดหมายเหตุ/โบราณ | คำเตือนแท็กที่ **ห้ามใช้** |
|---|---|---|---|
| **Region (`Zone`)** | `MainZone` | พื้นที่เนื้อหาหลักของหน้าเอกสาร / หน้าใบลาน | ❌ อย่าใช้ `Body`, `Content`, `Text_Block` ปะปนโดยไม่มี mapping |
| **Region (`Zone`)** | `MarginTextZone` | หมายเหตุริมขอบ ข้อความแทรกนอกกรอบหลัก หรือเลขกำกับริมสมุดไทย | ❌ อย่าตั้งชื่อบรรทัดเป็น `MarginalLine`! (ไม่มีในสเปก SegmOnto) |
| **Region (`Zone`)** | `NumberingZone` | เลขหน้า เลขลาน หรืออักขระอังกา (`ก`, `กา`, `กิ`...) | ❌ อย่าปะปนเลขหน้าเข้ากับ `MainZone` มิฉะนั้นลำดับการอ่านเพี้ยน |
| **Region (`Zone`)** | `RunningTitleZone` / `TitlePageZone` | หัวเรื่องประจำหน้าบน-ล่าง / หน้าปกคัมภีร์หรือชื่อเรื่องใหญ่ | — |
| **Region (`Zone`)** | `GraphicZone` / `StampZone` | ภาพวาดประกอบ สมุดภาพ ไตรภูมิ / **ตราประทับ ตรายาง ลายเซ็นราชการ** | ❌ อย่าปล่อยตราประทับไว้ใน `MainZone` (โมเดล OCR จะอ่านเส้นขอบตราเป็นอักษรขยะ) |
| **Region (`Zone`)** | `DamageZone` (`DamageZone:hole`, `DamageZone:tear`, `DamageZone:stain`) | **รูร้อยสายสนองใบลาน**, รอยมอดกัด, รอยขาด, คราบเชื้อรา/น้ำหมึกเลอะ | ❌ ห้ามตั้ง Region ใหม่ชื่อ `HoleZone` เอง ต้องใช้ **`DamageZone:hole`** (หรือ `#hole`) |
| **Line (`TextLine`)** | `DefaultLine` | บรรทัดข้อความมาตรฐาน (ใช้กับข้อความทั้งใน `MainZone` และ `MarginTextZone`!) | — |
| **Line (`TextLine`)** | `HeadingLine` | บรรทัดหัวข้อบท หัวข้อตอน หรือชื่อวรรค/คาถา | — |
| **Line (`TextLine`)** | `InterlinearLine` | บรรทัดเขียนแทรกระหว่างบรรทัดหลัก (นิสัย นิสัยแปลศัพท์ หรือคำแก้แทรก) | ❌ อย่าปนกับ `DefaultLine` หากต้องแยกข้อความเดิมกับคำแปลแทรก |
| **Line (`TextLine`)** | `DropCapitalLine` | อักษรนำขนาดใหญ่ข้ามหลายบรรทัด (หรือหัวข้อยกหน้า) | — |

---

## 5. เปรียบเทียบระบบนิเวศเครื่องมือ HTR ระดับมืออาชีพ (`Kraken 7.x / eScriptorium` vs `Transkribus` vs `เหมรังษี`)

| มิติเปรียบเทียบ | `eScriptorium + Kraken 7.0–7.2` (`🌐`) | `Transkribus` (`🌐 เชิงพาณิชย์/เครดิต`) | `Hemrangsri (เหมรังษี) วันนี้` (`✅`) |
|---|---|---|---|
| **สิทธิ์การใช้งาน & ความเป็นส่วนตัว** | **Open-Source 100%** (รัน Local Server / Docker ในองค์กร ไม่มีค่าเครดิต) | Freemium (รุ่นประมวลผล AI บน Cloud คิดเครดิตตามจำนวนหน้า) | **Desktop App 100% Local SQLite (`.hemr`)** ทำงานออฟไลน์ปลอดภัย |
| **สถาปัตยกรรม Segmentation ล่าสุด** | **Kraken 7.2 BLLA compound loss** + **`dfine_kraken`** (`37` คลาส `SegmOnto`) + **GPU Sato filter (เร็วขึ้น ~10×)** | P2PaLA & proprietary layout models | **Bannwiphat + CloudAuto** (`Binarization-free Energy + DP Seam Carving`) ตัดขอบใบลาน/สมุดไทยและแยกบรรทัดโค้ง |
| **สถาปัตยกรรม Recognizer ล่าสุด** | **Kraken 7.1 (`PP-OCRv6`)** (ประเมิน 42 ภาษา 108k บรรทัด) + **`party`** (`Swin + Tiny Llama octet`) + `safetensors` | PyLaia, HTR+, TrOCR (รันบนเซิร์ฟเวอร์ผู้ให้บริการ) | **Intranetr & CloudIntra Command Center** (Template Matching / HOG+DTW สำหรับฟาร์มอักขระ) *(AI HTR ฝึกโมเดลอยู่ในแผน `🚧 GT Studio`)* |
| **ความสามารถเฉพาะทางที่โดดเด่น** | วงจร Ground Truth PAGE-XML/ALTO ครบจบ, มี `pangoline` สร้างชุดข้อมูลสังเคราะห์ Vector PDF+ALTO | ฐานโมเดลลายมือยุโรป/ประวัติศาสตร์สำเร็จรูปจำนวนมากพร้อมใช้ทันที | **ถอดความ–ปริวรรต Brahmic Hub**, ระบบนับหน้า **อังกา/หน้าต้น-หน้าปลายสมุดไทย**, **CloudRTI** (ส่องรอยจารึก 3D Virtual Light), **Plan & Present Studio** |
| **จุดเชื่อมต่อร่วมกันแนะนำ** | ส่งออกจาก eScriptorium เป็น `PAGE-XML` / `.txt` | ส่งออกเป็น `PAGE-XML` / `DOCX` / `TXT` | ใช้อ่านวิเคราะห์ภาพด้วย `CloudRTI` + จัดหมวดลานใน `Bannwiphat` + ปริวรรตเทียบและจัดพิมพ์ใน `Transliteration` / `Texts Corpus` |

> [!NOTE]
> **บทเรียนเชิงประจักษ์การใช้ `Transkribus` แบบวนซ้ำในคลังอักษรหายาก ([Meelen & Griffiths, 2025](research-library/papers/21_collaborative_htr_johd2025/article.th.md)):**
> 1. **Iterative Layout + Buffer Approach:** เริ่มจากโมเดลตั้งต้น (`Tibetan Pecha ID: 54306`) แล้วตรวจแก้ขยายเป็น `900 → 7,212 → 15,006` หน้า (`Tibetan Manuscript 3: 229409`) พร้อมลากเส้นฐาน `Baseline` เผื่อเกินขอบตัวอักษร (`Buffer Approach`) เพื่อลดปัญหาอักขระหัว–ท้ายบรรทัดตกหล่น
> 2. **Iterative HTR:** การขยายข้อมูลจาก `490` หน้า (`PaganTibet Ume 1`, `6.99% CER`) เป็น `900` หน้า (`PaganTibet Ume 2`, `5.56% CER`) ชนะโมเดลภายนอกบนหน้าที่ไม่เคยเห็นอย่างสม่ำเสมอ
> 3. **ข้อจำกัดด้านการย้ายระบบ (Portability):** `Transkribus` ไม่อนุญาตให้ดาวน์โหลดไฟล์น้ำหนักโมเดลออกมาใช้งานนอกแพลตฟอร์ม จึงต้องสำรองซอร์สโค้ดและ Ground Truth แบบ Open-Access (เช่น BDRC/BUDA + Zenodo) เพื่อรองรับการย้ายสู่ `Kraken` หรือ `eScriptorium` ในอนาคต

> [!NOTE]
> **บทเรียนเชิงประจักษ์จากการทดสอบเปรียบเทียบ `eScriptorium+Kraken` vs `Transkribus` vs `YOLO+TrOCR` ([KBLab, 2025](research-library/docs/22_kblab_parchment_to_pixel/article.th.md)):**
> 1. **เลือกมาตรฐานถอดความให้ตรงรุ่นโมเดล (`Semi-Diplomatic` vs `Graphematic NFD`):** ในชุดทดลองละตินยุคกลาง โมเดล `TRIDIS` (`~560k` บรรทัด) ถอดคำย่อบางส่วนพร้อมใส่ `:`/`/` ขณะที่ `CATMuS Medieval` (`~160k` บรรทัด) ใช้มาตรฐาน **Graphematic NFD** คงอักขระย่อและตัวประสม (`xpi`, `ꝙ`, `ꝰ`, `ẽ`) โดยไม่ขยายคำ (แต่ยังไวต่อสระทับซ้อนเช่น `o` vs `i`) ส่วน `Transkribus` (`Titan I bis` / `Medieval_Scripts_M2.4`) มักขยายคำย่อไม่สม่ำเสมอและแทรกอักขระแปลก (`<`, `|`)
> 2. **วิกฤตการแบ่งโครงร่าง 2 คอลัมน์ (`Reading Order Collapse`):** โมเดล Segmenter ค่าเริ่มต้นของทั้ง `Kraken` และ `Transkribus` มักรวบหน้าเอกสาร 2 คอลัมน์เป็น Region เดียว ทำให้เส้นบรรทัดถูกเชื่อมข้ามคอลัมน์จากซ้ายไปขวา; โมเดล `BigLAM YOLO` (จำแนกเลย์เอาต์ 18 คลาส) แยกคอลัมน์หลักและหมายเหตุขอบหน้าได้แม่นยำกว่า
> 3. **จุดสมดุลการครอปบรรทัดกับอาการหลอนของ TrOCR:** กรอบ Region/Baseline ที่แคบเกินไปทำให้คำต้นบรรทัด (`Prologus`, `Incipit`) ขาดหาย; การซ้อนมาสก์รูปหลายเหลี่ยมด้วย `yolov9-lines-within-regions-1` ช่วยกันเส้นบรรทัดข้างเคียงและลดอาการ TrOCR หลอนข้อความ (`sed` → `videlicet`) แต่ต้องระวังการตัดปลายตัวอักษรขอบ (`vocem` → `yocem`)

---

## 6. โปรโตคอล IAA (`Inter-Annotator Agreement`) และธรรมาภิบาลความคลุมเครือทางประวัติศาสตร์

"ความถูกต้องของ AI ไม่มีวันสูงเกินคุณภาพข้อตกลงของคนทำเฉลย (Gold Standard)" ในงานจดหมายเหตุที่มีลายมือหวัด คำย่อโบราณ หรืออักษรเลือนราง ผู้เชี่ยวชาญ 2 คนอาจอ่านคำเดียวกันไม่เหมือนกัน หากไม่ทำ **IAA (Inter-Annotator Agreement)** ก่อน ชุดข้อมูลฝึกสอนจะเต็มไปด้วยความขัดแย้งที่ทำให้โมเดลสับสน:

1. **ขั้นตอน Dual-Blind Calibration (ก่อนลุยผลิต Gold Set เต็มโครงการ):**
   - สุ่มเลือกหน้าเอกสารที่เป็นตัวแทนของคอลเลกชัน **10%** (อย่างน้อย `15–20` หน้า หรือ `250–300` บรรทัด)
   - ให้ผู้เชี่ยวชาญ **2 คน (Annotator A และ B)** วาดโซน/บรรทัดและถอดความแยกกัน **โดยไม่เห็นงานของอีกฝ่าย**
2. **วัดค่าความสอดคล้อง 2 ระดับ:**
   - **ระดับโครงร่าง (`SegmOnto Zone/Line`):** วัดด้วย **Cohen's Kappa ($\kappa$)** หรือ **IoU Agreement** เกณฑ์ผ่านควรได้ $\kappa \ge 0.85$
   - **ระดับข้อความ (`Transcription Consistency`):** นำผลของ A เป็นอ้างอิงเทียบ B คำนวณค่า **Cross-Annotator CER** เกณฑ์มาตรฐานวิจัยควรได้ **$\text{CER}_{\text{A vs B}} \le 1.0\text{–}2.0\%$**
3. **การจัดประชุมตัดสินมาตรฐาน (`Adjudication Log`):** บันทึกข้อตกลงเป็น "คู่มืออักขรวิธีประจำโครงการ (Transcription Guidelines)" เช่น:
   - จะถอดคำว่า *"พะญา"* หรือแก้เป็น *"พระยา"*? $\longrightarrow$ **กฎหลักสำหรับ OCR/HTR:** ชั้น **Diplomatic Transcription** ต้องเขียนตรงตามตัวอักษรที่เห็นบนภาพ (*"พะญา"*) เสมอ ห้ามปรับสะกดสมัยใหม่เด็ดขาด! ส่วนรูปสมัยใหม่ (*"พระยา"*) ให้แยกเก็บในฟิลด์ `currentOrthography` หรือ TEI `<reg>`
   - เครื่องหมายที่ไม่สามารถอ่านได้เนื่องจากรอยขาด/มอดกัด ให้บันทึกตามกติกาเดียว (เช่น แทนด้วยแท็กชัดเจนหรือข้ามโซน `DamageZone:hole`) ไม่ให้คนหนึ่งเดาเติมคำเองแต่อีกคนเว้นว่าง
4. **Data Split Protection (`Leakage Prevention`):** ในการแบ่งข้อมูล Train / Validation / Test สำหรับจดหมายเหตุ **ห้ามสุ่มแบ่งแบบบรรทัดต่อบรรทัดภายในเล่มเดียวกันแบบไร้การควบคุม** หากเป็นสมุดลายมืออาลักษณ์คนเดียวที่ต้องการวัดความสามารถข้ามเอกสาร ต้องแบ่งที่ระดับ **หน้า (Page-level)** หรือดีที่สุดคือระดับ **ฉบับ/ผู้เขียน (Manuscript/Scribe-level Split)** (ตามบทเรียนของ `Sansar OCR 2B` ที่กันข้อมูลระดับเล่มและตรวจ `16-char n-gram` ข้ามชุดทดสอบ)
5. **กรณีศึกษาเวิร์กโฟลว์ตรวจทาน 3 ชั้น & กับดัก Unicode ใน IAA ([Meelen & Griffiths, 2025](research-library/papers/21_collaborative_htr_johd2025/article.th.md)):**
   - **Triple-Check Review:** ในคลังที่ซับซ้อน (178,263 บรรทัด) การตรวจทานชั้นที่ 3 โดยทีมวิจัยเฉพาะทางตรวจพบข้อผิดพลาดด้าน **การแอบขยายคำย่อหรือปรับสะกดให้ทันสมัยโดยไม่แจ้ง** ซึ่งหลุดรอดจากหัวหน้าทีมผู้เชี่ยวชาญได้ถึง **10–15%**
   - **ข้อควรระวังของ IAA (`Cohen's Kappa = 0.66`):** จากการทดสอบ 20 หน้าผูก (118 บรรทัด) พบว่าความแตกต่างระหว่างผู้ถอดความจำนวนมากเกิดจาก **การเรนเดอร์ Unicode สระซ้อนต่างกันระหว่าง macOS กับ Windows** ไม่ใช่ความผิดพลาดในการอ่านตัวอักษร จึงควรใช้มาตรฐาน Unicode เดียวกันและตรวจทาน 3 ชั้นควบคู่กัน
   - **ห้ามใช้ LLM Post-Correction กับ Diplomatic Transcription:** สำหรับต้นฉบับที่มีตัวย่อโบราณและรูปสะกดเฉพาะ การให้ LLM แก้คำอัตโนมัติจะทำลายความซื่อตรงต่อต้นฉบับ จึงควรแก้ไขสัญลักษณ์ Unicode ที่สับสนบ่อยด้วยสคริปต์แทนที่แบบกำหนดกฎชัดเจนแทน

---

## 7. จริยธรรมข้อมูล การจัดระดับสิทธิ์ และ PDPA สำหรับคอลเลกชันจดหมายเหตุ

แม้เอกสารจดหมายเหตุจะเก่าแก่ แต่หลายแฟ้มในหอจดหมายเหตุ (เช่น เอกสารคริสต์ศตวรรษที่ 20, ทะเบียนราษฎร์ช่วง 50–80 ปีที่ผ่านมา, โฉนดที่ดิน, เอกสารศาล/โรงพยาบาล) ยังเชื่อมโยงถึงบุคคลที่มีชีวิตอยู่หรือกระทบสิทธิชุมชน/ภูมิปัญญาท้องถิ่น จึงควรจำแนกข้อมูลเป็น **3 ระดับสิทธิ์** ก่อนดำเนินการ:

| ระดับการเข้าถึง | ตัวอย่างเอกสาร | สิทธิ์การใช้โมเดล Cloud / สาธารณะ | รูปแบบการเก็บและการเผยแพร่ GT |
|---|---|---|---|
| **Tier 1: Public Open Heritage** | คัมภีร์ใบลานโบราณ สมุดไทย ศิลาจารึก เอกสารราชการหมดอายุคุ้มครอง/สาธารณสมบัติ | อนุญาตให้ประมวลผลได้ทั้ง Local และ Cloud (ภายใต้สัญญาอนุญาตคลังต้นทาง) | เผยแพร่ได้ทั้งภาพและ XML ภายใต้ `CC BY / CC BY-NC` พร้อมอ้างอิงคลังแม่ |
| **Tier 2: Restricted Research Archive** | จดหมายเหตุส่วนบุคคลในครอบครัว เอกสารราชการอายุไม่เกินเกณฑ์เปิดเผย เอกสารที่มีข้อมูลบุคคลมีชีวิต | **ห้ามอัปโหลดขึ้น Cloud สาธารณะหรือ API ที่เก็บข้อมูลฝึกโมเดลต่อ!** ใช้ Offline Local Engine เท่านั้น | เก็บเฉพาะในเครือข่ายปิดขององค์กร แยกไฟล์ภาพต้นฉบับออกจากเมทาดาทาผู้ร้องขอ |
| **Tier 3: Redacted / Synthetic Teaching Set** | ชุดแบบฝึกหัดสำหรับนิสิตในชั้นเรียน หรือการสาธิตระบบภายนอก | **ปิดทึบข้อมูลระบุตัวตน (`Redaction Box`)** หรือสร้างภาพจำลองสังเคราะห์แทนของจริง | ต้องใช้ข้อมูลที่ไม่ละเมิดลิขสิทธิ์และปลอด PDPA 100% (เช่นชุดตัวอย่างใน [labs/README.md](labs/README.md)) |
