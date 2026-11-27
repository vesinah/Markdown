# Typhoon OCR V2: Technical Report

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** SCB 10X (Typhoon Team) | arXiv:2611.27494 (พ.ย. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2611.27494](https://arxiv.org/abs/2611.27494)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [05_typhoon_ocr2_2611.27494.pdf](05_typhoon_ocr2_2611.27494.pdf)
> - **หมายเหตุการดึงข้อมูล:** หน้า arXiv HTML มีการตัดช่วงกลางตารางที่ 3 จึงดึงเนื้อหาและภาพจากไฟล์ PDF ฉบับเต็มมาผนวกต่อท้ายครบทุกหน้า (รวมภาคผนวก)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - VLM ขนาดเล็ก `2B` และ `0.8B` (ตระกูล Qwen3.5) เทรน 2 ขั้นคือ SFT บน `420,327` ตัวอย่าง (ไทย 34.9%) + **GRPO** กำจัดอาการวนลูปข้อความ
>   - สูตรรางวัล GRPO ให้ `r=0` ทันทีเมื่อคำตอบชน Max Tokens และลดคะแนนตามจำนวนโครงสร้างที่ผิด (BBox/Table/Repeat)
>   - รุ่น 2B ได้ `MDPBench` 79.8 (ไทย 81.3), `OmniDocBench v1.6` 90.97 และลดหน้าวนลูปจาก `3.2% → 0.7%` พร้อมเร่งความเร็ว 1.9–2.6× ด้วย EAGLE-3

---
1]Typhoon, SCB DataX
2]AI Singapore
\checkdata[Project Resources]

|  |  |  |
| --- | --- | --- |
|  | Model weights | [2B](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b)  [0.8B](https://huggingface.co/typhoon-ai/typhoon-ocr2-0.8b) |
|  | GGUF | [2B](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b-GGUF)  [0.8B](https://huggingface.co/typhoon-ai/typhoon-ocr2-0.8b-GGUF) |
|  | MLX (8-bit) | [2B](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b-MLX-8bit)  [0.8B](https://huggingface.co/typhoon-ai/typhoon-ocr2-0.8b-MLX-8bit) |
|  | Ollama | [2B](https://ollama.com/SuraponOCR/typhoon-ocr2-2b)  [0.8B](https://ollama.com/SuraponOCR/typhoon-ocr2-0.8b) |
|  | Python package | [GitHub](https://github.com/srn-source/typhoon-ocr2)  pip install typhoon-ocr2 |
|  | Evaluation code | [GitHub](https://github.com/srn-source/evaluation_thai_ocr) |
|  | Demo and API | [OCR playground](https://playground.opentyphoon.ai/ocr)  [API documentation](https://docs.opentyphoon.ai) |
|  | Project website | [opentyphoon.ai](https://opentyphoon.ai) |

# Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR

Surapon Nonesung
  
Natapong Nitarach
  
Sittipong Sripaisarnmongkol
  
Kunat Pipatanakul
  
Warit Sirichotedumrong
Affiliation: [
Affiliation: [

###### Abstract

Typhoon OCR 1.5 focused on reading Thai documents. However, in real-world workflows, users often need to extract specific information or preserve the structure of an entire page for further processing. Typhoon OCR 2 handles both tasks in a single model, with prompt-driven extraction and structured full-page parsing. Full-page parsing covers Thai, English, and Chinese. We release compact 2B and 0.8B models adapted from open document parsers through supervised fine-tuning on curated Thai and public multilingual data, followed by Group Relative Policy Optimization (GRPO) with task rewards and a rule penalizing unfinished responses. Among evaluated open models, Typhoon OCR 2 2B scores highest on Thai MDPBench (80.7 versus 68.9 for Typhoon OCR 1.5) and on ThaiOCRBench (59.91 versus 40.45), which covers recognition, extraction, and document understanding. The 2B model remains close to its base on English olmOCR-bench (84.7 versus 84.4) and on OmniDocBench, which evaluates English and Chinese together (90.97 versus 91.03). On MDPBench, GRPO reduces the mean share of pages with repetition loops for the 2B model from 3.2% to 0.7%, with a smaller and statistically uncertain score gain for the 0.8B model. We release the model weights, Python package, and evaluation suite.

## 1 Introduction

Typhoon OCR 1.5 (nonesung2026typhoonocropenvisionlanguage) was developed to transcribe Thai documents. A transcript makes the text available, but document workflows often need either a specific piece of information or a structured representation of the whole page. For example, extracting a value from a document can involve running OCR first and then passing the text to a language model to find the value. With Typhoon OCR 2, the user can ask for that value directly from the page image in a single step.

We introduce Typhoon OCR 2, a family of compact open-weight models. At either model size, a single model handles targeted extraction and full-page parsing, with the prompt selecting the task. An extraction prompt asks for specific information, such as values in a chart or fields in a form. For full-page parsing, the model returns ordered layout elements with text, categories, and bounding boxes. [Figure 1](#S1.F1 "In 1 Introduction ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR") illustrates both outputs on Thai documents.
Thai document understanding remains our focus, and multilingual page parsing supports workflows that also encounter English and Chinese documents. This follows the multilingual approach of other Typhoon work (pipatanakul2024typhoon2familyopen; sirichotedumrong2026typhoonasrrealtimefastconformertransducer).

We adapt specialized open parsers (huang2026infinityparser2technicalreport; lu2026ovisocr2) with curated Thai data alongside public multilingual data covering English and Chinese, then apply Group Relative Policy Optimization (GRPO) to improve sequence-level performance and reduce failures such as repetition and premature stopping. We evaluate targeted document tasks in Thai and full-page parsing across Thai, English, and Chinese. We also share what we’ve learned from the development process.

![Refer to caption](images/fig_01.jpg)

Requested output. A dictionary with the chart titles, type, source, and plotted data.

Model response.

"chart\_type": "Line chart"
  
"years": ["2550", "2552", "2554",
  
"2556", "2558", "2560"]
  
"Gini Coefficient":
  
["0.499", "0.49", "0.484",
  
"0.465", "0.445", "0.453"]

![Refer to caption](images/fig_02.jpg)

![Refer to caption](images/fig_03.jpg)

Figure 1: One model for targeted extraction and full-page parsing. The top panel shows selected fields returned for a ThaiOCRBench chart prompt. The bottom panel shows an MDPBench page image and the same image with predicted boxes coloured by category and numbered in reading order.

## 2 Typhoon OCR 2

### 2.1 Tasks, output formats, and base models

The input prompt selects the task for either model. Full-page layout parsing returns a JSON array of elements in reading order. Each element includes a normalized bounding box, a semantic category, and transcribed content. Tables are represented as HTML, formulas as LaTeX, and running text as Markdown. The layout metadata tells an application what each piece of content is, where it appeared on the page, and how it fits into the reading order. An application can use that information to index sections for search, highlight the source of an extracted value, or send individual tables to a data-processing workflow.

Task-specific prompts can request full-page Markdown, boxes without text, text from a specified region, an isolated table or formula, chart data, a document label, an answer to a question about the document, or named fields. The prompt specifies the expected output for the task, such as HTML for a table or a dictionary of chart values. See  for the page-parsing prompt and output conventions.

We initialize from specialized open document parsers to build on their multilingual document parsing capabilities. The larger model starts from Infinity-Parser2-Flash (huang2026infinityparser2technicalreport), which uses the same layout JSON format, and the compact model starts from OvisOCR2 (lu2026ovisocr2). Both are adapted with supervised fine-tuning and GRPO ([Sections 2.4](#S2.SS4 "2.4 Supervised fine-tuning ‣ 2 Typhoon OCR 2 ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR") and [2.5](#S2.SS5 "2.5 GRPO ‣ 2 Typhoon OCR 2 ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR")).

### 2.2 Training data

We combine rule-filtered Typhoon OCR 1.5 data with newly labeled in-house Thai examples. Public multitask document data, visual question answering data, and text-only instructions supply additional supervision, with the public sources primarily covering English and Chinese. The mixture includes full-page transcription and layout parsing as well as examples that pair task-specific prompts with targeted outputs. [Table 1](#S2.T1 "In 2.2 Training data ‣ 2 Typhoon OCR 2 ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR") summarizes the source mixture before filtering.  breaks it down by task and document type.

Table 1: Thai-focused and public multilingual supervision for supervised fine-tuning (SFT). Filtered Typhoon OCR 1.5 data and newly labelled Thai-focused examples are combined with public document and instruction data, mainly in English and Chinese. Counts refer to training examples before sequence-length filtering.

| Source | Examples | Proportion |
| --- | --- | --- |
| Thai-focused | 146,647 | 34.9% |
| Typhoon OCR 1.5 data, rule-filtered (nonesung2026typhoonocropenvisionlanguage) | 99,616 | 23.7% |
| In-house Thai dataset, newly labelled | 47,031 | 11.2% |
| Public, mainly English and Chinese | 273,680 | 65.1% |
| Multi-task document data | 237,000 | 56.4% |
| Visual question answering and text-only instructions | 36,680 | 8.7% |
| Total | 420,327 | 100% |

### 2.3 Thai label construction

Because public Thai corpora rarely include fine-grained layout and reading-order annotations, we built a multi-stage curation pipeline combining automated labeling, rule and LLM checks, and targeted manual review ([Figure 2](#S2.F2 "In Data integrity and contamination check. ‣ 2.3 Thai label construction ‣ 2 Typhoon OCR 2 ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR")).

#### Filtering Typhoon OCR 1.5 data.

The original Typhoon OCR 1.5 training corpus (nonesung2026typhoonocropenvisionlanguage) contained corrupted files and label noise. We applied deterministic rule checks—verifying syntax, token repetition, LaTeX and table formatting, bounding boxes, and duplicates.

#### Constructing new Thai annotations.

The new dataset pairs page images with two kinds of supervision: full-page parsing and prompt-driven extraction and visual question answering. For newly collected Thai document pools (PDFs, web images, newspapers, e-books, and Typhoon OCR 1.5 page samples), we used a multi-stage labeling workflow:

* •

  Automated labeling: Larger vision-language models generate initial annotations: Infinity-Parser2-Pro (huang2026infinityparser2technicalreport) for layout JSON, and other large models for Markdown and key-information extraction.
* •

  Rule checks and LLM verification: Deterministic rules check candidate annotations, and an LLM judge assigns a quality score by comparing each candidate layout annotation with its page image. Failed samples go back for revision and final correction.
* •

  Targeted bounding-box review: Because automated checks often miss coordinate inaccuracies, human annotators audit pages with low text-mask coverage and correct inaccurate bounding boxes.

#### Data integrity and contamination check.

Prior to mixing, all sources passed an automated filter for personally identifiable information (PII) using regular expressions, keyword matching, and an LLM judge. We use image hashes to check for exact file overlap with selected benchmarks ().

Thai-focused sources

Public sources (English, Chinese)

Typhoon OCR 1.5 training data
Markdown and VQA; 155,403 examples

Deterministic rule checks
syntax, repetition, LaTeX, tables, boxes, duplicates

Examples that pass
99,616 examples

Thai page pools
PDFs, web images, newspapers, e-books, Typhoon OCR 1.5 page samples

Automatic labelling by larger models
Infinity-Parser2-Pro (layout JSON); other models (Markdown, KIE)

Rule checks and LLM judge
7,933 layout pages judged; 854 discarded

Manual bounding-box review
low text-mask coverage first; 4,562 pages audited, 1,961 corrected

Added: derived tasks, synthetic Thai pages, blank pages
47,031 examples

Multi-task document data
237,000 examples

VQA and text-only instructions
36,680 examples

PII filter on every source: regular expressions, keyword matching, LLM judge

SFT mixture
420,327 examples

Image-hash check against MDPBench, SEA-DocBench, ThaiOCRBench: no exact match

GRPO prompts
12,993: 2,993 Thai pages (annotation score $\geq$ 90), 10,000 public examples unused in SFT
reviseTyphoon OCR 1.5 dataIn-house Thai datasetPublic datasets

Figure 2: Training data curation for SFT and GRPO. Legacy Thai data pass deterministic checks. New Thai labels are generated by larger models, verified against the page image, and revised when needed. Annotators prioritize boxes with low text-mask coverage. The supervised mixture combines these sources with public data after privacy screening. Dashed arrows show the separate reinforcement learning (GRPO) prompt set, drawn from accepted Thai pages and public examples held out from SFT.

### 2.4 Supervised fine-tuning

We adapt all parameters of each base parser with next-token cross-entropy on the curated task mixture. This lets the vision encoder and language model jointly adapt to Thai text, layout coordinates, and task-specific output formats. We use a long context window and dynamic image resolution for dense pages with long tables or formulas. Random rotation, downscaling, and photometric adjustments simulate variations in captured documents. Bounding boxes undergo the same geometric transformations as the images. Full training hyperparameters and implementation details are provided in .

### 2.5 GRPO

SFT teaches the model to write a reference answer one token at a time. For document parsing, however, success also depends on the response as a whole: it should cover the page, preserve the requested structure, and finish without repetition loops. Since the SFT objective optimizes next-token predictions along the reference sequence, it does not directly score whether the model’s own response completes the task (ranzato2016sequenceleveltrainingrecurrent). To address this limitation, we apply GRPO (shao2024deepseekmathpushinglimitsmathematical) to post-train the model with sequence-level rewards that directly optimize for task accuracy, output structure, and task completion.

#### Completion reward.

For a sampled completion $\hat{y}$ and reference $y$, the task metric $m\_{\text{task}}$ measures how well the completion satisfies the request. Each of the 12 tasks in the GRPO prompt set has its own metric (). For full-page layout JSON, it combines category-wise box overlap with text similarity in reading order; tables use TEDS (zhong2020imagebasedtablerecognitiondata), formulas and Markdown use edit similarity, chart extraction uses value-matching F1, and question answering uses ANLS. Comparing against the full reference also penalizes missing content when a response ends early. The structure term counts triggered rule families, $k(\hat{y})$, such as invalid boxes, malformed tables, and heavy repetition (). A completion that reaches the token cap without an end-of-sequence token (EOS) receives zero reward, even if it transcribed part of the page correctly:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ r=\begin{cases}0&\text{if $\hat{y}$ reaches the token cap without EOS,}\\ m\_{\text{task}}(\hat{y},y)\cdot\max\!\left(0.6,\;1-0.1\,k(\hat{y})\right)&\text{otherwise,}\end{cases} $$ |  | (1) |

Reaching the cap can flag a loop, but a long valid response can also reach it and a repeating response can stop on its own. We therefore detect repetition from the generated text at evaluation time ([Section 3.1](#S3.SS1 "3.1 Evaluation setup ‣ 3 Experiments and results ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR")).

#### Rollouts and optimization.

We sample completions for curated Thai full-page prompts and public prompts held out from SFT. The Thai prompts use layout annotations accepted by the LLM judge during data curation ([Section 2.3](#S2.SS3 "2.3 Thai label construction ‣ 2 Typhoon OCR 2 ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR")) with a quality score of at least 90. These annotations serve as references for scoring the model’s responses. Sampling needs to expose the policy to failures that the reward can penalize. We use a rollout pilot to guide this choice () and update LoRA adapters (hu2021loralowrankadaptationlarge) with a KL penalty against the SFT policy.  lists the task metrics and structural rules, and  the training settings.

## 3 Experiments and results

### 3.1 Evaluation setup

#### Benchmarks and task formats.

We evaluate across five public benchmarks covering full-page parsing, multilingual transcription, and multi-task document understanding ([Table 2](#S3.T2 "In Benchmarks and task formats. ‣ 3.1 Evaluation setup ‣ 3 Experiments and results ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR")). All models decode greedily up to 16,384 new tokens. On the four parsing benchmarks, Typhoon OCR 2 and Infinity-Parser2-Flash take images up to 16.7 MP using the full-page layout JSON prompt, and their JSON is converted to Markdown via Infinity-Parser2’s converter. Other baselines run with their author-recommended prompts and post-processing. Our current setup uses vLLM 0.33.0 (kwon2023efficientmemorymanagementlarge) as we observed incorrect outputs from Infinity-Parser2 and Typhoon OCR 2 under vLLM 0.27.0.

Table 2: Benchmarks for full-page parsing and targeted document tasks. The page benchmarks cover photographed and digital documents in Thai, English, and Chinese. ThaiOCRBench tests responses to task-specific prompts. Each benchmark uses its official scoring protocol, with arrows marking the preferred direction.

| Benchmark | Languages | Scale | Document Type | Primary Metric |
| --- | --- | --- | --- | --- |
| MDPBench (li2026mdpbenchbenchmarkmultilingualdocument) | EN, TH | 320 pages (160 EN, 160 TH) | Mostly photographed captures | Parsing score (0–100) $\uparrow$ |
| olmOCR-bench (poznanski2025olmocrunlockingtrillionstokens) | EN | 1,403 pages (7,018 tests) | English PDF pages | Test pass rate (%) $\uparrow$ |
| ThaiOCRBench (nonesung2025thaiocrbenchtaskdiversebenchmarkvisionlanguage) | TH | 2,808 queries (13 tasks) | Multi-task document QA | Mean score over 13 tasks $\uparrow$ |
| SEA-DocBench (yue2026seavisionmultilingualbenchmarkcomprehensive) | EN, TH | 3,091 pages (1,585 EN, 1,506 TH) | Multilingual pages | Edit distance (NED) $\downarrow$ |
| OmniDocBench v1.6 (ouyang2025omnidocbenchbenchmarkingdiversepdf) | EN, ZH | 1,651 pages | Complex PDF layouts | Mean of text, table, and formula scores $\uparrow$ |

#### Repetition detection.

Truncation during training is only a proxy for loops ([Section 2.5](#S2.SS5 "2.5 GRPO ‣ 2 Typhoon OCR 2 ‣ Typhoon OCR 2: From Thai Document Transcription to Multilingual, Multi-Task OCR")), so on the benchmarks we detect loops from the output text. A page is identified as looping when its output meets any of the following:

* •

  One line makes up more than half of at least 30 non-empty lines.
* •

  A phrase of 6–80 characters repeats 15 or more times in a row.
* •

  An output longer than 3,000 bytes compresses with zlib to less than 8% of its size.

### 3.2 Thai document understanding and targeted extraction

ThaiOCRBench asks models to respond to task-specific prompts and averages scores across recognition, parsing, and understanding tasks. Typhoon OCR 2 2B has the highest aggregate score among the evaluated open models, improving from 40.45 for Typhoon OCR 1.5 to 59.91. Our compact model scores 36.43.

Table 3: ThaiOCRBench measures broader Thai document understanding. The score averages recognition, parsing, and targeted document tasks, so Typhoon OCR 2 2B’s improvement over Typhoon OCR 1.5 reflects performance across the suite. Scores come from single runs. A dash marks a model without the free-form answering capability needed by the benchmark.

|  |  |
| --- | --- |
| Model | ThaiOCRBench average $\uparrow$ |

---

## Full Official PDF Text & Additional Figures (Extracted via PyMuPDF)

### Page 1

Typhoon OCR 2: From Thai Document Transcription to
Multilingual, Multi-Task OCR
Surapon Nonesung1, Natapong Nitarach1, Sittipong Sripaisarnmongkol1, Kunat Pipatanakul2
Warit Sirichotedumrong1
1Typhoon, SCB DataX, 2AI Singapore
Abstract
Typhoon OCR 1.5 focused on reading Thai documents. However, in real-world workflows, users
often need to extract specific information or preserve the structure of an entire page for further
processing. Typhoon OCR 2 handles both tasks in a single model, with prompt-driven extraction
and structured full-page parsing. Full-page parsing covers Thai, English, and Chinese. We release
compact 2B and 0.8B models adapted from open document parsers through supervised fine-tuning
on curated Thai and public multilingual data, followed by Group Relative Policy Optimization
(GRPO) with task rewards and a rule penalizing unfinished responses.
Among evaluated open
models, Typhoon OCR 2 2B scores highest on Thai MDPBench (80.7 versus 68.9 for Typhoon
OCR 1.5) and on ThaiOCRBench (59.91 versus 40.45), which covers recognition, extraction, and
document understanding. The 2B model remains close to its base on English olmOCR-bench (84.7
versus 84.4) and on OmniDocBench, which evaluates English and Chinese together (90.97 versus
91.03). On MDPBench, GRPO reduces the mean share of pages with repetition loops for the 2B
model from 3.2% to 0.7%, with a smaller and statistically uncertain score gain for the 0.8B model.
We release the model weights, Python package, and evaluation suite.
Project Resources:
Model weights
2B
0.8B
GGUF
2B
0.8B
MLX (8-bit)
2B
0.8B
Ollama
2B
0.8B
Python package
GitHub
pip install typhoon-ocr2
Evaluation code
GitHub
Demo and API
OCR playground
API documentation
Project website
opentyphoon.ai
1
Introduction
Typhoon OCR 1.5 (Nonesung et al., 2026) was developed to transcribe Thai documents. A transcript makes
the text available, but document workflows often need either a specific piece of information or a structured
representation of the whole page. For example, extracting a value from a document can involve running OCR
first and then passing the text to a language model to find the value. With Typhoon OCR 2, the user can
ask for that value directly from the page image in a single step.
We introduce Typhoon OCR 2, a family of compact open-weight models. At either model size, a single
model handles targeted extraction and full-page parsing, with the prompt selecting the task. An extraction
1
arXiv:2611.27494v2  [cs.CL]  23 Nov 2026

![Page 1 Figure](images/pdf_p01_img04.png)

---

### Page 2

prompt asks for specific information, such as values in a chart or fields in a form. For full-page parsing,
the model returns ordered layout elements with text, categories, and bounding boxes. Figure 1 illustrates
both outputs on Thai documents. Thai document understanding remains our focus, and multilingual page
parsing supports workflows that also encounter English and Chinese documents. This follows the multilingual
approach of other Typhoon work (Pipatanakul et al., 2024; Sirichotedumrong et al., 2026).
We adapt specialized open parsers (Huang et al., 2026; Lu et al., 2026) with curated Thai data alongside public
multilingual data covering English and Chinese, then apply Group Relative Policy Optimization (GRPO) to
improve sequence-level performance and reduce failures such as repetition and premature stopping.
We
evaluate targeted document tasks in Thai and full-page parsing across Thai, English, and Chinese. We also
share what we’ve learned from the development process.
Requested output. A dictionary with the chart titles, type,
source, and plotted data.
Model response.
"chart_type": "Line chart"
"years": ["2550", "2552", "2554",
"2556", "2558", "2560"]
"Gini Coefficient":
["0.499", "0.49", "0.484",
"0.465", "0.445", "0.453"]
Figure 1 One model for targeted extraction and full-page parsing.
The top panel shows selected fields
returned for a ThaiOCRBench chart prompt. The bottom panel shows an MDPBench page image and the same
image with predicted boxes coloured by category and numbered in reading order.
2
Typhoon OCR 2
2.1
Tasks, output formats, and base models
The input prompt selects the task for either model. Full-page layout parsing returns a JSON array of elements
in reading order. Each element includes a normalized bounding box, a semantic category, and transcribed
content. Tables are represented as HTML, formulas as LaTeX, and running text as Markdown. The layout
metadata tells an application what each piece of content is, where it appeared on the page, and how it fits
into the reading order. An application can use that information to index sections for search, highlight the
source of an extracted value, or send individual tables to a data-processing workflow.
Task-specific prompts can request full-page Markdown, boxes without text, text from a specified region, an
isolated table or formula, chart data, a document label, an answer to a question about the document, or
named fields. The prompt specifies the expected output for the task, such as HTML for a table or a dictionary
of chart values. See Section A for the page-parsing prompt and output conventions.
2

![Page 2 Figure](images/pdf_p02_img05.jpeg)
![Page 2 Figure](images/pdf_p02_img06.jpeg)
![Page 2 Figure](images/pdf_p02_img07.jpeg)

---

### Page 3

We initialize from specialized open document parsers to build on their multilingual document parsing ca-
pabilities. The larger model starts from Infinity-Parser2-Flash (Huang et al., 2026), which uses the same
layout JSON format, and the compact model starts from OvisOCR2 (Lu et al., 2026). Both are adapted
with supervised fine-tuning and GRPO (Sections 2.4 and 2.5).
2.2
Training data
We combine rule-filtered Typhoon OCR 1.5 data with newly labeled in-house Thai examples. Public multitask
document data, visual question answering data, and text-only instructions supply additional supervision, with
the public sources primarily covering English and Chinese. The mixture includes full-page transcription and
layout parsing as well as examples that pair task-specific prompts with targeted outputs. Table 1 summarizes
the source mixture before filtering. Section B breaks it down by task and document type.
Table 1
Thai-focused and public multilingual supervision for supervised fine-tuning (SFT). Filtered
Typhoon OCR 1.5 data and newly labelled Thai-focused examples are combined with public document and instruction
data, mainly in English and Chinese. Counts refer to training examples before sequence-length filtering.
Source
Examples
Proportion
Thai-focused
146,647
34.9%
Typhoon OCR 1.5 data, rule-filtered (Nonesung et al., 2026)
99,616
23.7%
In-house Thai dataset, newly labelled
47,031
11.2%
Public, mainly English and Chinese
273,680
65.1%
Multi-task document data
237,000
56.4%
Visual question answering and text-only instructions
36,680
8.7%
Total
420,327
100%
2.3
Thai label construction
Because public Thai corpora rarely include fine-grained layout and reading-order annotations, we built a
multi-stage curation pipeline combining automated labeling, rule and LLM checks, and targeted manual
review (Figure 2).
Filtering Typhoon OCR 1.5 data.
The original Typhoon OCR 1.5 training corpus (Nonesung et al., 2026)
contained corrupted files and label noise.
We applied deterministic rule checks—verifying syntax, token
repetition, LaTeX and table formatting, bounding boxes, and duplicates.
Constructing new Thai annotations.
The new dataset pairs page images with two kinds of supervision:
full-page parsing and prompt-driven extraction and visual question answering. For newly collected Thai
document pools (PDFs, web images, newspapers, e-books, and Typhoon OCR 1.5 page samples), we used a
multi-stage labeling workflow:
• Automated labeling:
Larger vision-language models generate initial annotations:
Infinity-Parser2-Pro
(Huang et al., 2026) for layout JSON, and other large models for Markdown and key-information ex-
traction.
• Rule checks and LLM verification: Deterministic rules check candidate annotations, and an LLM judge
assigns a quality score by comparing each candidate layout annotation with its page image. Failed samples
go back for revision and final correction.
• Targeted bounding-box review: Because automated checks often miss coordinate inaccuracies, human an-
notators audit pages with low text-mask coverage and correct inaccurate bounding boxes.
Data integrity and contamination check.
Prior to mixing, all sources passed an automated filter for
personally identifiable information (PII) using regular expressions, keyword matching, and an LLM judge.
We use image hashes to check for exact file overlap with selected benchmarks (Section E).
3

---

### Page 4

Thai-focused sources
Public sources (English, Chinese)
Typhoon OCR 1.5 training data
Markdown and VQA;
155,403 examples
Deterministic rule checks
syntax, repetition, LaTeX,
tables, boxes, duplicates
Examples that pass
99,616 examples
Thai page pools
PDFs, web images,
newspapers, e-books, Typhoon
OCR 1.5 page samples
Automatic labelling
by larger models
Infinity-Parser2-Pro (layout JSON);
other models (Markdown, KIE)
Rule checks and LLM judge
7,933 layout pages
judged; 854 discarded
Manual bounding-box review
low text-mask coverage first; 4,562
pages audited, 1,961 corrected
Added: derived tasks, synthetic
Thai pages, blank pages
47,031 examples
Multi-task document data
237,000 examples
VQA and text-only instructions
36,680 examples
PII filter on every source: regular expressions, keyword matching, LLM judge
SFT mixture
420,327 examples
Image-hash check against
MDPBench, SEA-DocBench,
ThaiOCRBench: no exact match
GRPO prompts
12,993: 2,993 Thai pages
(annotation score ≥90), 10,000
public examples unused in SFT
revise
Typhoon OCR 1.5 data
In-house Thai dataset
Public datasets
Figure 2 Training data curation for SFT and GRPO. Legacy Thai data pass deterministic checks. New Thai
labels are generated by larger models, verified against the page image, and revised when needed. Annotators prioritize
boxes with low text-mask coverage. The supervised mixture combines these sources with public data after privacy
screening. Dashed arrows show the separate reinforcement learning (GRPO) prompt set, drawn from accepted Thai
pages and public examples held out from SFT.
2.4
Supervised fine-tuning
We adapt all parameters of each base parser with next-token cross-entropy on the curated task mixture.
This lets the vision encoder and language model jointly adapt to Thai text, layout coordinates, and task-
specific output formats. We use a long context window and dynamic image resolution for dense pages with
long tables or formulas. Random rotation, downscaling, and photometric adjustments simulate variations
in captured documents. Bounding boxes undergo the same geometric transformations as the images. Full
training hyperparameters and implementation details are provided in Section C.
2.5
GRPO
SFT teaches the model to write a reference answer one token at a time. For document parsing, however,
success also depends on the response as a whole: it should cover the page, preserve the requested structure,
4

---

### Page 5

and finish without repetition loops.
Since the SFT objective optimizes next-token predictions along the
reference sequence, it does not directly score whether the model’s own response completes the task (Ranzato
et al., 2016). To address this limitation, we apply GRPO (Shao et al., 2024) to post-train the model with
sequence-level rewards that directly optimize for task accuracy, output structure, and task completion.
Completion reward.
For a sampled completion ˆy and reference y, the task metric mtask measures how
well the completion satisfies the request. Each of the 12 tasks in the GRPO prompt set has its own metric
(Table 7). For full-page layout JSON, it combines category-wise box overlap with text similarity in reading
order; tables use TEDS (Zhong et al., 2020), formulas and Markdown use edit similarity, chart extraction uses
value-matching F1, and question answering uses ANLS. Comparing against the full reference also penalizes
missing content when a response ends early. The structure term counts triggered rule families, k(ˆy), such
as invalid boxes, malformed tables, and heavy repetition (Table 8). A completion that reaches the token
cap without an end-of-sequence token (EOS) receives zero reward, even if it transcribed part of the page
correctly:
r =
{
0
if ˆy reaches the token cap without EOS,
mtask(ˆy, y) · max(0.6, 1 −0.1 k(ˆy))
otherwise,
(1)
Reaching the cap can flag a loop, but a long valid response can also reach it and a repeating response can
stop on its own. We therefore detect repetition from the generated text at evaluation time (Section 3.1).
Rolloutsandoptimization.
We sample completions for curated Thai full-page prompts and public prompts
held out from SFT. The Thai prompts use layout annotations accepted by the LLM judge during data curation
(Section 2.3) with a quality score of at least 90. These annotations serve as references for scoring the model’s
responses. Sampling needs to expose the policy to failures that the reward can penalize. We use a rollout
pilot to guide this choice (Section G) and update LoRA adapters (Hu et al., 2021) with a KL penalty against
the SFT policy. Section D lists the task metrics and structural rules, and Section C the training settings.
3
Experiments and results
3.1
Evaluation setup
Benchmarks and task formats.
We evaluate across five public benchmarks covering full-page parsing,
multilingual transcription, and multi-task document understanding (Table 2). All models decode greedily
up to 16,384 new tokens. On the four parsing benchmarks, Typhoon OCR 2 and Infinity-Parser2-Flash take
images up to 16.7 MP using the full-page layout JSON prompt, and their JSON is converted to Markdown
via Infinity-Parser2’s converter.
Other baselines run with their author-recommended prompts and post-
processing. Our current setup uses vLLM 0.33.0 (Kwon et al., 2023) as we observed incorrect outputs from
Infinity-Parser2 and Typhoon OCR 2 under vLLM 0.27.0.
Table 2
Benchmarks for full-page parsing and targeted document tasks.
The page benchmarks cover
photographed and digital documents in Thai, English, and Chinese. ThaiOCRBench tests responses to task-specific
prompts. Each benchmark uses its oﬀicial scoring protocol, with arrows marking the preferred direction.
Benchmark
Languages
Scale
Document Type
Primary Metric
MDPBench (Li et al., 2026)
EN, TH
320 pages (160 EN, 160 TH)
Mostly photographed captures
Parsing score (0–100) ↑
olmOCR-bench (Poznanski et al., 2025)
EN
1,403 pages (7,018 tests)
English PDF pages
Test pass rate (%) ↑
ThaiOCRBench (Nonesung et al., 2025)
TH
2,808 queries (13 tasks)
Multi-task document QA
Mean score over 13 tasks ↑
SEA-DocBench (Yue et al., 2026)
EN, TH
3,091 pages (1,585 EN, 1,506 TH)
Multilingual pages
Edit distance (NED) ↓
OmniDocBench v1.6 (Ouyang et al., 2025)
EN, ZH
1,651 pages
Complex PDF layouts
Mean of text, table, and formula scores ↑
Repetition detection.
Truncation during training is only a proxy for loops (Section 2.5), so on the bench-
marks we detect loops from the output text. A page is identified as looping when its output meets any of
the following:
5

---

### Page 6

• One line makes up more than half of at least 30 non-empty lines.
• A phrase of 6–80 characters repeats 15 or more times in a row.
• An output longer than 3,000 bytes compresses with zlib to less than 8% of its size.
3.2
Thai document understanding and targeted extraction
ThaiOCRBench asks models to respond to task-specific prompts and averages scores across recognition,
parsing, and understanding tasks. Typhoon OCR 2 2B has the highest aggregate score among the evaluated
open models, improving from 40.45 for Typhoon OCR 1.5 to 59.91. Our compact model scores 36.43.
Table 3 ThaiOCRBench measures broader Thai document understanding. The score averages recognition,
parsing, and targeted document tasks, so Typhoon OCR 2 2B’s improvement over Typhoon OCR 1.5 reflects per-
formance across the suite. Scores come from single runs. A dash marks a model without the free-form answering
capability needed by the benchmark.
Model
ThaiOCRBench average ↑
Open baselines
Chandra-OCR-2 (Paruchuri and Datalab Team, 2026)
26.41
dots.mocr (Zheng et al., 2026)
37.94
PaddleOCR-VL-1.6 (Zhang et al., 2026)
–
Infinity-Parser2-Flash (Huang et al., 2026)
34.98
OvisOCR2 (Lu et al., 2026)
10.22
DeepSeek-OCR-2 (Wei et al., 2026)
10.10
Nemotron 3.5 Parse (NVIDIA, 2026)
–
OpenThai2.0-OCR-Markdown (iApp Technology, 2026)
–
OpenThai2.1-OCR-Markdown1
–
Typhoon OCR
Typhoon OCR 1.5 (2B) (Nonesung et al., 2026)
40.45
Typhoon OCR 2 0.8B
36.43
Typhoon OCR 2 2B
59.91
Typhoon OCR 2 2B leads the evaluated open models on ThaiOCRBench with 59.9. The ThaiOCRBench
paper reports an average of 77.7 for Gemini 2.5 Pro (Nonesung et al., 2025), 17.8 points above our 2B model.
3.3
Full-page parsing
Thaipages.
On Thai MDPBench, the 2B model improves upon Typhoon OCR 1.5 from 68.9 to 80.7, leading
all evaluated open models. The next best scores come from Typhoon OCR 2 0.8B (76.8) and OpenThai2.1-
OCR-Markdown (76.3). Our compact model has the lowest Thai SEA-DocBench error among models scored
on all four components. Across both MDPBench languages, Typhoon OCR 2 2B scores 79.0 on photographed
pages compared to 70.9 for Nemotron 3.5 Parse, while Nemotron leads on digital pages with 86.4 over 81.2
(Table 13).
Multilingual page parsing.
The 2B model improves upon Typhoon OCR 1.5 on both English MDPBench
and olmOCR-bench. On OmniDocBench, its combined score across English and Chinese pages is 90.97, close
to its Infinity-Parser2-Flash base at 91.03. OvisOCR2 and PaddleOCR-VL-1.6 remain stronger on complex
tables and formulas.
Cross-model comparisons use model-specific prompts and post-processing. The paired intervals in Table 10
describe checkpoint changes, so small gaps in the leaderboard should be interpreted cautiously.
6

---

### Page 7

Table 4 Full-page parsing across Thai, English, and Chinese. Typhoon OCR 2 2B leads on Thai MDPBench
while scoring close to its base on English olmOCR-bench and the combined English–Chinese OmniDocBench. TH, EN,
and ZH identify the benchmark languages. SEA-DocBench reports normalized edit distance (NED, lower is better).
MDPBench scores for Typhoon OCR 2 and Infinity-Parser2-Flash average four runs. Other scores come from single
runs. Bold and underlining mark the best and second-best comparable scores.
Model
MDPBench ↑
SEA-DocBench
NED ↓
olmOCR-
bench ↑
OmniDoc
Bench ↑
TH
EN
All
TH
All
EN
EN+ZH
Open baselines
Chandra-OCR-2 (Paruchuri and Datalab Team, 2026)
71.1
77.3
74.2
0.109
0.114
84.4
89.65
dots.mocr (Zheng et al., 2026)
73.6
78.7
76.2
0.114
0.114
85.2
91.09
PaddleOCR-VL-1.6 (Zhang et al., 2026)
68.4
76.5
72.5
0.153
0.132
80.8
95.83
Infinity-Parser2-Flash (Huang et al., 2026)
61.0
74.4
67.8
0.127
0.127
84.4
91.03
OvisOCR2 (Lu et al., 2026)
14.7 79.9
47.7
0.668
0.384
72.3
96.34
DeepSeek-OCR-2 (Wei et al., 2026)
40.7
56.9
48.9
0.144
0.136
78.2
90.05
Nemotron 3.5 Parse (NVIDIA, 2026)
75.9
73.6
74.7 0.075†
0.105†
62.7
80.13
OpenThai2.0-OCR-Markdown (iApp Technology,
2026)
69.7
67.5
68.6
0.326
0.334
51.2
62.02
OpenThai2.1-OCR-Markdown1
76.3
74.2
75.2
0.131
0.127
73.1
79.16
Typhoon OCR
Typhoon OCR 1.5 (2B) (Nonesung et al., 2026)
68.9
63.1
66.0
0.141
0.173
62.0
70.97
Typhoon OCR 2 0.8B
76.8
76.8
76.8 0.100
0.108
81.7
89.37
Typhoon OCR 2 2B
80.7
78.0 79.3
0.106
0.115
84.7
90.97
† The scorer omits the formula score for Nemotron 3.5 Parse because the model writes most formulas inline. When all three
models are scored on the same components (text, tables, and reading order), Thai NED is 0.075 for Nemotron and 0.074 for
both Typhoon OCR 2 2B and dots.mocr.
40
50
60
70
80
MDPBench score (higher is better)
Typhoon OCR 2 2B
78.0
80.7
OpenThai2.1-OCR-Markdown
74.2
76.3
Nemotron 3.5 Parse
73.6
75.9
dots.mocr
73.6
78.7
Chandra-OCR-2
71.1
77.3
OpenThai2.0-OCR-Markdown
67.5
69.7
Typhoon OCR 1.5
63.1
68.9
PaddleOCR-VL-1.6
68.4
76.5
Infinity-Parser2-Flash
61.0
74.4
DeepSeek-OCR-2
40.7
56.9
Typhoon OCR 2 0.8B
76.8 (EN = TH)
English pages
Thai pages
Figure 3 Thai scores lag English scores for most general parsers on MDPBench. Each row compares 160
English pages (circles) with 160 Thai pages (diamonds), mostly photographed documents. Typhoon OCR 2 2B leads
on Thai. The compact model’s markers coincide because its mean scores are equal. Scores for Typhoon OCR 2 and
Infinity-Parser2-Flash average four runs. Other scores come from single runs.
7

---

### Page 8

4
What we learned from training
4.1
We can improve Thai OCR performance while largely preserving multilingual capabilities
Both model sizes improve substantially on Thai while keeping English MDPBench scores close to their
respective base parsers (Table 5). For the 2B model, supervised fine-tuning raises Thai MDPBench by 16.8
points in the paired comparison, with no clear change on English (Table 10). After both training stages,
the 2B model remains close to its base on English olmOCR-bench and on OmniDocBench, which evaluates
English and Chinese pages together (Table 4).
Table 5 Thai adaptation and page reliability change at different training stages. Supervised fine-tuning
(SFT) improves Thai MDPBench and increases repetition. GRPO lowers the loop count for both model sizes. Scores
and looping-page counts refer to the 320-page benchmark. Results average four runs, with loop ranges in parentheses,
except for the single OvisOCR2 run.
Checkpoint
Overall↑
EN↑
TH↑
Digital↑
Photo↑
Text edit↓
Looping
Infinity-Parser2-Flash (2B base)
67.8
74.4
61.0
79.2
64.5
0.227
3.0 (2–5)
Typhoon OCR 2 2B, SFT
77.0
75.9
78.2
81.0
76.2
0.140
10.3 (9–12)
Typhoon OCR 2 2B, GRPO
79.3
78.0
80.7
81.2
79.0
0.109
2.3 (1–3)
OvisOCR2 (0.8B base)
47.7
79.9
14.7
54.3
45.5
0.469
3
Typhoon OCR 2 0.8B, SFT
75.2
74.8
75.7
80.3
73.6
0.149
12.8 (12–14)
Typhoon OCR 2 0.8B, GRPO
76.8
76.8
76.8
82.1
75.0
0.135
8.5 (6–11)
4.2
GRPO reduces repetition and recovers failed pages
GRPO brings 2B repetition below the base parser’s level and recovers pages that stopped prematurely. On
MDPBench, the average loop count rises from 3.0 to 10.3 after SFT, then falls to 2.3 after GRPO. The lower
loop rate on MDPBench suggests that the reliability gains generalize from training prompts to benchmark
pages. Across the Thai and English pages in MDPBench, the overall score improves by 2.3 points after
GRPO. To understand where the improvement comes from, we group pages by whether they failed before
and after GRPO. A page counts as failed if it loops or has normalized text edit distance of at least 0.5.
On average, about 14 pages recover after GRPO. They account for 84% of the reduction in mean text edit
distance (Table 11). The recovered pages include repetition loops and incomplete outputs. For example,
on one photographed Thai textbook page, the SFT checkpoint returned only the page number, while the
GRPO checkpoint transcribed the page (Figure 10). Counting loops alone would miss this failure. The
decomposition measures text recovery, while the overall benchmark score also reflects other components.
4.3
Reward rises and fewer rollouts reach the token cap
During 2B GRPO, the model earns higher rewards and produces fewer capped completions while retaining
similar sampling diversity. Mean task reward rises from 0.78 to 0.82 while the share of sampled completions
reaching the token cap falls from 2.2% to 0.9%. Policy entropy remains broadly stable (Figure 4). Per task
(Table 9), the reward rises most for document question answering (0.71 to 0.87) and general questions (0.59
to 0.68), and full-page layout JSON, which makes up 46% of the rollouts, rises from 0.75 to 0.77. Chart-
to-JSON and layout-box rewards fall slightly. Because each window samples different prompts, these small
changes may reflect sampling variability.
Rollout truncation tracks whether a completion reaches the token cap. Benchmark repetition is measured
from the generated content. The rollout-temperature pilot and alternative configurations are reported in
Section G.
8

---

### Page 9

0
200
400
GRPO step
0.5
0.6
0.7
0.8
0.9
1.0
(b) mean task reward
0
200
400
GRPO step
0
5
10
15
20
25
(c) rollouts hitting 6,144 tokens (%)
0
200
400
GRPO step
0.0
0.2
0.4
0.6
(d) policy entropy
Figure 4 Higher rewards and fewer capped completions during 2B GRPO. Smoothed training logs track
mean task reward, the fraction of sampled completions that reach the 6,144-token cap, and policy entropy, a measure
of how concentrated the next-token distribution is. Entropy stays broadly stable during the run.
5
Limitations and conclusion
5.1
Limitations
Structured output is still uneven across tasks. The 2B model scores 21.0 on key-information extraction and
38.1 on document parsing in ThaiOCRBench, and both model sizes trail the strongest baselines on complex
tables and formulas. The compact model is better suited to full-page parsing than to targeted document
tasks (Tables 3 and 4). Page parsing also depends on image resolution. Reducing the image limit from 16.7
to 4 megapixels lowered the 2B MDPBench score from 79.8 to 78.2.
Whole-page failures persist after GRPO, especially on photographs. On MDPBench, the released 2B model
loops on 1–3 out of 320 pages and the compact model on 6–11 pages(Table 5 and figure 6). The checkpoint
comparisons measure the combined effect of the GRPO recipe on MDPBench.
Because several training
settings differ between model sizes, the smaller gain of the compact model cannot be attributed to size alone.
The effects of individual reward terms and data sources also remain unmeasured.
Most Thai annotations come from larger models, and manual review concentrated on bounding boxes, leaving
room for text and layout errors in the training data. Our overlap check covers byte-identical images in the
checked training and benchmark sets (Section E).
5.2
Conclusion
Typhoon OCR 2 extends Thai-focused OCR to multilingual page parsing and prompt-driven extraction.
Among the evaluated open models, Typhoon OCR 2 2B leads on Thai MDPBench and ThaiOCRBench
while retaining scores close to its base on English olmOCR-bench and on the combined English–Chinese
OmniDocBench. Leading alternatives remain stronger on complex tables and formulas. Key-information
extraction remains diﬀicult on ThaiOCRBench. The compact model offers a smaller option primarily for
full-page parsing.
Checkpoint comparisons show that supervised fine-tuning improves Thai parsing and increases whole-page
repetition. GRPO reduces looping and recovers failed pages on the 2B model, while the 0.8B score gain
is statistically uncertain. The model weights, Python package, and evaluation suite support the use and
evaluation of both models.
Acknowledgments
This research was supported by SCB DataX, Thailand, and the National Research Foundation, Singapore,
under its National Large Language Models Funding Initiative. Any opinions, findings, conclusions, or recom-
9

---

### Page 10

mendations expressed in this material are those of the authors and do not reflect the views of the funding
organizations.
We thank the authors of Infinity-Parser2 and OvisOCR2, whose open models Typhoon OCR 2 builds on, and
the authors of MDPBench, olmOCR-bench, SEA-DocBench, and OmniDocBench, whose public benchmarks
made this evaluation possible. Finally, we are deeply grateful to the members of the Typhoon team, past
and present. Their ideas, their work and shared commitment to Thai language technology made this work
possible, and it belongs to them as much as to its authors.
References
Axolotl maintainers and contributors. Axolotl: Open source llm post-training, 2023. URL https://github.com/
axolotl-ai-cloud/axolotl.
Edward J. Hu, Yelong Shen, Phillip Wallis, Zeyuan Allen-Zhu, Yuanzhi Li, Shean Wang, Lu Wang, and Weizhu Chen.
Lora: Low-rank adaptation of large language models, 2021. URL https://arxiv.org/abs/2106.09685.
Zuming Huang, Jun Huang, Kexuan Ren, Baode Wang, Weizhen Li, Jianming Feng, Yu Wang, Yichen Yao, Shijun
Lin, Yige Tang, Cheng Peng, Weidi Xu, Wei Chu, Yinghui Xu, and Yuan Qi. Infinity-parser2 technical report,
2026. URL https://arxiv.org/abs/2607.07836.
iApp Technology.
OpenThai2.0-OCR-Markdown.
https://huggingface.co/iapp/OpenThai2.0-OCR-Markdown/
tree/v2.0.0, 2026. Hugging Face model card.
Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Hao Yu, Joseph E. Gonzalez, Hao
Zhang, and Ion Stoica. Eﬀicient memory management for large language model serving with pagedattention, 2023.
URL https://arxiv.org/abs/2309.06180.
Zhang Li, Zhibo Lin, Qiang Liu, Ziyang Zhang, Shuo Zhang, Zidun Guo, Jiajun Song, Jiarui Zhang, Xiang Bai,
and Yuliang Liu. Mdpbench: A benchmark for multilingual document parsing in real-world scenarios, 2026. URL
https://arxiv.org/abs/2603.28130.
Shiyin Lu, Yinglun Li, Yu Xia, Yuhui Chen, An-Yang Ji, Jun-Peng Jiang, Qing-Guo Chen, Jianshan Zhao, En Lin,
Haijun Li, Cheng Qin, Zhao Xu, and Weihua Luo. Ovisocr2 technical report. arXiv preprint arXiv:2607.13639,
2026.
Surapon Nonesung, Teetouch Jaknamon, Sirinya Chaiophat, Natapong Nitarach, Chanakan Wittayasakpan, Warit
Sirichotedumrong, Adisai Na-Thalang, and Kunat Pipatanakul.
Thaiocrbench: A task-diverse benchmark for
vision-language understanding in thai, 2025. URL https://arxiv.org/abs/2511.04479.
Surapon Nonesung, Natapong Nitarach, Teetouch Jaknamon, Pittawat Taveekitworachai, and Kunat Pipatanakul.
Typhoon ocr: Open vision-language model for thai document extraction, 2026. URL https://arxiv.org/abs/
2601.14722.
NVIDIA. Nemotron 3.5 parse, 10 2026. URL https://huggingface.co/nvidia/Nemotron-3.5-Parse.
Linke Ouyang, Yuan Qu, Hongbin Zhou, Jiawei Zhu, Rui Zhang, Qunshu Lin, Bin Wang, Zhiyuan Zhao, Man Jiang,
Xiaomeng Zhao, Jin Shi, Fan Wu, Pei Chu, Minghao Liu, Zhenxiang Li, Chao Xu, Bo Zhang, Botian Shi, Zhongying
Tu, and Conghui He. Omnidocbench: Benchmarking diverse pdf document parsing with comprehensive annotations,
2025. URL https://arxiv.org/abs/2412.07626.
Vikas Paruchuri and Datalab Team.
Chandra-OCR-2, 3 2026.
URL https://github.com/datalab-to/chandra.
Model weights available at https://huggingface.co/datalab-to/chandra-ocr-2.
Kunat Pipatanakul, Potsawee Manakul, Natapong Nitarach, Warit Sirichotedumrong, Surapon Nonesung, Teetouch
Jaknamon, Parinthapat Pengpun, Pittawat Taveekitworachai, Adisai Na-Thalang, Sittipong Sripaisarnmongkol,
Krisanapong Jirayoot, and Kasima Tharnpipitchai. Typhoon 2: A family of open text and multimodal thai large
language models, 2024. URL https://arxiv.org/abs/2412.13702.
Jake Poznanski, Aman Rangapur, Jon Borchardt, Jason Dunkelberger, Regan Huff, Daniel Lin, Aman Rangapur,
Christopher Wilhelm, Kyle Lo, and Luca Soldaini.
olmocr: Unlocking trillions of tokens in pdfs with vision
language models, 2025. URL https://arxiv.org/abs/2502.18443.
Qwen Team. Qwen3.5: Towards native multimodal agents, February 2026. URL https://qwen.ai/blog?id=qwen3.5.
10

---

### Page 11

Marc’Aurelio Ranzato, Sumit Chopra, Michael Auli, and Wojciech Zaremba. Sequence level training with recurrent
neural networks, 2016. URL https://arxiv.org/abs/1511.06732.
Zhihong Shao, Peiyi Wang, Qihao Zhu, Runxin Xu, Junxiao Song, Xiao Bi, Haowei Zhang, Mingchuan Zhang, Y. K.
Li, Y. Wu, and Daya Guo. Deepseekmath: Pushing the limits of mathematical reasoning in open language models,
2024. URL https://arxiv.org/abs/2402.03300.
Warit Sirichotedumrong, Adisai Na-Thalang, Potsawee Manakul, Pittawat Taveekitworachai, Sittipong Sripaisarn-
mongkol, and Kunat Pipatanakul. Typhoon asr real-time: Fastconformer-transducer for thai automatic speech
recognition, 2026. URL https://arxiv.org/abs/2601.13044.
Haoran Wei, Yaofeng Sun, and Yukun Li. Deepseek-ocr 2: Visual causal flow, 2026. URL https://arxiv.org/abs/
2601.20552.
Qiying Yu, Zheng Zhang, Ruofei Zhu, Yufeng Yuan, Xiaochen Zuo, Yu Yue, Weinan Dai, Tiantian Fan, Gaohong
Liu, Lingjun Liu, Xin Liu, Haibin Lin, Zhiqi Lin, Bole Ma, Guangming Sheng, Yuxuan Tong, Chi Zhang, Mofan
Zhang, Wang Zhang, Hang Zhu, Jinhua Zhu, Jiaze Chen, Jiangjie Chen, Chengyi Wang, Hongli Yu, Yuxuan
Song, Xiangpeng Wei, Hao Zhou, Jingjing Liu, Wei-Ying Ma, Ya-Qin Zhang, Lin Yan, Mu Qiao, Yonghui Wu,
and Mingxuan Wang.
Dapo: An open-source llm reinforcement learning system at scale, 2025.
URL https:
//arxiv.org/abs/2503.14476.
Pengfei Yue, Xingran Zhao, Juntao Chen, Peng Hou, Wang Longchao, Jianghang Lin, Shengchuan Zhang, Anxi-
ang Zeng, and Liujuan Cao. Sea-vision: A multilingual benchmark for comprehensive document and scene text
understanding in southeast asia, 2026. URL https://arxiv.org/abs/2603.15409.
Zelun Zhang, Hongen Liu, Suyin Liang, Yubo Zhang, Yiqing Xiang, Jiaxuan Liu, Ting Sun, Manhui Lin, Yue Zhang,
Changda Zhou, Tingquan Gao, Cheng Cui, Yi Liu, Dianhai Yu, and Yanjun Ma. Paddleocr-vl-1.6: Expanding
the frontier of document parsing with under-optimized region refinement and progressive post-training, 2026. URL
https://arxiv.org/abs/2606.03264.
Handong Zheng, Yumeng Li, Kaile Zhang, Liang Xin, Guangwei Zhao, Hao Liu, Jiayu Chen, Jie Lou, Jiyu Qiu, Qi Fu,
Rui Yang, Shuo Jiang, Weijian Luo, Weijie Su, Weijun Zhang, Xingyu Zhu, Yabin Li, Yiwei ma, Yu Chen, Zhaohui
Yu, Guang Yang, Colin Zhang, Lei Zhang, Yuliang Liu, and Xiang Bai. Multimodal ocr: Parse anything from
documents, 2026. URL https://arxiv.org/abs/2603.13032.
Xu Zhong, Elaheh ShafieiBavani, and Antonio Jimeno Yepes.
Image-based table recognition: data, model, and
evaluation, 2020. URL https://arxiv.org/abs/1911.10683.
11

---

### Page 12

Appendix
A
Output format and prompt
The doc2json prompt, used for all page-parsing results in this report:
- Extract layout information from the provided PDF image.
- For each layout element, output its bbox, category, and the text content
within the bbox.
- Bbox format: [x1, y1, x2, y2].
- Allowed layout categories: ['header', 'title', 'text', 'figure', 'table',
'formula', 'figure_caption', 'table_caption', 'formula_caption',
'figure_footnote', 'table_footnote', 'page_footnote', 'footer'].
- Text extraction and formatting:
1) For 'figure', the text field must be an empty string.
2) For 'formula', format text as LaTeX.
3) For 'table', format text as HTML.
4) For all other categories (e.g., text, title), format text as Markdown.
- The output text must be exactly the original text from the image, with no
translation or rewriting.
- Sort all layout elements in human reading order.
- Final output must be a single JSON object.
The raw response places Markdown markers around the JSON list for display. Applications that read JSON
directly remove these markers to obtain the data. The example below uses illustrative values.
```json
[{"bbox": [62, 48, 938, 96],
"category": "title",
"text": "Annual Report 2025"},
{"bbox": [62, 120, 938, 410], "category": "text",
"text": "The company ..."},
{"bbox": [62, 432, 938, 700], "category": "table",
"text": "<table>...</table>"},
{"bbox": [480, 950, 520, 968], "category": "footer", "text": "12"}]
```
The other tasks of Section 2 use short task-specific prompts, for example a one-sentence request for a table
in HTML or a formula in LaTeX.
B
Training data composition
The SFT dataset comprises 420,327 training examples from two Thai-focused and two public sources (Table 1).
Figure 5 shows the document types of the in-house Thai pages and the task mix of the whole mixture; because
several training examples can come from one page, the two panels use different units.
According to the LLM judge (Section 2.3), the in-house Thai pages with new full-page labels are 49% scans,
23% digital documents, 16% photographs, and 12% screenshots, and 79% are in Thai, 11% in mixed Thai
and English, and 10% in English. Full-page transcription makes up more than half of the mixture. Most
Thai-focused examples are Markdown, and Thai-focused sources provide 7.4% of the layout-JSON examples.
Rule filtering retained 99,616 of 155,403 examples from Typhoon OCR 1.5. The labeling pipeline allows up
to two rounds of revision followed by a final correction. Of 7,933 layout pages evaluated by the judge, 3,941
passed directly, 3,138 passed after revision or correction, and 854 were discarded. Reviewers audited 4,562
pages and corrected bounding boxes on 1,961. The in-house mixture contains 47,031 examples after adding
derived tasks, synthetic Thai pages, and blank pages.
12

---

### Page 13

0
10
20
Share of unique page images (%)
Other
Handwritten notes
Reports and slides
Newspapers and magazines
Ads, signs and infographics
Books and education
Official, legal and forms
Financial and business
7.1%
3.7%
6.0%
9.4%
11.5%
18.0%
21.8%
22.5%
(a) Document types, in-house Thai pages
with new full-page labels
0
10
20
30
Share of training examples (%)
Other
Formulas to LaTeX
Layout boxes only
Key-information extraction
Tables
Text-only instructions
Question answering
Charts and figures
Full page to layout JSON
Full page to Markdown
4.4%
2.9%
2.9%
3.7%
5.7%
7.1%
7.8%
11.4%
25.7%
28.4%
(b) Training tasks, whole SFT mixture
Thai-focused sources
Public sources
Figure 5 Document and task coverage of the supervised training data. Panel (a) counts unique in-house
Thai page images with full-page labels, grouped by document type assigned by the LLM judge. Panel (b) counts
training examples by task and source across the full mixture. A page can supply multiple examples. The figure uses
separate units to show source-page variety and the supervision the model receives.
C
Training configuration
Table 6 Full-model supervised adaptation followed by adapter-based GRPO. The table gives the 2B training
settings. The compact model uses the same supervised settings on two GPUs with gradient accumulation adjusted to
keep the batch size fixed. Its GRPO configuration is described in Section F.
SFT
GRPO
Trainable parameters
full model
LoRA, rank 64, α = 128, on q/k/v/o
and MLP projections
Optimizer
AdamW, 8-bit states
AdamW
Learning rate
1 × 10−5, one-cycle, 1% warm-up
5 × 10−6, cosine
Batch
64 sequences
8 prompts × 8 rollouts = 64 completions
Sequence / completion
length
14,000 tokens
6,144 completion tokens
Image pixels (processor)
2,048 to 4,194,304
2,048 to 4,194,304
Precision
bf16, FlashAttention-2, gradient
checkpointing
bf16, FlashAttention-2, gradient
checkpointing
Hardware
4 × H100, ∼81 hours
2 × H100 (training) + 2 × H100
(vLLM), ∼5.6 hours
The 2B model initializes from Infinity-Parser2-Flash, which is built on Qwen3.5-2B (Qwen Team, 2026). The
0.8B model initializes from OvisOCR2. We use Axolotl (Axolotl maintainers and contributors, 2023) for
supervised fine-tuning. For the larger model, GRPO samples at temperature 0.8 and uses a KL coeﬀicient of
0.01.
GRPO prompts and rewards.
The GRPO prompt set, the task metric mtask of each task, and the rules
of the structure term k in Equation (1) are given in Section D.
Optimization.
GRPO uses group-normalized advantages over 8 answers per prompt, the token-level loss
of DAPO (Yu et al., 2025) with asymmetric clipping (ϵlow = 0.2, ϵhigh = 0.28), and skips batches in which
13

---

### Page 14

every group has the same reward. Answers come from vLLM on two separate GPUs; the LoRA weights are
copied to vLLM periodically, and a token-level importance weight, truncated at 3, corrects for the small lag.
The 0.8B GRPO run used temperature 0.6 and one GPU each for sampling and training.
D
GRPO rewards
Every GRPO prompt carries a task name and a reference answer. The reward of a completion is the metric
of its task (Table 7) multiplied by the structure term of Equation (1), which subtracts 0.1 for each rule family
that fires (Table 8), with a floor of 0.6. A completion that reaches the 6,144-token cap without EOS receives
0, a completion whose output cannot be parsed for its task receives 0, and a completion identical to the
reference receives the full metric value of 1 before the structure term. All rewards lie in [0, 1]. Both model
sizes use the same prompts and rewards. The metrics follow Infinity-Parser2 (Huang et al., 2026), except that
formulas use edit similarity instead of CDM, which would need a TeX renderer inside the reward workers.
Table 7 GRPO scores each answer against a task-specific reference. Layout parsing combines reading-order
text similarity with category-wise box overlap, while other tasks use metrics suited to their outputs. EDS is one
minus normalized Levenshtein distance. mIoUcat averages box-union overlap across categories on a 250 × 250 grid,
assigning zero overlap to categories present on only one side. The prompt set combines accepted Thai pages with
public examples held out from SFT.
Task (output)
Prompts
Source
Task metric mtask
Full-page layout JSON
5,993
2,993 in-house
Thai, 3,000 public
0.3 · mIoUcat + 0.7 · EDS of the element texts in reading
order
Layout boxes, no text
500
public
mIoUcat
Full-page Markdown
500
public
EDS
Table to HTML
1,000
public
TEDS on cell content, in either format; × 0.7 when not in
the format the prompt asks for; 0 when the predicted tree
is over three times the reference size
Table to Markdown
500
public
as for Table to HTML
Formula to LaTeX
1,000
public
EDS on normalized LaTeX (no $, spacing commands or
whitespace)
Chart to JSON
500
public
F1 over JSON key paths whose values match (numbers
within 5%)
Chart to table
500
public
F1 over (row, column) cells whose values match (numbers
within 5%)
Chart to code
500
public
EDS
Chemical structure to
SMILES
500
public
Tanimoto similarity of Morgan fingerprints; 1 for the same
canonical SMILES
Document question
answering
1,000
public
ANLS (0 below 0.5)
General image
questions
500
public
ANLS (0 below 0.5)
Total
12,993
14

---

### Page 15

Table 8 Structural checks penalize unusable outputs during GRPO. The same rule families used in supervised
data filtering check sampled answers for structural errors. For an answer with positive task reward, each triggered
family subtracts 0.1 from the reward multiplier, with a floor of 0.6.
Rule family
Fires when
Tasks checked
Repetition
over 30% of the 30-character windows repeat, the output (400
characters or more) compresses with zlib to under 6% of its size, or 10
or more identical lines follow each other
all
Table structure
unclosed or wrongly nested HTML table tags, rows of different widths,
a row span past the last row, or a ragged Markdown table
layout JSON, layout
boxes, tables, chart to
table, Markdown
LaTeX
empty math span, unbalanced braces or \left/\right, mismatched
\begin/\end, or a trailing ^, _ or backslash
layout JSON, layout
boxes, formula,
Markdown
Bounding boxes
a box outside 0–1000 or with x2 < x1 or y2 < y1; pairs of boxes with
IoU ≥0.9 (duplicates) or ≥0.6 (heavy overlap)
layout JSON, layout
boxes
Swapped axes
most text blocks are more than twice as tall as wide ([y, x] order)
layout JSON, layout
boxes
Categories
a category outside the 13 allowed ones
layout JSON, layout
boxes
Code syntax
chart code that does not parse as Python
chart to code
Thai text
more than two Thai combining marks without a base character, or the
replacement character U+FFFD
all except formula
Table 9 Reward changes vary by task during 2B GRPO. The table compares mean rewards in the first and
last 100 steps. The windows contain different randomly drawn prompts, so small changes on sparsely sampled tasks
are diﬀicult to interpret. Rollout counts cover all 500 steps, and table-format tasks are pooled because they share
prompt wording. Zero reward includes capped completions, outputs that cannot be parsed, and answers below the
ANLS threshold.
Mean reward
Task
Rollouts
Steps 1–100
Steps 401–500
Zero reward
Full-page layout JSON
14,704
0.747
0.766
3.5%
Layout boxes, no text
1,264
0.907
0.872
0.6%
Full-page Markdown
1,200
0.950
0.957
0.2%
Tables (HTML or Markdown)
3,816
0.858
0.900
0.1%
Formula to LaTeX
2,496
0.872
0.849
0.4%
Chart to JSON
1,240
0.867
0.796
0.0%
Chart to table
1,272
0.670
0.698
22.6%
Chart to code
1,176
0.888
0.883
0.0%
Chemical structure to SMILES
1,168
0.942
0.940
1.6%
Document question answering
2,424
0.713
0.869
18.8%
General image questions
1,240
0.590
0.676
36.0%
All tasks
32,000
0.786
0.817
5.5%
E
Contamination checks and reproducibility
Contamination check.
We evaluated MD5 image hashes across the primary training directories (approx-
imately 367,000 files) against evaluation images from MDPBench, SEA-DocBench, and ThaiOCRBench,
finding zero byte-identical matches. This check detects identical files only and does not identify resized or
re-encoded variants. It did not cover visual question-answering images, raw Thai page pools, olmOCR-bench,
or OmniDocBench.
15

---

### Page 16

Reproducibility.
The complete evaluation suite is publicly available at https://github.com/srn-source/
evaluation_thai_ocr. It runs inference and oﬀicial benchmark scoring across the models in Tables 3 and 4.
Training uses Axolotl with configurations specified in Section C.
F
Analysis on parsing accuracy and reliability
To assess what each training stage changes, we compare checkpoints on the same MDPBench pages with
the same runtime and output processing (Section 3.1).
The paired results show a clear Thai gain after
supervised fine-tuning in the 2B model and an overall gain after GRPO. The compact model’s overall GRPO
gain remains uncertain (Table 10).
Table 10 Paired MDPBench comparisons support a Thai SFT gain and a positive overall GRPO gain
for the 2B model. The English SFT change and the compact model’s GRPO gain are uncertain. Differences are in
points and use pages scored in every run for both checkpoints (315–316 pages). Parentheses show two-level bootstrap
95% confidence intervals over pages and runs.
Transition
All pages
English
Thai
Infinity-Parser2-Flash →2B SFT
+9.0 (+6.1, +12.1)
+1.5 (−1.9, +4.9)
+16.8 (+12.4, +21.4)
2B SFT →2B GRPO
+2.3 (+0.9, +3.8)
+2.1 (+0.1, +4.2)
+2.6 (+0.7, +4.8)
0.8B SFT →0.8B GRPO
+1.3 (−0.6, +3.1)
+2.0 (−0.4, +4.5)
+0.6 (−2.2, +3.4)
The paired score shows whether performance improved on average. To see where it improved, we track which
pages recovered, still failed, or failed for the first time after GRPO. Recovery accounts for most of the 2B
model’s reduction in text error. The compact model also recovers pages, but more new failures offset those
gains (Table 11). The compact run used a different rollout temperature, hardware allocation, and training
schedule, so these comparisons do not isolate the role of model size.
Table 11 Recovery of failed pages drives most of the 2B text improvement after GRPO. A page fails if
the output loops or its normalized text edit distance is at least 0.5. Share measures each group’s contribution to the
net reduction in mean edit distance. It can exceed 100% when other groups offset the gain. Values average four run
pairings over the 316–317 pages scored in both runs of each pairing.
Typhoon OCR 2 2B
Typhoon OCR 2 0.8B
Pages
Pages
Edit, SFT →GRPO
Share
Pages
Edit, SFT →GRPO
Share
Fail under SFT only (repaired)
13.8
0.734 →0.132
84%
10.5
0.730 →0.100
155%
of which looped under SFT
5.5
0.614 →0.107
29%
4.5
0.418 →0.099
33%
Fail under both
16.8
0.870 →0.810
10%
22.5
0.766 →0.730
26%
Fail under GRPO only (new failures)
1.3
0.111 →0.894
−10%
6.5
0.275 →0.821
−92%
Fail under neither
285.3
0.069 →0.064
17%
276.8
0.073 →0.072
11%
All pages
317
0.140 →0.109
100%
316.3
0.148 →0.135
100%
For a release-level comparison, Figure 6 puts the two V2 models alongside Typhoon OCR 1.5. The pho-
tographed and digital splits show where the gains are largest and where repetition persists.
16

---

### Page 17

Overall
Digital pages
Photographed pages
50
55
60
65
70
75
80
85
90
MDPBench score (higher is better)
66.0
69.9
64.7
79.3
81.2
79.0
76.8
82.1
75.0
(a) MDPBench, English and Thai
Typhoon OCR V1.5
(2B)
Typhoon OCR V2
2B (released)
Typhoon OCR V2
0.8B (released)
0
5
10
15
20
25
30
35
40
Looping pages out of 320
35
2.3
8.5
(b) Pages with a repetition loop
photographed pages
digital pages
Typhoon OCR V1.5 (2B)
Typhoon OCR V2 2B (released)
Typhoon OCR V2 0.8B (released)
Figure 6 Released models improve on Typhoon OCR 1.5 on photographed pages and loop less of-
ten. Panel (a) shows MDPBench parsing scores overall and by capture type. Panel (b) counts looping outputs for
photographed (solid) and digital (hatched) pages. MDPBench contains 320 pages, including 240 photographs. The
Typhoon OCR 1.5 result comes from a single run and the Typhoon OCR 2 results average four runs.
G
Pilot experiments on reducing repetition
Before training, we tested whether rollout sampling would expose the model failures that the reward was
designed to penalize. We also tried two ways of addressing repetition: updating all language-model weights
during GRPO and discouraging repeated tokens during decoding. These pilots guided the setup.
Choosing a rollout temperature.
GRPO can penalize unfinished responses when they appear in the
sampled completions. In the pilot, higher temperatures made capped completions rarer. We chose T = 0.8
to keep some capped layout responses in the training samples while allowing diverse answers (Table 12). In
early runs at T = 1.0, capped completions were rare and greedy repetition did not decrease. Other settings
also differed between those runs.
Table 12 Rollout sampling changes how often GRPO encounters capped responses. In this pilot, the 2B
supervised checkpoint generated four completions per decoding setting for each of 160 prompts. Layout JSON and
Markdown responses reached the 6,144-token cap, while short HTML table responses stayed below it. The selected
temperature retains some capped layout responses for the reward to penalize.
Task / Output Format
Decoding Strategy
All Tasks
Layout JSON
Markdown
Table HTML
Greedy decoding (T = 0)
13.1%
15.6%
18.8%
0.0%
Sampling, T = 0.6
7.5%
12.2%
0.8%
0.0%
Sampling, T = 0.8 (Selected)
5.3%
8.9%
0.0%
0.0%
Sampling, T = 1.0
1.4%
2.3%
0.0%
0.0%
Updating all weights during GRPO.
When we updated all language-model weights, the model quickly
drifted from the SFT checkpoint and training became unstable. It looped on 35 MDPBench pages, compared
with 5 in the LoRA run. This pilot informed our choice to train adapters.
Discouraging repetition at inference time.
We also tried a decoding penalty that makes previously
generated tokens less likely. On an earlier SFT checkpoint, a penalty of 1.1 reduced the number of looping
17

---

### Page 18

pages from 64 to 56. The penalty can also discourage valid repetitions, such as the same digit appearing in
several table cells.
H
Detailed comparison with Nemotron-based parsers
Nemotron 3.5 Parse (NVIDIA, 2026) and its Thai fine-tunes OpenThai2.0-OCR-Markdown (iApp Technology,
2026) and OpenThai2.1-OCR-Markdown1 follow a different design from ours: a document-to-Markdown
pipeline that returns layout boxes, classes, and reading order and does not target free-form question answering.
Nemotron 3.5 Parse and OpenThai2.0 keep running headers and footers; OpenThai2.1 leaves them out of
the Markdown and writes formulas as LaTeX. Table 13 gives the complementary view on the five shared
benchmarks of this report, using the recipe from each model card (Section 3.1).
Table 13 Page parsing and output conventions across Typhoon and Nemotron-based models. Digital and
photographed splits expose different parsing strengths. Formula and header scores are also sensitive to formatting
choices: OpenThai2.0 writes formulas as plain text, while OpenThai2.1 uses LaTeX and omits running headers and
footers. MDPBench scores for Typhoon OCR 2 are four-run means. SEA-DocBench values are for Thai pages, and
olmOCR-bench values are single test-file pass rates.
Typhoon OCR 2 2B
Nemotron 3.5 Parse
OpenThai2.0
OpenThai2.1
Layout boxes, classes and reading order
yes
yes
yes
yes
Page parsing
MDPBench, Thai pages ↑
80.7
75.9
69.7
76.3
MDPBench, digital pages ↑
81.2
86.4
77.4
81.5
MDPBench, photographed pages ↑
79.0
70.9
65.7
73.1
SEA-DocBench Thai, text NED ↓
0.065
0.054
0.116
0.056
Tables
OmniDocBench, table TEDS ↑
82.9
77.4
75.8
77.8
SEA-DocBench Thai, table TEDS ↑
0.888
0.863
0.855
0.891
Output conventions (differing across models)
Formulas as LaTeX: olmOCR-bench, arXiv math ↑
86.4
66.4
2.3
67.1
Formulas as LaTeX: OmniDocBench, formula CDM ↑
94.0
71.8
24.6
66.5
Headers and footers left out (olmOCR-bench file) ↑
94.7
20.5
23.4
77.5
Other tasks
ThaiOCRBench aggregate ↑
59.9
not a design target
not a design target
not a design target
Page parsing.
All four models return layout boxes, classes, and reading order. Nemotron 3.5 Parse has
the highest score of all evaluated models on digital MDPBench pages (86.4, against 81.2 for Typhoon OCR 2
2B) and a lower Thai text error on SEA-DocBench (0.054 against 0.065 NED). On photographed MDPBench
pages the order reverses: 79.0 for Typhoon OCR 2 2B, 73.1 for OpenThai2.1-OCR-Markdown, 70.9 for
Nemotron 3.5 Parse, and 65.7 for OpenThai2.0-OCR-Markdown.
Photographs make up 240 of the 320
MDPBench pages. OpenThai2.1 added phone photos to its training data and gains 7.4 points on them over
OpenThai2.0, but remains 5.9 points below Typhoon OCR 2 2B; on digital pages it scores 81.5, against 81.2
for Typhoon OCR 2 2B. Its Thai text error on SEA-DocBench (0.056 NED) is close to that of Nemotron 3.5
Parse (0.054).
Output conventions.
Two groups of rows in Table 13 depend on output conventions as well as recog-
nition accuracy. OpenThai2.0-OCR-Markdown writes formulas as plain text, while olmOCR-bench, Om-
niDocBench, and SEA-DocBench score them as LaTeX; on SEA-DocBench its NED is 0.114 over text, tables,
and reading order, and 0.334 when the formula component is included. Both Nemotron-based models keep
running headers and footers, which one olmOCR-bench test file expects to be removed. OpenThai2.1-OCR-
Markdown adopts both conventions, which explains most of its gain over OpenThai2.0 on olmOCR-bench
(73.1 against 51.2) and OmniDocBench (79.16 against 62.02); its formula CDM of 66.5 remains well below
that of Typhoon OCR 2 2B (94.0). These rows matter mainly for applications that need formulas in LaTeX
or headers removed.
1https://huggingface.co/iapp/OpenThai2.1-OCR-Markdown-20261118, tag v2.1.0, dated 18 November 2026.
18

---

### Page 19

Evaluation scope.
The Nemotron-based models were run once with their published recipes. We did not
evaluate Typhoon OCR 2 on the separate Thai test sets reported by OpenThai2.0-OCR-Markdown.
I
Qualitative examples
Typhoon OCR 2 is meant for documents as people capture them, not only for born-digital pages. Figures 7
to 9 show full-page parsing by Typhoon OCR 2 2B on MDPBench phone photographs with hard capture
conditions: crumpled, bent, and hand-held paper, a sideways photo, and a slight tilt. Each figure shows the
input photo (left) and the predicted layout (right): one box per element, coloured by category and numbered
in reading order, followed by the first elements of the raw output. We checked the boxes and categories of
these pages by eye. The boxes are axis-aligned rectangles, so on strongly tilted photos they fit rotated text
loosely and can overlap; the examples were chosen among photos where this does not happen. Outputs come
from vLLM 0.33.0 in its default mode with the settings of Section 3.1; each is identical to one of the four
MDPBench runs, and the captions give the page’s MDPBench scores over the four runs. Figure 10 illustrates
a page that failed under SFT and was repaired under GRPO (Section 4.2).
Output (complete). 1. table [558.8, 374.2, 820.8, 673.2]: <table><tr><td>ลําดับ</td><td>ชื่อเกม</td><td>จํานวน</
td><td>ร้อยละ</td> ...
2. text [470.8, 374.2, 548.8, 696.2]: ตารางที่4.3 แสดงจํานวนและร้อยละชื่อเกมออนไลน์ที่วัยรุ่นในกรุงเทพมหานครชอบเล่นมากที่สุดโดยพบว่าเกม
ออนไลน์ที่วัยรุ่นใน...
3. title [446.8, 420.2, 463.8, 617.2]: 1.4 ประเภทเกมออนไลน์ที่วัยรุ่นในกรุงเทพมหานครชอบมากที่สุด
4. text [419.8, 374.2, 438.8, 684.2]: ตารางที่4.4 แสดงจํานวนและร้อยละประเภทเกมออนไลน์ที่วัยรุ่นในกรุงเทพมหานครชอบเล่นมากที่สุด
5. table [132.8, 370.2, 408.8, 704.2]: <table><tr><td>ประเภทเกมออนไลน์</td><td>จํานวน</td><td>ร้อยละ</td></tr> ...
6. footer [103.8, 699.2, 115.8, 708.2]: 51
Figure 7 Reading order and table boundaries on a sideways Thai report page. The box overlay shows
the model separating two tables from their introductory text, the title, and the page number despite the 90-degree
rotation. Text edit distance is zero across four runs, with table edit distance of 0.025–0.026.
19

![Page 19 Figure](images/pdf_p19_img08.jpeg)
![Page 19 Figure](images/pdf_p19_img09.jpeg)

---

### Page 20

Output (first elements). 1. title [336.2, 246.3, 405.3, 262.2]: การให้คะแนน
2. text [403.2, 264.4, 535.2, 283.2]: ให้คะแนนแต่ละข้อคําถามดังนี้
3. text [385.2, 281.6, 530.3, 301.8]: • ไม่ใช่เลยให้0 คะแนน
4. text [385.2, 299.6, 529.2, 320.2]: • ไม่น่าใช้ให้1 คะแนน
5. text [384.2, 317.4, 527.2, 337.6]: • น่าจะใช้ให้2 คะแนน
6. text [383.2, 334.6, 526.2, 355.2]: • ใช้เลยให้3 คะแนน
7. text [359.2, 349.6, 729.8, 429.2]: เมื่อให้คะแนนครบทุกข้อแล้วให้รวมคะแนนในแต่ละคอลัมน์โดยนําคะแนนรวมในคอลัมน์“ไม่น่าใช้” ใส่ไว้ในช่อง...
8. title [323.8, 422.2, 380.8, 436.6]: การแปลผล
9. title [514.7, 454.8, 549.2, 472.2]: ผู้ชาย
10. table [308.2, 462.8, 723.2, 545.2]: <table><tr><td>คะแนนรวมของแบบทดสอบGAST</td><td>กลุ่ม</td><td>ระดับควา
...
… (14 elements in total; elements 11, 12, 13, 14 omitted)
Figure 8 Layout and reading order on a handheld Thai report page. The overlay shows separate regions
for list items, explanatory text, three tables, and the short headings above the first two tables. The text matches the
reference across four runs, while table edit distance ranges from 0.055 to 0.056.
20

---

### Page 21

Output (selected elements). 1. header [108.2, 210.2, 126.2, 222.2]: 76
2. title [129.7, 198.7, 512.7, 228.2]: Economic & financial indicators
3. header [705.2, 188.7, 908.2, 205.2]: The Economist February 24th 2024
4. title [141.7, 243.7, 228.2, 257.2]: Economic data
5. table [159.7, 252.2, 887.2, 637.2]: <table><tr><td></td><td colspan=”2”>Gross domestic product % change on ...
6. table_footnote [158.7, 637.2, 879.2, 649.2]: Source: Haver Analytics. *% change on previous quarter, annual rate. †The
Economist Intell ...
7. title [148.2, 664.2, 196.2, 674.7]: Markets
8. table [42.7, 680.2, 380.2, 944.2]: <table><tr><td></td><td></td><td colspan=”3”>% change on:</td></tr><tr
...
13. title [649.7, 668.2, 730.2, 679.7]: Commodities
14. table_caption [651.2, 684.2, 812.2, 695.7]: The Economist commodity-price index
17. footer [669.7, 932.2, 980.2, 962.2]: For more countries and additional data, visit economist.com/economic-and-financial-
indicat ...
… (17 elements in total; elements 9, 10, 11, 12, 15, 16 omitted)
Figure 9 Recognizing text and separating dense tables on a bent English magazine page. The overlay
shows five distinct tables and the surrounding captions, source notes, header, and footer. Text edit distance is zero
across four runs, while table edit distance of 0.128–0.148 shows remaining errors in table parsing.
21

![Page 21 Figure](images/pdf_p21_img10.jpeg)
![Page 21 Figure](images/pdf_p21_img11.jpeg)

---

### Page 22

SFT checkpoint, complete output. ๒๔หน้ายี่สิบสี่
GRPO model, first lines.
กราง— กร—ํา— ง— กราง
กร่างกราง— ๑— กร่าง
กร้างกราง— ๒— กร้าง
กร้างกราง— ๓— กร้าง
กร้างกราง— ๔— กร้าง
กรางกร่างกร้างกร้างกร้าง
อักษรควบกลํ้า…
Figure 10 GRPO recovers a page that the supervised model ends prematurely. On this photographed
Thai textbook page, the supervised checkpoint returns only the page number. The GRPO checkpoint transcribes the
page, reducing normalized text edit distance from 1.00 to 0.03 in all four runs. This example illustrates a recovered
failure that a repetition detector would miss.
22

![Page 22 Figure](images/pdf_p22_img12.jpeg)
