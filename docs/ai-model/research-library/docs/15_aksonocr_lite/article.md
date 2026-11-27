# AksonOCR-Lite: Thai Grapheme-Cluster CTC ONNX Pipeline & Benchmarks

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Remtir | GitHub (`README`, `MODEL_CARD`, `BENCHMARKS`)
> - **แหล่งต้นทางออนไลน์:** [https://github.com/Remtir/AksonOCR-Lite](https://github.com/Remtir/AksonOCR-Lite)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - ไปป์ไลน์ 7 โมดูล ONNX (~81M) ที่ใช้ **`PP-OCRv6_tiny_rec` (1.5M / 4.5 MB)** อ่านก้อน **2,455 คลาส** (2,149 คลัสเตอร์ไทย)
>   - ความเร็ว `8.1 ms/บรรทัด CPU` (`1.48 วิ/หน้า`), `MDPBench-th 85.6` (`--dewarp`), `pv_hi 88.6% exact`
>   - แหล่งอ้างอิงสำคัญสำหรับ **Width Bucketing (`bucket=16`), Padding Cutoff และ 180° Flip Check**

---
## README (`Remtir/AksonOCR-Lite`)

> Source: [https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/README.md](https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/README.md)

<p align="center">
  ![AksonOCR](images/doc_01.svg)
</p>

<h1 align="center">AksonOCR-Lite</h1>

<p align="center">
  <a href="https://aksonocr.com/lite-demo"></a>
</p>

<p align="center">
  <a href="https://github.com/Remtir/AksonOCR-Lite/actions/workflows/ci.yml"></a>
  <a href="LICENSE"></a>
  
  
  <a href="https://huggingface.co/Remtir/AksonOCR-Lite"></a>
</p>
<p align="center">
  
  <a href="BENCHMARKS.md"></a>
  <a href="BENCHMARKS.md"></a>
  <a href="BENCHMARKS.md"></a>
  
</p>

Fast, open-source **Thai document OCR** with a grapheme-cluster CTC recognizer. Turns PDFs and images into
Markdown, plain text or JSON with layout blocks, reading order, text-line boxes and tables. Runs on
**ONNX Runtime**, on CPU or GPU, with no PyTorch or Paddle install.

> [!TIP]
> **[Try it in your browser →](https://aksonocr.com/lite-demo)** Upload a page image or PDF (up to 7 MB) and see the
> Markdown, layout and tables. No install.

> **81M params, runs on CPU:** ~3× faster per page than 2B-param OCR VLMs on a GPU, and more accurate than VLMs
> on average across MDPBench, ThaiOCRBench and SEA-DocBench ([benchmarks](BENCHMARKS.md)).

```bash
pip install git+https://github.com/Remtir/AksonOCR-Lite
aksonocr invoice.pdf > invoice.md
```

<sub>The PyPI package (`pip install aksonocr-lite`) is coming soon; until then, install from GitHub as above.</sub>

- **Thai first:** the text recognizer is trained for Thai (with English), predicting whole grapheme clusters
  so stacked vowels and tone marks come out in the right order.
- **Document structure:** 25 layout classes (titles, paragraphs, tables, figures, headers/footers, ...) and
  reading order from PP-DocLayoutV3; tables become HTML with row/column spans.
- **Photos too:** page-orientation correction, upside-down line detection, and optional page dewarping.
- **Light:** about 330 MB of weights by default (≈620 MB with dewarping), fetched from the Hugging Face Hub on first run.

<p align="center">
  ![Layout blocks and text lines on a Thai government letter](images/doc_02.gif)
  ![Layout blocks and text lines on a handwritten page photo](images/doc_03.gif)
  ![Layout blocks and text lines on a financial statement](images/doc_04.gif)
</p>
<p align="center"><sub>Layout blocks in reading order, table cells (TATR grid), then detected text lines. Made with <code>tools/visualize_gif.py</code>.</sub></p>

## Benchmarks

**MDPBench-th 85.6** with `--dewarp` (79.5 default) · **ThaiOCRBench DP 0.640** · **SEA-DocBench-th text NED 0.058**
· **1.5 s per page on CPU only**.

<p align="center">
  ![Accuracy of AksonOCR-Lite vs 12 other Thai OCR systems: average of MDPBench-th, ThaiOCRBench Document parsing and SEA-DocBench-th](images/doc_05.png)
</p>

<p align="center">
  ![Speed of AksonOCR-Lite vs three VLMs, average over three benchmarks: seconds per page one at a time, pages per second batched](images/doc_06.png)
</p>

Averages over MDPBench-th, ThaiOCRBench Document parsing and SEA-DocBench-th.
**[Full benchmark →](BENCHMARKS.md)** per-benchmark charts, default vs `--dewarp`, speed tables, text recognition
only.

## Requirements

| | |
|---|---|
| **Python** | 3.10 or newer (CI tests 3.10 and 3.13) |
| **OS** | Linux, macOS (Apple Silicon). Windows is untested so far. |
| **Hardware** | Any x86-64 or ARM64 CPU. No GPU needed; NVIDIA GPU optional (see [GPU](#gpu)). |
| **RAM** | about 1.3 GB peak for one page, about 2.8 GB with `--dewarp` |
| **Disk** | about 330 MB of model weights, plus 290 MB for `--dewarp`, in the Hugging Face cache (`~/.cache/huggingface`) |
| **Network** | only on first run, to download the weights. Use [`AKSONOCR_WEIGHTS`](#offline--custom-weights) for fully offline machines. |

No PyTorch, Paddle or system packages are needed. `pip` installs everything else: `onnxruntime`, `numpy`,
`opencv-python-headless`, `pillow`, `pypdfium2` (PDF rendering), `pyclipper`, `shapely` and `huggingface_hub`.

For the GPU build (`onnxruntime-gpu`): an NVIDIA driver with CUDA 12 and cuDNN 9, the versions current
`onnxruntime-gpu` wheels are built against.

## Usage

### Command line

```bash
aksonocr page.jpg                        # Markdown to stdout
aksonocr report.pdf --out out/           # out/report.md (every page of the PDF)
aksonocr scan.png -f json -o out/        # boxes, blocks, lines, confidences
aksonocr photo.jpg --dewarp              # flatten a photographed / curled page
aksonocr doc.pdf --device cpu --dpi 200 --max-pages 10
```

### Python

```python
import aksonocr_lite

conv = aksonocr_lite.load()                 # device="auto" | "cpu" | "cuda", dewarp=False, tables=True, ...
for page in conv.convert("report.pdf"):     # path, bytes, PIL.Image or BGR numpy array
    print(page.markdown)
    for block in page.blocks:               # reading order
        print(block.label, block.bbox, block.text or block.html)
    for line in page.lines:
        print(line.text, line.confidence, line.poly)

lines = conv.ocr(bgr_image)                  # text lines only, no layout
```

`Page` fields: `markdown`, `text`, `blocks` (`label`, `bbox`, `score`, `order`, `text`, `html`, `line_ids`),
`lines` (`text`, `confidence`, `bbox`, `poly`), `rotation`, `dewarped`, `width`, `height`, `timings`.
All coordinates are in the pixel space of the (rotated, dewarped) page image.

### GPU

The default install runs on CPU, on Linux and macOS (Apple Silicon). For CUDA, swap ONNX Runtime for its GPU build:

```bash
pip uninstall -y onnxruntime && pip install onnxruntime-gpu
```

`device="auto"` then picks CUDA. Inputs have variable shapes, so the CPU path is often just as fast for
single pages; the GPU pays off mostly with dewarping and large batches.

### Offline / custom weights

Set `AKSONOCR_WEIGHTS=/path/to/dir` to load models from a local folder instead of the Hub. It must contain
`layout.onnx det.onnx doc_ori.onnx textline_ori.onnx rec.onnx rec_charset.json tatr.onnx`, plus
`dewarp_mask.onnx dewarp_grid.onnx` for `--dewarp`.

## How it works

```
page image ─┬─ (dewarp: MonkeyOCRv2 preprocessor)            optional
            ├─ page orientation: PP-LCNet doc_ori             0/90/180/270
            ├─ layout + reading order: PP-DocLayoutV3        ┐
            ├─ text lines: PP-OCRv6_medium_det (DB)           │ run on the same page
            │    └─ line orientation (PP-LCNet textline_ori)  │
            │    └─ recognition: AksonOCR Thai CTC (+180° re-read, keeps the more confident reading)
            ├─ tables: re-detect text in the crop → TATR v1.1 grid → fill cells with OCR lines → HTML
            └─ merge: each line → the layout block holding its centre (nearest block as fallback),
                      blocks in reading order → Markdown
```

### Thai recognizer: grapheme-cluster CTC

Thai stacks vowels and tone marks on the consonant, so one glyph can be 2–3 code points (ผู้ = ผ + ู + ้).
Instead of emitting them one by one, the recognizer predicts the **whole cluster as one token**.

<p align="center">
  ![Step by step: the recognizer](images/doc_07.gif)
</p>
<p align="center"><sub>Real CTC output of the recognizer on a photographed line; made with <code>tools/cluster_gif.py</code>.</sub></p>

- **Correct order, always:** marks inside a cluster always come out in Unicode order, never swapped.
- **No impossible output:** only real clusters are in the vocabulary (2,149 of 2,455 classes).
- **Shorter sequence:** one token per glyph (15 vs 22 on the line above).
- **Tiny and fast:** 1.5M parameters, 88.6% exact match at 8 ms per line on one CPU thread
  ([comparison](BENCHMARKS.md#text-recognition-only)).

Details worth knowing:

- Text in tables is read by the Thai recognizer, not by the table model: TATR only provides the grid.
- The detector often boxes a lone Thai vowel or tone mark; such fragments are dropped before recognition.
- Lines are batched only with lines of nearly the same width. Padding changes the recognizer's
  attention and cost about 3 points of exact-match accuracy when widths were mixed freely.

## Limitations

- **Photographed pages are harder than digital ones.** On MDPBench-th the default pipeline scores 89.5 on digital
  pages but 76.2 on photos (curl, shadow, glare, perspective). `--dewarp` brings photos to 84.3 at about twice the
  weights and extra time per page; very dark, folded or blurred photos still lose text.
- **Handwriting is weak.** The recognizer was trained for printed Thai and English; handwritten notes and
  filled-in forms come out with many errors.
- **No formula or picture understanding.** Math is read as plain text lines (no LaTeX). Figures and charts
  become `<figure>` blocks holding only the text printed in them, with no description of the picture.
- **Dense multi-column layouts** such as newspapers often get the reading order or column split wrong.
- **Thai and English only.** Other scripts and vertical text are not supported.

## Models and licenses

| Stage | Model | License |
|---|---|---|
| Layout + reading order | [PP-DocLayoutV3](https://huggingface.co/PaddlePaddle/PP-DocLayoutV3_onnx) | Apache-2.0 |
| Text detection | [PP-OCRv6_medium_det](https://huggingface.co/PaddlePaddle/PP-OCRv6_medium_det_onnx) | Apache-2.0 |
| Page / line orientation | [PP-LCNet_x1_0_doc_ori](https://huggingface.co/PaddlePaddle/PP-LCNet_x1_0_doc_ori_onnx), [textline_ori](https://huggingface.co/PaddlePaddle/PP-LCNet_x1_0_textline_ori_onnx) | Apache-2.0 |
| Text recognition | AksonOCR Thai recognizer (fine-tuned PP-OCRv6_tiny_rec), [model card](MODEL_CARD.md) | Apache-2.0 |
| Table structure | [Table Transformer v1.1-all](https://huggingface.co/microsoft/table-transformer-structure-recognition-v1.1-all) (Microsoft) | MIT |
| Dewarping (optional) | [MonkeyOCRv2](https://github.com/Yuliang-Liu/MonkeyOCRv2) document preprocessor | Apache-2.0 |

All weights download from one Hugging Face repo, [Remtir/AksonOCR-Lite](https://huggingface.co/Remtir/AksonOCR-Lite);
the PaddlePaddle models there are unmodified copies of the official ONNX exports linked above.
The code is Apache-2.0 ([LICENSE](LICENSE)); third-party attributions are in [NOTICE](NOTICE). Every model
is permissively licensed, so AksonOCR-Lite can be used commercially. PDFs are rendered with pypdfium2
(Apache-2.0/BSD), not PyMuPDF (AGPL).

## Development

```bash
pip install -e .[dev]
pytest -m "not e2e"          # unit tests, no weights needed
pytest                       # + end-to-end test (downloads weights)
```

`tools/` holds the scripts that produced the ONNX files (they need Paddle/PyTorch and are not part of the
package): `export_tatr.py`, `export_dewarp.py`.

## Acknowledgements

AksonOCR-Lite stands on open work from many teams:

- [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) (PaddlePaddle): PP-DocLayoutV3, PP-OCRv6 detection and
  the tiny recognizer the Thai model was fine-tuned from, PP-LCNet orientation models, and the DB / CTC
  post-processing this code ports.
- [Table Transformer](https://github.com/microsoft/table-transformer) (Microsoft) for table structure.
- [MonkeyOCRv2](https://github.com/Yuliang-Liu/MonkeyOCRv2) for the page dewarping preprocessor.
- [ONNX Runtime](https://onnxruntime.ai) and [pypdfium2](https://github.com/pypdfium2-team/pypdfium2), which make
  a framework-free install possible.
- The benchmark authors: [MDPBench](https://github.com/Yuliang-Liu/MultimodalOCR) (with the OmniDocBench
  evaluator), [ThaiOCRBench](https://github.com/scb-10x/ThaiOCRBench) and
  [SEA-Vision / SEA-DocBench](https://huggingface.co/datasets/xingranzhao/SEA-Vision).

## Citation

```bibtex
@software{aksonocr_lite,
  author = {Jaknamon, Teetouch},
  title  = {AksonOCR-Lite: Thai Document OCR with Grapheme-Cluster CTC Recognition},
  version = {1.0.0},
  year   = {2026},
  url    = {https://github.com/Remtir/AksonOCR-Lite}
}
```


---

## Model Card (`MODEL_CARD.md`)

> Source: [https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/MODEL_CARD.md](https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/MODEL_CARD.md)

# AksonOCR-Lite models

Weights used by the [AksonOCR-Lite](https://github.com/Remtir/AksonOCR-Lite) package
(`pip install git+https://github.com/Remtir/AksonOCR-Lite`). Everything here runs on ONNX Runtime; nothing needs PyTorch or Paddle.

| File | What it is | Origin | License |
|---|---|---|---|
| `rec.onnx`, `rec_charset.json` | Thai + English text-line recognizer (ours) | fine-tuned from PaddlePaddle `PP-OCRv6_tiny_rec` | Apache-2.0 |
| `tatr.onnx` | table structure (rows, columns, headers, spans) | `microsoft/table-transformer-structure-recognition-v1.1-all`, converted | MIT |
| `dewarp_mask.onnx`, `dewarp_grid.onnx` | page segmentation + dewarping grid (optional) | MonkeyOCRv2 document preprocessor, converted | Apache-2.0 |
| `layout.onnx`, `det.onnx`, `doc_ori.onnx`, `textline_ori.onnx` | layout, text detection, page / line orientation | PaddlePaddle `PP-DocLayoutV3`, `PP-OCRv6_medium_det`, `PP-LCNet_x1_0_doc_ori` / `textline_ori` ONNX exports, unmodified copies | Apache-2.0 |

## Recognizer (`rec.onnx`)

- **Architecture:** PP-OCRv6 tiny (PPLCNetV4 backbone + SVTR neck) with a CTC head. About 1.5M parameters, 4.5 MB.
- **Output vocabulary:** 2,455 classes. Thai is predicted as *grapheme clusters* (a consonant together with its
  upper/lower vowels and tone marks is one class), so stacked marks cannot come out in the wrong order;
  `rec_charset.json` maps each class index straight to its output string.
- **Input:** BGR line crop resized to height 48 (width kept proportional, max 3200), scaled to [-1, 1].
- **Training data:** Thai and English text lines. The training data and recipe are not released.

### Line-level accuracy (exact match, %)

| Split | Lines | Exact | Notes |
|---|---:|---:|---|
| printed, documents (`pv_hi_doc`) | 184 | 87.5 | in-house, labels agreed by 3+ of 4 independent readers |
| printed, photos (`pv_hi_photo`) | 285 | 89.1 | same |
| SROIE receipts (test) | 1,500 | 48.9 | labels are ALL CAPS, images are mixed case, so case errors count as misses |

Measured on the ONNX export with the package's own batching (`Recognizer`, bucket 16, no 180° flip).

### Limitations

- Handwriting is weak; the model targets printed text.
- Common remaining confusions are Thai look-alikes: ต/ด, ค/ด, ่/้, ั/ิ, ส/ล, น/บ, ข/บ, ช/ซ.
- Vertical text and non-Thai/English scripts are not supported.

## Conversion

`tools/export_tatr.py` and `tools/export_dewarp.py` in the code repository reproduce the TATR and dewarp ONNX
files. Every export, the recognizer's included, was checked against the original framework on real inputs
(max abs difference on probabilities ~1e-4 for the recognizer, ~1e-5 for TATR; dewarped pixels within 1 grey
level on average).


---

## Benchmarks (`BENCHMARKS.md`)

> Source: [https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/BENCHMARKS.md](https://raw.githubusercontent.com/Remtir/AksonOCR-Lite/main/BENCHMARKS.md)

# AksonOCR-Lite benchmarks

[← back to README](README.md)

All numbers on this page: AksonOCR-Lite against 12 other Thai OCR systems (Typhoon OCR V2/1.5, OpenThai2.0,
Nemotron 3.5 Parse, dots.mocr, Chandra OCR 2, Surya OCR 2.5, Indra OCR, Gemini 4 Hydrogen, Claude Haiku 5.5), each
run as its authors recommend and scored by the same official scorers. How every system was run, and every column:
[bench/RESULTS.md](bench/RESULTS.md) (accuracy) and [bench/SPEED.md](bench/SPEED.md) (speed). Scripts:
[`bench/`](bench/). Logos (from each maker's Hugging Face profile) are trademarks of their owners and only identify
the system.

- [AksonOCR-Lite: default vs `--dewarp`](#aksonocr-lite-default-vs---dewarp)
- [Accuracy](#accuracy): average, MDPBench-th, ThaiOCRBench DP, SEA-DocBench-th
- [Speed](#speed): average, per benchmark
- [Text recognition only](#text-recognition-only)

## AksonOCR-Lite: default vs `--dewarp`

**MDPBench, Thai (160 pages: 40 digital, 120 photographed)**, official scorer:

| Setting | Overall ↑ | Digital ↑ | Photo ↑ |
|---|---:|---:|---:|
| `--dewarp` (recommended for photos) | **85.6** | 89.5 | 84.3 |
| default (no dewarp) | 79.5 | 89.5 | 76.2 |

With `--dewarp`, pages that already fill the image (scans, born-digital) are left unwarped; only photos with
background around the page are flattened.

| Benchmark | Metric | default | `--dewarp` |
|---|---|---:|---:|
| [ThaiOCRBench](https://github.com/scb-10x/ThaiOCRBench) — Document parsing (211 samples) | STEDS ↑ | 0.640 | **0.641** |
| [SEA-DocBench](https://huggingface.co/datasets/xingranzhao/SEA-Vision), Thai (1,506 pages) | text NED ↓ | **0.0580** | 0.0595 |
| SEA-DocBench, Thai | table TEDS ↑ | 0.749 | **0.757** |

## Accuracy

### Average of the three benchmarks

Three scores on a 0–100 scale, averaged: MDPBench-th (overall: 40 digital + 120 photographed pages), ThaiOCRBench Document parsing (×100; the better
of its two modes, item question / page parse) and SEA-DocBench-th text accuracy (100 − NED×100).

![Accuracy, average of three benchmarks](images/doc_08.png)

### MDPBench-th

![MDPBench-th, overall](images/doc_09.png)

### ThaiOCRBench, Document parsing

![ThaiOCRBench Document parsing](images/doc_10.png)

### SEA-DocBench-th

![SEA-DocBench-th text error](images/doc_11.png)

Speed vs accuracy as a scatter plot: [speed_accuracy_light.png](assets/charts/speed_accuracy_light.png).

## Speed

Default settings (no dewarp), timed end to end on each benchmark's pages: MDPBench-th 160 pages, ThaiOCRBench DP 211,
SEA-DocBench-th 151 (every 10th page). One at a time: AksonOCR-Lite 1 process × 16 threads, VLMs 1 request.
Batched: AksonOCR-Lite 16 single-thread processes on the CPU, VLMs vLLM with up to 256 requests in flight on one
RTX 5090. CPU: EPYC 7763.

### Average of the three benchmarks

![Speed, average of three benchmarks](images/doc_12.png)

| System | Hardware | s / page, one at a time | pages / s, batched |
|---|---|---:|---:|
| **AksonOCR-Lite** | CPU only (EPYC 7763) | **1.48** | **1.76** |
| **AksonOCR-Lite** | RTX 5090 (`--device cuda`) + CPU recognizer | **1.08** | – |
| OpenThai2.0-OCR-Markdown | RTX 5090, vLLM | 4.14 | 4.88 |
| Typhoon OCR V2 0.8B | RTX 5090, vLLM | 4.17 | 2.14 |
| Typhoon OCR V2 2B | RTX 5090, vLLM | 5.11 | 1.23 |

### MDPBench-th

![Speed on MDPBench-th pages](images/doc_13.png)

### ThaiOCRBench, Document parsing

![Speed on ThaiOCRBench pages](images/doc_14.png)

### SEA-DocBench-th

![Speed on SEA-DocBench-th pages](images/doc_15.png)

Per-benchmark tables, median/p90, per-stage split and token rates: [bench/SPEED.md](bench/SPEED.md).

## Text recognition only

The recognizer alone against the other Thai CPU line recognizer,
[OpenThai2.0-OCR-Text](https://huggingface.co/iapp/OpenThai2.0-OCR-Text), on the same 469 pre-cut line crops
(internal printed-line set, 184 document + 285 photo lines), no detection or layout, CPU only
([`bench/rec_bench.py`](bench/rec_bench.py)). AksonOCR-Lite here is the recognizer without its 180° re-read, which is
meant for upside-down lines in full pages; with it: [bench/SPEED.md](bench/SPEED.md#text-recognition-only).

![Text recognition only](images/doc_16.png)

| Recognizer | exact match % ↑ | character error (NED×100) ↓ | ms / line, 1 thread ↓ | lines / s, 16 processes ↑ |
|---|---:|---:|---:|---:|
| **AksonOCR-Lite** | **88.6** | **1.15** | **8.1** | **1,800** |
| OpenThai2.0-OCR-Text (OpenVINO) | 38.1 | 12.10 | 10.9 | 1,187 |

