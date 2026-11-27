# ระเบียนติดตามความคืบหน้าการอ่านวิเคราะห์เอกสาร (Reading Progress Ledger)
## โครงการ: `2026-11-26_ศาลหลวงอิเสะ`

- **เกณฑ์การทำงาน:** จัดทำ Source Analysis Dossier ตามแม่แบบ 4 ส่วน บันทึกลง `research-notes/sources/`
- **เกณฑ์ด่านตรวจความแท้ (Gate 3):** ทุก Dossier ต้องผ่านการตรวจด้วย `python .agent/scripts/verify_dossier.py` (100% Exact Match) ก่อนนำเข้าสารบบ
- **จำนวนเอกสารเป้าหมายในดัชนี:** 121 ฉบับ (ใช้งานจริงได้ 120 ฉบับ + คัดกรองข้อจำกัด `S-2025-mlit-01` 1 ฉบับ)
- **สถานะรวมปัจจุบัน:** **เสร็จสมบูรณ์ระยะที่ 3 ครบ 100.0% (120 จาก 120 แหล่งที่ใช้งานได้)** — คิดเป็น **123 Dossiers** ที่ผ่าน Gate 3 *(รวมแฟ้มแยกบท/ขยาย 4 แฟ้ม)*
- **จำนวน Verbatim Quotes ที่ตรวจสอบผ่านแล้ว:** 531 ข้อความ

---

### ตารางสถานะรายชุด (Batch Status Table)

| ชุดที่ | กลุ่มเอกสาร / ประเด็นหลัก | จำนวน | สถานะ | Dossiers ที่ผ่าน Gate 3 | จำนวนโควทที่ยืนยัน |
|:---:|:---|:---:|:---:|:---:|:---:|
| **Baseline (เดิม)** | ป่าศักดิ์สิทธิ์ นิเวศวิทยา สถาปัตยกรรม ชินเซ็น ซันเซ็ทไซ ยันต์ไทมะ และไซกูชิกิ *(รวมเสริม 6+2 ฉบับใน 3C)* | 42 ฉบับ | ยืนยันความแท้แล้ว | 42 / 42 ฉบับ | 176 |
| **Checkpoint 1** | บทที่ 1, 2, 5, 6, 7, 11 (ชุดแรก 19 + เอกสารใหม่ CP0 13 ฉบับ + คัดกรอง `S-2025-mlit-01`) | 32 (+1 คัดกรอง) ฉบับ | เสร็จสมบูรณ์ (ผ่าน Gate 3) | 32 / 32 ฉบับ | 121 |
| **Checkpoint 2** | บทที่ 4, 8, 10, 11 (สถาปัตยกรรม-ช่าง, นักบวช-ออนชิ, คติชน-การจาริก) | 28 ฉบับ | เสร็จสมบูรณ์ (ผ่าน Gate 3) | 28 / 28 ฉบับ | 111 |
| **Checkpoint 3 (รอบ 1: 3A+3B)** | คัมภีร์โบราณ กิชิกิโจ เทววิทยาอิเสะชินโต ชินบุตสึคากูริ และ `S-2018-ritsumei-01` (2 ไฟล์) | 18 ไฟล์ (17 แหล่ง) | เสร็จสมบูรณ์ (ผ่าน Gate 3) | 18 / 18 ไฟล์ | 105 |
| **Checkpoint 3 (รอบ 2: 3C)** | แบ่งตอน `S-2015-tanito-01` (`-ch08`, `-ch10`), ขยาย `S-2026-isejingu-web-ch06_11`, และเสริมโควท-คำแปล 8 Dossiers เดิม | 3 ไฟล์ใหม่ + 8 ปรับปรุง | เสร็จสมบูรณ์ (ผ่าน Gate 3) | 3 / 3 ไฟล์ใหม่ (+8 เสริม) | 18 |

---

### บัญชีสถานะ Dossiers รายฉบับ (Dossier Verification Registry)

| ลำดับ | Source ID | ชุด | ไฟล์ต้นฉบับ | ภาษา / อักษร | บทที่จับคู่ | จำนวนโควท | ผลการตรวจ Gate 3 (`verify_dossier.py`) |
|:---:|:---|:---:|:---|:---:|:---:|:---:|:---:|
| 1 | `S-0927-engishiki-05` | `Baseline` | `S-0927-engishiki-05.md` | `JA-Classical / Kanbun / Kanji-Kana` | `Ch.7, Ch.8, Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 2 | `S-1917-ase-01` | `Baseline` | `S-1917-ase-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.6, Ch.7, Ch.9` | 5 quotes | `PASS (100% Exact Match)` |
| 3 | `S-1951-sakurai-01` | `CP1` | `S-1951-sakurai-01.pdf` | `JA / Kanji/Kana (e.Typist)` | `Ch.3` | 3 quotes | `PASS (100% Exact Match)` |
| 4 | `S-1964-chiba-01` | `Baseline` | `S-1964-chiba-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 5 quotes | `PASS (100% Exact Match)` |
| 5 | `S-1969-hagiwara-01` | `CP3-R1` | `S-1969-hagiwara-01.pdf` | `JA / Kanji/Kana` | `Ch.8, Ch.9, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 6 | `S-1969-magofuku-01` | `Baseline` | `S-1969-magofuku-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.3` | 2 quotes | `PASS (100% Exact Match)` |
| 7 | `S-1972-magofuku-01` | `Baseline` | `S-1972-magofuku-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.3` | 2 quotes | `PASS (100% Exact Match)` |
| 8 | `S-1974-sugiura-01` | `Baseline` | `S-1974-sugiura-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 5 quotes | `PASS (100% Exact Match)` |
| 9 | `S-1974-yoshino-01` | `CP1` | `S-1974-yoshino-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.2, Ch.4, Ch.7` | 4 quotes | `PASS (100% Exact Match)` |
| 10 | `S-1975-yoshino-01` | `CP1` | `S-1975-yoshino-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.2, Ch.7` | 4 quotes | `PASS (100% Exact Match)` |
| 11 | `S-1976-inoue-01` | `Baseline` | `S-1976-inoue-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.4, Ch.6` | 5 quotes | `PASS (100% Exact Match)` |
| 12 | `S-1976-inoue-02` | `Baseline` | `S-1976-inoue-02.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.6` | 5 quotes | `PASS (100% Exact Match)` |
| 13 | `S-1976-yoshino-01` | `CP1` | `S-1976-yoshino-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.2, Ch.6, Ch.7` | 4 quotes | `PASS (100% Exact Match)` |
| 14 | `S-1981-kogakkan-01` | `Baseline` | `S-1981-kogakkan-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.6, Ch.7` | 6 quotes | `PASS (100% Exact Match)` |
| 15 | `S-1984-kogakkan-01` | `CP3-R1` | `S-1984-kogakkan-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.9, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 16 | `S-1989-mie-01` | `CP1` | `S-1989-mie-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 17 | `S-1990-nei-01` | `Baseline` | `S-1990-nei-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.4, Ch.8` | 2 quotes | `PASS (100% Exact Match)` |
| 18 | `S-1990-yano-01` | `Baseline` | `S-1990-yano-01.pdf` | `JA / Kanji/Kana` | `Ch.6, Ch.7` | 7 quotes | `PASS (100% Exact Match)` |
| 19 | `S-1991-yamamura-01` | `CP2` | `S-1991-yamamura-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 20 | `S-1992-kogakkan-01` | `Baseline` | `S-1992-kogakkan-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.7, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 21 | `S-1992-maruyama-01` | `Baseline` | `S-1992-maruyama-01.pdf` | `JA / Vertical Kanji/Kana (jpn_vert OCR)` | `Ch.4, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 22 | `S-1993-tsuda-01` | `CP2` | `S-1993-tsuda-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.8, Ch.9` | 4 quotes | `PASS (100% Exact Match)` |
| 23 | `S-1994-fukuda-01` | `Baseline` | `S-1994-fukuda-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.4` | 3 quotes | `PASS (100% Exact Match)` |
| 24 | `S-1994-fukuda-02` | `Baseline` | `S-1994-fukuda-02.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.4` | 3 quotes | `PASS (100% Exact Match)` |
| 25 | `S-1997-hayashi-01` | `Baseline` | `S-1997-hayashi-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.4, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 26 | `S-1997-kawamura-01` | `Baseline` | `S-1997-kawamura-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 2 quotes | `PASS (100% Exact Match)` |
| 27 | `S-2000-tsukamoto-01` | `CP2` | `S-2000-tsukamoto-01.pdf` | `JA / Kanji/Kana` | `Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 28 | `S-2001-hamashima-01` | `Baseline` | `S-2001-hamashima-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.4, Ch.8` | 2 quotes | `PASS (100% Exact Match)` |
| 29 | `S-2002-hamashima-01` | `CP2` | `S-2002-hamashima-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.4, Ch.8` | 4 quotes | `PASS (100% Exact Match)` |
| 30 | `S-2004-shimane-01` | `CP2` | `S-2004-shimane-01.pdf` | `JA / JA-Classical / Vertical Kanji/Kana` | `Ch.9, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 31 | `S-2005-hamashima-01` | `CP2` | `S-2005-hamashima-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.4, Ch.8` | 4 quotes | `PASS (100% Exact Match)` |
| 32 | `S-2007-enomura-01` | `CP2` | `S-2007-enomura-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 33 | `S-2007-mitsuhashi-01` | `CP3-R1` | `S-2007-mitsuhashi-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.7, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 34 | `S-2007-nakajima-01` | `Baseline` | `S-2007-nakajima-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.3` | 4 quotes | `PASS (100% Exact Match)` |
| 35 | `S-2007-sato-01` | `CP3-R1` | `S-2007-sato-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.9, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 36 | `S-2007-uneno-01` | `CP1` | `S-2007-uneno-01.pdf` | `JA / Kanji/Kana` | `Ch.4, Ch.5` | 4 quotes | `PASS (100% Exact Match)` |
| 37 | `S-2008-kato-01` | `CP2` | `S-2008-kato-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.4, Ch.9, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 38 | `S-2008-sengu-01` | `CP2` | `S-2008-sengu-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.4, Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 39 | `S-2009-ueda-01` | `CP1` | `S-2009-ueda-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.6` | 3 quotes | `PASS (100% Exact Match)` |
| 40 | `S-2009-utsuno-01` | `Baseline` | `S-2009-utsuno-01.pdf` | `JA / Kanji/Kana` | `Ch.4` | 4 quotes | `PASS (100% Exact Match)` |
| 41 | `S-2010-enomura-01` | `CP3-R1` | `S-2010-enomura-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.8, Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 42 | `S-2010-motozawa-01` | `CP2` | `S-2010-motozawa-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 43 | `S-2010-mure-01` | `CP1` | `S-2010-mure-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 44 | `S-2010-sakamoto-01` | `CP1` | `S-2010-sakamoto-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 45 | `S-2010-sato_t-01` | `Baseline` | `S-2010-sato_t-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 3 quotes | `PASS (100% Exact Match)` |
| 46 | `S-2010-tsukamoto-01` | `CP2` | `S-2010-tsukamoto-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 47 | `S-2011-tokaigakuen-01` | `CP2` | `S-2011-tokaigakuen-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 48 | `S-2012-sato-01` | `Baseline` | `S-2012-sato-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.4` | 4 quotes | `PASS (100% Exact Match)` |
| 49 | `S-2013-nitta-01` | `CP1` | `S-2013-nitta-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.5, Ch.7` | 4 quotes | `PASS (100% Exact Match)` |
| 50 | `S-2014-furuya-01` | `Baseline` | `S-2014-furuya-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8` | 5 quotes | `PASS (100% Exact Match)` |
| 51 | `S-2014-hayashi-02` | `CP1` | `S-2014-hayashi-02.pdf` | `JA / Vertical Kanji/Kana` | `Ch.1, Ch.4, Ch.6` | 4 quotes | `PASS (100% Exact Match)` |
| 52 | `S-2014-kamiya-01` | `CP2` | `S-2014-kamiya-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 53 | `S-2014-kamori-01` | `CP2` | `S-2014-kamori-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.9, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 54 | `S-2014-komazawa-01` | `CP2` | `S-2014-komazawa-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 55 | `S-2014-oryo-01` | `CP2` | `S-2014-oryo-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 56 | `S-2014-sasao-01` | `CP1` | `S-2014-sasao-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.5, Ch.7` | 3 quotes | `PASS (100% Exact Match)` |
| 57 | `S-2014-takenaka-01` | `CP1` | `S-2014-takenaka-01.pdf` | `JA / Kanji/Kana` | `Ch.2, Ch.5` | 4 quotes | `PASS (100% Exact Match)` |
| 58 | `S-2014-tomizawa-01` | `CP3-R1` | `S-2014-tomizawa-01.pdf` | `JA / Kanji/Kana (jpn OCR)` | `Ch.8, Ch.9, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 59 | `S-2015-chieda-01` | `CP2` | `S-2015-chieda-01.pdf` | `JA / JA-Classical / Vertical Kanji/Kana` | `Ch.9, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 60 | `S-2015-kogakkan-02` | `CP2` | `S-2015-kogakkan-02.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 61 | `S-2015-maruyama-01` | `Baseline` | `S-2015-maruyama-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 62 | `S-2015-maruyama-02` | `Baseline` | `S-2015-maruyama-02.pdf` | `JA / Vertical Kanji/Kana` | `Ch.4, Ch.9, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 63 | `S-2015-sano-01` | `CP3-R1` | `S-2015-sano-01.pdf` | `JA / JA-Classical / Vertical Kanji/Kana` | `Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 64 | `S-2015-tanito-01-ch08` | `CP3-R2` | `S-2015-tanito-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.10` | 6 quotes | `PASS (100% Exact Match)` |
| 65 | `S-2015-tanito-01-ch10` | `CP3-R2` | `S-2015-tanito-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.10` | 6 quotes | `PASS (100% Exact Match)` |
| 66 | `S-2015-taniyama-01` | `Baseline` | `S-2015-taniyama-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.6` | 5 quotes | `PASS (100% Exact Match)` |
| 67 | `S-2016-ancient-01` | `CP3-R1` | `S-2016-ancient-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.7, Ch.8, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 68 | `S-2016-otowa-01` | `Baseline` | `S-2016-otowa-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.1, Ch.4, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 69 | `S-2016-sano-01` | `CP3-R1` | `S-2016-sano-01.pdf` | `JA / JA-Classical / Vertical Kanji/Kana` | `Ch.1, Ch.4, Ch.5, Ch.7, Ch.8, Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 70 | `S-2017-itai-01` | `CP1` | `S-2017-itai-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.1, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 71 | `S-2017-maruyama-01` | `Baseline` | `S-2017-maruyama-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.4, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 72 | `S-2017-sano-01` | `CP3-R1` | `S-2017-sano-01.pdf` | `JA / JA-Classical / Vertical Kanji/Kana` | `Ch.1, Ch.6, Ch.8, Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 73 | `S-2018-kamino-01` | `CP2` | `S-2018-kamino-01.pdf` | `JA / Kanji/Kana` | `Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 74 | `S-2018-ritsumei-01-ch09` | `CP3-R1` | `S-2018-ritsumei-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.9, Ch.11` | 7 quotes | `PASS (100% Exact Match)` |
| 75 | `S-2018-ritsumei-01` | `CP3-R1` | `S-2018-ritsumei-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.9, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 76 | `S-2018-tachibana-01` | `CP2` | `S-2018-tachibana-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10` | 3 quotes | `PASS (100% Exact Match)` |
| 77 | `S-2018-yamaguchi-01` | `CP1` | `S-2018-yamaguchi-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.8` | 4 quotes | `PASS (100% Exact Match)` |
| 78 | `S-2019-kagohashi-01` | `CP1` | `S-2019-kagohashi-01.pdf` | `JA / Kanji/Kana` | `Ch.6` | 4 quotes | `PASS (100% Exact Match)` |
| 79 | `S-2020-chieda-01` | `CP2` | `S-2020-chieda-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 80 | `S-2020-kogakkan-01` | `CP3-R1` | `S-2020-kogakkan-01.pdf` | `JA / JA-Classical / Vertical Kanji/Kana` | `Ch.9, Ch.10` | 6 quotes | `PASS (100% Exact Match)` |
| 81 | `S-2021-kidokoro-01` | `CP3-R1` | `S-2021-kidokoro-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.9, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 82 | `S-2021-kokugakuin-01` | `Baseline` | `S-2021-kokugakuin-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 83 | `S-2021-tanaka-01` | `CP2` | `S-2021-tanaka-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 84 | `S-2021-tomita-01` | `CP1` | `S-2021-tomita-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.6` | 3 quotes | `PASS (100% Exact Match)` |
| 85 | `S-2022-ikoma-01` | `Baseline` | `S-2022-ikoma-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 2 quotes | `PASS (100% Exact Match)` |
| 86 | `S-2022-kansai-01` | `CP2` | `S-2022-kansai-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 87 | `S-2022-kokugakuin-01` | `Baseline` | `S-2022-kokugakuin-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 88 | `S-2023-aoki-01` | `CP2` | `S-2023-aoki-01.pdf` | `JA / Kanji/Kana` | `Ch.10, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 89 | `S-2023-hayashi-01` | `Baseline` | `S-2023-hayashi-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 90 | `S-2023-nakamura-01` | `CP2` | `S-2023-nakamura-01.pdf` | `JA / Kanji/Kana` | `Ch.10, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 91 | `S-2023-natsume-01` | `Baseline` | `S-2023-natsume-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 3 quotes | `PASS (100% Exact Match)` |
| 92 | `S-2023-shibamoto-01` | `CP1` | `S-2023-shibamoto-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.5` | 4 quotes | `PASS (100% Exact Match)` |
| 93 | `S-2023-tsuru-01` | `CP3-R1` | `S-2023-tsuru-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 94 | `S-2024-do-01` | `Baseline` | `S-2024-do-01.pdf` | `JA / Kanji/Kana` | `Ch.4` | 3 quotes | `PASS (100% Exact Match)` |
| 95 | `S-2024-ito-01` | `Baseline` | `S-2024-ito-01.pdf` | `JA / Kanji/Kana` | `Ch.3` | 2 quotes | `PASS (100% Exact Match)` |
| 96 | `S-2024-ito-02` | `CP2` | `S-2024-ito-02.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 97 | `S-2024-mie-01` | `CP3-R1` | `S-2024-mie-01.pdf` | `JA / Kanji/Kana` | `Ch.8, Ch.9` | 6 quotes | `PASS (100% Exact Match)` |
| 98 | `S-2024-niwa-01` | `CP1` | `S-2024-niwa-01.pdf` | `JA / Kanji/Kana` | `Ch.4, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 99 | `S-2024-noguchi-01` | `CP1` | `S-2024-noguchi-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.8, Ch.9` | 4 quotes | `PASS (100% Exact Match)` |
| 100 | `S-2024-shimomura-01` | `Baseline` | `S-2024-shimomura-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.7, Ch.10` | 5 quotes | `PASS (100% Exact Match)` |
| 101 | `S-2025-do-01` | `Baseline` | `S-2025-do-01.pdf` | `JA / Kanji/Kana` | `Ch.4` | 2 quotes | `PASS (100% Exact Match)` |
| 102 | `S-2025-env-flora` | `CP1` | `S-2025-env-flora.pdf` | `JA / Kanji/Kana` | `Ch.3` | 4 quotes | `PASS (100% Exact Match)` |
| 103 | `S-2025-hiki-01` | `Baseline` | `S-2025-hiki-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.9, Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 104 | `S-2025-isejingu-01` | `CP1` | `S-2025-isejingu-01.pdf` | `JA / Kanji/Kana (Tiled jpn+jpn_vert OCR)` | `Ch.1, Ch.7` | 4 quotes | `PASS (100% Exact Match)` |
| 105 | `S-2025-isejingu-02` | `CP1` | `S-2025-isejingu-02.pdf` | `JA / Kanji/Kana (jpn+jpn_vert OCR)` | `Ch.1` | 4 quotes | `PASS (100% Exact Match)` |
| 106 | `S-2025-isejingu-03` | `Baseline` | `S-2025-isejingu-03.pdf` | `JA / Kanji/Kana (jpn+jpn_vert OCR)` | `Ch.1, Ch.2` | 2 quotes | `PASS (100% Exact Match)` |
| 107 | `S-2025-isejingu-04` | `CP1` | `S-2025-isejingu-04.pdf` | `JA / Kanji/Kana (jpn+jpn_vert OCR)` | `Ch.1, Ch.6` | 4 quotes | `PASS (100% Exact Match)` |
| 108 | `S-2025-isejingu-05` | `CP1` | `S-2025-isejingu-05.pdf` | `JA / Kanji/Kana (jpn+jpn_vert OCR)` | `Ch.1, Ch.2` | 3 quotes | `PASS (100% Exact Match)` |
| 109 | `S-2025-isejingu-06` | `CP1` | `S-2025-isejingu-06.pdf` | `JA / Kanji/Kana (jpn+jpn_vert OCR)` | `Ch.1` | 3 quotes | `PASS (100% Exact Match)` |
| 110 | `S-2025-itai-01` | `CP1` | `S-2025-itai-01.pdf` | `JA / Kanji/Kana` | `Ch.4, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 111 | `S-2025-kumooka-01` | `CP3-R1` | `S-2025-kumooka-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.8, Ch.9` | 5 quotes | `PASS (100% Exact Match)` |
| 112 | `S-2025-meiwa-01` | `CP1` | `S-2025-meiwa-01.pdf` | `JA / Kanji/Kana` | `Ch.8, Ch.10` | 4 quotes | `PASS (100% Exact Match)` |
| 113 | `S-2025-mlit-flora` | `CP1` | `S-2025-mlit-flora.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.4` | 3 quotes | `PASS (100% Exact Match)` |
| 114 | `S-2025-noguchi-01` | `CP3-R1` | `S-2025-noguchi-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.9, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 115 | `S-2025-ogura-01` | `CP2` | `S-2025-ogura-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.2, Ch.8, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 116 | `S-2025-ono-01` | `CP2` | `S-2025-ono-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.4, Ch.11` | 4 quotes | `PASS (100% Exact Match)` |
| 117 | `S-2026-isejingu-07` | `CP1` | `S-2026-isejingu-07.pdf` | `JA / Kanji/Kana` | `Ch.5` | 4 quotes | `PASS (100% Exact Match)` |
| 118 | `S-2026-isejingu-shinpo-web` | `CP1` | `S-2026-isejingu-shinpo-web.md` | `JA / Kanji/Kana` | `Ch.5` | 4 quotes | `PASS (100% Exact Match)` |
| 119 | `S-2026-isejingu-web-ch06_11` | `CP3-R2` | `S-2026-isejingu-web.md` | `JA / Kanji/Kana` | `Ch.1–Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 120 | `S-2026-isejingu-web` | `Baseline` | `S-2026-isejingu-web.md` | `JA / Kanji/Kana` | `Ch.1–Ch.11` | 6 quotes | `PASS (100% Exact Match)` |
| 121 | `S-2026-kansai-01` | `Baseline` | `S-2026-kansai-01.pdf` | `JA / Kanji/Kana` | `Ch.3, Ch.11` | 5 quotes | `PASS (100% Exact Match)` |
| 122 | `S-2026-komiyama-01` | `CP1` | `S-2026-komiyama-01.pdf` | `JA / Vertical Kanji/Kana` | `Ch.6, Ch.8` | 4 quotes | `PASS (100% Exact Match)` |
| 123 | `S-2026-museum-sengukan` | `Baseline` | `S-2026-museum-sengukan.md` | `JA / Kanji/Kana` | `Ch.4, Ch.5, Ch.6` | 4 quotes | `PASS (100% Exact Match)` |
| 124 | `S-2025-mlit-01` | `CP1-Excluded` | `S-2025-mlit-01.pdf` | `JA / Kanji/Kana (OCR)` | `Ch.3` | 0 quotes | `EXCLUDED (มีเพียงแผนภาพตรวจคุณภาพน้ำ 119 อักขระญี่ปุ่น ไม่เพียงพอทำ Dossier)` |
