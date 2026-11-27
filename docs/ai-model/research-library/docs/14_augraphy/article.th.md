# Augraphy: ไปป์ไลน์การจำลองความเสื่อมสภาพและการเสริมแต่งข้อมูลเอกสาร 3 เฟส (Augraphy: 3-Phase Document Degradation & Augmentation Pipeline)

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Sparkfish / Augraphy | เอกสารกำกับโครงการบน GitHub (`README.md`, `how_augraphy_works.rst`, `list_of_augmentations.rst`)
> - **แหล่งต้นทางออนไลน์:** [https://github.com/sparkfish/augraphy](https://github.com/sparkfish/augraphy)
> - **ไฟล์ต้นฉบับในเครื่อง:** [บทความต้นฉบับ (article.md)](article.md)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - ไปป์ไลน์จำลองความเสื่อมสภาพเอกสาร `3` เฟส (`ink_phase → paper_phase → post_phase`) ประกอบด้วย **41 pixel-level augmentations + 9 spatial-level augmentations** (ตามหน้าคู่มือรายการเสริมแต่งทั้งหมด และผลทดสอบความเร็ว `50` รายการ)
>   - ครอบคลุมความเสื่อมของคัมภีร์ใบลานและสมุดไทยขาว-ดำโดยตรง อาทิ `InkColorSwap`, `ColorPaper`, `Stains`, `ShadowCast`, `LightingGradient`, `BleedThrough`, `Folding` และ `BookBinding`
>   - การเสริมแต่งระดับเชิงพื้นที่ (spatial augmentations) จะปรับแก้ `mask`, `keypoints` และ `bounding_boxes` ตามให้โดยอัตโนมัติ

---

## เอกสารหลักของคลังซอร์สโค้ด: README (`sparkfish/augraphy`)

> ที่มา: [https://raw.githubusercontent.com/sparkfish/augraphy/dev/README.md](https://raw.githubusercontent.com/sparkfish/augraphy/dev/README.md)

![โลโก้ Augraphy](images/doc_01.png)

**Augraphy** คือไลบรารีภาษา Python ที่สร้างสำเนาหลายชุดของเอกสารต้นฉบับผ่านไปป์ไลน์การเสริมแต่งข้อมูล (augmentation pipeline) ซึ่งบิดเบือนและลดทอนคุณภาพของแต่ละสำเนาแบบสุ่ม — แปรสภาพเอกสารที่สะอาดให้กลายเป็นสำเนาที่สกปรกและสมจริงราวกับผ่านกระบวนการพิมพ์ด้วยกระดาษ การส่งโทรสาร (faxing) การสแกน (scanning) และการถ่ายเอกสารแบบสังเคราะห์

ไปป์ไลน์ที่ปรับตั้งค่าได้อย่างยืดหยุ่นสูงนี้จะนำการปรับแต่งต่างๆ ไปใช้กับต้นฉบับเพื่อสร้างเอกสารที่ดูเก่าหรือมีสัญญาณรบกวนอย่างสมจริง โดยทำหน้าที่เสมือนโรงงานผลิตความแปรผันได้แทบไม่จำกัดจากเอกสารต้นทาง การจำลองความบิดเบี้ยวจากกระบวนการจัดการเอกสารบนกระดาษที่สมจริงนี้ช่วยให้สามารถสร้างข้อมูลฝึกสอน (training data) ปริมาณมหาศาล เพื่อให้ระบบปัญญาประดิษฐ์และการเรียนรู้ของเครื่อง (AI/ML) เรียนรู้วิธีขจัดความบิดเบี้ยวเหล่านั้นออกไป

กระบวนการที่ Augraphy นำมาใช้สร้างเอกสารที่สมจริงจนดูราวกับผ่านการพิมพ์จากเครื่องพิมพ์เลเซอร์หรืออิงค์เจ็ตที่หัวพิมพ์สกปรก ถูกสแกนด้วยเครื่องสแกนสำนักงานที่มีคราบฝุ่น ส่งผ่านเครื่องโทรสารความละเอียดต่ำ และผ่านการใช้งานอย่างสมบุกสมบันด้วยอุปกรณ์สำนักงานจัดการเอกสารกระดาษในโลกจริง

---

# อะไรทำให้ Augraphy น่ามหัศจรรย์? (What makes Augraphy Magical?)

> วิดีโอสาธิตต้นทาง: [https://github.com/user-attachments/assets/09fc8ddc-4475-4f81-9472-6615c3ecd5c6](https://github.com/user-attachments/assets/09fc8ddc-4475-4f81-9472-6615c3ecd5c6)

แทบไม่มีชุดข้อมูลที่พร้อมใช้งานได้ทันทีใดเลยที่มีทั้งฉบับ *สะอาด (clean)* และฉบับ *มีสัญญาณรบกวน (noisy)* ของเอกสารเป้าหมายคู่กัน Augraphy แก้ปัญหานี้ด้วยการผลิตเอกสารที่มีสัญญาณรบกวนคุณภาพสูงในปริมาณมาก เพื่อใช้ฝึกสอนควบคู่กับภาพต้นทางที่สะอาด

โดยทั่วไป การฝึกสอนโครงข่ายประสาทเทียม (neural networks) จำเป็นต้องอาศัยการเสริมแต่งข้อมูลจากแหล่งที่มีอยู่อย่างจำกัดด้วยวิธีการอันหลากหลาย เพื่อให้โครงข่ายสามารถเรียนรู้ที่จะสรุปขยายผลคำตอบ (generalize) ได้ โครงข่ายที่ออกแบบมาเพื่อทำงานกับภาพเอกสารสแกนจะต้องได้รับการฝึกสอนด้วยภาพที่มีรูปแบบความบิดเบี้ยวและสัญญาณรบกวนตามลักษณะของเอกสารสำนักงานที่ผ่านการสแกนจริง

อย่างไรก็ตาม หากเรามีเพียงเอกสารสกปรกจากโลกจริงเพียงอย่างเดียว เราก็จะไม่มีวิธีที่แน่ชัดในการทราบคำตอบที่ถูกต้องเมื่อฝึกสอนโครงข่ายประสาทเทียม ด้วยการเดินย้อนทิศทาง — เริ่มต้นจากเอกสารที่สะอาดซึ่งเราคาดหวังให้โครงข่ายที่ผ่านการฝึกสอนผลิตออกมา — เราจึงสามารถจำลองข้อมูลฝึกสอนที่มีเอกสารสกปรกโดยที่เราครอบครองภาพต้นฉบับที่สมบูรณ์แบบไว้อยู่แล้ว

ด้วยการเรนเดอร์ "ต้นฉบับ" ที่ถูกบิดเบือนได้อย่างแนบเนียนไร้ที่ติ เราจึงสามารถฝึกสอนแบบจำลองให้ย้อนคืนความบิดเบี้ยวทั้งหมดเหล่านั้นและฟื้นฟูเอกสารกลับสู่สภาพดั้งเดิมได้ ช่างเป็นเรื่องมหัศจรรย์อย่างยิ่ง!

---

# หลักการทำงาน (How It Works)

ไปป์ไลน์การเสริมแต่งข้อมูลของ Augraphy เริ่มต้นจากภาพของเอกสารที่สะอาด จากนั้นไปป์ไลน์จะสกัดข้อความและภาพกราฟิกจากภาพต้นทางออกมาเก็บไว้ในชั้นข้อมูล **"หมึก (ink layer)"** *(ภายใน Augraphy คำว่าหมึกมีความหมายเหมือนกับผงหมึกโทนเนอร์)* แล้วไปป์ไลน์การเสริมแต่งจะบิดเบือนและลดทอนคุณภาพของชั้นข้อมูลหมึกนั้น

ถัดมา โรงงานผลิตกระดาษ (`paper factory`) จะจัดเตรียมหน้ากระดาษสีขาวหรือพื้นผิวกระดาษฐาน (paper texture base) ที่สุ่มเลือกขึ้นมา เช่นเดียวกับชั้นข้อมูลหมึก กระดาษยังสามารถถูกนำไปประมวลผลผ่านไปป์ไลน์เพื่อสร้างพื้นผิวกระดาษแบบสุ่มที่สมจริงเพิ่มเติมได้อีกด้วย

หลังจากเสร็จสิ้นทั้งเฟสของหมึก (ink phase) และเฟสของกระดาษ (paper phase) การประมวลผลจะดำเนินต่อไปด้วยการนำชั้นหมึกพร้อมผลกระทบที่กำหนดไว้มาประทับลงบนกระดาษ ภาพเอกสารที่ผสานรวมกันแล้วนี้จะถูกเสริมแต่งเพิ่มเติมด้วยความบิดเบี้ยวขั้นต่อมา เช่น การเติมรอยพับ หรือความผิดรูปทางกายภาพและความบิดเบี้ยวอื่นๆ ที่อาศัยปฏิสัมพันธ์พร้อมกันระหว่างชั้นกระดาษและชั้นหมึก

ผลลัพธ์สุดท้ายที่ได้คือภาพที่เลียนแบบเอกสารจริงได้แนบเนียน

![แผนภาพหลักการทำงาน 3 เฟสของ Augraphy](images/doc_02.png)

## ตัวอย่างภาพก่อนและหลังการเสริมแต่ง (Example Before / After Images)

![ตัวอย่างเปรียบเทียบภาพเอกสารก่อนและหลังผ่านไปป์ไลน์ Augraphy](images/doc_03.png)

---

# ตัวอย่างการใช้งาน (Example Usage)

หากต้องการใช้งานไปป์ไลน์เริ่มต้น ซึ่งบรรจุเทคนิคการเสริมแต่งที่มีอยู่ทั้งหมดพร้อมค่าตั้งเริ่มต้นที่เหมาะสม:

```python
from augraphy import *

pipeline = default_augraphy_pipeline()

image = cv2.imread("image.png")

augmented = pipeline(image)
```

---

# เอกสารประกอบ (Documentation)

สำหรับเอกสารประกอบฉบับเต็ม รวมถึงขั้นตอนการติดตั้งและบทเรียนสอนการใช้งาน สามารถตรวจสอบได้ที่ [โฟลเดอร์ doc บน GitHub](https://github.com/sparkfish/augraphy/tree/dev/doc)

---

# รายการเทคนิคการเสริมแต่งข้อมูล (List of Augmentations)

## การเสริมแต่งระดับพิกเซล (Pixel Level Augmentations)

การเสริมแต่งระดับพิกเซล (pixel-level augmentations) จะปรับใช้การเสริมแต่งกับภาพอินพุตเพียงอย่างเดียว ซึ่งรวมถึงชั้นอัลฟา (alpha layer) ของภาพด้วย ทั้งนี้ อินพุตเพิ่มเติมอื่นๆ เช่น หน้ากาก (mask) จุดสำคัญ (keypoints) หรือกรอบล้อมรอบวัตถุ (bounding boxes) จะไม่ได้รับผลกระทบ

| เทคนิคการเสริมแต่ง (Augmentation) | ภาพ (Image) | ชั้นอัลฟา (Alpha Layer) |
|---|---:|---:|
| BadPhotoCopy | ✓ | - |
| BindingsAndFasteners | ✓ | - |
| BleedThrough | ✓ | - |
| Brightness | ✓ | - |
| BrightnessTexturize | ✓ | - |
| ColorPaper | ✓ | - |
| ColorShift | ✓ | - |
| DelaunayTessellation | ✓ | - |
| DirtyDrum | ✓ | - |
| DirtyRollers | ✓ | - |
| Dithering | ✓ | - |
| DotMatrix | ✓ | - |
| Faxify | ✓ | - |
| Gamma | ✓ | - |
| Hollow | ✓ | - |
| InkBleed | ✓ | - |
| InkColorSwap | ✓ | - |
| InkMottling | ✓ | - |
| Jpeg | ✓ | - |
| Letterpress | ✓ | - |
| LightingGradient | ✓ | - |
| LinesDegradation | ✓ | - |
| LowInkPeriodicLines | ✓ | - |
| LowInkRandomLines | ✓ | - |
| LowLightNoise | ✓ | - |
| Markup | ✓ | - |
| NoiseTexturize | ✓ | - |
| NoisyLines | ✓ | - |
| PatternGenerator | ✓ | - |
| ReflectedLight | ✓ | - |
| Scribbles | ✓ | - |
| ShadowCast | ✓ | - |
| SubtleNoise | ✓ | - |
| VoronoiTessellation | ✓ | - |
| WaterMark | ✓ | - |

## การเสริมแต่งระดับเชิงพื้นที่ (Spatial Level Augmentations)

การเสริมแต่งระดับเชิงพื้นที่ (spatial-level augmentations) จะปรับใช้การเสริมแต่งกับอินพุตทั้งหมด ได้แก่ ภาพ (รวมถึงชั้นอัลฟา) หน้ากาก (mask) จุดสำคัญ (keypoints) และกรอบล้อมรอบวัตถุ (bounding boxes)

| เทคนิคการเสริมแต่ง (Augmentation) | ภาพ (Image) | ชั้นอัลฟา (Alpha Layer) | หน้ากาก (Mask) | จุดสำคัญ (Keypoints) | กรอบล้อมรอบ (Bounding Boxes) |
|---|---:|---:|---:|---:|---:|
| BookBinding | ✓ | ✓ | ✓ | ✓ | ✓* |
| Folding | ✓ | ✓ | ✓ | ✓ | ✓* |
| Geometric | ✓ | ✓ | ✓ | ✓ | ✓* |
| GlitchEffect | ✓ | ✓ | ✓ | ✓ | ✓* |
| InkShifter | ✓ | ✓ | ✓ | ✕ | ✕ |
| PageBorder | ✓ | ✓ | ✓ | ✓ | ✓* |
| SectionShift | ✓ | ✓ | ✓ | ✓ | ✓* |
| Squish | ✓ | ✓ | ✓ | ✓ | ✓* |

**หมายเหตุสัญลักษณ์ (Remarks):**
- `[-]` : การเสริมแต่งไม่ส่งผลกระทบต่ออินพุตชนิดนี้
- `[✓]` : รองรับการเสริมแต่งบนอินพุตชนิดนี้
- `[✕]` : ไม่รองรับการเสริมแต่งบนอินพุตชนิดนี้
- `[✓*]` : รองรับการเสริมแต่งบนอินพุตชนิดนี้ภายใต้เงื่อนไขบางประการ

---

# ผลลัพธ์การวัดเกณฑ์มาตรฐานสมรรถนะ (Benchmark Results)

ผลลัพธ์เกณฑ์มาตรฐานคำนวณด้วย **Augraphy 8.2** และชุดข้อมูล **Tobacco3482** (ชุดย่อยประวัติย่อ `resume subset` จำนวนทั้งหมด `120` ภาพ) โดยประเมินผลบนเครื่องประมวลผลแบบ `2` คอร์ — Intel(R) Xeon(R) Gold 6226R CPU @ 2.90GHz สำหรับหน้ากาก (mask) ใช้ภาพที่แปลงเป็นทวิภาคขาว-ดำ (binarized version) สำหรับจุดสำคัญ (keypoints) ใช้จุดสุ่ม `1,000` จุดในภาพ และสำหรับกรอบล้อมรอบ (bounding boxes) ใช้กรอบสุ่ม `100` กรอบที่มีขนาดสุ่ม

| เทคนิคการเสริมแต่ง (Augmentation) | Img/sec | Memory (MB) | Img/sec (mask) | Memory (MB) (mask) | Img/sec (keypoints) | Memory (MB) (keypoints) | Img/sec (bounding boxes) | Memory (MB) (bounding boxes) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| BadPhotoCopy | 0.17 | 202.81 | 0.12 | 215.60 | 0.13 | 204.55 | 0.12 | 216.29 |
| BindingsAndFasteners | 28.21 | 21.08 | 29.75 | 21.02 | 36.39 | 21.02 | 29.09 | 21.23 |
| BleedThrough | 0.39 | 684.69 | 0.39 | 684.69 | 0.39 | 684.69 | 0.39 | 684.69 |
| BookBinding | 0.09 | 611.71 | 0.08 | 616.87 | 0.09 | 611.74 | 0.09 | 611.67 |
| Brightness | 4.92 | 147.99 | 4.90 | 147.99 | 4.95 | 147.99 | 5.07 | 147.99 |
| BrightnessTexturize | 1.83 | 181.74 | 1.83 | 181.74 | 1.84 | 181.74 | 1.86 | 181.74 |
| ColorPaper | 4.83 | 105.66 | 4.99 | 105.66 | 4.96 | 105.66 | 4.96 | 105.66 |
| ColorShift | 0.79 | 126.94 | 0.82 | 126.94 | 0.77 | 126.94 | 0.76 | 126.94 |
| DelaunayTessellation | 0.11 | 60.41 | 0.12 | 60.29 | 0.11 | 60.36 | 0.10 | 60.37 |
| DepthSimulatedBlur | 0.01 | 76.08 | 0.01 | 76.08 | 0.01 | 76.08 | 0.01 | 76.08 |
| DirtyDrum | 0.83 | 482.51 | 0.94 | 481.56 | 0.90 | 481.68 | 0.92 | 481.52 |
| DirtyRollers | 1.47 | 249.55 | 1.77 | 249.43 | 1.80 | 249.43 | 1.78 | 249.43 |
| DirtyScreen | 0.78 | 435.36 | 0.78 | 435.36 | 0.77 | 435.36 | 0.77 | 435.36 |
| Dithering | 3.39 | 126.82 | 3.66 | 126.80 | 3.66 | 126.81 | 3.79 | 126.80 |
| DotMatrix | 0.53 | 80.75 | 0.57 | 80.52 | 0.57 | 80.52 | 0.57 | 80.52 |
| DoubleExposure | 1.64 | 63.40 | 1.67 | 63.40 | 1.62 | 63.40 | 1.65 | 63.40 |
| Faxify | 1.37 | 138.34 | 1.43 | 141.28 | 1.41 | 136.95 | 1.27 | 149.24 |
| Folding | 3.18 | 57.50 | 1.24 | 60.40 | 3.44 | 57.60 | 3.55 | 57.20 |
| Gamma | 29.26 | 25.36 | 26.90 | 25.36 | 28.23 | 25.36 | 32.03 | 25.36 |
| Geometric | 135.75 | 12.68 | 137.64 | 12.68 | 145.80 | 12.68 | 127.10 | 12.68 |
| GlitchEffect | 1.14 | 132.35 | 1.10 | 132.65 | 1.03 | 134.14 | 1.05 | 134.11 |
| Hollow | 0.17 | 343.17 | 0.17 | 343.17 | 0.17 | 343.17 | 0.17 | 343.17 |
| InkBleed | 3.23 | 177.51 | 3.19 | 177.51 | 3.17 | 177.51 | 3.16 | 177.51 |
| InkColorSwap | 3.47 | 51.99 | 3.58 | 51.99 | 3.51 | 51.99 | 3.61 | 51.99 |
| InkMottling | 5.41 | 55.99 | 5.47 | 55.99 | 5.49 | 55.99 | 5.39 | 55.99 |
| InkShifter | 0.17 | 426.86 | 0.15 | 426.43 | 0.17 | 426.78 | 0.17 | 426.58 |
| LCDScreenPattern | 2.14 | 494.09 | 2.12 | 493.62 | 2.14 | 494.74 | 2.13 | 496.46 |
| Jpeg | 5.55 | 25.87 | 5.60 | 25.86 | 5.52 | 25.87 | 5.66 | 25.87 |
| LensFlare | 0.02 | 405.97 | 0.01 | 405.82 | 0.01 | 405.82 | 0.01 | 405.82 |
| Letterpress | 0.35 | 135.71 | 0.33 | 140.72 | 0.34 | 137.25 | 0.34 | 136.31 |
| LightingGradient | 0.37 | 638.31 | 0.38 | 638.30 | 0.39 | 638.30 | 0.40 | 638.30 |
| LinesDegradation | 1.28 | 174.76 | 1.27 | 174.93 | 1.28 | 174.92 | 1.31 | 174.59 |
| LowInkPeriodicLines | 5.17 | 12.75 | 5.26 | 12.75 | 5.56 | 12.75 | 5.10 | 12.75 |
| LowInkRandomLines | 91.52 | 12.75 | 86.12 | 12.75 | 87.58 | 12.75 | 98.28 | 12.75 |
| LowLightNoise | 0.27 | 481.95 | 0.28 | 481.95 | 0.27 | 481.95 | 0.27 | 481.95 |
| Markup | 2.33 | 161.88 | 2.41 | 158.13 | 2.58 | 146.27 | 2.60 | 147.53 |
| Moire | 0.97 | 575.74 | 1.03 | 575.57 | 1.05 | 575.57 | 1.05 | 575.57 |
| NoiseTexturize | 0.83 | 249.36 | 0.85 | 249.36 | 0.80 | 249.36 | 0.82 | 249.36 |
| NoisyLines | 0.89 | 446.65 | 0.83 | 448.43 | 0.86 | 447.88 | 0.85 | 448.52 |
| PageBorder | 0.49 | 193.95 | 0.49 | 188.46 | 0.48 | 188.30 | 0.49 | 192.04 |
| PatternGenerator | 0.76 | 51.53 | 0.76 | 51.50 | 0.74 | 51.50 | 0.74 | 51.50 |
| ReflectedLight | 0.06 | 109.90 | 0.06 | 109.82 | 0.06 | 109.88 | 0.06 | 110.02 |
| Scribbles | 1.11 | 94.73 | 0.86 | 96.90 | 0.87 | 96.96 | 0.86 | 100.55 |
| SectionShift | 117.15 | 12.96 | 101.71 | 13.02 | 107.88 | 12.95 | 115.22 | 12.96 |
| ShadowCast | 0.75 | 50.79 | 0.68 | 50.80 | 0.68 | 50.80 | 0.74 | 50.80 |
| Squish | 0.72 | 450.44 | 0.72 | 450.79 | 0.73 | 450.83 | 0.76 | 451.00 |
| Stains | 1.11 | 469.14 | 1.14 | 469.14 | 1.16 | 469.14 | 1.11 | 469.14 |
| SubtleNoise | 1.44 | 215.55 | 1.47 | 215.55 | 1.47 | 215.55 | 1.48 | 215.55 |
| VoronoiTessellation | 0.07 | 58.07 | 0.07 | 57.74 | 0.07 | 57.89 | 0.07 | 58.13 |
| WaterMark | 2.09 | 363.62 | 1.86 | 404.62 | 1.78 | 409.50 | 2.02 | 380.21 |

---

# ไลบรารีเสริมแต่งข้อมูลทางเลือก (Alternative Augmentation Libraries)

มีตัวเลือกมากมายเมื่อกล่าวถึง [ไลบรารีเสริมแต่งข้อมูล (augmentation libraries)](https://github.com/AgaMiko/data-augmentation-review) อย่างไรก็ตาม มีเพียง Augraphy เท่านั้นที่ถูกออกแบบมาเพื่อตอบสนองความต้องการด้านระบบอัตโนมัติในสำนักงานประจำวัน ซึ่งเกี่ยวข้องกับความบิดเบี้ยวจากกระบวนการเชิงกระดาษอันเกิดจากการพิมพ์ การส่งโทรสาร การสแกน และการถ่ายเอกสาร ไลบรารีอื่นส่วนใหญ่มุ่งเน้นไปที่วิดีโอและภาพถ่ายซึ่งเกี่ยวข้องกับแหล่งข้อมูลที่ถ่ายด้วยกล้องและขอบเขตปัญหาลักษณะนั้น

Augraphy มุ่งเน้นการสนับสนุนโจทย์ปัญหาที่เกี่ยวข้องกับระบบอัตโนมัติสำหรับภาพเอกสาร เช่น OCR การรู้จำแบบฟอร์ม (form recognition) การสกัดข้อมูลจากแบบฟอร์ม การจำแนกประเภทเอกสาร (document classification) การถอดรหัสบาร์โค้ด การลดสัญญาณรบกวน การฟื้นฟูเอกสาร (document restoration) การสกัดข้อมูลจากเอกสารประจำตัว การตัดขอบเอกสาร (document cropping) เป็นต้น และในอนาคต Augraphy จะสามารถรองรับโจทย์ปัญหาภาพถ่ายเอกสาร (photo OCR) ด้วยเทคนิคการเสริมแต่งที่ออกแบบมาเพื่อจำลองความบิดเบี้ยวจากกล้องโทรศัพท์มือถืออีกด้วย

---

# การมีส่วนร่วมพัฒนา (Contributing)

ทางโครงการยินดีรับคำขอปรับแก้โค้ด (pull requests) *อย่างยิ่ง* โปรดเปิด issue เพื่อเสนอและอภิปรายเกี่ยวกับคำขอฟีเจอร์ใหม่และการเปลี่ยนแปลงหลัก

---

# การอ้างอิง (Citations)

หากคุณใช้ Augraphy ในงานวิจัยของคุณ โปรดอ้างอิงโครงการนี้ด้วย

BibTeX:

```bibtex
@inproceedings{augraphy_paper,
    author = {Groleau, Alexander and Chee, Kok Wei and Larson, Stefan and Maini, Samay and Boarman, Jonathan},
    title = {Augraphy: A Data Augmentation Library for Document Images},
    booktitle = {Proceedings of the 17th International Conference on Document Analysis and Recognition ({ICDAR})},
    year = {2023},
    url = {https://arxiv.org/pdf/2208.14558.pdf}
}

@software{augraphy_library,
    author = {The Augraphy Project},
    title = {Augraphy: an augmentation pipeline for rendering synthetic paper printing, faxing, scanning and copy machine processes},
    url = {https://github.com/sparkfish/augraphy},
    version = {8.2.6}
}
```

## ประวัติจำนวนดาวบน GitHub (Star History)

โปรดกด "star" ให้กับคลังซอร์สโค้ดด้วยครับ การเห็นความสนใจของคุณเป็นเรื่องน่าตื่นเต้นสำหรับเรา และเป็นแรงผลักดันให้เราทุ่มเทพัฒนาโครงการต่อไป!

- กราฟ Star History (โหมดมืด): <https://api.star-history.com/svg?repos=Sparkfish/augraphy&type=Date&theme=dark>
- กราฟ Star History (โหมดสว่าง): <https://api.star-history.com/svg?repos=Sparkfish/augraphy&type=Date>

---

# สัญญาอนุญาต (License)

ลิขสิทธิ์ Copyright 2023 Sparkfish LLC

Augraphy เป็นซอฟต์แวร์เสรีและโอเพนซอร์สที่เผยแพร่ภายใต้เงื่อนไขของสัญญาอนุญาต [**MIT**](https://github.com/sparkfish/augraphy/blob/dev/LICENSE)

---

## หลักการทำงานของ Augraphy (`doc/source/how_augraphy_works.rst`)

> ที่มา: [https://raw.githubusercontent.com/sparkfish/augraphy/dev/doc/source/how_augraphy_works.rst](https://raw.githubusercontent.com/sparkfish/augraphy/dev/doc/source/how_augraphy_works.rst)

# หลักการทำงานของ Augraphy (How Augraphy Works)

Augraphy ใช้โครงสร้างแบบไปป์ไลน์ในกระบวนการเสริมแต่งข้อมูล โดยไปป์ไลน์การเสริมแต่งของ Augraphy เริ่มต้นจากภาพของเอกสารที่สะอาด ขั้นแรกไปป์ไลน์จะสกัดข้อความและกราฟิกจากภาพต้นทางออกมาเป็นชั้นข้อมูล **"หมึก (ink)"** *(ภายใน Augraphy คำว่าหมึกมีความหมายเหมือนกับผงหมึกโทนเนอร์)* จากนั้นไปป์ไลน์การเสริมแต่งจะทำการบิดเบือนและลดทอนคุณภาพของชั้นข้อมูลหมึก

โรงงานผลิตกระดาษ (`paper factory`) จะจัดเตรียมหน้ากระดาษสีขาวหรือพื้นผิวกระดาษฐานที่สุ่มเลือกขึ้นมา เช่นเดียวกับชั้นข้อมูลหมึก กระดาษยังสามารถถูกนำไปประมวลผลผ่านไปป์ไลน์เพื่อสร้างพื้นผิวกระดาษแบบสุ่มที่สมจริงเพิ่มเติมได้

หลังจากเสร็จสิ้นทั้งเฟสของหมึกและเฟสของกระดาษ การประมวลผลจะดำเนินต่อไปด้วยการนำชั้นหมึกพร้อมผลกระทบที่ต้องการมาประทับลงบนกระดาษ ภาพเอกสารที่ผสานรวมกันแล้วนี้จะถูกเสริมแต่งเพิ่มเติมด้วยความบิดเบี้ยวต่างๆ เช่น การเพิ่มรอยพับ หรือความผิดรูปทางกายภาพและความบิดเบี้ยวอื่นๆ ที่อาศัยปฏิสัมพันธ์พร้อมกันระหว่างชั้นกระดาษและชั้นหมึก

ผลลัพธ์สุดท้ายที่ได้คือภาพที่เลียนแบบเอกสารจริงได้แนบเนียน

![แผนภาพไปป์ไลน์ 3 เฟสของ Augraphy](images/doc_04.png)

---

## ตัวอย่างไปป์ไลน์อย่างง่าย (Example of simple pipeline)

ตัวอย่างไปป์ไลน์การเสริมแต่งอย่างง่ายที่มีเทคนิคการเสริมแต่งเพียงหนึ่งรายการในแต่ละเฟส ได้แก่ เฟสหมึก (`ink_phase`) เฟสกระดาษ (`paper_phase`) และเฟสหลังการผสาน (`post_phase`):

```python
from augraphy import *
import cv2
import numpy as np

ink_phase   = [InkShifter()]
paper_phase = [VoronoiTessellation(p=1)]
post_phase  = [GlitchEffect()]
pipeline    = AugraphyPipeline(ink_phase=ink_phase, paper_phase=paper_phase, post_phase=post_phase)

image = np.full((1200, 1200,3), 250, dtype="uint8")
cv2.putText(
    image,
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit",
    (80, 250),
    cv2.FONT_HERSHEY_SIMPLEX,
    1.2,
    0,
    3,
)

augmented_image = pipeline(image)

cv2.imshow("input image", image)
cv2.imshow("augmented",augmented_image)
```

ภาพอินพุต (Input image):

![ภาพอินพุตต้นฉบับ (simple pipeline)](images/doc_05.png)

ภาพที่ผ่านการเสริมแต่งแล้ว (Augmented image):

![ภาพผลลัพธ์จากไปป์ไลน์อย่างง่าย](images/doc_06.png)

---

## ตัวอย่างไปป์ไลน์แบบซับซ้อน (Example of complex pipeline)

ไปป์ไลน์การเสริมแต่งนี้เป็นไปป์ไลน์แบบซับซ้อนที่มีเทคนิคการเสริมแต่งหลายรายการในแต่ละเฟส ได้แก่ เฟสหมึก เฟสกระดาษ และเฟสหลังการผสาน:

```python
import random
from augraphy import *
import cv2
import numpy as np

ink_phase = [
    Dithering(
        dither=random.choice(["ordered", "floyd-steinberg"]),
        order=(3, 5),
        p=0.33,
    ),
    InkBleed(
        intensity_range=(0.5, 0.6),
        kernel_size=random.choice([(5, 5), (3, 3)]),
        severity=(0.3, 0.4),
        p=0.33,
    ),
    BleedThrough(
        intensity_range=(0.1, 0.3),
        color_range=(32, 224),
        ksize=(17, 17),
        sigmaX=1,
        alpha=random.uniform(0.1, 0.2),
        offsets=(10, 20),
        p=0.33,
    ),
    Letterpress(
        n_samples=(100, 400),
        n_clusters=(200, 400),
        std_range=(500, 3000),
        value_range=(150, 224),
        value_threshold_range=(96, 128),
        blur=1,
        p=0.33,
    ),
    OneOf(
        [
            LowInkRandomLines(
                count_range=(5, 10),
                use_consistent_lines=random.choice([True, False]),
                noise_probability=0.1,
            ),
            LowInkPeriodicLines(
                count_range=(2, 5),
                period_range=(16, 32),
                use_consistent_lines=random.choice([True, False]),
                noise_probability=0.1,
            ),
        ],
    ),
]

paper_phase = [
    PaperFactory(p=0.33),
    ColorPaper(
        hue_range=(0, 255),
        saturation_range=(10, 40),
        p=0.33,
    ),
    WaterMark(
        watermark_word="random",
        watermark_font_size=(10, 15),
        watermark_font_thickness=(20, 25),
        watermark_rotation=(0, 360),
        watermark_location="random",
        watermark_color="random",
        watermark_method="darken",
        p=0.33,
    ),
    OneOf(
        [
            AugmentationSequence(
                [
                    NoiseTexturize(
                        sigma_range=(3, 10),
                        turbulence_range=(2, 5),
                    ),
                    BrightnessTexturize(
                        texturize_range=(0.9, 0.99),
                        deviation=0.03,
                    ),
                ],
            ),
            AugmentationSequence(
                [
                    BrightnessTexturize(
                        texturize_range=(0.9, 0.99),
                        deviation=0.03,
                    ),
                    NoiseTexturize(
                        sigma_range=(3, 10),
                        turbulence_range=(2, 5),
                    ),
                ],
            ),
        ],
        p=0.33,
    ),
    Brightness(
        brightness_range=(0.9, 1.1),
        min_brightness=0,
        min_brightness_value=(120, 150),
        p=0.1,
    ),
]

post_phase = [
    OneOf(
        [
            PageBorder(
                page_border_width_height="random",
                page_border_color=(0, 0, 0),
                page_border_background_color=(0, 0, 0),
                page_numbers="random",
                page_rotation_angle_range=(0, 0),
                curve_frequency=(2, 8),
                curve_height=(2, 4),
                curve_length_one_side=(50, 100),
                same_page_border=random.choice([0, 1]),
            ),
            DirtyRollers(
                line_width_range=(2, 32),
                scanline_type=0,
            ),
        ],
        p=0.33,
    ),
    OneOf(
        [
            LightingGradient(
                light_position=None,
                direction=None,
                max_brightness=255,
                min_brightness=0,
                mode="gaussian",
                linear_decay_rate=None,
                transparency=None,
            ),
            Brightness(
                brightness_range=(0.9, 1.1),
                min_brightness=0,
                min_brightness_value=(120, 150),
            ),
        ],
        p=0.33,
    ),
    DirtyDrum(
        line_width_range=(1, 6),
        line_concentration=random.uniform(0.05, 0.15),
        direction=random.randint(0, 2),
        noise_intensity=random.uniform(0.6, 0.95),
        noise_value=(64, 224),
        ksize=random.choice([(3, 3), (5, 5), (7, 7)]),
        sigmaX=0,
        p=0.33,
    ),
    SubtleNoise(
        subtle_range=random.randint(5, 10),
        p=0.33,
    ),
    Jpeg(
        quality_range=(25, 95),
        p=0.33,
    ),
    Folding(
        fold_x=None,
        fold_deviation=(0, 0),
        fold_count=random.randint(1, 6),
        fold_noise=random.uniform(0, 0.2),
        gradient_width=(0.1, 0.2),
        gradient_height=(0.01, 0.02),
        p=0.33,
    ),
    Markup(
        num_lines_range=(2, 7),
        markup_length_range=(0.5, 1),
        markup_thickness_range=(1, 2),
        markup_type=random.choice(["strikethrough", "crossed", "highlight", "underline"]),
        markup_color="random",
        single_word_mode=False,
        repetitions=1,
        p=0.33,
    ),
    Scribbles(
        scribbles_type="lines",
        scribbles_ink="random",
        scribbles_location="random",
        scribbles_size_range=(400, 600),
        scribbles_count_range=(1, 6),
        scribbles_thickness_range=(1, 3),
        scribbles_brightness_change=[32, 64, 128],
        scribbles_skeletonize=0,
        scribbles_skeletonize_iterations=(2, 3),
        scribbles_color="random",
        scribbles_lines_stroke_count_range=(1, 2),
        p=0.33,
    ),
    BadPhotoCopy(
        mask=None,
        noise_type=-1,
        noise_side="random",
        noise_iteration=(1, 2),
        noise_size=(1, 3),
        noise_value=(128, 196),
        noise_sparsity=(0.3, 0.6),
        noise_concentration=(0.1, 0.6),
        blur_noise=random.choice([True, False]),
        blur_noise_kernel=random.choice([(3, 3), (5, 5), (7, 7)]),
        wave_pattern=random.choice([True, False]),
        edge_effect=random.choice([True, False]),
        p=0.33,
    ),
    Gamma(
        gamma_range=(0.9, 1.1),
        p=0.33,
    ),
    BindingsAndFasteners(
        overlay_types="darken",
        foreground=None,
        effect_type="random",
        ntimes=(2, 6),
        nscales=(0.9, 1.0),
        edge="random",
        edge_offset=(10, 50),
        use_figshare_library=0,
        p=0.33,
    ),
    Faxify(
        scale_range=(0.3, 0.6),
        monochrome=random.choice([0, 1]),
        monochrome_method="random",
        monochrome_arguments={},
        halftone=random.choice([0, 1]),
        invert=1,
        half_kernel_size=random.choice([(1, 1), (2, 2)]),
        angle=(0, 360),
        sigma=(1, 3),
        p=0.33,
    ),
]

pipeline = AugraphyPipeline(ink_phase=ink_phase, paper_phase=paper_phase, post_phase=post_phase)

cv2.imshow("input image", image)
cv2.imshow("augmented",augmented_image)
```

ภาพอินพุต (Input image):

![ภาพอินพุตต้นฉบับ (complex pipeline)](images/doc_05.png)

ภาพที่ผ่านการเสริมแต่งแล้ว (Augmented image):

![ภาพผลลัพธ์จากไปป์ไลน์แบบซับซ้อน](images/doc_07.png)

---

## ตัวอย่างไปป์ไลน์พร้อมอินพุตเพิ่มเติม (Example of pipeline with additional inputs)

ไปป์ไลน์การเสริมแต่งนี้เป็นไปป์ไลน์อย่างง่ายที่ทำงานร่วมกับอินพุตเพิ่มเติม ได้แก่ หน้ากาก (mask) จุดสำคัญ (keypoints) และกรอบล้อมรอบวัตถุ (bounding boxes):

```python
from augraphy import *
import cv2
import numpy as np

image = cv2.imread("input.png")

# สร้างตัวอย่างหน้ากาก (mask)
mask = np.zeros((image.shape[0], image.shape[1]), dtype="uint8")
mask[image[:,:,0]==0] = 255

# สร้างตัวอย่างจุดสำคัญ (keypoints)
points = []
for y in range(image.shape[0]):
    for x in range(image.shape[1]):
        if np.sum(image[y,x])<5:
            if not y%5:
                if not x%5:
                    points += [[x, y]]
keypoints = {"words":points}

# สร้างตัวอย่างกรอบล้อมรอบวัตถุ (bounding boxes)
bounding_boxes = [[79, 220, 199, 256],
                  [214, 219, 329, 264],
                  [347, 220, 445, 255],
                  [460, 219, 505, 255],
                  [522, 220, 630, 260],
                  [650, 220, 873, 256],
                  [888, 220, 1075, 265],
                  [1091, 218, 1150, 256]]

# สร้างไปป์ไลน์การเสริมแต่งข้อมูล
ink_phase = [SectionShift()]
paper_phase = []
post_phase = [Geometric(rotate_range=(-5,5)),
              Folding()]
pipeline = AugraphyPipeline(ink_phase=ink_phase,
                            paper_phase=paper_phase,
                            post_phase=post_phase,
                            mask=mask,
                            keypoints = keypoints,
                            bounding_boxes = bounding_boxes)


augmented_image, augmented_mask, augmented_keypoints, augmented_bounding_boxes = pipeline(image)

# กำหนดค่าเริ่มต้นภาพอินพุตและเอาต์พุตสำหรับจุดสำคัญ (keypoints) และกรอบล้อมรอบ (bounding boxes)
keypoints_image = np.zeros((image.shape[0], image.shape[1]), dtype="uint8")
bounding_boxes_image = np.zeros((image.shape[0], image.shape[1]), dtype="uint8")
augmented_keypoints_image = np.zeros((augmented_image.shape[0], augmented_image.shape[1]), dtype="uint8")
augmented_bounding_boxes_image = np.zeros((augmented_image.shape[0], augmented_image.shape[1]), dtype="uint8")

# วาดจุดสำคัญ (plot keypoints)
# อินพุต
for keypoint in keypoints["words"]:
    keypoints_image[keypoint[1], keypoint[0]] = 255
# เอาต์พุต
for keypoint in augmented_keypoints["words"]:
    augmented_keypoints_image[keypoint[1], keypoint[0]] = 255

# วาดกรอบล้อมรอบ (plot bounding boxes)
# อินพุต
for bounding_box in bounding_boxes:
    cv2.rectangle(bounding_boxes_image, (bounding_box[0],bounding_box[1]), (bounding_box[2],bounding_box[3]), color=(255,255,255), thickness=1)
# เอาต์พุต
for bounding_box in augmented_bounding_boxes:
    cv2.rectangle(augmented_bounding_boxes_image, (bounding_box[0],bounding_box[1]), (bounding_box[2],bounding_box[3]), color=(255,255,255), thickness=1)


cv2.imshow("input image", image)
cv2.imshow("augmented",augmented_image)

cv2.imshow("input mask", mask)
cv2.imshow("augmented mask",augmented_mask)

cv2.imshow("input keypoints", keypoints_image)
cv2.imshow("augmented keypoints",augmented_keypoints_image)

cv2.imshow("input bounding boxes", bounding_boxes_image)
cv2.imshow("augmented bounding boxes",augmented_bounding_boxes
```

*(หมายเหตุ: โค้ดตัวอย่างในไฟล์ต้นฉบับจากคลังเก็บจบลงตรงบรรทัดสุดท้ายข้างต้น)*

ภาพอินพุต (Input image):

![ภาพอินพุตต้นฉบับ (additional inputs)](images/doc_05.png)

ภาพที่ผ่านการเสริมแต่งแล้ว (Augmented image):

![ภาพผลลัพธ์ที่ผ่านการเสริมแต่งแล้ว](images/doc_08.png)

หน้ากากอินพุต (Input mask):

![หน้ากากอินพุตต้นฉบับ](images/doc_09.png)

หน้ากากที่ผ่านการเสริมแต่งแล้ว (Augmented mask):

![หน้ากากหลังผ่านการเสริมแต่ง](images/doc_10.png)

จุดสำคัญอินพุต (Input keypoints):

![จุดสำคัญอินพุตต้นฉบับ](images/doc_11.png)

จุดสำคัญที่ผ่านการเสริมแต่งแล้ว (Augmented keypoints):

![จุดสำคัญหลังผ่านการเสริมแต่ง](images/doc_12.png)

กรอบล้อมรอบอินพุต (Input bounding boxes):

![กรอบล้อมรอบอินพุตต้นฉบับ](images/doc_13.png)

กรอบล้อมรอบที่ผ่านการเสริมแต่งแล้ว (Augmented bounding boxes):

![กรอบล้อมรอบหลังผ่านการเสริมแต่ง](images/doc_14.png)

---

## รายการเทคนิคการเสริมแต่งข้อมูล (`doc/source/list_of_augmentations.rst`)

> ที่มา: [https://raw.githubusercontent.com/sparkfish/augraphy/dev/doc/source/list_of_augmentations.rst](https://raw.githubusercontent.com/sparkfish/augraphy/dev/doc/source/list_of_augmentations.rst)

# รายการเทคนิคการเสริมแต่งข้อมูล (List of Augmentations)

## การเสริมแต่งระดับพิกเซล (Pixel Level Augmentations)

*(รายการไฟล์เอกสารย่อยใน `toctree` — ความลึกสูงสุด `1`)*

- `augmentations/badphotocopy.rst`
- `augmentations/bindingsandfasteners.rst`
- `augmentations/bleedthrough.rst`
- `augmentations/brightness.rst`
- `augmentations/brightnesstexturize.rst`
- `augmentations/colorpaper.rst`
- `augmentations/colorshift.rst`
- `augmentations/delaunay.rst`
- `augmentations/depthsimulatedblur.rst`
- `augmentations/dirtydrum.rst`
- `augmentations/dirtyrollers.rst`
- `augmentations/dirtyscreen.rst`
- `augmentations/dithering.rst`
- `augmentations/dotmatrix.rst`
- `augmentations/doubleexposure.rst`
- `augmentations/faxify.rst`
- `augmentations/gamma.rst`
- `augmentations/hollow.rst`
- `augmentations/inkbleed.rst`
- `augmentations/inkcolorswap.rst`
- `augmentations/inkmottling.rst`
- `augmentations/lcdscreenpattern.rst`
- `augmentations/jpeg.rst`
- `augmentations/lensflare.rst`
- `augmentations/letterpress.rst`
- `augmentations/lightinggradient.rst`
- `augmentations/linesdegradation.rst`
- `augmentations/lowinkperiodiclines.rst`
- `augmentations/lowinkrandomlines.rst`
- `augmentations/lowlightnoise`
- `augmentations/markup.rst`
- `augmentations/moire.rst`
- `augmentations/noisetexturize.rst`
- `augmentations/noisylines.rst`
- `augmentations/quasi_crystal.rst`
- `augmentations/reflectedlight.rst`
- `augmentations/scribbles.rst`
- `augmentations/shadowcast.rst`
- `augmentations/subtlenoise.rst`
- `augmentations/voronoi.rst`
- `augmentations/watermark.rst`

## การเสริมแต่งระดับเชิงพื้นที่ (Spatial Level Augmentations)

*(รายการไฟล์เอกสารย่อยใน `toctree` — ความลึกสูงสุด `1`)*

- `augmentations/bookbinding.rst`
- `augmentations/folding.rst`
- `augmentations/geometric.rst`
- `augmentations/glitcheffect.rst`
- `augmentations/inkshifter.rst`
- `augmentations/pageborder.rst`
- `augmentations/rescale.rst`
- `augmentations/sectionshift.rst`
- `augmentations/squish.rst`
