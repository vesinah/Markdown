# บัญชีควบคุมความคืบหน้าการยกร่างรายสปรินต์ (Drafting Progress Ledger)
## โครงการ: `2026-11-26_ศาลหลวงอิเสะ`

- **มาตรฐานการยกร่าง:** Dossier-Driven Only (ใช้เฉพาะ Dossiers ที่ผ่าน Gate 3 แล้ว 100%)
- **สูตรนับคำมาตรฐาน:** อักขระไม่รวมช่องว่าง ÷ 5.0 (ตรวจสอบด้วย `count_words.py`)
- **เกณฑ์ผ่าน Gate 4:** ผ่าน `claim_entailment_verifier.py` (ACCEPT, ปลอด Quote Drift) และ `pipeline_guard.py --gate 4` ทุกไฟล์
- **สถานะรวมล่าสุด:** **Wave 4A–4D (บทที่ 1–11) ครบ 50 / 50 สปรินต์ + Wave V1 สมบูรณ์ (Ch.1/10: 10/10 PNG) + Wave V2 คืบหน้า (Ch.11: 5/10 PNG) + Waves S1–S3 ขยายแผนผัง SVG สมบูรณ์ 100% (33 / 33 แผนผัง บทละ 3 แผนผัง)** — ฉบับสมบูรณ์ใน `final/` รวม **`144,001.0` คำ** (`720,005` อักขระไม่รวมช่องว่าง) + **`613` เชิงอรรถ** + **68 ภาพประกอบ (`33 SVG` + `35 PNG`; เหลือ `75 PNG` ในแผน Waves V2–V5 รอโควต้า `image-generator` รีเซ็ต ~21:55 น.)**

---

### สรุปความคืบหน้าราย Wave (Wave Progress Summary)

| Wave | ขอบเขตบท | เป้าหมายสปรินต์ | สปรินต์ที่เสร็จ | จำนวนคำจริง (ฉบับ `final/`) | ภาพ SVG | ภาพ PNG | สถานะ Gate 4–6 |
|:---:|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Wave 4A** | บทที่ 1–3 | 13 | 13 / 13 | **38,672.8 คำ** *(Ch.1–3 หลังขยาย SVG)* | 9 / 9 (`3/บท`) | 12 / 30 (`Ch.1: 10/10`, `Ch.2: 1/10`, `Ch.3: 1/10`) | `PASS (13/13)` |
| **Wave 4B** | บทที่ 4–6 | 14 | 14 / 14 | **39,758.2 คำ** *(Ch.4–6 หลังขยาย SVG)* | 9 / 9 (`3/บท`) | 5 / 30 (`Ch.4: 2/10`, `Ch.5: 1/10`, `Ch.6: 2/10`) | `PASS (14/14)` |
| **Wave 4C** | บทที่ 7–9 | 14 | 14 / 14 | **39,222.0 คำ** *(Ch.7–9 หลังขยาย SVG)* | 9 / 9 (`3/บท`) | 3 / 30 (`Ch.7: 1/10`, `Ch.8: 1/10`, `Ch.9: 1/10`) | `PASS (14/14)` |
| **Wave 4D** | บทที่ 10–11 | 9 | 9 / 9 | **26,348.0 คำ** *(Ch.10–11 หลังขยาย SVG)* | 6 / 6 (`3/บท`) | 15 / 20 (`Ch.10: 10/10`, `Ch.11: 5/10`) | `PASS (9/9)` |
| **รวม** | **บทที่ 1–11** | **50** | **50 / 50** | **ฉบับสมบูรณ์: 144,001.0 คำ** | **33 / 33 (ครบ 100%)** | **35 / 110** | **PASS Gate 4–6 ครบ 50/50 & 11/11 บท** |

---

### รายละเอียดรายสปรินต์: Wave 4A (บทที่ 1–3)

| ลำดับ | ไฟล์สปรินต์ | บท / หัวข้อ | อักขระ (ไม่รวมช่องว่าง) | จำนวนคำจริง | Grounding / Integrity | `pipeline_guard --gate 4` | ภาพประกอบที่แทรก |
|:---:|:---|:---|---:|---:|:---:|:---:|:---|
| 1 | `ch01_sec01.md` | บทที่ 1: บทนำ + 1.1 นิยาม "จิงงู" และ 125 ศาล | 15,261 | 3,052.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/01-ise-125-shrines-hierarchy.svg`, `assets/ch01-02-ujibashi-entrance-torii.png`, `assets/ch01-03-125-shrines-local-sessha.png` |
| 2 | `ch01_sec02.md` | บทที่ 1: 1.2 ไนกู–เกกู เกกูเซ็นไซ และ 14 เบ็ตสึงู | 15,381 | 3,076.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch01-04-geku-sensai-dawn-procession.png`, `assets/ch01-05-aramatsuri-no-miya-betsugu.png`, `assets/ch01-06-tonomiya-takihara-izawa.png`, `assets/01-naiku-geku-aerial-precinct.png` |
| 3 | `ch01_sec03.md` | บทที่ 1: 1.3 คลังศัพท์เฉพาะทาง 7 หมวด | 15,173 | 3,034.6 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch01-07-sacred-thresholds-temizuya.png`, `assets/ch01-08-kodenchi-sacred-empty-lot.png` |
| 4 | `ch01_sec04.md` | บทที่ 1: 1.4 สถานภาพการศึกษา + สรุปประจำบท | 14,354 | 2,870.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch01-09-ise-scholarship-reading-hall.png`, `assets/ch01-10-ujibashi-twilight-reverence.png` |
| **รวมบทที่ 1** | **4 สปรินต์** | **เป้าหมาย ~10,000 คำ** | **60,169** | **12,033.8** | **4/4 PASS** | **4/4 PASS** | **1 SVG + 10 PNG (ครบ 100%)** |
| 5 | `ch02_sec01.md` | บทที่ 2: บทนำ + 2.1 เทววิทยาอามาเตราซุ–โทโยอูเกะ | 14,327 | 2,865.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 6 | `ch02_sec02.md` | บทที่ 2: 2.2 การจาริกยามาโตฮิเมะและโมโตะอิเสะ | 14,100 | 2,820.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/02-yamatohime-itinerary-cosmology.svg` |
| 7 | `ch02_sec03.md` | บทที่ 2: 2.3 อัญเชิญโทโยอูเกะและทวิศูนย์กลาง | 18,086 | 3,617.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/02-amaterasu-yamatohime-isuzu-origin.png` |
| 8 | `ch02_sec04.md` | บทที่ 2: 2.4 โบราณคดี–10 สำนักคิด + สรุปประจำบท | 14,309 | 2,861.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| **รวมบทที่ 2** | **4 สปรินต์** | **เป้าหมาย ~10,000 คำ** | **60,822** | **12,164.4** | **4/4 PASS** | **4/4 PASS** | **1 SVG + 1 PNG** |
| 9 | `ch03_sec01.md` | บทที่ 3: บทนำ + 3.1 ภูมิศาสตร์ อุทกวิทยา กฎหมาย | 14,336 | 2,867.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 10 | `ch03_sec02.md` | บทที่ 3: 3.2 ป่าคีวอิกิริน 200 ปี และ LYCS | 13,461 | 2,692.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/03-kyuikirin-zoning-ecology-5446ha.svg` |
| 11 | `ch03_sec03.md` | บทที่ 3: 3.3 พืชพื้นถิ่น ไบรโอไฟต์ หลังคาหญ้าคา | 13,672 | 2,734.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/04-isuzu-watershed-thatch-ecosystem.svg`, `assets/03-sacred-hinoki-forest-isuzu-river.png` |
| 12 | `ch03_sec04.md` | บทที่ 3: 3.4 สัตว์ป่า สัตว์น้ำ และอีโคโรด 30 ปี | 13,506 | 2,701.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 13 | `ch03_sec05.md` | บทที่ 3: 3.5 ภูมิทัศน์ชินโตะ + สรุปประจำบท | 14,094 | 2,818.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| **รวมบทที่ 3** | **5 สปรินต์** | **เป้าหมาย ~12,000 คำ** | **69,069** | **13,813.8** | **5/5 PASS** | **5/5 PASS** | **2 SVG + 1 PNG** |

---

### บัญชีตรวจสอบภาพประกอบ Wave 4A (`final/assets/`)

1. `01-ise-125-shrines-hierarchy.svg` — 15,060 bytes (แทรกใน `ch01_sec01.md`)
2. `01-naiku-geku-aerial-precinct.png` — 1,901,765 bytes (แทรกใน `ch01_sec02.md`)
3. `02-yamatohime-itinerary-cosmology.svg` — 18,477 bytes (แทรกใน `ch02_sec02.md`)
4. `02-amaterasu-yamatohime-isuzu-origin.png` — 2,083,414 bytes (แทรกใน `ch02_sec03.md`)
5. `03-kyuikirin-zoning-ecology-5446ha.svg` — 15,232 bytes (แทรกใน `ch03_sec02.md`)
6. `04-isuzu-watershed-thatch-ecosystem.svg` — 15,444 bytes (แทรกใน `ch03_sec03.md`)
7. `03-sacred-hinoki-forest-isuzu-river.png` — 2,339,029 bytes (แทรกใน `ch03_sec03.md`)

---

### รายละเอียดรายสปรินต์: Wave 4B (บทที่ 4–6)

| ลำดับ | ไฟล์สปรินต์ | บท / หัวข้อ | อักขระ (ไม่รวมช่องว่าง) | จำนวนคำจริง | Grounding / Integrity | `pipeline_guard --gate 4` | ภาพประกอบที่แทรก |
|:---:|:---|:---|---:|---:|:---:|:---:|:---|
| 14 | `ch04_sec01.md` | บทที่ 4: บทนำ + 4.1 สัณฐานวิทยาและวิศวกรรม *ยุยอิตสึ ชินเม-ซึคุริ* | 14,291 | 2,858.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 15 | `ch04_sec02.md` | บทที่ 4: 4.2 เปรียบเทียบไนกู–เกกู และพัฒนาการ *จิงิ–คัตสึโองิ* | 14,325 | 2,865.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/05-shinmei-zukuri-naiku-vs-geku.svg` |
| 16 | `ch04_sec03.md` | บทที่ 4: 4.3 สะพานอุจิบาชิ วิศวกรรมไม้ และวงจร 60 ปี | 12,875 | 2,575.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/06-ujibashi-60yr-timber-sengu-cycle.svg`, `assets/04-naiku-shoden-four-fences-recon.png` |
| 17 | `ch04_sec04.md` | บทที่ 4: 4.4 กลไก *ชิกิเน็นเซ็งงู* และปฏิบัติการครั้งที่ 63 | 13,733 | 2,746.6 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 18 | `ch04_sec05.md` | บทที่ 4: 4.5 องค์กรช่าง *มิยาดาอิกุ* + สรุปประจำบท | 14,163 | 2,832.6 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/05-miyadaiku-joinery-sengu-craft.png` |
| **รวมบทที่ 4** | **5 สปรินต์** | **เป้าหมาย ~13,000 คำ** | **69,387** | **13,877.4** | **5/5 PASS** | **5/5 PASS** | **2 SVG + 2 PNG** |
| 19 | `ch05_sec01.md` | บทที่ 5: บทนำ + 5.1 *ยาตะ โนะ คางามิ* และ *ซันชุ โนะ จินงิ* | 14,190 | 2,838.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 20 | `ch05_sec02.md` | บทที่ 5: 5.2 ระบบ *องโชโซคุ ชินโป* 714 ชนิด 1,576 ชิ้น | 14,297 | 2,859.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/07-onshozoku-shinpo-714-classification.svg` |
| 21 | `ch05_sec03.md` | บทที่ 5: 5.3 ประณีตศิลป์ วินัยช่างไร้ชื่อ และ *โคอิชิมารุ* | 13,352 | 2,670.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/06-sacred-treasures-tachi-crafts.png` |
| 22 | `ch05_sec04.md` | บทที่ 5: 5.4 จัดการ *โคชินโป* 40 ปี–พิพิธภัณฑ์ + สรุปประจำบท | 14,384 | 2,876.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| **รวมบทที่ 5** | **4 สปรินต์** | **เป้าหมาย ~11,000 คำ** | **56,223** | **11,244.6** | **4/4 PASS** | **4/4 PASS** | **1 SVG + 1 PNG** |
| 23 | `ch06_sec01.md` | บทที่ 6: บทนำ + 6.1 *โอมิเคะ* และ *ฮิโกโตะ อาซายุ โอมิเคะไซ* | 14,277 | 2,855.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 24 | `ch06_sec02.md` | บทที่ 6: 6.2 โรงครัว *อิมิบิยาเด็น* และภาชนะ *คาวาราเกะ* | 13,055 | 2,611.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/07-geku-imibiyaden-mikeden-offering.png` |
| 25 | `ch06_sec03.md` | บทที่ 6: 6.3 นา *จิงงูชินเด็น* ปฐพีวิทยา และ *อิเสะฮิคาริ* | 14,107 | 2,821.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 26 | `ch06_sec04.md` | บทที่ 6: 6.4 เกลือ *มิชิโอะ* สวน *มิโซโนะ* และทะเลคุซากิ | 14,107 | 2,821.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/08-shinden-otaue-mishiohama-salt.png` |
| 27 | `ch06_sec05.md` | บทที่ 6: 6.5 *โกะเรียวจิ–มิคุริยะ–ฮาตาโดโนะ* + สรุปประจำบท | 14,250 | 2,850.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/08-shinsen-self-sufficiency-network.svg` |
| **รวมบทที่ 6** | **5 สปรินต์** | **เป้าหมาย ~13,000 คำ** | **69,796** | **13,959.2** | **5/5 PASS** | **5/5 PASS** | **1 SVG + 2 PNG** |

---

### บัญชีตรวจสอบภาพประกอบ Wave 4B (`final/assets/`)

8. `05-shinmei-zukuri-naiku-vs-geku.svg` — 17,378 bytes (แทรกใน `ch04_sec02.md`)
9. `06-ujibashi-60yr-timber-sengu-cycle.svg` — 16,103 bytes (แทรกใน `ch04_sec03.md`)
10. `04-naiku-shoden-four-fences-recon.png` — 2,242,207 bytes (แทรกใน `ch04_sec03.md`)
11. `05-miyadaiku-joinery-sengu-craft.png` — 1,807,167 bytes (แทรกใน `ch04_sec05.md`)
12. `07-onshozoku-shinpo-714-classification.svg` — 14,801 bytes (แทรกใน `ch05_sec02.md`)
13. `06-sacred-treasures-tachi-crafts.png` — 1,503,589 bytes (แทรกใน `ch05_sec03.md`)
14. `07-geku-imibiyaden-mikeden-offering.png` — 1,532,767 bytes (แทรกใน `ch06_sec02.md`)
15. `08-shinden-otaue-mishiohama-salt.png` — 1,804,884 bytes (แทรกใน `ch06_sec04.md`)
16. `08-shinsen-self-sufficiency-network.svg` — 18,423 bytes (แทรกใน `ch06_sec05.md`)


---

### รายละเอียดรายสปรินต์: Wave 4C (บทที่ 7–9)

| ลำดับ | ไฟล์สปรินต์ | บท / หัวข้อ | อักขระ (ไม่รวมช่องว่าง) | จำนวนคำจริง | Grounding / Integrity | `pipeline_guard --gate 4` | ภาพประกอบที่แทรก |
|:---:|:---|:---|---:|---:|:---:|:---:|:---|
| 28 | `ch07_sec01.md` | บทที่ 7: บทนำ + 7.1 โครงสร้างปฏิทินพิธีกรรม *โคเรไซเต็น* กว่า 1,500 วาระ | 13,931 | 2,786.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/09-annual-ritual-calendar-sansetsusai.svg` |
| 29 | `ch07_sec02.md` | บทที่ 7: 7.2 มหาพิธี *ซันเซ็ทไซ* และจุดสุดยอดแห่งปี — *คังนาเมไซ* | 13,432 | 2,686.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/09-kannamesai-torchlight-imperial-envoy.png` |
| 30 | `ch07_sec03.md` | บทที่ 7: 7.3 *คังมิโซะไซ–คิเน็นไซ–นีนานเมไซ*, *อิมิโคโตบะ*, และ *ชินบุตสึคากูริ* | 12,953 | 2,590.6 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 31 | `ch07_sec04.md` | บทที่ 7: 7.4 วิถีปฏิบัติผู้สักการะ *โอกางูระ* และยันต์ *จิงงูไทมะ* + สรุปประจำบท | 13,485 | 2,697.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| **รวมบทที่ 7** | **4 สปรินต์** | **เป้าหมาย ~11,000 คำ** | **53,801** | **10,760.2** | **4/4 PASS** | **4/4 PASS** | **1 SVG + 1 PNG** |
| 32 | `ch08_sec01.md` | บทที่ 8: บทนำ + 8.1 โครงสร้างนักบวช *ไซชุ–ไดงูจิ–เนงิ–โมโนอิมิ* | 13,966 | 2,793.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 33 | `ch08_sec02.md` | บทที่ 8: 8.2 สองตระกูลศักดิ์สิทธิ์: *อาราคิดะ* (ไนกู) และ *วาตาไร* (เกกู) | 12,807 | 2,561.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/10-priesthood-clans-shingun-mikuriya.svg` |
| 34 | `ch08_sec03.md` | บทที่ 8: 8.3 เจ้าหญิงนักบวช *ไซโอ* และมหานครตำหนัก *ไซกู* | 13,685 | 2,737.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/10-saio-procession-saiku-complex.png` |
| 35 | `ch08_sec04.md` | บทที่ 8: 8.4 เศรษฐกิจ *ชินกุง–คัมเบะ–มิคุริยะ–ยาคุบุคุไม* และวิกฤตยุคกลาง | 12,847 | 2,569.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 36 | `ch08_sec05.md` | บทที่ 8: 8.5 กติกา *โชคุเอะเร*, ระบบ *จิงงูชิโจ*, และสายใยราชสำนัก + สรุปประจำบท | 13,290 | 2,658.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| **รวมบทที่ 8** | **5 สปรินต์** | **เป้าหมาย ~12,000 คำ** | **66,595** | **13,319.0** | **5/5 PASS** | **5/5 PASS** | **1 SVG + 1 PNG** |
| 37 | `ch09_sec01.md` | บทที่ 9: บทนำ + 9.1 พงศาวดารหลวงและกวีนิพนธ์ศตวรรษที่ 8 | 13,784 | 2,756.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 38 | `ch09_sec02.md` | บทที่ 9: 9.2 ประมวลกฎหมายพิธีกรรม *เอ็นเรียคุกิชิกิโจ* และ *เอ็งงิชิกิ* | 13,244 | 2,648.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 39 | `ch09_sec03.md` | บทที่ 9: 9.3 จดหมายเหตุเหตุการณ์ ทำเนียบทรัพย์สิน และเอกสารศตวรรษที่ 11–17 | 16,369 | 3,273.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 40 | `ch09_sec04.md` | บทที่ 9: 9.4 คัมภีร์เทววิทยา *ชินโตโกบุโชะ*, ปัญญาชนวาตาไร, และสำนักวิพากษ์ | 14,179 | 2,835.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | - |
| 41 | `ch09_sec05.md` | บทที่ 9: 9.5 จดหมายเหตุเมือง–ออนชิ, *เร็งงะ*, หอสมุด *จิงงูบุงโกะ* + สรุปประจำบท | 14,370 | 2,874.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/11-ise-textual-lineage-bunko.svg`, `assets/11-enryaku-gishikicho-scroll-scriptorium.png` |
| **รวมบทที่ 9** | **5 สปรินต์** | **เป้าหมาย ~12,000 คำ** | **71,946** | **14,389.2** | **5/5 PASS** | **5/5 PASS** | **1 SVG + 1 PNG** |

---

### บัญชีตรวจสอบภาพประกอบ Wave 4C (`final/assets/`)

17. `09-annual-ritual-calendar-sansetsusai.svg` — 16,491 bytes (แทรกใน `ch07_sec01.md`)
18. `09-kannamesai-torchlight-imperial-envoy.png` — 1,723,589 bytes (แทรกใน `ch07_sec02.md`)
19. `10-priesthood-clans-shingun-mikuriya.svg` — 17,590 bytes (แทรกใน `ch08_sec02.md`)
20. `10-saio-procession-saiku-complex.png` — 2,057,488 bytes (แทรกใน `ch08_sec03.md`)
21. `11-ise-textual-lineage-bunko.svg` — 18,248 bytes (แทรกใน `ch09_sec05.md`)
22. `11-enryaku-gishikicho-scroll-scriptorium.png` — 1,447,949 bytes (แทรกใน `ch09_sec05.md`)


---

### รายละเอียดรายสปรินต์: Wave 4D (บทที่ 10–11)

| ลำดับ | ไฟล์สปรินต์ | บท / หัวข้อ | อักขระ (ไม่รวมช่องว่าง) | จำนวนคำจริง | Grounding / Integrity | `pipeline_guard --gate 4` | ภาพประกอบที่แทรก |
|:---:|:---|:---|---:|---:|:---:|:---:|:---|
| 42 | `ch10_sec01.md` | บทที่ 10: บทนำ + 10.1 ระบบ *ออนชิ*, เครือข่าย *อิเสะโค*, และสภา *ยามาดะซันโป* | 15,124 | 3,024.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch10-02-onshi-mansion-reception.png`, `assets/ch10-03-yamada-sanpo-ichinoki-town.png` |
| 43 | `ch10_sec02.md` | บทที่ 10: 10.2 มหาคลื่นแสวงบุญ *อิเสะสังงู* — *นุเกไมริ* และ *โอคาเงะไมริ* | 14,759 | 2,951.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch10-04-nukemairi-pilgrim-youths.png`, `assets/12-edo-okagemairi-ujibashi-onshi.png`, `assets/ch10-05-okage-toro-segyo-odori.png` |
| 44 | `ch10_sec03.md` | บทที่ 10: 10.3 ประเพณีพื้นบ้าน *โอคิฮิกิ*, *ชิราอิชิโมจิ*, และเพลง *คิยาริ* | 13,800 | 2,760.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch10-06-okihiki-kawabiki-isuzu-river.png`, `assets/ch10-08-oshiraishimochi-pebbles.png`, `assets/ch10-07-okabiki-wagon-kiyari-song.png` |
| 45 | `ch10_sec04.md` | บทที่ 10: 10.4 ย่าน *ฟุรุอิจิ*, *อิเสะไดคางูระ*, ตำนาน *ชิราดายุ* + สรุปประจำบท | 14,698 | 2,939.6 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch10-09-furuichi-bizenya-iseondo.png`, `assets/ch10-10-ise-daikagura-shishimai.png` |
| **รวมบทที่ 10** | **4 สปรินต์** | **เป้าหมาย ~11,000 คำ** | **58,381** | **11,676.2** | **4/4 PASS** | **4/4 PASS** | **0 SVG + 10 PNG (ครบ 100%)** |
| 46 | `ch11_sec01.md` | บทที่ 11: บทนำ + 11.1 ปฐมบท–ยุคโบราณ (ก่อน ค.ศ. 690–1185) | 15,179 | 3,035.8 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch11-01-temmu-jito-first-sengu-690.png`, `assets/ch11-02-ritsuryo-hoshii-granary.png` |
| 47 | `ch11_sec02.md` | บทที่ 11: 11.2 ยุคกลาง (ค.ศ. 1185–1585) และปฏิบัติการฟื้นฟู *เคโคอิน* | 14,771 | 2,954.2 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/ch11-03-chogen-todaiji-visit-1186.png`, `assets/ch11-04-medieval-hiatus-kariden.png`, `assets/ch11-05-tensho-13-sengu-revival-1585.png` |
| 48 | `ch11_sec03.md` | บทที่ 11: 11.3 ยุคเอโดะสู่สมัยใหม่ (ค.ศ. 1603–1945) | 13,702 | 2,740.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | *(รอ 11.6, 11.7)* |
| 49 | `ch11_sec04.md` | บทที่ 11: 11.4 ยุคหลังสงครามโลกครั้งที่ 2 ถึงปัจจุบัน (ค.ศ. 1945–2033) | 13,132 | 2,626.4 | `ACCEPT` (10.0 / 10.0) | `PASS` | `assets/12-ise-master-timeline-690-2033.svg` *(รอ 11.8, 11.9)* |
| 50 | `ch11_sec05.md` | บทที่ 11: 11.5 บทสังเคราะห์องค์รวม 5 มิติความยั่งยืน + สรุปประจำบท | 13,085 | 2,617.0 | `ACCEPT` (10.0 / 10.0) | `PASS` | *(รอ 11.10)* |
| **รวมบทที่ 11** | **5 สปรินต์** | **เป้าหมาย ~12,000 คำ** | **69,869** | **13,973.8** | **5/5 PASS** | **5/5 PASS** | **1 SVG + 5 PNG (รอ 11.6–11.10)** |

---

### บัญชีตรวจสอบภาพประกอบ Wave 4D และ Waves V1–V2 (`final/assets/`)

23. `12-ise-master-timeline-690-2033.svg` — 20,893 bytes (แทรกใน `ch11_sec04.md`)
24. `12-edo-okagemairi-ujibashi-onshi.png` — 2,182,477 bytes (แทรกใน `ch10_sec02.md`)
25. `ch10-02-onshi-mansion-reception.png` — 1,761,753 bytes (แทรกใน `ch10_sec01.md`)
26. `ch10-03-yamada-sanpo-ichinoki-town.png` — 2,516,443 bytes (แทรกใน `ch10_sec01.md`)
27. `ch10-04-nukemairi-pilgrim-youths.png` — 2,252,082 bytes (แทรกใน `ch10_sec02.md`)
28. `ch10-05-okage-toro-segyo-odori.png` — 2,126,893 bytes (แทรกใน `ch10_sec02.md`)
29. `ch10-06-okihiki-kawabiki-isuzu-river.png` — 2,289,194 bytes (แทรกใน `ch10_sec03.md`)
30. `ch10-07-okabiki-wagon-kiyari-song.png` — 2,018,455 bytes (แทรกใน `ch10_sec03.md`)
31. `ch10-08-oshiraishimochi-pebbles.png` — 1,943,206 bytes (แทรกใน `ch10_sec03.md`)
32. `ch10-09-furuichi-bizenya-iseondo.png` — 2,127,788 bytes (แทรกใน `ch10_sec04.md`)
33. `ch10-10-ise-daikagura-shishimai.png` — 1,950,984 bytes (แทรกใน `ch10_sec04.md`)
34. `ch01-02-ujibashi-entrance-torii.png` — 1,934,881 bytes (แทรกใน `ch01_sec01.md`)
35. `ch01-03-125-shrines-local-sessha.png` — 1,943,049 bytes (แทรกใน `ch01_sec01.md`)
36. `ch01-04-geku-sensai-dawn-procession.png` — 1,604,665 bytes (แทรกใน `ch01_sec02.md`)
37. `ch01-05-aramatsuri-no-miya-betsugu.png` — 2,213,271 bytes (แทรกใน `ch01_sec02.md`)
38. `ch01-06-tonomiya-takihara-izawa.png` — 2,121,314 bytes (แทรกใน `ch01_sec02.md`)
39. `ch01-07-sacred-thresholds-temizuya.png` — 2,024,200 bytes (แทรกใน `ch01_sec03.md`)
40. `ch01-08-kodenchi-sacred-empty-lot.png` — 2,078,729 bytes (แทรกใน `ch01_sec03.md`)
41. `ch01-09-ise-scholarship-reading-hall.png` — 1,602,024 bytes (แทรกใน `ch01_sec04.md`)
42. `ch01-10-ujibashi-twilight-reverence.png` — 1,598,404 bytes (แทรกใน `ch01_sec04.md`)
43. `ch11-01-temmu-jito-first-sengu-690.png` — 1,525,215 bytes (แทรกใน `ch11_sec01.md`)
44. `ch11-02-ritsuryo-hoshii-granary.png` — 1,787,821 bytes (แทรกใน `ch11_sec01.md`)
45. `ch11-03-chogen-todaiji-visit-1186.png` — 1,946,011 bytes (แทรกใน `ch11_sec02.md`)
46. `ch11-04-medieval-hiatus-kariden.png` — 1,941,083 bytes (แทรกใน `ch11_sec02.md`)
47. `ch11-05-tensho-13-sengu-revival-1585.png` — 1,953,792 bytes (แทรกใน `ch11_sec02.md`)
48. *(รอดำเนินการโควต้ารอบถัดไป ~21:55 น.)* บทที่ 11 อีก 5 ภาพ (`11.6`–`11.10`) และบทที่ 2–9 อีก 70 ภาพ — `image-generator` ติดโควต้า `RESOURCE_EXHAUSTED` HTTP 429 ("reset after 4h58m33s" ณ 16:56 น.)
