# Kraken 7.0–7.2 Ecosystem (`kraken`, `party`, `dfine_kraken`, `pangoline`)

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** mittagessen | GitHub Repositories & 2026 Releases
> - **แหล่งต้นทางออนไลน์:** [https://github.com/mittagessen/kraken](https://github.com/mittagessen/kraken)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - **Kraken 7.0–7.2:** เปลี่ยนเป็น `safetensors` + YAML + baseline-only retention; **7.1 (ส.ค. 2569)** ใช้สถาปัตยกรรม `PP-OCRv6` (ประเมิน 42 ภาษา 108k บรรทัด); **7.2 (พ.ย. 2569)** ใช้ BLLA compound loss บน 11,200 หน้า + GPU Sato 10×
>   - **`party`:** Page-wise HTR (Swin + Baseline Pos + Tiny Llama octet decoder) ใช้ `.arrow`
>   - **`dfine_kraken`:** D-FINE 37 SegmOnto classes (แทน `YALTAI`) และ **`pangoline`** สำหรับสร้าง Vector PDF + ALTO XML สังเคราะห์

---
## Party (`mittagessen/party`)

> Source: [https://raw.githubusercontent.com/mittagessen/party/main/README.md](https://raw.githubusercontent.com/mittagessen/party/main/README.md)

# party

party is **PA**ge-wise **R**ecognition of **T**ext-**y**. It is a replacement for conventional text recognizers in ATR system using conventional baseline+bounding polygon (where it eliminates the need for bounding polygons) and bounding box line data models. 

Party consists of a Swin vision transformer encoder, baseline positional embeddings, and a [tiny Llama decoder](https://github.com/mittagessen/bytellama) trained on octet tokenization.

*[ภาพประกอบ `party model functional block diagram` ไม่สามารถดาวน์โหลดได้จากแหล่งต้นทาง]*

The last iteration of party introduced language tokens to permit steering the model's output toward a specific language on a per-line level during inference. Their use is optional but recommended on difficult material to prevent random switching between languages. When no language tag is given the model will generate one or more tokens indicating which languages it thinks are contained in an individual line.

The base model with language token support is available [here](https://doi.org/10.5281/zenodo.14616980).

While the model performs quite well on languages and scripts that are commonly found in the training data, **it is generally expected that it requires fine-tuning for practical use, in particular to ensure alignment with desired transcription guidelines.**

## Installation

    $ pip install .

## Fine Tuning

Party needs to be trained on datasets precompiled from PageXML or ALTO files containing line-wise transcriptions and baseline information for each line. The binary dataset format is **NOT** compatible with kraken (and pre-language token datasets need to be recompiled) but the process of compilation is fairly similar:

        $ party compile -o dataset.arrow *.xml

The language tokens are derived from line-level language metadata in the XML files. If your files do not contain any (most don't) the token will be set to `und`. There is a helper subcommand that can be used to rewrite files and set languages for every line:

        $ party set-lang ces *.xml

To fine-tune the pretrained base model dataset files in listed in manifest files on all available GPUs:

        $ party train --load-from-repo 10.5281/zenodo.14616980 --workers 32 -t train.lst -e val.lst

With the default parameters both baseline and bounding box prompts are randomly sampled from the training data. It is suggested that you fine-tune the model with uni-modal line embeddings by only selecting the line format that your segmentation method produces, i.e.:

        $ party train --load-from-repo 10.5281/zenodo.14616980 -t train.lst -e val.lst --prompt-mode curves

or:

        $ party train --load-from-repo 10.5281/zenodo.14616980 -t train.lst -e val.lst --prompt-mode boxes

To continue training from an existing weights file or checkpoint:

        $ party train --load-from-file best.safetensors -t train.lst -e val.lst

It is also possible to resume training, restoring all states:

        $ party train --resume checkpoint_03-0.0640.ckpt

## Checkpoint conversion

Checkpoints need to be converted into a safetensors format before being usable for inference and testing.

        $  ketos convert -o model.safetensors checkpoint.ckpt

## Inference

Inference and testing requires a working [kraken](https://kraken.re) installation. It will be installed automatically alongside party.

To recognize text in pre-segmented page images in PageXML or ALTO download the base model and then run inference like usual through kraken:

        $ kraken get 10.5281/zenodo.14616980
        Processing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 518.4/518.4 MB 0:00:00 0:02:01
        Model dir: /home/mittagessen/.local/share/htrmopo/c4c16bf2-be07-592d-8486-b9b0ef0ac468 (model files: model.safetensors)
        $ kraken --precision bfloat16 -d cuda:0 -f xml -a -i in.xml out.xml ocr -B 32 -m /home/mittagessen/.local/share/htrmopo/c4c16bf2-be07-592d-8486-b9b0ef0ac468/model.safetensors

The paths to the image file(s) is automatically extracted from the XML input file(s).

Alternatively, party ships its own `ocr` command that exposes the
party-specific inference options:

        $ party --precision bf16-mixed -d cuda:0 ocr -m 10.5281/zenodo.14616980 -a -i in.xml out.xml -B 32 --add-lang-token

As party is a recognition-only model the input **must** be a pre-segmented
PageXML or ALTO file. The model can be selected either from the
[HTRMoPo](https://htrmopo.org) repository with `-m` or from a local
safetensors/checkpoint file with `-l`. If neither is given the base model is
downloaded automatically. Output serialization defaults to ALTO (`-a`) but
PageXML (`-x`), hOCR (`-h`), abbyyXML (`-y`), and plain text (`-n`) are
available as well. Language conditioning can be enabled with
`--add-lang-token`.

## Testing

Testing for now only works from binary dataset files. As with for inference curve prompts are selected if the model supports both, but an explicit line prompt type can be selected.

        $  party -d cuda:0 test --curves --load-from-file arabic.safetensors  */*.arrow
        $  party -d cuda:0 test --boxes --load-from-file arabic.safetensors  */*.arrow
        $  party -d cuda:0 test --curves --load-from-repo 10.5281/zenodo.14616980 */*.arrow
        $  party -d cuda:0 test --boxes --load-from-repo 10.5281/zenodo.14616980 */*.arrow

## Performance

Training and inference resource consumption is highly dependent on various optimizations being enabled. Torch compilation which is required for various attention optimizations is enabled per default but lower precision training which isn't supported on CPU needs to be configured manually with `party --precision bf16-mixed ...`. It is possible to reduce training memory requirements substantially by freezing the visual encoder with the `--freeze-encoder` option.

Moderate speedups on CPU are possible with intra-op parallelism (`party --threads 4 ocr ...`).

Quantization isn't yet supported.


---

## D-FINE Kraken (`mittagessen/dfine_kraken`)

> Source: [https://raw.githubusercontent.com/mittagessen/dfine_kraken/main/README.md](https://raw.githubusercontent.com/mittagessen/dfine_kraken/main/README.md)

# D-FINE for document layout analysis

This is an adaptation//refactor of [ArgoHA's implementation](https://github.com/ArgoHA/custom_d_fine) of the
[D-FINE](https://arxiv.org/abs/2410.13842) object detector intended to put it
in line with community standards in the (historical) document layout analysis
community. It is a foundation for eventual integration into the [kraken ATR engine](https://kraken.re).

## Installation

Kraken is currently being rewritten to allow integration of new methods, such
as the one in this repository, with plug-ins. This repository uses the
architecture introduced by this rework which will eventually become kraken 7.0.
The models produced by this repository are *not* going to be compatible with
earlier kraken versions.

For the latest stable release run:

```bash
$ pip install dfine_kraken
```

Clone the repository and run:

```bash
$ pip install .
```

This will install a `dfine` that can be used to train models:

```bash
$ dfine ... train ...
```

## Training

The basic syntax is very similar to kraken segmentation training using Page or
ALTO XML files. During the rework many of the segmentation dataset filtering
and transformation options have disappeared, being replaced by dictionaries
mapping class labels to indices. As it is annoying to define mapping on the
command line, mappings that do not assign one index to each class in the source
data need to be defined in YAML experiment configuration files.

To train a basic model for 50 epochs from scratch:

```bash
$ dfine -d cuda:0 train *.xml
```

The default configuration trains lines and regions jointly. If this is not what
you want take a look at the [sample configuration
file](experiments/config.yaml) to see how to disable text line detection in
bbox format.

## Inference

Inference is integrated in kraken. You need to convert the checkpoint into
weights first:

```bash
$ ketos convert -o dfine.safetensors checkpoint.ckpt
```

and then run `kraken ... segment ...` as usual:

```bash
$ kraken -i input.jpg out.xml -a segment -i dfine.safetensors
```

### Pretrained Models

Pretrained region segmentation models trained on the
[LADaS](https://github.com/DEFI-COLaF/LADaS/) dataset using the
[SegmOnto](https://segmonto.github.io/) taxonomy (37 region types) are
available for all model variants. They can be downloaded with `kraken download`:

| Variant     | Size    | mAP@50 | Download command                         |
|-------------|---------|--------|------------------------------------------|
| nano        | ~15 MB  | 0.2960 | `kraken get 10.5281/zenodo.18715384`|
| small       | ~42 MB  | 0.3864 | `kraken get 10.5281/zenodo.18715381`|
| medium      | ~79 MB  | 0.3915 | `kraken get 10.5281/zenodo.18715373`|
| large       | ~126 MB | 0.4308 | `kraken get 10.5281/zenodo.18715364`|
| extra_large | ~252 MB | 0.4164 | `kraken get 10.5281/zenodo.18715367`|

The **large** variant achieves the best performance. The extra_large variant
shows slight regression likely due to overfitting, so the large model is
recommended for best accuracy.

```bash
$ kraken get 10.5281/zenodo.18715373
Processing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 79.1/79.1 MB 0:00:00 0:00:02
Model dir: /home/mittagessen/.local/share/htrmopo/d58d541d-82cf-5ab2-b27b-a20fe2548229 (model files: ladas_m.safetensors)
$ kraken -i input.jpg out.xml -a segment -i ladas_m.safetensors
...
```


---

## Pangoline (`mittagessen/pangoline`)

> Source: [https://raw.githubusercontent.com/mittagessen/pangoline/main/README.md](https://raw.githubusercontent.com/mittagessen/pangoline/main/README.md)

# PangoLine

PangoLine is a basic tool to render raw (horizontal) text into PDF documents
and create parallel ALTO files for each page containing baseline and bounding
box information. 

It is intended to support the rendering of most of the world's writing systems
in order to create synthetic page-level training data for automatic text
recognition systems. Functionality is fairly basic for now. PDF output is
single column, justified text without word breaking. Paragraphs are split
automatically once a page is full.

## Installation

You'll need PyGObject and the Pango/Cairo libraries on your system. As
PyGObject is only shipped in source form this also requires a C compiler and
the usual build environment dependencies installed. An easier way is to use conda:

    ~> conda create --name pangoline-py3.11 -c conda-forge python=3.11
    ~> conda activate pangoline-py3.11
    ~> conda install -c conda-forge pygobject pango Cairo click jinja2 rich pypdfium2 lxml pillow

Afterwards either install from pypi:

    ~> pip install pangoline-tool

or directly from the checked out git repository:

    ~> pip install --no-deps .

## Usage

### Rendering

PangoLine renders text first into vector PDFs and ALTO facsimiles using some
configurable "physical" dimensions.

    ~> pangoline render doc.txt
    Rendering ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00

Various options to direct rendering such as page size, margins, language, and
base direction can be manually set, for example:

    ~> pangoline render -p 216 279 -l en-us -f "Noto Sans 24" doc.txt

Text can also be styled with [Pango
Markup](https://docs.gtk.org/Pango/pango_markup.html). Parsing is disabled per
default but can be enabled with a switch. You'll need to escape any characters
that are part of XML such as &, <, >, quotes, and various control characters
using [HTML
entities](https://en.wikipedia.org/wiki/List_of_XML_and_HTML_character_entity_references).

    ~> pangoline render --markup doc.txt

It is possible to randomly insert stylization of Unicode [word
segments](https://unicode.org/reports/tr29/#Word_Boundaries) in the text. One
or more styles will be randomly selected from a configurable list of styles:

    ~> pangoline render --random-markup-probability 0.01 doc.txt

The probability is the probability of at least one style being applied to any
particular segment. A subset of the total available number of styles is enabled
by default when a probability greater than 0 is given. To change the list of
possible styles:

    ~> pangoline render --random-markup-probability 0.01 --random-markup style_italic --random-markup variant_smallcaps doc.txt

The semantics of each value can be found in the [pango documentation](https://docs.gtk.org/Pango/pango_markup.html).

Styling with color is treated slightly differently than other styles. In
general, colors are selected with the `foreground_*` style. As a large number
of colors are known to Pango, the `foreground_random` alias exists that enables
all possible colors:

    ~> pangoline render  --random-markup-probability 0.01 --random-markup foreground_random doc.txt

When applying random styles to words, control characters in the source text
should *not* be escaped as pangoline internally escapes any characters that
require it.

### Rasterization

In a second step those vector files can be rasterized into PNGs and the
coordinates in the ALTO files scaled to the selected resolution (per default
300dpi):

    ~> pangoline rasterize doc.0.xml doc.1.xml ...
    Rasterizing ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:00

Rasterized files and their ALTOs can be used as is as ATR training data.

To obtain slightly more realistic input images it is possible to overlay the
rasterized text into images of writing surfaces.

    ~> pangoline rasterize -w ~/background_1.jpg doc.0.xml doc.1.xml ...

Rasterization can be invoked with multiple background images in which case they
will be sampled randomly for each output page. A tarball with 70 empty paper
backgrounds of different origins, digitization qualities, and states of
preservation can be found [here](http://l.unchti.me/paper.tar).

For larger collections of texts it is advisable to parallelize processing,
especially for rasterization with overlays:

    ~> pangoline --workers 8 render *.txt
    ~> pangoline --workers 8 rasterize *.xml

## Limitations

In order to achieve proper typesetting quality, Pango requires placing the
whole text on a single layout before splitting it into individual pages by
translating each line of the layout onto a page surface. This approach limits
the maximum print space of a single text to 739.8 meters, roughly 3000 pages
depending on paper size and margins, before an overflow of the 32 bit integer
baseline position y-offset will occur.

## Funding

<table border="0">
 <tr>
    <td> ![Co-financed by the European Union](images/doc_01.jpg)</td>
    <td>This project was funded in part by the European Union. (ERC, MiDRASH,project number 101071829).</td>
 </tr>
</table>


---

## Kraken 7.x Official Release Notes

### Release `7.2` (2026-11-20)

# kraken 7.2



## Highlights



  - New default BLLA segmentation model. It was retrained with the compound loss on a larger dataset of 11,200 pages, which adds print, photos from handheld devices and non-Latin scripts (mostly Arabic). The model card is at https://zenodo.org/records/22879549.

  - Faster baseline segmentation and polygonization. The Sato filter is now truncated and parallelized, and there is a torch version for GPUs using convolutions. Region boundary tracing is about 10x faster, and ROI calculation and line rotation are significantly faster too. Using GPU now actually offers significant speedup over CPU-only inference. 

<img width="1457" height="434" alt="blla_speed" src="https://github.com/user-attachments/assets/f2f91635-b402-4167-b0e9-c9d49324eb60" />

  - Python 3.14 support has been enabled.



  ## Breaking changes



  - The long-deprecated `add` and `both` values for `--resize` in `ketos train` and `ketos segtrain` have been removed. Use `union` and `new` instead.



## Changes



  - The legacy polygon extractor has been removed. `--legacy-polygons` (`ketos train`), `--no-legacy-polygons` (`kraken ocr` / `ketos test`) and the matching  `legacy_polygons` / `no_legacy_polygons` config options are still accepted but do nothing. They will be removed in kraken 8. After running some more tests we saw that the change in predictions of recognition models between the extractor implementations is in-line with the inherent non-determinism of modern machine learning libraries.

  - `segtrain` now matches dataset classes to the model's classes by name before adapting the model. Fine-tuning with a different class mapping in `union`/`new` mode no longer changes the labels the model already has (#806).

  - New top-level `wandb_project` setting (`ketos --wandb-project` or YAML) for train, segtrain, rotrain and pretrain.

  - The tensorboard logger now also works with `tensorboardX` (#807).



## Bug fixes



  - Polygonization near image borders is more robust: ROIs are built correctly at the edges (#825), ray intersection is fixed, coordinates are clamped, and baselines no longer need to be as smooth to compute the offset.

  - Fixed batches being dropped by the parallel recognizer when the last line of a batch gave an empty record.

  - Forced alignment now matches the recognition output.

  - Fixed the neural reading order with combined models.

  - `ketos segtest` now picks the right output channels and counts objects of merged classes correctly (#812).

  - Fixed a crash in legacy `blla.segment()` with model files that have no hyperparameters.

  - Segmentation no longer writes the full model repr to the log for every page.



  ## Misc



  - Upgraded lightning to 2.6.6. Updated the CI actions and added Dependabot.



  Thanks to Thibault Clérice, Stefan Weil and kobiljon for their contributions.

---

### Release `7.1` (2026-08-05)

## What's changed



This release adds a new recognition architecture based on [PP-OCRv6](https://arxiv.org/abs/2606.13108) with pretrained multilingual base models ([tiny](https://zenodo.org/records/21788403)/[small](https://zenodo.org/records/21788405)/[medium](https://zenodo.org/records/21788410)). The neural architecture itself is mostly identical but hyperparameters and training setup have been optimized for historical material.



The base models are trained on a diverse corpus of historical handwritten and machine-printed materials, essentially made up of the entirety of openly accessible historical ATR datasets in addition with some private datasets and synthetic training data generated with pangoline.



The scores for all supported languages are below. It should be noted that outside of Western European languages, Hebrew, and to a lesser extent Arabic, the used datasets are usually not designed for generalized model training so their coverage is likely to be uneven and the transcription guidelines is idiosyncratic.



| Language | Lines | Tiny CER (%) | Tiny WER (%) | Small CER (%) | Small WER (%) | Medium CER (%) | Medium WER (%) |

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

| **Aggregate (micro-average)** | **108,010** | **8.71** | **30.00** | **5.43** | **20.22** | **3.91** | **14.98** |

| **Aggregate (macro-average)** | | **10.99** | **36.16** | **6.93** | **25.33** | **4.93** | **19.07** |



\* Evaluation uses purely synthetic data.



Another small change is how models are loaded. Instead of importing pytorch modules and trying instantiation of the weights, the code now inspects the safetensors metadata to load the require class directly by mapping it to an entry point registered during installation.

---

### Release `7.0.3` (2026-07-24)

## What's Changed

- The python-native BiDi implementation of `python-bidi` used by the recognition container classes was highly outdated and breaks on some modern text, in addition to not implementing the 6.3 paired bracket feature that reduces issues with bracket mirroring at directional boundaries. The library has been replaced by an internal implementation following Unicode 17.

- Recognition models now extract lines in the data model they have been trained on from XML files, i.e., bounding box lines for bbox models and baselines for baseline models. The default can be overridden with the `--linetype` option. During recognition training the same option can be used to select the data model to train with when training either from XML files directly (`ketos train -f xml --linetype [bbox|baselines] ...`) or with compiled datasets (`ketos compile -f xml --linetype [bbox|baselines] ...`).

- When setting a Unicode normalization in `ketos test` both the prediction and ground truth are now normalized. In previous versions the transformations was only applied to the ground truth.

- `ketos train` now works with DDP.

- The plugin system is more robust now, skipping unimportable modules.



## Bug fixes



- GroupNorm was computed with padding, changing recognition results when changing the batch size. The layer strips padding now, making recognition (mostly) invariant of batch size. The default recognition architecture doesn't use GroupNorm so the erroneous behavior was limited to custom VGSL specs.

- A bug in the 7.0 CoreML loader broke loading of pre-1.0 models that did not contain a `kraken_meta` field. (#791)

- TensorBoard logging in training is now functional again (#789)

- The `imagename` attribute in `Segmentation` container objects is now set by the legacy bbox segmenter. (#788)

- Binary training datasets with bbox data have been fixed (#781)

- Insertion and deletions were inversed in the `ketos test` report.

- A regression in `ImageTransforms` caused crashes on operating systems that default to multiprocessing with `spawn` (#774)

- Some small changes in `load_safetensors` that allow deserialization of shared weights directly on cuda.

---

### Release `7.0.2` (2026-05-04)

Lightning `2.6.2/2.6.3` releases from 30 April have been compromised and contain credential-stealing malware. More information can be found [here](https://semgrep.dev/blog/2026/malicious-dependency-in-pytorch-lightning-used-for-ai-training/).



The affected versions have been pulled from pypi so it is unlikely that fresh installations would install them. This release pins lightning to `2.6.1` as a precautionary measure.

---

### Release `7.0.1` (2026-04-24)

## What's Changed

* Some filtering routines for line vectorization that are intended to avoid very long vectorization passes during segmentation model training.

* A small regression in the `blla.segment()` legacy API causing broken line segmentation

* A small bugfix in line-offsetting parameter of the vectorizer

* Add conversion routines between bbox and baseline container classes

* Add documentation for running pytest

---

### Release `7.0` (2026-04-07)

kraken 7.0 introduces major changes to training, inference, model handling, and extensibility.  

If you are upgrading from 6.0.x as an average user, start with **Breaking Changes** and **Command Line Behavior**.



## Installing the release



Install the latest available 7.0 release from PyPI:



```bash

$ pip install --upgrade kraken

```



## Breaking Changes



- Python 3.9 support was dropped. kraken now supports Python 3.10 through 3.13.

- Device and precision options are now global on both `kraken` and `ketos` commands.

- Training and evaluation manifest option names changed from `--training-files/--evaluation-files` to `--training-data/--evaluation-data`.

- `ketos train`, `ketos segtrain`, `ketos rotrain`, and `ketos pretrain` now produce checkpoints and convert the best checkpoint to a weights file after training.

- Segmentation training class filtering/merging CLI options were removed. Class mapping is now defined in YAML experiment files.

- `ketos segtest` metrics are now computed against a configurable class mapping, and baseline detection metrics replace the older, less informative pixel accuracy/IoU-only view.

- `ketos compile` fixed splits were removed due to a significant performance penalty. Use separate dataset files per split instead.

- The API for both training and inference has been reworked extensively.

- `safetensors` is now the default output format for trained weights.

- Neural reading order models are only executed when using the new task API.

- Recognition and segmentation inference accelerators now default to `auto`, selecting the highest-performance available device.

- The CLI drivers now automatically rotate input images according to EXIF metadata. The API behavior remains as before.

- The XML ALTO and PageXML parser will no longer filter out lines that lack polygonal boundaries but have baselines defined. These lines are carried through the pipeline and re-serialized in the output without changes. Plugins may use them as they see fit. Custom serialization templates will most likely require adaptation.



In practice: most existing workflows keep working after small updates, but training artifacts and API entry points changed enough that scripted pipelines and API-use will need adaptation.



## Bug Fixes



- Fixed a breaking bug in reading order models that prevented trained model weights from loading.

- Cosine LR schedule in reading order training was broken. Learning rates are now correctly computed per-step.



## Features and Improvements



- A plugin system now allows easy extension of kraken functionality with new segmentation, recognition, and reading order implementations.

- Persistent configuration through experiment YAML files has been added to `ketos`.

- The new recognition API supports batching plus parallelized line extraction/processing, enabling effective GPU inference. Speedups of around 80% were observed on CPU, with even larger gains with GPU acceleration.

- Character cuts on `BaselineOCRRecord` are now computed at initialization using a more efficient algorithm. This substantially reduces serialization overhead in the default `--subline-segmentation` mode.

- Baseline detection metrics inspired by the [Transkribus Evaluation Scheme](https://github.com/Transkribus/TranskribusBaseLineEvaluationScheme) are now computed during segmentation training. Unlike older pixel-based metrics, these scores correlate more directly with actual line detection quality.

- The XML parser has been reworked for better robustness against invalid input. When PageXML files contain invalid image dimensions, kraken now attempts to read dimensions from the referenced image file. Reading-order parsing was also fully reimplemented to handle partial explicit orders and multi-level ordering more gracefully.

- The training subcommands now support logging to Weights and Biases



## Plugins



kraken can now use external implementations of layout analysis, text recognition, and reading order determination through Python entry points.



Plugins are distributed as regular Python packages. After installation, kraken discovers them automatically through entry points. Plugin model files are then used exactly like native kraken model files: pass them to `--model` on the CLI or load them via task classes in Python.



Example workflow with a D-FINE layout analysis plugin model:



```bash

# install plugin package

$ pip install git+https://github.com/mittagessen/dfine_kraken.git



# run layout analysis with a plugin model file

$ kraken -i page.tif page.json segment --baseline --model dfine_layout.safetensors

```



The same model can be loaded programmatically with `SegmentationTaskModel.load_model('dfine_layout.safetensors')`.



## Command Line Behavior



### Inference



Device and precision are now global options on `kraken`.  

Set them before subcommands:



```bash

# CPU inference in full precision

$ kraken -i page.tif page.txt --device cpu --precision 32-true \

  segment -bl ocr -m model.safetensors



# GPU inference with mixed bfloat16 precision

$ kraken -i page.tif page.txt --device cuda:0 --precision bf16-mixed \

  segment -bl ocr -m model.safetensors

```



Recognition now exposes two throughput controls:



- `-B/--batch-size`: number of extracted line images sent per recognition forward pass.

- `--num-line-workers`: number of CPU worker processes used to extract/preprocess line images. Use `0` to keep extraction in-process.



```bash

# conservative settings for small GPUs or CPU-only runs

$ kraken -i page.tif page.txt segment -bl ocr -m model.safetensors \

  -B 8 --num-line-workers 2



# higher-throughput GPU settings

$ kraken -i page.tif page.txt --device cuda:0 --precision bf16-mixed \

  segment -bl ocr -m model.safetensors -B 64 --num-line-workers 8

```



### Training



#### Experiment Files



Managing non-trivial training configurations from CLI flags alone was difficult, especially when heavily modifying segmentation class taxonomies. To address this, `ketos` now supports YAML experiment files.



Pass an experiment file with `--config` before the command name:



```bash

$ ketos --config experiments.yml segtrain

```



YAML keys correspond to the internal parameter names used by the CLI.



Minimal segmentation training experiment file:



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



Single experiment file containing multiple commands:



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



Configurations for multiple commands can be saved in the same experiment file.



Recommendation: move non-trivial setups (class mappings, optimizer/scheduler settings, hardware defaults) into YAML so runs are reproducible and easier to review.



#### Training Outputs, Checkpoints, and Weights



For ``ketos train``, ``ketos segtrain``, and ``ketos rotrain``, training now produces Lightning checkpoints (``.ckpt``) as the primary artifact instead of writing CoreML weights directly during training.



Checkpoint files include full training state (model weights, optimizer state, scheduler state, epoch/step counters, and serialized training config), enabling exact continuation of interrupted runs.



There are now two distinct continuation modes:



- ``--resume`` restores and continues from the checkpoint's exact previous training state. The checkpoint state is authoritative, even if command-line flags or config files specify different values.

- ``--load`` keeps the previous fine-tune/start-new-run behavior. It loads weights only and starts a fresh run using current CLI/config hyperparameters.



Use `--resume` when you want to continue the same run.  

Use `--load` when you want to start a new run from existing weights.



In addition to regular checkpoints, kraken now writes an emergency abort checkpoint by default (`checkpoint_abort.ckpt`) when a training run exits via exception (for example, a crash or a forceful abort). This gives you a recovery point even when a run terminates unexpectedly.



Because checkpoints contain much more than deployable model weights and may execute arbitrary python code on load, distribute converted weights files rather than raw checkpoints. Conversion strips training-only state and produces a distribution-safe weights artifact.



At the end of training, kraken automatically converts the best checkpoint into a weights file. You can also convert manually with ``ketos convert``.



The default weights format is now ``safetensors``. Compared to legacy ``coreml`` weights, ``safetensors`` supports serialization of arbitrary model types, while ``coreml`` is limited to core model methods implemented in kraken.



Use ``--weights-format coreml`` only when you explicitly need legacy compatibility.



### Testing



Segmentation test output now includes metrics computed on vectorized baselines that correlate with segmentation quality, making model selection for line detection much easier. `segtest` behavior also changed with the checkpoint/weights distinction. In previous releases, test data often had to mirror post-merge/post-filter training mappings, which made evaluation cumbersome without rewriting source labels.



In short: you can now evaluate more datasets directly, with less taxonomy rewriting.



Example `segtest` invocation:



```bash

$ ketos --device cpu segtest -m best_0.9471.safetensors -e test_manifest.lst -f xml

```



Example output excerpt:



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



Class mappings are now stored in two forms in checkpoints and new weights files:



- A full mapping with all transformations (merges/filtering) from training taxonomy to model outputs.

- A canonical one-to-one mapping between label indices and class strings.



By default, evaluation uses the full mapping. Canonical mapping is used when explicitly requested and as a fallback for pre-7.0 model files. Fully custom mappings can also be defined in an experiment file.



Class mapping modes in `ketos segtest`:



```bash

# Use full (many-to-one) training mapping from checkpoint metadata

$ ketos segtest -m model.ckpt -e test.lst --test-class-mapping-mode full



# Use canonical one-to-one model output mapping

$ ketos segtest -m model.safetensors -e test.lst --test-class-mapping-mode canonical



# Provide explicit mapping for the test set taxonomy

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



For easier debugging, `ketos segtest` now prints an explicit mapping between test-set classes and model classes, including clear indicators for merges, missing labels, and conflicts.



Example class taxonomy diagnostics table:



```text

Class Mapping Diagnostics (model=full, dataset=effective)

Category   Class Name      Model Idx  Dataset Idx  Observed  Effective  Status

baselines  DefaultLine     3          3            812       812        ok

baselines  Running_Title   3          3            57        57         ok

baselines  Rubrication     4          -            14        0          ignored by dataset mapping

regions    Text_Region     5          5            184       184        ok

regions    Illustration    -          7            22        22         missing in model mapping

```



## API



### Configuration Classes



In previous versions of kraken, training and inference hyperparameters were defined in dictionaries in the `default_specs` module. This was error-prone and resulted in verbose code in the command line drivers.



If you maintain Python training/inference scripts, migrate to typed config classes for better defaults, clearer parameter names, and safer checkpoint serialization.



Before (`6.0.x`) using `default_specs` dictionaries:



```python

from kraken.lib.default_specs import RECOGNITION_HYPER_PARAMS

from kraken.lib.train import RecognitionModel



hyper_params = RECOGNITION_HYPER_PARAMS.copy()

hyper_params.update({'batch_size': 8, 'lrate': 1e-3})

model = RecognitionModel(hyper_params=hyper_params, training_data=['train.lst'])

```



After (`7.0`) using typed configuration classes:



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



### Task-based API for Inference



`blla.segment()`, `align.forced_align()`, and `rpred.rpred()`/`rpred.mm_rpred()` have been replaced by implementation-agnostic task classes that provide better performance and flexibility. The largest gains are in text recognition, where CPU inference improves by roughly 80% through parallelization. Batching additionally enables efficient GPU utilization.



If you call legacy APIs directly, plan a migration to `kraken.tasks` soon. Legacy interfaces remain available for now but are deprecated.



To migrate an existing segmentation workflow, replace:



```python

from PIL import Image

from kraken.blla import segment

from kraken.lib.vgsl import TorchVGSLModel



model = TorchVGSLModel.load_model('/path/to/segmentation/model.coreml')

im = Image.open('sample.jpg')

seg = segment(im, model=model)

```



with:



```python

from PIL import Image

from kraken.tasks import SegmentationTaskModel

from kraken.configs import SegmentationInferenceConfig



segmenter = SegmentationTaskModel.load_model('/path/to/segmentation/models.safetensors')

im = Image.open('sample.jpg')

seg = segmenter.predict(im=im, config=SegmentationInferenceConfig())

```



For recognition. Before:



```python

from PIL import Image

from kraken.rpred import rpred

from kraken.lib.models import load_any



net = load_any('/path/to/recognition/model.mlmodel')

for record in rpred(net, im, segmentation=seg):

    print(record)

```



After:



```python

from kraken.tasks import RecognitionTaskModel

from kraken.configs import RecognitionInferenceConfig



recognizer = RecognitionTaskModel.load_model('/path/to/recognition/model.safetensors')

for record in recognizer.predict(im=im, segmentation=seg, config=RecognitionInferenceConfig(batch_size=8, num_line_workers=4)):

    print(record)

```



Recognition now supports batching (`batch_size` in `RecognitionInferenceConfig`) and parallel line extraction (`num_line_workers`), making GPU acceleration practical.



CUDA example with explicit accelerator/device settings:



```python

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



The new recognition API does not support tag-based multi-model recognition (`rpred.mm_rpred()`), which was dropped to simplify batched inference.



For forced alignment. Before:



```python

from PIL import Image

from kraken.containers import Segmentation, BaselineLine

from kraken.align import forced_align

from kraken.lib.models import load_any



model = load_any('model.mlmodel')

# Create a dummy segmentation with a line and a transcription

line = BaselineLine(baseline=[(0,0), (100,0)], boundary=[(0,-10), (100,-10), (100,10), (0,10)], text='Hello World')

segmentation = Segmentation(imagename='image.png', lines=[line])



aligned_segmentation = forced_align(segmentation, model) 

record = aligned_segmentation.lines[0]

print(record.prediction)

print(record.cuts)



```



After:



```python

from PIL import Image

from kraken.tasks import ForcedAlignmentTaskModel

from kraken.containers import Segmentation, BaselineLine

from kraken.configs import RecognitionInferenceConfig

                                                                                                                    

# Assume `model.mlmodel` is a recognition model

model = ForcedAlignmentTaskModel.load_model('model.mlmodel')

im = Image.open('image.png')

# Create a dummy segmentation with a line and a transcription

line = BaselineLine(baseline=[(0,0), (100,0)], boundary=[(0,-10), (100,-10), (100,10), (0,10)], text='Hello World')

segmentation = Segmentation(lines=[line])

config = RecognitionInferenceConfig()

                                                                                                                    

aligned_segmentation = model.predict(im, segmentation, config)

record = aligned_segmentation.lines[0]

print(record.prediction)

print(record.cuts)

```



The old interfaces remain available but are deprecated and will be removed in kraken 8.



### Training Refactor



The training module has been moved from `kraken.lib.train` to `kraken.train` (with reading order and pretraining modules in `kraken.lib.ro`/`kraken.lib.pretrain`). Training now uses explicit configuration objects and consistently uses LightningDataModule-derived classes.



If you run training programmatically, update imports and constructors and switch hyperparameter dicts to config objects.



Before (`6.0.x`) style instantiation:



```python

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



After (`7.0`) style instantiation:



```python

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



The `KrakenTrainer` module works as before.



In addition, separate test routines are now integrated into Lightning modules, allowing straightforward programmatic execution of the test loop for segmentation and recognition.



Example: programmatic test loop execution with `KrakenTrainer.test()`:



`KrakenTrainer.test()` returns typed metric containers:



- Recognition (`RecognitionTestMetrics`): `character_counts`, `num_errors`, `cer`, `wer`, `case_insensitive_cer`, `confusions`, `scripts`, `insertions`, `deletes`, `substitutions`

- Segmentation (`SegmentationTestMetrics`): `class_pixel_accuracy`, `mean_accuracy`, `class_iu`, `mean_iu`, `freq_iu`, `region_iu`, `bl_precision`, `bl_recall`, `bl_f1`, `bl_detection_per_class`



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



### Plugin System and Model Base Classes



kraken now supports alternative segmentation and recognition implementations through a plugin system based on Python entry points. To be compatible, plugins must implement the interfaces defined by the abstract `kraken.models.BaseModel` class. `kraken.models.SegmentationBaseModel` and `kraken.models.RecognitionBaseModel` provide task-specific base interfaces.



This is primarily relevant if you are extending kraken with custom model types or distributing third-party integrations.



Rough implementation skeletons:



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



To be discoverable by kraken, these classes must be registered as entry points in your setup.cfg or similar under the `kraken.models` group with their class name:



Example from kraken's own `setup.cfg`:



```ini

[entry_points]

kraken.models =

  TorchVGSLModel = kraken.lib.vgsl:TorchVGSLModel

  Wav2Vec2Mask = kraken.lib.pretrain:Wav2Vec2Mask

  ROMLP = kraken.lib.ro:ROMLP

```



There is an example plugin in [D-FINE kraken](https://github.com/mittagessen/dfine_kraken) incorporating the D-FINE object detector for layout analysis.



### Model Handling



kraken replaced type-specific model loaders with a modular serialization/deserialization architecture. Models can also be loaded directly via task APIs. The default serialization format is now `safetensors`, which supports arbitrary model types. The new API in `kraken.models` can read (`kraken.models.load_models`) and write model collections (`kraken.models.write_safetensors`). Model files are designed to contain multiple models (for example, layout + reading order), so these routines accept and return lists of models. You can mix "native" kraken implementations and plugin implementations in the same model file, such as a BLLA line segmentation and D-FINE region segmentation model. CoreML support remains, but only for legacy models from kraken 6 and earlier.



For most users: prefer `safetensors`, treat checkpoints as training artifacts, and distribute converted weights files.



Before (`6.0.x`) model loading:



```python

# recognition

from kraken.lib.models import load_any

rec_model = load_any('recognition_model.mlmodel')



# segmentation

from kraken.lib.vgsl import TorchVGSLModel

seg_model = TorchVGSLModel.load_model('segmentation_model.mlmodel')

```



After (`7.0`) unified loading:



```python

from kraken.models import load_models

from kraken.tasks import RecognitionTaskModel, SegmentationTaskModel



# load by task type

rec_models = load_models('model_bundle.safetensors', tasks=['recognition'])

seg_and_ro_models = load_models('model_bundle.safetensors', tasks=['segmentation', 'reading_order'])



# use via task API

recognizer = RecognitionTaskModel(rec_models)

segmenter = SegmentationTaskModel(seg_and_ro_models)

```



The new model stack explicitly distinguishes checkpoints from weights files. After training, checkpoints should be converted to weights. The universal conversion routine `kraken.models.convert_models` relies on additional entry points: a checkpoint LightningModule (or compatible class exposing `load_from_checkpoint`) and any configuration classes serialized into model weights. During conversion, checkpoints are loaded in `weights_only` mode. To support safe deserialization, kraken adds all classes registered under `kraken.configs` to PyTorch safe globals.



Minimal plugin registration in `setup.cfg` for checkpoint conversion:



```ini

[entry_points]

kraken.lightning_modules =

  MyVGSLLightningModule = mypkg.training:MyVGSLLightningModule

kraken.configs =

  MyTrainingConfig = mypkg.configs:MyTrainingConfig

kraken.models =

  MyModel = mypkg.models:MyModel

```



Checkpoint/weights conversion examples:



```bash

# CLI

$ ketos convert -i checkpoint_09-0.9431.ckpt -o model_best.safetensors

```



```python

from kraken.models import convert_models, load_models

from kraken.models.convert import load_from_checkpoint



# checkpoint to weights

convert_models(['checkpoint_09-0.9431.ckpt'], 'model_best.safetensors')



# load lightning module from checkpoint (weights_only mode)

module = load_from_checkpoint('checkpoint_09-0.9431.ckpt')

net = module.net



# load converted weights

models = load_models('model_best.safetensors')

```

---

### Release `7.0.0b7` (2026-03-23)

# What's Changed



* Makes serializer and default shipped templates compatible with lines that do not have boundaries defined (the parser can emit them now)

* Enables deserialization in weights_only mode of training objects that have been initialized with container classes.

* Determines minimum kraken versions for running models from classes not weights.

---

### Release `7.0.0b6` (2026-03-04)

# What's changed



- Some safetensor load validations were overly strict.

---

### Release `7.0.0b5` (2026-02-25)

# What's Changed



- Sets inversion in recognizer input to previous implementation

- Correct cosine LR schedule in rotrain

- validates more metadata during model loading

- fixes hybrid neural reading order computation

- Makes `_merge_segmentations()` work with bounding box segmentations

- Corrects `ketos segtest` class indices and makes F1 score macro as precision/recall.

- Sets metrics in user_metadata field of the checkpoint

- `pageseg.segment()` now always returns a Segmentation object

- Allows setting seed to 0 instead of treating it as a random seed request.

---

### Release `7.0.0b4` (2026-02-23)

# What's changed



* Fixes a regression in segmentation training

* Updates in repository model handling/fetching

* Pins safetensors to 0.6.2

* Adds WandB logging support
