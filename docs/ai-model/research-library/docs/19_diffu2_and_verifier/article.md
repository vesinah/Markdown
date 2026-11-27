# diffu2 (MOSS-Image 2 MP Synthesis) & diffu-minicpm-ocr-htr-jev (Render-Back Verifier)

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Borg93 / Gabriel | GitHub & Hugging Face (พ.ย. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://github.com/Borg93/diffu2](https://github.com/Borg93/diffu2)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - **`diffu2`:** MOSS-Image 5B DiT + Frozen Qwen3.5-9B สร้างหน้าลายมือ 2 MP จาก PAGE/ALTO + หน้าตัวอย่าง; ทำ 8-Step LoRA Distillation เหลือ 8 รอบ DiT
>   - **`diffu-minicpm-ocr-htr-jev`:** เทรนบน **3.0M คู่** เพื่อเทียบภาพตัดบรรทัด `H=48` กับภาพข้อความเรนเดอร์กลับ
>   - ผลประเมินสำคัญ: จับ Gross Error (`คำหาย/บรรทัดเลื่อน`) ได้แม่นถึง **`0.988 AUROC`** แต่จับผิดละเอียด ~5% CER ได้เพียง `0.624 AUROC`

---
## diffu2 README (`Borg93/diffu2`)

> Source: [https://raw.githubusercontent.com/Borg93/diffu2/main/README.md](https://raw.githubusercontent.com/Borg93/diffu2/main/README.md)

# Diffu

Synthetic archive pages with ground truth, to train page-reading vision-language models end to end (Unlimited-OCR 2,
with MiniCPM-OCR as the crop control): millions of whole pages, each from a layout (a PAGE or ALTO file, or boxes), a
text and a sample page whose paper, scan and pen it takes. Every page comes with its labels (ALTO and PAGE XML, and
the page readers' own formats); every drawn line is read back by an HTR model and the labels mark the lines that came
out wrong.

The pages are drawn by **MOSS-Image** (Apache-2.0): our own implementation around its released weights, and our own
full fine-tune of its DiT.

## What works today

- **The model**: [Gabriel/diffu-moss-above](https://huggingface.co/Gabriel/diffu-moss-above), a full fine-tune of
  MOSS-Image's DiT on Swedish archival handwriting of the 16th to 19th centuries. It draws a whole page at 2 MP from a
  layout (every line's exact text and box) and a sample page whose tokens are placed above the page's. The text is
  written as given, the paper and the kind of scan follow the sample, the ink and the pen in part; the hand's letter
  forms mostly do not follow yet. What was measured: [docs/MOSS_RUNS.md](docs/MOSS_RUNS.md).
- **The demo Space**: [Gabriel/diffu-archive-pages](https://huggingface.co/spaces/Gabriel/diffu-archive-pages)
  (Gradio on ZeroGPU, private while it is tested), its source in `packages/studio/space`: a page editor of boxes and
  text, a sample page, the page drawn and read back, its ALTO and PAGE labels returned.
- **Distillation** (`diffu-moss-distill`): LoRA students that draw a page in 8 steps without guidance; with `--swap` a
  share of the samples come from another page. The Space's fast mode draws with the first student.
- **Faster drawing**, each an option of the draw settings and off by default: compiled joint blocks, MXFP8 (Blackwell
  GPUs), AOTInductor packages (`diffu-moss-aoti`), step caches and the UniPC sampler.
  [docs/INFERENCE.md](docs/INFERENCE.md), section 12.
- **The readers** (`packages/htr_train`): training and scoring the page and line readers the pages are made for, and
  curating real scans with machine-made labels into training sets (`packages/curate`).

Not done yet: generation at scale. `packages/runner` (Ray Data, Lance) is written and waits until testing on one
machine is finished. Open work: [TODO.md](TODO.md).

## The repo

A uv workspace of seven members under `packages/` (the root is the workspace alone), and one package outside it.
Everything that draws is a Modular Diffusers pipeline: our blocks around a model's own.

- **`packages/core`** (diffu-core): what every member shares about a model directory: its model index and loading its
  components.
- **`packages/moss`** (diffu-moss): MOSS-Image: our DiT and blocks, `diffu-moss-init` (a model directory), the
  reference training (`diffu-moss-cache-pairs`, `diffu-moss-train-ref`, `diffu-moss-export-ref`), `diffu-moss-distill`,
  hand LoRAs as PEFT adapters (`diffu-moss-convert-lora`), the speed options, `diffu-moss-aoti` and
  `diffu-moss-export-hf`. [docs/MOSS.md](docs/MOSS.md)
- **`packages/page`** (diffu-page): a page as data (layouts, crops, labels), captions, read-back and the judge, the
  page and crop pipelines, the set builders; `diffu-generate`, `diffu-evaluate`, `diffu-draw-pairs`,
  `diffu-reader-set`. [docs/PIPELINE.md](docs/PIPELINE.md)
- **`packages/studio`** (diffu-studio): `diffu-studio`, MOSS-Image models drawing the same page side by side on a
  Gradio canvas, and the demo Space (`space/`, `publish_space.sh`).
- **`packages/runner`** (diffu-runner): `diffu-run` and `diffu-run-export`, pages drawn on a Ray cluster into a Lance
  table. [docs/RAY.md](docs/RAY.md), [docs/INFERENCE.md](docs/INFERENCE.md)
- **`packages/htr_train`** (diffu-htr-train): `htr-train` and `htr-eval`: Unlimited-OCR 2, MiniCPM-OCR, its
  proof-reader Jev and a DSpark draft, each tool in its own environment. [docs/HTR_TRAIN.md](docs/HTR_TRAIN.md),
  the runs in [docs/HTR_RUNS.md](docs/HTR_RUNS.md)
- **`packages/curate`** (diffu-curate): `diffu-curate`, the pools of old-labelled scans scored page by page in a Lance
  table and sampled into training sets. [docs/CURATION.md](docs/CURATION.md)
- **`packages/sglang_moss`** (diffu-sglang-moss, not a workspace member: its own environment): a plugin that lets
  SGLang Diffusion's MOSS-Image draw from a sample page. [docs/INFERENCE.md](docs/INFERENCE.md), section 13

```
jobs/         spark_guard.sh (one GPU job at a time on the DGX Spark, 128 GB shared by CPU and GPU),
              moss/ (MOSS-Image training on the Spark; a Slurm example for the HPC run)
deploy/       kuberay/ (the manifests of docs/INFERENCE.md)
docs/         MOSS.md (the model and its training), MOSS_RUNS.md (the experiment log), MOSS_AUDIT.md (why the hand
              did not follow, 11 Nov), MOSS_HPC.md (the HPC runbook), PIPELINE.md, INFERENCE.md, RAY.md,
              HTR_TRAIN.md (with HTR_RUNS.md, HTR_HANDOVER.md), CURATION.md
conftest.py   test fixtures shared by the members (pages, a scanned form, tiny random models)
TODO.md       open work
```

`uv sync --all-packages` installs the workspace; the tests run on CPU with tiny random models
(`CUDA_VISIBLE_DEVICES="" uv run pytest -n 4`). `DIFFU_HTR_MODEL` and `DIFFU_HTR_REVISION` choose the read-back model
and pin its revision.

## Drawing a page

The quickest way is the demo Space. On a machine with a GPU, once (the fine-tuned DiT, with MOSS-Image-Base's text
encoder, tokenizer and VAE around it):

```bash
uv sync --all-packages
hf download OpenMOSS-Team/MOSS-Image-Base --revision 85975793d8b3d432f1b6e27f352abaa4c2a4c0d3 \
    --include "text_encoder/*" --include "tokenizer/*" --include "vae/*" --local-dir models/MOSS-Image-Base
hf download Gabriel/diffu-moss-above --revision 3d5d3d966a0d32d4b9573c3d6a6d2324d19bb5a8 \
    --local-dir models/dit/diffu-moss-above
uv run diffu-moss-init --base models/MOSS-Image-Base --transformer models/dit/diffu-moss-above --out models/moss-above
```

A run file holds one page job per line, as JSON. A page's layout is a PAGE or ALTO file (`template`) or its lines'
boxes in pixels (`layout`); its text is the `text` given, poured into the running-text lines, or, left out, the
layout's own. `page_pixels` draws the page whole at that size, and `reference` names the sample page. One line of
`run.jsonl`, a layout of boxes with new text (its heading keeps its own):

```json
{"id": "boxes-0001", "layout": {"width": 1184, "height": 1680, "lines": [{"box": [130, 170, 1050, 226], "kind": "heading", "text": "Anno 1650"}, {"box": [130, 270, 1050, 326]}, {"box": [130, 340, 1050, 396]}]}, "text": "Tå laga tingh höltz medh Allmogen ...", "style": {"provenance": {"title": "the court records of Jämtlands domsaga", "years": "1650"}, "look": {"greyscale": false, "paper": "cream", "ink": "black"}}, "reference": {"image": "/data/samples/court.jpg", "caption": "sample"}, "page_pixels": 2000000}
```

Then draw; each page is written as an image with its labels, and `summary.json` lists them:

```bash
uv run diffu-generate --model models/moss-above --jobs run.jsonl --steps 28 --guidance 2 --out out/run1
```

28 steps at guidance 2 are the Space's guided settings (at MOSS-Image's own guidance 3 the ink comes out darker than
the sample's). On the DGX Spark every GPU command goes through `jobs/spark_guard.sh`. Every field of a page job and
of the draw settings: [docs/INFERENCE.md](docs/INFERENCE.md), sections 5 and 6; every option of `diffu-generate`, and
`diffu-reader-set`, which writes pages as fine-tuning sets in the page readers' formats:
[docs/PIPELINE.md](docs/PIPELINE.md).

## Earlier models

- [Gabriel/diffu-moss-r6b](https://huggingface.co/Gabriel/diffu-moss-r6b) (run B, 1 MP,
  the sample laid over the page: the look follows the sample, the hand does not) and the four hand adapters
  (`Gabriel/diffu-moss-hand-*`, PEFT adapters of MOSS-Image-Base's DiT, `--lora hand=<folder>`:
  [docs/MOSS.md](docs/MOSS.md), "Hand LoRAs"). Their runs are one line each under "Superseded runs" in
  [docs/MOSS_RUNS.md](docs/MOSS_RUNS.md).


---

## MOSS Guide (`docs/MOSS.md`)

> Source: [https://raw.githubusercontent.com/Borg93/diffu2/main/docs/MOSS.md](https://raw.githubusercontent.com/Borg93/diffu2/main/docs/MOSS.md)

# MOSS-Image: our implementation and its training

In plain words: MOSS-Image is a scribe who writes a page from a plan that says, line by line, which words go in which
box. Our fine-tune also lays a sample page on the desk, above the sheet, and the scribe takes its paper, its kind of
scan and its pen's weight from it. A distilled student is the same scribe working from eight strokes of practice
instead of fifty: faster, a little less exact.

MOSS-Image (OpenMOSS; code and weights Apache-2.0) is the model: a 5B single-stream DiT with a frozen Qwen3.5-9B text
encoder and a VAE of 128 latent channels (diffusers' `AutoencoderKLFlux2`), whose Layout prompt writes every line's
exact text in its box. The package `packages/moss` (diffu-moss) is our own implementation, written from the published
design, around the released weights; nothing of the official pipeline is copied or run. This page is how it draws, the
model we draw with, what it is trained on and how it is trained and distilled. How a page becomes the crops it draws:
[PIPELINE.md](PIPELINE.md); every run and measurement: [MOSS_RUNS.md](MOSS_RUNS.md).

## The model

- **The DiT** (`transformer.py`): `MossTransformer`, 42 single-stream blocks over the image's and the prompt's tokens;
  the released Base transformer (or a merged LoRA or a full fine-tune, exported in diffusers format) loads into it by
  name, nothing missing or unexpected, and a hand LoRA loads onto it at draw time as a PEFT adapter ("Hand LoRAs",
  below).
- **The blocks** (`modular_pipelines/moss/`): `MossAutoBlocks` and `MossModularPipeline`. `MossLayoutPromptStep`
  compiles a crop plan's caption and lines into MOSS's Layout prompt (`layout_prompt.py`, as the MOSS prompt-enhancer
  skill compiles a draft): the caption's prose as the summary, a text item per line with its exact text and its box in
  pixels from the canvas centre (`yxyx`), the paper, fragments and ruled lines as objects. The prompt is encoded by the
  frozen text encoder (its last hidden states over the chat template, thinking enabled) and refused past 4,096 tokens,
  never cut (a 44-47-line page takes 1,500-2,500). The denoise step is `prepare_latents`, `set_timesteps` and a loop of
  `denoiser` and `after_denoiser` over the latents as tokens, and the page pipeline's line repair sits in that loop; the
  noise is drawn in fp32, the sampling grid is the shifted steps moved to the nearest level of the 1,000-step training
  grid (shift 5, MOSS's demo's), and guidance (MOSS's demo's scale is 3; "Guidance" below) combines in fp32 with the
  unconditional pass skipping block 22 (`uncond_skip_layers` in the model index). The VAE decodes (`latents.py`, which
  also encodes a drawn crop for a repair). On a tiny random model the blocks draw bit for bit what the verified
  scratchpad code drew, and that code redrew the official demo's published images at 20.9 and 26.2 dB.
- **A model directory** (`diffu-moss-init`): a `modular_model_index.json` naming `MossAutoBlocks`, the text encoder,
  tokenizer and VAE loading from the Base snapshot's folders, the DiT from the snapshot or a trained export. Nothing is
  copied. `takes_reference` is set only for a DiT of our reference training (read from its `export.json`).

      BASE=~/.cache/huggingface/hub/models--OpenMOSS-Team--MOSS-Image-Base/snapshots/85975793d8b3d432f1b6e27f352abaa4c2a4c0d3
      diffu-moss-init --base $BASE --out runs/moss/base
      diffu-moss-init --base $BASE --transformer models/dit/diffu-moss-above --out models/moss-above

- **Reference images** (sample pages): the DiT reads a reference's clean latents as tokens after the prompt's, on the
  reference axis (reference `k` at `k + 1`), modulated as at timestep 0, in every guidance pass; without one it is the
  released model bit for bit. Where its rows and columns lie against the page's is the DiT's `reference_place`
  (`transformer.py`: `token_positions`), read from its `config.json`: `over`, MOSS-Image's own, centre on centre, each
  sample token at the place of the page token under it, as suits an image to edit; or `above`, the sample's rows moved
  up so that its last row lies one above the page's first, its columns centred, nothing over the page. A sample page
  holds other lines at the page's places; in the sibling pilot (11-12 Nov) a page drawn with another scribe's sample
  took that hand in 7 of 8 swaps with the sample above (from Base; mean gap +0.104), in 6 of 8 laid over (+0.036), and
  in 1 of 8 for run B, trained with the sample laid over and any page of the volume as the sample. The released models
  were not trained with references, so a model directory takes one only when its DiT was. `MossReferenceEncodeStep`
  encodes a reference on its own grid after the page pipeline's `ReferenceGridStep` has sized it by the rule the DiT was
  trained on, which the model index names (`sample_size`, below; 0.5 MP when it names none), and the Layout prompt names
  "the sample image" where the caption cites `<ref_image_0>` (without a reference the citation is dropped). Reference
  guidance (`--reference-guidance`) adds a pass without it.
- **The sample's size** (`sample_size`, `diffu_page/draw/sample.py`): `half`, the first rule, shrinks a sample under
  0.5 MP (`as_reference`) whatever its target, so a 1 MP page's sample shows its hand at about 0.7 of the page's
  scale and a window's at well under half (measured on real rows: a 23-25 px line pitch beside the window's 63 px).
  `legible` sizes it at the target's writing scale: a whole page's sample at the target's pixel count, a window's a
  window of the sample page at the target's line pitch and size, cut around the middle of its lines (a line's box is
  its slot of one pitch, so a pitch is the boxes' median height). A training records its cache's rule beside each
  checkpoint (`export.json`, `adapter.json`), `diffu-moss-init` writes it into the model index when it is not `half`,
  and `ReferenceGridStep` sizes a sample by it: a whole page (`--whole-page`, a runner page) needs the sample image
  alone; a window needs the sample page's line boxes (a page job's `reference.lines`, `diffu-evaluate`'s
  `reference_lines`) and is refused without them, as is a rule it does not know, rather than drawn from a sample sized
  otherwise than in training. The SGLang plugin takes its reference sized already: size it so before.
- **Drawing**: `diffu-generate --model <MOSS dir>` (and `diffu-evaluate`, `diffu-studio`) draws through the page
  pipeline, at MOSS's own guidance (3) and shift (5) unless `--guidance` or `--sampling-shift` name others. `--lora
  hand=<adapter folder>` loads a hand LoRA onto the DiT ("Hand LoRAs", below); a LoRA of our reference training is
  merged into the DiT folder instead (`diffu-moss-export-ref`). `--reference` (a sample page) only for a DiT trained
  with references, its caption in the form it trained on (`--reference-caption`, below).

      jobs/spark_guard.sh --need-gb 50 --name pages -- uv run diffu-generate --model models/moss-above \
          --templates page_a.xml --text-from text.txt --title "the records of Överståthållarämbetet" \
          --paper yellowed --ink brown --reference sample_page.jpg --reference-caption sample \
          --whole-page --page-megapixels 2 --steps 28 --guidance 2 --out runs/pages_moss

## The sample-above model

[Gabriel/diffu-moss-above](https://huggingface.co/Gabriel/diffu-moss-above) is the model every page is drawn with: a
full fine-tune of the released Base at 2 MP with `--reference-place above`, 10,257 steps (three passes of 16 samples a
step on 8 A100s, the last sixth wound down, EMA 0.999; every test draws with the EMA). Its set is every sibling
pair of windows of the 2 MP page pairs (27,350: a window with the other window of its own page as its sample, so the
sample is the same scribe's for certain) and as many whole pages, in the content mix with look changes ("Training
data"). The [README](../README.md) has the commands that fetch it and write its model directory.

- **What it draws**: the layout and the text as given; the paper, the kind of scan (colour or greyscale) and the pen's
  weight from the sample. The letter forms follow the sample on some kinds of page (short entries, as in the
  16th-century accounts) and not on running text, where every sample gives a regular cursive of the page's period. On
  the demo Space's new pages, laid out as boxes, the hand does not follow, and a faint sample's ink comes out too dark.
- **How it is asked**: a whole page at 2 MP (`--whole-page --page-megapixels 2`, a job's `page_pixels`), the sample
  page in the `sample` form (nothing named in the prompt: the look comes from the sample alone).
- **Earlier models**: run B (`Gabriel/diffu-moss-r6b`, 1 MP, the sample laid over the page) and the hand adapters
  ("Hand LoRAs"); what each showed is one line under "Superseded runs" in MOSS_RUNS.md.

## Guidance

The code's default is MOSS-Image's own scale, 3 (`GUIDANCE_SCALE`); the measurements of 20 Nov support **2**, so pass
`--guidance 2` (`guidance_scale` in the draw settings). Measured on six held-out pages against the sample page each
was drawn with, at 50 steps:

| Guidance | Ink colour distance to the sample (Delta E) | Stroke width, of the sample's |
|---|---|---|
| 3.0 | 11.0 | x1.23 |
| 2.5 | 7.8 | x1.18 |
| 2.0 | 5.2 | x1.13 |
| 1.5 | 3.2 | x1.06 |

At 3 the ink is too dark and the strokes too thick. The words are the same at 3.0, 2.0 and 1.5 by reading; at 1.5 a
few capitals and one number change form, so 2 was taken over 1.5. Another page's sample is
followed at 2.0 as at 3.0 and its ink more closely (the twelve swaps; read back, mean CER 0.034 against 0.030).
Nothing tried beat plain guidance 2: adaptive projected guidance changed nothing or drew guidance 2's page, and
reference guidance (`--reference-guidance` 2 or 3, a third pass a step) moved the paper's tint slightly and the hand
not at all.

Guiding only the first half of the steps (`--guidance-stop 0.5`; the Space's `GUIDED_SHARE`) drew the same page in about
a quarter less time (the ink and the words are settled in the first half); over the first third a letter lost four of
its fifteen lines. The demo Space draws its guided pages so, 28 steps at guidance 2.

## Training data

Built on CPU by diffu-page's builders, cached once on the GPU by `diffu-moss-cache-pairs`.

- **Style pairs** (`python -m diffu_page.data.style_pairs`, the first reference pilots' data):
  a training crop (`diffu_page.data.build_crops`) and a crop of its own or its facing page sharing none of its lines,
  the target's caption describing the reference's measured hand, ink and paper (`data_pages/style_pairs_v3d`). The
  cache leaves out the pairs whose reference repeats a target's line (85 of v3d's).
- **Page pairs** (`python -m diffu_page.data.page_pairs`, the full fine-tune's data): every single page of the
  handwritten GT (an opening split into its two; a scan wider than tall that its lines cannot split skipped and counted,
  never a page), cut at `--megapixels` (1 MP by default; 2 MP for every training since 9 Nov) exactly as `diffu-generate
  --whole-page` plans it and prompted as drawing prompts it, with a sample page of its own volume sharing none of its
  lines (`--sample-pick nearest`: the other page of its opening, else the closest scan, the same scribe more often than
  a page drawn at random). Whole volumes are held out (`val.jsonl`, `val_eval/` for `diffu-evaluate`); prompts past
  4,096 tokens are skipped and counted; scans run in parallel and a stopped build resumes from the scans it recorded
  (`scanned/`); `build.json` records the settings and what became of every scan, page and window. The build holds no
  planned page: of each scan it keeps its pages' small entries (id, volume, windows, too long or not, the lines' texts
  as digests), pairs and splits by them, and writes each manifest row from its scan's record, so its memory grows by
  about 28 MB per 10,000 scans (7.8 GB when it held the planned pages); `page_pair_forms` likewise holds no row but the
  one it writes. `--windows-per-page N` adds up to N windows of each page (whole lines of one column, planned on the
  single page as diffu-generate plans its crops, cut at the pages' pixels: larger letters), each a row of its own with
  its page's sample, after the page rows, which stay exactly as without windows. `python -m
  diffu_page.data.page_pair_forms` gives the rows of a set built before a form every form, in a new manifest beside it
  (each row planned again from its PAGE file and scan as the build planned it; `--replace <form>` plans a form whose
  caption changed again), its images as they are. `python -m diffu_page.data.page_pair_samples` gives a manifest's rows
  legible samples, in a new manifest beside it: each row's sample page cut from its scan at its target's writing scale
  (`samples/<row id>.jpg`; the row records `sample_size: legible` and its sample page's id), the pitches measured as
  drawing measures them (the window's on its lines, the sample page's on its whole-page plan's).

      python -m diffu_page.data.page_pairs --gt-root <GT folder> --model runs/moss/base \
          --out data_pages/page_pairs_2mp --megapixels 2.0 --sample-pick nearest --workers 8 --windows-per-page 2
      python -m diffu_page.data.page_pair_samples --pairs data_pages/page_pairs_many_1mp/train_content.jsonl \
          --out data_pages/page_pairs_many_1mp/train_content_legible.jsonl --workers 4

- **Prompt forms** (`train/pairs.py`: `Variant`, `MIXES`): each pair is cached in one form, fixed per pair by a seed,
  from one of two mixes (`--mix`). The named mix (the default): a fifth without the reference (`no_reference`: the
  citation dropped, the look words kept), a fifth with the sample and the look in words (`look`; drawn with
  `--reference-caption named`), a fifth with the sample and no look words (`plain`; a page pair still names its hand:
  `--reference-caption hand`, a style pair's `plain`), and two fifths with the sample alone (`sample`: no hand named,
  no look words, the paper "the paper of the sample image": `--reference-caption sample`). Three of its four forms
  name a page pair's archive and years, 60 % of the steps, and with them its hand: trained on them, the eight-hands and
  the many-volumes fine-tunes drew a page's hand from its name and left their samples unread (1 of 12 swaps followed
  its sample). The content mix (`--mix content`) names no archive, years or hand in any form: three fifths `sample`,
  a fifth `sample_look` (the sample and the look in words: "Create a flat, evenly lit greyscale archival scan of a
  new handwritten page in the hand, ink and paper of the sample image. The light grey paper carries 40 lines of
  cursive handwriting in black ink.": `--reference-caption sample_look`) and a fifth `generic`, without the sample and
  naming nothing, neither archive, years nor look ("Flat, evenly lit archival scan of a handwritten page. The paper
  carries 40 lines of cursive handwriting."; the reference dropped, as guidance needs). Every page-pair build plans
  all six forms; `page_pair_forms` adds the two new ones to an older set's rows. A style pair's caption names no hand,
  so its plain and sample forms differ in the paper alone (`sample_caption.py` drops the look words and names the
  sample image); it describes its reference's hand in words, so it has no `sample_look` or `generic` form, and the
  cache refuses the content mix for it.
- **The cache** (`diffu-moss-cache-pairs`): each entry encoded exactly as drawing encodes it, by the model directory's
  own components loaded as the page pipeline loads them; one safetensors file per entry, written whole, so a stopped
  run resumes; `entries.jsonl` and `cache.json` last. `--limit`, `--mix`, `--every-form` (a validation set: every
  form of the mix), `--latents-only` (no text encoder: for `--encode-text`), `--restyle-share s` and
  `--hand-restyle-share s`, each that share of the sample-form entries, picked apart (an entry may take both, a hand
  change first): a look change for the page and its sample alike (`train/restyle.py`: microfilm, colourised or
  tinted, each image's own ink and paper mapped onto the drawn tones, no pixel moved), so a page's look cannot come
  from its hand, or a hand change for both alike (`HandRestyle`): the strokes half a pixel thinner to a pixel thicker
  (the ink coverage above the paper's grain spread or shrunk by that fraction of a pixel and laid on in the strokes'
  own colour; a whole pixel or two thinner broke 1 MP pages' 1-2 px strokes up or erased them), the page sheared about
  its middle row, and scaled across by 0.85-1.15 and fitted back to its pixel count on the grid, the target's Layout
  prompt moved with it (each box the bounding box of its sheared and scaled corners). A shear moves the lines near a
  page's top and bottom furthest, so the slant is drawn within the room each page's lines leave: the largest slant,
  up to 10 degrees, at which every moved box stays on the page and no two lines run into each other (`slant_bound`),
  the drawn slant's share of 10 degrees taken of it, and none on a page with under a degree of room, whose stroke and
  width still change; scaling across moves the page's edges with its lines and never moves one off. Drawn so, none of
  3,000 rows of the many-volumes set is refused (55 % were with a slant drawn up to 10 degrees on every page): 16 % have
  no room for a slant, the room is 2.7 degrees on the median page and 3.5 on the median window, and the slants taken
  are 1.8 degrees on average. A change that would still move a line's box off its page or onto another's is refused,
  the entry cached without it and the reason recorded. Each entry records its changes (a hand change its slant and
  its page's room), the cache's record the mix, how its samples were sized (`sample_size`, one rule for every pair),
  the changes made, the pages with no room for a slant and the refusals; a cache without them is written as before.
  `diffu-draw-pairs` draws an entry back from its sample in its hand and look. `--shard i --shards N` caches one Nth
  of the plan, one run a GPU, into one directory; a last run without them indexes it ([MOSS_HPC.md](MOSS_HPC.md)).
- **Sibling pairs** (the sample-above model's set): each window with the other window of its own page as its sample,
  cached from `train_siblings.jsonl` beside as many whole pages. Their builders (`sibling_pairs.py`,
  `sibling_cache.py`) are kept with the runs on the cluster, not in this repo yet.
- **A sample per text region** (an experiment, not yet trained): each handwritten text region of a target (the lines
  of one PAGE `TextRegion`, a line's `block` in the set's records; a table's lines one region; its box the bounding
  box of its lines' slots, the boxes the Layout prompt gives) gets a crop of another region of its own page in place of
  the whole sample: a window's from its sibling window (the window its row names as its sample, else another window of
  its page sharing none of its lines), a whole page's from its own other regions, never a region's own lines. A crop is
  the source region scaled so its line pitch is the target region's, at most the target box's size and 512 x 512 px,
  cut from its top-left corner, each a reference of its own placed over the region's box or beside the page in its rows
  (`reference_offsets`; `diffu_page.draw.line_samples.plan_region_crops`). `diffu_page.data.region_crop_pairs` plans
  and cuts them on the CPU from a finished cache of page pairs and its set's `scanned/` records, each source in its
  entry's look change, and leaves out (counting) the entries drawn without a sample, those with a hand change, windows
  without a sibling and targets with no region to serve, and with `--windows-only` (the pilot's; off by default) the
  whole-page targets too, counted as `whole page`; `diffu-moss-cache-region-crops` encodes only the crops by the
  VAE (`region_crop_0`, ... beside the first cache's target latents and prompt embeddings, `--shard`/`--shards` as the
  cache's), and `diffu-moss-train-ref --full --region-crops over|beside` trains on it, the loss unchanged, the place
  written into the checkpoints' `config.json` as `region_crops`. Such a training puts every crop at reference index 1,
  told apart by its offset alone (the sample-above model knows index 1 only, and a page has tens of crops), and
  records it in the same `config.json` as `region_crop_index: shared`, which the DiT's forward reads, so drawing with
  the checkpoint places offset references the same way with nothing more to pass; `own`, the default and what every
  other config loads as, keeps reference `k` at `k + 1`, as does a reference without an offset under either. Every
  cache, run and model without them is as before.

      python -m diffu_page.data.region_crop_pairs --cache data_pages/cache_above_2mp --out data_pages/crops_over \
          --place over --windows-only
      diffu-moss-cache-region-crops --cache data_pages/cache_above_2mp --crops data_pages/crops_over/region_crops.jsonl \
          --out data_pages/cache_crops_over
      diffu-moss-train-ref --full --transformer $RUN/checkpoints/step_010257/transformer \
          --cache data_pages/cache_crops_over --region-crops over --out runs/pilot_crops/over --steps 480

      diffu-moss-cache-pairs --model runs/moss/base --pairs data_pages/style_pairs_v3d/train.jsonl \
          --out data_pages/cache_moss_ref_v3d --limit 4000
      diffu-moss-cache-pairs --model runs/moss/base --pairs data_pages/page_pairs_eight/train_bal_sample2.jsonl \
          --out data_pages/cache_moss_eight_bal_restyle --restyle-share 0.5
      diffu-moss-cache-pairs --model runs/moss/base --pairs data_pages/page_pairs_many_1mp/train_content_legible.jsonl \
          --out data_pages/cache_moss_content_train --limit 12000 --mix content --restyle-share 0.5 \
          --hand-restyle-share 0.5

## Reference training (`diffu-moss-train-ref`, our own loop)

KohakuMossTrainer has no reference or editing training, so the sample page needs our own trainer.

- **Noise and loss**: MOSS-Image's own noise levels (KohakuMossTrainer's default sampler: the training grid j/1000, a
  truncated logit-normal of median 0.78, 1 % uniform), flow matching's loss over the drawn image's tokens, a validation
  loss per prompt form at the same noise. `--sigma-shift k` moves each drawn level to `k sigma / (1 + (k - 1) sigma)`
  (`train/sigmas.py`; under 1 towards the clean end, where letter strokes are decided); the validation stays at MOSS's
  levels, so runs compare.
- **A LoRA** (the default): rank 32, alpha 32, the 1715 hand LoRA's modules and optimizer (AdamW 1e-4, constant after
  50 warmup steps), the joint blocks checkpointed; `diffu-moss-export-ref` merges a checkpoint into Base for
  `diffu-moss-init`.

      diffu-moss-train-ref --transformer $BASE/transformer --cache data_pages/cache_moss_ref_v3d \
          --val-cache data_pages/cache_moss_ref_v3d_val --out runs/moss_ref_pilot/lora --steps 1500
      diffu-moss-export-ref --transformer $BASE/transformer \
          --checkpoint runs/moss_ref_pilot/lora/checkpoints/step_001500 --out runs/moss_ref_pilot/export_step_001500

- **The full fine-tune** (`--full`, `train/full.py`): every weight of the DiT, by MOSS-Image's own recipe (its
  technical report, Appendix A.2 and Table 7): Muon on the joint blocks' weight matrices (`train/muon.py`: Nesterov
  momentum 0.95, 5 Newton-Schulz steps, matched to AdamW's RMS; the fused gated feed-forward `ffn_up_gate`
  orthogonalised half by half, as the report steps fused matrices) and AdamW on the rest (betas 0.9, 0.95), both at
  5e-5; weight decay 0.01 but none on biases, norms and embedders; the last block's q/k norm weights decayed towards
  one; gradients clipped at 1. The weights stay in float32, the forward runs in bfloat16 autocast, the joint blocks
  checkpointed. On one GB10 that is about 73 GB at the peak (20.3 GB of weights, 20.3 of gradients, 19.0 of Muon
  momentum, 2.6 of AdamW moments, ~8 of activations at a 1 MP target and a 0.5 MP reference, ~3 for CUDA);
  `--muon-momentum-dtype bfloat16` keeps Muon's momentum in bfloat16 (stepped in float32): 9.5 GB less. A checkpoint is
  the DiT itself in bfloat16 (`checkpoints/step_NNNNNN/transformer/`, which `diffu-moss-init --transformer` draws with,
  no merge), written file by file through a memory map of its own (torch's CPU allocator kept 10 GB of copies after
  they were freed); `--ema 0.9999` keeps an average of the weights (20 GB more) and `--save-state` the state a run
  resumes from (`--resume <checkpoint>`, ~42 GB), both off by default: the Spark holds neither. `--transformer` also
  takes a checkpoint's `transformer/`: a new run from its weights (give it another `--seed`, or it draws that run's
  samples and noise again). `--limit-pairs N` trains on the cache's first N pairs drawn with their reference, and
  `diffu-draw-pairs` draws them back beside their real pages: an overfit test. `--reference-place above` trains with
  the sample above the page ("Reference images"; with `--full` only, written into every checkpoint's `config.json`,
  so drawing reads it). `--decay-steps N --decay-to s` winds the learning rate down over the last N steps;
  `--stop-at` trains to a step, saves and stops with the schedule still the whole run's, so a chain of short jobs
  trains as one long job would; `--caption-dropout p --negative <embeddings>` replaces a share of the prompts by the
  negative prompt guidance draws against (a 480-step pilot showed no difference).

      diffu-moss-train-ref --full --transformer $BASE/transformer --cache data_pages/cache_moss_ref_v3d \
          --val-cache data_pages/cache_moss_ref_v3d_val --out runs/moss_ref_full/full --steps 500
      diffu-moss-init --base $BASE --transformer runs/moss_ref_full/full/checkpoints/step_000500/transformer \
          --out runs/moss/ref_full

- **Prompts encoded in the step** (`--encode-text`, either kind): the frozen text encoder, loaded as the cache loads it
  (`train/cache.py`: `PromptEncoder`), encodes each sample's prompt in its step, the cached embeddings bit for bit, so
  the cache holds the latents alone (`--latents-only`). It costs the encoder's 16.8 GB on each GPU.
- **Several GPUs** (`train/distributed.py`, the full fine-tune launched by `torchrun`, one node or several): each joint
  block an FSDP2 unit, every float32 weight, gradient and optimizer state sharded over the ranks, the weights gathered
  in bfloat16 and the gradients reduced in float32; a step's `--samples-per-step` (a multiple of the ranks) shared out,
  every rank drawing every sample's noise as one process does; Muon gathers each matrix's update whole and
  orthogonalises it on every rank; the main rank writes the log and the same checkpoints. At world size 2 the tiny
  models train, score, checkpoint and resume exactly as at world size 1 (`tests/test_distributed.py`, gloo on the
  CPU). `--size-block 32` sorts each pass's samples by size inside blocks of 32 rounds, so a round's ranks hold
  samples of like size (a sharded round runs at the pace of its largest sample): 15.2 s a step against 19.1 at 2 MP
  on 8 A100s. `--replicas <nodes>` is HSDP, the DiT sharded within each node and only gradients crossing between
  them (2.8x the speed of 2 nodes on 8, at 32.7 GB a GPU). Measured on 8 A100 64 GB with `--ema`, every block
  checkpointed: about 20 GB a GPU and 11.6 s a step at 1 MP, 25 GB and 18.4 s at 2 MP.

      torchrun --standalone --nproc-per-node 4 -m diffu_moss.train.loop --full --transformer $BASE/transformer \
          --cache data_pages/cache_moss_pages --out runs/moss_pages_full/full --steps 500 --samples-per-step 8

## Distillation (`diffu-moss-distill`, `train/distill.py`)

A student is a LoRA of the fine-tuned DiT that draws a page in 8 steps without guidance: 8 DiT passes instead of the
100 of 50 guided steps. It is trained by on-policy distillation (the method and the DiffSynth-Studio settings it
follows are in the module's docstring):

1. The student draws from noise along its own 8 noise levels to one of them, without gradients: it is trained on the
   states it will meet when it draws, not on noised real pages.
2. From there the teacher (the DiT itself, `--teacher-steps 50` at `--guidance-scale`) draws on to the student's next
   level, and the straight line to where it arrives is the target.
3. The student's velocity is regressed onto that target; `--repulsion` also pushes it from the teacher's unguided
   velocity (it acts as more guidance: not used).

The cache gives the prompts, the sample pages and each page's size; no real page is drawn toward. The sample page goes
to the student and to both of the teacher's passes. `--negative` is the negative prompt's embeddings (a safetensors
file holding `prompt_embeds`). Under `torchrun` every rank holds teacher and student whole and the ranks sum their
gradients; `--stop-at` and `--resume latest` chain short jobs.

    torchrun --standalone --nproc-per-node 4 -m diffu_moss.train.distill --teacher models/dit/diffu-moss-above \
        --cache <cache> --negative <negative.safetensors> --out runs/distill/g --rank 128 --learning-rate 1e-4 \
        --steps 400 --samples-per-step 16 --guidance-scale 2.0 --swap 0.5

- **The LoRA** (default rank 64, learning rate 2e-5) adapts the reference LoRA's modules and the layers that read the
  noise level (`DISTILL_TARGETS`): a student steps much further from a level than its teacher does. A checkpoint is
  the LoRA with `distill.json`, which says how it is drawn (its teacher, its steps and shift, guidance 1).
- **Drawing a student**: its LoRA beside the teacher's weights, not merged (`student_of`). A short distillation's
  update is smaller than bfloat16's rounding step for most weights, and a merge into bfloat16 drops it there (the
  first student merged was paler and thinner). `cast_lora` casts the LoRA's own weights to bfloat16: left in the
  float32 they train in, PEFT casts every adapted layer's input to float32 and back, which added 73 % to a pass;
  cast, the same page 18-27 % faster a pass. The demo Space loads its student so and switches it on for a fast page.
- **`--swap s`**: that share of a run's samples take their sample page from another page of the cache (a layout and
  text with a look that is not its own, as a new page is drawn), logged as page<-donor.
- **`--matching w`** adds a distribution-matching term (DMD, arXiv 2311.18828; DMD2's 5 fake updates a step, arXiv
  2405.14867) to the regression, at weight `w` (0, the default: none, and a run draws, trains and checkpoints as
  before). The student's page at its step, `state - sigma * velocity`, is noised again to a level drawn uniformly in
  0.02-0.98, and the teacher (guided as it teaches, or at `--matching-guidance`) and a fake score give their
  velocity there; the page is pulled by `level * (real - fake)`, over its mean distance from the teacher's page
  (DMD's weighting), from where the fake score puts it toward where the teacher does. The fake score is a second
  LoRA on the teacher's own DiT (switched off for the teacher's passes, so no third copy of the DiT) with its own
  AdamW, trained by flow matching on the student's pages: after each student step it takes `--fake-updates` steps
  (default 5) on that step's pages at new levels and noise. `--fake-rank` and `--fake-learning-rate` default to
  `--rank` and `--learning-rate`. The sample page goes to both scores as to the student; the log adds `matching`
  (the unweighted term) and `fake_loss`; a checkpoint keeps the fake score in `fake_score/`, and `--resume` goes on
  from it. Cost a sample at 8 student steps against about 21 DiT passes today: 3 more without gradients and 5 fake
  updates of about 4 passes each, so about twice the step; memory about 5 GB more a GPU at rank 128 (the fake LoRA's
  1.3 GB in float32, its gradients and AdamW's two moments). Not run on the real model yet.
- **A student copies its teacher's ink**, so the teacher's guidance decides it: the first student (**a**, teacher at
  guidance 3, stopped at step 116) draws its teacher's dark ink (9.5 from the sample's on the held-out pages); **d**
  and **e** (rank 128, learning rate 1e-4, 400 steps of 16, teachers at 2.0 and 1.5) became their teachers by step
  200 (5.4 and 3.3 from the sample against the teachers' 5.2 and 3.2). On the demo Space's new pages, where the
  sample is never the page's own, neither is closer in ink than the first student, which the Space keeps. **g** and
  **h** (`--swap 0.5`) test whether a student taught from other pages' samples follows a sample there; they were
  queued on 20 Nov and are not judged yet. Guidance on a student darkens its ink and sharpens its text, at twice the
  passes.

## Jobs

Every GPU step goes through `jobs/spark_guard.sh` (one GPU job at a time on the DGX Spark, whose 128 GB are shared by
CPU and GPU).

- `jobs/moss/run_ref_pilot.sh`: the LoRA on the Spark: Base as a model directory, the caches, a 5-step smoke run, the
  training, the export and model directory, 8 held-out crops drawn with and without their reference.
- `jobs/moss/run_ref_full.sh`: the full fine-tune on the Spark: a smoke run, the overfit test (300 steps on 8 pairs,
  its loss and drawings read against stated pass criteria), the training, its model directory and the held-out crops.
- `jobs/moss/hpc_full.sbatch.example`: a Slurm template for the full fine-tune over several GPUs, the one the
  Leonardo runs' scripts follow ([MOSS_HPC.md](MOSS_HPC.md)).
- `jobs/moss/run_content_pilot.sh`: the content pilot on the Spark (run before 7 Nov): from Base, on the
  55-collection 1 MP page pairs less `GT-RA_landskapshandlingar_20260227` (the scans of `..._20260220` again), the
  content forms and legible samples added on CPU, caches of 12,000 training rows in the content mix with look and
  hand changes for half the sample-form entries each, 2,500 steps of one sample, and the model directory
  (`sample_size: legible`). Its look followed the sample and its hand did not.

      mkdir -p runs/moss_content_pilot && setsid nohup jobs/moss/run_content_pilot.sh \
          >> runs/moss_content_pilot/run.log 2>&1 < /dev/null &

## What keeps training and drawing consistent

The training reads a pair as drawing reads a crop: its prompt is compiled by `diffu_moss.layout_prompt` from the pair's
caption in the form drawing gives it (`diffu_moss.sample_caption`) and encoded by `MossTextEncoderStep` with the
components loaded as the page pipeline loads them, its latents by the reference encode step's functions, its sample
sized by the rule drawing reads from the model index (`diffu_page.draw.sample`, the same functions for the training
pairs and for `ReferenceGridStep`). `packages/page/tests/test_moss.py` checks a cached pair against the page pipeline's
encoding of the same crop and reference, bit for bit, that a trained pair drawn back (`diffu-draw-pairs`) is the crop
the page pipeline draws, and that `ReferenceGridStep` sizes a sample by its model's rule; `packages/moss/tests/
test_train.py` that `--encode-text` encodes what the cache holds and that the rule travels from a cache to the model
index.

## Hand LoRAs

In plain words: the scribe (MOSS-Image-Base) keeps one desk, and a hand LoRA is a small notebook of one archive's pen
habits that it opens when a page asks for that hand; the adapter is that notebook as a file of its own, so a new hand
is a new notebook, not a new scribe.

A hand LoRA teaches MOSS-Image-Base the handwriting of one collection (or of several, each chosen by the collection the
caption names): rank 32, alpha 32, on 265 linear layers of the DiT (each joint block's `q`, `k`, `v`, `o`,
`ffn_up_gate` and `ffn_down`, the text refiner's, the two embedders and the output layer). The hands train with
KohakuMossTrainer in its own environment (`~/Desktop/repos/kohakumoss`), on manifests whose captions the scratchpad's
`moss_prompt.layout_prompt` compiled: `diffu_moss.layout_prompt` compiles a crop plan's caption to the same string
(`packages/page/tests/test_moss.py`). The trainer's text caches are written with transformers' forward, one prompt a
call (`forward: hf`), as `MossTextEncoderStep` encodes; its latents (the VAE's mode, 2x2, batch-norm statistics)
matched ours at cosine 0.99998.

A hand is drawn from its adapter, loaded onto the one Base DiT at draw time, so a hand needs its 156 MB, not a 10 GB
DiT of its own. Four are published as PEFT LoRA adapters of the Base DiT (public, Apache-2.0):

| Adapter | Hand | Trained |
|---|---|---|
| [`Gabriel/diffu-moss-hand-pahlman`](https://huggingface.co/Gabriel/diffu-moss-hand-pahlman) | Carl Fredrik Påhlman's travel journals, 1825–1826 | 700 steps |
| [`Gabriel/diffu-moss-hand-landskapshandlingar`](https://huggingface.co/Gabriel/diffu-moss-hand-landskapshandlingar) | the landskapshandlingar provincial accounts | 700 steps |
| [`Gabriel/diffu-moss-hand-overstathallarambetet-1715`](https://huggingface.co/Gabriel/diffu-moss-hand-overstathallarambetet-1715) | the records of Överståthållarämbetet (its 1715 letter book) | 700 steps |
| [`Gabriel/diffu-moss-hand-eight`](https://huggingface.co/Gabriel/diffu-moss-hand-eight) | eight hands, each chosen by naming its collection | 2000 steps |

- **An adapter** (`diffu_moss/adapters.py`) is a folder of PEFT's two files: `adapter_config.json`, a `LoraConfig`
  (rank, alpha, the 265 modules by their names, the base: `OpenMOSS-Team/MOSS-Image-Base` at revision `85975793`), and
  `adapter_model.safetensors`, each module's `lora_A` and `lora_B` in bfloat16 under PEFT's `base_model.model.` prefix,
  its metadata saying where they came from (a KohakuMossTrainer LyCORIS export, and its step). PEFT loads it as any
  adapter (`PeftModel.from_pretrained(dit, folder)`, then `merge_and_unload()` to merge it).
- **Converting** a KohakuMossTrainer export (`lora/export/lora-lycoris.safetensors`: LyCORIS's kohya form, each
  module's `lora_down`, `lora_up` and `alpha` keyed by its name with dots as underscores) with
  `diffu-moss-convert-lora`: each key is looked up among the DiT's linear layers by their names with dots as
  underscores (never split on underscores, which the names hold), `lora_down` becomes `lora_A` and `lora_up`
  `lora_B` as stored, so `lora_alpha / r * lora_B @ lora_A` is each layer's change, exactly. Anything it cannot convert
  exactly is refused before a file is written: another LyCORIS algorithm (LoHa, LoKr, DoRA, rsLoRA's scale), a key
  that names no linear layer or two, a down and up of different ranks or of other widths than their layer, a missing
  tensor. Converted so, the four exports are the published folders, tensor for tensor (2 Nov).

      diffu-moss-convert-lora runs/moss_hand_pahlman/lora/export/lora-lycoris.safetensors \
          --out runs/moss_hand_pahlman/adapter

- **Drawing** with a hand: a model directory of the Base DiT (`diffu-moss-init --base $BASE --out runs/moss/base`),
  and the hand's adapter by `--lora hand=<folder>` (or as the `lora` of a style preset, `--styles`; a run of several
  hands draws them a pipeline at a time: [PIPELINE.md](PIPELINE.md)). Its caption names
  the collection as the hand trained on it (the page's style: provenance title and years). `--lora-scale` sets its
  strength (1: as trained). The adapter's layers compute their change in float32 beside the DiT's bfloat16;
  `--fuse-loras` merges them into the DiT's weights at load instead (no LoRA matmul a step), each weight rounded to
  bfloat16 once, as a merge in float32 rounds it: as KohakuMossTrainer merged the hands, whose merge checks give every
  kind of weight the change so rounded. MXFP8, an AOTInductor package and `--compile-blocks` rework the DiT's layers,
  so they take a hand only fused.

      hf download Gabriel/diffu-moss-hand-pahlman --local-dir models/adapters/pahlman
      jobs/spark_guard.sh --need-gb 50 --name pages -- uv run diffu-generate --model runs/moss/base \
          --templates page_a.xml --text-from text.txt --title "Carl Fredrik Påhlman's travel journals" \
          --years "1825–1826" --paper off-white --ink "dark brown" --lora hand=models/adapters/pahlman \
          --whole-page --out runs/pages_pahlman

  A LoRA of our reference training (`diffu-moss-train-ref`) is still merged into the DiT folder it draws with
  (`diffu-moss-export-ref`).


---

## HTR Training & Verifier (`docs/HTR_TRAIN.md`)

> Source: [https://raw.githubusercontent.com/Borg93/diffu2/main/docs/HTR_TRAIN.md](https://raw.githubusercontent.com/Borg93/diffu2/main/docs/HTR_TRAIN.md)

# Training the readers (htr-train)

Think of four people working on one archive. **Unlimited-OCR 2** is the scribe who copies a whole page in one go and
notes where each paragraph sits and what it is: our page reader. **MiniCPM-OCR** is a fast copyist handed one strip
of the page at a time (a line, or a paragraph): our line and region recogniser. **MiniCPM-OCR-Jev** is the
proof-reader: shown a strip, the text someone claims is written there and a typed print of that text, it answers only
"same or not", as a probability; it never writes text itself, which is why it suits checking our drawn lines.
**DSpark** is an apprentice who guesses the copyist's next 8-15 tokens at once so the copyist only checks them: copying
gets faster, the result does not change, but the apprentice must have learnt from this very copyist, so our
fine-tuned MiniCPM-OCR needs its own.

`packages/htr_train` (`htr-train`) trains all four from run specs; this page is the how and why. The package's own
[README](../packages/htr_train/README.md) has the commands. `htr-eval` scores MiniCPM-OCR (line sets, readings through
vLLM, CER as read and with loops cut), and a run reads fixed draws while it trains (`cer_sets`). Jev's AUROC, a draft's
served acceptance and the judge stage are not commands yet.

State as of 4 Nov 2026, what broke in the first real runs, and the run order on other hardware:
[HTR_HANDOVER.md](HTR_HANDOVER.md). The full GT-Lejonet runs on dmlpai01 (what runs, what is queued, the results
against the TrOCR baseline): [HTR_RUNS.md](HTR_RUNS.md).

## One tool where it fits

- **ms-swift** (`swift sft`) trains the three models: MiniCPM-OCR full, Unlimited-OCR 2 LoRA or full, Jev as a
  two-class sequence classifier. It is pinned to main at `ef4953a4` (4.7.0.dev0), the first with `minicpm_ocr` and
  Unlimited-OCR 2; release 4.6.0 has neither. It also trains LightOnOCR-3-4B, a second page reader (full or LoRA).
- **speculators** at main `560f0465` (0.9.0 plus #1317: `prepare-data` stops instead of silently dropping conversations when the render route is missing) trains the DSpark draft: ms-swift trains no draft of any kind for MiniCPM-OCR (MTP heads only,
  under Megatron, which has no `minicpm_ocr`).
- **vLLM** serves the target for the draft (its rendered conversations and hidden states). Unlimited-OCR 2 has no
  vLLM support yet, so it gets no draft.
- **Our own trainer** (`htr-nemotron-parse`: transformers' Trainer around the model's remote code) trains Nemotron 3.5
  Parse, a second page reader: neither ms-swift nor NeMo AutoModel has it ("Nemotron 3.5 Parse" below).

## The recipes, as published

| Job | Recipe | Our deltas |
|---|---|---|
| MiniCPM-OCR on lines and regions | OpenBMB's French handwritten lines (`docs/swift_minicpm_ocr_french_en.md`): `<image>Text Recognition:`; full SFT of the vision encoder and language model, projector frozen; `--add_non_thinking_prefix true --loss_scale ignore_empty_think`; lr 5e-6 cosine, warmup 0.05, AdamW fused (beta2 0.95, eps 1e-8), wd 0.1, clip 1.0; global batch 128 (8 x 1 x 16); ZeRO-2; `DOWNSAMPLE_MODE=4x`; 3 epochs, the best by eval loss | ms-swift's built-in `zero2` for their `ds_zero2.json` (the same config); our sets and dev split; on dmlpai01 (`lion_data_prep/configs/minicpm_all.yaml`) lines and regions together, 2 GPUs x 4 x 16, gradient checkpointing in the vision encoder too |
| Jev | OpenBMB's `docs/finetune_jev_en.md`: `--task_type seq_cls --num_labels 2 --problem_type single_label_classification`, full, vision and projector frozen, lr 1e-5, packing 12,000 with flash attention, ZeRO-3, `IMAGE_MAX_TOKEN_NUM=2048` at training only | started from `openbmb/MiniCPM-OCR-Jev` itself (its head and comparison carry over), `--model_type qwen3_5` named; on dmlpai01 (`lion_data_prep/configs/jev_all.yaml`) unpacked with sdpa (packing leaks between samples in Qwen3.5, "Not known yet"), 2 epochs |
| Unlimited-OCR 2 | ms-swift's `examples/models/unlimited_ocr2/train.sh`: LoRA r8 alpha 32 all-linear, vision and projector frozen, lr 1e-4, accumulation 16 | the Hugging Face repo at its commit, `--model_type unlimited-ocr` named, rank 16; a full fine-tune variant |
| LightOnOCR-3-4B on pages | none for fine-tuning (LightOn's blog: their own SFT with Muon and packing, then RL); the request is their client's (`lightonai/LightOnOCR` `client.py` at `36755d4`: the page fitted to 2,048 px, then `grounding`, thinking off) | `--model_type qwen3_5 --template qwen3_5` named, `--add_non_thinking_prefix true --loss_scale ignore_empty_think` (its own chat template's tokens, the loss from the end of its generation prompt), its processor's bounds as `IMAGE_MIN_TOKEN_NUM=64 IMAGE_MAX_TOKEN_NUM=16384`; otherwise MiniCPM-OCR's full recipe, unpacked; LoRA as ms-swift's `examples/models/qwen3_5/transformers.sh` (`lion_data_prep/README.md`, "LightOnOCR-3-4B") |
| DSpark | speculators' `examples/train/dspark_qwen3_0_6b_sharegpt_online.sh`: online, vLLM serving the target's hidden states | OpenBMB's released draft's shape: 5 layers, 15 tokens a block, target layers 4 8 12 16 20 (their `[3, 7, 11, 15, 19]` read as Z Lab's `id + 1`, an inference), mask token 248076; the draft vocabulary is speculators' default 32,000, not the 114,688 tokens OpenBMB's draft keeps (to be tuned once a draft is measured) |

Every run also passes `--use_hf true`, `--split_dataset_ratio 0` (never a split by sample: lines of one page would land
on both sides) with the dev set given whole, `--add_version false`, and logs to the local trackio project `diffu` under
the run's name (Unlimited-OCR 2's transformers 4.52.1 predates TrainingArguments' trackio project, so its runs log to
tensorboard). `--freeze_vit` and `--freeze_aligner` default to true in ms-swift even for a full fine-tune, so a spec
must state both. The golden tests (`packages/htr_train/tests/test_render.py`) check each rendered command against the
published one, flag for flag, less exactly these deltas.

## Nemotron 3.5 Parse

`nvidia/Nemotron-3.5-Parse` (0.631 B: a C-RADIOv4-SO400M vision encoder whose page, up to 1664 x 2048, is the causal
prefix of a 10-layer mBART decoder with grouped-query attention and no positions; one bundled MTP head) reads a page as
blocks in reading order, each its box, its text and one of 15 classes. Read at `72ad4d71` (its code, processor,
tokenizer, postprocessing and vLLM plugin) and against NeMo AutoModel at `58487ab5`:

- **No tool has it.** AutoModel's `nemotron_parse` is the encoder-decoder of Nemotron-Parse 1.1 to 2.0 (RADIO-H, mBART
  cross-attention and positions); its registry has no `RadioMBartPrefixForCausalLM`, and its tutorial
  (`tutorials/nemotron-parse`) is written for 1.1. Loaded through its fallback for remote code, 3.5 would meet a
  collate that tokenizes with special tokens on (an `<s>` before the prompt, which the model is asked without) and
  1.1's prompt by default (no `<predict_text_in_pic>`), and a `freeze_vision_tower` that freezes modules named
  `vision`, `visual` or `image_encoder`, which Nemotron-Parse has none of (it freezes nothing). Not run: it may load
  that way, but nothing NVIDIA publishes trains 3.5 with it. ms-swift (main, 11 Nov) has no Nemotron-Parse.
- **Its forward takes no labels and returns no loss** (`hf_nemotron_parse_modeling.py`): text logits only, the page's
  prefix cut off. So the trainer is ours (`diffu_htr_train.nemotron_parse`): transformers' Trainer with
  `compute_loss_func`, the sets read as diffu-reader-set writes them, each page through the model's own processor.
- **The loss is NVIDIA's** (AutoModel's `NemotronParseLoss`, ten times a layout token's cross-entropy, divided by the
  tokens learnt) **with the layout tokens named**: theirs weighs every id from a threshold on, and in 3.5's vocabulary
  ids above the 2,304 coordinates and 15 classes are added characters and punctuation (`' -'`, `' /'`, `' ('` and `„`
  among them: 0.13 % of our pages' text tokens), so their tutorial's threshold (50000) would weigh those ten times too,
  and 3.5's own `class_token_start_idx` (52315) no coordinate at all.
- **The format is its own** (`diffu_page.page.nemotron_parse`): `<x_X0><y_Y0>text<x_X1><y_Y1><class_C>` a block, a
  blank line between two, boxes as fractions of the page on its 1,024 x and 1,280 y coordinates, a table as LaTeX in
  the dialect its strict table reader parses, text NFKC-normalized as its tokenizer normalizes it (`½` is `1⁄2` to it).
  Its base reading of a GT page writes the same form (a line of the page a line of the block) in the same frame; the
  envs lane reads our answers back with its postprocessing, tokenizer and processor.
- **Each page is written as its processor scales it** (bilinear, its aspect kept, to fit 1664 x 2048), so the set holds
  what the model sees and its processor scales it no further.

| Job | Recipe | Our deltas |
|---|---|---|
| Nemotron 3.5 Parse | NVIDIA's AutoModel tutorial (`nemotron_parse_config.yaml`): AdamW lr 5e-5, weight decay 0.01, betas (0.9, 0.999), bfloat16, coordinate weight 10, global batch 8 of 1, 50 steps, the whole model trained (its vision-tower freeze matches nothing) | 3.5 at its revision; our sets; a cosine schedule with 5 % warmup, clipping at 1.0, global batch 32 (2 GPUs x 4 x 4), 2 epochs, eval and save every 250 steps, the best by eval loss (`lion_data_prep/configs/nemotron_parse_all.yaml`); float32 weights under bfloat16 autocast; activations recomputed by our trainer (the model has no gradient checkpointing of its own); the MTP head frozen |

The trainer also sets what this model needs: `--label_names labels` (its forward names none, so the Trainer would
compute no evaluation loss), `--prediction_loss_only true` (an evaluation would keep 72,512 logits a token) and
`--remove_unused_columns false`; `--gradient_checkpointing` and DataParallel are refused. Every checkpoint is made to
read as the model's repo: `config.json` names `RadioMBartPrefixForCausalLM` again (`save_pretrained` writes the Python
class's name, which NVIDIA's vLLM plugin does not serve), and its tokenizer, processor, code, postprocessing and vLLM
plugin are copied beside the weights (float32: serve a checkpoint with `--dtype bfloat16`). The model a run ends with is
written in bfloat16, as the repo ships it.

Not known yet: speed and memory on the RTX PRO 6000s (estimated ~100 TFLOP a page's forward and backward, most of it
the vision encoder's attention over a page's ~13,000 patches: about 1 s a page a GPU; the smoke spec measures them), how
fast it learns 17th-19th century hands (its base reading of a GT page: 5.9 nats a token on our answer), and whether vLLM
with NVIDIA's plugin serves a fine-tuned checkpoint as it serves the repo. The MTP head is not trained (the forward does
not use it), so vLLM's one-token MTP proposals will be accepted less often after fine-tuning; on the base model's own
reading of a GT page, the head's next-but-one token was right 53 % of the time with the decoder's scaled embedding of
the next token and 37 % with the raw one, so a joint MTP loss would use the scaled one. The DFlash2 draft in the repo
(`dflash2/`) no longer matches a fine-tuned model either.

## Data, and variants of it

The sets come from `diffu-reader-set` (diffu-page owns the PAGE/ALTO files and the scans): `--task lines` for
MiniCPM-OCR (a sample per text line, its box cut as `<page id>_<k>_<j>.jpg`, the meta giving its kind, production,
element and line), `--task elements` for regions, `--task parse` for Unlimited-OCR 2, `--model lightonocr-3` (its
pages fitted to 2,048 px, grounded) for LightOnOCR-3, `--model nemotron-parse` for Nemotron 3.5 Parse (whole pages,
each scaled as its processor scales it). The GT's test lists send every
test scan to `<stem>.test.jsonl` (`--split-from-gt-test-lists`), never to training, and the GT's second export of
`GT-RA_landskapshandlingar_20260227` is always left out.

A set is a **variant**, built once, and several runs are meant to be compared:

- all lines, or at most N a collection (`--max-per-collection N --seed S`: the scans shuffled first, so the cap takes
  from all of a collection's volumes);
- some collections (`--collection`, `--exclude-collection`);
- lines, regions, or both mixed (two sets, mixed by ms-swift's sampling: each part's `samples` in the run spec);
- scaled crops (`--max-crop-pixels 200704`: a line in one 448 x 448 view, 256 visual tokens instead of 1,000-1,500) or
  the scans' resolution (no option);
- real pages only, or real and drawn (a second set from a `diffu-run-export`, mixed in the spec).

Each set records its options and counts in `<stem>.options.json`; `htr-train split-dev` (a dev split of whole volumes,
or another split's volumes with `--like`) and `htr-train jev-set` write theirs, carrying their parent's; a run's
`manifest.json` carries every set's options with its digest. A run spec's `description` says what the variant is.

No real sample is trained on unless its set was split by the GT's test lists and it is on the training side (a real
page of an unsplit set may be a test page): a run, a dev split and a Jev pair set refuse it.

**Jev's pairs** (`htr-train jev-set`), from the training lines (`--side test`: from the test lines, to evaluate
Jev on; a line of the other side is refused): each crop with its GT text (label 1) and, by default, one wrong
candidate (label 0, `--negatives`), drawn by the line's seed from the rules (confusable letters of period hands: n/u,
e/c, long s/f, a/ä/å, o/ö; a letter inserted or dropped; a word dropped or two swapped; a digit changed; the first or
last word cut) and another line of the same page (closest in length); and readers' reads (`--reads`), positive where
they are the GT after NFC and whitespace normalisation, negative where not, each with its CER to the GT. Every
candidate is drawn by our renderer (one line, black on white, at the crop's size, FreeType's basic layout; DejaVu Sans
by default, `HTR_TRAIN_JEV_FONT`), whose version (`htr-train-jev-render-1+<font digest>+pillow-<v>+freetype-<v>`)
each pair records; a Jev run refuses pairs of another. The prompt is ours, in English (`diffu_htr_train.jev.prompt`:
the crop, "OCR text:" and the candidate, its rendering, then the instruction to judge whether they match); each pair
records its fingerprint, and a Jev run refuses pairs built in another wording. Jev outputs a probability; the accept threshold is a setting of the judge (to come,
default 0.5), not calibrated here.

Our renderer is not OpenBMB's. Theirs (in their Docker image and render service) draws a candidate with a pinned
Chromium, CJK fonts and KaTeX, laid out by its category (`text`, `formula`, `table`), and they warn that a different
renderer changes the score ("a new renderer version is a new input distribution"). So base Jev's scores on our renders
are not comparable to their published numbers, and a Jev fine-tuned on our pairs reads our renders only: it is
evaluated, and later run as the judge, with the same renderer version. Their unit is a region (a text, formula or table
block, labelled by people); ours is a line of text, labelled by construction. A region-pair set (from
`diffu-reader-set --task elements`) is the obvious second variant. Jev's processor raises an image to at least 65,536 pixels (its
`preprocessor_config.json`, `shortest_edge`), so a 48 px line crop (48 x 600 = 28,800 px) and its render are both
enlarged about 1.5 times before the model sees them: the same for both images, but a native-height variant
(`--height 0`) is worth one run.

## A draft's data, and serving it

`htr-train serve-target SPEC` prints the vLLM command that serves a DSpark spec's target for its responses (by its
path, under that name, reading images below the spec's `media_root` only; no remote code); `htr-train dspark-set`
asks it every prompt, greedy, thinking off, and records the target in `<stem>.target.json`, which the draft's run
checks (a set answered by another target, or with no answers, is refused). vLLM runs in `envs/vllm`, built for x86
first, so the draft's smoke (`configs/smoke_vllm/dspark.yaml`) is an x86 run, not part of the Spark's smoke queue. The
trained draft is served beside its target as OpenBMB serves theirs (`docs/minicpm_ocr_tutorial_en.md`):

```bash
vllm serve <target snapshot> --mm-processor-kwargs '{"downsample_mode": "4x", "max_slice_nums": 9}' --trust-request-mm-kwargs \
    --default-chat-template-kwargs '{"enable_thinking": false}' \
    --speculative-config '{"method": "dspark", "model": "<draft checkpoint>", "num_speculative_tokens": 15, "enable_adaptive_verification": false}'
```

and checked to be active through vLLM's `/metrics` `spec_decode_*` counters.

From speculators' docs and DSpark research notes (read in full at `560f0465`):

- The training command is speculators' DSpark example's (`examples/train/dspark_qwen3_0_6b_sharegpt_online.sh`) with
  OpenBMB's draft shape (5 layers, block 15, mask token 248076, their layers `[3, 7, 11, 15, 19]` in Z Lab's
  convention, which speculators' DFlash converter maps to `[4, 8, 12, 16, 20]`), plus the research runs' cosine
  schedule with 4 % warmup and 2 dataloader workers a rank (`lion_data_prep/configs/dspark_all.yaml` sets 8, as
  measured). vLLM gets the same layers and the last (24), as `scripts/launch_vllm.py` adds it.
- **vLLM on the run's first GPU, the trainer on its last** (`gpus_per_node: 2`; with one GPU both share it). Their
  DSpark example: "online training needs separate GPUs for vLLM and training". Sharing one GPU, the trainer waits on
  vLLM: an epoch's 390 steps on 2,400 of the 9 Nov draft's samples took 153 s shared and 100 s split
  (`docs/HTR_RUNS.md`).
- **vLLM's front end as their launcher starts it**, from the run's CPU budget (`cpus_per_task`; `render_budget` in
  `render.py`): `--api-server-count`, `--renderer-num-workers 2`, native thread pools bounded, and prepare-data's
  workers from the same budget. With vLLM's single API server, every conversation is rendered in turn: the 9 Nov draft
  prepared its 300,000 answers in about 1 h 50 min. An earlier reading here left these flags out as speed only.
- **A checkpoint every tenth of an epoch** (`checkpoint_freq: 0.1`, as their Kimi-K3 DSpark example saves), not
  `--save-best`: with it speculators saves only an epoch that improves validation loss and never mid-epoch
  (`trainer.py`), so a stopped run loses the epoch in progress. `checkpoint_best` is linked either way.
- A DSpark draft is served with `num_speculative_tokens` equal to its trained block size (vLLM asserts it), so 15.
- The draft trains with `speculators train` itself, not under `torchrun` (under `torchrun` it claims an accelerator
  first). Its trackio logs land in the local project `speculators` (speculators names it; no flag changes it), not
  `diffu`.
- Validation loss on the responses' own 10 % split ranks drafts poorly (speculators' research notes); a draft is judged
  by acceptance length on held-out OCR prompts, served as above, in the evaluation step.
- Cheaper routes, not built: fine-tuning OpenBMB's released draft (`--from-pretrained`) needs a converter of ours
  first (speculators converts DFlash checkpoints, not DSpark ones, and OpenBMB's `d2t` is delta-encoded with a
  114,688-token vocabulary), and a fine-tune wants a learning rate about 10x below the from-scratch 3e-4. Their MTP
  route (fine-tuning a target's own multi-token head) does not apply: MiniCPM-OCR's config has
  `mtp_num_hidden_layers: 0`. The first measurement is OpenBMB's draft as it is against our fine-tuned target: if its
  acceptance holds, no draft is trained at all.

## Where it runs

The Spark (GB10) is for smoke runs and small pilots, one guarded GPU job at a time; every run on all of the GT belongs
on HPC or the x86 Blackwell servers. Estimates (the design's arithmetic; only OpenBMB's RIMES run is measured: 1.86
line samples/s per A100):

| Job (all GT training data, one epoch) | GB10 | 8 x A100 | Where |
|---|---|---|---|
| MiniCPM-OCR lines, scaled, no packing (1.51 M x ~290 tokens) | ~750 h | ~28 h | HPC |
| same, packed (flash-attn) | ~70-135 h | ~2.5-5 h | HPC |
| MiniCPM-OCR regions, packed (85 K x ~2,800) | ~37-73 h | ~1.5-3 h | HPC |
| Jev, 1 M pairs, 2 epochs, packed | ~150-300 h | ~6-11 h | HPC |
| Unlimited-OCR 2 LoRA (53 K pages x ~1,250) | ~15-60 h | ~0.6-1.2 h | Spark over a weekend, or HPC |
| Unlimited-OCR 2 full | no | ~1-2 h | HPC |
| DSpark draft (~300 K responses, 3 online epochs) | ~1-2 days if vLLM runs there | ~2-4 h | HPC / x86 |

Measured on dmlpai01 (2 x RTX PRO 6000 Blackwell Max-Q, 96 GB, 300 W): MiniCPM-OCR on all lines and regions,
unpacked, ZeRO-2, gradient checkpointing in both, takes about 11.9 s a step of 128 samples (~10.8 samples/s). That is
~40 h for an epoch of 12,227 steps and about 5 days for the 3 epochs ([HTR_RUNS.md](HTR_RUNS.md)).

Memory per GPU (estimates): MiniCPM-OCR full ~25-30 GB alone, ~10-15 GB on 8 with ZeRO-2; Jev ~40-45 GB alone at 12 K
packed tokens; Unlimited-OCR 2 LoRA 26 GiB (ms-swift's example), full ~65 GB alone, ~20-25 GB on 8.

On Slurm, `htr-train launch --where slurm` writes an sbatch of one srun task a node; each task sets ms-swift's
`NNODES`, `NODE_RANK`, `MASTER_ADDR` (the first host), `MASTER_PORT` and `NPROC_PER_NODE`, with `HF_HUB_OFFLINE=1`
(models staged before). KubeRay is not built (no Ray work until testing is done).

## Evaluation, as OpenBMB's docs ask

MiniCPM-OCR's part is built (`htr-eval`). Jev's and the draft's are scored by scripts until they are commands
([HTR_HANDOVER.md](HTR_HANDOVER.md), "Scoring").

- MiniCPM-OCR is read as OpenBMB evaluates it: thinking off, greedy (`temperature` 0.01, `top_p` 0.001, `top_k` 1,
  `repetition_penalty` 1.0), `downsample_mode` 4x, `max_slice_nums` 9, at most 4,096 new tokens for a text region
  (512 a line, as on RIMES), `finish_reason` `length` counted as a failure; CER and WER on NFC text, stripped, with
  case, accents, punctuation and inner spaces kept (their RIMES numbers: base 5.67 % CER, fine-tuned 2.98-3.08 %).
- Jev is served by vLLM as a classifier: `--runner pooling --convert classify --hf-overrides '{"num_labels": 2}'`
  (its `config.json` has no `num_labels`), `--chat-template-content-format openai` (with the default, the images and
  text go in another order than in training, and the scores still look plausible), `--limit-mm-per-prompt
  '{"image": 2}'`; `prob_1` is `softmax(logits)[1]`; the prompt is ours (`diffu_htr_train.jev.prompt`), its last token id 271. No
  `IMAGE_MAX_TOKEN_NUM` at evaluation: the checkpoint's own image budget, as OpenBMB's guide says.
- Jev's metric is AUROC on test pairs (`htr-train jev-set --side test`); a threshold, if one is ever needed, is chosen
  on labelled samples of our own pages by the accept rate and the accuracy of what is accepted.

## Not known yet

- Whether packing can be made safe for Qwen3.5 here: in `envs/minicpm` a packed sample's linear-attention state leaks
  into the next (HTR_HANDOVER.md), so every run is unpacked until a check of the same sample packed and alone agrees.
- Whether flash-attn and causal-conv1d build for aarch64 / sm_121 (plan: `sdpa`, no packing, on the Spark).
- Whether Jev's `score.weight` loads into ms-swift's classifier head (check the load log for a newly initialised
  `score`).
- Scaled or native line crops: the same 2,000 lines read by base MiniCPM-OCR both ways settles it.

Settled since: vLLM's aarch64 wheels and speculators with transformers 5.22.1 both ran the DSpark pilot on the Spark
(GB10), and the whole DSpark route ran on dmlpai01 (HTR_HANDOVER.md).


---

## Render-Back Verifier (`Gabriel/diffu-minicpm-ocr-htr-jev`)

> Source: [https://huggingface.co/Gabriel/diffu-minicpm-ocr-htr-jev/raw/main/README.md](https://huggingface.co/Gabriel/diffu-minicpm-ocr-htr-jev/raw/main/README.md)

# diffu-minicpm-ocr-htr-jev

[MiniCPM-OCR-Jev](https://huggingface.co/openbmb/MiniCPM-OCR-Jev) fine-tuned as a proof-reader for Swedish handwritten
archive lines. Given a line's crop and a candidate transcription (with the candidate rendered as an image), it returns
the probability that the transcription matches the line. It can pick the best of several readings, rank readers, and
flag doubtful readings or labels for human review. It is part of [diffu](https://github.com/Borg93/diffu2), beside the
reader [diffu-minicpm-ocr-htr](https://huggingface.co/Gabriel/diffu-minicpm-ocr-htr).

## Training

- **Pairs:** from every GT-Lejonet training line (February 2026, the Swedish Lion's training side):
  - the line's crop with its GT text (a match);
  - about as many wrong candidates (rule perturbations of the GT text, and the line of the same page closest to it in
    length);
  - [diffu-minicpm-ocr-htr](https://huggingface.co/Gabriel/diffu-minicpm-ocr-htr)'s readings of 100,000 training lines, a match where the
    reading equals the GT after normalisation and a mismatch where it does not.
- **Rendering:** each candidate is rendered by diffu's renderer (`htr-train-jev-render-1+ae7b7855e115+pillow-12.2.0+freetype-2.14.3`). Scores depend on the renderer, so render
  with the same one.
- **Recipe:** OpenBMB's (full fine-tune of the language model, the vision encoder and aligner frozen, learning rate
  1e-5, ZeRO-3), 2 epochs, 128 pairs a step, unpacked, on two RTX PRO 6000 Blackwell GPUs.
- **Checkpoint:** checkpoint-45486, the last.
- **Curves:** the training and evaluation metrics are in this repo's `runs/` folder (TensorBoard, the Training metrics
  tab).

## Evaluation

On its held-out dev pairs (from training lines) at the last evaluation: accuracy 95.6%, loss 0.1315 (step 45486/45486).

On 2,000 pairs drawn from the test lines' pairs (786 correct transcriptions, 395 wrong readings by
the reader and 818 rule-made wrong candidates), scored in vLLM as below:

| | AUROC | At a threshold of 0.5 |
|---|---|---|
| All pairs | 0.870 | 77.8% judged right |
| The correct text against rule-made wrong candidates | 0.988 | 96.9% of the correct kept, 93.9% of the wrong caught |
| The correct text against the reader's own wrong readings | 0.624 | 6.6% of the wrong caught |

OpenBMB's checkpoint before this fine-tuning, given the same prompt and rendering (not the ones it was trained with),
scores an AUROC of 0.594 on these pairs.

**It does not yet catch the reader's own mistakes.** They are small (a median CER of 5%, a letter or two in a
line) and were 1.2 % of its training pairs (35,578 of 3.0 million). A threshold of 0.97 catches 74% of them
but rejects 55% of the correct texts. Use it for gross mismatches (another line's text, dropped or swapped words);
for the reader's near-misses it needs many more real misreadings to train on.

This has not yet been measured on JevOCRBench, nor as a label filter on machine-transcribed lines.

## Use

Score a line with the inputs made exactly as in training, or the scores shift:
- the crop: the line's bounding box, white outside its polygon, 48 pixels high;
- the prompt: diffu's own, in English (`diffu_htr_train.jev.prompt.model_prompt`), not OpenBMB's;
- the rendering: diffu's renderer `htr-train-jev-render-1+ae7b7855e115+pillow-12.2.0+freetype-2.14.3` (`diffu_htr_train.jev.render.render_text`, DejaVu Sans, drawn with the
  Pillow that string names).

So OpenBMB's Jev services, which render and prompt their own way, do not fit this model. Set up vLLM (a nightly from
29 October 2026 or later, with transformers 5.22.1) and the two functions:

```bash
uv venv --python 3.12 jev && source jev/bin/activate
echo "transformers==5.22.1" > overrides.txt
uv pip install --override overrides.txt "pillow==12.2.0" \
  "vllm @ https://wheels.vllm.ai/fa3b9d1377219247060d3c8b49eae199c9e7e154/vllm-0.33.0rc1.dev234%2Bgfa3b9d137-cp38-abi3-manylinux_2_28_x86_64.whl" \
  "git+https://github.com/Borg93/diffu2#subdirectory=packages/htr_train"
```

Then score a line:

```python
import math
from pathlib import Path

from PIL import Image
from vllm import LLM, PoolingParams

from diffu_htr_train.jev.prompt import model_prompt
from diffu_htr_train.jev.render import render_text

if __name__ == "__main__":
    jev = LLM(
        model="Gabriel/diffu-minicpm-ocr-htr-jev",
        runner="pooling",
        convert="classify",
        hf_overrides={"num_labels": 2},
        limit_mm_per_prompt={"image": 2},
    )
    crop = Image.open("line.jpg").convert("RGB")
    text = "Anno 1649 den 6 Aprilis"
    rendering = render_text(text, Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"), crop.size)
    [out] = jev.classify(
        [{"prompt": model_prompt(text), "multi_modal_data": {"image": [crop, rendering]}}],
        pooling_params=PoolingParams(use_activation=False),
    )
    no, yes = out.outputs.probs
    print(1 / (1 + math.exp(no - yes)))  # the probability that the text matches the line
```

Without vLLM, transformers gives the same scores (within 0.01 on 60 test pairs):

```python
import torch
from transformers import AutoProcessor, Qwen3_5ForSequenceClassification

processor = AutoProcessor.from_pretrained("Gabriel/diffu-minicpm-ocr-htr-jev")
jev = Qwen3_5ForSequenceClassification.from_pretrained("Gabriel/diffu-minicpm-ocr-htr-jev", num_labels=2, dtype=torch.bfloat16).to("cuda")
inputs = processor(text=[model_prompt(text)], images=[crop, rendering], return_tensors="pt").to("cuda")
with torch.inference_mode():
    print(float(torch.softmax(jev(**inputs).logits[0].float(), -1)[1]))
```

The score is not calibrated: choose a threshold on labelled lines of your own.

## Licence

Apache-2.0, as its base model.

