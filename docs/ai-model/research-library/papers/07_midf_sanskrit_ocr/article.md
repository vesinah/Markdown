# MIDF / eGangotri Sanskrit Manuscript OCR (3.71% CER Pipeline & Manuscript Paper)

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Drew Tada (Martian Engineering / MIDF) | Hugging Face (ก.ย. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://huggingface.co/tadad/midf-sanskrit-ocr](https://huggingface.co/tadad/midf-sanskrit-ocr)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [manuscript.pdf](manuscript.pdf)
> - **หมายเหตุการดึงข้อมูล:** รวบรวมจาก Hugging Face (`tadad/midf-sanskrit-ocr` + `midf-egangotri-sanskrit` + `paper/manuscript.tex`)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - จับคู่คลังสแกน MIDF `1,488` เล่มกับคำปริวรรต Muktabodha `27` ชุดด้วยเครื่องมือ Browser AI-Assisted Alignment ได้ GT คุณภาพสูง **2,879 หน้า / 31,215 บรรทัด**
>   - ไปป์ไลน์ **Kraken 7.1.1 BLLA + PP-OCRv6 small (`H=96, W=4096`)** เทรนด้วยงบเพียง ~USD 17 บน A100
>   - ทำ **Page-level CER ได้ `3.71%`** (`M00638` 3.45%–3.55%) **ชนะ Gemini 3.1 Pro Preview (`9.86% CER`)** และทิ้งห่างเอนจินเก่า 30–48% CER (ส่วน Qwen3.5 LoRA ถูกยกเลิกเพราะวนลูปและได้ 20.71% CER)

---
## Full Paper PDF Extraction (`manuscript.pdf`)

### Rendered Pages with Vector Diagrams

![Page 1 Rendered Figures](images/pdf_p01_rendered.png)

![Page 2 Rendered Figures](images/pdf_p02_rendered.png)

---

### Page 1

A Practical OCR Pipeline for Sanskrit Manuscripts
Drew Tada
Independent research note
September 2026
Abstract
We describe an open OCR pipeline for handwrit-
ten
Sanskrit
manuscripts
in
Devanagari
from
the
MIDF/eGangotri collection.
We converted existing
scholarly transcriptions into supervised data by review-
ing their page alignment and marking text-line geome-
try. The resulting corpus contains 2,879 pages, 31,215
lines, and 1.66 million non-whitespace characters. The
final system combines a fine-tuned Kraken baseline lay-
out analysis model, Kraken polygon construction, and a
fine-tuned PP-OCRv6 line recognizer. It reaches 3.71%
page-level character error rate (CER) across 229
held-out pages.
On a 220-page held-out panel from
manuscript M00638, CER is 3.55%.
1
Motivation
Digitized manuscripts remain diﬀicult to search or study
computationally when their contents exist only as page
images.
eGangotri and MIDF describe collections at
the scale of tens of thousands of digitized texts and
manuscripts, while the seed used here contains scholarly
diplomatic transcriptions for only a small subset [7, 10].
The practical goal is to use that transcribed subset as
supervision for machine transcription of the much larger
archive. Accurate OCR makes old material searchable,
permits corpus analysis, and reduces the amount of line-
by-line work required from readers of Sanskrit.
Historical Devanagari differs sharply from modern
print.
Individual hands vary, scans contain damaged
paper and colored ink, and pages may include margina-
lia, diagrams, curved writing, or editorial furniture. Pre-
vious work has therefore separated historical document
layout from text recognition and has emphasized the
scarcity of transcribed manuscript data [1, 9]. Our tar-
get is the manuscript’s main body text represented by
the scholarly transcription. Folio labels, running sigla,
marginal notes, diagrams, cancellations, and unresolved
damage are excluded or retained as metadata.
2
Corpus construction
The source material consists of eGangotri manuscript
scans paired with Muktabodha transcriptions prepared
under scholarly direction [10]. Those transcriptions gen-
erally preserved the correct character sequence, but they
did not initially provide reliable page and line supervi-
sion. Common defects included text assigned to an adja-
cent scan, two written lines joined as one, page furniture
mixed into body text, blank pages paired with text, and
damaged or diagrammatic material requiring separate
treatment.
We used automatic matching and a browser editor to
propose page boundaries and line geometry. Human re-
view accepted correct proposals, moved displaced text,
removed non-body material without discarding its meta-
data, and withheld ambiguous pages. The released cor-
pus has 2,879 pages from 24 manuscripts: 1,916 training
pages with 18,990 lines, 734 validation pages with 9,514
lines, and 229 test pages with 2,711 lines. The splits con-
tain 1.12M, 342K, and 194K non-whitespace characters,
respectively.
The test set contains 220 held-out pages from M00638
plus nine held-out pages from two other manuscripts rep-
resented in training. M00638 is absent from recognition
training, while the nine-page panel tests new pages in
familiar styles. No test image occurs in the v1.1 continu-
ation or checkpoint selection; however, the layout model
inherits earlier weights trained with some M00638 exam-
ples, so the first panel is not fully manuscript-unseen for
segmentation.
PAGE XML stores reviewed quadratic
Bézier toplines, derived polygons, and Unicode text.
3
Systems considered
We screened fifteen general VLMs and advanced the
strongest candidates to larger evaluations. The initial
four-page screen contained three manuscript pages and
one blank control; its NES values are averaged over the
three text pages. Table 1 summarizes the main systems
tested directly on this corpus. Panels differ because the
experiments were conducted while the dataset was being
built, so only rows sharing a panel are head-to-head com-
parisons. Gemini was the strongest general VLM, but re-
mained proprietary, comparatively expensive at archive
scale, and imperfect on damaged or unusual pages [3].
The best Claude model reached only .7866 NES in the
screen, while GPT-6 Astra reached .6731; smaller GPT
variants were substantially worse. Qwen3-VL-235B also
remained far behind Gemini when both advanced to the
255-page manuscript-disjoint comparison [8].
Fine-tuning
Qwen3.5-0.8B
with
LoRA,
higher-
resolution pages, checkpoint selection, and decoding
1

---

### Page 2

Table 1: Systems tested on this corpus. Four-page-screen
NES averages three manuscript pages; the fourth page was
a blank control.
System
Panel
NES ↑
CER ↓
Gemini 3.1 Pro Preview
4-page screen
.9025
–
Claude Fable 5.1
4-page screen
.7866
–
Claude Opus 5
4-page screen
.7466
–
Claude Sonnet 5
4-page screen
.7228
–
GPT-6 Astra
4-page screen
.6731
–
GPT-5.6 Sol
4-page screen
.4010
–
GPT-5.6 Luna
4-page screen
.3035
–
Gemini 3.1 Pro Preview
255 pages
.8829
–
Qwen3-VL-235B
255 pages
.6306
–
Gemini 3.1 Pro Preview
9 pages
–
10.49%
Fine-tuned Qwen3.5-0.8B
9 pages
–
20.71%
Indic parser
12 pages
–
51.94%
EasyOCR
12 pages
–
78.25%
FLAME
12 pages
–
79.01%
EnclaveScribe
12 pages
–
86.97%
Medusa control
12 pages
–
102.80%
Sanskrit TrOCR
12 pages
–
120.29%
sweeps did not close the gap: it reached 20.71% CER
against Gemini’s 10.49% on the same nine pages and re-
peatedly entered output loops. A 2B sanity run showed
the same failure mode, so we abandoned the end-to-end
VLM architecture.
In short,
neither frontier-scale
general VLMs nor off-the-shelf specialist OCR supplied
an accurate, economical solution for these scans.
None of the generic OCR systems merited a larger
run: even the best produced 51.94% CER (Table 1).
Published results also expose the domain gap. AnciDev
reports 30.06% CER for its best historical Devanagari
baseline, while Dwivedi et al. report 3.71% on printed
classical Indic documents [2, 9].
Neither is a head-to-
head result, but clean printed benchmarks do not repro-
duce the layout, damage, and hand variation of historical
pages.
For layout, we tested heuristics, earlier Kraken seg-
menters, and Orli [5]. Orli produced runaway and extra-
neous lines on our scans. Fine-tuned Kraken BLLA was
more stable and connected directly to the recognition
stack.
4
Final pipeline
The final pipeline follows Kraken’s separation of layout
analysis and line recognition [4]. A fine-tuned Kraken
7.1.1 BLLA model predicts one ordered topline for each
body-text line.
Kraken’s scaled polygonizer expands
each topline around connected ink on a page normal-
ized to 1,000 pixels high, then maps the polygon to the
source image. The polygon crop retains the full source
resolution. Benjamin Kiessling’s small PP-OCRv6 CTC
recognizer reads each crop, and the system concatenates
predictions in BLLA order [6].
The layout model trained on 1,916 pages at learning
rate 5×10−5 with augmentation, plateau reduction, and
early stopping; epoch 4 was selected. Line F1 is 0.983
on validation and 0.970 on the M00638 panel. The rec-
Table 2: End-to-end OCR with automatic layout and
polygons.
Panel
Pages
Chars. CER ↓
Held-out M00638 pages
220
187,850 3.55%
Familiar styles: M00626/64
9
6,061
8.88%
All held-out pages
229 193,911 3.71%
ognizer trained on 18,990 lines with 96-pixel normalized
height, maximum width 4,096, batch size 8, learning rate
10−4, 200 warmup steps, and a cosine schedule; epoch
8 was selected.
Approximate A100 training cost was
$10.16 for layout and $6.62 for recognition.
5
Evaluation and results
We normalize reference and hypothesis strings to Uni-
code NFC and remove whitespace.
Page CER is the
sum of Levenshtein insertions, deletions, and substitu-
tions divided by reference characters. We micro-average
edits across pages. Page-level scoring is primary because
an unnecessary line split can leave the final character se-
quence unchanged even when line pairing is wrong.
The system makes 7,201 edits in 193,911 reference
characters, or 3.71% CER and 96.29% character accu-
racy (Table 2). Median page CER is 3.42%.
Most archive pages lack reference transcriptions, so
the released inference code also assigns a reference-free
review priority. The score combines PP-OCRv6 charac-
ter confidence with observable failures: missing or empty
lines, tiny line fragments, thin or failed polygons, sparse
output, unexpected characters, repetition, and visible
ink on pages with no detected lines. On a targeted nine-
page smoke panel, both pages below 1.4% CER received
high confidence, all four pages above 10% CER received
at least medium review priority, and the two pages above
36% CER received high priority. This diagnostic ranks
pages for inspection; it is not a calibrated probability
of correctness. Archive use should therefore include ran-
dom audits of high-confidence pages.
5.1
Where the errors remain
Substitutions account for 51.9% of edits, deletions 26.0%,
and insertions 22.1%.
Devanagari letters account for
64.0% of the edit alignment and vowel signs or diacritics
for 28.4%. Three visual confusions dominate the M00638
panel: scholarly ba (ब) read as va (व; 715 cases), ya (य)
as pa (प; 478), and pa (प) as ya (य; 294). Together they
represent 20.6% of every edit and 39.8% of substitutions.
This concentration points to manuscript-specific recogni-
tion, not a uniform inability to read Devanagari.
Layout still matters at the tail. Pages with the cor-
rect detected line count score 3.37% CER; pages with a
mismatch score 4.30% and contribute 43.0% of all edits.
The worst page, M00664-p0017, contains 20 detected
2

---

### Page 3

fragments for a nine-line reference and reaches 38.04%
CER. By contrast, an M00638 page with all 12 lines
detected correctly still reaches 13.08% CER, showing a
recognition failure rather than a line-recall failure.
6
Conclusion
The staged pipeline substantially outperforms every
generic OCR system tested and the earlier Qwen route.
Its 3.55% CER on held-out M00638 pages shows that the
recognizer transfers to a manuscript excluded from its
training data. The published data, PAGE XML, model
checkpoints, and page-level predictions make each stage
inspectable and reproducible.
References
[1] K. Chincholikar, K. Gopalan, M. Hasabnis, et al. Im-
pact of iterative fine-tuning on transcription accuracy
in complex historical sanskrit manuscripts, 2026. URL
https://arxiv.org/abs/2608.18696.
[2] A. Dwivedi, R. Saluja, and R. K. Sarvadevabhatla. An
ocr for classical indic documents containing arbitrarily
long words. In Proceedings of the IEEE/CVF Conference
on Computer Vision and Pattern Recognition Workshops,
2020. doi: 10.1109/CVPRW50498.2020.00288.
[3] Google DeepMind. Gemini models, 2026. URL https:
//ai.google.dev/gemini-api/docs/models.
[4] B. Kiessling. The kraken ocr system, 2025. URL https:
//kraken.re.
[5] B. Kiessling. End-to-end text line detection and order-
ing, 2026. URL https://arxiv.org/abs/2606.04166.
[6] B. Kiessling. PP-OCRv6 (small) multilingual handwrit-
ten and printed text recognition model, 2026.
URL
https://doi.org/10.5281/zenodo.21788405.
[7] Muktabodha Indological Research Institute. Midf sm-
riti manuscript catalog.
https://smriti.midf.org.in/
manuscripts, 2026. Accessed 15 September 2026.
[8] Qwen Team. Qwen vision-language models, 2026. URL
https://github.com/QwenLM/Qwen3-VL.
[9] V. Sharma, R. Verma, and R. Saluja.
AnciDev:
A
dataset for high-accuracy handwritten text recognition
of ancient devanagari manuscripts.
In Proceedings of
the 1st Workshop on Benchmarks, Harmonization, An-
notation, and Standardization for Human-Centric AI in
Indian Languages, pages 91–101. Association for Com-
putational Linguistics, 2025.
doi:
10.18653/v1/2025.
bhasha-1.8.
[10] D. Tada.
MIDF/eGangotri Sanskrit Manuscripts: re-
viewed alignments and line annotations, version 1.1.
Hugging Face dataset, 2026. URL https://huggingface.
co/datasets/tadad/midf-egangotri-sanskrit.
3

---

## Model Card (`tadad/midf-sanskrit-ocr`)

---
library_name: kraken
language:
- sa
pipeline_tag: image-to-text
datasets:
- tadad/midf-egangotri-sanskrit
tags:
- ocr
- handwritten-text-recognition
- devanagari
- sanskrit
- ppocrv6
---

# MIDF Sanskrit OCR v1.2

The default pipeline combines a **Kraken BLLA v1.2 topline segmenter**, Kraken
polygon tracing, and a **PP-OCRv6 v1.0 Sanskrit line recognizer**. Both models
train on 1,916 reviewed pages and 18,990 lines from dataset v1.1. BLLA v1.2 adds
slant and curvature training and runs with tuned inference settings; it detects
the exact line count on 228 of 229 test pages, up from 142 with v1.0. On the
220-page M00638 test panel, the complete pipeline reaches **3.45% CER** against
3.66% for v1.0 in the same evaluation run. These pages were held out from
training; however, the segmenter inherits older weights that had seen M00638
examples, so this is not a fully manuscript-unseen pipeline result.

## Paper

The three-page research note, [From Scholarly Transcriptions to 3.71% CER](paper/manuscript.pdf),
documents the corpus construction, systems screened, final pipeline, and error
analysis. Its [LaTeX source](paper/manuscript.tex) and
[bibliography](paper/references.bib) are included for revision and reuse.

## Use

With Python 3.12 and [uv](https://docs.astral.sh/uv/):

```sh
uvx --from huggingface-hub hf download tadad/midf-sanskrit-ocr --revision main --local-dir sanskrit-ocr
uv run sanskrit-ocr/ocr.py page.jpg -o page.txt --json-output page.json
```

The command runs locally on CPU by default. `--device cuda` or `--device mps`
selects a supported accelerator. JSON includes detected boundaries, toplines,
reading order, recognized text, compact line-confidence summaries, and a
reference-free review-risk assessment. The runner applies EXIF orientation and
passes the full image to both models. BLLA runs at a 1,200-pixel input height
and drops toplines shorter than 20% of the page's median topline, which removes
single marginal characters and stray fragments (`segmentation` in
`pipeline.json`; the JSON output reports how many were dropped). Kraken
normalizes the page to 1,000 pixels high for polygon tracing (`scale=[1000, 0]`, `topline=true`) and returns polygons
in original-image coordinates. PP-OCRv6 receives crops from the full-resolution
page and normalizes them to its saved 96-pixel input height.

### Reference-free review triage

JSON output includes `review.risk_score` (0–100), `quality_confidence`, the
inverse `review_priority`, and human-readable reasons. The score combines
PP-OCRv6 character confidence with observable failure signals such as tiny
line fragments, unusually thin polygons, polygonization failures, sparse or
unexpected output, repetition, and text-bearing pages on which no lines were
found. Each line also includes a compact confidence summary.

This is a review-ranking heuristic, not a probability that the text is
correct. In a targeted nine-page smoke panel, both pages below 1.4% known CER
were high-confidence, the two catastrophic pages above 36% CER were
high-priority, and every sampled page above 10% CER was at least
medium-priority. See [`evaluation/review-risk-sample.json`](evaluation/review-risk-sample.json).

For archive-scale inference, sort pages by `review_priority` and `risk_score`,
send the highest-risk pages to human review first, and audit a random sample of
high-confidence pages for false negatives. Preserve the component signals and
reasons so corrected pages can support later threshold calibration without
repeating OCR.

To evaluate the pipeline on the dataset's nine-page legacy evaluation panel:

```sh
uv run sanskrit-ocr/evaluation/evaluate.py \
  /path/to/midf-egangotri-sanskrit/data/segmentation/evaluation/v0.1 \
  --output pipeline-evaluation
```

## Complete pipeline evaluation

Page CER compares concatenated page text after NFC normalization and removal of
Unicode whitespace, pooled over all reference characters. v1.0 and v1.2 below
come from the same evaluation run on the 229-page test split:

| Held-out panel | Pages | v1.0 CER | v1.2 CER ↓ | v1.2 exact line count |
|---|---:|---:|---:|---:|
| M00638 test panel | 220 | 3.66% | **3.45%** | 220 of 220 |
| M00626/M00664 adaptation | 9 | 8.98% | 9.49% | 8 of 9 |
| Combined test set | 229 | 3.83% | **3.64%** | 228 of 229 |

The adaptation panel is nine pages, so its change is within page-to-page noise
but is reported as measured. Segmentation gains are largest on pages that v1.0
fragmented badly, most of which have no reference transcription; see the
[segmentation notes](segmentation/README.md).

The published v1.0 evaluation, from an earlier run of the same references,
recorded:

| Held-out panel | Pages | CER ↓ | Character accuracy ↑ |
|---|---:|---:|---:|
| M00638 test panel | 220 | **3.55%** | **96.45%** |
| M00626/M00664 adaptation | 9 | **8.88%** | **91.12%** |
| Combined test set | 229 | **3.71%** | **96.29%** |

The M00638 panel contains a single manuscript style and does not establish
unrestricted Sanskrit manuscript OCR performance.

On those same 220 pages, Gemini 3.1 Pro scores **9.86% CER** with the same
references and normalization. The v1.0 pipeline has **64% fewer character
errors** on this panel. The segmenter's M00638 training exposure
still limits the interpretation of this comparison. See the
[matched-page Gemini evaluation](evaluation/gemini-m00638/README.md) for
predictions, settings, and cost.

[Aggregate evaluation metrics](evaluation/README.md) provide the evaluation
record.

## Recognition evaluation

These scores evaluate the recognizer on reviewed line geometry. They are
diagnostic line-crop metrics, not complete-pipeline page CER.

| Panel | Previous CER | PP-OCRv6 v1.0 CER |
|---|---:|---:|
| 9,514 validation lines | 10.28% | **6.53%** |
| 2,620 recognizer-unseen M00638 lines | 29.70% | **18.27%** |
| 91 M00626/M00664 adaptation lines | 19.21% | **7.36%** |

Line-level evaluation penalizes text assigned to an adjacent crop. Complete
page evaluation concatenates the lines and measures the OCR output users
receive. [Recognition details](recognition/README.md) describe the
checkpoint and metrics.

## Training and selection

- BLLA v1.2 continues from v1.0 with learning rate `5e-5`, a slant/curve
  augmenter (rotation up to 6 degrees, row-bending warps), a 12-pixel topline
  target, and slanted or curved training pages counted twice. A 60-page
  validation panel selects epoch 4 in one-based numbering; the run stops at its
  3.5-hour training limit after six epochs. BLLA v1.0 continued from v0.3 in the
  same way without the slant/curve changes.
- PP-OCRv6 v1.0 continues from the strongest pre-v1.1 checkpoint with learning
  rate `1e-4`, a cosine schedule, 200 warmup steps, batch size 8, augmentation,
  NFC targets, and no bidi reordering. The 9,514-line validation set selects
  epoch 8 in one-based numbering. The job evaluates the selected checkpoint
  after its 2.5-hour training budget.
- Both jobs use Kraken 7.1.1 and dataset revision `fa66bc54`. M00624, M00628,
  and M00668 supply validation. M00638 supplies the main test panel, while exact
  M00626 and M00664 test pages remain outside v1.1 training. The recognizer is
  manuscript-unseen on M00638 because its clean v0.9 parent began from the
  original PP-OCRv6 pretrain and excluded M00638. The segmenter resumes v0.3,
  whose earlier training included M00638 examples.

[Segmentation provenance](segmentation/training.json) and
[recognition provenance](recognition/training.json) record the full
settings, checksums, jobs, and raw logs.

## Limitations

The complete pipeline detects the exact reference line count on 228 of 229 test
pages, but the test panel is dominated by one clean manuscript. On corpus
collections outside the training manuscripts, BLLA v1.2 still fragments some
pages: very large script, dense folios with interlinear insertions, curled
page edges, ruled frames and decoration, and tables. Margins, crossed-out
writing, diagrams, water damage, and dense layouts require review. Body-text
transcriptions do not consistently represent every visible mark.

The main evaluation covers M00638, but the complete pipeline is not fully
manuscript-unseen because of the segmenter's inherited training history.
Additional clean manuscript-held-out panels are required to estimate performance
across other scripts, hands, inks, and layouts.

## Repository layout

`ocr.py` runs the released pipeline using the weights declared in
`pipeline.json`. [Segmentation](segmentation/README.md) and
[recognition](recognition/README.md) contain the current model weights,
provenance, and component metrics. [Training](training/README.md) contains the
final training runner, and [evaluation](evaluation/README.md) contains the
end-to-end evaluation runner and aggregate metrics. Historical checkpoints
remain available through Git history and release tags.

## Attribution and terms

The PP-OCRv6 base weights are by Benjamin Kiessling / Inria and released under
Apache-2.0; see [upstream attribution](https://zenodo.org/records/21788405) and
the [included license](recognition/LICENSE-APACHE-2.0.txt). This
fine-tune modifies those weights for Sanskrit recognition. Kraken supplies
segmentation, recognition, and training software under its upstream terms.
MIDF/eGangotri images and scholarly transcriptions retain the provenance and
usage terms in the [dataset card](https://huggingface.co/datasets/tadad/midf-egangotri-sanskrit),
which lists its license as `other`. This release grants no additional source-data
rights and is not an official MIDF, Inria, PaddlePaddle, Google, or Qwen release.


---

## Evaluation Report (`evaluation/gemini-m00638/README.md`)

# Gemini 3.1 Pro comparison on M00638

Gemini 3.1 Pro produces 18,521 character edits on the 220-page M00638 test
panel, or 9.86% character error rate (CER). The released BLLA, Kraken, and
PP-OCRv6 pipeline produces 6,663 edits, or 3.55% CER, on the same pages. The
pipeline reduces character edits by 64% on this panel.

| System | Pages | Character edits | CER |
|---|---:|---:|---:|
| Gemini 3.1 Pro | 220 | 18,521 | 9.86% |
| Released pipeline v1.0 | 220 | 6,663 | 3.55% |

The panel is `data/segmentation/v1.1/test-unseen.txt` in
`tadad/midf-egangotri-sanskrit` at local revision
`b0616195e22042918603ae1e63db2340fc65936e`. Gemini received each full-page
JPEG at its dataset resolution (2,200 pixels on the long edge), with
[`prompt.txt`](prompt.txt), through OpenRouter's `google-ai-studio` provider.
The model identifier was `google/gemini-3.1-pro-preview`; settings were
temperature 0, low reasoning effort, and 4,096 maximum output tokens. All 220
requests ended with `stop`, and OpenRouter reported $1.57 in total API charges.

CER sums the Levenshtein distance for each page and divides by 187,850
reference characters. Both systems use the same scholarly page references,
Unicode NFC normalization, and removal of Unicode whitespace. The
[`per-page.jsonl`](per-page.jsonl) file contains Gemini predictions, page edit
distances, image hashes, and API charges; it omits duplicate scholarly reference
text. [`metrics.json`](metrics.json) records the aggregate and request settings.

This is a matched-page result, not a general Sanskrit OCR ranking. The
released recognizer had no M00638 training examples, but the segmenter inherits
earlier weights trained with M00638 examples. The complete pipeline is therefore
not fully manuscript-unseen on this panel. The panel also represents one
manuscript style, and imperfect references can affect either score.


---

## Dataset Card (`tadad/midf-egangotri-sanskrit`)

---
license: other
language:
  - sa
task_categories:
  - image-to-text
tags:
  - sanskrit
  - ocr
  - htr
  - manuscripts
  - devanagari
  - sharada
pretty_name: MIDF/eGangotri Sanskrit Manuscripts
size_categories:
  - 100K<n<1M
configs:
  - config_name: smriti_raw
    data_files:
      - split: train
        path: metadata/smriti_manuscripts.parquet
  - config_name: smriti_devanagari_unique
    data_files:
      - split: train
        path: metadata/smriti_devanagari_unique.parquet
  - config_name: smriti_ocr_worklist
    data_files:
      - split: train
        path: metadata/smriti_ocr_worklist.parquet
  - config_name: transcribed_seed
    data_files:
      - split: train
        path: metadata/manuscripts.parquet
  - config_name: seed_links
    data_files:
      - split: train
        path: metadata/smriti_seed_links.parquet
  - config_name: pages_alignment_reviewed
    data_files:
      - split: train
        path: data/reviewed_pages/v0.5/pages/train-*.parquet
      - split: validation
        path: data/reviewed_pages/v0.5/pages/validation-*.parquet
      - split: test
        path: data/reviewed_pages/v0.5/pages/test-*.parquet
  - config_name: pages_confirmed_blank
    data_files:
      - split: train
        path: data/reviewed_pages/v0.5/blanks/train-*.parquet
      - split: validation
        path: data/reviewed_pages/v0.5/blanks/validation-*.parquet
      - split: test
        path: data/reviewed_pages/v0.5/blanks/test-*.parquet
  - config_name: smriti_ocr
    data_files:
      - split: corpus
        path: data/smriti/ocr/v1/pages/corpus-*.parquet
---

# MIDF/eGangotri Sanskrit Manuscripts

## Full-corpus OCR

[Smriti OCR v1](data/smriti/ocr/v1/README.md) contains machine-generated
transcriptions for **182,417 pages across 1,488 canonical Devanagari manuscripts**.
Load the `smriti_ocr` configuration for page text, manuscript titles, source
references, model provenance and review flags. Each manuscript also has TXT and
JSONL downloads, including line geometry and recognition confidence in JSONL.

The OCR release recovers 15 additional pages from repaired source PDFs beyond
the 182,402-page retained source inventory. Its [source manifest](data/smriti/ocr/v1/manuscripts.json)
records both counts and the exact sources used. These predictions have not
received character-by-character scholarly review. Reviewed transcription and
segmentation configurations retain their published data and splits.

On 4 October 2026, five visually confirmed non-Devanagari volumes (two Telugu and three Sharada; 392 page records) were removed from the OCR release, canonical Devanagari inventory and historical OCR worklist. The [script exclusion manifest](metadata/smriti_script_exclusions.json) records IDs, aliases, source checksums and sampled evidence pages. Raw scans remain in `smriti_raw`; the original OCR outputs remain available at revision `52953c530ed93ed8057d057e0f49a4d557bcacd5`. Remaining catalogue labels have not all been visually verified.

On 11 October 2026, 16 duplicate volumes (5,639 OCR page records) were merged into the records they duplicate. Each had been a truncated catalog upload whose verified complete original is byte-identical to a PDF already held under another catalog ID, so the same scan had been OCR'd twice. The [source-repair duplicate manifest](metadata/smriti_source_repair_duplicates.json) lists both IDs, checksums and the removed exports; the merged IDs remain as aliases, and their OCR outputs remain available at revision `1d52b30f6519a6c14313d9ff52c70894f61d1b6e`.

## Approved scan corrections

The [scan-correction manifest](metadata/smriti_scan_corrections.json) records approved scan derivatives for future OCR. The [corrected MS_1056 PDF](data/smriti/corrected_scans/orientation-v1/MS_1056.pdf) preserves all 70 pages and rotates only page 44 by 90 degrees clockwise. Raw catalog scans remain unchanged. The published OCR for page 44 has not yet been rerun and still refers to the original orientation.

## Reviewed line-segmentation annotations

[Segmentation v1.1](data/segmentation/v1.1/README.md) contains 2,879 reviewed
pages with images, curved PAGE XML baselines, and editable geometry. Its 1,916
training pages contain 18,990 lines. A 60-page panel supports checkpoint
selection, while 734 pages from three unseen manuscripts support broader
validation. The test data contains 220 pages from the unseen M00638 manuscript
and nine fixed adaptation pages from the training-style M00626 and M00664
manuscripts. The exact test pages do not occur in training. Line polygons are
generated from each curve and its source crop height, so they are not manually
traced character contours. The unresolved `M00635-p0109` page is excluded.
Model weights and experiments live separately in
[midf-sanskrit-ocr](https://huggingface.co/tadad/midf-sanskrit-ocr). This addition
does not change the existing page-transcription dataset configurations.

[Reviewed recognition comparison](data/segmentation/evaluation/v0.1/README.md)
contains nine user-reviewed pages with line geometry and corrected references.
This development evaluation set is separate from training and must not be added
to training manifests.

[Review curation snapshot v0.1](releases/review-curation-v0.1/README.md) preserves
page-alignment edits and notes, including unresolved pages, without changing the
published training splits or targets.

This dataset mirrors all 2,107 manuscript records and PDFs exposed by the [MIDF Smriti catalog](https://smriti.midf.org.in/manuscripts). It also preserves 27 diplomatic transcriptions from the Muktabodha Indological Research Institute and page-level alignments for the portion of that seed that passed review.

Smriti is the bounded catalog represented here. eGangotri is a larger digitization initiative whose scans span several collections. Expanding the inventory to the wider eGangotri archive is a future phase.

## Contents

| Configuration | Contents | Status |
| --- | --- | --- |
| `smriti_raw` | Metadata and paths for 2,107 Smriti PDFs | Complete catalog snapshot; no OCR labels |
| `smriti_devanagari_unique` | 1,488 canonical PDFs containing 182,402 pages | Byte-identical duplicates, including verified source repairs, collapsed; duplicate catalog IDs retained as aliases |
| `smriti_ocr_worklist` | 180,104 canonical PDF pages | Historical pre-OCR worklist after removing 2,298 pages already covered by the reviewed release |
| `smriti_ocr` | Machine-generated transcriptions for 182,417 pages across 1,488 manuscripts | Complete OCR coverage; includes source repairs, provenance and review flags |
| `transcribed_seed` | 27 Muktabodha transcription records and 26 source scans | Source material for alignment |
| `pages_alignment_reviewed` | 2,879 page images with Devanagari text | Scholarly transcriptions with human or model-assisted alignment review and body-only OCR targets |
| `pages_confirmed_blank` | 144 pages with no assigned target text | Reviewed as blank relative to the diplomatic transcription |

The repository keeps published data and its durable provenance together:

- `data/` contains raw source material, released page datasets, and documented derivatives.
- `metadata/` contains catalogs, summaries, exclusions, and checksums.
- `docs/` contains provenance and release documentation.
- `releases/` contains frozen review snapshots, correction manifests, audit decisions, and benchmark summaries.
- `scripts/` contains release validators and selected import/release tools; see
  [their prerequisites and write behavior](scripts/README.md).
- `reviews/` preserves editable curation records, including unresolved pages;
  frozen training targets remain in `data/reviewed_pages/`.

The raw Smriti snapshot contains 269,542 catalog page instances. Content-MD5
deduplication reduces this to 191,678 unique page images. The OCR worklist keeps
the 182,402 pages belonging to PDFs with a Devanagari catalog label, after merging
catalog records whose repaired sources are byte-identical, then omits
2,298 pages already represented by the reviewed scholarly release. Telugu and
missing-script records remain available in `smriti_raw`; PDFs without any
Devanagari-labeled alias are filtered from the derived OCR configurations. See
the [worklist documentation](docs/smriti-ocr-worklist-v0.1.md)
for selection rules and limitations.

The page data uses manuscript-disjoint splits: 2,372 training pages, 240 validation pages, and 267 test pages. The `pages-reviewed-v0.5` checkpoint removes exact running sigla from 648 OCR body targets and holds two ambiguous pages for review. Images and split assignments remain unchanged. Earlier revisions remain available for reproducibility.

## Quality and provenance

Muktabodha staff produced the diplomatic transcriptions under scholarly direction. Automated alignment and anomaly checks paired sections of those transcriptions with scan pages and flagged questionable records. Human review then placed each candidate into one of three groups:

- Pages whose text already matched the scan were accepted without changing the transcription.
- Clear page-boundary errors were corrected by assigning the existing transcription block to the proper scan page.
- Pages and manuscripts that required broader reconstruction were left out. This includes unresolved page shifts, damaged or illegible text, uncertainty markers, marginal or interlinear writing, diagrams, and editorial material whose relationship to the image was unclear.

The human-reviewed checkpoint contributes 2,480 retained text pages. Version v0.3 adds 294 pages from four manuscripts using Gemini-assisted alignment, automated ambiguity/quality checks, and agent visual spot-checks. That pass preserves source transcription characters and uses Gemini's readings as alignment evidence. Its additions comprise 192 from mṛgendravṛtti, 65 from parāmbārcanacandrikā, 35 from vāñchākalpalatā, and 2 from bagalāmukhīpañcāṅgam. The final mṛgendravṛtti pass examines 171 candidate pages, accepts 161, and holds 10 for marginal/interlinear writing, cancellations, or stains.

Version v0.4 recovers another 107 text pages and confirms 8 blanks. It fixes page boundaries and permits local repairs near explicit uncertainty or artifact markers: 78 repairs across 69 accepted pages. Candidate selection and image-to-text checking use separate calls to the same Gemini 3.1 Pro model, with agent visual spot-checks and manual overrides. This is model-assisted review, not independent scholarly character verification. The [recovery audit](releases/reviewed-pages-v0.4/recovery-audit.md) and its decision files preserve the release evidence.

The v0.4 recovery produced 2,881 text pages for training and evaluation. Exclusion means that the image-to-text pairing still needs work; it does not establish that the underlying scholarly transcription is wrong. Its exclusion manifest records 324 pages marked `needs_work` and 131 duplicate-scan pages. Corrections to excluded pages remain in the frozen snapshot but are not training targets. One [diagram-masked derived example](data/derived_regions/v0.4/manifest.json) is published separately; its full page remains excluded, and it is not counted in either page configuration.

Version v0.5 contains 2,879 text pages and 144 confirmed blanks. Its body-only
policy excludes 648 running sigla from OCR targets. This makes the target
sequence correspond to the main text block, but it does not train a model to
read marginal labels. The [v0.5 correction manifest](releases/reviewed-pages-v0.5/corrections.json)
retains the exact strings and page associations so a later region-aware release
can restore them as page furniture.

The `review_method` column distinguishes `human_alignment_review`, `model_assisted_alignment_review`, and `model_assisted_text_repair_and_alignment_review`. Model-assisted rows use `reviewer_count=0` to avoid implying an independent human review of every image. Their per-page notes and evidence record how they were accepted. Similarity scores are diagnostic measures, not calibrated probabilities of correctness; model-assisted review can miss small corrections or marginal notes. The 115 new rows leave `candidate_folio_labels` empty because baseline labels do not reliably follow moved text blocks; original labels remain in the audit snapshots. PDF page numbers identify the images.

Gemini and Qwen later identified the `M00640-p0059`/`M00640-p0060` reversal independently, and manual review confirmed the correction released in v0.2.

The manuscript-disjoint validation and test splits are ready for model comparisons. Their scores measure agreement with the released scholarly transcriptions. A separate character-verification project is optional audit work, not a prerequisite for training or evaluation.

The [reviewed-page documentation](docs/reviewed-pages-v0.5.md), [v0.4 review snapshot](releases/reviewed-pages-v0.4/folio_alignment_review_snapshot.json), and [v0.5 exclusion manifest](metadata/reviewed_pages_v0.5_exclusions.parquet) preserve the decisions behind the release.

The [v0.5 release notes](docs/reviewed-pages-v0.5.md), [correction manifest](releases/reviewed-pages-v0.5/corrections.json), and [exclusion manifest](metadata/reviewed_pages_v0.5_exclusions.parquet) describe the body-only derivative.

## Model findings

Gemini 3.1 Pro Preview with low reasoning was the strongest tested zero-shot configuration, scoring 0.8829 normalized edit similarity on the manuscript-held-out test set. Gemini 3.8 Flash scored 0.7826 after bounded retries and had more incomplete requests. Qwen3-VL 235B Instruct, the strongest tested open model, scored 0.6306 without fine-tuning. Normalized edit similarity is one minus the character-level Levenshtein distance divided by the longer text length; higher is better.

These results support two paths for improving the corpus:

1. Use Gemini Pro to create draft transcriptions for the Smriti PDFs, retain model provenance, and review the output before treating it as verified text.
2. Fine-tune a Qwen-derived vision model on the reviewed training pages and compare it on the reviewed manuscript-held-out validation and test splits. [CHURRO](https://aclanthology.org/2025.emnlp-main.1763/) provides precedent for a Qwen-derived historical OCR model outperforming Gemini 2.5 Pro on its multilingual benchmark, but that result does not establish performance on these Sanskrit manuscripts.

See the [VLM baseline report](releases/vlm-baseline-v0.1/REPORT.md) and [Flash retest report](releases/vlm-baseline-v0.1/FLASH_RETEST_REPORT.md) for the prompt, model controls, failures, costs, and aggregate and per-manuscript results. Raw request and response logs are not part of this dataset repository.

## Roadmap

- Fine-tune an open vision model on `pages_alignment_reviewed` and report results on its manuscript-held-out validation and test splits.
- Review the full-corpus `smriti_ocr` predictions and improve recognition on difficult pages.
- Review and publish additional page and line transcriptions with explicit provenance.
- Reconcile Smriti with the wider eGangotri collections and expand the inventory beyond the 2,107 Smriti records.

## Usage

```python
from datasets import load_dataset

ocr_pages = load_dataset(
    "tadad/midf-egangotri-sanskrit",
    "smriti_ocr",
    split="corpus",
    streaming=True,
)

pages = load_dataset(
    "tadad/midf-egangotri-sanskrit",
    "pages_alignment_reviewed",
    revision="pages-reviewed-v0.5",
)

pending = load_dataset(
    "tadad/midf-egangotri-sanskrit",
    "smriti_ocr_worklist",
)
```

## Documentation

- [Raw transcription-seed provenance](docs/raw-data-provenance.md)
- [Smriti catalog provenance](docs/smriti-raw-provenance.md)
- [Smriti OCR worklist v0.1](docs/smriti-ocr-worklist-v0.1.md)
- [Reviewed pages v0.5](docs/reviewed-pages-v0.5.md)
- [Reviewed pages v0.4](docs/reviewed-pages-v0.4.md)
- [Reviewed pages v0.3](docs/reviewed-pages-v0.3.md)
- [Reviewed pages v0.2](docs/reviewed-pages-v0.2.md)
- [Source bibliography](sources.md)
- [VLM baseline results](releases/vlm-baseline-v0.1/REPORT.md)


---

## Paper Source (`paper/manuscript.tex`)

```latex
\documentclass[10pt,twocolumn]{article}

\usepackage[letterpaper,margin=0.75in,columnsep=0.26in]{geometry}
\usepackage[T1]{fontenc}
\usepackage{lmodern}
\usepackage{fontspec}
\usepackage{microtype}
\usepackage{booktabs}
\usepackage{tabularx}
\usepackage{caption}
\usepackage{balance}
\usepackage{enumitem}
\usepackage{xcolor}
\usepackage{hyperref}
\usepackage[numbers,sort&compress]{natbib}

\hypersetup{colorlinks=true,linkcolor=black,citecolor=blue!45!black,urlcolor=blue!45!black}
\setlength{\parindent}{1em}
\setlength{\parskip}{0pt}
\setlength{\tabcolsep}{3.2pt}
\setlist{nosep,leftmargin=1.25em}
\urlstyle{same}
\captionsetup{font=small,justification=raggedright,singlelinecheck=false,skip=5pt}
\IfFontExistsTF{Noto Serif Devanagari}{
  \newfontfamily\devanagari{Noto Serif Devanagari}[Script=Devanagari]
}{
  \IfFontExistsTF{Noto Sans Devanagari}{
    \newfontfamily\devanagari{Noto Sans Devanagari}[Script=Devanagari]
  }{
    \newfontfamily\devanagari{Kohinoor Devanagari}[Script=Devanagari]
  }
}

\title{\vspace{-1.7em}\textbf{A Practical OCR Pipeline for Sanskrit Manuscripts}}
\author{Drew Tada\\\small Independent research note}
\date{September 2026}

\begin{document}
\maketitle
\vspace{-1.4em}

\begin{abstract}
We describe an open OCR pipeline for handwritten Sanskrit manuscripts in Devanagari from the MIDF/eGangotri collection. We converted existing scholarly transcriptions into supervised data by reviewing their page alignment and marking text-line geometry. The resulting corpus contains 2,879 pages, 31,215 lines, and 1.66 million non-whitespace characters. The final system combines a fine-tuned Kraken baseline layout analysis model, Kraken polygon construction, and a fine-tuned PP-OCRv6 line recognizer. It reaches \textbf{3.71\% page-level character error rate (CER)} across 229 held-out pages. On a 220-page held-out panel from manuscript M00638, CER is \textbf{3.55\%}.
\end{abstract}

\section{Motivation}

Digitized manuscripts remain difficult to search or study computationally when their contents exist only as page images. eGangotri and MIDF describe collections at the scale of tens of thousands of digitized texts and manuscripts, while the seed used here contains scholarly diplomatic transcriptions for only a small subset \citep{midf2026,tada2026dataset}. The practical goal is to use that transcribed subset as supervision for machine transcription of the much larger archive. Accurate OCR makes old material searchable, permits corpus analysis, and reduces the amount of line-by-line work required from readers of Sanskrit.

Historical Devanagari differs sharply from modern print. Individual hands vary, scans contain damaged paper and colored ink, and pages may include marginalia, diagrams, curved writing, or editorial furniture. Previous work has therefore separated historical document layout from text recognition and has emphasized the scarcity of transcribed manuscript data \citep{sharma2025ancidev,flame2026}. Our target is the manuscript's main body text represented by the scholarly transcription. Folio labels, running sigla, marginal notes, diagrams, cancellations, and unresolved damage are excluded or retained as metadata.

\section{Corpus construction}

The source material consists of eGangotri manuscript scans paired with Muktabodha transcriptions prepared under scholarly direction \citep{tada2026dataset}. Those transcriptions generally preserved the correct character sequence, but they did not initially provide reliable page and line supervision. Common defects included text assigned to an adjacent scan, two written lines joined as one, page furniture mixed into body text, blank pages paired with text, and damaged or diagrammatic material requiring separate treatment.

We used automatic matching and a browser editor to propose page boundaries and line geometry. Human review accepted correct proposals, moved displaced text, removed non-body material without discarding its metadata, and withheld ambiguous pages. The released corpus has 2,879 pages from 24 manuscripts: 1,916 training pages with 18,990 lines, 734 validation pages with 9,514 lines, and 229 test pages with 2,711 lines. The splits contain 1.12M, 342K, and 194K non-whitespace characters, respectively.

The test set contains 220 held-out pages from M00638 plus nine held-out pages from two other manuscripts represented in training. M00638 is absent from recognition training, while the nine-page panel tests new pages in familiar styles. No test image occurs in the v1.1 continuation or checkpoint selection; however, the layout model inherits earlier weights trained with some M00638 examples, so the first panel is not fully manuscript-unseen for segmentation. PAGE XML stores reviewed quadratic B\'ezier toplines, derived polygons, and Unicode text.

\section{Systems considered}

We screened fifteen general VLMs and advanced the strongest candidates to larger evaluations. The initial four-page screen contained three manuscript pages and one blank control; its NES values are averaged over the three text pages. Table~\ref{tab:baselines} summarizes the main systems tested directly on this corpus. Panels differ because the experiments were conducted while the dataset was being built, so only rows sharing a panel are head-to-head comparisons. Gemini was the strongest general VLM, but remained proprietary, comparatively expensive at archive scale, and imperfect on damaged or unusual pages \citep{gemini}. The best Claude model reached only .7866 NES in the screen, while GPT-6 Astra reached .6731; smaller GPT variants were substantially worse. Qwen3-VL-235B also remained far behind Gemini when both advanced to the 255-page manuscript-disjoint comparison \citep{qwen}.

Fine-tuning Qwen3.5-0.8B with LoRA, higher-resolution pages, checkpoint selection, and decoding sweeps did not close the gap: it reached 20.71\% CER against Gemini's 10.49\% on the same nine pages and repeatedly entered output loops. A 2B sanity run showed the same failure mode, so we abandoned the end-to-end VLM architecture. In short, neither frontier-scale general VLMs nor off-the-shelf specialist OCR supplied an accurate, economical solution for these scans.

\begin{table}[!t]
\centering
\caption{Systems tested on this corpus. Four-page-screen NES averages three manuscript pages; the fourth page was a blank control.}
\label{tab:baselines}
\scriptsize
\begin{tabularx}{0.96\columnwidth}{@{}Xlrr@{}}
\toprule
System & Panel & NES $\uparrow$ & CER $\downarrow$ \\
\midrule
Gemini 3.1 Pro Preview & 4-page screen & .9025 & -- \\
Claude Fable 5.1 & 4-page screen & .7866 & -- \\
Claude Opus 5 & 4-page screen & .7466 & -- \\
Claude Sonnet 5 & 4-page screen & .7228 & -- \\
GPT-6 Astra & 4-page screen & .6731 & -- \\
GPT-5.6 Sol & 4-page screen & .4010 & -- \\
GPT-5.6 Luna & 4-page screen & .3035 & -- \\
\addlinespace
Gemini 3.1 Pro Preview & 255 pages & .8829 & -- \\
Qwen3-VL-235B & 255 pages & .6306 & -- \\
Gemini 3.1 Pro Preview & 9 pages & -- & 10.49\% \\
Fine-tuned Qwen3.5-0.8B & 9 pages & -- & 20.71\% \\
\addlinespace
Indic parser & 12 pages & -- & 51.94\% \\
EasyOCR & 12 pages & -- & 78.25\% \\
FLAME & 12 pages & -- & 79.01\% \\
EnclaveScribe & 12 pages & -- & 86.97\% \\
Medusa control & 12 pages & -- & 102.80\% \\
Sanskrit TrOCR & 12 pages & -- & 120.29\% \\
\bottomrule
\end{tabularx}
\end{table}

None of the generic OCR systems merited a larger run: even the best produced 51.94\% CER (Table~\ref{tab:baselines}). Published results also expose the domain gap. AnciDev reports 30.06\% CER for its best historical Devanagari baseline, while Dwivedi et al. report 3.71\% on printed classical Indic documents \citep{dwivedi2020,sharma2025ancidev}. Neither is a head-to-head result, but clean printed benchmarks do not reproduce the layout, damage, and hand variation of historical pages.

For layout, we tested heuristics, earlier Kraken segmenters, and Orli \citep{kiessling2026orli}. Orli produced runaway and extraneous lines on our scans. Fine-tuned Kraken BLLA was more stable and connected directly to the recognition stack.

\section{Final pipeline}

The final pipeline follows Kraken's separation of layout analysis and line recognition \citep{kraken2025}. A fine-tuned Kraken 7.1.1 BLLA model predicts one ordered topline for each body-text line. Kraken's scaled polygonizer expands each topline around connected ink on a page normalized to 1,000 pixels high, then maps the polygon to the source image. The polygon crop retains the full source resolution. Benjamin Kiessling's small PP-OCRv6 CTC recognizer reads each crop, and the system concatenates predictions in BLLA order \citep{kiessling2026ppocr}.

The layout model trained on 1,916 pages at learning rate $5\!\times\!10^{-5}$ with augmentation, plateau reduction, and early stopping; epoch 4 was selected. Line F1 is 0.983 on validation and 0.970 on the M00638 panel. The recognizer trained on 18,990 lines with 96-pixel normalized height, maximum width 4,096, batch size 8, learning rate $10^{-4}$, 200 warmup steps, and a cosine schedule; epoch 8 was selected. Approximate A100 training cost was \$10.16 for layout and \$6.62 for recognition.

\section{Evaluation and results}

We normalize reference and hypothesis strings to Unicode NFC and remove whitespace. Page CER is the sum of Levenshtein insertions, deletions, and substitutions divided by reference characters. We micro-average edits across pages. Page-level scoring is primary because an unnecessary line split can leave the final character sequence unchanged even when line pairing is wrong.

\begin{table}[t]
\centering
\caption{End-to-end OCR with automatic layout and polygons.}
\label{tab:final}
\small
\begin{tabularx}{\columnwidth}{Xrrr}
\toprule
Panel & Pages & Chars. & CER $\downarrow$ \\
\midrule
Held-out M00638 pages & 220 & 187,850 & \textbf{3.55\%} \\
Familiar styles: M00626/64 & 9 & 6,061 & 8.88\% \\
\textbf{All held-out pages} & \textbf{229} & \textbf{193,911} & \textbf{3.71\%} \\
\bottomrule
\end{tabularx}
\end{table}

The system makes 7,201 edits in 193,911 reference characters, or 3.71\% CER and 96.29\% character accuracy (Table~\ref{tab:final}). Median page CER is 3.42\%.

Most archive pages lack reference transcriptions, so the released inference code also assigns a reference-free review priority. The score combines PP-OCRv6 character confidence with observable failures: missing or empty lines, tiny line fragments, thin or failed polygons, sparse output, unexpected characters, repetition, and visible ink on pages with no detected lines. On a targeted nine-page smoke panel, both pages below 1.4\% CER received high confidence, all four pages above 10\% CER received at least medium review priority, and the two pages above 36\% CER received high priority. This diagnostic ranks pages for inspection; it is not a calibrated probability of correctness. Archive use should therefore include random audits of high-confidence pages.

\subsection{Where the errors remain}

Substitutions account for 51.9\% of edits, deletions 26.0\%, and insertions 22.1\%. Devanagari letters account for 64.0\% of the edit alignment and vowel signs or diacritics for 28.4\%. Three visual confusions dominate the M00638 panel: scholarly \textit{ba} ({\devanagari ब}) read as \textit{va} ({\devanagari व}; 715 cases), \textit{ya} ({\devanagari य}) as \textit{pa} ({\devanagari प}; 478), and \textit{pa} ({\devanagari प}) as \textit{ya} ({\devanagari य}; 294). Together they represent 20.6\% of every edit and 39.8\% of substitutions. This concentration points to manuscript-specific recognition, not a uniform inability to read Devanagari.

Layout still matters at the tail. Pages with the correct detected line count score 3.37\% CER; pages with a mismatch score 4.30\% and contribute 43.0\% of all edits. The worst page, M00664-p0017, contains 20 detected fragments for a nine-line reference and reaches 38.04\% CER. By contrast, an M00638 page with all 12 lines detected correctly still reaches 13.08\% CER, showing a recognition failure rather than a line-recall failure.

\section{Conclusion}

The staged pipeline substantially outperforms every generic OCR system tested and the earlier Qwen route. Its 3.55\% CER on held-out M00638 pages shows that the recognizer transfers to a manuscript excluded from its training data. The published data, PAGE XML, model checkpoints, and page-level predictions make each stage inspectable and reproducible.

\balance
{\small
\bibliographystyle{abbrvnat}
\bibliography{references}
}

\end{document}

```
