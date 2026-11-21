# คู่มือมาสเตอร์: การวิเคราะห์โครงสร้างและการเตรียมข้อมูลเลย์เอาต์ (Layout Analysis & PAGE XML)
**เวอร์ชัน:** 5.3.0-Academic (พฤษภาคม 2026)  
**บทบาทผู้จัดทำ:** นักวิจัยระดับสูงด้านการพัฒนาโมเดล AI การอ่านเอกสารโบราณ  
**การเชื่อมโยงเชิงสถาปัตยกรรม:** คู่มือย่อยระดับปฏิบัติการเล่มนี้ทำหน้าที่เป็น **"พิมพ์เขียวเชิงเรขาคณิตข้อมูลทางกายภาพ (Physical Geometry Blueprint)"** สำหรับพนักงานคีย์และตีกรอบพิกัด โดยอ้างอิงพฤติกรรมการวาดวิถีโค้งและสัญกรณ์สองชั้นจาก **[คู่มือเหมรังษีหลัก บทที่ 5](file:///D:/Hemrangsri/docs/ai-model/5_data_preparation_guideline.md)** และส่งเสริมกลยุทธ์ Rectification จาก **[คู่มือเหมรังษีหลัก บทที่ 1](file:///D:/Hemrangsri/docs/ai-model/1_solution_evaluation.md)**

---

## ขั้นตอนที่ 1: การกำหนดประเภทโครงสร้าง (Ontology Specification)

การระบุประเภทพื้นที่และบรรทัดใน PAGE XML ช่วยสร้างความเข้าใจเชิงมิติทางเรขาคณิตให้กับตัวแบบ AI ของ Kraken และ CURIO โดยมีขอบเขตการจัดแบ่งองค์ประกอบดังนี้:

### 1.1 ประเภทพื้นที่บริเวณ (Region Types)
*   `MainTextRegion` (พื้นที่ข้อความหลัก): เขตแดนของเนื้อหาคัมภีร์หลัก (ใบลานหรือสมุดไทย)
*   `MarginTextRegion` (พื้นที่ข้อความขอบ): เขตแดนสำหรับจารอังกาอักษรกำกับหน้า หรือข้อความหมายเหตุด้านข้าง
*   `IllustrationRegion` (พื้นที่ภาพประกอบ): กรอบสำหรับยันต์ ตารางยันต์ หรือรูปวาดประกอบโบราณ
*   `PhysicalFeatureRegion` (พื้นที่กายภาพชำรุด): กรอบสำหรับรูร้อยสายสนองเชือกพาดทับ รอยขาดเนื้อลาน หรือรอยหยดน้ำมัน เพื่อให้ AI ละเว้นไม่นำสิ่งกีดขวางไปถอดความสะกด
*   `IgnoreRegion` (พื้นที่ละเว้น): กรอบสำหรับตรายางห้องสมุดสมัยใหม่ หรือสติกเกอร์บาร์โค้ด

### 1.2 ประเภทเส้นบรรทัด (Line Types)
*   `MainLine` (บรรทัดหลัก): เส้นเบสไลน์ของตัวอักษรจารแถวหลักปกติ
*   `InterlinearLine` (บรรทัดเขียนแทรก): เส้นเบสไลน์สำหรับข้อความจิ๋วที่ผู้จารเขียนซรกแทรกระหว่างแถวปกติ (รวมถึงตัวจารจิ๋วเขียนอธิบายศัพท์ขยายความ)
*   `CaptionLine` (บรรทัดคำอธิบาย): เส้นฐานสำหรับข้อความกำกับอธิบายภาพประกอบหรือตารางยันต์

---

## ขั้นตอนที่ 2: กรณีศึกษาทางกายภาพ (Physical Edge Cases) จากคัมภีร์จริง

คัมภีร์โบราณมักมีเอกลักษณ์และสภาพชำรุดทางกายภาพที่แตกต่างกันไป นี่คือกติกาสัญกรณ์ปฏิบัติในการทำกรอบเลเบลและ Baseline โดยอ้างอิงพิกัดจากภาพถ่ายจริงในคลังข้อมูลของบริษัท:

### กรณีศึกษาที่ 1: รูร้อยสายสนองและเชือกพาด (Virtual Continuation VS CURIO Trajectory)

![ตัวอย่างรูร้อยสายสนองจริง](../images/media__1780237675020.jpg)  
*(ภาพประกอบ 1: ใบลานที่มีรูร้อยสายสนองและพื้นที่เว้นวรรคหลบรูอย่างสมมาตร)*

*   **วิเคราะห์กายภาพภาพจริง:** จากภาพคัมภีร์จริงใบลาน [media__1780237675020.jpg](../images/media__1780237675020.jpg) ผู้จารจะจารตัวเขียนหลบรูร้อยสายสนองทั้งซ้ายและขวาอย่างสมบูรณ์แบบ
*   **ความท้าทายเชิง AI:** เมื่อมี **"เชือกหรือสายสนองพาดทับตัวเขียน"** ดังเช่นในภาพ [media__1780237845495.jpg](../images/media__1780237845495.jpg) หากเราลาก Baseline เส้นเดียวยาวผ่านรูและเชือก (Virtual Continuation) โมเดล HTR จะเอาพิกเซลเชือกไปทำนายผลเป็นตัวอักษร ทำให้ค่า CER สูงขึ้น
*   **กติกาปฏิบัติอย่างสม่ำเสมอ:**
    1. ตีกรอบพื้นที่รอบรูและเชือกด้วยประเภท `PhysicalFeatureRegion`
    2. การวาด Baseline: หากช่องว่างรอบรูมีขนาด **เล็กกว่า 3 เซนติเมตร** ให้ลากเส้น Baseline ยาวข้ามรูไปเป็นเส้นเดียว (Virtual Continuation)
    3. หากช่องว่างรอบรูมีขนาด **กว้างกว่า 3 เซนติเมตร** หรือมีสายสนองบดบังหนาแน่น ให้ทำการ **ตัดแบ่ง Baseline เป็น 2 เส้น (Left-Right Split)** เพื่อป้องกันไม่ให้โมเดลอ่านช่องว่างกว้างเป็นอักขระว่างเปล่า และต้องจัดเรียงลำดับการอ่าน (Reading Order) ในระบบ OSD เหมรังษีเพื่อเชื่อมลำดับการอ่านจากซ้ายไปขวา

---

### กรณีศึกษาที่ 2: รอยพับและการแบ่งส่วนสมุดไทย (Fold Line & Reading Order)

![รอยพับและเลย์เอาต์สมุดไทยขาว](../images/media__1780237756269.jpg)  
*(ภาพประกอบ 2: สมุดไทยขาว [media__1780237756269.jpg] แสดงรอยพับแบ่งหน้าธรรมชาติ)*

*   **วิเคราะห์กายภาพภาพจริง:** สมุดไทยขาว [media__1780237756269.jpg](../images/media__1780237756269.jpg) มีลักษณะเป็นกระดาษพับพัด รอยพับแนวนอนตรงกลางคือ "รอยแบ่งหน้าตามธรรมชาติ (Page Fold Line)"
*   **ความท้าทายเชิง AI:** หากลากกรอบ Region ขนาดใหญ่แผ่นเดียวคลุมครึ่งบนลงครึ่งล่างคร่อมรอยพับ โมเดล HTR จะประมวลผลอ่านสลับบรรทัดระหว่างสองฝั่งกระดาษ ทำลายลำดับการอ่านทั้งหมด
*   **กติกาปฏิบัติอย่างสม่ำเสมอ:**
    1. ห้ามลาก Region คร่อมรอยพับอย่างเด็ดขาด
    2. ต้องแบ่ง `MainTextRegion` แยกจากกันเป็น 2 โซนอิสระ: `Region_Upper` (ครึ่งบน) และ `Region_Lower` (ครึ่งล่าง)
    3. ลาก Baseline และพิมพ์คำแปลแยกตามโซนเฉพาะของตนเอง

---

### กรณีศึกษาที่ 3: ตารางยันต์และข้อความแนวโค้ง (Yantras & SOTA Spline Rectification)

![ตารางยันต์และการเขียนแทรกในสมุดไทยดำ](../images/images/../images/media__1780237928530.jpg)  
*(ภาพประกอบ 3: สมุดไทยดำ [media__1780237928530.jpg] แสดงตารางยันต์และอักขระเขียนแทรกแก้ไข)*

*   **วิเคราะห์กายภาพภาพจริง:** ในภาพจริงสมุดไทยดำ [media__1780237928530.jpg](../images/media__1780237928530.jpg) มีตารางอักขระยันต์ (Yantra) และมีตัวอักษรจารรอบเป็นแนวเฉียงหรือแนวโค้งคดเคี้ยว
*   **ความท้าทายเชิง AI:** โมเดล HTR ทั่วไปจะสะกดคำสะดุดและ CER สูงมากเมื่อเจอบรรทัดที่มีลักษณะโค้งงอ
*   **กติกาปฏิบัติอย่างสม่ำเสมอ (บูรณาการ SOTA CURIO WACV 2026):**
    1. **ตีกรอบภาพยันต์:** ใช้ประเภท `IllustrationRegion` ตีกรอบพื้นที่ตารางยันต์และลายเส้นวาดทั้งหมด เพื่อแยกแยะออกจากข้อความภาษาศาสตร์
    2. **ลากเส้นฐานโค้งสัมผัสหลายจุด (Freeform Spline Baseline):** สำหรับตัวอักษรที่เบี่ยงแนวโค้ง ให้ผู้ใช้วาด Baseline แบบจุดพิกัดต่อเนื่องหลายปม (Multi-point Baseline) โค้งเว้าแนบไปตามสัดส่วนด้านล่างของตัวอักษรจริง
    3. **การเหยียดตรงเชิงตำแหน่ง (Spline Rectification):** พิกัดวิถีโค้ง (Trajectories) ที่ได้จากการลากเส้นต่อเนื่องนี้ จะถูกส่งไปประมวลผลดัดเหยียดแถวอักษรโค้งให้ตรง (Curvature-Aligned Rectification อ้างอิงทฤษฎีใน **[คู่มือเหมรังษีหลัก บทที่ 1 และบทที่ 5 ส่วนที่ 5.1](file:///D:/Hemrangsri/docs/ai-model/5_data_preparation_guideline.md)**) ก่อนส่งเข้าโมเดล ซึ่งจะช่วยขจัดอุปสรรคทางเรขาคณิตข้อมูลได้อย่างสมบูรณ์แบบ

---

### กรณีศึกษาที่ 4: อักษรจารเขียนแทรกอธิบายศัพท์เป็นส่วน ๆ (Segment-wise Glosses & Hybrid Relations)

*   **วิเคราะห์กายภาพภาพจริง:** จากภาพคัมภีร์ใบลานและสมุดไทย (ภาพประกอบ 3) ตัวอักษรเขียนแทรกจิ๋ว (Interlinear Glosses) **ไม่ได้ยาวเต็มหน้า แต่จารเขียนขยายความบาลีหรืออธิบายศัพท์เฉพาะเป็นช่วง ๆ เป็นระยะ ๆ เท่านั้น**
*   **ความท้าทายเชิง HTR & วิชาการ:**
    * ในฝั่งการอ่านของภาพ AI HTR (Kraken) โมเดลทำงานและทำนายผลในระดับบรรทัด (Line-level HTR) การลากเส้น Baseline คลุมทั้งหมดรวดเดียวจะทำลายความถูกต้อง
    * ในฝั่งโครงสร้างความหมาย การโยงความสัมพันธ์ทื่อ ๆ ทั้งบรรทัดหลักกับเส้นแทรกยาว จะทำลายบริบทว่าตัวจิ๋วตัวไหนสัมพันธ์กับคำบาลีใดในประโยคย่อย
*   **กติกาปฏิบัติในการเตรียมข้อมูล (Operational Rules - อิงมาตรฐานสากล):**
    1. **การตีกรอบแยกสำหรับ Line-level HTR:** ลาก Baseline ของกลุ่มอักษรเขียนแทรกจิ๋วเฉพาะช่วงย่อยนั้นแยกอิสระเป็น **`TextLine` ที่เป็นประเภท `InterlinearLine` ย่อย ๆ หลายเส้น** (เช่น หากบรรทัดหลักมีจุดจารอธิบาย 3 ช่วง ให้ลากเส้นบรรทัดแทรกย่อยเป็น 3 เส้น ได้แก่ `line_gloss_03_a`, `line_gloss_03_b`, และ `line_gloss_03_c` ตามลำดับ) เพื่อรักษาระดับ CER ต่ำของ Kraken
    2. **การระบุสะพานโยงคู่สัมพันธ์ผ่าน Text Anchor XML (Linguistic Relations):**
       * ใส่รหัสปักหมุดเสมือน เช่น `[anchor:g1]`, `[anchor:g2]` หลังคำหลักในชั้นตัวบทปริวรรตเหมรังษีของบรรทัดหลัก (`MainLine`)
       * ใน PAGE XML โยงพิกัดคู่บรรทัดแทรกย่อยแต่ละเส้น เข้าหาบรรทัดหลัก พร้อมระบุเป้าหมายตำแหน่งผ่านแอตทริบิวต์ `targetAnchor` ของแท็ก `<Relation>`:

```xml
<Relations>
    <!-- โยงเส้นจิ๋วตัวแรก เข้าหาตำแหน่งคำปักหมุด g1 บนบรรทัดหลัก -->
    <Relation type="glossing" id="rel_u3_gloss_a">
        <UserDefinedRelation type="glossing" linkToList="line_main_03 line_gloss_03_a" targetAnchor="g1"/>
    </Relation>
    <!-- โยงเส้นจิ๋วตัวที่สอง เข้าหาตำแหน่งคำปักหมุด g2 บนบรรทัดหลัก -->
    <Relation type="glossing" id="rel_u3_gloss_b">
        <UserDefinedRelation type="glossing" linkToList="line_main_03 line_gloss_03_b" targetAnchor="g2"/>
    </Relation>
</Relations>
```
    3. **การทวนสอบด้วยพื้นที่ (Spatial X-Offset Alignment):** ระบบจะคำนวณช่วงพิกัดแกนนอน (แกน X) ของเส้น `InterlinearLine` ย่อย เทียบกับพิกัดในบรรทัดหลักเพื่อการผสานข้อมูลที่เที่ยงตรงและลื่นไหลเชิงตำแหน่ง

---

## ขั้นตอนที่ 3: โครงสร้างไฟล์ข้อมูลมาตรฐาน (The PAGE XML Target Schema)

นี่คือตัวอย่างโครงสร้างโค้ด PAGE XML ที่รวมการจัดเก็บข้อมูลระดับบรรทัด (Line-level HTR) และความสัมพันธ์ของคู่บรรทัดสำหรับอักษรจารแทรกและลำดับการอ่านอย่างถูกต้อง เพื่อให้สอดประสานกับโมเดล Kraken และ CURIO:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<PcGts xmlns="http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15" 
       xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
       xsi:schemaLocation="http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15 http://schema.primaresearch.org/PAGE/gts/pagecontent/2019-07-15/pagecontent.xsd">
    <Metadata>
        <Creator>Hemrangsri OCR Project v5.4.0</Creator>
        <Created>2026-06-01T03:10:00</Created>
    </Metadata>
    <Page imageFilename="manuscript_page_001.jpg" imageWidth="4000" imageHeight="3000">
        
        <Border>
            <Coords points="50,50 3950,50 3950,2950 50,2950"/>
        </Border>

        <!-- 1. มาร์กรูร้อยสายสนองที่มีเชือกพาดทับเพื่อละเว้นเสียงรบกวน -->
        <GraphicRegion id="hole_left_01" type="PhysicalFeatureRegion">
            <Coords points="1200,1400 1400,1400 1400,1600 1200,1600"/>
        </GraphicRegion>

        <!-- 2. โซนข้อความหลัก -->
        <TextRegion id="region_upper" type="MainTextRegion">
            <Coords points="100,400 3900,400 3900,1350 100,1350"/>
            
            <!-- บรรทัดหลักปกติ -->
            <TextLine id="line_main_01" type="MainLine">
                <Coords points="150,450 3850,450 3850,600 150,600"/>
                <Baseline points="150,550 3850,550"/>
                <TextEquiv>
                    <Unicode>นโม ตสฺส ภควโต อรหโต สมฺมาสมฺพุทฺธสฺส</Unicode>
                </TextEquiv>
            </TextLine>

            <!-- บรรทัดหลักที่มีข้อความโค้ง (Curved Baseline - CURIO Spline Rectification) -->
            <TextLine id="line_main_02_curved" type="MainLine">
                <Coords points="150,700 3850,700 3850,950 150,950"/>
                <!-- Baseline แบบ Polyline จุดสัมผัสโค้งตามแนวเขียนจริง -->
                <Baseline points="150,850 1000,820 2000,870 3000,810 3850,850"/>
                <TextEquiv>
                    <Unicode>สพฺเพ สตฺตา อเวรา โหนฺตุ</Unicode>
                </TextEquiv>
            </TextLine>

            <!-- บรรทัดหลักที่มีคำเขียนแทรกอธิบายขยายศัพท์เป็นหย่อม ๆ (Interlinear gloss case) -->
            <TextLine id="line_main_03" type="MainLine">
                <Coords points="150,1000 3850,1000 3850,1200 150,1200"/>
                <Baseline points="150,1150 3850,1150"/>
                <TextEquiv>
                    <!-- ใส่รหัสปักหมุดเสมือนหลังคำหลักเพื่อใช้ประมวลผลโยงคำอธิบายภายหลัง -->
                    <Unicode>ปฺรากฏตปสฺสี [anchor:g1] อนึ่งหนอ [anchor:g2]</Unicode> 
                </TextEquiv>
            </TextLine>

            <!-- แถบภาพบรรทัดจารแทรกจิ๋วช่วงที่ 1 แยกอิสระเพื่อความแม่นของ HTR -->
            <TextLine id="line_gloss_03_a" type="InterlinearLine">
                <Coords points="1200,900 1550,900 1550,1000 1200,1000"/>
                <Baseline points="1200,980 1550,980"/>
                <TextEquiv>
                    <Unicode>&lt;&lt;+มหาสกฺขรา&gt;&gt;</Unicode> 
                </TextEquiv>
            </TextLine>

            <!-- แถบภาพบรรทัดจารแทรกจิ๋วช่วงที่ 2 แยกอิสระเพื่อความแม่นของ HTR -->
            <TextLine id="line_gloss_03_b" type="InterlinearLine">
                <Coords points="2100,900 2450,900 2450,1000 2100,1000"/>
                <Baseline points="2100,980 2450,980"/>
                <TextEquiv>
                    <Unicode>&lt;&lt;+ขยายอรรถ&gt;&gt;</Unicode> 
                </TextEquiv>
            </TextLine>
            
        </TextRegion>

        <!-- 3. การจัดลำดับการอ่านเชิงบรรทัด (Reading Order) สำหรับ Line-level HTR -->
        <ReadingOrder>
            <OrderedGroup id="ro_group_01" caption="ลำดับการอ่านบรรทัด">
                <RegionRefIndexed index="0" regionRef="region_upper"/>
                <OrderedGroup id="ro_region_upper" regionRef="region_upper">
                    <TextLineRefIndexed index="0" textLineRef="line_main_01"/>
                    <TextLineRefIndexed index="1" textLineRef="line_main_02_curved"/>
                    <TextLineRefIndexed index="2" textLineRef="line_main_03"/>
                    <TextLineRefIndexed index="3" textLineRef="line_gloss_03_a"/>
                    <TextLineRefIndexed index="4" textLineRef="line_gloss_03_b"/>
                </OrderedGroup>
            </OrderedGroup>
        </ReadingOrder>

        <!-- 4. 🔗 การโยงสะพานความสัมพันธ์ของบรรทัดแทรกย่อยคู่กับจุดปักหมุดเสมือน (Segment-wise Gloss Relations) -->
        <Relations>
            <Relation type="glossing" id="rel_u3_gloss_a">
                <UserDefinedRelation type="glossing" linkToList="line_main_03 line_gloss_03_a" targetAnchor="g1"/>
            </Relation>
            <Relation type="glossing" id="rel_u3_gloss_b">
                <UserDefinedRelation type="glossing" linkToList="line_main_03 line_gloss_03_b" targetAnchor="g2"/>
            </Relation>
        </Relations>

    </Page>
</PcGts>
```

---

## บทสรุปเชิงวิชาการ

การสร้างชุดข้อมูลโครงสร้าง (Layout Ground Truth) ตามคู่มือฉบับนี้ ไม่เพียงแต่ช่วยให้โมเดล Layout Analysis ของ Kraken จดจำขอบเขตขีดเขียนอย่างมีทิศทางเท่านั้น แต่ยังทำหน้าที่เก็บ **"วิถีสถิติของแนวเส้นเขียน (Trajectories)"** ซึ่งเป็นพารามิเตอร์สำคัญของเทคโนโลยี **CURIO WACV 2026** เพื่อช่วยในการเหยียดดัดหน้ากระดาษ และสร้างชุดข้อมูลบิดตัวจำลองที่สมจริง ช่วยขจัดอุปสรรคทางกายภาพของใบลานและยันต์สมุดไทยได้อย่างยั่งยืนและไร้ความคลุมเครือครับ
