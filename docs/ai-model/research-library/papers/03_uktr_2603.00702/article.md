# UKTR: Towards Universal Khmer Text Recognition

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Kong et al. (Techo Startup Center & Osaka Metropolitan Univ.) | arXiv:2603.00702 (ก.พ.–มี.ค. 2569)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2603.00702](https://arxiv.org/abs/2603.00702)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [03_uktr_2603.00702.pdf](03_uktr_2603.00702.pdf)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - เสนอโมดูล **MAFS (Modality-Aware Adaptive Feature Selection)** รวมโดเมนพิมพ์ ภาพถ่ายป้าย (`GKST`) และลายมือ (`KHT`) เข้าด้วยกันโดยไม่ลืมโดเมนเดิม
>   - ใช้ **KCC (Khmer Character Clusters)** พจนานุกรม **11,899 คลาส** คู่กับหัว Joint CTC + 3L Transformer Decoder (30% Token Masking)
>   - เทรน 2 ระยะ (Phase 1 เอกสาร 3.39M → Phase 2 ผสมลายมือ+ป้าย 51k คู่กับเอกสาร 1:1) ทำลายมือ KHT ได้ `6.10% CER` และ KHOB `2.37% CER`

---
# Towards Universal Khmer Text Recognition

Marry Kong
Affiliation: Techo Startup Center, Ministry of Economy and Finance, Cambodia
  
Rina Buoy
Affiliation: Techo Startup Center, Ministry of Economy and Finance, Cambodia
Affiliation: Osaka Metropolitan University, Japan
  
Sovisal Chenda
Affiliation: Techo Startup Center, Ministry of Economy and Finance, Cambodia
  
Nguonly Taing
Affiliation: Techo Startup Center, Ministry of Economy and Finance, Cambodia
  
Masakazu Iwamura
Affiliation: Osaka Metropolitan University, Japan
  
Koichi Kise
Affiliation: Osaka Metropolitan University, Japan

###### Abstract

Khmer is a low-resource language characterized by a complex script, presenting significant challenges for optical character recognition (OCR). While document printed text recognition has advanced because of available datasets, performance on other modalities, such as handwritten and scene text, remains limited by data scarcity. Training modality-specific models for each modality does not allow cross-modality transfer learning, from which modalities with limited data could otherwise benefit. Moreover, deploying many modality-specific models results in significant memory overhead and requires error-prone routing each input image to the appropriate model. On the other hand, simply training on a combined dataset with a non-uniform data distribution across different modalities often leads to degraded performance on underrepresented modalities. To address these, we propose a universal Khmer text recognition (UKTR) framework capable of handling diverse text modalities. Central to our method is a novel modality-aware adaptive feature selection (MAFS) technique designed to adapt visual features according to a particular input image modality and enhance recognition robustness across modalities. Extensive experiments demonstrate that our model achieves state-of-the-art (SoTA) performance. Furthermore, we introduce the first comprehensive benchmark for universal Khmer text recognition, which we release to the community to facilitate future research. Our datasets and models can be accessible via this gated repository11
1
in review.

###### Keywords:

low-resource language text recognition multi-modalities non-uniform distribution. modality-adaptation.

## 1 Introduction

![Refer to caption](images/fig_01.png)

(a) document text

![Refer to caption](images/fig_02.jpg)

(b) scene text

![Refer to caption](images/fig_03.jpg)

(c) handwritten text

Figure 1: Sample images from our new datasets.

The development of Khmer text recognition has received significant attention over the past decade. However, many previous methods [[2](#bib.bib2), [1](#bib.bib1), [9](#bib.bib9), [8](#bib.bib8)] have primarily been designed to operate only on printed document modalities. This is mainly because it is relatively straightforward to generate synthetic printed document training data in sufficient quantity and quality. In contrast, generating high-fidelity synthetic data for other modalities, such as handwritten and scene documents as shown in Figure [1](#S1.F1 "Figure 1 ‣ 1 Introduction ‣ Towards Universal Khmer Text Recognition"), remains technically challenging. Consequently, progress in Khmer scene text recognition, and particularly in handwritten text recognition, has been severely limited by the lack of high-quality, real-world training and benchmark datasets.

Due to the non-uniform distribution of Khmer text recognition data across different modalities (more printed document datasets and less scene and handwritten datasets), most previous methods [[3](#bib.bib3), [14](#bib.bib14), [4](#bib.bib4)] have been specifically designed and trained to recognize a single text modality. As a result, cross-modality learning is either not exploited at all or, at best, limited to pre-trained weight initialization [[4](#bib.bib4)]. Moreover, deploying multiple modality-specific models results in significant memory overhead and requires routing each input image to the appropriate model, making it unsuitable or error-prone for an end-to-end OCR pipeline. Conversely, training a unified Khmer text recognition model on a combined dataset spanning all modalities with unequal proportions often leads to degraded performance on underrepresented modalities (i.e., handwritten and scene texts).

To achieve robust recognition performance across all text modalities, this paper proposes a universal Khmer text recognition framework (UKTR) capable of handling diverse text modalities. This is achieved through a novel modality-aware adaptive feature selection (MAFS) technique, which dynamically selects the most relevant visual features required for accurately recognizing text across different modalities. In addition, the proposed UKTR framework employs a joint connectionist temporal classification (CTC) [[19](#bib.bib19)] and Transformers-based decoder [[18](#bib.bib18)] to generate text in a non-autoregressive (i.e., generating all tokens in parallel) and autoregressive manner (i.e., generating one token at a time), respectively. The two decoders present a latency-accuracy trade-off within the same model, with the CTC decoder being faster but less accurate and the Transformer-based decoder being slower but more accurate.

To facilitate robust training and evaluation of the proposed UKTR framework, we construct the first joint general Khmer scene and handwritten text datasets and benchmarks, which will serve as a valuable resource for the research community beyond this work. Experimental results demonstrate that the proposed UKTR model achieves state-of-the-art (SoTA) performance on this new multi-modality and existing benchmarks.

Our contributions can be summarized as follows:

1. 1.

   We propose the UKTR framework that recognizes Khmer text across printed, scene, and handwritten modalities, robustly. The proposed framework is based on a novel MAFS technique that adaptively selects the most relevant visual features required for accurate text recognition across different modalities.
2. 2.

   Our UKTR model supports both non-autoregressive and autoregressive text generation, enabling a flexible trade-off between latency and accuracy during inference.
3. 3.

   We construct the first joint general Khmer scene and handwritten text datasets and benchmarks.
4. 4.

   Our proposed UKTR model achieves SoTA performance on the new multi-modality and existing benchmarks.

## 2 Related Work

![Refer to caption](images/fig_04.png)

Figure 2: Sample Khmer text layout (with permission [[8](#bib.bib8)].) Blue: consonant subscript. Green: base consonant. Orange: dependent vowel. Purple: diacritic. Best viewed in color.

Khmer is a complex abugida writing system with a large inventory of characters, including consonants (base and subscript forms), dependent vowels, independent vowels, and diacritics [[1](#bib.bib1)], as illustrated in Figure [2](#S2.F2 "Figure 2 ‣ 2 Related Work ‣ Towards Universal Khmer Text Recognition"). Khmer text is written from left to right with optional spaces. Characters are often stacked by attaching subscripts to a base consonant, forming character clusters with ligatures [[1](#bib.bib1)]. Such complex stacking structures pose significant challenges for accurate character recognition.

Compared with Latin-based languages, Khmer is a low-resource and low-attention language, with limited research and publicly available datasets. Nonetheless, over the past decade, deep learning-based approaches have been proposed to advance Khmer text recognition, particularly for the printed text modality. Prior to the deep learning era, Khmer OCR methods primarily focused on isolated character recognition, employing wavelet-based feature descriptors [[7](#bib.bib7)] and support vector machine (SVM) classifiers [[6](#bib.bib6)]. The performance and generalization capabilities of these classical machine learning approaches were significantly limited.

For printed documents and synthetic scene text modalities, Buoy et al. [[2](#bib.bib2)] introduced a sequence-to-sequence (seq2seq) Khmer textline recognition framework with an attention mechanism, consisting of a convolutional visual feature extractor and an autoregressive decoder based on a gated recurrent unit (GRU) for character decoding. Buoy et al. [[1](#bib.bib1)] extended this work by employing a 2D visual feature extractor to enhance feature representation and a Transformers-based decoder [[18](#bib.bib18)] to improve character decoding performance. Their models were trained on large-scale synthetically generated document and scene text datasets. Similarly, Keo et al. [[25](#bib.bib25)] trained both CTC-based and attention-based Khmer text recognition models using synthetic word-level training images. Since Khmer textlines can be very long and the decoding process is prone to attention misalignment, Buoy et al. [[8](#bib.bib8)] proposed a new recognition approach based on a partially autoregressive (PAR) decoder. While previous methods treat individual characters as atomic units, the authors introduced a non-autoregressive framework that generates text at the character cluster level, significantly reducing decoding time while maintaining recognition accuracy. In addition, off-the-shelf OCR systems such as Surya-OCR [[10](#bib.bib10)], Tesseract-OCR [[11](#bib.bib11)], and emerging multimodal models, including DeepSeek-OCR (v1 and v2) [[12](#bib.bib12), [13](#bib.bib13)], are also capable of recognizing Khmer text for certain fonts. Among these, Tesseract-OCR has served as a strong baseline for Khmer OCR.

For the real scene text modality, Nom et al. [[3](#bib.bib3)] published the first real-world Khmer scene text dataset, named KhmerST, comprising images captured using smartphone cameras. The dataset was designed to support both text detection and recognition tasks. For text recognition, they fine-tuned a Transformers-based OCR (TrOCR) [[24](#bib.bib24)] model, achieving superior performance compared to Tesseract-OCR on Khmer text. Furthermore, Nom et al. [[5](#bib.bib5)] introduced an expanded version of the dataset, called WildKhmerST, which contains more diverse and challenging real-world samples. Nom et al. [[4](#bib.bib4)] subsequently investigated cross-lingual learning strategies for Khmer text recognition by exploring various pre-trained visual encoders and language decoders, demonstrating significant improvements in both recognition accuracy and generalization capability.

For the handwritten text modality, previous research has been largely limited to isolated character recognition [[15](#bib.bib15)] and short-word recognition [[14](#bib.bib14)], primarily focusing on historical palm-leaf manuscripts. Recently, Ngin et al. [[26](#bib.bib26)] constructed a Khmer online handwriting dataset that is used for Khmer writer verification purposes. Consequently, Khmer handwritten text recognition, particularly for modern Khmer, remains relatively underexplored.

In summary, current Khmer OCR research primarily focuses on developing modality-specific models. However, training separate models for each modality prevents cross-modality transfer learning, which could otherwise benefit modalities with limited data. In an end-to-end OCR pipeline, deploying separate models for each input modality results in significant memory overhead and increases the likelihood of errors, as each input must be routed to the appropriate model. Therefore, in this paper, we propose a holistic approach to Khmer text recognition, aiming to accurately recognize Khmer text across all modalities. We address this challenge from both the dataset and model architecture perspectives.

## 3 Methodology

### 3.1 Proposed Universal Khmer Text Recognition Framework (UKTR)

![Refer to caption](images/fig_05.png)

Figure 3: The proposed UKTR framework.

The proposed UKTR framework, as shown in Figure [3](#S3.F3 "Figure 3 ‣ 3.1 Proposed Universal Khmer Text Recognition Framework (UKTR) ‣ 3 Methodology ‣ Towards Universal Khmer Text Recognition"), is designed to robustly recognize Khmer text across multiple modalities. It supports text generation in both non-autoregressive (NAR) and autoregressive (AR) modes. The architecture comprises a base convolutional visual encoder, a modality-aware adaptive feature selector, a CTC-based NAR decoder, and a Transformers-based AR decoder.

### 3.2 Visual Encoder

The visual encoder is designed to extract the essential visual features required for accurate character recognition. Following [[8](#bib.bib8)], our visual encoder consists of a base convolutional network for visual feature extraction, followed by a Transformers-based encoder to capture sequential dependencies.

Mathematically, the visual encoder can be expressed as

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{F} $$ | $$ \displaystyle=\operatorname{\mathrm{CNN}}(\boldsymbol{I}) $$ |  | (1) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{G} $$ | $$ \displaystyle=\operatorname{\mathrm{TR}\_{ENC}}(\boldsymbol{F}) $$ |  | (2) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{G\_{1D}} $$ | $$ \displaystyle=\operatorname{\mathrm{HPOOLING}}(\boldsymbol{G}), $$ |  | (3) |

where $\operatorname{\mathrm{CNN}}$ and $\operatorname{\mathrm{TR}\_{ENC}}$ are the base convolutional feature extractor and the Transformers encoder network, respectively. $\boldsymbol{I}$ is the input RGB image, $\boldsymbol{F}$ and $\boldsymbol{G}$ are 2D feature maps with a depth of $d$. Since the CTC decoder expects 1D feature maps, $\operatorname{\mathrm{HPOOLING}}$ is used to average the 2D feature maps over the height dimension.

The base $\operatorname{\mathrm{CNN}}$ feature extractor consists of six sequential ResNet blocks with increasing channel dimensions from 32 to 512, where each block is formed by 1×1 and/or 3×3 convolutions repeated multiple times. Spatial downsampling by a factor of $(2,2)$ is applied in ResNet-Blocks 1 and 4, while the remaining blocks preserve the spatial resolution. The $\operatorname{\mathrm{TR}\_{ENC}}$ network uses an embedding dimension ($d$) of 512, with three stacked encoder layers, eight attention heads, a dropout rate of 0.1, and a feed-forward network dimension of 2048 ($4\times d$). The visual encoder’s model size and complexity are given in Table [1](#S3.T1 "Table 1 ‣ 3.2 Visual Encoder ‣ 3 Methodology ‣ Towards Universal Khmer Text Recognition").

Table 1: The visual encoder’s complexity and model size. Params: model parameters. Flops: floating operations on an input of $32\times 116$ pixels.

|  |  |  |
| --- | --- | --- |
| Name | Params. | Flops |
| ResNet backbone (visual features) | 13.0M | 3.2G |
| Transformers encoder (sequential features) | 9.5M | 2.2G |
| Total | 22.5M | 5.4G |

### 3.3 Modality-Aware Adaptive Feature Selector (MAFS)

To enable the proposed framework to robustly recognize Khmer text across different modalities, we introduce a modality-aware adaptive feature selector, which consists of three components: modality router, modality adapter, and multi-modality aggregator. Mathematically, the modality-aware adaptive feature selector can be expressed as

|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{z} $$ | $$ \displaystyle=\operatorname{\mathrm{GPOOLING}}(\boldsymbol{G}) $$ |  | (4) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{r} $$ | $$ \displaystyle=\operatorname{\mathrm{ROUTER}}(\boldsymbol{z}) $$ |  | (5) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{H} $$ | $$ \displaystyle=\operatorname{\mathrm{ADAPTER}}(\boldsymbol{G}) $$ |  | (6) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{H\_{1D}} $$ | $$ \displaystyle=\operatorname{\mathrm{ADAPTER}}(\boldsymbol{G\_{1D}}) $$ |  | (7) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{U} $$ | $$ \displaystyle=H\cdot\boldsymbol{r} $$ |  | (8) |
|  |  |  |  |  |
| --- | --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{U\_{1D}} $$ | $$ \displaystyle=H\_{1D}\cdot\boldsymbol{r}, $$ |  | (9) |

where $\operatorname{\mathrm{GPOOLING}}$ is an average global pooling operator, which takes $\boldsymbol{G}$ and returns an average vector $\boldsymbol{z}\in R^{d}$. $\operatorname{\mathrm{ROUTER}}$ is the router network, whick takes $\boldsymbol{z}$ and returns a probability vector $\boldsymbol{r}\in R^{n}$ over $n$ text modalities (default: 5). $\operatorname{\mathrm{ADAPTER}}$ is a feature projection network with a default project dimension ($p$) of 128, which takes $\boldsymbol{G}$ and $\boldsymbol{G\_{1D}}$ and returns $\boldsymbol{H}$ and $\boldsymbol{H\_{1D}}$, respectively. $\boldsymbol{U\_{1D}}$ and $\boldsymbol{U}$ are the modality-aware adaptive features, which are marginalized over all modality sources, for the CTC and Transformers decoders, respectively.

As shown in Figure [4](#S3.F4 "Figure 4 ‣ 3.3 Modality-Aware Adaptive Feature Selector (MAFS) ‣ 3 Methodology ‣ Towards Universal Khmer Text Recognition"), the role of the $\operatorname{\mathrm{ADAPTER}}$ is to adapt visual features to different modalities (five adapters are used by default). Since the input modality is not known in advance and is not assumed to be available, the $\operatorname{\mathrm{ROUTER}}$ estimates the probability distribution over all modalities. Based on this probability distribution, the adapted features are combined accordingly. This design eliminates the need for prior knowledge of the image modality and is therefore well suited for real-world deployment.

Although there are three discrete modalities, document, scene, and handwritten, real images rarely belong to only one modality. Instead, they can be represented within a simplex spanning these three modalities. For example, a text image may be both handwritten and scene simultaneously. By default, we set this hyperparameter ($n$) to five.

(a) The $\operatorname{\mathrm{ROUTER}}$ network.

(b) The $\operatorname{\mathrm{ADAPTER}}$ network.

Figure 4: The designs of the $\operatorname{\mathrm{ROUTER}}$ and $\operatorname{\mathrm{ADAPTER}}$ networks.

### 3.4 Text Decoders

To support both non-autoregressive (NAR) and autoregressive (AR) decoding within the same UKTR model, we incorporate both CTC and Transformers-based decoders. The CTC decoder aligns the $\boldsymbol{U\_{1D}}$ feature maps with the target sequence $\boldsymbol{Y}$ by minimizing a CTC loss ($\boldsymbol{l\_{CTC}}$) between the predicted token distributions $\hat{\boldsymbol{Y}}\_{CTC}$, where $y\_{i}\in\mathbb{R}^{c}$ ($c$ is the number of unique tokens), and $\boldsymbol{Y}$.

The Transformers decoder converts the $\boldsymbol{H}$ feature maps along with the context vector (i.e., $\boldsymbol{Y}$ shifted one token to the right) into $\hat{\boldsymbol{Y}}\_{TR}$, where $y\_{i}\in\mathbb{R}^{c}$. It is trained by minimizing the cross-entropy loss ($\boldsymbol{l\_{TR}}$) between $\hat{\boldsymbol{Y}}\_{TR}$ and $\boldsymbol{Y}$. The Transformers decoder consists of three stacked layers with an embedding dimension ($d$) of 512, 8 attention heads, a feed-forward network dimension of 2048, and a dropout rate of 0.1. Following Buoy et al. [[8](#bib.bib8)], a masking ratio of 30% is applied. The Transformers decoder’s complexity and model size are given in Table [2](#S3.T2 "Table 2 ‣ 3.4 Text Decoders ‣ 3 Methodology ‣ Towards Universal Khmer Text Recognition").

As for the tokenizer, we extended the same Khmer character cluster tokenizer [[8](#bib.bib8)] by adding case-sensitive English characters, numbers, and symbols. The number of unique tokens ($c$) is 11,899. Mathematically, the total loss can be expressed as

|  |  |  |  |
| --- | --- | --- | --- |
|  | $$ \displaystyle\boldsymbol{l\_{Total}}=\boldsymbol{l\_{CTC}}+\boldsymbol{l\_{TR}}. $$ |  | (10) |

Table 2: The Transformers decoder’s complexity and model size. Flops: floating operations on an input of $32\times 116$ pixels.

|  |  |  |
| --- | --- | --- |
| Name | Params. | Flops |
| Transformers decoder (AR decoding) | 24.08M | 0.82G |

## 4 Datasets

Previous methods [[2](#bib.bib2), [1](#bib.bib1), [9](#bib.bib9), [8](#bib.bib8)] have primarily relied on synthetic training data, as it is technically convenient to generate large-scale datasets. In contrast, training data for scene and handwritten text modalities remain scarce for the Khmer script. In the following subsections, we first describe the existing publicly available datasets, followed by a description of our newly developed datasets designed to address the gaps in Khmer scene and handwritten text data.

#### Existing Datasets

Here are the existing available Khmer text recognition datasets:

* •

  Buoy et al. [[1](#bib.bib1)]’s Synthetic Document and Scene Textline Data: Buoy et al. [[1](#bib.bib1)] synthetically generated approximately 2.8 million document and scene textline images, comprising 1.5 million document images and 1.3 million scene images, using 11 commonly used Khmer fonts.
* •

  KHOB [[23](#bib.bib23)]: KHOB is a collection of Khmer textline images manually cropped from scanned low-resolution Khmer PDF documents. The processed dataset [[8](#bib.bib8)] contains 1,318 textline samples.
* •

  SynthText [[22](#bib.bib22)]: 70,000 textline images were extracted from 10,000 synthetically generated Khmer identity card images.
* •

  Long et al. [[20](#bib.bib20)]’s HierText Data: This dataset includes training (8,281 images), validation (1,724 images), and test (1,634 images) sets, with annotations for both Latin printed and handwritten textlines and words. After cropping into textlines and removing vertical texts from the training and validation sets, the dataset contains approximately 518,726 images.
* •

  Nom et al. [[3](#bib.bib3)]’s KhmerST: This dataset contains real Khmer scene text images, mostly logos and billboards, captured in natural scenes (both indoor and outdoor). It includes a mixture of short words and long text
  lines. The dataset originally comprised 1,544 manually annotated images, yielding a total of 3,237 cropped text images. The processed KhmerST dataset [[8](#bib.bib8)] contains 3,022 text images. The dataset is particularly challenging due to complex imaging conditions and diverse artistic fonts.
* •

  Nom et al. [[5](#bib.bib5)]’s WildKhmerST: This dataset represents an expanded version of KhmerST, containing 29,601 annotated textlines from 10,000 images captured in diverse public locations across Cambodia, such as streets, signboards, supermarkets, and commercial areas. It includes challenging text samples, including artistic, blurred, low-light, curved, and occluded text, as well as text embedded in complex backgrounds.
* •

  Soy [[21](#bib.bib21)]’s Khmer Handwritten Data (KH): This dataset contains approximately 4.2k handwritten and printed Khmer and Latin textline images. It is divided into training (3,991 images) and evaluation (211 images) sets.

![Refer to caption](images/fig_06.jpg)

(a) scene (synthetic)

![Refer to caption](images/fig_07.jpg)

(b) document (synthetic)

![Refer to caption](images/fig_08.jpg)

(c) scene (real, Latin)

![Refer to caption](images/fig_09.jpg)

(d) scene (real)

![Refer to caption](images/fig_10.jpg)

(e) handwritten

Figure 5: Sample cropped images from the existing datasets. (a) Buoy et al. [[1](#bib.bib1)]. (b) KHOB. (c) HierText. (d) KhmerST.

The summary of the existing datasets and sample preview images are provided in Table [3](#S4.T3 "Table 3 ‣ Document, Scene & Handwritten, and Evaluation Datasets ‣ 4 Datasets ‣ Towards Universal Khmer Text Recognition") and Figure [5](#S4.F5 "Figure 5 ‣ Existing Datasets ‣ 4 Datasets ‣ Towards Universal Khmer Text Recognition"), respectively.

#### New Datasets in this Study

: To address the limited availability of Khmer scene and handwritten text images, we introduce two new datasets for these modalities, as described below:

* •

  General Khmer Scene Text Data (GKST): We manually annotated 4,221 Khmer scene text images. Similar to the KhmerST and WildKhmerST datasets, these images were captured using smartphone cameras under general indoor and outdoor conditions, exhibiting natural distortions and perspective transformations. owever, a key distinction is that we started with general scene images and annotated the text within them. In contrast, the KhmerST and WildKhmerST datasets contain focused, close-up text images, as shown in Figure [6](#S4.F6 "Figure 6 ‣ New Datasets in this Study ‣ 4 Datasets ‣ Towards Universal Khmer Text Recognition"). The dataset is divided into train (4,009 images) and evaluation (212 images) sets.
* •

  General Khmer Handwritten Text Data (KHT): Similarly, we manually annotated 14,168 Khmer handwritten text images from diverse sources, including handwritten birth certificates, exam papers, and notes, as shown in Figure [7](#S4.F7 "Figure 7 ‣ New Datasets in this Study ‣ 4 Datasets ‣ Towards Universal Khmer Text Recognition"). The dataset is divided into training (13,457 images) and evaluation (711 images) sets.

![Refer to caption](images/fig_11.jpg)

(a) WildKhmerST

![Refer to caption](images/fig_12.jpg)

(b) GKST (our)

Figure 6: Sample images from the WildKhmerST dataset and our GKST dataset.

![Refer to caption](images/fig_13.jpeg)

(a) handwritten text on paper

![Refer to caption](images/fig_14.png)

(b) handwritten text on whiteboard

Figure 7: Sample images from our KHT dataset.

![Refer to caption](images/fig_15.jpg)

(a) scene (real)

![Refer to caption](images/fig_16.jpg)

(b) handwritten (real)

Figure 8: Sample cropped images from our new datasets.

The summary of the new datasets and sample preview images are provided in Table [3](#S4.T3 "Table 3 ‣ Document, Scene & Handwritten, and Evaluation Datasets ‣ 4 Datasets ‣ Towards Universal Khmer Text Recognition") and Figure [8](#S4.F8 "Figure 8 ‣ New Datasets in this Study ‣ 4 Datasets ‣ Towards Universal Khmer Text Recognition"), respectively.

#### Document, Scene & Handwritten, and Evaluation Datasets

:

We categorize the above datasets into three groups according to their primary modality as follows:

* •

  Document (D): The datasets in this group are primarily synthetic but large-scale, with the exception of the Latin HierText dataset. This group includes Buoy et al. [[1](#bib.bib1)], SynthText [[22](#bib.bib22)], and HierText [[20](#bib.bib20)]. The objective of this group is to learn visual representations of both Khmer and Latin scripts from large-scale printed document text data.
* •

  Scene & Handwritten (S&H): The datasets in this group consist of real data sources, primarily comprising scene and handwritten text. The group includes WildKhmerST [[5](#bib.bib5)], the training sets of Soy [[21](#bib.bib21)], and our newly collected datasets.
* •

  Evaluation: To maintain consistency with the previous methods, the evaluation group includes the KhmerST [[3](#bib.bib3)] dataset (S), the KHOB [[23](#bib.bib23)] dataset (D), the evaluation sets of KH [[21](#bib.bib21)] (D&H), and our newly introduced GKHST and KHT datasets (S&H).

Table 3: Summary of datasets, sizes, usage, and modalities.

|  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dataset | Train | Eval | Training (D) | Adapting (S&H) | Eval | Doc | Scene | Handwritten |
| Buoy et al. [[1](#bib.bib1)] | 2.8M | – | ✓ | – | – | ✓ | ✓ | – |
| KHOB [[23](#bib.bib23)] | – | 1,318 | – | ✓ | ✓ | ✓ | – | – |
| SynthText [[22](#bib.bib22)] | 70k | – | ✓ | – | – | ✓ | – | – |
| HierText [[20](#bib.bib20)] | 518,726 | – | ✓ | – | – | – | ✓ | ✓ |
| KhmerST [[3](#bib.bib3)] | – | 3,022 | – | ✓ | ✓ | – | ✓ | – |
| WildKhmerST [[5](#bib.bib5)] | 29,601 | – | – | ✓ | – | – | ✓ | – |
| KH [[21](#bib.bib21)] | 3,991 | 211 | – | ✓ | ✓ | ✓ | – | ✓ |
| GKST (ours) | 4,009 | 212 | – | ✓ | ✓ | – | ✓ | – |
| KHT (ours) | 13,457 | 711 | – | ✓ | ✓ | – | – | ✓ |

## 5 Experiments, Results, and Discussion

### 5.1 Experimental Setup

The UKTR models were first trained on the large-scale document (D group) datasets to learn robust visual representations of Khmer and Latin characters. During this phase, a cyclic learning rate schedule was employed, with a minimum value of $10^{-5}$ and a maximum of $10^{-4}$. This training phase lasted five full epochs with a batch size of 32 images.

The trained UKTR models then underwent a modality-adapting training phase on the scene & document (S&H group) datasets across different modalities for 50 epochs. During this phase, a lower cyclic learning rate schedule was employed, with a minimum value of $10^{-6}$ and a maximum of $10^{-5}$. In both phases, the Adam optimizer was used, with a gradient clipping value of 50.

To prevent the models from underperforming on printed document text images during the modality-adapting training phase, we sampled an equal number of document images and mixed them with the S&H images. This mixing strategy, together with the proposed MAFS module, enables the models to maintain robustness across all text modalities.

### 5.2 Results and Discussion

In terms of evaluation metrics, only character error rate (CER) is reported for evaluating Khmer text recognition performance in the subsequent analyses, as Khmer is an unsegmented script (i.e., it has no explicit word boundaries).

#### Recognition Performance of the UKTR models

Table [4](#S5.T4 "Table 4 ‣ Recognition Performance of the UKTR models ‣ 5.2 Results and Discussion ‣ 5 Experiments, Results, and Discussion ‣ Towards Universal Khmer Text Recognition") presents the recognition accuracy comparisons of our UKTR models against previous methods across evaluation datasets of different modalities. The results show that our models (UKTR (D + S&H)) outperform previous methods by a significant margin on all evaluation datasets except KHOB. Specifically, our best model using the Transformers decoder achieved CERs of 2.37%, 2.19%, 4.11%, 3.34%, and 6.10% on the KHOB, KhmerST, KH, GKHST, and KHT datasets, respectively.

On the KHOB dataset (D), our best model marginally underperformed compared to Buoy et al. [[8](#bib.bib8)], which achieved a CER of 2.13%. This is because their model, with its dedicated Transformers decoder, was specifically optimized and trained for recognizing printed document texts. In contrast, our UKTR models, employing both joint CTC and Transformers decoders, were trained and optimized to recognize Khmer text across multiple modalities.

For our UKTR models, comparing the Transformers decoder with the CTC decoder shows that the former moderately outperforms the latter. Specifically, the CER improvements achieved by the Transformers decoder are 0.90%, 0.83%, 1.78%, 1.07%, and 3.42% on the KHOB, KhmerST, KH, GKHST, and KHT datasets, respectively. These results highlight the important role of language modeling enabled by the Transformers decoder in Khmer character recognition. However, these gains come at the cost of increased recognition latency, since the CTC decoder generates all tokens simultaneously, whereas the Transformers decoder generates tokens sequentially, one at a time.

For our UKTR models, comparing the general training phase (i.e.,UKTR (D Only)) using the synthetic document datasets only with the modality-adapting training phase (UKTR (D + S&H)) using both real scene and handwritten datasets shows that the modality-adapted models achieve significantly lower CERs across all evaluation datasets. This demonstrates that our modality-adapting strategy successfully retains general training capabilities (for printed document recognition) while simultaneously acquiring new capabilities for additional modalities (handwritten and scene text). This is facilitated by the proposed MAFS module, which is modality-aware and can adaptively select visual features based on the specific text modality. The ablation study of the proposed MAFS module will be discussed in the next subsection.

In summary, our UKTR models achieve SoTA recognition performance across all modalities, including document, scene, and handwritten texts. The same UKTR models can be configured to perform both autoregressive and non-autoregressive decoding.

Table 4: Character error rates (CER) on the evaluation datasets of different modalities (D,S,&H). \* : model-specific tokenizer. Char.: character. KCC: Khmer character cluster. Bold: best. *Italic*: second best.

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  | Dec. | Tok. | KHOB(D) | KhmerST(S) | KH(D,H) | GKST(S) | KHT(H) |
| Tesseract-OCR [[11](#bib.bib11)] | CTC | Char. | 9.19 | 40.96 | – | – | – |
| Surya-OCR [[10](#bib.bib10)] | Tr. | \* | 17.69 | 43.21 | – | – | – |
| Buoy et al. [[1](#bib.bib1)] | Tr. | Char. | 3.03 | – | – | – | – |
| Buoy et al. [[9](#bib.bib9)] | CTC | KCC | 2.33 | – | – | – | – |
| Nom et al. [[3](#bib.bib3)] | Tr. | \* | – | 17.00 | – | – | – |
| Soy et al. [[21](#bib.bib21)] | Tr. | \* | – | – | 17.00 | – | – |
| Buoy et al. [[8](#bib.bib8)] | Tr. | KCC | 2.13 | 7.01 | – | – | – |
| UKTR (D Only) | CTC | KCC | 2.70 | 10.06 | 32.96 | 10.50 | 45.90 |
| UKTR (D Only) | Tr. | KCC | 2.55 | 14.34 | 36.30 | 15.26 | 52.52 |
| UKTR (D + S&H) | CTC | KCC | 2.46 | *3.02* | *5.89* | *4.41* | *9.52* |
| UKTR (D + S&H) | Tr. | KCC | *2.37* | 2.19 | 4.11 | 3.34 | 6.10 |

#### Ablation Study of the MAFS Module

To evaluate the robustness of the proposed MAFS module, we established a baseline model in which the module was removed. Table [5](#S5.T5 "Table 5 ‣ Ablation Study of the MAFS Module ‣ 5.2 Results and Discussion ‣ 5 Experiments, Results, and Discussion ‣ Towards Universal Khmer Text Recognition") compares the CERs of models with and without the MAFS module. The results show that removing the MAFS module leads to a significant degradation in modality-adapting performance across all text modalities, for both decoder types. This occurs because, during modality-adapting training, the model without the MAFS module struggles to learn the relevant visual features required to accurately recognize Khmer text for a given input modality. Consequently, the model fails to retain its general training capabilities (for printed document text recognition) and is unable to acquire new capabilities for scene and handwritten text modalities.

Table 5: Character error rates (CER) w/ and w/o the MAFS module. \* : model-specific tokenizer. Char.: character. KCC: Khmer character cluster. Bold: best. *Italic*: second best.

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  | Decoder | Tokenizer | KHOB | KhmerST | KH | GKST | KHT |
| UKTR w/o MAFS (D + S&H) | CTC | KCC | 3.85 | 4.30 | 8.17 | 6.15 | 11.89 |
| UKTR w/o MAFS (D + S&H) | Tr. | KCC | 3.93 | 5.48 | 5.84 | 5.39 | *7.66* |
| UKTR w/ MAFS (D + S&H) | CTC | KCC | *2.46* | *3.02* | *5.89* | *4.41* | 9.52 |
| UKTR w/ MAFS (D + S&H) | Tr. | KCC | 2.37 | 2.19 | 4.11 | 3.34 | 6.10 |

#### Effect of the Number of Modality Sources

The $\operatorname{\mathrm{ROUTER}}$ network estimates a probability distribution over modality sources ($n=5$). To evaluate the impact of this choice, we also considered two baseline cases with $n=3$ and $n=8$.

Table [6](#S5.T6 "Table 6 ‣ Effect of the Number of Modality Sources ‣ 5.2 Results and Discussion ‣ 5 Experiments, Results, and Discussion ‣ Towards Universal Khmer Text Recognition") indicates that the impact of the number of modality sources ($n$) on performance is subtle and dataset-dependent. Setting $n=3$ slightly improves recognition on KHOB, KhmerST, GKHST, and KHT, but slightly reduces accuracy on KH. Increasing $n$ to eight yields minor gains on KHOB at the expense of other datasets. Overall, $n=3$ and $n=5$ provide essentially equivalent performance.

Table 6: Character error rates (CER) for $n=3$, $n=5$, and $n=8$. \* : model-specific tokenizer. Char.: character. KCC: Khmer character cluster. Bold: best. *Italic*: second best.

|  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  | Decoder | Tokenizer | KHOB | KhmerST | KH | GKST | KHT |
| UKTR ($n=3$, D + S&H) | CTC | KCC | 2.43 | 3.03 | 7.12 | 4.57 | 9.87 |
| UKTR ($n=3$, D + S&H) | Tr. | KCC | *2.29* | 2.12 | 5.17 | 2.99 | 5.82 |
| UKTR ($n=5$, D + S&H) | CTC | KCC | 2.46 | 3.02 | 5.89 | 4.41 | *9.52* |
| UKTR ($n=5$, D + S&H) | Tr. | KCC | 2.37 | *2.19* | 4.11 | *3.34* | *6.10* |
| UKTR ($n=8$, D + S&H) | CTC | KCC | 2.45 | 3.09 | 6.50 | 4.79 | 9.71 |
| UKTR ($n=8$, D + S&H) | Tr. | KCC | 2.07 | 2.31 | *4.67* | 3.78 | 6.44 |

#### Qualitative Assessment

Figure [9](#S5.F9 "Figure 9 ‣ Qualitative Assessment ‣ 5.2 Results and Discussion ‣ 5 Experiments, Results, and Discussion ‣ Towards Universal Khmer Text Recognition") presents qualitative comparisons between the ground-truth texts and the model predictions obtained using the CTC and Transformer decoders for several randomly selected input images. Consistent with the quantitative results, predictions from the Transformer decoder are generally more accurate than those from the CTC decoder. Except for a highly blurry input image (fourth row), the Transformer decoder successfully extracts the correct text across all modalities. In contrast, the CTC decoder tends to struggle when the input images are either severely blurred (fourth row) or contain complex backgrounds (sixth row) or with complex handwritten text (second row).

![Refer to caption](images/fig_17.png)

(a) image

(b) ground-truth

(c) CTC

(d) Transformers

Figure 9: Sample images, ground-truth texts, and model predictions (CTC vs. Transformers).

## 6 Limitations and Future Work

We identify the following limitations associated with this study and future directions as follows:

1. 1.

   The $\operatorname{\mathrm{ROUTER}}$ network is trained by minimizing the overall recognition loss ($\boldsymbol{l\_{Total}}$) rather than any modality-specific supervision loss. Thus, future research should introduce an explicit modality supervision loss to enable the $\operatorname{\mathrm{ROUTER}}$ network to learn the labelled modality distributions.
2. 2.

   Although the UKTR model is trained by jointly optimizing two decoders, CTC and Transformers, the choice of decoder during inference is independent of the input text image. Future research could explore a decoder router network that dynamically selects the most suitable decoder for a given image, optimizing both latency and accuracy.

## 7 Conclusions

This paper presented a UKTR framework capable of recognizing Khmer text across multiple modalities, including document, scene, and handwritten texts. To address the limited availability of Khmer scene and handwritten training data and benchmarks, we introduced new datasets for these modalities. Experimental results demonstrate that the proposed UKTR models achieved SoTA recognition performance on the benchmark datasets.

## References

* [1]
  Buoy, R., Iwamura, M., Srun, S. & Kise, K. Toward a low-resource non-latin-complete baseline: an exploration of khmer optical character recognition. IEEE Access. 11 pp. 128044-128060 (2023)
* [2]
  Buoy, R., Taing, N., Chenda, S. & Kor, S. Khmer printed character recognition using attention-based Seq2Seq network. Ho Chi Minh City Open University Journal Of Science-Engineering And Technology. pp. 3-16 (2022)
* [3]
  Nom, V., Bakkali, S., Luqman, M., Coustaty, M. & Ogier, J. KhmerST: a low-resource khmer scene text detection and recognition benchmark. Proceedings Of The Asian Conference On Computer Vision. pp. 1777-1792 (2024)
* [4]
  Nom, V., Keo, S., Bakkali, S., Luqman, M., Coustaty, M. & Ogier, J. Cross-Lingual Learning for Low-Resource Khmer Scene Text Detection and Recognition. International Conference On Document Analysis And Recognition. pp. 347-365 (2025)
* [5]
  Nom, V., Keo, S., Bakkali, S., Luqman, M., Coustaty, M., Rossinyol, M. & Ogier, J. WildKhmerST: a comprehensive dataset and benchmark for khmer scene text detection and recognition in the wild. International Conference On Document Analysis And Recognition. pp. 351-368 (2025)
* [6]
  Sok, P. & Taing, N. Support vector machine (SVM) based classifier for khmer printed character-set recognition. Signal And Information Processing Association Annual Summit And Conference (APSIPA), 2014 Asia-Pacific. pp. 1-9 (2014)
* [7]
  Chey, C., Kumhom, P. & Chamnongthai, K. Khmer printed character recognition by using wavelet descriptors. International Journal Of Uncertainty, Fuzziness And Knowledge-Based Systems. 14, 337-350 (2006)
* [8]
  Buoy, R., Chenda, S., Taing, N., Kong, M., Iwamura, M. & Kise, K. Addressing the attention drift problem for khmer long textline recognition: R. Buoy et al.. International Journal On Document Analysis And Recognition (IJDAR). pp. 1-26 (2025)
* [9]
  Buoy, R., Iwamura, M., Srun, S. & Kise, K. Language-aware non-autoregressive khmer textline recognition. International Conference On Pattern Recognition And Artificial Intelligence. pp. 339-353 (2024)
* [10]
  Paruchuri, V. & Team, D. Surya: A lightweight document OCR and analysis toolkit. (2025), https://github.com/VikParuchuri/surya, GitHub repository
* [11]

  Google,
  Tesseract OCR Engine,
  https://github.com/tesseract-ocr/tesseract,
  accessed: Feb. 16, 2026.
* [12]
  Wei, H., Sun, Y. & Li, Y. Deepseek-ocr: Contexts optical compression. ArXiv Preprint ArXiv:2510.18234. (2025)
* [13]
  Wei, H., Sun, Y. & Li, Y. DeepSeek-OCR 2: Visual Causal Flow. ArXiv Preprint ArXiv:2601.20552. (2026)
* [14]
  Valy, D., Verleysen, M., Chhun, S. & Burie, J. Character and text recognition of khmer historical palm leaf manuscripts. 2018 16th International Conference On Frontiers In Handwriting Recognition (ICFHR). pp. 13-18 (2018)
* [15]
  Annanurov, B. & Noor, N. A compact deep learning model for Khmer handwritten text recognition. IAES International Journal Of Artificial Intelligence. 10, 8938-8938 (2021)
* [16]
  Kaing, H., Ding, C., Utiyama, M., Sumita, E., Sam, S., Seng, S., Sudoh, K. & Nakamura, S. Towards tokenization and part-of-speech tagging for Khmer: Data and discussion. Transactions On Asian And Low-Resource Language Information Processing. 20, 1-16 (2021)
* [17]
  Diaz, D., Qin, S., Ingle, R., Fujii, Y. & Bissacco, A. Rethinking text line recognition models. ArXiv Preprint ArXiv:2104.07787. (2021)
* [18]
  Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A., Kaiser, Ł. & Polosukhin, I. Attention is all you need. Advances In Neural Information Processing Systems. 30 (2017)
* [19]
  Graves, A., Fernández, S., Gomez, F. & Schmidhuber, J. Connectionist temporal classification: labelling unsegmented sequence data with recurrent neural networks. Proceedings Of The 23rd International Conference On Machine Learning. pp. 369-376 (2006)
* [20]
  Long, S., Qin, S., Panteleev, D., Bissacco, A., Fujii, Y. & Raptis, M. Towards End-to-End Unified Scene Text Detection and Layout Analysis. Proceedings Of The IEEE/CVF Conference On Computer Vision And Pattern Recognition. (2022)
* [21]
  Soy, V., Kimly, Y., Malis, L. & Chean, B. Khmer Handwritten OCR using Pretrained TrOCR Architecture. (2024,10), https://www.researchgate.net/publication/385417010\_Khmer\_Handwritten\_OCR\_using\_Pretrained\_TrOCR\_Architecture, Poster presentation
* [22]
  Seanghay SynthKhmer-10k. (Hugging Face,2024), https://huggingface.co/datasets/seanghay/SynthKhmer-10k, Accessed: 2026-02-17
* [23]
  EKYCSolutions Ekycsolutions/Khmer-OCR-benchmark-dataset: A standardized benchmark dataset for Khmer Optical Character Recognition (OCR) engine.. GitHub., https://github.com/EKYCSolutions/khmer-ocr-benchmark-dataset
* [24]
  Li, M., Lv, T., Chen, J., Cui, L., Lu, Y., Florencio, D., Zhang, C., Li, Z. & Wei, F. Trocr: Transformers-based optical character recognition with pre-trained models. Proceedings Of The AAAI Conference On Artificial Intelligence. 37, 13094-13102 (2023)
* [25]
  Keo, S., Coustaty, M., Bakkali, S. & Rossinyol, M. State-of-the-Art Khmer Text Recognition Using Deep Learning Models. ASEAN Conference On Emerging Technologies 2024. (2024)
* [26]
  Ngin, K., Valy, D., Phauk, S., Pin, V., Yin, B. & Ang, S. KhmerWriterID: Toward Robust Khmer Writer Verification Using Deep Learning: CNN, RNN, and Hybrid Approaches. IEEE Access. (2026)
