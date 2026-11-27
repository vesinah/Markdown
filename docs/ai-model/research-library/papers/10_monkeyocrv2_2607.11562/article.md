# MonkeyOCR v2: Document-Native Vision Pretraining for Complex & Curved Documents

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Yuliang Liu et al. | arXiv:2607.11562 (ก.ค. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2607.11562](https://arxiv.org/abs/2607.11562)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [10_monkeyocrv2_2607.11562.pdf](10_monkeyocrv2_2607.11562.pdf)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - Pretrain Vision Encoder (`0.03B–0.1B`) บน **MonkeyDoc v2 `113 ล้านภาพ`** (61M จริง + 52M สังเคราะห์) ด้วย Pixel MSE + Stroke/Edge-Distance-Aware Reconstruction
>   - ทำอันดับ 1 กลุ่ม Open-source บน **MDPBench Photo (`81.7`)** ครอบคลุมภาพถ่ายยับ โค้งงอ เอียงทแยง แสงน้อย และเงามืด
>   - เมื่อนำ Vision Encoder นี้ไปใส่ใน CRNN ช่วยดันคะแนน **`Curve` จาก `48.1 → 71.1` (+23.0)** และ **`Multi-Oriented` จาก `60.4 → 72.1` (+11.7)**

---
# MonkeyOCRv2: A Visual-Text Foundation Model for Document AI

Yuliang Liu1,
Zhang Li111footnotemark: 
1,
Ziyang Zhang111footnotemark: 
1,
Shuo Zhang111footnotemark: 
1,
Qiang Liu2,
Jiajun Song1,
  
Zidun Guo1,
Xinhan Wang1, Handong Zheng1,
Yang Liu1, Dongliang Luo1,
  
Zhiyin Ma1, Jiarui Zhang2, Xiang Bai1
  
1Huazhong University of Science and Technology, 2Kingsoft Office
  

{ylliu, zhangli123, zzyzz, xbai}@hust.edu.cn
††thanks: Equal contribution.

###### Abstract

Mainstream visual encoders are pretrained on natural images and cannot be effectively applied to document images without document-oriented adaptation, as dense text and fine-grained character strokes demand character-level visual perception. We present MonkeyOCRv2, a visual-text pretrained model for document AI. First, we construct MonkeyDoc v2, to our knowledge the largest document-image pretraining corpus, comprising 113 million images spanning 17 languages.
Second, we propose a pretraining strategy that jointly learns image-to-text generation and pixel-level document reconstruction: the former aligns visual representations with textual content, while the latter preserves character strokes and layout details. Extensive experiments are conducted on five representative document analysis tasks, including text recognition, formula recognition, text detection, document tampering detection, and overlapping text segmentation. Replacing the original encoders with MonkeyOCRv2 consistently improves performance across all five tasks, raising the overall recognition accuracy of CRNN from 58.7% to 67.3% and enabling the 110M UniMERNet-T to outperform the 325M UniMERNet-B.
Finally, we validate its effectiveness as the vision encoder of multimodal large language models on the more challenging tasks of document parsing and document understanding. Kept frozen and paired with a lightweight language model, it yields a 0.7B document parsing model that sets a new open-source state-of-the-art on MDPBench, a recent benchmark spanning digital-born and photographed documents across 17 languages, surpassing the previous best 3B dots.mocr by 2.8% absolute with a vision encoder roughly 11$\times$ smaller; on OmniDocBench, it further outperforms much larger general-purpose VLMs such as Qwen3-VL-235B and GPT-5.2. The frozen encoder also powers a document understanding model that outperforms counterparts built on CLIP, DINO, and SAM across eight benchmarks under identical training settings.
These results suggest that document-oriented visual pretraining can serve as a foundation for document intelligence in its own right. Code and data will be released at <https://github.com/Yuliang-Liu/MonkeyOCRv2>.

![Refer to caption](images/fig_01.png)

Figure 1: Overview of MonkeyOCRv2. Existing vision foundation models are primarily designed for natural images and emphasize object semantics, global alignment, semantic features, or region boundaries. MonkeyOCRv2 addresses the resulting representation mismatch by jointly learning text generation and pixel-level reconstruction, producing document-native visual representations that transfer across diverse document AI tasks.

## 1 Introduction

Human knowledge is extensively preserved in visual-text format across various document images, including scientific papers, technical standards, legal instruments, financial reports, medical records, handwritten notes, and corporate files. Accurately perceiving, parsing, and understanding the textual and visual information within these documents is fundamental to knowledge extraction, document digitization, intelligent enterprise office systems, corpus construction for large language model training, and AI for Science [[31](#bib.bib40); [29](#bib.bib41)]. In recent years, large-scale pre-training has driven rapid advances in computer vision. General representations learned by pretrained visual encoders can be effectively transferred to diverse downstream tasks, yielding substantial performance gains. Nevertheless, popular foundational vision models such as CLIP [[85](#bib.bib1)], SAM [[44](#bib.bib4); [87](#bib.bib119)] and DINO [[6](#bib.bib5); [77](#bib.bib44); [92](#bib.bib114)] are primarily trained on natural images. Their data distributions and pre-training objectives differ drastically from document scenarios, rendering them ill-suited for document parsing, document understanding, and related tasks.

Document images are characterized by dense text, fine-grained character structures, and complex layouts, with their semantics heavily dependent on local visual details. Even subtle variations in character strokes, local structures, punctuation marks, decimal points, or superscripts/subscripts can lead to entirely different meanings.
In contrast, natural-image understanding primarily focuses on high-level semantics, including object categories, scene context, and visual concepts, and is generally invariant to semantically irrelevant local appearance changes.

(a) Multilingual document parsing on MDPBench

(b) Consistent gains across 7 document analysis tasks

![Refer to caption](images/fig_02.png)

Figure 2: Performance overview of MonkeyOCRv2. (a) Performance versus vision-encoder size on MDPBench [[56](#bib.bib26)], a challenging multilingual document parsing benchmark. MonkeyOCRv2 achieves 83.3%, outperforming the previous best open-source model, dots.mocr, with a vision encoder roughly 11$\times$ smaller. Bubble area indicates the total number of model parameters. (b) Absolute performance improvements across seven document analysis tasks. Blue bars show the gains obtained by replacing the original encoders with MonkeyOCRv2 and fine-tuning the downstream models; results are averaged across downstream architectures when multiple architectures are evaluated. Green bars show the gains obtained by keeping MonkeyOCRv2 frozen and pairing it with a lightweight LLM. For document understanding, the improvement is measured against the best-performing baseline encoder under identical training settings.

This discrepancy is further reflected in pre-training objectives. Most popular vision pretrained models are designed around category-level, object-level, or scene-level semantic modeling. ImageNet [[18](#bib.bib45)] classification pre-training aims to learn category-discriminative representations, encouraging the model to disregard local variations in pose, texture, and background; vision-language models such as CLIP [[85](#bib.bib1)] and SigLIP [[131](#bib.bib2)] emphasize global semantic alignment between images and text; self-supervised methods like DINO [[6](#bib.bib5)] learn stable semantic representations through cross-view consistency; and SAM [[44](#bib.bib4)] focuses primarily on modeling region boundaries and segmentable objects. While these methods deliver outstanding performance on natural image tasks, they all share the trait of prioritizing high-level semantic information over preservation of character-level fine-grained visual differences.

To fill this gap, we present MonkeyOCRv2, a visual foundation model for document AI: an encoder pretrained on document images with objectives that reward character-level visual fidelity rather than global semantic abstraction. As illustrated in Fig. [1](#S0.F1 "Figure 1 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), MonkeyOCRv2 addresses the representation mismatch between natural-image encoders and document images through joint text generation and pixel-level reconstruction, and transfers to diverse document AI tasks.

First, we construct MonkeyDoc v2, to our knowledge the largest document-oriented visual-text pretraining dataset, comprising 113 million images across 17 languages (Tab. [1](#S1.T1 "Table 1 ‣ 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI")). Existing visual encoders are pretrained primarily on natural-image datasets such as ImageNet [[18](#bib.bib45)] and SA-1B [[44](#bib.bib4)], which offer at best coarse textual annotations and thus lack the dense supervision that document understanding requires. Moreover, the training data of widely used models such as CLIP, SigLIP, and DINOv2 are not publicly available, making it difficult to adapt or extend their pretraining for document-centric applications. Existing document-oriented pretraining datasets are similarly limited: the training data of oCLIP [[121](#bib.bib24)] consist mainly of scene-text images; DiG [[124](#bib.bib25)] is dominated by small-scale scene text recognition data; and IIT-CDIP [[49](#bib.bib124)], the corpus behind DiT [[51](#bib.bib102)], lacks fine-grained text annotations and diversity in document types. Furthermore, these datasets generally cover only Chinese and English, providing limited multilingual support.

Second, we propose a pretraining strategy for document images that couples image-to-text generation with pixel-level document reconstruction. The generation objective aligns visual representations with their corresponding textual content, providing direct and dense supervision. In parallel, the reconstruction objective encourages the encoder to preserve fine-grained visual details, including character strokes, glyph shapes, and layout structures, that may be discarded under purely textual supervision. This complementary supervision strengthens the grounding of downstream predictions in visible evidence, particularly when linguistic context is weak or unavailable. A controlled scrambled-text study (Sec. [5.1](#S5.SS1 "5.1 Analysis of Dependence on Linguistic Context ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI")) supports this interpretation: at low resolution, reconstruction nearly halves the accuracy gap between semantically coherent and scrambled text. We use this gap as an operational proxy for dependence on linguistic context.

As summarized in Fig. [2](#S1.F2 "Figure 2 ‣ 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") (b), we evaluate MonkeyOCRv2 on five representative document analysis tasks: text recognition, formula recognition, text detection, document tampering detection, and overlapping text segmentation. Replacing the original visual encoders with MonkeyOCRv2 yields consistent gains across all five tasks: it improves text recognition by an average of 5.4% absolute on challenging English, Chinese, and occluded-text benchmarks, enables a 110M formula recognition model to surpass the 325M counterpart, and brings improvements of 3.3%, 7.5%, and 5.3% on text detection, document tampering detection, and overlapping text segmentation, respectively.

Table 1: Comparison of the training corpora of representative visual pretrained models. Existing encoders are pretrained on natural images or narrowly scoped text data. To the best of our knowledge, MonkeyDoc v2 is the largest corpus for document-oriented visual pretraining, covering a broad spectrum of document types, including printed papers, scanned books, handwritten notes, newspapers, magazines, financial reports, rendered documents, and more.

|  |  |  |  |
| --- | --- | --- | --- |
| Model | Data Scale | Data Type | Languages |
| General visual pretrained models | | | |
| CLIP [[85](#bib.bib1)] | 400M | Natural images | N/A |
| SigLIP [[131](#bib.bib2)] | 10B | Natural images | N/A |
| SigLIP 2 [[100](#bib.bib3)] | $>$40B | Natural images | N/A |
| SAM [[44](#bib.bib4)] | 11M | Natural images | N/A |
| SAM 2 [[87](#bib.bib119)] | 50.9K | Natural videos | N/A |
| DINO [[6](#bib.bib5)] | 1.28M | Natural images | N/A |
| DINOv2 [[77](#bib.bib44)] | 142M | Natural images | N/A |
| DINOv3 [[92](#bib.bib114)] | 1.7B | Natural images | N/A |
| Document-oriented visual pretrained models | | | |
| oCLIP [[121](#bib.bib24)] | 450K | Scene-text images | 2 |
| DiG [[124](#bib.bib25)] | 35.6M | Scene-text images | 1 |
| DiT [[51](#bib.bib102)] | 42M | Scanned documents | 1 |
| Donut [[43](#bib.bib121)] | 13M | Scanned / synthetic documents | 4 |
| Pix2Struct [[48](#bib.bib120)] | 80M | Webpage screenshots | 1 |
| MonkeyOCRv2 | 113M | Multi-type documents | 17 |

Finally, we investigate MonkeyOCRv2 on two more challenging tasks: document parsing and document understanding. Following the prevailing paradigm, we combine the frozen encoder with large language models to build a 0.7B document parsing model, MonkeyOCRv2-Parsing, and a document understanding model. As shown in Fig. [2](#S1.F2 "Figure 2 ‣ 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") (a), despite its lightweight 0.1B visual encoder, MonkeyOCRv2-Parsing achieves state-of-the-art performance among open-source models on MDPBench [[56](#bib.bib26)], a challenging multilingual document parsing benchmark. It surpasses PaddleOCR-VL-1.6 [[136](#bib.bib110)] by 8.3% and the previous best open-source model, the 3B dots.mocr [[137](#bib.bib53)], by 2.8%, while using a vision encoder roughly 5$\times$ and 11$\times$ smaller, respectively.
For document understanding, we adopt the conventional VLM framework [[60](#bib.bib115)] and compare pretrained visual encoders under identical training data and settings, with all encoders kept frozen; our model consistently outperforms counterparts built on CLIP, DINO, SAM, and previous document-oriented pretrained encoders across eight widely used benchmarks.

Our contributions are as follows:

* •

  We propose MonkeyOCRv2, a visual-text pretrained encoder for document AI.
  Its two-pronged pretraining couples image-to-text generation with pixel-level document reconstruction: the former aligns visual representations with textual content, while the latter retains fine-grained visual evidence and improves robustness when linguistic context is weak or unavailable.
* •

  We construct MonkeyDoc v2, to our knowledge the largest visual-text pretraining dataset for document scenarios, comprising 113 million densely annotated images across 17 languages.
* •

  Extensive experiments validate the strong transferability of MonkeyOCRv2. As a backbone substitution, it brings consistent improvements across five representative document analysis tasks; kept frozen and paired with a 0.6B LLM, it achieves state-of-the-art open-source performance on MDPBench, a challenging multilingual document parsing benchmark, and outperforms mainstream pretrained encoders across eight document understanding benchmarks.
  A controlled scrambled-text study further shows that the reconstruction objective improves recognition when linguistic context is removed and narrows the accuracy gap between semantically coherent and scrambled text.

## 2 Related Work

### 2.1 General Visual Pretrained Models

Large-scale visual pretraining has become a central paradigm in computer vision, enabling encoders to learn transferable representations from massive datasets [[30](#bib.bib105); [19](#bib.bib106)]. Early vision models were commonly pretrained in a supervised manner on annotated datasets such as ImageNet [[18](#bib.bib45)], which encouraged category-level visual discrimination and provided strong initialization for downstream tasks. More recently, self-supervised and vision-language pretraining have significantly advanced vision foundation models. Vision-language models such as CLIP [[85](#bib.bib1)] and SigLIP [[131](#bib.bib2); [100](#bib.bib3)] align images with natural language descriptions at scale, leading to strong global semantic understanding and zero-shot transferability. Self-supervised methods such as DINO [[6](#bib.bib5); [92](#bib.bib114)] learn general-purpose features through self-distillation and cross-view consistency, showing strong performance in dense prediction and representation transfer. In parallel, SAM [[44](#bib.bib4)] introduces a promptable segmentation framework trained on the large-scale SA-1B dataset, demonstrating impressive generalization to generic object and region segmentation.

Recent studies further explore unified and scalable pretraining paradigms. OpenVision [[53](#bib.bib7)] combines contrastive learning with generative supervision to improve semantic modeling, while OpenVision 2 [[63](#bib.bib8)] adopts a purely generative image-to-text paradigm by removing the text encoder and contrastive objectives. The RADIO series [[86](#bib.bib9); [37](#bib.bib10)] leverages multi-teacher distillation to integrate knowledge from diverse vision models into a single encoder. Despite their strong generalization, these general-purpose foundation models are designed for natural-image understanding, global semantic alignment, or generic region perception; none is optimized for the character-level visual discrimination that document images demand.

### 2.2 Document-oriented Visual Pretrained Models

Early optical character recognition (OCR) models for document AI [[59](#bib.bib104)] typically adopt ImageNet-pretrained vision encoders followed by task-specific optimization. To improve visual representation learning for OCR, several pretraining paradigms have been explored. DiG [[124](#bib.bib25)] combines contrastive learning with masked image modeling for self-supervised pretraining, improving text recognition, text segmentation, and text image super-resolution. oCLIP [[121](#bib.bib24)] introduces a character-aware vision-language pretraining framework that leverages weakly annotated text to learn scene text representations, leading to significant gains in text detection. DiT [[51](#bib.bib102)] exploits large-scale unlabeled document images for self-supervised pretraining and performs strongly on document image classification, layout analysis, table detection, and text detection. UniRec-0.1B [[25](#bib.bib122)] is a vision-language model trained on 40 million samples, supporting text and formula recognition across granularities from characters to full documents. Donut [[43](#bib.bib121)] trains an OCR-free model consisting of a Swin Transformer [[68](#bib.bib62)] encoder and a decoder on approximately 13 million document images to directly convert document images into structured text, while Nougat [[5](#bib.bib132)] builds upon Donut to process scientific documents into a markup language. Pix2Struct [[48](#bib.bib120)] trains an image-to-text model on masked web screenshots to parse visual language inputs into simplified HTML. TrOCR [[52](#bib.bib134)] uses a BEiT [[3](#bib.bib133)] initialized transformer encoder to perform end-to-end optical character recognition.
LayoutLMv3 [[39](#bib.bib15)] is pretrained on 11M IIT-CDIP [[49](#bib.bib124)] documents to learn unified text, layout, and image representations for document understanding tasks.
However, each of these efforts targets a narrow slice of document AI (recognition, detection, or layout) and their training data remain confined largely to English and Chinese with limited image diversity, falling short of a general-purpose, multilingual document encoder.

With the rapid advancement of large language models and multimodal large language models, OCR research has evolved toward higher-level document AI tasks, including document parsing and document understanding [[58](#bib.bib21); [38](#bib.bib23)]. However, many existing systems still rely on general-purpose visual foundation models as their vision backbones: Qwen3-VL [[1](#bib.bib28)] and HunyuanOCR series [[97](#bib.bib112); [50](#bib.bib129)] adopt SigLIP 2 [[100](#bib.bib3)], TextMonkey [[67](#bib.bib22)] uses OpenCLIP’s ViT-bigG [[12](#bib.bib118)], DeepSeek-OCR [[112](#bib.bib6)] is built upon SAM [[44](#bib.bib4)], and LLaVAR [[135](#bib.bib101)] utilizes CLIP [[85](#bib.bib1)].
Vary [[110](#bib.bib103)] uses the SAM-pretrained ViTDet [[54](#bib.bib130)] image encoder and GOT-OCR2.0 [[111](#bib.bib131)] follows Vary.

More recent document parsing models instead initialize their vision encoders from multimodal large language models: the PaddleOCR-VL series [[16](#bib.bib20); [15](#bib.bib19); [136](#bib.bib110)] adopts a 0.6B encoder initialized from Keye-VL [[99](#bib.bib125)], while the MinerU2.5 series [[76](#bib.bib42); [102](#bib.bib109)] employs a 675M encoder initialized from Qwen2-VL [[105](#bib.bib126)]. These backbones are pretrained on massive non-public data, making them difficult to reproduce and limiting their accessibility to the research community.

Our work differs from these efforts in three respects. First, unlike recent end-to-end document VLMs, we pretrain from scratch a standalone encoder intended as a backbone substitution and evaluate it as such across seven document analysis tasks spanning recognition, detection, segmentation, tampering localization, parsing, and understanding.
Second, unlike generation-only pretraining, our objective adds a reconstruction term that encourages the encoder to preserve local visual evidence.
Third, MonkeyDoc v2 extends document-oriented pretraining to 113M images across 17 languages.

![Refer to caption](images/fig_03.png)

Figure 3: MonkeyOCRv2 is pretrained on a large-scale corpus of multilingual, multi-type document images, enabling strong generalization across diverse downstream document analysis tasks.

## 3 MonkeyOCRv2

### 3.1 Data Engine

To support document-oriented visual representation learning, we construct a large-scale multilingual pretraining dataset, termed MonkeyDoc v2. MonkeyDoc v2 contains 113 million samples and covers 17 languages11
1
Following common practice in multilingual
NLP (e.g., FLORES-200), Simplified and Traditional Chinese are counted
as separate entries, namely Simplified Chinese, Traditional Chinese, English, Arabic, German, Spanish, French, Hindi, Indonesian, Italian, Japanese, Korean, Dutch, Portuguese, Russian, Thai, and Vietnamese.
The corpus contains 8M page-level images and 105M cropped document elements. Throughout this paper, a “sample” refers to either a page image or a cropped element paired with its supervision. Real and synthetic samples account for 61M samples (54%) and 52M samples (46%), respectively.
App. [A](#A1 "Appendix A Data Distribution of MonkeyDoc v2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") reports detailed sample counts by source, language setting, data granularity, and task category.
The data engine consists of three core modules: Expert Model Labeling, Multilingual Corpus-Based Data Synthesis, and Data Filtering. In our framework, large language models and expert OCR systems are employed solely to provide more accurate annotations for real-world documents at scale.

Expert Model Labeling: Real-world documents are annotated through a multi-expert agreement pipeline rather than by any single model, and thus the supervision quality does not hinge on the idiosyncratic errors of one system. We first apply an off-the-shelf layout-detection model to perform document layout analysis and crop document elements, including text blocks, tables, formulas, and other regions. Each cropped element is then independently transcribed by several complementary expert recognition models with differing architectures and training data. For each element, we compute pairwise similarities among all expert predictions and retain the one with the highest average agreement, which suppresses model-specific failure modes and yields more reliable labels.
The complete toolchain (layout detector and expert recognizers) is enumerated in the released repository.

Multilingual Corpus-Based Data Synthesis: To enhance multilingual coverage, we synthesize large-scale OCR training data from multilingual corpora. Specifically, we randomly sample textual content from LLM corpora covering 17 languages and render it into document images with diverse fonts, styles, and resolutions. To better cover rare characters and low-frequency symbols, we extract the complete character set of each language and generate random character combinations for rendering.
For table data, we populate multilingual text into both real table templates and automatically generated table structures, enabling our model to learn diverse layouts, structural patterns, and spanning relationships.
For formula data, we collect formulas from papers crawled from arXiv and render them into image-text pairs, yielding approximately 0.8M formula samples.

Data Filtering: To further improve data quality, we filter low-quality annotated samples from challenging sources such as newspapers and handwritten notes.
We first verify the completeness of layout annotations by masking all detected regions in a document image with white blocks and feeding the masked image into a strong document-oriented multimodal large language model. If the model can still recognize residual text, the sample is considered to contain missed detections or incomplete layout annotations and is therefore discarded. We then validate the logical consistency of the annotated reading order: for each sample, the recognized text is concatenated according to the annotated order and assessed by a large language model to determine whether reading-order errors or semantic inconsistencies remain.
As above, these models serve only as annotation filters; the contribution lies in the filtering criteria rather than the specific judge models.
Through this filtering process, approximately 0.9 million of the initial 1.2 million pages from these challenging sources are retained.

Data Source. The raw data used to construct MonkeyDoc v2 are collected from a diverse set of document datasets, using only the official training splits of each dataset, including FinePDFs22
2
<https://huggingface.co/datasets/HuggingFaceFW/finepdfs>, MonkeyDoc [[57](#bib.bib18)], Union14M [[40](#bib.bib31)], UniMER-1M [[34](#bib.bib16)], CDLA33
3
<https://github.com/buptlihang/CDLA>, D4LA [[17](#bib.bib48)], DocGenome [[116](#bib.bib49)], DocLayNet [[80](#bib.bib47)], M6Doc [[11](#bib.bib46)], SVRD [[129](#bib.bib76)], TabRecSet [[123](#bib.bib77)], COCOTextV2 [[101](#bib.bib78)], HierText [[70](#bib.bib79)], DSTextV2 [[115](#bib.bib80)], LSVT [[95](#bib.bib81)], OpenImagesV5Text [[45](#bib.bib82)], ReCTS [[133](#bib.bib83)], TextOCR [[93](#bib.bib84)], and MTWI [[36](#bib.bib85)], as well as large-scale collections of newspapers, handwritten notes, and presentation slides gathered by us.
For synthetic data generation, we leverage multilingual corpora from publicly available LLM training datasets [[90](#bib.bib67); [47](#bib.bib68)], Unicode character sets,
and formulas crawled from arXiv papers; the resulting synthetic data account for 46% of the overall corpus.
These resources enable the construction of large-scale multilingual OCR training data with diverse languages, layouts, structures, visual styles, and character distributions.
All official validation and test splits of downstream benchmarks are excluded from pretraining, downstream training, checkpoint selection, prompt selection, and hyperparameter tuning.

### 3.2 Pre-training

The pre-training framework consists of MonkeyOCRv2 vision encoder $E\_{v}$, a vision decoder $D\_{v}$, and a text decoder $D\_{t}$. Given an input image $I\in\mathbb{R}^{H\times W\times 3}$, the vision encoder first extracts a sequence of visual tokens:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathbf{z}=E\_{v}(I), $$ |  | (1) |

where $\mathbf{z}$ denotes the visual tokens. The encoded visual tokens are then fed into the vision decoder to reconstruct the original image:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \hat{I}=D\_{v}(\mathbf{z}). $$ |  | (2) |

#### Reconstruction Objective.

We reconstruct the input image from the visual tokens to encourage the encoder to preserve sufficient visual information for recovering fine-grained document content.
By default, we use a mean squared error (MSE) objective:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}\_{\mathrm{pix}}=\frac{1}{3HW}\left\|\hat{\mathbf{I}}-\mathbf{I}\right\|\_{2}^{2}, $$ |  | (3) |

where $\mathbf{I}\in\mathbb{R}^{H\times W\times 3}$ and
$\hat{\mathbf{I}}$ denote the input and reconstructed images, respectively.

To further preserve stroke-level structures, we additionally investigate a
structure-aware reconstruction objective that matches the edge and
distance-to-edge representations of $\mathbf{I}$ and $\hat{\mathbf{I}}$.
For an RGB image $\mathbf{I}$, we first convert it to grayscale using
$f(\cdot)$ and compute its Sobel gradient magnitude:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{G}(\mathbf{I})=\sqrt{\left(\mathbf{K}\_{x}\*f(\mathbf{I})\right)^{2}+\left(\mathbf{K}\_{y}\*f(\mathbf{I})\right)^{2}}, $$ |  | (4) |

where $\mathbf{K}\_{x}$ and $\mathbf{K}\_{y}$ are the horizontal and
vertical Sobel kernels, respectively, and $\*$ denotes convolution.
The corresponding soft edge map is defined as

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{E}(\mathbf{I})=\sigma\left(\frac{\mathcal{G}(\mathbf{I})-\mu\!\left(\mathcal{G}(\mathbf{I})\right)}{\tau}\right), $$ |  | (5) |

where $\mu(\cdot)$ denotes spatial averaging,
$\sigma(\cdot)$ is the sigmoid function, and $\tau$ is a temperature
parameter.

Based on the soft edge map, we approximate a truncated distance-to-edge
map through iterative min-pooling. It is initialized as

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{D}^{(0)}(\mathbf{I})=T\left(1-\mathcal{E}(\mathbf{I})\right), $$ |  | (6) |

and iteratively updated by

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{D}^{(t+1)}(\mathbf{I})=\min\left(\mathcal{D}^{(t)}(\mathbf{I}),\operatorname{MinPool}\_{3\times 3}\left(\mathcal{D}^{(t)}(\mathbf{I})\right)+1\right),\quad t=0,\ldots,T-1, $$ |  | (7) |

where the minimum is computed element-wise and
$\operatorname{MinPool}\_{3\times 3}(\cdot)$ computes the local minimum
within a $3\times 3$ neighborhood. The final distance-to-edge map is

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{D}(\mathbf{I})=\mathcal{D}^{(T)}(\mathbf{I}). $$ |  | (8) |

The structure-matching loss is defined as

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}\_{\mathrm{struct}}=\frac{1}{HW}\left\|\mathcal{D}(\hat{\mathbf{I}})-\mathcal{D}(\mathbf{I})\right\|\_{1}+\beta\frac{1}{HW}\left\|\mathcal{E}(\hat{\mathbf{I}})-\mathcal{E}(\mathbf{I})\right\|\_{1}. $$ |  | (9) |

For the structure-aware variant, the reconstruction objective becomes

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}\_{\mathrm{rec}}=\mathcal{L}\_{\mathrm{pix}}+\alpha\mathcal{L}\_{\mathrm{struct}}, $$ |  | (10) |

where $\alpha$ controls the contribution of structural supervision.
Unless otherwise specified, all reported results use the MSE-only
objective, i.e.,
$\mathcal{L}\_{\mathrm{rec}}=\mathcal{L}\_{\mathrm{pix}}$.
The structure-aware objective in Eq. ([10](#S3.E10 "Equation 10 ‣ Reconstruction Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"))
is evaluated only in the document understanding experiments.

#### Text Generation Objective.

Meanwhile, the same visual tokens are provided to the text decoder $D\_{t}$ together with task-specific prompts. The decoder autoregressively predicts the textual content depicted in the input image, thereby aligning the visual representations with their corresponding text. We optimize
text generation using the standard autoregressive cross-entropy loss, denoted by $\mathcal{L}\_{\mathrm{text}}$.

The overall pre-training objective combines text generation and image reconstruction:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}\_{\mathrm{pretrain}}=\mathcal{L}\_{\mathrm{text}}+\lambda\mathcal{L}\_{\mathrm{rec}}, $$ |  | (11) |

where $\lambda$ balances the two objectives.

Joint optimization provides complementary supervision. Text generation aligns the visual representation with textual content, while image reconstruction encourages the encoder to preserve character strokes, glyph structures, layout information, and other fine-grained visual
evidence that may be discarded under textual supervision alone. Together, these objectives promote more visually grounded representations and improve robustness when linguistic context is weak or unavailable, as further examined through the controlled scrambled-text study in Sec. [5.1](#S5.SS1 "5.1 Analysis of Dependence on Linguistic Context ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").

Architecture.
We train three vision encoder variants under an identical pre-training objective and on the same MonkeyDoc v2 corpus, differing only in backbone instantiation: ViT-Small, ViT-Base, and ViTAEv2-Small [[132](#bib.bib66)], referred to as MonkeyOCRv2-S (28M parameters), MonkeyOCRv2-B (113M parameters), and MonkeyOCRv2-AS (21M parameters), respectively.
The ViTAEv2-Small variant is adopted for tasks that benefit from its multi-scale inductive bias across resolutions, such as detection, segmentation, and tampering localization. All three encoders are trained from scratch and share the same dual-objective recipe; they constitute a family rather than a single set of weights, and downstream systems load the variant matching their resolution and granularity needs.

Training Details.
We train our models on 64 NVIDIA A800 GPUs. During training, random data augmentation is applied to the input images. The peak learning rate is set to $1\times 10^{-3}$ with a global batch size of 256. The reconstruction loss weights $\alpha$, $\beta$, and $\lambda$ are fixed at 0.5, 0.25, and 1.0, respectively, while $T$ and $\tau$ are fixed at 16 and 0.08, without additional hyperparameter tuning. For MonkeyOCRv2-S and MonkeyOCRv2-B, we set the maximum number of input pixels to 1003520 and use a patch size of 14. For MonkeyOCRv2-AS, we use a larger maximum pixel budget of 1802240 with a patch size of 16. We adopt a dynamic resolution training strategy, where the number of visual tokens is adaptively determined according to the input image resolution, following the variable-length tokenization paradigm used in recent VLMs [[2](#bib.bib43)].

Table 2: For text recognition, integrating MonkeyOCRv2 into the representative CRNN and the leading PARSeq models consistently improves performance across English text (Union14M-Benchmark), Chinese text (Chinese Benchmark), and occluded scene text benchmarks. PARSeq with MonkeyOCRv2 achieves state-of-the-art performance on all three benchmarks. Overall denotes the average performance across the three benchmarks. All results are cited from SVTRv2 except MonkeyOCRv2.

|  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Overall | Union14M-Benchmark [[40](#bib.bib31)] | | | | | | | | Chinese Benchmark [[127](#bib.bib32)] | | | | | Occlusion Scene  Text [[109](#bib.bib33)] |
| Avg | Artistic | Contextless | Curve | General | Multi Oriented | Multi Words | Saliency | Avg | Scene | Web | Document | Handwriting |
| ABINet [[27](#bib.bib97)] | 73.7 | 75.7 | 71.7 | 74.7 | 80.4 | 79.8 | 69.0 | 76.8 | 77.6 | 70.3 | 66.6 | 63.2 | 98.2 | 53.1 | 75.0 |
| MAERec [[40](#bib.bib31)] | 81.6 | 85.2 | 79.0 | 84.2 | 89.1 | 84.6 | 87.1 | 85.9 | 86.3 | 83.1 | 84.4 | 83.0 | 99.5 | 65.6 | 76.4 |
| CPPD [[22](#bib.bib98)] | 81.1 | 81.9 | 76.5 | 82.9 | 86.2 | 83.5 | 78.7 | 81.9 | 83.5 | 81.7 | 82.7 | 82.4 | 99.4 | 62.3 | 79.6 |
| IGTR-AR [[23](#bib.bib99)] | 81.0 | 84.9 | 77.0 | 82.4 | 90.4 | 84.4 | 91.2 | 84.0 | 84.7 | 81.7 | 82.0 | 81.7 | 99.5 | 63.8 | 76.3 |
| SMTR [[21](#bib.bib100)] | 80.4 | 85.0 | 76.8 | 83.9 | 89.1 | 83.7 | 87.7 | 89.3 | 84.6 | 82.7 | 83.4 | 83.0 | 99.3 | 65.1 | 73.5 |
| SVTRv2 [[24](#bib.bib30)] | 83.1 | 86.1 | 79.3 | 86.1 | 90.6 | 85.1 | 89.0 | 86.7 | 86.2 | 83.3 | 83.5 | 83.3 | 99.5 | 67.0 | 80.0 |
| CRNN [[91](#bib.bib13)] (ResNet [[35](#bib.bib127)]) | 58.7 | 49.2 | 51.2 | 62.3 | 48.1 | 68.2 | 13.0 | 60.4 | 41.4 | 68.8 | 63.8 | 68.2 | 97.0 | 46.1 | 58.0 |
| CRNN (MonkeyOCRv2-S) | 67.3 | 65.2 | 63.7 | 73.0 | 71.1 | 74.5 | 28.6 | 72.1 | 73.4 | 74.2 | 73.0 | 74.9 | 96.9 | 51.8 | 62.4 |
| PARSeq [[4](#bib.bib14)] (ViT [[20](#bib.bib128)]) | 82.2 | 84.3 | 76.5 | 83.4 | 87.6 | 84.9 | 88.8 | 84.3 | 84.4 | 82.4 | 84.2 | 82.8 | 99.5 | 63.0 | 79.9 |
| PARSeq (MonkeyOCRv2-S) | 84.3 | 87.6 | 78.6 | 86.4 | 92.1 | 85.4 | 93.9 | 88.7 | 87.7 | 83.7 | 84.6 | 83.2 | 99.5 | 67.3 | 81.5 |

## 4 Evaluation on Downstream Tasks

To validate the effectiveness of MonkeyOCRv2, we first evaluate it on five representative document-related tasks:
text recognition, formula recognition, text detection, document tampering detection, and overlapping text segmentation.
Simply replacing the original visual encoder with MonkeyOCRv2 consistently improves performance across all tasks. We further demonstrate its effectiveness on two more challenging tasks, document parsing and document understanding.
Across all downstream tasks, only the pretrained vision encoder $E\_{v}$ is transferred; the vision decoder and text decoder used during pre-training are discarded. For document parsing and document understanding the encoder is kept frozen, isolating the contribution of the pretrained representation, whereas for the remaining five tasks it is fine-tuned under each system’s original protocol.
Throughout this paper, all reported performance differences are absolute
rather than relative and are expressed in percentage points (written with
the % sign for brevity). When averaging over benchmarks with heterogeneous scales, OCRBench [[66](#bib.bib11)] is normalized to a 0–100 range by dividing by 10, and thus no single benchmark dominates the mean. Unless otherwise specified, all results except those involving MonkeyOCRv2 are taken directly from the original papers or the official repositories.

Table 3: For formula recognition, integrating MonkeyOCRv2 into UniMERNet-T yields consistent performance gains across three benchmarks: OmniDocBench 1.6 for formulas from diverse document types, MathWriting for irregular handwritten expressions, and UniMER-Test with four subsets covering printed, handwritten and screen-capture scenarios. ExpRate denotes the percentage of expressions exactly matching the ground truth. The results of Pix2tex, Texify and UniMERNet on UniMER-Test are cited from UniMERNet.

|  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Params | Overall | | OmniDocBench 1.6 [[78](#bib.bib50)] | | MathWriting [[28](#bib.bib51)] | | Simple Printed  Expressions [[34](#bib.bib16)] | | Complex Printed  Expressions [[34](#bib.bib16)] | | Handwritten  Expressions [[34](#bib.bib16)] | | Screen Capture  Expressions [[34](#bib.bib16)] | |
| CDM | ExpRate | CDM | ExpRate | CDM | ExpRate | CDM | ExpRate | CDM | ExpRate | CDM | ExpRate | CDM | ExpRate |
| Pix2tex1 | 25.5M | 53.8 | 23.3 | 69.4 | 27.0 | 0.4 | 0.0 | 96.2 | 72.4 | 64.9 | 7.1 | 24.5 | 0.6 | 67.6 | 32.8 |
| Texify2 | 312M | 67.3 | 40.4 | 76.5 | 46.4 | 26.6 | 2.0 | 98.5 | 91.0 | 70.4 | 28.2 | 52.7 | 23.6 | 79.3 | 51.3 |
| UniMERNet-B [[34](#bib.bib16)] | 325M | 89.5 | 64.5 | 90.4 | 59.5 | 63.8 | 12.3 | 99.1 | 93.3 | 96.0 | 80.5 | 94.0 | 64.3 | 93.7 | 77.0 |
| UniMERNet-S [[34](#bib.bib16)] | 202M | 89.8 | 63.9 | 90.1 | 59.1 | 65.9 | 12.7 | 99.1 | 93.4 | 95.9 | 77.7 | 93.7 | 63.9 | 94.1 | 76.9 |
| UniMERNet-T [[34](#bib.bib16)] (Swin [[68](#bib.bib62)]) | 107M | 89.4 | 61.8 | 89.9 | 57.2 | 65.6 | 12.9 | 99.1 | 92.3 | 94.9 | 69.9 | 93.3 | 61.9 | 93.8 | 76.6 |
| UniMERNet-T (MonkeyOCRv2-S) | 110M | 90.9 | 66.4 | 90.8 | 61.1 | 70.8 | 16.2 | 99.2 | 93.8 | 96.1 | 79.2 | 94.3 | 69.5 | 94.0 | 78.6 |

* 1

  Pix2tex: https://github.com/lukas-blecher/LaTeX-OCR
* 2

  Texify: https://github.com/VikParuchuri/texify

### 4.1 Text Recognition

Text recognition aims to recognize the textual content in images.
We adopt the representative CRNN [[91](#bib.bib13)] and the leading PARSeq [[4](#bib.bib14)], and replace their original visual encoders with MonkeyOCRv2-S, which is comparable in parameter count to the encoders it replaces, keeping the rest unchanged.
Following the protocol of SVTRv2 [[24](#bib.bib30)], we train the models separately on Union14M [[40](#bib.bib31)] and a Chinese text recognition dataset [[127](#bib.bib32)].

Datasets. Following SVTRv2, we evaluate our model on three benchmarks: (1) Union14M-Benchmark [[40](#bib.bib31)], comprising seven challenging subsets: Curve, Multi-Oriented, Artistic, Contextless, Salient, Multi-Words, and General; (2) Chinese benchmark [[127](#bib.bib32)], consisting of Scene, Web, Document, and Handwriting subsets; and (3) the occluded scene text benchmark [[109](#bib.bib33)] (OST), containing both weakly and heavily occluded scene text images.
We also evaluate our model on the common benchmarks (IC13 [[42](#bib.bib34)], SVT [[104](#bib.bib35)], IIIT5K [[75](#bib.bib36)], IC15 [[41](#bib.bib37)], SVTP [[81](#bib.bib38)], and CUTE80 [[88](#bib.bib39)]). PARSeq with MonkeyOCRv2 achieves an average accuracy of 96.8% across the six datasets, surpassing the previous state-of-the-art SVTRv2 (96.6%), as shown in App. [C](#A3 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"). However, since performance on these benchmarks is largely saturated, we focus our analysis on the three more challenging benchmarks described above.

Results. As shown in Tab. [2](#S3.T2 "Table 2 ‣ Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), MonkeyOCRv2 consistently improves both CRNN and PARSeq across all benchmarks. On the challenging English Union14M benchmark, replacing the visual encoder with MonkeyOCRv2 brings a 16.0% absolute average accuracy gain for CRNN and a 3.3% gain for PARSeq, which reaches 87.6% accuracy, 1.5% above the previous best SVTRv2 (86.1%). On the multi-scene Chinese benchmark, MonkeyOCRv2 demonstrates strong cross-domain generalization, improving CRNN and PARSeq by 5.4% and 1.3% on average, respectively. It also improves performance on the occluded scene text benchmark, yielding 4.4% and 1.6% gains for CRNN and PARSeq. Overall, MonkeyOCRv2 consistently improves recognition across diverse text scenarios, and PARSeq equipped with MonkeyOCRv2 achieves the best overall performance, outperforming previous state-of-the-art methods.

### 4.2 Formula Recognition

Formula recognition aims to convert formula images into structured LaTeX sequences. Unlike text recognition, it is more challenging as it requires capturing complex spatial relationships, such as the vertical arrangement between formula symbols. We build upon the widely used UniMERNet-T [[34](#bib.bib16)], replacing its original vision encoder pretrained on 16M in-house data with MonkeyOCRv2-S, while keeping the rest of the model architecture and training configuration unchanged.

Datasets. We follow the training pipeline and CDM evaluation metric [[103](#bib.bib52)] of UniMERNet [[34](#bib.bib16)]. Since UniMERNet leverages 16M unreleased in-house samples for additional pre-training, we exclude this closed pre-training stage and only adopt its public fine-tuning configuration on the UniMER-1M dataset. We conduct evaluations on three widely used mathematical expression recognition benchmarks: (1) OmniDocBench 1.6 [[78](#bib.bib50)]: A multi-scene document benchmark collected from various PDF files, annotated with LaTeX labels for embedded formula regions. We crop formula regions via the provided bounding boxes for evaluation. (2) MathWriting [[28](#bib.bib51)]: A handwritten mathematical expression benchmark consisting of real handwritten and synthetic formula samples, targeting irregular handwritten formula recognition. (3) UniMER-Test [[34](#bib.bib16)]: The official test set of the UniMER suite for real-world mathematical expression recognition. It contains four fine-grained subsets
with differing difficulty levels and scenarios: Simple Printed Expressions, Complex Printed Expressions, Handwritten Expressions, and Screen Capture Expressions.

Results. As shown in Tab. [3](#S4.T3 "Table 3 ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), replacing UniMERNet-T’s original Swin Transformer encoder (pretrained on their 16M in-house data) with MonkeyOCRv2 yields consistent gains across benchmarks. On OmniDocBench 1.6, which evaluates formulas from diverse document types, MonkeyOCRv2 improves CDM by 0.9% and ExpRate by 3.9% absolute, demonstrating strong generalization on real-world document formula scenarios. On MathWriting, the benchmark for irregular handwritten expressions, MonkeyOCRv2 brings more notable improvements: CDM increases by 5.2% and ExpRate by 3.3%, reflecting its enhanced ability to capture fine-grained text features. On
UniMER-Test, MonkeyOCRv2 achieves consistent improvements across four subsets, with particularly large gains on challenging scenarios such as Complex Printed Expressions and Handwritten Expressions, where ExpRate improves by 9.3% and 7.6%, respectively. Overall, with only 110M parameters, our model surpasses the larger 325M UniMERNet-B,
demonstrating that a stronger document-oriented visual encoder can compensate for reduced model capacity.

Figure 4: For text detection, MonkeyOCRv2 consistently delivers robust performance gains on ICDAR2015 [[41](#bib.bib37)], ArT [[13](#bib.bib117)], Total-Text [[14](#bib.bib95)], and CTW1500 [[65](#bib.bib96)] with DBNet [[59](#bib.bib104)], PSENet [[108](#bib.bib116)], and DPText-DETR [[125](#bib.bib12)]. It outperforms both the original ImageNet-pretrained encoder and oCLIP [[121](#bib.bib24)], a visual encoder pretrained for text detection. All results are reproduced by us.

### 4.3 Text Detection

Text detection aims to localize textual regions in unconstrained natural scene images. Since the task requires multi-scale feature representation to handle texts with varying sizes, we replace the original visual encoders of baseline methods with MonkeyOCRv2-AS.

Datasets. We evaluate on four widely used scene text detection benchmarks: (1) ICDAR 2015 [[41](#bib.bib37)]: A scene text benchmark featuring multi-oriented and distorted text captured under unconstrained real-world conditions; (2) ArT [[13](#bib.bib117)]: An arbitrary-shaped scene text benchmark featuring diverse text shapes, including horizontal, multi-oriented, and curved text. (3) Total-Text [[14](#bib.bib95)]: A curved scene text benchmark containing horizontal, multi-oriented, and curved text instances, designed to evaluate models on diverse text orientations and irregular text shapes; (4) CTW1500 [[65](#bib.bib96)]: A curved scene text benchmark covering diverse scenarios, including indoor/outdoor scenes, blurred and perspective-distorted text, and multilingual text.

Training Settings.
We verify the effectiveness of our encoder on two representative detection models, DBNet [[59](#bib.bib104)] and PSENet [[108](#bib.bib116)], as well as the leading DPText-DETR [[125](#bib.bib12)] model. For each detector, we compare three visual backbones under identical settings: the original ImageNet-pretrained encoder; oCLIP [[121](#bib.bib24)], a visual encoder pretrained for text detection; and MonkeyOCRv2. To ensure fairness, all models are fine-tuned directly on the target detection datasets without any additional text detection pre-training.

Table 4: Effectiveness of MonkeyOCRv2 on document tampering detection. \* denotes models trained by us using the ViTAEv2 [[132](#bib.bib66)] visual encoder pretrained with DeepSolo [[126](#bib.bib58)], configured to have a comparable number of parameters to MonkeyOCRv2-AS. All other results are cited from FFDN.

|  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Method | Param. | Overall | | DocTamper-Test | | | | DocTamper-FCD | | | | DocTamper-SCD | | | |
| IoU | F | IoU | P | R | F | IoU | P | R | F | IoU | P | R | F |
| PSCC-Net [[61](#bib.bib64)] | 5M | 13.7 | 31.3 | 17.0 | 25.0 | 83.0 | 39.0 | 13.0 | 19.0 | 82.0 | 30.0 | 11.0 | 15.0 | 83.0 | 25.0 |
| UperNet [[117](#bib.bib63)] | 67M | 49.3 | 54.0 | 70.0 | 66.0 | 60.0 | 62.0 | 30.0 | 57.0 | 35.0 | 43.0 | 48.0 | 57.0 | 58.0 | 57.0 |
| CAT-Net [[46](#bib.bib55)] | 114M | 67.3 | 71.0 | 78.0 | 75.0 | 69.0 | 72.0 | 66.0 | 85.0 | 70.0 | 76.0 | 58.0 | 65.0 | 65.0 | 65.0 |
| Swin-UPer [[68](#bib.bib62)] | 81M | 66.7 | 71.7 | 79.0 | 75.0 | 72.0 | 73.0 | 64.0 | 80.0 | 70.0 | 75.0 | 57.0 | 66.0 | 68.0 | 67.0 |
| SegFormer [[118](#bib.bib89)] | 85M | 70.3 | 74.0 | 81.0 | 77.0 | 74.0 | 75.0 | 69.0 | 82.0 | 74.0 | 78.0 | 61.0 | 68.0 | 70.0 | 69.0 |
| Mask2Former [[9](#bib.bib59)] | 69M | 69.7 | 78.0 | 84.0 | 82.0 | 83.0 | 82.0 | 66.0 | 81.0 | 75.0 | 78.0 | 59.0 | 70.0 | 79.0 | 74.0 |
| ConvNeXt [[69](#bib.bib65)] | 122M | 69.7 | 75.3 | 84.0 | 81.0 | 78.0 | 79.0 | 62.0 | 76.0 | 71.0 | 74.0 | 63.0 | 71.0 | 74.0 | 73.0 |
| ConvNeXtV2 [[114](#bib.bib61)] | 121M | 72.7 | 77.7 | 86.0 | 82.0 | 79.0 | 81.0 | 65.0 | 79.0 | 75.0 | 77.0 | 67.0 | 74.0 | 76.0 | 75.0 |
| InternImage [[107](#bib.bib54)] | 128M | 73.3 | 77.7 | 84.0 | 81.0 | 77.0 | 79.0 | 72.0 | 83.0 | 79.0 | 81.0 | 64.0 | 73.0 | 74.0 | 73.0 |
| ASC-Former [[71](#bib.bib60)] | 80M | 68.2 | 80.8 | 81.5 | 91.8 | 87.8 | 89.8 | 61.3 | 74.9 | 77.1 | 76.0 | 61.9 | 78.0 | 75.0 | 76.5 |
| DTD [[84](#bib.bib57)] | 66M | 77.0 | 79.7 | 84.0 | 81.0 | 77.0 | 79.0 | 79.0 | 88.0 | 82.0 | 85.0 | 68.0 | 75.0 | 76.0 | 75.0 |
| FFDN\* [[8](#bib.bib56)] (ViTAEv2 [[132](#bib.bib66)]) | 69M | 70.7 | 82.7 | 69.4 | 76.2 | 88.7 | 82.0 | 79.0 | 92.5 | 84.4 | 88.3 | 63.6 | 79.1 | 76.5 | 77.8 |
| FFDN (MonkeyOCRv2-AS) | 71M | 78.2 | 87.5 | 87.4 | 94.8 | 91.8 | 93.3 | 79.9 | 90.4 | 87.4 | 88.9 | 67.2 | 81.0 | 79.8 | 80.4 |

Results. Fig. [4](#S4.F4 "Figure 4 ‣ 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") summarizes the detection results on four benchmarks. MonkeyOCRv2 consistently improves F-measure across all datasets and detector architectures, demonstrating stronger compatibility and robustness than both the ImageNet-pretrained encoder and the text-specific oCLIP encoder. On the ICDAR 2015 benchmark, replacing the ImageNet-pretrained encoder with MonkeyOCRv2 in DBNet improves F-measure from 85.0 to 88.5, and further surpasses oCLIP by 1.1%, highlighting the superior feature representation of MonkeyOCRv2. On the challenging ArT arbitrary-shaped text benchmark, MonkeyOCRv2 improves DPText-DETR by 3.1% in F-measure, while oCLIP shows limited compatibility with this modern DETR-based detector, further demonstrating the robustness of MonkeyOCRv2. On the Total-Text curved text benchmark, MonkeyOCRv2 improves DBNet by 3.3% over the ImageNet-pretrained encoder. For the stronger DPText-DETR, oCLIP fails to provide improvements, whereas MonkeyOCRv2 achieves a 2.7% F-measure gain. On CTW1500, MonkeyOCRv2 boosts F-measure by 3.7% and 3.2% for PSENet and DPText-DETR, respectively.
Overall, MonkeyOCRv2 consistently delivers robust improvements across diverse datasets and architectures, whereas the gains of oCLIP fail to transfer to the modern DETR-based detector.

### 4.4 Overlapping Text Segmentation

Overlapping text segmentation aims to predict pixel masks for the occluding text, the occluded text, and their overlap region. Since the task requires fine-grained multi-scale feature representation to distinguish text boundaries and handle occlusions of varying scales, we replace the original visual backbones of baseline models with MonkeyOCRv2-AS.

Datasets. We evaluate on the MOT dataset [[62](#bib.bib94)], which contains Chinese and English overlapping-text samples from diverse real-world scenarios, including printed documents, receipts, artistic text, and doorplates.

Table 5: 
Effectiveness of MonkeyOCRv2 on overlapping text segmentation. mIoUText denotes
the mean IoU over the occlusion, occluded, and overlap regions. All results are cited from MOTS except MonkeyOCRv2.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| Model | mIoUText | IoUOcclusion | IoUOccluded | IoUOverlap |
| Unet [[89](#bib.bib86)] | 62.2 | 80.2 | 65.7 | 40.7 |
| Deeplab v3 [[7](#bib.bib87)] | 67.9 | 83.2 | 71.2 | 49.3 |
| OCRNet [[130](#bib.bib88)] | 65.8 | 81.0 | 68.5 | 47.8 |
| Segformer [[118](#bib.bib89)] | 69.0 | 83.6 | 74.1 | 49.3 |
| MaskFormer [[10](#bib.bib90)] | 68.4 | 83.5 | 70.3 | 51.4 |
| TexRNet [[120](#bib.bib91)] | 68.9 | 84.2 | 73.2 | 49.3 |
| EAFormer [[128](#bib.bib92)] | 69.1 | 83.8 | 74.2 | 50.5 |
| WASNet [[119](#bib.bib93)] | 70.8 | 84.8 | 74.4 | 53.1 |
| Mask2Former [[9](#bib.bib59)] (ResNet) | 70.3 | 84.7 | 73.3 | 52.8 |
| Mask2Former (MonkeyOCRv2-AS) | 76.6 | 88.6 | 83.4 | 57.7 |
| MOTS [[62](#bib.bib94)] (ResNet) | 72.6 | 85.2 | 77.5 | 54.9 |
| MOTS (MonkeyOCRv2-AS) | 76.9 | 88.6 | 82.6 | 59.4 |

Training Details.
We integrate MonkeyOCRv2 into the widely used Mask2Former [[9](#bib.bib59)] and MOTS [[62](#bib.bib94)].
For each model, we replace the original backbone with MonkeyOCRv2 of comparable parameter scale, while keeping all other configurations and hyperparameters identical to the original papers for fair comparison.

Results. As shown in Tab. [5](#S4.T5 "Table 5 ‣ 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), MonkeyOCRv2 consistently improves performance across all metrics for both baseline models. For
Mask2Former, the mIoUText rises from 70.3% to 76.6%, a 6.3% gain.
For MOTS,
the mIoUText increases from 72.6% to 76.9%, with a 4.3% improvement. Our model achieves the best performance among all compared methods, demonstrating the effectiveness of MonkeyOCRv2 as a visual backbone for overlapping text segmentation.

### 4.5 Document Tampering Detection

Document tampering detection aims to localize manipulated regions in document images. Since the task requires fine-grained artifact perception to identify subtle tampering traces, we replace the original visual encoder of the baseline model with MonkeyOCRv2-AS.

Datasets. We conduct experiments on the DocTamper benchmark [[84](#bib.bib57)], which consists of one standard test set and two cross-domain test sets: (1) DocTamper-Test:
The standard test set, whose data distribution and document styles match the training set, for in-domain evaluation;
(2) DocTamper-FCD: First cross-domain test subset with document textures and layouts
entirely different from the training data
to verify generalization; (3) DocTamper-SCD: Second cross-domain test subset with document scenes and styles greatly divergent from training samples for strict generalization testing.

Training Settings. We adopt the state-of-the-art FFDN [[8](#bib.bib56)] as the baseline framework. To fairly compare the representation capacity of different backbones, we follow the original FFDN training protocol and replace its visual encoder with two text-centric encoders of comparable parameters: the DeepSolo-pretrained ViTAEv2 [[126](#bib.bib58)] and our MonkeyOCRv2. All experiments follow the official DocTamper evaluation protocol, and we report IoU, Precision, Recall, and F1-score as evaluation metrics.

Results. As shown in Tab. [4](#S4.T4 "Table 4 ‣ 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), replacing the visual encoder of FFDN with MonkeyOCRv2 consistently improves performance across all three test sets, outperforming the DeepSolo-pretrained ViTAEv2 backbone and achieving state-of-the-art overall results. On the standard DocTamper-Test set, our method achieves 87.4% IoU and 93.3% F1-score, with an 11.3% absolute F1 gain over the baseline, demonstrating strong fine-grained tampering localization ability. On the DocTamper-FCD cross-domain set, MonkeyOCRv2 reaches the best F1-score of 88.9%, maintaining robust performance under font and format domain shifts. On the DocTamper-SCD cross-domain set, our method also obtains the highest F1-score of 80.4%, verifying favorable generalization capability across scene-level domain discrepancies. These results confirm that MonkeyOCRv2 provides high-quality document visual representations, and delivers stable improvements for both in-domain and cross-domain document tampering detection.

Table 6: 
Performance comparison on MDPBench [[56](#bib.bib26)], a challenging multilingual document parsing benchmark.
MonkeyOCRv2-B-Parsing outperforms all other open-source models, with its vision encoder having only $1/11$ the parameters of the previous state-of-the-art dots.mocr. All results are under the official MDPBench evaluation protocol.

|  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Total  Params | ViT  Params | LLM  Params | All | Digit. | Photo. | Latin | Non-Latin |
| Closed-source VLMs | | | | | | | | |
| GPT-5.21 | – | – | – | 68.6 | 85.6 | 63.0 | 75.2 | 61.1 |
| Claude-Sonnet-4.62 | – | – | – | 73.1 | 85.0 | 69.3 | 79.2 | 66.2 |
| Doubao-2.0-pro3 | – | – | – | 74.2 | 78.9 | 72.8 | 75.7 | 72.5 |
| Gemini-3-pro4 | – | – | – | 86.4 | 90.4 | 85.1 | 88.4 | 84.1 |
| Open-source VLMs | | | | | | | | |
| InternVL-3.5-8B [[106](#bib.bib108)] | 8.3B | 0.3B | 8B | 42.7 | 59.7 | 37.0 | 53.4 | 30.6 |
| MinerU-2.5 [[76](#bib.bib42)] | 1.2B | 0.7B | 0.5B | 46.3 | 61.9 | 40.8 | 63.0 | 27.4 |
| DeepSeek-OCR [[112](#bib.bib6)] | 3.4B | 0.4B | 3B | 51.8 | 80.7 | 42.2 | 54.5 | 48.9 |
| MonkeyOCR-pro-3B [[57](#bib.bib18)] | 3.7B | 0.7B | 3B | 52.2 | 68.0 | 47.0 | 65.1 | 37.6 |
| Nanonets-OCR-s5 | 3.7B | 0.7B | 3B | 63.7 | 78.8 | 58.7 | 71.3 | 55.0 |
| Nanonets-OCR2-3B6 | 3.7B | 0.7B | 3B | 64.2 | 79.2 | 59.3 | 71.4 | 56.2 |
| Qwen3.5-Instruct-9B7 | 9.7B | 0.7B | 9B | 65.7 | 74.8 | 62.7 | 72.5 | 58.2 |
| GLM-OCR [[26](#bib.bib113)] | 0.9B | 0.4B | 0.5B | 67.3 | 77.9 | 63.7 | 78.7 | 54.3 |
| Qwen3-VL-Instruct-8B [[1](#bib.bib28)] | 8.3B | 0.3B | 8B | 68.3 | 78.4 | 65.0 | 73.6 | 62.5 |
| HunyuanOCR [[97](#bib.bib112)] | 1.0B | 0.4B | 0.6B | 68.3 | 80.2 | 64.3 | 72.4 | 63.7 |
| PaddleOCR-VL [[16](#bib.bib20)] | 0.9B | 0.6B | 0.3B | 69.6 | 87.6 | 63.6 | 72.1 | 66.7 |
| olmOCR2 [[83](#bib.bib111)] | 7.7B | 0.7B | 7B | 70.4 | 79.9 | 67.2 | 76.7 | 63.3 |
| MinerU-2.5-pro [[102](#bib.bib109)] | 1.2B | 0.7B | 0.5B | 71.0 | 86.2 | 66.1 | 74.6 | 67.0 |
| PaddleOCR-VL-1.6 [[136](#bib.bib110)] | 0.9B | 0.6B | 0.3B | 75.0 | 82.8 | 72.6 | 78.0 | 71.6 |
| HunyuanOCR-1.5 [[50](#bib.bib129)] | 1.0B | 0.4B | 0.6B | 76.8 | 86.2 | 73.6 | 79.7 | 73.5 |
| Kimi-K2.5 [[98](#bib.bib107)] | 1.0T | 0.4B | 1T | 77.5 | 85.0 | 75.0 | 81.6 | 72.9 |
| PaddleOCR-VL-1.5 [[15](#bib.bib19)] | 0.9B | 0.6B | 0.3B | 78.3 | 87.4 | 75.2 | 81.2 | 74.9 |
| chandra-ocr-28 | 5.3B | 0.5B | 4.8B | 79.7 | 87.8 | 77.1 | 82.7 | 76.4 |
| dots.mocr [[137](#bib.bib53)] | 3.0B | 1.2B | 1.8B | 80.5 | 90.5 | 77.2 | 81.7 | 79.2 |
| MonkeyOCRv2-S-Parsing | 0.6B | 0.03B | 0.6B | 82.5 | 87.9 | 80.7 | 83.2 | 81.7 |
| MonkeyOCRv2-B-Parsing | 0.7B | 0.1B | 0.6B | 83.3 | 88.1 | 81.7 | 84.2 | 82.1 |

* 1

  GPT-5.2: https://chat.openai.com
* 2

  Claude-Sonnet-4.6: https://www.anthropic.com/claude
* 3

  Doubao-2.0-pro: https://research.doubao.com
* 4

  Gemini-3-pro: https://blog.google/innovation-and-ai/technology/developers-tools/gemini-3-pro-vision
* 5

  Nanonets-OCR-s: https://nanonets.com/research/nanonets-ocr-s
* 6

  Nanonets-OCR2-3B: https://nanonets.com/research/nanonets-ocr-2
* 7

  Qwen3.5-Instruct-9B: https://qwen.ai/blog?id=qwen3.5
* 8

  chandra-ocr-2: https://www.datalab.to/blog/chandra-2

Table 7: Comprehensive evaluation on OmniDocBench 1.6 [[78](#bib.bib50)], which contains only Chinese and English documents. MonkeyOCRv2-Parsing achieves competitive performance even with a frozen vision encoder and without any additional task-specific post-training. All results are cited from OmniDocBench 1.6 except MonkeyOCRv2

|  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Methods | Unfreeze  ViT | Post-  Training | Overall$\uparrow$ | TextEdit$\downarrow$ | FormulaCDM$\uparrow$ | TableTEDS$\uparrow$ | TableTEDS-S$\uparrow$ | Reading OrderEdit$\downarrow$ |
| Nanonets-OCR-s1 | ✓ | ✗ | 83.61 | 0.108 | 81.46 | 80.18 | 84.51 | 0.213 |
| InternVL3.5-241B [[106](#bib.bib108)] | ✓ | ✗ | 83.76 | 0.130 | 89.95 | 74.35 | 79.78 | 0.215 |
| Kimi K2.5 [[98](#bib.bib107)] | ✓ | ✗ | 84.53 | 0.107 | 83.50 | 80.76 | 84.00 | 0.211 |
| olmOCR [[82](#bib.bib17)] | ✓ | ✗ | 85.74 | 0.139 | 88.10 | 83.00 | 87.17 | 0.216 |
| GPT-5.22 | - | - | 86.59 | 0.114 | 88.21 | 82.95 | 87.93 | 0.193 |
| MonkeyOCR-pro-3B [[57](#bib.bib18)] | ✗ | ✗ | 88.57 | 0.074 | 88.74 | 84.35 | 88.62 | 0.189 |
| Qwen3-VL-235B [[1](#bib.bib28)] | ✓ | ✗ | 89.78 | 0.063 | 92.55 | 83.07 | 86.75 | 0.166 |
| HunyuanOCR [[97](#bib.bib112)] | ✓ | ✓ | 89.95 | 0.088 | 87.68 | 91.01 | 93.23 | 0.171 |
| DeepSeek-OCR 2 [[113](#bib.bib123)] | ✓ | ✗ | 90.25 | 0.050 | 91.84 | 83.89 | 87.75 | 0.144 |
| dots.ocr [[55](#bib.bib27)] | ✓ | ✗ | 90.77 | 0.048 | 89.95 | 87.18 | 90.58 | 0.138 |
| Gemini-3-pro3 | - | - | 92.91 | 0.064 | 95.99 | 89.15 | 92.96 | 0.165 |
| HunyuanOCR-1.5 [[50](#bib.bib129)] | ✓ | ✓ | 94.74 | 0.039 | 94.50 | 93.67 | 94.71 | 0.129 |
| GLM-OCR [[26](#bib.bib113)] | ✓ | ✓ | 95.22 | 0.044 | 97.18 | 92.83 | 95.39 | 0.133 |
| MinerU2.5-pro [[102](#bib.bib109)] | ✓ | ✓ | 95.75 | 0.036 | 97.45 | 93.42 | 95.92 | 0.120 |
| PaddleOCR-VL-1.6 [[136](#bib.bib110)] | ✓ | ✓ | 96.33 | 0.033 | 97.49 | 94.76 | 97.11 | 0.127 |
| MonkeyOCRv2-S-Parsing | ✗ | ✗ | 90.90 | 0.055 | 90.57 | 87.59 | 90.64 | 0.134 |
| MonkeyOCRv2-B-Parsing | ✗ | ✗ | 91.57 | 0.053 | 91.83 | 88.24 | 91.38 | 0.131 |

* 1

  Nanonets-OCR-s: https://nanonets.com/research/nanonets-ocr-s
* 2

  GPT-5.2: https://chat.openai.com
* 3

  Gemini-3-pro: https://blog.google/innovation-and-ai/technology/developers-tools/gemini-3-pro-vision

### 4.6 Document Parsing

Document parsing aims to systematically convert the complex multimodal content of document images into structured information. Following the prevailing paradigm, we combine our frozen visual encoder with a large language model to build MonkeyOCRv2-Parsing, a 0.7B document parsing model.

Architecture. The architecture comprises three components: a vision encoder, an MLP projector, and a large language model (LLM).
We instantiate the vision encoder with either MonkeyOCRv2-S or MonkeyOCRv2-B, yielding MonkeyOCRv2-S-Parsing and MonkeyOCRv2-B-Parsing, and adopt Qwen3-0.6B [[122](#bib.bib29)] as the LLM.
Given a document image, MonkeyOCRv2-Parsing first predicts the coordinates and categories of document elements in natural reading order, providing an explicit layout structure for subsequent extraction. Each detected element is then cropped by its predicted bounding box and fed back to MonkeyOCRv2-Parsing with a task-specific prompt for parallel content recognition. Finally, the recognized elements are assembled according to the predicted reading order into the structured document output.

Training Details. The parsing model is trained in two stages. In the first stage, we train only the MLP projector for vision-language alignment with a learning rate of $2\times 10^{-4}$. In the second stage, we train the MLP and the LLM jointly with a learning rate of $2\times 10^{-5}$. The vision encoder remains frozen throughout. We cap the input at $1280$ visual tokens, each corresponding to a $28\times 28$ pixel patch, set the maximum sequence length to $16{,}384$, and use a global batch size of $256$. The model is trained for one epoch in approximately $6$–$7$ days on $64$ NVIDIA A800 GPUs.

Evaluation. We evaluate primarily on MDPBench [[56](#bib.bib26)], which spans both digital-born and photographed documents across 17 languages. We choose it because its joint coverage of photographed inputs and non-Latin scripts represents precisely the regime where fine-grained character-level perception determines accuracy, making it a discriminative testbed for the capability targeted in this paper.
While MDPBench originates from the same research line as our prior benchmarks, the encoder, the LLM, and the data pipeline evaluated here are independent of its construction, and we additionally report on OmniDocBench 1.6 below for cross-benchmark calibration.
As shown in Tab. [6](#S4.T6 "Table 6 ‣ 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), MonkeyOCRv2-Parsing attains the best result among all open-source models, raising the MDPBench overall score from $80.5$ (the 3B dots.mocr) to $83.3$ and surpassing the 0.9B PaddleOCR-VL-1.6 ($75.0$), while its $0.1$B vision encoder is roughly $5$ and $11$ times smaller than those of PaddleOCR-VL-1.6 and dots.mocr, respectively.
We further report results on OmniDocBench 1.6 [[78](#bib.bib50)], as shown in Tab. [7](#S4.T7 "Table 7 ‣ 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"). MonkeyOCRv2-Parsing surpasses much larger general-purpose VLMs, including Qwen3-VL-235B, GPT-5.2, InternVL3.5-241B, and Kimi K2.5, but still lags behind
the
latest specialized document parsing models including GLM-OCR,
MinerU2.5-pro, PaddleOCR-VL-1.6, and HunyuanOCR-1.5.

Tab. [7](#S4.T7 "Table 7 ‣ 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") is a system-level comparison. The compared systems differ in training data, post-training, layout modules, region-refinement strategies, and inference pipelines; therefore, this comparison cannot identify the cause of the remaining performance gap or isolate the contribution of the visual encoder. We use the controlled comparison in Tab. [8](#S4.T8 "Table 8 ‣ 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), rather than Tab. [7](#S4.T7 "Table 7 ‣ 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), for encoder-level attribution.

### 4.7 Document Understanding

Document understanding aims to comprehend and answer questions about the visual content of scanned documents, tables, and charts. To isolate the effect of the visual backbone, we build VLMs that pair different vision encoders with the same Qwen3-1.7B [[122](#bib.bib29)] language model through an MLP projector, following the conventional VLM framework [[60](#bib.bib115)].

Training Details. Training proceeds in two stages. We first only train the MLP projector with a learning rate of $1\times 10^{-3}$, then jointly optimize the projector and the language model with a learning rate of $1\times 10^{-5}$. Both stages use a batch size of $128$, and the vision encoder is kept frozen throughout.

Evaluation. Following the standard setting [[67](#bib.bib22)], we evaluate our models on eight representative document VQA benchmarks:
DocVQA [[74](#bib.bib69)], InfoVQA [[73](#bib.bib73)], DeepForm (DF) [[96](#bib.bib70)], KLC [[94](#bib.bib74)], WTQ [[79](#bib.bib72)], ChartQA [[72](#bib.bib71)], DT-VQA [[134](#bib.bib75)] and OCRBench [[66](#bib.bib11)]. As shown in Tab. [8](#S4.T8 "Table 8 ‣ 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), all backbones are paired with the same Qwen3-1.7B LLM and trained on identical data, optimization schedules, and decoding procedures, while each encoder uses its native input configuration reported in App. [D](#A4 "Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
Under this controlled setting, the VLM equipped with MonkeyOCRv2-B consistently achieves stronger document-understanding performance than the other pretrained encoders, reaching an average score of 57.2 across the eight benchmarks. The strongest prior vision encoders in this comparison are OpenVision-B (44.0) and RADIOv2.5-B (37.5), both of which adopt generative or multi-teacher training paradigms that extend beyond pure global semantic alignment; nevertheless, MonkeyOCRv2 surpasses them by 13.2 and 19.7 absolute, respectively. Encoders primarily optimized for global semantics or region-level segmentation perform substantially worse, including SAM (25.2), SigLIP 2 (24.9), and DINOv3 (16.1).
Image reconstruction encourages the vision encoder to preserve additional fine-grained visual information that may be discarded under text-only pretraining.
Incorporating the MSE reconstruction loss improves performance by 1.0%. Furthermore, introducing edge- and distance-aware reconstruction losses enables better modeling of text strokes, yielding an additional 4.2% improvement.
Overall, these results demonstrate that MonkeyOCRv2 produces significantly stronger visual representations for document images, enabling more effective visual encoding of structured text, layouts, and semantic cues in complex document understanding scenarios.

Table 8: 
Controlled comparison of vision foundation models on document understanding.
All downstream components, training data, optimization settings, and decoding procedures are held fixed. The vision encoder is the only component intentionally varied; exact input resolutions, patch sizes, and visual-token counts are reported in App. [D](#A4 "Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
The proposed MonkeyOCRv2 achieves the best results across all benchmarks. oCLIP, DiT and ours are pretrained on document images. Baseline denotes pretraining without the image reconstruction objective. \* indicates the use of edge- and distance-aware reconstruction losses.

|  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Vision Encoder | Params | Overall | DocVQA [[74](#bib.bib69)] | InfoVQA [[73](#bib.bib73)] | DF [[96](#bib.bib70)] | KLC [[94](#bib.bib74)] | WTQ [[79](#bib.bib72)] | ChartQA [[72](#bib.bib71)] | DT-VQA [[134](#bib.bib75)] | OCRBench [[66](#bib.bib11)] |
| Frozen vision encoders paired with the same Qwen3-1.7B (controlled comparison) | | | | | | | | | | |
| CLIP-B [[85](#bib.bib1)] | 86M | 16.0 | 20.1 | 24.2 | 2.3 | 13.8 | 12.8 | 22.2 | 22.3 | 10.6 |
| SigLIP 2-B [[100](#bib.bib3)] | 93M | 24.9 | 27.0 | 23.5 | 3.1 | 16.7 | 17.4 | 35.0 | 41.5 | 35.1 |
| RADIOv2.5-B [[37](#bib.bib10)] | 98M | 37.5 | 60.3 | 31.2 | 29.9 | 30.4 | 29.7 | 51.1 | 44.2 | 23.1 |
| OpenVision-B [[53](#bib.bib7)] | 87M | 44.0 | 63.3 | 30.7 | 19.8 | 33.1 | 31.1 | 58.3 | 62.6 | 52.9 |
| DINOv3-B [[92](#bib.bib114)] | 86M | 16.1 | 26.5 | 20.8 | 5.6 | 13.2 | 14.0 | 28.9 | 15.8 | 3.9 |
| SAM-B [[44](#bib.bib4)] | 90M | 25.2 | 37.8 | 22.2 | 4.7 | 17.5 | 17.6 | 46.5 | 33.3 | 21.9 |
| SAM2-B [[87](#bib.bib119)] | 69M | 22.3 | 32.5 | 21.9 | 2.7 | 15.8 | 16.6 | 40.2 | 30.3 | 18.4 |
| oCLIP [[121](#bib.bib24)] | 24M | 12.4 | 14.8 | 19.5 | 1.4 | 7.4 | 11.4 | 17.9 | 19.2 | 7.4 |
| DiT [[51](#bib.bib102)] | 86M | 8.9 | 11.3 | 20.9 | 0.9 | 5.2 | 9.9 | 12.0 | 9.2 | 1.9 |
| MonkeyOCRv2-S (Baseline) | 28M | 50.7 | 70.5 | 37.0 | 60.6 | 35.2 | 36.7 | 57.4 | 57.3 | 50.7 |
| MonkeyOCRv2-S (MSE only) | 28M | 51.7 | 71.0 | 37.5 | 62.7 | 35.8 | 38.7 | 58.3 | 58.7 | 50.9 |
| MonkeyOCRv2-S\* | 28M | 55.9 | 79.3 | 44.5 | 65.1 | 37.6 | 43.0 | 62.0 | 63.1 | 52.2 |
| MonkeyOCRv2-B\* | 113M | 57.2 | 79.3 | 46.3 | 65.8 | 38.2 | 43.2 | 62.0 | 64.3 | 58.1 |

## 5 Discussion

![Refer to caption](images/fig_04.png)

Figure 5: Left: scrambled text recognition accuracy. Right: the accuracy gap between semantically coherent and scrambled text, where a smaller gap indicates weaker dependence on linguistic context under this controlled perturbation. Image reconstruction improves scrambled text recognition and narrows the semantic–scrambled accuracy gap, especially at low resolution.

### 5.1 Analysis of Dependence on Linguistic Context

High recognition accuracy on semantically coherent text does not necessarily imply strong visual perception, because a decoder can exploit linguistic context to recover visually ambiguous characters. To examine this effect, we construct two paired evaluation settings: semantically coherent text and randomly scrambled text. The former preserves natural linguistic context, whereas the latter removes most of it by shuffling characters, requiring the model to rely more heavily on character-level visual evidence. We progressively reduce the input resolution from 1288 to 448 and report two metrics in Fig. [5](#S5.F5 "Figure 5 ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"): scrambled-text recognition accuracy and the accuracy gap between semantically coherent and scrambled text. We use this gap as an operational proxy for dependence on linguistic context. Because character scrambling also introduces an out-of-distribution input distribution and may interact with tokenization and decoding, the gap should not be interpreted as a complete measure of hallucination or language-prior dependence.

The results show that existing VLMs become substantially less robust when linguistic context is removed, especially as the input resolution decreases. As the resolution drops from 1288 to 448, scrambled-text accuracy decreases by 38.5% absolute for PaddleOCR-VL-1.5, 56.8% for dots.mocr, and 51.8% for Qwen2.5-VL-3B. The semantic–scrambled accuracy gap also widens as the visual input is degraded. For example, the gap for PaddleOCR-VL-1.5 increases from 3.6% at full resolution to 31.0% at a resolution of 448. Under this controlled perturbation, the widening gap suggests that the model depends more heavily on linguistic context when the visual signal becomes weak.

MonkeyOCRv2-S-Parsing is more robust to resolution degradation, and the pixel-level reconstruction objective provides additional gains when linguistic context is removed. Without reconstruction, scrambled-text accuracy decreases from 99.7% to 55.4% as the resolution drops from 1288 to 448, corresponding to a reduction of 44.3% absolute. With reconstruction, the accuracy remains at 72.1% at the lowest resolution, reducing the drop to 27.6%. Correspondingly, the semantic–scrambled accuracy gap at a resolution of 448 decreases from 29.3% without reconstruction to 15.3% with reconstruction. These results are consistent with reconstruction preserving fine-grained visual details such as strokes, contours, and character structures. The benefit is smaller but remains consistent on semantically coherent text: at resolutions of 616, 504, and 448, reconstruction improves accuracy from 96.2% to 97.2%, 91.0% to 93.6%, and 84.7% to 87.4%, respectively.

Overall, these results provide evidence that pixel-level reconstruction improves robustness when linguistic context is unavailable by encouraging the encoder to preserve fine-grained visual information. Importantly, the scrambled-text metrics are measured on the full parsing pipeline rather than on the encoder in isolation. The smaller accuracy drop and narrower semantic–scrambled gap therefore indicate that the visual information retained by the encoder remains useful after language decoding. Nevertheless, these metrics are operational proxies rather than complete measures of hallucination, because character scrambling introduces distribution shift and may interact with tokenization and decoding.

### 5.2 Document Hallucination Evaluation on CHAOS-Bench

CHAOS-Bench [[50](#bib.bib129)] is a benchmark for evaluating document hallucination and output faithfulness. It constructs test samples by modifying one character in 2–3 selected words on each document page, turning them into visually observable but semantically meaningless words. Models are then required to parse the modified document images, and the benchmark measures whether these perturbed words are faithfully preserved in the output. The evaluation metric is the page-average recall of the perturbed words, which reflects the model’s ability to rely on visual evidence rather than language priors when the two are in conflict.

As shown in Tab. [9](#S5.T9 "Table 9 ‣ 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), MonkeyOCRv2-B-Parsing achieves the best performance, outperforming HunyuanOCR-1.5 by 3.7% and PaddleOCR-VL-1.6 by 11.9%. These results indicate that, compared with existing models, MonkeyOCRv2-B-Parsing relies more on visual evidence than language priors when recognizing text. Moreover, MonkeyOCRv2-S-Parsing also surpasses HunyuanOCR-1.5 by 0.5%. Compared with the baseline that uses a MonkeyOCRv2-S encoder pretrained without the image reconstruction objective, incorporating image reconstruction improves performance by 2.6%. This demonstrates that the image reconstruction objective helps preserve fine-grained visual evidence and mitigates the tendency of the visual encoder to learn semantic shortcuts during pretraining.

Table 9: 
Results on CHAOS-Bench [[50](#bib.bib129)].
We report the page-average recall of perturbed words, which measures output faithfulness when visual evidence conflicts with language priors. Higher is better.
*Baseline* denotes the model’s visual encoder is pretrained without image reconstruction. All other results are taken from CHAOS-Bench.

|  |  |  |
| --- | --- | --- |
| Model | Size | Page-average Recall $\uparrow$ |
| dots.ocr [[55](#bib.bib27)] | 3B | 3.0 |
| GLM-OCR [[26](#bib.bib113)] | 1B | 5.8 |
| PaddleOCR-VL-1.6 [[136](#bib.bib110)] | 0.9B | 6.0 |
| DeepSeek-OCR 2 [[113](#bib.bib123)] | 3B | 6.3 |
| MinerU2.5Pro [[102](#bib.bib109)] | 1.2B | 6.3 |
| HunyuanOCR-1.5 [[50](#bib.bib129)] | 1B | 14.2 |
| MonkeyOCRv2-S-Parsing (*Baseline*) | 0.6B | 12.1 |
| MonkeyOCRv2-S-Parsing | 0.6B | 14.7 (+2.6) |
| MonkeyOCRv2-B-Parsing | 0.7B | 17.9 |

![Refer to caption](images/fig_05.png)

Figure 6: Visualization comparisons with leading document parsing models on an Arabic document that requires right-to-left reading. Incorrect predictions are highlighted in red.

![Refer to caption](images/fig_06.png)

Figure 7: Visualization comparisons with leading document parsing models on a photographed Chinese instruction manual.

### 5.3 Qualitative Comparison on Document Parsing

As shown in Fig. [6](#S5.F6 "Figure 6 ‣ 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") and Fig. [7](#S5.F7 "Figure 7 ‣ 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), we compare MonkeyOCRv2-Parsing with other leading document parsing models. For the two-column Arabic document in Fig. [6](#S5.F6 "Figure 6 ‣ 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), PaddleOCR-VL-1.6 fails to follow the right-to-left reading order of the Arabic layout and even generates text in irrelevant languages. Although dots.mocr captures the correct reading order, it still suffers from misordered text and hallucinated outputs in mixed Arabic–English scenarios. For the photographed Chinese document in Fig. [7](#S5.F7 "Figure 7 ‣ 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), PaddleOCR-VL-1.6 misses portions of the content and fails to reconstruct the table structure accurately; dots.mocr likewise produces incorrect table structures. In contrast, MonkeyOCRv2-Parsing delivers more accurate parsing results on both documents.

![Refer to caption](images/fig_07.png)

Figure 8: Visualization comparisons with popular vision foundation models on document understanding tasks. MonkeyOCRv2 demonstrates stronger fine-grained text perception capabilities. MOCRv2: MonkeyOCRv2.

### 5.4 Qualitative Comparison on Document Understanding

As illustrated in Fig. [8](#S5.F8 "Figure 8 ‣ 5.3 Qualitative Comparison on Document Parsing ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), we present qualitative comparisons of different vision foundation models on document understanding tasks. MonkeyOCRv2 demonstrates substantially stronger fine-grained text perception, enabling accurate recognition of dense textual content, including numerical statistics in infographics, rider names in forms, telephone numbers in documents, and Chinese text on product labels. In contrast, CLIP and other vision foundation models frequently confuse visually similar characters and struggle to recognize complete text sequences. For example, CLIP incorrectly recognizes
“700,000” as “100,000”,
misreads the rider name “Sylvain Geboers” as “Syrian Gobers”, fails to accurately identify telephone numbers and product net weight, and produces character-level recognition errors. Although some models can roughly localize relevant text regions, they still struggle with precise text recognition. These observations suggest that general-purpose vision foundation models primarily learn representations optimized for global semantic understanding, whereas MonkeyOCRv2 learns richer fine-grained visual representations that preserve character-level details essential for document understanding.

## 6 Limitations

Our study has several limitations. First, MonkeyOCRv2-Parsing adopts a deliberately minimal supervised fine-tuning pipeline with the encoder frozen, without the progressive post-training used by leading specialized parsers; on saturated benchmarks such as OmniDocBench this leaves a gap to the strongest task-specific systems, even though the same encoder reaches open-source state-of-the-art on the more discriminative MDPBench. Second, our parsing architecture predicts layout autoregressively and recognizes each element in a separate pass, which favors accuracy and structural fidelity over inference speed; latency-oriented deployment would benefit from a more parallel layout stage. Third, the present work establishes that a document-oriented, reconstruction-aware objective improves fine-grained perception, but does not yet isolate the individual contribution of decoder design or the reconstruction-weight schedule; a systematic study of these factors is left for future work. Finally, although MonkeyDoc v2 spans 17 languages, its coverage remains skewed toward high-resource scripts, and extending balanced supervision to low-resource and historical writing systems is an important direction.

## 7 Conclusion

In this paper, we introduced MonkeyOCRv2, a visual foundation model for document intelligence. Unlike general-purpose encoders pretrained on natural images, MonkeyOCRv2 is built to preserve the fine-grained textual detail and layout structure of document images.
By jointly optimizing autoregressive text generation and pixel-level image reconstruction, it learns representations that capture textual semantics while retaining character strokes, glyph shapes, and local visual details, thereby improving robustness when linguistic context is weak or unavailable.
To supply the supervision such training demands, we constructed MonkeyDoc v2, a large-scale multilingual document corpus of 113 million samples across 17 languages.
Whether integrated into existing systems as a backbone substitution or paired, frozen, with lightweight language models, MonkeyOCRv2 yields consistent gains across seven tasks:
multilingual document parsing, document understanding, text recognition, formula recognition, document tampering detection, scene text detection, and overlapping text segmentation.

Beyond these specific gains, our results carry a broader message. Document intelligence has long relied on encoders built for object and scene recognition, lacking one designed for its own visual statistics.
MonkeyOCRv2 shows that a single document-oriented pre-training recipe, instantiated as a compact encoder family, transfers across seven disparate systems and improves each,
and that a pixel-level reconstruction objective improves recognition when linguistic context is removed and narrows the semantic–scrambled accuracy gap.
This suggests that document-oriented visual pre-training can serve as a foundation for document intelligence in its own right, rather than a domain to be served by encoders built for natural scenes.
We hope MonkeyOCRv2 and MonkeyDoc v2 help establish text as a first-class visual modality and provide reusable foundations for multilingual OCR, document understanding, and broader document-intelligence systems.

## References

* [1]
  S. Bai, Y. Cai, R. Chen, K. Chen, X. Chen, Z. Cheng, L. Deng, W. Ding, C. Gao, C. Ge, W. Ge, Z. Guo, Q. Huang, J. Huang, F. Huang, B. Hui, S. Jiang, Z. Li, M. Li, M. Li, K. Li, Z. Lin, J. Lin, X. Liu, J. Liu, C. Liu, Y. Liu, D. Liu, S. Liu, D. Lu, R. Luo, C. Lv, R. Men, L. Meng, X. Ren, X. Ren, S. Song, Y. Sun, J. Tang, J. Tu, J. Wan, P. Wang, P. Wang, Q. Wang, Y. Wang, T. Xie, Y. Xu, H. Xu, J. Xu, Z. Yang, M. Yang, J. Yang, A. Yang, B. Yu, F. Zhang, H. Zhang, X. Zhang, B. Zheng, H. Zhong, J. Zhou, F. Zhou, J. Zhou, Y. Zhu, and K. Zhu (2025)
  Qwen3-vl technical report.
  arXiv preprint arXiv:2511.21631.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.16.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.8.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [2]
  S. Bai, K. Chen, X. Liu, J. Wang, W. Ge, S. Song, K. Dang, P. Wang, S. Wang, J. Tang, H. Zhong, Y. Zhu, M. Yang, Z. Li, J. Wan, P. Wang, W. Ding, Z. Fu, Y. Xu, J. Ye, X. Zhang, T. Xie, Z. Cheng, H. Zhang, Z. Yang, H. Xu, and J. Lin (2025)
  Qwen2.5-vl technical report.
  arXiv preprint arXiv:2502.13923.
  Cited by: [§3.2](#S3.SS2.SSS0.Px2.p5.1 "Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [3]
  H. Bao, L. Dong, S. Piao, and F. Wei (2022)
  BEiT: BERT pre-training of image transformers.
  In International Conference on Learning Representations,
  External Links: [Link](https://openreview.net/forum?id=p-BhZSz59o4)
  Cited by: [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [4]
  D. Bautista and R. Atienza (2022)
  Scene text recognition with permuted autoregressive sequence models.
  In Proceedings of the European Conference on Computer Vision,
  pp. 178–196.
  Cited by: [Appendix B](#A2.p1.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 10](#A3.T10.5.1.10.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.11.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p1.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [5]
  L. Blecher, G. Cucurull Preixens, T. Scialom, and R. Stojnic (2024)
  Nougat: neural optical understanding for academic documents.
  In International Conference on Learning Representations,
  Cited by: [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [6]
  M. Caron, H. Touvron, I. Misra, H. Jégou, J. Mairal, P. Bojanowski, and A. Joulin (2021)
  Emerging properties in self-supervised vision transformers.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 9650–9660.
  Cited by: [Table 1](#S1.T1.5.8.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p3.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [7]
  L. Chen, Y. Zhu, G. Papandreou, F. Schroff, and H. Adam (2018)
  Encoder-decoder with atrous separable convolution for semantic image segmentation.
  In Proceedings of the European Conference on Computer Vision,
  pp. 801–818.
  Cited by: [Table 5](#S4.T5.6.1.3.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [8]
  Z. Chen, S. Chen, T. Yao, K. Sun, S. Ding, X. Lin, L. Cao, and R. Ji (2024)
  Enhancing tampered text detection through frequency feature fusion and decomposition.
  In Proceedings of the European Conference on Computer Vision,
  pp. 200–217.
  Cited by: [Appendix B](#A2.p4.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.5](#S4.SS5.p3.1 "4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.5.1.14.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [9]
  B. Cheng, I. Misra, A. G. Schwing, A. Kirillov, and R. Girdhar (2022)
  Masked-attention mask transformer for universal image segmentation.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 1290–1299.
  Cited by: [§4.4](#S4.SS4.p3.1 "4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.5.1.8.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 5](#S4.T5.6.1.10.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [10]
  B. Cheng, A. Schwing, and A. Kirillov (2021)
  Per-pixel classification is not all you need for semantic segmentation.
  Advances in Neural Information Processing Systems 34, pp. 17864–17875.
  Cited by: [Table 5](#S4.T5.6.1.6.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [11]
  H. Cheng, P. Zhang, S. Wu, J. Zhang, Q. Zhu, Z. Xie, J. Li, K. Ding, and L. Jin (2023)
  M6Doc: a large-scale multi-format, multi-type, multi-layout, multi-language, multi-annotation category dataset for modern document layout analysis.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 15138–15147.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [12]
  M. Cherti, R. Beaumont, R. Wightman, M. Wortsman, G. Ilharco, C. Gordon, C. Schuhmann, L. Schmidt, and J. Jitsev (2023)
  Reproducible scaling laws for contrastive language-image learning.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 2818–2829.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [13]
  C. K. Chng, Y. Liu, Y. Sun, C. C. Ng, C. Luo, Z. Ni, C. Fang, S. Zhang, J. Han, E. Ding, J. Liu, D. Karatzas, C. S. Chan, and L. Jin (2019)
  ICDAR2019 robust reading challenge on arbitrary-shaped text-rrc-art.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 1571–1576.
  Cited by: [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p2.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [14]
  C. K. Ch’ng and C. S. Chan (2017)
  Total-text: a comprehensive dataset for scene text detection and recognition.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 935–942.
  Cited by: [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p2.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [15]
  C. Cui, T. Sun, S. Liang, T. Gao, Z. Zhang, J. Liu, X. Wang, C. Zhou, H. Liu, M. Lin, Y. Zhang, Y. Zhang, Y. Liu, D. Yu, and Y. Ma (2026)
  PaddleOCR-vl-1.5: towards a multi-task 0.9b vlm for robust in-the-wild document parsing.
  arXiv preprint arXiv:2601.21957.
  Cited by: [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.24.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [16]
  C. Cui, T. Sun, S. Liang, T. Gao, Z. Zhang, J. Liu, X. Wang, C. Zhou, H. Liu, M. Lin, Y. Zhang, Y. Zhang, J. Zhang, J. Zhang, X. Wei, Y. Liu, D. Yu, and Y. Ma (2026)
  Boosting document parsing efficiency and performance with coarse-to-fine visual processing.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 16655–16665.
  Cited by: [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.18.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [17]
  C. Da, C. Luo, Q. Zheng, and C. Yao (2023)
  Vision grid transformer for document layout analysis.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 19462–19472.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [18]
  J. Deng, W. Dong, R. Socher, L. Li, K. Li, and L. Fei-Fei (2009)
  Imagenet: a large-scale hierarchical image database.
  In 2009 IEEE Conference on Computer Vision and Pattern Recognition,
  pp. 248–255.
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p5.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [19]
  J. Donahue, Y. Jia, O. Vinyals, J. Hoffman, N. Zhang, E. Tzeng, and T. Darrell (2014)
  Decaf: a deep convolutional activation feature for generic visual recognition.
  In Proceedings of the International Conference on Machine Learning,
  pp. 647–655.
  Cited by: [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [20]
  A. Dosovitskiy, L. Beyer, A. Kolesnikov, D. Weissenborn, X. Zhai, T. Unterthiner, M. Dehghani, M. Minderer, G. Heigold, S. Gelly, J. Uszkoreit, and N. Houlsby (2021)
  An image is worth 16x16 words: transformers for image recognition at scale.
  In International Conference on Learning Representations,
  Cited by: [Table 2](#S3.T2.5.1.11.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [21]
  Y. Du, Z. Chen, C. Jia, X. Gao, and Y. Jiang (2025)
  Out of length text recognition with sub-string matching.
  In Proceedings of the AAAI Conference on Artificial Intelligence,
  Vol. 39, pp. 2798–2806.
  Cited by: [Table 10](#A3.T10.5.1.6.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.7.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [22]
  Y. Du, Z. Chen, C. Jia, X. Yin, C. Li, Y. Du, and Y. Jiang (2025)
  Context perception parallel decoder for scene text recognition.
  IEEE Transactions on Pattern Analysis and Machine Intelligence.
  Cited by: [Table 10](#A3.T10.5.1.4.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.5.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [23]
  Y. Du, Z. Chen, Y. Su, C. Jia, and Y. Jiang (2025)
  Instruction-guided scene text recognition.
  IEEE Transactions on Pattern Analysis and Machine Intelligence 47 (4), pp. 2723–2738.
  Cited by: [Table 10](#A3.T10.5.1.5.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.6.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [24]
  Y. Du, Z. Chen, H. Xie, C. Jia, and Y. Jiang (2025)
  Svtrv2: ctc beats encoder-decoder models in scene text recognition.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 20147–20156.
  Cited by: [Appendix B](#A2.p1.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 10](#A3.T10.5.1.7.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.8.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p1.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [25]
  Y. Du, Z. Chen, Y. Xie, W. Bai, H. Feng, W. Shi, Y. Su, C. Huang, and Y. Jiang (2025)
  UniRec-0.1 b: unified text and formula recognition with 0.1 b parameters.
  arXiv preprint arXiv:2512.21095.
  Cited by: [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [26]
  S. Duan, Y. Xue, W. Wang, Z. Su, H. Liu, S. Yang, G. Gan, G. Wang, Z. Wang, S. Yan, D. Jin, Y. Zhang, G. Wen, Y. Wang, Y. Zhang, X. Zhang, W. Hong, Y. Cen, D. Yin, B. Chen, W. Yu, X. Gu, and J. Tang (2026)
  GLM-ocr technical report.
  arXiv preprint arXiv:2603.10910.
  Cited by: [Table 6](#S4.T6.5.1.15.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.14.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.11.3.1.1 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [27]
  S. Fang, H. Xie, Y. Wang, Z. Mao, and Y. Zhang (2021)
  Read like humans: autonomous, bidirectional and iterative language modeling for scene text recognition.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 7098–7107.
  Cited by: [Table 10](#A3.T10.5.1.2.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.3.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [28]
  P. Gervais, A. Fadeeva, and A. Maksai (2025)
  Mathwriting: a dataset for handwritten mathematical expression recognition.
  In Proceedings of the 31st ACM SIGKDD Conference on Knowledge Discovery and Data Mining V. 2,
  pp. 5459–5469.
  Cited by: [§4.2](#S4.SS2.p2.1 "4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.1.5 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [29]
  A. E. Ghareeb, B. Chang, L. Mitchener, A. Yiu, C. J. Szostkiewicz, D. Shved, G. J. Gyimesi, J. M. Laurent, S. M. Wright, M. T. Razzak, A. D. White, S. C. Finnemann, M. M. Hinks, and S. G. Rodriques (2026)
  A multi-agent system for automating scientific discovery.
  Nature 655 (8122), pp. 1–31–3.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [30]
  R. Girshick, J. Donahue, T. Darrell, and J. Malik (2014)
  Rich feature hierarchies for accurate object detection and semantic segmentation.
  In Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition,
  pp. 580–587.
  Cited by: [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [31]
  J. Gottweis, W. Weng, A. Daryin, T. Tu, P. Sirkovic, A. Myaskovsky, G. Glowaty, F. Weissenberger, A. Orlandi, D. Popovici, A. Palepu, K. Rong, R. Tanno, K. Saab, F. Zhang, J. Blum, A. Carroll, K. Kulkarni, N. Tomašev, D. Zverinski, I. Rendulic, E. Vedadi, F. Hasler, L. Rimanic, M. Boia, I. Budiselic, B. Feinstein, M. Bellaiche, T. Sheffer, J. Freyberg, J. Ratcliff, O. Bertolli, K. Chou, A. Hassidim, B. Gokturk, A. Vahdat, Y. Guan, V. Dhillon, E. D. Vaishnav, B. Lee, T. R. D. Costa, J. R. Penadés, G. Peltz, Y. Matias, J. Manyika, D. Hassabis, Y. Xu, P. Kohli, A. Pawlosky, A. Karthikesalingam, and V. Natarajan (2026)
  Accelerating scientific discovery with co-scientist.
  Nature 655 (8122), pp. 487–496.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [32]
  A. Graves, S. Fernández, F. Gomez, and J. Schmidhuber (2006)
  Connectionist temporal classification: labelling unsegmented sequence data with recurrent neural networks.
  In Proceedings of the 23rd international conference on Machine learning,
  pp. 369–376.
  Cited by: [Appendix B](#A2.p1.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [33]
  A. Graves, A. Mohamed, and G. Hinton (2013)
  Speech recognition with deep recurrent neural networks.
  In 2013 IEEE international conference on acoustics, speech and signal processing,
  pp. 6645–6649.
  Cited by: [Appendix B](#A2.p1.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [34]
  Z. Gu, G. Liang, B. Wang, Z. Zhao, Q. Zhang, W. Li, C. Xu, B. Zhang, B. Shi, J. Wu, W. Zhang, and C. He (2026)
  UniMERNet: a universal network for real-world mathematical expression recognition.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 34106–34115.
  Cited by: [Appendix B](#A2.p2.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.2](#S4.SS2.p1.1 "4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.2](#S4.SS2.p2.1 "4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.1.6.2.1.2.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.1.7.2.1.2.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.1.8.2.1.2.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.1.9.2.1.2.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.5.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.6.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.7.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [35]
  K. He, X. Zhang, S. Ren, and J. Sun (2016)
  Deep residual learning for image recognition.
  In Proceedings of the IEEE conference on computer vision and pattern recognition,
  pp. 770–778.
  Cited by: [Table 2](#S3.T2.5.1.9.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [36]
  M. He, Y. Liu, Z. Yang, S. Zhang, C. Luo, F. Gao, Q. Zheng, Y. Wang, X. Zhang, and L. Jin (2018)
  ICPR2018 contest on robust reading for multi-type web images.
  In Proceedings of the International Conference on Pattern Recognition,
  pp. 7–12.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [37]
  G. Heinrich, M. Ranzinger, H. Yin, Y. Lu, J. Kautz, A. Tao, B. Catanzaro, and P. Molchanov (2025)
  Radiov2.5: improved baselines for agglomerative vision foundation models.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 22487–22497.
  Cited by: [Table 11](#A4.T11.5.1.4.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p2.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.5.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [38]
  A. Hu, H. Xu, J. Ye, M. Yan, L. Zhang, B. Zhang, J. Zhang, Q. Jin, F. Huang, and J. Zhou (2024)
  Mplug-docowl 1.5: unified structure learning for ocr-free document understanding.
  In Findings of the Association for Computational Linguistics: EMNLP 2024,
  pp. 3096–3120.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [39]
  Y. Huang, T. Lv, L. Cui, Y. Lu, and F. Wei (2022)
  Layoutlmv3: pre-training for document ai with unified text and image masking.
  In Proceedings of the 30th ACM International Conference on Multimedia,
  pp. 4083–4091.
  Cited by: [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [40]
  Q. Jiang, J. Wang, D. Peng, C. Liu, and L. Jin (2023)
  Revisiting scene text recognition: a data perspective.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 20543–20554.
  Cited by: [Table 10](#A3.T10.5.1.3.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.1.3 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.4.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p1.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [41]
  D. Karatzas, L. Gomez-Bigorda, A. Nicolaou, S. Ghosh, A. Bagdanov, M. Iwamura, J. Matas, L. Neumann, V. R. Chandrasekhar, S. Lu, F. Shafait, S. Uchida, and E. Valveny (2015)
  ICDAR 2015 competition on robust reading.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 1156–1160.
  Cited by: [Table 10](#A3.T10.5.1.1.6 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Appendix C](#A3.p1.1 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p2.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [42]
  D. Karatzas, F. Shafait, S. Uchida, M. Iwamura, L. G. i Bigorda, S. R. Mestre, J. Mas, D. F. Mota, J. A. Almazan, and L. P. De Las Heras (2013)
  ICDAR 2013 robust reading competition.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 1484–1493.
  Cited by: [Table 10](#A3.T10.5.1.1.5 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Appendix C](#A3.p1.1 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [43]
  G. Kim, T. Hong, M. Yim, J. Nam, J. Park, J. Yim, W. Hwang, S. Yun, D. Han, and S. Park (2022)
  Ocr-free document understanding transformer.
  In Proceedings of the European Conference on Computer Vision,
  pp. 498–517.
  Cited by: [Table 1](#S1.T1.5.15.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [44]
  A. Kirillov, E. Mintun, N. Ravi, H. Mao, C. Rolland, L. Gustafson, T. Xiao, S. Whitehead, A. C. Berg, W. Lo, P. Dollár, and R. Girshick (2023)
  Segment anything.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 4015–4026.
  Cited by: [Table 11](#A4.T11.5.1.7.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.6.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p3.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p5.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.8.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [45]
  I. Krylov, S. Nosov, and V. Sovrasov (2021)
  Open images v5 text annotation and yet another mask text spotter.
  In Asian Conference on Machine Learning,
  pp. 379–389.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [46]
  M. Kwon, I. Yu, S. Nam, and H. Lee (2021)
  CAT-net: compression artifact tracing network for detection and localization of image splicing.
  In Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision,
  pp. 375–384.
  Cited by: [Table 4](#S4.T4.5.1.5.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [47]
  V. Laippala, A. Salmela, S. Rönnqvist, A. F. Aji, L. Chang, A. Dhifallah, L. Goulart, H. Kortelainen, M. Pàmies, D. P. Dutra, V. Skantsi, L. Sutawika, and S. Pyysalo (2022)
  Towards better structured and less noisy web data: oscar with register annotations.
  In Proceedings of the Eighth Workshop on Noisy User-generated Text (W-NUT 2022),
  pp. 215–221.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [48]
  K. Lee, M. Joshi, I. R. Turc, H. Hu, F. Liu, J. M. Eisenschlos, U. Khandelwal, P. Shaw, M. Chang, and K. Toutanova (2023)
  Pix2struct: screenshot parsing as pretraining for visual language understanding.
  In Proceedings of the International Conference on Machine Learning,
  pp. 18893–18912.
  Cited by: [Table 1](#S1.T1.5.16.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [49]
  D. Lewis, G. Agam, S. Argamon, O. Frieder, D. Grossman, and J. Heard (2006)
  Building a test collection for complex document information processing.
  In Proceedings of the 29th annual international ACM SIGIR conference on Research and development in information retrieval,
  pp. 665–666.
  Cited by: [§1](#S1.p5.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [50]
  G. Li, X. Wan, S. Peng, W. Wang, H. Feng, Y. Du, B. Wu, Z. Ruan, Z. Lu, L. Wu, P. Lyu, H. Shen, Z. Lin, S. Hu, J. Yang, H. Wen, G. Yu, H. Liu, B. Wang, C. Ma, H. Hu, C. Zhang, and Y. Zhou (2026)
  HunyuanOCR-1.5: making lightweight ocr vlms faster and better.
  arXiv preprint arXiv:2607.04884.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.22.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.13.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§5.2](#S5.SS2.p1.1 "5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.11.7.1.1 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.5 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.9 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [51]
  J. Li, Y. Xu, T. Lv, L. Cui, C. Zhang, and F. Wei (2022)
  Dit: self-supervised pre-training for document image transformer.
  In Proceedings of the 30th ACM International Conference on Multimedia,
  pp. 3530–3539.
  Cited by: [Table 11](#A4.T11.5.1.9.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.14.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p5.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.11.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [52]
  M. Li, T. Lv, J. Chen, L. Cui, Y. Lu, D. Florencio, C. Zhang, Z. Li, and F. Wei (2023)
  Trocr: transformer-based optical character recognition with pre-trained models.
  In Proceedings of the AAAI conference on artificial intelligence,
  Vol. 37, pp. 13094–13102.
  Cited by: [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [53]
  X. Li, Y. Liu, H. Tu, and C. Xie (2025)
  Openvision: a fully-open, cost-effective family of advanced vision encoders for multimodal learning.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 3977–3987.
  Cited by: [Table 11](#A4.T11.5.1.5.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p2.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.6.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [54]
  Y. Li, H. Mao, R. Girshick, and K. He (2022)
  Exploring plain vision transformer backbones for object detection.
  In Proceedings of the European Conference on Computer Vision,
  pp. 280–296.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [55]
  Y. Li, G. Yang, H. Liu, B. Wang, and C. Zhang (2025)
  Dots.ocr: multilingual document layout parsing in a single vision-language model.
  arXiv preprint arXiv:2512.02498.
  Cited by: [Table 7](#S4.T7.5.1.11.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.11.2.1.1 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [56]
  Z. Li, Z. Lin, Q. Liu, Z. Zhang, S. Zhang, Z. Guo, J. Song, J. Zhang, X. Bai, and Y. Liu (2026)
  MDPBench: a benchmark for multilingual document parsing in real-world scenarios.
  arXiv preprint arXiv:2603.28130.
  Cited by: [Figure 2](#S1.F2 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 2](#S1.F2.7.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p8.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.6](#S4.SS6.p4.1 "4.6 Document Parsing ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.4 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [57]
  Z. Li, Y. Liu, Q. Liu, Z. Ma, Z. Zhang, S. Zhang, B. Yang, Z. Guo, J. Zhang, X. Wang, and X. Bai (2025)
  Monkeyocr: document parsing with a structure-recognition-relation triplet paradigm.
  arXiv preprint arXiv:2506.05218.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.11.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.7.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [58]
  Z. Li, B. Yang, Q. Liu, Z. Ma, S. Zhang, J. Yang, Y. Sun, Y. Liu, and X. Bai (2024)
  Monkey: image resolution and text label are important things for large multi-modal models.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 26763–26773.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [59]
  M. Liao, Z. Wan, C. Yao, K. Chen, and X. Bai (2020)
  Real-time scene text detection with differentiable binarization.
  In Proceedings of the AAAI Conference on Artificial Intelligence,
  Vol. 34, pp. 11474–11481.
  Cited by: [Appendix B](#A2.p3.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p3.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [60]
  H. Liu, C. Li, Y. Li, and Y. J. Lee (2024)
  Improved baselines with visual instruction tuning.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 26296–26306.
  Cited by: [§1](#S1.p8.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.7](#S4.SS7.p1.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [61]
  X. Liu, Y. Liu, J. Chen, and X. Liu (2022)
  PSCC-net: progressive spatio-channel correlation network for image manipulation detection and localization.
  IEEE Transactions on Circuits and Systems for Video Technology 32 (11), pp. 7505–7517.
  Cited by: [Table 4](#S4.T4.5.1.3.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [62]
  Y. Liu, X. Xie, Y. Liu, and X. Bai (2025)
  Multi-scenario overlapping text segmentation with depth awareness.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 17454–17463.
  Cited by: [§4.4](#S4.SS4.p2.1 "4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.4](#S4.SS4.p3.1 "4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 5](#S4.T5.6.1.12.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [63]
  Y. Liu, X. Li, L. Zhang, Z. Wang, Z. Zheng, Y. Zhou, and C. Xie (2026)
  Openvision 2: a family of generative pretrained visual encoders for multimodal learning.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 39164–39174.
  Cited by: [§2.1](#S2.SS1.p2.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [64]
  Y. Liu, J. Gu, N. Goyal, X. Li, S. Edunov, M. Ghazvininejad, M. Lewis, and L. Zettlemoyer (2020)
  Multilingual denoising pre-training for neural machine translation.
  Transactions of the Association for Computational Linguistics 8, pp. 726–742.
  Cited by: [Appendix B](#A2.p2.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [65]
  Y. Liu, L. Jin, S. Zhang, C. Luo, and S. Zhang (2019)
  Curved scene text detection via transverse and longitudinal sequence connection.
  Pattern Recognition 90, pp. 337–345.
  Cited by: [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p2.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [66]
  Y. Liu, Z. Li, M. Huang, B. Yang, W. Yu, C. Li, X. Yin, C. Liu, L. Jin, and X. Bai (2024)
  Ocrbench: on the hidden mystery of ocr in large multimodal models.
  Science China Information Sciences 67 (12), pp. 220102.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.11.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4](#S4.p1.1 "4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [67]
  Y. Liu, B. Yang, Q. Liu, Z. Li, Z. Ma, S. Zhang, and X. Bai (2026)
  Textmonkey: an ocr-free large multimodal model for understanding document.
  IEEE Transactions on Pattern Analysis and Machine Intelligence 48 (5), pp. 6008–6019.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [68]
  Z. Liu, Y. Lin, Y. Cao, H. Hu, Y. Wei, Z. Zhang, S. Lin, and B. Guo (2021)
  Swin transformer: hierarchical vision transformer using shifted windows.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 10012–10022.
  Cited by: [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.7.1 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.5.1.6.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [69]
  Z. Liu, H. Mao, C. Wu, C. Feichtenhofer, T. Darrell, and S. Xie (2022)
  A convnet for the 2020s.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 11976–11986.
  Cited by: [Table 4](#S4.T4.5.1.9.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [70]
  S. Long, S. Qin, D. Panteleev, A. Bissacco, Y. Fujii, and M. Raptis (2022)
  Towards end-to-end unified scene text detection and layout analysis.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [71]
  D. Luo, Y. Liu, R. Yang, X. Liu, J. Zeng, Y. Zhou, and X. Bai (2025)
  Toward real text manipulation detection: new dataset and new solution.
  Pattern Recognition 157, pp. 110828.
  Cited by: [Table 4](#S4.T4.5.1.12.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [72]
  A. Masry, X. L. Do, J. Q. Tan, S. Joty, and E. Hoque (2022)
  Chartqa: a benchmark for question answering about charts with visual and logical reasoning.
  In Findings of the Association for Computational Linguistics: ACL 2022,
  pp. 2263–2279.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.9.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [73]
  M. Mathew, V. Bagal, R. Tito, D. Karatzas, E. Valveny, and C. Jawahar (2022)
  Infographicvqa.
  In Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision,
  pp. 1697–1706.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.5.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [74]
  M. Mathew, D. Karatzas, and C. Jawahar (2021)
  Docvqa: a dataset for vqa on document images.
  In Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision,
  pp. 2200–2209.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.4.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [75]
  A. Mishra, K. Alahari, and C. Jawahar (2012)
  Scene text recognition using higher order language priors.
  In BMVC-British Machine Vision Conference,
  Cited by: [Table 10](#A3.T10.5.1.1.3 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Appendix C](#A3.p1.1 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [76]
  J. Niu, Z. Liu, Z. Gu, B. Wang, L. Ouyang, Z. Zhao, T. Chu, T. He, F. Wu, Q. Zhang, Z. Jin, G. Liang, R. Zhang, W. Zhang, Y. Qu, Z. Ren, Y. Sun, Z. Tang, B. Niu, Y. Zheng, D. Ma, Z. Miao, H. Dong, S. Qian, J. Zhang, F. Wang, J. Chen, X. Zhao, L. Wei, W. Li, S. Wang, R. Xu, Y. Cao, L. Chen, Q. Wu, H. Gu, L. Lu, D. Lin, Shenguanlin, X. Zhou, L. Zhang, Y. Zang, X. Dong, J. Wang, B. Zhang, L. Bai, P. Chu, W. Li, J. Wu, L. Wu, Z. Li, G. Wang, Z. Tu, C. Xu, K. Chen, B. Zhou, D. Lin, W. Zhang, and C. He (2026)
  Mineru2.5: a decoupled vision-language model for efficient high-resolution document parsing.
  In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 6: Industry Track),
  pp. 13–42.
  Cited by: [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.9.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [77]
  M. Oquab, T. Darcet, T. Moutakanni, H. Vo, M. Szafraniec, V. Khalidov, P. Fernandez, D. Haziza, F. Massa, A. El-Nouby, M. Assran, N. Ballas, W. Galuba, R. Howes, P. Huang, S. Li, I. Misra, M. Rabbat, V. Sharma, G. Synnaeve, H. Xu, H. Jégou, J. Mairal, P. Labatut, A. Joulin, and P. Bojanowski (2023)
  Dinov2: learning robust visual features without supervision.
  arXiv preprint arXiv:2304.07193.
  Cited by: [Table 1](#S1.T1.5.9.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [78]
  L. Ouyang, Y. Qu, H. Zhou, J. Zhu, R. Zhang, Q. Lin, B. Wang, Z. Zhao, M. Jiang, X. Zhao, J. Shi, F. Wu, P. Chu, M. Liu, Z. Li, C. Xu, B. Zhang, B. Shi, Z. Tu, and C. He (2025)
  Omnidocbench: benchmarking diverse pdf document parsing with comprehensive annotations.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 24838–24848.
  Cited by: [§4.2](#S4.SS2.p2.1 "4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.6](#S4.SS6.p4.1 "4.6 Document Parsing ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 3](#S4.T3.5.1.1.4 "In 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.4 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [79]
  P. Pasupat and P. Liang (2015)
  Compositional semantic parsing on semi-structured tables.
  In Proceedings of the 53rd Annual Meeting of the Association for Computational Linguistics and the 7th International Joint Conference on Natural Language Processing (Volume 1: Long Papers),
  pp. 1470–1480.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.8.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [80]
  B. Pfitzmann, C. Auer, M. Dolfi, A. S. Nassar, and P. Staar (2022)
  Doclaynet: a large human-annotated dataset for document-layout segmentation.
  In Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining,
  pp. 3743–3751.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [81]
  T. Q. Phan, P. Shivakumara, S. Tian, and C. L. Tan (2013)
  Recognizing text with perspective distortion in natural scenes.
  In Proceedings of the IEEE International Conference on Computer Vision,
  pp. 569–576.
  Cited by: [Table 10](#A3.T10.5.1.1.7 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Appendix C](#A3.p1.1 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [82]
  J. Poznanski, A. Rangapur, J. Borchardt, J. Dunkelberger, R. Huff, D. Lin, C. Wilhelm, K. Lo, and L. Soldaini (2025)
  Olmocr: unlocking trillions of tokens in pdfs with vision language models.
  arXiv preprint arXiv:2502.18443.
  Cited by: [Table 7](#S4.T7.5.1.5.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [83]
  J. Poznanski, L. Soldaini, and K. Lo (2025)
  Olmocr 2: unit test rewards for document ocr.
  arXiv preprint arXiv:2510.19817.
  Cited by: [Table 6](#S4.T6.5.1.19.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [84]
  C. Qu, C. Liu, Y. Liu, X. Chen, D. Peng, F. Guo, and L. Jin (2023)
  Towards robust tampered text detection in document image: new dataset and new solution.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 5937–5946.
  Cited by: [§4.5](#S4.SS5.p2.1 "4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.5.1.13.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [85]
  A. Radford, J. W. Kim, C. Hallacy, A. Ramesh, G. Goh, S. Agarwal, G. Sastry, A. Askell, P. Mishkin, J. Clark, G. Krueger, and I. Sutskever (2021)
  Learning transferable visual models from natural language supervision.
  In Proceedings of the International Conference on Machine Learning,
  pp. 8748–8763.
  Cited by: [Table 11](#A4.T11.5.1.2.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.3.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p3.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.3.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [86]
  M. Ranzinger, G. Heinrich, J. Kautz, and P. Molchanov (2024)
  AM-radio: agglomerative vision foundation model reduce all domains into one.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 12490–12500.
  Cited by: [§2.1](#S2.SS1.p2.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [87]
  N. Ravi, V. Gabeur, Y. Hu, R. Hu, C. Ryali, T. Ma, H. Khedr, R. Rädle, C. Rolland, L. Gustafson, E. Mintun, J. Pan, K. V. Alwala, N. Carion, C. Wu, R. Girshick, P. Dollar, and C. Feichtenhofer (2025)
  Sam 2: segment anything in images and videos.
  In International Conference on Learning Representations,
  Cited by: [Table 11](#A4.T11.5.1.8.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.7.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.9.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [88]
  A. Risnumawan, P. Shivakumara, C. S. Chan, and C. L. Tan (2014)
  A robust arbitrary text detection system for natural scene images.
  Expert Systems with Applications 41 (18), pp. 8027–8048.
  Cited by: [Table 10](#A3.T10.5.1.1.8 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Appendix C](#A3.p1.1 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [89]
  O. Ronneberger, P. Fischer, and T. Brox (2015)
  U-net: convolutional networks for biomedical image segmentation.
  In International Conference on Medical Image Computing and Computer-Assisted Intervention,
  pp. 234–241.
  Cited by: [Table 5](#S4.T5.6.1.2.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [90]
  H. Schwenk, V. Chaudhary, S. Sun, H. Gong, and F. Guzmán (2021)
  Wikimatrix: mining 135m parallel sentences in 1620 language pairs from wikipedia.
  In Proceedings of the 16th Conference of the European Chapter of the Association for Computational Linguistics: Main Volume,
  pp. 1351–1361.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [91]
  B. Shi, X. Bai, and C. Yao (2017)
  An end-to-end trainable neural network for image-based sequence recognition and its application to scene text recognition.
  IEEE Transactions on Pattern Analysis and Machine Intelligence 39 (11), pp. 2298–2304.
  Cited by: [Appendix B](#A2.p1.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 10](#A3.T10.5.1.8.1 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 2](#S3.T2.5.1.9.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p1.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [92]
  O. Siméoni, H. V. Vo, M. Seitzer, F. Baldassarre, M. Oquab, C. Jose, V. Khalidov, M. Szafraniec, S. Yi, M. Ramamonjisoa, F. Massa, D. Haziza, L. Wehrstedt, J. Wang, T. Darcet, T. Moutakanni, L. Sentana, C. Roberts, A. Vedaldi, J. Tolan, J. Brandt, C. Couprie, J. Mairal, H. Jégou, P. Labatut, and P. Bojanowski (2025)
  Dinov3.
  arXiv preprint arXiv:2508.10104.
  Cited by: [Table 11](#A4.T11.5.1.6.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.10.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p1.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.7.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [93]
  A. Singh, G. Pang, M. Toh, J. Huang, W. Galuba, and T. Hassner (2021)
  Textocr: towards large-scale end-to-end reasoning for arbitrary-shaped scene text.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 8802–8812.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [94]
  T. Stanisławek, F. Graliński, A. Wróblewska, D. Lipiński, A. Kaliska, P. Rosalska, B. Topolski, and P. Biecek (2021)
  Kleister: key information extraction datasets involving long documents with complex layouts.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 564–579.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.7.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [95]
  Y. Sun, Z. Ni, C. Chng, Y. Liu, C. Luo, C. C. Ng, J. Han, E. Ding, J. Liu, D. Karatzas, C. S. Chan, and L. Jin (2019)
  Icdar 2019 competition on large-scale street view text with partial labeling-rrc-lsvt.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 1557–1562.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [96]
  S. Svetlichnaya (2020)
  Deepform: understand structured documents at scale.
  Weights & Biases report 4.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.6.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [97]
  H. V. Team, P. Lyu, X. Wan, G. Li, S. Peng, W. Wang, L. Wu, H. Shen, Y. Zhou, C. Tang, Q. Yang, Q. Peng, B. Luo, H. Yang, X. Zhang, J. Zhang, H. Peng, H. Yang, S. Xie, L. Zhou, G. Pei, B. Wu, R. Yan, K. Wu, J. Yang, B. Wang, K. Liu, J. Zhu, J. Jiang, Linus, H. Hu, and C. Zhang (2025)
  Hunyuanocr technical report.
  arXiv preprint arXiv:2511.19575.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.17.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.9.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [98]
  K. Team, T. Bai, Y. Bai, Y. Bao, S. Cai, Y. Cao, Y. Charles, H. Che, C. Chen, G. Chen, et al. (2026)
  Kimi k2.5: visual agentic intelligence.
  arXiv preprint arXiv:2602.02276.
  Cited by: [Table 6](#S4.T6.5.1.23.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.4.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [99]
  K. K. Team, B. Yang, B. Wen, C. Liu, C. Chu, C. Song, C. Rao, C. Yi, D. Li, D. Zang, F. Yang, G. Zhou, H. Peng, H. Ding, J. Huang, J. Cao, J. Chen, J. Hua, J. Ouyang, K. Chen, K. Jiang, K. Tang, K. Gai, S. Zhang, S. Mao, S. Huang, T. Zhang, T. Gao, W. Chen, W. Yuan, X. Wu, X. Hu, X. Lu, Y. Zhou, Y. Zhang, Y. Yang, Y. Chen, Z. Wu, Z. Li, Z. Ling, Z. Li, D. Ma, D. Xu, H. Gao, H. Li, J. Guo, J. Wang, L. Ren, M. Wei, Q. Wang, Q. Hu, S. Wang, T. Yu, X. Luo, Y. Li, Y. Liang, Y. Hu, Z. Lu, Z. Yang, and Z. Zhang (2025)
  Kwai keye-vl technical report.
  arXiv preprint arXiv:2507.01949.
  Cited by: [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [100]
  M. Tschannen, A. Gritsenko, X. Wang, M. F. Naeem, I. Alabdulmohsin, N. Parthasarathy, T. Evans, L. Beyer, Y. Xia, B. Mustafa, O. Hénaff, J. Harmsen, A. Steiner, and X. Zhai (2025)
  Siglip 2: multilingual vision-language encoders with improved semantic understanding, localization, and dense features.
  arXiv preprint arXiv:2502.14786.
  Cited by: [Table 11](#A4.T11.5.1.3.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.5.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.4.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [101]
  A. Veit, T. Matera, L. Neumann, J. Matas, and S. Belongie (2016)
  Coco-text: dataset and benchmark for text detection and recognition in natural images.
  arXiv preprint arXiv:1601.07140.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [102]
  B. Wang, T. He, L. Ouyang, F. Wu, Z. Zhao, T. Chu, Y. Qu, Z. Jin, W. Zeng, Z. Miao, B. Xu, J. Niu, M. Cai, J. Qiu, Q. Zhang, D. Ma, Y. Sun, H. Dong, W. Zhang, J. Xiao, J. Shi, P. Liao, X. Zhao, H. Zhong, L. Wei, J. Yu, J. Yang, W. Li, S. Wang, Q. Wu, X. Zhou, W. Li, Z. Li, Z. Tu, J. Wu, L. Wu, C. Xu, K. Chen, W. Zhang, Y. Qiao, B. Zhou, D. Lin, and C. He (2026)
  MinerU2.5-pro: pushing the limits of data-centric document parsing at scale.
  arXiv preprint arXiv:2604.04771.
  Cited by: [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.20.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.15.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.11.6.1.1 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [103]
  B. Wang, F. Wu, L. Ouyang, Z. Gu, R. Zhang, R. Xia, B. Shi, B. Zhang, and C. He (2025)
  Image over text: transforming formula recognition evaluation with character detection matching.
  In Proceedings of the Computer Vision and Pattern Recognition Conference,
  pp. 19681–19690.
  Cited by: [§4.2](#S4.SS2.p2.1 "4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [104]
  K. Wang, B. Babenko, and S. Belongie (2011)
  End-to-end scene text recognition.
  In Proceedings of the IEEE International Conference on Computer Vision,
  pp. 1457–1464.
  Cited by: [Table 10](#A3.T10.5.1.1.4 "In Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Appendix C](#A3.p1.1 "Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [105]
  P. Wang, S. Bai, S. Tan, S. Wang, Z. Fan, J. Bai, K. Chen, X. Liu, J. Wang, W. Ge, Y. Fan, K. Dang, M. Du, X. Ren, R. Men, D. Liu, C. Zhou, J. Zhou, and J. Lin (2024)
  Qwen2-vl: enhancing vision-language model’s perception of the world at any resolution.
  arXiv preprint arXiv:2409.12191.
  Cited by: [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [106]
  W. Wang, Z. Gao, L. Gu, H. Pu, L. Cui, X. Wei, Z. Liu, L. Jing, S. Ye, J. Shao, Z. Wang, Z. Chen, H. Zhang, G. Yang, H. Wang, Q. Wei, J. Yin, W. Li, E. Cui, G. Chen, Z. Ding, C. Tian, Z. Wu, J. Xie, Z. Li, B. Yang, Y. Duan, X. Wang, Z. Hou, H. Hao, T. Zhang, S. Li, X. Zhao, H. Duan, N. Deng, B. Fu, Y. He, Y. Wang, C. He, B. Shi, J. He, Y. Xiong, H. Lv, L. Wu, W. Shao, K. Zhang, H. Deng, B. Qi, J. Ge, Q. Guo, W. Zhang, S. Zhang, M. Cao, J. Lin, K. Tang, J. Gao, H. Huang, Y. Gu, C. Lyu, H. Tang, R. Wang, H. Lv, W. Ouyang, L. Wang, M. Dou, X. Zhu, T. Lu, D. Lin, J. Dai, W. Su, B. Zhou, K. Chen, Y. Qiao, W. Wang, and G. Luo (2025)
  Internvl3.5: advancing open-source multimodal models in versatility, reasoning, and efficiency.
  arXiv preprint arXiv:2508.18265.
  Cited by: [Table 6](#S4.T6.5.1.8.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.3.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [107]
  W. Wang, J. Dai, Z. Chen, Z. Huang, Z. Li, X. Zhu, X. Hu, T. Lu, L. Lu, H. Li, X. Wang, and Y. Qiao (2023)
  Internimage: exploring large-scale vision foundation models with deformable convolutions.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 14408–14419.
  Cited by: [Table 4](#S4.T4.5.1.11.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [108]
  W. Wang, E. Xie, X. Li, W. Hou, T. Lu, G. Yu, and S. Shao (2019)
  Shape robust text detection with progressive scale expansion network.
  In Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition,
  pp. 9336–9345.
  Cited by: [Appendix B](#A2.p3.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p3.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [109]
  Y. Wang, H. Xie, S. Fang, J. Wang, S. Zhu, and Y. Zhang (2021)
  From two to one: a new scene text recognizer with visual language modeling network.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 14194–14203.
  Cited by: [Table 2](#S3.T2.5.1.1.5.1.2.1.2.1 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [110]
  H. Wei, L. Kong, J. Chen, L. Zhao, Z. Ge, J. Yang, J. Sun, C. Han, and X. Zhang (2024)
  Vary: scaling up the vision vocabulary for large vision-language model.
  In Proceedings of the European Conference on Computer Vision,
  pp. 408–424.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [111]
  H. Wei, C. Liu, J. Chen, J. Wang, L. Kong, Y. Xu, Z. Ge, L. Zhao, J. Sun, Y. Peng, C. Han, and X. Zhang (2024)
  General ocr theory: towards ocr-2.0 via a unified end-to-end model.
  arXiv preprint arXiv:2409.01704.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [112]
  H. Wei, Y. Sun, and Y. Li (2025)
  Deepseek-ocr: contexts optical compression.
  arXiv preprint arXiv:2510.18234.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.10.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [113]
  H. Wei, Y. Sun, and Y. Li (2026)
  DeepSeek-ocr 2: visual causal flow.
  arXiv preprint arXiv:2601.20552.
  Cited by: [Table 7](#S4.T7.5.1.10.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.11.5.1.1 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [114]
  S. Woo, S. Debnath, R. Hu, X. Chen, Z. Liu, I. S. Kweon, and S. Xie (2023)
  Convnext v2: co-designing and scaling convnets with masked autoencoders.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 16133–16142.
  Cited by: [Appendix B](#A2.p4.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.5.1.10.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [115]
  W. Wu, Y. Zhang, Y. He, L. Zhang, Z. Lou, H. Zhou, and X. Bai (2024)
  DSText v2: a comprehensive video text spotting dataset for dense and small text.
  Pattern Recognition 149, pp. 110177.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [116]
  R. Xia, S. Mao, X. Yan, H. Zhou, B. Zhang, H. Peng, J. Pi, D. Fu, W. Wu, H. Ye, S. Feng, B. Wang, C. Xu, C. He, P. Cai, M. Dou, B. Shi, S. Zhou, Y. Wang, B. Wang, J. Yan, F. Wu, and Y. Qiao (2024)
  DocGenome: an open large-scale scientific document benchmark for training and testing multi-modal large language models.
  arXiv preprint arXiv:2406.11633.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [117]
  T. Xiao, Y. Liu, B. Zhou, Y. Jiang, and J. Sun (2018)
  Unified perceptual parsing for scene understanding.
  In Proceedings of the European Conference on Computer Vision,
  pp. 418–434.
  Cited by: [Table 4](#S4.T4.5.1.4.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [118]
  E. Xie, W. Wang, Z. Yu, A. Anandkumar, J. M. Alvarez, and P. Luo (2021)
  SegFormer: simple and efficient design for semantic segmentation with transformers.
  Advances in Neural Information Processing Systems 34, pp. 12077–12090.
  Cited by: [Table 4](#S4.T4.5.1.7.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 5](#S4.T5.6.1.5.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [119]
  X. Xie, Y. Li, Y. Liu, Z. Zhang, Z. Wang, W. Xiong, and X. Bai (2024)
  Was: dataset and methods for artistic text segmentation.
  In Proceedings of the European Conference on Computer Vision,
  pp. 237–254.
  Cited by: [Table 5](#S4.T5.6.1.9.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [120]
  X. Xu, Z. Zhang, Z. Wang, B. Price, Z. Wang, and H. Shi (2021)
  Rethinking text segmentation: a novel dataset and a text-specific refinement approach.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 12045–12055.
  Cited by: [Table 5](#S4.T5.6.1.7.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [121]
  C. Xue, W. Zhang, Y. Hao, S. Lu, P. H. Torr, and S. Bai (2022)
  Language matters: a weakly supervised vision-language pre-training approach for scene text detection and spotting.
  In Proceedings of the European Conference on Computer Vision,
  pp. 284–302.
  Cited by: [Table 11](#A4.T11.5.1.10.1 "In Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 1](#S1.T1.5.12.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p5.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p3.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.10.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [122]
  A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Gao, C. Huang, C. Lv, C. Zheng, D. Liu, F. Zhou, F. Huang, F. Hu, H. Ge, H. Wei, H. Lin, J. Tang, J. Yang, J. Tu, J. Zhang, J. Yang, J. Yang, J. Zhou, J. Zhou, J. Lin, K. Dang, K. Bao, K. Yang, L. Yu, L. Deng, M. Li, M. Xue, M. Li, P. Zhang, P. Wang, Q. Zhu, R. Men, R. Gao, S. Liu, S. Luo, T. Li, T. Tang, W. Yin, X. Ren, X. Wang, X. Zhang, X. Ren, Y. Fan, Y. Su, Y. Zhang, Y. Zhang, Y. Wan, Y. Liu, Z. Wang, Z. Cui, Z. Zhang, Z. Zhou, and Z. Qiu (2025)
  Qwen3 technical report.
  arXiv preprint arXiv:2505.09388.
  Cited by: [§4.6](#S4.SS6.p2.1 "4.6 Document Parsing ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.7](#S4.SS7.p1.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [123]
  F. Yang, L. Hu, X. Liu, S. Huang, and Z. Gu (2023)
  A large-scale dataset for end-to-end table recognition in the wild.
  Scientific Data 10 (1), pp. 110.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [124]
  M. Yang, M. Liao, P. Lu, J. Wang, S. Zhu, H. Luo, Q. Tian, and X. Bai (2022)
  Reading and writing: discriminative and generative modeling for self-supervised text recognition.
  In Proceedings of the 30th ACM International Conference on Multimedia,
  pp. 4214–4223.
  Cited by: [Table 1](#S1.T1.5.13.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p5.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p1.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [125]
  M. Ye, J. Zhang, S. Zhao, J. Liu, B. Du, and D. Tao (2023)
  Dptext-detr: towards better scene text detection with dynamic points in transformer.
  In Proceedings of the AAAI Conference on Artificial Intelligence,
  Vol. 37, pp. 3241–3249.
  Cited by: [Appendix B](#A2.p3.1 "Appendix B Integration Protocol for Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Figure 4](#S4.F4.4 "In 4.2 Formula Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.3](#S4.SS3.p3.1 "4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [126]
  M. Ye, J. Zhang, S. Zhao, J. Liu, T. Liu, B. Du, and D. Tao (2023)
  Deepsolo: let transformer decoder with explicit points solo for text spotting.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  pp. 19348–19357.
  Cited by: [§4.5](#S4.SS5.p3.1 "4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.4 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [127]
  H. Yu, J. Chen, B. Li, J. Ma, M. Guan, X. Xu, X. Wang, S. Qu, and X. Xue (2021)
  Benchmarking chinese text recognition: datasets, baselines, and an empirical study.
  arXiv preprint arXiv:2112.15093.
  Cited by: [Table 2](#S3.T2.5.1.1.4 "In Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p1.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§4.1](#S4.SS1.p2.1 "4.1 Text Recognition ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [128]
  H. Yu, T. Fu, B. Li, and X. Xue (2024)
  EAFormer: scene text segmentation with edge-aware transformers.
  In Proceedings of the European Conference on Computer Vision,
  pp. 410–427.
  Cited by: [Table 5](#S4.T5.6.1.8.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [129]
  W. Yu, C. Zhang, H. Cao, W. Hua, B. Li, H. Chen, M. Liu, M. Chen, J. Kuang, M. Cheng, Y. Du, S. Feng, X. Hu, P. Lyu, K. Yao, Y. Yu, Y. Liu, W. Che, E. Ding, C. Liu, J. Luo, S. Yan, M. Zhang, D. Karatzas, X. Sun, J. Wang, and X. Bai (2023)
  Icdar 2023 competition on structured text extraction from visually-rich document images.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 536–552.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [130]
  Y. Yuan, X. Chen, and J. Wang (2020)
  Object-contextual representations for semantic segmentation.
  In Proceedings of the European Conference on Computer Vision,
  pp. 173–190.
  Cited by: [Table 5](#S4.T5.6.1.4.1 "In 4.4 Overlapping Text Segmentation ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [131]
  X. Zhai, B. Mustafa, A. Kolesnikov, and L. Beyer (2023)
  Sigmoid loss for language image pre-training.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 11975–11986.
  Cited by: [Table 1](#S1.T1.5.4.1 "In 1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§1](#S1.p3.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.1](#S2.SS1.p1.1 "2.1 General Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [132]
  Q. Zhang, Y. Xu, J. Zhang, and D. Tao (2023)
  Vitaev2: vision transformer advanced by exploring inductive bias for image recognition and beyond.
  International Journal of Computer Vision 131 (5), pp. 1141–1162.
  Cited by: [§3.2](#S3.SS2.SSS0.Px2.p4.1 "Text Generation Objective. ‣ 3.2 Pre-training ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.4 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 4](#S4.T4.5.1.14.1 "In 4.3 Text Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [133]
  R. Zhang, Y. Zhou, Q. Jiang, Q. Song, N. Li, K. Zhou, L. Wang, D. Wang, M. Liao, M. Yang, et al. (2019)
  Icdar 2019 robust reading challenge on reading chinese text on signboard.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 1577–1581.
  Cited by: [§3.1](#S3.SS1.p5.1 "3.1 Data Engine ‣ 3 MonkeyOCRv2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [134]
  S. Zhang, B. Yang, Z. Li, Z. Ma, Y. Liu, and X. Bai (2024)
  Exploring the capabilities of large multimodal models on dense text.
  In Proceedings of the International Conference on Document Analysis and Recognition,
  pp. 281–298.
  Cited by: [§4.7](#S4.SS7.p3.1 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 8](#S4.T8.5.1.1.10.1 "In 4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [135]
  Y. Zhang, R. Zhang, J. Gu, Y. Zhou, N. Lipka, D. Yang, and T. Sun (2024)
  LLaVAR: enhanced visual instruction tuning for text-rich image understanding.
  arXiv preprint arXiv:2306.17107.
  Cited by: [§2.2](#S2.SS2.p2.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [136]
  Z. Zhang, H. Liu, S. Liang, Y. Zhang, Y. Xiang, J. Liu, T. Sun, M. Lin, Y. Zhang, C. Zhou, T. Gao, C. Cui, Y. Liu, D. Yu, and Y. Ma (2026)
  PaddleOCR-vl-1.6: expanding the frontier of document parsing with under-optimized region refinement and progressive post-training.
  arXiv preprint arXiv:2606.03264.
  Cited by: [§1](#S1.p8.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [§2.2](#S2.SS2.p3.1 "2.2 Document-oriented Visual Pretrained Models ‣ 2 Related Work ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.21.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 7](#S4.T7.5.1.16.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 9](#S5.T9.11.4.1.1 "In 5.2 Document Hallucination Evaluation on CHAOS-Bench ‣ 5 Discussion ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").
* [137]
  H. Zheng, Y. Li, K. Zhang, L. Xin, G. Zhao, H. Liu, J. Chen, J. Lou, Q. Fu, R. Yang, S. Jiang, W. Luo, W. Su, W. Zhang, X. Zhu, Y. Li, Y. Ma, Y. Chen, Y. Ji, Z. Yu, G. Yang, C. Zhang, L. Zhang, Y. Liu, and X. Bai (2026)
  Multimodal ocr: parse anything from documents.
  arXiv preprint arXiv:2603.13032.
  Cited by: [§1](#S1.p8.1 "1 Introduction ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"),
  [Table 6](#S4.T6.5.1.26.1 "In 4.5 Document Tampering Detection ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI").

## Appendix A Data Distribution of MonkeyDoc v2

Figure 9: Detailed data distribution of MonkeyDoc v2.

Fig. [9](#A1.F9 "Figure 9 ‣ Appendix A Data Distribution of MonkeyDoc v2 ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") provides a detailed breakdown of MonkeyDoc v2.
At the language level, the corpus covers 17 languages and is dominated by English and Chinese, with 19M English samples and 13M Simplified/Traditional Chinese samples, followed by Dutch, Portuguese, Russian, French, Indonesian, Spanish, Hindi, German, Japanese, Italian, Thai, Korean, Arabic, and Vietnamese. The data are organized into two granularities: 8M page-level images for page-level
images and 105M cropped elements for fine-grained recognition tasks. The page-level subset mainly supports layout analysis, end-to-end recognition,
layout-aware recognition and text spotting, while the cropped-element subset supports text recognition, table recognition, and formula recognition.

## Appendix B Integration Protocol for Downstream Tasks

Text Recognition. We replace the original visual encoders in both CRNN [[91](#bib.bib13)] and PARSeq [[4](#bib.bib14)] with the MonkeyOCRv2-S visual backbone. For PARSeq, the MonkeyOCRv2-S encoder directly produces 384-dimensional visual tokens, which are used as the memory tokens for the Transformer decoder cross-attention, while the original PARSeq decoder, autoregressive prediction, and iterative refinement strategy are kept unchanged. For CRNN, we convert the two-dimensional MonkeyOCRv2-S visual token map into a one-dimensional sequence by applying a learnable height-wise pooling layer, and then feed the resulting width-wise feature sequence into the original BiLSTM [[33](#bib.bib136)] recognition head with CTC [[32](#bib.bib137)] supervision.
Following the SVTRv2 [[24](#bib.bib30)] training protocol, we use a learning rate of $7\times 10^{-4}$ and keep the total number of training epochs unchanged. Training is performed in two stages: we first freeze the visual encoder and train only the recognition head to preserve the pretrained visual representations, and then jointly fine-tune the entire model. The two stages last for 20/20 epochs on English datasets and 30/70 epochs on Chinese datasets, respectively.

Formula Recognition.
We replace the original UniMERNet-T [[34](#bib.bib16)] visual encoder with the MonkeyOCRv2-S backbone, while keeping the original MBart decoder unchanged. Since our encoder outputs 384-dimensional visual tokens whereas the MBart [[64](#bib.bib135)] decoder uses 512-dimensional hidden
states, we insert a learnable linear encoder-to-decoder projection layer to map the visual features from 384 to 512 dimensions before decoder cross-attention.
Apart from the required 384-to-512 interface projection and the encoder warm-up schedule, the decoder architecture, training data, and optimization configuration are identical to the controlled baseline.

Text Detection. To integrate the MonkeyOCRv2-AS backbone into downstream scene text detectors, stage-wise token embeddings are reshaped into four stages of 2D feature maps with strides $4/8/16/32$ and channels $[64,128,256,512]$, respectively. For DBNet [[59](#bib.bib104)] and PSENet [[108](#bib.bib116)], all four stages are used to feed FPN necks. For DPText-DETR [[125](#bib.bib12)], the last three stages feed a 6-layer transformer encoder. All detectors are fine-tuned end-to-end using the AdamW optimizer with a learning rate of $10^{-4}$ and a weight decay of $10^{-4}$.

Document Tampering Detection. Starting from the official FFDN [[8](#bib.bib56)] implementation, we replace its ConvNeXt-V2-Base [[114](#bib.bib61)] backbone with either (i) a ViTAEv2-S checkpoint pretrained by DeepSolo or (ii) MonkeyOCRv2-AS. For both variants, the first two stages form the Visual Perception Head and extract tampering cues from RGB features, while the two deeper stages encode frequency-enhanced features, yielding a four-scale feature pyramid. The learning rate of the Visual Perception Head is set to 0.2$\times$ the base learning rate. All other data, augmentations, optimization settings, and evaluation procedures are kept identical.

Overlapping Text Segmentation. For Mask2Former, the initial learning rate and batch size are set to $1\times 10^{-4}$ and 8, respectively, while they are configured as $2\times 10^{-4}$ and 4 for MOTS. Both models are optimized using the AdamW optimizer with a weight decay of 0.05 on $512\times 512$ cropped inputs, following a poly learning rate policy.

## Appendix C Text Recognition on Common Benchmarks

Table 10: Integrating MonkeyOCRv2-S into the representative CRNN and the leading PARSeq models improves performance on common benchmarks.

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Avg | IIIT5k [[75](#bib.bib36)] | SVT [[104](#bib.bib35)] | IC13 [[42](#bib.bib34)] | IC15 [[41](#bib.bib37)] | SVTP [[81](#bib.bib38)] | CUTE80 [[88](#bib.bib39)] |
| ABINet [[27](#bib.bib97)] | 95.8 | 98.5 | 98.1 | 97.7 | 90.1 | 94.1 | 96.5 |
| MAERec [[40](#bib.bib31)] | 96.4 | 99.2 | 97.8 | 98.2 | 90.4 | 94.3 | 98.3 |
| CPPD [[22](#bib.bib98)] | 96.4 | 99.0 | 97.8 | 98.2 | 90.4 | 94.0 | 99.0 |
| IGTR-AR [[23](#bib.bib99)] | 96.5 | 98.7 | 98.4 | 98.1 | 90.5 | 94.9 | 98.3 |
| SMTR [[21](#bib.bib100)] | 95.9 | 99.0 | 97.4 | 98.3 | 90.1 | 92.7 | 97.9 |
| SVTRv2 [[24](#bib.bib30)] | 96.6 | 99.2 | 98.0 | 98.7 | 91.1 | 93.5 | 99.0 |
| CRNN [[91](#bib.bib13)] (ResNet) | 90.2 | 95.8 | 91.8 | 94.6 | 84.9 | 83.1 | 91.0 |
| CRNN (MonkeyOCRv2-S) | 92.5 | 97.4 | 94.3 | 96.5 | 86.8 | 87.1 | 93.1 |
| PARSeq [[4](#bib.bib14)] (ViT) | 96.4 | 98.9 | 98.1 | 98.4 | 90.1 | 94.3 | 98.6 |
| PARSeq (MonkeyOCRv2-S) | 96.8 | 99.2 | 98.0 | 98.5 | 90.4 | 96.1 | 98.6 |

We also evaluate on six widely used regular and irregular scene text benchmarks (Common), including ICDAR2013 [[42](#bib.bib34)] (IC13), SVT [[104](#bib.bib35)], IIIT5K [[75](#bib.bib36)], ICDAR2015 [[41](#bib.bib37)] (IC15), SVTP [[81](#bib.bib38)], and CUTE80 [[88](#bib.bib39)]. As these benchmarks are already close to saturation, only modest improvements are expected. As shown in Tab. [10](#A3.T10 "Table 10 ‣ Appendix C Text Recognition on Common Benchmarks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"), replacing the original visual encoder of CRNN with MonkeyOCRv2-S consistently improves performance across all Common benchmarks, yielding an average gain of 2.3%. Despite the near-saturated performance of PARSeq, integrating MonkeyOCRv2-S still brings a further average improvement of 0.4%, surpassing the previous state-of-the-art, SVTRv2.

## Appendix D Vision Encoder Configuration on Document Understanding

Tab. [11](#A4.T11 "Table 11 ‣ Appendix D Vision Encoder Configuration on Document Understanding ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI") summarizes the input resolution settings, patch sizes of different vision encoders and the average number of visual tokens produced by each encoder over all images from the 8 evaluated benchmarks in Sec. [4.7](#S4.SS7 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"). All encoders are evaluated using the input resolution settings supported during their original training. For example, SAM is trained at a fixed resolution of 1024, whereas SigLIP 2 (naflex) preserves the original image resolution and aspect ratio.

Table 11: Configuration of different vision encoders and average visual tokens on 8 benchmarks used for evaluation in Sec. [4.7](#S4.SS7 "4.7 Document Understanding ‣ 4 Evaluation on Downstream Tasks ‣ MonkeyOCRv2: A Visual-Text Foundation Model for Document AI"). Any denotes using the original image resolution as input. For fixed-resolution settings, both the height and width are resized to the specified resolution. All encoders follow their original training input configurations.

|  |  |  |  |
| --- | --- | --- | --- |
| Vision encoder | Resolution | Patch size | Avg. visual tokens |
| CLIP [[85](#bib.bib1)] | 224 | 16 | 196 |
| Siglip 2 [[100](#bib.bib3)] | Any | 16 | 825 |
| RADIOv2.5 [[37](#bib.bib10)] | Any | 16 | 825 |
| OpenVision [[53](#bib.bib7)] | 384 | 8 | 2304 |
| DINOv3 [[92](#bib.bib114)] | Any | 16 | 825 |
| SAM [[44](#bib.bib4)] | 1024 | 16 | 4096 |
| SAM2 [[87](#bib.bib119)] | 1024 | 16 | 4096 |
| DiT [[51](#bib.bib102)] | 224 | 16 | 196 |
| oCLIP [[121](#bib.bib24)] | 512 | 16 | 1024 |
| MonkeyOCRv2-B | Any | 14 | 1082 |
| MonkeyOCRv2-S | Any | 14 | 1082 |

## Appendix E Examples from MonkeyDoc v2

![Refer to caption](images/fig_08.png)

Figure 10: Visualization of Arabic, German, English, Spanish, French, and Hindi images in MonkeyDoc v2.

![Refer to caption](images/fig_09.png)

Figure 11: Visualization of Indonesian, Italian, Japanese, Korean, Dutch, and Portuguese images in MonkeyDoc v2.

![Refer to caption](images/fig_10.png)

Figure 12: Visualization of Russian, Thai, Vietnamese, Simplified Chinese, and Traditional Chinese images in MonkeyDoc v2.
