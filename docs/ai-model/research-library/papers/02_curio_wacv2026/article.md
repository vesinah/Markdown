# CURIO: Curvature-Aligned and Efficient OCR for Low-Resource Historical Manuscripts

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** IIIT Hyderabad (Sai Madhusudan Gunda et al.) | WACV 2026 (CVF Open Access)
> - **แหล่งต้นทางออนไลน์:** [https://openaccess.thecvf.com/content/WACV2026/papers/Gunda_CURIO_Curvature-Aligned_and_Efficient_OCR_for_Low-Resource_Historical_Manuscripts_WACV_2026_paper.pdf](https://openaccess.thecvf.com/content/WACV2026/papers/Gunda_CURIO_Curvature-Aligned_and_Efficient_OCR_for_Low-Resource_Historical_Manuscripts_WACV_2026_paper.pdf)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [02_curio_wacv2026.pdf](02_curio_wacv2026.pdf)
> - **หมายเหตุการดึงข้อมูล:** ดึงข้อความและภาพประกอบโดยตรงจากไฟล์ PDF ฉบับเต็ม (เนื่องจากไม่มีหน้า arXiv HTML)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - แก้ปัญหาบรรทัดใบลาน/คัมภีร์โบราณที่โค้งงอสูงถึง 612.8° ด้วย Piecewise-Linear Rectification + Curvature-Aligned TPS Synthetic Warping บนพื้นหลังจริงที่ลบหมึกด้วย Diffusion Inpainting
>   - ใช้โมเดล ResNet-18 + 4L Transformer CTC (54M, `H=68, W=1800`) พร้อม Padding-Aware Null Activations และ Sparse Sliding-Window Attention (±15 ช่อง)
>   - พิสูจน์จุดอิ่มตัวของข้อมูลสังเคราะห์ที่ `1.0M` บรรทัด (2.5M/5.0M ไม่ลด CER เพิ่ม) ทำได้ `6.9% / 9.1% CER` ชนะ HTR-ViT, PyLaia, Kraken, Surya และ Qwen2.5-VL

---
### Page 1

CURIO: Curvature-Aligned and Efficient OCR for Low-Resource Historical
Manuscripts
Sai Madhusudan Gunda, Tathagata Ghosh, Simran Singh Sandral, Ravi Kiran Sarvadevabhatla
International Institute of Information Technology Hyderabad
sai.gunda@research.iiit.ac.in,
tathagata.ghosh@research.iiit.ac.in,
ssandral@gitam.in,
ravi.kiran@iiit.ac.in
Abstract
We present CURIO, an OCR system for low-resource
historical manuscripts.
In many challenging cases,
manuscripts feature curved text lines, unsegmented lines
with lack of spacing between words, and highly vari-
able line lengths — conditions under which existing
OCR methods fail.
To tackle this challenge, we first
extract lines and corresponding curvature profiles from
manuscripts, then straighten them using a rectification
procedure to reduce redundant background within each
line. Because data is scarce, we compliment real data
with synthetic data. To bridge the synthetic–real gap,
we generate line images by warping rendered straight
text along the rectified profiles, ensuring both real and
synthetic lines align in their curvature characteristics.
Our recognizer is a lightweight CNN–Transformer with
padding-aware null activations, sparse attention and
optimized with CTC loss for efficient training.
We
evaluate our method on challenging manuscript collec-
tions written in Sharada, a rare and endangered Indic
script.
CURIO
outperforms strong CNN+RNN and
Transformer baselines, with the largest gains on high-
curvature lines and long lines. CURIO further transfers
zero-shot to printed Sharada text, indicating robustness
beyond manuscript domain.
1. Introduction
OCR for historical manuscripts is critical for cultural
preservation and large-scale digital humanities research.
Recent deep learning [16, 34, 49, 58] approaches have
achieved strong results on well-segmented scripts but
these systems implicitly assume text lines with mini-
mal curvature and limited geometric distortion. Even in
challenging scripts with complex ligatures and dense di-
acritics such as Arabic[17], or South-East Asian scripts
like Khmer[14] and Balinese[69], reported results are
usually on datasets where curvature is minimal or ab-
sent. The underlying approaches do not explicitly model
or compensate for strong curvature, making them less
suited to settings where irregularly curved lines are the
norm.
Rare and endangered Indic scripts such as Sharada
exemplify this challenge (Fig. 1). Their text lines of-
ten exhibit severe curvature and warping due to aging,
along with orthographic complexities such as dense di-
acritics, intricate ligatures, and gradual ink fading that
further complicate recognition. Without explicit curva-
ture modeling, many image pixels are wasted on back-
ground, which hurts both recognition accuracy and com-
putational efficiency.
With this motivation, we present CURIO, Curvature-
Aligned and Efficient OCR for Low-Resource Histori-
cal Manuscripts. On real data, we introduce a rectifi-
cation module that straightens curved manuscript lines
while preserving diacritics and ligatures. On synthetic
data, we render text along manuscript-derived trajecto-
ries and composite over inpainted backgrounds, thereby
narrowing the synthetic–real gap in both geometry and
appearance. Our recognizer is a CNN-Transformer en-
hanced by padding-aware null activations and sparse at-
tention to efficiently process extremely long lines. To-
gether, these components yield improved accuracy and
reduced computational cost, establishing CURIO as an
effective framework for low-resource historical OCR.
Our main contributions are:
• A unified curvature-aligned OCR framework that (i)
rectifies real lines to reduce background redundancy,
and (ii) generates curvature-aligned, background-
realistic synthetic corpora.
Together, these compo-
nents narrow the synthetic–real gap for low-resource
scripts.
• An efficient CNN–Transformer with padding-aware
null activations and sparse attention that reduces com-
putation on extreme line lengths.
• We achieve state-of-the-art character error rate on the
Sharada manuscripts and also zero-shot transfer to
This WACV paper is the Open Access version, provided by the Computer Vision Foundation.
Except for this watermark, it is identical to the accepted version;
the final published version of the proceedings is available on IEEE Xplore.
2011

---

### Page 2

Figure 1. The Case for Curvature-Aligned OCR: Line images from Sharada manuscripts A & B (left) show severe skew,
variable length, irregular backgrounds, and diverse handwriting. These pose far greater OCR challenges than scripts such as Khmer
[68], Latin [61], French [36], or Arabic [59] (right). Our method, CURIO, addresses these difficulties with a curvature-aligned and
efficient recognition pipeline.
printed Sharada texts.
For details, please refer to the project page at https:
//ihdia.iiit.ac.in/curio/.
2. Related Work
Low-Resource Script OCR: Some approaches adapt
to unseen scripts via unsupervised modeling of shapes
and language[13].
More recent methods leverage
transfer learning[7], cross-lingual learning[8], and data
augmentation[5] to mitigate data scarcity. We instead
minimize dependence on labeled ground truth by gen-
erating large-scale, curvature-aligned synthetic corpora
and employing efficient pipelines for domain-adapted
training.
OCR for Historical Manuscripts: Earlier approaches
integrated generative typesetting models[12, 13] or
combined neural recognizers with post-correction[21,
56].
Recent work has extended OCR to diacritic-
rich historical scripts[41, 71]. Southeast Asian scripts
have also been studied: SleukRith provides a palm-
leaf manuscript dataset for Khmer[69], while synthetic
Khmer OCR pipelines have been explored as low-
resource baselines[14]. Indian historical scripts include
CNN-based Grantha OCR for palm-leafs [32], recogni-
tion for the Modi script[35], and segmentation for palm-
leaf manuscripts[6, 31]. To our knowledge, none of the
existing datasets or systems address the extreme line cur-
vature characteristic of manuscripts; our approach is,
therefore, distinct in applying line-level rectification on
lines before recognition, beyond the word-level recti-
fiers used in prior work [46, 62].These ensures that long,
highly curved baselines are straightened before recogni-
tion.
Synthetic Data for OCR: Synthetic text generation
has long addressed OCR data scarcity[27, 30, 47, 65].
Handwritten text synthesis [23, 33] and style-transfer
approaches [40] emphasize realism in stroke, font, but
invariably assume straight baselines.Few-shot methods
[63] pretrains on synthetic straight lines before adapting
via pseudo-labeling—yet still without curvature mod-
elling.A recent OCR study on Japanese Kindai doc-
uments [42] reduces domain gap via parallel mod-
ern/historical textline pairs and feature-distance loss.
Yet no prior methods generate textlines with realistic
curvature. Our method directly warps synthetic text to
match manuscript-derived curves, aligning with real ge-
ometric variability and improving robustness.
Architectures for Handwritten OCR: Modern OCR
is
largely
segmentation-free,
using
CNN+LSTM-
CTC[25, 51], attention-based encoder–decoders[22],
or Transformers[70] such as TrOCR[43].
While
Transformer-based OCR performs well in high-resource
settings, it demands extensive pretraining and struggles
with extreme line-length variation due to fixed posi-
tional embeddings and computational cost. In contrast,
our CNN–Transformer hybrid requires less pretraining
and remains robust under variable widths.
We intro-
duce padding aware null activations and sparse attention
to reduce computation, yielding a model well suited to
data-scarce, script-specific OCR compared to resource-
intensive baselines.
3. Real Data
To demonstrate our techniques, we evaluate on Sharada
manuscripts, an endangered Indic script collection char-
acterized by lines with variable length, lacking word
segmentation and irregular curvature. These properties
make it a challenging benchmark for testing CURIO
The real image data has two sources - (i) Ubay Utpal
Vivritti (UUV) [2]: This collection comprises handwrit-
ten folios of the Vivr.tti (glossary-style commentary) au-
thored by Utpaladeva (c. 9th–10th century CE). It con-
2012

![Page 2 Figure](images/pdf_p02_img01.png)

---

### Page 3

Figure 2. From Pages to Rectified Lines: (a) A manuscript page segmented into individual text lines. (b) Example of a real text
line at height 106px, with adjacent line fragments painted out (marked ▶among ’Segmented Lines’ in (a)). The corresponding
boundary polygon P, mid-line scribble can be seen in (c). (d) Padding the polygon P ′ to ensure coverage of diacritics and ligatures.
(e) Piecewise-linear rectification guided by the scribble. (f) Rectified line image at height 70px – notice the compact bounding box
and considerable reduction in background pixels compared to (b).
Source
# Pages
# Lines
# Chars/Line
Width (px)
Curvature (◦)
Train/Val/Test
Min
Max
Pre-R
Post-R
60/20/20 %
UUV
89
1340
12–200
106
1800
2.3–612.8
0.0–170.6
804 / 268 / 268
SLA
123
1364
5–86
83
1350
6.8–428.4
1.1–229.7
818 / 273 / 273
Table 1. Real data statistics for Sharada scripts. Curvature is reported pre- (Before) and post- (After) rectification. (Curvature is
measured as the total angular deviation of the baseline scribble, not geometric angle of a circle , more in supplementary)
sists of 89 manuscript pages accompanied by line-level
Devan¯agar¯ı transcriptions.
(ii) Sharada Lipi Archive
(SLA) [3]: These are a large set of digitized pdfs drawn
from the Sharadalipi magazine archive, also accompa-
nied by line-level transliteration in Devan¯agar¯ı script.
This collection comprises 123 manuscript pages with
diverse handwriting styles, paper textures and writing
sizes contributed by multiple authors. PDF text is ex-
tracted using Surya OCR [18] and images are extracted
using pypdfium2 [54]. For both collections, the De-
vanagari transcripts are transliterated to Sharada (for
training) using the Aksharamukha Python Toolkit [4,
19], which provides lossless script-to-script conversion
across major Indic scripts. Each page is segmented into
individual text lines using LineTR [6], which is specif-
ically designed to handle densely written, curved, and
background-degraded pages (Fig. 2 a).
The UUV collection yields 1340 lines (Fig. 1 A ),
2013

![Page 3 Figure](images/pdf_p03_img02.png)

---

### Page 4

typically long and strongly curved. The SLA collection
yields 1364 lines (Fig.
1 B ). These are, on aver-
age, shorter but exhibit greater diversity in background
textures, ink intensity and handwriting. Representative
line polygons and baseline scribbles extracted during
this stage are shown in (Fig. 2 b, c). To reduce noise,
an inpainting procedure is used to remove adjacent and
partial line fragments.
To mitigate the effect of line curvature, we adopt
a rectification procedure [9, 24], which models curved
text lines as piecewise-linear segments and reprojects
them into a canonical flat representation. This process
is guided by intermediate line level scribbles and poly-
gons extracted by LineTR [6]. However, tight polygons
risk clipping diacritics or ligature strokes. To address
this, the polygon mask P is dilated as P′ = P ⊕Bϵ
where Bϵ is a disk of radius ϵ as in the (Fig. 2 d). This
dilation, done before rectification, creates a protective
buffer that encloses ascenders, descenders, and fine dia-
critic strokes, thereby preserving detail while maintain-
ing warp stability.
For each input line, rectification yields three aligned
outputs: (i) a rectified line image, (ii) a rectified polygon
and (iii) a rectified scribble obtained by forward map-
ping (Fig. 2 e, f). These outputs are reused for evalua-
tion (curvature-aware metrics) and for synthetic pipeline
(Sec. 4). Across both collections, we obtain 2704 recti-
fied line images, each paired with its rectified polygon
and rectified scribble. This diversity provides a realis-
tic benchmark for evaluating OCR under low-resource
historical manuscript conditions. Summary statistics are
provided in Table 1. More examples of rectification are
provided in supplementary
4. Synthetic Data
The current training set contains fewer than 2k anno-
tated line images, which is insufficient for training high-
capacity recognizers. Existing OCR synthesis frame-
works (e.g., SynthText [27], ScrabbleGAN [23]) assume
straight text lines and generic backgrounds, leaving a do-
main gap in both geometry (curved vs. straight trajecto-
ries) and appearance (aged manuscript paper vs. syn-
thetic noise). To address this, we design a generation
pipeline (Fig. 3) that explicitly incorporates (i) curva-
ture statistics extracted from real manuscript lines, and
(ii) backgrounds derived from real folios. The resulting
corpus preserves the geometric and visual characteris-
tics of historical data, enabling robust pretraining with
minimal supervision.
A specific rectified real line is used as a reference
for each synthetic line. From this reference we utilize
(i) character count to set the synthetic target text length
(Fig. 3 A ); (ii) the annotated polygon P to estimate
font size (Fig. 3 B ); (iii) the scribble for curvature-
aligned rendering (Fig. 3 A ); and (iv) the background
for realistic texture synthesis (Fig. 3 C ).
4.1. Text Corpus
We compile Sanskrit text lines from publicly avail-
able corpora (GRETIL [1], DCS [29], DSBC [45],
Sanskrit.org [60]), covering diverse genres and ortho-
graphic styles. After markup removal, duplicate filter-
ing, and normalization of punctuation, the text (orig-
inally in IAST [50]) is transliterated into Sharada us-
ing Aksharamukha [4] (Fig. 3 1 ). For each synthetic
sample, the character length lsyn is matched to the ref-
erence line ground truth lref (Fig. 3 2 ), with tolerance
|lsyn −lref| ≤5, ensuring realistic character count. There
is no overlap between text in real data and that used for
synthetic data generation.
4.2. Font Size Estimation
The realism of synthetic text depends on stroke height
matching that of the manuscripts. For each reference
line, we estimate font size directly from its annotated
LineTR [6] polygon (Fig. 3 B ). A concave hull is con-
structed around the polygon pixels, and a distance trans-
form [48] is computed inside this region. The median
diameter of the resulting distance map corresponds to
the character height. This yields a nominal font size in
pixels. To introduce natural variation, the actual render-
ing size is sampled within ±10% of this estimate. All
text is rendered using the Satisar Sharada font [55], the
closest match to manuscript stroke forms.
4.3. Curvature-Aligned Rendering
In historical manuscripts, writing trajectories are often
curved or irregular due to handwriting style, page de-
formation, and digitization artifacts. To replicate this
geometry, we render each synthetic line in two stages:
first along a straight reference span with realistic scale,
and then warp it to follow a reference scribble extracted
from real data (Fig. 3 A )).
Straight reference span: From the selected text, we
first construct a straight span using the estimated font
size (Sec. 4.2). The text is then rendered at this scale
(Fig. 3 3 ), producing a straight baseline rendering that
preserves character count and stroke height.
Curve extraction and warping:
We map straight-
rendered text onto the reference scribble using arc-
length parameterization. Let c(s) denote the point on
the scribble at arc-length s, and let n(s) be its local nor-
mal. A pixel (u, v) in the straight rendering of width
W is mapped to c(s) + v · n(s), with s =
u
W L where
L is the total scribble length. This ensures that hori-
zontal spacing in the straight rendering corresponds to
2014

---

### Page 5

Figure 3. Synthetic-data pipeline. The pipeline integrates geometric and appearance cues to bridge the domain gap between real
and synthetic Sharada manuscripts. Text from IAST corpora is transliterated into Sharada 1 and length-matched to a reference line
2 . Font size is estimated from the annotated polygon via distance transform 3 , and text is curvature-aligned using the reference
scribble 4 . Synthetic lines are generated by compositing with real manuscript backgrounds 6 , followed by augmentations 7 .
Final outputs are paired with auxiliary modules: reference line A , font-size estimation B , and background extraction C .
equal distances along the curve, while vertical offsets
are aligned with the local normal. The warped output
therefore preserves glyph shapes, maintains even char-
acter distribution, and inherits the curvature profile of
real manuscript lines (Fig. 3 4 ).
4.4. Background Extraction and Compositing
In addition to geometry, synthetic text must capture the
visual texture of historical document. We therefore get
our backgrounds from real manuscript folios (UUV and
SLA collections).
Background extraction: We first obtain a text mask of
2015

![Page 5 Figure](images/pdf_p05_img03.png)

---

### Page 6

Figure 4. Model Architecture: A Real manuscript line im-
ages are rectified and passed to CNN B Feature Vectors with
Window Attention and Padding aware null activations C A
Transformer encoder with Sparse D CTC decoding produces
the final transcription.
the reference line using a segmentation model [72]. Us-
ing the mask as input, the text is removed via diffusion-
based inpainting [57], producing realistic backgrounds
(Fig. 3 C ). The resulting collection forms a set of back-
ground images that capture authentic manuscript vari-
ability.
Text–background compositing: Warped text is over-
laid on these patches using alpha blending (Fig. 3 6 ):
ˆI(p) = α(p)I(p) + (1 −α(p))B(p) where I is the
warped text, B is the background patch and α is the
warped text mask. This preserves stroke opacity while
ensuring smooth integration with the underlying paper
texture.
Augmentations: To further narrow the synthetic–real
gap, we apply dataset-specific augmentations. We em-
ploy Albumentations [15] and Augraphy [26, 52] to in-
troduce document-specific effects such as global blur
and contrast jitter (mimicking faded ink and scanning
artifacts), localized hue shifts (to emulate bleed-through
or colored diacritics), and affine, skew transformations
(to simulate geometric distortions, italics). These opera-
tions increase variability while preserving readability.
Our
procedure
produces
curvature-aligned,
background-realistic line images paired with Sharada
labels. This provides large-scale, realistic training data
required for OCR under low-resource conditions 7 .
Model
#Params
UUV
SLA
(M)
Stand.
CBA
Stand.
CBA
CNN+RNN based
Kraken [37]
4.1
20.3
12.6
24.7
17.2
PyLaia [53]
5.3
12.0
9.0
17.4
14.1
Attention LSTM [22]
7.0
15.6
12.1
17.2
14.8
Transformer based
Very Light Transformer [38]
7.0
25.1
22.3
30.1
26.4
Light Transformer [11]
7.7
24.1
20.4
29.4
25.2
HTR-ViT [44]
53.5
10.8†
8.6
14.2†
10.5
TrOCR [43]
300
24.4
21.3
28.9
25.7
Larger Models
Surya OCR [18]
500
18.0
15.5
19.8
17.1
Qwen 2.5 VL [10, 67]
3000
21.0
19.2
23.0
20.8
CURIO (Ours)
54
10.4
6.9∗
14.1
9.1∗
Table 2. CER on UUV and SLA under matched 1M pretrain-
ing budgets. † marks the strongest baseline (HTR-ViT, Stan-
dard). CBA is our curvature-background aware approach.
∗
highlights our improvements over this baseline: CURIO re-
duces CER by 3.9 on UUV and 5.1 on SLA.
More examples are provided in supplementary.
5. Model Architecture
Our model follows a CNN-Transformer paradigm [44]
(Fig. 4). Input line images are first rectified and resized
to a fixed height of H = 68 pixels, then padded to a
maximum width of W = 1800 pixels, chosen based on
corpus statistics. ResNet18 [28] extracts visual features,
which are vertically pooled into a 1D token sequence.
Each token is projected to dmodel = 768 dimensions,
combined with sinusoidal position encodings, and pro-
cessed by a 4-layer, 6-head Transformer encoder [20].
To handle extreme line-length variation, we introduce
two modifications. (1) Padding-aware masking: padded
regions are explicitly masked, producing null activa-
tions, preventing spurious context from oversized inputs.
(2) Sparse attention: each token attends only to a sliding
window of ±15 neighbors, reducing quadratic complex-
ity while preserving the short- and mid-range dependen-
cies essential for recognition.
The Transformer outputs are finally projected to log-
its over the Sharada character set plus a CTC blank sym-
bol, and training is performed using the CTC loss [25].
6. Experiments
Datasets and Splits: We evaluate on two Sharada col-
lections: UUV and SLA. Collections are split at the
page level to avoid train–test leakage. Each split pro-
vides train/validation/test (60/20/20)% partitions. Vali-
dation set is used for early stopping and hyperparameter
selection, and the held-out test set is evaluated (see Ta-
ble 1).
2016

![Page 6 Figure](images/pdf_p06_img04.png)

---

### Page 7

Figure 5. Qualitative results show the benefit of our approach: Top: GT and real lines. Middle (Standard): pretrain on
Paradigm A synthetic; finetune on curved real lines. Bottom (CBA - proposed): pretrain on Paradigm B synthetic; finetune on
rectified real lines. Error highlights: insertions, deletions.
Synthetic Pretraining Corpora: We construct syn-
thetic pretraining corpora at four sizes—0.1M, 1.0M,
2.5M, and 5.0M lines—and in two paradigms. Paradigm
A: Text is rendered on straight baselines, with basic
global geometric jitter (skew/scale/perspective), mild
blur/contrast jitter, and compositing over generic paper-
like textures.
Paradigm B: Our synthetic pipeline
(Sec. 4) is used to render lines with manuscript scribble
trajectories, composite them over inpainted backgrounds
extracted from real folios, and apply localized degrada-
tions (ink fading, bleed-through, mild affine jitter) cali-
brated to real data.
Experimental settings: We report Character Error Rate
(CER) as the primary metric. We do not report Word Er-
ror Rate (WER) since the datasets lack consistent word
boundaries in images and transcripts. We report CER
on two settings that couple the pretraining styles with
an appropriate finetuning regime: Standard: pretrain on
Paradigm A synthetic; finetune on real lines and evalu-
ate on real lines . Curvature-Background aware (CBA):
pretrain on Paradigm B synthetic; finetune on rectified
real lines ; evaluate on rectifed real lines.
Baselines:
All systems, including ours, follow the
same two-stage protocol: (i) pretraining on synthetic
data with early stopping on a synthetic validation split,
then (ii) finetuning on the combined real training split
(UUV+SLA) with early stopping on the real validation
split. We compare three families: (1) CNN+RNN recog-
nizers (PyLaia [66], Kraken [37], and Attention LSTM
[22] ), (2) Transformer recognizers (Very Light Trans-
former [38], Light Transformer [11], HTR-ViT [44],
TrOCR [43]), and (3) Large systems (Surya OCR [18],
Qwen2.5-VL-3 B [10, 67]) as upper bounds. We instan-
tiate each baseline from the authors’ reference imple-
mentation, adhering to the published specification of ar-
chitecture, training , decoding paradigm ; and hyperpa-
rameters. For fairness, every baseline and our model are
trained under both settings with identical budgets (1.0M
synthetic pretraining lines, same schedule, same early-
Figure 6. Zero-shot on printed Sharada. CURIO achieves 9
CER without any re training
stopping protocol).
Implementation Details:
Training is performed on
2×H100 GPUs with bf16 mixed precision.
We use
Adam optimizer [39] with learning rate 2×10−4 with
cosine decay, and dropout 0.1 [64]. Early stopping mon-
itors validation CER (patience of 20 epochs). Each setup
is run with three seeds, and we report mean CER.
7. Results
Overall Performance :
Across both datasets and all
model families, the CBA setting consistently outper-
forms the Standard setting, validating the benefit of
curvature alignment and realistic background composit-
ing (Table 2). Relative to the strongest baseline HTR-
ViT [44] trained under the Standard setting, our pro-
posed model trained under CBA setting achieves sota
result of 3.9 CER reduction on UUV (10.8 →6.9) and a
5.1 CER reduction on SLA (14.2 →9.1). These im-
provements demonstrate that our design substantially
narrows the synthetic–real gap and sets a new state of
the art for the datasets. From Figure 5, we can see that
the gains of our model are mostly at the curved positions
of the line. From Table 4, we see that CURIO achieves
better CER on curved lines
Zero-Shot Transfer to Printed: Without any additional
2017

![Page 7 Figure](images/pdf_p07_img05.png)
![Page 7 Figure](images/pdf_p07_img06.png)
![Page 7 Figure](images/pdf_p07_img07.png)
![Page 7 Figure](images/pdf_p07_img08.png)

---

### Page 8

Ablation Type
Pretraining
Real Data
Curved
Real
# Layers
Attention
Step Time
UUV
SLA
Data Size (M)
Rectifcation
Synthetic Data
Backgrounds
Window Size
(ms) ↓
CER
CER
Curvature
1
✗
✗
✗
4
30
283
10.4
14.1
1
✗
✗
✓
4
30
283
9.5
12.1
1
✗
✓
✓
4
30
283
8.0
10.3
CURIO
1
✓
✓
✓
4
30
283
6.9
9.1
Pretraining Size
0.1
✓
✓
✓
4
30
283
10.4
14.8
2.5
✓
✓
✓
4
30
283
6.9
9.1
5
✓
✓
✓
4
30
283
6.9
9.1
Layers
1
✓
✓
✓
3
30
273
7.4
9.5
1
✓
✓
✓
5
30
290
6.9
9.1
1
✓
✓
✓
6
30
300
6.9
9.1
Attention Window Size
1
✓
✓
✓
4
10
273
7.1
9.4
1
✓
✓
✓
4
50
293
6.9
9.1
1
✓
✓
✓
4
200
308
6.9
9.1
1
✓
✓
✓
4
450 (full)
380
6.9
9.1
Table 3. Ablation study on various parameters. Step time (ms) = average wall-clock time per training/inference step.
Curvature (◦)
UUV
SLA
Standard
CBA
Standard
CBA
2.3 (min)–150
7.0
5.9
10.1
8.4
150–300
7.1
6.2
10.5
8.9
300–450
11.4
7.3
16.2
9.6
450–612.8 (max)
12.2
7.5
–
–
Table 4.
Character error rate (CER) across curvature ex-
tents. The standard baseline degrades with increasing curva-
ture, while CBA remains stable, demonstrating robustness to
curvature.
fine-tuning, CURIO achieves 9 CER on printed Sharada
magazines in a zero-shot setting (Fig. 6), showing that
the model learns robust script representations.
Cross-Dataset Validation:
To assess generalization
across collections, we perform cross-dataset evaluation.
When trained on UUV and validated on SLA, CURIO
obtains a CER of 10.5. Conversely, training on SLA
and validating on UUV yields a CER of 8. We attribute
this asymmetry to dataset characteristics: UUV contains
longer lines on average, while SLA exhibits stronger
curvature and greater visual variability, making transfer
in each direction differently challenging.
7.1. Ablation Studies
We ablate four factors relative to CURIO (curvature-
aligned synthesis with real background compositing,
rectified finetuning, 1.0M synthetic lines, 4 layers, at-
tention window of 30). Table 3 summarizes results.
Curvature-Background aware: Starting from a sim-
ple synthetic baseline (10.4 / 14.1 CER on UUV/SLA),
adding real backgrounds reduces CER to 9.5 / 12.1
(−0.9 / −2.0). Incorporating curvature on top further
reduces errors to 8.0 / 10.3 (−1.5 / −1.8). These gains
confirm that geometric realism (curvature) and appear-
ance realism (backgrounds) are complementary.
En-
abling rectified finetuning yields our full recipe, improv-
ing to 6.9 / 9.1 (−1.1 / −1.2). This highlights the im-
portance of aligning real data geometry with pretraining
statistics.
Pretraining scale: Without synthetic pretraining, the
model fails to converge to a quantifiable CER. Adding
0.1M synthetic lines gives a starting point, and scaling
to 1.0M lines yields large improvements (10.4 →6.9
on UUV, 14.8 →9.1 on SLA). Beyond this, how-
ever, further scaling to 2.5M and 5.0M lines offers no
additional benefit, suggesting that realism and corpus-
statistics matching matter more than raw data volume in
our low-resource setting.
Model capacity: Ablations over encoder depth indi-
cate a sweet spot at 4 layers: 3 layers slightly underper-
form, while 5–6 layers yield no additional gains. Note
that the step time remains essentially almost same across
3–6 layers because of fixed ResNet layer and other non-
attention components add to it.
Attention window: An attention window of 30 offers
the best accuracy–efficiency trade-off. Reducing win-
dow size lowers step time but worsens CER. Larger win-
dows provide no accuracy gains rather increase compute
time.
8. Conclusion
CURIO, our OCR framework for low-resource histori-
cal manuscripts combines a novel curvature-background
aware synthetic data generation procedure with an ef-
ficient CNN–Transformer architecture featuring null
activations and sparse attention.
CURIO achieves
lower CER than baselines and generalizes robustly to
printed text without retraining.
Beyond Sharada, the
pipeline components (e.g. polygon-based rectification,
curvature-background synthesis, efficient architectural
adaptations for extreme line-length and background
variation) transfer readily to other low-resource scripts.
They have the potential to unlock historical textual
archives for the benefit of digital humanities community.
2018

---

### Page 9

References
[1] Gretil:
Göttingen register of electronic texts in in-
dian languages.
https://gretil.sub.uni-
goettingen.de/, 2020. Accessed 2025-08-11. 4
[2] Vivritti commentary of ishvar pratyabhijna by utpal:
Sharada folios with devanagari transcript.
https:
/ / archive . org / details / dsor _ utpal -
vivritti-final-transcript-sharada-to-
devanagari - sarayu - foundation - trust -
and-e-gangotri/page/n27/mode/2up, 2023.
Accessed 2025-08-11. 2
[3] Sharadalipi magazine archive.
https : / / www .
shardalipi.com/, 2025. Accessed 2025-08-11. 3
[4] Shreevatsa A., Vinodh Rajan, and contributors. Akshara-
mukha: Script converter – about.
https://www.
aksharamukha.com/about, 2025. Accessed 2025-
08-11. 3, 4
[5] Milind Agarwal and Antonios Anastasopoulos. A con-
cise survey of OCR for low-resource languages.
In
Proceedings of the 4th Workshop on Natural Language
Processing for Indigenous Languages of the Americas
(AmericasNLP 2024), pages 88–102, Mexico City, Mex-
ico, 2024. Association for Computational Linguistics. 2
[6] Vaibhav Agrawal, Niharika Vadlamudi, Muhammad
Waseem, Amal Joseph, Sreenya Chitluri, and Ravi K.
Sarvadevabhatla. Linetr: Unified text line segmentation
for challenging palm leaf manuscripts. In Proceedings
of the International Conference on Pattern Recognition
(ICPR), pages 217–233. Springer, 2024. 2, 3, 4
[7] José Carlos Aradillas Jaramillo, Juan José Murillo-
Fuentes, and Pablo M. Olmos.
Boosting handwriting
text recognition in small databases with transfer learn-
ing. In 2018 16th International Conference on Frontiers
in Handwriting Recognition (ICFHR), pages 429–434,
2018. 2
[8] Jeonghun Baek, Yusuke Matsui, and Kiyoharu Aizawa.
Cross-lingual learning in multilingual scene text recog-
nition. In IEEE International Conference on Acoustics,
Speech and Signal Processing (ICASSP), 2024. 2
[9] Youngmin Baek, Bado Lee, Dongyoon Han, Sangdoo
Yun, and Hwalsuk Lee. Character region awareness for
text detection. In Proceedings of the IEEE/CVF confer-
ence on computer vision and pattern recognition, pages
9365–9374, 2019. 4
[10] Shuai Bai, Keqin Chen, Xuejing Liu, Jialin Wang, Wen-
bin Ge, Sibo Song, Kai Dang, Peng Wang, Shijie Wang,
Jun Tang, et al.
Qwen2. 5-vl technical report.
arXiv
preprint arXiv:2502.13923, 2025. 6, 7
[11] Killian Barrere, Yann Soullard, Aurélie Lemaitre, and
Bertrand Coüasnon. A light transformer-based architec-
ture for handwritten text recognition. 2022. 6, 7
[12] Taylor Berg-Kirkpatrick and Dan Klein. Improved type-
setting models for historical OCR. In Proceedings of the
52nd Annual Meeting of the Association for Computa-
tional Linguistics (Volume 2: Short Papers), pages 118–
123, Baltimore, USA, 2014. Association for Computa-
tional Linguistics. 2
[13] Taylor Berg-Kirkpatrick, Greg Durrett, and Dan Klein.
Unsupervised transcription of historical documents. In
Proceedings of the 51st Annual Meeting of the Associa-
tion for Computational Linguistics (Volume 1: Long Pa-
pers), pages 207–217, Sofia, Bulgaria, 2013. Association
for Computational Linguistics. 2
[14] Rina Buoy, Masakazu Iwamura, Sovila Srun, and Koichi
Kise. Toward a low-resource non-latin-complete base-
line: An exploration of khmer optical character recogni-
tion. IEEE Access, 2023. 1, 2
[15] Alexander Buslaev,
Vladimir I. Iglovikov,
Eugene
Khvedchenya, Alex Parinov, Mikhail Druzhinin, and
Alexandr A. Kalinin. Albumentations: Fast and flexible
image augmentations. Information, 11(2), 2020. 6
[16] Silvia Cascianelli, Marcella Cornia, Lorenzo Baraldi,
and Rita Cucchiara.
Boosting modern and historical
handwritten text recognition with deformable convolu-
tions. IJDAR, 25:207 – 217, 2022. 1
[17] Adrian Chan, Anupam Mijar, Mehreen Saeed, Chau-Wai
Wong, and Akram Khater. Hatformer: Historic hand-
written arabic text recognition with transformers. arXiv
preprint, 2024. 1
[18] datalab-to.
Surya: Ocr, layout analysis, reading or-
der, table recognition.
https://github.com/
datalab-to/surya, 2024. Accessed 2025-08-11.
3, 6, 7
[19] Aksharamukha developers.
Aksharamukha python
package.
https : / / pypi . org / project /
aksharamukha/, 2025. Accessed 2025-08-11. 3
[20] Alexey
Dosovitskiy,
Lucas
Beyer,
Alexander
Kolesnikov, Dirk Weissenborn, Xiaohua Zhai, Thomas
Unterthiner, Mostafa Dehghani, Matthias Minderer,
Georg Heigold, Sylvain Gelly, et al. An image is worth
16x16 words: Transformers for image recognition at
scale. arXiv preprint arXiv:2010.11929, 2020. 6
[21] Senka Drobac, Pekka Kauppinen, and Krister Lind
’en. OCR and post-correction of historical finnish texts.
In Proceedings of the 21st Nordic Conference on Compu-
tational Linguistics (NoDaLiDa), pages 70–76, Gothen-
burg, Sweden, 2017. 2
[22] A. Dwivedi, R. Saluja, and Ravi Kiran Sarvadevabhatla.
An ocr for classical indic documents containing arbitrar-
ily long words. In CVPR Workshops, 2020. 2, 6, 7
[23] Sharon Fogel, Hadar Averbuch-Elor, Sarel Cohen, Shai
Mazor, and Roee Litman. Scrabblegan: Semi-supervised
varying-length handwritten text generation.
In Pro-
ceedings of the IEEE/CVF Conference on Computer Vi-
sion and Pattern Recognition (CVPR), pages 2124–2133,
2020. 2, 4
[24] frotms.
Curve-text-rectification-using-pairs-of-points.
https://github.com/frotms/Curve-Text-
Rectification- Using- Pairs- Of- Points,
2020. Accessed 2025-08-11. 4
[25] A. Graves, Santiago Fernández, Faustino J. Gomez, and
J. Schmidhuber. Connectionist temporal classification:
labelling unsegmented sequence data with recurrent neu-
ral networks. ICML, 2006. 2, 6
[26] Alexander Groleau, Kok Wei Chee, Stefan Larson,
Samay Maini, and Jonathan Boarman. Augraphy: A data
2019

---

### Page 10

augmentation library for document images. In Proceed-
ings of the 17th International Conference on Document
Analysis and Recognition (ICDAR), 2023. 6
[27] Ankush Gupta, Andrea Vedaldi, and Andrew Zisserman.
Synthetic data for text localisation in natural images. In
Proceedings of the IEEE Conference on Computer Vi-
sion and Pattern Recognition (CVPR), pages 2315–2324,
2016. 2, 4
[28] Kaiming He, Xiangyu Zhang, Shaoqing Ren, and Jian
Sun. Deep residual learning for image recognition. In
Proceedings of the IEEE Conference on Computer Vision
and Pattern Recognition (CVPR), 2016. 6
[29] Oliver Hellwig. Digital corpus of sanskrit (dcs). http:
//kjc-fs-cluster.kjc.uni-heidelberg.
de/dcs/index.php, 2015. Accessed 2025-08-11.
4
[30] Max Jaderberg, Karen Simonyan, Andrea Vedaldi, and
Andrew Zisserman.
Synthetic data and artificial neu-
ral networks for natural scene text recognition.
arXiv
preprint arXiv:1406.2227, 2014. 2
[31] Amar Jindal and Rajib Ghosh. Text line segmentation
in ancient handwritten documents using a faster r-cnn-
based method. Pattern Recognition Letters, 2024. 2
[32] Rajib Jindal and Amar Ghosh. An optimized cnn sys-
tem to recognize handwritten characters in ancient docu-
ments in grantha script. arXiv preprint, 2021. 2
[33] Lei Kang, Pau Riba, Marçal Rusiñol, Alicia Fornés, and
Mauricio Villegas.
Ganwriting: Content-conditioned
generation of styled handwritten word images. In Pro-
ceedings of the IEEE/CVF Conference on Computer Vi-
sion and Pattern Recognition (CVPR), pages 11702–
11712, 2020. 2
[34] Lei Kang, Pau Riba, Marçal Rusiñol, Alicia Fornés,
and Mauricio Villegas. Pay attention to what you read:
Non-recurrent handwritten text-line recognition. Pattern
Recognition, 129:108766, 2022. 1
[35] Harshal Kausadikar, Tanvi Kale, Onkar Susladkar, and
Sparsh Mittal. Historic scripts to modern vision: A novel
dataset and a vlm framework for transliteration of modi
script to devanagari. arXiv preprint, 2025. 2
[36] Christopher Kermorvant and Jérôme Louradour. Hand-
written mail classification experiments with the rimes
database.
In International Conference on Frontiers in
Handwriting Recognition, ICFHR 2010, Kolkata, India,
16-18 November 2010, pages 241–246. IEEE Computer
Society, 2010. 2
[37] Benjamin Kiessling. Kraken ocr. https://github.
com/mittagessen/kraken, 2023.
Accessed:
2025-08-12. 6, 7
[38] Aurélie Lemaitre
Bertrand Coüasnon Killian Barrere,
Yann Soullard.
Training transformer architectures on
few annotated data: an application to historical handwrit-
ten text recognition. International Journal on Document
Analysis and Recognition, 2024. 6, 7
[39] Diederik P Kingma. Adam: A method for stochastic op-
timization. arXiv preprint arXiv:1412.6980, 2014. 7
[40] Anant Kumar, John Smith, and Rina Lee. A style-transfer
network for handwritten text generation. Pattern Recog-
nition Letters, 144:278–285, 2021. 2
[41] Philipp Köch, Gilary Vera Nuñez, Esteban Garces
Arias, Christian Heumann, Matthias Schöffel, Alexan-
der Häberlin, and Matthias Aßenmacher.
A tailored
handwritten-text-recognition system for medieval latin.
In arXiv preprint, 2023. 2
[42] Anh Le and Asanobu Kitamoto.
Training kindai ocr
with parallel textline images and self-attention feature
distance-based loss, 2025. 2
[43] Minghao Li, Tengchao Lv, Jingye Chen, Lei Cui, Yijuan
Lu, Dinei Florencio, Cha Zhang, Zhoujun Li, and Furu
Wei. Trocr: Transformer-based optical character recog-
nition with pre-trained models.
In Proceedings of the
AAAI Conference on Artificial Intelligence, 2023. 2, 6, 7
[44] Yuting Li, Dexiong Chen, Tinglong Tang, and Xi Shen.
Htr-vt: Handwritten text recognition with vision trans-
former. Pattern Recognition, 2025. Vision Transformer
adaptation for data-efficient handwritten text OCR. 6, 7
[45] Ligeia Lugli and Luis Quiñones. Mangalam corpus of
buddhist sanskrit literature. https://doi.org/10.
5281/zenodo.15739330, 2025.
Zenodo dataset,
CC-BY 4.0. 4
[46] Canjie Luo, Lianwen Jin, and Zenghui Sun.
Moran:
A multi-object rectified attention network for scene text
recognition. Pattern Recognition, 90:109–118, 2019. 2
[47] V. Margner and M. Pechwitz. Synthetic data for arabic
ocr system development. In Proceedings of Sixth Inter-
national Conference on Document Analysis and Recog-
nition, pages 1159–1163, 2001. 2
[48] C.R. Maurer, Rensheng Qi, and V. Raghavan.
A lin-
ear time algorithm for computing exact euclidean dis-
tance transforms of binary images in arbitrary dimen-
sions. IEEE Transactions on Pattern Analysis and Ma-
chine Intelligence, 25(2):265–270, 2003. 4
[49] Johannes Michael, R. Labahn, Tobias Grüning, and
Jochen Zöllner. Evaluating sequence-to-sequence mod-
els for handwritten text recognition. ICDAR, 2019. 1
[50] Monier Monier-Williams. A sanskrit-english dictionary,
1899. 4
[51] Marcin Namysl and Iuliu Konya. Efficient, lexicon-free
OCR using deep learning. In 2019 International Confer-
ence on Document Analysis and Recognition (ICDAR),
pages 295–301, 2019. 2
[52] The Augraphy Project.
Augraphy: an augmentation
pipeline for rendering synthetic paper printing, faxing,
scanning and copy machine processes. 6
[53] Joan Puigcerver. Are multidimensional recurrent layers
really necessary for handwritten text recognition?
In
14th IAPR International Conference on Document Anal-
ysis and Recognition (ICDAR), pages 67–72, 2017. 6
[54] pypdfium2 developers.
pypdfium2 python package.
https://pypi.org/project/pypdfium2/,
2025. Accessed 2025-08-14. 3
[55] Vinodh Rajana. Satisar sharada. https://github.
com/virtualvinodh/satisarsharada, 2021.
4
[56] Christian Reul, Uwe Springmann, Christoph Wick, and
Frank Puppe. Improving OCR accuracy on early printed
2020

---

### Page 11

books by combining pretraining, voting, and active learn-
ing. Journal of Language Technology and Computational
Linguistics, 33(1):3–24, 2018. 2
[57] Robin Rombach, Andreas Blattmann, Dominik Lorenz,
Patrick Esser, and Björn Ommer. High-resolution image
synthesis with latent diffusion models. In Proceedings
of the IEEE/CVF Conference on Computer Vision and
Pattern Recognition (CVPR), pages 10684–10695, 2022.
6
[58] Ahmed Cheikh Rouhou, Marwa Dhiaf, Yousri Kessen-
tini, and Sinda Ben Salem. Transformer-based approach
for joint handwriting and named entity recognition in his-
torical document. Pattern Recognition Letters, 155:128–
134, 2022. 1
[59] Mehreen Saeed, Adrian Chan, Anupam Mijar, Joseph
Moukarzel,
Gerges Habchi,
Carlos Younes,
Amin
Elias, Chau-Wai Wong, and Akram Khater.
Muharaf:
Manuscripts of handwritten arabic dataset for cursive text
recognition.
In The Thirty-eight Conference on Neu-
ral Information Processing Systems Datasets and Bench-
marks Track, 2024. 2
[60] Sanskrit Documents. Sanskrit documents. https://
sanskritdocuments.org/. Accessed 2025-08-11.
4
[61] Nicolas Serrano, Francisco Castro, and Alfons Juan. The
RODRIGO database.
In Proceedings of the Seventh
International Conference on Language Resources and
Evaluation (LREC’10), Valletta, Malta, 2010. European
Language Resources Association (ELRA). 2
[62] Baoguang
Shi,
Mingkun
Yang,
Xinggang
Wang,
Pengyuan Lyu, Cong Yao, and Xiang Bai. Aster: An at-
tentional scene text recognizer with flexible rectification.
In IEEE Transactions on Pattern Analysis and Machine
Intelligence, pages 2035–2048, 2018. 2
[63] Mohamed Ali Souibgui, Alicia Fornés, Yousri Kessen-
tini, and Beáta Megyesi. Few shots are all you need: A
progressive few shot learning approach for low resource
handwritten text recognition. Pattern Recognition Let-
ters, 160:43–49, 2022. 2
[64] Nitish Srivastava, Geoffrey Hinton, Alex Krizhevsky,
Ilya Sutskever, and Ruslan Salakhutdinov. Dropout: A
simple way to prevent neural networks from overfitting.
Journal of Machine Learning Research, 15(56):1929–
1958, 2014. 7
[65] Victor Storchan and Jocelyn Beauchesne.
Data aug-
mentation via adversarial networks for optical character
recognition. In 2019 International Conference on Doc-
ument Analysis and Recognition (ICDAR), pages 184–
189, 2019. 2
[66] Schneider Y. Generali-Lince M. Boillet M. Abadie B.
Kermorvant C. Tarride, S.
Improving automatic text
recognition with language models in the pylaia open-
source library. In 2024 International Conference on Doc-
ument Analysis and Recognition (ICDAR), pages 387–
404, 2024. 7
[67] Qwen Team. Qwen2.5-vl, 2025. 6, 7
[68] Dona Valy, Michel Verleysen, Sophea Chhun, and Jean-
Christophe Burie. A new khmer palm leaf manuscript
dataset for document analysis and recognition: Sleukrith
set. In Proceedings of the 4th International Workshop on
Historical Document Imaging and Processing, page 1–6,
New York, NY, USA, 2017. Association for Computing
Machinery. 2
[69] Dona Valy, M. Verleysen, S. Chhun, and Jean-Christophe
Burie. A new khmer palm leaf manuscript dataset for
document analysis and recognition: Sleukrith set. In In-
ternational Workshop on Historical Document Imaging
and Processing (HIP), 2018. 1, 2
[70] Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob
Uszkoreit, Llion Jones, Aidan N Gomez, Ł ukasz Kaiser,
and Illia Polosukhin. Attention is all you need. In Ad-
vances in Neural Information Processing Systems. Cur-
ran Associates, Inc., 2017. 2
[71] Ahmed Wasfy, Omer Nacar, Abdelakreem Elkhateb,
Mahmoud Reda, Omar Elshehy, Adel Ammar, and Wadii
Boulila. Qari-ocr: High-fidelity arabic text recognition
through multimodal large language model adaptation.
arXiv preprint, 2025. 2
[72] Maoyuan Ye, Jing Zhang, Juhua Liu, Chenyu Liu, Bao-
cai Yin, Cong Liu, Bo Du, and Dacheng Tao. Hi-sam:
Marrying segment anything model for hierarchical text
segmentation.
IEEE Transactions on Pattern Analysis
and Machine Intelligence, 47(03):1431–1447, 2025. 6
2021
