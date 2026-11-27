# ระบบนิเวศ Kraken 7.0–7.2 (`kraken`, `party`, `dfine_kraken`, `pangoline`) (Kraken 7.0–7.2 Ecosystem)

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** mittagessen | คลัง GitHub และบันทึกการปล่อยรุ่นปี 2026 (`GitHub Repositories & 2026 Releases`)
> - **แหล่งต้นทางออนไลน์:** <https://github.com/mittagessen/kraken>
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - **Kraken 7.0–7.2:** ปรับรูปแบบไฟล์น้ำหนักเป็น `safetensors` + คอนฟิกแบบ YAML + คงเฉพาะข้อมูล baseline; **รุ่น 7.1 (ส.ค. 2569)** ใช้สถาปัตยกรรม **`PP-OCRv6`** (ประเมินข้าม `42` ภาษา รวม `108,010` บรรทัด); **รุ่น 7.2 (พ.ย. 2569)** ใช้ BLLA compound loss บนชุดข้อมูล `11,200` หน้า พร้อมตัวกรอง Sato บน GPU ที่เร็วขึ้นราว `10×` เท่า
>   - **`party`:** ระบบรู้จำเอกสารด้วยลายมือทั้งหน้า (`Page-wise HTR`: `Swin + Baseline Pos + Tiny Llama octet decoder`) ใช้ชุดข้อมูล `.arrow`
>   - **`dfine_kraken`:** ตัวตรวจจับ `D-FINE` `37` คลาสตามอนุกรมวิธาน `SegmOnto` (แทนที่ `YALTAI`) และ **`pangoline`** สำหรับเรนเดอร์ Vector PDF คู่กับไฟล์ `ALTO XML` สังเคราะห์

---

## ระบบรู้จำระดับหน้า Party (`mittagessen/party`)

> **ต้นทาง:** <https://raw.githubusercontent.com/mittagessen/party/main/README.md>

**party** ย่อมาจาก **PA**ge-wise **R**ecognition of **T**ext-**y** เป็นตัวแทนสำหรับตัวรู้จำข้อความแบบดั้งเดิมในระบบรู้จำข้อความอัตโนมัติ (Automated Text Recognition: ATR) ที่ใช้แบบจำลองข้อมูลเส้นบรรทัดฐานร่วมกับโพลีกอนล้อมรอบ (`baseline + bounding polygon` โดยไม่จำเป็นต้องใช้โพลีกอนล้อมรอบอีกต่อไป) รวมถึงแบบจำลองข้อมูลบรรทัดแบบกรอบล้อมรอบ (`bounding box`)

`party` ประกอบด้วยตัวเข้ารหัสภาพ `Swin Vision Transformer`, การฝังตำแหน่งเส้นบรรทัดฐาน (`baseline positional embeddings`) และตัวถอดรหัส [`tiny Llama`](https://github.com/mittagessen/bytellama) ที่ฝึกสอนบนการตัดโทเคนระดับอ็อกเทต (`octet tokenization`)

*[ภาพประกอบแผนภาพบล็อกการทำงานของแบบจำลอง party (`party model functional block diagram`) ไม่สามารถดาวน์โหลดได้จากแหล่งต้นทาง]*[^1]

ในเวอร์ชันล่าสุดของ `party` ได้เพิ่ม**โทเคนภาษา (`language tokens`)** เพื่อช่วยกำหนดทิศทางผลลัพธ์ของแบบจำลองให้มุ่งสู่ภาษาที่ต้องการในระดับรายบรรทัดระหว่างการอนุมาน การใช้งานโทเคนภาษานี้เป็นทางเลือกเสริมแต่แนะนำให้เปิดใช้กับเอกสารที่อ่านยาก เพื่อป้องกันไม่ให้แบบจำลองสลับภาษาเองโดยสุ่ม ทั้งนี้เมื่อไม่ได้ระบุแท็กภาษา แบบจำลองจะสร้างโทเคนอย่างน้อยหนึ่งตัวเพื่อบ่งชี้ภาษาที่แบบจำลองคาดว่าปรากฏอยู่ในบรรทัดนั้น

แบบจำลองฐานที่รองรับโทเคนภาษาเปิดให้ดาวน์โหลดแล้วที่ [Zenodo (`10.5281/zenodo.14616980`)](https://doi.org/10.5281/zenodo.14616980)

แม้ว่าแบบจำลองจะทำงานได้ดีพอสมควรบนภาษาและชุดอักษรที่พบบ่อยในข้อมูลฝึกสอน **แต่โดยทั่วไปคาดหมายว่าจำเป็นต้องนำไปปรับละเอียด (fine-tuning) ก่อนใช้งานจริง โดยเฉพาะอย่างยิ่งเพื่อให้สอดคล้องกับแนวทางการถอดความ (transcription guidelines) ที่ผู้ใช้ต้องการ**

### การติดตั้ง (`Installation`)

```bash
$ pip install .
```

### การปรับละเอียด (`Fine Tuning`)

`party` ต้องฝึกสอนบนชุดข้อมูลที่คอมไพล์ล่วงหน้าจากไฟล์ `PageXML` หรือ `ALTO XML` ซึ่งบรรจุคำถอดความรายบรรทัดและข้อมูลเส้นบรรทัดฐาน (baseline) ของแต่ละบรรทัด ทั้งนี้รูปแบบชุดข้อมูลแบบไบนารีของ `party` **ไม่เข้ากัน (`NOT` compatible)** กับ `kraken` (และชุดข้อมูลเก่าก่อนยุคโทเคนภาษาต้องนำมาคอมไพล์ใหม่ทั้งหมด) แต่ขั้นตอนการคอมไพล์มีความคล้ายคลึงกัน:

```bash
$ party compile -o dataset.arrow *.xml
```

โทเคนภาษาจะถูกดึงมาจากเมตาดาต้าภาษาในระดับบรรทัดของไฟล์ XML หากไฟล์ของคุณไม่มีเมตาดาต้าดังกล่าว (ไฟล์ส่วนใหญ่ไม่มี) ระบบจะตั้งโทเคนเป็น `und` โดยอัตโนมัติ มีคำสั่งย่อยเสริมสำหรับเขียนไฟล์ XML ใหม่เพื่อกำหนดภาษาให้ทุกบรรทัดได้ดังนี้:

```bash
$ party set-lang ces *.xml
```

วิธีปรับละเอียดแบบจำลองฐานที่ฝึกสอนล่วงหน้าแล้วบนไฟล์ชุดข้อมูลที่ระบุในไฟล์รายการ (manifest) โดยใช้ GPU ทั้งหมดที่มี:

```bash
$ party train --load-from-repo 10.5281/zenodo.14616980 --workers 32 -t train.lst -e val.lst
```

ตามพารามิเตอร์เริ่มต้น ระบบจะสุ่มตัวอย่างพรอมต์ทั้งแบบเส้นบรรทัดฐาน (`baseline`) และแบบกรอบล้อมรอบ (`bounding box`) จากข้อมูลฝึกสอน ขอแนะนำให้ปรับละเอียดแบบจำลองด้วยการฝังบรรทัดแบบโมดอลเดียว (uni-modal line embeddings) โดยเลือกเฉพาะรูปแบบบรรทัดที่วิธีการแบ่งส่วนของคุณผลิตออกมา เช่น:

```bash
$ party train --load-from-repo 10.5281/zenodo.14616980 -t train.lst -e val.lst --prompt-mode curves
```

หรือ:

```bash
$ party train --load-from-repo 10.5281/zenodo.14616980 -t train.lst -e val.lst --prompt-mode boxes
```

การฝึกสอนต่อจากไฟล์น้ำหนักหรือจุดตรวจสอบที่มีอยู่:

```bash
$ party train --load-from-file best.safetensors -t train.lst -e val.lst
```

นอกจากนี้ยังสามารถสั่งทำงานต่อ (`resume`) เพื่อกู้คืนสถานะการฝึกสอนทั้งหมดได้:

```bash
$ party train --resume checkpoint_03-0.0640.ckpt
```

### การแปลงจุดตรวจสอบ (`Checkpoint conversion`)

จุดตรวจสอบ (checkpoints) จำเป็นต้องแปลงให้อยู่ในรูปแบบ `safetensors` เสียก่อนจึงจะนำไปใช้อนุมานและทดสอบได้:

```bash
$ ketos convert -o model.safetensors checkpoint.ckpt
```

### การอนุมาน (`Inference`)

การอนุมานและการทดสอบจำเป็นต้องมี [`kraken`](https://kraken.re) ที่ทำงานได้ติดตั้งอยู่ (ซึ่งจะถูกติดตั้งให้อัตโนมัติพร้อม `party`)

หากต้องการรู้จำข้อความในภาพหน้าที่แบ่งส่วนล่วงหน้าไว้แล้วในไฟล์ PageXML หรือ ALTO ให้ดาวน์โหลดแบบจำลองฐานแล้วรันการอนุมานตามปกติผ่าน `kraken`:

```bash
$ kraken get 10.5281/zenodo.14616980
Processing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 518.4/518.4 MB 0:00:00 0:02:01
Model dir: /home/mittagessen/.local/share/htrmopo/c4c16bf2-be07-592d-8486-b9b0ef0ac468 (model files: model.safetensors)
$ kraken --precision bfloat16 -d cuda:0 -f xml -a -i in.xml out.xml ocr -B 32 -m /home/mittagessen/.local/share/htrmopo/c4c16bf2-be07-592d-8486-b9b0ef0ac468/model.safetensors
```

เส้นทางไปยังไฟล์ภาพจะถูกดึงออกมาจากไฟล์นำเข้า XML โดยอัตโนมัติ

อีกทางเลือกหนึ่ง `party` มีคำสั่ง `ocr` ของตนเองที่เปิดให้ตั้งค่าตัวเลือกเฉพาะทางของ `party`:

```bash
$ party --precision bf16-mixed -d cuda:0 ocr -m 10.5281/zenodo.14616980 -a -i in.xml out.xml -B 32 --add-lang-token
```

เนื่องจาก `party` เป็นแบบจำลองสำหรับการรู้จำเพียงอย่างเดียว (recognition-only) ข้อมูลนำเข้า**ต้องเป็นไฟล์ PageXML หรือ ALTO ที่แบ่งส่วนล่วงหน้าแล้วเท่านั้น** แบบจำลองสามารถเลือกได้ทั้งจากคลัง [HTRMoPo](https://htrmopo.org) ด้วย `-m` หรือจากไฟล์ `safetensors`/จุดตรวจสอบในเครื่องด้วย `-l` หากไม่ระบุทั้งสองอย่างระบบจะดาวน์โหลดแบบจำลองฐานให้อัตโนมัติ การจัดเก็บผลลัพธ์ใช้ `ALTO` (`-a`) เป็นค่าเริ่มต้น แต่รองรับทั้ง `PageXML` (`-x`), `hOCR` (`-h`), `abbyyXML` (`-y`) และข้อความธรรมดา (`-n`) สามารถเปิดใช้การกำหนดเงื่อนไขด้วยภาษาได้ด้วย `--add-lang-token`

### การทดสอบ (`Testing`)

ขณะนี้การทดสอบรองรับเฉพาะไฟล์ชุดข้อมูลแบบไบนารีเท่านั้น เช่นเดียวกับการอนุมาน ระบบจะเลือกพรอมต์แบบเส้นโค้งหากแบบจำลองรองรับทั้งสองแบบ แต่สามารถระบุชนิดพรอมต์ของบรรทัดได้โดยตรง:

```bash
$ party -d cuda:0 test --curves --load-from-file arabic.safetensors  */*.arrow
$ party -d cuda:0 test --boxes --load-from-file arabic.safetensors  */*.arrow
$ party -d cuda:0 test --curves --load-from-repo 10.5281/zenodo.14616980 */*.arrow
$ party -d cuda:0 test --boxes --load-from-repo 10.5281/zenodo.14616980 */*.arrow
```

### สมรรถนะ (`Performance`)

การใช้ทรัพยากรในการฝึกสอนและการอนุมานขึ้นอยู่กับการเปิดใช้การปรับให้เหมาะสม (optimizations) หลายประการอย่างมาก การคอมไพล์ Torch (`Torch compilation`) ซึ่งจำเป็นสำหรับการเร่งความเร็วกลไก attention ถูกเปิดไว้เป็นค่าเริ่มต้น ทว่าการฝึกสอนความแม่นยำต่ำ (ซึ่งไม่รองรับบน CPU) ต้องกำหนดเองด้วย `party --precision bf16-mixed ...` ทั้งนี้สามารถลดการใช้หน่วยความจำขณะฝึกสอนลงได้อย่างมากด้วยการแช่แข็งตัวเข้ารหัสภาพผ่านตัวเลือก `--freeze-encoder`

การเร่งความเร็วระดับปานกลางบน CPU ทำได้ผ่านการทำงานแบบขนานภายในตัวดำเนินการ (`party --threads 4 ocr ...`) ส่วนการลดทอนความแม่นยำแบบ quantization ยังไม่รองรับในขณะนี้

---

## D-FINE Kraken (`mittagessen/dfine_kraken`)

> **ต้นทาง:** <https://raw.githubusercontent.com/mittagessen/dfine_kraken/main/README.md>

นี่คือการดัดแปลงและปรับโครงสร้างใหม่จาก [การใช้งานของ ArgoHA](https://github.com/ArgoHA/custom_d_fine) สำหรับตัวตรวจจับวัตถุ **[D-FINE](https://arxiv.org/abs/2410.13842)** เพื่อให้สอดคล้องกับมาตรฐานของชุมชนวิจัยด้านการวิเคราะห์โครงร่างเอกสาร (โบราณ) และใช้เป็นรากฐานสำหรับการผนวกรวมเข้ากับเอนจิน ATR [`kraken`](https://kraken.re)

### การติดตั้ง (`Installation`)

`kraken` กำลังอยู่ระหว่างการเขียนโครงสร้างใหม่เพื่อรองรับการผนวกวิธีการใหม่ ๆ เช่นในคลังนี้ผ่านระบบปลั๊กอิน คลังนี้ใช้สถาปัตยกรรมใหม่ซึ่งจะกลายเป็น `kraken 7.0` ดังนั้น**แบบจำลองที่ผลิตจากคลังนี้จะไม่สามารถใช้งานร่วมกับ `kraken` รุ่นก่อนหน้าได้**

สำหรับรุ่นเสถียรล่าสุดให้รัน:

```bash
$ pip install dfine_kraken
```

หรือโคลนคลังแล้วรัน:

```bash
$ pip install .
```

การติดตั้งนี้จะเพิ่มคำสั่ง `dfine` ที่ใช้ฝึกสอนแบบจำลองได้:

```bash
$ dfine ... train ...
```

### การฝึกสอน (`Training`)

ไวยากรณ์พื้นฐานคล้ายคลึงกับการฝึกสอนการแบ่งส่วนของ `kraken` ด้วยไฟล์ Page หรือ ALTO XML มาก ระหว่างการปรับโครงสร้างใหม่ ตัวเลือกการกรองและการแปลงชุดข้อมูลหลายตัวได้ถูกถอดออก และแทนที่ด้วยพจนานุกรมที่จับคู่ชื่อคลาสเข้ากับดัชนี (mapping dictionaries) เนื่องจากการกำหนดพจนานุกรมบนบรรทัดคำสั่งทำได้ยุ่งยาก การจับคู่ที่ไม่ได้กำหนด 1 ดัชนีต่อ 1 คลาสในข้อมูลต้นทางจึงต้องกำหนดไว้ในไฟล์คอนฟิกการทดลองแบบ YAML

การฝึกสอนแบบจำลองพื้นฐานเป็นเวลา `50` รอบ (epochs) จากศูนย์:

```bash
$ dfine -d cuda:0 train *.xml
```

การตั้งค่าเริ่มต้นจะฝึกสอนบรรทัดและบริเวณ (`regions`) ร่วมกัน หากไม่ต้องการเช่นนั้น ให้ดูตัวอย่างไฟล์คอนฟิก [`experiments/config.yaml`](https://github.com/mittagessen/dfine_kraken/blob/main/experiments/config.yaml) เพื่อปิดการตรวจจับบรรทัดข้อความในรูปแบบกรอบล้อมรอบ (`bbox`)

### การอนุมานและแบบจำลองที่ฝึกสอนล่วงหน้า (`Inference & Pretrained Models`)

การอนุมานผนวกรวมอยู่ใน `kraken` โดยต้องแปลงจุดตรวจสอบเป็นไฟล์น้ำหนักก่อน:

```bash
$ ketos convert -o dfine.safetensors checkpoint.ckpt
```

จากนั้นรัน `kraken ... segment ...` ตามปกติ:

```bash
$ kraken -i input.jpg out.xml -a segment -i dfine.safetensors
```

แบบจำลองแบ่งส่วนบริเวณ (region segmentation) ที่ฝึกสอนล่วงหน้าแล้วบนชุดข้อมูล [LADaS](https://github.com/DEFI-COLaF/LADaS/) โดยใช้อนุกรมวิธาน [SegmOnto](https://segmonto.github.io/) (`37` ประเภทบริเวณ) เปิดให้ดาวน์โหลดครบทุกรุ่นขนาดผ่าน `kraken get` (หรือ `kraken download`):

| รุ่นย่อย (Variant) | ขนาด (Size) | mAP@50 | คำสั่งดาวน์โหลด (Download command) |
|---|---|---|---|
| nano | ~15 MB | 0.2960 | `kraken get 10.5281/zenodo.18715384` |
| small | ~42 MB | 0.3864 | `kraken get 10.5281/zenodo.18715381` |
| medium | ~79 MB | 0.3915 | `kraken get 10.5281/zenodo.18715373` |
| large | ~126 MB | **0.4308** | `kraken get 10.5281/zenodo.18715364` |
| extra_large | ~252 MB | 0.4164 | `kraken get 10.5281/zenodo.18715367` |

รุ่น **`large`** ให้สมรรถนะดีที่สุด ส่วนรุ่น `extra_large` มีความถดถอยเล็กน้อยซึ่งน่าจะเกิดจากการจำเกิน (overfitting) จึงแนะนำให้ใช้รุ่น `large` เพื่อความแม่นยำสูงสุด:

```bash
$ kraken get 10.5281/zenodo.18715373
Processing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 79.1/79.1 MB 0:00:00 0:00:02
Model dir: /home/mittagessen/.local/share/htrmopo/d58d541d-82cf-5ab2-b27b-a20fe2548229 (model files: ladas_m.safetensors)
$ kraken -i input.jpg out.xml -a segment -i ladas_m.safetensors
...
```

---

## เครื่องมือสร้างเอกสารสังเคราะห์ Pangoline (`mittagessen/pangoline`)

> **ต้นทาง:** <https://raw.githubusercontent.com/mittagessen/pangoline/main/README.md>

**PangoLine** เป็นเครื่องมือพื้นฐานสำหรับเรนเดอร์ข้อความดิบ (แนวนอน) ลงเป็นเอกสาร PDF และสร้างไฟล์ ALTO XML คู่ขนานสำหรับแต่ละหน้าที่มีข้อมูลเส้นบรรทัดฐานและกรอบล้อมรอบครบถ้วน ออกแบบมาเพื่อรองรับระบบการเขียนส่วนใหญ่ของโลกสำหรับสร้างข้อมูลฝึกสอนระดับหน้าแบบสังเคราะห์ให้ระบบรู้จำข้อความอัตโนมัติ ความสามารถในปัจจุบันยังเรียบง่าย โดย PDF ที่ได้เป็นข้อความคอลัมน์เดียว จัดชิดขอบทั้งสองด้าน (`justified`) ไม่ตัดคำ และแบ่งขึ้นหน้าใหม่โดยอัตโนมัติเมื่อเต็มหน้า

### การติดตั้ง (`Installation`)

คุณจำเป็นต้องมี `PyGObject` และไลบรารี `Pango/Cairo` ในระบบ เนื่องจาก `PyGObject` เผยแพร่เฉพาะซอร์สโค้ด จึงต้องมีคอมไพเลอร์ภาษา C และเครื่องมือบิลด์ติดตั้งไว้ วิธีที่ง่ายกว่าคือใช้ `conda`:

```bash
~> conda create --name pangoline-py3.11 -c conda-forge python=3.11
~> conda activate pangoline-py3.11
~> conda install -c conda-forge pygobject pango Cairo click jinja2 rich pypdfium2 lxml pillow
```

จากนั้นติดตั้งจาก PyPI หรือติดตั้งตรงจากคลัง Git ที่ดาวน์โหลดมา:

```bash
~> pip install pangoline-tool
# หรือ:
~> pip install --no-deps .
```

### การใช้งาน (`Usage`)

#### การเรนเดอร์ (`Rendering`)

PangoLine เรนเดอร์ข้อความในขั้นแรกเป็นไฟล์ Vector PDF และไฟล์จำลอง ALTO ตามมิติขนาด `"ทางกายภาพ"` ที่กำหนดได้:

```bash
~> pangoline render doc.txt
Rendering ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
```

สามารถตั้งตัวเลือกควบคุมการเรนเดอร์ เช่น ขนาดหน้า ระยะขอบ ภาษา และทิศทางฐานข้อความได้ด้วยตนเอง เช่น:

```bash
~> pangoline render -p 216 279 -l en-us -f "Noto Sans 24" doc.txt
```

สามารถจัดสไตล์ข้อความด้วย [Pango Markup](https://docs.gtk.org/Pango/pango_markup.html) ได้เช่นกัน (ปิดเป็นค่าเริ่มต้น เปิดใช้ด้วยแฟลก `--markup`) โดยต้องหลีกอักขระที่เป็นส่วนหนึ่งของ XML เช่น `&`, `<`, `>`, เครื่องหมายคำพูด และอักขระควบคุมด้วย [HTML entities](https://en.wikipedia.org/wiki/List_of_XML_and_HTML_character_entity_references):

```bash
~> pangoline render --markup doc.txt
```

นอกจากนี้ยังสามารถสุ่มแทรกรูปแบบตัวอักษรให้กับ[ส่วนแบ่งคำตามมาตรฐาน Unicode](https://unicode.org/reports/tr29/#Word_Boundaries) โดยสุ่มเลือกจากรายการสไตล์ที่กำหนดได้:

```bash
~> pangoline render --random-markup-probability 0.01 doc.txt
```

ค่าความน่าจะเป็นคือโอกาสที่ส่วนแบ่งคำหนึ่ง ๆ จะได้รับการจัดสไตล์อย่างน้อย 1 รูปแบบ (เมื่อตั้งมากกว่า 0 ระบบจะเปิดใช้ชุดย่อยของสไตล์ทั้งหมดเป็นค่าเริ่มต้น) สามารถกำหนดรายการสไตล์ที่เป็นไปได้เอง:

```bash
~> pangoline render --random-markup-probability 0.01 --random-markup style_italic --random-markup variant_smallcaps doc.txt
```

*(ความหมายของแต่ละค่าดูได้ใน[คู่มือ Pango](https://docs.gtk.org/Pango/pango_markup.html))*

การจัดสไตล์ด้วยสีแยกจัดการต่างจากสไตล์อื่นเล็กน้อย ปกติใช้ `foreground_*` และเนื่องจาก Pango รองรับสีจำนวนมาก จึงมีชื่อย่อ `foreground_random` เพื่อเปิดใช้สีที่เป็นไปได้ทั้งหมด:

```bash
~> pangoline render  --random-markup-probability 0.01 --random-markup foreground_random doc.txt
```

*(ข้อควรระวัง: เมื่อใช้การสุ่มสไตล์รายคำ **ห้าม** escape อักขระควบคุมในข้อความต้นฉบับ เพราะ `pangoline` จะ escape ให้อัตโนมัติ)*

#### การแรสเตอร์ (`Rasterization`)

ในขั้นที่สอง ไฟล์เวกเตอร์เหล่านั้นสามารถแปลงเป็นภาพแรสเตอร์ PNG พร้อมปรับมาตราส่วนพิกัดในไฟล์ ALTO ให้ตรงกับความละเอียดที่เลือก (ค่าเริ่มต้น `300 dpi`):

```bash
~> pangoline rasterize doc.0.xml doc.1.xml ...
Rasterizing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00
```

ไฟล์ที่แรสเตอร์แล้วคู่กับ ALTO สามารถนำไปใช้ฝึกสอน ATR ได้ทันที หากต้องการให้ภาพดูสมจริงยิ่งขึ้นสามารถซ้อนข้อความลงบนภาพพื้นผิววัสดุเขียน (เช่น กระดาษเก่า) ได้:

```bash
~> pangoline rasterize -w ~/background_1.jpg doc.0.xml doc.1.xml ...
```

เมื่อส่งภาพพื้นหลังหลายภาพ ระบบจะสุ่มตัวอย่างให้แต่ละหน้า (มีไฟล์รวมพื้นผิวกระดาษเปล่า 70 แบบต่างที่มา ต่างคุณภาพดิจิทัลไลเซชัน และต่างสภาพการเก็บรักษาอยู่ที่ [`paper.tar`](http://l.unchti.me/paper.tar)) สำหรับคลังข้อความขนาดใหญ่ควรประมวลผลแบบขนาน:

```bash
~> pangoline --workers 8 render *.txt
~> pangoline --workers 8 rasterize *.xml
```

### ข้อจำกัดและแหล่งทุนสนับสนุน (`Limitations & Funding`)

เพื่อให้ได้คุณภาพการจัดเรียงพิมพ์ที่เหมาะสม Pango จำเป็นต้องจัดวางข้อความทั้งหมดบนเลย์เอาต์เดียวก่อน แล้วจึงแยกเป็นรายหน้าด้วยการเลื่อนแต่ละบรรทัดลงบนพื้นผิวหน้า แนวทางนี้ทำให้ความยาวพื้นที่พิมพ์สูงสุดของข้อความหนึ่งไฟล์ถูกจำกัดไว้ที่ `739.8` เมตร (ประมาณ `3,000` หน้าขึ้นกับขนาดกระดาษและขอบ) ก่อนที่จะเกิดค่าล้น (overflow) ของตำแหน่งอ้างอิงแกน y แบบจำนวนเต็ม `32` บิต

![ร่วมสนับสนุนทุนวิจัยโดยสหภาพยุโรป](images/doc_01.jpg)

> **แหล่งทุนสนับสนุน:** โครงการนี้ได้รับทุนสนับสนุนส่วนหนึ่งจากสหภาพยุโรป (*Co-financed by the European Union*: ERC, โครงการ **MiDRASH**, หมายเลขโครงการ `101071829`)

---

## บันทึกการปล่อยรุ่นอย่างเป็นทางการ Kraken 7.x (`Kraken 7.x Official Release Notes`)

### รุ่น `7.2` (2026-11-20)

#### จุดเด่น (`Highlights`)

- **แบบจำลองแบ่งส่วน BLLA ค่าเริ่มต้นตัวใหม่:** ฝึกสอนใหม่ด้วย `compound loss` บนชุดข้อมูลขนาดใหญ่ขึ้นเป็น `11,200` หน้า เพิ่มเอกสารตัวพิมพ์, ภาพถ่ายจากอุปกรณ์พกพา และชุดอักษรที่ไม่ใช่อักษรละติน (ส่วนใหญ่เป็นภาษาอาหรับ) ดู Model Card ที่ [`zenodo.org/records/22879549`](https://zenodo.org/records/22879549)
- **การแบ่งส่วนเส้นบรรทัดฐานและการสร้างโพลีกอนที่เร็วขึ้น:** ตัวกรอง Sato ถูกตัดปลาย (truncated) และทำงานแบบขนานแล้ว พร้อมมีเวอร์ชัน PyTorch สำหรับ GPU ที่ใช้การคอนโวลูชัน; การไล่ขอบเขตบริเวณ (`Region boundary tracing`) เร็วขึ้นประมาณ **`10×`** เท่า รวมถึงการคำนวณ ROI และการหมุนบรรทัดที่เร็วขึ้นอย่างมาก ทำให้การใช้ GPU ในตอนนี้ให้ความเร็วเหนือกว่า CPU เพียงอย่างเดียวอย่างชัดเจน
  - *แผนภูมิอ้างอิงภายนอก (`blla_speed`):* [`f2f91635-b402-4167-b0e9-c9d49324eb60`](https://github.com/user-attachments/assets/f2f91635-b402-4167-b0e9-c9d49324eb60)[^2]
- **เปิดรองรับ Python 3.14 แล้ว**

#### การเปลี่ยนแปลงที่ไม่เข้ากันกับรุ่นเดิม การปรับปรุง และการแก้ไขบั๊ก

- **Breaking changes:** ถอดค่า `--resize` แบบ `add` และ `both` ที่เลิกใช้มานานใน `ketos train` และ `ketos segtrain` ออกแล้ว ให้ใช้ `union` และ `new` แทน
- **Changes:**
  - ถอดตัวสกัดโพลีกอนรุ่นเก่า (`legacy polygon extractor`) ออกแล้ว แฟลก `--legacy-polygons` (`ketos train`), `--no-legacy-polygons` (`kraken ocr` / `ketos test`) และคอนฟิก `legacy_polygons` / `no_legacy_polygons` ยังคงรับค่าได้แต่ไม่มีผลใด ๆ และจะถูกถอดออกถาวรใน `kraken 8` (หลังทดสอบพบว่าความต่างของผลทำนายระหว่างสองตัวสกัดอยู่ในขอบเขตความไม่แน่นอนโดยธรรมชาติของไลบรารี ML สมัยใหม่)
  - `segtrain` จับคู่คลาสของชุดข้อมูลเข้ากับคลาสของโมเดลตามชื่อก่อนปรับโครงสร้างโมเดล ทำให้การปรับละเอียดในโหมด `union`/`new` ไม่เปลี่ยนชื่อป้ายกำกับเดิมที่โมเดลมีอยู่แล้ว (`#806`)
  - เพิ่มการตั้งค่าระดับบนสุด `wandb_project` (`ketos --wandb-project` หรือ YAML) สำหรับ `train`, `segtrain`, `rotrain` และ `pretrain`
  - ตัวบันทึก TensorBoard ใช้งานร่วมกับ `tensorboardX` ได้แล้ว (`#807`)
- **Bug fixes:**
  - การสร้างโพลีกอนใกล้ขอบภาพคงทนขึ้น: สร้าง ROI ที่ขอบได้ถูกต้อง (`#825`), แก้จุดตัดรังสี, บีบช่วงพิกัด (`clamped`) และเส้นบรรทัดฐานไม่จำเป็นต้องเรียบมากในการคำนวณออฟเซ็ต
  - แก้ปัญหาตัวรู้จำแบบขนานทิ้งแบตช์เมื่อบรรทัดสุดท้ายของแบตช์ให้ผลลัพธ์ว่าง
  - การจัดแนวบังคับ (`Forced alignment`) ให้ผลตรงกับผลลัพธ์การรู้จำแล้ว
  - แก้ปัญหาระบบลำดับการอ่านแบบโครงข่ายประสาทร่วมกับโมเดลรวม (`combined models`)
  - `ketos segtest` เลือกช่องเอาต์พุตถูกต้องและนับจำนวนวัตถุของคลาสที่รวมเข้าด้วยกันอย่างถูกต้อง (`#812`)
  - แก้การล่มใน API เก่า `blla.segment()` กับไฟล์โมเดลที่ไม่มี hyperparameters
  - ขั้นตอนการแบ่งส่วนไม่เขียน `repr` เต็มรูปแบบของโมเดลลงใน log ทุกหน้าอีกต่อไป
- **Misc:** อัปเกรด `lightning` เป็น `2.6.6`, อัปเดต CI actions และเพิ่ม Dependabot *(ขอบคุณ Thibault Clérice, Stefan Weil และ kobiljon สำหรับการมีส่วนร่วม)*

---

### รุ่น `7.1` (2026-08-05)

#### สิ่งที่เปลี่ยนแปลง (`What's changed`)

รุ่นนี้เพิ่ม**สถาปัตยกรรมการรู้จำแบบใหม่อิงตาม [PP-OCRv6](https://arxiv.org/abs/2606.13108)** พร้อมแบบจำลองฐานหลายภาษาที่ฝึกสอนล่วงหน้าแล้ว 3 ขนาด ได้แก่ [`tiny`](https://zenodo.org/records/21788403) / [`small`](https://zenodo.org/records/21788405) / [`medium`](https://zenodo.org/records/21788410) ตัวสถาปัตยกรรมประสาทเทียมแทบจะเหมือนต้นฉบับทุกประการ แต่ได้ปรับค่า hyperparameters และกระบวนการฝึกสอนให้เหมาะกับเอกสารโบราณโดยเฉพาะ

แบบจำลองฐานฝึกสอนบนคลังข้อมูลที่หลากหลายทั้งเอกสารโบราณลายมือเขียนและเอกสารตัวพิมพ์ โดยรวบรวมชุดข้อมูล ATR เอกสารโบราณที่เข้าถึงได้แบบเปิดแทบทั้งหมด ผสานกับชุดข้อมูลส่วนตัวบางส่วน และข้อมูลสังเคราะห์ที่สร้างจาก `pangoline`

คะแนนสำหรับทุกภาษาที่รองรับแสดงในตารางด้านล่าง *(หมายเหตุ: นอกเหนือจากภาษายุโรปตะวันตก ภาษาฮีบรู และภาษาอาหรับในระดับหนึ่งแล้ว ชุดข้อมูลที่ใช้อาจไม่ได้ออกแบบมาเพื่อฝึกแบบจำลองทั่วไป จึงอาจครอบคลุมไม่สม่ำเสมอและมีแนวทางการถอดความเฉพาะถิ่น)*

| ภาษา (Language) | บรรทัด (Lines) | Tiny CER (%) | Tiny WER (%) | Small CER (%) | Small WER (%) | Medium CER (%) | Medium WER (%) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ancient Greek | 451 | 22.98 | 87.79 | 13.24 | 66.76 | 7.21 | 44.03 |
| Arabic | 1,926 | 20.11 | 68.77 | 13.63 | 52.44 | 9.38 | 38.90 |
| Catalan | 128 | 5.47 | 26.59 | 2.48 | 13.33 | 2.10 | 11.84 |
| Church Slavonic | 6,599 | 17.81 | 65.44 | 11.47 | 48.99 | 7.53 | 33.66 |
| Classical Armenian \* | 3,580 | 0.64 | 3.23 | 0.15 | 0.90 | 0.06 | 0.35 |
| Corsican | 50 | 1.88 | 13.33 | 1.23 | 8.24 | 0.58 | 3.14 |
| Czech | 922 | 15.47 | 61.28 | 9.61 | 45.72 | 7.38 | 37.14 |
| Danish | 25 | 1.29 | 10.89 | 0.81 | 6.44 | 0.48 | 4.46 |
| Dutch | 4,384 | 14.31 | 51.81 | 8.97 | 35.90 | 6.86 | 27.85 |
| English | 2,005 | 14.43 | 46.77 | 8.18 | 28.45 | 5.90 | 20.35 |
| Finnish | 7,907 | 1.16 | 6.83 | 0.77 | 4.73 | 0.63 | 3.97 |
| French | 5,967 | 14.02 | 31.40 | 10.01 | 20.27 | 7.56 | 14.63 |
| Georgian | 394 | 28.72 | 85.71 | 19.41 | 70.57 | 12.75 | 51.15 |
| German | 3,007 | 4.61 | 17.96 | 2.51 | 9.86 | 1.62 | 7.20 |
| German (shorthand) | 830 | 41.20 | 84.51 | 25.78 | 62.53 | 17.46 | 47.69 |
| Ge'ez \* | 2,992 | 1.27 | 5.58 | 0.32 | 1.41 | 0.11 | 0.46 |
| Hebrew | 3,426 | 9.11 | 26.32 | 6.50 | 18.48 | 5.06 | 14.21 |
| Hungarian | 38 | 3.20 | 23.05 | 2.82 | 18.79 | 2.40 | 16.67 |
| Irish \* | 2,824 | 1.00 | 4.15 | 0.32 | 1.57 | 0.14 | 0.68 |
| Italian | 2,611 | 7.22 | 28.24 | 3.90 | 15.32 | 2.89 | 10.90 |
| Latin | 5,748 | 14.03 | 44.34 | 9.12 | 31.91 | 6.45 | 23.91 |
| Latvian \* | 2,397 | 1.25 | 6.48 | 0.48 | 2.68 | 0.29 | 1.56 |
| Lithuanian \* | 2,615 | 1.30 | 6.73 | 0.71 | 3.69 | 0.48 | 2.45 |
| Malayalam | 59 | 48.79 | 99.21 | 36.44 | 96.04 | 26.18 | 84.96 |
| Middle Dutch | 3,014 | 12.44 | 43.63 | 8.00 | 29.59 | 6.77 | 25.42 |
| Middle French | 3,970 | 8.70 | 32.38 | 5.03 | 21.14 | 3.41 | 15.46 |
| Multilingual (mixed) | 241 | 3.49 | 17.99 | 1.63 | 8.78 | 1.00 | 5.42 |
| Norwegian | 2,335 | 14.96 | 48.04 | 7.62 | 27.35 | 5.22 | 19.27 |
| Ottoman Turkish | 451 | 10.70 | 48.25 | 7.22 | 33.05 | 5.92 | 27.19 |
| Persian | 990 | 9.34 | 36.76 | 5.98 | 25.40 | 4.66 | 20.46 |
| Polish | 2,766 | 1.93 | 10.21 | 0.70 | 4.21 | 0.42 | 2.44 |
| Portuguese | 2,763 | 23.53 | 71.50 | 14.29 | 51.72 | 10.06 | 38.45 |
| Romanian \* | 2,412 | 1.50 | 6.87 | 0.66 | 3.27 | 0.38 | 1.85 |
| Russian | 3,053 | 25.11 | 68.33 | 16.34 | 49.26 | 12.34 | 37.21 |
| Serbian (Cyrillic) \* | 2,789 | 0.58 | 2.71 | 0.10 | 0.56 | 0.04 | 0.21 |
| Slovak | 1,550 | 5.11 | 21.50 | 3.24 | 14.08 | 2.62 | 10.70 |
| Slovenian \* | 2,741 | 2.42 | 6.87 | 1.65 | 3.88 | 1.34 | 3.02 |
| Spanish | 5,465 | 6.19 | 21.49 | 5.00 | 18.82 | 4.49 | 17.61 |
| Swedish | 3,555 | 11.89 | 45.04 | 5.88 | 25.89 | 3.56 | 16.61 |
| Syriac | 1,801 | 10.74 | 44.40 | 6.73 | 30.25 | 4.80 | 21.72 |
| Ukrainian | 1,253 | 13.71 | 47.56 | 7.57 | 29.72 | 5.27 | 21.96 |
| Urdu | 1,656 | 10.20 | 41.89 | 5.70 | 25.51 | 3.77 | 16.77 |
| Yiddish | 4,320 | 8.96 | 32.79 | 5.81 | 21.54 | 4.49 | 16.24 |
| **รวมเฉลี่ยถ่วงน้ำหนัก (Aggregate micro-average)** | **108,010** | **8.71** | **30.00** | **5.43** | **20.22** | **3.91** | **14.98** |
| **รวมเฉลี่ยรายภาษา (Aggregate macro-average)** | | **10.99** | **36.16** | **6.93** | **25.33** | **4.93** | **19.07** |

*\* หมายเหตุ: การประเมินในภาษาที่ทำเครื่องหมายดอกจันใช้ข้อมูลสังเคราะห์ล้วน*

การเปลี่ยนแปลงเล็กน้อยอีกประการคือวิธีโหลดแบบจำลอง แทนที่จะอิมพอร์ตโมดูล PyTorch แล้วทดลองสร้างอินสแตนซ์จากน้ำหนักโดยตรง โค้ดจะตรวจสอบเมตาดาต้าใน `safetensors` เพื่อโหลดคลาสที่ต้องการโดยตรงผ่าน entry point ที่ลงทะเบียนไว้ขณะติดตั้ง

---

### รุ่น `7.0.3` (2026-07-24)

#### สิ่งที่เปลี่ยนแปลง (`What's Changed`)

- **เปลี่ยนระบบ BiDi ภายใน:** การใช้งาน `python-bidi` ในระดับ Python ที่คลาสคอนเทนเนอร์การรู้จำเคยใช้นั้นล้าสมัยมาก แตกหักกับข้อความสมัยใหม่บางชนิด และไม่รองรับฟีเจอร์จับคู่วงเล็บ (paired bracket) ตามมาตรฐาน Unicode 6.3 ที่ช่วยลดปัญหาการกลับด้านวงเล็บตรงรอยต่อทิศทางอักษร จึงได้แทนที่ด้วยการใช้งานภายในที่ปฏิบัติตามมาตรฐาน **Unicode 17**
- **ดึงบรรทัดตามชนิดข้อมูลที่ฝึกมา:** โมเดลรู้จำจะสกัดบรรทัดจากไฟล์ XML ตามโมเดลข้อมูลที่ถูกฝึกมาโดยอัตโนมัติ (เช่น `bbox` สำหรับโมเดลกรอบล้อมรอบ และ `baselines` สำหรับโมเดลเส้นบรรทัดฐาน) สามารถปรับเปลี่ยนได้ด้วยแฟลก `--linetype [bbox|baselines]` ทั้งในการฝึกตรงจาก XML (`ketos train -f xml --linetype [bbox|baselines] ...`) หรือการคอมไพล์ชุดข้อมูล (`ketos compile -f xml --linetype [bbox|baselines] ...`)
- **ปรับบรรทัดฐาน Unicode ทั้งสองฝั่งใน `ketos test`:** เมื่อกำหนด Unicode normalization ใน `ketos test` ระบบจะแปลงทั้งผลทำนายและคำเฉลยอ้างอิงแล้ว (รุ่นก่อนหน้าแปลงเฉพาะฝั่งคำเฉลย)
- **`ketos train` รองรับการฝึกแบบกระจายตัว DDP (`DistributedDataParallel`) แล้ว**
- **ระบบปลั๊กอินทนทานขึ้น:** ข้ามโมดูลที่ไม่สามารถอิมพอร์ตได้แทนที่จะหยุดทำงาน

#### การแก้ไขบั๊ก (`Bug fixes`)

- แก้ปัญหา `GroupNorm` คำนวณรวมขอบเติม (`padding`) ซึ่งเคยทำให้ผลการรู้จำเปลี่ยนเมื่อปรับขนาดแบตช์ ปัจจุบันตัด padding ออกก่อนคำนวณเพื่อให้การรู้จำคงที่ต่อขนาดแบตช์ (สถาปัตยกรรมรู้จำค่าเริ่มต้นไม่ได้ใช้ GroupNorm ปัญหานี้จึงกระทบเฉพาะ VGSL specs ที่กำหนดเอง)
- แก้บั๊กในตัวโหลด CoreML รุ่น 7.0 ที่ทำให้โหลดโมเดลรุ่นก่อน 1.0 ซึ่งไม่มีฟิลด์ `kraken_meta` ไม่ได้ (`#791`)
- กู้คืนระบบบันทึก TensorBoard ระหว่างฝึกให้กลับมาใช้งานได้อีกครั้ง (`#789`)
- กำหนดค่าแอตทริบิวต์ `imagename` ในอ็อบเจกต์ `Segmentation` สำหรับตัวแบ่งส่วน bbox รุ่นเก่าให้เรียบร้อยแล้ว (`#788`)
- แก้ไขชุดข้อมูลฝึกสอนแบบไบนารีที่มีข้อมูล bbox (`#781`)
- แก้ปัญหาค่าการแทรก (Insertion) และการลบ (Deletions) สลับตำแหน่งกันในรายงานผลของ `ketos test`
- แก้ไขข้อผิดพลาดถดถอยใน `ImageTransforms` ที่ทำให้โปรแกรมล่มบนระบบปฏิบัติการที่ใช้วิธี multiprocessing แบบ `spawn` เป็นค่าเริ่มต้น (`#774`)
- ปรับปรุงเล็กน้อยใน `load_safetensors` เพื่อรองรับการแปลงน้ำหนักที่แชร์กันลงบน `cuda` โดยตรง

---

### รุ่น `7.0.2` (2026-05-04)

- เวอร์ชัน `2.6.2` และ `2.6.3` ของ `Lightning` ที่ปล่อยเมื่อวันที่ 30 เมษายนถูกเจาะแทรกซึมและมีมัลแวร์ขโมยข้อมูลประจำตัว (ดูรายละเอียดที่ [บล็อก Semgrep](https://semgrep.dev/blog/2026/malicious-dependency-in-pytorch-lightning-used-for-ai-training/))
- แม้แพ็กเกจที่มีปัญหาถูกถอดออกจาก PyPI แล้ว รุ่นนี้ได้**ตรึงรุ่น `lightning` ไว้ที่ `2.6.1`** เป็นมาตรการป้องกันล่วงหน้า

---

### รุ่น `7.0.1` (2026-04-24)

- เพิ่มขั้นตอนกรองสำหรับกระบวนการแปลงเส้นบรรทัดเป็นเวกเตอร์ (`line vectorization`) เพื่อเลี่ยงการประมวลผลที่ใช้เวลานานผิดปกติระหว่างฝึกโมเดลแบ่งส่วน
- แก้ปัญหาถดถอยเล็กน้อยใน API เก่า `blla.segment()` ที่ทำให้การแบ่งบรรทัดเสียหาย
- แก้บั๊กเล็กน้อยในพารามิเตอร์เลื่อนแนวเส้น (`line-offsetting`) ของตัวแปลงเวกเตอร์
- เพิ่มฟังก์ชันแปลงข้อมูลไปมาระหว่างคลาสคอนเทนเนอร์แบบ `bbox` และ `baseline`
- เพิ่มเอกสารแนะนำการรันทดสอบ `pytest`

---

### รุ่น `7.0` (2026-04-07)

`kraken 7.0` นำเสนอการเปลี่ยนแปลงครั้งใหญ่ทั้งด้านการฝึกสอน การอนุมาน การจัดการไฟล์โมเดล และระบบปลั๊กอินสำหรับขยายขีดความสามารถ *(หากอัปเกรดจาก `6.0.x` ให้เริ่มต้นอ่านจากหัวข้อ**การเปลี่ยนแปลงที่ไม่เข้ากันกับรุ่นเดิม**และ**พฤติกรรมบรรทัดคำสั่ง**)*

#### การติดตั้งรุ่น (`Installing the release`)

ติดตั้ง `7.0` รุ่นล่าสุดจาก PyPI:

```bash
$ pip install --upgrade kraken
```

#### การเปลี่ยนแปลงที่ไม่เข้ากันกับรุ่นเดิม (`Breaking Changes`)

- **ยุติการรองรับ Python 3.9:** ปัจจุบัน `kraken` รองรับ **Python 3.10 ถึง 3.13**
- **ตัวเลือกอุปกรณ์ (`device`) และความแม่นยำ (`precision`) เป็นตัวเลือกส่วนกลาง (global options)** บนทั้งคำสั่ง `kraken` และ `ketos`
- **เปลี่ยนชื่อตัวเลือกไฟล์รายการฝึก/ประเมิน:** เปลี่ยนจาก `--training-files`/`--evaluation-files` เป็น `--training-data`/`--evaluation-data`
- **`ketos train`, `ketos segtrain`, `ketos rotrain` และ `ketos pretrain`** สร้างไฟล์จุดตรวจสอบ (`.ckpt`) ก่อน แล้วจึงแปลงจุดตรวจสอบที่ดีที่สุดเป็นไฟล์น้ำหนักหลังฝึกเสร็จ
- **ถอดตัวเลือก CLI สำหรับกรอง/รวมคลาสการแบ่งส่วนออก:** การจับคู่คลาส (`class mapping`) ต้องกำหนดในไฟล์การทดลองแบบ YAML แทน
- **ตัวชี้วัดของ `ketos segtest`** คำนวณเทียบกับแผนผังคลาสที่กำหนดได้ และใช้ตัวชี้วัดการตรวจจับเส้นบรรทัดฐาน (baseline detection metrics) แทนมุมมองความแม่นยำระดับพิกเซล/IoU แบบเดิมซึ่งให้ข้อมูลน้อยกว่า
- **ถอดการแบ่งชุดข้อมูลแบบตายตัวออกจาก `ketos compile`** เนื่องจากกระทบสมรรถนะอย่างหนัก ให้สร้างไฟล์ชุดข้อมูลแยกตามแต่ละ split โดยตรง
- **ปรับโครงสร้าง API ทั้งการฝึกสอนและการอนุมานใหม่ทั้งหมด**
- **`safetensors` เป็นรูปแบบไฟล์น้ำหนักส่งออกค่าเริ่มต้น**
- **โมเดลลำดับการอ่านแบบโครงข่ายประสาท (`Neural reading order`)** จะถูกเรียกทำงานเฉพาะเมื่อใช้งานผ่าน Task API ใหม่เท่านั้น
- **ตัวเร่งความเร็วของการอนุมาน** ทั้งการรู้จำและการแบ่งส่วนตั้งค่าเริ่มต้นเป็น `auto` เพื่อเลือกอุปกรณ์ที่ทรงพลังที่สุดในระบบอัตโนมัติ
- **ตัวขับเคลื่อน CLI** หมุนภาพนำเข้าตามเมตาดาต้า EXIF โดยอัตโนมัติ *(ส่วนพฤติกรรมฝั่ง Python API ยังคงเดิม)*
- **ตัวพาร์ซ XML ALTO และ PageXML** จะไม่กรองบรรทัดที่ขาดขอบเขตโพลีกอนแต่มีเส้นบรรทัดฐานกำหนดไว้ทิ้งอีกต่อไป บรรทัดเหล่านี้จะถูกส่งผ่านสายท่อและบันทึกออกตามเดิมเพื่อให้ปลั๊กอินนำไปใช้ประโยชน์ได้ (เทมเพลตส่งออกที่เขียนเองอาจต้องปรับแก้ให้รองรับ)

*(ในทางปฏิบัติ เวิร์กโฟลว์ส่วนใหญ่ยังใช้งานต่อได้หลังปรับแก้เล็กน้อย แต่โครงสร้างผลลัพธ์จากการฝึกและจุดเข้าใช้งาน API เปลี่ยนแปลงมากพอที่สคริปต์อัตโนมัติและโค้ดเรียก API ต้องปรับตาม)*

#### การแก้ไขบั๊ก คุณสมบัติ และการปรับปรุง (`Bug Fixes, Features and Improvements`)

- **การแก้ไขบั๊ก:** แก้บั๊กร้ายแรงในโมเดลลำดับการอ่านที่ทำให้โหลดน้ำหนักไม่ได้ และแก้บั๊ก Cosine LR schedule ในการฝึกลำดับการอ่านให้คำนวณ learning rate ต่อขั้นอย่างถูกต้อง
- **คุณสมบัติและการปรับปรุงใหม่:**
  - **ระบบปลั๊กอิน:** เปิดทางให้ขยาย `kraken` ด้วยตัวแบ่งส่วน ตัวรู้จำ และโมเดลจัดลำดับการอ่านจากภายนอกได้โดยง่าย
  - **ไฟล์การทดลอง YAML:** เพิ่มระบบคอนฟิกถาวรด้วยไฟล์ YAML ใน `ketos`
  - **Task API การรู้จำใหม่:** รองรับการประมวลผลเป็นแบตช์ควบคู่การสกัด/เตรียมภาพบรรทัดแบบขนาน ทำให้ใช้งาน GPU ได้เต็มประสิทธิภาพ และเพิ่มความเร็วบน CPU ได้ประมาณ **`80%`**
  - **คำนวณตำแหน่งตัดอักขระ (`Character cuts`) ใน `BaselineOCRRecord` เร็วขึ้น:** คำนวณตั้งแต่ตอนสร้างอ็อบเจกต์ด้วยอัลกอริทึมที่มีประสิทธิภาพมากขึ้น ลดภาระการเรียงข้อมูลในโหมด `--subline-segmentation` ค่าเริ่มต้นอย่างมาก
  - **เพิ่มตัวชี้วัดตรวจจับเส้นบรรทัดฐาน**ตามแนวทาง [Transkribus Evaluation Scheme](https://github.com/Transkribus/TranskribusBaseLineEvaluationScheme) ระหว่างฝึกแบ่งส่วน ซึ่งสัมพันธ์กับคุณภาพการตรวจจับบรรทัดจริงมากกว่าตัวชี้วัดระดับพิกเซล
  - **ปรับปรุงความทนทานของตัวพาร์ซ XML:** หาก PageXML มีขนาดภาพไม่ถูกต้อง `kraken` จะอ่านขนาดจริงจากไฟล์ภาพที่อ้างถึงแทน พร้อมเขียนระบบพาร์ซลำดับการอ่านใหม่ทั้งหมดให้รองรับลำดับแบบบางส่วนและหลายระดับได้ดีขึ้น
  - **รองรับการบันทึกผลไปยัง Weights and Biases (`WandB`)** ในคำสั่งย่อยการฝึก

#### ปลั๊กอิน (`Plugins`)

ปัจจุบัน `kraken` สามารถใช้งานตัววิเคราะห์โครงร่าง ตัวรู้จำข้อความ และระบบกำหนดลำดับการอ่านจากภายนอกผ่าน **Python entry points** ปลั๊กอินเผยแพร่เป็นแพ็กเกจ Python ปกติ หลังติดตั้งแล้ว `kraken` จะค้นหาอัตโนมัติและใช้งานไฟล์โมเดลของปลั๊กอินด้วย `--model` บน CLI หรือคลาสงานใน Python ได้เหมือนโมเดลมาตรฐานของ kraken:

```bash
# ติดตั้งแพ็กเกจปลั๊กอิน
$ pip install git+https://github.com/mittagessen/dfine_kraken.git

# รันวิเคราะห์โครงร่างด้วยไฟล์โมเดลของปลั๊กอิน
$ kraken -i page.tif page.json segment --baseline --model dfine_layout.safetensors
```

โมเดลเดียวกันนี้สามารถโหลดผ่านโปรแกรมด้วยคำสั่ง `SegmentationTaskModel.load_model('dfine_layout.safetensors')`

#### พฤติกรรมบรรทัดคำสั่ง (`Command Line Behavior`)

##### การอนุมาน (`Inference`)

ตัวเลือก `device` และ `precision` ย้ายขึ้นเป็นตัวเลือกส่วนกลางของ `kraken` ต้องวางไว้ก่อนคำสั่งย่อย:

```bash
# อนุมานบน CPU ด้วยความแม่นยำเต็ม (full precision)
$ kraken -i page.tif page.txt --device cpu --precision 32-true \
  segment -bl ocr -m model.safetensors

# อนุมานบน GPU ด้วยความแม่นยำผสม bfloat16
$ kraken -i page.tif page.txt --device cuda:0 --precision bf16-mixed \
  segment -bl ocr -m model.safetensors
```

ขั้นตอนการรู้จำมีตัวควบคุมปริมาณงาน 2 ตัว:
- `-B/--batch-size`: จำนวนภาพบรรทัดที่สกัดได้ต่อการคำนวณเดินหน้าหนึ่งครั้ง
- `--num-line-workers`: จำนวนโพรเซส CPU ที่ใช้สกัดและเตรียมภาพบรรทัด (ใช้ `0` หากต้องการทำในโพรเซสหลัก)

```bash
# ค่าอนุรักษนิยมสำหรับ GPU ขนาดเล็ก หรือรันบน CPU ล้วน
$ kraken -i page.tif page.txt segment -bl ocr -m model.safetensors \
  -B 8 --num-line-workers 2

# ค่าปริมาณงานสูงสำหรับ GPU
$ kraken -i page.tif page.txt --device cuda:0 --precision bf16-mixed \
  segment -bl ocr -m model.safetensors -B 64 --num-line-workers 8
```

##### การฝึกสอนและไฟล์การทดลอง YAML (`Training & Experiment Files`)

เนื่องจากคอนฟิกซับซ้อน (เช่น การปรับอนุกรมวิธานคลาส) จัดการด้วยแฟลก CLI ล้วนได้ลำบาก ปัจจุบัน `ketos` จึงรองรับไฟล์การทดลองแบบ **YAML** ผ่าน `--config` หน้าชื่อคำสั่ง (คีย์ YAML ตรงกับชื่อพารามิเตอร์ภายในของ CLI):

```bash
$ ketos --config experiments.yml segtrain
```

ตัวอย่างไฟล์การทดลองแบ่งส่วนขั้นต่ำ (`experiments.yml`):

```yaml
precision: 32-true
device: auto
num_workers: 16
num_threads: 1
segtrain:
  training_data:
    - seg_train.lst
  evaluation_data:
    - seg_val.lst
  format_type: xml
  checkpoint_path: seg_checkpoints
  weights_format: safetensors
  line_class_mapping:
    - ['*', 3]
    - ['DefaultLine', 3]
```

สามารถเก็บคอนฟิกสำหรับหลายคำสั่งไว้ในไฟล์ YAML เดียวกันได้:

```yaml
precision: 32-true
device: auto
num_workers: 16
num_threads: 1

train:
  training_data:
    - rec_train.lst
  evaluation_data:
    - rec_val.lst
  format_type: xml
  checkpoint_path: rec_checkpoints
  weights_format: safetensors

segtrain:
  training_data:
    - seg_train.lst
  evaluation_data:
    - seg_val.lst
  format_type: xml
  checkpoint_path: seg_checkpoints
  weights_format: safetensors
```

*(คำแนะนำ: ย้ายการตั้งค่าที่ไม่เรียบง่าย เช่น การจับคู่คลาส ค่า optimizer/scheduler และฮาร์ดแวร์ ลงใน YAML เพื่อให้การทดลองทำซ้ำและตรวจทานได้ง่าย)*

##### ผลลัพธ์จากการฝึกสอน จุดตรวจสอบ และไฟล์น้ำหนัก (`Training Outputs, Checkpoints, and Weights`)

สำหรับ `ketos train`, `ketos segtrain` และ `ketos rotrain` ระบบจะสร้างจุดตรวจสอบของ Lightning (`.ckpt`) เป็นหลักแทนการเขียนน้ำหนัก CoreML โดยตรงระหว่างฝึก โดยจุดตรวจสอบเก็บสถานะการฝึกครบถ้วน (น้ำหนัก, optimizer, scheduler, รอบ/ขั้น, คอนฟิก) ทำให้รองรับโหมดการทำงานต่อ 2 แบบ:
- `--resume`: กู้คืนและทำงานต่อจากสถานะการฝึกเดิมในจุดตรวจสอบทุกประการ (สถานะในจุดตรวจสอบมีอำนาจเหนือแฟลก CLI/YAML)
- `--load`: โหลดเฉพาะน้ำหนักและเริ่มการฝึกใหม่ด้วยไฮเปอร์พารามิเตอร์จาก CLI/YAML ปัจจุบัน

นอกจากนี้ `kraken` ยังบันทึกจุดตรวจสอบฉุกเฉิน (`checkpoint_abort.ckpt`) ให้อัตโนมัติเมื่อโปรแกรมสิ้นสุดจากข้อผิดพลาดหรือถูกยกเลิกกะทันหัน เนื่องจากไฟล์ `.ckpt` อาจรันโค้ด Python ใด ๆ เมื่อโหลด จึงควรเผยแพร่เฉพาะ**ไฟล์น้ำหนักที่แปลงแล้ว**ด้วย `ketos convert` (ซึ่งระบบแปลงจุดตรวจสอบที่ดีที่สุดให้ตอนจบการฝึกโดยอัตโนมัติ) ในรูปแบบค่าเริ่มต้นคือ **`safetensors`** (ใช้ `--weights-format coreml` เฉพาะเมื่อจำเป็นต้องรองรับรุ่นเก่าเท่านั้น)

##### การทดสอบการแบ่งส่วน (`Testing` — `ketos segtest`)

ผลทดสอบการแบ่งส่วนเพิ่มตัวชี้วัดบนเส้นบรรทัดฐานที่แปลงเป็นเวกเตอร์แล้ว และไม่บังคับให้ชุดทดสอบต้องจัดคลาสตรงกับหลังการผสาน/กรองของชุดฝึกเหมือนรุ่นก่อน:

```bash
$ ketos --device cpu segtest -m best_0.9471.safetensors -e test_manifest.lst -f xml
```

ตัวอย่างบางส่วนของผลลัพธ์:

```text
Category  Class Name    Pixel Accuracy  IOU    Object Count
aux       _start_sep    1.000           1.000  N/A
aux       _end_sep      1.000           1.000  N/A
regions   Text_Region   0.992           0.964  184
regions   Foot_Notes    0.973           0.887  36

Class         Precision  Recall  F1
Overall       0.947      0.933   0.940
DefaultLine   0.959      0.946   0.952
Marginalia    0.891      0.874   0.882
```

การจับคู่คลาสในจุดตรวจสอบและไฟล์น้ำหนักใหม่เก็บไว้ 2 รูปแบบ ได้แก่ แผนผังเต็ม (`full` รวมการผสาน/กรองทั้งหมด) และแผนผังแบบหนึ่งต่อหนึ่ง (`canonical` และเป็นค่าสำรองสำหรับโมเดลก่อน `7.0`) สามารถสลับโหมดและระบุแผนผังกำหนดเองใน YAML ได้:

```bash
# ใช้แผนผังการฝึกเต็มรูปแบบ (many-to-one) จากเมตาดาต้าของ checkpoint
$ ketos segtest -m model.ckpt -e test.lst --test-class-mapping-mode full

# ใช้แผนผังผลลัพธ์โมเดลแบบหนึ่งต่อหนึ่ง (canonical)
$ ketos segtest -m model.safetensors -e test.lst --test-class-mapping-mode canonical

# ระบุแผนผังเฉพาะสำหรับอนุกรมวิธานของชุดทดสอบ
$ ketos --config segtest_custom.yml segtest -m model.safetensors -e test.lst \
  --test-class-mapping-mode custom
```

```yaml
# segtest_custom.yml
segtest:
  line_class_mapping:
    - ['DefaultLine', 3]
    - ['Running_Title', 3]
    - ['Marginal_Note', 4]
  region_class_mapping:
    - ['Text_Region', 5]
    - ['Foot_Notes', 6]
```

นอกจากนี้ `ketos segtest` จะพิมพ์ตารางวินิจฉัยการจับคู่คลาสระหว่างชุดทดสอบกับโมเดลเพื่อช่วยดีบัก:

```text
Class Mapping Diagnostics (model=full, dataset=effective)
Category   Class Name      Model Idx  Dataset Idx  Observed  Effective  Status
baselines  DefaultLine     3          3            812       812        ok
baselines  Running_Title   3          3            57        57         ok
baselines  Rubrication     4          -            14        0          ignored by dataset mapping
regions    Text_Region     5          5            184       184        ok
regions    Illustration    -          7            22        22         missing in model mapping
```

#### ส่วนต่อประสานโปรแกรม (`API`)

##### คลาสการตั้งค่า (`Configuration Classes`)

เปลี่ยนจากการใช้พจนานุกรมใน `default_specs` มาเป็นคลาสแบบระบุชนิดข้อมูล (typed config classes) เพื่อค่าเริ่มต้นที่ดีขึ้นและการแปลงเป็นไฟล์ที่ปลอดภัยกว่า:

ก่อน (`6.0.x`) ใช้พจนานุกรม `default_specs`:

```python
from kraken.lib.default_specs import RECOGNITION_HYPER_PARAMS
from kraken.lib.train import RecognitionModel

hyper_params = RECOGNITION_HYPER_PARAMS.copy()
hyper_params.update({'batch_size': 8, 'lrate': 1e-3})
model = RecognitionModel(hyper_params=hyper_params, training_data=['train.lst'])
```

หลัง (`7.0`) ใช้คลาสคอนฟิกแบบระบุชนิดข้อมูล:

```python
from kraken.configs import (RecognitionInferenceConfig,
                            VGSLRecognitionTrainingConfig,
                            VGSLRecognitionTrainingDataConfig)

infer_cfg = RecognitionInferenceConfig(batch_size=8,
                                       num_line_workers=4,
                                       precision='bf16-mixed')

train_cfg = VGSLRecognitionTrainingConfig(lrate=1e-3,
                                          quit='early',
                                          epochs=24)
data_cfg = VGSLRecognitionTrainingDataConfig(training_data=['train.lst'],
                                             evaluation_data=['val.lst'],
                                             format_type='xml')
```

##### Task-based API สำหรับการอนุมาน (`Task-based API for Inference`)

ฟังก์ชันเก่า `blla.segment()`, `align.forced_align()` และ `rpred.rpred()`/`rpred.mm_rpred()` ถูกแทนที่ด้วยคลาสงานใน `kraken.tasks` ที่เป็นอิสระต่อโครงสร้างภายใน (อินเทอร์เฟซเก่ายังเรียกใช้ได้แต่จะถูกถอดออกใน `kraken 8` ทั้งนี้ `rpred.mm_rpred()` ถูกตัดออกแล้วเพื่อให้รองรับการอนุมานแบบแบตช์):

**การแบ่งส่วน (`Segmentation`) — ก่อน vs หลัง:**

```python
# ก่อน (6.0.x)
from PIL import Image
from kraken.blla import segment
from kraken.lib.vgsl import TorchVGSLModel

model = TorchVGSLModel.load_model('/path/to/segmentation/model.coreml')
im = Image.open('sample.jpg')
seg = segment(im, model=model)
```

```python
# หลัง (7.0)
from PIL import Image
from kraken.tasks import SegmentationTaskModel
from kraken.configs import SegmentationInferenceConfig

segmenter = SegmentationTaskModel.load_model('/path/to/segmentation/models.safetensors')
im = Image.open('sample.jpg')
seg = segmenter.predict(im=im, config=SegmentationInferenceConfig())
```

**การรู้จำข้อความ (`Recognition`) — ก่อน, หลัง และตัวอย่าง CUDA:**

```python
# ก่อน (6.0.x)
from PIL import Image
from kraken.rpred import rpred
from kraken.lib.models import load_any

net = load_any('/path/to/recognition/model.mlmodel')
for record in rpred(net, im, segmentation=seg):
    print(record)
```

```python
# หลัง (7.0)
from kraken.tasks import RecognitionTaskModel
from kraken.configs import RecognitionInferenceConfig

recognizer = RecognitionTaskModel.load_model('/path/to/recognition/model.safetensors')
for record in recognizer.predict(im=im, segmentation=seg, config=RecognitionInferenceConfig(batch_size=8, num_line_workers=4)):
    print(record)
```

```python
# ตัวอย่าง CUDA พร้อมตั้งค่า accelerator/device อย่างชัดเจน
from PIL import Image
from kraken.tasks import RecognitionTaskModel
from kraken.configs import RecognitionInferenceConfig

recognizer = RecognitionTaskModel.load_model('/path/to/recognition/model.safetensors')
config = RecognitionInferenceConfig(accelerator='gpu',
                                    device=[0],
                                    precision='bf16-mixed',
                                    batch_size=64,
                                    num_line_workers=8)
for record in recognizer.predict(im=Image.open('page.tif'), segmentation=seg, config=config):
    print(record.prediction)
```

**การจัดแนวบังคับ (`Forced Alignment`) — ก่อน vs หลัง:**

```python
# ก่อน (6.0.x)
from PIL import Image
from kraken.containers import Segmentation, BaselineLine
from kraken.align import forced_align
from kraken.lib.models import load_any

model = load_any('model.mlmodel')
line = BaselineLine(baseline=[(0,0), (100,0)], boundary=[(0,-10), (100,-10), (100,10), (0,10)], text='Hello World')
segmentation = Segmentation(imagename='image.png', lines=[line])

aligned_segmentation = forced_align(segmentation, model) 
record = aligned_segmentation.lines[0]
print(record.prediction)
print(record.cuts)
```

```python
# หลัง (7.0)
from PIL import Image
from kraken.tasks import ForcedAlignmentTaskModel
from kraken.containers import Segmentation, BaselineLine
from kraken.configs import RecognitionInferenceConfig

# สมมติว่า model.mlmodel เป็นแบบจำลองการรู้จำ
model = ForcedAlignmentTaskModel.load_model('model.mlmodel')
im = Image.open('image.png')
line = BaselineLine(baseline=[(0,0), (100,0)], boundary=[(0,-10), (100,-10), (100,10), (0,10)], text='Hello World')
segmentation = Segmentation(lines=[line])
config = RecognitionInferenceConfig()

aligned_segmentation = model.predict(im, segmentation, config)
record = aligned_segmentation.lines[0]
print(record.prediction)
print(record.cuts)
```

##### การปรับโครงสร้างระบบฝึกสอน (`Training Refactor`)

โมดูลการฝึกสอนย้ายจาก `kraken.lib.train` ไปยัง `kraken.train` (ส่วนลำดับการอ่านและการฝึกสอนล่วงหน้าอยู่ใน `kraken.lib.ro` / `kraken.lib.pretrain`) โดยใช้คอนฟิกอ็อบเจกต์และคลาสที่สืบทอดจาก `LightningDataModule` ทั้งหมด (`KrakenTrainer` ทำงานเหมือนเดิม):

```python
# ก่อน (6.0.x)
from kraken.lib.train import RecognitionModel, SegmentationModel
from kraken.lib.pretrain.model import RecognitionPretrainModel
from kraken.lib.ro.model import RODataModule, ROModel

rec = RecognitionModel(hyper_params={'batch_size': 8},
                       training_data=['train.lst'],
                       evaluation_data=['val.lst'])
seg = SegmentationModel(hyper_params={'epochs': 50},
                        training_data=['seg_train.lst'],
                        evaluation_data=['seg_val.lst'])
pre = RecognitionPretrainModel(hyper_params={'mask_prob': 0.5})
ro_dm = RODataModule(training_data=['ro_train.lst'], evaluation_data=['ro_val.lst'])
ro = ROModel(feature_dim=128, class_mapping={'default': 1}, hyper_params={'epochs': 3000})
```

```python
# หลัง (7.0)
from kraken.train import (KrakenTrainer,
                          VGSLRecognitionDataModule, VGSLRecognitionModel,
                          BLLASegmentationDataModule, BLLASegmentationModel)
from kraken.lib.pretrain import PretrainDataModule, RecognitionPretrainModel
from kraken.lib.ro import RODataModule, ROModel
from kraken.configs import (VGSLRecognitionTrainingConfig, VGSLRecognitionTrainingDataConfig,
                            BLLASegmentationTrainingConfig, BLLASegmentationTrainingDataConfig,
                            VGSLPreTrainingConfig, VGSLPreTrainingDataConfig,
                            ROTrainingConfig, ROTrainingDataConfig)

rec_dm = VGSLRecognitionDataModule(VGSLRecognitionTrainingDataConfig(training_data=['train.lst'], evaluation_data=['val.lst'], format_type='xml'))
rec_model = VGSLRecognitionModel(VGSLRecognitionTrainingConfig(epochs=24, quit='early'))

seg_dm = BLLASegmentationDataModule(BLLASegmentationTrainingDataConfig(training_data=['seg_train.lst'], evaluation_data=['seg_val.lst'], format_type='xml'))
seg_model = BLLASegmentationModel(BLLASegmentationTrainingConfig(epochs=50, quit='fixed'))

pre_dm = PretrainDataModule(VGSLPreTrainingDataConfig(training_data=['pretrain_train.lst'], evaluation_data=['pretrain_val.lst'], format_type='path'))
pre_model = RecognitionPretrainModel(VGSLPreTrainingConfig(mask_prob=0.5))

ro_dm = RODataModule(ROTrainingDataConfig(training_data=['ro_train.lst'], evaluation_data=['ro_val.lst'], format_type='xml', level='baselines'))
ro_model = ROModel(ROTrainingConfig(epochs=3000, quit='early'))
```

นอกจากนี้ได้รวมขั้นตอนการทดสอบเข้ากับโมดูล Lightning แล้ว โดย `KrakenTrainer.test()` คืนคอนเทนเนอร์ตัวชี้วัดแบบระบุชนิดข้อมูล ได้แก่:
- การรู้จำ (`RecognitionTestMetrics`): `character_counts`, `num_errors`, `cer`, `wer`, `case_insensitive_cer`, `confusions`, `scripts`, `insertions`, `deletes`, `substitutions`
- การแบ่งส่วน (`SegmentationTestMetrics`): `class_pixel_accuracy`, `mean_accuracy`, `class_iu`, `mean_iu`, `freq_iu`, `region_iu`, `bl_precision`, `bl_recall`, `bl_f1`, `bl_detection_per_class`

```python
from kraken.train import (KrakenTrainer,
                          VGSLRecognitionDataModule, VGSLRecognitionModel,
                          BLLASegmentationDataModule, BLLASegmentationModel)
from kraken.configs import (VGSLRecognitionTrainingConfig, VGSLRecognitionTrainingDataConfig,
                            BLLASegmentationTrainingConfig, BLLASegmentationTestDataConfig)

trainer = KrakenTrainer(accelerator='cpu', devices=1, precision='32-true')

rec_model = VGSLRecognitionModel.load_from_weights('rec_best.safetensors',
                                                   VGSLRecognitionTrainingConfig())
rec_dm = VGSLRecognitionDataModule(VGSLRecognitionTrainingDataConfig(test_data=['rec_test.lst'], format_type='xml'))
rec_metrics = trainer.test(rec_model, rec_dm)

seg_model = BLLASegmentationModel.load_from_weights('seg_best.safetensors',
                                                    BLLASegmentationTrainingConfig())
seg_dm = BLLASegmentationDataModule(BLLASegmentationTestDataConfig(test_data=['seg_test.lst'],
                                                                   format_type='xml',
                                                                   test_class_mapping_mode='canonical'))
seg_metrics = trainer.test(seg_model, seg_dm)
```

##### ระบบปลั๊กอิน คลาสฐานของโมเดล และการจัดการไฟล์โมเดล (`Plugin System, Base Classes & Model Handling`)

ปลั๊กอินต้องสืบทอดอินเทอร์เฟซจาก `kraken.models.BaseModel` (`SegmentationBaseModel` หรือ `RecognitionBaseModel`) และลงทะเบียน entry points ใน `setup.cfg`:

```python
from torch import nn
from kraken.models import BaseModel, SegmentationBaseModel, RecognitionBaseModel

class MySegmentationModel(nn.Module, SegmentationBaseModel):
    _kraken_min_version = '7.0.0'
    model_type = ['segmentation']

    def prepare_for_inference(self, config): self.eval()
    def predict(self, im): ...

class MyRecognitionModel(nn.Module, RecognitionBaseModel):
    _kraken_min_version = '7.0.0'
    model_type = ['recognition']

    def prepare_for_inference(self, config): self.eval()
    def predict(self, im, segmentation): ...
```

```ini
# ตัวอย่างการลงทะเบียนใน setup.cfg ของ kraken เอง
[entry_points]
kraken.models =
  TorchVGSLModel = kraken.lib.vgsl:TorchVGSLModel
  Wav2Vec2Mask = kraken.lib.pretrain:Wav2Vec2Mask
  ROMLP = kraken.lib.ro:ROMLP
```

*(ดูตัวอย่างปลั๊กอินจริงได้ที่ [D-FINE kraken](https://github.com/mittagessen/dfine_kraken))*

สำหรับการจัดการโมเดล API ใหม่ใน `kraken.models` รองรับการอ่าน (`load_models`) และเขียนชุดโมเดล (`write_safetensors`) ซึ่งหนึ่งไฟล์ `safetensors` สามารถบรรจุหลายโมเดลรวมกัน (เช่น BLLA line segmentation + D-FINE region segmentation) ส่วน CoreML รองรับเฉพาะโมเดลเก่าตั้งแต่ `kraken 6` ลงมา:

```python
# ก่อน (6.0.x)
from kraken.lib.models import load_any
rec_model = load_any('recognition_model.mlmodel')

from kraken.lib.vgsl import TorchVGSLModel
seg_model = TorchVGSLModel.load_model('segmentation_model.mlmodel')
```

```python
# หลัง (7.0)
from kraken.models import load_models
from kraken.tasks import RecognitionTaskModel, SegmentationTaskModel

rec_models = load_models('model_bundle.safetensors', tasks=['recognition'])
seg_and_ro_models = load_models('model_bundle.safetensors', tasks=['segmentation', 'reading_order'])

recognizer = RecognitionTaskModel(rec_models)
segmenter = SegmentationTaskModel(seg_and_ro_models)
```

การแปลงจุดตรวจสอบ (`kraken.models.convert_models`) โหลดไฟล์ในโหมด `weights_only` (คลาสภายใต้ `kraken.configs` จะถูกเพิ่มเป็น PyTorch safe globals อัตโนมัติ) ตัวอย่างการลงทะเบียนและแปลงไฟล์:

```ini
[entry_points]
kraken.lightning_modules =
  MyVGSLLightningModule = mypkg.training:MyVGSLLightningModule
kraken.configs =
  MyTrainingConfig = mypkg.configs:MyTrainingConfig
kraken.models =
  MyModel = mypkg.models:MyModel
```

```bash
$ ketos convert -i checkpoint_09-0.9431.ckpt -o model_best.safetensors
```

```python
from kraken.models import convert_models, load_models
from kraken.models.convert import load_from_checkpoint

convert_models(['checkpoint_09-0.9431.ckpt'], 'model_best.safetensors')
module = load_from_checkpoint('checkpoint_09-0.9431.ckpt')
net = module.net
models = load_models('model_best.safetensors')
```

---

### รุ่นทดสอบเบตา `7.0.0b4`–`7.0.0b7` (`Beta Releases`)

- **รุ่น `7.0.0b7` (2026-03-23):**
  - ปรับตัวบันทึกและเทมเพลตเริ่มต้นให้รองรับบรรทัดที่ไม่มีขอบเขตโพลีกอนกำหนดไว้ (ตัวพาร์ซส่งออกลักษณะนี้ได้แล้ว)
  - รองรับการโหลดอ็อบเจกต์ฝึกสอนที่เริ่มต้นด้วย container classes ในโหมด `weights_only`
  - คำนวณเวอร์ชันขั้นต่ำของ `kraken` ที่ต้องใช้จากคลาสโมเดลแทนไฟล์น้ำหนัก
- **รุ่น `7.0.0b6` (2026-03-04):**
  - ผ่อนปรนการตรวจสอบการโหลด `safetensors` บางข้อที่เข้มงวดเกินไป
- **รุ่น `7.0.0b5` (2026-02-25):**
  - คืนค่าการกลับสีภาพ (`inversion`) ในอินพุตตัวรู้จำให้กลับเป็นแบบเดิม
  - แก้ไข cosine LR schedule ใน `rotrain`
  - ตรวจสอบเมตาดาต้าเพิ่มเติมระหว่างการโหลดโมเดล
  - แก้ไขการคำนวณลำดับการอ่านแบบลูกผสม (hybrid neural reading order)
  - ทำให้ `_merge_segmentations()` ทำงานร่วมกับการแบ่งส่วนแบบ bounding box ได้
  - แก้ไขดัชนีคลาสของ `ketos segtest` และคำนวณคะแนน F1 แบบ macro เหมือน precision/recall
  - บันทึกเมตริกลงในฟิลด์ `user_metadata` ของจุดตรวจสอบ
  - `pageseg.segment()` คืนค่าเป็นอ็อบเจกต์ `Segmentation` เสมอ
  - อนุญาตให้ตั้ง `seed` เป็น `0` โดยไม่ถูกตีความว่าเป็นการร้องขอสุ่ม seed
- **รุ่น `7.0.0b4` (2026-02-23):**
  - แก้ไขบั๊กถดถอยในการฝึกสอนการแบ่งส่วน
  - ปรับปรุงระบบจัดการและดึงโมเดลจากคลัง
  - ตรึงรุ่น `safetensors` ไว้ที่ `0.6.2`
  - เพิ่มการรองรับการบันทึกผลไปยัง WandB

---

## เชิงอรรถ (Footnotes)

[^1]: ภาพแผนภาพบล็อกการทำงานของ `party` (`party model functional block diagram`) ใน README ต้นทางไม่สามารถดาวน์โหลดมาเก็บไว้ในคลังออฟไลน์ได้ ณ เวลาที่รวบรวมข้อมูล
[^2]: ภาพเปรียบเทียบความเร็ว BLLA (`blla_speed`) ในบันทึกการปล่อยรุ่น 7.2 ของ GitHub (`https://github.com/user-attachments/assets/f2f91635-b402-4167-b0e9-c9d49324eb60`) ไม่ได้ถูกดาวน์โหลดไว้ในโฟลเดอร์ [images/](images/) (มีเฉพาะภาพ [doc_01.jpg](images/doc_01.jpg) ซึ่งเป็นธงสหภาพยุโรปของ Pangoline)
