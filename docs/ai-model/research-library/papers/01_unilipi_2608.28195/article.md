# UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** IIIT Hyderabad (Tathagata Ghosh et al.) | arXiv:2608.28195 (ส.ค. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2608.28195](https://arxiv.org/abs/2608.28195)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [01_unilipi_2608.28195.pdf](01_unilipi_2608.28195.pdf)
> - **หมายเหตุการดึงข้อมูล:** หน้า arXiv HTML มีการตัดช่วงท้าย จึงดึงเนื้อหาและภาพจากไฟล์ PDF ฉบับเต็มมาผนวกต่อท้ายครบทุกหน้า
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - ต่อยอดจาก CURIO โดยรวม 13 สกุลอักษรอินเดียบนใบลานและกระดาษทำมือมีคราบ/รู/หมึกจางในโมเดลเดียว (85M params, 0.3 วิ/บรรทัด)
>   - ใช้ Reference-Conditioned Multi-Surface Synthesis: แยก Writing Mask ด้วย Hi-SAM → ลบหมึกด้วย Latent Diffusion เก็บพื้นผิวใบลานเดิม `B` → ดึงสีหมึกมัธยฐานจริง `C_ink` → เสริมด้วย Augraphy + Albumentations (รวม 32.5M บรรทัดสังเคราะห์)
>   - เพิ่มหัว Auxiliary Glyph-Count Head (`MAE`, $\lambda=0.4$) ช่วยลด CER ของ 13 อักษรเหลือ `6.9%` (เทียบกับ `9.3%` เมื่อไม่มี Count Head) และโอนย้ายสู่ใบลานเขมร SleukRith ได้ `15.3% CER`

---
# UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts

Tathagata Ghosh

  
Sai Madhusudan Gunda

  
Simran Singh Sandral

  
Ravi Kiran Sarvadevabhatla

  

tathagata.ghosh@research.iiit.ac.in,
  
ssandral@gitam.in,
ravi.kiran@iiit.ac.in
Note:  transliteration scheme for representing Indian languages
Note: shirorekha refers to a horizontal line connecting individual letters in some scripts.

Affiliation: International Institute of Information Technology Hyderabad, INDIA
<https://ihdia.iiit.ac.in/unilipi/>

###### Abstract

Optical character recognition (OCR) for handwritten Indic manuscripts is essential for large-scale digitization and computational access to manuscript heritage. However, existing approaches are typically developed for one script at a time and require substantial script-specific customization. This limits scalability and practical deployment across diverse collections. We present UniLipi, a unified multi-script OCR model for handwritten Indic manuscripts trained jointly across 13 Indic scripts within a single framework. UniLipi directly handles realistic manuscript conditions, including extreme variation in line geometry, large variation in line length, and partial interruptions caused by non-textual manuscript entities such as holes, stains, or pictorial illustrations. To operate effectively under ultra low-resource conditions, the model leverages script-aware synthetic manuscript data generation, substantially reducing reliance on large volumes of real annotated data. Beyond historical manuscripts, we show that UniLipi serves as an effective foundational pretrained model. Specifically, its learned representations enable good OCR performance for contemporary Indic handwriting and extend to several non-Indic scripts, including Tibetan, Italian, Latin, and Chinese scripts. In addition to transcription, UniLipi predicts script identity and per-line native character counts, supporting practical manuscript cataloging workflows.

###### Keywords:

Historical OCR Handwritten Text Recognition Multi script OCR

## 1 Introduction

Optical character recognition (OCR) for handwritten Indic manuscripts is a critical enabler for large-scale digitization, preservation, and computational access to Indic documentary heritage, which spans centuries, regions, and institutional contexts. Beyond individual archives, coordinated efforts increasingly seek OCR systems that can operate robustly across diverse collections, scripts, and material conditions. In this context, mission-mode national initiatives such as GyanBharatam [[24](#bib.bib56)] articulate the need for systematic manuscript digitization, and open challenges such as GyanSetu [[17](#bib.bib57)] have explicitly explored how AI can be brought into service to meet these requirements. Despite recent progress in handwritten text recognition, OCR for Indic manuscripts remains fragmented, script-specific, and difficult to deploy at scale.

![Refer to caption](images/fig_01.png)

Figure 1: Diversity of manuscript styles across Indic script regions.
Examples of manuscript lines from multiple historical collections grouped by geographic and script traditions:
North/Central Indian ,
Southern Indian ,
Himalayan/Buddhist ,
Western Indian ,
and
Eastern Indian.
The examples illustrate substantial diversity in writing substrates (palm leaf, paper), layout geometry, stroke thickness, ink characteristics, and orthographic structure across scripts and regions.
This diversity motivates UniLipi model and reference-conditioned synthesis pipeline, which extracts appearance and geometric priors from real manuscripts to generate realistic synthetic training data.

A fundamental challenge is the *ultra low-resource* nature of historical handwritten data. Many Indic scripts are represented by a small number of manuscript collections, often with limited annotations, high intra and inter-writer variability, and substantial variation in manuscript condition [[49](#bib.bib26), [44](#bib.bib55)]. In addition, the scripts and collections pose difficult recognition challenges, including dense ligatures and diacritics, visually similar glyph inventories across scripts, and diverse writing materials and degradation patterns (see Fig. ). As a result, most existing approaches focus on a *single* script or collection at a time, carefully tailoring model architectures, training procedures, and post-processing steps to a specific script [[55](#bib.bib23), [30](#bib.bib38), [5](#bib.bib7), [28](#bib.bib36), [22](#bib.bib60)]. This one-script-at-a-time paradigm imposes significant practical limitations. From a model development perspective, it requires maintaining separate OCR systems for each script, including independent training runs, hyperparameter tuning, and evaluation pipelines. From a deployment and user perspective, it leads to brittle workflows in which OCR capability does not generalize across collections, even when manuscripts share similar linguistic or structural properties. Consequently, large-scale digitization efforts continue to rely on a growing set of script-specific OCR systems, limiting scalability and long-term maintainability.

An important observation is that many Indic manuscripts often encode the *same* underlying language, most prominently Sanskrit [[42](#bib.bib58)]. While scripts differ in visual form, the target language and orthographic structure are often shared. This suggests that learning to recognize handwritten Indic text should not necessarily be framed as a collection of isolated script-specific problems, but rather as a *unified* learning problem with shared representations across scripts.

Inspired by this observation, we introduce UniLipi, a unified multi-script OCR model for handwritten Indic manuscripts. UniLipi is designed to operate directly on realistic manuscript data, handling complex line geometries including strongly curved text, variable line lengths, and interruptions caused by holes, stains, or embedded illustrations. To address the ultra low-resource nature of many historical scripts, we train the model using a combination of limited annotated real data and script-aware synthetic manuscript lines that mimic authentic writing conditions. The model is jointly trained across multiple Indic scripts and manuscript collections, enabling it to learn shared visual representations while remaining sensitive to script-specific characteristics. By leveraging both cross-script similarities and structural diversity, UniLipi generalizes beyond peculiarities of individual scripts, allowing a single OCR system to operate across a broad range of historical manuscripts.

We also show that UniLipi serves as an effective foundational pretrained model beyond historical Indic manuscripts. Specifically, UniLipi enables OCR for contemporary Indic handwriting [[44](#bib.bib55)] and extends to several non-Indic scripts.

Our main contributions are:

* •

  UniLipi, the first unified foundational multi-script OCR model for handwritten Indic scripts, trained jointly across 13 distinct Indic scripts within a single framework.
* •

  A script-aware synthetic manuscript data generation approach that reduces reliance on large volumes of real annotated handwritten data.
* •

  An OCR system that, in addition to transcription, predicts script identity and per-line glyph counts.

## 2 Related Work

Historical OCR/HTR: Modern handwritten text recognition (HTR) has largely shifted to sequence modeling, including CNN-RNN, LSTM, and Transformer-based recognizers [[50](#bib.bib40), [34](#bib.bib3), [15](#bib.bib35)]. While autoregressive encoder–decoder models have gained popularity in recent OCR systems [[51](#bib.bib51), [9](#bib.bib52)], CTC-based formulations remain competitive for long and irregular text lines, particularly in low-resource settings [[16](#bib.bib50)]. Many HTR systems are evaluated on relatively homogeneous corpora or short word-level crops, and rectification modules originally developed for scene text [[57](#bib.bib28), [39](#bib.bib2)] are typically assessed under limited curvature and cleaner conditions. These constraints motivate recognition frameworks that explicitly account for writing background variability and long-line geometry.

Low-resource and Indic manuscript OCR: Prior work has explored transfer learning, synthetic pretraining, and cross-lingual representation sharing to mitigate data scarcity in both printed and handwritten settings [[3](#bib.bib8), [41](#bib.bib24), [2](#bib.bib25), [59](#bib.bib1)]. However, certain historical manuscripts introduce additional domain gaps due to background variability, degradation, and long, contiguous and irregular text lines [[49](#bib.bib26), [62](#bib.bib5)], limiting the effectiveness of models pretrained on modern corpora. Historical Indic manuscripts frequently contain contiguous text with limited spacing, dense ligatures and diacritics, and highly variable line lengths, making segmentation-free full-line recognition substantially more challenging. Recent efforts in Indic and South-east Asian manuscript OCR demonstrate the feasibility of deep models in data-scarce settings [[55](#bib.bib23), [30](#bib.bib38), [8](#bib.bib37), [28](#bib.bib36), [22](#bib.bib60)]. However, script-specific training and output handling remain common practice, requiring separate models for each script. This motivates unified strategies that reduce per-script overhead while remaining robust to manuscript-specific variability.

Synthetic data for manuscript OCR:
Synthetic corpora are widely used to mitigate annotation scarcity in OCR and handwritten text recognition (HTR). A recent survey categorizes handwriting synthesis approaches into reference based line generation and text to handwriting generation models [[14](#bib.bib16)]. Early strategies construct synthetic lines from isolated characters or annotated reference layouts [[56](#bib.bib13)], while deformation-based augmentation methods perturb existing samples using geometric and photometric transformations [[65](#bib.bib14), [29](#bib.bib15)]. More recent generative approaches leverage adversarial , transformer and diffusion models to synthesize [[63](#bib.bib9), [4](#bib.bib17), [47](#bib.bib18), [68](#bib.bib19), [11](#bib.bib20), [36](#bib.bib69)]. But these require training auxiliary networks which demand substantial data and computational resources. In contrast, ultra low-resource historical manuscript settings require controllable and data-efficient synthesis mechanisms that can explicitly incorporate background texture, physical damage, and complex line curvature. We therefore adopt a hybrid, reference conditioned yet training free synthesis pipeline for UniLipi that preserves structural realism while remaining computationally lightweight.

Multi-script and multilingual text recognition: Multilingual text recognition has been explored in both printed and handwritten settings, often combining script identification with language-specific recognition. Early multi script OCR systems relied on dedicated script identification modules, using script prediction as a precursor to language specific recognition pipelines [[18](#bib.bib21)]. Subsequent approaches moved towards proposing shared architectures that jointly perform script identification and multilingual handwriting recognition [[64](#bib.bib12)]. More recent methods use incremental and continual learning strategies for adding languages [[69](#bib.bib10), [37](#bib.bib22), [13](#bib.bib11)]. But these systems primarily use multilingual recognition as routing mechanism with merged vocabularies and language aware decoding. In contrast, the Indic manuscript setting is predominantly multi-script but frequently single-language, with texts such as Sanskrit written across diverse scripts. This distinction motivates unified modeling across scripts within a single decoding space rather than cascaded routing or incremental expansion.

![Refer to caption](images/fig_02.png)

Figure 2: UniLipi architecture overview.
Given a padded line image 1,
a CNN backbone extracts a sequence of image tokens.
A learnable script token and a
count token are appended to image token sequence. The combined token sequence 2 is encoded with a Transformer encoder 3. Finally, the image-token representations are decoded by a CTC-based text head to produce a Roman WX transcription. The latent task token outputs are fed to respective heads for script identification and glyph count prediction 4. The model is trained with a joint objective combining ocr, script, and count losses 5.

## 3 Methodology

Overview: UniLipi is a unified multi-task OCR model which recognizes historical manuscript lines exhibiting complex visual structure, multi-script variability, and highly non-uniform character spacing. Given a manuscript line image $I\in\mathbb{R}^{H\times W\times 3}$, the model jointly predicts three complementary outputs:

* •

  a text sequence, expressed in the unified Roman WX representation [[23](#bib.bib34)]
* •

  a script identity label $s\in\{1,\dots,K\}$
* •

  a glyph count $c\in[0,N\_{\max}]$ corresponding to the number of visually distinct written units in the line.

Roman WX character counts do not reflect visual structure in Indic scripts due to conjunct formation and diacritic attachment. Therefore, we define $c$ as the number of glyphs visually distinct graphical units present in the line. This auxiliary objective encourages length aware and spatially precise representations, improving alignment and text recognition for long manuscript lines (Sec ). All three tasks are learned jointly within a unified architecture, enabling efficient parameter sharing and consistent representation learning across scripts (see Fig ).

Architecture: Our architecture adopts a hybrid CNN-Transformer with task specific heads.
Visual Feature Extraction: Input images are resized to a fixed height $H=68$ and padded to a maximum width $W\_{\max}=3200$, for all line lengths. We employ a ResNet [[25](#bib.bib43)] backbone to extract visual features ( see Fig  1 ). To transform the 2D feature map $X\in\mathbb{R}^{h\times w\times d}$ into a 1D sequence suitable for the Transformer, we perform vertical pooling followed by a learned linear projection
resulting in a sequence of $T$ image tokens $[{e}\_{1},\dots,{e}\_{T}]$. Multi-Task Transformer Encoder:
To enable auxiliary supervision without increasing overhead, we introduce two learnable latent task tokens: ${e}\_{\text{script}}$ and ${e}\_{\text{count}}$. These are concatenated to the image tokens before sending to the Transformer encoder. The input to the transformer is defined as
$[{e}\_{\text{script}},{e}\_{\text{count}},{e}\_{1},\dots,{e}\_{T}]$ 2.
As these tokens participate in the self attention mechanism in the transformer 3 , they aggregate global contextual information from the image tokens. Finally the transformer outputs the following representations $[{h}\_{\text{script}},{h}\_{\text{count}},{h}\_{1},\dots,{h}\_{T}]$. To efficiently process long sequences, we use Windowed Self-Attention , where each token attends only to neighboring tokens within a fixed window of size $w$ reducing the computational complexity [[10](#bib.bib46)]. Here, transformer encoder is of 6 layers and 8 heads.

We configure the encoder with shared output heads for respective tasks 4. Text Head: The OCR text is predicted from $[{h}\_{1},\dots,{h}\_{T}]$ using a linear projection trained with CTC objective [[19](#bib.bib27)]. At inference time, the transcription is obtained via greedy CTC decoding. Script Head: The script identity label is predicted from ${h}\_{\texttt{script}}$ using a $K$-way classifier trained with cross-entropy objective. Count Head: The glyph count is predicted from ${h}\_{\texttt{count}}$ trained as regression task with MAE objective.

### Training Objective.

The model is trained end-to-end using a joint optimization objective defined as

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \mathcal{L}=\mathcal{L}\_{\mathrm{OCR}}+\lambda\_{\mathrm{script}}\mathcal{L}\_{\mathrm{script}}+\lambda\_{\mathrm{count}}\mathcal{L}\_{\mathrm{count}} $$ |  | (1) |

where $\mathcal{L}\_{\mathrm{OCR}}$ is CTC loss for text recognition,
$\mathcal{L}\_{\mathrm{script}}$ is a cross-entropy loss for script identification,
and $\mathcal{L}\_{\mathrm{count}}$ is a mean absolute error (MAE) loss for glyph count.
The coefficients $\lambda\_{\mathrm{script}}$ and $\lambda\_{\mathrm{count}}$ are set empirically and are fixed across all experiments. This joint training strategy encourages the encoder to learn richer representations that jointly capture textual content, script identity, and structural length information, thereby improving transcription accuracy across diverse manuscripts.

## 4 Real Manuscripts Data

Our manuscript collection prioritizes diversity, drawing from public and private collections [[27](#bib.bib66), [43](#bib.bib67), [46](#bib.bib53)] spanning palm-leaf folios, handmade paper, and religious archives. To ensure pan-Indic coverage, we curate data across 13 scripts from five regional traditions: North/Central Indian (Devanagari, Sharada, Modi), Western Indian (Gurmukhi, Jaini), Eastern Indian (Bengali, Odia), Southern Indian (Grantha, Telugu, Malayalam, Kannada), and Himalayan/Buddhist (Newar, Siddham). Together, these scripts span shirorekha and non-shirorekha writing systems, as well as rounded, angular, and cursive glyph forms (see Fig ). Due to ultra-low-resource and rare nature of several scripts, the amount of annotated data varies substantially, ranging from 50 to 600 pages per script. This imbalance arises from the challenge of sourcing reliable annotations.

For the manuscript pages, we run a line segmenter [[1](#bib.bib6)] to extract line images. For unified training, we convert all text to a unified Roman WX representation using a deterministic, lossless mapping [[12](#bib.bib30)]. This ensures that every orthographic unit in the original script is preserved without ambiguity while enabling a single shared vocabulary across scripts. The resulting WX sequence serves as the sole transcription target for UniLipi supervision, allowing the model to perform script-agnostic recognition while retaining full reversibility back to the original script.
We also record the script name and number of letter conjuncts present in each line (glyph count) as auxiliary output targets during training.

![Refer to caption](images/fig_03.png)

Figure 3: Reference-conditioned synthetic line generation pipeline.
1
A text line is sampled in the unified Roman WX representation and transliterated into the target script to define the visual content.
2
Using a reference manuscript line R, we extract the writing mask, estimate font size, font color , and render glyphs sequentially within valid regions using script specific fonts, while glyphs exceeding are truncated.
3
The rendered text is composited onto the clean background to preserve realistic manuscript characteristics.
4
The final synthetic line is produced along with its Roman WX transcription target, script identity label, and glyph count supervision.

## 5 Synthetic Manuscripts Data

The availability of real annotated manuscript lines across all 13 scripts is extremely limited. To enable large-scale training while preserving manuscript realism, we develop a pipeline that generates synthetic line images by utilizing a reference manuscript line image for appearance and geometric priors.

Text corpus: We first construct a large text corpus from publicly available ancient Indian textual sources spanning diverse scripts and linguistic traditions [[20](#bib.bib31), [26](#bib.bib32), [38](#bib.bib33), [54](#bib.bib42)]. All text is converted into the unified Roman WX representation. During synthetic data generation, we sample a text line from this corpus. This line is transliterated to reference manuscript’s script for rendering ($T\_{\text{scr}}$ - see Fig.  1).

Text mask and background preparation: Our synthesis process begins by sampling a reference manuscript line image R belonging to a script $s$. We apply a text segmentation model [[66](#bib.bib45)] on the line image to identify text regions and obtain a mask $\mathbf{M}$ representing valid writing locations. The original text is then removed using text guided diffusion-based inpainting [[52](#bib.bib44)], producing a clean background image B that preserves background texture and aging patterns of the manuscript.

Mask-guided text placement: The writing mask $\mathbf{M}$ is decomposed into writing blobs, each representing a valid text placement region. The transliterated script text $T\_{\text{scr}}$ is segmented into glyphs and allocated across blobs based on their spatial capacity. Text is rendered glyph-by-glyph on the valid blobs on a white image with the same dimensions of the reference image using the estimated ink color $C\_{\mathrm{ink}}$. Placement is strictly constrained by the mask, ensuring that the ink appears only within valid writing regions (see Fig.  2). This process naturally determines the number of visible glyphs. Although an initial string of length up to $N\_{\max}$ is sampled, glyphs that exceed spatial length are truncated during placement. The final number of rendered glyphs gives us the glyph count.

Font color and size estimation: The font size is automatically determined from blob height, ensuring consistency with the manuscript’s original scale. We estimate the ink color distribution directly from the reference image. Foreground stroke pixels are isolated, and channel-wise median RGB values ($C\_{\mathrm{ink}}$) are computed. This provides a robust estimate of the ink color, accounting for fading, absorption, and scanning conditions. We render using only the fonts which mimic the ancient style of writing for that reference script.

Final training sample: The text line (see Fig.  3) is composited with background image to obtain the final rendered synthetic image. To further reduce the distribution gap between synthetic and real manuscripts, we apply manuscript specific augmentations [[6](#bib.bib47), [48](#bib.bib48)]. In summary, each synthesized line image $\mathbf{I}$ (Fig.  4) is paired with (i) Text target in WX representation (truncated) (ii) Script identity label $s\in\{1,\dots,K\}$ (iii) Glyph count $c$.
By deriving all appearance, geometric, and structural priors from real manuscript references, the resulting synthetic corpus closely matches real manuscripts while enabling scalable training.

## 6 Experimental Setup

Data: Using the rendering pipeline described in Sec. , we generate approximately 2.5M synthetic line images per script, resulting in a total of 32.5M synthetic samples across all 13 scripts. A held-out synthetic validation set is used for early stopping during pretraining. Across the 13 scripts, the number of available real manuscript line image samples typically varies from $500$ to $3000$. We fine-tune on the training split (90%) and evaluate on the test split (10%) of real manuscript data. The splits are done at page level rather than line level to minimize overfitting.

Training and evaluation setup: All baselines including UniLipi are trained using a two-stage procedure. Models are first trained on the synthetic corpus. Early stopping is applied using a held-out synthetic validation split. This pretrained model is then jointly finetuned on the combined real training sets across all scripts, enabling adaptation to real manuscripts. We use the Adam optimizer [[33](#bib.bib49)] with an initial learning rate of $2\times 10^{-4}$, learning rate of $10^{-5}$, weight decay of $0.01$ and dropout rate of $0.1$. $\lambda\_{\mathrm{count}}$ , $\lambda\_{\mathrm{script}}$ are set to 0.4 empirically. Training is performed using bf16 mixed precision on 4$\times$ NVIDIA H100 GPUs. UniLipi takes 0.3 seconds for decoding on each line. To assess cross-domain generalization, we additionally evaluate UniLipi on publicly available text recognition benchmarks.

Evaluation Metrics: We report Character Error Rate (CER) as the primary ocr evaluation metric. CER is computed after converting model predictions from Roman WX representation back to native Unicode script. Since manuscript lines typically lack word boundaries, CER serves as the primary metric. Word Error Rate (WER) is additionally reported on benchmarks where word segmentation is available. Both CER and WER are shown on the scale of 0 - 100. We evaluate script classification using macro-averaged F1 score across all script classes, ensuring equal weighting across scripts regardless of dataset size. We evaluate glyph count prediction using mean absolute error (MAE) between predicted and ground-truth glyph counts. All reported overall scores are weighted average based on dataset size.

Baselines: We compare UniLipi against representative handwritten text recognition (HTR) systems including LSTM based models  [[58](#bib.bib54), [31](#bib.bib29), [50](#bib.bib40)], and
Transformer based models [[32](#bib.bib39), [61](#bib.bib59), [34](#bib.bib3), [35](#bib.bib4)]. All baselines are trained using their official implementations and following same conditions as UniLipi.

Table 1: Script-wise performance of UniLipi on 13 scripts, grouped by geographic region.
We report CER (%) for OCR transcription, Mono CER (%) for a script-specific model trained only on that script (monolingual setting), and Count-MAE for glyph count prediction.

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
| Region | Script | CER (%) | Mono CER (%) | Count-MAE |
| North and Central India | Devanagari | 8.4 | 12.3 | 1.2 |
| Sharada | 5.2 | 6.9 | 0.7 |
| Modi | 18.6 | 17.4 | 2.3 |
| Western India | Gurmukhi | 5.5 | 6.5 | 1.2 |
| Jaini | 6.1 | 7.9 | 1.4 |
| Eastern India | Bengali | 18.3 | 17.1 | 2.2 |
| Odia | 16.3 | 15.1 | 1.8 |
| Southern India | Grantha | 12.4 | 12.6 | 1.7 |
| Telugu | 12.3 | 12.9 | 1.6 |
| Malayalam | 5.7 | 7.4 | 0.7 |
| Kannada | 5.5 | 6.9 | 1.1 |
| Himalayan | Newar | 5.1 | 7.1 | 0.6 |
| Siddham | 18.1 | 17.4 | 2.1 |
| Overall | All | 6.9 | 8.6 | 1.1 |

Table 2: Baseline comparison on UniLipi-13.
We evaluate UniLipi (ours) against OCR baselines using overall CER (%).
To summarize script robustness, we additionally report the lowest CER (Script-L/CER-L) and highest CER (Script-H/CER-H) scripts.

|  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- |
| Model | Params (M) | CER | Script-L | CER-L | Script-H | CER-H |
| Kraken [[31](#bib.bib29)] | 4.1 | 28.5 | Sharada | 15.2 | Bengali | 42.8 |
| PyLaia [[50](#bib.bib40)] | 5.3 | 24.3 | Newar | 13.4 | Modi | 38.7 |
| VLT [[32](#bib.bib39)] | 7.0 | 19.6 | Malayalam | 10.8 | Bengali | 31.5 |
| Tesseract [[58](#bib.bib54)] | 8.0 | 32.4 | Malayalam | 18.6 | Modi | 47.3 |
| HTR VT [[35](#bib.bib4)] | 53.5 | 14.8 | Newar | 7.9 | Modi | 26.4 |
| HTR-ConvText [[61](#bib.bib59)] | 65.9 | 12.9 | Sharada | 6.8 | Siddham | 23.7 |
| TrOCR [[34](#bib.bib3)] | 385.0 | 14.7 | Newar | 9.9 | Bengali | 23.8 |
| UniLipi (Ours) | 85 | 6.9 | Newar | 5.1 | Modi | 18.6 |

Table 3: 
Transfer evaluation of UniLipi-13.
(a) OCR across diverse writing systems; we report CER (%) and WER (%) after fine-tuning on each target benchmark.
(b) UniLipi-10 is pretrained on 10 scripts (excluding Sharada, Jaini, and Grantha) and later fine-tuned on these unseen manuscript scripts, whereas UniLipi-13 is pretrained on all 13 scripts.

|  |  |  |  |
| --- | --- | --- | --- |
| Benchmark | Language | CER | WER |
| Chi-Bench [[67](#bib.bib61)] | Chinese | 0.4 | 2.1 |
| Tibetan Collections [[45](#bib.bib65)] | Tibetan | 1.3 | 2.9 |
| IAM [[40](#bib.bib62)] | English | 6.9 | 24.5 |
| RIMES [[21](#bib.bib63)] | French | 7.2 | 28.1 |
| LAM [[7](#bib.bib64)] | Italian | 8.1 | 27.1 |
| READ [[60](#bib.bib68)] | German | 8.6 | 26.4 |
| PhD-Indic [[44](#bib.bib55)] | Modern Indic | 9.5 | 33.2 |
| Muharaf [[53](#bib.bib41)] | Arabic | 10.5 | 35.1 |
| SleukRith [[62](#bib.bib5)] | Khmer | 15.3 | 44.1 |

(a) Out-of-domain evaluation (only finetuning)

|  |  |  |  |
| --- | --- | --- | --- |
| Init. | Sharada | Jaini | Grantha |
| UniLipi-10 | 5.5 | 6.1 | 12.6 |
| UniLipi-13 | 5.2 | 6.1 | 12.4 |

(b) Unseen scripts in pretraining

![Refer to caption](images/fig_04.jpg)

Figure 4: Qualitative results of UniLipi on script for each region,
red means deletion,
blue means substitution or addition.

Table 4: 
Ablation study of UniLipi.
Scores of final configuration is shown in the last row.
Each ablation modifies a single component while keeping all others identical.

|  |  |  |  |
| --- | --- | --- | --- |
| Modified Component | Default | CER | Count-MAE |
| IAST as vocab | Roman WX | 11.0 | 1.7 |
| Dedicated vocab per script | Roman WX | 14.1 | 1.9 |
| No script token | Auxiliary tokens | 7.1 | 1.3 |
| No count token | Auxiliary tokens | 9.3 | - |
| No script and count token | Auxiliary tokens | 9.7 | - |
| Encoder with 4 Layers | 6 Layers | 9.3 | 1.5 |
| Encoder with 8 Layers | 6 Layers | 8.1 | 1.3 |
| $\mathcal{L\_{OCR}}$ as Cross-Entropy | CTC loss | 8.3 | 1.4 |
| UniLipi (Final) | Default design | 6.9 | 1.1 |

## 7 Results

Per-script performance:
Table  breaks down OCR and glyph count accuracy by script and region.
UniLipi performs consistently across geographically and structurally diverse scripts: it attains low CER on Newar (5.1), Sharada (5.2), Kannada (5.5), Gurmukhi (5.5) and Malayalam (5.7), while remaining competitive on more visually complex scripts such as Grantha (12.4) and Telugu (12.3).
Performance drops are concentrated in complex scripts with dense ligatures and lower training line counts (Modi: 18.6; Siddham: 18.1). Qualitative results can be viewed in Fig. . For most scripts, performance in our default (jointly trained) setting is better than training dedicated per-script models (c.f. CER, Mono CER in Table ), demonstrating the benefit of our unified design.

Comparison with baselines:
Table  reports the overall performance of UniLipi against classical OCR engines and recent HTR models on our 13 scripts.
UniLipi achieves 6.9% CER, significantly outperforming LSTM based models - Tesseract (32.4%) and Kraken (28.5%), and Transformer based models including VLT (19.6%), HTR-VT (14.8%), HTR-ConvText (12.9%), and TrOCR (14.7%).

Count-MAE for Glyph count prediction:
In addition to transcription, UniLipi predicts per line glyph count with an overall 1.1 Count-MAE.
Count errors track script difficulty: scripts with cleaner segmentation structure (e.g., Newar: 0.6, Sharada: 0.7) yield lower Count-MAE, while ligature-dense scripts exhibit higher error (e.g., Modi: 2.3). The heatmap visualization of attention structure induced from the count token in UniLipi illustrates its utility in providing glyph-level information (see Fig. ). The count can also act as a lightweight quality control cue for evaluation, flagging unusual length predictions for analysis.

F1 score for script classification:
Script recognition is highly accurate in our experiments (macro-F1 close to 0.99), showing UniLipi consistently identifies the script. This gives us reliable script metadata.

Transferability:
Table  evaluates how well UniLipi serves as a pretrained initializer beyond the 13 in-domain scripts.
First, fine tuning on out of domain benchmarks yields strong transfer: UniLipi attains 6.9 , 7.2 , 8.1 CER on IAM, RIMES, LAM , 1.3 on Tibetan, 0.4 on Chinese, and 9.5 on the contemporary Indian handwriting dataset PhD-Indic [[44](#bib.bib55)], suggesting that the synthetic pretraining learns reusable stroke , sequence level representations rather than script-specific templates.
Second, the unseen-script experiment (Table b) shows that even a smaller UniLipi-10 initialization performs competitively, indicating that our manuscript-realistic synthetic corpus provides a strong starting point that can be adapted with limited real data.
Increasing script diversity further improves this initialization and consistently lowers CER when fine tuning on new scripts (e.g., Sharada: 5.5$\rightarrow$5.2; Grantha: 12.6$\rightarrow$12.4).

UniLipi achieves low average CER (6.9% - Tab. ) while improving worst case robustness on low-resource scripts. In addition, it provides reliable auxiliary structural supervision through per line glyph counting (1.1 Count-MAE) and transfers effectively to non Indic writing systems. Overall, these results indicate that unified multi-script modeling is a scalable alternative to maintaining separate, script-specific OCR pipelines.

![Refer to caption](images/fig_05.jpeg)

Figure 5: Count token embedding heat map

## 8 Ablation Study

We conduct a systematic ablation study to quantify the contribution of each architectural and design component in UniLipi. Unless otherwise specified, all variants are trained under identical settings.

Output Representation: We compare three output representations: Roman WX (default), IAST, and script-specific vocabularies. Using IAST results in 11.0 CER and 1.7 Count-MAE, while script-specific vocabularies degrade performance further to 14.1 CER and 1.9 Count-MAE due to limited cross-script information sharing. In contrast, Roman WX as achieves the best performance (6.9 CER, 1.1 Count-MAE), highlighting the benefit of a shared vocabulary.

Auxiliary Tokens: UniLipi incorporates script identity and glyph-count tokens as auxiliary supervision to support training. Removing these signals increases CER to 9.7. The script token encourages the encoder to learn script aware representations, while the count token provides a global notion of text length that helps regulate errors. Together, these signals improve robustness on visually diverse historical manuscripts and also serve as useful indicators during annotation and validation.

Encoder Depth: We vary the Transformer encoder depth to study modeling capacity. A 4-layer encoder results in 9.3 CER and 1.5 Count-MAE, while increasing depth to 8 layers improves performance to 8.1 CER and 1.3 Count-MAE. However, our chosen configuration (6 layers) achieves the best balance with 6.9 CER and 1.1 Count-MAE.

Text recognition loss ($\mathcal{L\_{OCR}}$): Finally, we compare CTC loss (default) with cross-entropy (CE) loss. Replacing CTC with CE increases CER to 8.3 and Count-MAE to 1.6. Unlike CE, CTC does not require strict token-to-position alignment and naturally handles variable-length outputs.

## 9 Conclusion

We presented UniLipi, the first unified multi-script OCR framework for Indic scripts. By combining manuscript-realistic synthetic pretraining, a unified Roman WX decoding target, and multitask supervision for script label and character count, the proposed model reduces the need for script-specific OCR pipelines.
Extensive experiments show competitive per-script accuracy across 13 scripts, improved robustness for diverse manuscript lines, and promising cross-domain transfer beyond Indic scripts.

## References

* [1]
  V. Agrawal, N. Vadlamudi, M. Waseem, A. Joseph, S. Chitluri, and R. K. Sarvadevabhatla (2024)
  LineTR: unified text line segmentation for challenging palm leaf manuscripts.
  In Proceedings of the International Conference on Pattern Recognition (ICPR),
  Lecture Notes in Computer Science, pp. 217–233.
  Cited by: [§4](#S4.p2.1 "4 Real Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [2]
  S. Ahmed et al. (2019)
  Arabic historical document recognition using deep learning.
  In ICDAR,
  Cited by: [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [3]
  Y. Baek D. Baskar et al. (2021)
  What is wrong with scene text recognition model comparisons? dataset and model analysis.
  International Journal of Computer Vision.
  Cited by: [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [4]
  A. K. Bhunia, S. Khan, H. Cholakkal, R. M. Anwer, F. S. Khan, and M. Shah (2021)
  Handwriting transformers.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV),
  pp. 1086–1094.
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [5]
  R. Buoy, M. Iwamura, S. Srun, and K. Kise (2023)
  Toward a low-resource non-latin-complete baseline: an exploration of khmer optical character recognition.
  IEEE Access.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [6]
  A. Buslaev, V. I. Iglovikov, E. Khvedchenya, A. Parinov, M. Druzhinin, and A. A. Kalinin (2020)
  Albumentations: fast and flexible image augmentations.
  Information 11 (2).
  External Links: ISSN 2078-2489,
  [Document](https://dx.doi.org/10.3390/info11020125)
  Cited by: [§5](#S5.p6.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [7]
  S. Cascianelli, V. Pippi, M. Martin, M. Cornia, L. Baraldi, K. Christopher, and R. Cucchiara (2022)
  The lam dataset: a novel benchmark for line-level handwritten text recognition.
  In International Conference on Pattern Recognition,
  Cited by: [3(a)](#S6.T3.st1.3.6.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [8]
  S. Chandure and V. Inamdar (2021)
  Offline handwritten modi character recognition using googlenet and alexnet.
  ICCMS ’21, New York, NY, USA, pp. 76–80.
  External Links: ISBN 9781450389792,
  [Document](https://dx.doi.org/10.1145/3474963.3474974)
  Cited by: [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [9]
  E. Y. Chew, A. W. Kong, and J. Lim (2026)
  A unified model for paragraph and line-level handwritten text recognition.
  In Document Analysis and Recognition – ICDAR 2025, X. Yin, D. Karatzas, and D. Lopresti (Eds.),
  Cham, pp. 184–200.
  External Links: ISBN 978-3-032-04617-8
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [10]
  R. Child, S. Gray, A. Radford, and I. Sutskever (2019)
  Generating long sequences with sparse transformers.
  External Links: 1904.10509,
  [Link](https://arxiv.org/abs/1904.10509)
  Cited by: [§3](#S3.p4.1 "3 Methodology ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [11]
  G. Dai, Y. Zhang, Y. Qin, Q. Guo, S. Huang, and S. Yan (2025)
  Beyond isolated words: diffusion brush for handwritten text-line generation.
  In IEEE/CVF International Conference on Computer Vision (ICCV),
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [12]
  A. developers (2025)
  Aksharamukha python package.
  Note: <https://pypi.org/project/aksharamukha/>Accessed 2025-08-11
  Cited by: [§4](#S4.p2.1 "4 Real Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [13]
  M. Dhiaf, M. A. Souibgui, Y. Kessentini, A. Fornés, and A. C. Rouhou (2025)
  UCL-mhtr: a unified continual learning system for multilingual handwritten text recognition.
  Expert Systems with Applications 294, pp. 128741.
  Cited by: [§2](#S2.p4.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [14]
  M. Diaz, A. Mendoza-García, M. A. Ferrer, and R. Sabourin (2025)
  A survey of handwriting synthesis from 2019 to 2024: a comprehensive review.
  Pattern Recognition 162, pp. 111357.
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [15]
  A. Dwivedi, R. Saluja, and R. K. Sarvadevabhatla (2020)
  An ocr for classical indic documents containing arbitrarily long words.
  In CVPR Workshops,
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [16]
  C. Garrido-Munoz and J. Calvo-Zaragoza (2025)
  On the generalization of handwritten text recognition models.
  In Proceedings of the Computer Vision and Pattern Recognition Conference,
  pp. 15275–15286.
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [17]
  GBM-MoC
  GyanSetu (gbm-moc).
  Note: <https://www.gbm-moc.in/gyansetu>
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [18]
  D. Genzel, A. C. Popat, R. Teunen, and Y. Fujii (2013)
  HMM-based script identification for ocr.
  In Proceedings of the 4th International Workshop on Multilingual OCR (MOCR),
  Cited by: [§2](#S2.p4.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [19]
  A. Graves, S. Fernández, F. J. Gomez, and J. Schmidhuber (2006)
  Connectionist temporal classification: labelling unsegmented sequence data with recurrent neural networks.
  ICML.
  Cited by: [§3](#S3.p5.1 "3 Methodology ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [20]
   (2020)
  GRETIL: göttingen register of electronic texts in indian languages.
  Note: <https://gretil.sub.uni-goettingen.de/>Accessed 2025-08-11
  Cited by: [§5](#S5.p2.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [21]
  E. Grosicki and H. El-Abed (2011)
  ICDAR 2011 - french handwriting recognition competition.
  In 2011 International Conference on Document Analysis and Recognition,
  Vol. , pp. 1459–1463.
  External Links: [Document](https://dx.doi.org/10.1109/ICDAR.2011.290)
  Cited by: [3(a)](#S6.T3.st1.3.5.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [22]
  S. M. Gunda, T. Ghosh, S. S. Sandral, and R. K. Sarvadevabhatla (2026)
  CURIO: curvature-aligned and efficient ocr for low-resource historical manuscripts.
  In Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision (WACV),
  pp. 2011–2021.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [23]
  R. Gupta, P. Goyal, and S. Diwakar (2010)
  Transliteration among indian languages using wx notation.
  In Conference on Natural Language Processing,
  Cited by: [1st item](#S3.I1.i1.p1.1 "In 3 Methodology ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [24]
  Gyan Bharatam
  Gyan bharatam (website).
  Note: <https://gyanbharatam.com/>
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [25]
  K. He, X. Zhang, S. Ren, and J. Sun (2016)
  Deep residual learning for image recognition.
  In CVPR,
  Cited by: [§3](#S3.p4.1 "3 Methodology ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [26]
  O. Hellwig (2015)
  Digital corpus of sanskrit (dcs).
  Note: <http://kjc-fs-cluster.kjc.uni-heidelberg.de/dcs/index.php>Accessed 2025-08-11
  Cited by: [§5](#S5.p2.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [27]
  Indic manuscript collections.
  Note: <https://archive.org/search?query=subject%3A%22Indic-Manuscripts%22>
  Cited by: [§4](#S4.p1.1 "4 Real Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [28]
  A. Jindal and R. Ghosh (2023)
  An optimized cnn system to recognize handwritten characters in ancient documents in grantha script.
  International Journal of Information Technology 15, pp. 1975–1983.
  External Links: [Document](https://dx.doi.org/10.1007/s41870-023-01247-1)
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [29]
  L. Kang, M. Rusiñol, A. Fornés, P. Riba, and M. Villegas (2020)
  Unsupervised writer adaptation for synthetic-to-real handwritten word recognition.
  In IEEE/CVF Winter Conference on Applications of Computer Vision (WACV),
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [30]
  H. Kausadikar, T. Kale, O. Susladkar, and S. Mittal (2025)
  Historic scripts to modern vision: a novel dataset and a vlm framework for transliteration of modi script to devanagari.
  arXiv preprint.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [31]
  B. Kiessling (2023)
  Kraken ocr.
  Note: <https://github.com/mittagessen/kraken>Accessed: 2025-08-12
  Cited by: [Table 2](#S6.T2.14.2.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [32]
  A. L. &. B. C. Killian Barrere (2024)
  Training transformer architectures on few annotated data: an application to historical handwritten text recognition.
  International Journal on Document Analysis and Recognition.
  Cited by: [Table 2](#S6.T2.14.4.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [33]
  D. P. Kingma (2014)
  Adam: a method for stochastic optimization.
  arXiv preprint arXiv:1412.6980.
  Cited by: [§6](#S6.p2.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [34]
  M. Li, T. Lv, J. Chen, L. Cui, Y. Lu, D. Florencio, C. Zhang, Z. Li, and F. Wei (2023)
  TrOCR: transformer-based optical character recognition with pre-trained models.
  In Proceedings of the AAAI Conference on Artificial Intelligence,
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [Table 2](#S6.T2.14.8.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [35]
  Y. Li, D. Chen, T. Tang, and X. Shen (2025)
  HTR-vt: handwritten text recognition with vision transformer.
  Pattern Recognition.
  Note: Vision Transformer adaptation for data-efficient handwritten text OCR
  Cited by: [Table 2](#S6.T2.14.6.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [36]
  Y. Lin and Y. Chiang (2024)
  Hyper-local deformable transformers for text spotting on historical maps.
  In Proceedings of the 30th ACM SIGKDD Conference on Knowledge Discovery and Data Mining,
  KDD ’24, pp. 5387–5397.
  External Links: ISBN 9798400704901,
  [Document](https://dx.doi.org/10.1145/3637528.3671589)
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [37]
  X. Liu, M. Liu, Z. Chen, X. Luo, and X. Xu (2024)
  Hierarchical multi-label learning for incremental multilingual text recognition.
  In Proceedings of the 32nd ACM International Conference on Multimedia (ACM MM),
  pp. 8750–8758.
  Cited by: [§2](#S2.p4.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [38]
  L. Lugli and L. Quiñones (2025)
  Mangalam corpus of buddhist sanskrit literature.
  Note: <https://doi.org/10.5281/zenodo.15739330>Zenodo dataset, CC-BY 4.0
  Cited by: [§5](#S5.p2.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [39]
  C. Luo, L. Jin, and Z. Sun (2019)
  MORAN: a multi-object rectified attention network for scene text recognition.
  Pattern Recognition 90, pp. 109–118.
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [40]
  U. Marti and H. Bunke (1999)
  A full english sentence database for off-line handwriting recognition.
  In Proceedings of the Fifth International Conference on Document Analysis and Recognition. ICDAR’99 (Cat. No. PR00318),
  pp. 705–708.
  Cited by: [3(a)](#S6.T3.st1.3.4.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [41]
  J. Masci et al. (2019)
  Scaling ocr to billions of pages.
  arXiv:1906.10805.
  Cited by: [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [42]
  National Mission for Manuscripts, Government of India
  Scripts and languages.
  Note: <https://www.namami.gov.in/scripts-and-languages>
  Cited by: [§1](#S1.p3.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [43]
  National mission for manuscripts.
  Note: <https://www.namami.gov.in/>Accessed 2026-02-26
  Cited by: [§4](#S4.p1.1 "4 Real Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [44]
  S. M. Obaidullah, C. Halder, K. C. Santosh, N. Das, and K. Roy (2017)
  PHDIndic11: page-level handwritten document image dataset of 11 official Indic scripts for script identification.
  Multimedia Tools and Applications 77 (2), pp. 1643–1678.
  External Links: ISSN 1573-7721
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§1](#S1.p5.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [3(a)](#S6.T3.st1.3.8.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§7](#S7.p5.1 "7 Results ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [45]
  OpenPecha (2025)
  OCR-tibetan\_line\_to\_text\_benchmark.
   Hugging Face.
  External Links: [Link](https://huggingface.co/datasets/openpecha/OCR-Tibetan_line_to_text_benchmark)
  Cited by: [3(a)](#S6.T3.st1.3.3.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [46]
  A. O’Neill (2022)
  Ground Truth Model for Pracalit for Sanskrit and Newar MSS 16th to 19th C..
   heiDATA.
  External Links: [Document](https://dx.doi.org/10.11588/DATA/WI9184)
  Cited by: [§4](#S4.p1.1 "4 Real Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [47]
  V. Pippi, F. Quattrini, S. Cascianelli, A. Tonioni, and R. Cucchiara (2025)
  Zero-shot styled text image generation, but make it autoregressive.
  In IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
  pp. 7910–7919.
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [48]
  Augraphy: an augmentation pipeline for rendering synthetic paper printing
  External Links: [Link](https://github.com/sparkfish/augraphy)
  Cited by: [§5](#S5.p6.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [49]
  A. Prusty, S. Aitha, A. Trivedi, and R. K. Sarvadevabhatla (2019)
  Indiscapes: instance segmentation networks for layout parsing of historical indic manuscripts.
  In 2019 International Conference on Document Analysis and Recognition (ICDAR),
  pp. 999–1006.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [50]
  J. Puigcerver (2017)
  Are multidimensional recurrent layers really necessary for handwritten text recognition?.
  In 14th IAPR International Conference on Document Analysis and Recognition (ICDAR),
  Vol. 01, pp. 67–72.
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [Table 2](#S6.T2.14.3.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [51]
  S. Rangasrinivasan, S. S. M. S., S. Setlur, B. Jayaraman, and V. Govindaraju (2026)
  From scribbles to text: a novel transformer-based recognition model for child handwriting.
  In Document Analysis and Recognition – ICDAR 2025, X. Yin, D. Karatzas, and D. Lopresti (Eds.),
  Cham, pp. 115–131.
  External Links: ISBN 978-3-032-04614-7
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [52]
  R. Rombach, A. Blattmann, D. Lorenz, P. Esser, and B. Ommer (2022)
  High-resolution image synthesis with latent diffusion models.
  In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR),
  pp. 10684–10695.
  Cited by: [§5](#S5.p3.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [53]
  M. Saeed, A. Chan, A. Mijar, J. Moukarzel, G. Habchi, C. Younes, A. Elias, C. Wong, and A. Khater (2024)
  Muharaf: manuscripts of handwritten arabic dataset for cursive text recognition.
  In The Thirty-eight Conference on Neural Information Processing Systems Datasets and Benchmarks Track,
  Cited by: [3(a)](#S6.T3.st1.3.9.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [54]
  Sanskrit Documents
  Sanskrit documents.
  Note: <https://sanskritdocuments.org/>
  Cited by: [§5](#S5.p2.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [55]
  V. Sharma, R. Verma, and R. Saluja (2025)
  AnciDev: a dataset for high-accuracy handwritten text recognition of Ancient Devanagari manuscripts.
  In Proceedings of the 1st Workshop on Benchmarks, Harmonization, Annotation, and Standardization for Human-Centric AI in Indian Languages (BHASHA 2025),
  pp. 91–101.
  Cited by: [§1](#S1.p2.1 "1 Introduction ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [56]
  X. Shen and R. Messina (2016)
  A method of synthesizing handwritten chinese images for data augmentation.
  In 15th International Conference on Frontiers in Handwriting Recognition (ICFHR),
  pp. 114–119.
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [57]
  B. Shi, M. Yang, X. Wang, P. Lyu, C. Yao, and X. Bai (2018)
  ASTER: an attentional scene text recognizer with flexible rectification.
  In IEEE Transactions on Pattern Analysis and Machine Intelligence,
  Vol. 41, pp. 2035–2048.
  Cited by: [§2](#S2.p1.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [58]
  R. Smith (2007)
  An overview of the tesseract ocr engine.
  In Ninth International Conference on Document Analysis and Recognition (ICDAR 2007),
  Vol. 2, pp. 629–633.
  External Links: [Document](https://dx.doi.org/10.1109/ICDAR.2007.4376991)
  Cited by: [Table 2](#S6.T2.14.5.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [59]
  M. A. Souibgui, A. Fornés, Y. Kessentini, and B. Megyesi (2022)
  Few shots are all you need: a progressive few shot learning approach for low resource handwritten text recognition.
  Pattern Recognition Letters 160, pp. 43–49.
  Cited by: [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [60]
  A.H. Toselli, V. Romero, M. Villegas, E. Vidal, and J.A. Sánchez (2018)
  HTR dataset icfhr 2016.
   Zenodo.
  External Links: [Document](https://dx.doi.org/10.5281/zenodo.1297399)
  Cited by: [3(a)](#S6.T3.st1.3.7.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [61]
  P. T. T. Truc, D. H. Nam, H. T. D. Khoa, and V. N. L. Duy (2025)
  HTR-convtext: leveraging convolution and textual information for handwritten text recognition.
  arXiv preprint arXiv:2512.05021.
  Cited by: [Table 2](#S6.T2.14.7.1.1 "In 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [§6](#S6.p4.1 "6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [62]
  D. Valy, M. Verleysen, S. Chhun, and J. Burie (2018)
  A new khmer palm leaf manuscript dataset for document analysis and recognition: sleukrith set.
  In International Workshop on Historical Document Imaging and Processing (HIP),
  Cited by: [§2](#S2.p2.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts"),
  [3(a)](#S6.T3.st1.3.10.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [63]
  L. Vögtlin, M. Drazyk, V. Pondenkandath, M. Alberti, and R. Ingold (2021)
  Generating synthetic handwritten historical documents with ocr constrained gans.
  In Document Analysis and Recognition – ICDAR 2021,
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [64]
  e. al. Wang (2020)
  MuLTReNets: multilingual text recognition networks for simultaneous script identification and handwriting recognition.
  In ICPR,
  Cited by: [§2](#S2.p4.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [65]
  C. Wigington, B. Stewart, B. Davis, W. Barrett, B. Price, and S. Cohen (2017)
  Data augmentation for recognition of handwritten words and lines using a cnn-lstm network.
  In 14th IAPR International Conference on Document Analysis and Recognition (ICDAR),
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [66]
  M. Ye et al. (2024)
  Hi-SAM: marrying segment anything model for hierarchical text segmentation.
  TPAMI.
  Cited by: [§5](#S5.p3.1 "5 Synthetic Manuscripts Data ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [67]
  H. Yu, J. Chen, B. Li, J. Ma, M. Guan, X. Xu, X. Wang, S. Qu, and X. Xue (2021)
  Benchmarking chinese text recognition: datasets, baselines, and an empirical study.
  arXiv preprint arXiv:2112.15093.
  Cited by: [3(a)](#S6.T3.st1.3.2.1 "In Table 3 ‣ 6 Experimental Setup ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [68]
  C. Zaccagnino, F. Quattrini, V. Pippi, S. Cascianelli, A. Tonioni, and R. Cucchiara (2026)
  Autoregressive styled text image generation, but make it reliable.
  In Winter Conference on Applications of Computer Vision (WACV),
  Cited by: [§2](#S2.p3.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").
* [69]
  T. Zheng, Z. Chen, B. Huang, W. Zhang, and Y. Jiang (2023)
  Multiplexed routing network for incremental multilingual text recognition.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV),
  pp. 18644–18653.
  Cited by: [§2](#S2.p4.1 "2 Related Work ‣ UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts").

---

## Full Official PDF Text & Additional Figures (Extracted via PyMuPDF)

### Page 1

UniLipi: A Unified Multi-Script OCR for
Historical Indic Manuscripts
Tathagata Ghosh[0009−0009−6183−7393], Sai Madhusudan
Gunda[0009−0003−7226−3635],
Simran Singh Sandral[0009−0003−6256−9286], Ravi Kiran
Sarvadevabhatla[0000−0003−4134−1154]
tathagata.ghosh@research.iiit.ac.in, sai.gunda@research.iiit.ac.in,
ssandral@gitam.in,
ravi.kiran@iiit.ac.in
International Institute of Information Technology Hyderabad, INDIA
https://ihdia.iiit.ac.in/unilipi/
Abstract. Optical character recognition (OCR) for handwritten Indic
manuscripts is essential for large-scale digitization and computational
access to manuscript heritage. However, existing approaches are typi-
cally developed for one script at a time and require substantial script-
specific customization. This limits scalability and practical deployment
across diverse collections. We present UniLipi, a unified multi-script OCR
model for handwritten Indic manuscripts trained jointly across 13 In-
dic scripts within a single framework. UniLipi directly handles realis-
tic manuscript conditions, including extreme variation in line geometry,
large variation in line length, and partial interruptions caused by non-
textual manuscript entities such as holes, stains, or pictorial illustrations.
To operate effectively under ultra low-resource conditions, the model
leverages script-aware synthetic manuscript data generation, substan-
tially reducing reliance on large volumes of real annotated data. Beyond
historical manuscripts, we show that UniLipi serves as an effective foun-
dational pretrained model. Specifically, its learned representations enable
good OCR performance for contemporary Indic handwriting and extend
to several non-Indic scripts, including Tibetan, Italian, Latin, and Chi-
nese scripts. In addition to transcription, UniLipi predicts script identity
and per-line native character counts, supporting practical manuscript
cataloging workflows.
Keywords: Historical OCR · Handwritten Text Recognition · Multi
script OCR
1
Introduction
Optical character recognition (OCR) for handwritten Indic manuscripts is a
critical enabler for large-scale digitization, preservation, and computational ac-
cess to Indic documentary heritage, which spans centuries, regions, and institu-
tional contexts. Beyond individual archives, coordinated efforts increasingly seek
arXiv:2608.28195v1  [cs.CV]  28 Aug 2026

---

### Page 2

2
Tathagata et al.
Fig. 1: Diversity of manuscript styles across Indic script regions. Ex-
amples of manuscript lines from multiple historical collections grouped by ge-
ographic and script traditions: North/Central Indian , Southern Indian , Hi-
malayan/Buddhist , Western Indian , and Eastern Indian. The examples illus-
trate substantial diversity in writing substrates (palm leaf, paper), layout ge-
ometry, stroke thickness, ink characteristics, and orthographic structure across
scripts and regions. This diversity motivates UniLipi model and reference-
conditioned synthesis pipeline, which extracts appearance and geometric priors
from real manuscripts to generate realistic synthetic training data.
OCR systems that can operate robustly across diverse collections, scripts, and
material conditions. In this context, mission-mode national initiatives such as
GyanBharatam [26] articulate the need for systematic manuscript digitization,
and open challenges such as GyanSetu [20] have explicitly explored how AI can
be brought into service to meet these requirements. Despite recent progress in
handwritten text recognition, OCR for Indic manuscripts remains fragmented,
script-specific, and difficult to deploy at scale.
A fundamental challenge is the ultra low-resource nature of historical hand-
written data. Many Indic scripts are represented by a small number of manuscript
collections, often with limited annotations, high intra and inter-writer variabil-
ity, and substantial variation in manuscript condition [49,44]. In addition, the
scripts and collections pose difficult recognition challenges, including dense lig-
atures and diacritics, visually similar glyph inventories across scripts, and di-
verse writing materials and degradation patterns (see Fig. 1). As a result, most
existing approaches focus on a single script or collection at a time, carefully
tailoring model architectures, training procedures, and post-processing steps to
a specific script [55,31,8,29,24]. This one-script-at-a-time paradigm imposes sig-
nificant practical limitations. From a model development perspective, it requires

![Page 2 Figure](images/pdf_p02_img06.png)

---

### Page 3

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
3
maintaining separate OCR systems for each script, including independent train-
ing runs, hyperparameter tuning, and evaluation pipelines. From a deployment
and user perspective, it leads to brittle workflows in which OCR capability does
not generalize across collections, even when manuscripts share similar linguistic
or structural properties. Consequently, large-scale digitization efforts continue
to rely on a growing set of script-specific OCR systems, limiting scalability and
long-term maintainability.
An important observation is that many Indic manuscripts often encode the
same underlying language, most prominently Sanskrit [43]. While scripts differ
in visual form, the target language and orthographic structure are often shared.
This suggests that learning to recognize handwritten Indic text should not nec-
essarily be framed as a collection of isolated script-specific problems, but rather
as a unified learning problem with shared representations across scripts.
Inspired by this observation, we introduce UniLipi, a unified multi-script
OCR model for handwritten Indic manuscripts. UniLipi is designed to operate
directly on realistic manuscript data, handling complex line geometries including
strongly curved text, variable line lengths, and interruptions caused by holes,
stains, or embedded illustrations. To address the ultra low-resource nature of
many historical scripts, we train the model using a combination of limited anno-
tated real data and script-aware synthetic manuscript lines that mimic authen-
tic writing conditions. The model is jointly trained across multiple Indic scripts
and manuscript collections, enabling it to learn shared visual representations
while remaining sensitive to script-specific characteristics. By leveraging both
cross-script similarities and structural diversity, UniLipi generalizes beyond pe-
culiarities of individual scripts, allowing a single OCR system to operate across
a broad range of historical manuscripts.
We also show that UniLipi serves as an effective foundational pretrained
model beyond historical Indic manuscripts. Specifically, UniLipi enables OCR for
contemporary Indic handwriting [44] and extends to several non-Indic scripts.
Our main contributions are:
– UniLipi, the first unified foundational multi-script OCR model for hand-
written Indic scripts, trained jointly across 13 distinct Indic scripts within a
single framework.
– A script-aware synthetic manuscript data generation approach that reduces
reliance on large volumes of real annotated handwritten data.
– An OCR system that, in addition to transcription, predicts script identity
and per-line glyph counts.
2
Related Work
Historical OCR/HTR: Modern handwritten text recognition (HTR) has largely
shifted to sequence modeling, including CNN-RNN, LSTM, and Transformer-
based recognizers [50,35,18]. While autoregressive encoder–decoder models have
gained popularity in recent OCR systems [51,12], CTC-based formulations re-
main competitive for long and irregular text lines, particularly in low-resource

---

### Page 4

4
Tathagata et al.
settings [19]. Many HTR systems are evaluated on relatively homogeneous cor-
pora or short word-level crops, and rectification modules originally developed
for scene text [57,40] are typically assessed under limited curvature and cleaner
conditions. These constraints motivate recognition frameworks that explicitly
account for writing background variability and long-line geometry.
Low-resource and Indic manuscript OCR: Prior work has explored trans-
fer learning, synthetic pretraining, and cross-lingual representation sharing to
mitigate data scarcity in both printed and handwritten settings [6,42,5,59].
However, certain historical manuscripts introduce additional domain gaps due
to background variability, degradation, and long, contiguous and irregular text
lines [49,62], limiting the effectiveness of models pretrained on modern corpora.
Historical Indic manuscripts frequently contain contiguous text with limited
spacing, dense ligatures and diacritics, and highly variable line lengths, making
segmentation-free full-line recognition substantially more challenging. Recent ef-
forts in Indic and South-east Asian manuscript OCR demonstrate the feasibility
of deep models in data-scarce settings [55,31,11,29,24]. However, script-specific
training and output handling remain common practice, requiring separate mod-
els for each script. This motivates unified strategies that reduce per-script over-
head while remaining robust to manuscript-specific variability.
Synthetic data for manuscript OCR: Synthetic corpora are widely used to
mitigate annotation scarcity in OCR and handwritten text recognition (HTR). A
recent survey categorizes handwriting synthesis approaches into reference based
line generation and text to handwriting generation models [17]. Early strate-
gies construct synthetic lines from isolated characters or annotated reference
layouts [56], while deformation-based augmentation methods perturb existing
samples using geometric and photometric transformations [65,30]. More recent
generative approaches leverage adversarial , transformer and diffusion models
to synthesize [63,7,47,68,14,37]. But these require training auxiliary networks
which demand substantial data and computational resources. In contrast, ultra
low-resource historical manuscript settings require controllable and data-efficient
synthesis mechanisms that can explicitly incorporate background texture, phys-
ical damage, and complex line curvature. We therefore adopt a hybrid, reference
conditioned yet training free synthesis pipeline for UniLipi that preserves struc-
tural realism while remaining computationally lightweight.
Multi-script and multilingual text recognition: Multilingual text recogni-
tion has been explored in both printed and handwritten settings, often combin-
ing script identification with language-specific recognition. Early multi script
OCR systems relied on dedicated script identification modules, using script
prediction as a precursor to language specific recognition pipelines [21]. Sub-
sequent approaches moved towards proposing shared architectures that jointly
perform script identification and multilingual handwriting recognition [64]. More
recent methods use incremental and continual learning strategies for adding
languages [69,38,16]. But these systems primarily use multilingual recognition
as routing mechanism with merged vocabularies and language aware decod-
ing. In contrast, the Indic manuscript setting is predominantly multi-script but

---

### Page 5

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
5
Fig. 2: UniLipi architecture overview. Given a padded line image 1 , a CNN
backbone extracts a sequence of image tokens . A learnable script token and
a count token are appended to image token sequence. The combined token
sequence 2 is encoded with a Transformer encoder 3 . Finally, the image-token
representations are decoded by a CTC-based text head to produce a Roman
WX transcription. The latent task token outputs are fed to respective heads for
script identification and glyph count prediction
4 . The model is trained with
a joint objective combining ocr, script, and count losses 5 .
frequently single-language, with texts such as Sanskrit written across diverse
scripts. This distinction motivates unified modeling across scripts within a sin-
gle decoding space rather than cascaded routing or incremental expansion.
3
Methodology
Overview: UniLipi is a unified multi-task OCR model which recognizes histor-
ical manuscript lines exhibiting complex visual structure, multi-script variabil-
ity, and highly non-uniform character spacing. Given a manuscript line image
I ∈RH×W ×3, the model jointly predicts three complementary outputs:
– a text sequence, expressed in the unified Roman WX representation 1 [25]
1 transliteration scheme for representing Indian languages

![Page 5 Figure](images/pdf_p05_img07.png)

---

### Page 6

6
Tathagata et al.
– a script identity label s ∈{1, . . . , K}
– a glyph count c ∈[0, Nmax] corresponding to the number of visually distinct
written units in the line.
Roman WX character counts do not reflect visual structure in Indic scripts
due to conjunct formation and diacritic attachment. Therefore, we define c as
the number of glyphs visually distinct graphical units present in the line. This
auxiliary objective encourages length aware and spatially precise representations,
improving alignment and text recognition for long manuscript lines (Sec 8). All
three tasks are learned jointly within a unified architecture, enabling efficient
parameter sharing and consistent representation learning across scripts (see Fig
2).
Architecture: Our architecture adopts a hybrid CNN-Transformer with
task specific heads. Visual Feature Extraction: Input images are resized to a
fixed height H = 68 and padded to a maximum width Wmax = 3200, for all
line lengths. We employ a ResNet [27] backbone to extract visual features ( see
Fig 2 1 ). To transform the 2D feature map X ∈Rh×w×d into a 1D sequence
suitable for the Transformer, we perform vertical pooling followed by a learned
linear projection resulting in a sequence of T image tokens [e1, . . . , eT ]. Multi-
Task Transformer Encoder: To enable auxiliary supervision without increasing
overhead, we introduce two learnable latent task tokens: escript and ecount. These
are concatenated to the image tokens before sending to the Transformer en-
coder. The input to the transformer is defined as [escript, ecount, e1, . . . , eT ] 2 .
As these tokens participate in the self attention mechanism in the transformer
3 , they aggregate global contextual information from the image tokens. Finally
the transformer outputs the following representations [hscript, hcount, h1, . . . , hT ].
To efficiently process long sequences, we use Windowed Self-Attention , where
each token attends only to neighboring tokens within a fixed window of size w
reducing the computational complexity [13]. Here, transformer encoder is of 6
layers and 8 heads.
We configure the encoder with shared output heads for respective tasks 4 .
Text Head: The OCR text is predicted from [h1, . . . , hT ] using a linear projection
trained with CTC objective [22]. At inference time, the transcription is obtained
via greedy CTC decoding. Script Head: The script identity label is predicted
from hscript using a K-way classifier trained with cross-entropy objective. Count
Head: The glyph count is predicted from hcount trained as regression task with
MAE objective.
Training Objective. The model is trained end-to-end using a joint optimization
objective defined as
L = LOCR + λscriptLscript + λcountLcount
(1)
where LOCR is CTC loss for text recognition, Lscript is a cross-entropy loss for
script identification, and Lcount is a mean absolute error (MAE) loss for glyph
count. The coefficients λscript and λcount are set empirically and are fixed across

---

### Page 7

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
7
all experiments. This joint training strategy encourages the encoder to learn
richer representations that jointly capture textual content, script identity, and
structural length information, thereby improving transcription accuracy across
diverse manuscripts.
4
Real Manuscripts Data
Our manuscript collection prioritizes diversity, drawing from public and pri-
vate collections [1,2,45] spanning palm-leaf folios, handmade paper, and religious
archives. To ensure pan-Indic coverage, we curate data across 13 scripts from five
regional traditions: North/Central Indian (Devanagari, Sharada, Modi), West-
ern Indian (Gurmukhi, Jaini), Eastern Indian (Bengali, Odia), Southern Indian
(Grantha, Telugu, Malayalam, Kannada), and Himalayan/Buddhist (Newar, Sid-
dham). Together, these scripts span shirorekha2 and non-shirorekha writing sys-
tems, as well as rounded, angular, and cursive glyph forms (see Fig 1). Due to
ultra-low-resource and rare nature of several scripts, the amount of annotated
data varies substantially, ranging from 50 to 600 pages per script. This imbalance
arises from the challenge of sourcing reliable annotations.
For the manuscript pages, we run a line segmenter [4] to extract line images.
For unified training, we convert all text to a unified Roman WX representation
using a deterministic, lossless mapping [15]. This ensures that every orthographic
unit in the original script is preserved without ambiguity while enabling a sin-
gle shared vocabulary across scripts. The resulting WX sequence serves as the
sole transcription target for UniLipi supervision, allowing the model to perform
script-agnostic recognition while retaining full reversibility back to the original
script. We also record the script name and number of letter conjuncts present in
each line (glyph count) as auxiliary output targets during training.
5
Synthetic Manuscripts Data
The availability of real annotated manuscript lines across all 13 scripts is ex-
tremely limited. To enable large-scale training while preserving manuscript re-
alism, we develop a pipeline that generates synthetic line images by utilizing a
reference manuscript line image for appearance and geometric priors.
Text corpus: We first construct a large text corpus from publicly available
ancient Indian textual sources spanning diverse scripts and linguistic tradi-
tions [3,28,39,54]. All text is converted into the unified Roman WX representation.
During synthetic data generation, we sample a text line from this corpus. This
line is transliterated to reference manuscript’s script for rendering (Tscr - see Fig.
3 1 ).
Text mask and background preparation: Our synthesis process begins by sam-
pling a reference manuscript line image R belonging to a script s. We apply
a text segmentation model [66] on the line image to identify text regions and
2 shirorekha refers to a horizontal line connecting individual letters in some scripts.

---

### Page 8

8
Tathagata et al.
Fig. 3: Reference-conditioned synthetic line generation pipeline. 1 A
text line is sampled in the unified Roman WX representation and transliter-
ated into the target script to define the visual content. 2 Using a reference
manuscript line R , we extract the writing mask, estimate font size, font color
, and render glyphs sequentially within valid regions using script specific fonts,
while glyphs exceeding are truncated. 3 The rendered text is composited onto
the clean background to preserve realistic manuscript characteristics. 4 The
final synthetic line is produced along with its Roman WX transcription target,
script identity label, and glyph count supervision.
obtain a mask M representing valid writing locations. The original text is then
removed using text guided diffusion-based inpainting [52], producing a clean
background image B that preserves background texture and aging patterns of
the manuscript.
Mask-guided text placement: The writing mask M is decomposed into writing
blobs, each representing a valid text placement region. The transliterated script
text Tscr is segmented into glyphs and allocated across blobs based on their
spatial capacity. Text is rendered glyph-by-glyph on the valid blobs on a white
image with the same dimensions of the reference image using the estimated ink
color Cink. Placement is strictly constrained by the mask, ensuring that the ink
appears only within valid writing regions (see Fig. 3 2 ). This process naturally
determines the number of visible glyphs. Although an initial string of length
up to Nmax is sampled, glyphs that exceed spatial length are truncated during
placement. The final number of rendered glyphs gives us the glyph count.
Font color and size estimation: The font size is automatically determined
from blob height, ensuring consistency with the manuscript’s original scale. We
estimate the ink color distribution directly from the reference image. Foreground

![Page 8 Figure](images/pdf_p08_img08.png)

---

### Page 9

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
9
stroke pixels are isolated, and channel-wise median RGB values (Cink) are com-
puted. This provides a robust estimate of the ink color, accounting for fading,
absorption, and scanning conditions. We render using only the fonts which mimic
the ancient style of writing for that reference script.
Final training sample: The text line (see Fig. 3 3 ) is composited with back-
ground image to obtain the final rendered synthetic image. To further reduce the
distribution gap between synthetic and real manuscripts, we apply manuscript
specific augmentations [9,48]. In summary, each synthesized line image I (Fig.
3 4 ) is paired with (i) Text target in WX representation (truncated) (ii) Script
identity label s ∈{1, . . . , K} (iii) Glyph count c. By deriving all appearance,
geometric, and structural priors from real manuscript references, the resulting
synthetic corpus closely matches real manuscripts while enabling scalable train-
ing.
6
Experimental Setup
Data: Using the rendering pipeline described in Sec. 5, we generate approx-
imately 2.5M synthetic line images per script, resulting in a total of 32.5M
synthetic samples across all 13 scripts. A held-out synthetic validation set is
used for early stopping during pretraining. Across the 13 scripts, the number of
available real manuscript line image samples typically varies from 500 to 3000.
We fine-tune on the training split (90%) and evaluate on the test split (10%) of
real manuscript data. The splits are done at page level rather than line level to
minimize overfitting.
Training and evaluation setup: All baselines including UniLipi are trained
using a two-stage procedure. Models are first trained on the synthetic corpus.
Early stopping is applied using a held-out synthetic validation split. This pre-
trained model is then jointly finetuned on the combined real training sets across
all scripts, enabling adaptation to real manuscripts. We use the Adam opti-
mizer [34] with an initial learning rate of 2 × 10−4, learning rate of 10−5, weight
decay of 0.01 and dropout rate of 0.1. λcount , λscript are set to 0.4 empirically.
Training is performed using bf16 mixed precision on 4× NVIDIA H100 GPUs.
UniLipi takes 0.3 seconds for decoding on each line. To assess cross-domain gener-
alization, we additionally evaluate UniLipi on publicly available text recognition
benchmarks.
Evaluation Metrics: We report Character Error Rate (CER) as the primary
ocr evaluation metric. CER is computed after converting model predictions from
Roman WX representation back to native Unicode script. Since manuscript lines
typically lack word boundaries, CER serves as the primary metric. Word Error
Rate (WER) is additionally reported on benchmarks where word segmentation
is available. Both CER and WER are shown on the scale of 0 - 100. We evalu-
ate script classification using macro-averaged F1 score across all script classes,
ensuring equal weighting across scripts regardless of dataset size. We evaluate
glyph count prediction using mean absolute error (MAE) between predicted

---

### Page 10

10
Tathagata et al.
Table 1: Script-wise performance of UniLipi on 13 scripts, grouped by geographic re-
gion. We report CER (%) for OCR transcription, Mono CER (%) for a script-
specific model trained only on that script (monolingual setting), and Count-MAE for
glyph count prediction.
Region
Script
CER (%)
Mono CER (%)
Count-MAE
North and Central India
Devanagari
8.4
12.3
1.2
Sharada
5.2
6.9
0.7
Modi
18.6
17.4
2.3
Western India
Gurmukhi
5.5
6.5
1.2
Jaini
6.1
7.9
1.4
Eastern India
Bengali
18.3
17.1
2.2
Odia
16.3
15.1
1.8
Southern India
Grantha
12.4
12.6
1.7
Telugu
12.3
12.9
1.6
Malayalam
5.7
7.4
0.7
Kannada
5.5
6.9
1.1
Himalayan
Newar
5.1
7.1
0.6
Siddham
18.1
17.4
2.1
Overall
All
6.9
8.6
1.1
Table 2: Baseline comparison on UniLipi-13. We evaluate UniLipi (ours) against
OCR baselines using overall CER (%). To summarize script robustness, we addition-
ally report the lowest CER (Script-L/CER-L) and highest CER (Script-H/CER-
H) scripts.
Model
Params (M)
CER
Script-L
CER-L
Script-H
CER-H
Kraken [32]
4.1
28.5
Sharada
15.2
Bengali
42.8
PyLaia [50]
5.3
24.3
Newar
13.4
Modi
38.7
VLT [33]
7.0
19.6
Malayalam
10.8
Bengali
31.5
Tesseract [58]
8.0
32.4
Malayalam
18.6
Modi
47.3
HTR VT [36]
53.5
14.8
Newar
7.9
Modi
26.4
HTR-ConvText [61]
65.9
12.9
Sharada
6.8
Siddham
23.7
TrOCR [35]
385.0
14.7
Newar
9.9
Bengali
23.8
UniLipi (Ours)
85
6.9
Newar
5.1
Modi
18.6
and ground-truth glyph counts. All reported overall scores are weighted average
based on dataset size.
Baselines: We compare UniLipi against representative handwritten text recog-
nition (HTR) systems including LSTM based models
[58,32,50], and Trans-
former based models [33,61,35,36]. All baselines are trained using their official
implementations and following same conditions as UniLipi.
7
Results
Per-script performance: Table 1 breaks down OCR and glyph count accu-
racy by script and region. UniLipi performs consistently across geographically
and structurally diverse scripts: it attains low CER on Newar (5.1), Sharada
(5.2), Kannada (5.5), Gurmukhi (5.5) and Malayalam (5.7), while remaining

---

### Page 11

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
11
Table 3: Transfer evaluation of UniLipi-13. (a) OCR across diverse writing sys-
tems; we report CER (%) and WER (%) after fine-tuning on each target benchmark.
(b) UniLipi-10 is pretrained on 10 scripts (excluding Sharada, Jaini, and Grantha) and
later fine-tuned on these unseen manuscript scripts, whereas UniLipi-13 is pretrained
on all 13 scripts.
Benchmark
Language
CER
WER
Chi-Bench [67]
Chinese
0.4
2.1
Tibetan Collections [46]
Tibetan
1.3
2.9
IAM [41]
English
6.9
24.5
RIMES [23]
French
7.2
28.1
LAM [10]
Italian
8.1
27.1
READ [60]
German
8.6
26.4
PhD-Indic [44]
Modern Indic
9.5
33.2
Muharaf [53]
Arabic
10.5
35.1
SleukRith [62]
Khmer
15.3
44.1
(a) Out-of-domain evaluation (only finetuning)
Init.
Sharada
Jaini
Grantha
UniLipi-10
5.5
6.1
12.6
UniLipi-13
5.2
6.1
12.4
(b) Unseen scripts in pretraining
Table 4: Ablation study of UniLipi. Scores of final configuration is shown in the
last row. Each ablation modifies a single component while keeping all others identical.
Modified Component
Default
CER
Count-MAE
IAST as vocab
Roman WX
11.0
1.7
Dedicated vocab per script
Roman WX
14.1
1.9
No script token
Auxiliary tokens
7.1
1.3
No count token
Auxiliary tokens
9.3
-
No script and count token
Auxiliary tokens
9.7
-
Encoder with 4 Layers
6 Layers
9.3
1.5
Encoder with 8 Layers
6 Layers
8.1
1.3
LOCR as Cross-Entropy
CTC loss
8.3
1.4
UniLipi (Final)
Default design
6.9
1.1
competitive on more visually complex scripts such as Grantha (12.4) and Tel-
ugu (12.3). Performance drops are concentrated in complex scripts with dense
ligatures and lower training line counts (Modi: 18.6; Siddham: 18.1). Qualitative
results can be viewed in Fig. 4. For most scripts, performance in our default
(jointly trained) setting is better than training dedicated per-script models (c.f.
CER, Mono CER in Table 1), demonstrating the benefit of our unified design.
Comparison with baselines: Table 2 reports the overall performance of UniLipi
against classical OCR engines and recent HTR models on our 13 scripts. UniLipi
achieves 6.9% CER, significantly outperforming LSTM based models - Tesser-
act (32.4%) and Kraken (28.5%), and Transformer based models including VLT
(19.6%), HTR-VT (14.8%), HTR-ConvText (12.9%), and TrOCR (14.7%).
Count-MAE for Glyph count prediction: In addition to transcription,
UniLipi predicts per line glyph count with an overall 1.1 Count-MAE. Count
errors track script difficulty: scripts with cleaner segmentation structure (e.g.,

---

### Page 12

12
Tathagata et al.
Fig. 4: Qualitative results of UniLipi on script for each region, red means
deletion, blue means substitution or addition.
Newar: 0.6, Sharada: 0.7) yield lower Count-MAE, while ligature-dense scripts
exhibit higher error (e.g., Modi: 2.3). The heatmap visualization of attention
structure induced from the count token in UniLipi illustrates its utility in provid-
ing glyph-level information (see Fig. 5). The count can also act as a lightweight
quality control cue for evaluation, flagging unusual length predictions for analy-
sis.
F1 score for script classification: Script recognition is highly accurate in our
experiments (macro-F1 close to 0.99), showing UniLipi consistently identifies the
script. This gives us reliable script metadata.
Transferability: Table 3 evaluates how well UniLipi serves as a pretrained ini-
tializer beyond the 13 in-domain scripts. First, fine tuning on out of domain
benchmarks yields strong transfer: UniLipi attains 6.9 , 7.2 , 8.1 CER on IAM,
RIMES, LAM , 1.3 on Tibetan, 0.4 on Chinese, and 9.5 on the contemporary
Indian handwriting dataset PhD-Indic [44], suggesting that the synthetic pre-
training learns reusable stroke , sequence level representations rather than script-
specific templates. Second, the unseen-script experiment (Table 3b) shows that
even a smaller UniLipi-10 initialization performs competitively, indicating that
our manuscript-realistic synthetic corpus provides a strong starting point that
can be adapted with limited real data. Increasing script diversity further im-
proves this initialization and consistently lowers CER when fine tuning on new
scripts (e.g., Sharada: 5.5→5.2; Grantha: 12.6→12.4).

![Page 12 Figure](images/pdf_p12_img09.jpeg)

---

### Page 13

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
13
UniLipi achieves low average CER (6.9% - Tab. 1) while improving worst
case robustness on low-resource scripts. In addition, it provides reliable auxil-
iary structural supervision through per line glyph counting (1.1 Count-MAE)
and transfers effectively to non Indic writing systems. Overall, these results in-
dicate that unified multi-script modeling is a scalable alternative to maintaining
separate, script-specific OCR pipelines.
Fig. 5: Count token embedding heat map
8
Ablation Study
We conduct a systematic ablation study to quantify the contribution of each
architectural and design component in UniLipi. Unless otherwise specified, all
variants are trained under identical settings.
Output Representation: We compare three output representations: Roman WX
(default), IAST, and script-specific vocabularies. Using IAST results in 11.0 CER
and 1.7 Count-MAE, while script-specific vocabularies degrade performance fur-
ther to 14.1 CER and 1.9 Count-MAE due to limited cross-script information
sharing. In contrast, Roman WX as achieves the best performance (6.9 CER, 1.1
Count-MAE), highlighting the benefit of a shared vocabulary.
Auxiliary Tokens: UniLipi incorporates script identity and glyph-count tokens
as auxiliary supervision to support training. Removing these signals increases
CER to 9.7. The script token encourages the encoder to learn script aware rep-
resentations, while the count token provides a global notion of text length that
helps regulate errors. Together, these signals improve robustness on visually di-
verse historical manuscripts and also serve as useful indicators during annotation
and validation.
Encoder Depth: We vary the Transformer encoder depth to study modeling
capacity. A 4-layer encoder results in 9.3 CER and 1.5 Count-MAE, while in-
creasing depth to 8 layers improves performance to 8.1 CER and 1.3 Count-MAE.
However, our chosen configuration (6 layers) achieves the best balance with 6.9
CER and 1.1 Count-MAE.
Text recognition loss (LOCR): Finally, we compare CTC loss (default) with
cross-entropy (CE) loss. Replacing CTC with CE increases CER to 8.3 and
Count-MAE to 1.6. Unlike CE, CTC does not require strict token-to-position
alignment and naturally handles variable-length outputs.
9
Conclusion
We presented UniLipi, the first unified multi-script OCR framework for Indic
scripts. By combining manuscript-realistic synthetic pretraining, a unified Ro-

![Page 13 Figure](images/pdf_p13_img10.jpeg)

---

### Page 14

14
Tathagata et al.
man WX decoding target, and multitask supervision for script label and character
count, the proposed model reduces the need for script-specific OCR pipelines.
Extensive experiments show competitive per-script accuracy across 13 scripts,
improved robustness for diverse manuscript lines, and promising cross-domain
transfer beyond Indic scripts.
References
1. Indic manuscript collections. https://archive.org/search?query=subject%3A%
22Indic-Manuscripts%22
2. National mission for manuscripts. https://www.namami.gov.in/, accessed 2026-
02-26
3. Gretil: Göttingen register of electronic texts in indian languages. https://gretil.
sub.uni-goettingen.de/ (2020), accessed 2025-08-11
4. Agrawal, V., Vadlamudi, N., Waseem, M., Joseph, A., Chitluri, S., Sarvadev-
abhatla, R.K.: Linetr: Unified text line segmentation for challenging palm leaf
manuscripts. In: Proceedings of the International Conference on Pattern Recogni-
tion (ICPR). pp. 217–233. Lecture Notes in Computer Science, Springer (2024)
5. Ahmed, S., et al.: Arabic historical document recognition using deep learning. In:
ICDAR (2019)
6. Baek, Y., Baskar, D., et al.: What is wrong with scene text recognition model com-
parisons? dataset and model analysis. International Journal of Computer Vision
(2021)
7. Bhunia, A.K., Khan, S., Cholakkal, H., Anwer, R.M., Khan, F.S., Shah, M.: Hand-
writing transformers. In: Proceedings of the IEEE/CVF International Conference
on Computer Vision (ICCV). pp. 1086–1094 (October 2021)
8. Buoy, R., Iwamura, M., Srun, S., Kise, K.: Toward a low-resource non-latin-
complete baseline: An exploration of khmer optical character recognition. IEEE
Access (2023)
9. Buslaev, A., Iglovikov, V.I., Khvedchenya, E., Parinov, A., Druzhinin, M., Kalinin,
A.A.: Albumentations: Fast and flexible image augmentations. Information 11(2)
(2020). https://doi.org/10.3390/info11020125
10. Cascianelli, S., Pippi, V., Martin, M., Cornia, M., Baraldi, L., Christopher, K.,
Cucchiara, R.: The lam dataset: A novel benchmark for line-level handwritten text
recognition. In: International Conference on Pattern Recognition (2022)
11. Chandure, S., Inamdar, V.: Offline handwritten modi character recognition using
googlenet and alexnet. p. 76–80. ICCMS ’21, Association for Computing Machinery,
New York, NY, USA (2021). https://doi.org/10.1145/3474963.3474974
12. Chew, E.Y.K., Kong, A.W.K., Lim, J.H.: A unified model for paragraph and line-
level handwritten text recognition. In: Yin, X.C., Karatzas, D., Lopresti, D. (eds.)
Document Analysis and Recognition – ICDAR 2025. pp. 184–200. Springer Nature
Switzerland, Cham (2026)
13. Child, R., Gray, S., Radford, A., Sutskever, I.: Generating long sequences with
sparse transformers (2019), https://arxiv.org/abs/1904.10509
14. Dai, G., Zhang, Y., Qin, Y., Guo, Q., Huang, S., Yan, S.: Beyond isolated words:
Diffusion brush for handwritten text-line generation. In: IEEE/CVF International
Conference on Computer Vision (ICCV) (2025)
15. developers, A.: Aksharamukha python package. https://pypi.org/project/
aksharamukha/ (2025), accessed 2025-08-11

---

### Page 15

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
15
16. Dhiaf, M., Souibgui, M.A., Kessentini, Y., Fornés, A., Rouhou, A.C.: Ucl-mhtr:
A unified continual learning system for multilingual handwritten text recognition.
Expert Systems with Applications 294, 128741 (2025)
17. Diaz, M., Mendoza-García, A., Ferrer, M.A., Sabourin, R.: A survey of handwriting
synthesis from 2019 to 2024: A comprehensive review. Pattern Recognition 162,
111357 (2025)
18. Dwivedi, A., Saluja, R., Sarvadevabhatla, R.K.: An ocr for classical indic docu-
ments containing arbitrarily long words. In: CVPR Workshops (2020)
19. Garrido-Munoz, C., Calvo-Zaragoza, J.: On the generalization of handwritten text
recognition models. In: Proceedings of the Computer Vision and Pattern Recogni-
tion Conference. pp. 15275–15286 (2025)
20. GBM-MoC: Gyansetu (gbm-moc). https://www.gbm-moc.in/gyansetu
21. Genzel, D., Popat, A.C., Teunen, R., Fujii, Y.: Hmm-based script identification
for ocr. In: Proceedings of the 4th International Workshop on Multilingual OCR
(MOCR) (2013)
22. Graves, A., Fernández, S., Gomez, F.J., Schmidhuber, J.: Connectionist temporal
classification: labelling unsegmented sequence data with recurrent neural networks.
ICML (2006)
23. Grosicki, E., El-Abed, H.: Icdar 2011 - french handwriting recognition competition.
In: 2011 International Conference on Document Analysis and Recognition. pp.
1459–1463 (2011). https://doi.org/10.1109/ICDAR.2011.290
24. Gunda, S.M., Ghosh, T., Sandral, S.S., Sarvadevabhatla, R.K.: Curio: Curvature-
aligned and efficient ocr for low-resource historical manuscripts. In: Proceedings of
the IEEE/CVF Winter Conference on Applications of Computer Vision (WACV).
pp. 2011–2021 (March 2026)
25. Gupta, R., Goyal, P., Diwakar, S.: Transliteration among indian languages using
wx notation. In: Conference on Natural Language Processing (2010)
26. Gyan Bharatam: Gyan bharatam (website). https://gyanbharatam.com/
27. He, K., Zhang, X., Ren, S., Sun, J.: Deep residual learning for image recognition.
In: CVPR (June 2016)
28. Hellwig, O.: Digital corpus of sanskrit (dcs). http://kjc-fs-cluster.kjc.
uni-heidelberg.de/dcs/index.php (2015), accessed 2025-08-11
29. Jindal,
A.,
Ghosh,
R.:
An
optimized
cnn
system
to
recognize
handwrit-
ten characters in ancient documents in grantha script. International Journal
of Information Technology 15, 1975–1983 (2023). https://doi.org/10.1007/
s41870-023-01247-1
30. Kang, L., Rusiñol, M., Fornés, A., Riba, P., Villegas, M.: Unsupervised writer adap-
tation for synthetic-to-real handwritten word recognition. In: IEEE/CVF Winter
Conference on Applications of Computer Vision (WACV) (2020)
31. Kausadikar, H., Kale, T., Susladkar, O., Mittal, S.: Historic scripts to modern
vision: A novel dataset and a vlm framework for transliteration of modi script to
devanagari. arXiv preprint (2025)
32. Kiessling, B.: Kraken ocr. https://github.com/mittagessen/kraken (2023), ac-
cessed: 2025-08-12
33. Killian Barrere, Yann Soullard, A.L..B.C.: Training transformer architectures on
few annotated data: an application to historical handwritten text recognition. In-
ternational Journal on Document Analysis and Recognition (2024)
34. Kingma, D.P.: Adam: A method for stochastic optimization. arXiv preprint
arXiv:1412.6980 (2014)

---

### Page 16

16
Tathagata et al.
35. Li, M., Lv, T., Chen, J., Cui, L., Lu, Y., Florencio, D., Zhang, C., Li, Z., Wei, F.:
Trocr: Transformer-based optical character recognition with pre-trained models.
In: Proceedings of the AAAI Conference on Artificial Intelligence (2023)
36. Li, Y., Chen, D., Tang, T., Shen, X.: Htr-vt: Handwritten text recognition with
vision transformer. Pattern Recognition (2025), vision Transformer adaptation for
data-efficient handwritten text OCR
37. Lin, Y., Chiang, Y.Y.: Hyper-local deformable transformers for text spotting on his-
torical maps. In: Proceedings of the 30th ACM SIGKDD Conference on Knowledge
Discovery and Data Mining. p. 5387–5397. KDD ’24, Association for Computing
Machinery (2024). https://doi.org/10.1145/3637528.3671589
38. Liu, X.Q., Liu, M.H., Chen, Z.D., Luo, X., Xu, X.S.: Hierarchical multi-label learn-
ing for incremental multilingual text recognition. In: Proceedings of the 32nd ACM
International Conference on Multimedia (ACM MM). pp. 8750–8758 (2024)
39. Lugli, L., Quiñones, L.: Mangalam corpus of buddhist sanskrit literature. https:
//doi.org/10.5281/zenodo.15739330 (2025), zenodo dataset, CC-BY 4.0
40. Luo, C., Jin, L., Sun, Z.: Moran: A multi-object rectified attention network for
scene text recognition. Pattern Recognition 90, 109–118 (2019)
41. Marti, U.V., Bunke, H.: A full english sentence database for off-line handwriting
recognition. In: Proceedings of the Fifth International Conference on Document
Analysis and Recognition. ICDAR’99 (Cat. No. PR00318). pp. 705–708. IEEE
(1999)
42. Masci, J., et al.: Scaling ocr to billions of pages. arXiv:1906.10805 (2019)
43. National Mission for Manuscripts, Government of India: Scripts and languages.
https://www.namami.gov.in/scripts-and-languages
44. Obaidullah, S.M., Halder, C., Santosh, K.C., Das, N., Roy, K.: PHDIndic11: page-
level handwritten document image dataset of 11 official Indic scripts for script
identification. Multimedia Tools and Applications 77(2), 1643–1678 (Jan 2017)
45. O’Neill, A.: Ground Truth Model for Pracalit for Sanskrit and Newar MSS 16th
to 19th C. (2022). https://doi.org/10.11588/DATA/WI9184
46. OpenPecha:
Ocr-tibetan_line_to_text_benchmark
(2025),
https://
huggingface.co/datasets/openpecha/OCR-Tibetan_line_to_text_benchmark
47. Pippi, V., Quattrini, F., Cascianelli, S., Tonioni, A., Cucchiara, R.: Zero-shot styled
text image generation, but make it autoregressive. In: IEEE/CVF Conference on
Computer Vision and Pattern Recognition (CVPR). pp. 7910–7919 (2025)
48. Project, T.A.: Augraphy: an augmentation pipeline for rendering synthetic paper
printing, https://github.com/sparkfish/augraphy
49. Prusty, A., Aitha, S., Trivedi, A., Sarvadevabhatla, R.K.: Indiscapes: Instance seg-
mentation networks for layout parsing of historical indic manuscripts. In: 2019
International Conference on Document Analysis and Recognition (ICDAR). pp.
999–1006 (2019)
50. Puigcerver, J.: Are multidimensional recurrent layers really necessary for hand-
written text recognition? In: 14th IAPR International Conference on Document
Analysis and Recognition (ICDAR). vol. 01, pp. 67–72 (2017)
51. Rangasrinivasan, S., M. S., S.S., Setlur, S., Jayaraman, B., Govindaraju, V.: From
scribbles to text: A novel transformer-based recognition model for child handwrit-
ing. In: Yin, X.C., Karatzas, D., Lopresti, D. (eds.) Document Analysis and Recog-
nition – ICDAR 2025. pp. 115–131. Springer Nature Switzerland, Cham (2026)
52. Rombach, R., Blattmann, A., Lorenz, D., Esser, P., Ommer, B.: High-resolution
image synthesis with latent diffusion models. In: Proceedings of the IEEE/CVF
Conference on Computer Vision and Pattern Recognition (CVPR). pp. 10684–
10695 (June 2022)

---

### Page 17

UniLipi: A Unified Multi-Script OCR for Historical Indic Manuscripts
17
53. Saeed, M., Chan, A., Mijar, A., Moukarzel, J., Habchi, G., Younes, C., Elias, A.,
Wong, C.W., Khater, A.: Muharaf: Manuscripts of handwritten arabic dataset for
cursive text recognition. In: The Thirty-eight Conference on Neural Information
Processing Systems Datasets and Benchmarks Track (2024)
54. Sanskrit Documents: Sanskrit documents. https://sanskritdocuments.org/
55. Sharma, V., Verma, R., Saluja, R.: AnciDev: A dataset for high-accuracy hand-
written text recognition of Ancient Devanagari manuscripts. In: Proceedings of the
1st Workshop on Benchmarks, Harmonization, Annotation, and Standardization
for Human-Centric AI in Indian Languages (BHASHA 2025). pp. 91–101 (2025)
56. Shen, X., Messina, R.: A method of synthesizing handwritten chinese images for
data augmentation. In: 15th International Conference on Frontiers in Handwriting
Recognition (ICFHR). pp. 114–119 (2016)
57. Shi, B., Yang, M., Wang, X., Lyu, P., Yao, C., Bai, X.: Aster: An attentional
scene text recognizer with flexible rectification. In: IEEE Transactions on Pattern
Analysis and Machine Intelligence. vol. 41, pp. 2035–2048 (2018)
58. Smith, R.: An overview of the tesseract ocr engine. In: Ninth International Confer-
ence on Document Analysis and Recognition (ICDAR 2007). vol. 2, pp. 629–633
(2007). https://doi.org/10.1109/ICDAR.2007.4376991
59. Souibgui, M.A., Fornés, A., Kessentini, Y., Megyesi, B.: Few shots are all you
need: A progressive few shot learning approach for low resource handwritten text
recognition. Pattern Recognition Letters 160, 43–49 (2022)
60. Toselli, A., Romero, V., Villegas, M., Vidal, E., Sánchez, J.: Htr dataset icfhr 2016
(Feb 2018). https://doi.org/10.5281/zenodo.1297399
61. Truc, P.T.T., Nam, D.H., Khoa, H.T.D., Duy, V.N.L.: Htr-convtext: Leverag-
ing convolution and textual information for handwritten text recognition. arXiv
preprint arXiv:2512.05021 (2025)
62. Valy, D., Verleysen, M., Chhun, S., Burie, J.C.: A new khmer palm leaf manuscript
dataset for document analysis and recognition: Sleukrith set. In: International
Workshop on Historical Document Imaging and Processing (HIP) (2018)
63. Vögtlin, L., Drazyk, M., Pondenkandath, V., Alberti, M., Ingold, R.: Generating
synthetic handwritten historical documents with ocr constrained gans. In: Docu-
ment Analysis and Recognition – ICDAR 2021 (2021)
64. Wang, e.a.: Multrenets: Multilingual text recognition networks for simultaneous
script identification and handwriting recognition. In: ICPR (2020)
65. Wigington, C., Stewart, B., Davis, B., Barrett, W., Price, B., Cohen, S.: Data aug-
mentation for recognition of handwritten words and lines using a cnn-lstm network.
In: 14th IAPR International Conference on Document Analysis and Recognition
(ICDAR) (2017)
66. Ye, M., et al.: Hi-SAM: Marrying segment anything model for hierarchical text
segmentation. TPAMI (2024)
67. Yu, H., Chen, J., Li, B., Ma, J., Guan, M., Xu, X., Wang, X., Qu, S., Xue, X.:
Benchmarking chinese text recognition: Datasets, baselines, and an empirical study.
arXiv preprint arXiv:2112.15093 (2021)
68. Zaccagnino, C., Quattrini, F., Pippi, V., Cascianelli, S., Tonioni, A., Cucchiara,
R.: Autoregressive styled text image generation, but make it reliable. In: Winter
Conference on Applications of Computer Vision (WACV) (2026)
69. Zheng, T., Chen, Z., Huang, B., Zhang, W., Jiang, Y.G.: Multiplexed routing
network for incremental multilingual text recognition. In: Proceedings of the
IEEE/CVF International Conference on Computer Vision (ICCV). pp. 18644–
18653 (2023)
