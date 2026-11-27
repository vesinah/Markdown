# พิมพ์เขียววิศวกรรม: พัฒนา Ground Truth Studio และสะพานสู่ AI HTR Runtime ในโปรแกรมเหมรังษี

> **สถานะสถาปัตยกรรม:** **🚧 แผนอนาคต / Design Blueprint (ยังไม่เริ่มสร้างโมดูล `gt-studio` ในซอร์สโค้ดรุ่นปัจจุบันตาม `package.json` — สำหรับวิธีปฏิบัติงานบนเหมรังษีวันนี้ ดูที่ [`07_HEMRANGSRI_TODAY_PRACTITIONER_SOP.md`](07_HEMRANGSRI_TODAY_PRACTITIONER_SOP.md))**  
> **วัตถุประสงค์:** วางพิมพ์เขียวสถาปัตยกรรมซอฟต์แวร์สำหรับพัฒนา **เป้าหมายที่ 2 (Ground Truth Studio)** และวางรากฐานเชื่อมต่อสู่ **เป้าหมายที่ 3 (Offline AI HTR Runtime)** บนพื้นฐานซอร์สโค้ดจริงของโปรแกรมเหมรังษี โดยปฏิบัติตามกฎเหล็กทั้งหมดใน [`AGENTS.md`](../../AGENTS.md)

---

## 1. รายงาน Audit สินทรัพย์ซอร์สโค้ดจริงและจุดบกพร่องที่ต้องซ่อมก่อนต่อยอด

จากการตรวจทานซอร์สโค้ดจริงของเหมรังษีใน 7 ระบบย่อย พบว่าโปรเจกต์มีรากฐานด้านการตัดบรรทัดโค้ง ปริวรรต และฐานข้อมูลที่แข็งแกร่งมาก **แต่มีจุดบกพร่องเชิงตรรกะและข้อจำกัดเฉพาะจุดที่ต้องแก้ไขก่อนสร้าง GT Studio** ดังนี้:

| ระบบย่อยในเหมรังษี | พิกัดซอร์สโค้ดที่ตรวจจริง | สิ่งที่มีอยู่แล้วและใช้ต่อยอดได้ | จุดบกพร่องวิกฤต / ช่องว่างที่ต้องแก้ไข |
|---|---|---|---|
| **1. `PL-CurvSeam` Line & Polygon Detector** | [`plCurvDetector.ts`](../../src/renderer/src/workers/plCurvDetector.ts), [`plCurvPolygonExporter.ts`](../../src/renderer/src/workers/plCurvPolygonExporter.ts), [`plCurvLayout.ts`](../../src/renderer/src/workers/plCurvLayout.ts) | ผลิต Polyline Baseline 8–18 จุด + RDP Polygon ในพิกัด Native ได้แม่นยำ | (1) `plCurvDetector.ts` (บรรทัด 70–73) คำนวณ `expandUp`/`expandDown` อิงจุดกึ่งกลางเส้นตรงหัว-ท้าย ทำให้ค่าขยายบวมเมื่อใบลานโก่ง<br>(2) `plCurvLayout.ts` (บรรทัด 236–273) ข้ามการแยกคอลัมน์เมื่อ `leafAspect >= 8.5` และยังไม่ตรวจจับรูร้อยสายสนอง (`◯`) กลางบรรทัด |
| **2. Sharp Crop & Polygon Inpainting** | [`imageProcessingService.ts`](../../src/main/services/imageProcessingService.ts), [`snippetIpcService.ts`](../../src/main/services/snippet/snippetIpcService.ts), [`snippetBatchService.ts`](../../src/main/services/snippet/snippetBatchService.ts), [`imageCropNativeService.ts`](../../src/main/services/imageCropNativeService.ts), [`deskewGeometry.ts`](../../src/main/services/deskewGeometry.ts) | มี `applyPolygonInpaintSharp` และ `createDeskewedSnippetPipeline` | **วิกฤต 3 ประการ:**<br>(1) ท่อตัด Snippet ทั้ง 3 แห่งสั่ง `effectiveCropMode = baseline ? 'rect' : lineCropMode` จึง**ข้าม Polygon Inpainting ทันทีเมื่อมี `baseline`**<br>(2) `imageCropNativeService.ts` (บรรทัด 79–98) นำ Polygon ที่ยังไม่หมุนไปมาส์กทับภาพที่หมุนด้วย `rect.angle` แล้ว ทำให้หน้ากากเบี้ยว<br>(3) `deskewGeometry.ts` หมุนได้เฉพาะเส้นตรง ยังไม่มี **Curved Baseline Rectification (Piecewise Strip / TPS Unwarp)** |
| **3. Baseline UI Editor** | [`BaselineCropHandler.tsx`](../../src/renderer/src/components/shared/crop/handlers/BaselineCropHandler.tsx), [`OSDCropOverlay.tsx`](../../src/renderer/src/components/shared/crop/overlays/OSDCropOverlay.tsx) | เรนเดอร์และลากปรับทุกจุดใน `screenBaseline` + วาด Polyline ผ่าน `<SharedCropPath>` ได้อยู่แล้ว | (1) `getBaselineCenter`/`getBaselineAngle` ใช้เพียงจุดแรกและจุดสุดท้ายของเส้น (ควรวาง Expand Handle บนจุดกึ่งกลางเส้นโค้งจริง)<br>(2) ยังไม่มีคำสั่งคลิกเพิ่ม/ลบจุดกลาง (Insert/Delete Node) และไม่มีปุ่ม **Split at Binding Hole (`◯`)** |
| **4. Data Model & SQLite Persistence** | [`bannwiphat.types.ts`](../../src/shared/types/models/bannwiphat.types.ts), [`transliteration.types.ts`](../../src/shared/types/models/transliteration.types.ts), [`bannwiphatRepository.ts`](../../src/main/services/db/repository/bannwiphatRepository.ts), [`projectSaverBlobSerializer.ts`](../../src/main/services/db/projectSaverBlobSerializer.ts), [`projectMetaUtils.ts`](../../src/renderer/src/store/slices/project/projectMetaUtils.ts), [`projectRegistry.ts`](../../src/renderer/src/store/core/projectRegistry.ts) | เชื่อม `BannwiphatItem ↔ TransliterationLine` สองทาง; `bannwiphatRepository` & Blob Serializer เก็บฟิลด์เสริมในคอลัมน์ `metadata` JSON อัตโนมัติ | (1) ยังไม่มีฟิลด์ `GtLineMetadata` และ `GtProjectConfig`<br>(2) `BannwiphatItem.rect.angle` ไม่ได้ถูกเซฟลงคอลัมน์แยก (ต่างจาก `Annotation`) ต้องอิง `baseline.angle` หรือบันทึกเสริมใน `metadata`<br>(3) `Annotation` ยังไม่มี `bannwiphatLineId` สำหรับ Traceability เมื่อทำ Component Bank |
| **5. Transliteration Syntax, Normalizers & Export** | [`syntaxCleaners.ts`](../../src/renderer/src/utils/transliteration/syntaxCleaners.ts), [`bracketSyntaxRules.ts`](../../src/renderer/src/utils/transliteration/bracketSyntaxRules.ts), [`stackedSyntaxRules.ts`](../../src/renderer/src/utils/transliteration/stackedSyntaxRules.ts), [`directionalSyntaxRules.ts`](../../src/renderer/src/utils/transliteration/directionalSyntaxRules.ts), [`thaiNormalizer.ts`](../../src/renderer/src/services/transliteration/engine/normalizers/thaiNormalizer.ts), [`khmerNormalizer.ts`](../../src/renderer/src/services/transliteration/engine/normalizers/khmerNormalizer.ts), [`transliterationExportService.ts`](../../src/renderer/src/services/transliteration/transliterationExportService.ts) | ไวยากรณ์ปริวรรตครบทุกกฎรวมลูกศร 6 ทิศ (`↖ ↑ ↗ ↙ ↓ ↘`) + `stripTransliterationSyntax` | (1) ห้ามใช้ `thaiNormalizer.ts` (แตก `ำ` + ไม่มีพินทุ) หรือ `khmerNormalizer.ts` (เฉพาะ Unicode เขมร) กับโหมด `thai-khom`<br>(2) `buildVisualExportLines` ไม่ส่ง `polygon` และ `lineCropMode`<br>(3) ไฟล์ใน `corpora/` ([`paliTipitakaCorpus.ts`](../../src/renderer/src/services/transliteration/engine/corpora/paliTipitakaCorpus.ts), [`historicalInscriptionsCorpus.ts`](../../src/renderer/src/services/transliteration/engine/corpora/historicalInscriptionsCorpus.ts)) และ [`thaiLinguisticData.ts`](../../src/renderer/src/services/transliteration/engine/trie/thaiLinguisticData.ts) เป็นเพียง Test Fixtures เล็กๆ ใช้สร้าง `KenLM` ไม่ได้ |
| **6. `Intranetr` Component Harvester** | [`15_INTRANETR_OCR_DEV_GUIDE.md`](../features/15_INTRANETR_OCR_DEV_GUIDE.md) | มี Polygon Masking, Batch Review Grid, Tiered Temp Cache, Worker Pool | พร้อมต่อยอดเป็น **Component Bank Harvester** ส่งชิ้นส่วนอักขระจริงให้โรงงานสังเคราะห์ `CURIO` + `SADA` |
| **7. AI HTR Runtime & IPC** | [`package.json`](../../package.json), [`src/main/ipc/index.ts`](../../src/main/ipc/index.ts), [`safeIpcHandler.ts`](../../src/main/ipc/safeIpcHandler.ts) | มีระบบ `registerSafeIpcHandler` เป็นมาตรฐานเดียว | ยังไม่มี `onnxruntime` และ IPC สำหรับ GT Studio Export / HTR Inference |

---

## 2. สถาปัตยกรรมโมดูล "Ground Truth Studio" (สอดคล้องกับกฎเหล็ก `AGENTS.md` 100%)

การออกแบบโมดูลใหม่ยึดหลัก **Strict DAG Layer Boundary**, **Zero-Schema-Breakage**, **Project-Bound Store Isolation**, และ **SLOC ≤ 400 / Hook ≤ 150**:

```mermaid
flowchart TD
    Shared["src/shared/types/\nmodels/gtStudio.types.ts\nipc/gtStudio.ipc.types.ts"] --> Main["src/main/services/gt-studio/\ngtLineRectifierService.ts (Inpaint->Unwarp->PNG)\ngtExportOrchestrator.ts\npageXml2019Serializer.ts"]
    Shared --> Preload["src/preload/\nExpose typed gtStudio & htr APIs"]
    Shared --> RendererEngine["src/renderer/src/modules/gt-studio/engine/\ndiplomaticToHtrSanitizer.ts\nkhomClusterCanonicalizer.ts\ngtPreFlightValidator.ts\nstratifiedSplitter.ts\nforcedAlignmentHelper.ts"]
    Main --> Ipc["src/main/ipc/gtStudioHandlers.ts\n(ผ่าน registerSafeIpcHandler เท่านั้น)"]
    Ipc <--> Preload
    Preload <--> RendererStore["src/renderer/src/modules/gt-studio/store/\nuseGtStudioStore.ts (ลงทะเบียน resetAllStores.ts)\n+ useProjectStore (CONSOLIDATED_CORE_PROJECT_KEYS)"]
    RendererEngine --> RendererUI["src/renderer/src/modules/gt-studio/components/\nWorkbench (Virtualizer) + Charset Dashboard\n+ Hole-Split Canvas + Export Wizard"]
    RendererStore --> RendererUI
```

### 2.1 Shared Contracts (`src/shared/types/`)

#### `src/shared/types/models/gtStudio.types.ts` (Zero SQLite Schema Breakage)
เก็บข้อมูล GT ระดับบรรทัดไว้ใน **`BannwiphatItem.metadata.gt`** (อาศัยกลไก JSON serialization ที่ [`bannwiphatRepository.ts`](../../src/main/services/db/repository/bannwiphatRepository.ts) และ [`projectSaverBlobSerializer.ts`](../../src/main/services/db/projectSaverBlobSerializer.ts) รองรับอยู่แล้ว) และเก็บการตั้งค่าระดับโปรเจกต์ใน `Project` โดยลงทะเบียนคีย์ใน **`CONSOLIDATED_CORE_PROJECT_KEYS`** ([`projectMetaUtils.ts`](../../src/renderer/src/store/slices/project/projectMetaUtils.ts)):

```typescript
export type GtScriptMode = 'thai-khom' | 'khmer-unicode';

export type GtLineStatus =
  | 'draft'
  | 'ai_suggested'
  | 'needs_review'
  | 'verified_gold'
  | 'damaged_skip'
  | 'excluded';

export type GtDatasetSplit = 'unassigned' | 'train' | 'val' | 'test';

export type SegmOntoZoneType =
  | 'MainZone'
  | 'MarginTextZone'
  | 'NumberingZone'
  | 'GraphicZone'
  | 'DropCapitalZone'
  | 'DamageZone';

export type SegmOntoLineType =
  | 'DefaultLine'
  | 'InterlinearLine'
  | 'HeadingLine';

// หมายเหตุ SegmOnto: ใช้ GraphicRegion + DamageZone:hole แทน BindingHole และใช้ MarginTextZone + DefaultLine แทน MarginalLine เพื่อให้ผ่าน htrvx --segmonto
// Backlog Phase 0 ที่ตรวจเพิ่มจากซอร์สโค้ดจริง: (1) imageProcessingService.ts#L542 (lum > 70 && lum < 248 บนสมุดไทยดำ), (2) plCurvDetector.ts#L68 (dx === 0 -> 0°),
// (3) syntaxCleaners.ts#L57-122 (ไม่ลบ sup/b/br), (4) thaiRenderer.ts#L191 (Logical vs Visual), (5) khmerNormalizer.ts#L34-39 (ขาด UTN #61) — ดูรายละเอียดใน 10_KHOM_AND_ANCIENT_THAI_MULTISCRIPT_SPEC.md

export type GtSurfaceType =
  | 'palm_leaf_inked'
  | 'palm_leaf_uninked'
  | 'samut_black_chalk'
  | 'samut_black_gold'
  | 'samut_white_degraded';

export type GtPolarityMode = 'dark_on_light' | 'light_on_dark';

export type GtOrientationType =
  | 'horizontal_straight'
  | 'diagonal_or_vertical'
  | 'curved_or_folded';

export interface GtLineMetadata {
  readonly status: GtLineStatus;
  readonly split: GtDatasetSplit;
  readonly segmOntoZoneType: SegmOntoZoneType;
  readonly segmOntoLineType: SegmOntoLineType;
  readonly surfaceType?: GtSurfaceType;
  readonly polarityMode?: GtPolarityMode;
  readonly orientationType?: GtOrientationType;
  readonly parentLineId?: string;
  readonly anchorWordIndex?: number;
  readonly htrTargetOverride?: string;
  readonly scribeHandId?: string;
  readonly aiPrediction?: string;
  readonly aiConfidence?: number;
  readonly sanitizerWarnings?: readonly string[];
  readonly reviewedAt?: string;
}

export interface GtProjectConfig {
  readonly scriptMode: GtScriptMode;           // ค่าเริ่มต้น: 'thai-khom'
  readonly defaultSurfaceType: GtSurfaceType;  // ค่าเริ่มต้น: 'palm_leaf_inked'
  readonly illuminationFlatten: boolean;       // ปรับแสงพื้นผิวลดเงามืด (DocRes P_diff style)
  readonly normalizePolarity: boolean;         // กลับขั้วสมุดไทยดำเมื่อส่งเข้าโมเดลเดียว
  readonly charsetPath?: string;               // พาธไฟล์ khom_rec_charset.json
  readonly cropHeightPx: 64 | 80;              // ค่าเริ่มต้น: 64
  readonly marginTopRatio: number;             // ค่าเริ่มต้น: 0.30
  readonly marginBottomRatio: number;          // ค่าเริ่มต้น: 0.40
  readonly holePolicy: 'split' | 'token';      // ค่าเริ่มต้น: 'split'
  readonly splitStrategy: 'manuscript' | 'folder';
}
```

#### `src/shared/types/ipc/gtStudio.ipc.types.ts`
กำหนดสัญญา IPC แบบ Type-Safe (ไม่มี `any`):
- `gt:loadCharset` — อ่านและตรวจสอบโครงสร้าง `khom_rec_charset.json`
- `gt:cropPreviewRectified` — ตัดภาพบรรทัดตัวอย่างด้วยท่อใหม่ (`Inpaint → Unwarp → PNG`) ส่งกลับเป็น Buffer/Data URL ให้ Workbench แสดงพรีวิว
- `gt:exportDataset` — สั่ง Export ชุดข้อมูลทั้ง 4 รูปแบบ (`cluster-ctc-bundle`, `page-xml-2019`, `hf-vlm-jsonl`, `component-bank`) พร้อม Progress Channel และ Cancellation
- `gt:validatePageXml` — ตรวจความสอดคล้องของ XML ที่ส่งออกเบื้องต้น
- *(ระยะที่ 4 — เป้าหมายที่ 3)* `htr:loadModel`, `htr:recognizeBatch`, `htr:unloadModel`

### 2.2 Pure Engine ฝั่ง Renderer (`src/renderer/src/modules/gt-studio/engine/`)
เขียนเป็น Pure TypeScript 100% (ทดสอบด้วย Vitest ได้รวดเร็วโดยไม่ต้อง Mock Electron/DOM):
1. **`diplomaticToHtrSanitizer.ts`:**
   - เรียก `stripTransliterationSyntax()` ก่อนเสมอ
   - ประมวลผลกฎจาก `bracketSyntaxRules.ts`, `stackedSyntaxRules.ts`, และ `directionalSyntaxRules.ts` (รวมลูกศร 6 ทิศ `↖ ↑ ↗ ↙ ↓ ↘`)
   - คืนค่า `{ htrTarget: string; warnings: SanitizerWarning[]; suggestedLineType?: SegmOntoLineType; suggestedStatus?: GtLineStatus }`
2. **`khomClusterCanonicalizer.ts`:**
   - แยกการทำงานตาม `scriptMode` (`'thai-khom'` vs `'khmer-unicode'`) อย่างเด็ดขาด
   - คืนค่า `{ canonicalText: string; clusters: string[]; oovClusters: string[] }` และฟังก์ชัน `computeGraphemeCer(pred, gt)` (`gCER`)
3. **`gtPreFlightValidator.ts`:**
   - ตรวจ Pre-Flight QA 7 ด่านครบถ้วน (Image Bounds, Margin/Polygon, CTC Timestep Feasibility, Zero-OOV, Status Purity `verified_gold`, Zero Data Leakage ข้าม `train/val/test`, Reading Order & `InterlinearLine` Relations)
4. **`stratifiedSplitter.ts`:**
   - แบ่ง `Train/Val/Test` (80/10/10) ระดับผูกคัมภีร์/โฟลเดอร์ พร้อมคำนวณการกระจายตัวของคลัสเตอร์หายากและรายงาน `scribeHandId` สำหรับ Equal-per-Hand Pool Sampling
5. **`forcedAlignmentHelper.ts`:**
   - จับคู่ข้อความปริวรรตที่มีอยู่แล้วใน `TransliterationEntry` เข้ากับบรรทัดที่ `PL-CurvSeam` ตรวจจับได้ แล้วคำนวณ Anomaly Score (`|clusterCount - expectedClustersFromWidth|`) เพื่อชี้จุดที่อาจเลื่อนให้ผู้วิจัยตรวจทันที

### 2.3 Main Process Services & Safe IPC (`src/main/services/gt-studio/`)
1. **`gtLineRectifierService.ts` (แก้บั๊กท่อ Sharp เดิม + รองรับทุกพื้นผิวและมุม `0°–360°`):**
   - ขั้นตอนที่ 1: ตัด Stage-1 Padded Crop ในพิกัด Native (รองรับทั้งภาพปกติและภาพ Normal/Relighted ที่ส่งออกจาก **CloudRTI** สำหรับใบลานไม่ลงหมึก)
   - ขั้นตอนที่ 2: ทำ **Adaptive Background-Color `applyPolygonInpaintSharp` ในพิกัด Native ก่อนเสมอ** โดยคำนวณสีพื้นหลังมัธยฐานรอบขอบในของกรอบบรรทัดนั้นจริง — สมุดไทยดำถมสีดำ/เทาเข้ม, ใบลานถมสีน้ำตาลลาน (ห้าม Hardcode สีขาว `255` เพื่อไม่ให้เกิดขอบปะผิดขั้วสี)
   - ขั้นตอนที่ 3: เลือกดัดเรขาคณิตตามเวกเตอร์ทิศทางการอ่าน `baseline.points[0 → n]`:
     - *บรรทัดตรง / เอียงทแยง `30°–60°` / แนวตั้ง `90°` / กลับหัว `180°`:* **Full `0°–360°` Directed Affine Rotation** ($\theta = -\text{atan2}(y_n - y_0, x_n - x_0)$)
     - *บรรทัดโค้งงอ / คร่อมรอยพับสมุดไทย:* **Piecewise Strip Affine / TPS Arc-Length Unwarp** ตามจุด 8–18 จุดของ Baseline (และมีจุดเชื่อมต่อ Optional Page-Level Pre-Dewarp ด้วย `UVDoc`/`docuwarp` ONNX สำหรับหน้าสมุดไทยถ่ายมือถือที่ยับ/โค้งหนักใน Phase 2/4)
   - ขั้นตอนที่ 4: **(ทางเลือกที่ไม่ทำลายลายเส้น — ห้าม Hard Binarize)** หากเปิด `illuminationFlatten` ให้ลดเงามืดพื้นผิวด้วยสูตรแนว `DocRes` (`P_diff = 255 - |I - P_bg|`) และหากเป็น `light_on_dark` ที่เปิด `normalizePolarity` ให้กลับขั้วความสว่าง (Invert Grayscale หรือ CIE Lab L-Channel สำหรับอักษรรงทอง/หรดาล)
   - ขั้นตอนที่ 5: ปรับสเกลความสูง `cropHeightPx` (`64` หรือ `80` px) แล้วบันทึกเป็น **Lossless PNG**
2. **`gtExportOrchestrator.ts` & `pageXml2019Serializer.ts`:**
   - ลงทะเบียนผ่าน `registerSafeIpcHandler` ใน `src/main/ipc/gtStudioHandlers.ts`
   - ใช้ `sharpCoordinator` (`priority: 'background'`) เพื่อไม่ให้บล็อกการซูมภาพความละเอียดสูงบน OpenSeadragon UI
   - สร้าง `PAGE-XML 2019-07-15` ที่ตรงตาม XSD + SegmOnto (`custom="structure {type:...;}"`, `custom="readingOrder {index:...;}"`) และไฟล์ `htr-united.yml`

### 2.4 State Store & UI Studio (`src/renderer/src/modules/gt-studio/`)
- **`useGtStudioStore.ts`:** กำหนดเป็น **Project-Bound Store** (ต้องมี `resetState()` และลงทะเบียนใน [`resetAllStores.ts`](../../src/renderer/src/store/core/resetAllStores.ts) — **ห้ามแตะ Application-Level Singletons เช่น `useIiifServerStore` โดยเด็ดขาด**) เก็บเฉพาะสถานะ UI ชั่วคราว (ตัวกรอง, รายการที่เลือก, ผล Pre-Flight Report, Progress Export) ส่วนข้อมูล GT ถาวรบันทึกผ่าน `useProjectStore`
- **4 หน้าจอหลัก (ยึด SLOC ≤ 400 บรรทัด/ไฟล์, Hook ≤ 150 บรรทัด, Zero `console.*`, และใช้ `@tanstack/react-virtual`):**
  1. **GT Curation & QA Workbench:** ตาราง Virtualized 4 คอลัมน์ — (ก) พรีวิวภาพ Rectified จริงพร้อมเส้น Margin บน/ล่าง, (ข) Diplomatic Text ต้นฉบับ, (ค) HTR Target + **Cluster Pills** (แถบสีไฮไลต์คลัสเตอร์ที่ตรวจพบ OOV หรือสระสลับลำดับทันที), (ง) ปุ่มคีย์ลัดควบคุมสถานะ (`[G]` Verified Gold, `[R]` Needs Review, `[D]` Damaged Skip, `[S]` Split Hole)
  2. **Charset & Long-Tail Coverage Dashboard:** แสดง Coverage Heatmap ของคลัสเตอร์ทั้ง 5,500 รูปแบบใน `khom_rec_charset.json` และส่งออกรายการ Zero-shot/Low-shot Clusters ให้โรงงานสังเคราะห์
  3. **Multi-Point Baseline & Hole-Split Canvas Upgrade:** อัปเกรด `BaselineCropHandler` + `OSDCropOverlay` ให้คลิกเพิ่ม/ลบจุดโค้งกลางเส้นได้, ย้าย Expand Handle ไปยังจุดกึ่งกลางเส้นโค้งจริง, และเพิ่มเครื่องมือ **`Split at Binding Hole (◯)`** แบ่งทั้งกล่องภาพและข้อความหน้า-หลัง `◯` พร้อมกัน
  4. **Export Wizard & 7-Gate Pre-Flight Report:** เลือก Split Strategy (`manuscript`/`folder`), รูปแบบ Export 4 ชนิด, และแสดงผลตรวจ 7 ด่านก่อนอนุญาต Export

---

## 3. สะพานเชื่อมสู่เป้าหมายที่ 3: AI HTR Offline Runtime & Active Learning

เมื่อได้ไฟล์ `khom_rec.onnx` และ `khom_rec_charset.json` จากการเทรนใน Phase 3 แล้ว การนำมารันในเหมรังษีบน Electron 45 (`package.json`) มีสถาปัตยกรรมการไหลของข้อมูลดังนี้:

```mermaid
sequenceDiagram
    participant UI as "หน้าจอปริวรรต / GT Studio (Renderer)"
    participant Preload as "Preload ContextBridge"
    participant IPC as "htrInferenceHandlers (Main Safe IPC)"
    participant Rect as "gtLineRectifierService (Native Sharp)"
    participant ORT as "KhomClusterOcrEngine (ONNX Runtime)"
    participant LM as "Optional KenLM Suggestion Layer"

    UI->>Preload: สั่งอ่านบรรทัด (imageId + lineItems)
    Preload->>IPC: htr:recognizeBatch
    IPC->>Rect: Crop + Polygon Inpaint + Curved Unwarp (H=64)
    Rect-->>ORT: Batch Tensor (Width-Bucketed ทีละ 16 px)
    ORT->>ORT: Run ONNX + Padding Cutoff + 180° Flip Check
    ORT-->>IPC: Output A (Diplomatic Raw + Per-Cluster Confidence)
    IPC->>LM: (Optional) ถอดคำแนะนำเฉพาะคลัสเตอร์ Confidence < 0.70
    LM-->>IPC: Output B (Assisted Diff Suggestions)
    IPC-->>UI: แสดงคำอ่าน + Confidence Heatmap + ปุ่มส่งเข้าคิว Active Learning
```

### ข้อพิจารณาทางวิศวกรรม: `onnxruntime-node` vs `onnxruntime-web` บน Electron 45
| เกณฑ์เปรียบเทียบ | `onnxruntime-node` (Utility/Main Process) | `onnxruntime-web` (WASM SIMD / WebGPU ใน Web Worker) |
|---|---|---|
| **ประสิทธิภาพ CPU** | **สูงที่สุด** (ใช้ Native AVX2/AVX-512 C++ Thread Pool เต็มที่) | รองลงมาเล็กน้อย (~1.2–1.5x ของ Native บน CPU) แต่รองรับ WebGPU เพิ่มเติม |
| **การแพ็กเกจ (`electron-builder` 26)** | ต้องตั้งค่า `asarUnpack` สำหรับ Native `.node` binary และแยก Build ตามแพลตฟอร์ม | **ไม่ต้องยุ่งกับ Native `.node` compilation / ASAR unpack** (ใช้ `.wasm` static assets) |
| **แนวทางที่แนะนำสำหรับเหมรังษี** | **แนะนำทดสอบ `onnxruntime-node` ใน Electron Utility Process เป็นตัวเลือกแรก** (เชื่อมกับ `gtLineRectifierService` ที่มี Sharp Native Buffer อยู่แล้วโดยไม่ต้องส่ง Buffer ข้ามมา Renderer); หากติดข้อจำกัด Packaging ข้ามแพลตฟอร์มให้สลับใช้ `onnxruntime-web` WASM SIMD ได้ทันทีเพราะใช้ Interface เดียวกัน |

---

## 4. แผนพัฒนาแบบแบ่งระยะ (Phased Engineering Roadmap: Phase 0 – Phase 4)

| ระยะ | ขอบเขตงานและไฟล์หลักที่เกี่ยวข้อง | ผลส่งมอบ (Deliverables) | ด่านตรวจรับ (Verification Gate ตาม `AGENTS.md`) |
|---|---|---|---|
| **Phase 0: วางฐาน SSOT และซ่อมท่อภาพ** | (1) สร้าง `gtStudio.types.ts` (รวม `GtSurfaceType`, `GtPolarityMode`, `GtOrientationType`), `diplomaticToHtrSanitizer.ts`, `khomClusterCanonicalizer.ts` + Vitest ครบทุกไวยากรณ์ (รวมลูกศร 6 ทิศ)<br>(2) สร้าง `gtLineRectifierService.ts` (Adaptive Background Inpaint → Full `0°–360°` Directed Deskew & Piecewise/TPS Unwarp → Optional Illumination Flatten / Polarity Invert → Lossless PNG) และซ่อมท่อ Snippet เดิมไม่ให้ข้าม Polygon เมื่อมี `baseline`<br>(3) จัดทำ `khom_rec_charset.json` v1 จากคลังประสม ~4,000 รูปแบบ | Pure Engine + Unit Tests ผ่าน 100%, ภาพตัดบรรทัดโค้ง/ทแยง/สมุดไทยดำที่ลบหมึกบรรทัดข้างเคียงสะอาดไม่เบี้ยว | `npm run verify:quick` + ตรวจด้วยสายตาบนภาพใบลานโก่งจริง, ข้อความเอียงทแยง, และสมุดไทยดำเปรียบเทียบก่อน/หลัง |
| **Phase 1: GT Studio MVP & Export Engine** | (1) ลงทะเบียน `GtProjectConfig` ใน `CONSOLIDATED_CORE_PROJECT_KEYS` และ `useGtStudioStore.ts` ใน `resetAllStores.ts`<br>(2) `gtPreFlightValidator.ts` + `stratifiedSplitter.ts` + `pageXml2019Serializer.ts`<br>(3) UI: GT Curation Workbench (Virtualizer + Cluster Pills) + Charset Dashboard + Export Wizard + `gtStudioHandlers.ts` (`registerSafeIpcHandler`) | ส่งออก `cluster-ctc-bundle` (TSV+PNG) และ `page-xml-2019` ที่พร้อมเทรนจากข้อมูลจริงใน `.hemr` | **`npm run verify`** (เนื่องจากแตะ `src/shared/`, `src/main/ipc/`, `projectMetaUtils.ts`) + รัน `HTRVX` ตรวจ PAGE-XML 0 errors + ทดสอบ Context Transition (`A → B → A`) |
| **Phase 2: เร่งผลิต GT 5–10 เท่า & Component Bank** | (1) ตรวจและอัปเกรด `OSDCropOverlay.tsx` + `BaselineCropHandler.tsx` (Insert/Delete Midpoint, Directed Baseline Arrow บอกทิศ `0°–360°`, Curved Center Handle, `Split at Binding Hole ◯`)<br>(2) ปรับ `plCurvDetector.ts` / `plCurvLayout.ts` (ตรวจรูร้อยลาน + Fixed curved expand)<br>(3) `forcedAlignmentHelper.ts` + `component-bank` Exporter จาก `Intranetr` (เพิ่ม `bannwiphatLineId` บน `Annotation` + ส่งออกสีหมึกจริง `C_ink` และพื้นหลังเปล่าสำหรับ `UniLipi`/`CURIO`) + ทางเลือก Page Pre-Dewarp (`UVDoc` ONNX) | เครื่องมือ Forced Alignment, Directed Diagonal/Vertical UI และ Component Bank + Real Curvature/Surface Profiles | `npm run verify:quick` + ทดสอบ UI จริงบนคัมภีร์ใบลานที่มีรูร้อยลาน, คำแทรกทแยง, และสมุดไทย |
| **Phase 3: เทรนโมเดล AI HTR (Python Lab)** | (1) รัน Synthetic Pipeline (`CURIO` TPS + `SADA` + Intranetr Bank 300k–500k บรรทัด)<br>(2) ส่งออก Real GT 2k–3k บรรทัดจาก GT Studio → เทรน Track A (`PP-OCRv6 Small` H=64) เทียบ Track B (`OpenOCR SVTRv2` / `Kraken 7.2`)<br>(3) สร้างคลัง `KenLM` จากพระไตรปิฎกเปิด + `.hemr` และ Export `khom_rec.onnx` | โมเดล `khom_rec.onnx` + `khom_rec_charset.json` + รายงานเทียบ `gCER` | วัด **`gCER`** บน Held-out Manuscript Test Set (เป้า Phase 1 < 8–10%, หลัง Active Learning < 3–4%) |
| **Phase 4: เป้าหมายที่ 3 — Offline AI HTR & Active Learning** | (1) ติดตั้ง `onnxruntime-node` (หรือ `onnxruntime-web`) + `KhomClusterOcrEngine.ts` (Width Bucketing + Padding Cutoff + 180° Flip Check)<br>(2) `htrInferenceHandlers.ts` + Confidence Heatmap ในหน้าจอปริวรรต + ปุ่มส่งบรรทัด `< 0.70` เข้าคิว GT Studio<br>(3) Optional Dual-Output KenLM Suggestion Layer | เหมรังษีอ่านภาพใบลานขอมออฟไลน์บนเครื่องผู้ใช้ + ปิดวงจร Active Learning | **`npm run verify`** + ทดสอบ Benchmark CPU จริง + ตรวจ Memory Leak และ UI Responsiveness |

### รายการตรวจพิสูจน์ทางเทคนิคก่อนลงมือเขียนโค้ดแต่ละระยะ (Pre-Implementation Checks)
1. **ก่อน Phase 0:** ยืนยันรูปแบบไฟล์รายการประสมอักษร ~4,000 รูปแบบของผู้ใช้ (รูปแบบไฟล์และตรวจว่ามีสระอำ/สระอาแยกไว้หรือไม่) เพื่อนำเข้าสคริปต์สร้าง `khom_rec_charset.json` v1
2. **ก่อน Phase 2:** ตรวจสอบ Hook จัดการการสร้างและแก้ไขจุด Baseline ภายใน [`OSDCropOverlay.tsx`](../../src/renderer/src/components/shared/crop/overlays/OSDCropOverlay.tsx) (เช่น `handleBaselinePointMouseDown` และตรรกะสร้าง Baseline 2 จุดเริ่มต้น) ให้ครบถ้วนก่อนออกแบบ UX เพิ่ม/ลบจุดโค้ง
3. **ก่อน Phase 3:** ทดสอบรันต้นแบบ Python ของ `PaddleOCR` (`PPLCNetV4` small) และ `OpenOCR` (`SVTRv2`) กับความสูง `H=64` และ `KhomClusterCTCLabelEncode` เพื่อยืนยันค่า `stride_list` และขนาด VRAM ของ `NRTRHead` บนพจนานุกรม 5,500 คลาส
4. **ก่อน Phase 4:** ทดสอบแพ็กเกจ `electron-builder` บน Windows เพื่อตัดสินใจขั้นสุดท้ายระหว่าง `onnxruntime-node` (Utility Process) กับ `onnxruntime-web` (WASM SIMD ใน Worker)
