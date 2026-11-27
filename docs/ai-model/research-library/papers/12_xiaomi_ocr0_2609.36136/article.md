# Xiaomi-OCR-0: A Unified 0.8B VLM via Q-Mask, CPT & Mix-RL

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Xiaomi Research | arXiv:2609.36136 (ก.ย.–ต.ค. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2609.36136](https://arxiv.org/abs/2609.36136)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [12_xiaomi_ocr0_2609.36136.pdf](12_xiaomi_ocr0_2609.36136.pdf)
> - **หมายเหตุการดึงข้อมูล:** หน้า arXiv HTML มีการตัดช่วงท้าย จึงดึงเนื้อหาและภาพจากไฟล์ PDF ฉบับเต็มมาผนวกต่อท้ายครบทุกหน้า
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - สร้างข้อมูล **~170 ล้านตัวอย่าง** ด้วย Ensemble Triplet Consensus (8 ผู้เชี่ยวชาญ) + Render-Guided Refine-and-Judge
>   - สูตรเทรน 3 ขั้นบน `Qwen3.5-0.8B-Base`: **Q-Mask Text Anchoring → OCR CPT → Mix-RL**
>   - ทำ **`96.83` บน OmniDocBench v1.6**, **`95.24` บน Real5-OmniDocBench** (#1) และ **`73` บน Chronicles-OCR (ลายมือพู่กันประวัติศาสตร์)**

---
\contribution

See [Contributions and Acknowledgments](#S7 "7 Contributions and Acknowledgments ‣ Xiaomi-OCR-0 Technical Report") section for a full author list.

# Xiaomi-OCR-0 Technical Report

SeerRay Team

###### Abstract

Compact OCR-specific vision-language models achieve strong document parsing performance, but often rely on costly supervision and focus primarily on visual-text reconstruction. We introduce Xiaomi-OCR-0, a unified 0.8B model for document parsing and OCR-centric understanding. We build an approximately 170M-sample OCR-centric corpus using an automated data engine that combines expert consensus, render-based verification, and targeted synthesis. Starting from Qwen3.5-0.8B, our progressive training recipe combines Q-Mask-based text anchoring, continued pretraining, and mixed-task reinforcement learning (Mix-RL). Xiaomi-OCR-0 achieves 95.24 on Real5-OmniDocBench, 96.83 on OmniDocBench v1.6, and 87.94 on Wild-OmniDocBench, while reaching an average score of 83.2 across five OCR-oriented VQA benchmarks. Ablations further show that, with sufficient parsing training, OCR-centric understanding supervision provides additional gains for document parsing.

 Homepage: <https://huggingface.co/spaces/SeerRay-Lab/Xiaomi-OCR-0>.

![[Uncaptioned image]](images/fig_01.png)

Figure 1: Performance overview of Xiaomi-OCR-0 on acquisition robustness (top left), in-the-wild parsing (top right), standard document parsing (bottom left), and OCR-centric understanding (bottom right).

## 1 Introduction

Optical Character Recognition (OCR) [[59](#bib.bib1), [21](#bib.bib3), [24](#bib.bib4)] connects text-rich visual inputs to language-based systems. Modern OCR systems increasingly need to support two complementary capabilities. Document parsing reconstructs a document’s content and structure, while OCR-centric understanding selects and interprets task-relevant visual text [[73](#bib.bib5), [32](#bib.bib9), [58](#bib.bib10), [47](#bib.bib11), [45](#bib.bib13)]. We use OCR-centric understanding to encompass OCR-oriented visual question answering (OCR-VQA) and key information extraction (KIE). These capabilities serve different purposes but are closely related in practice: parsing provides a faithful and structured representation of the document. At the same time, understanding enables selective, task-conditioned reasoning over its visual text. Their shared need for accurate recognition and layout interpretation motivates a single model that supports both through task-specific instructions. Recent OCR-specific vision-language models (VLMs) demonstrate strong parsing with compact and efficient architectures [[69](#bib.bib41), [80](#bib.bib22), [65](#bib.bib25), [8](#bib.bib73), [43](#bib.bib33)]. Extending this efficiency to OCR-centric understanding requires models to retain fine-grained text recognition while learning to select and interpret visual text according to the task.

Jointly developing these capabilities presents two challenges. First, reliable supervision is expensive to scale. Text, tables, formulas, and reading order require different verification procedures, while plausible model-generated annotations can conceal subtle errors. Second, their objectives differ: parsing requires faithful, exhaustive reconstruction, whereas understanding requires selective, task-conditioned responses. Simply mixing their training data therefore does not guarantee positive transfer. Our experiments reveal that the interaction between parsing and understanding depends strongly on the maturity of the underlying parsing capability. When parsing capability is still immature, introducing understanding supervision too early can interfere with developing a strong parsing foundation, resulting in negative transfer. As parsing capability matures, however, the same understanding supervision becomes beneficial, shifting from negative transfer.

We introduce Xiaomi-OCR-0, a unified 0.8B VLM initialized from Qwen3.5-0.8B [[55](#bib.bib50)]. To support large-scale OCR-centric training, we first build a high-quality data engine that integrates automated annotation, verification, sample mining, and targeted synthesis, enabling diverse, reliable supervision at scale with limited human intervention. Using the resulting 170M-sample corpus, we train Xiaomi-OCR-0 with a progressive recipe that moves from Q-Mask-based text anchoring [[72](#bib.bib6)] to multi-task continued pretraining (CPT), followed by mixed-task reinforcement learning (Mix-RL) on hard examples with verifiable rewards. The resulting model jointly supports document parsing and OCR-centric understanding through a shared instruction interface.

We also compare Mix-RL with multi-teacher on-policy distillation (MOPD) [[44](#bib.bib8)], showing that MOPD reaches competitive parsing performance with less training compute, while a longer Mix-RL run achieves higher final performance on both parsing and understanding. We further use task-specific 4B teachers to examine the relative capacity demands of the two capabilities.

With PP-DocLayoutV3 [[12](#bib.bib74)] providing layout detection, Xiaomi-OCR-0 achieves an Overall score of 95.24 on Real5-OmniDocBench, the highest among the compared methods. It scores 96.83 on OmniDocBench v1.6 and 87.94 on Wild-OmniDocBench, showing strong parsing on standard and recaptured documents. For OCR-centric understanding, it obtains a mean score of 83.2 across DocVQA, InfoVQA, ChartQA, OCRBench, and TextVQA, and achieves 59.09% accuracy on our in-house KIE benchmark.

Our contributions are threefold:

* •

  We identify a capability-dependent interaction between document parsing and OCR-centric understanding, showing that understanding supervision shifts from negative to positive transfer as the underlying parsing capability matures.
* •

  We build a scalable automated data pipeline that enables large-scale high-quality supervision with minimal human intervention.
* •

  We develop Xiaomi-OCR-0, a unified 0.8B VLM that performs strongly across document parsing, OCR-VQA, and KIE.

## 2 Data Engine

We construct an OCR-centric training corpus of approximately 170M samples spanning document parsing and OCR-centric understanding. The corpus uses a unified image–instruction–response format. This section focuses on the document-parsing data engine, which provides supervision for text, tables, and formulas. OCR-centric understanding supervision combines existing OCR-VQA data with structured field annotations generated according to task-specific schemas for KIE.

##### Region-level and page-level parsing data.

A region-level sample pairs a cropped text, table, or formula region with its recognition target. A page-level sample pairs a complete document image with its full parsing target, including content, structure, and reading order. Region-level supervision trains recognition on crops used in a two-stage pipeline; page-level supervision trains direct end-to-end parsing from a full-page image. We train the same VLM with both forms of supervision. These terms describe training inputs, and the reported data counts refer to samples rather than uniformly to document pages.

The data engine comprises three interacting components that address label selection, training value, and distributional coverage. The *automated annotation pipeline* (Section [2.1](#S2.SS1 "2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")) selects candidate labels for training through heterogeneous-expert consensus and render-guided refinement. *Multi-factor sample mining* (Section [2.2](#S2.SS2 "2.2 Multi-Factor Sample Mining ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")) determines which samples to emphasize, combining expert agreement, model self-consistency, and semantic clustering into training mixtures. The *synthetic data generation pipeline* (Section [2.3](#S2.SS3 "2.3 Synthetic Data Generation ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")) extends the corpus where real samples are insufficient, using coverage gaps and verified failure patterns as generation targets.

### 2.1 Automated Annotation Pipeline

The annotation pipeline operates on document regions, as illustrated in Figure [2](#S2.F2 "Figure 2 ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"). PP-DocLayoutV3 [[12](#bib.bib74)] first detects semantic regions on each page. We retain text, table, and formula regions, crop them individually, and annotate each crop with a heterogeneous expert pool. Regions with high expert agreement are accepted directly; regions with lower agreement undergo render-guided correction before being re-evaluated by the pool. Selected unresolved cases receive targeted human verification rather than entering training with uncertain labels.

![Refer to caption](images/fig_02.png)

Figure 2: Automated annotation pipeline. Heterogeneous experts annotate document regions, triplet consensus scores them, and render-based verification refines them when agreement is insufficient. Refined candidates return to the expert pool for re-consensus.

#### 2.1.1 Ensemble Triplet Consensus

A single parsing model can produce plausible but incorrect transcriptions or structures, making its predictions an insufficient quality signal. Agreement across heterogeneous models provides a practical alternative, although shared errors can still occur. We therefore introduce *Ensemble Triplet Consensus* (ETC), which ranks candidates using pool-wide agreement, selects a three-expert subset, and uses agreement within that subset to score annotations and route uncertain samples.

ETC differs from two related consensus schemes. CMCV in MinerU2.5-Pro [[65](#bib.bib25)] grades samples using the agreement pattern of three models relative to the target model. MCV in TeleOCR [[8](#bib.bib73)] selects the prediction with the highest pool-wide agreement and applies a binary acceptance threshold. ETC instead separates candidate ranking from annotation scoring and supports graded routing without requiring the target model to belong to the expert pool.

##### Expert pool and pairwise agreement.

For a region $x$, each expert in $\mathcal{M}=\{M\_{1},\ldots,M\_{N}\}$ independently produces a prediction $y\_{i}=M\_{i}(x)$. The initial pool contains eight models with different architectures, training data, and parsing strategies: PaddleOCR-VL-1.6 [[80](#bib.bib22)], MinerU2.5-Pro [[65](#bib.bib25)], GLM-OCR [[20](#bib.bib27)], dots.ocr [[38](#bib.bib39)], HunyuanOCR-1.5 [[36](#bib.bib44)], TeleOCR [[8](#bib.bib73)], OvisOCR2 [[43](#bib.bib33)], and Qianfan-OCR [[17](#bib.bib35)]. Their diversity provides complementary predictions rather than repeated estimates from a single model.

We measure pairwise agreement with a region-specific similarity $S(y\_{i},y\_{j})\in[0,1]$: the complement of normalized edit distance (NED), $1-\mathrm{NED}$, for text; Tree-Edit-Distance-based Similarity (TEDS) [[74](#bib.bib63)] for tables; and Character Detection Matching (CDM) [[66](#bib.bib64)] for formulas. The same similarity is used for candidate ranking and triplet scoring within each region type.

##### Triplet selection and pseudo-label construction.

We first compute each expert’s mean agreement with the rest of the pool:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ C\_{i}=\frac{1}{N-1}\sum\_{j\neq i}S(y\_{i},y\_{j}). $$ |  | (1) |

Let $C\_{(1)}\geq C\_{(2)}\geq\cdots\geq C\_{(N)}$ denote the ranked scores. The indices of the three highest-scoring experts form the consensus triplet $\mathcal{T}^{\star}=\{(1),(2),(3)\}$. This is a pool-wide ranking rule, rather than an exhaustive search for the triplet with maximum internal agreement. We define the region’s *expert agreement score* as

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ a(x)=\frac{1}{3}\sum\_{\begin{subarray}{c}i,j\in\mathcal{T}^{\star}\\ i<j\end{subarray}}S(y\_{i},y\_{j}). $$ |  | (2) |

This score measures agreement within the selected triplet; it is not a calibrated probability that the pseudo-label is correct. We select as the pseudo-label the triplet medoid, i.e., the candidate with the highest total agreement with the other two members:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ y^{\star}(x)=y\_{i^{\star}},\qquad i^{\star}=\arg\max\_{i\in\mathcal{T}^{\star}}\sum\_{j\in\mathcal{T}^{\star}\setminus\{i\}}S(y\_{i},y\_{j}). $$ |  | (3) |

Pool-wide scores thus determine which candidates participate, while $a(x)$ records their mean pairwise agreement.

##### Agreement tiers and routing.

We divide regions into three agreement tiers:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ d\_{\mathrm{agree}}(x)=\begin{cases}\text{high},&a(x)\geq 0.9,\\[2.0pt] \text{medium},&0.6\leq a(x)<0.9,\\[2.0pt] \text{low},&a(x)<0.6.\end{cases} $$ |  | (4) |

Regions in the high-agreement tier are accepted directly. Medium- and low-agreement regions are sent to the refine-and-judge module in Section [2.1.2](#S2.SS1.SSS2 "2.1.2 Render-Guided Refine-and-Judge ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"). Agreement tiers measure consensus across expert annotators. During sample mining, we also measure model self-consistency across repeated predictions for each sample.

#### 2.1.2 Render-Guided Refine-and-Judge

When experts disagree, comparing their output strings alone may not reveal whether a table topology or formula structure matches the source image. We therefore render a candidate annotation back into an image and compare it with the original region. This makes structural discrepancies visually explicit and follows the render-then-verify paradigm used in recent OCR systems [[65](#bib.bib25), [80](#bib.bib22), [8](#bib.bib73)].

We use Qwen3.5-122B-A10B [[55](#bib.bib50)] as the refinement model $M\_{\mathrm{refine}}$. It is outside the initial expert pool and handles visual verification and iterative correction, while the task-specialized experts provide recognition candidates.

##### Consensus-conditioned initialization.

Within $\mathcal{T}^{\star}$, we select the pair $(a,b)$ with the highest mutual agreement and provide their predictions, together with their source identifiers, as references:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \hat{y}^{(0)}=M\_{\mathrm{refine}}\big(x,\{(a,y\_{a}),(b,y\_{b})\}\big). $$ |  | (5) |

The model analyzes the discrepancies against the source image and produces an initial correction. Restricting the references to the most consistent pair limits conflicting candidate information without treating either reference as ground truth.

##### Iterative render verification.

The initial refinement stage has a verification budget of $T=3$ rounds. At round $t\in\{0,\ldots,T-1\}$, we render the current prediction as $r^{(t)}=R(\hat{y}^{(t)})$, using HTML for text and tables and LaTeX for formulas. The refinement model compares the source and rendered images and returns edit suggestions:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \delta^{(t)}=M\_{\mathrm{refine}}\big(x,r^{(t)},\hat{y}^{(t)}\big). $$ |  | (6) |

If $\delta^{(t)}=\varnothing$, verification terminates. Otherwise, a separate call applies the suggestions and returns a complete corrected annotation:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \hat{y}^{(t+1)}=M\_{\mathrm{refine}}\big(x,r^{(t)},\hat{y}^{(t)},\delta^{(t)}\big). $$ |  | (7) |

After a correction, a task-specific correction-magnitude threshold also permits early stopping when successive predictions change only slightly. Either stopping condition sends the resulting candidate directly to re-consensus; only samples that remain unconverged after exhausting the verification budget enter the second stage below. Expert references are supplied only during initialization; later rounds remain grounded in the source image, the current prediction, and its rendering.

##### History-aware decoupled refinement.

If the first stage exhausts its verification budget without convergence, we apply a second-stage Critique–Refine–Verify procedure. The key difference is a history-aware diagnosis: the critique call receives the full first-stage verification history $\mathcal{H}$ to identify errors that persist across rounds. Diagnosis, correction, and final verification are performed in three separate calls:

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\delta^{\star} $$ | $$ \displaystyle=M\_{\mathrm{refine}}\big(x,R(\hat{y}^{(T)}),\hat{y}^{(T)},\mathcal{H}\big), $$ |  | (8) |
|  | $$ \displaystyle\hat{y}\_{2} $$ | $$ \displaystyle=M\_{\mathrm{refine}}\big(x,R(\hat{y}^{(T)}),\hat{y}^{(T)},\delta^{\star}\big), $$ |  |
|  | $$ \displaystyle\delta\_{2} $$ | $$ \displaystyle=M\_{\mathrm{refine}}\big(x,R(\hat{y}\_{2}),\hat{y}\_{2}\big). $$ |  |

The second-stage candidate proceeds only when the final check returns no further edits, i.e., $\delta\_{2}=\varnothing$.

##### Re-consensus and residual review.

A converged refined prediction is added to the original predictions as one additional candidate. ETC then recomputes the ranking, triplet, pseudo-label, and agreement score. Only regions assigned to the high-agreement tier by Eq. ([4](#S2.E4 "Equation 4 ‣ Agreement tiers and routing. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")) after re-consensus enter the automatically accepted corpus; refinement is not assumed to increase agreement. Unresolved regions are withheld, with selected cases routed to human verification. Verified hard cases can also provide reference patterns for synthesis.

### 2.2 Multi-Factor Sample Mining

High expert agreement is useful for label selection but does not make every sample equally useful for training. Sampling only by corpus frequency can underrepresent rare layouts, whereas sampling only by low self-consistency can overconcentrate on a narrow set of patterns. We therefore combine expert agreement, model self-consistency, and semantic coverage to construct task-specific mixtures for continued pretraining (CPT) and reinforcement learning (RL). The same signals identify where synthetic data are needed.

For each region sample $x\_{i}$, we compute:

* •

  Expert agreement $a\_{i}\in[0,1]$, given by the score in Eq. ([2](#S2.E2 "Equation 2 ‣ Triplet selection and pseudo-label construction. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")). It measures agreement among the selected experts.
* •

  Self-consistency $u\_{i}\in[0,1]$, given by the mean pairwise similarity across multiple stochastic inference passes of the current model, using the same region-specific similarity $S$ as in Section [2.1.1](#S2.SS1.SSS1 "2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"). Lower self-consistency indicates greater variation across the model’s predictions for the same input.
* •

  Semantic cluster $k(i)\in\{1,\ldots,K\}$, obtained by extracting region-image embeddings with Qwen3-VL-Embedding [[37](#bib.bib16)] and applying K-Means separately for each task type. Clusters capture variation in visual layout and semantic content.

The model used to compute $u\_{i}$ is not part of the expert pool used to compute $a\_{i}$. These scores address different questions: how strongly the experts agree on a label and how consistently the model responds to the sample. Repeated predictions can agree while being incorrect, so self-consistency measures prediction stability. We use it with expert agreement to select candidates for error analysis.

##### Cluster-based sampling.

Sampling proceeds in two stages. First, within each task type, let $\mathcal{C}\_{1},\ldots,\mathcal{C}\_{K}$ denote the nonempty clusters and let $n\geq K$ be the nominal sampling budget. We allocate cluster-level quotas to retain broad distributional coverage: large clusters receive quotas proportional to their size, while small clusters ($|\mathcal{C}\_{k}|<n/K$) are amplified by an over-sampling factor $\rho$:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ q\_{k}=\begin{cases}\max\left(1,\lfloor\rho\cdot|\mathcal{C}\_{k}|\rfloor\right),&|\mathcal{C}\_{k}|<n/K,\\[6.0pt] \min\left(|\mathcal{C}\_{k}|,\max\left(1,\operatorname{round}\left(n\cdot|\mathcal{C}\_{k}|/N\_{\mathrm{data}}\right)\right)\right),&|\mathcal{C}\_{k}|\geq n/K,\end{cases} $$ |  | (9) |

where $N\_{\mathrm{data}}$ is the total number of samples. This heuristic does not, in general, make the quotas sum to $n$; the number of draws is $\sum\_{k}q\_{k}$.

Second, we draw $q\_{k}$ samples with replacement within each cluster using weights based on expert agreement and model self-consistency. Repeated draws allow rare clusters to receive quotas larger than their number of distinct samples. For $x\_{i}\in\mathcal{C}\_{k}$,

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ P(i\mid k)=\frac{(a\_{i}+\varepsilon)^{f\_{a}/\tau}(1-u\_{i}+\varepsilon)^{f\_{u}/\tau}}{\displaystyle\sum\_{j:x\_{j}\in\mathcal{C}\_{k}}(a\_{j}+\varepsilon)^{f\_{a}/\tau}(1-u\_{j}+\varepsilon)^{f\_{u}/\tau}}, $$ |  | (10) |

where $f\_{a},f\_{u}\geq 0$ control the emphasis on expert agreement and model self-consistency, $\varepsilon>0$ keeps both bases strictly positive, and $\tau>0$ is the sampling temperature. At $\tau=1$, the weights are proportional to $(a\_{i}+\varepsilon)^{f\_{a}}(1-u\_{i}+\varepsilon)^{f\_{u}}$; as $\tau\to\infty$, sampling approaches uniform selection within each cluster. Adjusting these parameters supports broad-coverage mixtures for CPT and mixtures that place greater weight on low-self-consistency samples for RL. At the same time, cluster quotas preserve representation across the data distribution.

##### Hard-sample mining.

We select candidate samples with high expert agreement and low model self-consistency. Using $a\_{i}$ and $u\_{i}$ defined above, the candidate pool is

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{D}\_{\mathrm{candidate}}=\left\{x\_{i}\in\mathcal{D}\;\middle|\;a\_{i}\geq\tau\_{a},\ u\_{i}\leq\tau\_{u}\right\}, $$ |  | (11) |

where $\tau\_{a}$ and $\tau\_{u}$ are thresholds for expert agreement and model self-consistency, respectively. We verify candidate errors by comparing model predictions with verified reference annotations, then categorize the confirmed discrepancies.

The agent combines cluster assignments with visual and structural attributes, task types, and discrepancies from reference annotations to categorize recurring failure patterns.

### 2.3 Synthetic Data Generation

Sample mining can redistribute existing examples, but it cannot supply missing structures, writing styles, or character combinations. The synthetic pipeline complements real-data annotation by generating image–annotation pairs in two modes: *coverage-driven synthesis* expands underrepresented parts of the data distribution, while *failure-driven synthesis* creates targeted variants around diagnosed model errors.

Agents automate material organization, generator construction, and recipe execution; human experts define the initial rules, constraints, and reference materials, and review the resulting data and evaluation outcomes. When recipe validation involves training, agents also orchestrate data mixing, supervised fine-tuning (SFT), evaluation, and recipe revision.

##### Shared synthesis infrastructure.

Both modes use reusable generation and quality-control components; they differ in how they select generation targets and synthesis parameters. Drawing on published synthesis methods and an internally curated collection of fonts, text corpora, and rendering assets authorized for this use, the agent composes recipes from structural templates, text, visual styles, backgrounds, and degradation parameters. For template-based documents, structurally annotated HTML/CSS pages are rendered into image–annotation pairs using a browser or another rendering engine. Quality control combines task-appropriate rule-based validation, rendering-consistency checks, deduplication, and filtering to verify agreement among the image, annotation, output structure, and task format. Invalid samples are rejected or regenerated before training.

#### 2.3.1 Coverage-Driven Synthesis

Coverage-driven synthesis addresses gaps in content, structure, visual style, and domain, without requiring an observed model error on every target pattern. We use template-driven generation for conventional document structures and material-driven simulation for low-resource scenarios.

##### Conventional document structures.

For text, tables, formulas, and common document layouts, the agent builds a template seed library from two sources: underrepresented clusters identified by sample mining and existing diverse templates. The latter include long tables, complex headers, merged cells, and uncommon page layouts. Cluster analysis supplies evidence of coverage gaps, while the template collection provides structures that may be rare or absent in the real-data pool. These seeds configure the shared generators to vary content, appearance, and degradation conditions around the selected coverage targets.

##### Low-resource visual-text scenarios.

For calligraphy, special fonts, and low-resource scenarios, real examples alone may not provide sufficient character and style coverage. We use reference works, font files, individual characters or partial glyphs, and real backgrounds as visual priors, within the scope of their respective permissions. Guided by the target text corpus and commonly confused characters, the agent organizes, renders, and augments these materials to vary character combinations, writing styles, and degradation conditions. Real samples anchor visual authenticity, while synthetic expansion increases coverage of long-tail characters and combinations.

#### 2.3.2 Failure-Driven Synthesis

Failure-driven synthesis takes the candidate pool $\mathcal{D}\_{\mathrm{candidate}}$ defined in Eq. ([11](#S2.E11 "Equation 11 ‣ Hard-sample mining. ‣ 2.2 Multi-Factor Sample Mining ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")), diagnoses the current model’s errors while training, and generates controlled variants that preserve the difficult factors. Unlike coverage-driven synthesis, its objective addresses an observed model weakness rather than a distributional gap alone.

##### Error diagnosis.

Before error analysis or synthesis, we randomly partition the candidate pool by source document into a training set $\mathcal{D}\_{\mathrm{candidate}}^{\mathrm{train}}$ and a frozen validation set $\mathcal{D}\_{\mathrm{candidate}}^{\mathrm{val}}$. When document identity is unavailable, the source page is the grouping unit. Regions from the same source group, together with linked near-duplicates and synthetic derivatives, remain in the same partition. Validation source groups are excluded not only from the candidate training set but also from the base SFT mixture and all synthesis inputs in every iteration. Only training groups supply examples for error analysis, synthesis conditioning, and SFT. The validation split supports recipe selection, gain measurement, and stopping decisions, rather than serving as an independent final test set.

The agent analyzes the training split by task type, semantic cluster, visual and structural attributes, and discrepancies between model predictions and reference annotations. Comparing against references helps distinguish incorrect predictions from inference instability alone and organize errors into recurring patterns for targeted generation.

##### Hard-sample-conditioned generation.

For each diagnosed training example, the pipeline conditions the shared generators on its source image and annotation to reconstruct its content and structure. The agent compares the reconstruction with the original, then adjusts templates, text, fonts, layout, and degradation parameters. It generates multiple variants that retain the relevant difficulty—such as merged cells, nested formulas, complex layouts, or output-format constraints—while varying other aspects of content and appearance. The goal is not merely to duplicate a hard image, but to expand the range of examples exhibiting its diagnosed failure pattern. The variants then pass through the shared quality-control components.

##### Recipe validation and iteration.

To evaluate a synthesis recipe, the filtered targeted data are mixed at a predefined ratio with the base training data after excluding all validation source groups and their linked derivatives. This validation-excluded mixture is used for SFT, and the exclusion is maintained across recipe revisions. The resulting model is evaluated on the frozen hard validation set, with regression evaluation used to check for degradation beyond the targeted patterns. Based on these results, the agent accepts the recipe, adjusts synthesis parameters, or revisits the error analysis. Human experts review sampled outputs and final results rather than manually initiating each iteration.

Coverage-driven synthesis expands underrepresented patterns; failure-driven synthesis tests whether targeted additions resolve verified errors.

## 3 Progressive Training Recipe

Figure [3](#S3.F3 "Figure 3 ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report") illustrates the overall training recipe. Starting from Qwen3.5-0.8B [[55](#bib.bib50)], the model first undergoes text-anchoring pretraining following Q-Mask, which establishes fine-grained alignment between text content and its spatial location. It then undergoes OCR-centric continued pretraining to expand its multi-task OCR capabilities, followed by Mix-RL on hard examples to optimize document parsing and OCR-centric understanding with verifiable task rewards.

![Refer to caption](images/fig_03.png)

Figure 3: Overview of the progressive training recipe.

### 3.1 Text-Anchoring Pretraining

Text-anchoring pretraining follows the Q-Mask framework [[72](#bib.bib6)], which introduces a query-conditioned mask decoder and supervises a spatial mask together with the answer tokens. The model is trained with Q-Mask’s Spatial Supervision Alignment (SSA) objective, which jointly optimizes next-token prediction and mask prediction:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}\_{\mathrm{SSA}}=\lambda\_{\mathrm{txt}}\,\mathcal{L}\_{\mathrm{NTP}}+\lambda\_{\mathrm{seg}}\,(\mathcal{L}\_{\mathrm{Dice}}+\mathcal{L}\_{\mathrm{CE}}), $$ |  | (12) |

The training data combine the original TextAnchor-26M dataset with document parsing data produced by our data engine. Applying the same Q-Mask construction scheme converts these samples into text-anchoring instances, extending spatial supervision from scene text to document-centric parsing.

### 3.2 Continued Pretraining

Building on the image-text spatial alignment established during text-anchoring pretraining, we further perform OCR-centric continued pretraining (CPT). Using a large-scale, multi-task OCR corpus, this stage expands task coverage and trains the model to produce outputs for multiple OCR tasks in a shared autoregressive format. It also provides the initialization for Mix-RL. We retain the vision-language backbone trained during the Q-Mask stage and remove the mask decoder. The model is trained with the standard next-token prediction objective; in addition, the single multi-token prediction (MTP) head already present in the base model is retained and jointly trained:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}\_{\mathrm{CPT}}(\theta)=-\mathbb{E}\_{(I,c,y)\sim\mathcal{D}}\left[\sum\_{t=1}^{|y|}\log\pi\_{\theta}\!\left(y\_{t}\mid y\_{<t},I,c\right)\right]+\lambda\_{\mathrm{MTP}}\mathcal{L}\_{\mathrm{MTP}}(\theta), $$ |  | (13) |

where $\mathcal{L}\_{\mathrm{MTP}}(\theta)$ denotes the auxiliary loss associated with the MTP head and $\lambda\_{\mathrm{MTP}}$ is its weight.

The continued-pretraining corpus is centered on document parsing data produced by the data engine, covering recognition from region crops and direct parsing from full-page images (Section [2](#S2.SS0.SSS0.Px1 "Region-level and page-level parsing data. ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")). It is complemented by OCR-centric understanding supervision, OCR-centric captioning, scene text, handwritten and calligraphic data, and long-tail tasks such as chemical formulas and charts.

### 3.3 Reinforcement Learning

Token-level cross-entropy in supervised training primarily constrains the model to imitate the target sequence token by token, and does not directly penalize document-level issues such as structural errors, missing fields, layout relations, or reading order [[43](#bib.bib33), [31](#bib.bib37), [10](#bib.bib36)]. We therefore apply Mix-RL after continued pretraining, jointly optimizing document parsing and OCR-centric understanding with task-specific rewards on mined hard examples.

We adopt a DAPO-style policy optimization objective [[76](#bib.bib7)], building on GRPO [[56](#bib.bib68)] with token-level loss aggregation, clip-higher, and dynamic sampling:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{J}\_{\mathrm{GRPO}}(\theta)=\mathbb{E}\_{x\sim\mathcal{D},\ \{o\_{i}\}\_{i=1}^{G}\sim\pi\_{\mathrm{old}}}\left[\frac{1}{\sum\_{i=1}^{G}|o\_{i}|}\sum\_{i=1}^{G}\sum\_{t=1}^{|o\_{i}|}\min\!\left(r\_{i,t}(\theta)\hat{A}\_{i},\operatorname{clip}\!\left(r\_{i,t}(\theta),1-\varepsilon\_{\mathrm{low}},1+\varepsilon\_{\mathrm{high}}\right)\hat{A}\_{i}\right)\right], $$ |  | (14) |

where $r\_{i,t}(\theta)$ is the token-level importance ratio, $\hat{A}\_{i}$ is the group-normalized advantage, and $\varepsilon\_{\mathrm{low}},\varepsilon\_{\mathrm{high}}$ are the decoupled clipping bounds.

The objective in Eq. ([14](#S3.E14 "Equation 14 ‣ 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report")) does not include an explicit KL penalty to a reference policy. Within each rollout group, token-level aggregation assigns the same loss weight to each generated token rather than averaging sequence-normalized losses, which is relevant for OCR outputs with substantial length variation. Clip-higher relaxes the upper clipping bound to accommodate beneficial probability increases, and dynamic sampling discards rollout groups with zero within-group reward variance so that policy updates use groups with informative relative reward differences. We use this objective to optimize document-parsing and OCR-centric understanding rewards.

The RL data are obtained from hard cases mined by the data engine using multi-factor sample mining (Section [2.2](#S2.SS2 "2.2 Multi-Factor Sample Mining ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")). After secondary filtering and review by both a stronger language model and human annotators, the retained samples form a training pool covering document parsing (text, tables, formulas, and full-page documents) and OCR-centric understanding. During training, dynamic sampling filters rollout groups by their reward variance.

The reward function is routed by task type. For region-level document parsing samples, we use text edit similarity, table TEDS, or formula CDM, depending on the sample type. For full-page document parsing samples, multi-granularity adaptive matching (MGAM) [[65](#bib.bib25)] first aligns predicted elements with the ground-truth elements. Similarities are then computed by element type and aggregated using the modality character coverage in the ground truth:

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ R\_{\mathrm{doc}}=w\_{\mathrm{text}}\,s\_{\mathrm{text}}+w\_{\mathrm{table}}\,s\_{\mathrm{table}}+w\_{\mathrm{formula}}\,s\_{\mathrm{formula}}, $$ |  | (15) |

where $s\_{\mathrm{text}}$, $s\_{\mathrm{table}}$, and $s\_{\mathrm{formula}}$ denote text edit similarity, table TEDS, and formula CDM, respectively, and the character coverage of each modality in the ground truth determines the weights. Within OCR-centric understanding, rewards follow the subtask format. For KIE samples, the model output first undergoes JSON validity checking, followed by entity- and field-level matching; the reward is computed from the normalized edit similarity of field values, with missing fields receiving zero score. For OCR-VQA samples, we use the Average Normalized Levenshtein Similarity (ANLS) [[4](#bib.bib67)] to evaluate answer correctness. Outputs that cannot be parsed, violate the required format, or exceed the length limit receive a zero reward.

Table 1: Comparison on OmniDocBench v1.6 [[65](#bib.bib25)].

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Method | Size | Overall$\uparrow$ | Text Edit$\downarrow$ | Formula CDM$\uparrow$ | Table TEDS$\uparrow$ | Table TEDS-S$\uparrow$ | Reading Order Edit$\downarrow$ |
| General VLMs | | | | | | | |
| Ovis2.6-30B-A3B [[42](#bib.bib14)] | 30B | 93.70 | 0.035 | 95.17 | 89.44 | 92.40 | 0.135 |
| Gemini 3 Pro [[25](#bib.bib17)] | - | 92.91 | 0.064 | 95.99 | 89.15 | 92.96 | 0.165 |
| Gemini 3 Flash [[18](#bib.bib18)] | - | 92.62 | 0.066 | 95.16 | 89.29 | 93.51 | 0.172 |
| Qwen3-VL-235B [[2](#bib.bib15)] | 235B | 89.78 | 0.063 | 92.55 | 83.07 | 86.75 | 0.166 |
| GPT-5.2 [[52](#bib.bib19)] | - | 86.59 | 0.114 | 88.21 | 82.95 | 87.93 | 0.193 |
| Kimi K2.5 [[33](#bib.bib20)] | 1T | 84.53 | 0.107 | 83.50 | 80.76 | 84.00 | 0.211 |
| InternVL3.5-241B [[67](#bib.bib21)] | 241B | 83.76 | 0.130 | 89.95 | 74.35 | 79.78 | 0.215 |
| Specialized OCR Models | | | | | | | |
| Marker [[16](#bib.bib32)] | – | 78.44 | 0.157 | 85.24 | 65.77 | 73.24 | 0.243 |
| POINTS-Reader [[39](#bib.bib49)] | 3B | 83.37 | 0.096 | 85.72 | 73.98 | 77.40 | 0.198 |
| Nanonets-OCR-s [[50](#bib.bib48)] | 3B | 83.61 | 0.108 | 81.46 | 80.18 | 84.51 | 0.213 |
| Mistral OCR [[48](#bib.bib47)] | - | 85.66 | 0.097 | 89.91 | 76.78 | 80.93 | 0.171 |
| olmOCR [[54](#bib.bib46)] | 7B | 85.74 | 0.139 | 88.10 | 83.00 | 87.17 | 0.216 |
| Dolphin-1.5 [[23](#bib.bib30)] | 0.3B | 86.52 | 0.094 | 87.49 | 81.43 | 84.82 | 0.167 |
| MonkeyOCR-pro-3B [[79](#bib.bib31)] | 3B | 88.57 | 0.074 | 88.74 | 84.35 | 88.62 | 0.189 |
| OCRVerse [[81](#bib.bib45)] | 4B | 88.60 | 0.063 | 89.61 | 82.44 | 86.27 | 0.163 |
| Dolphin-v2 [[22](#bib.bib29)] | 3B | 89.50 | 0.069 | 91.01 | 84.40 | 87.44 | 0.150 |
| DeepSeek-OCR 2 [[69](#bib.bib41)] | 3B | 90.25 | 0.050 | 91.84 | 83.89 | 87.75 | 0.144 |
| OpenDoc-0.1B [[19](#bib.bib40)] | 0.1B | 90.67 | 0.049 | 93.02 | 83.88 | 87.45 | 0.140 |
| dots.ocr [[38](#bib.bib39)] | 3B | 90.77 | 0.048 | 89.95 | 87.18 | 90.58 | 0.138 |
| FireRed-OCR [[70](#bib.bib38)] | 2B | 93.26 | 0.037 | 95.44 | 88.04 | 91.06 | 0.131 |
| ABot-OCR [[31](#bib.bib37)] | 2B | 93.30 | 0.037 | 94.86 | 88.69 | 91.87 | 0.137 |
| Logics-Parsing-v2 [[10](#bib.bib36)] | 4B | 93.33 | 0.041 | 95.65 | 88.42 | 91.98 | 0.137 |
| Youtu-Parsing [[9](#bib.bib28)] | 2.5B | 93.74 | 0.044 | 93.63 | 92.02 | 95.00 | 0.116 |
| Qianfan-OCR [[17](#bib.bib35)] | 4B | 93.90 | 0.040 | 95.08 | 90.53 | 93.31 | 0.130 |
| Unlimited-OCR [[75](#bib.bib34)] | 3B-A0.5B | 93.92 | 0.042 | 95.79 | 90.16 | 93.32 | 0.129 |
| PaddleOCR-VL [[13](#bib.bib24)] | 0.9B | 94.18 | 0.040 | 95.91 | 90.65 | 93.74 | 0.135 |
| HunyuanOCR-1.5 [[36](#bib.bib44)] | 1B | 94.74 | 0.039 | 94.50 | 93.67 | 94.71 | 0.129 |
| PaddleOCR-VL-1.5 [[14](#bib.bib23)] | 0.9B | 94.93 | 0.038 | 96.89 | 91.67 | 94.37 | 0.130 |
| GLM-OCR [[20](#bib.bib27)] | 0.9B | 95.22 | 0.044 | 97.18 | 92.83 | 95.39 | 0.133 |
| MinerU2.5-Pro [[65](#bib.bib25)] | 1.2B | 95.75 | 0.036 | 97.45 | 93.42 | 95.92 | 0.120 |
| PaddleOCR-VL-1.6 [[80](#bib.bib22)] | 0.9B | 96.33 | 0.033 | 97.49 | 94.76 | 97.11 | 0.127 |
| OvisOCR2 [[43](#bib.bib33)] | 0.8B | 96.58 | 0.025 | 97.53 | 94.76 | 97.16 | 0.111 |
| TeleOCR [[8](#bib.bib73)] | 1.2B | 96.87 | 0.027 | 96.36 | 97.05 | 98.52 | 0.122 |
| Ours | 0.8B | 96.83 | 0.031 | 98.50 | 95.11 | 97.19 | 0.122 |

## 4 Evaluation

We evaluate content and structure recovery, robustness to acquisition artifacts and uncommon writing styles, and the ability to use document content for question answering and structured extraction. The benchmarks cover full-page parsing, individual elements, historical scripts, OCR-VQA, and KIE.

### 4.1 Inference Setup and Metrics

##### Document-parsing inference.

The main OmniDocBench v1.6, Real5, and Wild comparisons use two-stage inference: PP-DocLayoutV3 [[12](#bib.bib74)] detects regions, Xiaomi-OCR-0 recognizes each crop, and the predictions are assembled into a page-level output. The reported 0.8B parameter count excludes the external layout detector.

##### Metrics and aggregation.

For document parsing, we report text and reading-order normalized edit distances (lower is better), formula CDM, and table TEDS and TEDS-S. TEDS measures both structure and cell content; TEDS-S measures structure alone. Each parsing benchmark retains its own Overall score.

For OCR-oriented question answering, Overall is the arithmetic mean of DocVQA, InfoVQA, ChartQA, OCRBench, and TextVQA, with all five scores expressed on a 0–100 scale. Models with missing results retain their available individual scores but are not assigned an Overall score. KIE is evaluated by normalized exact match after lenient JSON parsing and key-and-value normalization; task-level and document-category results are reported separately.

### 4.2 Document Parsing

Table 2: Comparison on Real5-OmniDocBench [[82](#bib.bib55)].

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Method | Size | Overall$\uparrow$ | Scanning$\uparrow$ | Warping$\uparrow$ | Screen-Photo$\uparrow$ | Illumination$\uparrow$ | Skew$\uparrow$ |
| General VLMs | | | | | | | |
| Kimi-K2.6 [[49](#bib.bib75)] | 1T | 89.76 | 90.08 | 89.62 | 89.58 | 89.91 | 89.61 |
| Gemini 3 Pro [[25](#bib.bib17)] | - | 89.24 | 89.47 | 88.90 | 88.86 | 89.53 | 89.45 |
| Kimi K2.5 [[33](#bib.bib20)] | 1T | 89.09 | 89.67 | 88.86 | 88.39 | 89.66 | 88.86 |
| Doubao-Seed-2.1-Pro [[5](#bib.bib76)] | - | 89.02 | 88.85 | 89.36 | 88.99 | 89.13 | 88.79 |
| Qwen3-VL-235B [[2](#bib.bib15)] | 235B | 88.90 | 89.43 | 89.99 | 89.27 | 89.27 | 86.56 |
| Gemini 2.5 Pro [[11](#bib.bib51)] | - | 88.21 | 89.25 | 87.63 | 87.11 | 87.97 | 89.07 |
| Qwen2.5-VL-72B [[3](#bib.bib77)] | 72B | 86.92 | 86.19 | 87.77 | 86.48 | 87.25 | 86.90 |
| GPT-5.2 [[52](#bib.bib19)] | - | 78.66 | 84.43 | 76.26 | 76.75 | 80.88 | 75.00 |
| Specialized OCR Models | | | | | | | |
| Marker-1.8.2 [[16](#bib.bib32)] | – | 60.10 | 70.27 | 58.98 | 63.65 | 66.31 | 41.27 |
| Dolphin-1.5 [[23](#bib.bib30)] | 0.3B | 61.48 | 83.39 | 50.50 | 69.76 | 75.61 | 28.16 |
| Dolphin [[23](#bib.bib30)] | 322M | 61.78 | 72.16 | 60.35 | 64.29 | 67.29 | 44.83 |
| PP-StructureV3 [[15](#bib.bib78)] | – | 64.45 | 84.68 | 59.34 | 66.89 | 73.38 | 37.98 |
| DeepSeek-OCR 2 [[69](#bib.bib41)] | 3B | 73.01 | 89.59 | 66.53 | 71.65 | 76.02 | 61.28 |
| DeepSeek-OCR [[68](#bib.bib42)] | 3B | 73.99 | 86.17 | 67.20 | 75.31 | 78.10 | 63.01 |
| MinerU2-VLM [[53](#bib.bib79)] | 0.9B | 76.95 | 83.60 | 73.73 | 78.77 | 80.51 | 68.16 |
| MonkeyOCR-pro-1.2B [[79](#bib.bib31)] | 1.9B | 77.15 | 84.64 | 76.59 | 80.24 | 82.11 | 62.18 |
| MonkeyOCR-3B [[79](#bib.bib31)] | 3.7B | 78.29 | 84.65 | 77.27 | 80.71 | 83.16 | 65.67 |
| MonkeyOCR-pro-3B [[79](#bib.bib31)] | 3.7B | 79.49 | 86.94 | 78.90 | 82.44 | 84.71 | 64.47 |
| Nanonets-OCR-s [[50](#bib.bib48)] | 3B | 84.19 | 85.52 | 83.56 | 84.86 | 85.01 | 81.98 |
| PaddleOCR-VL [[13](#bib.bib24)] | 0.9B | 85.54 | 92.11 | 85.97 | 82.54 | 89.61 | 77.47 |
| MinerU2.5 [[51](#bib.bib26)] | 1.2B | 85.61 | 90.06 | 83.76 | 89.41 | 89.57 | 75.24 |
| dots.ocr [[38](#bib.bib39)] | 3B | 86.38 | 86.87 | 86.01 | 87.18 | 87.57 | 84.27 |
| MonkeyOCRv2-S-Parsing [[41](#bib.bib80)] | 0.6B | 87.90 | 88.87 | 88.17 | 87.64 | 86.75 | 88.09 |
| MinerU2.5-Pro [[65](#bib.bib25)] | 1.2B | 88.94 | 92.11 | 88.72 | 91.29 | 91.31 | 81.26 |
| MonkeyOCRv2-B-Parsing [[41](#bib.bib80)] | 0.7B | 89.22 | 89.49 | 89.70 | 88.40 | 88.54 | 89.97 |
| GLM-OCR [[20](#bib.bib27)] | 0.9B | 90.32 | 92.67 | 90.68 | 91.75 | 91.12 | 85.39 |
| PaddleOCR-VL-1.5 [[14](#bib.bib23)] | 0.9B | 92.05 | 93.43 | 91.25 | 91.76 | 92.16 | 91.66 |
| OvisOCR2 [[43](#bib.bib33)] | 0.8B | 92.29 | 93.77 | 91.40 | 93.09 | 92.88 | 90.33 |
| PaddleOCR-VL-1.6 [[80](#bib.bib22)] | 0.9B | 93.19 | 94.74 | 92.48 | 92.78 | 93.28 | 92.66 |
| Ours | 0.8B | 95.24 | 96.41 | 95.46 | 94.47 | 95.39 | 94.46 |

#### 4.2.1 Standard Documents: OmniDocBench v1.6

OmniDocBench v1.6 [[65](#bib.bib25)] jointly tests recovery of text, formulas, tables, and reading order across 1,651 pages with diverse layouts. Its adaptive matching reduces sensitivity to predicted element segmentation, supporting comparison across parsers with different output granularities.

With a 0.8B VLM, our two-stage system reaches 96.83 Overall, close to TeleOCR’s 96.87 with a 1.2B VLM and above the same-size OvisOCR2 at 96.58 (Table [1](#S3.T1 "Table 1 ‣ 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report")). Formula recognition is its clearest strength: CDM reaches 98.50, the highest in the comparison. OvisOCR2 retains lower text and reading-order edit distances, and TeleOCR has stronger table scores. The formula advantage is consistent with the data engine’s use of CDM-based expert agreement and render-guided correction of disputed labels (Section [2](#S2 "2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")). This suggests a task-specific bias: annotation choices may shape the model’s relative strengths across parsing tasks.

#### 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench

Real5-OmniDocBench [[82](#bib.bib55)] tests parsing under five acquisition conditions. It contains 6,775 recaptured images of OmniDocBench v1.5 pages, covering scanning, warping, screen photography, uneven illumination, and skew. Our system leads the compared methods both overall (95.24) and under each of the five conditions (Table [2](#S4.T2 "Table 2 ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report")). Relative to PaddleOCR-VL-1.6, the Overall gain is 2.05 points, rising to 2.98 on warped pages and 2.11 under uneven illumination. Gains across all five conditions indicate robustness to both geometric deformation and appearance changes.

Wild-OmniDocBench [[34](#bib.bib65)] extends this test to documents recaptured in physical scenes, with glare, moiré patterns, perspective distortion, blur, and uneven illumination. At 87.94 Overall, our system trails TeleOCR’s 88.53 while attaining the lowest reading-order edit distance in the comparison, 0.1931 (Table [3](#S4.T3 "Table 3 ‣ 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report")). Recovering element order remains a strength under difficult capture conditions; table reconstruction leaves more room for improvement relative to TeleOCR.

Table 3: Comparison on Wild-OmniDocBench [[34](#bib.bib65)].

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Method | Size | Overall$\uparrow$ | Text Edit$\downarrow$ | Formula CDM$\uparrow$ | Table TEDS$\uparrow$ | Table TEDS-S$\uparrow$ | Reading Order Edit$\downarrow$ |
| Specialized OCR Models | | | | | | | |
| Logics-Parsing-v2 [[10](#bib.bib36)] | 4B | 77.10 | 0.4029 | 91.40 | 80.19 | 87.16 | 0.2355 |
| HunyuanOCR-1.5 [[36](#bib.bib44)] | 1B | 77.62 | 0.1979 | 85.12 | 67.54 | 70.67 | 0.2750 |
| dots.ocr [[38](#bib.bib39)] | 3B | 81.84 | 0.1483 | 85.00 | 75.32 | 80.20 | 0.2200 |
| PaddleOCR-VL-1.5 [[14](#bib.bib23)] | 0.9B | 84.64 | 0.1461 | 86.72 | 81.80 | 86.52 | 0.2138 |
| GLM-OCR [[20](#bib.bib27)] | 0.9B | 85.08 | 0.1514 | 89.09 | 81.31 | 85.90 | 0.2228 |
| MinerU2.5-Pro [[65](#bib.bib25)] | 1.2B | 87.33 | 0.1362 | 90.15 | 85.46 | 90.12 | 0.2013 |
| PaddleOCR-VL-1.6 [[80](#bib.bib22)] | 0.9B | 87.36 | 0.1369 | 88.42 | 85.76 | 90.14 | 0.2057 |
| OvisOCR2 [[43](#bib.bib33)] | 0.8B | 87.91 | 0.1290 | 90.37 | 85.13 | 89.11 | 0.2021 |
| TeleOCR [[8](#bib.bib73)] | 1.2B | 88.53 | 0.1173 | 88.26 | 89.05 | 92.14 | 0.2011 |
| Ours | 0.8B | 87.94 | 0.1233 | 89.55 | 86.61 | 90.94 | 0.1931 |

#### 4.2.3 Element-Level Recognition

|  |  |  |
| --- | --- | --- |
| Model | Size | TEDS$\uparrow$ |
| LightOnOCR-2 [[60](#bib.bib81)] | 1B | 51.42 |
| Qwen3.5-2B [[55](#bib.bib50)] | 2B | 76.33 |
| Qwen2.5-VL-7B [[3](#bib.bib77)] | 7B | 81.60 |
| olmOCR-2 [[54](#bib.bib46)] | 7B | 84.02 |
| GPT-5.2 [[52](#bib.bib19)] | - | 84.40 |
| PaddleOCR-VL-1.5 [[14](#bib.bib23)] | 0.9B | 84.60 |
| GLM-OCR [[20](#bib.bib27)] | 0.9B | 85.20 |
| MinerU2.5 [[51](#bib.bib26)] | 1.2B | 89.07 |
| DeepSeek-OCR 2 [[69](#bib.bib41)] | 3B | 89.53 |
| Qwen3.5-35B-A3B [[55](#bib.bib50)] | 35B-A3B | 90.06 |
| Gemini 3 Pro [[25](#bib.bib17)] | - | 91.40 |
| Infinity-Parser-7B [[63](#bib.bib82)] | 7B | 91.82 |
| Ours | 0.8B | 92.27 |

Table 4: Comparison on PubTabNet [[74](#bib.bib63)], measured by TEDS.

|  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
| Model | CPE$\uparrow$ | HWE$\uparrow$ | SCE$\uparrow$ | SPE$\uparrow$ | Overall$\uparrow$ |
| DeepSeek-OCR 2 [[69](#bib.bib41)] | 91.97 | 81.67 | 77.19 | 95.51 | 86.59 |
| FireRed-OCR [[70](#bib.bib38)] | 94.35 | 85.42 | 89.94 | 96.75 | 91.62 |
| PaddleOCR-VL-1.5 [[14](#bib.bib23)] | 98.84 | 92.27 | 94.95 | 99.27 | 96.33 |
| Qwen3-VL-235B [[2](#bib.bib15)] | 97.47 | 94.23 | 96.21 | 98.46 | 96.59 |
| MinerU2.5 [[51](#bib.bib26)] | 97.79 | 94.42 | 96.65 | 98.57 | 96.86 |
| GLM-OCR [[20](#bib.bib27)] | 96.74 | 95.10 | 97.77 | 98.42 | 97.01 |
| Infinity-Parser2-Pro [[30](#bib.bib57)] | 98.30 | 96.70 | 96.20 | 99.40 | 97.70 |
| MinerU2.5-Pro [[65](#bib.bib25)] | 98.97 | 95.38 | 97.04 | 99.44 | 97.71 |
| Qwen3.5-A17B [[55](#bib.bib50)] | 98.32 | 97.59 | 95.87 | 99.41 | 97.80 |
| Ours | 98.55 | 95.82 | 97.51 | 99.46 | 97.84 |

Table 5: Comparison on the UniMER-Test benchmark [[64](#bib.bib56)], which contains 23,757 real-world mathematical expressions.

Element-level tests isolate recognition from full-page layout recovery. PubTabNet [[74](#bib.bib63)] measures reconstruction of table structure and cell content through TEDS. Our score of 92.27 exceeds all methods listed in Table [4](#S4.T4 "Table 4 ‣ 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"), supporting its ability to reconstruct individual tables. UniMER-Test [[64](#bib.bib56)] probes formula recognition across four subsets, CPE, HWE, SCE, and SPE. We obtain the highest Overall score in Table [5](#S4.T5 "Table 5 ‣ 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"), 97.84, and the highest SPE score, 99.460. Together with OmniDocBench, this provides evidence of strong formula recognition across both page-level and element-level evaluations.

#### 4.2.4 Long-Tail Recognition: Historical Scripts

Historical handwriting and calligraphy probe a parser’s recognition limits beyond modern printed documents. We use the 1,600-image mature-script subset of Chronicles-OCR [[35](#bib.bib66)], with 400 images each of Clerical, Regular, Running, and Cursive scripts. Xiaomi-OCR-0 reaches 0.73 on Mature Average, exceeding Seed2.0 Pro’s 0.72 (Table [7](#S4.T7 "Table 7 ‣ 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report")). This extends the recognition component of parsing to long-tail writing styles, consistent with our coverage-driven synthesis of calligraphy and uncommon glyph combinations.

### 4.3 OCR-Centric Understanding

#### 4.3.1 OCR-Oriented Visual Question Answering

Table 6: Comparison on document-oriented visual question answering benchmarks. Overall is the arithmetic mean of DocVQA, InfoVQA, ChartQA, OCRBench, and TextVQA on a 0–100 scale; it is reported only when all five scores are available. “–” denotes unavailable results.

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Size | DocVQA$\uparrow$ | InfoVQA$\uparrow$ | ChartQA$\uparrow$ | OCRBench$\uparrow$ | TextVQA$\uparrow$ | Overall$\uparrow$ |
| General VLMs | | | | | | | |
| GPT-5.2 [[52](#bib.bib19)] | - | 91.7 | 84.0 | 57.0 | 80.7 | 72.8 | 77.2 |
| GLM-4.5V [[62](#bib.bib54)] | 106B-A12B | 94.5 | 84.1 | 86.6 | 87.2 | 72.0 | 84.9 |
| Gemini 3 Pro [[25](#bib.bib17)] | - | – | – | 57.2 | 94.0 | – | – |
| Qwen3.5-0.8B [[55](#bib.bib50)] | 0.8B | 88.5 | 60.3 | 69.5 | 77.9 | 68.3 | 72.9 |
| Qwen3.5-2B [[55](#bib.bib50)] | 2B | 92.4 | 72.4 | 77.0 | 85.9 | 76.9 | 80.9 |
| Qwen3.5-4B [[55](#bib.bib50)] | 4B | 94.4 | 80.4 | 82.4 | 86.6 | 80.8 | 84.9 |
| Gemma-4-E2B-it [[61](#bib.bib2)] | 2B | 73.8 | 38.1 | 42.6 | 72.4 | 59.7 | 57.3 |
| Gemma-4-E4B-it [[61](#bib.bib2)] | 4B | 79.2 | 47.3 | 38.4 | 76.0 | 66.1 | 61.4 |
| MiniCPM-V-4.5 [[77](#bib.bib59)] | 8B | 84.9 | 69.6 | 87.4 | 89.0 | 82.2 | 82.6 |
| Specialized OCR Models | | | | | | | |
| HunyuanOCR [[29](#bib.bib43)] | 1B | 86.8 | 61.6 | 78.5 | 86.0 | 71.1 | 76.8 |
| HunyuanOCR-1.5 [[36](#bib.bib44)] | 1B | 87.6 | 55.2 | 78.3 | 86.1 | 75.1 | 76.5 |
| TokenVL-2B [[27](#bib.bib69)] | 2B | 89.9 | 61.0 | 81.1 | 82.1 | 76.4 | 78.1 |
| Mini-Monkey [[28](#bib.bib70)] | 2B | 87.4 | 60.1 | 76.5 | – | – | – |
| TextHawk2 [[78](#bib.bib71)] | 7B | 89.6 | 67.8 | 81.4 | 78.4 | 75.1 | 78.5 |
| MonkeyOCRv2-S-Und [[41](#bib.bib80)] | 1.7B | 79.3 | 44.5 | 62.0 | 52.2 | – | – |
| MonkeyOCRv2-B-Und [[41](#bib.bib80)] | 1.8B | 79.3 | 46.3 | 62.0 | 58.1 | – | – |
| Ours | 0.8B | 93.1 | 75.1 | 84.6 | 84.6 | 78.6 | 83.2 |

Table 7: Comparison on mature-script (Clerical,
Regular, Running, and Cursive) subset of Chronicles-OCR [[35](#bib.bib66)].

|  |  |  |  |
| --- | --- | --- | --- |
| Model Type | Model | Model Size | Average |
| Open-source General VLMs | Gemma 4 31B it [[61](#bib.bib2)] | 31B | 0.35 |
| InternVL3.5-8B [[67](#bib.bib21)] | 8B | 0.39 |
| MiniCPM-V 4.5 [[77](#bib.bib59)] | 8B | 0.40 |
| GLM-4.5V [[62](#bib.bib54)] | 106B-A12B | 0.43 |
| Ovis2.6-30B-A3B [[42](#bib.bib14)] | 30B-A3B | 0.51 |
| InternVL3.5-A28B [[67](#bib.bib21)] | 241B-A28B | 0.56 |
| Qwen3.5-9B [[55](#bib.bib50)] | 9B | 0.60 |
| Qwen3-VL-8B [[2](#bib.bib15)] | 8B | 0.65 |
| Qwen3-VL-A22B [[2](#bib.bib15)] | 235B-A22B | 0.66 |
| Kimi K2.5 [[33](#bib.bib20)] | 1T | 0.71 |
| Qwen3.5-A17B [[55](#bib.bib50)] | 397B-A17B | 0.73 |
| Proprietary General VLMs | GPT-5 [[57](#bib.bib58)] | - | 0.41 |
| Claude Opus 4.7 [[1](#bib.bib62)] | - | 0.50 |
| Gemini 2.5 Pro [[11](#bib.bib51)] | - | 0.52 |
| MiMo-V2-Omni [[71](#bib.bib60)] | - | 0.55 |
| Seed1.8 [[6](#bib.bib52)] | - | 0.67 |
| Gemini 3.1 Pro [[26](#bib.bib61)] | - | 0.68 |
| Seed2.0 Pro [[7](#bib.bib53)] | - | 0.72 |
| Expert OCR Models | Unlimited-OCR [[75](#bib.bib34)] | 3B-A0.5B | 0.21 |
| DeepSeek-OCR [[68](#bib.bib42)] | 3B-A0.5B | 0.24 |
| GLM-OCR [[20](#bib.bib27)] | 0.9B | 0.38 |
| PaddleOCR-VL-1.6 [[80](#bib.bib22)] | 0.9B | 0.41 |
| dots.ocr [[38](#bib.bib39)] | 3B | 0.47 |
| HunyuanOCR-1.5 [[36](#bib.bib44)] | 1B | 0.79 |
| Ours | 0.8B | 0.73 |

OCR-VQA tests whether the model can locate relevant text and interpret it in context. DocVQA [[47](#bib.bib11)] tests question answering over documents; InfoVQA [[46](#bib.bib12)] and ChartQA [[45](#bib.bib13)] extend the setting to infographics and charts; TextVQA [[58](#bib.bib10)] covers text in natural images. OCRBench [[40](#bib.bib72)] broadens the assessment with both recognition and question-answering tasks.

The five-benchmark mean is 83.2, a gain of 10.3 points over Qwen3.5-0.8B and 6.7 over the similarly sized HunyuanOCR-1.5 (Table [6](#S4.T6 "Table 6 ‣ 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report")). Relative to Qwen3.5-0.8B, gains occur on all five benchmarks and are largest on infographics (InfoVQA, +14.8) and charts (ChartQA, +15.1). Our 0.8B model also exceeds Qwen3.5-2B by 2.3 points overall and approaches the general-purpose Qwen3.5-4B, trailing it by 1.7 points while using one-fifth as many parameters.

#### 4.3.2 Key Information Extraction

##### Benchmark and protocol.

KIE tests selection of requested fields and generation of structured records in a prescribed schema. Our in-house benchmark contains 1,655 document photos and app screenshots covering document-field, flight-information, and address extraction. Document categories include ID cards, bank cards, passports, driver’s licenses, invoices, and ID-card images embedded in chat screenshots. Flight samples require flight numbers and departure and arrival cities; address samples cover delivery addresses, meeting locations, and restaurant addresses.

##### Results.

At 59.09% overall accuracy, Xiaomi-OCR-0 exceeds Qwen3.5-2B by 7.49 percentage points (Table [4.3.2](#S4.SS3.SSS2.Px2 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report")). The gain is concentrated in flight-information extraction (73.00% vs. 43.00%) and document-field extraction (77.89% vs. 63.15%), showing stronger recovery of named fields into structured records. Address extraction remains difficult for both models, at 45.93% and 45.30%. The document-category breakdown further localizes the limitation: we lead on five of six categories, but trail Qwen3.5-2B on invoices (65.00% vs. 77.00%; Table [9](#S4.T9 "Table 9 ‣ Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report")). Address and invoice extraction remain clear targets for further data development.

Table 8: Task-level key information extraction accuracy (%) on our in-house benchmark.

|  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
|  | Ours | Qwen3.5-0.8B [[55](#bib.bib50)] | Qwen3.5-2B [[55](#bib.bib50)] | GLM-OCR [[20](#bib.bib27)] | dots.ocr [[38](#bib.bib39)] |
| Overall | 59.09 | 34.98 | 51.60 | 37.40 | 27.85 |
| Screen address | 45.93 | 42.38 | 45.30 | 30.48 | 32.99 |
| Flight | 73.00 | 20.00 | 43.00 | 0.00 | 0.00 |
| Card | 77.89 | 25.63 | 63.15 | 54.77 | 24.29 |

Table 9: Structured extraction accuracy (%) by document category on our in-house benchmark.

|  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
| Card type | Ours | Qwen3.5-0.8B [[55](#bib.bib50)] | Qwen3.5-2B [[55](#bib.bib50)] | GLM-OCR [[20](#bib.bib27)] | dots.ocr [[38](#bib.bib39)] |
| ID card | 84.16 | 1.00 | 58.42 | 59.41 | 10.89 |
| Bank card | 79.80 | 11.11 | 76.77 | 58.59 | 30.30 |
| Passport | 81.00 | 22.00 | 73.00 | 66.00 | 1.00 |
| Driver’s license | 79.59 | 57.14 | 59.18 | 75.51 | 34.69 |
| Chat-record ID | 77.79 | 0.00 | 34.34 | 0.00 | 2.02 |
| Invoice | 65.00 | 63.00 | 77.00 | 69.00 | 67.00 |

## 5 Analysis

We investigate when understanding supervision begins to benefit parsing, how Q-Mask and Mix-RL improve the model, how model capacity affects the two capabilities, and how MOPD compares with Mix-RL over training.

### 5.1 Emergent Transfer from Understanding to Parsing

We examine understanding-to-parsing transfer at early, middle, and late stages of parsing training (Table [10](#S5.T10 "Table 10 ‣ Middle stage. ‣ 5.1 Emergent Transfer from Understanding to Parsing ‣ 5 Analysis ‣ Xiaomi-OCR-0 Technical Report")). Region-level data supervise recognition from individual crops, while page-level data supervise parsing from complete images (Section [2](#S2.SS0.SSS0.Px1 "Region-level and page-level parsing data. ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report")). Within each ablation, we vary the training data and keep the remaining setup fixed, evaluating on OmniDocBench v1.6.

##### Early stage.

The early-stage setting uses 9% of all parsing data and includes only region-level supervision. Adding OCR-centric understanding data lowers Overall from 93.594 to 93.264 ($-0.330$), with worse results on every component metric. This suggests that the model needs a stronger parsing foundation before it can benefit from additional understanding supervision.

##### Middle stage.

The middle-stage setting uses 29% of all parsing data, with approximately one page-level sample for every five region-level samples. Adding page-level supervision raises Overall from 94.730 to 94.941 ($+0.211$), improving all six reported metrics. Adding the same understanding pool used in the early-stage experiment then raises Overall to 95.580 ($+0.639$). All component metrics improve again, with the largest gain in Table TEDS ($+1.024$). Page-level supervision strengthens the parsing foundation, and understanding supervision provides a further benefit.

Table 10: Understanding-to-parsing transfer at three stages of parsing training on OmniDocBench v1.6. Each block shows the successive addition of parsing and OCR-VQA supervision.

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| Training data | Overall$\uparrow$ | Text  Edit$\downarrow$ | Formula  CDM$\uparrow$ | Table  TEDS$\uparrow$ | Table  TEDS-S$\uparrow$ | Reading Order  Edit$\downarrow$ |
| Early stage: 9% of all parsing data | | | | | | |
| Region-level parsing | 93.594 | 0.045 | 96.555 | 88.727 | 92.237 | 0.144 |
| + OCR-VQA | 93.264 | 0.047 | 96.368 | 88.123 | 91.538 | 0.145 |
| Middle stage: 29% of all parsing data | | | | | | |
| Without page-level data | 94.730 | 0.045 | 96.811 | 91.878 | 94.574 | 0.143 |
| + Page-level parsing | 94.941 | 0.043 | 97.044 | 92.079 | 94.819 | 0.142 |
| + OCR-VQA | 95.580 | 0.039 | 97.536 | 93.103 | 95.512 | 0.140 |
| Late stage: 50% of all parsing data | | | | | | |
| Region-level parsing | 95.8432 | 0.0345 | 98.3012 | 92.6784 | 95.3894 | 0.1236 |
| + Page-level parsing | 95.8924 | 0.0333 | 98.2048 | 92.8025 | 95.4384 | 0.1232 |
| + OCR-VQA | 95.9673 | 0.0338 | 98.3324 | 92.9495 | 95.4586 | 0.1231 |

##### Late stage.

The late-stage ablation uses 50% of all parsing data, maintaining the page-to-region sample ratio used at the middle stage. Page-level supervision continues to improve overall performance, and adding understanding data yields further gains in formula recognition, table reconstruction, and reading order. Positive transfer thus persists as parsing training progresses.

Takeaway 1. Understanding-to-parsing transfer emerges as the parsing foundation develops: understanding supervision hurts at the early stage but benefits parsing at the middle and late stages. Page-level supervision also improves the parsing foundation.

### 5.2 Effects of Q-Mask and Mix-RL

Table [11](#S5.T11 "Table 11 ‣ 5.2 Effects of Q-Mask and Mix-RL ‣ 5 Analysis ‣ Xiaomi-OCR-0 Technical Report") reports two component ablations, with the 0.8B baseline (72.21 Overall) included for reference. At a checkpoint trained on approximately 78% of the full dataset, Q-Mask raises Overall from 96.0241 to 96.3198 ($+0.2957$), with the largest increase in Formula CDM ($+0.4931$). In the later ablation, Mix-RL raises Overall from 96.4739 at its starting checkpoint to 96.8277 ($+0.3538$), with larger gains in Table TEDS ($+0.7114$) and TEDS-S ($+0.5094$). These results suggest complementary roles: Q-Mask improves recognition during pretraining, while Mix-RL further improves table reconstruction. The two comparisons are evaluated at different training stages.

Table 11: Component ablations on OmniDocBench v1.6, with the 0.8B baseline for reference. The Q-Mask and Mix-RL comparisons are evaluated at different training stages.

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| Checkpoint | Overall$\uparrow$ | Text  Edit$\downarrow$ | Formula  CDM$\uparrow$ | Table  TEDS$\uparrow$ | Table  TEDS-S$\uparrow$ | Reading Order  Edit$\downarrow$ |
| baseline | 72.21 | 0.186 | 70.728 | 64.491 | 70.010 | 0.179 |
| Q-Mask ablation | | | | | | |
| CPT without Q-Mask | 96.0241 | 0.0378 | 97.5249 | 94.3273 | 96.8657 | 0.1396 |
| + Q-Mask | 96.3198 | 0.0372 | 98.0180 | 94.6613 | 96.9934 | 0.1395 |
| Mix-RL ablation | | | | | | |
| CPT starting checkpoint | 96.4739 | 0.0332 | 98.3444 | 94.3973 | 96.6835 | 0.1221 |
| + Mix-RL | 96.8277 | 0.0313 | 98.5044 | 95.1087 | 97.1929 | 0.1221 |

### 5.3 Model Capacity: Parsing and Understanding

We compare the task-specific 4B teachers with the 0.8B Mix-RL model to examine how model capacity affects parsing and understanding. For each task, the teacher and student use the same amount of task-specific training data: each 4B teacher uses only its domain subset, while Mix-RL trains on the combined parsing and understanding pools (Section [3.3](#S3.SS3 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report")). Table [12](#S5.T12 "Table 12 ‣ Teachers and evaluation. ‣ 5.3 Model Capacity: Parsing and Understanding ‣ 5 Analysis ‣ Xiaomi-OCR-0 Technical Report") also includes the CPT model and the MOPD student; the next subsection compares MOPD and Mix-RL over training.

##### Teachers and evaluation.

The 4B teachers start from Qwen3.5-4B-base and follow the same Q-Mask text-anchoring and OCR-centric continued-pretraining recipe as the 0.8B model. During post-training, the parsing teacher uses only the parsing subset and the VQA teacher uses only the understanding subset.

Table [12](#S5.T12 "Table 12 ‣ Teachers and evaluation. ‣ 5.3 Model Capacity: Parsing and Understanding ‣ 5 Analysis ‣ Xiaomi-OCR-0 Technical Report") compares the task-specific teachers, the CPT student, and the two post-trained students in two panels. Parsing uses the same six OmniDocBench v1.6 metrics as the main evaluation. Understanding uses the arithmetic mean of DocVQA, InfoVQA, ChartQA, OCRBench, and TextVQA, matching the evaluation protocol and training curves. The Mix-RL rows report the same model results as the Ours rows in Tables [1](#S3.T1 "Table 1 ‣ 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report") and [6](#S4.T6 "Table 6 ‣ 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").

Table 12: Task-specific 4B teachers and 0.8B students on parsing and OCR-centric understanding. The Mix-RL rows report the same model results as the Ours rows in Tables [1](#S3.T1 "Table 1 ‣ 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report") and [6](#S4.T6 "Table 6 ‣ 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"), respectively. VQA Overall is the arithmetic mean of all five benchmarks on a 0–100 scale. The best value in each column is in bold.

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| (a) Document parsing: OmniDocBench v1.6 | | | | | | |
| Model | Overall$\uparrow$ | Text  Edit$\downarrow$ | Formula  CDM$\uparrow$ | Table  TEDS$\uparrow$ | Table  TEDS-S$\uparrow$ | Reading Order  Edit$\downarrow$ |
| 4B parsing teacher | 96.9745 | 0.0308 | 98.4102 | 95.5932 | 97.5050 | 0.1228 |
| 0.8B CPT | 96.4739 | 0.0332 | 98.3444 | 94.3973 | 96.6835 | 0.1221 |
| 0.8B MOPD | 96.7417 | 0.0314 | 98.4677 | 94.8975 | 97.1579 | 0.1223 |
| 0.8B Mix-RL | 96.8277 | 0.0313 | 98.5044 | 95.1087 | 97.1929 | 0.1221 |

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| (b) OCR-centric understanding: five OCR-VQA benchmarks | | | | | | |
| Model | Overall$\uparrow$ | DocVQA$\uparrow$ | InfoVQA$\uparrow$ | ChartQA$\uparrow$ | OCRBench$\uparrow$ | TextVQA$\uparrow$ |
| 4B VQA teacher | 88.1 | 95.9 | 84.4 | 87.1 | 88.3 | 84.8 |
| 0.8B CPT | 78.1 | 92.2 | 72.5 | 83.4 | 80.6 | 62.0 |
| 0.8B MOPD | 82.7 | 93.1 | 74.8 | 84.2 | 83.9 | 77.5 |
| 0.8B Mix-RL | 83.2 | 93.1 | 75.1 | 84.6 | 84.6 | 78.6 |

##### Understanding places greater demands on model capacity.

Scaling from 0.8B to 4B yields a much larger gain on OCR-centric understanding than on parsing. The parsing teacher scores 96.9745 overall, compared with 96.8277 for the Mix-RL student, a gap of about 0.15 points. On understanding, the teacher scores 88.1 versus the student’s 83.2, a gap of about 4.9 points, and leads on all five benchmarks. Within each task, the teacher and student use the same amount of training data, although the teacher specializes in a single domain and the student trains on both.

The transfer reversal in Section [5.1](#S5.SS1 "5.1 Emergent Transfer from Understanding to Parsing ‣ 5 Analysis ‣ Xiaomi-OCR-0 Technical Report") complements this capacity comparison: understanding supervision becomes beneficial as the model develops a stronger parsing foundation.

Takeaway 2. Scaling from 0.8B to 4B yields a much larger gain on understanding than on parsing. Together with the emergence of positive transfer, this supports a curriculum that builds parsing before placing greater emphasis on understanding.

### 5.4 Training Dynamics: MOPD vs. Mix-RL

Mix-RL scores higher than MOPD on both parsing (96.83 vs. 96.74) and understanding (83.2 vs. 82.7). Figure [4](#S5.F4 "Figure 4 ‣ 5.4 Training Dynamics: MOPD vs. Mix-RL ‣ 5 Analysis ‣ Xiaomi-OCR-0 Technical Report") compares their training trajectories on a shared relative compute scale. We stopped MOPD training when the monitored scores began to fluctuate; Mix-RL continued longer.

![Refer to caption](images/fig_04.png)

Figure 4: Training curves for Mix-RL and MOPD on document parsing and OCR-centric understanding. Both panels report Overall scores; the mean over OCRBench, DocVQA, TextVQA, InfoVQA, and ChartQA measures understanding. Horizontal position indicates cumulative training compute on a shared relative scale.

MOPD improves parsing rapidly, reaching 96.7417 at a lower compute budget. The longer Mix-RL run reaches 96.8277. On understanding, the observed peaks are 82.708 for MOPD and 83.264 for Mix-RL. These trajectories show MOPD’s rapid early gains in parsing and the higher peaks Mix-RL attains over a longer run.

Takeaway 3. During training on OCR-related tasks, MOPD reaches competitive parsing scores at lower compute. At the same time, the longer Mix-RL run attains higher observed peaks on both parsing and understanding.

## 6 Conclusion

We presented Xiaomi-OCR-0, a unified 0.8B-parameter vision-language model for document parsing and OCR-centric understanding. An approximately 170M-sample OCR-centric corpus, supported by automated annotation, sample mining, and targeted synthesis, provides broad supervision. Q-Mask-based text anchoring, multi-task continued pretraining, and Mix-RL progressively develop spatial alignment, task coverage, and performance under verifiable task rewards.

The model leads the compared methods on Real5-OmniDocBench with 95.24 and achieves 96.83 on OmniDocBench v1.6 and 87.94 on Wild-OmniDocBench. On OCR-centric understanding, it achieves an average of 83.2 across five OCR-centric benchmarks and 59.09% accuracy on our in-house KIE benchmark, demonstrating strong performance on both capabilities within a compact model.

Our ablations suggest that positive transfer from understanding to parsing emerges as the parsing foundation develops: the same understanding pool hurts parsing at the early stage but helps at the middle stage, with benefits persisting at the late stage. Using the same task-specific data, the 4B teachers have a larger advantage over the 0.8B Mix-RL model on understanding than on parsing. Together, these findings support a curriculum that establishes parsing before placing greater emphasis on understanding. MOPD converges quickly on parsing, whereas extended Mix-RL reaches higher observed peaks on both capabilities.

Future work will focus on narrowing this understanding gap, improving robustness under physical-world recapture and long-tail script shifts, and extending coverage across document types and languages while preserving a compact inference model.

## References

* [1]
  Anthropic (2026)
  Claude opus 4.7.
  Note: <https://www.anthropic.com/news/claude-opus-4-7>
  Cited by: [Table 7](#S4.T7.5.14.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [2]
  S. Bai, Y. Cai, R. Chen, K. Chen, X. Chen, Z. Cheng, et al. (2025)
  Qwen3-VL technical report.
  arXiv preprint arXiv:2511.21631.
  Cited by: [Table 1](#S3.T1.5.1.6.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.7.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.5.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.10.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.9.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [3]
  S. Bai, K. Chen, X. Liu, J. Wang, W. Ge, S. Song, K. Dang, P. Wang, S. Wang, J. Tang, et al. (2025)
  Qwen2.5-VL technical report.
  arXiv preprint arXiv:2502.13923.
  Cited by: [Table 2](#S4.T2.5.1.9.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.4.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [4]
  A. F. Biten, R. Tito, A. Mafla, L. Gomez, M. Rusinol, E. Valveny, C.V. Jawahar, and D. Karatzas (2019)
  Scene text visual question answering.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV),
  Cited by: [§3.3](#S3.SS3.p5.2 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [5]
  ByteDance Seed (2026)
  Doubao-Seed-2.1-Pro.
  Note: Volcano Engine Ark model page
  External Links: [Link](https://ark.volcengine.com/region:cn-beijing/model/detail?name=doubao-seed-2-1-pro)
  Cited by: [Table 2](#S4.T2.5.1.6.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [6]
  Bytedance Seed (2026)
  Seed1.8 model card: towards generalized real-world agency.
  arXiv preprint arXiv:2603.20633.
  Cited by: [Table 7](#S4.T7.5.17.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [7]
  Bytedance Seed (2026)
  Seed2.0 model card: towards intelligence frontier for real-world complexity.
  arXiv preprint arXiv:2607.00248.
  Cited by: [Table 7](#S4.T7.5.19.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [8]
  P. Cai, Z. Zou, S. Liu, Y. Wang, J. Tang, K. Yang, M. Tong, Z. He, and H. Sun (2026)
  NaviDC-ocr: navigating document parsing across digital and camera-captured documents.
  arXiv preprint arXiv:2608.12898.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.1](#S2.SS1.SSS1.p2.1 "2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.2](#S2.SS1.SSS2.p1.1 "2.1.2 Render-Guided Refine-and-Judge ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.36.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.11.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [9]
  H. Cao, K. Yin, Y. Wu, B. Liu, Z. Cai, X. Li, et al. (2026)
  Youtu-Parsing: perception, structuring and recognition via high-parallelism decoding.
  arXiv preprint arXiv:2601.20430.
  Cited by: [Table 1](#S3.T1.5.1.26.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [10]
  X. Chen, S. Li, X. Zhu, Y. Chen, F. Yang, C. Fang, et al. (2025)
  Logics-Parsing technical report.
  arXiv preprint arXiv:2509.19760.
  Cited by: [§3.3](#S3.SS3.p1.1 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.25.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.3.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [11]
  G. Comanici et al. (2025)
  Gemini 2.5: pushing the frontier with advanced reasoning, multimodality, long context, and next generation agentic capabilities.
  arXiv preprint arXiv:2507.06261.
  Cited by: [Table 2](#S4.T2.5.1.8.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.15.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [12]
  C. Cui, T. Gao, X. Wang, C. Zhou, H. Liu, T. Sun, Y. Zhang, Z. Zhang, J. Liu, M. Lin, Y. Zhang, S. Liang, Y. Xiang, and Y. Liu (2026)
  RT-doclayout: real-time end-to-end document layout analysis with reading order in the wild.
  External Links: 2606.23344,
  [Link](https://arxiv.org/abs/2606.23344)
  Cited by: [§1](#S1.p5.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1](#S2.SS1.p1.1 "2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.1](#S4.SS1.SSS0.Px1.p1.1 "Document-parsing inference. ‣ 4.1 Inference Setup and Metrics ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [13]
  C. Cui, T. Sun, S. Liang, T. Gao, Z. Zhang, J. Liu, et al. (2025)
  PaddleOCR-VL: boosting multilingual document parsing via a 0.9b ultra-compact vision-language model.
  arXiv preprint arXiv:2510.14528.
  Cited by: [Table 1](#S3.T1.5.1.29.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.23.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [14]
  C. Cui, T. Sun, S. Liang, T. Gao, Z. Zhang, J. Liu, et al. (2026)
  PaddleOCR-VL-1.5: towards a multi-task 0.9b VLM for robust in-the-wild document parsing.
  arXiv preprint arXiv:2601.21957.
  Cited by: [Table 1](#S3.T1.5.1.31.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.30.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.6.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.7.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.4.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [15]
  C. Cui, T. Sun, M. Lin, T. Gao, Y. Zhang, J. Liu, X. Wang, Z. Zhang, C. Zhou, H. Liu, et al. (2025)
  PaddleOCR 3.0 technical report.
  arXiv preprint arXiv:2507.05595.
  Cited by: [Table 2](#S4.T2.5.1.15.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [16]
  Datalab Team (2025)
  Marker: convert PDF to markdown quickly with high accuracy.
  External Links: [Link](https://github.com/datalab-to/marker)
  Cited by: [Table 1](#S3.T1.5.1.11.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.12.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [17]
  D. Dong, M. Zheng, D. Xu, C. Luo, B. Zhuang, Y. Li, et al. (2026)
  Qianfan-OCR: a unified end-to-end model for document intelligence.
  arXiv preprint arXiv:2603.13398.
  Cited by: [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.27.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [18]
  T. Doshi and Gemini Team (2025)
  Gemini 3 Flash: frontier intelligence built for speed.
  External Links: [Link](https://blog.google/products-and-platforms/products/gemini/gemini-3-flash/)
  Cited by: [Table 1](#S3.T1.5.1.5.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [19]
  Y. Du, Z. Chen, Y. Xie, W. Bai, H. Feng, W. Shi, Y. Su, C. Huang, and Y. Jiang (2025)
  UniRec-0.1B: unified text and formula recognition with 0.1b parameters.
  arXiv preprint arXiv:2512.21095.
  Cited by: [Table 1](#S3.T1.5.1.21.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [20]
  S. Duan, Y. Xue, W. Wang, Z. Su, H. Liu, S. Yang, et al. (2026)
  GLM-OCR technical report.
  arXiv preprint arXiv:2603.10910.
  Cited by: [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.32.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.3.1.5.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.4.1.5.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.29.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.7.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.8.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.7.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.22.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [21]
  S. Faizullah, M. S. Ayub, S. Hussain, and M. A. Khan (2023)
  A survey of ocr in arabic language: applications, techniques, and challenges.
  Applied Sciences 13 (7), pp. 4584.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report").
* [22]
  H. Feng, W. Shi, K. Zhang, X. Fei, L. Liao, D. Yang, et al. (2026)
  Dolphin-v2: universal document parsing via scalable anchor prompting.
  arXiv preprint arXiv:2602.05384.
  Cited by: [Table 1](#S3.T1.5.1.19.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [23]
  H. Feng, S. Wei, X. Fei, W. Shi, Y. Han, L. Liao, et al. (2025)
  Dolphin: document image parsing via heterogeneous anchor prompting.
  arXiv preprint arXiv:2505.14059.
  Cited by: [Table 1](#S3.T1.5.1.16.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.13.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.14.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [24]
  P. Fu, T. Guan, Z. Wang, Z. Guo, C. Duan, H. Sun, B. Chen, Q. Jiang, J. Ma, K. Zhou, et al. (2025)
  Multimodal large language models for text-rich image understanding: a comprehensive review.
  Findings of the Association for Computational Linguistics: ACL 2025, pp. 19941–19958.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report").
* [25]
  Google and Google DeepMind (2025)
  A new era of intelligence with Gemini 3.
  External Links: [Link](https://blog.google/products/gemini/gemini-3/)
  Cited by: [Table 1](#S3.T1.5.1.4.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.4.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.12.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.5.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [26]
  Google DeepMind (2026)
  Gemini 3.1 pro.
  Note: <https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/>
  Cited by: [Table 7](#S4.T7.5.18.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [27]
  T. Guan, Z. Wang, P. Fu, Z. Guo, W. Shen, K. Zhou, T. Yue, C. Duan, H. Sun, Q. Jiang, et al. (2025)
  A token-level text image foundation model for document understanding.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV),
  pp. 23210–23220.
  Cited by: [Table 6](#S4.T6.5.15.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [28]
  M. Huang, Y. Liu, D. Liang, L. Jin, and X. Bai (2024)
  Mini-monkey: alleviate the sawtooth effect by multi-scale adaptive cropping.
  arXiv preprint arXiv:2408.02034.
  Cited by: [Table 6](#S4.T6.5.16.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [29]
  Hunyuan Vision Team, P. Lyu, X. Wan, G. Li, S. Peng, W. Wang, et al. (2025)
  HunyuanOCR technical report.
  arXiv preprint arXiv:2511.19575.
  Cited by: [Table 6](#S4.T6.5.13.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [30]
  Infly (2026)
  Infinity-parser2-pro.
  Note: Hugging Face model card
  External Links: [Link](https://huggingface.co/infly/Infinity-Parser2-Pro)
  Cited by: [Table 5](#S4.T5.1.8.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [31]
  K. Jiang, R. Gong, X. Cheng, K. Niu, T. Li, and M. Xu (2026)
  ABot-OCR technical report.
  arXiv preprint arXiv:2605.27978.
  Cited by: [§3.3](#S3.SS3.p1.1 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.24.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [32]
  G. Kim, T. Hong, M. Yim, J. Nam, J. Park, J. Yim, et al. (2022)
  OCR-free document understanding transformer.
  arXiv preprint arXiv:2111.15664.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report").
* [33]
  Kimi Team, T. Bai, Y. Bai, Y. Bao, S. H. Cai, Y. Cao, et al. (2026)
  Kimi K2.5: visual agentic intelligence.
  arXiv preprint arXiv:2602.02276.
  Cited by: [Table 1](#S3.T1.5.1.8.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.5.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.11.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [34]
  G. Li, P. Lyu, C. Zhang, H. Shen, L. Wu, X. Wan, G. Zeng, H. Hu, C. Ma, and Y. Zhou (2026)
  Towards real-world document parsing via realistic scene synthesis and document-aware training.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition,
  Cited by: [§4.2.2](#S4.SS2.SSS2.p2.1 "4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.4 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [35]
  G. Li, S. Peng, X. Wan, C. Zhang, H. Feng, X. Xu, P. Wu, B. Li, Z. Ding, Y. Liu, Y. Ye, Y. Yang, Z. Shu, G. Yan, Z. Li, C. Ma, W. Wang, Y. Zhou, and H. Hu (2026)
  Chronicles-OCR: a cross-temporal perception benchmark for the evolutionary trajectory of chinese characters.
  arXiv preprint arXiv:2605.11960.
  Cited by: [§4.2.4](#S4.SS2.SSS4.p1.1 "4.2.4 Long-Tail Recognition: Historical Scripts ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.4 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [36]
  G. Li, X. Wan, S. Peng, W. Wang, H. Feng, Y. Du, et al. (2026)
  HunyuanOCR-1.5: making lightweight OCR VLMs faster and better.
  arXiv preprint arXiv:2607.04884.
  Cited by: [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.30.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.4.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.14.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.25.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [37]
  M. Li, Y. Zhang, D. Long, K. Chen, S. Song, S. Bai, Z. Yang, P. Xie, A. Yang, D. Liu, J. Zhou, and J. Lin (2026)
  Qwen3-VL-Embedding and Qwen3-VL-Reranker: a unified framework for state-of-the-art multimodal retrieval and ranking.
  arXiv preprint arXiv:2601.04720.
  External Links: [Link](https://arxiv.org/abs/2601.04720)
  Cited by: [3rd item](#S2.I1.i3.p1.1 "In 2.2 Multi-Factor Sample Mining ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report").
* [38]
  Y. Li, G. Yang, H. Liu, B. Wang, and C. Zhang (2025)
  dots.ocr: multilingual document layout parsing in a single vision-language model.
  arXiv preprint arXiv:2512.02498.
  Cited by: [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.22.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.3.1.6.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.4.1.6.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.25.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.5.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.24.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [39]
  Y. Liu, Z. Zhao, L. Tian, H. Wang, X. Ye, Y. You, et al. (2025)
  POINTS-Reader: distillation-free adaptation of vision-language models for document conversion.
  arXiv preprint arXiv:2509.01215.
  Cited by: [Table 1](#S3.T1.5.1.12.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [40]
  Y. Liu, Z. Li, M. Huang, B. Yang, W. Yu, C. Li, X. Yin, C. Liu, L. Jin, and X. Bai (2024)
  OCRBench: on the hidden mystery of ocr in large multimodal models.
  External Links: 2305.07895,
  [Link](https://arxiv.org/abs/2305.07895)
  Cited by: [§4.3.1](#S4.SS3.SSS1.p1.1 "4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [41]
  Y. Liu, Z. Li, Z. Zhang, S. Zhang, Q. Liu, J. Song, Z. Guo, X. Wang, H. Zheng, Y. Liu, et al. (2026)
  MonkeyOCRv2: a visual-text foundation model for document ai.
  arXiv preprint arXiv:2607.11562.
  Cited by: [Table 2](#S4.T2.5.1.26.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.28.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.18.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.19.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [42]
  S. Lu, Y. Li, Y. Xia, Y. Hu, S. Zhao, Y. Ma, et al. (2025)
  Ovis2.5 technical report.
  arXiv preprint arXiv:2508.11737.
  Cited by: [Table 1](#S3.T1.5.1.3.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.6.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [43]
  S. Lu, Y. Li, Y. Xia, Y. Chen, A. Ji, J. Jiang, et al. (2026)
  OvisOCR2 technical report.
  arXiv preprint arXiv:2607.13639.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§3.3](#S3.SS3.p1.1 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.35.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.31.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.10.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [44]
  W. Ma, J. Wei, L. Zhao, H. Zhang, B. Xiao, L. Li, Q. Yang, B. Gao, Y. Wang, R. Li, J. Dong, Z. Sui, and F. Luo (2026)
  MOPD: multi-teacher on-policy distillation for capability integration in llm post-training.
  External Links: 2606.30406,
  [Link](https://arxiv.org/abs/2606.30406)
  Cited by: [§1](#S1.p4.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report").
* [45]
  A. Masry, D. X. Long, J. Q. Tan, S. Joty, and E. Hoque (2022)
  ChartQA: a benchmark for question answering about charts with visual and logical reasoning.
  arXiv preprint arXiv:2203.10244.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.1](#S4.SS3.SSS1.p1.1 "4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [46]
  M. Mathew, V. Bagal, R. P. Tito, D. Karatzas, E. Valveny, C. V. Jawahar, et al. (2021)
  InfographicVQA.
  arXiv preprint arXiv:2104.12756.
  Cited by: [§4.3.1](#S4.SS3.SSS1.p1.1 "4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [47]
  M. Mathew, D. Karatzas, and C. V. Jawahar (2021)
  DocVQA: a dataset for VQA on document images.
  arXiv preprint arXiv:2007.00398.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.1](#S4.SS3.SSS1.p1.1 "4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [48]
  Mistral AI Team (2025)
  Mistral OCR.
  External Links: [Link](https://mistral.ai/news/mistral-ocr)
  Cited by: [Table 1](#S3.T1.5.1.14.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [49]
  Moonshot AI (2026)
  Kimi K2.6.
  Note: Hugging Face model card
  External Links: [Link](https://huggingface.co/moonshotai/Kimi-K2.6)
  Cited by: [Table 2](#S4.T2.5.1.3.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [50]
  Nanonets (2025)
  Nanonets-OCR-s.
  External Links: [Link](https://huggingface.co/nanonets/Nanonets-OCR-s)
  Cited by: [Table 1](#S3.T1.5.1.13.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.22.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [51]
  J. Niu, Z. Liu, Z. Gu, B. Wang, L. Ouyang, Z. Zhao, et al. (2025)
  MinerU2.5: a decoupled vision-language model for efficient high-resolution document parsing.
  arXiv preprint arXiv:2509.22186.
  Cited by: [Table 2](#S4.T2.5.1.24.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.9.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.6.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [52]
  OpenAI (2025)
  Introducing GPT-5.2.
  External Links: [Link](https://openai.com/index/introducing-gpt-5-2/)
  Cited by: [Table 1](#S3.T1.5.1.7.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.10.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.6.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.3.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [53]
  OpenDataLab (2025)
  MinerU2.0-2505-0.9B.
  Note: Hugging Face model card
  External Links: [Link](https://huggingface.co/opendatalab/MinerU2.0-2505-0.9B)
  Cited by: [Table 2](#S4.T2.5.1.18.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [54]
  J. Poznanski, A. Rangapur, J. Borchardt, J. Dunkelberger, R. Huff, D. Lin, et al. (2025)
  olmOCR: unlocking trillions of tokens in PDFs with vision language models.
  arXiv preprint arXiv:2502.18443.
  Cited by: [Table 1](#S3.T1.5.1.15.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.5.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [55]
  Qwen Team (2026)
  Qwen3.5: towards native multimodal agents.
  External Links: [Link](https://qwen.ai/blog?id=qwen3.5)
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.2](#S2.SS1.SSS2.p2.1 "2.1.2 Render-Guided Refine-and-Judge ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§3](#S3.p1.1 "3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.3.1.3.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.3.1.4.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.4.1.3.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.2](#S4.SS3.SSS2.Px2.tab1.4.1.4.1.1 "Results. ‣ 4.3.2 Key Information Extraction ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.11.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.3.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.10.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.6.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.7.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.8.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.12.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.8.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [56]
  Z. Shao, P. Wang, Q. Zhu, R. Xu, J. Song, X. Bi, H. Zhang, M. Zhang, Y. Li, Y. Wu, et al. (2024)
  Deepseekmath: pushing the limits of mathematical reasoning in open language models.
  arXiv preprint arXiv:2402.03300.
  Cited by: [§3.3](#S3.SS3.p2.1 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [57]
  A. Singh et al. (2026)
  OpenAI gpt-5 system card.
  arXiv preprint arXiv:2601.03267.
  Cited by: [Table 7](#S4.T7.5.13.2.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [58]
  A. Singh, V. Natarajan, M. Shah, Y. Jiang, X. Chen, D. Batra, et al. (2019)
  Towards VQA models that can read.
  arXiv preprint arXiv:1904.08920.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.3.1](#S4.SS3.SSS1.p1.1 "4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [59]
  N. Subramani, A. Matton, M. Greaves, and A. Lam (2020)
  A survey of deep learning approaches for ocr and document understanding.
  arXiv preprint arXiv:2011.13534.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report").
* [60]
  S. Taghadouini, A. Cavaillès, and B. Aubertin (2026)
  LightOnOCR: a 1b end-to-end multilingual vision-language model for state-of-the-art ocr.
  arXiv preprint arXiv:2601.14251.
  Cited by: [Table 4](#S4.T4.1.1.2.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [61]
  G. Team (2026)
  Gemma 4 technical report.
  External Links: 2607.02770,
  [Link](https://arxiv.org/abs/2607.02770)
  Cited by: [Table 6](#S4.T6.5.10.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 6](#S4.T6.5.9.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.2.2.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [62]
  V Team et al. (2026)
  GLM-4.5v and glm-4.1v-thinking: towards versatile multimodal reasoning with scalable reinforcement learning.
  arXiv preprint arXiv:2507.01006.
  Cited by: [Table 6](#S4.T6.5.4.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.5.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [63]
  B. Wang, B. Wu, W. Li, M. Fang, Z. Huang, J. Huang, H. Wang, Y. Liang, L. Chen, W. Chu, and Y. Qi (2025)
  Infinity Parser: layout aware reinforcement learning for scanned document parsing.
  arXiv preprint arXiv:2506.03197.
  Cited by: [Table 4](#S4.T4.1.1.13.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [64]
  B. Wang, Z. Gu, G. Liang, C. Xu, B. Zhang, B. Shi, and C. He (2024)
  UniMERNet: a universal network for real-world mathematical expression recognition.
  arXiv preprint arXiv:2404.15254.
  Cited by: [§4.2.3](#S4.SS2.SSS3.p1.1 "4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.5 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [65]
  B. Wang, T. He, L. Ouyang, F. Wu, Z. Zhao, T. Chu, et al. (2026)
  MinerU2.5-Pro: pushing the limits of data-centric document parsing at scale.
  arXiv preprint arXiv:2604.04771.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.1](#S2.SS1.SSS1.p2.1 "2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.2](#S2.SS1.SSS2.p1.1 "2.1.2 Render-Guided Refine-and-Judge ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§3.3](#S3.SS3.p5.1 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.4 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.33.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.2.1](#S4.SS2.SSS1.p1.1 "4.2.1 Standard Documents: OmniDocBench v1.6 ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.27.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.8.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.9.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [66]
  B. Wang, F. Wu, L. Ouyang, Z. Gu, R. Zhang, R. Xia, B. Shi, C. He, and B. Zhang (2024)
  CDM: a reliable metric for fair and accurate formula recognition evaluation.
  arXiv preprint arXiv:2409.03643.
  Cited by: [§2.1.1](#S2.SS1.SSS1.Px1.p2.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report").
* [67]
  W. Wang, Z. Gao, L. Gu, H. Pu, L. Cui, X. Wei, et al. (2025)
  InternVL3.5: advancing open-source multimodal models in versatility, reasoning, and efficiency.
  arXiv preprint arXiv:2508.18265.
  Cited by: [Table 1](#S3.T1.5.1.9.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.3.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.7.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [68]
  H. Wei, Y. Sun, and Y. Li (2025)
  DeepSeek-OCR: contexts optical compression.
  arXiv preprint arXiv:2510.18234.
  Cited by: [Table 2](#S4.T2.5.1.17.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.21.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [69]
  H. Wei, Y. Sun, and Y. Li (2026)
  DeepSeek-OCR 2: visual causal flow.
  arXiv preprint arXiv:2601.20552.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.20.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.16.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.1.1.10.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.2.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [70]
  H. Wu, H. Lou, X. Li, Z. Zhong, Z. Sun, P. Chen, et al. (2026)
  FireRed-OCR technical report.
  arXiv preprint arXiv:2603.01840.
  Cited by: [Table 1](#S3.T1.5.1.23.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 5](#S4.T5.1.3.1.1 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [71]
  Xiaomi MiMo Team (2026)
  MiMo-v2-omni.
  Note: <https://mimo.xiaomi.com/mimo-v2-omni>
  Cited by: [Table 7](#S4.T7.5.16.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [72]
  L. Xu, F. Feng, S. Zhang, X. Chen, H. Li, A. Du, H. Yu, P. Fu, Z. Luo, and J. Luan (2026)
  Q-mask: query-driven causal masks for text anchoring in ocr-oriented vision-language models.
  External Links: 2604.00161,
  [Link](https://arxiv.org/abs/2604.00161)
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§3.1](#S3.SS1.p1.1 "3.1 Text-Anchoring Pretraining ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [73]
  Y. Xu, M. Li, L. Cui, S. Huang, F. Wei, and M. Zhou (2020)
  LayoutLM: pre-training of text and layout for document image understanding.
  arXiv preprint arXiv:1912.13318.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report").
* [74]
  Z. Xu et al. (2020)
  Image-based table recognition: data, model, and evaluation.
  In European Conference on Computer Vision (ECCV),
  Cited by: [§2.1.1](#S2.SS1.SSS1.Px1.p2.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§4.2.3](#S4.SS2.SSS3.p1.1 "4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 4](#S4.T4.5 "In 4.2.3 Element-Level Recognition ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [75]
  Y. Yin, H. Liu, YY, Q. Xie, C. Liu, S. Yang, et al. (2026)
  Unlimited OCR works.
  arXiv preprint arXiv:2606.23050.
  Cited by: [Table 1](#S3.T1.5.1.28.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.20.2.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [76]
  Q. Yu, Z. Zhang, R. Zhu, Y. Yuan, X. Zuo, Y. Yue, W. Dai, T. Fan, G. Liu, L. Liu, et al. (2026)
  DAPO: an open-source llm reinforcement learning system at scale.
  Advances in Neural Information Processing Systems 38, pp. 113222–113244.
  Cited by: [§3.3](#S3.SS3.p2.1 "3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [77]
  T. Yu et al. (2026)
  MiniCPM-v 4.5: cooking efficient mllms via architecture, data, and training recipe.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
  pp. 11704–11715.
  Cited by: [Table 6](#S4.T6.5.11.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.4.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [78]
  Y. Yu, M. Liao, J. Zhang, and J. Wu (2024)
  TextHawk2: a large vision-language model excels in bilingual ocr and grounding with 16x fewer tokens.
  arXiv preprint arXiv:2410.05261.
  Cited by: [Table 6](#S4.T6.5.17.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [79]
  L. Zhang, Y. Liu, Q. Liu, Z. Ma, Z. Zhang, S. Zhang, et al. (2026)
  MonkeyOCR: document parsing with a structure-recognition-relation triplet paradigm.
  arXiv preprint arXiv:2506.05218.
  Cited by: [Table 1](#S3.T1.5.1.17.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.19.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.20.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.21.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [80]
  Z. Zhang, H. Liu, S. Liang, Y. Zhang, Y. Xiang, J. Liu, et al. (2026)
  PaddleOCR-VL-1.6: expanding the frontier of document parsing with under-optimized region refinement and progressive post-training.
  arXiv preprint arXiv:2606.03264.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.1](#S2.SS1.SSS1.Px1.p1.1 "Expert pool and pairwise agreement. ‣ 2.1.1 Ensemble Triplet Consensus ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [§2.1.2](#S2.SS1.SSS2.p1.1 "2.1.2 Render-Guided Refine-and-Judge ‣ 2.1 Automated Annotation Pipeline ‣ 2 Data Engine ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 1](#S3.T1.5.1.34.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.5.1.32.1 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 3](#S4.T3.5.1.9.1 "In 4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 7](#S4.T7.5.23.1.1 "In 4.3.1 OCR-Oriented Visual Question Answering ‣ 4.3 OCR-Centric Understanding ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").
* [81]
  Y. Zhong, L. Chen, X. Zhao, W. Han, L. Zheng, J. Huang, et al. (2026)
  OCRVerse: towards holistic OCR in end-to-end vision-language models.
  arXiv preprint arXiv:2601.21639.
  Cited by: [Table 1](#S3.T1.5.1.18.1.1.1 "In 3.3 Reinforcement Learning ‣ 3 Progressive Training Recipe ‣ Xiaomi-OCR-0 Technical Report").
* [82]
  C. Zhou, Z. Gao, X. Wang, T. Gao, C. Cui, J. Tang, and Y. Liu (2026)
  Real5-omnidocbench: a full-scale physical reconstruction benchmark for robust document parsing in the wild.
  arXiv preprint arXiv:2603.04205.
  Cited by: [§4.2.2](#S4.SS2.SSS2.p1.1 "4.2.2 Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench ‣ 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report"),
  [Table 2](#S4.T2.4 "In 4.2 Document Parsing ‣ 4 Evaluation ‣ Xiaomi-OCR-0 Technical Report").

## 7 Contributions and Acknowledgments

All contributors are listed alphabetically by last name.

\xiaomiblue

Core Contributors

* •

  Xin Chen
* •

  Anan Du
* •

  Feng Feng
* •

  Pei Fu†
* •

  Jian Luan†
* •

  Longwei Xu
* •

  Shaojie Zhang

\xiaomiblue

Contributors

* •

  Hang Li
* •

  Heng Qu
* •

  Cheng Tan

††footnotetext: † Corresponding authors: Pei Fu (fupei1@xiaomi.com) and Jian Luan (luanjian@xiaomi.com).

---

## Full Official PDF Text & Additional Figures (Extracted via PyMuPDF)

### Page 1

Xiaomi-OCR-0 Technical Report
SeerRay Team
See Contributions and Acknowledgments section for a full author list.
Abstract
Compact OCR-specific vision-language models achieve strong document parsing performance, but
often rely on costly supervision and focus primarily on visual-text reconstruction. We introduce
Xiaomi-OCR-0, a unified 0.8B model for document parsing and OCR-centric understanding.
We build an approximately 170M-sample OCR-centric corpus using an automated data engine
that combines expert consensus, render-based verification, and targeted synthesis. Starting from
Qwen3.5-0.8B, our progressive training recipe combines Q-Mask-based text anchoring, continued
pretraining, and mixed-task reinforcement learning (Mix-RL). Xiaomi-OCR-0 achieves 95.24 on
Real5-OmniDocBench, 96.83 on OmniDocBench v1.6, and 87.94 on Wild-OmniDocBench, while
reaching an average score of 83.2 across five OCR-oriented VQA benchmarks.
Ablations fur-
ther show that, with suﬀicient parsing training, OCR-centric understanding supervision provides
additional gains for document parsing.
Homepage: https://huggingface.co/spaces/SeerRay-Lab/Xiaomi-OCR-0.
Ours
PaddleOCR
VL-1.6
OvisOCR2
GLM-OCR
Kimi
K2.6
Gemini 3
Pro
MonkeyOCR
v2-B
Parsing
MinerU2.5
Pro
Qwen3-VL
235B
dots.ocr
95.24
93.19
92.29
90.32
89.76
89.24
89.22
88.94
88.90
86.38
Real5-OmniDocBench Overall
Ours
TeleOCR
OvisOCR2
PaddleOCR
VL-1.6
GLM-OCR
87.94
88.53
87.91
87.36
85.08
Wild-OmniDocBench Overall
Ours
TeleOCR
OvisOCR2
PaddleOCR
VL-1.6
MinerU2.5
Pro
GLM-OCR
Hunyuan
OCR-1.5
Unlimited
OCR
ABot-OCR
dots.ocr
96.83
96.87
96.58
96.33
95.75
95.22
94.74
93.92
93.30
90.77
OmniDocBench v1.6 Overall
Ours
MiniCPM
V-4.5
Qwen3.5
2B
Hunyuan
OCR-1.5
Qwen3.5
0.8B
83.2
82.6
80.9
76.5
72.9
OCR-centric VQA Overall
Figure 1 Performance overview of Xiaomi-OCR-0 on acquisition robustness (top left), in-the-wild parsing (top right),
standard document parsing (bottom left), and OCR-centric understanding (bottom right).
1
arXiv:2609.36136v1  [cs.CV]  28 Sep 2026

---

### Page 2

Contents
1
Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
3
2
Data Engine . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
4
2.1
Automated Annotation Pipeline . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
4
2.1.1
Ensemble Triplet Consensus . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
5
2.1.2
Render-Guided Refine-and-Judge . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
6
2.2
Multi-Factor Sample Mining . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
6
2.3
Synthetic Data Generation
. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
8
2.3.1
Coverage-Driven Synthesis . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
8
2.3.2
Failure-Driven Synthesis . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
8
3
Progressive Training Recipe . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
9
3.1
Text-Anchoring Pretraining . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
9
3.2
Continued Pretraining . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
10
3.3
Reinforcement Learning . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
10
4
Evaluation . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
11
4.1
Inference Setup and Metrics . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
11
4.2
Document Parsing
. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
12
4.2.1
Standard Documents: OmniDocBench v1.6 . . . . . . . . . . . . . . . . . . . . . . . .
12
4.2.2
Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench
. . . . . . .
13
4.2.3
Element-Level Recognition
. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
13
4.2.4
Long-Tail Recognition: Historical Scripts
. . . . . . . . . . . . . . . . . . . . . . . . .
14
4.3
OCR-Centric Understanding . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
14
4.3.1
OCR-Oriented Visual Question Answering . . . . . . . . . . . . . . . . . . . . . . . . .
14
4.3.2
Key Information Extraction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
14
5
Analysis . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
16
5.1
Emergent Transfer from Understanding to Parsing . . . . . . . . . . . . . . . . . . . . . . . .
16
5.2
Effects of Q-Mask and Mix-RL . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
17
5.3
Model Capacity: Parsing and Understanding
. . . . . . . . . . . . . . . . . . . . . . . . . . .
17
5.4
Training Dynamics: MOPD vs. Mix-RL . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
18
6
Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
19
7
Contributions and Acknowledgments . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
24
2

---

### Page 3

1
Introduction
Optical Character Recognition (OCR) [21, 24, 59] connects text-rich visual inputs to language-based systems.
Modern OCR systems increasingly need to support two complementary capabilities.
Document parsing
reconstructs a document’s content and structure, while OCR-centric understanding selects and interprets task-
relevant visual text [32, 45, 47, 58, 73]. We use OCR-centric understanding to encompass OCR-oriented visual
question answering (OCR-VQA) and key information extraction (KIE). These capabilities serve different
purposes but are closely related in practice: parsing provides a faithful and structured representation of the
document. At the same time, understanding enables selective, task-conditioned reasoning over its visual text.
Their shared need for accurate recognition and layout interpretation motivates a single model that supports
both through task-specific instructions. Recent OCR-specific vision-language models (VLMs) demonstrate
strong parsing with compact and eﬀicient architectures [8, 43, 66, 69, 80]. Extending this eﬀiciency to OCR-
centric understanding requires models to retain fine-grained text recognition while learning to select and
interpret visual text according to the task.
Jointly developing these capabilities presents two challenges. First, reliable supervision is expensive to scale.
Text, tables, formulas, and reading order require different verification procedures, while plausible model-
generated annotations can conceal subtle errors. Second, their objectives differ: parsing requires faithful,
exhaustive reconstruction, whereas understanding requires selective, task-conditioned responses.
Simply
mixing their training data therefore does not guarantee positive transfer. Our experiments reveal that the
interaction between parsing and understanding depends strongly on the maturity of the underlying parsing
capability. When parsing capability is still immature, introducing understanding supervision too early can
interfere with developing a strong parsing foundation, resulting in negative transfer. As parsing capability
matures, however, the same understanding supervision becomes beneficial, shifting from negative transfer.
We introduce Xiaomi-OCR-0, a unified 0.8B VLM initialized from Qwen3.5-0.8B [55]. To support large-scale
OCR-centric training, we first build a high-quality data engine that integrates automated annotation, verifica-
tion, sample mining, and targeted synthesis, enabling diverse, reliable supervision at scale with limited human
intervention. Using the resulting
170M-sample corpus, we train Xiaomi-OCR-0 with a progressive recipe
that moves from Q-Mask-based text anchoring [72] to multi-task continued pretraining (CPT), followed by
mixed-task reinforcement learning (Mix-RL) on hard examples with verifiable rewards. The resulting model
jointly supports document parsing and OCR-centric understanding through a shared instruction interface.
We also compare Mix-RL with multi-teacher on-policy distillation (MOPD) [44], showing that MOPD reaches
competitive parsing performance with less training compute, while a longer Mix-RL run achieves higher final
performance on both parsing and understanding. We further use task-specific 4B teachers to examine the
relative capacity demands of the two capabilities.
With PP-DocLayoutV3 [14] providing layout detection, Xiaomi-OCR-0 achieves an Overall score of 95.24
on Real5-OmniDocBench, the highest among the compared methods. It scores 96.83 on OmniDocBench
v1.6 and 87.94 on Wild-OmniDocBench, showing strong parsing on standard and recaptured documents. For
OCR-centric understanding, it obtains a mean score of 83.2 across DocVQA, InfoVQA, ChartQA, OCRBench,
and TextVQA, and achieves 59.09% accuracy on our in-house KIE benchmark.
Our contributions are threefold:
• We identify a capability-dependent interaction between document parsing and OCR-centric understand-
ing, showing that understanding supervision shifts from negative to positive transfer as the underlying
parsing capability matures.
• We build a scalable automated data pipeline that enables large-scale high-quality supervision with
minimal human intervention.
• We develop Xiaomi-OCR-0, a unified 0.8B VLM that performs strongly across document parsing, OCR-
VQA, and KIE.
3

---

### Page 4

Figure 2 Automated annotation pipeline. Heterogeneous experts annotate document regions, triplet consensus scores
them, and render-based verification refines them when agreement is insuﬀicient. Refined candidates return to the expert
pool for re-consensus.
2
Data Engine
We construct an OCR-centric training corpus of approximately 170M samples spanning document parsing
and OCR-centric understanding. The corpus uses a unified image–instruction–response format. This section
focuses on the document-parsing data engine, which provides supervision for text, tables, and formulas.
OCR-centric understanding supervision combines existing OCR-VQA data with structured field annotations
generated according to task-specific schemas for KIE.
Region-level and page-level parsing data.
A region-level sample pairs a cropped text, table, or formula
region with its recognition target. A page-level sample pairs a complete document image with its full parsing
target, including content, structure, and reading order. Region-level supervision trains recognition on crops
used in a two-stage pipeline; page-level supervision trains direct end-to-end parsing from a full-page image.
We train the same VLM with both forms of supervision. These terms describe training inputs, and the
reported data counts refer to samples rather than uniformly to document pages.
The data engine comprises three interacting components that address label selection, training value, and
distributional coverage. The automated annotation pipeline (Section 2.1) selects candidate labels for training
through heterogeneous-expert consensus and render-guided refinement.
Multi-factor sample mining (Sec-
tion 2.2) determines which samples to emphasize, combining expert agreement, model self-consistency, and
semantic clustering into training mixtures. The synthetic data generation pipeline (Section 2.3) extends the
corpus where real samples are insuﬀicient, using coverage gaps and verified failure patterns as generation
targets.
2.1
Automated Annotation Pipeline
The annotation pipeline operates on document regions, as illustrated in Figure 2. PP-DocLayoutV3 [14] first
detects semantic regions on each page. We retain text, table, and formula regions, crop them individually,
and annotate each crop with a heterogeneous expert pool. Regions with high expert agreement are accepted
directly; regions with lower agreement undergo render-guided correction before being re-evaluated by the pool.
Selected unresolved cases receive targeted human verification rather than entering training with uncertain
labels.
4

![Page 4 Figure](images/pdf_p04_img05.png)

---

### Page 5

2.1.1
Ensemble Triplet Consensus
A single parsing model can produce plausible but incorrect transcriptions or structures, making its predic-
tions an insuﬀicient quality signal. Agreement across heterogeneous models provides a practical alternative,
although shared errors can still occur. We therefore introduce Ensemble Triplet Consensus (ETC), which
ranks candidates using pool-wide agreement, selects a three-expert subset, and uses agreement within that
subset to score annotations and route uncertain samples.
ETC differs from two related consensus schemes. CMCV in MinerU2.5-Pro [66] grades samples using the
agreement pattern of three models relative to the target model. MCV in TeleOCR [8] selects the prediction
with the highest pool-wide agreement and applies a binary acceptance threshold. ETC instead separates
candidate ranking from annotation scoring and supports graded routing without requiring the target model
to belong to the expert pool.
Expert pool and pairwise agreement.
For a region x, each expert in M = {M1, . . . , MN} independently
produces a prediction yi = Mi(x). The initial pool contains eight models with different architectures, train-
ing data, and parsing strategies: PaddleOCR-VL-1.6 [80], MinerU2.5-Pro [66], GLM-OCR [20], dots.ocr [38],
HunyuanOCR-1.5 [36], TeleOCR [8], OvisOCR2 [43], and Qianfan-OCR [17]. Their diversity provides com-
plementary predictions rather than repeated estimates from a single model.
We measure pairwise agreement with a region-specific similarity S(yi, yj) ∈[0, 1]: the complement of normal-
ized edit distance (NED), 1−NED, for text; Tree-Edit-Distance-based Similarity (TEDS) [74] for tables; and
Character Detection Matching (CDM) [65] for formulas. The same similarity is used for candidate ranking
and triplet scoring within each region type.
Triplet selection and pseudo-label construction.
We first compute each expert’s mean agreement
with the rest of the pool:
Ci =
1
N −1
∑
j̸=i
S(yi, yj).
(1)
Let C(1) ≥C(2) ≥· · · ≥C(N) denote the ranked scores. The indices of the three highest-scoring experts form
the consensus triplet T ⋆= {(1), (2), (3)}. This is a pool-wide ranking rule, rather than an exhaustive search
for the triplet with maximum internal agreement. We define the region’s expert agreement score as
a(x) = 1
3
∑
i,j∈T ⋆
i<j
S(yi, yj).
(2)
This score measures agreement within the selected triplet; it is not a calibrated probability that the pseudo-
label is correct. We select as the pseudo-label the triplet medoid, i.e., the candidate with the highest total
agreement with the other two members:
y⋆(x) = yi⋆,
i⋆= arg max
i∈T ⋆
∑
j∈T ⋆\{i}
S(yi, yj).
(3)
Pool-wide scores thus determine which candidates participate, while a(x) records their mean pairwise agree-
ment.
Agreement tiers and routing.
We divide regions into three agreement tiers:
dagree(x) =







high,
a(x) ≥0.9,
medium,
0.6 ≤a(x) < 0.9,
low,
a(x) < 0.6.
(4)
Regions in the high-agreement tier are accepted directly. Medium- and low-agreement regions are sent to
the refine-and-judge module in Section 2.1.2. Agreement tiers measure consensus across expert annotators.
During sample mining, we also measure model self-consistency across repeated predictions for each sample.
5

---

### Page 6

2.1.2
Render-Guided Refine-and-Judge
When experts disagree, comparing their output strings alone may not reveal whether a table topology or
formula structure matches the source image. We therefore render a candidate annotation back into an image
and compare it with the original region. This makes structural discrepancies visually explicit and follows the
render-then-verify paradigm used in recent OCR systems [8, 66, 80].
We use Qwen3.5-122B-A10B [55] as the refinement model Mrefine. It is outside the initial expert pool and
handles visual verification and iterative correction, while the task-specialized experts provide recognition
candidates.
Consensus-conditioned initialization.
Within T ⋆, we select the pair (a, b) with the highest mutual
agreement and provide their predictions, together with their source identifiers, as references:
ˆy(0) = Mrefine
(
x, {(a, ya), (b, yb)}
)
.
(5)
The model analyzes the discrepancies against the source image and produces an initial correction. Restricting
the references to the most consistent pair limits conflicting candidate information without treating either
reference as ground truth.
Iterative render verification.
The initial refinement stage has a verification budget of T = 3 rounds. At
round t ∈{0, . . . , T −1}, we render the current prediction as r(t) = R(ˆy(t)), using HTML for text and tables
and LaTeX for formulas. The refinement model compares the source and rendered images and returns edit
suggestions:
δ(t) = Mrefine
(
x, r(t), ˆy(t))
.
(6)
If δ(t) = ∅, verification terminates. Otherwise, a separate call applies the suggestions and returns a complete
corrected annotation:
ˆy(t+1) = Mrefine
(
x, r(t), ˆy(t), δ(t))
.
(7)
After a correction, a task-specific correction-magnitude threshold also permits early stopping when successive
predictions change only slightly.
Either stopping condition sends the resulting candidate directly to re-
consensus; only samples that remain unconverged after exhausting the verification budget enter the second
stage below. Expert references are supplied only during initialization; later rounds remain grounded in the
source image, the current prediction, and its rendering.
History-aware decoupled refinement.
If the first stage exhausts its verification budget without con-
vergence, we apply a second-stage Critique–Refine–Verify procedure. The key difference is a history-aware
diagnosis: the critique call receives the full first-stage verification history H to identify errors that persist
across rounds. Diagnosis, correction, and final verification are performed in three separate calls:
δ⋆= Mrefine
(
x, R(ˆy(T )), ˆy(T ), H
)
,
ˆy2 = Mrefine
(
x, R(ˆy(T )), ˆy(T ), δ⋆)
,
δ2 = Mrefine
(
x, R(ˆy2), ˆy2
)
.
(8)
The second-stage candidate proceeds only when the final check returns no further edits, i.e., δ2 = ∅.
Re-consensus and residual review.
A converged refined prediction is added to the original predictions as
one additional candidate. ETC then recomputes the ranking, triplet, pseudo-label, and agreement score. Only
regions assigned to the high-agreement tier by Eq. (4) after re-consensus enter the automatically accepted
corpus; refinement is not assumed to increase agreement. Unresolved regions are withheld, with selected
cases routed to human verification. Verified hard cases can also provide reference patterns for synthesis.
2.2
Multi-Factor Sample Mining
High expert agreement is useful for label selection but does not make every sample equally useful for training.
Sampling only by corpus frequency can underrepresent rare layouts, whereas sampling only by low self-
consistency can overconcentrate on a narrow set of patterns. We therefore combine expert agreement, model
6

---

### Page 7

self-consistency, and semantic coverage to construct task-specific mixtures for continued pretraining (CPT)
and reinforcement learning (RL). The same signals identify where synthetic data are needed.
For each region sample xi, we compute:
• Expert agreement ai ∈[0, 1], given by the score in Eq. (2). It measures agreement among the selected
experts.
• Self-consistency ui ∈[0, 1], given by the mean pairwise similarity across multiple stochastic inference
passes of the current model, using the same region-specific similarity S as in Section 2.1.1. Lower
self-consistency indicates greater variation across the model’s predictions for the same input.
• Semantic cluster k(i) ∈{1, . . . , K}, obtained by extracting region-image embeddings with Qwen3-VL-
Embedding [37] and applying K-Means separately for each task type. Clusters capture variation in
visual layout and semantic content.
The model used to compute ui is not part of the expert pool used to compute ai. These scores address
different questions: how strongly the experts agree on a label and how consistently the model responds to
the sample. Repeated predictions can agree while being incorrect, so self-consistency measures prediction
stability. We use it with expert agreement to select candidates for error analysis.
Cluster-based sampling.
Sampling proceeds in two stages. First, within each task type, let C1, . . . , CK
denote the nonempty clusters and let n ≥K be the nominal sampling budget. We allocate cluster-level
quotas to retain broad distributional coverage: large clusters receive quotas proportional to their size, while
small clusters (|Ck| < n/K) are amplified by an over-sampling factor ρ:
qk =



max (1, ⌊ρ · |Ck|⌋) ,
|Ck| < n/K,
min (|Ck|, max (1, round (n · |Ck|/Ndata))) ,
|Ck| ≥n/K,
(9)
where Ndata is the total number of samples. This heuristic does not, in general, make the quotas sum to n;
the number of draws is ∑
k qk.
Second, we draw qk samples with replacement within each cluster using weights based on expert agreement
and model self-consistency. Repeated draws allow rare clusters to receive quotas larger than their number of
distinct samples. For xi ∈Ck,
P(i | k) =
(ai + ε)fa/τ(1 −ui + ε)fu/τ
∑
j:xj∈Ck
(aj + ε)fa/τ(1 −uj + ε)fu/τ ,
(10)
where fa, fu ≥0 control the emphasis on expert agreement and model self-consistency, ε > 0 keeps both
bases strictly positive, and τ > 0 is the sampling temperature. At τ = 1, the weights are proportional to
(ai + ε)fa(1 −ui + ε)fu; as τ →∞, sampling approaches uniform selection within each cluster. Adjusting
these parameters supports broad-coverage mixtures for CPT and mixtures that place greater weight on low-
self-consistency samples for RL. At the same time, cluster quotas preserve representation across the data
distribution.
Hard-sample mining.
We select candidate samples with high expert agreement and low model self-
consistency. Using ai and ui defined above, the candidate pool is
Dcandidate = {xi ∈D | ai ≥τa, ui ≤τu} ,
(11)
where τa and τu are thresholds for expert agreement and model self-consistency, respectively. We verify
candidate errors by comparing model predictions with verified reference annotations, then categorize the
confirmed discrepancies.
The agent combines cluster assignments with visual and structural attributes, task types, and discrepancies
from reference annotations to categorize recurring failure patterns.
7

---

### Page 8

2.3
Synthetic Data Generation
Sample mining can redistribute existing examples, but it cannot supply missing structures, writing styles,
or character combinations. The synthetic pipeline complements real-data annotation by generating image–
annotation pairs in two modes: coverage-driven synthesis expands underrepresented parts of the data distri-
bution, while failure-driven synthesis creates targeted variants around diagnosed model errors.
Agents automate material organization, generator construction, and recipe execution; human experts define
the initial rules, constraints, and reference materials, and review the resulting data and evaluation outcomes.
When recipe validation involves training, agents also orchestrate data mixing, supervised fine-tuning (SFT),
evaluation, and recipe revision.
Shared synthesis infrastructure.
Both modes use reusable generation and quality-control components;
they differ in how they select generation targets and synthesis parameters. Drawing on published synthe-
sis methods and an internally curated collection of fonts, text corpora, and rendering assets authorized
for this use, the agent composes recipes from structural templates, text, visual styles, backgrounds, and
degradation parameters. For template-based documents, structurally annotated HTML/CSS pages are ren-
dered into image–annotation pairs using a browser or another rendering engine. Quality control combines
task-appropriate rule-based validation, rendering-consistency checks, deduplication, and filtering to verify
agreement among the image, annotation, output structure, and task format. Invalid samples are rejected or
regenerated before training.
2.3.1
Coverage-Driven Synthesis
Coverage-driven synthesis addresses gaps in content, structure, visual style, and domain, without requiring an
observed model error on every target pattern. We use template-driven generation for conventional document
structures and material-driven simulation for low-resource scenarios.
Conventional document structures.
For text, tables, formulas, and common document layouts, the
agent builds a template seed library from two sources: underrepresented clusters identified by sample mining
and existing diverse templates. The latter include long tables, complex headers, merged cells, and uncommon
page layouts. Cluster analysis supplies evidence of coverage gaps, while the template collection provides
structures that may be rare or absent in the real-data pool. These seeds configure the shared generators to
vary content, appearance, and degradation conditions around the selected coverage targets.
Low-resource visual-text scenarios.
For calligraphy, special fonts, and low-resource scenarios, real ex-
amples alone may not provide suﬀicient character and style coverage. We use reference works, font files,
individual characters or partial glyphs, and real backgrounds as visual priors, within the scope of their
respective permissions. Guided by the target text corpus and commonly confused characters, the agent orga-
nizes, renders, and augments these materials to vary character combinations, writing styles, and degradation
conditions. Real samples anchor visual authenticity, while synthetic expansion increases coverage of long-tail
characters and combinations.
2.3.2
Failure-Driven Synthesis
Failure-driven synthesis takes the candidate pool Dcandidate defined in Eq. (11), diagnoses the current model’s
errors while training, and generates controlled variants that preserve the diﬀicult factors. Unlike coverage-
driven synthesis, its objective addresses an observed model weakness rather than a distributional gap alone.
Error diagnosis.
Before error analysis or synthesis, we randomly partition the candidate pool by source
document into a training set Dtrain
candidate and a frozen validation set Dval
candidate. When document identity is
unavailable, the source page is the grouping unit. Regions from the same source group, together with linked
near-duplicates and synthetic derivatives, remain in the same partition. Validation source groups are excluded
not only from the candidate training set but also from the base SFT mixture and all synthesis inputs in every
iteration. Only training groups supply examples for error analysis, synthesis conditioning, and SFT. The
validation split supports recipe selection, gain measurement, and stopping decisions, rather than serving as
an independent final test set.
8

---

### Page 9

Figure 3 Overview of the progressive training recipe.
The agent analyzes the training split by task type, semantic cluster, visual and structural attributes, and
discrepancies between model predictions and reference annotations.
Comparing against references helps
distinguish incorrect predictions from inference instability alone and organize errors into recurring patterns
for targeted generation.
Hard-sample-conditioned generation.
For each diagnosed training example, the pipeline conditions the
shared generators on its source image and annotation to reconstruct its content and structure. The agent
compares the reconstruction with the original, then adjusts templates, text, fonts, layout, and degradation
parameters. It generates multiple variants that retain the relevant diﬀiculty—such as merged cells, nested
formulas, complex layouts, or output-format constraints—while varying other aspects of content and appear-
ance. The goal is not merely to duplicate a hard image, but to expand the range of examples exhibiting its
diagnosed failure pattern. The variants then pass through the shared quality-control components.
Recipe validation and iteration.
To evaluate a synthesis recipe, the filtered targeted data are mixed at
a predefined ratio with the base training data after excluding all validation source groups and their linked
derivatives. This validation-excluded mixture is used for SFT, and the exclusion is maintained across recipe
revisions. The resulting model is evaluated on the frozen hard validation set, with regression evaluation used
to check for degradation beyond the targeted patterns. Based on these results, the agent accepts the recipe,
adjusts synthesis parameters, or revisits the error analysis. Human experts review sampled outputs and final
results rather than manually initiating each iteration.
Coverage-driven synthesis expands underrepresented patterns; failure-driven synthesis tests whether targeted
additions resolve verified errors.
3
Progressive Training Recipe
Figure 3 illustrates the overall training recipe. Starting from Qwen3.5-0.8B [55], the model first undergoes
text-anchoring pretraining following Q-Mask, which establishes fine-grained alignment between text content
and its spatial location.
It then undergoes OCR-centric continued pretraining to expand its multi-task
OCR capabilities, followed by Mix-RL on hard examples to optimize document parsing and OCR-centric
understanding with verifiable task rewards.
3.1
Text-Anchoring Pretraining
Text-anchoring pretraining follows the Q-Mask framework [72], which introduces a query-conditioned mask
decoder and supervises a spatial mask together with the answer tokens. The model is trained with Q-Mask’s
Spatial Supervision Alignment (SSA) objective, which jointly optimizes next-token prediction and mask
prediction:
LSSA = λtxt LNTP + λseg (LDice + LCE),
(12)
The training data combine the original TextAnchor-26M dataset with document parsing data produced by
our data engine. Applying the same Q-Mask construction scheme converts these samples into text-anchoring
instances, extending spatial supervision from scene text to document-centric parsing.
9

![Page 9 Figure](images/pdf_p09_img06.png)

---

### Page 10

3.2
Continued Pretraining
Building on the image-text spatial alignment established during text-anchoring pretraining, we further per-
form OCR-centric continued pretraining (CPT). Using a large-scale, multi-task OCR corpus, this stage
expands task coverage and trains the model to produce outputs for multiple OCR tasks in a shared au-
toregressive format. It also provides the initialization for Mix-RL. We retain the vision-language backbone
trained during the Q-Mask stage and remove the mask decoder. The model is trained with the standard
next-token prediction objective; in addition, the single multi-token prediction (MTP) head already present
in the base model is retained and jointly trained:
LCPT(θ) = −E(I,c,y)∼D


|y|
∑
t=1
log πθ(yt | y<t, I, c)

+ λMTPLMTP(θ),
(13)
where LMTP(θ) denotes the auxiliary loss associated with the MTP head and λMTP is its weight.
The continued-pretraining corpus is centered on document parsing data produced by the data engine, covering
recognition from region crops and direct parsing from full-page images (Section 2). It is complemented by
OCR-centric understanding supervision, OCR-centric captioning, scene text, handwritten and calligraphic
data, and long-tail tasks such as chemical formulas and charts.
3.3
Reinforcement Learning
Token-level cross-entropy in supervised training primarily constrains the model to imitate the target sequence
token by token, and does not directly penalize document-level issues such as structural errors, missing fields,
layout relations, or reading order [10, 31, 43].
We therefore apply Mix-RL after continued pretraining,
jointly optimizing document parsing and OCR-centric understanding with task-specific rewards on mined
hard examples.
We adopt a DAPO-style policy optimization objective [76], building on GRPO [56] with token-level loss
aggregation, clip-higher, and dynamic sampling:
JGRPO(θ) = Ex∼D, {oi}G
i=1∼πold


1
∑G
i=1 |oi|
G
∑
i=1
|oi|
∑
t=1
min
(
ri,t(θ) ˆAi, clip(ri,t(θ), 1 −εlow, 1 + εhigh) ˆAi
)

,
(14)
where ri,t(θ) is the token-level importance ratio, ˆAi is the group-normalized advantage, and εlow, εhigh are the
decoupled clipping bounds.
The objective in Eq. (14) does not include an explicit KL penalty to a reference policy. Within each rollout
group, token-level aggregation assigns the same loss weight to each generated token rather than averaging
sequence-normalized losses, which is relevant for OCR outputs with substantial length variation. Clip-higher
relaxes the upper clipping bound to accommodate beneficial probability increases, and dynamic sampling
discards rollout groups with zero within-group reward variance so that policy updates use groups with
informative relative reward differences. We use this objective to optimize document-parsing and OCR-centric
understanding rewards.
The RL data are obtained from hard cases mined by the data engine using multi-factor sample mining
(Section 2.2). After secondary filtering and review by both a stronger language model and human annotators,
the retained samples form a training pool covering document parsing (text, tables, formulas, and full-page
documents) and OCR-centric understanding. During training, dynamic sampling filters rollout groups by
their reward variance.
The reward function is routed by task type. For region-level document parsing samples, we use text edit
similarity, table TEDS, or formula CDM, depending on the sample type. For full-page document parsing
samples, multi-granularity adaptive matching (MGAM) [66] first aligns predicted elements with the ground-
truth elements. Similarities are then computed by element type and aggregated using the modality character
coverage in the ground truth:
Rdoc = wtext stext + wtable stable + wformula sformula,
(15)
10

---

### Page 11

Table 1 Comparison on OmniDocBench v1.6 [66].
Method
Size
Overall↑
Text Edit↓
Formula CDM↑
Table TEDS↑
Table TEDS-S↑
Reading Order Edit↓
General VLMs
Ovis2.6-30B-A3B [42]
30B
93.70
0.035
95.17
89.44
92.40
0.135
Gemini 3 Pro [25]
-
92.91
0.064
95.99
89.15
92.96
0.165
Gemini 3 Flash [18]
-
92.62
0.066
95.16
89.29
93.51
0.172
Qwen3-VL-235B [2]
235B
89.78
0.063
92.55
83.07
86.75
0.166
GPT-5.2 [52]
-
86.59
0.114
88.21
82.95
87.93
0.193
Kimi K2.5 [33]
1T
84.53
0.107
83.50
80.76
84.00
0.211
InternVL3.5-241B [67]
241B
83.76
0.130
89.95
74.35
79.78
0.215
Specialized OCR Models
Marker [16]
–
78.44
0.157
85.24
65.77
73.24
0.243
POINTS-Reader [39]
3B
83.37
0.096
85.72
73.98
77.40
0.198
Nanonets-OCR-s [50]
3B
83.61
0.108
81.46
80.18
84.51
0.213
Mistral OCR [48]
-
85.66
0.097
89.91
76.78
80.93
0.171
olmOCR [54]
7B
85.74
0.139
88.10
83.00
87.17
0.216
Dolphin-1.5 [22]
0.3B
86.52
0.094
87.49
81.43
84.82
0.167
MonkeyOCR-pro-3B [79]
3B
88.57
0.074
88.74
84.35
88.62
0.189
OCRVerse [81]
4B
88.60
0.063
89.61
82.44
86.27
0.163
Dolphin-v2 [23]
3B
89.50
0.069
91.01
84.40
87.44
0.150
DeepSeek-OCR 2 [69]
3B
90.25
0.050
91.84
83.89
87.75
0.144
OpenDoc-0.1B [19]
0.1B
90.67
0.049
93.02
83.88
87.45
0.140
dots.ocr [38]
3B
90.77
0.048
89.95
87.18
90.58
0.138
FireRed-OCR [70]
2B
93.26
0.037
95.44
88.04
91.06
0.131
ABot-OCR [31]
2B
93.30
0.037
94.86
88.69
91.87
0.137
Logics-Parsing-v2 [10]
4B
93.33
0.041
95.65
88.42
91.98
0.137
Youtu-Parsing [9]
2.5B
93.74
0.044
93.63
92.02
95.00
0.116
Qianfan-OCR [17]
4B
93.90
0.040
95.08
90.53
93.31
0.130
Unlimited-OCR [75]
3B-A0.5B
93.92
0.042
95.79
90.16
93.32
0.129
PaddleOCR-VL [12]
0.9B
94.18
0.040
95.91
90.65
93.74
0.135
HunyuanOCR-1.5 [36]
1B
94.74
0.039
94.50
93.67
94.71
0.129
PaddleOCR-VL-1.5 [15]
0.9B
94.93
0.038
96.89
91.67
94.37
0.130
GLM-OCR [20]
0.9B
95.22
0.044
97.18
92.83
95.39
0.133
MinerU2.5-Pro [66]
1.2B
95.75
0.036
97.45
93.42
95.92
0.120
PaddleOCR-VL-1.6 [80]
0.9B
96.33
0.033
97.49
94.76
97.11
0.127
OvisOCR2 [43]
0.8B
96.58
0.025
97.53
94.76
97.16
0.111
TeleOCR [8]
1.2B
96.87
0.027
96.36
97.05
98.52
0.122
Ours
0.8B
96.83
0.031
98.50
95.11
97.19
0.122
where stext, stable, and sformula denote text edit similarity, table TEDS, and formula CDM, respectively, and
the character coverage of each modality in the ground truth determines the weights. Within OCR-centric
understanding, rewards follow the subtask format. For KIE samples, the model output first undergoes JSON
validity checking, followed by entity- and field-level matching; the reward is computed from the normalized
edit similarity of field values, with missing fields receiving zero score. For OCR-VQA samples, we use the
Average Normalized Levenshtein Similarity (ANLS) [4] to evaluate answer correctness. Outputs that cannot
be parsed, violate the required format, or exceed the length limit receive a zero reward.
4
Evaluation
We evaluate content and structure recovery, robustness to acquisition artifacts and uncommon writing styles,
and the ability to use document content for question answering and structured extraction. The benchmarks
cover full-page parsing, individual elements, historical scripts, OCR-VQA, and KIE.
4.1
Inference Setup and Metrics
Document-parsing inference.
The main OmniDocBench v1.6, Real5, and Wild comparisons use two-
stage inference: PP-DocLayoutV3 [14] detects regions, Xiaomi-OCR-0 recognizes each crop, and the predic-
tions are assembled into a page-level output. The reported 0.8B parameter count excludes the external layout
detector.
11

---

### Page 12

Table 2 Comparison on Real5-OmniDocBench [82].
Method
Size
Overall↑
Scanning↑
Warping↑
Screen-Photo↑
Illumination↑
Skew↑
General VLMs
Kimi-K2.6 [49]
1T
89.76
90.08
89.62
89.58
89.91
89.61
Gemini 3 Pro [25]
-
89.24
89.47
88.90
88.86
89.53
89.45
Kimi K2.5 [33]
1T
89.09
89.67
88.86
88.39
89.66
88.86
Doubao-Seed-2.1-Pro [5]
-
89.02
88.85
89.36
88.99
89.13
88.79
Qwen3-VL-235B [2]
235B
88.90
89.43
89.99
89.27
89.27
86.56
Gemini 2.5 Pro [11]
-
88.21
89.25
87.63
87.11
87.97
89.07
Qwen2.5-VL-72B [3]
72B
86.92
86.19
87.77
86.48
87.25
86.90
GPT-5.2 [52]
-
78.66
84.43
76.26
76.75
80.88
75.00
Specialized OCR Models
Marker-1.8.2 [16]
–
60.10
70.27
58.98
63.65
66.31
41.27
Dolphin-1.5 [22]
0.3B
61.48
83.39
50.50
69.76
75.61
28.16
Dolphin [22]
322M
61.78
72.16
60.35
64.29
67.29
44.83
PP-StructureV3 [13]
–
64.45
84.68
59.34
66.89
73.38
37.98
DeepSeek-OCR 2 [69]
3B
73.01
89.59
66.53
71.65
76.02
61.28
DeepSeek-OCR [68]
3B
73.99
86.17
67.20
75.31
78.10
63.01
MinerU2-VLM [53]
0.9B
76.95
83.60
73.73
78.77
80.51
68.16
MonkeyOCR-pro-1.2B [79]
1.9B
77.15
84.64
76.59
80.24
82.11
62.18
MonkeyOCR-3B [79]
3.7B
78.29
84.65
77.27
80.71
83.16
65.67
MonkeyOCR-pro-3B [79]
3.7B
79.49
86.94
78.90
82.44
84.71
64.47
Nanonets-OCR-s [50]
3B
84.19
85.52
83.56
84.86
85.01
81.98
PaddleOCR-VL [12]
0.9B
85.54
92.11
85.97
82.54
89.61
77.47
MinerU2.5 [51]
1.2B
85.61
90.06
83.76
89.41
89.57
75.24
dots.ocr [38]
3B
86.38
86.87
86.01
87.18
87.57
84.27
MonkeyOCRv2-S-Parsing [41]
0.6B
87.90
88.87
88.17
87.64
86.75
88.09
MinerU2.5-Pro [66]
1.2B
88.94
92.11
88.72
91.29
91.31
81.26
MonkeyOCRv2-B-Parsing [41]
0.7B
89.22
89.49
89.70
88.40
88.54
89.97
GLM-OCR [20]
0.9B
90.32
92.67
90.68
91.75
91.12
85.39
PaddleOCR-VL-1.5 [15]
0.9B
92.05
93.43
91.25
91.76
92.16
91.66
OvisOCR2 [43]
0.8B
92.29
93.77
91.40
93.09
92.88
90.33
PaddleOCR-VL-1.6 [80]
0.9B
93.19
94.74
92.48
92.78
93.28
92.66
Ours
0.8B
95.24
96.41
95.46
94.47
95.39
94.46
Metrics and aggregation.
For document parsing, we report text and reading-order normalized edit dis-
tances (lower is better), formula CDM, and table TEDS and TEDS-S. TEDS measures both structure and
cell content; TEDS-S measures structure alone. Each parsing benchmark retains its own Overall score.
For OCR-oriented question answering, Overall is the arithmetic mean of DocVQA, InfoVQA, ChartQA,
OCRBench, and TextVQA, with all five scores expressed on a 0–100 scale. Models with missing results
retain their available individual scores but are not assigned an Overall score. KIE is evaluated by normalized
exact match after lenient JSON parsing and key-and-value normalization; task-level and document-category
results are reported separately.
4.2
Document Parsing
4.2.1
Standard Documents: OmniDocBench v1.6
OmniDocBench v1.6 [66] jointly tests recovery of text, formulas, tables, and reading order across 1,651 pages
with diverse layouts. Its adaptive matching reduces sensitivity to predicted element segmentation, supporting
comparison across parsers with different output granularities.
With a 0.8B VLM, our two-stage system reaches 96.83 Overall, close to TeleOCR’s 96.87 with a 1.2B VLM
and above the same-size OvisOCR2 at 96.58 (Table 1). Formula recognition is its clearest strength: CDM
reaches 98.50, the highest in the comparison. OvisOCR2 retains lower text and reading-order edit distances,
12

---

### Page 13

Table 3 Comparison on Wild-OmniDocBench [34].
Method
Size
Overall↑
Text Edit↓
Formula CDM↑
Table TEDS↑
Table TEDS-S↑
Reading Order Edit↓
Specialized OCR Models
Logics-Parsing-v2 [10]
4B
77.10
0.4029
91.40
80.19
87.16
0.2355
HunyuanOCR-1.5 [36]
1B
77.62
0.1979
85.12
67.54
70.67
0.2750
dots.ocr [38]
3B
81.84
0.1483
85.00
75.32
80.20
0.2200
PaddleOCR-VL-1.5 [15]
0.9B
84.64
0.1461
86.72
81.80
86.52
0.2138
GLM-OCR [20]
0.9B
85.08
0.1514
89.09
81.31
85.90
0.2228
MinerU2.5-Pro [66]
1.2B
87.33
0.1362
90.15
85.46
90.12
0.2013
PaddleOCR-VL-1.6 [80]
0.9B
87.36
0.1369
88.42
85.76
90.14
0.2057
OvisOCR2 [43]
0.8B
87.91
0.1290
90.37
85.13
89.11
0.2021
TeleOCR [8]
1.2B
88.53
0.1173
88.26
89.05
92.14
0.2011
Ours
0.8B
87.94
0.1233
89.55
86.61
90.94
0.1931
and TeleOCR has stronger table scores. The formula advantage is consistent with the data engine’s use of
CDM-based expert agreement and render-guided correction of disputed labels (Section 2). This suggests a
task-specific bias: annotation choices may shape the model’s relative strengths across parsing tasks.
4.2.2
Acquisition Robustness: Real5-OmniDocBench and Wild-OmniDocBench
Real5-OmniDocBench [82] tests parsing under five acquisition conditions. It contains 6,775 recaptured images
of OmniDocBench v1.5 pages, covering scanning, warping, screen photography, uneven illumination, and skew.
Our system leads the compared methods both overall (95.24) and under each of the five conditions (Table 2).
Relative to PaddleOCR-VL-1.6, the Overall gain is 2.05 points, rising to 2.98 on warped pages and 2.11 under
uneven illumination. Gains across all five conditions indicate robustness to both geometric deformation and
appearance changes.
Wild-OmniDocBench [34] extends this test to documents recaptured in physical scenes, with glare, moiré
patterns, perspective distortion, blur, and uneven illumination. At 87.94 Overall, our system trails TeleOCR’s
88.53 while attaining the lowest reading-order edit distance in the comparison, 0.1931 (Table 3). Recovering
element order remains a strength under diﬀicult capture conditions; table reconstruction leaves more room
for improvement relative to TeleOCR.
4.2.3
Element-Level Recognition
Element-level tests isolate recognition from full-page layout recovery. PubTabNet [74] measures reconstruc-
tion of table structure and cell content through TEDS. Our score of 92.27 exceeds all methods listed in
Table 4, supporting its ability to reconstruct individual tables. UniMER-Test [64] probes formula recogni-
tion across four subsets, CPE, HWE, SCE, and SPE. We obtain the highest Overall score in Table 5, 97.84,
and the highest SPE score, 99.460. Together with OmniDocBench, this provides evidence of strong formula
recognition across both page-level and element-level evaluations.
Table 4
Comparison on PubTabNet [74],
measured by TEDS.
Model
Size
TEDS↑
LightOnOCR-2 [60]
1B
51.42
Qwen3.5-2B [55]
2B
76.33
Qwen2.5-VL-7B [3]
7B
81.60
olmOCR-2 [54]
7B
84.02
GPT-5.2 [52]
-
84.40
PaddleOCR-VL-1.5 [15]
0.9B
84.60
GLM-OCR [20]
0.9B
85.20
MinerU2.5 [51]
1.2B
89.07
DeepSeek-OCR 2 [69]
3B
89.53
Qwen3.5-35B-A3B [55]
35B-A3B
90.06
Gemini 3 Pro [25]
-
91.40
Infinity-Parser-7B [63]
7B
91.82
Ours
0.8B
92.27
Table 5 Comparison on the UniMER-Test benchmark [64], which contains
23,757 real-world mathematical expressions.
Model
CPE↑
HWE↑
SCE↑
SPE↑
Overall↑
DeepSeek-OCR 2 [69]
91.97
81.67
77.19
95.51
86.59
FireRed-OCR [70]
94.35
85.42
89.94
96.75
91.62
PaddleOCR-VL-1.5 [15]
98.84
92.27
94.95
99.27
96.33
Qwen3-VL-235B [2]
97.47
94.23
96.21
98.46
96.59
MinerU2.5 [51]
97.79
94.42
96.65
98.57
96.86
GLM-OCR [20]
96.74
95.10
97.77
98.42
97.01
Infinity-Parser2-Pro [30]
98.30
96.70
96.20
99.40
97.70
MinerU2.5-Pro [66]
98.97
95.38
97.04
99.44
97.71
Qwen3.5-A17B [55]
98.32
97.59
95.87
99.41
97.80
Ours
98.55
95.82
97.51
99.46
97.84
13

---

### Page 14

Table 6 Comparison on document-oriented visual question answering benchmarks. Overall is the arithmetic mean of
DocVQA, InfoVQA, ChartQA, OCRBench, and TextVQA on a 0–100 scale; it is reported only when all five scores are
available. “–” denotes unavailable results.
Model
Size
DocVQA↑
InfoVQA↑
ChartQA↑
OCRBench↑
TextVQA↑
Overall↑
General VLMs
GPT-5.2 [52]
-
91.7
84.0
57.0
80.7
72.8
77.2
GLM-4.5V [62]
106B-A12B
94.5
84.1
86.6
87.2
72.0
84.9
Gemini 3 Pro [25]
-
–
–
57.2
94.0
–
–
Qwen3.5-0.8B [55]
0.8B
88.5
60.3
69.5
77.9
68.3
72.9
Qwen3.5-2B [55]
2B
92.4
72.4
77.0
85.9
76.9
80.9
Qwen3.5-4B [55]
4B
94.4
80.4
82.4
86.6
80.8
84.9
Gemma-4-E2B-it [61]
2B
73.8
38.1
42.6
72.4
59.7
57.3
Gemma-4-E4B-it [61]
4B
79.2
47.3
38.4
76.0
66.1
61.4
MiniCPM-V-4.5 [77]
8B
84.9
69.6
87.4
89.0
82.2
82.6
Specialized OCR Models
HunyuanOCR [29]
1B
86.8
61.6
78.5
86.0
71.1
76.8
HunyuanOCR-1.5 [36]
1B
87.6
55.2
78.3
86.1
75.1
76.5
TokenVL-2B [27]
2B
89.9
61.0
81.1
82.1
76.4
78.1
Mini-Monkey [28]
2B
87.4
60.1
76.5
–
–
–
TextHawk2 [78]
7B
89.6
67.8
81.4
78.4
75.1
78.5
MonkeyOCRv2-S-Und [41]
1.7B
79.3
44.5
62.0
52.2
–
–
MonkeyOCRv2-B-Und [41]
1.8B
79.3
46.3
62.0
58.1
–
–
Ours
0.8B
93.1
75.1
84.6
84.6
78.6
83.2
4.2.4
Long-Tail Recognition: Historical Scripts
Historical handwriting and calligraphy probe a parser’s recognition limits beyond modern printed documents.
We use the 1,600-image mature-script subset of Chronicles-OCR [35], with 400 images each of Clerical,
Regular, Running, and Cursive scripts. Xiaomi-OCR-0 reaches 0.73 on Mature Average, exceeding Seed2.0
Pro’s 0.72 (Table 7). This extends the recognition component of parsing to long-tail writing styles, consistent
with our coverage-driven synthesis of calligraphy and uncommon glyph combinations.
4.3
OCR-Centric Understanding
4.3.1
OCR-Oriented Visual Question Answering
OCR-VQA tests whether the model can locate relevant text and interpret it in context. DocVQA [47] tests
question answering over documents; InfoVQA [46] and ChartQA [45] extend the setting to infographics and
charts; TextVQA [58] covers text in natural images. OCRBench [40] broadens the assessment with both
recognition and question-answering tasks.
The five-benchmark mean is 83.2, a gain of 10.3 points over Qwen3.5-0.8B and 6.7 over the similarly sized
HunyuanOCR-1.5 (Table 6). Relative to Qwen3.5-0.8B, gains occur on all five benchmarks and are largest
on infographics (InfoVQA, +14.8) and charts (ChartQA, +15.1). Our 0.8B model also exceeds Qwen3.5-2B
by 2.3 points overall and approaches the general-purpose Qwen3.5-4B, trailing it by 1.7 points while using
one-fifth as many parameters.
4.3.2
Key Information Extraction
Benchmark and protocol.
KIE tests selection of requested fields and generation of structured records
in a prescribed schema.
Our in-house benchmark contains 1,655 document photos and app screenshots
covering document-field, flight-information, and address extraction. Document categories include ID cards,
bank cards, passports, driver’s licenses, invoices, and ID-card images embedded in chat screenshots. Flight
samples require flight numbers and departure and arrival cities; address samples cover delivery addresses,
meeting locations, and restaurant addresses.
14

---

### Page 15

Table 7 Comparison on mature-script (Clerical, Regular, Running, and Cursive) subset of Chronicles-OCR [35].
Model Type
Model
Model Size
Average
Open-source
General VLMs
Gemma 4 31B it [61]
31B
0.35
InternVL3.5-8B [67]
8B
0.39
MiniCPM-V 4.5 [77]
8B
0.40
GLM-4.5V [62]
106B-A12B
0.43
Ovis2.6-30B-A3B [42]
30B-A3B
0.51
InternVL3.5-A28B [67]
241B-A28B
0.56
Qwen3.5-9B [55]
9B
0.60
Qwen3-VL-8B [2]
8B
0.65
Qwen3-VL-A22B [2]
235B-A22B
0.66
Kimi K2.5 [33]
1T
0.71
Qwen3.5-A17B [55]
397B-A17B
0.73
Proprietary
General VLMs
GPT-5 [57]
-
0.41
Claude Opus 4.7 [1]
-
0.50
Gemini 2.5 Pro [11]
-
0.52
MiMo-V2-Omni [71]
-
0.55
Seed1.8 [6]
-
0.67
Gemini 3.1 Pro [26]
-
0.68
Seed2.0 Pro [7]
-
0.72
Expert
OCR Models
Unlimited-OCR [75]
3B-A0.5B
0.21
DeepSeek-OCR [68]
3B-A0.5B
0.24
GLM-OCR [20]
0.9B
0.38
PaddleOCR-VL-1.6 [80]
0.9B
0.41
dots.ocr [38]
3B
0.47
HunyuanOCR-1.5 [36]
1B
0.79
Ours
0.8B
0.73
Results.
At 59.09% overall accuracy, Xiaomi-OCR-0 exceeds Qwen3.5-2B by 7.49 percentage points (Ta-
ble 8). The gain is concentrated in flight-information extraction (73.00% vs. 43.00%) and document-field
extraction (77.89% vs. 63.15%), showing stronger recovery of named fields into structured records. Address
extraction remains diﬀicult for both models, at 45.93% and 45.30%. The document-category breakdown
further localizes the limitation: we lead on five of six categories, but trail Qwen3.5-2B on invoices (65.00%
vs. 77.00%; Table 9). Address and invoice extraction remain clear targets for further data development.
Table 8 Task-level key information extraction accuracy (%) on our in-house benchmark.
Ours
Qwen3.5-0.8B [55]
Qwen3.5-2B [55]
GLM-OCR [20]
dots.ocr [38]
Overall
59.09
34.98
51.60
37.40
27.85
Screen address
45.93
42.38
45.30
30.48
32.99
Flight
73.00
20.00
43.00
0.00
0.00
Card
77.89
25.63
63.15
54.77
24.29
Table 9 Structured extraction accuracy (%) by document category on our in-house benchmark.
Card type
Ours
Qwen3.5-0.8B [55]
Qwen3.5-2B [55]
GLM-OCR [20]
dots.ocr [38]
ID card
84.16
1.00
58.42
59.41
10.89
Bank card
79.80
11.11
76.77
58.59
30.30
Passport
81.00
22.00
73.00
66.00
1.00
Driver’s license
79.59
57.14
59.18
75.51
34.69
Chat-record ID
77.79
0.00
34.34
0.00
2.02
Invoice
65.00
63.00
77.00
69.00
67.00
15

---

### Page 16

5
Analysis
We investigate when understanding supervision begins to benefit parsing, how Q-Mask and Mix-RL improve
the model, how model capacity affects the two capabilities, and how MOPD compares with Mix-RL over
training.
5.1
Emergent Transfer from Understanding to Parsing
We examine understanding-to-parsing transfer at early, middle, and late stages of parsing training (Table 10).
Region-level data supervise recognition from individual crops, while page-level data supervise parsing from
complete images (Section 2). Within each ablation, we vary the training data and keep the remaining setup
fixed, evaluating on OmniDocBench v1.6.
Early stage.
The early-stage setting uses 9% of all parsing data and includes only region-level supervision.
Adding OCR-centric understanding data lowers Overall from 93.594 to 93.264 (−0.330), with worse results
on every component metric. This suggests that the model needs a stronger parsing foundation before it can
benefit from additional understanding supervision.
Middle stage.
The middle-stage setting uses 29% of all parsing data, with approximately one page-level
sample for every five region-level samples. Adding page-level supervision raises Overall from 94.730 to 94.941
(+0.211), improving all six reported metrics. Adding the same understanding pool used in the early-stage
experiment then raises Overall to 95.580 (+0.639). All component metrics improve again, with the largest
gain in Table TEDS (+1.024). Page-level supervision strengthens the parsing foundation, and understanding
supervision provides a further benefit.
Table 10 Understanding-to-parsing transfer at three stages of parsing training on OmniDocBench v1.6. Each block
shows the successive addition of parsing and OCR-VQA supervision.
Training data
Overall↑
Text
Edit↓
Formula
CDM↑
Table
TEDS↑
Table
TEDS-S↑
Reading Order
Edit↓
Early stage: 9% of all parsing data
Region-level parsing
93.594
0.045
96.555
88.727
92.237
0.144
+ OCR-VQA
93.264
0.047
96.368
88.123
91.538
0.145
Middle stage: 29% of all parsing data
Without page-level data
94.730
0.045
96.811
91.878
94.574
0.143
+ Page-level parsing
94.941
0.043
97.044
92.079
94.819
0.142
+ OCR-VQA
95.580
0.039
97.536
93.103
95.512
0.140
Late stage: 50% of all parsing data
Region-level parsing
95.8432
0.0345
98.3012
92.6784
95.3894
0.1236
+ Page-level parsing
95.8924
0.0333
98.2048
92.8025
95.4384
0.1232
+ OCR-VQA
95.9673
0.0338
98.3324
92.9495
95.4586
0.1231
Late stage.
The late-stage ablation uses 50% of all parsing data, maintaining the page-to-region sample
ratio used at the middle stage. Page-level supervision continues to improve overall performance, and adding
understanding data yields further gains in formula recognition, table reconstruction, and reading order. Pos-
itive transfer thus persists as parsing training progresses.
Takeaway 1. Understanding-to-parsing transfer emerges as the parsing foundation develops: under-
standing supervision hurts at the early stage but benefits parsing at the middle and late stages. Page-
level supervision also improves the parsing foundation.
16

---

### Page 17

5.2
Effects of Q-Mask and Mix-RL
Table 11 reports two component ablations, with the 0.8B baseline (72.21 Overall) included for reference. At a
checkpoint trained on approximately 78% of the full dataset, Q-Mask raises Overall from 96.0241 to 96.3198
(+0.2957), with the largest increase in Formula CDM (+0.4931). In the later ablation, Mix-RL raises Overall
from 96.4739 at its starting checkpoint to 96.8277 (+0.3538), with larger gains in Table TEDS (+0.7114)
and TEDS-S (+0.5094). These results suggest complementary roles: Q-Mask improves recognition during
pretraining, while Mix-RL further improves table reconstruction.
The two comparisons are evaluated at
different training stages.
Table 11 Component ablations on OmniDocBench v1.6, with the 0.8B baseline for reference. The Q-Mask and Mix-RL
comparisons are evaluated at different training stages.
Checkpoint
Overall↑
Text
Edit↓
Formula
CDM↑
Table
TEDS↑
Table
TEDS-S↑
Reading Order
Edit↓
baseline
72.21
0.186
70.728
64.491
70.010
0.179
Q-Mask ablation
CPT without Q-Mask
96.0241
0.0378
97.5249
94.3273
96.8657
0.1396
+ Q-Mask
96.3198
0.0372
98.0180
94.6613
96.9934
0.1395
Mix-RL ablation
CPT starting checkpoint
96.4739
0.0332
98.3444
94.3973
96.6835
0.1221
+ Mix-RL
96.8277
0.0313
98.5044
95.1087
97.1929
0.1221
5.3
Model Capacity: Parsing and Understanding
We compare the task-specific 4B teachers with the 0.8B Mix-RL model to examine how model capacity
affects parsing and understanding. For each task, the teacher and student use the same amount of task-
specific training data: each 4B teacher uses only its domain subset, while Mix-RL trains on the combined
parsing and understanding pools (Section 3.3). Table 12 also includes the CPT model and the MOPD student;
the next subsection compares MOPD and Mix-RL over training.
Teachers and evaluation.
The 4B teachers start from Qwen3.5-4B-base and follow the same Q-Mask
text-anchoring and OCR-centric continued-pretraining recipe as the 0.8B model. During post-training, the
parsing teacher uses only the parsing subset and the VQA teacher uses only the understanding subset.
Table 12 compares the task-specific teachers, the CPT student, and the two post-trained students in two
panels. Parsing uses the same six OmniDocBench v1.6 metrics as the main evaluation. Understanding uses
the arithmetic mean of DocVQA, InfoVQA, ChartQA, OCRBench, and TextVQA, matching the evaluation
protocol and training curves. The Mix-RL rows report the same model results as the Ours rows in Tables 1
and 6.
Understanding places greater demands on model capacity.
Scaling from 0.8B to 4B yields a much
larger gain on OCR-centric understanding than on parsing.
The parsing teacher scores 96.9745 overall,
compared with 96.8277 for the Mix-RL student, a gap of about 0.15 points. On understanding, the teacher
scores 88.1 versus the student’s 83.2, a gap of about 4.9 points, and leads on all five benchmarks. Within
each task, the teacher and student use the same amount of training data, although the teacher specializes in
a single domain and the student trains on both.
The transfer reversal in Section 5.1 complements this capacity comparison: understanding supervision be-
comes beneficial as the model develops a stronger parsing foundation.
Takeaway 2. Scaling from 0.8B to 4B yields a much larger gain on understanding than on parsing.
Together with the emergence of positive transfer, this supports a curriculum that builds parsing before
placing greater emphasis on understanding.
17

---

### Page 18

Table 12 Task-specific 4B teachers and 0.8B students on parsing and OCR-centric understanding. The Mix-RL rows
report the same model results as the Ours rows in Tables 1 and 6, respectively. VQA Overall is the arithmetic mean of
all five benchmarks on a 0–100 scale. The best value in each column is in bold.
(a) Document parsing: OmniDocBench v1.6
Model
Overall↑
Text
Edit↓
Formula
CDM↑
Table
TEDS↑
Table
TEDS-S↑
Reading Order
Edit↓
4B parsing teacher
96.9745
0.0308
98.4102
95.5932
97.5050
0.1228
0.8B CPT
96.4739
0.0332
98.3444
94.3973
96.6835
0.1221
0.8B MOPD
96.7417
0.0314
98.4677
94.8975
97.1579
0.1223
0.8B Mix-RL
96.8277
0.0313
98.5044
95.1087
97.1929
0.1221
(b) OCR-centric understanding: five OCR-VQA benchmarks
Model
Overall↑
DocVQA↑
InfoVQA↑
ChartQA↑
OCRBench↑
TextVQA↑
4B VQA teacher
88.1
95.9
84.4
87.1
88.3
84.8
0.8B CPT
78.1
92.2
72.5
83.4
80.6
62.0
0.8B MOPD
82.7
93.1
74.8
84.2
83.9
77.5
0.8B Mix-RL
83.2
93.1
75.1
84.6
84.6
78.6
5.4
Training Dynamics: MOPD vs. Mix-RL
Mix-RL scores higher than MOPD on both parsing (96.83 vs. 96.74) and understanding (83.2 vs. 82.7).
Figure 4 compares their training trajectories on a shared relative compute scale. We stopped MOPD training
when the monitored scores began to fluctuate; Mix-RL continued longer.
Figure 4 Training curves for Mix-RL and MOPD on document parsing and OCR-centric understanding. Both panels
report Overall scores; the mean over OCRBench, DocVQA, TextVQA, InfoVQA, and ChartQA measures understanding.
Horizontal position indicates cumulative training compute on a shared relative scale.
MOPD improves parsing rapidly, reaching 96.7417 at a lower compute budget.
The longer Mix-RL run
reaches 96.8277. On understanding, the observed peaks are 82.708 for MOPD and 83.264 for Mix-RL. These
trajectories show MOPD’s rapid early gains in parsing and the higher peaks Mix-RL attains over a longer
run.
Takeaway 3. During training on OCR-related tasks, MOPD reaches competitive parsing scores at
lower compute.
At the same time, the longer Mix-RL run attains higher observed peaks on both
parsing and understanding.
18

![Page 18 Figure](images/pdf_p18_img07.png)

---

### Page 19

6
Conclusion
We presented Xiaomi-OCR-0, a unified 0.8B-parameter vision-language model for document parsing and
OCR-centric understanding. An approximately 170M-sample OCR-centric corpus, supported by automated
annotation, sample mining, and targeted synthesis, provides broad supervision. Q-Mask-based text anchoring,
multi-task continued pretraining, and Mix-RL progressively develop spatial alignment, task coverage, and
performance under verifiable task rewards.
The model leads the compared methods on Real5-OmniDocBench with 95.24 and achieves 96.83 on Om-
niDocBench v1.6 and 87.94 on Wild-OmniDocBench. On OCR-centric understanding, it achieves an average
of 83.2 across five OCR-centric benchmarks and 59.09% accuracy on our in-house KIE benchmark, demon-
strating strong performance on both capabilities within a compact model.
Our ablations suggest that positive transfer from understanding to parsing emerges as the parsing foundation
develops: the same understanding pool hurts parsing at the early stage but helps at the middle stage,
with benefits persisting at the late stage. Using the same task-specific data, the 4B teachers have a larger
advantage over the 0.8B Mix-RL model on understanding than on parsing. Together, these findings support
a curriculum that establishes parsing before placing greater emphasis on understanding. MOPD converges
quickly on parsing, whereas extended Mix-RL reaches higher observed peaks on both capabilities.
Future work will focus on narrowing this understanding gap, improving robustness under physical-world
recapture and long-tail script shifts, and extending coverage across document types and languages while
preserving a compact inference model.
19

---

### Page 20

References
[1] Anthropic. Claude opus 4.7. https://www.anthropic.com/news/claude-opus-4-7, 2026.
[2] Shuai Bai, Yuxuan Cai, Ruizhe Chen, Keqin Chen, Xionghui Chen, Zesen Cheng, et al. Qwen3-VL technical report.
arXiv preprint arXiv:2511.21631, 2025.
[3] Shuai Bai, Keqin Chen, Xuejing Liu, Jialin Wang, Wenbin Ge, Sibo Song, Kai Dang, Peng Wang, Shijie Wang, Jun
Tang, et al. Qwen2.5-VL technical report. arXiv preprint arXiv:2502.13923, 2025.
[4] Ali Furkan Biten, Ruben Tito, Andres Mafla, Lluis Gomez, Marcal Rusinol, Ernest Valveny, C.V. Jawahar, and
Dimosthenis Karatzas.
Scene text visual question answering.
In Proceedings of the IEEE/CVF International
Conference on Computer Vision (ICCV), October 2019.
[5] ByteDance Seed. Doubao-Seed-2.1-Pro. Volcano Engine Ark model page, 2026. URL https://ark.volcengine.
com/region:cn-beijing/model/detail?name=doubao-seed-2-1-pro.
[6] Bytedance Seed. Seed1.8 model card: Towards generalized real-world agency. arXiv preprint arXiv:2603.20633,
2026.
[7] Bytedance Seed.
Seed2.0 model card: Towards intelligence frontier for real-world complexity.
arXiv preprint
arXiv:2607.00248, 2026.
[8] Peng Cai, Zhaofan Zou, Shifa Liu, Yikun Wang, Jiawei Tang, Kaicheng Yang, Meng Tong, Zhongjiang He, and
Hao Sun. Navidc-ocr: Navigating document parsing across digital and camera-captured documents. arXiv preprint
arXiv:2608.12898, 2026.
[9] Haoyu Cao, Kun Yin, Yunfei Wu, Bing Liu, Zhongpeng Cai, Xiaotian Li, et al. Youtu-Parsing: Perception, struc-
turing and recognition via high-parallelism decoding. arXiv preprint arXiv:2601.20430, 2026.
[10] Xiangyang Chen, Shuzhao Li, Xiuwen Zhu, Yongfan Chen, Fan Yang, Cheng Fang, et al. Logics-Parsing technical
report. arXiv preprint arXiv:2509.19760, 2025.
[11] Gheorghe Comanici et al. Gemini 2.5: Pushing the frontier with advanced reasoning, multimodality, long context,
and next generation agentic capabilities. arXiv preprint arXiv:2507.06261, 2025.
[12] Cheng Cui, Ting Sun, Suyin Liang, Tingquan Gao, Zelun Zhang, Jiaxuan Liu, et al. PaddleOCR-VL: Boosting
multilingual document parsing via a 0.9b ultra-compact vision-language model. arXiv preprint arXiv:2510.14528,
2025.
[13] Cheng Cui, Ting Sun, Manhui Lin, Tingquan Gao, Yubo Zhang, Jiaxuan Liu, Xueqing Wang, Zelun Zhang, Changda
Zhou, Hongen Liu, et al. PaddleOCR 3.0 technical report. arXiv preprint arXiv:2507.05595, 2025.
[14] Cheng Cui, Tingquan Gao, Xueqing Wang, Changda Zhou, Hongen Liu, Ting Sun, Yubo Zhang, Zelun Zhang,
Jiaxuan Liu, Manhui Lin, Yue Zhang, Suyin Liang, Yiqing Xiang, and Yi Liu. Rt-doclayout: Real-time end-to-end
document layout analysis with reading order in the wild, 2026. URL https://arxiv.org/abs/2606.23344.
[15] Cheng Cui, Ting Sun, Suyin Liang, Tingquan Gao, Zelun Zhang, Jiaxuan Liu, et al. PaddleOCR-VL-1.5: Towards
a multi-task 0.9b VLM for robust in-the-wild document parsing. arXiv preprint arXiv:2601.21957, 2026.
[16] Datalab Team. Marker: Convert PDF to markdown quickly with high accuracy, 2025. URL https://github.com/
datalab-to/marker.
[17] Daxiang Dong, Mingming Zheng, Dong Xu, Chunhua Luo, Bairong Zhuang, Yuxuan Li, et al. Qianfan-OCR: A
unified end-to-end model for document intelligence. arXiv preprint arXiv:2603.13398, 2026.
[18] Tulsee Doshi and Gemini Team. Gemini 3 Flash: Frontier intelligence built for speed, 2025. URL https://blog.
google/products-and-platforms/products/gemini/gemini-3-flash/.
[19] Yongkun Du, Zhineng Chen, Yazhen Xie, Weikang Bai, Hao Feng, Wei Shi, Yuchen Su, Can Huang, and Yu-Gang
Jiang. UniRec-0.1B: Unified text and formula recognition with 0.1b parameters. arXiv preprint arXiv:2512.21095,
2025.
[20] Shuaiqi Duan, Yadong Xue, Weihan Wang, Zhe Su, Huan Liu, Sheng Yang, et al. GLM-OCR technical report. arXiv
preprint arXiv:2603.10910, 2026.
20

---

### Page 21

[21] Safiullah Faizullah, Muhammad Sohaib Ayub, Sajid Hussain, and Muhammad Asad Khan. A survey of ocr in arabic
language: applications, techniques, and challenges. Applied Sciences, 13(7):4584, 2023.
[22] Hao Feng, Shu Wei, Xiang Fei, Wei Shi, Yingdong Han, Lei Liao, et al. Dolphin: Document image parsing via
heterogeneous anchor prompting. arXiv preprint arXiv:2505.14059, 2025.
[23] Hao Feng, Wei Shi, Ke Zhang, Xiang Fei, Lei Liao, Dingkang Yang, et al. Dolphin-v2: Universal document parsing
via scalable anchor prompting. arXiv preprint arXiv:2602.05384, 2026.
[24] Pei Fu, Tongkun Guan, Zining Wang, Zhentao Guo, Chen Duan, Hao Sun, Boming Chen, Qianyi Jiang, Jiayao Ma,
Kai Zhou, et al. Multimodal large language models for text-rich image understanding: A comprehensive review.
Findings of the Association for Computational Linguistics: ACL 2025, pages 19941–19958, 2025.
[25] Google and Google DeepMind.
A new era of intelligence with Gemini 3, 2025.
URL https://blog.google/
products/gemini/gemini-3/.
[26] Google DeepMind.
Gemini 3.1 pro.
https://blog.google/innovation-and-ai/models-and-research/
gemini-models/gemini-3-1-pro/, 2026.
[27] Tongkun Guan, Zining Wang, Pei Fu, Zhengtao Guo, Wei Shen, Kai Zhou, Tiezhu Yue, Chen Duan, Hao Sun,
Qianyi Jiang, et al. A token-level text image foundation model for document understanding. In Proceedings of the
IEEE/CVF International Conference on Computer Vision (ICCV), pages 23210–23220, 2025.
[28] Mingxin Huang, Yuliang Liu, Dingkang Liang, Lianwen Jin, and Xiang Bai. Mini-monkey: Alleviate the sawtooth
effect by multi-scale adaptive cropping. arXiv preprint arXiv:2408.02034, 2024.
[29] Hunyuan Vision Team, Pengyuan Lyu, Xingyu Wan, Gengluo Li, Shangpin Peng, Weinong Wang, et al.
Hun-
yuanOCR technical report. arXiv preprint arXiv:2511.19575, 2025.
[30] Infly.
Infinity-parser2-pro.
Hugging Face model card,
2026.
URL https://huggingface.co/infly/
Infinity-Parser2-Pro.
[31] Kaitao Jiang, Ruiyan Gong, Xiaolong Cheng, Kangning Niu, Tianlun Li, and Mu Xu. ABot-OCR technical report.
arXiv preprint arXiv:2605.27978, 2026.
[32] Geewook Kim, Teakgyu Hong, Moonbin Yim, Jeongyeon Nam, Jinyoung Park, Jinyeong Yim, et al. OCR-free
document understanding transformer. arXiv preprint arXiv:2111.15664, 2022.
[33] Kimi Team, Tongtong Bai, Yifan Bai, Yiping Bao, S. H. Cai, Yuan Cao, et al. Kimi K2.5: Visual agentic intelligence.
arXiv preprint arXiv:2602.02276, 2026.
[34] Gengluo Li, Pengyuan Lyu, Chengquan Zhang, Huawen Shen, Liang Wu, Xingyu Wan, Gangyan Zeng, Han Hu, Can
Ma, and Yu Zhou. Towards real-world document parsing via realistic scene synthesis and document-aware training.
In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, 2026.
[35] Gengluo Li, Shangpin Peng, Xingyu Wan, Chengquan Zhang, Hao Feng, Xin Xu, Pian Wu, Bang Li, Zengmao Ding,
Yongge Liu, Yipei Ye, Yang Yang, Zhan Shu, Guojun Yan, Zhe Li, Can Ma, Weiping Wang, Yu Zhou, and Han
Hu. Chronicles-OCR: A cross-temporal perception benchmark for the evolutionary trajectory of chinese characters.
arXiv preprint arXiv:2605.11960, 2026.
[36] Gengluo Li, Xingyu Wan, Shangpin Peng, Weinong Wang, Hao Feng, Yongkun Du, et al. HunyuanOCR-1.5: Making
lightweight OCR VLMs faster and better. arXiv preprint arXiv:2607.04884, 2026.
[37] Mingxin Li, Yanzhao Zhang, Dingkun Long, Keqin Chen, Sibo Song, Shuai Bai, Zhibo Yang, Pengjun Xie,
An Yang, Dayiheng Liu, Jingren Zhou, and Junyang Lin.
Qwen3-VL-Embedding and Qwen3-VL-Reranker: A
unified framework for state-of-the-art multimodal retrieval and ranking. arXiv preprint arXiv:2601.04720, 2026.
URL https://arxiv.org/abs/2601.04720.
[38] Yumeng Li, Guang Yang, Hao Liu, Bowen Wang, and Colin Zhang. dots.ocr: Multilingual document layout parsing
in a single vision-language model. arXiv preprint arXiv:2512.02498, 2025.
[39] Yuan Liu, Zhongyin Zhao, Le Tian, Haicheng Wang, Xubing Ye, Yangxiu You, et al. POINTS-Reader: Distillation-
free adaptation of vision-language models for document conversion. arXiv preprint arXiv:2509.01215, 2025.
[40] Yuliang Liu, Zhang Li, Mingxin Huang, Biao Yang, Wenwen Yu, Chunyuan Li, Xucheng Yin, Cheng-lin Liu, Lianwen
Jin, and Xiang Bai. Ocrbench: On the hidden mystery of ocr in large multimodal models, 2024. URL https:
//arxiv.org/abs/2305.07895.
21

---

### Page 22

[41] Yuliang Liu, Zhang Li, Ziyang Zhang, Shuo Zhang, Qiang Liu, Jiajun Song, Zidun Guo, Xinhan Wang, Han-
dong Zheng, Yang Liu, et al. MonkeyOCRv2: A visual-text foundation model for document ai. arXiv preprint
arXiv:2607.11562, 2026.
[42] Shiyin Lu, Yang Li, Yu Xia, Yuwei Hu, Shanshan Zhao, Yanqing Ma, et al. Ovis2.5 technical report. arXiv preprint
arXiv:2508.11737, 2025.
[43] Shiyin Lu, Yinglun Li, Yu Xia, Yuhui Chen, An-Yang Ji, Jun-Peng Jiang, et al. OvisOCR2 technical report. arXiv
preprint arXiv:2607.13639, 2026.
[44] Wenhan Ma, Jianyu Wei, Liang Zhao, Hailin Zhang, Bangjun Xiao, Lei Li, Qibin Yang, Bofei Gao, Yudong Wang,
Rang Li, Jinhao Dong, Zhifang Sui, and Fuli Luo. Mopd: Multi-teacher on-policy distillation for capability integra-
tion in llm post-training, 2026. URL https://arxiv.org/abs/2606.30406.
[45] Ahmed Masry, Do Xuan Long, Jia Qing Tan, Shafiq Joty, and Enamul Hoque. ChartQA: A benchmark for question
answering about charts with visual and logical reasoning. arXiv preprint arXiv:2203.10244, 2022.
[46] Minesh Mathew, Viraj Bagal, Rubèn Pérez Tito, Dimosthenis Karatzas, Ernest Valveny, C. V. Jawahar, et al.
InfographicVQA. arXiv preprint arXiv:2104.12756, 2021.
[47] Minesh Mathew, Dimosthenis Karatzas, and C. V. Jawahar. DocVQA: A dataset for VQA on document images.
arXiv preprint arXiv:2007.00398, 2021.
[48] Mistral AI Team. Mistral OCR, 2025. URL https://mistral.ai/news/mistral-ocr.
[49] Moonshot AI. Kimi K2.6. Hugging Face model card, 2026. URL https://huggingface.co/moonshotai/Kimi-K2.6.
[50] Nanonets. Nanonets-OCR-s, 2025. URL https://huggingface.co/nanonets/Nanonets-OCR-s.
[51] Junbo Niu, Zheng Liu, Zhuangcheng Gu, Bin Wang, Linke Ouyang, Zhiyuan Zhao, et al. MinerU2.5: A decoupled
vision-language model for eﬀicient high-resolution document parsing. arXiv preprint arXiv:2509.22186, 2025.
[52] OpenAI. Introducing GPT-5.2, 2025. URL https://openai.com/index/introducing-gpt-5-2/.
[53] OpenDataLab.
MinerU2.0-2505-0.9B.
Hugging Face model card, 2025.
URL https://huggingface.co/
opendatalab/MinerU2.0-2505-0.9B.
[54] Jake Poznanski, Aman Rangapur, Jon Borchardt, Jason Dunkelberger, Regan Huff, Daniel Lin, et al. olmOCR:
Unlocking trillions of tokens in PDFs with vision language models. arXiv preprint arXiv:2502.18443, 2025.
[55] Qwen Team. Qwen3.5: Towards native multimodal agents, 2026. URL https://qwen.ai/blog?id=qwen3.5.
[56] Zhihong Shao, Peiyi Wang, Qihao Zhu, Runxin Xu, Junxiao Song, Xiao Bi, Haowei Zhang, Mingchuan Zhang,
YK Li, Yang Wu, et al. Deepseekmath: Pushing the limits of mathematical reasoning in open language models.
arXiv preprint arXiv:2402.03300, 2024.
[57] Aaditya Singh et al. Openai gpt-5 system card. arXiv preprint arXiv:2601.03267, 2026.
[58] Amanpreet Singh, Vivek Natarajan, Meet Shah, Yu Jiang, Xinlei Chen, Dhruv Batra, et al. Towards VQA models
that can read. arXiv preprint arXiv:1904.08920, 2019.
[59] Nishant Subramani, Alexandre Matton, Malcolm Greaves, and Adrian Lam. A survey of deep learning approaches
for ocr and document understanding. arXiv preprint arXiv:2011.13534, 2020.
[60] Said Taghadouini, Adrien Cavaillès, and Baptiste Aubertin. LightOnOCR: A 1b end-to-end multilingual vision-
language model for state-of-the-art ocr. arXiv preprint arXiv:2601.14251, 2026.
[61] Gemma Team. Gemma 4 technical report, 2026. URL https://arxiv.org/abs/2607.02770.
[62] V Team et al. Glm-4.5v and glm-4.1v-thinking: Towards versatile multimodal reasoning with scalable reinforcement
learning. arXiv preprint arXiv:2507.01006, 2026.
[63] Baode Wang, Biao Wu, Weizhen Li, Meng Fang, Zuming Huang, Jun Huang, Haozhe Wang, Yanjie Liang, Ling
Chen, Wei Chu, and Yuan Qi. Infinity Parser: Layout aware reinforcement learning for scanned document parsing.
arXiv preprint arXiv:2506.03197, 2025.
[64] Bin Wang, Zhuangcheng Gu, Guang Liang, Chao Xu, Bo Zhang, Botian Shi, and Conghui He.
Unimernet: A
universal network for real-world mathematical expression recognition. arXiv preprint arXiv:2404.15254, 2024.
22

---

### Page 23

[65] Bin Wang, Fan Wu, Linke Ouyang, Zhuangcheng Gu, Rui Zhang, Renqiu Xia, Botian Shi, Conghui He, and Bo Zhang.
CDM: A reliable metric for fair and accurate formula recognition evaluation. arXiv preprint arXiv:2409.03643, 2024.
[66] Bin Wang, Tianyao He, Linke Ouyang, Fan Wu, Zhiyuan Zhao, Tao Chu, et al. MinerU2.5-Pro: Pushing the limits
of data-centric document parsing at scale. arXiv preprint arXiv:2604.04771, 2026.
[67] Weiyun Wang, Zhangwei Gao, Lixin Gu, Hengjun Pu, Long Cui, Xingguang Wei, et al. InternVL3.5: Advancing
open-source multimodal models in versatility, reasoning, and eﬀiciency. arXiv preprint arXiv:2508.18265, 2025.
[68] Haoran Wei, Yaofeng Sun, and Yukun Li.
DeepSeek-OCR: Contexts optical compression.
arXiv preprint
arXiv:2510.18234, 2025.
[69] Haoran Wei, Yaofeng Sun, and Yukun Li. DeepSeek-OCR 2: Visual causal flow. arXiv preprint arXiv:2601.20552,
2026.
[70] Hao Wu, Haoran Lou, Xinyue Li, Zuodong Zhong, Zhaojun Sun, Phellon Chen, et al. FireRed-OCR technical report.
arXiv preprint arXiv:2603.01840, 2026.
[71] Xiaomi MiMo Team. Mimo-v2-omni. https://mimo.xiaomi.com/mimo-v2-omni, 2026.
[72] Longwei Xu, Feng Feng, Shaojie Zhang, Xin Chen, Hang Li, Anan Du, Hailong Yu, Pei Fu, Zhenbo Luo, and Jian
Luan. Q-mask: Query-driven causal masks for text anchoring in ocr-oriented vision-language models, 2026. URL
https://arxiv.org/abs/2604.00161.
[73] Yiheng Xu, Minghao Li, Lei Cui, Shaohan Huang, Furu Wei, and Ming Zhou. LayoutLM: Pre-training of text and
layout for document image understanding. arXiv preprint arXiv:1912.13318, 2020.
[74] Zhong Xu et al. Image-based table recognition: Data, model, and evaluation. In European Conference on Computer
Vision (ECCV), 2020.
[75] Youyang Yin, Huanhuan Liu, YY, Qunyi Xie, Chaorun Liu, Shiqi Yang, et al. Unlimited OCR works. arXiv preprint
arXiv:2606.23050, 2026.
[76] Qiying Yu, Zheng Zhang, Ruofei Zhu, Yufeng Yuan, Xiaochen Zuo, Yu Yue, Weinan Dai, Tiantian Fan, Gaohong
Liu, Lingjun Liu, et al. Dapo: An open-source llm reinforcement learning system at scale. Advances in Neural
Information Processing Systems, 38:113222–113244, 2026.
[77] Tianyu Yu et al. Minicpm-v 4.5: Cooking eﬀicient mllms via architecture, data, and training recipe. In Proceedings
of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pages 11704–11715, 2026.
[78] Ya-Qi Yu, Minghui Liao, Jiwen Zhang, and Jihao Wu. Texthawk2: A large vision-language model excels in bilingual
ocr and grounding with 16x fewer tokens. arXiv preprint arXiv:2410.05261, 2024.
[79] Li Zhang, Yuliang Liu, Qiang Liu, Zhiyin Ma, Ziyang Zhang, Shuo Zhang, et al. MonkeyOCR: Document parsing
with a structure-recognition-relation triplet paradigm. arXiv preprint arXiv:2506.05218, 2026.
[80] Zelun Zhang, Hongen Liu, Suyin Liang, Yubo Zhang, Yiqing Xiang, Jiaxuan Liu, et al. PaddleOCR-VL-1.6: Expand-
ing the frontier of document parsing with under-optimized region refinement and progressive post-training. arXiv
preprint arXiv:2606.03264, 2026.
[81] Yufeng Zhong, Lei Chen, Xuanle Zhao, Wenkang Han, Liming Zheng, Jing Huang, et al. OCRVerse: Towards
holistic OCR in end-to-end vision-language models. arXiv preprint arXiv:2601.21639, 2026.
[82] Changda Zhou, Ziyue Gao, Xueqing Wang, Tingquan Gao, Cheng Cui, Jing Tang, and Yi Liu.
Real5-
omnidocbench: A full-scale physical reconstruction benchmark for robust document parsing in the wild.
arXiv
preprint arXiv:2603.04205, 2026.
23

---

### Page 24

7
Contributions and Acknowledgments
All contributors are listed alphabetically by last name.
Core Contributors
• Xin Chen
• Anan Du
• Feng Feng
• Pei Fu†
• Jian Luan†
• Longwei Xu
• Shaojie Zhang
Contributors
• Hang Li
• Heng Qu
• Cheng Tan
† Corresponding authors: Pei Fu (fupei1@xiaomi.com) and Jian Luan (luanjian@xiaomi.com).
24
