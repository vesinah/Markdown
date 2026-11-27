# OpenThai 2.1 (Markdown & Text), Sansar OCR 2B, HippoCraft & TIES-IndicOCR-Omni-v1

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** iApp / MuseMesh / Dojojin / TIESresearch | Hugging Face Model Cards (2026)
> - **แหล่งต้นทางออนไลน์:** [https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118](https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - **OpenThai 2.1 Markdown (`0.63B`):** 77,900 แถว + Unlikelihood Loss + WiSE-FT 70:30 + `U+0E33`; **Text (`1.60M`):** Dual Recognizer + Floating Tone-Mark Re-read (1935 CER `21.5% → 5.9%`)
>   - **Sansar OCR 2B:** `Qwen3.5-2B` (19,377 หน้า, **Zero Commercial AI Labels**) ได้ `1.05% median CER` ในงบ USD 9.9
>   - **HippoCraft:** Surgical Fine-tuning (`198` ภาพ + `KL=40` ใน 2 นาทีแก้ `๙` `1/8→8/8`) และ **TIES-IndicOCR-Omni-v1** (พิสูจน์ Weight Merging พัง `0.0998→1.0000` จึงต้องใช้ Routed ONNX)

---
## OpenThai 2.1 Markdown (`iapp/OpenThai2.1-OCR-Markdown-20261118`)

> Source: [https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118/raw/main/README.md](https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118/raw/main/README.md)

<p align="center">![OpenThai · iApp Technology](images/doc_01.png)</p>

# OpenThai2.1-OCR-Markdown-20261118

> **OpenThai2.1-OCR-Markdown-20261118 (18 November 2026).** This repository was named OpenThai2.0-OCR-Markdown; the old name
> redirects here. New weights and the fixed post-processing package: phone photos and nine more page types, LaTeX
> formulas, page headers and footers out of the Markdown, blank pages skipped, and ำ written as one character.
> OpenThai2.0 (v2.0.0) stays available with `revision="v2.0.0"`; pin `revision="v2.1.0"` to keep this version.

Thai and English document pages to Markdown, with tables as HTML. It is a Thai fine-tune of NVIDIA **Nemotron 3.5 Parse**
(0.63B) from OpenThai (formerly OpenThaiGPT). Developed by iApp, launched with AIEAT. It keeps Parse's layout boxes,
block classes and reading order, and its whole serving and postprocessing stack, so it works anywhere Parse does.

**New in 2.1** (against OpenThai2.0-OCR-Markdown, tag [`v2.0.0`](https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118/tree/v2.0.0)):
- **Phone photos and everyday page types.** It is trained on photographed pages and on nine page types beyond
  government documents: academic papers, books, comics, exams, magazines, newspapers, reports, slides and textbooks,
  in Thai and English.
- **MDPBench (English and Thai):** 82.5, up from 73.7. Thai photographed pages are up about 10 points.
- **olmOCR-bench** 73.1 (2.0: 50.9; the base model: 62.4) and **OmniDocBench v1.6** 79.6 (2.0: 61.8; the base model:
  80.1).
- **Formulas** come out as LaTeX between `$$` delimiters; a formula of several lines as one
  `$$\begin{gathered}...\end{gathered}$$`.
- **Page headers and footers** are left out of the Markdown by default, and stay in the block list.
- **Blank pages** come back empty: `DocumentParser` no longer sends a blank sheet to the model, which used to invent
  text on it.
- **Standard Thai output:** ำ is written as one character (U+0E33), and table cells carry no `rowspan="1"` or
  `colspan="1"`.
- **Thai official documents and tables** are as before: there is no significant change on th-docs-tables, ThaiOCRBench
  tables or Thai text.
- **The same size and speed** as 2.0.

Typhoon OCR V2 2B is still ahead on MDPBench, by 4.5 points, most on photographed pages and tables, and further ahead on
olmOCR-bench and OmniDocBench, most on formulas (see Results and Limits).

**Built on NVIDIA Nemotron.** The base model, tokenizer and serving code are NVIDIA's (`nvidia/Nemotron-3.5-Parse`,
OpenMDW-1.1). Their licence, copyright notices, third-party notices and tokenizer attribution are included unchanged in
this repository, and NVIDIA's original model card is kept as `NVIDIA_NEMOTRON_PARSE_README.md`. Our changes to
NVIDIA's code are the Markdown options in `nemotron_parse/postprocessing.py` and the blank-page check in
`nemotron_parse/inference.py`, both described under Use.

## Model at a glance

<table>
<tr><td><b>Parameters</b></td><td>630.8M: vision encoder 439.0M (C-RADIOv4-SO400M) and text decoder 191.8M (10-layer mBART, width 1,024)</td></tr>
<tr><td><b>Weights</b></td><td><code>model.safetensors</code>, float32, 2.52 GB; served in bfloat16</td></tr>
<tr><td><b>Input</b></td><td>one page image, fitted to 1,664 × 2,048 pixels (width × height)</td></tr>
<tr><td><b>Output</b></td><td>Markdown with tables as HTML (row and column spans) and formulas as LaTeX, and a box and a class for every block, in reading order</td></tr>
<tr><td><b>Languages</b></td><td>Thai and English</td></tr>
<tr><td><b>Hardware</b></td><td>one NVIDIA GPU, served with vLLM</td></tr>
<tr><td><b>Speed</b></td><td>1.5 s per page on one H100, one page at a time (median of 12 table pages)</td></tr>
<tr><td><b>Base model</b></td><td><code>nvidia/Nemotron-3.5-Parse</code></td></tr>
<tr><td><b>Training</b></td><td>full fine-tune, one epoch over 77,900 rows (2,435 steps of 32) on one H100; the released weights are 70% this fine-tune and 30% the base model (weight-space blend)</td></tr>
<tr><td><b>Licence</b></td><td>OpenMDW-1.1</td></tr>
<tr><td><b>Version</b></td><td>2.1, 18 November 2026 (tag <code>v2.1.0</code>); OpenThai2.0 stays under tag <code>v2.0.0</code></td></tr>
</table>

## Results

| Model | th-docs-tables v1 (65 pages) | ThaiOCRBench tables (193 images) | Thai text, printed (12 sets) | MDPBench EN+TH (320 pages) | MDPBench Thai | olmOCR-bench | OmniDocBench v1.6 | Seconds per page |
|---|---|---|---|---|---|---|---|---|
| **OpenThai2.1-OCR-Markdown-20261118** | 94.0 | **69.5** | 90.2 | 82.5 | 80.7 | 73.1 | 79.6 | 1.5 |
| OpenThai2.0-OCR-Markdown | **95.2** | 68.9 | **90.3** | 73.7 | 72.7 | 50.9 | 61.8 | 1.5 |
| Nemotron 3.5 Parse (base) | 91.3 | 68.3 | 89.0 | 79.6 | 77.4 | 62.4 | 80.1 | 1.8 |
| Typhoon OCR V2 2B | 91.6 | 67.6 | 89.6 | **87.0** | **85.0** | **84.7** | **91.5** | **1.0** |

**Bold** marks the best score in each column (for seconds per page, the fastest).

**Against Typhoon OCR V2 2B,** with paired 95% intervals:

| Benchmark | Difference | Result |
|---|---|---|
| th-docs-tables v1 | +2.3 [+0.4, +4.8] | ahead |
| ThaiOCRBench tables | +1.9 [−1.0, +4.9] | not significant |
| Thai text | +0.69 [−0.31, +1.51] | not significant |
| MDPBench | −4.5 [−7.0, −2.0] | behind |
| MDPBench Thai | −4.3 [−8.4, −0.4] | behind |
| olmOCR-bench | −11.6 (± 1.0 and ± 0.8) | behind |
| OmniDocBench v1.6 | −11.8 | behind |

**Against OpenThai2.0** on the same sets: th-docs-tables v1 −1.2 [−2.9, +0.3] and ThaiOCRBench tables +0.6
[−1.6, +2.7], neither significant; Thai text 90.24 against 90.31; olmOCR-bench +22.2 and OmniDocBench +17.8.

**Against the base model** (Nemotron 3.5 Parse with NVIDIA's package): olmOCR-bench +10.7 and OmniDocBench −0.5, ahead on
text and tables and behind on formulas (see below).

- **th-docs-tables v1** is 65 real Thai government and university pages, scored on text and tables together.
- **ThaiOCRBench tables:** table TEDS on the 193 table images of ThaiOCRBench.
- **Thai text, printed:** character accuracy, 100 × (1 − CER), averaged over 12 printed sets.
  - The sets are 1,200 pages and 50 court judgments: budget documents, the Royal Gazette, old books, court judgments,
    ThaiOCRBench full pages and short document crops.
  - It reads ThaiOCRBench full pages better than 2.0 (92.3 against 90.6). It is behind 2.0 on OCR104 Thai+English
    crops (97.2 against 99.3) and document photos (94.5 against 96.4).
  - A page that fails (cut off at the token limit) counts as empty. None of the 2,270 pages failed.
- **These three Thai document benchmarks use the 2.0 Markdown conventions**, `PostprocessOptions(keep_page_headers_footers=True,
  formula_display_dollars=False)`, as 2.0 was measured. Their reference texts include page headers.
- **MDPBench** (English and Thai public set, 320 pages, three quarters of them phone photos):
  - Run with Typhoon's public harness recipes and scored with MDPBench's own scorer.
  - The formula metric (CDM) is left out, as in our 13 November comparison; with CDM the scores are 80.4 for this
    model and 86.1 for Typhoon OCR V2 2B.
  - This model and Typhoon OCR V2 2B were run together on 16 November 2026. The 2.0 and base rows are from the same
    setup on 13 November.
  - **Where Typhoon leads:** Thai photographed pages (78.4 against 84.4) and Thai tables (TEDS 87.2 against 95.8). Thai
    born-digital pages are level (87.7 against 87.1).
- **olmOCR-bench** (1,403 English one-page PDFs, page 1 at 2,048 pixels) and **OmniDocBench v1.6** (all 1,651 pages,
  English and Chinese):
  - Run with Typhoon's public harness recipes and scored with each benchmark's own scorer. This model, Typhoon OCR V2
    2B, OpenThai2.0 and the base model were run in the same setup on 16–17 November 2026.
  - The setup reproduces Typhoon's card: Typhoon OCR V2 2B 84.7 and 91.46 here against 84.7 and 90.97 on its card; the
    base model 62.4 and 80.1 against 62.7 and 80.13; OpenThai2.0 50.9 and 61.8 against 51.2 and 62.02.
  - **Where Typhoon leads is formulas:** OmniDocBench formula CDM 67.0 against 95.1, and olmOCR-bench's two math
    categories 67.6 and 47.8 against 86.7 and 87.3. On olmOCR-bench's tables, multi-column, long tiny text and baseline
    categories this model is within 2 points (83.8, 82.1, 90.0, 99.8 against 85.7, 82.5, 91.0, 99.9).
  - OmniDocBench's other parts: text edit distance 0.068 against 0.039 (English pages 0.042 against 0.032; most of the
    gap is on Chinese pages, which this model was not trained for) and table TEDS 78.6 against 83.2.
  - **Against the base model:** with the same 2.1 package, OmniDocBench is level (79.6 against 79.8): text edit 0.068
    against 0.088 and table TEDS 78.6 against 77.2, but formula CDM 67.0 against 70.8. Most of the formula gap to
    Typhoon is already in the base model.
  - **The 2.1 package's formula fix:** the first build of the package wrote a formula of several lines as invalid LaTeX
    (`$$a\)` `\(b$$`). This was found in the OmniDocBench outputs and fixed before release; it changes none of the
    Thai document benchmarks above (they use Parse's `\(...\)` form) and MDPBench by −0.1. With the first build the
    scores were olmOCR-bench 72.3, OmniDocBench 75.55 and MDPBench 82.6.
- **New Royal Gazette pages,** the fourth benchmark on the 2.0 card, were not re-measured for 2.1: the page images are
  on a storage volume that is currently unavailable.
- **Seconds per page:** the median of 12 th-docs-tables pages sent one at a time, alone on one H100. Typhoon OCR V2 2B
  is the 2.0 card's measurement, served as its card recommends with its EAGLE-3 draft head.

## Use

Serve with vLLM exactly as the base model. Then parse pages with NVIDIA's `DocumentParser` (box-and-class prompt, single
pass), from the `nemotron_parse` package in this repository. Install it from the downloaded model folder; it also
registers the vLLM plugin the model needs:

```bash
hf download iapp/OpenThai2.1-OCR-Markdown-20261118 --local-dir OpenThai2.1-OCR-Markdown-20261118
pip install -e "./OpenThai2.1-OCR-Markdown-20261118[vllm,client]"
vllm serve ./OpenThai2.1-OCR-Markdown-20261118 --served-model-name nemotron-parse --trust-remote-code
```

vLLM runs on Linux; on Windows, use it under WSL2.

```python
from nemotron_parse.inference import DocumentParser, GenerationError

with DocumentParser(base_url="http://localhost:8000/v1", model="nemotron-parse") as parser:
    try:
        doc = parser.parse("page.png", mode="single")
        print(doc["markdown"])  # Markdown; tables as HTML with rowspan/colspan; formulas as $$...$$
    except GenerationError:
        ...  # raised if a page is cut off at the token limit (see Limits)
```

**Markdown options** (`nemotron_parse.postprocessing.PostprocessOptions`):

| Option | Default | Effect |
|---|---|---|
| `keep_page_headers_footers` | `False` | Page headers and footers are left out of the Markdown and stay in `doc["blocks"]`. Set `True` to keep them in the Markdown, as 2.0 did. |
| `standard_output` | `True` | ำ composed to U+0E33 (the model writes U+0E4D U+0E32) and unit `rowspan`/`colspan` dropped from table cells. |
| `formula_display_dollars` | `True` | A formula block is written as `$$...$$` (several lines as one `$$\begin{gathered}...\end{gathered}$$`). Set `False` for Parse's `\(...\)` form, as 2.0 did. |

**Blank pages:** `DocumentParser` checks each page first and does not send a blank sheet (a blank PDF page, a blank
scan, or a flat light colour) to the model; it comes back with empty Markdown and no blocks. Dark pages, photos and
anything printed are always sent. The check flagged none of 9,555 development pages or of the 5,774 benchmark page
images above. Turn it off with `DocumentParser(..., skip_blank=False)`.

The guide for 2.0 applies unchanged; use the model name `iapp/OpenThai2.1-OCR-Markdown-20261118`. It covers Linux,
Windows and Mac with Apple silicon, with a script for pictures and PDFs: [English](https://iapp.co.th/en/blog/openthai2p0-ocr-how-to-run) ·
[ภาษาไทย](https://iapp.co.th/blog/openthai2p0-ocr-how-to-run) · [中文](https://iapp.co.th/zh-CN/blog/openthai2p0-ocr-how-to-run).

**GGUF for llama.cpp** (a Mac, a CPU or a consumer GPU, without vLLM): [iapp/OpenThai2.1-OCR-Markdown-20261118-GGUF](https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118-GGUF),
run with our llama.cpp fork ([iapp-technology/llama.cpp](https://github.com/iapp-technology/llama.cpp), branch
`nemotron-parse`); upstream llama.cpp does not include this architecture. Its Markdown matched the PyTorch model's on
30 of 30 dev pages; about 6 s per page on an Apple M3 Max with Metal.

**iApp API:** `POST https://api.iapp.co.th/v3/store/ocr/document/markdown` serves this version since 18 November 2026
(0.15 IC per page read whole).

## Training

**Text labels are exact,** never another model's reading. The mix is 77,900 rows:

| Source | Rows |
|---|---|
| **OpenThai2.0's mix** (54,615 rows), with its layout targets rebuilt at the base model's own block granularity and with pictures kept. 2.0 had merged blocks, which cost block-matched benchmarks such as MDPBench. | 54,615 |
| &nbsp;&nbsp;synthetic Thai documents (forms, memos, tables), two- and three-column pages and other table styles | 26,408 |
| &nbsp;&nbsp;born-digital government pages: parliament budget documents and the Royal Gazette (CC BY 4.0) | 14,939 |
| &nbsp;&nbsp;public table images: FinTabNet and PubTabNet training splits | 4,748 |
| &nbsp;&nbsp;dot-matrix crops | 3,520 |
| &nbsp;&nbsp;replay: handwriting lines, English and lottery-ticket crops | 5,000 |
| **New page types,** rendered in Chromium, about half as simulated phone photos (11,990 pages). The types are academic papers, book pages, comics, exam papers, magazines, newspapers, reports, slides and textbooks, in Thai, English and mixed. They carry LaTeX formulas (KaTeX), charts, diagrams, captions, running heads, footnotes and page numbers. The text comes from Thai and English Wikipedia (CC BY-SA 4.0). | 14,013 |
| **Simulated phone photos of government pages** (4,000 pages): bent, creased, wrinkled, held, shadowed, under-exposed and screen captures, with perspective, lighting and camera noise. Every character stays on the page, so labels stay exact. | 4,352 |
| **Simulated phone photos of synthetic documents** (4,000 pages) | 4,657 |
| **Anti-loop rows:** pages on which earlier 2.1 fine-tunes fell into a repetition loop, with that loop as a negative target. They are old-book scans (public-domain Wikisource books), synthetic receipt photos and one parliament page, none from a benchmark. | 263 |

- **Recipe:**
  - full fine-tune with AdamW, peak learning rate 1e-5 (vision encoder at half), one epoch of 2,435 steps of 32 samples,
    on one NVIDIA H100 provided by Siam AI;
  - unlikelihood loss on the anti-loop spans, weight 1;
  - the released weights blend checkpoint 2,250 with the base model, 70 : 30 in weight space (WiSE-FT).
- **No benchmark data in training:** no page from th-docs-tables, ThaiOCRBench, MDPBench, OpenThaiOCR-Bench or the
  docbench sets was trained on. The leak guard is character 8-gram and perceptual-hash matching.
- **How it was chosen:** by a rule written before training. It picks per run the checkpoint with the best score on
  five development parts, then blends at 0.5 and 0.7 with the base model.
  - **The development parts:** 60 real government table pages, a robustness set, 300 FinTabNet/PubTabNet validation
    tables, 360 synthetic pages of the new types, and 259 simulated phone photos.
  - **The loop check:** 5,255 unlabelled pages, on which a candidate may be cut off on at most 2. This one is cut off on
    none.
  - **The release gates** against Typhoon OCR V2 2B were read for five candidates in the rule's order. This is the
    first to pass them all; all five reads are published with the selection log.
  - **MDPBench** was read once, after the gates.

## Limits

- **MDPBench:** behind Typhoon OCR V2 2B by 4.5 points (Thai by 4.3), most on photographed pages and on tables in
  photographed pages.
- **Repetition loops:** none on the 2,270 text-benchmark pages, the 193 ThaiOCRBench tables, the 65 th-docs-tables pages
  or 5,255 development pages. MDPBench: 1 of 320 pages cut off at the token limit (Typhoon OCR V2 2B: 19). On other
  inputs, `DocumentParser` raises `GenerationError` if a page is cut off.
- **Pages without text:** blank sheets are skipped (see Use), but a photo or a figure with no text in it can still
  come back with invented text.
- **Formulas** are the weakest part: OmniDocBench formula CDM 67.0 against Typhoon OCR V2 2B's 95.1 (the base model:
  71.9), and 47.8 on olmOCR-bench's old scanned math (Typhoon 87.3).
- **Chinese** is not a target language; Chinese pages read noticeably worse than English ones.
- **Text inside pictures and charts** is transcribed into the Markdown, as the base model does. MDPBench's and
  OmniDocBench's references leave it out, which costs some score on slides and figures.
- **Tables unlike Thai government documents** can still come out with rows missing or a row span wrong.
- **Thai digits** occasionally come out as Arabic digits.
- **Short crops of photographed text** read worse than full pages: 94.5 on OCR104 document photos.
- **Dot-matrix print:** expect less on real passbooks than on our synthetic dot-matrix crops.
- **Handwriting** is read only at text-line level; full handwritten pages are not a target.
- **The DFlash2 drafter** in this repository is NVIDIA's, trained for the base model. It has not been tested with this
  fine-tune.

## Acknowledgements

This model was trained on NVIDIA H100 GPUs provided by Siam AI. Thanks to NVIDIA for Nemotron 3.5 Parse, to the
authors of MDPBench and of Typhoon's evaluation harness, and to the people behind the public data above.

## Licence

The model is a derivative of NVIDIA Nemotron 3.5 Parse and is distributed under the OpenMDW License Agreement, version
1.1. The tokenizer is MIT-licensed (see TOKENIZER_ATTRIBUTION.md).


---

## OpenThai 2.1 Text (`iapp/OpenThai2.1-OCR-Text-20261118`)

> Source: [https://huggingface.co/iapp/OpenThai2.1-OCR-Text-20261118/raw/main/README.md](https://huggingface.co/iapp/OpenThai2.1-OCR-Text-20261118/raw/main/README.md)

<p align="center">![OpenThai · iApp Technology](images/doc_02.png)</p>

# OpenThai2.1-OCR-Text-20261118

> **OpenThai2.1-OCR-Text-20261118, version 2.1.4 (18 November 2026).** This repository was named OpenThai2.0-OCR-Text; the old name redirects here. It keeps v2.0.0's model files with a new runtime and, since 2.1.2, a second recognizer for loopless Thai fonts: it keeps the tone marks that float above the letters in old books, reads two- and three-column pages column by column, reads loopless fonts (Kanit, Prompt, Sukhumvit Set) without Latin look-alikes, keeps single-digit and single-letter table cells, and writes decimal points in amounts. v2.0.0 stays available with `revision="v2.0.0"`; pin `revision="v2.1.4"` to keep this version.

**Fast Thai + English printed-text OCR that runs on a CPU.** It is the engine behind iApp Document OCR v3.0, released as open weights with its runtime, from OpenThai (formerly OpenThaiGPT). Developed by iApp, launched with AIEAT.

- **Detector:** PP-OCRv6-tiny (1.8 MB).
- **Recognizer:** a Thai CTC line recognizer trained by iApp (2.4 MB).
- **Runtime:** ONNX models on OpenVINO (or ONNX Runtime), CPU only. About 0.5 CPU-seconds per dense A4 page, roughly 950 pages a minute on 8 Xeon cores.

It reads a page image and returns its text in reading order, with a box and a confidence for every line. It does not write tables or Markdown; for that, see [OpenThai2.1-OCR-Markdown-20261118](https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118).

**Step-by-step guide for Windows, Mac and Linux** (installing Python, reading pictures and PDFs, a ready script): [English](https://iapp.co.th/en/blog/openthai2p0-ocr-how-to-run) · [ภาษาไทย](https://iapp.co.th/blog/openthai2p0-ocr-how-to-run) · [中文](https://iapp.co.th/zh-CN/blog/openthai2p0-ocr-how-to-run)

## What is new in v2.1

**Thai old books keep their tone marks.** In letterpress books of the 1930s the tone marks and upper vowels float well above the consonants. The detector boxed each line without them and found the marks as separate small boxes, which were then dropped as junk, so the marks were never read. Black-and-white preprocessing could not bring them back. An outside tester found this on page 324 of a 1935 book (ตำหรับสายเยาวภา, archive.org `unset00002427`): v2.0.0 lost 128 of its 159 tone marks.

v2.1 attaches such mark boxes to their own line, grows the line's crop to take them in, and reads the line again:

| Test | v2.0.0 | **v2.1** |
|---|---|---|
| The tester's page 324: character error rate | 21.5 % | **5.9 %** |
| Page 324: tone marks lost, of 159 | 128 | **23** |
| Page 324, the tester's six versions (original and five black-and-white treatments): error rate | 20.9–21.5 % | **5.2–6.2 %** |
| The whole 416-page book: words found in the Thai dictionary | 86.5 % | **93.2 %** |
| Old books (Wikisource, 200 test pages): accuracy | 77.1 | **78.8** |

A re-read never changes a digit, and on pages whose type does not float its marks it may change nothing but the marks, so receipts and tax IDs keep their numbers (400 synthetic receipt pages: no change on average; 600 real NECTEC receipts: field recall unchanged). All 22 robustness conditions still pass. Old-book pages take about 15–30 % longer, because their lines are read twice.

**Reading order:** v2.1 also reads two- and three-column pages column by column, including pages with a title or a footer across the columns. ThaiOCRBench full pages 82.0 → 83.8, SEA-DocBench Thai 54.1 → 55.5.

**2.1.1 (15 November 2026): lists keep their row order.** 2.1.0 sometimes took a list for two text columns. A Royal Gazette committee list ("๑. นาย… | นายกสมาคม") came out with every name first and every position after, so Royal Gazette fell from 96.3 to 96.1. 2.1.1 reads a gap as a list when the lines on both sides start alike: names, positions, "label : value", or numbers. Lists are then read row by row, and prose columns are still read column by column. Royal Gazette is back to 96.3; on the whole benchmark only the two affected pages changed.

**2.1.2 (16 November 2026): loopless Thai fonts.** Modern loopless faces (Kanit, Prompt, Sukhumvit Set) were sometimes read as Latin look-alikes: บ/ป as U, ร as S, ท as n, so "และผลกระทบ" came out as "lละพลNSะทU". A recognizer retrained on loopless fonts fixed that, but it read court scans worse. So 2.1.2 keeps the original recognizer and adds a second one (`rec2.onnx`, the same network trained with loopless fonts as well). A line is read again with it only when its first reading has Latin letters inside a Thai word, and the second reading is kept only if it has fewer of them. Lines without that sign, such as almost every court line, are never read twice.

| Test | 2.1.1 | **2.1.2** |
|---|---|---|
| Stray Latin letters, 12 pages in 4 fonts never trained on (Noto Sans/Serif Thai, Noto Sans Thai Looped, Anuphan) | 58 | **11** |
| Character error rate on those pages | 0.58 % | **0.33 %** |
| Stray Latin letters, Sukhumvit Set at 40 / 26 / 32 px scan | 14 / 20 / 5 | **1 / 2 / 0** |
| English and Thai+English lines, error rate (fonts never trained on / seen) | 3.06 / 3.19 % | **2.58 / 2.54 %** |
| ThaiOCRBench full pages, accuracy | 83.8 | **84.1** |
| 12-set printed average, accuracy | 88.2 | **88.3** |

Court judgments go from 96.88 to 96.84: margin date stamps that 2.1.1 read as "12 ก.H. 2560" now read "12 ก.ค. 2560" and are kept, and the test's reference text has no stamps. The 1935 book, receipts (field recall slightly up), Royal Gazette, budget documents and every other set are unchanged; all 22 robustness conditions pass. Not fixed: the sara am (ำ) of Thonburi at large sizes, which involves no Latin letters.

**2.1.3 (18 November 2026): single-digit table cells.** Users reported that a lone digit in a table cell disappeared: "กาแฟ 2 120.00" came out as "กาแฟ 120.00". The line filter drops every one-character line, because stamps and specks often read as a single character. 2.1.3 keeps a line made only of digits (Arabic or Thai) when its box is at least 0.62 of the page's normal line height. Real table digits measure 0.65–1.0 of it. The floating marks of old books that read as "9" or "๘" measure 0.2–0.6, so they are still dropped. The model files are unchanged; only the runtime and `config.json` change.

| Test | 2.1.2 | **2.1.3** |
|---|---|---|
| Receipt-style tables with single-digit quantities (20 generated pages), error rate | 9.94 % | **1.45 %** |
| 400 synthetic receipts, error rate | 7.73 % | **6.57 %** |
| 12-set printed average, accuracy | 88.3 | 88.3 |

Royal Gazette DocBench is slightly better (96.26 to 96.29). Court judgments (96.84 to 96.83) and old books (Wikisource, 80.59 to 80.56) change by a few hundredths, where a lone page or clause number that the reference text leaves out is now kept. The 1935 book and every other set are unchanged. All 24 robustness conditions pass, including two new ones for table cells.

**2.1.4 (18 November 2026): fixes from what users built on the model.** Projects using the model on GitHub reported, and worked around in their own code, these problems. 2.1.4 fixes them in the runtime; the model files are unchanged.
- **Single-letter cells:** timetable day codes (M T W H F S U) and units (g) in their own table cell were dropped. A one-letter Latin line now gets the same height-checked exception as a digit.
- **Decimal comma:** amounts such as "88,226,21" or "280,00" came out with a comma before the last two digits. They now get a decimal point ("88,226.21", "280.00"), only for a whole number token.
- **Paragraph breaks (optional):** `LineOCR(..., join={"paragraphs": True})` puts a blank line between rows further apart than one line height. It is off by default, so output does not change unless you ask.
- **Memory with ONNX Runtime** (macOS, Windows): the memory arena and patterns are off. Output is identical; with 8 threads the peak fell from 997 to 799 MB.
- **`requirements.txt`** with the versions the runtime was tested with.

| Test | 2.1.3 | **2.1.4** |
|---|---|---|
| Tables with one-letter cells (20 generated pages), error rate | 12.18 % | **7.44 %** |
| Receipt-style tables with decimal amounts, wrong decimal commas | 3 | **0** |
| 400 synthetic receipts, error rate | 6.57 % | **6.44 %** |
| 12-set printed average, accuracy | 88.3 | 88.3 |

Old books, court judgments and every other set are unchanged; the 1935 book is unchanged. Not in 2.1.4: a second detection pass for small text on large screenshots. It helped tiny print in our tests but did not change our screenshot test, so it stays off (`det.rescan_below`).

## Model at a glance

<table>
<tr><td><b>Parameters</b></td><td>1.60M in all: detector 428K (PP-OCRv6-tiny), recognizer 587K, second recognizer for loopless fonts 587K (2.1.2)</td></tr>
<tr><td><b>Files</b></td><td><code>det.onnx</code> 1.8 MB, <code>rec.onnx</code> 2.4 MB and <code>rec2.onnx</code> 2.4 MB, float32; OpenVINO runs them in bfloat16 on CPUs with AMX</td></tr>
<tr><td><b>Recognizer</b></td><td>CTC over text lines 48 pixels high; 530 output classes from a 528-character Thai and English dictionary</td></tr>
<tr><td><b>Output</b></td><td>the page's text in reading order, with a box and a confidence for every line</td></tr>
<tr><td><b>Languages</b></td><td>Thai and English, printed</td></tr>
<tr><td><b>Hardware</b></td><td>CPU only; no GPU needed</td></tr>
<tr><td><b>Speed</b></td><td>0.39 s per dense A4 page, one page at a time; 0.5 CPU-seconds a page, about 950 pages a minute on 8 Xeon cores</td></tr>
<tr><td><b>Memory</b></td><td>about 450 MB of RAM per worker process</td></tr>
<tr><td><b>Base</b></td><td>PaddlePaddle PP-OCRv6-tiny: the detector as shipped, the recognizer fine-tuned from it with a new Thai output layer</td></tr>
<tr><td><b>Training data</b></td><td>410,270 real text lines (court scans, parliament budget PDFs, Wikisource old books) and synthetic lines</td></tr>
<tr><td><b>Licence</b></td><td>Apache-2.0</td></tr>
<tr><td><b>Version</b></td><td>v2.1.4, 18 November 2026 (tag <code>v2.1.4</code>): v2.0.0's model files, a new runtime and <code>rec2.onnx</code>; v2.0.0 stays under tag <code>v2.0.0</code></td></tr>
</table>

## How it compares

Every engine read the same pages and was scored the same way. The score is character accuracy, 100 × (1 − CER), so higher is better, against checked gold, after markup is stripped from both sides; reading order counts. A page an engine fails on counts as empty.

The 12 printed sets: parliament budget documents and Royal Gazette pages (each as a hand-verified set and as a larger set), SEA-DocBench Thai, Wikisource old books, Administrative Court judgments (50 documents), ThaiOCRBench full pages, th-docs-tables text-only pages, and three OCR104 sets (document crops, Thai+English crops, document photos). The table shows six of them, with handwriting, which is not in the average.

<!-- BEGIN accuracy -->
| Engine | Average, 12 printed sets | Court judgments | Royal Gazette | Budget (verified) | Old books | ThaiOCRBench | Handwriting |
|---|---|---|---|---|---|---|---|
| **OpenThai2.1-OCR-Text-20261118 (v2.1.1)** | 88.2 | **97.0** | 96.3 | 99.6 | 78.8 | 83.8 | 10.3 |
| OpenThai2.0-OCR-Text (v2.0.0) | 87.8 | **97.0** | 96.3 | 99.5 | 77.1 | 82.0 | 10.3 |
| OpenThai2.0-OCR-Markdown (our page-to-Markdown model) | **90.3** | 96.2 | **98.0** | 98.2 | **79.7** | 90.6 | 78.9 |
| Typhoon OCR V2 2B | 89.6 | 96.2 | 94.6 | 97.3 | 77.2 | 87.3 | 76.7 |
| Typhoon OCR 1.5 2B | 87.5 | 92.4 | 92.5 | 97.2 | 78.6 | 71.4 | **94.5** |
| Gemini 2.5 Flash | 87.1 | 94.7 | 92.6 | 81.0 | 77.9 | 88.8 | 86.7 |
| dots.mocr | 86.4 | 96.3 | 93.1 | 99.5 | 76.3 | 78.8 | 39.4 |
| OneOCR (Microsoft, Windows) | 85.0 | 95.1 | 96.6 | **99.8** | 78.6 | 81.8 | 91.0 |
| Google Cloud Vision | 83.6 | 93.9 | 87.8 | 75.0 | 73.6 | 85.6 | 60.8 |
| PaddleOCR 3 PP-OCRv5 (th) | 81.1 | 90.4 | 82.9 | 93.1 | 55.5 | 75.8 | 41.6 |
| Qwen3.5-9B | 80.1 | 34.5 | 88.2 | 91.8 | 68.5 | 82.0 | 54.1 |
| NVIDIA Nemotron 3.5 Parse (default: boxes, classes, Markdown) | 89.0 | 96.9 | 92.2 | 98.9 | 76.9 | **92.0** | 57.3 |
| NVIDIA Nemotron 3.5 Parse (plain-text prompt) | 77.3 | 82.9 | 78.8 | 83.0 | 71.7 | 84.7 | 41.1 |
| Tesseract 5 (tha+eng) | 75.4 | 71.7 | 82.3 | 71.3 | 52.2 | 75.0 | 26.4 |
| PaddleOCR-VL 1.6 | 72.4 | 80.8 | 79.7 | 70.3 | 57.6 | 68.2 | 13.4 |
| DeepSeek-OCR-2 | 69.0 | 92.8 | 84.7 | 91.4 | 55.2 | 77.5 | 3.9 |

**Bold** marks the best score in each column. The average is over the 12 printed sets listed above the table; handwriting is not in it. Against Typhoon OCR V2 2B, the paired 95% interval of the 12-set average difference is −1.37 [−3.33, +0.21] for v2.1.1, against −1.79 [−3.69, −0.23] for v2.0.0. v2.1 was read on the same pages with the same scorer. The benchmark was read three times for this branch. The first version of the tone-mark change also altered digits on receipts and was fixed before the second read. A re-check of every dataset then found the list case, which was fixed as 2.1.1. The list rule was chosen on new synthetic dev pages, not on the benchmark (details in the release notes, `results/line-marks-20261115` in the source repository).
<!-- END accuracy -->

## Speed

<!-- BEGIN speed -->
| Engine | Runs on | Seconds per page | CPU seconds per page |
|---|---|---|---|
| **OpenThai2.1-OCR-Text-20261118 (this model)** | CPU | **0.39** | **0.504** |
| OpenThai2.0-OCR-Markdown (our page-to-Markdown model) ‡ | GPU (H100) | 2.97 | — |
| Typhoon OCR V2 2B † | GPU (H100) | 1.00 | — |
| Typhoon OCR 1.5 2B | GPU (H100) | 2.79 | — |
| Gemini 2.5 Flash | API | 3.33 | — |
| dots.mocr | GPU (H100) | 4.78 | — |
| OneOCR (Microsoft, Windows) | CPU | 0.72 | 2.22 |
| Google Cloud Vision | API | 0.99 | — |
| PaddleOCR 3 PP-OCRv5 (th) | CPU | 15.20 | 16.291 |
| Qwen3.5-9B | GPU (H100) | 3.81 | — |
| NVIDIA Nemotron 3.5 Parse (default: boxes, classes, Markdown) ‡ | GPU (H100) | 3.04 | — |
| NVIDIA Nemotron 3.5 Parse (plain-text prompt) ‡ | GPU (H100) | 3.99 | — |
| Tesseract 5 (tha+eng) | CPU | 1.40 | 1.662 |
| PaddleOCR-VL 1.6 § | GPU (H100) | 1.71 | — |
| DeepSeek-OCR-2 | GPU (H100) | 1.81 | — |

**Bold** marks the fastest in each column.

One page at a time, the engine alone on its GPU or API. Most engines read the same 24 printed pages from the sets above. ‡ Nemotron 3.5 Parse and OpenThai2.0-OCR-Markdown: 24 court-judgment pages (full A4 pages of dense text). † Typhoon OCR V2 2B: the median of 12 th-docs-tables pages, re-measured on 13 November 2026 as its card recommends (vLLM 0.31 with CUDA graphs and its EAGLE-3 draft head; 1.60 s without the draft head). An earlier version of this card showed 16.72 s with `--enforce-eager`, which understated its speed. § PaddleOCR-VL 1.6: every sample page, one at a time. CPU seconds are one single-threaded worker on an Intel Xeon 8468 core; at 0.504 CPU seconds a page, this model reads about 950 pages a minute on 8 cores. On shorter pages the GPU models are faster: OpenThai2.0-OCR-Markdown's own card gives 1.5 s a page, the median of 12 table pages.
<!-- END speed -->

## Use

The guide above walks through installation on Windows, Mac and Linux, with a script for pictures and PDFs: [English](https://iapp.co.th/en/blog/openthai2p0-ocr-how-to-run) · [ภาษาไทย](https://iapp.co.th/blog/openthai2p0-ocr-how-to-run) · [中文](https://iapp.co.th/zh-CN/blog/openthai2p0-ocr-how-to-run). The minimal use:

```python
# huggingface_hub.snapshot_download("iapp/OpenThai2.1-OCR-Text-20261118", local_dir="OpenThai2.1-OCR-Text-20261118")
from runtime.line_engine import LineOCR      # needs openvino (or onnxruntime), opencv-python-headless, pyclipper, numpy

ocr = LineOCR(".", threads=1)                # this folder: det.onnx, rec.onnx, rec2.onnx, rec_dict.txt, config.json
r = ocr.read("page.png")                     # path, bytes, BGR ndarray or PIL image
print(r["text"])                             # lines in reading order (columns one after another)
r["lines"]                                   # [{"text", "confidence", "row", "box"}]; boxes in the input image's coordinates
r["rotation"], r["text_angle"]               # quarter turns applied (0/90/180/270) and the page's text angle in degrees
```

**For throughput, run one worker process per core with `threads=1`.** Threads in one process stop scaling at about 2 cores, because the Python parts hold the GIL.

## What the runtime handles

- **Page orientation from the text itself:** sideways and upside-down pages are turned the way their lines read best.
- **Deskew** above 2.5°, then a second detection; boxes come back in the caller's coordinates.
- **Reading order:** two- and three-column pages are read column by column; tables, budget pages, lists numbered across the row and lists whose lines start alike (names | positions, label : value) stay in row order.
- **Colour:** each column's background is subtracted, so light-on-dark text, coloured slides and gradients read.
- **Floating marks (v2.1):** tone marks and vowels that the detector boxed apart from their line (old letterpress type) are put back into the line, which is read again; only marks may change, never a digit.
- **Loopless fonts (2.1.2):** a line read with Latin letters inside a Thai word is read again with `rec2.onnx`, and that reading is kept if it has fewer of them.
- **Single-digit cells (2.1.3):** a line made only of digits may be one character long when its box is at least 0.62 of the page's line height, so a quantity "2" in a table is kept.
- **Single-letter cells and decimal points (2.1.4):** the same exception for one Latin letter; "280,00" becomes "280.00".
- **Paragraph breaks (2.1.4, optional):** `join={"paragraphs": True}`.
- **Clean-up:** detached-mark fragments are dropped, lines merged across a gutter are split, and Thai/Latin look-alikes are fixed (a lone W glued to Thai becomes พ).

Robustness suite: 26 generated conditions (rotation, tilt, huge and tiny text, colour, faded print, photocopy noise, phone photos, tables, short-word, single-digit and single-letter table cells, UI screenshots, columns), 20 held-out pages each, bars fixed before the first run. **25 pass;** single-letter table cells (new in 2.1.4) is at 7.4 % against its 3 % bar, down from 12.2 % in 2.1.3.

## Files

| File | What |
|---|---|
| `det.onnx`, `det.yml` | Text-line detector: PaddlePaddle PP-OCRv6-tiny, Apache-2.0, as shipped |
| `rec.onnx`, `rec_dict.txt` | Thai CTC line recognizer. Input `[N, 3, 48, W]`; output softmax `[N, W/8, 530]` |
| `rec2.onnx` | Second recognizer (2.1.2): the same network and dictionary, trained with loopless Thai fonts as well (rec-tiny-v9); used only for re-reads |
| `config.json` | Line filter (`drop_below 0.8, junk_below 0.9, junk_invalid 0.05, min_chars 2`; a digits-only line needs 1 character if its box is at least 0.62 of the line height: `min_chars_digits 1, min_chars_digits_height 0.62`), crop handling (`color: flatten`) and `rec2` (`file: rec2.onnx`; remove it to turn the re-read off); 2.1.4: `min_chars_latin`, `decimal_comma`, `ort_low_memory` |
| `pytorch/rec_weights.pt` | Recognizer weights for further training (transformers `PPOCRV6TinyRecForTextRecognition`, classifier replaced) |
| `runtime/line_engine.py`, `runtime/thai_norm.py` | The runtime |
| `requirements.txt` | The Python packages the runtime needs, with the versions it was tested with (2.1.4) |

**Porting the runtime** (to a browser, JavaScript, Go and so on): much of the accuracy comes from the runtime around the two networks. Keep these steps, or results drop:
- Thai normalisation (`thai_norm.canonical`) and the look-alike fixes (`fix_scripts`);
- page orientation and deskew, each followed by a second detection;
- the line splitting at wide gaps (`split_gap`) and the column and list logic in `reading_order`;
- the floating-mark attachment, the line filter with the settings in `config.json`, and the `rec2.onnx` re-read.

Pin a revision (`revision="v2.1.4"` or a commit) so an update cannot change your output unnoticed.

## Training

The recognizer starts from the PP-OCRv6-tiny recognizer (Apache-2.0) with a new Thai output layer, fine-tuned with CTC on:

- **synthetic Thai/English lines** rendered on the fly from 85 OFL/TLWG fonts plus 29 bold weights, with court-text, dictionary, numeric and field strings, English from wikitext, short labels and cross-script look-alike drills;
- **261,877 Administrative Court scan lines,** labelled with the court's own DOC text;
- **41,101 parliament budget-PDF lines,** text-layer labels kept only where the recognizer independently agrees;
- **107,292 Wikisource old-book lines** (level-3 pages; the level-4 pages are a test set).

No OneOCR output and no Gemini labels were used, no personal-data sets, and every benchmark document is excluded by document.

## Acknowledgements

The recognizer was trained on NVIDIA H100 GPUs provided by Siam AI. The detector and the recognizer's starting point are PaddlePaddle's PP-OCRv6-tiny.

## Limitations

- **Printed text only.** Handwriting and scene text are weak (see the table); use a VLM for those.
- **Decorative display fonts:** short labels in heavily stylised fonts can be misread. Loopless fonts can still swap Thai letters (ท for า), and Thonburi's sara am at large sizes is misread.
- **Stamps and seals come out as text,** as they are text on the page.
- **Court judgments are in-domain:** court scans (other documents than the 150 tested) are in the training data.
- **The bf16 speed needs AMX** (Sapphire Rapids or later); OpenVINO falls back to fp32 on other CPUs.

PP-OCRv6 models © PaddlePaddle authors, Apache-2.0; see `NOTICE`.


---

## Sansar OCR 2B (`MuseMesh/sansar-ocr-2b`)

> Source: [https://huggingface.co/MuseMesh/sansar-ocr-2b/raw/main/README.md](https://huggingface.co/MuseMesh/sansar-ocr-2b/raw/main/README.md)

# Sansar OCR 2B

Reads printed Sanskrit book pages (Devanagari) and writes out their text, line by line. A 2.2B-parameter
vision-language model: [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) fine-tuned on 19,377
Sanskrit page images with their text. From the **Sansar** project at [Muse Mesh](https://muse-mesh.com)
([Hugging Face](https://huggingface.co/MuseMesh), [Sansar Lab](https://saansar.com)): Sanskrit language models, their
corpus, their tokenizer, and the OCR that feeds the corpus.

- **This version: v0.1.0** = training run `ocrvlm_v12_clean_q35`, finished 2026-10-08.
- **Accuracy**: median letter error rate **1.05%** on 54 held-out pages from 53 books
  (transformers, the files in this repository), 1.06% with vLLM. Google Cloud Vision makes
  1.69% on the same pages and the archive.org OCR of these scans
  9.03%. Better than Vision on 38 of 54 pages
  (39 of 54 with vLLM).
- **Training labels**: clean e-texts aligned to scans, the text layers of born-digital textbooks and news bulletins,
  and synthetic pages. **No output of a commercial AI service (Google Cloud Vision, Anthropic Claude, OpenAI models,
  Sarvam) was used as a training label**; those services appear on this card only as comparison rows in the
  evaluation. See Training data.

## Quick start

```bash
pip install "transformers>=5.18" torch torchvision pillow numpy accelerate
```

```python
from huggingface_hub import hf_hub_download
import importlib.util

# ocr_page.py (in this repository) prepares pages exactly as in training and runs greedy decoding
path = hf_hub_download("MuseMesh/sansar-ocr-2b", "ocr_page.py", revision="v0.1.0")
spec = importlib.util.spec_from_file_location("ocr_page", path); ocr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ocr)

model, processor = ocr.load("MuseMesh/sansar-ocr-2b", revision="v0.1.0")      # bfloat16 on a GPU, float32 on CPU
texts = ocr.transcribe(["page_001.jpg", "page_002.jpg"], model, processor, batch=4)
print(texts[0])
```

Or from the command line: `python ocr_page.py --out_dir out/ pages/*.jpg` (one `.txt` per page).

What `ocr_page.py` does, if you want to call transformers directly:

1. **Page image.** Crop near-white outer margins (a dark scanner border stays), then resize with the aspect ratio
   kept so that width x height <= 1,800,000 pixels and both sides are multiples of 32. The model was trained on
   exactly this; much larger or smaller pages are outside what it has seen. One page per request.
2. **Prompt.** The chat template with one image and this text, thinking off (`enable_thinking=False`):

   ```text
   Transcribe all the text printed on this page exactly as printed, in reading order, line by line. Output only the text.
   ```
3. **Decoding.** Greedy (`do_sample=False`), up to 3,072 new tokens, stop at `<|im_end|>` (248046) or
   `<|endoftext|>` (248044). `generation_config.json` sets all of this. Batching needs `padding_side="left"`.

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model = AutoModelForImageTextToText.from_pretrained("MuseMesh/sansar-ocr-2b", dtype=torch.bfloat16).to("cuda").eval()
processor = AutoProcessor.from_pretrained("MuseMesh/sansar-ocr-2b")
msgs = [{"role": "user", "content": [{"type": "image"}, {"type": "text", "text": ocr.PROMPT}]}]
prompt = processor.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
image = ocr.prepare_page("page_001.jpg")                      # margins trimmed, <= 1.8 MP, sides multiple of 32
x = processor(text=[prompt], images=[image], return_tensors="pt").to("cuda")
out = model.generate(**x, max_new_tokens=3072, do_sample=False)
print(processor.tokenizer.decode(out[0, x["input_ids"].shape[1]:], skip_special_tokens=True))
```

**vLLM** (much faster for many pages): load the repository with
`LLM(model="MuseMesh/sansar-ocr-2b", limit_mm_per_prompt={"image": 1}, max_model_len=5672, dtype="bfloat16")`, send
`{"prompt": prompt, "multi_modal_data": {"image": image}}` with the same prompt and page preparation, and
`SamplingParams(temperature=0.0, max_tokens=3072, stop_token_ids=[248046, 248044])`. The vLLM numbers on this card
were measured on the training run's checkpoint with vLLM 0.30; the release files hold the same weights (see Files).

## What the output looks like

Plain text, one printed line per output line, Devanagari as printed (NFC, no ZWJ/ZWNJ), `।` and `॥` as dandas,
digits as printed (Devanagari or Latin). On book pages it tends to leave out running heads, page numbers and
footnotes, because most of its training pages had those painted out (see Training data); do not rely on either
behaviour. Latin-script text (English introductions, IAST) was rare in training and is not evaluated.

## Evaluation

**Bench.** `bench_v1_pages`: 54 pages from 53 archive.org scanned books (mixed print and scan quality), each
paired with the same passage from a clean digital edition of the text, cut to what is printed on that page and
checked page by page. No page of the bench books (nor any page sharing three 16-letter windows with a bench
reference) is in the training or validation data, and the bench was never used to pick a checkpoint.

**Metric.** Letter error rate: edit distance on Devanagari letters and signs only (consonants, vowels, vowel signs,
virama, anusvara, visarga, avagraha; no digits, dandas, Vedic accent marks, punctuation or spaces) divided by the reference's letter
count, with the reference located inside the output (text the reference does not cover, such as a running head the
model wrote out, is not counted against it). Median over the 54 pages, so one ruined page does not decide the score;
the mean is shown too. The same scorer and pages for every engine.

| engine | median letter CER | mean | bench tier "kept" (39) | tier "mid" (15) | hardest third of scans (18) | note |
|---|---:|---:|---:|---:|---:|---|
| Claude Opus 5.5 (Anthropic) | **0.65%** | 1.90% | 0.63% | 1.08% | 2.11% | general LLM, page by page; comparison only |
| **Sansar OCR 2B v0.1.0** (transformers) | **1.05%** | 2.31% | 0.78% | 1.31% | 3.14% | this repository's files and `ocr_page.py`, re-run for the release on an NVIDIA GeForce RTX 3060 |
| **Sansar OCR 2B v0.1.0** (vLLM) | **1.06%** | 2.27% | 0.81% | 1.40% | 3.12% | the training run's own evaluation, A100 |
| Claude Sonnet 5.5 (Anthropic) | **1.14%** | 2.17% | 1.10% | 1.31% | 3.12% | comparison only |
| Google Cloud Vision | **1.69%** | 3.89% | 1.50% | 3.15% | 3.55% | DOCUMENT_TEXT_DETECTION, 2026-10; comparison only |
| Codex gpt-6-astra (OpenAI) | **2.65%** | 3.92% | 2.18% | 3.55% | 6.66% | comparison only |
| archive.org OCR of the same scans | 9.03% | 9.64% | | | | the text most of these books are online with today |
| Qwen3.5-2B, no fine-tuning | **18.54%** | 28.89% | 17.04% | 21.88% | 27.19% | the base model, same prompt |

The Vision, Claude and Codex rows are those services' transcriptions of the same 54 page images (2026-09/10),
scored by the same scorer, shown for comparison only; none of their output was used to train this model. "kept"/"mid"
are the bench's own page-quality tiers; "hardest third" are the 18 pages where the archive.org OCR did worst (a proxy
for scan quality).

- **The release check.** The model in this repository (repackaged: see Files) was re-run on all 54 pages with
  transformers and `ocr_page.py` for this release: median 1.05%, mean 2.31%
  (NVIDIA GeForce RTX 3060, batch 4). The training run's own transformers cross-check of the same weights gave
  1.06%; its vLLM run 1.06%. Different engines and GPUs change a
  few characters on some pages (bfloat16 kernels). Everything is in `eval/`.
- **Small bench.** With 54 pages a median difference of a few tenths of a point has a wide interval; the page-by-page
  count (better than Vision on 39 of 54 pages, vLLM) is the sturdier evidence.
- **The worst pages are bad for every engine** (scan or reference problems, not this model's).
- **Validation.** On the 711-page validation set (31 books, held out by book; the same kinds of sources as
  the training data) the median is 0.25% and the mean 0.93%. It is easier than the bench and not
  comparable to it.
- **Overall CER** including punctuation, digits and spacing is higher: median 3.50% on the bench
  (Vision 4.56%).

### Speed

| GPU | engine | pages per hour (generation only) |
|---|---|---:|
| NVIDIA A100-SXM4-40GB (GCP spot) | vLLM, batch 64 | 9,216 (54 test pages) / 15,104 (711 validation pages) |
| NVIDIA GeForce RTX 3060 | transformers `generate`, batch 4 | 244 (54 test pages) |

About 847-1,035 output tokens per page (vLLM). Start-up (model load, vLLM compile) is not included.

## Training

| | |
|---|---|
| base | Qwen/Qwen3.5-2B (revision `15852e8`), Apache-2.0: hybrid Gated-DeltaNet/attention language model with its vision encoder |
| method | full fine-tune of every weight (vision encoder at a lower learning rate), loss on the transcription only |
| steps | 2,000 x 16 pages = 32,000 page samples, 80.7M tokens seen |
| optimiser | 8-bit AdamW (bitsandbytes), lr 1.5e-5 (vision encoder 5e-6), 3% warmup, bfloat16 autocast over float32 master weights, gradient checkpointing |
| pages | the prompt above + page image (<= 1.8 MP) + label + `<|im_end|>`; at most 6,144 tokens |
| mixture | sampling weights per source (below); the last 15% of samples drawn from the gold sources (twin, textbooks, news) only |
| checkpoint | picked by loss on a source-balanced gold validation subset (276 pages, <= 120 per source), never on the test bench: step 2,000 (val loss 0.0621; 0.1577 at step 200) |
| hardware | 1x NVIDIA A100-SXM4-40GB, Google Cloud spot (a2-highgpu-1g, us-central1-a) |
| time and cost | 7.6 h of VM time for training and the evaluations (1 spot stop; training resumed from its last checkpoint), about $9.9 of spot time |

`training/summary.json` holds every argument and the validation-loss curve; `training/mixture.json` the sample counts;
`training/label_stats.json` the label-set counts and exactly what was excluded.

## Training data

19,377 training pages from 1,057 books, split by book from 711 validation pages (31 books)
and the 54 test pages. Page images and labels are not redistributed here: most of the scans and texts carry no open
licence. Where each label comes from:

| source | train pages | weight | samples drawn | label |
|---|---:|---:|---:|---|
| archive.org scans + a clean e-text of the same work ("twin") | 11,074 | 1.5 | 27,467 | a clean digital edition of the work (Sanskrit Wikisource proofread pages, GRETIL, Muktabodha, sanskritdocuments.org, Ambuda, sanskritsahitya.org, snskrt) aligned to the printed page and cut at its printed line breaks; running heads, page numbers and footnotes are painted out of the image |
| born-digital textbooks (NCERT, Kerala SCERT) | 3,367 | 0.5 | 2,808 | the PDF's own text layer, repaired by rule (split words, doubled signs, reph order); ~1 split word in 100 remains |
| All India Radio Sanskrit news bulletins (2023-2026) | 3,839 | 0.2 | 1,270 | the PDF text decoded from its fonts (the fonts' own glyph tables, and a vocabulary-based decipherment of unmapped glyphs); no OCR; ~1-1.5% character errors expected |
| synthetic pages | 1,097 | 0.3 | 455 | paragraphs from curated open Sanskrit e-text corpora (GRETIL, DCS, SARIT, Muktabodha, DharmaNexus, BORI Mahābhārata, ...) typeset in 1-2 columns with real fonts and degraded (skew, blur, noise, bleed); exact labels |

**No commercial AI service output is training text.** Labels come only from clean e-texts aligned to scans, the
text layers of born-digital textbooks and All India Radio bulletins, and synthetic pages typeset from curated
e-text corpora. Excluded on purpose: page transcriptions made with Google Cloud Vision, Anthropic Claude and OpenAI
Codex (an earlier, internal label set had used them), and synthetic pages typesetting paragraphs from Sarvam's
Vagartha dataset. Where those services were used at all, it was as a check, never as label text: the news-bulletin
decoding was validated against Vision on a sample of pages, and the comparison rows in Evaluation are their
transcriptions of the test pages. archive.org's own OCR is used only to locate the printed lines on twin pages.
Wikisource texts are human-proofread transcriptions by Wikisource volunteers.

All labels are NFC with ZWJ/ZWNJ removed, `|` as `।`, and a colon typed after a letter as visarga. Every training
and validation page that shares three or more 16-letter windows with a test reference was dropped.

## Limitations

- **Printed Devanagari Sanskrit only.** Not trained on manuscripts, handwriting, palm leaves, other scripts or
  Hindi/Marathi pages (some Hindi in the textbooks and news, but it was not evaluated).
- **Reading order** on two-column pages, glossaries, tables and picture captions can be wrong; on scans of two-page
  spreads it can read across. (Fewer such pages were in training than in our earlier internal model, which also
  learnt from Vision's text of glossary and table pages.)
- **Loops and runaways.** On a hard page it can repeat a line until the 3,072-token cap. Check for repeated lines.
- **Page furniture** (running heads, page numbers, footnotes) is sometimes left out and sometimes written out.
- **Not scored**: digits, punctuation, spacing and Vedic accents are outside the letter metric; the overall error
  rate including them is 3.50% (median).
- **It can invent text** on blank pages, figures or very faint scans, as any generative OCR can. It also inherits
  the base model's general behaviour on anything that is not a Sanskrit page.
- **Labels are imperfect**: the twin labels follow another edition of the same work (a few percent of variant
  readings and verse numbers), the textbook layers split words, the news decoding has rare glyph errors. The model
  learnt some of that.

## Versions

Each version is a git tag; `main` is the newest. Pin one with `revision="v0.1.0"`.

| version | date | training run | bench median (transformers / vLLM) | Google Vision |
|---|---|---|---:|---:|
| v0.1.0 | 2026-10-08 | `ocrvlm_v12_clean_q35` | 1.05% / 1.06% | 1.69% |

## Files

| file | what |
|---|---|
| `model.safetensors` | the weights, bfloat16 (the gated-DeltaNet decay and norm parameters in float32 as in the base release); the output head tied to the input embedding |
| `config.json`, `generation_config.json` | architecture; greedy decoding with both stop tokens |
| `tokenizer.json`, `tokenizer_config.json`, `chat_template.jinja`, `processor_config.json` | the base model's tokenizer and processor, unchanged |
| `ocr_page.py` | page preparation, loading and batch transcription (the code above) |
| `eval/bench_v1_scores.json` | per-page and per-group scores of every engine in the table |
| `eval/verification.json`, `eval/verification_pages.json` | the release check: this repository's files re-run on the 54 pages |
| `eval/transcriptions/` | the training run's own outputs for the 54 pages (vLLM and transformers) |
| `eval/*_scores.json`, `eval/*_timing.json` | the training run's evaluation logs (test, validation) |
| `training/summary.json`, `training/mixture.json`, `training/cloud.json`, `training/label_stats.json` | arguments, validation-loss curve, sample counts, machine time, label-set counts |
| `LICENSE`, `LICENSE-CODE`, `LICENSE-QWEN`, `NOTICE`, `CHANGELOG.md` | licences, base-model attribution, version history |

Repackaging against the training checkpoint: the training run saved the tied output head as a second copy of the
input embedding (bit-identical; dropped); `config.json` records `bfloat16` and `use_cache: true` instead of the
training-time `float32`/`false`; `generation_config.json` adds the `<|im_end|>` stop token and greedy decoding. No
weight changed.

## Licence

This release is for research and non-commercial use. The training labels come partly from sources without an open
licence (textbooks, news bulletins, scanned books), used here for research.

- Weights (`model.safetensors`): **CC BY-NC 4.0** (`LICENSE`). Non-commercial use (research, teaching, non-profit
  work) with attribution to "Sansar, Muse Mesh Private Limited".
- Base model: Qwen3.5-2B by Alibaba Cloud, **Apache-2.0** (`LICENSE-QWEN`, `NOTICE`). The tokenizer and processor
  files are the base model's and stay under Apache-2.0.
- Code (`ocr_page.py`): **Apache-2.0** (`LICENSE-CODE`).
- Commercial use: contact kushal@muse-mesh.com.

## Citation

```bibtex
@misc{sansar_ocr_2b_2026,
  title  = {Sansar OCR 2B: printed Sanskrit page OCR},
  author = {Muse Mesh},
  year   = {2026},
  note   = {v0.1.0, fine-tuned from Qwen3.5-2B},
  url    = {https://huggingface.co/MuseMesh/sansar-ocr-2b}
}
```

Contact: kushal@muse-mesh.com


---

## HippoCraft Thai Rec (`dojojin/hippocraft-thai-ocr-rec`)

> Source: [https://huggingface.co/dojojin/hippocraft-thai-ocr-rec/raw/main/README.md](https://huggingface.co/dojojin/hippocraft-thai-ocr-rec/raw/main/README.md)

<p align="center">
  <img src="images/hippocraft-icon-256.png" alt="HippoCraft icon: a woodcut hippo on green" width="140">
</p>

<h1 align="center">HippoCraft Thai OCR recognizer v1</h1>

<p align="center">
  <b>Reads ๙ on old typewritten scans as ๙, not ๕</b><br>
  The Thai OCR recognizer of <a href="https://github.com/dojojin/hippocraft">HippoCraft</a>, a PDF editor that understands Thai<br>
  A fine-tune of iApp's OpenThai recognizer · a drop-in replacement for its <code>rec.onnx</code><br>
  <sub>by DOJOJIN.TECH · <b>English</b> | <a href="README_th.md">ภาษาไทย</a></sub>
</p>

<p align="center">
  
  
  
  
  
  
</p>

---

## ﹒What's new in v1 (22 November 2026)

- **๙ is read as ๙ on old typewritten scans.** OpenThai read the Thai nine as five with 86–92 % confidence on
  royal decrees of 1953–1977, so years and section numbers looked right but were wrong: "พ.ศ. ๒๔๙๖" came out as
  "พ.ศ. ๒๔๕๖", "มาตรา ๙๕" as "มาตรา ๕๕". On pages it was never trained on, v1 reads all 8 nines right (OpenThai: 1).
- **Nothing else drifts.** Accuracy on three hand-typed reference pages goes from 94.44 % to 94.85 %; synthetic Thai
  pages in four scan conditions stay within 0.07 points; three letterpress gazettes read every year right.
- **A drop-in replacement.** Same network, input size and character list as OpenThai's `rec.onnx`.
- **Open weights for further training.** `pytorch/model.safetensors` loads in transformers.
- **In HippoCraft th27.10 and later**, checked on a 450-page decree book on a Windows PC.
- **The story behind it:** [news on dojojin.tech](https://dojojin.tech/news/hippocraft-thai-ocr-huggingface-v1/) (Thai).

<p align="center">
  ![Four typewritten figures from pages never trained on: OpenThai v2.2.0 reads each ๙ as ๕, this model reads them right](images/doc_03.png)
  <br>
  <sub>Pages never trained on (public Royal Gazette scans). ๙ = nine, ๕ = five.</sub>
</p>

## ﹒Known limits

- Trained and measured on one typewritten source. Other typewriters, other scanners and other print may not gain,
  though the letterpress gazettes above did not lose.
- On one letterpress page a row of tone marks detached from its line reads as stray figures: the original model
  read it the same way but scored it just under HippoCraft's speck filter (79.4 against 80); this model scores 87.
- Printed text only, like the original: handwriting and scene text are out of scope.

## ﹒Files

| File | What it is |
|---|---|
| `hippocraft-thai-rec-v1.onnx` | The recognizer (ONNX, opset 17), what HippoCraft loads |
| `rec_dict.txt` | The character list, unchanged from OpenThai |
| `pytorch/model.safetensors`, `pytorch/config.json` | The same weights for further training (transformers `PPOCRV6TinyRecForTextRecognition`, 530 classes) |
| `LICENSE`, `NOTICE` | Apache-2.0, and the notices of OpenThai and PaddlePaddle with what was changed |
| `SHA256SUMS` | Checksums of the files |
| `README_th.md` | This card in Thai |
| `images/` | The HippoCraft icon and the figure above |

## ﹒Use

- **Input** `x`: float32 `[n, 3, 48, w]`, one text line scaled to 48 pixels tall, dark text on white, each channel
  normalized as `(v − 0.5) / 0.5` with `v` in 0–1.
- **Output** `probs`: float32 `[n, t, 530]`, a probability per step and class. Decode with CTC (greedy: take each
  step's best class, merge repeats, drop blanks). Class 0 is the blank, classes 1–528 are the lines of
  `rec_dict.txt` in order, and class 529 is a space.

Text detection is not included: use OpenThai's `det.onnx` (PP-OCRv6-tiny detection) or any line detector.

## ﹒How it was made

- **Start:** OpenThai v2.2.0 `pytorch/rec_weights.pt`. Its PyTorch form was checked against `rec.onnx` on 916
  recognition steps: the same best class at every step, probabilities within 0.00001.
- **Data:** text lines from public Royal Gazette scans (royal decrees of 1953–1977, typewritten), cut as HippoCraft
  cuts them. 198 crops of figures were labelled without the model: the decree's year from the document's bookmarks,
  and section numbers from their running order (มาตรา ๑, ๒, ๓ …). A Thai reader checked every crop holding ๙ or ๕;
  all were right. The scans and crops are not distributed.
- **Keeping the rest:** each step, 32 real lines from the same scans without ๕ or ๙ were read by the original model
  and the fine-tune was held to its readings (KL divergence, weight 40), so letters and other figures read as before.
- **Settings:** head and last backbone stage only, 400 steps, AdamW, learning rate 3e-5, batches of 16 crops (half
  holding a ๙), light augmentation (width ±15 %, thicker ink, ±2 px shift, noise). About two minutes on an Apple
  laptop GPU.
- **What was hard:** ten rounds; round 8 is this model. The model is confidently wrong, so its own readings cannot be
  the labels. One round fixed ๙ but turned ๘ into ๗ on letterpress gazettes (๒๔๘๘ → ๒๔๗๘), caught only by testing
  documents from another source. Training the last layer alone turned ๕ into ๙ instead.
- **Held out:** three decrees with hand-typed reference text (pages 1, 180 and 420 of the set) and two more decrees
  were never trained on.

## ﹒Evaluation

Read through HippoCraft's full OCR pipeline (detection, line handling, filters), not on crops alone.

| Test | OpenThai v2.2.0 | This model |
|---|---|---|
| 3 hand-typed reference pages (1,923 characters), accuracy | 94.44 % | **94.85 %** |
| ๙ read as ๙ on those pages (8 in the text) | 1 | **8** |
| ๕ read where the text has ๙ | 7 | **0** |
| Synthetic Thai test pages, 4 scan conditions (clean 200 dpi, 150 dpi, JPEG, 2° skew), character error | — | within 0.07 points of the original |
| Three letterpress Royal Gazette decrees (1933, 1938, 1945), changes against a reader's transcription | — | 4 better, 3 worse; every year read right |

## ﹒Licence and thanks

Apache-2.0. Copyright iApp Technology (OpenThai); PP-OCRv6 © PaddlePaddle Authors; modifications © 2026
DOJOJIN.TECH. See `NOTICE` for what was changed. OpenThai and iApp did not make or review this version.

Thank you to **iApp Technology / OpenThai** for the original Thai OCR model and for publishing its weights for further
training, to **PaddlePaddle** for PP-OCRv6, and to **Hugging Face** for hosting it. The HippoCraft icon is
DOJOJIN.TECH's own.


---

## TIES-IndicOCR-Omni-v1 (`TIESresearch/TIES-IndicOCR-Omni-v1`)

> Source: [https://huggingface.co/TIESresearch/TIES-IndicOCR-Omni-v1/raw/main/README.md](https://huggingface.co/TIESresearch/TIES-IndicOCR-Omni-v1/raw/main/README.md)

# TIES-IndicOCR-Omni v1

Updated public release: 2026-11-11.

A single deployable Hugging Face model repository and inference API routing across
32 Indic OCR specialists. This package covers printed, handwritten, and scene-text
word crops and preserves each trained checkpoint instead of performing unsafe weight averaging.

**[Open the browser demo](https://huggingface.co/spaces/TIESresearch/TIES-IndicOCR-Omni-Demo)** — inference runs locally in the visitor's browser; uploaded images are not sent to a server.

## Architecture

This is a **routed mixture of experts**, not one averaged neural checkpoint. The caller supplies
an ISO language code and modality; the runtime lazily loads the corresponding ONNX expert.
This is the deployable consolidation format because a literal weight fusion was benchmarked and
failed (Hindi test subset CER 1.0000 versus 0.0998 for the specialist).

## Usage

```bash
pip install -r requirements.txt
python inference.py page.png --language hi --modality handwritten --page --model-dir .
```

Python:

```python
from inference import TIESIndicOCROmni
model = TIESIndicOCROmni(".")
result = model.predict("image.png", language="hi", modality="handwritten")
page = model.predict_page("page.png", language="hi", modality="handwritten")
```

`predict()` accepts a cropped word or short line. `predict_page()` applies the shared
page-to-line detector, line-to-word segmenter, word OCR pass, and reading-order reconstruction.

## Expert evaluation

Metrics below are each expert's held-out test CER. They are not a single aggregate Omni score.
Routes marked `experimental` have CER >= 0.50 and should not be used for production claims.

| Language | Modality | Dataset | Test CER | Status |
|---|---|---|---:|---|
| bn | Handwritten | IIIT-INDIC-HW-WORDS-Bengali | 0.0685 | validated |
| as | Printed | Mozhi-Assamese | 0.0092 | validated |
| bn | Printed | Mozhi-Bengali | 0.0075 | validated |
| gu | Printed | Mozhi-Gujarati | 0.0175 | validated |
| pa | Printed | Mozhi-Punjabi | 0.0070 | validated |
| hi | Printed | Mozhi-Hindi | 0.0123 | validated |
| kn | Printed | Mozhi-Kannada | 0.0117 | validated |
| ml | Printed | Mozhi-Malayalam | 0.0079 | validated |
| mr | Printed | Mozhi-Marathi | 0.0064 | validated |
| mni | Printed | Mozhi-Manipuri | 0.0132 | validated |
| or | Printed | Mozhi-Oriya | 0.0194 | validated |
| ur | Printed | Mozhi-Urdu | 0.9697 | experimental |
| gu | Handwritten | IIIT-INDIC-HW-WORDS-Gujarati | 0.0696 | validated |
| pa | Handwritten | IIIT-INDIC-HW-WORDS-Punjabi | 0.0398 | validated |
| hi | Handwritten | IIIT-Indic-HW-UC-Hindi-curated | 0.1011 | validated |
| kn | Handwritten | IIIT-INDIC-HW-WORDS-Kannada | 0.0172 | validated |
| ml | Handwritten | IIIT-INDIC-HW-WORDS-Malayalam | 0.0312 | validated |
| or | Handwritten | IIIT-INDIC-HW-WORDS-Oriya | 0.0876 | validated |
| te | Handwritten | IIIT-INDIC-HW-WORDS-Telugu | 0.0900 | validated |
| ur | Handwritten | IIIT-INDIC-HW-WORDS-Urdu | 0.1240 | validated |
| bn | Scene Text | IndicSTR12-Bengali | 1.0000 | experimental |
| as | Scene Text | IndicSTR12-Assamese | 1.0000 | experimental |
| gu | Scene Text | IndicSTR12-Gujarati | 1.0000 | experimental |
| pa | Scene Text | IndicSTR12-Punjabi | 0.9399 | experimental |
| hi | Scene Text | IndicSTR12-Hindi | 0.9375 | experimental |
| kn | Scene Text | IndicSTR12-Kannada | 1.0000 | experimental |
| ml | Scene Text | IndicSTR12-Malayalam | 1.0000 | experimental |
| mr | Scene Text | IndicSTR12-Marathi | 1.0000 | experimental |
| or | Scene Text | IndicSTR12-Oriya | 1.0000 | experimental |
| ta | Scene Text | IndicSTR12-Tamil | 1.0000 | experimental |
| te | Scene Text | IndicSTR12-Telugu | 1.0000 | experimental |
| ur | Scene Text | IndicSTR12-Urdu | 1.0000 | experimental |

## Provenance and license

The original experts were trained on CC BY 4.0 datasets catalogued by
[IL-OCR at IIIT Hyderabad](https://ilocr.iiit.ac.in/dataset/). The updated Hindi handwriting
expert also uses the IIIT Indic-HW-UC archive under dataset rights and permissions confirmed by
TIESresearch. Exact routes and metrics are recorded in `model_index.json`. This repository contains
model weights and inference code only; source training images, user uploads, and correction crops
are not included.

The Hindi handwriting route uses a confidence cutoff of 0.65, selected on 50 development pages.
On a separate 150-page DohaScript subset it reduced end-to-end CER/WER from 0.7394/1.1452 for the
previous expert to 0.4953/0.9138. A final 200-page audit of the exact deployed preprocessing scored
0.5137/0.9035. Other routes do not inherit this cutoff without calibration.

## External public evaluation

The complete live pipeline was evaluated on the CC BY 4.0
[IndicDLP block-level public sample](https://huggingface.co/datasets/onath/indicdlp-eval-set-22-sample),
which was not used to train the weights in this release. All 110 images covered by an available
printed expert completed without a processing failure. Aggregate CER/WER was 0.2553/0.5133.

| Language | Images | CER | WER |
|---|---:|---:|---:|
| Assamese | 10 | 0.2481 | 0.7456 |
| Bengali | 10 | 0.3481 | 0.7651 |
| Gujarati | 10 | 0.1105 | 0.2720 |
| Hindi | 10 | 0.0957 | 0.3042 |
| Kannada | 10 | 0.0882 | 0.2906 |
| Malayalam | 10 | 0.6965 | 0.9172 |
| Manipuri | 10 | 0.9281 | 0.9720 |
| Marathi | 10 | 0.2350 | 0.6326 |
| Odia | 10 | 0.0772 | 0.3093 |
| Punjabi | 10 | 0.2255 | 0.5378 |
| Urdu | 10 | 1.0000 | 1.0000 |

The correction records produced while reviewing this benchmark are not part of the published
weights. They remain subject to separate replay training and holdout evaluation.

## Limitations

- Language and modality are explicit routing inputs; automatic routing is not included.
- Full-page segmentation is heuristic and should be evaluated separately for each document style.
- Printed Manipuri currently has a Meitei Mayek versus Bengali-script vocabulary mismatch.
- Printed Urdu returned no usable text on the external public sample and requires retraining.
- Scene-text specialists currently require further training where marked.
- Accuracy varies substantially by language and modality; inspect the table before deployment.

