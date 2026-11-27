# PalmLeaf-VQA: Visually Grounded Preservation Reasoning on Historical Palm-Leaf Manuscripts

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Backkh et al. | arXiv:2609.31651 (ก.ย. 2569 / WACV 2027)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2609.31651](https://arxiv.org/abs/2609.31651)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [04_palmleaf_vqa_2609.31651.pdf](04_palmleaf_vqa_2609.31651.pdf)
> - **หมายเหตุการดึงข้อมูล:** หน้า arXiv HTML มีการตัดช่วงท้าย จึงดึงเนื้อหาและภาพจากไฟล์ PDF ฉบับเต็มมาผนวกต่อท้ายครบทุกหน้า
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - ชุดทดสอบใบลาน 923 ภาพ / 7,384 คำถาม QA ข้าม 8 คลัง (รวมใบลานเขมร 155 ภาพ, บาหลี, ครันถะ, กันนาดา, ทมิฬ, ซุนดา)
>   - ประเมินความสามารถเข้าใจกายภาพใบลาน (รูร้อยลาน, จำนวนบรรทัด, สภาพชำรุด, เส้นขอบ, ภาพประกอบ)
>   - มนุษย์ทำได้ `87.50% EM` ขณะที่ Gemini 3.5 Flash ได้ `58.00%` และ Open-weight VLM ดีที่สุดได้เพียง `46.00%` ชี้ว่า VLM ทั่วไปยังไม่เข้าใจสภาพจริงของใบลาน

---
# PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions

Nimol Thuon
  
Jun Du
  
Panhapin Theang

###### Abstract

Historical manuscripts remain largely absent from modern vision-language benchmarks, leaving open how well multimodal large language models (MLLMs) handle culturally diverse, degraded, and non-Latin document images. We introduce PalmLeaf-VQA, a multi-script visual question answering benchmark for historical palm-leaf manuscript understanding across South and Southeast Asian traditions. PalmLeaf-VQA contains 923 curated manuscript images and 7,384 question–answer pairs from eight collection groups: Balinese, Grantha, Jathakam, Kambaramayanam, Kannada, Khmer, Sundanese, and Tamil. Unlike recognition-oriented resources, the benchmark targets manuscript-aware visual reasoning over preservation-relevant cues, including physical condition, line structure, material and coating, binding holes, margins, symbols, drawings, and localized visual artifacts. We evaluate recent proprietary and open-weight MLLMs under open-answer and constrained-answer prompting and provide fine-grained analysis across collections, question categories, and task types. The strongest evaluated model reaches only 58.00% exact-match accuracy on the held-out test split, revealing substantial limitations in current MLLMs for rare-script, degraded-layout, and preservation-oriented document understanding. PalmLeaf-VQA provides a standardized benchmark for advancing culturally grounded and layout-aware multimodal document analysis.

## 1 Introduction

![Refer to caption](images/fig_01.jpg)

Figure 1: Overview of PalmLeaf-VQA. (a) Representative palm-leaf manuscript collections from South Asia (SA) and Southeast Asia (SEA), with example visual question-answer pairs. (b) The benchmark covers eight manuscript-aware VQA categories, including script/collection, symbols and drawings, visible line count, physical condition, material and coating, binding and holes, scribe and margins, and other physical features. (c) Questions are grouped into VQA types, including classification, counting, layout reasoning, binary recognition, and attribute recognition.

Recent advances in document intelligence and multimodal large language models (MLLMs) have improved the joint modeling of text, images, and layout structure [[51](#bib.bib37), [13](#bib.bib38), [19](#bib.bib39), [47](#bib.bib40)]. Historical manuscripts remain a difficult setting for these systems because they must be interpreted not only as written content, but also as material objects with preservation, spatial, and cultural attributes [[30](#bib.bib10), [4](#bib.bib41)]. Unlike modern printed documents, manuscript images often contain irregular layouts, degraded surfaces, weak contrast, non-standard writing supports, and collection-specific conventions. Existing historical-document benchmarks have advanced layout analysis, binarization, recognition, and writer identification [[36](#bib.bib21), [12](#bib.bib22), [35](#bib.bib9), [4](#bib.bib41)], but they provide limited evaluation of multimodal reasoning beyond transcription and layout parsing.

Palm-leaf manuscripts make this gap especially visible. Used for centuries across South and Southeast Asia, they preserve religious, literary, medical, scientific, and historical knowledge [[50](#bib.bib42), [5](#bib.bib43)]. Their long and narrow folios often contain incised or handwritten text arranged around binding holes and constrained margins, while cracks, stains, fading, coatings, biological damage, symbols, and drawings further complicate visual interpretation [[17](#bib.bib11), [45](#bib.bib12), [39](#bib.bib13), [16](#bib.bib15)]. Many collections also use rare or non-Latin scripts with limited digital resources and weak representation in general-purpose pretraining. Although recent work has improved enhancement, segmentation, layout analysis, recognition, and transcription for specific palm-leaf traditions [[29](#bib.bib16), [14](#bib.bib17), [15](#bib.bib18), [34](#bib.bib19), [42](#bib.bib34), [44](#bib.bib35)], broader MLLM reasoning over manuscript structure, material condition, and preservation cues remains underexplored.

This limitation is not addressed by current VQA and MLLM benchmarks. Existing resources evaluate natural images, scene text, scanned documents, infographics, charts, and PDF-style content [[1](#bib.bib1), [37](#bib.bib2), [28](#bib.bib3), [27](#bib.bib4), [26](#bib.bib5)], while more recent evaluations probe OCR, multimodal reasoning, and document understanding at larger scale [[7](#bib.bib6), [23](#bib.bib7), [21](#bib.bib8), [53](#bib.bib26), [24](#bib.bib24)]. However, these benchmarks rarely require models to reason jointly over rare scripts, physical materials, irregular layouts, and degradation. As a result, they provide only limited evidence about whether current MLLMs can understand historical manuscripts rather than modern document types that are heavily represented in web-scale training data.

To address this gap, we introduce PalmLeaf-VQA, a multi-script visual question answering benchmark for historical palm-leaf manuscript understanding across South and Southeast Asia. The benchmark contains 923 curated images and 7,384 newly annotated question–answer pairs across eight collection groups: Balinese, Grantha, Jathakam, Kambaramayanam, Kannada, Khmer, Sundanese, and Tamil. PalmLeaf-VQA uses image-disjoint training, validation, and test splits to prevent visual overlap across subsets. It covers eight manuscript-aware categories, including script identification, physical condition, line counting, symbols and drawings, material and coating, binding and holes, scribe and margins, and other physical features. These categories extend evaluation beyond OCR and transcription toward classification, counting, layout reasoning, binary recognition, and preservation-aware attribute understanding.

We benchmark recent proprietary and open-weight MLLMs without task-specific fine-tuning under open-answer and constrained-answer settings. The findings show that historical palm-leaf manuscript understanding remains far from solved for current general-purpose MLLMs.

Our contributions are threefold:

* •

  We introduce PalmLeaf-VQA, a multi-script VQA benchmark that evaluates historical palm-leaf manuscripts as textual documents and physical artifacts.
* •

  We provide 923 curated images and 7,384 newly annotated QA pairs across eight collection groups, with image-disjoint training, validation, and test splits.
* •

  We establish a systematic zero-shot evaluation of recent proprietary and open-weight MLLMs across eight manuscript-aware categories, revealing persistent failures in rare-script recognition, degradation-aware reasoning, and preservation-oriented visual understanding.

## 2 Related Work

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| Benchmark | Coverage | Hist. | Low-R | Layout | VQA | Pres. |
| VQA [[1](#bib.bib1)] | Natural images | – | – | – | $\checkmark$ | – |
| TextVQA [[37](#bib.bib2)] | Scene text | – | – | $\circ$ | $\checkmark$ | – |
| DocVQA [[28](#bib.bib3)] | Scanned docs | – | – | $\checkmark$ | $\checkmark$ | – |
| InfographicVQA [[27](#bib.bib4)] | Infographics | – | – | $\checkmark$ | $\checkmark$ | – |
| ChartQA [[26](#bib.bib5)] | Charts | – | – | $\checkmark$ | $\checkmark$ | – |
| DUDE [[46](#bib.bib25)] | Multi-domain docs | – | – | $\checkmark$ | $\checkmark$ | – |
| MMLongBench-Doc [[25](#bib.bib27)] | Long docs | – | – | $\checkmark$ | $\checkmark$ | – |
| SEA-Vision [[52](#bib.bib32)] | SEA docs/scene text | – | $\checkmark$ | $\checkmark$ | $\checkmark$ | – |
| OCRBench [[24](#bib.bib24)] | OCR tasks | – | – | $\checkmark$ | $\circ$ | – |
| MMDocBench [[55](#bib.bib29)] | Fine-grained docs | – | – | $\checkmark$ | $\circ$ | – |
| ICFHR (non-QA) [[18](#bib.bib14)] | Palm-leaf, 3 groups | $\checkmark$ | $\checkmark$ | $\checkmark$ | – | $\circ$ |
| PalmLeaf-VQA | Palm-leaf, 8 groups | $\checkmark$ | $\checkmark$ | $\checkmark$ | $\checkmark$ | $\checkmark$ |

Table 1: Compact comparison of benchmark scope.
The table does not rank dataset quality; it highlights whether each benchmark explicitly targets historical materials (Hist.), rare or low-resource scripts/languages (Low-R), layout reasoning, visual question answering (VQA), and material or preservation cues (Pres.). $\checkmark$: primary focus; $\circ$: partial or indirect coverage.

### 2.1 Document VQA and MLLM Evaluation

Visual question answering has expanded from natural-image reasoning [[1](#bib.bib1)] to text-rich and document-centric settings. TextVQA evaluates reading and reasoning over scene text [[37](#bib.bib2)], while DocVQA introduced question answering over scanned document images [[28](#bib.bib3)]. Subsequent benchmarks broadened evaluation to infographics, charts, multi-domain documents, and long PDF-style inputs [[27](#bib.bib4), [26](#bib.bib5), [46](#bib.bib25), [25](#bib.bib27)]. Recent benchmarks such as OCRBench, OCRBench v2, and MMDocBench further probe OCR, localization, fine-grained perception, and reasoning over complex document layouts [[24](#bib.bib24), [55](#bib.bib29), [8](#bib.bib47)].

More general MLLM evaluations, including MME, MMBench, SEED-Bench, and MMMU, assess multimodal perception, reasoning, knowledge, and instruction following across broad visual domains [[7](#bib.bib6), [23](#bib.bib7), [21](#bib.bib8), [53](#bib.bib26)]. Multilingual and culturally broader benchmarks have also begun to extend evaluation beyond high-resource languages [[22](#bib.bib23), [33](#bib.bib28), [52](#bib.bib32)]. However, these resources primarily emphasize natural scenes, modern documents, charts, or web-style content. They rarely evaluate historical manuscripts whose interpretation depends jointly on rare scripts, physical materials, irregular layouts, degradation, and preservation-related evidence.

### 2.2 Historical and Palm-Leaf Manuscript Analysis

Historical document analysis has long studied binarization, layout parsing, baseline detection, handwriting recognition, and writer identification for degraded archival materials [[36](#bib.bib21), [12](#bib.bib22), [30](#bib.bib10), [4](#bib.bib41)]. Palm-leaf manuscripts form a particularly challenging subset because of their elongated geometry, non-paper writing supports, low-contrast strokes, binding holes, coatings, surface damage, and visually complex non-Latin scripts.

Prior work has introduced resources and methods for Balinese, Khmer, Sundanese, Malayalam, Tamil, Grantha, and Kannada palm-leaf manuscripts [[17](#bib.bib11), [45](#bib.bib12), [39](#bib.bib13), [29](#bib.bib16), [14](#bib.bib17), [15](#bib.bib18), [34](#bib.bib19)]. The ICFHR palm-leaf benchmarks evaluated binarization, text-line segmentation, glyph recognition, word recognition, and transliteration across several Southeast Asian collections [[18](#bib.bib14), [16](#bib.bib15)]. More recent studies have addressed enhancement, dataset expansion, recognition, layout analysis, damage segmentation, and text-line segmentation [[42](#bib.bib34), [44](#bib.bib35), [43](#bib.bib33), [40](#bib.bib36), [41](#bib.bib20), [49](#bib.bib30), [38](#bib.bib31)]. These resources, however, primarily treat manuscripts as recognition, segmentation, or restoration targets. PalmLeaf-VQA instead evaluates whether MLLMs can answer broader visual questions about manuscripts as both textual documents and physical artifacts.

## 3 PalmLeaf-VQA Benchmark

| Collection | Train | Val | Test | Images | QA |
| --- | --- | --- | --- | --- | --- |
| Balinese | 60 | 10 | 30 | 100 | 800 |
| Grantha | 42 | 7 | 21 | 70 | 560 |
| Jathakam | 59 | 10 | 30 | 99 | 792 |
| Kambaramayanam | 48 | 8 | 24 | 80 | 640 |
| Kannada | 154 | 26 | 77 | 257 | 2,056 |
| Khmer | 93 | 15 | 47 | 155 | 1,240 |
| Sundanese | 37 | 6 | 18 | 61 | 488 |
| Tamil | 60 | 10 | 31 | 101 | 808 |
| Total | 553 | 92 | 278 | 923 | 7,384 |

Table 2: PalmLeaf-VQA dataset statistics by collection group. Splits are image-disjoint. Each image has eight question-answer pairs.

PalmLeaf-VQA reformulates curated palm-leaf manuscript collections as a unified benchmark for manuscript-aware visual question answering. Figure [1](#S1.F1 "Figure 1 ‣ 1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") summarizes its collections, question categories, and task types, while Table [2](#S3.T2 "Table 2 ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") reports collection-level statistics.

### 3.1 Source Collections and Curation

PalmLeaf-VQA draws on public and research-oriented manuscript resources from South and Southeast Asia, including AMADI\_LontarSet [[17](#bib.bib11)], the SleukRith Set [[45](#bib.bib12)], Sundanese palm-leaf manuscripts [[39](#bib.bib13)], and the ICFHR 2018 resources [[18](#bib.bib14)]. Additional sources cover Grantha, Jathakam, Kambaramayanam, Kannada, Malayalam, and Tamil manuscript traditions  [[15](#bib.bib18), [34](#bib.bib19), [29](#bib.bib16), [14](#bib.bib17)].

Because the original datasets were developed for recognition, segmentation, layout analysis, and transcription, they were not merged directly. We removed unusable captures, unrelated content, severe framing errors, and duplicate or near-duplicate images. Cropping and framing normalization were applied only when necessary, while preserving manuscript content, degradation, binding structures, and material characteristics.

The final benchmark contains eight collection groups: Balinese, Grantha, Jathakam, Kambaramayanam, Kannada, Khmer, Sundanese, and Tamil. We use *collection group* because these labels refer to source collections or manuscript traditions and do not always correspond one-to-one with distinct scripts.

### 3.2 Question Taxonomy and Answer Design

Each image is paired with eight questions covering script or collection identity, physical condition, visible line count, symbols and drawings, material and coating, binding and holes, scribe and margins, and other physical features. With one question from each category per image, the taxonomy is balanced and decomposes aggregate performance into fine-grained document and visual capabilities [[8](#bib.bib47), [20](#bib.bib44), [55](#bib.bib29)].

Questions are grounded in visually observable evidence rather than external historical knowledge or full-text translation. The eight categories are mapped to five VQA task types: classification, counting, binary recognition, layout reasoning, and attribute recognition. Figure [2](#S3.F2 "Figure 2 ‣ 3.2 Question Taxonomy and Answer Design ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") complements the collection statistics in Table [2](#S3.T2 "Table 2 ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") by visualizing this two-level benchmark composition. The inner ring aggregates the eight equally represented question categories into the five task types, while the outer ring shows how the question–answer pairs are distributed across the eight collection groups. The larger Kannada and Khmer segments reflect their larger image counts, whereas every image still contributes the same eight question categories.

![Refer to caption](images/fig_02.jpg)

Figure 2: Task-type and collection distribution in PalmLeaf-VQA.
The nested donut summarizes 7,384 question–answer pairs from 923 manuscript images. The inner ring aggregates the eight equally represented question categories into five VQA task types, while the outer ring decomposes each task-type segment across the eight collection groups.

Answers may be single-label or multi-label. Categorical properties use canonical vocabularies, binary properties use standardized labels, and visible-line counts are represented numerically. Multi-label answers are stored as unordered canonical sets. The same reference annotations are used for open-answer and constrained-answer evaluation.

### 3.3 Annotation and Validation

The annotation team comprised 12 annotators from South, Southeast, and East Asia with experience in palm-leaf manuscripts, historical document analysis, or the represented manuscript traditions. Assignments were matched to regional, script, or collection familiarity whenever possible, consistent with culturally grounded VQA practices that emphasize relevant linguistic and cultural expertise [[33](#bib.bib28)].
Each question–answer pair was written by one annotator and independently reviewed by a second team member. Disagreements were resolved through discussion and adjudication by an experienced reviewer, while unresolved cases were excluded.

Annotations were checked for visual answerability, category consistency, and agreement with the image evidence. Script names, categorical attributes, binary labels, numeric counts, punctuation, and multi-label formatting were standardized. Full guidelines and agreement statistics are provided in the supplementary material.

### 3.4 Quality Control, Splits, and Release

Images were inspected for visibility, framing, relevance, and capture quality. Exact duplicates were detected through file-level matching, while near-duplicates were screened using perceptual similarity, source metadata, and manual inspection.

The benchmark contains 923 images and 7,384 question–answer pairs, divided into image-disjoint training, validation, and test splits of 553, 92, and 278 images. Each image contributes one question per category, making the benchmark balanced by question category.

Where reliable identifiers were available, images from the same physical manuscript or capture sequence were assigned to the same split. Otherwise, source folders, filenames, metadata, and near-duplicate clusters were used as grouping evidence. We therefore describe the benchmark as image-disjoint rather than fully manuscript-disjoint. For restricted sources, we will release annotations, source identifiers, retrieval instructions, and processing scripts.

## 4 Evaluation Protocol

### 4.1 Task and Test Setting

Following standard VQA formulations [[1](#bib.bib1), [37](#bib.bib2), [28](#bib.bib3)] and recent document-focused multimodal benchmarks [[25](#bib.bib27), [55](#bib.bib29), [8](#bib.bib47)], a model receives a manuscript image $I\_{i}$ and question $q\_{i}$ and predicts an answer $\hat{a}\_{i}$. Evaluation is conducted on 2,224 question–answer pairs from 278 image-disjoint test images.

Models receive only the image and question, without OCR transcripts, source metadata, ground-truth labels, preservation annotations, or demonstrations. The validation split is used to finalize normalization rules and prompt templates, which are fixed before test evaluation. The training split is not used in the reported zero-shot experiments.

All models use the same test examples and scoring pipeline. Model identifiers, API access dates, image-resolution settings, decoding parameters, and implementation details are provided in the supplementary material.

### 4.2 Prompting Conditions

We evaluate free-form and constrained generation, two complementary settings commonly used in recent multimodal benchmarks [[23](#bib.bib7), [53](#bib.bib26), [54](#bib.bib46), [25](#bib.bib27), [8](#bib.bib47)]. In the open-answer setting, models generate a free-form response without category-specific answer choices. In the constrained-answer setting, models additionally receive the required output format and, when applicable, the canonical answer vocabulary.

The image, question, and reference annotation remain unchanged across conditions. This comparison separates visual-understanding errors from lexical and formatting variation. We use *closed* only as a compact label in figures and tables. All models are evaluated without task-specific fine-tuning.

### 4.3 Answer Normalization and Metrics

Predictions and references are normalized through lowercasing, whitespace and punctuation cleanup, canonicalization of script and collection names, standardization of binary labels, and numeric parsing. Multi-label answers are represented as unordered canonical sets, and invalid or unparseable outputs are counted as incorrect.

Our primary metric is exact-match accuracy:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathrm{EM}=\frac{1}{N}\sum\_{i=1}^{N}\mathbf{1}\left[\mathrm{norm}(\hat{a}\_{i})=\mathrm{norm}(a\_{i})\right], $$ |  | (1) |

where $N$ is the number of test examples, $\hat{a}\_{i}$ is the predicted answer, $a\_{i}$ is the reference answer, and $\mathrm{norm}(\cdot)$ denotes answer normalization.

For multi-label questions, exact match requires equality between the predicted and reference sets. We additionally report precision, recall, F1, and Jaccard similarity to capture partial correctness. For line-count questions, we report exact accuracy and *within-one accuracy*. Complete parsing rules and metric definitions are provided in the supplementary material.

### 4.4 Fine-Grained and Human Evaluation

Following recent diagnostic benchmarks that report results across skills, document types, and evidence granularity [[55](#bib.bib29), [20](#bib.bib44), [32](#bib.bib45)], we analyze performance by collection group, question category, task type, answer cardinality, and prompting condition. This includes separate results for single-answer and multi-answer questions and for classification, counting, binary recognition, layout reasoning, and attribute recognition.

Human performance is evaluated on a balanced test subset under the same constrained-answer protocol used for the models. Three independent responses are collected per question. Human EM and F1 are averaged over all 768 responses, while W1 is computed over the 96 responses to the 32 visible-line-count questions. Response consistency is measured using mean pairwise exact agreement after normalization. Full details are provided in the supplementary material.

## 5 Experiments

We evaluate recent proprietary and open-weight models on the PalmLeaf-VQA held-out test split using the protocol defined in Section [4](#S4 "4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"). Following established MLLM and document-understanding benchmarks [[23](#bib.bib7), [24](#bib.bib24), [25](#bib.bib27)], we use exact-match accuracy (EM) as the primary metric and report mean answer F1 and within-one line-count accuracy (W1) as complementary measures. All quantitative results are obtained from directly measured prediction runs without task-specific fine-tuning.

### 5.1 Models and Experimental Setup

Our evaluation includes proprietary MLLMs, open-weight vision-language models, and text-only controls. The proprietary systems are Gemini 3.5 Flash and Gemini 3.1 Flash Lite [[11](#bib.bib54), [10](#bib.bib55)], and ChatGPT 5.5 [[31](#bib.bib53)]. The open-weight multimodal models include Qwen3-VL-8B [[2](#bib.bib49)], Qwen2.5-VL-7B and Qwen2.5-VL-3B [[3](#bib.bib50)], InternVL3.5-8B and InternVL3.5-4B [[48](#bib.bib48)], and Gemma-3-4B-IT [[9](#bib.bib52)]. We additionally include Llama-3.1-8B and Llama-3.2-3B as text-only controls [[6](#bib.bib51)]; these models receive the question but not the manuscript image.

Every model is evaluated on the same 2,224 test questions under the open-answer and constrained-answer conditions described in Section [4](#S4 "4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"). We use the same image inputs, normalization procedure, and scoring implementation across systems. Exact model identifiers, API access dates, decoding parameters, image-resolution settings, prompt templates, hardware configurations, and inference details are provided in the supplementary material.

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  |  | Constrained-answer | | | Free-form/open | | |
| Type | Model | EM | F1 | W1 | EM | F1 | W1 |
| Open-weight | Qwen3-VL-8B | 44.02 | 54.73 | 71.22 | 21.49 | 21.80 | 68.60 |
| Qwen2.5-VL-7B | 31.03 | 37.41 | 61.87 | 13.62 | 13.95 | 71.92 |
| Qwen2.5-VL-3B | 35.21 | 41.71 | 56.29 | 15.15 | 15.61 | 54.33 |
| InternVL3.5-8B | 44.96 | 54.48 | 62.05 | 24.78 | 25.02 | 61.51 |
| InternVL3.5-4B | 46.00 | 54.93 | 59.71 | 24.96 | 25.12 | 65.65 |
| Llama-3.1-8B | 31.65 | 34.05 | 34.35 | 8.00 | 8.00 | 3.96 |
| Llama-3.2-3B | 26.26 | 26.26 | 23.92 | 7.91 | 7.91 | 0.00 |
| Gemma-3-4B-IT | 30.94 | 40.13 | 14.75 | 19.29 | 21.58 | 29.50 |
| Proprietary | Gemini 3.5 Flash | 58.00 | 67.25 | 93.88 | 43.03 | 43.31 | 95.13 |
| ChatGPT 5.5 | 55.40 | 66.17 | 93.53 | 40.50 | 39.16 | 94.68 |
| Gemini 3.1 FL | 47.53 | 58.80 | 74.28 | 39.52 | 39.58 | 75.72 |

Table 3: Full model results on PalmLeaf-VQA under constrained-answer and free-form/open prompting. Values are percentages on the held-out test split. Type distinguishes open-weight models from proprietary systems. EM denotes exact-match accuracy, F1 denotes mean answer F1, and W1 denotes within-one accuracy for line-count questions. Bold marks the best result within each access type. FL denotes Flash-Lite.

|  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Bal | Gra | Jat | Kam | Kan | Khm | Sun | Tam | Avg. |
| Qwen3-VL-8B | 47.9 | 38.7 | 38.3 | 47.9 | 41.6 | 42.6 | 43.8 | 54.8 | 44.0 |
| Qwen2.5-VL-7B | 30.0 | 29.2 | 46.2 | 28.6 | 25.0 | 32.2 | 29.2 | 34.7 | 31.0 |
| Qwen2.5-VL-3B | 27.5 | 41.1 | 33.3 | 38.0 | 34.9 | 43.4 | 27.8 | 31.0 | 35.2 |
| InternVL3.5-8B | 50.8 | 67.3 | 37.9 | 48.4 | 38.1 | 46.8 | 43.8 | 43.1 | 45.0 |
| InternVL3.5-4B | 49.2 | 50.0 | 42.9 | 49.0 | 47.7 | 37.0 | 39.6 | 54.0 | 46.0 |
| Llama-3.1-8B | 34.2 | 40.5 | 36.2 | 32.8 | 18.7 | 37.5 | 24.3 | 45.6 | 31.6 |
| Llama-3.2-3B | 25.0 | 28.0 | 33.8 | 24.0 | 13.8 | 35.6 | 18.8 | 41.9 | 26.3 |
| Gemma-3-4B-IT | 31.2 | 18.5 | 21.7 | 28.6 | 41.2 | 28.2 | 31.2 | 28.2 | 30.9 |
| Gemini 3.5 Flash | 65.8 | 64.3 | 58.3 | 51.0 | 57.0 | 56.9 | 61.1 | 53.6 | 58.0 |
| ChatGPT 5.5 | 62.1 | 48.2 | 54.2 | 47.4 | 59.4 | 51.3 | 59.0 | 55.2 | 55.4 |
| Gemini 3.1 FL | 57.1 | 42.9 | 41.7 | 38.5 | 48.7 | 47.6 | 52.8 | 48.0 | 47.5 |

Table 4: Collection-level exact-match accuracy under constrained-answer prompting. Values are percentages on the held-out test split. Avg. matches constrained EM in Table [3](#S5.T3 "Table 3 ‣ 5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"). Column abbreviations: Balinese (Bal), Grantha (Gra), Jathakam (Jat), Kambaramayanam (Kam), Kannada (Kan), Khmer (Khm), Sundanese (Sun), and Tamil (Tam).

| Evaluator | Questions | EM | F1 | W1 |
| --- | --- | --- | --- | --- |
| Human participants | 256 | 87.50 | 92.40 | 96.88 |
| Gemini 3.5 Flash | 256 | 58.59 | 67.07 | 93.75 |
| ChatGPT 5.5 | 256 | 59.77 | 69.89 | 90.63 |

Table 5: Human and model performance on a balanced 256-question subset.
Human EM and F1 are averaged over 768 responses, while human W1 is computed over 96 responses to the 32 line-count questions. Model EM and F1 are computed over 256 questions, while model W1 is computed over the corresponding 32 line-count questions. All evaluators use the constrained-answer setting. Values are percentages.

### 5.2 Overall Performance

Table [3](#S5.T3 "Table 3 ‣ 5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") yields three main observations. First, proprietary multimodal models lead the benchmark. Gemini 3.5 Flash achieves the strongest constrained-answer result with 58.00% EM, 67.25% F1, and 93.88% W1, followed by ChatGPT 5.5 at 55.40% EM and Gemini 3.1 Flash Lite at 47.53% EM.

Second, among open-weight vision-language models, InternVL3.5-4B performs best under constrained-answer prompting with 46.00% EM, slightly ahead of InternVL3.5-8B (44.96%) and Qwen3-VL-8B (44.02%). This result indicates that parameter count alone is not decisive for palm-leaf manuscript understanding. Third, the text-only Llama controls perform substantially worse than image-conditioned models, confirming that the manuscript image provides essential evidence beyond the question text.

The same ranking largely holds under open-answer prompting. Gemini 3.5 Flash again performs best with 43.03% EM, followed by ChatGPT 5.5 (40.50%) and Gemini 3.1 Flash Lite (39.52%). Even so, the best constrained-answer model reaches only 58.00% EM, leaving substantial headroom for future progress and showing that PalmLeaf-VQA is far from saturated by current general-purpose MLLMs.

The gap between EM and F1 further suggests that models often recover partially correct information without producing the full canonical answer. For Gemini 3.5 Flash, this gap is more than nine points under constrained prompting, which is especially relevant for preservation-oriented questions where a response may capture one valid attribute while omitting another required one.

![Refer to caption](images/fig_03.jpg)

(a) Open- versus constrained-answer exact-match accuracy (%).

![Refer to caption](images/fig_04.jpg)

(b) Performance by answer type (%).

Figure 3: Performance under different prompting and answer settings.
(a) Exact-match accuracy under open-answer and constrained-answer prompting.
(b) Performance by answer type, including single-answer EM, multi-answer F1, and exact line-count accuracy.

### 5.3 Effect of Prompting and Answer Cardinality

Figure [3](#S5.F3 "Figure 3 ‣ 5.2 Overall Performance ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") shows two consistent trends. First, constrained-answer prompting improves performance for every evaluated model. Gemini 3.5 Flash improves from 43.03% to 58.00% EM, a gain of 14.97 percentage points. ChatGPT 5.5 improves by 14.90 points, while Gemini 3.1 Flash Lite gains 8.01 points. Larger gains are observed for several open-weight models, including Qwen3-VL-8B (22.53 points), InternVL3.5-8B (20.18 points), and InternVL3.5-4B (21.04 points). Across all eleven paired comparisons, constrained prompting improves EM by an average of 17.52 percentage points.

This improvement shows that part of the challenge lies in answer-space variance: under open-answer prompting, models often produce explanations, paraphrases, or near-miss descriptions that do not map cleanly to the canonical label space. However, output control is only part of the story. Even with constrained prompting, the strongest model remains incorrect on more than two-fifths of the test questions, indicating that the main bottleneck is still visual understanding rather than answer formatting alone.

Second, multi-answer questions are consistently harder than single-answer questions, as shown in Figure [3](#S5.F3 "Figure 3 ‣ 5.2 Overall Performance ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions")(b). These cases require models to recover the complete set of valid attributes rather than only the most salient one. Typical errors include missing secondary attributes and adding plausible but unsupported labels, which lowers exact-match accuracy even when part of the prediction is correct.

### 5.4 Collection-Level Performance

Table [4](#S5.T4 "Table 4 ‣ 5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") reveals substantial variation across collection groups. Gemini 3.5 Flash achieves the strongest average result and leads on five of the eight collections. Its highest score is obtained on Balinese (65.8%), followed by Grantha (64.3%) and Sundanese (61.1%), while Kambaramayanam is the most difficult group at 51.0%. The resulting spread of 14.8 points indicates that aggregate performance masks meaningful collection-specific differences.

The strongest model is not always the same across collections. InternVL3.5-8B obtains the best Grantha result at 67.3%, despite a lower overall average, while ChatGPT 5.5 performs best on Kannada and Tamil with 59.4% and 55.2%, respectively. This pattern suggests that collection-level performance depends on properties such as script appearance, line density, page geometry, acquisition quality, and preservation condition, rather than on overall model scale alone.

Collection difficulty is also not explained simply by sample size. Kannada is the largest group but is not the easiest, whereas the smaller Balinese and Grantha groups are among the strongest for several models. These results motivate reporting collection-level accuracy in addition to the global leaderboard.

### 5.5 Category-Level Performance

Figure [4](#S5.F4 "Figure 4 ‣ 5.5 Category-Level Performance ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") shows a clear split between globally visible manuscript properties and localized, interpretation-heavy cues. Across the leading constrained-answer models, categories such as material and coating and binding and holes are recognized more reliably than physical condition, margins, and other physical features. The latter categories often depend on small cracks, stains, faded regions, edge damage, or subtle non-textual marks that are easy to miss in full-page reasoning.

![Refer to caption](images/fig_05.jpg)

Figure 4: Question-category performance under constrained-answer prompting. Exact-match accuracy (%) is reported on the held-out PalmLeaf-VQA test split across the eight question categories. Rows correspond to question categories, and columns correspond to five selected high-performing models. Color intensity indicates accuracy, showing stronger performance on material and coating and binding and holes, while localized physical-feature and physical-condition reasoning remain challenging.

Line counting exhibits a different failure profile. The strongest models achieve high within-one accuracy even when exact line-count accuracy is lower, indicating that they often recover the approximate page structure but miss the reference count by one line. These errors are common when text lines are faint, broken, overlapping, or partially occluded.

Script or collection identification also remains difficult. Models must distinguish visually similar and underrepresented writing traditions that are unlikely to be well covered in generic multimodal pretraining. The collection-level results further show that this capability is highly model-dependent rather than uniformly improving with overall benchmark strength.

### 5.6 Human Baseline

We evaluate human performance on a balanced subset of 256 test questions, with four questions sampled from each collection–category combination. Eight domain-experienced participants answer under the same constrained-answer protocol used for model evaluation, with three independent responses per question.

Human EM and F1 are averaged over all 768 responses, while W1 is computed over the 96 responses associated with the 32 visible-line-count questions. As shown in Table [5](#S5.T5 "Table 5 ‣ 5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"), humans achieve 87.50% EM, 92.40% F1, and 96.88% W1, with a mean pairwise exact agreement of 86.0%.

On the same subset, Gemini 3.5 Flash achieves 58.59% EM, 67.07% F1, and 93.75% W1, while ChatGPT 5.5 achieves 59.77% EM, 69.89% F1, and 90.63% W1. The corresponding human–model EM gaps are 28.91 and 27.73 percentage points.

### 5.7 Error Analysis

We observe four recurring failure modes. The first is rare-script and collection confusion, where visually unfamiliar scripts are mapped to more common or visually similar traditions. The second is localized physical-feature failure, where models overlook small cracks, stains, marginal marks, or other non-textual artifacts that are critical for preservation-oriented questions.

The third failure mode is layout and counting ambiguity. In many line-count questions, models predict the approximate structure correctly but fail to determine the exact number of visible lines, especially when strokes are faint or overlapping. The high W1 scores relative to exact count accuracy make this pattern particularly clear.

The fourth is answer incompleteness and output-space drift, which is most visible in open-answer and multi-answer settings. Models often return descriptive phrases instead of canonical labels, predict only the most salient attribute, or add plausible but unsupported secondary labels. Constrained prompting reduces these errors, but it does not remove the underlying visual-reasoning limitations.

Overall, the error profile suggests that progress on PalmLeaf-VQA will require more than stronger OCR. Effective models must combine rare-script representation, localized visual attention, preservation-aware reasoning, precise structural counting, and controlled multi-label generation.

## 6 Discussion and Limitations

### 6.1 Main Findings

PalmLeaf-VQA extends document VQA beyond transcription and conventional layout analysis by evaluating historical manuscripts as both textual documents and physical artifacts. The strongest model reaches only 58.00% exact-match accuracy, indicating a substantial gap between general-purpose multimodal reasoning and manuscript understanding.

Constrained-answer prompting improves EM by 17.52 points on average, showing that open-answer evaluation is affected by lexical variation and output-format drift. However, the remaining gap is still large, which indicates that the main difficulty is visual rather than purely linguistic. Models continue to struggle with rare-script identification, localized damage, line counting, and multi-attribute prediction. Performance also varies substantially across collections, suggesting that script appearance, image quality, page geometry, and preservation condition all strongly affect model behavior.

### 6.2 Scope and Limitations

PalmLeaf-VQA is smaller than web-scale VQA datasets because digitized palm-leaf resources are limited, fragmented, and require substantial manual curation. The eight collection groups cover multiple traditions but do not represent the full geographic, linguistic, chronological, or material diversity of palm-leaf manuscripts. The source collections also differ in framing, resolution, background, acquisition conditions, and preservation quality. Although the benchmark is image-disjoint and related images are grouped whenever reliable source information is available, incomplete metadata prevents us from claiming fully manuscript-disjoint splits.

In addition, the annotations focus on visually observable properties and do not cover transcription, translation, dating, authorship, or deeper philological interpretation. Exact-match accuracy is strict and reproducible, but it may penalize semantically reasonable answers that differ from the canonical representation. We therefore also report F1, Jaccard similarity, and within-one line-count accuracy. Still, these metrics do not measure explanation quality, confidence calibration, or whether the model relied on the correct image region.

### 6.3 Future Directions

Future work may extend PalmLeaf-VQA with newly digitized traditions, stronger manuscript-level provenance, richer preservation labels, region-grounded annotations, and broader expert evaluations across additional manuscript traditions. Connecting visual inspection with transcription and historical metadata would further broaden its use in cultural-heritage analysis.

## 7 Conclusion

We introduced PalmLeaf-VQA, a multi-script benchmark for visual question answering over historical palm-leaf manuscripts. The dataset contains 923 curated images and 7,384 newly annotated question-answer pairs across eight collection groups and eight manuscript-aware categories, covering classification, counting, layout reasoning, and preservation-related visual understanding.

Our evaluation of proprietary MLLMs, open-weight vision-language models, and text-only controls shows that current systems remain limited in this domain. Gemini 3.5 Flash achieves the strongest result, but reaches only 58.00% exact-match accuracy under constrained-answer prompting. Persistent errors in rare-script recognition, localized physical-feature analysis, line counting, and multi-attribute prediction show that the challenge extends beyond OCR and answer formatting.

PalmLeaf-VQA provides a reproducible benchmark for developing multimodal models with stronger rare-script representations, localized visual attention, structural precision, and preservation-aware reasoning for historical document analysis.

## References

* [1]
  S. Antol, A. Agrawal, J. Lu, M. Mitchell, D. Batra, C. L. Zitnick, and D. Parikh (2015)
  VQA: visual question answering.
  In International Conference on Computer Vision,
  pp. 2425–2433.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.2.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.1](#S4.SS1.p1.1 "4.1 Task and Test Setting ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [2]
  S. Bai, Y. Cai, R. Chen, K. Chen, X. Chen, Z. Cheng, L. Deng, W. Ding, C. Gao, C. Ge, W. Ge, Z. Guo, Q. Huang, J. Huang, F. Huang, B. Hui, S. Jiang, Z. Li, M. Li, M. Li, K. Li, Z. Lin, J. Lin, X. Liu, J. Liu, C. Liu, Y. Liu, D. Liu, S. Liu, D. Lu, R. Luo, C. Lv, R. Men, L. Meng, X. Ren, X. Ren, S. Song, Y. Sun, J. Tang, J. Tu, J. Wan, P. Wang, P. Wang, Q. Wang, Y. Wang, T. Xie, Y. Xu, H. Xu, J. Xu, Z. Yang, M. Yang, J. Yang, A. Yang, B. Yu, F. Zhang, H. Zhang, X. Zhang, B. Zheng, H. Zhong, J. Zhou, F. Zhou, J. Zhou, Y. Zhu, and K. Zhu (2025)
  Qwen3-VL technical report.
  arXiv preprint arXiv:2511.21631.
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [3]
  S. Bai, K. Chen, X. Liu, J. Wang, W. Ge, S. Song, K. Dang, P. Wang, S. Wang, J. Tang, H. Zhong, Y. Zhu, M. Yang, Z. Li, J. Wan, P. Wang, W. Ding, Z. Fu, Y. Xu, J. Ye, X. Zhang, T. Xie, Z. Cheng, H. Zhang, Z. Yang, H. Xu, and J. Lin (2025)
  Qwen2.5-VL technical report.
  arXiv preprint arXiv:2502.13923.
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [4]
  S. Cascianelli, V. Pippi, M. Maarand, M. Cornia, L. Baraldi, C. Kermorvant, and R. Cucchiara (2022)
  The LAM dataset: a novel benchmark for line-level handwritten text recognition.
  In International Conference on Pattern Recognition,
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p1.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [5]
  S. Chu, L. Lin, and X. Tian (2023)
  Evaluation of the deterioration state of historical palm leaf manuscripts from Burma.
  Forests 14 (9), pp. 1775.
  External Links: [Document](https://dx.doi.org/10.3390/f14091775)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [6]
  A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Yang, A. Fan, et al. (2024)
  The Llama 3 herd of models.
  External Links: 2407.21783,
  [Link](https://arxiv.org/abs/2407.21783)
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [7]
  C. Fu, P. Chen, Y. Shen, Y. Qin, M. Zhang, X. Lin, J. Yang, X. Zheng, K. Li, X. Sun, Y. Wu, and R. Ji (2023)
  MME: a comprehensive evaluation benchmark for multimodal large language models.
  arXiv preprint arXiv:2306.13394.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [8]
  L. Fu, B. Yang, Z. Kuang, J. Song, Y. Li, L. Zhu, Q. Luo, X. Wang, H. Lu, M. Huang, Z. Li, G. Tang, B. Shan, C. Lin, Q. Liu, B. Wu, H. Feng, H. Liu, C. Huang, J. Tang, W. Chen, L. Jin, Y. Liu, and X. Bai (2025)
  OCRBench v2: an improved benchmark for evaluating large multimodal models on visual text localization and reasoning.
  In Advances in Neural Information Processing Systems Datasets and Benchmarks Track,
  Cited by: [Summary](#S0.SSx1.p1.1 "Summary ‣ Supplementary Material ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§B](#S2a.p1.1 "B Experimental Setup and Prompting ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.2](#S3.SS2.p1.1 "3.2 Question Taxonomy and Answer Design ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§C](#S3a.p1.1 "C Answer Normalization and Evaluation Metrics ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.1](#S4.SS1.p1.1 "4.1 Task and Test Setting ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.2](#S4.SS2.p1.1 "4.2 Prompting Conditions ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§F](#S6a.p1.1 "F Extended Error Analysis ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [9]
  Gemma Team, A. Kamath, J. Ferret, S. Pathak, N. Vieillard, R. Merhej, S. Perrin, T. Matejovicova, A. Ramé, M. Rivière, and L. Rouillard (2025)
  Gemma 3 technical report.
  External Links: 2503.19786,
  [Link](https://arxiv.org/abs/2503.19786)
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [10]
  Google DeepMind (2026)
  What’s new in Gemini 3.1.
  Note: <https://ai.google.dev/gemini-api/docs/gemini-3>Accessed: 2026-06-26
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [11]
  Google DeepMind (2026)
  What’s new in Gemini 3.5 Flash.
  Note: <https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.5>Accessed: 2026-06-26
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [12]
  T. Gruning, R. Labahn, M. Diem, F. Kleber, and S. Fiel (2018)
  READ-BAD: a new dataset and evaluation scheme for baseline detection in archival documents.
  In International Workshop on Document Analysis Systems,
  pp. 351–356.
  External Links: [Document](https://dx.doi.org/10.1109/DAS.2018.38)
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p1.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [13]
  Y. Huang, T. Lv, L. Cui, Y. Lu, and F. Wei (2022)
  LayoutLMv3: pre-training for document AI with unified text and image masking.
  In Proceedings of the 30th ACM International Conference on Multimedia,
  pp. 4083–4091.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [14]
  I. Jailingeswari and S. Gopinathan (2024)
  Tamil handwritten palm leaf manuscript dataset (THPLMD).
  Data in Brief 53, pp. 110100.
  External Links: [Document](https://dx.doi.org/10.1016/j.dib.2024.110100)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [15]
  Jyothi RL (2021)
  Grantha palm leaf images.
  Note: Mendeley Data
  External Links: [Document](https://dx.doi.org/10.17632/c5xn6cfg8y.1)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [16]
  M. W. A. Kesiman, J. Burie, and J. Ogier (2018)
  Benchmarking of document image analysis tasks for palm leaf manuscripts from southeast Asia.
  Journal of Imaging 4 (2), pp. 43.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [17]
  M. W. A. Kesiman, J. Burie, G. N. M. A. Wibawantara, I. M. G. Sunarya, and J. Ogier (2016)
  AMADI LontarSet: the first handwritten Balinese palm leaf manuscripts dataset.
  In International Conference on Frontiers in Handwriting Recognition,
  pp. 168–173.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [18]
  M. W. A. Kesiman, D. Valy, J. Burie, E. Paulus, M. Suryani, S. Hadi, M. Verleysen, S. Chhun, and J. Ogier (2018)
  ICFHR 2018 competition on document image analysis tasks for southeast Asian palm leaf manuscripts.
  In International Conference on Frontiers in Handwriting Recognition,
  pp. 90–95.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.12.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [19]
  G. Kim, T. Hong, M. Yim, J. Nam, J. Park, J. Yim, W. Hwang, S. Yun, D. Han, and S. Park (2022)
  OCR-free document understanding transformer.
  In European Conference on Computer Vision,
  pp. 498–517.
  External Links: [Document](https://dx.doi.org/10.1007/978-3-031-19815-1%5F29)
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [20]
  B. Li, Z. Lin, W. Peng, J. d. D. Nyandwi, D. Jiang, Z. Ma, S. Khanuja, R. Krishna, G. Neubig, and D. Ramanan (2024)
  NaturalBench: evaluating vision-language models on natural adversarial samples.
  arXiv preprint arXiv:2410.14669.
  Cited by: [§A.6](#S1.SS6.p4.1 "A.6 Question Construction Principles ‣ A Additional Dataset Construction Details ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.2](#S3.SS2.p1.1 "3.2 Question Taxonomy and Answer Design ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§D.1](#S4.SS1a.p3.1 "D.1 Balanced Subset Construction ‣ D Human Baseline Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.4](#S4.SS4.p1.1 "4.4 Fine-Grained and Human Evaluation ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [21]
  B. Li, R. Wang, G. Wang, Y. Ge, Y. Ge, and Y. Shan (2024)
  SEED-Bench: benchmarking multimodal large language models.
  In IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 13299–13308.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [22]
  F. Liu, E. Bugliarello, E. M. Ponti, S. Reddy, N. Collier, and D. Elliott (2021)
  Visually grounded reasoning across languages and cultures.
  In Conference on Empirical Methods in Natural Language Processing,
  pp. 10467–10485.
  Cited by: [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [23]
  Y. Liu, H. Duan, Y. Zhang, B. Li, S. Zhang, W. Zhao, Y. Yuan, J. Wang, C. He, Z. Liu, K. Chen, and D. Lin (2024)
  MMBench: is your multi-modal model an all-around player?.
  In European Conference on Computer Vision,
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§B](#S2a.p1.1 "B Experimental Setup and Prompting ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.2](#S4.SS2.p1.1 "4.2 Prompting Conditions ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§5](#S5.p1.1 "5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [24]
  Y. Liu, Z. Li, M. Huang, B. Yang, W. Yu, C. Li, X. Yin, C. Liu, L. Jin, and X. Bai (2024)
  OCRBench: on the hidden mystery of OCR in large multimodal models.
  Science China Information Sciences 67, pp. 220102.
  External Links: [Document](https://dx.doi.org/10.1007/s11432-024-4235-6)
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.10.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§C](#S3a.p1.1 "C Answer Normalization and Evaluation Metrics ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§5](#S5.p1.1 "5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [25]
  Y. Ma, Y. Zang, L. Chen, M. Chen, Y. Jiao, X. Li, X. Lu, Z. Liu, Y. Ma, X. Dong, P. Zhang, L. Pan, Y. Jiang, J. Wang, Y. Cao, and A. Sun (2024)
  MMLongBench-Doc: benchmarking long-context document understanding with visualizations.
  In Advances in Neural Information Processing Systems,
  Cited by: [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.8.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.1](#S4.SS1.p1.1 "4.1 Task and Test Setting ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.2](#S4.SS2.p1.1 "4.2 Prompting Conditions ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§5](#S5.p1.1 "5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [26]
  A. Masry, D. X. Long, J. Q. Tan, S. Joty, and E. Hoque (2022)
  ChartQA: a benchmark for question answering about charts with visual and logical reasoning.
  In Findings of the Association for Computational Linguistics: ACL 2022,
  pp. 2263–2279.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.6.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [27]
  M. Mathew, V. Bagal, R. P. Tito, D. Karatzas, E. Valveny, and C. V. Jawahar (2022)
  InfographicVQA.
  In IEEE/CVF Winter Conference on Applications of Computer Vision,
  pp. 1697–1706.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.5.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [28]
  M. Mathew, D. Karatzas, and C. V. Jawahar (2021)
  DocVQA: a dataset for VQA on document images.
  In IEEE/CVF Winter Conference on Applications of Computer Vision,
  pp. 2200–2209.
  Cited by: [Summary](#S0.SSx1.p1.1 "Summary ‣ Supplementary Material ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.4.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§C](#S3a.p1.1 "C Answer Normalization and Evaluation Metrics ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.1](#S4.SS1.p1.1 "4.1 Task and Test Setting ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [29]
  B. J. B. Nair and N. S. Rani (2023)
  HMPLMD: handwritten Malayalam palm leaf manuscript dataset.
  Data in Brief 47, pp. 108960.
  External Links: [Document](https://dx.doi.org/10.1016/j.dib.2023.108960)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [30]
  K. Nikolaidou, M. Seuret, H. Mokayed, and M. Liwicki (2022)
  A survey of historical document image datasets.
  International Journal on Document Analysis and Recognition.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p1.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [31]
  OpenAI (2026)
  Introducing GPT-5.5.
  Note: <https://openai.com/index/introducing-gpt-5-5/>Accessed: 2026-06-26
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [32]
  L. Ouyang, Y. Qu, H. Zhou, J. Zhu, R. Zhang, Q. Lin, B. Wang, Z. Zhao, M. Jiang, X. Zhao, J. Shi, F. Wu, P. Chu, M. Liu, Z. Li, C. Xu, B. Zhang, B. Shi, Z. Tu, and C. He (2025)
  OmniDocBench: benchmarking diverse PDF document parsing with comprehensive annotations.
  In IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 24838–24848.
  Cited by: [§A.6](#S1.SS6.p4.1 "A.6 Question Construction Principles ‣ A Additional Dataset Construction Details ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§D.1](#S4.SS1a.p3.1 "D.1 Balanced Subset Construction ‣ D Human Baseline Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.4](#S4.SS4.p1.1 "4.4 Fine-Grained and Human Evaluation ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [33]
  D. Romero, C. Lyu, H. A. Wibowo, et al. (2024)
  CVQA: culturally-diverse multilingual visual question answering benchmark.
  In Advances in Neural Information Processing Systems,
  Cited by: [§A.5](#S1.SS5.p1.1 "A.5 Annotation Workflow and Validation ‣ A Additional Dataset Construction Details ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.3](#S3.SS3.p1.1 "3.3 Annotation and Validation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [34]
  S. P. Sajjan, P. Bannigidad, and A. Domlur (2025)
  Ancient Kannada handwritten palm leaf dataset.
  Note: Mendeley Data
  External Links: [Document](https://dx.doi.org/10.17632/w5px7czbn9.3)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [35]
  Z. Shen, K. Zhang, and M. Dell (2020)
  A large dataset of historical japanese documents with complex layouts.
  arXiv preprint arXiv:2004.08686.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [36]
  F. Simistira, M. Seuret, N. Eichenberger, A. Garz, M. Liwicki, and R. Ingold (2016)
  DIVA-HisDB: a precisely annotated large dataset of challenging medieval manuscripts.
  In International Conference on Frontiers in Handwriting Recognition,
  pp. 471–476.
  External Links: [Document](https://dx.doi.org/10.1109/ICFHR.2016.0093)
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p1.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [37]
  A. Singh, V. Natarajan, M. Shah, Y. Jiang, X. Chen, D. Batra, D. Parikh, and M. Rohrbach (2019)
  Towards VQA models that can read.
  In IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 8317–8326.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.3.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.1](#S4.SS1.p1.1 "4.1 Task and Test Setting ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [38]
  R. Sivan and P. B. Pati (2026)
  A benchmark dataset for text line segmentation in palm leaf documents.
  Scientific Data 13, pp. 424.
  External Links: [Document](https://dx.doi.org/10.1038/s41597-026-06718-1)
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [39]
  M. Suryani, E. Paulus, S. Hadi, U. A. Darsa, and J. Burie (2017)
  The handwritten Sundanese palm leaf manuscript dataset from 15th century.
  In International Conference on Document Analysis and Recognition,
  pp. 796–800.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [40]
  N. Thuon, J. Du, P. Theang, and R. Thuon (2025)
  A low-intervention dual-loop iterative process for efficient dataset expansion and classification in palm leaf manuscript analysis.
  International Journal on Document Analysis and Recognition 28 (3), pp. 391–408.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [41]
  N. Thuon, J. Du, P. Theang, and R. Thuon (2025)
  PALM-LAY: a multi-script cross-regional dataset for layout analysis of palm leaf manuscripts.
  In Document Analysis and Recognition – ICDAR 2025 Workshops,
  pp. 246–262.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [42]
  N. Thuon, J. Du, and J. Zhang (2022)
  Improving isolated glyph classification task for palm leaf manuscripts.
  In International Conference on Frontiers in Handwriting Recognition,
  pp. 65–79.
  External Links: [Document](https://dx.doi.org/10.1007/978-3-031-21648-0%5F5)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [43]
  N. Thuon, J. Du, Z. Zhang, J. Ma, and P. Hu (2024)
  Generate, transform, and clean: the role of GANs and transformers in palm leaf manuscript generation and enhancement.
  International Journal on Document Analysis and Recognition, pp. 1–18.
  External Links: [Document](https://dx.doi.org/10.1007/s10032-024-00472-z)
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [44]
  N. Thuon and J. Du (2024)
  KhmerFormer: multi-scale CNNs-transformer with external attention for ancient Khmer palm leaf isolated glyph classification.
  In Asia-Pacific Signal and Information Processing Association Annual Summit and Conference,
  pp. 1–6.
  External Links: [Document](https://dx.doi.org/10.1109/APSIPAASC63619.2025.10849201)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [45]
  D. Valy, M. Verleysen, S. Chhun, and J. Burie (2017)
  A new Khmer palm leaf manuscript dataset for document analysis and recognition: SleukRith set.
  In International Workshop on Historical Document Imaging and Processing,
  pp. 1–6.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.1](#S3.SS1.p1.1 "3.1 Source Collections and Curation ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [46]
  J. Van Landeghem, R. Powalski, R. Tito, D. Jurkiewicz, M. B. Blaschko, L. Borchmann, M. Coustaty, S. Moens, M. Pietruszka, B. Anckaert, T. Stanislawek, P. Joziak, and E. Valveny (2023)
  Document understanding dataset and evaluation (DUDE).
  In International Conference on Computer Vision,
  pp. 19471–19483.
  Cited by: [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.7.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [47]
  D. Wang, N. Raman, M. Sibue, Z. Ma, P. Babkin, S. Kaur, Y. Pei, A. Nourbakhsh, and X. Liu (2024)
  DocLLM: a layout-aware generative language model for multimodal document understanding.
  In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics,
  pp. 8529–8548.
  External Links: [Document](https://dx.doi.org/10.18653/v1/2024.acl-long.463)
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [48]
  W. Wang, Z. Gao, L. Gu, H. Pu, L. Cui, X. Wei, Z. Liu, L. Jing, S. Ye, J. Shao, et al. (2025)
  InternVL3.5: advancing open-source multimodal models in versatility, reasoning, and efficiency.
  arXiv preprint arXiv:2508.18265.
  Cited by: [§5.1](#S5.SS1.p1.1 "5.1 Models and Experimental Setup ‣ 5 Experiments ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [49]
  Y. Wang, M. Wen, X. Zhou, F. Gao, S. Tian, D. Jue, H. Lu, and Z. Zhang (2024)
  Automatic damage identification of Sanskrit palm leaf manuscripts with SegFormer.
  Heritage Science 12, pp. 8.
  External Links: [Document](https://dx.doi.org/10.1186/s40494-023-01125-w)
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Historical and Palm-Leaf Manuscript Analysis ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [50]
  J. Wiland, R. Brown, L. Fuller, L. Havelock, J. Johnson, D. Kenn, P. Kralka, M. Muzart, J. Pollard, and J. Snowdon (2022)
  A literature review of palm leaf manuscript conservation—part 1: a historic overview, leaf preparation, materials and media, palm leaf manuscripts at the British Library and the common types of damage.
  Journal of the Institute of Conservation 45 (3), pp. 236–259.
  External Links: [Document](https://dx.doi.org/10.1080/19455224.2022.2115093)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [51]
  Y. Xu, M. Li, L. Cui, S. Huang, F. Wei, and M. Zhou (2020)
  LayoutLM: pre-training of text and layout for document image understanding.
  In Proceedings of the 26th ACM SIGKDD International Conference on Knowledge Discovery and Data Mining,
  pp. 1192–1200.
  External Links: [Document](https://dx.doi.org/10.1145/3394486.3403172)
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [52]
  P. Yue, X. Zhao, J. Chen, P. Hou, L. Wang, J. Lin, S. Zhang, A. Zeng, and L. Cao (2026)
  SEA-Vision: a multilingual benchmark for comprehensive document and scene text understanding in southeast Asia.
  In IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  Cited by: [Summary](#S0.SSx1.p1.1 "Summary ‣ Supplementary Material ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.9.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§F](#S6a.p1.1 "F Extended Error Analysis ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [53]
  X. Yue, Y. Ni, K. Zhang, T. Zheng, R. Liu, G. Zhang, S. Stevens, D. Jiang, W. Ren, Y. Sun, C. Wei, B. Yu, R. Yuan, R. Sun, M. Yin, B. Zheng, Z. Yang, Y. Liu, W. Huang, H. Sun, Y. Su, and W. Chen (2024)
  MMMU: a massive multi-discipline multimodal understanding and reasoning benchmark for expert AGI.
  In IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 9556–9567.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p2.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.2](#S4.SS2.p1.1 "4.2 Prompting Conditions ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [54]
  X. Yue, T. Zheng, Y. Ni, Y. Wang, K. Zhang, S. Tong, Y. Sun, B. Yu, G. Zhang, H. Sun, Y. Su, W. Chen, and G. Neubig (2024)
  MMMU-Pro: a more robust multi-discipline multimodal understanding benchmark.
  arXiv preprint arXiv:2409.02813.
  Cited by: [§B](#S2a.p1.1 "B Experimental Setup and Prompting ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.2](#S4.SS2.p1.1 "4.2 Prompting Conditions ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").
* [55]
  F. Zhu, Z. Liu, X. Y. Ng, H. Wu, W. Wang, F. Feng, C. Wang, H. Luan, and T. S. Chua (2024)
  MMDocBench: benchmarking large vision-language models for fine-grained visual document understanding.
  arXiv preprint arXiv:2410.21311.
  Cited by: [Summary](#S0.SSx1.p1.1 "Summary ‣ Supplementary Material ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§A.6](#S1.SS6.p4.1 "A.6 Question Construction Principles ‣ A Additional Dataset Construction Details ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§2.1](#S2.SS1.p1.1 "2.1 Document VQA and MLLM Evaluation ‣ 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [Table 1](#S2.T1.3.11.1.1 "In 2 Related Work ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§3.2](#S3.SS2.p1.1 "3.2 Question Taxonomy and Answer Design ‣ 3 PalmLeaf-VQA Benchmark ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§C](#S3a.p1.1 "C Answer Normalization and Evaluation Metrics ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.1](#S4.SS1.p1.1 "4.1 Task and Test Setting ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§4.4](#S4.SS4.p1.1 "4.4 Fine-Grained and Human Evaluation ‣ 4 Evaluation Protocol ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions"),
  [§F](#S6a.p1.1 "F Extended Error Analysis ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions").

## Supplementary Material

### Summary

This supplementary material provides additional information that could not be included in the main paper because of space limitations. Following established practices in document VQA and multimodal benchmark design [[28](#bib.bib3), [8](#bib.bib47), [55](#bib.bib29), [52](#bib.bib32)], we provide further details on dataset harmonization, annotation and validation, machine-readable data formats, prompting and model configurations, answer normalization, human evaluation, extended experiments, error analysis, licensing, and release organization.

## A Additional Dataset Construction Details

The main paper reports the collection-level composition and train, validation, and test statistics of PalmLeaf-VQA. This section therefore focuses on the curation decisions, annotation procedure, duplicate control, split-assignment strategy, machine-readable format, and release organization that are not fully described in the main paper.

### A.1 Source Harmonization

PalmLeaf-VQA combines manuscript images from resources originally developed for recognition, segmentation, layout analysis, enhancement, and transcription. These resources differ in image resolution, aspect ratio, framing, background, acquisition conditions, degradation level, and metadata availability.

Before annotation, all source collections were converted into a unified internal structure. Each image was assigned a benchmark identifier, original source identifier, collection group, source path, redistribution status, and available manuscript-level metadata. Original filenames and source identifiers were retained in a separate provenance file so that every benchmark item can be traced to its original source.

Images were not geometrically normalized into a fixed manuscript shape. Cropping or framing adjustment was applied only when necessary to remove unrelated borders or acquisition artifacts. Manuscript content, binding holes, margins, writing placement, degradation, and other physical characteristics were preserved because these properties are directly evaluated in PalmLeaf-VQA.

### A.2 Image Filtering and Quality Control

Images were manually inspected before question annotation. An image was excluded when one or more of the following conditions applied:

* •

  the manuscript was too small or blurred for reliable visual inspection;
* •

  a substantial part of the manuscript was outside the captured frame;
* •

  unrelated pages or objects dominated the manuscript content;
* •

  severe compression, exposure, or acquisition artifacts prevented reliable annotation;
* •

  the image did not provide sufficient visible evidence for the required question categories;
* •

  the image was an exact duplicate or a near-duplicate of another selected item.

Natural degradation was not treated as an exclusion criterion by itself. Images containing faded writing, cracks, stains, broken edges, uneven illumination, scratches, or partially damaged surfaces were retained whenever the relevant visual evidence remained interpretable. These characteristics form an important part of the benchmark difficulty.

### A.3 Duplicate and Near-Duplicate Control

Exact duplicates were detected through file-level comparison and image hashing. Near-duplicate candidates were identified using perceptual similarity, source filenames, collection metadata, and manual inspection.

Near-duplicate review considered whether two images represented:

* •

  the same digital file stored under different names;
* •

  repeated captures of the same manuscript folio;
* •

  cropped, resized, or compressed versions of the same image;
* •

  consecutive captures with nearly identical visible content;
* •

  different folios from the same physical manuscript.

Exact duplicates were removed. Verified near-duplicates and repeated captures were grouped before split assignment to reduce visual leakage. Different folios from the same manuscript were retained when they contained meaningfully different content, but they were assigned to the same split whenever reliable manuscript-level information was available.

### A.4 Split Assignment and Leakage Prevention

Split construction was performed after duplicate and near-duplicate screening. When reliable manuscript identifiers were available, all images associated with the same physical manuscript or capture sequence were assigned to one split. When complete identifiers were unavailable, grouping decisions used source folders, filename patterns, source metadata, perceptual similarity, and manually verified near-duplicate clusters.

The split procedure prioritized the following constraints:

1. 1.

   no exact image appears in more than one split;
2. 2.

   verified near-duplicate images remain within the same split;
3. 3.

   images from the same known manuscript remain within the same split;
4. 4.

   collection-level proportions remain reasonably consistent across splits;
5. 5.

   every image contributes exactly one question from each of the eight question categories.

Because complete manuscript identifiers are unavailable for some source collections, PalmLeaf-VQA is described as image-disjoint rather than fully manuscript-disjoint. The available grouping evidence for each source will be documented in the release metadata.

### A.5 Annotation Workflow and Validation

The annotation team comprised 12 researchers from South, Southeast, and East Asia with experience in palm-leaf manuscripts, historical document analysis, or the represented manuscript traditions. Assignments were matched to regional, script, or collection familiarity whenever possible. This assignment strategy follows culturally grounded VQA practices that emphasize relevant linguistic and cultural expertise [[33](#bib.bib28)].

Each question–answer pair was written by one annotator and independently reviewed by a second team member. The reviewer checked whether the question was visually answerable, assigned to the correct category, and supported by the image evidence. Disagreements were resolved through discussion and adjudication by an experienced reviewer. Cases that remained ambiguous or visually unsupported were excluded.

The annotation workflow consisted of the following stages:

1. 1.

   assignment of an image to an annotator with relevant collection familiarity;
2. 2.

   creation of one question and answer for each benchmark category;
3. 3.

   independent review by a second team member;
4. 4.

   correction of category, wording, counting, or answer-format issues;
5. 5.

   adjudication of disagreements;
6. 6.

   final normalization of labels, counts, punctuation, and multi-label formatting.

### A.6 Question Construction Principles

Each retained image is associated with eight questions, one from each benchmark category. Questions were designed to evaluate visually observable manuscript properties rather than external historical or linguistic knowledge.

Question construction followed four principles:

* •

  Visual grounding: the answer must be supported directly by visible image evidence.
* •

  Category consistency: each question must evaluate its assigned benchmark category.
* •

  Canonical phrasing: semantically equivalent questions follow consistent wording patterns.
* •

  Answer standardization: categorical, binary, numerical, and multi-label answers use predefined formats.

Questions requiring full-text transcription, translation, manuscript dating, author identification, or deeper philological interpretation were excluded from the current benchmark. This design follows diagnostic benchmark practices that decompose aggregate performance into interpretable document and visual capabilities [[20](#bib.bib44), [32](#bib.bib45), [55](#bib.bib29)].

### A.7 Answer Types and Canonicalization

PalmLeaf-VQA contains single-label, multi-label, binary, and numerical answers. The answer format is determined by the question category and visible evidence.

| Question category | Primary answer format | Output rule |
| --- | --- | --- |
| Script Name | Single label | One canonical collection-group label |
| Physical Condition | Single label | One canonical condition label |
| Line Count | Count | One non-negative integer |
| Symbols & Drawings | Single label | Standardized yes/no answer |
| Material & Coating | Single label | One canonical material or coating label |
| Binding & Holes | Count | One non-negative integer for visible binding holes |
| Scribe & Margins | Multi-label | One or more canonical layout labels |
| Other Physical Features | Multi-label | One or more canonical physical-feature labels |

Table 6: Answer formats used in PalmLeaf-VQA.
Formats match the released annotation/answer\_vocabularies.json file.

Multi-label answers are stored as unordered canonical sets. Binary answers use standardized yes and no values. Visible-line-count answers are stored as integers. Synonymous or variant labels are mapped to canonical representations during normalization.

### A.8 Annotation Record Structure

Each question–answer pair is stored as an independent JSON record linked to its manuscript image. The record contains benchmark identifiers, question metadata, the reference answer, and the split assignment. Provenance, licensing, redistributability, checksums, and constrained-answer vocabularies are retained in separate artifact files.

| Field | Type | Description |
| --- | --- | --- |
| sample\_id | String | Unique question–answer identifier used by the benchmark |
| image\_name | String | Image filename in the corresponding collection folder |
| script\_name | String | One of the eight PalmLeaf-VQA collection groups |
| question\_id | String/Integer | Question index or identifier for the image |
| task\_family | String | Higher-level task family for analysis |
| category | String | Manuscript-aware question category |
| question\_type | String | Classification, count, binary, layout, or attribute-recognition type |
| question\_en | String | English natural-language question |
| answer | String | Canonical reference answer after annotation normalization |
| split | String | Training, validation, or test split |

Table 7: PalmLeaf-VQA QA annotation fields.
The table follows the released annotation/qa\_schema.json. Source
provenance, license status, redistributability, and checksums are retained in
separate metadata and manifest files.

An illustrative annotation record is shown below:

```
{
  "sample_id": "Balinese_0002__1",
  "image_name": "Balinese_0002.jpg",
  "script_name": "Balinese",
  "question_id": 1,
  "task_family": "Script recognition",
  "category": "Script Name",
  "question_type": "classification",
  "question_en": "What is the script name?",
  "answer": "Balinese",
  "split": "test"
}
```

For multi-label questions, answers are stored as unordered canonical label sets. Binary answers use standardized yes and no values, while visible-line-count answers are stored as integers. The illustrative record follows the released QA schema; complete records are provided in the train, validation, test, and sample files.

### A.9 Source Provenance and Release Organization

The release package separates benchmark annotations from source-specific image permissions. For redistributable resources, curated images and annotations will be released together. For restricted resources, the release will contain question–answer annotations, source identifiers, retrieval instructions, and processing scripts.

The provenance file records:

* •

  benchmark and original source identifiers;
* •

  source collection and citation;
* •

  original access location;
* •

  redistribution status;
* •

  license or usage condition;
* •

  split assignment;
* •

  available manuscript or capture-sequence identifier;
* •

  integrity checksum for the corresponding image.

This organization allows the benchmark annotations and evaluation tools to remain reproducible without redistributing images whose original access conditions do not permit direct redistribution.

### A.10 Representative Supplementary Sample

A representative sample of 80 manuscript images and 640 question–answer records is included in the supplementary archive. The sample covers all eight collection groups, all eight question categories, the major answer formats, and varied manuscript conditions.

The sample demonstrates the dataset organization and annotation quality. It does not replace the complete benchmark release. Images are included only when redistribution is permitted; otherwise, the sample contains the corresponding annotations, source identifiers, and retrieval information.

## B Experimental Setup and Prompting

The use of open-answer and constrained-answer conditions follows recent multimodal evaluation protocols that distinguish visual-understanding errors from lexical variation, instruction following, and output-format errors [[23](#bib.bib7), [54](#bib.bib46), [8](#bib.bib47)].

### B.1 Hardware Environment

Open-weight models were evaluated on a server equipped with two NVIDIA A800 GPUs. Each GPU provides 80GB of memory, giving 160GB of total available GPU memory. Depending on the model and memory requirements, inference used one GPU or a multi-GPU device mapping.

Proprietary models were evaluated through their corresponding APIs and therefore did not use the local A800 hardware for model execution.

| Component | Configuration |
| --- | --- |
| Local GPUs | $2\times$ NVIDIA A800 80GB PCIe |
| Aggregate GPU memory | 160GB |
| Driver / CUDA report | NVIDIA driver 580.126.09; CUDA 13.0 |
| Local precision | bfloat16 when supported |
| Batch size | 1 image-question group per forward pass |
| API execution | Proprietary models evaluated remotely through APIs |
| Artifact environment | Python 3.11; pytest; pyyaml |

Table 8: Hardware and software environment used for evaluation.
Open-weight inference used local A800 GPUs. Proprietary API models did not use
local GPU memory for model execution.

### B.2 Evaluation Conditions

Model–prompt runs were evaluated on the same 2,224 test questions under open-answer and constrained-answer prompting. The manuscript image, question, and reference annotation remained unchanged between the two conditions.

In the open-answer condition, the model generated a free-form response without receiving category-specific answer choices. In the constrained-answer condition, the model additionally received the required output format and, where applicable, the canonical answer vocabulary.

All experiments were conducted zero-shot. Models did not receive task-specific fine-tuning, in-context demonstrations, OCR transcripts, source metadata, reference labels, or preservation annotations. The two text-only controls received the question but not the manuscript image.

### B.3 Model and Inference Configurations

Table [9](#S2.T9 "Table 9 ‣ B.3 Model and Inference Configurations ‣ B Experimental Setup and Prompting ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") summarizes the evaluated model families and decoding defaults recorded in the release artifact.

| Model | Access | Prompt modes | Default decoding | Execution |
| --- | --- | --- | --- | --- |
| Gemini 3.5 Flash | Proprietary API | Open, constrained | temperature 0; top-$p$ 1; max 1024 tokens | Remote API |
| ChatGPT 5.5 | Proprietary API | Open, constrained | JSON schema; max 1200 tokens | Remote API |
| Gemini 3.1 Flash-Lite | Proprietary API | Open, constrained | temperature 0; top-$p$ 1; max 256 tokens | Remote API |
| Qwen3-VL-8B-Instruct | Open-weight | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| Qwen2.5-VL-7B-Instruct | Open-weight | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| Qwen2.5-VL-3B-Instruct | Open-weight | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| InternVL3.5-8B | Open-weight | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| InternVL3.5-4B | Open-weight | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| Gemma-3-4B-IT | Open-weight | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| Llama-3.1-8B-Instruct | Text-only control | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |
| Llama-3.2-3B-Instruct | Text-only control | Open, constrained | deterministic; max 256 tokens | Local A800 GPUs |

Table 9: Model and inference configuration summary.
The evaluated model list and decoding defaults match
configs/models.yaml. The two Llama models are text-only controls and
do not receive manuscript images.

For each model, the released configuration additionally records:

* •

  API access date or checkpoint revision;
* •

  library and SDK version;
* •

  temperature, top-$p$, and maximum output tokens;
* •

  batch size and device mapping;
* •

  image resizing or tiling configuration;
* •

  random seed, where applicable;
* •

  retry policy for API or inference failures;
* •

  treatment of empty, refused, or invalid responses.

### B.4 Open-Answer Prompt

The open-answer condition provides the image and question without
category-specific answer choices. The Gemini 3.5 Flash open-answer notebook used
the following prompt template, with {question} replaced by the natural
language question:

> Answer the question based only on the image.
>   
> Rules:
>   
> - Use only visible information in the image.
>   
> - Do not use external knowledge.
>   
> - Do not transcribe the manuscript text unless the question explicitly asks for transcription.
>   
> - Do not translate the manuscript text.
>   
> - Give the shortest direct answer supported by the image.
>   
> - Do not explain your answer.
>   
> - Do not add extra text before or after the JSON.
>   
> - Return exactly one valid JSON object.
>   
> - For a single answer, use: {"answer": "short answer"}.
>   
> - If the question asks for multiple visible items or features, use: {"answer": ["item1", "item2"]}.
>   
> - If the answer is unknown or not visible, use: {"answer": "unknown"}.
>   
> Question: {question}

The exact notebook-derived prompt is released as
prompts/gemini\_open\_answer.txt. A shorter backend-agnostic description
of the same open-answer condition is also provided in
prompts/open\_answer\_template.txt.

### B.5 Constrained-Answer Prompt

The constrained-answer condition uses the same manuscript image and question
content, but additionally provides category-specific output rules and allowed
answer vocabularies. For Gemini, each question is answered as one JSON object
with a single answer key. The notebook-derived prompt template is
released in prompts/gemini\_constrained\_answer.txt; the concrete prompt
appends the appropriate allowed-answer block for the question category.

For the OpenAI/ChatGPT constrained run, one manuscript image is sent with all
questions for that image. The OpenAI runner used:

> Answer the questions about the palm-leaf manuscript image.
>   
> Return JSON only with this shape:
>   
> {"answers":[{"question\_id":"...",
>   
> "answer":"..."}]}.
>   
> Keep answers short and direct. Use the image and question text.
>   
> If uncertain, make the best visual estimate.
>   
> Questions:
>   
> {questions\_json}

The OpenAI API run additionally requested a JSON schema requiring an
answers array, where each item contains string-valued
question\_id and answer fields. The exact template and schema
are released in prompts/constrained\_answer.txt.

### B.6 Category-Specific Output Rules

The constrained-answer instructions were adapted to the corresponding answer type:

* •

  Single-label questions: return one canonical label.
* •

  Multi-label questions: return all applicable labels as a comma-separated unordered set.
* •

  Binary questions: return only yes or no.
* •

  Visible-line-count questions: return one integer without additional text.

The image and question remain identical between open-answer and constrained-answer evaluation. Only the answer instruction and available vocabulary differ. The term Closed is used only as a compact label in selected figures.

### B.7 Prediction Record Format

Each model output was stored together with its model identifier, prompt condition, raw response, normalized response, reference answer, and metric values.

```
{
  "sample_id": "Balinese_0002__1",
  "model_name": "Qwen3-VL-8B-Instruct",
  "prompt_condition": "constrained",
  "raw_prediction": "Balinese",
  "normalized_prediction": "balinese",
  "ground_truth": "Balinese",
  "exact_match": 1,
  "precision": 1.0,
  "recall": 1.0,
  "f1": 1.0,
  "jaccard": 1.0
}
```

API failures, empty outputs, refusals, and unparseable responses were logged rather than silently removed.

## C Answer Normalization and Evaluation Metrics

Consistent with document VQA and OCR-oriented benchmarks [[28](#bib.bib3), [24](#bib.bib24), [8](#bib.bib47), [55](#bib.bib29)], predictions are normalized before exact-match and partial-credit evaluation.

### C.1 Normalization Procedure

Predictions and references were normalized before scoring. The procedure includes:

* •

  conversion to lowercase;
* •

  removal of leading and trailing whitespace;
* •

  repeated-whitespace normalization;
* •

  punctuation cleanup where punctuation is not semantically relevant;
* •

  canonicalization of script and collection names;
* •

  standardization of binary labels;
* •

  numerical parsing for visible-line-count questions;
* •

  conversion of multi-label responses into unordered canonical sets;
* •

  removal of repeated labels;
* •

  rejection of invalid or unparseable outputs.

Normalization does not add labels or change the semantic content of an answer. Predictions outside the allowed vocabulary in the constrained-answer setting are treated as incorrect unless they map unambiguously to a documented canonical alias.

| Raw output | Normalized output | Rule |
| --- | --- | --- |
| BALINESE. | balinese | Case and punctuation normalization |
| yes, it is visible | yes | Binary-answer canonicalization |
| twelve | 12 | Documented numerical mapping |
| label\_b, label\_a | {label\_a,label\_b} | Unordered multi-label set |
| label\_a, label\_a | {label\_a} | Duplicate-label removal |

Table 10: Illustrative normalization examples.
The released annotation/normalization\_rules.yaml and
eval/normalize.py define the exact normalization behavior used for
scoring.

### C.2 Exact-Match Accuracy

Exact-match accuracy is defined as:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathrm{EM}=\frac{1}{N}\sum\_{i=1}^{N}\mathbb{1}\left[\operatorname{norm}(\hat{a}\_{i})=\operatorname{norm}(a\_{i})\right]. $$ |  | (2) |

where $\hat{a}\_{i}$ is the predicted answer, $a\_{i}$ is the reference answer, and $\operatorname{norm}(\cdot)$ denotes answer normalization.

For multi-label questions, exact match requires equality between the complete predicted and reference sets.

### C.3 Partial-Credit Metrics

For a predicted label set $P$ and reference set $G$, precision, recall, F1, and Jaccard similarity are defined as:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathrm{Precision}=\frac{|P\cap G|}{|P|},\qquad\mathrm{Recall}=\frac{|P\cap G|}{|G|}. $$ |  | (3) |

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathrm{F1}=\frac{2\cdot\mathrm{Precision}\cdot\mathrm{Recall}}{\mathrm{Precision}+\mathrm{Recall}}. $$ |  | (4) |

and

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathrm{Jaccard}=\frac{|P\cap G|}{|P\cup G|}. $$ |  | (5) |

The released scoring code explicitly defines the behavior for empty predicted or reference sets.

### C.4 Line-Count Metrics

Count-exact accuracy requires the predicted integer to equal the reference count. Within-one accuracy is defined as:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathrm{W1}=\frac{1}{N\_{c}}\sum\_{i=1}^{N\_{c}}\mathbb{1}\left[|\hat{c}\_{i}-c\_{i}|\leq 1\right]. $$ |  | (6) |

where $N\_{c}$ is the number of visible-line-count questions, $\hat{c}\_{i}$ is the predicted count, and $c\_{i}$ is the reference count.

## D Human Baseline Protocol

### D.1 Balanced Subset Construction

Human evaluation was conducted on a balanced subset of 256 test questions. The subset contains four questions from each collection–category combination:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ 8\ \text{collection groups}\times 8\ \text{question categories}\times 4\ \text{questions}=256. $$ |  | (7) |

This design gives equal representation to all collection groups and question categories and avoids overrepresenting larger collections or easier question types. The stratified design follows the fine-grained evaluation principles used in recent multimodal benchmarks [[20](#bib.bib44), [32](#bib.bib45)].

### D.2 Participants and Assignment

Eight domain-experienced participants completed the evaluation. Participants had experience in palm-leaf manuscripts, historical document analysis, or the represented manuscript traditions.

Each question received three independent responses. Participants did not evaluate examples for which they produced the final reference annotation. Anonymous participant identifiers were used in the stored response files.

### D.3 Evaluation Instructions

Participants received the manuscript image, question, and the same constrained-answer vocabulary supplied to the evaluated models. They were instructed to use only visible image evidence and not to rely on external historical or linguistic knowledge.

Single-label questions required one canonical answer. Binary questions required yes or no. Numerical questions required one integer. Multi-label questions permitted all applicable canonical labels.

### D.4 Human-Score Aggregation

Three responses were collected for each of the 256 questions, producing 768 individual response-level predictions. Human EM and F1 were calculated by scoring each response independently against the reference and averaging across all 768 responses. Majority voting was not used.

The balanced subset contains 32 visible-line-count questions. Human W1 was therefore computed over:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ 32\ \text{questions}\times 3\ \text{responses}=96\ \text{line-count responses}. $$ |  | (8) |

Model EM and F1 were computed once over the 256-question subset, while model W1 was computed once over the corresponding 32 visible-line-count questions.

### D.5 Response Agreement

Response consistency was measured using mean pairwise exact agreement after applying the same normalization rules used for model evaluation.

Let $y\_{i,r}$ denote the normalized response from participant $r$ for question $i$. With three responses per question, the pairwise agreement score is:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ A\_{i}=\frac{1}{3}\sum\_{(r,s)\in\{(1,2),(1,3),(2,3)\}}\mathbb{1}\left[\operatorname{norm}(y\_{i,r})=\operatorname{norm}(y\_{i,s})\right]. $$ |  | (9) |

Category-level agreement is obtained by averaging $A\_{i}$ over questions within each category. Overall agreement is computed as the macro-average across the eight categories. This formulation is appropriate because PalmLeaf-VQA contains heterogeneous categorical, binary, numerical, and multi-label answer spaces.

### D.6 Human Baseline Results

| Evaluator | Questions | Responses | EM | F1 | W1 |
| --- | --- | --- | --- | --- | --- |
| Human participants | 256 | 768 | 87.50 | 92.40 | 96.88 |
| Gemini 3.5 Flash | 256 | 256 | 58.59 | 67.07 | 93.75 |
| ChatGPT 5.5 | 256 | 256 | 59.77 | 69.89 | 90.63 |

Table 11: Human and model performance on the balanced comparison subset.
Human EM and F1 are averaged over 768 individual responses, while human W1 is
computed over 96 responses to the 32 visible-line-count questions. Model EM and
F1 are evaluated over 256 questions, and model W1 is evaluated over the
corresponding 32 visible-line-count questions. Values are percentages.

Human participants achieve 87.50% EM, 92.40% F1, and 96.88% W1, with a mean pairwise exact agreement of 86.0%. The corresponding human–model EM gaps are 28.91 percentage points for Gemini 3.5 Flash and 27.73 percentage points for ChatGPT 5.5.

### D.7 Human Evaluation Release

The public release will contain, where permitted:

* •

  identifiers for the 256 sampled questions;
* •

  anonymous participant identifiers;
* •

  raw and normalized responses;
* •

  per-response EM, F1, and W1 values;
* •

  category-level agreement statistics;
* •

  participant assignment information;
* •

  human-evaluation instructions.

No participant names or personally identifying information will be released.

## E Extended Experimental Results

The main paper reports the principal benchmark results. The supplementary material provides complementary analyses without repeating the same summary tables.

### E.1 Complete Category-Level Results

The supplementary results report all evaluated models across the eight question categories under both prompting conditions. These tables include exact-match accuracy and the corresponding task-specific complementary metrics where applicable.

The machine-readable complete by-category tables are released in results/per\_category\_metrics.csv.

### E.2 Complete Collection-Level Results

The main paper reports constrained-answer collection-level accuracy. The supplement additionally reports open-answer collection-level results and, where informative, F1 or Jaccard similarity for each collection group.

The machine-readable collection-level tables are released in results/per\_category\_metrics.csv.

### E.3 Answer-Cardinality Analysis

Results are reported separately for single-answer and multi-answer questions. Multi-answer questions include exact match, precision, recall, F1, and Jaccard similarity because a model may recover only a subset of the required labels.

### E.4 Line-Count Error Analysis

The supplement reports count-exact accuracy, W1, and the distribution of absolute counting errors. A histogram of $|\hat{c}-c|$ distinguishes near-miss predictions from substantial layout failures.

### E.5 Additional Ablations

Where supported by completed experiments, the following ablations are included:

* •

  open-answer versus constrained-answer prompting;
* •

  format instructions without a vocabulary versus instructions with a vocabulary;
* •

  scoring before and after answer normalization;
* •

  alternative image-resolution settings for selected open-weight models;
* •

  image-conditioned models versus text-only controls.

The completed open-versus-constrained and text-only-control comparisons are reported in the machine-readable result tables.

## F Extended Error Analysis

This section combines aggregate and qualitative analyses of model failures, following the diagnostic evaluation style of recent document and multimodal benchmarks [[8](#bib.bib47), [55](#bib.bib29), [52](#bib.bib32)]. The aggregate analysis identifies the categories in which incorrect predictions occur most frequently, while the qualitative analysis illustrates how prompt format, visual ambiguity, localized evidence, and answer cardinality affect individual predictions.

### F.1 Aggregate Error Distribution

Figure [5](#S6.F5 "Figure 5 ‣ F.1 Aggregate Error Distribution ‣ F Extended Error Analysis ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") summarizes incorrect predictions across the eight PalmLeaf-VQA question categories. Because each evaluated model receives the same number of questions from each category, category-level failure counts are directly comparable within a fixed set of models and prompting conditions.

The aggregate figure is generated directly from the final raw prediction files, and its caption states the scope of the included model–prompt runs, prediction rows, and exact-match failures.

The released row-level error distribution is computed over the available prediction-level CSV files. It includes 20 model–prompt runs, 44,480 prediction rows, and 30,897 exact-match errors.

The error distribution indicates whether failures are concentrated in categories requiring localized feature recognition, precise structural counting, or fine-grained collection discrimination. Other physical features frequently require models to recover several low-contrast attributes, while visible-line-count questions are sensitive to faint, fragmented, overlapping, or partially occluded lines.

![Refer to caption](images/fig_06.jpg)

Figure 5: Aggregate distribution of incorrect predictions across PalmLeaf-VQA question categories.
The chart pools 30,897 incorrect row-level predictions from 20 available model–prompt runs. Counts and percentages indicate each category’s contribution to the total number of exact-match failures. Summary-only runs without row-level prediction files are excluded. Visible-line-count failures are determined using exact-count correctness rather than W1.

![Refer to caption](images/fig_07.jpg)

Figure 6: Qualitative comparison of open-answer and constrained-answer predictions.
Each card includes the manuscript image, question category, question, reference answer, model prediction, and exact-match status. Green denotes reference-consistent outputs, whereas red denotes incorrect, incomplete, unsupported, or non-canonical responses. The examples illustrate correct canonical predictions, line-count errors, localized physical-feature failures, and open-answer output drift.

### F.2 Qualitative Comparison of Prompting Conditions

Figure [6](#S6.F6 "Figure 6 ‣ F.1 Aggregate Error Distribution ‣ F Extended Error Analysis ‣ PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark for Historical Palm-Leaf Manuscript Understanding Across Diverse Regions") shows representative correct and incorrect predictions from the representative sample subset. Each card contains a manuscript image, question, ground-truth answer, model prediction, and exact-match status.

The examples show that constrained-answer prompting reduces lexical variation and output-space drift. Open-answer responses may use broad or non-canonical descriptions such as “palm-leaf manuscript,” “aged,” or “unknown” instead of the required benchmark labels. Constrained prompting improves answer consistency but does not remove visual-reasoning errors.

The examples illustrate four recurring patterns. First, models confuse visually similar or underrepresented manuscript traditions. Second, localized attributes such as cracks, stains, faded regions, marginal marks, and broken edges are often missed. Third, models may recover the approximate page structure while predicting an incorrect line count. Fourth, multi-label responses may omit part of the reference set or add unsupported attributes.

In the visualization, green text denotes reference-consistent predictions. Red text denotes incorrect, incomplete, unsupported, or non-canonical outputs.

### F.3 Summary of Failure Patterns

The combined quantitative and qualitative analyses identify four dominant failure modes:

* •

  Rare-script and collection confusion: models map unfamiliar manuscript traditions to more common or visually similar groups.
* •

  Localized physical-feature failure: small cracks, stains, scratches, faded regions, and marginal details are overlooked.
* •

  Layout and counting ambiguity: models recover approximate structure but fail to determine the exact number of visible lines.
* •

  Answer incompleteness and output drift: open-answer and multi-label responses omit required attributes, introduce unsupported labels, or use non-canonical wording.

These findings show that progress on PalmLeaf-VQA requires more than stronger OCR. Effective models must combine rare-script representation, localized visual attention, preservation-aware reasoning, precise structural counting, and controlled multi-label generation.

## G Licensing, Ethics, and Release

### G.1 Intended and Unsupported Uses

PalmLeaf-VQA is intended for research on multimodal document understanding, historical manuscript analysis, visual question answering, rare-script representation, preservation-aware reasoning, and benchmark evaluation.

The benchmark is not intended for historical authentication, ownership decisions, automated conservation intervention, cultural attribution without expert review, or complete transcription and translation.

### G.2 Cultural-Heritage Considerations

Palm-leaf manuscripts may contain culturally, historically, or religiously significant material. Benchmark predictions should not replace manuscript experts, conservators, source institutions, or relevant communities. Users should respect the access conditions and cultural context of the original collections.

### G.3 Planned Release Components

Upon publication of the paper, we plan to release the PalmLeaf-VQA dataset and associated resources, subject to source-specific redistribution permissions. The release will include benchmark results, evaluation code, prompts, and documentation through the public GitHub repository <https://github.com/back-kh/PalmLeaf-VQA> and Hugging Face.

---

## Full Official PDF Text & Additional Figures (Extracted via PyMuPDF)

### Page 1

PalmLeaf-VQA: A Multi-Script Visual Question Answering Benchmark
for Historical Palm-Leaf Manuscript Understanding Across Diverse
Regions
Nimol Thuon, Jun Du, Panhapin Theang
University of Science and Technology of China, Université Paris Cité
Abstract
Historical manuscripts remain largely absent from modern
vision-language benchmarks, leaving open how well multi-
modal large language models (MLLMs) handle culturally
diverse, degraded, and non-Latin document images. We
introduce PalmLeaf-VQA, a multi-script visual question
answering benchmark for historical palm-leaf manuscript
understanding across South and Southeast Asian traditions.
PalmLeaf-VQA contains 923 curated manuscript images
and 7,384 question–answer pairs from eight collection
groups: Balinese, Grantha, Jathakam, Kambaramayanam,
Kannada, Khmer, Sundanese, and Tamil. Unlike recognition-
oriented resources, the benchmark targets manuscript-aware
visual reasoning over preservation-relevant cues, including
physical condition, line structure, material and coating, bind-
ing holes, margins, symbols, drawings, and localized visual
artifacts. We evaluate recent proprietary and open-weight
MLLMs under open-answer and constrained-answer prompt-
ing and provide fine-grained analysis across collections,
question categories, and task types. The strongest evaluated
model reaches only 58.00% exact-match accuracy on the
held-out test split, revealing substantial limitations in current
MLLMs for rare-script, degraded-layout, and preservation-
oriented document understanding. PalmLeaf-VQA provides
a standardized benchmark for advancing culturally grounded
and layout-aware multimodal document analysis.
1
Introduction
Recent advances in document intelligence and multimodal
large language models (MLLMs) have improved the joint
modeling of text, images, and layout structure [13, 19, 47,
51]. Historical manuscripts remain a difficult setting for
these systems because they must be interpreted not only as
written content, but also as material objects with preserva-
tion, spatial, and cultural attributes [4, 30]. Unlike modern
printed documents, manuscript images often contain irregu-
lar layouts, degraded surfaces, weak contrast, non-standard
writing supports, and collection-specific conventions. Ex-
isting historical-document benchmarks have advanced lay-
out analysis, binarization, recognition, and writer identifi-
cation [4, 12, 35, 36], but they provide limited evaluation
of multimodal reasoning beyond transcription and layout
parsing.
Palm-leaf manuscripts make this gap especially visible.
Used for centuries across South and Southeast Asia, they
preserve religious, literary, medical, scientific, and histori-
cal knowledge [5, 50]. Their long and narrow folios often
contain incised or handwritten text arranged around binding
holes and constrained margins, while cracks, stains, fading,
coatings, biological damage, symbols, and drawings further
complicate visual interpretation [16, 17, 39, 45]. Many col-
lections also use rare or non-Latin scripts with limited digital
resources and weak representation in general-purpose pre-
training. Although recent work has improved enhancement,
segmentation, layout analysis, recognition, and transcrip-
tion for specific palm-leaf traditions [14, 15, 29, 34, 40, 41],
broader MLLM reasoning over manuscript structure, mate-
rial condition, and preservation cues remains underexplored.
This limitation is not addressed by current VQA and
MLLM benchmarks. Existing resources evaluate natural
images, scene text, scanned documents, infographics, charts,
and PDF-style content [1, 26–28, 37], while more recent eval-
uations probe OCR, multimodal reasoning, and document
understanding at larger scale [7, 21, 23, 24, 53]. However,
these benchmarks rarely require models to reason jointly
over rare scripts, physical materials, irregular layouts, and
degradation. As a result, they provide only limited evidence
about whether current MLLMs can understand historical
manuscripts rather than modern document types that are
heavily represented in web-scale training data.
To address this gap, we introduce PalmLeaf-VQA, a
multi-script visual question answering benchmark for histor-
ical palm-leaf manuscript understanding across South and
Southeast Asia. The benchmark contains 923 curated im-
ages and 7,384 newly annotated question–answer pairs
across eight collection groups: Balinese, Grantha, Jathakam,
1
arXiv:2609.31651v1  [cs.CV]  14 Sep 2026

---

### Page 2

Figure 1: Overview of PalmLeaf-VQA. (a) Representative palm-leaf manuscript collections from South Asia (SA) and
Southeast Asia (SEA), with example visual question-answer pairs. (b) The benchmark covers eight manuscript-aware VQA
categories, including script/collection, symbols and drawings, visible line count, physical condition, material and coating,
binding and holes, scribe and margins, and other physical features. (c) Questions are grouped into VQA types, including
classification, counting, layout reasoning, binary recognition, and attribute recognition.
Kambaramayanam, Kannada, Khmer, Sundanese, and Tamil.
PalmLeaf-VQA uses image-disjoint training, validation, and
test splits to prevent visual overlap across subsets. It covers
eight manuscript-aware categories, including script iden-
tification, physical condition, line counting, symbols and
drawings, material and coating, binding and holes, scribe
and margins, and other physical features. These categories
extend evaluation beyond OCR and transcription toward
classification, counting, layout reasoning, binary recogni-
tion, and preservation-aware attribute understanding.
We benchmark recent proprietary and open-weight
MLLMs without task-specific fine-tuning under open-answer
and constrained-answer settings. The findings show that his-
torical palm-leaf manuscript understanding remains far from
solved for current general-purpose MLLMs.
Our contributions are threefold:
• We introduce PalmLeaf-VQA, a multi-script VQA bench-
mark that evaluates historical palm-leaf manuscripts as
textual documents and physical artifacts.
• We provide 923 curated images and 7,384 newly an-
notated QA pairs across eight collection groups, with
image-disjoint training, validation, and test splits.
• We establish a systematic zero-shot evaluation of re-
cent proprietary and open-weight MLLMs across eight
manuscript-aware categories, revealing persistent failures
in rare-script recognition, degradation-aware reasoning,
and preservation-oriented visual understanding.
Benchmark
Coverage
Hist. Low-R Layout VQA Pres.
VQA [1]
Natural images
–
–
–
✓
–
TextVQA [37]
Scene text
–
–
◦
✓
–
DocVQA [27]
Scanned docs
–
–
✓
✓
–
InfographicVQA [28]
Infographics
–
–
✓
✓
–
ChartQA [26]
Charts
–
–
✓
✓
–
DUDE [46]
Multi-domain docs
–
–
✓
✓
–
MMLongBench-Doc [25] Long docs
–
–
✓
✓
–
SEA-Vision [52]
SEA docs/scene text
–
✓
✓
✓
–
OCRBench [24]
OCR tasks
–
–
✓
◦
–
MMDocBench [55]
Fine-grained docs
–
–
✓
◦
–
ICFHR (non-QA) [18]
Palm-leaf, 3 groups
✓
✓
✓
–
◦
PalmLeaf-VQA
Palm-leaf, 8 groups
✓
✓
✓
✓
✓
Table 1: Compact comparison of benchmark scope. The
table does not rank dataset quality; it highlights whether
each benchmark explicitly targets historical materials (Hist.),
rare or low-resource scripts/languages (Low-R), layout rea-
soning, visual question answering (VQA), and material or
preservation cues (Pres.). ✓: primary focus; ◦: partial or
indirect coverage.
2
Related Work
2.1
Document VQA and MLLM Evaluation
Visual question answering has expanded from natural-
image reasoning [1] to text-rich and document-centric set-
tings.
TextVQA evaluates reading and reasoning over
scene text [37], while DocVQA introduced question an-
swering over scanned document images [27].
Subse-
quent benchmarks broadened evaluation to infographics,
2

![Page 2 Figure](images/pdf_p02_img08.jpeg)

---

### Page 3

charts, multi-domain documents, and long PDF-style in-
puts [25, 26, 28, 46]. Recent benchmarks such as OCR-
Bench, OCRBench v2, and MMDocBench further probe
OCR, localization, fine-grained perception, and reasoning
over complex document layouts [8, 24, 55].
More general MLLM evaluations, including MME, MM-
Bench, SEED-Bench, and MMMU, assess multimodal per-
ception, reasoning, knowledge, and instruction following
across broad visual domains [7, 21, 23, 53]. Multilingual
and culturally broader benchmarks have also begun to ex-
tend evaluation beyond high-resource languages [22, 33,
52]. However, these resources primarily emphasize natu-
ral scenes, modern documents, charts, or web-style content.
They rarely evaluate historical manuscripts whose interpre-
tation depends jointly on rare scripts, physical materials,
irregular layouts, degradation, and preservation-related evi-
dence.
2.2
Historical and Palm-Leaf Manuscript
Analysis
Historical document analysis has long studied binarization,
layout parsing, baseline detection, handwriting recogni-
tion, and writer identification for degraded archival materi-
als [4, 12, 30, 36]. Palm-leaf manuscripts form a particularly
challenging subset because of their elongated geometry, non-
paper writing supports, low-contrast strokes, binding holes,
coatings, surface damage, and visually complex non-Latin
scripts.
Prior work has introduced resources and methods for Ba-
linese, Khmer, Sundanese, Malayalam, Tamil, Grantha, and
Kannada palm-leaf manuscripts [14–16, 29, 34, 39, 45]. The
ICFHR palm-leaf benchmarks evaluated binarization, text-
line segmentation, glyph recognition, word recognition, and
transliteration across several Southeast Asian collections [17,
18].
More recent studies have addressed enhancement,
dataset expansion, recognition, layout analysis, damage seg-
mentation, and text-line segmentation [38, 40–44, 49]. These
resources, however, primarily treat manuscripts as recogni-
tion, segmentation, or restoration targets. PalmLeaf-VQA
instead evaluates whether MLLMs can answer broader vi-
sual questions about manuscripts as both textual documents
and physical artifacts.
3
PalmLeaf-VQA Benchmark
PalmLeaf-VQA reformulates curated palm-leaf manuscript
collections as a unified benchmark for manuscript-aware vi-
sual question answering. Figure 1 summarizes its collections,
question categories, and task types, while Table 2 reports
collection-level statistics.
Collection
Train
Val
Test
Images
QA
Balinese
60
10
30
100
800
Grantha
42
7
21
70
560
Jathakam
59
10
30
99
792
Kambaramayanam
48
8
24
80
640
Kannada
154
26
77
257
2,056
Khmer
93
15
47
155
1,240
Sundanese
37
6
18
61
488
Tamil
60
10
31
101
808
Total
553
92
278
923
7,384
Table 2: PalmLeaf-VQA dataset statistics by collection
group. Splits are image-disjoint. Each image has eight
question-answer pairs.
3.1
Source Collections and Curation
PalmLeaf-VQA draws on public and research-oriented
manuscript resources from South and Southeast Asia, in-
cluding AMADI_LontarSet [16], the SleukRith Set [45],
Sundanese palm-leaf manuscripts [39], and the ICFHR
2018 resources [18]. Additional sources cover Grantha,
Jathakam, Kambaramayanam, Kannada, Malayalam, and
Tamil manuscript traditions [14, 15, 29, 34].
Because the original datasets were developed for recogni-
tion, segmentation, layout analysis, and transcription, they
were not merged directly. We removed unusable captures,
unrelated content, severe framing errors, and duplicate or
near-duplicate images. Cropping and framing normaliza-
tion were applied only when necessary, while preserving
manuscript content, degradation, binding structures, and ma-
terial characteristics.
The final benchmark contains eight collection groups:
Balinese, Grantha, Jathakam, Kambaramayanam, Kannada,
Khmer, Sundanese, and Tamil. We use collection group
because these labels refer to source collections or manuscript
traditions and do not always correspond one-to-one with
distinct scripts.
3.2
Question Taxonomy and Answer Design
Each image is paired with eight questions covering script
or collection identity, physical condition, visible line count,
symbols and drawings, material and coating, binding and
holes, scribe and margins, and other physical features. With
one question from each category per image, the taxonomy
is balanced and decomposes aggregate performance into
fine-grained document and visual capabilities [8, 20, 55].
Questions are grounded in visually observable evidence
rather than external historical knowledge or full-text transla-
tion. The eight categories are mapped to five VQA task types:
classification, counting, binary recognition, layout reason-
ing, and attribute recognition. Figure 2 complements the
collection statistics in Table 2 by visualizing this two-level
benchmark composition. The inner ring aggregates the eight
3

---

### Page 4

Figure 2:
Task-type and collection distribution in
PalmLeaf-VQA. The nested donut summarizes 7,384
question–answer pairs from 923 manuscript images. The
inner ring aggregates the eight equally represented question
categories into five VQA task types, while the outer ring de-
composes each task-type segment across the eight collection
groups.
equally represented question categories into the five task
types, while the outer ring shows how the question–answer
pairs are distributed across the eight collection groups. The
larger Kannada and Khmer segments reflect their larger im-
age counts, whereas every image still contributes the same
eight question categories.
Answers may be single-label or multi-label. Categorical
properties use canonical vocabularies, binary properties use
standardized labels, and visible-line counts are represented
numerically. Multi-label answers are stored as unordered
canonical sets. The same reference annotations are used for
open-answer and constrained-answer evaluation.
3.3
Annotation and Validation
The annotation team comprised 12 annotators from South,
Southeast, and East Asia with experience in palm-leaf
manuscripts, historical document analysis, or the represented
manuscript traditions. Assignments were matched to re-
gional, script, or collection familiarity whenever possible,
consistent with culturally grounded VQA practices that em-
phasize relevant linguistic and cultural expertise [33]. Each
question–answer pair was written by one annotator and in-
dependently reviewed by a second team member. Disagree-
ments were resolved through discussion and adjudication
by an experienced reviewer, while unresolved cases were
excluded.
Annotations were checked for visual answerability, cate-
gory consistency, and agreement with the image evidence.
Script names, categorical attributes, binary labels, numeric
counts, punctuation, and multi-label formatting were stan-
dardized. Full guidelines and agreement statistics are pro-
vided in the supplementary material.
3.4
Quality Control, Splits, and Release
Images were inspected for visibility, framing, relevance, and
capture quality. Exact duplicates were detected through file-
level matching, while near-duplicates were screened using
perceptual similarity, source metadata, and manual inspec-
tion.
The benchmark contains 923 images and 7,384 question–
answer pairs, divided into image-disjoint training, valida-
tion, and test splits of 553, 92, and 278 images. Each image
contributes one question per category, making the benchmark
balanced by question category.
Where reliable identifiers were available, images from
the same physical manuscript or capture sequence were as-
signed to the same split. Otherwise, source folders, file-
names, metadata, and near-duplicate clusters were used as
grouping evidence. We therefore describe the benchmark
as image-disjoint rather than fully manuscript-disjoint. For
restricted sources, we will release annotations, source identi-
fiers, retrieval instructions, and processing scripts.
4
Evaluation Protocol
4.1
Task and Test Setting
Following standard VQA formulations [1, 27, 37] and recent
document-focused multimodal benchmarks [8, 25, 55], a
model receives a manuscript image Ii and question qi and
predicts an answer ˆai. Evaluation is conducted on 2,224
question–answer pairs from 278 image-disjoint test im-
ages.
Models receive only the image and question, without OCR
transcripts, source metadata, ground-truth labels, preserva-
tion annotations, or demonstrations. The validation split is
used to finalize normalization rules and prompt templates,
which are fixed before test evaluation. The training split is
not used in the reported zero-shot experiments.
All models use the same test examples and scoring
pipeline.
Model identifiers, API access dates, image-
resolution settings, decoding parameters, and implementa-
tion details are provided in the supplementary material.
4.2
Prompting Conditions
We evaluate free-form and constrained generation, two com-
plementary settings commonly used in recent multimodal
benchmarks [8, 23, 25, 53, 54]. In the open-answer set-
ting, models generate a free-form response without category-
specific answer choices. In the constrained-answer setting,
4

![Page 4 Figure](images/pdf_p04_img09.jpeg)

---

### Page 5

models additionally receive the required output format and,
when applicable, the canonical answer vocabulary.
The image, question, and reference annotation remain
unchanged across conditions. This comparison separates
visual-understanding errors from lexical and formatting vari-
ation. We use closed only as a compact label in figures
and tables. All models are evaluated without task-specific
fine-tuning.
4.3
Answer Normalization and Metrics
Predictions and references are normalized through lowercas-
ing, whitespace and punctuation cleanup, canonicalization of
script and collection names, standardization of binary labels,
and numeric parsing. Multi-label answers are represented as
unordered canonical sets, and invalid or unparseable outputs
are counted as incorrect.
Our primary metric is exact-match accuracy:
EM = 1
N
N
X
i=1
1 [norm(ˆai) = norm(ai)] ,
(1)
where N is the number of test examples, ˆai is the predicted
answer, ai is the reference answer, and norm(·) denotes
answer normalization.
For multi-label questions, exact match requires equality
between the predicted and reference sets. We additionally
report precision, recall, F1, and Jaccard similarity to capture
partial correctness. For line-count questions, we report exact
accuracy and within-one accuracy. Complete parsing rules
and metric definitions are provided in the supplementary
material.
4.4
Fine-Grained and Human Evaluation
Following recent diagnostic benchmarks that report re-
sults across skills, document types, and evidence granular-
ity [20, 32, 55], we analyze performance by collection group,
question category, task type, answer cardinality, and prompt-
ing condition. This includes separate results for single-
answer and multi-answer questions and for classification,
counting, binary recognition, layout reasoning, and attribute
recognition.
Human performance is evaluated on a balanced test sub-
set under the same constrained-answer protocol used for
the models. Three independent responses are collected per
question. Human EM and F1 are averaged over all 768 re-
sponses, while W1 is computed over the 96 responses to
the 32 visible-line-count questions. Response consistency
is measured using mean pairwise exact agreement after nor-
malization. Full details are provided in the supplementary
material.
Constrained-answer
Free-form/open
Type
Model
EM
F1
W1
EM
F1
W1
Open-weight
Qwen3-VL-8B
44.02
54.73
71.22
21.49
21.80
68.60
Qwen2.5-VL-7B
31.03
37.41
61.87
13.62
13.95
71.92
Qwen2.5-VL-3B
35.21
41.71
56.29
15.15
15.61
54.33
InternVL3.5-8B
44.96
54.48
62.05
24.78
25.02
61.51
InternVL3.5-4B
46.00
54.93
59.71
24.96
25.12
65.65
Llama-3.1-8B
31.65
34.05
34.35
8.00
8.00
3.96
Llama-3.2-3B
26.26
26.26
23.92
7.91
7.91
0.00
Gemma-3-4B-IT
30.94
40.13
14.75
19.29
21.58
29.50
Proprietary
Gemini 3.5 Flash
58.00
67.25
93.88
43.03
43.31
95.13
ChatGPT 5.5
55.40
66.17
93.53
40.50
39.16
94.68
Gemini 3.1 FL
47.53
58.80
74.28
39.52
39.58
75.72
Table 3: Full model results on PalmLeaf-VQA under
constrained-answer and free-form/open prompting. Val-
ues are percentages on the held-out test split. Type distin-
guishes open-weight models from proprietary systems. EM
denotes exact-match accuracy, F1 denotes mean answer F1,
and W1 denotes within-one accuracy for line-count ques-
tions. Bold marks the best result within each access type. FL
denotes Flash-Lite.
5
Experiments
We evaluate recent proprietary and open-weight models on
the PalmLeaf-VQA held-out test split using the protocol
defined in Section 4. Following established MLLM and
document-understanding benchmarks [23–25], we use exact-
match accuracy (EM) as the primary metric and report mean
answer F1 and within-one line-count accuracy (W1) as com-
plementary measures. All quantitative results are obtained
from directly measured prediction runs without task-specific
fine-tuning.
5.1
Models and Experimental Setup
Our evaluation includes proprietary MLLMs, open-weight
vision-language models, and text-only controls. The propri-
etary systems are Gemini 3.5 Flash and Gemini 3.1 Flash
Lite [10, 11], and ChatGPT 5.5 [31]. The open-weight multi-
modal models include Qwen3-VL-8B [2], Qwen2.5-VL-7B
and Qwen2.5-VL-3B [3], InternVL3.5-8B and InternVL3.5-
4B [48], and Gemma-3-4B-IT [9]. We additionally include
Llama-3.1-8B and Llama-3.2-3B as text-only controls [6];
these models receive the question but not the manuscript
image.
Every model is evaluated on the same 2,224 test questions
under the open-answer and constrained-answer conditions
described in Section 4. We use the same image inputs, nor-
malization procedure, and scoring implementation across
systems. Exact model identifiers, API access dates, decod-
ing parameters, image-resolution settings, prompt templates,
hardware configurations, and inference details are provided
in the supplementary material.
5

---

### Page 6

Model
Bal
Gra
Jat
Kam
Kan
Khm
Sun
Tam
Avg.
Qwen3-VL-8B
47.9
38.7
38.3
47.9
41.6
42.6
43.8
54.8
44.0
Qwen2.5-VL-7B
30.0
29.2
46.2
28.6
25.0
32.2
29.2
34.7
31.0
Qwen2.5-VL-3B
27.5
41.1
33.3
38.0
34.9
43.4
27.8
31.0
35.2
InternVL3.5-8B
50.8
67.3
37.9
48.4
38.1
46.8
43.8
43.1
45.0
InternVL3.5-4B
49.2
50.0
42.9
49.0
47.7
37.0
39.6
54.0
46.0
Llama-3.1-8B
34.2
40.5
36.2
32.8
18.7
37.5
24.3
45.6
31.6
Llama-3.2-3B
25.0
28.0
33.8
24.0
13.8
35.6
18.8
41.9
26.3
Gemma-3-4B-IT
31.2
18.5
21.7
28.6
41.2
28.2
31.2
28.2
30.9
Gemini 3.5 Flash
65.8
64.3
58.3
51.0
57.0
56.9
61.1
53.6
58.0
ChatGPT 5.5
62.1
48.2
54.2
47.4
59.4
51.3
59.0
55.2
55.4
Gemini 3.1 FL
57.1
42.9
41.7
38.5
48.7
47.6
52.8
48.0
47.5
Table 4: Collection-level exact-match accuracy under
constrained-answer prompting. Values are percentages
on the held-out test split. Avg. matches constrained EM
in Table 3. Column abbreviations: Balinese (Bal), Grantha
(Gra), Jathakam (Jat), Kambaramayanam (Kam), Kannada
(Kan), Khmer (Khm), Sundanese (Sun), and Tamil (Tam).
Evaluator
Questions
EM
F1
W1
Human participants
256
87.50
92.40
96.88
Gemini 3.5 Flash
256
58.59
67.07
93.75
ChatGPT 5.5
256
59.77
69.89
90.63
Table 5: Human and model performance on a balanced
256-question subset. Human EM and F1 are averaged over
768 responses, while human W1 is computed over 96 re-
sponses to the 32 line-count questions. Model EM and F1
are computed over 256 questions, while model W1 is com-
puted over the corresponding 32 line-count questions. All
evaluators use the constrained-answer setting. Values are
percentages.
5.2
Overall Performance
Table 3 yields three main observations.
First, propri-
etary multimodal models lead the benchmark. Gemini 3.5
Flash achieves the strongest constrained-answer result with
58.00% EM, 67.25% F1, and 93.88% W1, followed by
ChatGPT 5.5 at 55.40% EM and Gemini 3.1 Flash Lite at
47.53% EM.
Second, among open-weight vision-language models,
InternVL3.5-4B performs best under constrained-answer
prompting with 46.00% EM, slightly ahead of InternVL3.5-
8B (44.96%) and Qwen3-VL-8B (44.02%). This result
indicates that parameter count alone is not decisive for palm-
leaf manuscript understanding. Third, the text-only Llama
controls perform substantially worse than image-conditioned
models, confirming that the manuscript image provides es-
sential evidence beyond the question text.
The same ranking largely holds under open-answer
prompting.
Gemini 3.5 Flash again performs best with
43.03% EM, followed by ChatGPT 5.5 (40.50%) and Gem-
ini 3.1 Flash Lite (39.52%). Even so, the best constrained-
answer model reaches only 58.00% EM, leaving substantial
headroom for future progress and showing that PalmLeaf-
VQA is far from saturated by current general-purpose
MLLMs.
The gap between EM and F1 further suggests that models
often recover partially correct information without producing
the full canonical answer. For Gemini 3.5 Flash, this gap is
more than nine points under constrained prompting, which is
especially relevant for preservation-oriented questions where
a response may capture one valid attribute while omitting
another required one.
5.3
Effect of Prompting and Answer Cardi-
nality
Figure 3 shows two consistent trends. First, constrained-
answer prompting improves performance for every evaluated
model. Gemini 3.5 Flash improves from 43.03% to 58.00%
EM, a gain of 14.97 percentage points. ChatGPT 5.5 im-
proves by 14.90 points, while Gemini 3.1 Flash Lite gains
8.01 points. Larger gains are observed for several open-
weight models, including Qwen3-VL-8B (22.53 points),
InternVL3.5-8B (20.18 points), and InternVL3.5-4B (21.04
points). Across all eleven paired comparisons, constrained
prompting improves EM by an average of 17.52 percentage
points.
This improvement shows that part of the challenge lies
in answer-space variance: under open-answer prompting,
models often produce explanations, paraphrases, or near-
miss descriptions that do not map cleanly to the canonical
label space. However, output control is only part of the story.
Even with constrained prompting, the strongest model re-
mains incorrect on more than two-fifths of the test questions,
indicating that the main bottleneck is still visual understand-
ing rather than answer formatting alone.
Second, multi-answer questions are consistently harder
than single-answer questions, as shown in Figure 3(b). These
cases require models to recover the complete set of valid
attributes rather than only the most salient one. Typical errors
include missing secondary attributes and adding plausible
but unsupported labels, which lowers exact-match accuracy
even when part of the prediction is correct.
5.4
Collection-Level Performance
Table 4 reveals substantial variation across collection groups.
Gemini 3.5 Flash achieves the strongest average result and
leads on five of the eight collections. Its highest score is ob-
tained on Balinese (65.8%), followed by Grantha (64.3%)
and Sundanese (61.1%), while Kambaramayanam is the
most difficult group at 51.0%. The resulting spread of 14.8
points indicates that aggregate performance masks meaning-
ful collection-specific differences.
The strongest model is not always the same across col-
6

---

### Page 7

(a) Open- versus constrained-answer exact-match accuracy (%).
(b) Performance by answer type (%).
Figure 3: Performance under different prompting and answer settings. (a) Exact-match accuracy under open-answer and
constrained-answer prompting. (b) Performance by answer type, including single-answer EM, multi-answer F1, and exact
line-count accuracy.
lections. InternVL3.5-8B obtains the best Grantha result at
67.3%, despite a lower overall average, while ChatGPT 5.5
performs best on Kannada and Tamil with 59.4% and 55.2%,
respectively. This pattern suggests that collection-level per-
formance depends on properties such as script appearance,
line density, page geometry, acquisition quality, and preser-
vation condition, rather than on overall model scale alone.
Collection difficulty is also not explained simply by sam-
ple size. Kannada is the largest group but is not the easiest,
whereas the smaller Balinese and Grantha groups are among
the strongest for several models. These results motivate re-
porting collection-level accuracy in addition to the global
leaderboard.
5.5
Category-Level Performance
Figure 4 shows a clear split between globally visible
manuscript properties and localized, interpretation-heavy
cues. Across the leading constrained-answer models, cate-
gories such as material and coating and binding and holes
are recognized more reliably than physical condition, mar-
gins, and other physical features. The latter categories often
depend on small cracks, stains, faded regions, edge damage,
or subtle non-textual marks that are easy to miss in full-page
reasoning. Line counting exhibits a different failure pro-
file. The strongest models achieve high within-one accuracy
even when exact line-count accuracy is lower, indicating that
they often recover the approximate page structure but miss
the reference count by one line. These errors are common
when text lines are faint, broken, overlapping, or partially
occluded.
Script or collection identification also remains difficult.
Models must distinguish visually similar and underrepre-
sented writing traditions that are unlikely to be well cov-
ered in generic multimodal pretraining. The collection-level
results further show that this capability is highly model-
dependent rather than uniformly improving with overall
benchmark strength.
5.6
Human Baseline
We evaluate human performance on a balanced subset of
256 test questions, with four questions sampled from each
collection–category combination. Eight domain-experienced
participants answer under the same constrained-answer pro-
tocol used for model evaluation, with three independent
responses per question.
Human EM and F1 are averaged over all 768 responses,
while W1 is computed over the 96 responses associated with
the 32 visible-line-count questions. As shown in Table 5,
humans achieve 87.50% EM, 92.40% F1, and 96.88% W1,
with a mean pairwise exact agreement of 86.0%.
On the same subset, Gemini 3.5 Flash achieves 58.59%
EM, 67.07% F1, and 93.75% W1, while ChatGPT 5.5
achieves 59.77% EM, 69.89% F1, and 90.63% W1. The
corresponding human–model EM gaps are 28.91 and 27.73
percentage points.
5.7
Error Analysis
We observe four recurring failure modes. The first is rare-
script and collection confusion, where visually unfamiliar
7

![Page 7 Figure](images/pdf_p07_img10.jpeg)
![Page 7 Figure](images/pdf_p07_img11.jpeg)

---

### Page 8

Figure
4:
Question-category
performance
under
constrained-answer prompting. Exact-match accuracy
(%) is reported on the held-out PalmLeaf-VQA test split
across the eight question categories. Rows correspond to
question categories, and columns correspond to five selected
high-performing models. Color intensity indicates accu-
racy, showing stronger performance on material and coating
and binding and holes, while localized physical-feature and
physical-condition reasoning remain challenging.
scripts are mapped to more common or visually similar tra-
ditions. The second is localized physical-feature failure,
where models overlook small cracks, stains, marginal marks,
or other non-textual artifacts that are critical for preservation-
oriented questions.
The third failure mode is layout and counting ambi-
guity. In many line-count questions, models predict the
approximate structure correctly but fail to determine the ex-
act number of visible lines, especially when strokes are faint
or overlapping. The high W1 scores relative to exact count
accuracy make this pattern particularly clear.
The fourth is answer incompleteness and output-space
drift, which is most visible in open-answer and multi-answer
settings. Models often return descriptive phrases instead of
canonical labels, predict only the most salient attribute, or
add plausible but unsupported secondary labels. Constrained
prompting reduces these errors, but it does not remove the
underlying visual-reasoning limitations.
Overall, the error profile suggests that progress on
PalmLeaf-VQA will require more than stronger OCR. Effec-
tive models must combine rare-script representation, local-
ized visual attention, preservation-aware reasoning, precise
structural counting, and controlled multi-label generation.
6
Discussion and Limitations
6.1
Main Findings
PalmLeaf-VQA extends document VQA beyond transcrip-
tion and conventional layout analysis by evaluating historical
manuscripts as both textual documents and physical artifacts.
The strongest model reaches only 58.00% exact-match accu-
racy, indicating a substantial gap between general-purpose
multimodal reasoning and manuscript understanding.
Constrained-answer prompting improves EM by 17.52
points on average, showing that open-answer evaluation is
affected by lexical variation and output-format drift. How-
ever, the remaining gap is still large, which indicates that the
main difficulty is visual rather than purely linguistic. Models
continue to struggle with rare-script identification, localized
damage, line counting, and multi-attribute prediction. Perfor-
mance also varies substantially across collections, suggesting
that script appearance, image quality, page geometry, and
preservation condition all strongly affect model behavior.
6.2
Scope and Limitations
PalmLeaf-VQA is smaller than web-scale VQA datasets be-
cause digitized palm-leaf resources are limited, fragmented,
and require substantial manual curation. The eight collection
groups cover multiple traditions but do not represent the
full geographic, linguistic, chronological, or material diver-
sity of palm-leaf manuscripts. The source collections also
differ in framing, resolution, background, acquisition con-
ditions, and preservation quality. Although the benchmark
is image-disjoint and related images are grouped whenever
reliable source information is available, incomplete metadata
prevents us from claiming fully manuscript-disjoint splits.
In addition, the annotations focus on visually observable
properties and do not cover transcription, translation, dat-
ing, authorship, or deeper philological interpretation. Exact-
match accuracy is strict and reproducible, but it may penalize
semantically reasonable answers that differ from the canon-
ical representation. We therefore also report F1, Jaccard
similarity, and within-one line-count accuracy. Still, these
metrics do not measure explanation quality, confidence cal-
ibration, or whether the model relied on the correct image
region.
6.3
Future Directions
Future work may extend PalmLeaf-VQA with newly dig-
itized traditions, stronger manuscript-level provenance,
richer preservation labels, region-grounded annotations, and
broader expert evaluations across additional manuscript tra-
ditions. Connecting visual inspection with transcription and
historical metadata would further broaden its use in cultural-
heritage analysis.
8

![Page 8 Figure](images/pdf_p08_img12.jpeg)

---

### Page 9

7
Conclusion
We introduced PalmLeaf-VQA, a multi-script benchmark
for visual question answering over historical palm-leaf
manuscripts. The dataset contains 923 curated images
and 7,384 newly annotated question-answer pairs across
eight collection groups and eight manuscript-aware cate-
gories, covering classification, counting, layout reasoning,
and preservation-related visual understanding.
Our evaluation of proprietary MLLMs, open-weight
vision-language models, and text-only controls shows that
current systems remain limited in this domain. Gemini 3.5
Flash achieves the strongest result, but reaches only 58.00%
exact-match accuracy under constrained-answer prompt-
ing. Persistent errors in rare-script recognition, localized
physical-feature analysis, line counting, and multi-attribute
prediction show that the challenge extends beyond OCR and
answer formatting.
PalmLeaf-VQA provides a reproducible benchmark for
developing multimodal models with stronger rare-script rep-
resentations, localized visual attention, structural precision,
and preservation-aware reasoning for historical document
analysis.
References
[1] Stanislaw Antol, Aishwarya Agrawal, Jiasen Lu, Mar-
garet Mitchell, Dhruv Batra, C. Lawrence Zitnick, and
Devi Parikh. VQA: Visual question answering. In
International Conference on Computer Vision, pages
2425–2433, 2015.
[2] Shuai Bai, Yuxuan Cai, Ruizhe Chen, Keqin Chen,
Xionghui Chen, Zesen Cheng, Lianghao Deng, Wei
Ding, Chang Gao, Chunjiang Ge, Wenbin Ge, Zhifang
Guo, Qidong Huang, Jie Huang, Fei Huang, Binyuan
Hui, Shutong Jiang, Zhaohai Li, Mingsheng Li, Mei
Li, Kaixin Li, Zicheng Lin, Junyang Lin, Xuejing Liu,
Jiawei Liu, Chenglong Liu, Yang Liu, Dayiheng Liu,
Shixuan Liu, Dunjie Lu, Ruilin Luo, Chenxu Lv, Rui
Men, Lingchen Meng, Xuancheng Ren, Xingzhang
Ren, Sibo Song, Yuchong Sun, Jun Tang, Jianhong
Tu, Jianqiang Wan, Peng Wang, Pengfei Wang, Qi-
uyue Wang, Yuxuan Wang, Tianbao Xie, Yiheng Xu,
Haiyang Xu, Jin Xu, Zhibo Yang, Mingkun Yang,
Jianxin Yang, An Yang, Bowen Yu, Fei Zhang, Hang
Zhang, Xi Zhang, Bo Zheng, Humen Zhong, Jin-
gren Zhou, Fan Zhou, Jing Zhou, Yuanzhi Zhu, and
Ke Zhu. Qwen3-VL technical report. arXiv preprint
arXiv:2511.21631, 2025.
[3] Shuai Bai, Keqin Chen, Xuejing Liu, Jialin Wang, Wen-
bin Ge, Sibo Song, Kai Dang, Peng Wang, Shijie Wang,
Jun Tang, Humen Zhong, Yuanzhi Zhu, Mingkun Yang,
Zhaohai Li, Jianqiang Wan, Pengfei Wang, Wei Ding,
Zheren Fu, Yiheng Xu, Jiabo Ye, Xi Zhang, Tianbao
Xie, Zesen Cheng, Hang Zhang, Zhibo Yang, Haiyang
Xu, and Junyang Lin. Qwen2.5-VL technical report.
arXiv preprint arXiv:2502.13923, 2025.
[4] Silvia Cascianelli, Vittorio Pippi, Martin Maarand,
Marcella Cornia, Lorenzo Baraldi, Christopher Ker-
morvant, and Rita Cucchiara. The LAM dataset: A
novel benchmark for line-level handwritten text recog-
nition. In International Conference on Pattern Recog-
nition, 2022.
[5] Shimin Chu, Lanying Lin, and Xingling Tian. Evalu-
ation of the deterioration state of historical palm leaf
manuscripts from Burma. Forests, 14(9):1775, 2023.
doi: 10.3390/f14091775.
[6] Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey,
Abhishek Kadian, Ahmad Al-Dahle, Aiesha Letman,
Akhil Mathur, Alan Schelten, Amy Yang, Angela Fan,
et al. The Llama 3 herd of models, 2024. URL https:
//arxiv.org/abs/2407.21783.
[7] Chaoyou Fu, Peixian Chen, Yunhang Shen, Yulei Qin,
Mengdan Zhang, Xu Lin, Jinrui Yang, Xiawu Zheng,
Ke Li, Xing Sun, Yunsheng Wu, and Rongrong Ji.
MME: A comprehensive evaluation benchmark for
multimodal large language models. arXiv preprint
arXiv:2306.13394, 2023.
[8] Ling Fu, Biao Yang, Zhebin Kuang, Jiajun Song, Yuzhe
Li, Linghao Zhu, Qidi Luo, Xinyu Wang, Hao Lu,
Mingxin Huang, Zhang Li, Guozhi Tang, Bin Shan,
Chunhui Lin, Qi Liu, Binghong Wu, Hao Feng, Hao
Liu, Can Huang, Jingqun Tang, Wei Chen, Lianwen
Jin, Yuliang Liu, and Xiang Bai. OCRBench v2: An
improved benchmark for evaluating large multimodal
models on visual text localization and reasoning. In
Advances in Neural Information Processing Systems
Datasets and Benchmarks Track, 2025.
[9] Gemma Team, Aishwarya Kamath, Johan Ferret,
Shreya Pathak, Nino Vieillard, Ramona Merhej, Sarah
Perrin, Tatiana Matejovicova, Alexandre Ramé, Mor-
gane Rivière, and Louis Rouillard. Gemma 3 technical
report, 2025. URL https://arxiv.org/abs/
2503.19786.
[10] Google
DeepMind.
What’s
new
in
Gemini
3.1. https://ai.google.dev/gemini-api/
docs/gemini-3, 2026. Accessed: 2026-06-26.
[11] Google DeepMind. What’s new in Gemini 3.5 Flash.
https://ai.google.dev/gemini-api/
docs/whats-new-gemini-3.5, 2026.
Ac-
cessed: 2026-06-26.
9

---

### Page 10

[12] Tobias Gruning, Roger Labahn, Markus Diem, Florian
Kleber, and Stefan Fiel. READ-BAD: A new dataset
and evaluation scheme for baseline detection in archival
documents. In International Workshop on Document
Analysis Systems, pages 351–356, 2018. doi: 10.1109/
DAS.2018.38.
[13] Yupan Huang, Tengchao Lv, Lei Cui, Yutong Lu, and
Furu Wei. LayoutLMv3: Pre-training for document AI
with unified text and image masking. In Proceedings of
the 30th ACM International Conference on Multimedia,
pages 4083–4091, 2022.
[14] I. Jailingeswari and S. Gopinathan. Tamil handwrit-
ten palm leaf manuscript dataset (THPLMD). Data
in Brief, 53:110100, 2024. doi: 10.1016/j.dib.2024.
110100.
[15] Jyothi RL. Grantha palm leaf images. Mendeley Data,
2021.
[16] Made Windu Antara Kesiman, Jean-Christophe Burie,
Gede Ngurah Mekar Abdi Wibawantara, I Made Gede
Sunarya, and Jean-Marc Ogier. AMADI LontarSet:
The first handwritten Balinese palm leaf manuscripts
dataset. In International Conference on Frontiers in
Handwriting Recognition, pages 168–173, 2016.
[17] Made Windu Antara Kesiman, Jean-Christophe Burie,
and Jean-Marc Ogier.
Benchmarking of document
image analysis tasks for palm leaf manuscripts from
southeast Asia. Journal of Imaging, 4(2):43, 2018.
[18] Made Windu Antara Kesiman, Dona Valy, Jean-
Christophe Burie, Erick Paulus, Mira Suryani, Seti-
awan Hadi, Michel Verleysen, Sarin Chhun, and Jean-
Marc Ogier. ICFHR 2018 competition on document
image analysis tasks for southeast Asian palm leaf
manuscripts. In International Conference on Frontiers
in Handwriting Recognition, pages 90–95, 2018.
[19] Geewook Kim,
Teakgyu Hong,
Moonbin Yim,
Jeongyeon Nam, Jinyoung Park, Jinyeong Yim, Won-
seok Hwang, Sangdoo Yun, Dongyoon Han, and
Seunghyun Park.
OCR-free document understand-
ing transformer. In European Conference on Com-
puter Vision, pages 498–517, 2022.
doi: 10.1007/
978-3-031-19815-1_29.
[20] Baiqi Li, Zhiqiu Lin, Wenxuan Peng, Jean de Dieu
Nyandwi, Daniel Jiang, Zixian Ma, Simran Khanuja,
Ranjay Krishna, Graham Neubig, and Deva Ra-
manan. NaturalBench: Evaluating vision-language
models on natural adversarial samples. arXiv preprint
arXiv:2410.14669, 2024.
[21] Bohao Li, Rui Wang, Guangzhi Wang, Yuying Ge, Yix-
iao Ge, and Ying Shan. SEED-Bench: Benchmarking
multimodal large language models. In IEEE/CVF Con-
ference on Computer Vision and Pattern Recognition,
pages 13299–13308, 2024.
[22] Fangyu Liu, Emanuele Bugliarello, Edoardo Maria
Ponti, Siva Reddy, Nigel Collier, and Desmond Elliott.
Visually grounded reasoning across languages and cul-
tures. In Conference on Empirical Methods in Natural
Language Processing, pages 10467–10485, 2021.
[23] Yuan Liu, Haodong Duan, Yuanhan Zhang, Bo Li,
Songyang Zhang, Wangbo Zhao, Yike Yuan, Jiaqi
Wang, Conghui He, Ziwei Liu, Kai Chen, and Dahua
Lin. MMBench: Is your multi-modal model an all-
around player? In European Conference on Computer
Vision, 2024.
[24] Yuliang Liu, Zhang Li, Mingxin Huang, Biao Yang,
Wenwen Yu, Chunyuan Li, Xucheng Yin, Cheng-lin
Liu, Lianwen Jin, and Xiang Bai. OCRBench: On the
hidden mystery of OCR in large multimodal models.
Science China Information Sciences, 67:220102, 2024.
doi: 10.1007/s11432-024-4235-6.
[25] Yubo Ma, Yuhang Zang, Liangyu Chen, Meiqi Chen,
Yizhu Jiao, Xinze Li, Xinyuan Lu, Ziyu Liu, Yan
Ma, Xiaoyi Dong, Pan Zhang, Liangming Pan, Yu-
Gang Jiang, Jiaqi Wang, Yixin Cao, and Aixin Sun.
MMLongBench-Doc: Benchmarking long-context doc-
ument understanding with visualizations. In Advances
in Neural Information Processing Systems, 2024.
[26] Ahmed Masry, Do Xuan Long, Jia Qing Tan, Shafiq
Joty, and Enamul Hoque. ChartQA: A benchmark
for question answering about charts with visual and
logical reasoning. In Findings of the Association for
Computational Linguistics: ACL 2022, pages 2263–
2279, 2022.
[27] Minesh Mathew, Dimosthenis Karatzas, and C. V. Jawa-
har. DocVQA: A dataset for VQA on document images.
In IEEE/CVF Winter Conference on Applications of
Computer Vision, pages 2200–2209, 2021.
[28] Minesh Mathew, Viraj Bagal, Rubèn Pérez Tito, Di-
mosthenis Karatzas, Ernest Valveny, and C. V. Jawahar.
InfographicVQA. In IEEE/CVF Winter Conference
on Applications of Computer Vision, pages 1697–1706,
2022.
[29] B. J. Bipin Nair and N. Shobha Rani.
HMPLMD:
Handwritten Malayalam palm leaf manuscript dataset.
Data in Brief, 47:108960, 2023. doi: 10.1016/j.dib.
2023.108960.
10

---

### Page 11

[30] Konstantina Nikolaidou, Mathias Seuret, Hamam
Mokayed, and Marcus Liwicki. A survey of histor-
ical document image datasets. International Journal
on Document Analysis and Recognition, 2022.
[31] OpenAI. Introducing GPT-5.5. https://openai.
com/index/introducing-gpt-5-5/,
2026.
Accessed: 2026-06-26.
[32] Linke Ouyang, Yuan Qu, Hongbin Zhou, Jiawei Zhu,
Rui Zhang, Qunshu Lin, Bin Wang, Zhiyuan Zhao,
Man Jiang, Xiaomeng Zhao, Jin Shi, Fan Wu, Pei
Chu, Minghao Liu, Zhenxiang Li, Chao Xu, Bo Zhang,
Botian Shi, Zhongying Tu, and Conghui He.
Om-
niDocBench: Benchmarking diverse PDF document
parsing with comprehensive annotations. In IEEE/CVF
Conference on Computer Vision and Pattern Recogni-
tion, pages 24838–24848, 2025.
[33] David Romero, Chenyang Lyu, Haryo Akbarianto Wi-
bowo, et al. CVQA: Culturally-diverse multilingual
visual question answering benchmark. In Advances in
Neural Information Processing Systems, 2024.
[34] S. P. Sajjan, Parashuram Bannigidad, and Ashok Dom-
lur. Ancient Kannada handwritten palm leaf dataset.
Mendeley Data, 2025.
[35] Zejiang Shen, Kaixuan Zhang, and Melissa Dell. A
large dataset of historical japanese documents with
complex layouts. arXiv preprint arXiv:2004.08686,
2020.
[36] Fotini Simistira, Mathias Seuret, Nicole Eichenberger,
Andreas Garz, Marcus Liwicki, and Rolf Ingold. DIVA-
HisDB: A precisely annotated large dataset of challeng-
ing medieval manuscripts. In International Conference
on Frontiers in Handwriting Recognition, pages 471–
476, 2016. doi: 10.1109/ICFHR.2016.0093.
[37] Amanpreet Singh, Vivek Natarajan, Meet Shah,
Yu Jiang, Xinlei Chen, Dhruv Batra, Devi Parikh, and
Marcus Rohrbach. Towards VQA models that can
read. In IEEE/CVF Conference on Computer Vision
and Pattern Recognition, pages 8317–8326, 2019.
[38] Remya Sivan and Peeta Basa Pati.
A benchmark
dataset for text line segmentation in palm leaf doc-
uments. Scientific Data, 13:424, 2026. doi: 10.1038/
s41597-026-06718-1.
[39] Mira Suryani, Erick Paulus, Setiawan Hadi, Undang A.
Darsa, and Jean-Christophe Burie. The handwritten
Sundanese palm leaf manuscript dataset from 15th cen-
tury. In International Conference on Document Analy-
sis and Recognition, pages 796–800, 2017.
[40] Nimol Thuon and Jun Du. KhmerFormer: Multi-scale
CNNs-transformer with external attention for ancient
Khmer palm leaf isolated glyph classification. In Asia-
Pacific Signal and Information Processing Association
Annual Summit and Conference, pages 1–6, 2024. doi:
10.1109/APSIPAASC63619.2025.10849201.
[41] Nimol Thuon, Jun Du, and Jianshu Zhang. Improv-
ing isolated glyph classification task for palm leaf
manuscripts. In International Conference on Frontiers
in Handwriting Recognition, pages 65–79. Springer,
2022. doi: 10.1007/978-3-031-21648-0_5.
[42] Nimol Thuon, Jun Du, Zhenrong Zhang, Jiefeng Ma,
and Pengfei Hu. Generate, transform, and clean: The
role of GANs and transformers in palm leaf manuscript
generation and enhancement. International Journal on
Document Analysis and Recognition, pages 1–18, 2024.
doi: 10.1007/s10032-024-00472-z.
[43] Nimol Thuon,
Jun Du,
Panhapin Theang,
and
Ranysakol Thuon. A low-intervention dual-loop itera-
tive process for efficient dataset expansion and classifi-
cation in palm leaf manuscript analysis. International
Journal on Document Analysis and Recognition, 28(3):
391–408, 2025.
[44] Nimol Thuon, Jun Du, Panhapin Theang, and Ratana
Thuon.
PALM-LAY: A multi-script cross-regional
dataset for layout analysis of palm leaf manuscripts.
In Document Analysis and Recognition – ICDAR 2025
Workshops, pages 246–262. Springer, 2025.
[45] Dona Valy, Michel Verleysen, Sarin Chhun, and
Jean-Christophe Burie.
A new Khmer palm leaf
manuscript dataset for document analysis and recog-
nition: SleukRith set. In International Workshop on
Historical Document Imaging and Processing, pages
1–6, 2017.
[46] Jordy Van Landeghem, Rafal Powalski, Ruben Tito,
Dawid Jurkiewicz, Matthew B. Blaschko, Lukasz
Borchmann, Mickael Coustaty, Sien Moens, Michal
Pietruszka, Bertrand Anckaert, Tomasz Stanislawek,
Pawel Joziak, and Ernest Valveny. Document under-
standing dataset and evaluation (DUDE). In Interna-
tional Conference on Computer Vision, pages 19471–
19483, 2023.
[47] Dongsheng Wang, Natraj Raman, Mathieu Sibue,
Zhiqiang Ma, Petr Babkin, Simerjot Kaur, Yulong Pei,
Armineh Nourbakhsh, and Xiaomo Liu. DocLLM:
A layout-aware generative language model for mul-
timodal document understanding. In Proceedings of
the 62nd Annual Meeting of the Association for Com-
putational Linguistics, pages 8529–8548, 2024. doi:
10.18653/v1/2024.acl-long.463.
11

---

### Page 12

[48] Weiyun Wang, Zhangwei Gao, Lixin Gu, Hengjun Pu,
Long Cui, Xingguang Wei, Zhaoyang Liu, Linglin Jing,
Shenglong Ye, Jie Shao, et al. InternVL3.5: Advancing
open-source multimodal models in versatility, reason-
ing, and efficiency. arXiv preprint arXiv:2508.18265,
2025.
[49] Yue Wang, Ming Wen, Xiao Zhou, Feng Gao, Shuai
Tian, Dan Jue, Hongmei Lu, and Zhimin Zhang. Au-
tomatic damage identification of Sanskrit palm leaf
manuscripts with SegFormer. Heritage Science, 12:8,
2024. doi: 10.1186/s40494-023-01125-w.
[50] Julia Wiland, Rick Brown, Lizzie Fuller, Lea Have-
lock, Jackie Johnson, Dorothy Kenn, Paulina Kralka,
Marya Muzart, Jessica Pollard, and Jenny Snowdon. A
literature review of palm leaf manuscript conservation—
part 1: A historic overview, leaf preparation, materials
and media, palm leaf manuscripts at the British Li-
brary and the common types of damage. Journal of the
Institute of Conservation, 45(3):236–259, 2022. doi:
10.1080/19455224.2022.2115093.
[51] Yiheng Xu, Minghao Li, Lei Cui, Shaohan Huang,
Furu Wei, and Ming Zhou. LayoutLM: Pre-training of
text and layout for document image understanding. In
Proceedings of the 26th ACM SIGKDD International
Conference on Knowledge Discovery and Data Min-
ing, pages 1192–1200, 2020. doi: 10.1145/3394486.
3403172.
[52] Pengfei Yue, Xingran Zhao, Juntao Chen, Peng Hou,
Longchao Wang, Jianghang Lin, Shengchuan Zhang,
Anxiang Zeng, and Liujuan Cao.
SEA-Vision: A
multilingual benchmark for comprehensive document
and scene text understanding in southeast Asia. In
IEEE/CVF Conference on Computer Vision and Pat-
tern Recognition, 2026.
[53] Xiang Yue, Yuansheng Ni, Kai Zhang, Tianyu Zheng,
Ruoqi Liu, Ge Zhang, Samuel Stevens, Dongfu Jiang,
Weiming Ren, Yuxuan Sun, Cong Wei, Botao Yu,
Ruibin Yuan, Renliang Sun, Ming Yin, Boyuan Zheng,
Zhenzhu Yang, Yibo Liu, Wenhao Huang, Huan Sun,
Yu Su, and Wenhu Chen. MMMU: A massive multi-
discipline multimodal understanding and reasoning
benchmark for expert AGI. In IEEE/CVF Conference
on Computer Vision and Pattern Recognition, pages
9556–9567, 2024.
[54] Xiang Yue, Tianyu Zheng, Yuansheng Ni, Yubo Wang,
Kai Zhang, Shengbang Tong, Yuxuan Sun, Botao Yu,
Ge Zhang, Huan Sun, Yu Su, Wenhu Chen, and Gra-
ham Neubig.
MMMU-Pro: A more robust multi-
discipline multimodal understanding benchmark. arXiv
preprint arXiv:2409.02813, 2024.
[55] Fengbin Zhu, Ziyang Liu, Xiang Yao Ng, Hao-
hui Wu, Wenjie Wang, Fuli Feng, Chao Wang,
Huanbo Luan, and Tat Seng Chua. MMDocBench:
Benchmarking large vision-language models for fine-
grained visual document understanding. arXiv preprint
arXiv:2410.21311, 2024.
12

---

### Page 13

Supplementary Material
Summary
This supplementary material provides additional information
that could not be included in the main paper because of space
limitations. Following established practices in document
VQA and multimodal benchmark design [8, 27, 52, 55], we
provide further details on dataset harmonization, annotation
and validation, machine-readable data formats, prompting
and model configurations, answer normalization, human
evaluation, extended experiments, error analysis, licensing,
and release organization.
A
Additional Dataset Construction
Details
The main paper reports the collection-level composition and
train, validation, and test statistics of PalmLeaf-VQA. This
section therefore focuses on the curation decisions, annota-
tion procedure, duplicate control, split-assignment strategy,
machine-readable format, and release organization that are
not fully described in the main paper.
A.1
Source Harmonization
PalmLeaf-VQA combines manuscript images from resources
originally developed for recognition, segmentation, layout
analysis, enhancement, and transcription. These resources
differ in image resolution, aspect ratio, framing, background,
acquisition conditions, degradation level, and metadata avail-
ability.
Before annotation, all source collections were converted
into a unified internal structure. Each image was assigned
a benchmark identifier, original source identifier, collec-
tion group, source path, redistribution status, and available
manuscript-level metadata. Original filenames and source
identifiers were retained in a separate provenance file so that
every benchmark item can be traced to its original source.
Images were not geometrically normalized into a fixed
manuscript shape. Cropping or framing adjustment was
applied only when necessary to remove unrelated borders
or acquisition artifacts. Manuscript content, binding holes,
margins, writing placement, degradation, and other physical
characteristics were preserved because these properties are
directly evaluated in PalmLeaf-VQA.
A.2
Image Filtering and Quality Control
Images were manually inspected before question annotation.
An image was excluded when one or more of the following
conditions applied:
• the manuscript was too small or blurred for reliable visual
inspection;
• a substantial part of the manuscript was outside the cap-
tured frame;
• unrelated pages or objects dominated the manuscript con-
tent;
• severe compression, exposure, or acquisition artifacts pre-
vented reliable annotation;
• the image did not provide sufficient visible evidence for
the required question categories;
• the image was an exact duplicate or a near-duplicate of
another selected item.
Natural degradation was not treated as an exclusion cri-
terion by itself. Images containing faded writing, cracks,
stains, broken edges, uneven illumination, scratches, or par-
tially damaged surfaces were retained whenever the relevant
visual evidence remained interpretable. These characteristics
form an important part of the benchmark difficulty.
A.3
Duplicate and Near-Duplicate Control
Exact duplicates were detected through file-level comparison
and image hashing. Near-duplicate candidates were identi-
fied using perceptual similarity, source filenames, collection
metadata, and manual inspection.
Near-duplicate review considered whether two images
represented:
• the same digital file stored under different names;
• repeated captures of the same manuscript folio;
• cropped, resized, or compressed versions of the same im-
age;
• consecutive captures with nearly identical visible content;
• different folios from the same physical manuscript.
Exact duplicates were removed. Verified near-duplicates
and repeated captures were grouped before split assignment
to reduce visual leakage. Different folios from the same
manuscript were retained when they contained meaningfully
different content, but they were assigned to the same split
whenever reliable manuscript-level information was avail-
able.
A.4
Split Assignment and Leakage Prevention
Split construction was performed after duplicate and near-
duplicate screening. When reliable manuscript identifiers
were available, all images associated with the same physical
manuscript or capture sequence were assigned to one split.
When complete identifiers were unavailable, grouping deci-
sions used source folders, filename patterns, source metadata,
perceptual similarity, and manually verified near-duplicate
clusters.
The split procedure prioritized the following constraints:
13

---

### Page 14

1. no exact image appears in more than one split;
2. verified near-duplicate images remain within the same
split;
3. images from the same known manuscript remain within
the same split;
4. collection-level proportions remain reasonably consis-
tent across splits;
5. every image contributes exactly one question from each
of the eight question categories.
Because complete manuscript identifiers are unavailable
for some source collections, PalmLeaf-VQA is described
as image-disjoint rather than fully manuscript-disjoint. The
available grouping evidence for each source will be docu-
mented in the release metadata.
A.5
Annotation Workflow and Validation
The annotation team comprised 12 researchers from South,
Southeast, and East Asia with experience in palm-leaf
manuscripts, historical document analysis, or the represented
manuscript traditions. Assignments were matched to re-
gional, script, or collection familiarity whenever possible.
This assignment strategy follows culturally grounded VQA
practices that emphasize relevant linguistic and cultural ex-
pertise [33].
Each question–answer pair was written by one annotator
and independently reviewed by a second team member. The
reviewer checked whether the question was visually answer-
able, assigned to the correct category, and supported by the
image evidence. Disagreements were resolved through dis-
cussion and adjudication by an experienced reviewer. Cases
that remained ambiguous or visually unsupported were ex-
cluded.
The annotation workflow consisted of the following
stages:
1. assignment of an image to an annotator with relevant
collection familiarity;
2. creation of one question and answer for each benchmark
category;
3. independent review by a second team member;
4. correction of category, wording, counting, or answer-
format issues;
5. adjudication of disagreements;
6. final normalization of labels, counts, punctuation, and
multi-label formatting.
A.6
Question Construction Principles
Each retained image is associated with eight questions, one
from each benchmark category. Questions were designed
to evaluate visually observable manuscript properties rather
than external historical or linguistic knowledge.
Question construction followed four principles:
• Visual grounding: the answer must be supported directly
by visible image evidence.
• Category consistency: each question must evaluate its
assigned benchmark category.
• Canonical phrasing: semantically equivalent questions
follow consistent wording patterns.
• Answer standardization: categorical, binary, numerical,
and multi-label answers use predefined formats.
Questions requiring full-text transcription, translation,
manuscript dating, author identification, or deeper philologi-
cal interpretation were excluded from the current benchmark.
This design follows diagnostic benchmark practices that de-
compose aggregate performance into interpretable document
and visual capabilities [20, 32, 55].
A.7
Answer Types and Canonicalization
PalmLeaf-VQA contains single-label, multi-label, binary,
and numerical answers. The answer format is determined by
the question category and visible evidence.
Multi-label answers are stored as unordered canonical
sets. Binary answers use standardized yes and no values.
Visible-line-count answers are stored as integers. Synony-
mous or variant labels are mapped to canonical representa-
tions during normalization.
A.8
Annotation Record Structure
Each question–answer pair is stored as an independent JSON
record linked to its manuscript image. The record contains
benchmark identifiers, question metadata, the reference an-
swer, and the split assignment. Provenance, licensing, redis-
tributability, checksums, and constrained-answer vocabular-
ies are retained in separate artifact files.
An illustrative annotation record is shown below:
{
"sample_id": "Balinese_0002__1",
"image_name": "Balinese_0002.jpg",
"script_name": "Balinese",
"question_id": 1,
"task_family": "Script recognition",
"category": "Script Name",
"question_type": "classification",
"question_en": "What is the script name?",
"answer": "Balinese",
"split": "test"
}
For multi-label questions, answers are stored as unordered
canonical label sets. Binary answers use standardized yes
14

---

### Page 15

Question category
Primary answer format
Output rule
Script Name
Single label
One canonical collection-group label
Physical Condition
Single label
One canonical condition label
Line Count
Count
One non-negative integer
Symbols & Drawings
Single label
Standardized yes/no answer
Material & Coating
Single label
One canonical material or coating label
Binding & Holes
Count
One non-negative integer for visible binding holes
Scribe & Margins
Multi-label
One or more canonical layout labels
Other Physical Features
Multi-label
One or more canonical physical-feature labels
Table
6:
Answer
formats
used
in
PalmLeaf-VQA.
Formats
match
the
released
annotation/answer_vocabularies.json file.
Field
Type
Description
sample_id
String
Unique question–answer identifier used by the benchmark
image_name
String
Image filename in the corresponding collection folder
script_name
String
One of the eight PalmLeaf-VQA collection groups
question_id
String/Integer
Question index or identifier for the image
task_family
String
Higher-level task family for analysis
category
String
Manuscript-aware question category
question_type
String
Classification, count, binary, layout, or attribute-recognition type
question_en
String
English natural-language question
answer
String
Canonical reference answer after annotation normalization
split
String
Training, validation, or test split
Table 7: PalmLeaf-VQA QA annotation fields. The table follows the released annotation/qa_schema.json. Source
provenance, license status, redistributability, and checksums are retained in separate metadata and manifest files.
and no values, while visible-line-count answers are stored
as integers. The illustrative record follows the released QA
schema; complete records are provided in the train, valida-
tion, test, and sample files.
A.9
Source Provenance and Release Organi-
zation
The release package separates benchmark annotations from
source-specific image permissions. For redistributable re-
sources, curated images and annotations will be released
together. For restricted resources, the release will contain
question–answer annotations, source identifiers, retrieval
instructions, and processing scripts.
The provenance file records:
• benchmark and original source identifiers;
• source collection and citation;
• original access location;
• redistribution status;
• license or usage condition;
• split assignment;
• available manuscript or capture-sequence identifier;
• integrity checksum for the corresponding image.
This organization allows the benchmark annotations and
evaluation tools to remain reproducible without redistribut-
ing images whose original access conditions do not permit
direct redistribution.
A.10
Representative Supplementary Sample
A representative sample of 80 manuscript images and 640
question–answer records is included in the supplementary
archive. The sample covers all eight collection groups, all
eight question categories, the major answer formats, and
varied manuscript conditions.
The sample demonstrates the dataset organization and an-
notation quality. It does not replace the complete benchmark
release. Images are included only when redistribution is
permitted; otherwise, the sample contains the corresponding
annotations, source identifiers, and retrieval information.
B
Experimental Setup and Prompting
The use of open-answer and constrained-answer conditions
follows recent multimodal evaluation protocols that distin-
guish visual-understanding errors from lexical variation, in-
struction following, and output-format errors [8, 23, 54].
15

---

### Page 16

Component
Configuration
Local GPUs
2× NVIDIA A800 80GB PCIe
Aggregate GPU mem-
ory
160GB
Driver / CUDA report
NVIDIA driver 580.126.09; CUDA
13.0
Local precision
bfloat16 when supported
Batch size
1 image-question group per forward
pass
API execution
Proprietary models evaluated re-
motely through APIs
Artifact environment
Python 3.11; pytest; pyyaml
Table 8: Hardware and software environment used for
evaluation. Open-weight inference used local A800 GPUs.
Proprietary API models did not use local GPU memory for
model execution.
B.1
Hardware Environment
Open-weight models were evaluated on a server equipped
with two NVIDIA A800 GPUs. Each GPU provides 80GB
of memory, giving 160GB of total available GPU memory.
Depending on the model and memory requirements, infer-
ence used one GPU or a multi-GPU device mapping.
Proprietary models were evaluated through their corre-
sponding APIs and therefore did not use the local A800
hardware for model execution.
B.2
Evaluation Conditions
Model–prompt runs were evaluated on the same 2,224
test questions under open-answer and constrained-answer
prompting. The manuscript image, question, and reference
annotation remained unchanged between the two conditions.
In the open-answer condition, the model generated a free-
form response without receiving category-specific answer
choices. In the constrained-answer condition, the model
additionally received the required output format and, where
applicable, the canonical answer vocabulary.
All experiments were conducted zero-shot. Models did
not receive task-specific fine-tuning, in-context demonstra-
tions, OCR transcripts, source metadata, reference labels,
or preservation annotations. The two text-only controls re-
ceived the question but not the manuscript image.
B.3
Model and Inference Configurations
Table 9 summarizes the evaluated model families and decod-
ing defaults recorded in the release artifact.
For each model, the released configuration additionally
records:
• API access date or checkpoint revision;
• library and SDK version;
• temperature, top-p, and maximum output tokens;
• batch size and device mapping;
• image resizing or tiling configuration;
• random seed, where applicable;
• retry policy for API or inference failures;
• treatment of empty, refused, or invalid responses.
B.4
Open-Answer Prompt
The open-answer condition provides the image and question
without category-specific answer choices. The Gemini 3.5
Flash open-answer notebook used the following prompt tem-
plate, with {question} replaced by the natural language
question:
Answer the question based only on
the image.
Rules:
- Use only visible information in the
image.
- Do not use external knowledge.
- Do not transcribe the manuscript
text unless the question explicitly
asks for transcription.
- Do not translate the manuscript
text.
- Give the shortest direct answer
supported by the image.
- Do not explain your answer.
- Do not add extra text before or
after the JSON.
- Return exactly one valid JSON
object.
- For a single answer, use:
{"answer":
"short answer"}.
- If the question asks for multiple
visible items or features, use:
{"answer":
["item1", "item2"]}.
- If the answer is unknown or
not visible, use:
{"answer":
"unknown"}.
Question:
{question}
The
exact
notebook-derived
prompt
is
released
as
prompts/gemini_open_answer.txt.
A
shorter
backend-agnostic
description
of
the
same
open-answer
condition
is
also
provided
in
prompts/open_answer_template.txt.
B.5
Constrained-Answer Prompt
The constrained-answer condition uses the same manuscript
image
and
question
content,
but
additionally
pro-
16

---

### Page 17

Model
Access
Prompt modes
Default decoding
Execution
Gemini 3.5 Flash
Proprietary API
Open, constrained
temperature 0; top-p 1; max 1024 tokens
Remote API
ChatGPT 5.5
Proprietary API
Open, constrained
JSON schema; max 1200 tokens
Remote API
Gemini 3.1 Flash-Lite
Proprietary API
Open, constrained
temperature 0; top-p 1; max 256 tokens
Remote API
Qwen3-VL-8B-Instruct
Open-weight
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
Qwen2.5-VL-7B-Instruct
Open-weight
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
Qwen2.5-VL-3B-Instruct
Open-weight
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
InternVL3.5-8B
Open-weight
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
InternVL3.5-4B
Open-weight
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
Gemma-3-4B-IT
Open-weight
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
Llama-3.1-8B-Instruct
Text-only control
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
Llama-3.2-3B-Instruct
Text-only control
Open, constrained
deterministic; max 256 tokens
Local A800 GPUs
Table 9:
Model and inference configuration summary.
The evaluated model list and decoding defaults match
configs/models.yaml. The two Llama models are text-only controls and do not receive manuscript images.
vides category-specific output rules and allowed an-
swer vocabularies.
For Gemini, each question is an-
swered as one JSON object with a single answer
key. The notebook-derived prompt template is released
in prompts/gemini_constrained_answer.txt;
the concrete prompt appends the appropriate allowed-answer
block for the question category.
For the OpenAI/ChatGPT constrained run, one manuscript
image is sent with all questions for that image. The OpenAI
runner used:
Answer the questions about the palm-leaf
manuscript image.
Return JSON only with this shape:
{"answers":[{"question_id":"...",
"answer":"..."}]}.
Keep answers short and direct.
Use the image
and question text.
If uncertain, make the best visual estimate.
Questions:
{questions_json}
The OpenAI API run additionally requested a JSON
schema
requiring
an
answers
array,
where
each
item contains string-valued question_id and answer
fields.
The exact template and schema are released in
prompts/constrained_answer.txt.
B.6
Category-Specific Output Rules
The constrained-answer instructions were adapted to the
corresponding answer type:
• Single-label questions: return one canonical label.
• Multi-label questions: return all applicable labels as a
comma-separated unordered set.
• Binary questions: return only yes or no.
• Visible-line-count questions: return one integer without
additional text.
The image and question remain identical between open-
answer and constrained-answer evaluation. Only the answer
instruction and available vocabulary differ. The term Closed
is used only as a compact label in selected figures.
B.7
Prediction Record Format
Each model output was stored together with its model identi-
fier, prompt condition, raw response, normalized response,
reference answer, and metric values.
{
"sample_id": "Balinese_0002__1",
"model_name": "Qwen3-VL-8B-Instruct",
"prompt_condition": "constrained",
"raw_prediction": "Balinese",
"normalized_prediction": "balinese",
"ground_truth": "Balinese",
"exact_match": 1,
"precision": 1.0,
"recall": 1.0,
"f1": 1.0,
"jaccard": 1.0
}
API failures, empty outputs, refusals, and unparseable
responses were logged rather than silently removed.
C
Answer Normalization and Evalua-
tion Metrics
Consistent with document VQA and OCR-oriented bench-
marks [8, 24, 27, 55], predictions are normalized before
exact-match and partial-credit evaluation.
C.1
Normalization Procedure
Predictions and references were normalized before scoring.
The procedure includes:
• conversion to lowercase;
• removal of leading and trailing whitespace;
• repeated-whitespace normalization;
• punctuation cleanup where punctuation is not semantically
relevant;
• canonicalization of script and collection names;
• standardization of binary labels;
• numerical parsing for visible-line-count questions;
• conversion of multi-label responses into unordered canon-
ical sets;
17

---

### Page 18

• removal of repeated labels;
• rejection of invalid or unparseable outputs.
Normalization does not add labels or change the seman-
tic content of an answer. Predictions outside the allowed
vocabulary in the constrained-answer setting are treated as
incorrect unless they map unambiguously to a documented
canonical alias.
C.2
Exact-Match Accuracy
Exact-match accuracy is defined as:
EM = 1
N
N
X
i=1
⊮[norm(ˆai) = norm(ai)] .
(2)
where ˆai is the predicted answer, ai is the reference an-
swer, and norm(·) denotes answer normalization.
For multi-label questions, exact match requires equality
between the complete predicted and reference sets.
C.3
Partial-Credit Metrics
For a predicted label set P and reference set G, precision,
recall, F1, and Jaccard similarity are defined as:
Precision = |P ∩G|
|P|
,
Recall = |P ∩G|
|G|
.
(3)
F1 = 2 · Precision · Recall
Precision + Recall .
(4)
and
Jaccard = |P ∩G|
|P ∪G|.
(5)
The released scoring code explicitly defines the behavior
for empty predicted or reference sets.
C.4
Line-Count Metrics
Count-exact accuracy requires the predicted integer to equal
the reference count. Within-one accuracy is defined as:
W1 = 1
Nc
Nc
X
i=1
⊮[|ˆci −ci| ≤1] .
(6)
where Nc is the number of visible-line-count questions,
ˆci is the predicted count, and ci is the reference count.
D
Human Baseline Protocol
D.1
Balanced Subset Construction
Human evaluation was conducted on a balanced subset of
256 test questions. The subset contains four questions from
each collection–category combination:
8 collection groups×8 question categories×4 questions = 256.
(7)
This design gives equal representation to all collection
groups and question categories and avoids overrepresenting
larger collections or easier question types. The stratified
design follows the fine-grained evaluation principles used in
recent multimodal benchmarks [20, 32].
D.2
Participants and Assignment
Eight domain-experienced participants completed the evalu-
ation. Participants had experience in palm-leaf manuscripts,
historical document analysis, or the represented manuscript
traditions.
Each question received three independent responses. Par-
ticipants did not evaluate examples for which they produced
the final reference annotation. Anonymous participant iden-
tifiers were used in the stored response files.
D.3
Evaluation Instructions
Participants received the manuscript image, question, and the
same constrained-answer vocabulary supplied to the evalu-
ated models. They were instructed to use only visible image
evidence and not to rely on external historical or linguistic
knowledge.
Single-label questions required one canonical answer. Bi-
nary questions required yes or no. Numerical questions
required one integer. Multi-label questions permitted all
applicable canonical labels.
D.4
Human-Score Aggregation
Three responses were collected for each of the 256 questions,
producing 768 individual response-level predictions. Human
EM and F1 were calculated by scoring each response inde-
pendently against the reference and averaging across all 768
responses. Majority voting was not used.
The balanced subset contains 32 visible-line-count ques-
tions. Human W1 was therefore computed over:
32 questions×3 responses = 96 line-count responses. (8)
Model EM and F1 were computed once over the 256-
question subset, while model W1 was computed once over
the corresponding 32 visible-line-count questions.
18

---

### Page 19

Raw output
Normalized output
Rule
BALINESE.
balinese
Case and punctuation normalization
yes, it is visible
yes
Binary-answer canonicalization
twelve
12
Documented numerical mapping
label_b, label_a
{label_a,label_b}
Unordered multi-label set
label_a, label_a
{label_a}
Duplicate-label removal
Table 10: Illustrative normalization examples. The released annotation/normalization_rules.yaml and
eval/normalize.py define the exact normalization behavior used for scoring.
Evaluator
Questions
Responses
EM
F1
W1
Human participants
256
768
87.50
92.40
96.88
Gemini 3.5 Flash
256
256
58.59
67.07
93.75
ChatGPT 5.5
256
256
59.77
69.89
90.63
Table 11: Human and model performance on the bal-
anced comparison subset. Human EM and F1 are averaged
over 768 individual responses, while human W1 is computed
over 96 responses to the 32 visible-line-count questions.
Model EM and F1 are evaluated over 256 questions, and
model W1 is evaluated over the corresponding 32 visible-
line-count questions. Values are percentages.
D.5
Response Agreement
Response consistency was measured using mean pairwise
exact agreement after applying the same normalization rules
used for model evaluation.
Let yi,r denote the normalized response from participant
r for question i. With three responses per question, the
pairwise agreement score is:
Ai = 1
3
X
(r,s)∈{(1,2),(1,3),(2,3)}
⊮[norm(yi,r) = norm(yi,s)] .
(9)
Category-level agreement is obtained by averaging Ai
over questions within each category. Overall agreement is
computed as the macro-average across the eight categories.
This formulation is appropriate because PalmLeaf-VQA con-
tains heterogeneous categorical, binary, numerical, and multi-
label answer spaces.
D.6
Human Baseline Results
Human participants achieve 87.50% EM, 92.40% F1, and
96.88% W1, with a mean pairwise exact agreement of 86.0%.
The corresponding human–model EM gaps are 28.91 per-
centage points for Gemini 3.5 Flash and 27.73 percentage
points for ChatGPT 5.5.
D.7
Human Evaluation Release
The public release will contain, where permitted:
• identifiers for the 256 sampled questions;
• anonymous participant identifiers;
• raw and normalized responses;
• per-response EM, F1, and W1 values;
• category-level agreement statistics;
• participant assignment information;
• human-evaluation instructions.
No participant names or personally identifying informa-
tion will be released.
E
Extended Experimental Results
The main paper reports the principal benchmark results. The
supplementary material provides complementary analyses
without repeating the same summary tables.
E.1
Complete Category-Level Results
The supplementary results report all evaluated models across
the eight question categories under both prompting condi-
tions. These tables include exact-match accuracy and the
corresponding task-specific complementary metrics where
applicable.
The machine-readable complete by-category tables are re-
leased in results/per_category_metrics.csv.
E.2
Complete Collection-Level Results
The main paper reports constrained-answer collection-level
accuracy. The supplement additionally reports open-answer
collection-level results and, where informative, F1 or Jaccard
similarity for each collection group.
The machine-readable collection-level tables are released
in results/per_category_metrics.csv.
19

---

### Page 20

E.3
Answer-Cardinality Analysis
Results are reported separately for single-answer and multi-
answer questions. Multi-answer questions include exact
match, precision, recall, F1, and Jaccard similarity because
a model may recover only a subset of the required labels.
E.4
Line-Count Error Analysis
The supplement reports count-exact accuracy, W1, and the
distribution of absolute counting errors. A histogram of
|ˆc −c| distinguishes near-miss predictions from substantial
layout failures.
E.5
Additional Ablations
Where supported by completed experiments, the following
ablations are included:
• open-answer versus constrained-answer prompting;
• format instructions without a vocabulary versus instruc-
tions with a vocabulary;
• scoring before and after answer normalization;
• alternative image-resolution settings for selected open-
weight models;
• image-conditioned models versus text-only controls.
The completed open-versus-constrained and text-only-
control comparisons are reported in the machine-readable
result tables.
F
Extended Error Analysis
This section combines aggregate and qualitative analyses
of model failures, following the diagnostic evaluation style
of recent document and multimodal benchmarks [8, 52, 55].
The aggregate analysis identifies the categories in which in-
correct predictions occur most frequently, while the qualita-
tive analysis illustrates how prompt format, visual ambiguity,
localized evidence, and answer cardinality affect individual
predictions.
F.1
Aggregate Error Distribution
Figure 5 summarizes incorrect predictions across the eight
PalmLeaf-VQA question categories. Because each evaluated
model receives the same number of questions from each cat-
egory, category-level failure counts are directly comparable
within a fixed set of models and prompting conditions.
The aggregate figure is generated directly from the final
raw prediction files, and its caption states the scope of the
included model–prompt runs, prediction rows, and exact-
match failures.
Figure 5: Aggregate distribution of incorrect predictions
across PalmLeaf-VQA question categories. The chart
pools 30,897 incorrect row-level predictions from 20 avail-
able model–prompt runs. Counts and percentages indicate
each category’s contribution to the total number of exact-
match failures. Summary-only runs without row-level pre-
diction files are excluded. Visible-line-count failures are
determined using exact-count correctness rather than W1.
The released row-level error distribution is computed
over the available prediction-level CSV files. It includes
20 model–prompt runs, 44,480 prediction rows, and 30,897
exact-match errors.
The error distribution indicates whether failures are con-
centrated in categories requiring localized feature recog-
nition, precise structural counting, or fine-grained collec-
tion discrimination. Other physical features frequently re-
quire models to recover several low-contrast attributes, while
visible-line-count questions are sensitive to faint, fragmented,
overlapping, or partially occluded lines.
F.2
Qualitative Comparison of Prompting
Conditions
Figure 6 shows representative correct and incorrect predic-
tions from the representative sample subset. Each card con-
tains a manuscript image, question, ground-truth answer,
model prediction, and exact-match status.
The examples show that constrained-answer prompting re-
duces lexical variation and output-space drift. Open-answer
responses may use broad or non-canonical descriptions such
as “palm-leaf manuscript,” “aged,” or “unknown” instead
of the required benchmark labels. Constrained prompting
improves answer consistency but does not remove visual-
reasoning errors.
The examples illustrate four recurring patterns. First, mod-
els confuse visually similar or underrepresented manuscript
traditions. Second, localized attributes such as cracks, stains,
faded regions, marginal marks, and broken edges are often
missed. Third, models may recover the approximate page
structure while predicting an incorrect line count. Fourth,
20

![Page 20 Figure](images/pdf_p20_img13.jpeg)

---

### Page 21

Figure 6: Qualitative comparison of open-answer and constrained-answer predictions. Each card includes the manuscript
image, question category, question, reference answer, model prediction, and exact-match status. Green denotes reference-
consistent outputs, whereas red denotes incorrect, incomplete, unsupported, or non-canonical responses. The examples
illustrate correct canonical predictions, line-count errors, localized physical-feature failures, and open-answer output drift.
multi-label responses may omit part of the reference set or
add unsupported attributes.
In the visualization, green text denotes reference-
consistent predictions. Red text denotes incorrect, incom-
plete, unsupported, or non-canonical outputs.
F.3
Summary of Failure Patterns
The combined quantitative and qualitative analyses identify
four dominant failure modes:
• Rare-script and collection confusion: models map unfa-
miliar manuscript traditions to more common or visually
similar groups.
• Localized physical-feature failure: small cracks, stains,
scratches, faded regions, and marginal details are over-
looked.
• Layout and counting ambiguity: models recover approx-
imate structure but fail to determine the exact number of
visible lines.
• Answer incompleteness and output drift: open-answer
and multi-label responses omit required attributes, intro-
duce unsupported labels, or use non-canonical wording.
These findings show that progress on PalmLeaf-VQA
requires more than stronger OCR. Effective models must
combine rare-script representation, localized visual attention,
preservation-aware reasoning, precise structural counting,
and controlled multi-label generation.
G
Licensing, Ethics, and Release
G.1
Intended and Unsupported Uses
PalmLeaf-VQA is intended for research on multimodal doc-
ument understanding, historical manuscript analysis, visual
question answering, rare-script representation, preservation-
aware reasoning, and benchmark evaluation.
The benchmark is not intended for historical authentica-
tion, ownership decisions, automated conservation interven-
tion, cultural attribution without expert review, or complete
transcription and translation.
G.2
Cultural-Heritage Considerations
Palm-leaf manuscripts may contain culturally, historically,
or religiously significant material. Benchmark predictions
should not replace manuscript experts, conservators, source
institutions, or relevant communities. Users should respect
the access conditions and cultural context of the original
collections.
G.3
Planned Release Components
Upon publication of the paper,
we plan to release
the PalmLeaf-VQA dataset and associated resources,
subject
to
source-specific
redistribution
permissions.
The release will include benchmark results, evaluation
code, prompts, and documentation through the public
GitHub repository https://github.com/back-kh/
PalmLeaf-VQA and Hugging Face.
21

![Page 21 Figure](images/pdf_p21_img14.jpeg)
