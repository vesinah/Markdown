# Implementation Plan (Revised & Locked) — แผนปฏิบัติการวิจัยและผลิตมหาตำรา "ศาลหลวงอิเสะ"

## Goal Description

โครงการ `D:\01_APP\Research\output\2026-11-26_ศาลหลวงอิเสะ` มีเป้าหมายผลิตมหาตำราวิชาการภาษาไทย **11 บท (50 Micro-Sprints, ~127,000 คำ)** พร้อมภาพประกอบ **24 ภาพ** (**SVG 12 แผนผัง + NanoBanana PNG 12 ภาพ**) โดยใช้แหล่งข้อมูลภาษาญี่ปุ่น 100%

ผู้ใช้ยืนยันขอบเขตและแนวทางทั้งหมดแล้ว ได้แก่:
1. **Checkpoint 0:** ซ่อม 6 ไฟล์ OCR เดิม **ควบคู่กับ** สปอว์น `browser` (`flash`) ตามเก็บเอกสารภาษาญี่ปุ่นฉบับเต็มเพิ่มเติมสำหรับ **6 ช่องโหว่ที่ขาดอยู่**
2. **Checkpoint 4:** ยืนยันเป้าหมาย **11 บท / 50 สปรินต์ (~127,000 คำ) + 24 ภาพประกอบ** โดยเดินทีละ Wave (`4A`, `4B`, `4C`, `4D`) และหยุดเชคระยะหลังจบทุก Checkpoint/Wave
3. **การคงไฟล์ถาวรข้ามเซสชัน:** ดูแล `implementation-plan.md` และ `task.md` ไว้ใน `D:\01_APP\Research\output\2026-11-26_ศาลหลวงอิเสะ\` โดยอัปเดตทุกจุดเชคระยะเพื่อรองรับการเริ่มเซสชันใหม่เพื่อลด Context Window

```mermaid
flowchart TD
    CP0["Checkpoint 0: ย้ายแผนเข้าโฟลเดอร์งาน + ซ่อม OCR 6 ไฟล์<br/>+ ฮาร์เวส 6 ช่องโหว่ (1 browser flash) + อัปเดต 42 Dossiers"] --> CP1
    CP1["Checkpoint 1: Dossier ชุดแรก 19+ แหล่ง + เอกสารเติม 6 จุด<br/>(2-3 Persistent flash Workers via run_workflow)"] --> CP2
    CP2["Checkpoint 2: Dossier ชุดกลาง 28 แหล่ง (Ch.4,8,10,11)<br/>(3 Persistent flash Workers via run_workflow)"] --> CP3
    CP3["Checkpoint 3: เอกสารยักษ์ 4 ฉบับ + คัมภีร์โบราณ 18 แหล่ง + ขยาย/ซ่อม Dossiers<br/>(Python Slicer + max 2 pro Workers + Gate 3 100%)"] --> CP4A
    CP4A["Wave 4A: บทที่ 1-3 (13 Sprints + 4 SVG + 3 PNG)<br/>(max 2 pro Writers + image-generator + Gate 4)"] --> CP4B
    CP4B["Wave 4B: บทที่ 4-6 (14 Sprints + 4 SVG + 5 PNG)<br/>(max 2 pro Writers + image-generator + Gate 4)"] --> CP4C
    CP4C["Wave 4C: บทที่ 7-9 (14 Sprints + 3 SVG + 3 PNG)<br/>(max 2 pro Writers + image-generator + Gate 4)"] --> CP4D
    CP4D["Wave 4D: บทที่ 10-11 (9 Sprints + 1 SVG + 1 PNG)<br/>(2 pro Writers + image-generator + Gate 4)"] --> CP5
    CP5["Checkpoint 5: รวมบท footnote_engine ล้างรหัส บรรณานุกรมรวม Gate 5-6"]
```

---

## Architecture: กฎการจัดสรร Model Tiering, Concurrency และ Context Caching

| ระดับ (Effort Tier) | เครื่องมือ / Model | ใช้กับงานประเภทใด | เหตุผลการออกแบบ (Token, Cache & Quota) |
|:---|:---|:---|:---|
| **Tier 0: Zero-Token Engine** | สคริปต์ Python ใน `.agent/scripts/` และ `scratch/` | ซ่อม OCR/PyMuPDF, ดาวน์โหลด PDF จาก URL ที่ `browser` หาได้, หั่นสารบัญไฟล์ยักษ์ (`281p`, `135p`, `95p`, `66p`), `quote_extractor.py`, `verify_dossier.py`, `claim_entailment_verifier.py`, `footnote_engine.py`, `count_words.py`, `pipeline_guard.py`, อัปเดตตารางความก้าวหน้า | ใช้ **0 โทเค่น**, แม่นยำเชิงกลไก 100%, เอเจนท์กลางไม่ต้องอ่านไฟล์ดิบ |
| **Tier 1: Fast Batch Worker** | `invoke_subagent` (`TypeName="browser"`, `Model="flash"`) และ `run_workflow` (`model="flash"`) | สืบค้นแหล่งญี่ปุ่น 6 ช่องโหว่ (CP0); อ่านบทความวิจัยปกติ (2–35 หน้า) และสร้าง Source Analysis Dossier 4 ส่วน (CP1 & CP2) | ลดการใช้โควต้า 5 ชั่วโมงอย่างมาก; จัดกลุ่มเป็น **Persistent Multi-Turn Workers** (จำกัดสูงสุด **3 ตัวพร้อมกัน**) |
| **Tier 2: Deep Synthesis & Visual** | `run_workflow` (`model="pro"`) และ `image-generator` | เอกสารยักษ์/คัมภีร์โบราณ 4 ฉบับ + คัมภีร์อิเสะชินโต (CP3); **ยกร่าง 50 Micro-Sprints** (Waves 4A–4D); **ออกแบบ 12 SVG**; **เจน 12 NanoBanana PNG** (`image-generator`) | ใช้ `pro` เฉพาะงานซับซ้อนทางวิชาการและการเขียนตำรา; **คุมเพดานขนานสูงสุด 2 `pro` Worker ต่อรอบ** |
| **Tier 3: Thin Coordinator** | เอเจนท์กลาง (Session ปัจจุบัน หรือ Session ใหม่) | คุม Gate, สปอว์นงานทีละ Checkpoint/Wave, อัปเดต `task.md` + Ledgers, รายงานหยุดเชคระยะกับผู้ใช้ | **ห้ามอ่าน `extracted-texts/*.md` ทั้งไฟล์ หรือเขียนสปรินต์เองในแชทกลาง** |

### กลยุทธ์รักษา Prompt Cache (ลด Cold-Start 66 รอบเหลือ ~9 รอบ)
- ใช้ `a = agent(...)` แบบ **Multi-Turn Persistent Worker** ใน `run_workflow`: 1 Worker อ่านเอกสารต่อเนื่อง 2–5 รอบในหมวดวิชาการเดียวกัน ทำให้ `dossier-template.md`, `glossary.md`, และบริบทคำศัพท์ติด Cache ตลอด
- ในระยะที่ 4 ใช้ **1 Persistent Writer (`pro`) ต่อ 1 บท** เขียนเรียง `sec01` $\rightarrow$ `secNN` ในบทสนทนาเดียว เพื่อให้ชุด Dossier ของบทนั้นและสำนวนวิชาการติด Cache ต่อเนื่องทุกสปรินต์

---

## Checkpoints Overview (CP0–CP5)

### Component 0: จุดเชคระยะที่ 0 — ซ่อม OCR 6 ไฟล์, ฮาร์เวส 6 ช่องโหว่ และตั้งบัญชี 42 Dossiers
1. **ซ่อม 6 ไฟล์ใน `research-notes/extracted-texts/`:**
   - ดึง Text Layer / จัดลำดับข้อความใหม่สำหรับ `S-1974-yoshino-01.md` (24p), `S-1975-yoshino-01.md` (15p), `S-1976-yoshino-01.md` (27p)
   - รัน OCR แยกคอลัมน์ / แนวตั้ง `-l jpn_vert` (timeout สูงขึ้น) ให้ครบทุกหน้าสำหรับ `S-2008-sengu-01.md` (5p), `S-1992-maruyama-01.md` (15p), `S-2008-kato-01.md` (6p)
   - คง `S-0927-engishiki-05.md` ตามเดิมเพื่อให้ Dossier ที่ผ่าน Gate 3 แล้วคงสถานะ `PASS`
2. **ฮาร์เวส 6 ช่องโหว่ภาษาญี่ปุ่น (`1 browser flash` + Python):**
   - (1) พันธุ์ข้าว *อิเสะฮิคาริ* (`イセヒカリ`), (2) *เอ็งงิชิกิ บรรพ 4 ไดจิงงูชิกิ* (UTF-8 สะอาด), (3) รายงานขุดค้น *ไซกูอาโตะ* (`Nabunken`), (4) ศิลปกรรม *ชินโป* (`金工・漆工・螺鈿・染織`), (5) พืชพรรณป่า *คีวอิกิริน*, (6) คติชน *โอคิฮิกิ* (`お木曳き` / `白石持ち`)
   - หากติด Paywall ลง `research-notes/manual-handoff.md` (Zero-Abstract Rule)
3. **ตั้งบัญชี 42 Dossiers เดิม** ลง `research-notes/reading-progress.md`

### Component 1: จุดเชคระยะที่ 1 — Dossier ชุดแรก (Ch.1, 2, 5, 6, 7, 11 | 19 แหล่งเดิม + 13 แหล่งใหม่จาก CP0)
- **3–4 Persistent Workers:**
  - `1A` (`flash`, 2 Turns): โบรชัวร์และรายงานสั้น 10 ฉบับ
  - `1B` (`flash`, 3 Turns): บทความวิจัย 9 ฉบับ (รวม `S-1974/75/76-yoshino-01` ที่ซ่อมแล้ว)
  - `1C` (`flash`, 3 Turns): เอกสารเสริมช่องโหว่ขนาดสั้น–กลาง 11 ฉบับ (`S-2009-ueda-01`, `S-2021-tomita-01`, `S-2018-yamaguchi-01`, `S-2024-noguchi-01`, `S-2014-sasao-01`, `S-2014-hayashi-02`, `S-2026-isejingu-shinpo-web`, `S-2025-mlit-flora`, `S-2025-env-flora`, `S-1951-sakurai-01`, `S-2025-itai-01`)
  - เอกสารเสริมขนาดใหญ่ 2 ฉบับจาก CP0 (`S-2025-meiwa-01` 90p และ `S-2024-niwa-01` 152p): หั่นสารบัญด้วย Python แล้วจัดทำในชุด `1D` หรือส่งต่อเข้าชุดเอกสารขนาดใหญ่ใน CP3 ตามความเหมาะสมของโทเค่น $\rightarrow$ `verify_dossier.py` $\rightarrow$ อัปเดต `reading-progress.md` + `task.md` $\rightarrow$ **หยุดเชคระยะ**

### Component 2: จุดเชคระยะที่ 2 — Dossier ชุดกลาง (Ch.4, 8, 10, 11 | 28 แหล่ง)
- **3 Persistent `flash` Workers** (`2A` สถาปัตยกรรม/ช่าง/กิชิกิ 9 ฉบับ 3 Turns; `2B` นักบวช/ออนชิ/ยามาดะ 11 ฉบับ 3 Turns; `2C` คติชน/การจาริก/วรรณกรรม 8 ฉบับ 3 Turns) $\rightarrow$ `verify_dossier.py` $\rightarrow$ อัปเดต `reading-progress.md` + `task.md` $\rightarrow$ **หยุดเชคระยะ**

### Component 3: จุดเชคระยะที่ 3 — เอกสารยักษ์ คัมภีร์โบราณ ขยาย `isejingu-web` และปิด Gate 3
- **Tier 0 Python Slicer:** หั่นสารบัญ/ตอนของ `S-2018-ritsumei-01` (281p), `S-2015-tanito-01` (135p), `S-2016-sano-01` (95p), `S-2017-sano-01` (66p) และส่วน Ch.6–11 ของ `S-2026-isejingu-web.md`
- **คุมขนานสูงสุด 2 `pro` Workers:** รอบ 3.1 (`3A` คัมภีร์โบราณ/กิชิกิโจ || `3B` เทววิทยาอิเสะชินโต/ชินบุตสึคากูริ), รอบ 3.2 (`3C` วิทยานิพนธ์ออนชิ + ขยาย `S-2026-isejingu-web-ch06_11.md` + เสริม 6 Dossiers เดิมที่ยังบาง)
- รัน `pipeline_guard.py --gate 3` ผ่าน 100%, อัปเดต `reading-progress.md`, `glossary.md`, `task.md` $\rightarrow$ **หยุดเชคระยะใหญ่**

### Component 4: จุดเชคระยะที่ 4 — ยกร่าง 50 Micro-Sprints & 24 ภาพประกอบ (Waves 4A–4D)
- **Context Sandboxing 100%:** Dossier-Driven Only (ห้ามอ่าน `pdf/` หรือ `extracted-texts/`), **1 Persistent Writer (`pro`) ต่อ 1 บท**, รันสูงสุด **2 Chapter Writers พร้อมกัน** + `image-generator` + SVG Builder
  - **Wave 4A:** บทที่ 1–3 (13 สปรินต์, ~32,000 คำ) + 4 SVG (`01`–`04`) + 3 PNG (`01`–`03`)
  - **Wave 4B:** บทที่ 4–6 (14 สปรินต์, ~37,000 คำ) + 4 SVG (`05`–`08`) + 5 PNG (`04`–`08`)
  - **Wave 4C:** บทที่ 7–9 (14 สปรินต์, ~35,000 คำ) + 3 SVG (`09`–`11`) + 3 PNG (`09`–`11`)
  - **Wave 4D:** บทที่ 10–11 (9 สปรินต์, ~23,000 คำ) + 1 SVG (`12`) + 1 PNG (`12`)
- จบทุก Wave รัน `count_words.py`, `claim_entailment_verifier.py`, `pipeline_guard.py --gate 4` $\rightarrow$ อัปเดต `drafts/drafting-progress.md` + `task.md` $\rightarrow$ **หยุดเชคระยะ**

### Component 5: จุดเชคระยะที่ 5 — รวมบท, ล้างรหัส, บรรณานุกรมรวม และส่งมอบ (Stage 5–6)
- รวม `chXX_sec*.md` $\rightarrow$ `drafts/assembled/ch01..11.md` $\rightarrow$ `footnote_engine.py` $\rightarrow$ `pipeline_guard.py --gate 5` $\rightarrow$ `final/01..11` + `final/references.md` + `final/00-สารบัญ.md` (ตรวจด้วย `1 pro Reviewer`) $\rightarrow$ `count_words.py --project` + `pipeline_guard.py --gate 6` $\rightarrow$ ส่งมอบ

---

## โปรโตคอลเริ่มเซสชันใหม่และแนวทางปฏิบัติต่อผู้ใช้เป็นขั้น ๆ

หากต้องการเริ่มแชทใหม่เพื่อล้าง Context Window ให้สั่งในแชทใหม่ว่า:
> `"ทำต่อโปรเจกต์ D:\01_APP\Research\output\2026-11-26_ศาลหลวงอิเสะ โดยอ่าน implementation-plan.md และ task.md ก่อน"`

เอเจนท์จะอ่านเฉพาะ **4 ไฟล์แกน** (`implementation-plan.md`, `task.md`, `glossary.md`, และ Ledger ประจำระยะ `reading-progress.md` หรือ `drafts/drafting-progress.md`) แล้วสานต่อจาก `[ ]` ถัดไปได้ทันทีโดยไม่สูญเสียความคืบหน้า
