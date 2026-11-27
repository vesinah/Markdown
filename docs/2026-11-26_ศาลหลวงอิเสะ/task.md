# Task Checklist — โครงการมหาตำราวิชาการ "ศาลหลวงอิเสะ" (`2026-11-26_ศาลหลวงอิเสะ`)

> **ไฟล์หลักในโครงการ:** `D:\01_APP\Research\output\2026-11-26_ศาลหลวงอิเสะ\task.md` และ `implementation-plan.md`  
> **กติกาควบคุม:** จบทุกจุดเชคระยะต้องรันสคริปต์ตรวจ Gate จริง, อัปเดต Ledger บนดิสก์ + ซิงค์ `task.md` ในโฟลเดอร์โครงการ, และ **หยุดรอคำสั่งผู้ใช้** ก่อนข้ามขั้น (หากเริ่มเซสชันใหม่ ให้อ่าน `implementation-plan.md`, `task.md`, `glossary.md` และ Ledger ล่าสุดเท่านั้น)

---

## จุดเชคระยะที่ 0: ย้ายแผน, ซ่อมฐานข้อมูลระยะที่ 2, ฮาร์เวส 6 ช่องโหว่ และตั้งบัญชีความก้าวหน้า
- [x] **0.0 [Tier 0 File Setup]** บันทึก `implementation-plan.md` และ `task.md` ไว้ที่ `D:\01_APP\Research\output\2026-11-26_ศาลหลวงอิเสะ\` เพื่อใช้เป็นแหล่งความจริงถาวรข้ามเซสชัน
- [x] **0.1 [Tier 0 Python]** ซ่อมไฟล์ข้อความสกัด 3 ฉบับจาก Text Layer (`S-1974-yoshino-01`, `S-1975-yoshino-01`, `S-1976-yoshino-01`) แก้หน้าว่าง 10–21 หน้าให้ครบทุกหน้า
- [x] **0.2 [Tier 0 Python]** รัน OCR 300 DPI แยกคอลัมน์/แนวตั้งใหม่ให้ 3 ฉบับ (`S-2008-sengu-01`, `S-1992-maruyama-01`, `S-2008-kato-01`) และตรวจความสมบูรณ์ของ 6 ไฟล์ที่ซ่อม
- [x] **0.3 [1 `browser` (`flash`) + Tier 0 Python]** สืบค้นและดาวน์โหลด PDF ภาษาญี่ปุ่นฉบับเต็มอุดช่องโหว่ 6 จุด (*อิเสะฮิคาริ*, *เอ็งงิชิกิ บรรพ 4 ไดจิงงูชิกิ*, *ไซกูอาโตะ Nabunken*, ศิลปกรรม *ชินโป*, พืชพรรณป่า *คีวอิกิริน*, *โอคิฮิกิ*) $\rightarrow$ แปลง MD และซิงค์ `source-index.md` (หากติด Paywall ลง `manual-handoff.md`) — *(เพิ่มใหม่สุทธิ 13 แหล่งรวมเป็น 121 แหล่ง; บันทึกข้อจำกัดใน `manual-handoff.md`)*
- [x] **0.4 [Tier 0 Python]** อัปเดต `research-notes/reading-progress.md` ลงทะเบียน 42 Dossiers เดิมที่ผ่าน `verify_dossier.py` แล้ว
- [x] **0.5 [Gate 2 Audit & Sync]** รัน `pipeline_guard.py --gate 2` + `--gate 3` ผ่าน 100% + ซิงค์ `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะและรายงานผลผู้ใช้**

---

## จุดเชคระยะที่ 1: ระยะที่ 3 — Dossier ชุดแรก (Ch.1, 2, 5, 6, 7, 11 | 19 แหล่งเดิม + 13 แหล่งใหม่ CP0)
- [x] **1.1 [1 Persistent `flash` Worker — 1A, 2 Turns]** สรุปโบรชัวร์และรายงานสั้น 10 ฉบับ (`S-2025-isejingu-01/02/04/05/06`, `S-2026-isejingu-07`, `S-2007-uneno-01`, `S-2013-nitta-01`, `S-2010-mure-01`, `S-2010-sakamoto-01`) + บันทึกข้อจำกัด `S-2025-mlit-01`
- [x] **1.2 [1 Persistent `flash` Worker — 1B, 4 Turns]** สรุปบทความวิจัย 9 ฉบับ (`S-1974/75/76-yoshino-01`, `S-2014-takenaka-01`, `S-2023-shibamoto-01`, `S-2026-komiyama-01`, `S-2017-itai-01`, `S-1989-mie-01`, `S-2019-kagohashi-01`)
- [x] **1.3 [2 Persistent `flash` Workers — 1C + 1D]** สรุป Dossier เอกสารเสริมช่องโหว่ขนาดสั้น–กลาง 11 ฉบับ (`1C`: `S-2009-ueda-01`, `S-2021-tomita-01`, `S-2018-yamaguchi-01`, `S-2024-noguchi-01`, `S-2014-sasao-01`, `S-2014-hayashi-02`, `S-2026-isejingu-shinpo-web`, `S-2025-mlit-flora`, `S-2025-env-flora`, `S-1951-sakurai-01`, `S-2025-itai-01`) และหั่นสรุปเอกสารยาว 2 ฉบับ (`1D`: `S-2025-meiwa-01`, `S-2024-niwa-01`) เสร็จสิ้นครบถ้วน
- [x] **1.4 [Tier 0 Python & Sync]** รัน `verify_dossier.py` & `pipeline_guard.py --gate 3` ผ่าน 100% (74/74 Dossiers, 284/284 โควท), อัปเดต `reading-progress.md` + ซิงค์ `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะและรายงานผลผู้ใช้**

---

## จุดเชคระยะที่ 2: ระยะที่ 3 — Dossier ชุดกลาง (Ch.4, 8, 10, 11 | 28 แหล่ง)
- [x] **2.1 [1 Persistent `flash` Worker — 2A, 3 Turns]** สถาปัตยกรรม ช่างก่อสร้าง และกิชิกิ 9 ฉบับ (`S-2002/2005-hamashima-01`, `S-2008-sengu-01`, `S-2008-kato-01`, `S-2025-ono-01`, `S-2025-ogura-01`, `S-2024-ito-02`, `S-2007-enomura-01`, `S-2021-tanaka-01`)
- [x] **2.2 [1 Persistent `flash` Worker — 2B, 4 Turns]** นักบวช ความบริสุทธิ์ และเอกสารออนชิ/ยามาดะ 11 ฉบับ (`S-1993-tsuda-01`, `S-2000/2010-tsukamoto-01`, `S-2014-oryo-01`, `S-2010-motozawa-01`, `S-2014-kamori-01`, `S-2020/2015-chieda-01`, `S-2004-shimane-01`, `S-2014-komazawa-01`, `S-2023-nakamura-01`)
- [x] **2.3 [1 Persistent `flash` Worker — 2C, 4 Turns]** คติชน การแสวงบุญ และวรรณกรรม/ดนตรี 8 ฉบับ (`S-2018-tachibana-01`, `S-2023-aoki-01`, `S-2022-kansai-01`, `S-2015-kogakkan-02`, `S-2014-kamiya-01`, `S-1991-yamamura-01`, `S-2011-tokaigakuen-01`, `S-2018-kamino-01`)
- [x] **2.4 [Tier 0 Python & Sync]** รัน `verify_dossier.py` & `pipeline_guard.py --gate 3` ผ่าน 100% (102/102 Dossiers, 395/395 โควท), อัปเดต `reading-progress.md` + ซิงค์ `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะและรายงานผลผู้ใช้**

---

## จุดเชคระยะที่ 3: ระยะที่ 3 — เอกสารยักษ์ คัมภีร์โบราณ ขยาย `isejingu-web` และปิด Gate 3 (18 แหล่ง + ซ่อม/ขยาย 9 ฉบับ)
- [x] **3.0 [Tier 0 Python]** หั่นสารบัญและช่วงหน้า (`slices_cp3/`) สำหรับ 4 เอกสารยักษ์ (`281p`, `135p`, `95p`, `66p`) และส่วนท้ายของ `S-2026-isejingu-web.md` (`p10–31`) เรียบร้อย
- [x] **3.1 [รอบแรก: สูงสุด 2 `pro` Workers — 3A & 3B]** *(เสร็จสมบูรณ์และผ่าน Gate 3 ทั้ง 18 ไฟล์)*
  - [x] **3A (`pro`, 3 Turns):** คัมภีร์พิธีกรรมยุคโบราณ (`S-2015-sano-01`, `S-2010-enomura-01`, `S-2016-ancient-01`, `S-2023-tsuru-01`, และฉบับวิจารณ์ `S-2016-sano-01` 95p + `S-2017-sano-01` 66p; ส่วน *เอ็งงิชิกิ บรรพ 4* ทดแทนด้วย `yamaguchi-01`/`noguchi-01` และลง `manual-handoff.md` แล้ว)
  - [x] **3B (`pro`, 5 Turns):** เทววิทยาอิเสะชินโต & ชินบุตสึคากูริ (`S-1969-hagiwara-01`, `S-2007-mitsuhashi-01`, `S-2007-sato-01`, `S-2024-mie-01`, `S-1984-kogakkan-01`, `S-2014-tomizawa-01`, `S-2021-kidokoro-01`, `S-2025-noguchi-01`, `S-2025-kumooka-01`, `S-2020-kogakkan-01`, และแบ่งตอน `S-2018-ritsumei-01` + `S-2018-ritsumei-01-ch09`)
- [x] **3.2 [รอบสอง: 1 `pro` Worker — 3C, 4 Turns]** *(ดำเนินการครบถ้วนแล้ว)*
  - [x] แบ่งตอน `S-2015-tanito-01` (135p) เป็น `-ch08` และ `-ch10`
  - [x] ขยาย `S-2026-isejingu-web-ch06_11.md` (ชินเซ็น, ซันเซ็ทไซ, ครั้งที่ 63, โกะไนโดคิง, โอคิฮิกิ, ชิราอิชิโมจิ)
  - [x] เสริมโควท 6 Dossier ที่ยังบาง (`S-1992-maruyama-01`, `S-2016-otowa-01`, `S-2017-maruyama-01`, `S-2026-kansai-01`, `S-1964-chiba-01`, `S-1974-sugiura-01`) และจัดคำแปล `S-1997-hayashi-01`, `S-2015-maruyama-02`
- [x] **3.3 [Gate 3 Sign-off & Sync]** รัน `pipeline_guard.py --gate 3` ผ่าน 100%, อัปเดต `reading-progress.md`, `glossary.md` + ซิงค์ `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะใหญ่และแจ้งผู้ใช้ (แนะนำขึ้นเซสชันใหม่หรือ `/compact` ก่อนเข้า Wave 4A)**

---

## จุดเชคระยะที่ 4: ระยะที่ 4 — ยกร่างเนื้อหา 50 Micro-Sprints & ภาพประกอบ 24 ภาพ (Dossier-Driven Only)

### Wave 4A: บทที่ 1–3 (13 สปรินต์ + 4 SVG + 3 PNG)
- [x] **4A.1 [Persistent `pro` Writers — คุมขนานไม่เกิน 2 บท]** ยกร่าง `ch01_sec01..04` (`11,240.0` คำ), `ch02_sec01..04` (`12,164.4` คำ), `ch03_sec01..05` (`13,813.8` คำ) รวม **`37,218.2` คำ**
- [x] **4A.2 [SVG + `image-generator`]** ผลิต 4 SVG (`01`–`04`) และ 3 PNG (`01`–`03`) ลง `final/assets/` พร้อมตรวจภาพและแทรกก่อน `## เชิงอรรถ`
- [x] **4A.3 [Gate 4, Ledger & Sync]** รัน `count_words.py`, `claim_entailment_verifier.py`, `pipeline_guard.py --gate 4` ทุกไฟล์ $\rightarrow$ อัปเดต `drafts/drafting-progress.md` + `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะ**

### Wave 4B: บทที่ 4–6 (14 สปรินต์ + 4 SVG + 5 PNG)
- [x] **4B.1 [Persistent `pro` Writers — คุมขนานไม่เกิน 2 บท]** ยกร่าง `ch04_sec01..05` (`13,877.4` คำ), `ch05_sec01..04` (`11,244.6` คำ), `ch06_sec01..05` (`13,959.2` คำ) รวม **`39,081.2` คำ**
- [x] **4B.2 [SVG + `image-generator`]** ผลิต 4 SVG (`05`–`08`) และ 5 PNG (`04`–`08`) ลง `final/assets/` พร้อมตรวจภาพและแทรกก่อน `## เชิงอรรถ`
- [x] **4B.3 [Gate 4, Ledger & Sync]** รัน `count_words.py`, `claim_entailment_verifier.py`, `pipeline_guard.py --gate 4` ทุกไฟล์ $\rightarrow$ อัปเดต `drafts/drafting-progress.md` + `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะ**

### Wave 4C: บทที่ 7–9 (14 สปรินต์ + 3 SVG + 3 PNG) — เสร็จสมบูรณ์ 100% (`38,468.4` คำ)
- [x] **4C.1 [Persistent `pro` Writers — คุมขนานไม่เกิน 2 บท]** ยกร่าง `ch07_sec01..04` (`10,760.2` คำ), `ch08_sec01..05` (`13,319.0` คำ), `ch09_sec01..05` (`14,389.2` คำ)
- [x] **4C.2 [SVG + `image-generator`]** ผลิต 3 SVG (`09`–`11`) และ 3 PNG (`09`–`11`) ลง `final/assets/` พร้อมตรวจภาพและแทรกก่อน `## เชิงอรรถ`
- [x] **4C.3 [Gate 4, Ledger & Sync]** รัน `count_words.py`, `claim_entailment_verifier.py`, `pipeline_guard.py --gate 4` ทุกไฟล์ (`14/14 PASS`) $\rightarrow$ อัปเดต `drafts/drafting-progress.md` + `task.md` ในโฟลเดอร์โครงการ $\rightarrow$ **หยุดเชคระยะ**

### Wave 4D: บทที่ 10–11 (9 สปรินต์ + 1 SVG + 1 PNG) — ยกร่างและผ่าน Gate 4 ครบ (`24,229.8` คำ; รอ `PNG 12`)
- [x] **4D.1 [Persistent `pro` Writers — 2 บท]** ยกร่าง `ch10_sec01..04` (`10,751.2` คำ), `ch11_sec01..05` (`13,478.6` คำ) รวม **`24,229.8` คำ**
- [/] **4D.2 [SVG + `image-generator`]** ผลิต 1 SVG (`12-ise-master-timeline-690-2033.svg`, 20,893 bytes) ลง `final/assets/` และแทรกก่อน `## เชิงอรรถ` แล้ว; ส่วน PNG 12 (`12-edo-okagemairi-ujibashi-onshi.png`) รอโควต้า `image-generator` (`RESOURCE_EXHAUSTED`)
- [x] **4D.3 [Gate 4, Ledger & Sync]** รัน `count_words.py`, `claim_entailment_verifier.py`, `pipeline_guard.py --gate 4` ครบทั้ง 50 สปรินต์ (`9/9` Wave 4D `PASS`; รวมทั้งเล่ม `138,997.6` คำ) $\rightarrow$ อัปเดต `drafts/drafting-progress.md` + `task.md` $\rightarrow$ **หยุดเชคระยะ**

---

## จุดเชคระยะที่ 5: ระยะที่ 5–6 — รวมบท, ล้างรหัส, บรรณานุกรมรวม และส่งมอบ
- [x] **5.1 [Tier 0 Python]** รวม `drafts/sections/chXX_sec*.md` เป็น `drafts/assembled/ch01.md`–`ch11.md` และรัน `footnote_engine.py` ล้างรหัส `S-YYYY-` / `.md` 100% (`613` เชิงอรรถ, `0` leaks)
- [x] **5.2 [Gate 5 Audit]** รัน `pipeline_guard.py --gate 5` ครบทั้ง 11 บท และคัดลอกเข้า `final/01-บทที่หนึ่ง.md`–`final/11-บทที่สิบเอ็ด.md`
- [x] **5.3 [Tier 0 Python + 1 `pro` Reviewer]** สร้าง `final/references.md` (120 แหล่ง: 3 หมวด Chicago/Turabian 6 + 101 + 13) และ `final/00-สารบัญ.md` (อิงสถิติคำจริง) พร้อมตรวจทานโดย `pro` Reviewer
- [x] **5.4 [Gate 6 Sign-off, Cleanup & Sync]** รัน `count_words.py --project` (`139,295.2` คำ / `696,476` อักขระ) + `pipeline_guard.py --gate 6` (`PASS`) + ตรวจลิงก์ภาพทั้ง 23 ภาพ (`12 SVG + 11 PNG`; `PNG 12` รอโควต้า) + ลบไฟล์ชั่วคราวใน `scratch/` + อัปเดต `task.md` ครบสมบูรณ์ $\rightarrow$ ส่งมอบผลงาน (ยังไม่ commit ตามคำสั่งผู้ใช้)

---

## จุดเชคระยะที่ 6: ขยายชุดภาพประกอบ NanoBanana ครบ 10 ภาพ/บท (Waves V1–V5: +99 PNG รวม 110 PNG)
- [x] **Wave V1 [Ch.10 (10 PNG) + Ch.1 (9 PNG) = +19 PNG]:** ครบสมบูรณ์ 100% — บทที่ 10 (`10/10 PNG`, `11,700.2` คำ) และบทที่ 1 (`10/10 PNG`, `12,048.6` คำ) ผ่าน Gate 4–6 และซิงก์เข้า `final/` เรียบร้อยแล้ว
- [/] **Wave V2 [Ch.11 (10 PNG) + Ch.2 (9 PNG) = +19 PNG]:** สร้าง ตรวจสายตา แปลง และซิงก์บทที่ 11 แล้ว **5 / 10 PNG** (`ch11-01`–`ch11-05`, `14,005.4` คำ, Gate 4–6 `PASS` รวมทั้งเล่ม **`141,522.8` คำ** / `12 SVG + 35 PNG`); เหลือบทที่ 11 อีก 5 ภาพ (`11.6`–`11.10`) และบทที่ 2 (`9` ภาพ) รอโควต้า `image-generator` รีเซ็ต (`RESOURCE_EXHAUSTED` ~21:55 น.)
- [ ] **Wave V3 [Ch.3 (9 PNG) + Ch.4 (8 PNG) = +17 PNG]:** สร้าง ตรวจสายตา แปลง PNG แทรกลง `ch03_sec01..05` และ `ch04_sec01..05` $\rightarrow$ ตรวจ Gate 4–6 & ซิงค์ `final/`
- [ ] **Wave V4 [Ch.5 (9 PNG) + Ch.6 (8 PNG) = +17 PNG]:** สร้าง ตรวจสายตา แปลง PNG แทรกลง `ch05_sec01..04` และ `ch06_sec01..05` $\rightarrow$ ตรวจ Gate 4–6 & ซิงค์ `final/`
- [ ] **Wave V5 [Ch.7 (9 PNG) + Ch.8 (9 PNG) + Ch.9 (9 PNG) = +27 PNG]:** สร้าง ตรวจสายตา แปลง PNG แทรกลง `ch07`, `ch08`, `ch09` $\rightarrow$ ตรวจ Gate 4–6 ครบทั้ง 122 ภาพ (`12 SVG + 110 PNG`) & ซิงค์ `final/00-สารบัญ.md`

---

## จุดเชคระยะที่ 7: ขยายแผนผังเวกเตอร์ SVG เชิงวิเคราะห์ ครบ 3 แผนผัง/บท (Waves S1–S3: +21 SVG รวม 33 SVG)
- [x] **7.0 [Discovery & Approval]** ตรวจสภาพแวดล้อม (`playwright`, `PIL`) สำรวจ 50 สปรินต์ย่อย และได้รับอนุมัติแผน `Option A` (`+21 SVG` บทละ `3 แผนผัง`)
- [x] **Wave S1 (`13`–`19` | Ch.10, Ch.11, Ch.1 = +7 SVG):** สร้าง ตรวจเรนเดอร์ Playwright–สายตา ปรับเลขลำดับบทที่ 11 (`11.1`–`11.3`) ล้างเครื่องหมาย markdown และซิงก์ `sync_chapters.py 10 11 1` ผ่าน Gate 4–6 (`13/13 PASS`, `19 SVG`)
- [x] **Wave S2 (`20`–`27` | Ch.2–Ch.6 = +8 SVG):** สร้าง ตรวจเรนเดอร์ Playwright–สายตา แก้ขอบกราฟ/ล้นข้อความ (`22`, `27`) ปรับเลข `08-shinsen` เป็น `6.3` เพื่อเรียงลำดับ `6.1`–`6.3` และแทรกลงบทที่ 2–6
- [x] **Wave S3 (`28`–`33` | Ch.7–Ch.9 = +6 SVG):** สร้าง ตรวจเรนเดอร์ Playwright–สายตา แก้คำ/ขอบ (`29`, `31`, `33`) ปรับเลข `10` (`8.2`) และ `11` (`9.3`) ซิงก์ `sync_chapters.py 2 3 4 5 6 7 8 9` ผ่าน Gate 4–6 (`37/37 PASS`; รวม **50/50 สปรินต์**, **`144,001.0` คำ / `720,005` อักขระ**, **`613` เชิงอรรถ**, **33 SVG + 35 PNG**, ลิงก์ภาพครบ `68/68` ไม่ขาดหาย) และลบไฟล์ `preview_*.png` ชั่วคราวเรียบร้อย
