# IndicPhotoOCR: Bharat Scene Text Dataset & 3-Stage Modular Pipeline

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Bhashini-IITJ | arXiv:2511.23071 (IJDAR 2026)
> - **แหล่งต้นทางออนไลน์:** [https://arxiv.org/abs/2511.23071](https://arxiv.org/abs/2511.23071)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [06_indicphotoocr_2511.23071.pdf](06_indicphotoocr_2511.23071.pdf)
> - **สาระสำคัญและแนวทางประยุกต์ใช้:**
>   - สร้างชุดข้อมูลจริง **BSTD 6,582 ภาพ / 126,292 กรอบ** (ผู้เชี่ยวชาญ 14 คนตลอด 10 เดือน) ร่วมกับ **60.39M คำสังเคราะห์ SynthText**
>   - สถาปัตยกรรม 3 ขั้น: `TextBPN++` (ตรวจกรอบโค้ง/อิสระ 0.77 F1) → `ViT-Base` (แยก 12 ภาษา 80.5%) → `PARSeq` เฉพาะภาษา (`32×128`)
>   - ดันความแม่นยำระดับคำจาก `0.47 → 0.73 WRR` (มาราฐี 0.86, ฮินดี 0.71) ชนะ Tesseract, EasyOCR และ PaddleOCR เดิมในบริบทข้อความป้ายหลายสกุลอักษร

---
# Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding

Anik De
  
Abhirama Subramanyam Penamakuri
  
Rajeev Yadav
  
Aditya Rathore
  
Harshiv Shah
  
Devesh Sharma
  
Sagar Agarwal
  
Pravin Kumar
  
Anand Mishra
Email: [mishra@iitj.ac.in](mailto:)

Affiliation: Indian Institute of Technology Jodhpur, Jodhpur, 342030, Rajasthan, India
  
<https://vl2g.github.io/projects/IndicPhotoOCR/>

###### Abstract

Reading scene text, that is, text appearing in images, has numerous application areas, including assistive technology, search, and e-commerce. Although scene text recognition in English has advanced significantly and is often considered nearly a solved problem, Indian language scene text recognition remains an open challenge. This is due to script diversity, non-standard fonts, and varying writing styles, and, more importantly, the lack of high-quality datasets and open-source models.

To address these gaps, we introduce the Bharat Scene Text Dataset (BSTD) – a large-scale and comprehensive benchmark for studying Indian Language Scene Text Recognition. It comprises more than 100K words that span 11 Indian languages and English, sourced from over 6,582 scene images captured across various linguistic regions of India. The dataset is meticulously annotated and supports multiple scene text tasks, including: (i) Scene Text Detection, (ii) Script Identification, (iii) Cropped Word Recognition, and (iv) End-to-End Scene Text Recognition.
We evaluated state-of-the-art models originally developed for English by adapting (fine-tuning) them for Indian languages. Our results highlight the challenges and opportunities in Indian language scene text recognition. We believe that our dataset represents a significant step toward advancing research in this domain. All our models and data are open source.

###### keywords

Multilingual Scene Text Recognition, Bharat Scene Text Dataset, IndicPhotoOCR

![Refer to caption](images/fig_01.png)

Figure 1: Scene Text Understanding: Case of India. This figure showcases typical street scenes from northern, eastern, western, and southern parts of India, highlighting the country’s vast linguistic diversity. With 11 languages including English commonly featured on signboards, scene text understanding in India presents unique challenges. Scene Text from five languages, namely Hindi, English, Bengali Gujarati and Tamil are shown here. While significant progress has been made in English Scene Text Recognition, *open-source comprehensive effort* for Indian language scene text understanding, including large public datasets and open-source models, are still limited. Our work seeks to address this gap toward advancing the field.

### 1 Introduction

Scene Text Recognition, especially for English, has advanced significantly in the last decade, thanks to a series of efforts on dataset creation [Lucas et al. (2005)](#bib.bib1); [Wang et al. (2011)](#bib.bib2); [Mishra et al. (2012)](#bib.bib3); [Yao et al. (2012)](#bib.bib4); [Karatzas et al. (2013)](#bib.bib5); [Karatzas et al. (2015)](#bib.bib6); [Risnumawan et al. (2014)](#bib.bib7); [Ch’ng and Chan (2017)](#bib.bib8); [Phan et al. (2013)](#bib.bib9); [Nayef et al. (2019)](#bib.bib10)
and model development [Huang et al. (2014)](#bib.bib11); [Shi et al. (2016)](#bib.bib12); [Jaderberg et al. (2016)](#bib.bib13); [Zhou et al. (2017)](#bib.bib14); [He et al. (2018)](#bib.bib15); [Baek et al. (2019)](#bib.bib16); [Shi et al. (2018)](#bib.bib17); [Liu et al. (2020)](#bib.bib18); [Liao et al. (2020)](#bib.bib19); [Wang et al. (2021)](#bib.bib20); [Fang et al. (2021)](#bib.bib21); [Bautista and Atienza (2022)](#bib.bib22); [Fang et al. (2022)](#bib.bib23); [Zhang et al. (2023)](#bib.bib24); [Zhao et al. (2024)](#bib.bib25).
In contrast, scene text recognition for Indian languages has been extremely underexplored and possibly more challenging (refer to Fig. [1](#S0.F1 "Figure 1 ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")). Note that Indian languages are used by more than 1.4 billion people, which is approximately 18% of the global population. Despite its usage and popularity, we observe that scene text recognition in Indian languages lacks a comprehensive benchmark and open-source models, except for some early efforts [Pal et al. (2010)](#bib.bib26); [Mathew et al. (2017)](#bib.bib27); [Dey et al. (2017)](#bib.bib29); [Kakwani et al. (2020)](#bib.bib30); [Gunna et al. (2021)](#bib.bib31); [Lunia et al. (2023)](#bib.bib32); [Vijayan et al. (2025)](#bib.bib33) that laid important groundwork, but did not aim for a comprehensive coverage of tasks or languages. We aim to fill this gap through our work.

To accelerate advancements in Indian Language Scene Text Recognition, we present a comprehensive benchmark called the *Bharat Scene Text Dataset* (BSTD)11
1
India, traditionally known as *Bharat*, reflects the nation’s rich cultural and linguistic diversity, which inspired the naming of our dataset.. The BSTD comprises 6.5K scene images that feature more than 100K words in 11 Indian languages, along with English. These images that are sourced from Wikimedia22
2
<https://www.wikimedia.org/>, span various signboards and accidental background text from different Indian cities and towns, ensuring that the dataset captures the linguistic diversity of India. For each visible text instance in an image, we manually annotate a polygonal bounding region and provide its corresponding transcription. The dataset is publicly available for download33
3
<https://github.com/Bhashini-IITJ/BharatSceneTextDataset>.

The BSTD can be used for the following scene text tasks: (i) scene text detection, (ii) script identification, (iii) cropped word recognition, and (iv) end-to-end scene text recognition. In this work, we benchmark the BSTD using our new pipeline, ![[Uncaptioned image]](images/fig_02.png), which integrates state-of-the-art architectures in its modules. We firmly believe that these benchmarks will help accelerate advancements in Indian language scene text recognition.

Table 1: Comparison of the Bharat Scene Text Dataset (BSTD) with existing scene text datasets. BSTD supports all three core tasks - text detection, script identification, and recognition (and, thereby end-to-end evaluation) across 11 Indian languages along with English. It is the only publicly available dataset for Indian languages that enables comprehensive end-to-end scene text understanding. ∗: MLT-17 and MLT-19 are not focused on Indian languages, they only include Hindi and Bengali. $: IIIT-IndicSTR12 and #: IIIT-STR [Gunna et al. (2022)](#bib.bib28) are primarily annotated for cropped word recognition; consequently, neither can be utilized to evaluate end-to-end scene text recognition as ours.

| Dataset | # Images | # Words | # Languages | Tasks Supported | | |
| --- | --- | --- | --- | --- | --- | --- |
| Detection | Script Identification | Recognition |
| ICDAR 2003 [Lucas et al. (2005)](#bib.bib1) | 509 | 2,268 | 1 | ✓ | ✗ | ✓ |
| SVT [Wang et al. (2011)](#bib.bib2) | 350 | 725 | 1 | ✓ | ✗ | ✓ |
| IIIT-5K [Mishra et al. (2012)](#bib.bib3) | - | 5,000 | 1 | ✗ | ✗ | ✓ |
| ICDAR 2013 [Karatzas et al. (2013)](#bib.bib5) | 462 | 5,003 | 1 | ✓ | ✗ | ✓ |
| ICDAR 2015 [Karatzas et al. (2015)](#bib.bib6) | 1,500 | 6,545 | 1 | ✓ | ✗ | ✓ |
| CUTE80 [Risnumawan et al. (2014)](#bib.bib7) | 80 | 288 | 1 | ✓ | ✗ | ✓ |
| Total-Text [Ch’ng and Chan (2017)](#bib.bib8) | 1,555 | 11,459 | 1 | ✓ | ✗ | ✓ |
| IIIT-TL-STR [Gunna et al. (2021)](#bib.bib31) | 440 | 3,035 | 2 | ✗ | ✗ | ✓ |
| IIIT-ILST [Mathew et al. (2017)](#bib.bib27) | - | 3,168 | 3 | ✗ | ✗ | ✓ |
| MLT-17∗ [Nayef et al. (2017)](#bib.bib34) | 18,000 | 96,000 | 9 | ✓ | ✓ | ✓ |
| MLT-19∗ [Nayef et al. (2019)](#bib.bib10) | 20,000 | 191,000 | 10 | ✓ | ✓ | ✓ |
| IIIT-indicSTR12$ [Lunia et al. (2023)](#bib.bib32) | - | 27,000 | 12 | ✗ | ✗ | ✓ |
| IIIT-STR# [Gunna et al. (2022)](#bib.bib28) | - | 12,057 | 6 | ✗ | ✗ | ✓ |
| BSTD (This Work) | 6,582 | 1,26,292 | 12 | ✓ | ✓ | ✓ |

![Refer to caption](images/fig_03.png)

Figure 2: Language map of India (Source: [Wikimedia](https://commons.wikimedia.org/wiki/File:Language_region_maps_of_India.svg)). The BSTD covers scene text images from 11 prominent languages namely Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil and, Telugu. Additionally, it contains English, as English is often included as one of the languages as signboard in India.

We list our contributions here:

1. 1.

   We introduce the Bharat Scene Text Dataset (BSTD) – a large-scale benchmark for Indian language scene text recognition, consisting of 6,582 scene images featuring 1,26,292 words in 11 Indian languages and English. Each image is manually annotated with polygon-level bounding boxes and corresponding transcription and script, ensuring high-quality data for research and applications. (Section [2](#S2 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"))
2. 2.

   We present a strong baseline and release corresponding open-source toolkit, namely ![[Uncaptioned image]](images/fig_02.png), designed to detect, identify, and recognize text in English and 11 Indian languages. The released toolkit is easy to install and replicate, making it accessible to researchers and developers. (Section [3](#S3 "3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") and Appendix-A)
3. 3.

   We evaluated BSTD using state-of-the-art techniques, including off-the-shelf methods and fine-tuned models on synthetic and/or BSTD train data (as applicable). Detailed benchmark results including failure case analysis are provided for all key tasks, i.e., text detection, script identification, cropped word recognition, and end-to-end scene text recognition. These evaluations establish a strong baseline for future research and advancements in multilingual scene text recognition, particularly for Indian languages. (Section [4](#S4 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"))

Figure 3: Pipeline for constructing a multilingual scene-text dataset from Wikimedia Commons images. The process begins with query construction using combinations of Indian city names and place-related keywords to retrieve relevant images via the Wikimedia Commons API. A two-stage filtering process using DBnet [Liao et al. (2020)](#bib.bib19) (pre-trained on Indic Synthetic Data) removes non-textual images and manually filters relevant ones. Scene-text detection annotations are generated using DBnet and refined through manual corrections. Finally, cropped word images are recognized using the PARSeq [Bautista and Atienza (2022)](#bib.bib22) model (trained on 11 Indic languages using synthetic data), with recognition errors corrected and script language tags added to produce the final annotated dataset.

### 2 Bharat Scene Text Dataset

India, often referred to as Bharat (the Indian name for the country), represents a rich and diverse cultural and linguistic landscape, as illustrated in Fig. [2](#S1.F2 "Figure 2 ‣ 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). In the context of scene text understanding, the vast multilingual environment poses unique challenges, as the scripts, writing styles, and text formats vary significantly between different regions. In addition, the identification of scripts becomes extremely important. Although there has been some effort in collecting and benchmarking Indian language scene text understanding, such as [Mathew et al. (2017)](#bib.bib27); [Gunna et al. (2021)](#bib.bib31); [Lunia et al. (2023)](#bib.bib32); [Gunna et al. (2022)](#bib.bib28), it falls short compared to efforts for scene text understanding in English [Lucas et al. (2005)](#bib.bib1); [Wang et al. (2011)](#bib.bib2); [Mishra et al. (2012)](#bib.bib3); [Yao et al. (2012)](#bib.bib4); [Karatzas et al. (2013)](#bib.bib5); [Karatzas et al. (2015)](#bib.bib6); [Risnumawan et al. (2014)](#bib.bib7); [Ch’ng and Chan (2017)](#bib.bib8); [Phan et al. (2013)](#bib.bib9); [Nayef et al. (2019)](#bib.bib10). To address this gap, we present the Bharat Scene Text Dataset, a novel and comprehensive dataset specifically curated to represent the linguistic diversity of India. By using the term ‘‘Bharat”, we not only acknowledge the nation’s deep-rooted cultural identity but also highlight our focus on supporting scene text understanding across 11 major Indian languages. This dataset contains 6,582 scene images and 1,26,292 word images in total. This dataset and associated annotations can be downloaded from our project website44
4
<https://vl2g.github.io/projects/IndicPhotoOCR/>. Please refer to Table [1](#S1.T1 "Table 1 ‣ 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") for a detailed comparison of the Bharat Scene Text Dataset compared to other related scene text datasets.

In the next section, we give details of dataset curation and annotation, supported tasks, train-test splits followed by dataset analysis.

#### 2.1 Dataset Curation and Annotation

We illustrate the pipeline for constructing the Bharat Scene Text Dataset from Wikimedia Commons in Fig. [3](#S1.F3 "Figure 3 ‣ 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
The dataset is curated and annotated in the following three stages:

##### 2.1.1 Stage-1: Image collection

We compile a comprehensive list of cities and towns across various regions of India where 11 selected languages are spoken predominantly. Furthermore, we curate a catalog of public places, such as ‘bus stations’, ‘banks’, ‘schools’, ‘railway stations’, ‘hospitals’, ‘ATMs’, ‘metro stations’, ‘street signs’, ‘airport’, ‘shop entrance’, ‘billboards’, ’press conference’, etc. By combining the city and place names as search queries, e.g. ‘Delhi Railway Station’, ‘Kolkata Bookshop’, we retrieved images along with their metadata from the Wikimedia Commons API55
5
<https://commons.wikimedia.org/w/api.php>. It should be noted that not all retrieved images contain scene text, necessitating a subsequent filtering process. At this stage, we obtain $\approx$ 50K images.

Figure 4: An example image from BSTD along with the corresponding JSON annotation.

##### 2.1.2 Stage-2: Image filtering

We filter the images harvested in the previous step using the pre-trained scene text detection method [Liao et al. (2020)](#bib.bib19). To this end, we run this detector and obtain text even with low confidence. We retain images containing at least one word, while others were discarded. Nevertheless, 53 images in the final dataset were found to contain no annotatable scene text. We deliberately retained this small fraction of non-text images to preserve the natural variability of real-world data collection pipelines, where some captured scenes may not ultimately contain visible text. The final data set comprises 6,582 images that contain scene text in 11 Indian languages and English.

##### 2.1.3 Stage-3: Semi-automatic annotation

We annotate the final filtered images for scene text detection in two steps to reduce human annotation efforts. We obtain bounding box annotation using a fine-tuned DBnet model on synthetic Indian language data66
6
Refer to Section-[3.3.1](#S3.SS3.SSS1 "3.3.1 Synthetic Data Generation ‣ 3.3 Cropped Word Recognition ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") for details of synthetic data generation. Since these automatically obtained bounding boxes are not always perfect, they were refined by our hired annotators using an internal tool to edit, draw, or delete polygons around the scene text words.

Once the bounding boxes were obtained, they were assigned to the annotators and tasked to label each box with the script it contains. These annotators were well-versed in script identification and were also informed about the geographical origin of each image. With this context, they were able to accurately label each bounding box with theier corresponding script. We then use PARSeq [Bautista and Atienza (2022)](#bib.bib22), fine-tuned on synthetic data for Indian languages, to read the text within each bounding box. The bounding boxes, along with the recognized text, are then provided to language expert annotators. These annotators review the text and correct any recognition errors or retain the text as is if it is accurate. In addition, for every image, we have included annotation on the lighting (captured during the day or night) and environment (captured outdoor or indoor) conditions.

Fig. [4](#S2.F4 "Figure 4 ‣ 2.1.1 Stage-1: Image collection ‣ 2.1 Dataset Curation and Annotation ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") shows the fine grained nature of the annotations done in this work.

#### 2.2 Annotator Details

We employed two distinct groups of annotators for this work. Initially, three human annotators for image filtering (Section [2.1.2](#S2.SS1.SSS2 "2.1.2 Stage-2: Image filtering ‣ 2.1 Dataset Curation and Annotation ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")) and bounding box annotation (Section [2.1.3](#S2.SS1.SSS3 "2.1.3 Stage-3: Semi-automatic annotation ‣ 2.1 Dataset Curation and Annotation ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")). For the next two steps, text correction and script assignment (refer [2.1.3](#S2.SS1.SSS3 "2.1.3 Stage-3: Semi-automatic annotation ‣ 2.1 Dataset Curation and Annotation ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")), we hired eleven language-specific experts, one for each target language. The annotators were proficient in reading, understanding, and writing their native language, as well as English. They were shown cropped words and asked to correct the pseudo-recognition annotations and assign the script. All final annotations underwent an additional quality check to eliminate potential errors and noise. The annotators were compensated at rates aligned with standard wages for a tier-2 city in India. The entire process–pseudo-annotation, manual correction, and quality verification took 10 months.

#### 2.3 Supported Tasks and Evaluation Protocols

The Bharat Scene Text Dataset (BSTD) enables us to study the following four tasks:

1. 1.

   Scene Text Detection: where given an image, the task is to detect all the text instances in the image along with their bounding boxes. We provide polygon-level tight bounding boxes for each word image in the dataset. The popular metrics such as Precision, Recall and F1-score using TedEval evaluation [Lee et al. (2019)](#bib.bib35) can be used to assess the performance of the scene text detectors.
2. 2.

   Script Identification: This task involves identifying the language of the script present in a given cropped word image. The performance of the model is evaluated using accuracy. Additionally, we include a confusion matrix to analyze where the model’s predictions fail.
3. 3.

   Cropped Word Recognition: where the task is to recognize and extract the text given a cropped word image provided the script/language of text is known. For cropped word recognition, the word recognition rate (WRR) is used as a performance metric.
4. 4.

   End-to-End Scene Text Recognition: This task is the closest to the natural setting. Here, given a scene image, the task is to recognize all instances of text. Solving end-to-end Scene Text Recognition for Indian languages, often requires a pipeline of scene text detection, script identification followed by cropped word recognition. We use mean word recognition rate (WRR) and character recognition rate (CRR) over all the test images in the dataset. The WRR and CRR for an image are defined as follows:

   |  |  |  |  |
   | --- | --- | --- | --- |
   |  | $$ \text{WRR}=\left(1-\frac{S\_{w}+D\_{w}+I\_{w}}{N\_{w}^{\text{total}}}\right)\times 100 $$ |  | (1) |

   |  |  |  |  |
   | --- | --- | --- | --- |
   |  | $$ \text{CRR}=\left(1-\frac{S\_{c}+D\_{c}+I\_{c}}{N\_{c}^{\text{total}}}\right)\times 100 $$ |  | (2) |

   where $S$, $D$, and $I$ with subscript $w$ and $c$ denote the number of substitutions, deletions, and insertions, respectively, at the word or character level. Further, $N\_{w}^{\text{total}}$ and $N\_{c}^{\text{total}}$ denote the total number of words and characters present in the ground-truth transcription in the image, respectively. It should be noted that due to false alarms (i.e., excessive insertions of words or characters in the recognized text) or in some rare cases of any missing annotation, the computed WRR or CRR values can become negative for few images. To keep the interpretation simple, we truncate such values to 0. Furthermore, standard WRR and CRR computations assume a fixed reading order; however, since reading order in scene text images can be subjective, we relax this constraint in our evaluation.

   Further, to make interpretation of results more clean, we also use standard precision, recall, and F1-score to evaluate end-to-end performance. Note that precision is defined as the number of correctly recognized words over the total number of recognized words, while recall is defined as the number of correctly recognized words over the total number of words in the ground truth.

Table 2: Summary of bounding box annotation in the BSTD, detailing the total, training, and test set distributions

| Set | Images | Bounding Box Annotations |
| --- | --- | --- |
| Total | 6,582 | 1,26,292 |
| Train | 5,263 | 94,128 |
| Test | 1,319 | 32,164 |

We randomly divided the 6,582 images into an 80-20% train-test split. As a result, the training set consists of 5,263 scene images and 77,726 cropped words, each with corresponding language and text annotations. The test set contains 1,319 scene images and 28,752 cropped words with their respective language and text annotations. The image-wise and cropped world-level train/test split is summarized in Table [2](#S2.T2 "Table 2 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") and Table [3](#S2.T3 "Table 3 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"), respectively. For the script identification task, we randomly selected an equal number of word images from each of the 12 languages. The split comprises 1,800 training images and 478 testing images per language.

Figure 5: Box plot highlighting the word length range across all the 12 languages.

Table 3: Cropped word image data split for the BSTD, showing the number of annotated instances, train images, and test images across multiple languages. Here, Others correspond to those words which are not from the listed languages here (e.g., Meitei and Urdu). We plan to include their annotation in subsequent versions of our dataset. For scene-level language distribution statistics, please refer to Table [4](#S2.T4 "Table 4 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").

| Language | #Word images | Train | Test |
| --- | --- | --- | --- |
| Assamese | 4,132 | 2,627 | 1,505 |
| Bengali | 6,304 | 4,936 | 1,368 |
| English | 41,696 | 29,123 | 12,573 |
| Gujarati | 2,899 | 1,884 | 1,015 |
| Hindi | 19,773 | 14,927 | 4,846 |
| Kannada | 2,928 | 2,208 | 720 |
| Malayalam | 2,940 | 2,393 | 547 |
| Marathi | 5,113 | 3,917 | 1,196 |
| Odia | 4,192 | 3,148 | 1,044 |
| Punjabi | 11,199 | 8,319 | 2,880 |
| Tamil | 2,542 | 2,029 | 513 |
| Telugu | 2,760 | 2,215 | 545 |
| Others | 19,814 | - | - |
| Total | 1,26,292 | 77,726 | 28,752 |

![Refer to caption](images/fig_05.png)

Figure 6: Distribution of word-level bounding box areas in the BSTD, plotted on a base-10 logarithmic scale.

Table 4: Scene-level language composition of the BSTD. The distribution highlights the multilingual nature of the dataset, with a significant majority of images containing English co-occurring with one or more Indian languages.

| Language Composition | #Images |
| --- | --- |
| English only | 53 |
| Indian languages only | 1,958 |
| English + one or more Indian languages | 4,518 |
| No annotatable scene text | 53 |
| Total | 6,582 |

#### 2.4 Dataset Analysis

In this section, we present a comprehensive analysis of the Bharat Scene Text Dataset (BSTD) to evaluate its quality and the challenges it poses. Toward this end, we first report the language-wise word count in Table [3](#S2.T3 "Table 3 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). We observe that it has a good coverage of all the major Indian languages with minimum 2,542 word images for Tamil. Further, we performed an image-level analysis and observed that, out of the 6,582 total scene images in the dataset, only 53 contain exclusively English text, 1,958 contain only non-English text (i.e., Indian languages), and 4,518 contain English co-occurring with one or more Indian languages. This makes the dataset linguistically rich (refer to Table [4](#S2.T4 "Table 4 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")). We further analyze the average word length for each language in our dataset in Fig. [5](#S2.F5 "Figure 5 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). The plot reveals that Malayalam, Tamil, and Telugu contain longer words on average, whereas English and Hindi have shorter word lengths. This observation, though potentially intuitive, holds practical implications for the development of specialized language models in the future.

Moving further, we studied the distribution of the bounding box area in Fig. [6](#S2.F6 "Figure 6 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). It indicates that bounding box sizes range from very small text region, e.g., minimum area = 32 pixels to very-large text region, e.g., maximum area $\approx$ $2.49\times 10^{6}$ pixels. The distribution closely approximates a log-normal curve that peaks near the median area of 2,889 pixels. These findings highlight that the BSTD contains a mix of small and large text regions within images, making it challenging for detection. Furthermore, the high proportion of small text regions indicates the prevalence of *incidental text*, as opposed to only focused text, thereby making the dataset more challenging and representative of real-world scenarios.

An analysis of the lighting and environmental conditions of the scene images revealed that approximately 89% of the images were captured during daylight, whereas the remaining 11% were taken at night. Further, the environment annotations indicate that 91% of the images correspond to outdoor scenes, while only 9% were captured indoors.

In short, the analysis of the Bharat Scene Text Dataset suggests that it has diverse linguistic and geographical coverage, with a clear focus on text from public, commercial and transport-related signage, and has a mix of focused and incidental text, making it a valuable resource for developing robust real-world text recognition models for Indian languages. Further, while widely spoken languages such as Hindi, English, Bengali, and Marathi are well represented in the dataset, low-resource languages including Assamese, Gujarati, Kannada, Malayalam, Odia, Punjabi, Tamil, and Telugu also have a substantial presence, with at least 2,542 word images for Tamil (see Table [3](#S2.T3 "Table 3 ‣ 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")). This shows that the dataset is not only strong in high-resource languages, but also sufficiently representative of low-resource languages, making it suitable for comprehensive multilingual text recognition research.

### 3 [Uncaptioned image]: Proposed Baseline

Scene text recognition in a multilingual environment typically involves three key modules: (i) Scene Text Detection, (ii) Script Identification, and (iii) Cropped Word Recognition. In the absence of a dedicated architecture for Indian language scene text recognition in the literature, we develop a strong baseline by adapting or fine-tuning (as needed) state-of-the-art architectures across these modules. We describe each of these modules below and collectively refer to this pipeline as ![[Uncaptioned image]](images/fig_02.png).

#### 3.1 Scene Text Detection

Our systematic analysis of modern scene text detectors revealed that these models are largely language-agnostic. Hence, we directly incorporate them into our pipeline without language-specific modifications. In particular, we adopt TextBPN++ [Zhang et al. (2023)](#bib.bib24) for scene text detection, as it demonstrated superior performance compared to other detectors in our evaluations. Detailed results for this stage are presented in the experimental section [4.1](#S4.SS1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").

#### 3.2 Script Identification

For script classification, we used the google/vit-base-patch16-224-in21k Vision Transformer (ViT) model, which consists of 12 transformer layers and uses $16\times 16$ patch embeddings. Pre-trained on the large-scale ImageNet-21k dataset, this model provides rich visual representations that are well-suited for transfer learning for the task of script identification.

To adapt the model for our task, we appended a custom classification head that projects the learned visual features into output logits, corresponding to either 12 classes (for full multilingual classification) or 3 classes (a practical setting with Hindi, English, and one regional language at a time).

We fine-tuned the model, including both the transformer backbone and the classification head, using the AdamW optimizer with a learning rate of $2\times 10^{-4}$ and a batch size of 16 using BSTD-train set. This ViT-based approach consistently outperformed other configurations, demonstrating strong generalization in both 3-way and 12-way script classification settings.

Table 5: Statistics for Synthetic Dataset generated using [Gupta et al. (2016)](#bib.bib36) for 11 Indian languages.

| Language | Train Size | Test Size | Vocab Size | #Fonts |
| --- | --- | --- | --- | --- |
| Assamese | 8,092,205 | 899,134 | 636,312 | 44 |
| Bengali | 8,475,805 | 941,757 | 4,447,622 | 26 |
| Gujarati | 6,431,896 | 714,656 | 4,255,185 | 57 |
| Hindi | 8,357,906 | 811,976 | 4,195,486 | 101 |
| Kannada | 4,002,547 | 444,728 | 8,288,718 | 22 |
| Malayalam | 7,199,420 | 400,000 | 4,857,185 | 32 |
| Marathi | 3,168,386 | 352,043 | 3,739,734 | 101 |
| Odia | 4,041,852 | 449,095 | 1,144,724 | 35 |
| Punjabi | 5,479,762 | 608,863 | 2,083,909 | 40 |
| Tamil | 5,652,718 | 628,080 | 7,842,880 | 70 |
| Telugu | 3,485,570 | 387,286 | 5,705,371 | 42 |

#### 3.3 Cropped Word Recognition

Once text instances are detected and their scripts identified, the next step is text recognition. In contrast to detection, this task depends strongly on language-specific modeling and demands large-scale training data. *Existing off-the-shelf English scene text recognition models are not directly applicable, as they are not designed for Indian scripts.* To address this, we fine-tune a successful scene text recognition architecture, PARSeq [Bautista and Atienza (2022)](#bib.bib22), for the 11 Indian languages included in our study. A key challenge in this setting is the scarcity of real-world scene text data for low-resource languages, in contrast to English, where recognizers are trained on millions of samples. To address this, we generated synthetic word images to augment the training data and bridge this gap as described in the following section.

##### 3.3.1 Synthetic Data Generation

To train models for each of the 11 languages, we required a large-scale dataset of scene text images. However, such datasets for Indian languages were not readily available. This lack of data led us to adopt an existing method for generating synthetic scene text images. We used SynthText [Gupta et al. (2016)](#bib.bib36) to generate large-scale data, with statistics summarized in Table [5](#S3.T5 "Table 5 ‣ 3.2 Script Identification ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). SynthText [Gupta et al. (2016)](#bib.bib36) provided 8000 background images, which we leveraged as the background image for our synthetic data.

To generate scene text in different Indian languages, we needed appropriate vocabulary and fonts for each language. We sourced vocabulary from the AI4Bharat-IndicNLP Dataset77
7
<https://github.com/AI4Bharat/indicnlp_corpus> introduced in the IndicNLPSuite [Kakwani et al. (2020)](#bib.bib30). SynthText also accounts for local 3D geometry, enabling varied orientation of text placement within the scene. Although the generated images lacked complete realism, the scale of data generation offered significant value for our training needs.

This synthetically generated data is then used to train the PARSeq model for each language. PARSeq requires accurate character sets, which vary by language (e.g. Assamese: 91, Bengali: 91, Gujarati: 89; Hindi: 125, Kannada: 85, Mayalayam: 116, Marathi: 125, Odia: 90, Punjabi:75, Tamil: 64, Telugu: 98).
During this stage, we used an input image size of $32\times 128$, a maximum label length of 25, and random augmentation. Following synthetic training, the best model is then fine-tuned on real data (BSTD) using decaying learning rate applied layer-wise.

### 4 Experimental Analysis

In this section, we provide a detailed evaluation of the proposed baseline, namely ![[Uncaptioned image]](images/fig_02.png), and its individual modules on the newly introduced Bharat Scene Text Dataset. We compare it with several open-source OCR systems, including Tesseract [Smith (2007)](#bib.bib38), PaddleOCR [Cui et al. (2025)](#bib.bib39), EasyOCR [JaidedAI (2020)](#bib.bib40), and SuryaOCR [Paruchuri and Team (2025)](#bib.bib46). For end-to-end evaluation, we also compare it with commercial closed-source systems such as Google OCR [Google Cloud (2025)](#bib.bib41) and GPT-4 [Achiam et al. (2023)](#bib.bib42). In addition, we include appropriate competitive approaches to evaluate individual modules. Our results reveal both the strengths and limitations of existing systems in handling diverse multilingual Indian scene text. They also demonstrate the effectiveness of ![[Uncaptioned image]](images/fig_02.png) in a challenging setting. Please note that all the quantitative results are reported on the Bharat Scene Text Dataset (test set).

Table 6: Scene Text Detection results on BSTD-Test Set using techniques prevalent in English scene text datasets.

| Method | P | R | F1 |
| --- | --- | --- | --- |
| EAST [Zhou et al. (2017)](#bib.bib14) | 0.55 | 0.10 | 0.17 |
| CRAFT [Baek et al. (2019)](#bib.bib16) | 0.51 | 0.22 | 0.19 |
| DBNet [Liao et al. (2020)](#bib.bib19) | 0.71 | 0.50 | 0.59 |
| Hi-SAM [Ye et al. (2024)](#bib.bib37) | 0.75 | 0.19 | 0.46 |
| TextBPN++ [Zhang et al. (2023)](#bib.bib24) | 0.75 | 0.78 | 0.77 |

#### 4.1 Results on Scene-text detection

Our proposed baseline, ![[Uncaptioned image]](images/fig_02.png), employs TextBPN++ [Zhang et al. (2023)](#bib.bib24) for scene text detection. We compare its performance with several widely used scene text detection methods, including EAST [Zhou et al. (2017)](#bib.bib14), CRAFT [Baek et al. (2019)](#bib.bib16), DBNet [Liao et al. (2020)](#bib.bib19), and Hi-SAM [Ye et al. (2024)](#bib.bib37). The comparison results are summarized in Table [6](#S4.T6 "Table 6 ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). We observe that TextBPN++ significantly outperforms the other detectors, achieving higher F1-score and recall. Although Hi-SAM is also equally precise, it misses out detecting many Indian language words. Please note that we use TedEval [Lee et al. (2019)](#bib.bib35) evaluation in our experiments.

Table 7: Script identification accuracy (%) in the 3-way classification setting: Hindi vs English vs one regional Indian language shown in the language column. Each row corresponds to a different regional Indian language, while Hindi and English remain fixed across all rows.

|  | Trained on BSTD | | | |
| --- | --- | --- | --- | --- |
| Language | AlexNet | CRNN | CLIP | Proposed |
| Assamese | 53.1 | 72.0 | 75.6 | 92.2 |
| Bengali | 54.0 | 75.7 | 77.5 | 93.3 |
| Kannada | 54.7 | 73.8 | 82.7 | 94.5 |
| Malayalam | 54.3 | 71.6 | 84.1 | 90.8 |
| Marathi | 45.9 | 62.3 | 70.1 | 79.6 |
| Odia | 50.1 | 87.2 | 86.7 | 93.5 |
| Tamil | 51.3 | 75.3 | 79.6 | 93.6 |
| Telugu | 54.9 | 82.9 | 86.9 | 95.0 |
| Gujarati | 50.7 | 70.2 | 79.1 | 83.1 |
| Punjabi | 51.3 | 81.1 | 79.7 | 92.3 |

#### 4.2 Results on Script Identification

For script identification, we evaluate performance under two settings:
(i) 3-way classification, where the model distinguishes among a regional language, Hindi and English. This setup reflects a common real-world scenario in India, where signboards often include all three languages.
(ii) 12-way classification, where the model selects from the English and 11 Indian languages.

We use the following baselines:
(i) AlexNet [Krizhevsky et al. (2012)](#bib.bib43): finetuned on trainset of our script identification data, (ii) CRNN [Shi et al. (2016)](#bib.bib12): a CNN-based scene text recognition model with the ability to encode sequence information, adapted for script identification, followed by state-of-the-art transformer architectures for image classification; (iii) CLIP [Radford et al. (2021)](#bib.bib44) and (iv) ViT [Dosovitskiy et al. (2021)](#bib.bib45), respectively.

Figure 7: Normalized confusion matrix illustrating the performance of script identification in 12-way classification setting. (Best viewed in color).

For the 3-way classification, the results are reported in Table [7](#S4.T7 "Table 7 ‣ 4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). We observe that VIT-based proposed script identification clearly outperforms other baselines. For 12-way script classification, the CLIP-based baseline achieves an accuracy of 67.7%, while our proposed ViT-based approach achieves 80.5%. The corresponding normalized confusion matrix is presented in Fig. [7](#S4.F7 "Figure 7 ‣ 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). While the overall results are satisfactory, the model frequently confuses Assamese with Bengali and Hindi with Marathi. This is primarily due to their sharing Unicode patterns. Also, since they share majority of the Unicodes, these two confusion does not affect significantly our end-to-end performance. We have also noticed that other languages frequently confuse with English, likely due to some data bias or weak context for small words (such as ‘&’, ’ON’, etc.). Our end-to-end evaluation suggests that further improving script identification can significantly boost overall scene text recognition performance.

Table 8: Baseline Results on Cropped Word Scene Text Recognition for 12 languages on BSTD. Please note that PARSeq is used in our proposed baseline – ![[Uncaptioned image]](images/fig_02.png).

|  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model | Train Data | Assamese | Bengali | English | Gujarati | Hindi | Kannada | Malayalam | Marathi | Odia | Punjabi | Tamil | Telugu | Average |
| PARSeq [Bautista and Atienza (2022)](#bib.bib22) | Synth | 0.47 | 0.44 | 0.92 | 0.32 | 0.43 | 0.47 | 0.52 | 0.44 | 0.42 | 0.4 | 0.37 | 0.44 | 0.47 |
| BSTD Train | 0.79 | 0.82 | 0.92 | 0.61 | 0.71 | 0.6 | 0.58 | 0.86 | 0.72 | 0.75 | 0.8 | 0.56 | 0.73 |
| CRNN [Shi et al. (2016)](#bib.bib12) | AI4Bharat | NA | NA | 0.27 | NA | 0.13 | NA | 0.06 | NA | NA | 0.27 | 0.16 | 0.05 | 0.16 |
| Off-the-shelf open source models | | | | | | | | | | | | | | |
| Tesseract [Smith (2007)](#bib.bib38) | - | 0.15 | 0.18 | 0.33 | 0.12 | 0.2 | 0.12 | 0.03 | 0.21 | 0.11 | 0.19 | 0.13 | 0.09 | 0.15 |
| PaddleOCR [Cui et al. (2025)](#bib.bib39) | - | NA | NA | 0.61 | NA | 0.31 | 0.03 | NA | 0.36 | NA | NA | 0.28 | 0.15 | 0.29 |
| EasyOCR [JaidedAI (2020)](#bib.bib40) | - | 0.12 | 0.24 | 0.29 | NA | 0.18 | 0.06 | NA | 0.25 | NA | NA | NA | 0.11 | 0.18 |

Figure 8: A selection of challenging cropped words from our dataset along with ground truth and recognized results by various methods including ![Refer to caption](images/fig_02.png). Key challenges include out-of-focus text (a, b, i), varied fonts (c), eroded text (d, k), handwritten text (f), occluded text (e, h, l), and skewed text (g, j). Cells marked with “-” indicate an empty recognition, while “NA” denotes that specific language support was unavailable for that model. Here, OCR output text in red color shows that the word is incorrectly recognized. (Best viewed in color).

Table 9: Comparative evaluation for end-to-end scene text recognition on BSTD using WRR and CRR. We present baseline results under two scenarios: (i) when text detection is provided as ground truth (denoted as oracle TD) and (ii) when both text detection and script identification are given as ground truth (denoted as TD+SI). “
/
” indicates
whether the tool is open-source (
) or closed-source (
). Bold and underlined number shows best performing results in non-oracle setting for closed and open-source models respectively. The asterisks (\*) on Bengali and Devanagari indicate that Assamese and Bengali languages were merged into Bengali, and Hindi and Marathi languages were merged into Devanagari script for evaluation, owing to their shared scripts.

|  |  |  |  |  |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | WRR on BSTD-Test | | | | | | | | | | |  |
| Method | / | Bengali\* | English | Gujarati | Devanagari\* | Kannada | Malayalam | Odia | Punjabi | Tamil | Telugu | Average |
| ChatGPT [Achiam et al. (2023)](#bib.bib42) |  | 0.08 | 0.36 | 0.09 | 0.2 | 0.03 | 0.05 | 0.04 | 0.12 | 0.21 | 0.1 | 0.13 |
| Google OCR [Google Cloud (2025)](#bib.bib41) |  | 0.43 | 0.37 | 0.32 | 0.55 | 0.24 | 0.37 | 0.43 | 0.46 | 0.52 | 0.42 | 0.41 |
| Tesseract [Smith (2007)](#bib.bib38) |  | 0.04 | 0.02 | 0.02 | 0.03 | 0 | 0 | 0.02 | 0.02 | 0 | 0.02 | 0.02 |
| SuryaOCR [Paruchuri and Team (2025)](#bib.bib46) |  | 0.18 | 0.15 | 0.09 | 0.19 | 0.07 | 0.12 | 0.15 | 0.21 | 0.24 | 0.05 | 0.14 |
| [Uncaptioned image] |  | 0.45 | 0.37 | 0.3 | 0.39 | 0.29 | 0.31 | 0.38 | 0.41 | 0.42 | 0.31 | 0.36 |
| [Uncaptioned image] (+oracle TD) |  | 0.75 | 0.74 | 0.54 | 0.63 | 0.49 | 0.54 | 0.68 | 0.7 | 0.69 | 0.49 | 0.62 |
| [Uncaptioned image] (+oracle TD+SI) |  | 0.8 | 0.92 | 0.61 | 0.74 | 0.6 | 0.58 | 0.72 | 0.75 | 0.8 | 0.56 | 0.71 |
|  | CRR on BSTD-Test | | | | | | | | | | |  |
| Method | / | Bengali\* | English | Gujarati | Devanagari\* | Kannada | Malayalam | Odia | Punjabi | Tamil | Telugu | Average |
| ChatGPT [Achiam et al. (2023)](#bib.bib42) |  | 0.13 | 0.46 | 0.15 | 0.28 | 0.1 | 0.14 | 0.11 | 0.2 | 0.31 | 0.21 | 0.21 |
| Google OCR [Google Cloud (2025)](#bib.bib41) |  | 0.57 | 0.42 | 0.36 | 0.66 | 0.45 | 0.55 | 0.57 | 0.59 | 0.69 | 0.6 | 0.55 |
| Tesseract [Smith (2007)](#bib.bib38) |  | 0.12 | 0.07 | 0.06 | 0.09 | 0.05 | 0.09 | 0.09 | 0.09 | 0.04 | 0.06 | 0.08 |
| SuryaOCR [Paruchuri and Team (2025)](#bib.bib46) |  | 0.29 | 0.24 | 0.15 | 0.33 | 0.19 | 0.26 | 0.29 | 0.31 | 0.45 | 0.26 | 0.28 |
| [Uncaptioned image] |  | 0.59 | 0.47 | 0.43 | 0.54 | 0.48 | 0.55 | 0.59 | 0.53 | 0.62 | 0.57 | 0.54 |
| [Uncaptioned image] (+oracle TD) |  | 0.87 | 0.78 | 0.64 | 0.74 | 0.68 | 0.8 | 0.84 | 0.84 | 0.78 | 0.73 | 0.77 |
| [Uncaptioned image] (+oracle TD+SI) |  | 0.93 | 0.97 | 0.75 | 0.89 | 0.86 | 0.86 | 0.89 | 0.9 | 0.94 | 0.83 | 0.88 |

#### 4.3 Results on Cropped Word Recognition

For the cropped-word recognition baselines, there are no models specifically designed for Indian languages. Therefore, we could adopt English scene-text recognition approaches such as [Zhao et al. (2024)](#bib.bib25); [Aberdam et al. (2023)](#bib.bib48); [Bautista and Atienza (2022)](#bib.bib22); [Shi et al. (2016)](#bib.bib12). However, adopting all these methods still demands substantial computational resources, especially when running recognition models across 12 languages. Therefore, we only choose PARSeq [Bautista and Atienza (2022)](#bib.bib22), one of the recent and effective recognition models, as our baseline. In addition, we also use available, CRNN [Shi et al. (2016)](#bib.bib12) by AI4Bharat [Karthik (2023)](#bib.bib47) and off-the-shelf open-source models, namely Tesseract [Smith (2007)](#bib.bib38),PaddleOCR [Cui et al. (2025)](#bib.bib39), and EasyOCR [JaidedAI (2020)](#bib.bib40).

PARSeq is trained on a combination of synthetic data and the BSTD dataset. Our baseline for cropped word recognition is based on the existing text recognition framework PARSeq [Bautista and Atienza (2022)](#bib.bib22). We report results under two settings: (i) training PARSeq from scratch using synthetic data, and (ii) fine-tuning it on the BSTD training set. The results are presented in Table [8](#S4.T8 "Table 8 ‣ 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). Fine-tuning on real data leads to substantial improvements in recognition accuracy. This highlights the critical role of real-world data in scene text recognition. Also, as can be seen, Word Recognition Rates for cropped English scene text are relatively high (around 92%)88
8
Unless otherwise specified, the English recognition model is trained on both uppercase and lowercase characters; however, the decoder normalizes predictions to lowercase, and evaluation is performed in a case-insensitive manner. We additionally conducted an experiment without this relaxation, i.e., using case-sensitive decoding and evaluation. Under this stricter setting, the model achieves a WRR of 84%, compared to 92% under case-insensitive decoding.. However, performance drops noticeably for other languages: Marathi (86%), Bengali (82%), Tamil (80%), Aasamease (79%) Punjabi (75%), Odia (72%), and Hindi (71%) form the next tier of top-performing languages. The gap widens further for low-resource languages such as Telugu and Malayalam, whose recognition accuracies remain in the 50% range. These results clearly indicate substantial room for improving recognition performance across Indian languages.

Futhermore, we show a selection of visual results for several challenging cropped word images from BSTD, comparing predictions from our model against the baseline in Fig. [8](#S4.F8 "Figure 8 ‣ 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").

Table 10: Comparative evaluation for end-to-end scene text recognition on BSTD using Precision (P), Recall (R) and F-score (F). . The proposed baseline model, ![[Uncaptioned image]](images/fig_02.png), significantly outperforms available open-source models and achieves competitive performance compared to commercial models. The inclusion of oracle Text Detection (TD) and Script Identification (SI) shows the potential for further improvement. The best scores for closed-source and open-source are shown in bold and underlined, respectively. The asterisks (\*) on Bengali and Devanagari indicate that Assamese and Bengali languages were merged into Bengali, and Hindi and Marathi languages were merged into Devanagari script for evaluation, owing to their shared scripts.

| Method | / | Metric | Languages | | | | | | | | | | Avg. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bengali\* | English | Gujarati | Devanagari\* | Kannada | Malayalam | Odia | Punjabi | Tamil | Telugu |
| ChatGPT [Achiam et al. (2023)](#bib.bib42) |  | P | 0.11 | 0.51 | 0.15 | 0.28 | 0.05 | 0.07 | 0.06 | 0.17 | 0.23 | 0.11 | 0.17 |
| R | 0.09 | 0.42 | 0.12 | 0.23 | 0.05 | 0.06 | 0.06 | 0.15 | 0.22 | 0.1 | 0.15 |
| F | 0.09 | 0.44 | 0.13 | 0.24 | 0.05 | 0.06 | 0.05 | 0.15 | 0.22 | 0.1 | 0.15 |
| Google OCR [Google Cloud (2025)](#bib.bib41) |  | P | 0.52 | 0.54 | 0.42 | 0.64 | 0.34 | 0.45 | 0.54 | 0.59 | 0.58 | 0.49 | 0.51 |
| R | 0.55 | 0.71 | 0.44 | 0.65 | 0.3 | 0.42 | 0.61 | 0.6 | 0.64 | 0.53 | 0.54 |
| F | 0.52 | 0.59 | 0.42 | 0.63 | 0.31 | 0.43 | 0.56 | 0.58 | 0.6 | 0.5 | 0.51 |
| Tesseract [Smith (2007)](#bib.bib38) |  | P | 0.08 | 0.05 | 0.05 | 0.06 | 0.01 | 0 | 0.04 | 0.08 | 0 | 0.03 | 0.04 |
| R | 0.08 | 0.11 | 0.03 | 0.05 | 0.02 | 0.01 | 0.04 | 0.06 | 0.01 | 0.02 | 0.04 |
| F | 0.07 | 0.06 | 0.03 | 0.05 | 0.01 | 0.01 | 0.03 | 0.05 | 0 | 0.02 | 0.03 |
| SuryaOCR [Paruchuri and Team (2025)](#bib.bib46) |  | P | 0.27 | 0.3 | 0.19 | 0.29 | 0.11 | 0.17 | 0.23 | 0.38 | 0.34 | 0.1 | 0.24 |
| R | 0.24 | 0.36 | 0.1 | 0.23 | 0.09 | 0.15 | 0.18 | 0.24 | 0.29 | 0.13 | 0.20 |
| F | 0.23 | 0.29 | 0.12 | 0.25 | 0.09 | 0.15 | 0.19 | 0.28 | 0.29 | 0.11 | 0.2 |
| [Uncaptioned image] |  | P | 0.59 | 0.55 | 0.43 | 0.53 | 0.41 | 0.39 | 0.47 | 0.56 | 0.55 | 0.38 | 0.49 |
| R | 0.53 | 0.46 | 0.4 | 0.43 | 0.33 | 0.38 | 0.47 | 0.49 | 0.52 | 0.37 | 0.44 |
| F | 0.55 | 0.48 | 0.4 | 0.46 | 0.36 | 0.38 | 0.47 | 0.51 | 0.52 | 0.37 | 0.45 |
| [Uncaptioned image](+oracle TD) |  | P | 0.72 | 0.83 | 0.65 | 0.66 | 0.56 | 0.57 | 0.65 | 0.69 | 0.78 | 0.54 | 0.66 |
| R | 0.69 | 0.75 | 0.62 | 0.61 | 0.5 | 0.57 | 0.63 | 0.68 | 0.73 | 0.53 | 0.63 |
| F | 0.7 | 0.78 | 0.62 | 0.62 | 0.52 | 0.57 | 0.63 | 0.68 | 0.75 | 0.53 | 0.64 |
| [Uncaptioned image](+oracle TD+SI) |  | P | 0.75 | 0.89 | 0.71 | 0.71 | 0.57 | 0.6 | 0.66 | 0.72 | 0.8 | 0.55 | 0.70 |
| R | 0.75 | 0.9 | 0.72 | 0.71 | 0.56 | 0.59 | 0.66 | 0.73 | 0.81 | 0.56 | 0.70 |
| F | 0.75 | 0.89 | 0.71 | 0.71 | 0.56 | 0.6 | 0.66 | 0.72 | 0.8 | 0.56 | 0.70 |

#### 4.4 End-to-End Evaluation

We now present end-to-end evaluation results on the BSTD benchmark. For this, we compare our baseline with the following methods:

1. Closed-Source Commercial Baselines:
We evaluated two commercial systems, namely GPT-4 with vision [Achiam et al. (2023)](#bib.bib42) and Google OCR [Google Cloud (2025)](#bib.bib41) on the BSTD benchmark99
9
We obtained their results using their best available API on October 31, 2025.. Although these comparisons are not entirely fair due to the opaque nature of their training data and model architectures, they offer a useful reference point to gage the current state of the art in Indian language scene text recognition.

We leveraged OpenAI’s GPT-4 with Vision (accessed via the gpt-4o model) to perform zero-shot scene text recognition directly. We use the following structured prompt: “Extract all text from this image. Return all words in a list format like this: [‘word1’, ‘word2’]”, with a system message defining the model’s role as: “You are an OCR system that extracts text from images.” Although with more detailed prompt, such as asking to locate text or perform chain-of-thoughts reasoning, this baseline may be improved. However, such prompt engineering is beyond the scope of this paper.

Further, we also utilized the Google Cloud Vision API to perform OCR on BSTD (Test Set).

![Refer to caption](images/fig_23.png)

Figure 9: A selection of results using ![Refer to caption](images/fig_02.png). Detected bounding boxes are shown in green, with the recognized text displayed in red on a white background adjacent to each box. (Best viewed in color).

Figure 10: 
A couple of challenging examples with output text by closed source models and ours. Text in red color shows incorrect recognition. (Best viewed in color).

2. Open-Source Baselines:
Currently, apart from our own, no open-source system is explicitly designed for Indian language scene text recognition. However, we include comparisons with general-purpose OCR tools such as Tesseract [Smith (2007)](#bib.bib38) and SuryaOCR [Paruchuri and Team (2025)](#bib.bib46), which are widely used in practical settings.

To further analyze the performance of ![[Uncaptioned image]](images/fig_02.png), we also introduce the following oracle variants: (i) IndicPhotoOCR (+Oracle TD): Uses ground-truth text detection. (ii) IndicPhotoOCR (+Oracle TD + Oracle SI): Uses ground-truth text detection and script identification. These variants help estimate the upper bound on performance in scenarios where text detection or both text detection and script identification are solved reliably.

Comparison with the aforementioned competitive baselines is presented in Table [9](#S4.T9 "Table 9 ‣ 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") and Table [10](#S4.T10 "Table 10 ‣ 4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") using WRR,CRR and Precision/Recall and F1 score. We observe that ![[Uncaptioned image]](images/fig_02.png) consistently outperforms all existing open-source models across all the evaluated languages. Remarkably, it also surpasses the popular commercial vision-language model GPT-4, which may not be optimized for Indian scripts. However, our approach still lags behind Google OCR in some cases, highlighting a performance gap that we aim to address in future work. Encouragingly, the variant IndicPhotoOCR (+oracle TD + SI) achieves results that are competitive, infact 30% (WRR) superior to Google OCR on an absolute scale on average, indicating the potential of our pipeline with improved text detection and script identification. In Table [10](#S4.T10 "Table 10 ‣ 4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"), on P/R/F metric, ![[Uncaptioned image]](images/fig_02.png) significantly surpasses other open-source baselines. The proposed baseline also not significantly behind the commercial state-of-the-art Google OCR. In fact, when combined with oracle text detection and oracle script identification, our baseline can significantly outperform Google OCR, highlighting its potential for further improvement.

A somewhat surprising observation is the noticeable performance drop for English in the end-to-end setting. Although the proposed baseline achieves a cropped word recognition accuracy of 92%, its end-to-end performance declines sharply. This drop is primarily attributable to script identification and text detection errors introduced in the full pipeline. Notably, this pattern is also reflected in commercial OCR systems such as Google’s OCR.

Figure 11: Average Word Recognition Rate (WRR) based on difficulty level. (Best viewed
in color).

We also performed a comprehensive qualitative analysis of the proposed baseline. A selection of results is shown in Fig. [9](#S4.F9 "Figure 9 ‣ 4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). We observe that ![[Uncaptioned image]](images/fig_02.png) demonstrates strong multilingual scene text recognition across diverse real-world settings - from street signs and transportation hubs to institutional boards and cultural heritage sites. The model performs well even on slanted or perspective-distorted text, e.g., directional signs, railway nameplates, as well as on low-resolution or distant text, indicating robustness in challenging visual conditions. Further, we show a couple of challenging examples in Fig. [10](#S4.F10 "Figure 10 ‣ 4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding") where even closed-source models, including ours, fail to recognize the text correctly.

![Refer to caption](images/fig_29.png)

Figure 12: Failure cases in end-to-end scene text processing: The images showcase representative errors observed across the pipeline. (1) Text detection failures from TextBPN++, including false positives, missed detections, merged text, and large text misdetections. (2) Script identification errors from the ViT-based model, highlighting misclassified scripts, multi-script confusion, and challenges with degraded text. (3) Recognition failures from PARSeq, demonstrating incorrect predictions, missing or hallucinated characters, and cross-script misinterpretations. (Best viewed
in color).

On the BSTD test set, we additionally asked annotators to label each image as easy or hard based on the readability of the scene text. In the easy subset, the proposed ![[Uncaptioned image]](images/fig_02.png) achieves 60% WRR, whereas in the hard subset the performance drops to 31% across all 10 scripts. Script-wise word recognition rates are presented in Fig. [11](#S4.F11 "Figure 11 ‣ 4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"). This clear separation between easy and hard cases highlights the sensitivity of current methods to challenging visual conditions and calls for more robust recognition models.

#### 4.5 Error Analysis

The proposed baseline is not flawless and leaves several avenues for improvement. We performed an extensive error analysis of each module of our pipeline (Section [4.4](#S4.SS4 "4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding")), summarized in Fig. [12](#S4.F12 "Figure 12 ‣ 4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"), and highlight the main failure modes below.

Text Detection: Common issues in text detection include (i) false positives where background edges resemble text, (ii) missed detections in low-contrast regions, (iii) merged detections when nearby words are grouped together, and (iv) difficulty with extremely large text, suggesting the model is tuned more for small or medium size words.

Script Identification: (i) Misclassifications occur among visually similar scripts, e.g., Gujarati-Devanagari, Bengali-Assamese. (ii) Multilingual overlap leads to errors when multiple scripts co-occur, as the model assumes a single script per region. (iii) Degraded or stylized text often confuses the classifier due to missing or distorted characters.

Text Recognition: Errors include (i) incorrect predictions in complex scripts like Telugu or Tamil, (ii) hallucinated or missing characters, and (iii) failures on eroded/unclear text.

These findings emphasize the need for cross-module optimization and feedback-driven refinement between detection, script identification, and recognition. In addition, these qualitative as well as the quantitative analysis in the earlier section, suggest that improving each module in the pipeline can significantly improve overall performance.

### 5 Conclusion and Future Work

In this work, we introduced the Bharat Scene Text Dataset (BSTD), a large-scale benchmark specifically designed to address the gap in Indian language scene text recognition. BSTD comprises 6,582 scene images containing 1,26,292 words across 11 Indian languages and English, making it the most comprehensive dataset of its kind. Through rigorous manual annotation, we ensured high-quality polygon-level bounding boxes and text transcriptions. We also provided extensive benchmarks using state-of-the-art text detection, script identification, cropped word recognition, and end-to-end scene text recognition methods, offering a strong foundation for future research.

Our evaluations highlight the challenges posed by Indian scripts, including complex character structures, diverse vocabulary, and script variations. The results also demonstrate that existing models, primarily designed for English and Latin-based scripts, struggle with Indian languages, emphasizing the need for improved recognition techniques. Despite our extensive efforts, several challenges remain open for exploration in the future. We list them here:

Dataset Expansion: While BSTD provides a strong foundation, future extensions could include more languages (especially Urdu and Meiti) and larger-scale data to improve generalization.

Improved Recognition Models: Developing novel architectures that better capture the complexities of Indian scripts, including joint modeling of script identification and recognition, remains an open research avenue.

Benchmarking and Community Involvement: We encourage the research community to contribute to BSTD by proposing new models, sharing additional annotations, and utilizing the dataset for novel applications such as scene text translation, Indian language scene text aware captioning and question answering, and cross-lingual scene text-aware image retrieval.

We firmly believe that the BSTD and open-source toolkit ![[Uncaptioned image]](images/fig_02.png) will serve as catalyst for future advancements in the Indian language scene-text recognition and associated problems, inspiring researchers to build robust and scalable solutions for multilingual photoOCR.

### Acknowledgments

This work is supported by the Ministry of Electronics and Information Technology, Govt. of India, under the NLTM-Bhashini Project.

## References

* Aberdam et al. (2023)
  A. Aberdam, D. Bensaïd, A. Golts, R. Ganz, O. Nuriel, R. Tichauer, S. Mazor, and R. Litman
  Clipter: looking at the bigger picture in scene text recognition.
  In Proceedings of the IEEE/CVF international conference on computer vision,
  pp. 21706–21717.
  Cited by: [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Achiam et al. (2023)
  J. Achiam, S. Adler, S. Agarwal, L. Ahmad, I. Akkaya, F. L. Aleman, D. Almeida, J. Altenschmidt, S. Altman, S. Anadkat, et al.
  GPT-4 technical report.
  arXiv preprint arXiv:2303.08774.
  Cited by: [§4.4](#S4.SS4.p2.1 "4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 10](#S4.T10.7.1.3.1.1 "In 4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.12.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.3.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4](#S4.p1.1 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Baek et al. (2019)
  Y. Baek, B. Lee, D. Han, S. Yun, and H. Lee
  Character region awareness for text detection.
  In Proceedings of the IEEE/CVF conference on computer vision and pattern recognition,
  pp. 9365–9374.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.1](#S4.SS1.p1.1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 6](#S4.T6.2.3.1 "In 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Bautista and Atienza (2022)
  D. Bautista and R. Atienza
  Scene text recognition with permuted autoregressive sequence models.
  In European conference on computer vision,
  pp. 178–196.
  Cited by: [Figure 3](#S1.F3 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2.1.3](#S2.SS1.SSS3.p2.1 "2.1.3 Stage-3: Semi-automatic annotation ‣ 2.1 Dataset Curation and Annotation ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§3.3](#S3.SS3.p1.1 "3.3 Cropped Word Recognition ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.3](#S4.SS3.p2.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 8](#S4.T8.3.1.2.1.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Ch’ng and Chan (2017)
  C. K. Ch’ng and C. S. Chan
  Total-text: a comprehensive dataset for scene text detection and recognition.
  In 14th International Conference on Document Analysis and Recognition (ICDAR),
  Vol. 1, pp. 935–942.
  Cited by: [Table 1](#S1.T1.10.1.9.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Cui et al. (2025)
  C. Cui, T. Sun, M. Lin, T. Gao, Y. Zhang, J. Liu, X. Wang, Z. Zhang, C. Zhou, H. Liu, et al.
  Paddleocr 3.0 technical report.
  arXiv preprint arXiv:2507.05595.
  Cited by: [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 8](#S4.T8.3.1.7.1.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4](#S4.p1.1 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Dey et al. (2017)
  S. Dey, P. Shivakumara, K. Raghunandan, U. Pal, T. Lu, G. H. Kumar, and C. S. Chan
  Script independent approach for multi-oriented text detection in scene image.
  Neurocomputing 242, pp. 96–112.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Dosovitskiy et al. (2021)
  A. Dosovitskiy, L. Beyer, A. Kolesnikov, D. Weissenborn, X. Zhai, T. Unterthiner, M. Dehghani, M. Minderer, G. Heigold, S. Gelly, J. Uszkoreit, and N. Houlsby
  An image is worth 16x16 words: transformers for image recognition at scale.
  In 9th International Conference on Learning Representations, ICLR 2021,
  Virtual Event, Austria, May 3-7, 2021,
  Cited by: [§4.2](#S4.SS2.p2.1 "4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Fang et al. (2022)
  S. Fang, Z. Mao, H. Xie, Y. Wang, C. Yan, and Y. Zhang
  Abinet++: autonomous, bidirectional and iterative language modeling for scene text spotting.
  IEEE transactions on pattern analysis and machine intelligence 45 (6), pp. 7123–7141.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Fang et al. (2021)
  S. Fang, H. Xie, Y. Wang, Z. Mao, and Y. Zhang
  Read like humans: autonomous, bidirectional and iterative language modeling for scene text recognition.
  In Proceedings of the IEEE/CVF conference on computer vision and pattern recognition,
  pp. 7098–7107.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Google Cloud (2025)
  Google Cloud
  Cloud vision api: optical character recognition (OCR).
  Note: <https://cloud.google.com/vision/docs/ocr>Accessed: 2025-07-26
  Cited by: [§4.4](#S4.SS4.p2.1 "4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 10](#S4.T10.7.1.6.1.1 "In 4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.13.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.4.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4](#S4.p1.1 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Gunna et al. (2022)
  S. Gunna, R. Saluja, and C. V. Jawahar
  Improving scene text recognition for indian languages with transfer learning and font diversity.
  J. Imaging 8 (4), pp. 86.
  Cited by: [Table 1](#S1.T1.10.1.15.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 1](#S1.T1.5 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 1](#S1.T1.9 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Gunna et al. (2021)
  S. Gunna, R. Saluja, and C. Jawahar
  Transfer learning for scene text recognition in indian languages.
  In International Conference on Document Analysis and Recognition,
  pp. 182–197.
  Cited by: [Table 1](#S1.T1.10.1.10.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Gupta et al. (2016)
  A. Gupta, A. Vedaldi, and A. Zisserman
  Synthetic data for text localisation in natural images.
  In Proceedings of the IEEE conference on computer vision and pattern recognition,
  pp. 2315–2324.
  Cited by: [§3.3.1](#S3.SS3.SSS1.p1.1 "3.3.1 Synthetic Data Generation ‣ 3.3 Cropped Word Recognition ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 5](#S3.T5 "In 3.2 Script Identification ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* He et al. (2018)
  T. He, Z. Tian, W. Huang, C. Shen, Y. Qiao, and C. Sun
  An end-to-end textspotter with explicit alignment and attention.
  In Proceedings of the IEEE conference on computer vision and pattern recognition,
  pp. 5020–5029.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Huang et al. (2014)
  W. Huang, Y. Qiao, and X. Tang
  Robust scene text detection with convolution neural network induced mser trees.
  In European conference on computer vision,
  pp. 497–511.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Jaderberg et al. (2016)
  M. Jaderberg, K. Simonyan, A. Vedaldi, and A. Zisserman
  Reading text in the wild with convolutional neural networks.
  International journal of computer vision 116 (1), pp. 1–20.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* JaidedAI (2020)
  JaidedAI
  EasyOCR: ready-to-use OCR with 80+ supported languages.
  Note: <https://github.com/JaidedAI/EasyOCR>Accessed: 2025-07-26
  Cited by: [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 8](#S4.T8.3.1.8.1.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4](#S4.p1.1 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Kakwani et al. (2020)
  D. Kakwani, A. Kunchukuttan, S. Golla, G. NC, A. Bhattacharyya, M. M. Khapra, and P. Kumar
  IndicNLPSuite: monolingual corpora, evaluation benchmarks and pre-trained multilingual language models for indian languages.
  In Findings of the association for computational linguistics: EMNLP 2020,
  pp. 4948–4961.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§3.3.1](#S3.SS3.SSS1.p2.1 "3.3.1 Synthetic Data Generation ‣ 3.3 Cropped Word Recognition ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Karatzas et al. (2015)
  D. Karatzas, L. Gomez-Bigorda, A. Nicolaou, S. Ghosh, A. Bagdanov, M. Iwamura, J. Matas, L. Neumann, V. R. Chandrasekhar, S. Lu, et al.
  ICDAR 2015 competition on robust reading.
  In 2015 13th international conference on document analysis and recognition (ICDAR),
  pp. 1156–1160.
  Cited by: [Table 1](#S1.T1.10.1.7.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Karatzas et al. (2013)
  D. Karatzas, F. Shafait, S. Uchida, M. Iwamura, L. G. i Bigorda, S. R. Mestre, J. Mas, D. F. Mota, J. A. Almazan, and L. P. De Las Heras
  ICDAR 2013 robust reading competition.
  In 2013 12th international conference on document analysis and recognition,
  pp. 1484–1493.
  Cited by: [Table 1](#S1.T1.10.1.6.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Karthik (2023)
  G. Karthik
  Indian-scene-text-recognition.
  Note: <https://github.com/gokulkarthik/Indian-Scene-Text-Recognition>Accessed: 2025-07-26
  Cited by: [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Krizhevsky et al. (2012)
  A. Krizhevsky, I. Sutskever, and G. E. Hinton
  Imagenet classification with deep convolutional neural networks.
  Advances in neural information processing systems 25.
  Cited by: [§4.2](#S4.SS2.p2.1 "4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Lee et al. (2019)
  C. Y. Lee, Y. Baek, and H. Lee
  Tedeval: a fair evaluation metric for scene text detectors.
  In 2019 international conference on document analysis and recognition workshops (ICDARW),
  Vol. 7, pp. 14–17.
  Cited by: [item 1](#S2.I1.i1.p1.1 "In 2.3 Supported Tasks and Evaluation Protocols ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.1](#S4.SS1.p1.1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Liao et al. (2020)
  M. Liao, Z. Wan, C. Yao, K. Chen, and X. Bai
  Real-time scene text detection with differentiable binarization.
  In Proceedings of the AAAI conference on artificial intelligence,
  Vol. 34, pp. 11474–11481.
  Cited by: [Figure 3](#S1.F3 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2.1.2](#S2.SS1.SSS2.p1.1 "2.1.2 Stage-2: Image filtering ‣ 2.1 Dataset Curation and Annotation ‣ 2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.1](#S4.SS1.p1.1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 6](#S4.T6.2.4.1 "In 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Liu et al. (2020)
  Y. Liu, H. Chen, C. Shen, T. He, L. Jin, and L. Wang
  Abcnet: real-time scene text spotting with adaptive bezier-curve network.
  In proceedings of the IEEE/CVF conference on computer vision and pattern recognition,
  pp. 9809–9818.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Lucas et al. (2005)
  S. M. Lucas, A. Panaretos, L. Sosa, A. Tang, S. Wong, R. Young, K. Ashida, H. Nagai, M. Okamoto, H. Yamamoto, et al.
  ICDAR 2003 robust reading competitions: entries, results, and future directions.
  International Journal of Document Analysis and Recognition (IJDAR) 7 (2), pp. 105–122.
  Cited by: [Table 1](#S1.T1.10.1.3.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Lunia et al. (2023)
  H. Lunia, A. Mondal, and C. Jawahar
  IndicSTR12: a dataset for indic scene text recognition.
  In International Conference on Document Analysis and Recognition,
  pp. 233–250.
  Cited by: [Table 1](#S1.T1.10.1.14.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Mathew et al. (2017)
  M. Mathew, M. Jain, and C. Jawahar
  Benchmarking scene text recognition in devanagari, telugu and malayalam.
  In 2017 14th IAPR international conference on document analysis and recognition (ICDAR),
  Vol. 7, pp. 42–46.
  Cited by: [Table 1](#S1.T1.10.1.11.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Mishra et al. (2012)
  A. Mishra, K. Alahari, and C. Jawahar
  Scene text recognition using higher order language priors.
  In British Machine Vision Conference,
  Cited by: [Table 1](#S1.T1.10.1.5.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Nayef et al. (2019)
  N. Nayef, Y. Patel, M. Busta, P. N. Chowdhury, D. Karatzas, W. Khlif, J. Matas, U. Pal, J. Burie, C. Liu, et al.
  ICDAR 2019 robust reading challenge on multi-lingual scene text detection and recognition—rrc-mlt-2019.
  In 2019 International conference on document analysis and recognition (ICDAR),
  pp. 1582–1587.
  Cited by: [Table 1](#S1.T1.10.1.13.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Nayef et al. (2017)
  N. Nayef, F. Yin, I. Bizid, H. Choi, Y. Feng, D. Karatzas, Z. Luo, U. Pal, C. Rigaud, J. Chazalon, et al.
  ICDAR 2017 robust reading challenge on multi-lingual scene text detection and script identification-rrc-mlt.
  In 2017 14th IAPR international conference on document analysis and recognition (ICDAR),
  Vol. 1, pp. 1454–1459.
  Cited by: [Table 1](#S1.T1.10.1.12.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Pal et al. (2010)
  U. Pal, P. P. Roy, N. Tripathy, and J. Lladós
  Multi-oriented bangla and devnagari text recognition.
  Pattern Recognition 43 (12), pp. 4124–4136.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Paruchuri and Team (2025)
  V. Paruchuri and D. Team
  Surya: a lightweight document OCR and analysis toolkit.
  Note: <https://github.com/VikParuchuri/surya>GitHub repository
  Cited by: [§4.4](#S4.SS4.p5.1 "4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 10](#S4.T10.7.1.12.1.1 "In 4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.15.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.6.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4](#S4.p1.1 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Phan et al. (2013)
  T. Q. Phan, P. Shivakumara, S. Tian, and C. L. Tan
  Recognizing text with perspective distortion in natural scenes.
  In Proceedings of the IEEE international conference on computer vision,
  pp. 569–576.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Radford et al. (2021)
  A. Radford, J. W. Kim, C. Hallacy, A. Ramesh, G. Goh, S. Agarwal, G. Sastry, A. Askell, P. Mishkin, J. Clark, et al.
  Learning transferable visual models from natural language supervision.
  In International conference on machine learning,
  pp. 8748–8763.
  Cited by: [§4.2](#S4.SS2.p2.1 "4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Risnumawan et al. (2014)
  A. Risnumawan, P. Shivakumara, C. S. Chan, and C. L. Tan
  A robust arbitrary text detection system for natural scene images.
  Expert Systems with Applications 41 (18), pp. 8027–8048.
  Cited by: [Table 1](#S1.T1.10.1.8.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Shi et al. (2016)
  B. Shi, X. Bai, and C. Yao
  An end-to-end trainable neural network for image-based sequence recognition and its application to scene text recognition.
  IEEE transactions on pattern analysis and machine intelligence 39 (11), pp. 2298–2304.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.2](#S4.SS2.p2.1 "4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 8](#S4.T8.3.1.4.1.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Shi et al. (2018)
  B. Shi, M. Yang, X. Wang, P. Lyu, C. Yao, and X. Bai
  Aster: an attentional scene text recognizer with flexible rectification.
  IEEE transactions on pattern analysis and machine intelligence 41 (9), pp. 2035–2048.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Smith (2007)
  R. Smith
  An overview of the tesseract OCR engine.
  In Ninth international conference on document analysis and recognition (ICDAR 2007),
  Vol. 2, pp. 629–633.
  Cited by: [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.4](#S4.SS4.p5.1 "4.4 End-to-End Evaluation ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 10](#S4.T10.7.1.9.1.1 "In 4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 8](#S4.T8.3.1.6.1.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.14.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 9](#S4.T9.10.1.5.1 "In 4.2 Results on Script Identification ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4](#S4.p1.1 "4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Vijayan et al. (2025)
  V. P. Vijayan, S. Chanda, D. Doermann, and N. C. Krishnan
  Scene text recognition: an indic perspective.
  International Journal on Document Analysis and Recognition (IJDAR) 28 (1), pp. 31–40.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Wang et al. (2011)
  K. Wang, B. Babenko, and S. Belongie
  End-to-end scene text recognition.
  In 2011 International conference on computer vision,
  pp. 1457–1464.
  Cited by: [Table 1](#S1.T1.10.1.4.1 "In 1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Wang et al. (2021)
  Y. Wang, H. Xie, S. Fang, J. Wang, S. Zhu, and Y. Zhang
  From two to one: a new scene text recognizer with visual language modeling network.
  In Proceedings of the IEEE/CVF International Conference on Computer Vision,
  pp. 14194–14203.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Yao et al. (2012)
  C. Yao, X. Bai, W. Liu, Y. Ma, and Z. Tu
  Detecting texts of arbitrary orientations in natural images.
  In 2012 IEEE conference on computer vision and pattern recognition,
  pp. 1083–1090.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§2](#S2.p1.1 "2 Bharat Scene Text Dataset ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Ye et al. (2024)
  M. Ye, J. Zhang, J. Liu, C. Liu, B. Yin, C. Liu, B. Du, and D. Tao
  Hi-SAM: marrying segment anything model for hierarchical text segmentation.
  IEEE Transactions on Pattern Analysis and Machine Intelligence.
  Cited by: [§4.1](#S4.SS1.p1.1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 6](#S4.T6.2.5.1 "In 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Zhang et al. (2023)
  S. Zhang, C. Yang, X. Zhu, and X. Yin
  Arbitrary shape text detection via boundary transformer.
  IEEE Transactions on Multimedia 26, pp. 1747–1760.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§3.1](#S3.SS1.p1.1 "3.1 Scene Text Detection ‣ 3 : Proposed Baseline ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.1](#S4.SS1.p1.1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 6](#S4.T6.2.6.1 "In 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Zhao et al. (2024)
  S. Zhao, R. Quan, L. Zhu, and Y. Yang
  Clip4str: a simple baseline for scene text recognition with pre-trained vision-language model.
  IEEE transactions on Image Processing.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.3](#S4.SS3.p1.1 "4.3 Results on Cropped Word Recognition ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").
* Zhou et al. (2017)
  X. Zhou, C. Yao, H. Wen, Y. Wang, S. Zhou, W. He, and J. Liang
  East: an efficient and accurate scene text detector.
  In Proceedings of the IEEE conference on Computer Vision and Pattern Recognition,
  pp. 5551–5560.
  Cited by: [§1](#S1.p1.1 "1 Introduction ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [§4.1](#S4.SS1.p1.1 "4.1 Results on Scene-text detection ‣ 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding"),
  [Table 6](#S4.T6.2.2.1 "In 4 Experimental Analysis ‣ Bharat Scene Text: A Novel Comprehensive Dataset and Benchmark for Indian Language Scene Text Understanding").

### Appendix A [Uncaptioned image]: Installation and Usage

We open-sourced ![[Uncaptioned image]](images/fig_02.png), a toolkit for recognizing text in English and 11 Indian languages: Assamese, Bengali, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, and Telugu.1010
10
Future versions will include Urdu and Meitei. This toolkit is designed to handle the unique scripts and complex layouts of Indian languages. By releasing this toolkit publicly, we enable reproducible research, provide a common benchmark for multilingual scene text, and support the development of real-world applications across diverse Indian scripts.

We provide a user-friendly installation and usage platform, allowing our proposed baseline to be easily replicated. We firmly believe that this open-source effort will accelerate future research in Indian language scene text recognition. The installation and usage instructions are provided below.

#### Installation

[⬇](data:text/plain;base64,JCBnaXQgY2xvbmUgaHR0cHM6Ly9naXRodWIuY29tL0JoYXNoaW5pLUlJVEovSW5kaWNQaG90b09DUi5naXQKJCBjZCBJbmRpY1Bob3RvT0NSCiQgY2htb2QgK3ggc2V0dXAuc2gKJCAuL3NldHVwLnNo)

$ git clone https://github.com/Bhashini-IITJ/IndicPhotoOCR.git

$ cd IndicPhotoOCR

$ chmod +x setup.sh

$ ./setup.sh

#### Usage

[⬇](data:text/plain;base64,ZnJvbSBJbmRpY1Bob3RvT0NSLm9jciBpbXBvcnQgT0NSCgojIEluaXRpYWxpemUgdGhlIE9DUiBzeXN0ZW0Kb2NyX3N5c3RlbSA9IE9DUih2ZXJib3NlPVRydWUpCgojIERlZmluZSBpbnB1dCBpbWFnZSBwYXRoCmltYWdlX3BhdGggPSAicGF0aC90by9pbWFnZS5qcGciCgojIFBlcmZvcm0gdGV4dCBkZXRlY3Rpb24KZGV0ZWN0aW9ucyA9IG9jcl9zeXN0ZW0uZGV0ZWN0KGltYWdlX3BhdGgpCgojIFNhdmUgYW5kIHZpc3VhbGl6ZSB0aGUgZGV0ZWN0aW9uIHJlc3VsdHMKb2NyX3N5c3RlbS52aXN1YWxpemVfZGV0ZWN0aW9uKGltYWdlX3BhdGgsIGRldGVjdGlvbnMpCiMgT3V0cHV0IGltYWdlIHNhdmVk)

from IndicPhotoOCR.ocr import OCR

# Initialize the OCR system

ocr\_system = OCR(verbose=True)

# Define input image path

image\_path = ”path/to/image.jpg”

# Perform text detection

detections = ocr\_system.detect(image\_path)

# Save and visualize the detection results

ocr\_system.visualize\_detection(image\_path, detections)

# Output image saved

[⬇](data:text/plain;base64,ZnJvbSBJbmRpY1Bob3RvT0NSLm9jciBpbXBvcnQgT0NSCgojIEluaXRpYWxpemUgdGhlIE9DUiBzeXN0ZW0gd2l0aCBhdXRvbWF0aWMgbGFuZ3VhZ2UgaWRlbnRpZmljYXRpb24Kb2NyX3N5c3RlbSA9IE9DUihpZGVudGlmaWVyX2xhbmc9ImF1dG8iKQppbWFnZV9wYXRoID0gInBhdGgvdG8vY3JvcHBlZF9pbWFnZS5qcGciCgojIFBlcmZvcm0gc2NyaXB0IGlkZW50aWZpY2F0aW9uCnJlY29nbml6ZWRfbGFuZyA9IG9jcl9zeXN0ZW0uaWRlbnRpZnkoaW1hZ2VfcGF0aCkKCiMgT3V0cHV0IHJlY29nbml6ZWQgd29yZHMKcHJpbnQocmVjb2duaXplZF9sYW5nKQ==)

from IndicPhotoOCR.ocr import OCR

# Initialize the OCR system with automatic language identification

ocr\_system = OCR(identifier\_lang=”auto”)

image\_path = ”path/to/cropped\_image.jpg”

# Perform script identification

recognized\_lang = ocr\_system.identify(image\_path)

# Output recognized words

print(recognized\_lang)

[⬇](data:text/plain;base64,ZnJvbSBJbmRpY1Bob3RvT0NSLm9jciBpbXBvcnQgT0NSCgojIEluaXRpYWxpemUgdGhlIE9DUiBzeXN0ZW0Kb2NyX3N5c3RlbSA9IE9DUih2ZXJib3NlPVRydWUpCmltYWdlX3BhdGggPSAicGF0aC90by9jcm9wcGVkX2ltYWdlLmpwZyIKbGFuZ3VhZ2UgPSAiaGluZGkiCgojIFBlcmZvcm0gdGV4dCByZWNvZ25pdGlvbgpyZWNvZ25pemVkX3RleHQgPSBvY3Jfc3lzdGVtLnJlY29nbmlzZShpbWFnZV9wYXRoLCBsYW5ndWFnZSkKCiMgT3V0cHV0IHJlY29nbml6ZWQgdGV4dApwcmludChyZWNvZ25pemVkX3RleHQp)

from IndicPhotoOCR.ocr import OCR

# Initialize the OCR system

ocr\_system = OCR(verbose=True)

image\_path = ”path/to/cropped\_image.jpg”

language = ”hindi”

# Perform text recognition

recognized\_text = ocr\_system.recognise(image\_path, language)

# Output recognized text

print(recognized\_text)

[⬇](data:text/plain;base64,ZnJvbSBJbmRpY1Bob3RvT0NSLm9jciBpbXBvcnQgT0NSCgojIEluaXRpYWxpemUgdGhlIE9DUiBzeXN0ZW0gd2l0aCBhdXRvbWF0aWMgbGFuZ3VhZ2UgaWRlbnRpZmljYXRpb24Kb2NyX3N5c3RlbSA9IE9DUihpZGVudGlmaWVyX2xhbmc9ImF1dG8iKQoKIyBEZWZpbmUgaW5wdXQgaW1hZ2UgcGF0aAppbWFnZV9wYXRoID0gInBhdGgvdG8vaW1hZ2UuanBnIgoKIyBQZXJmb3JtIGVuZC10by1lbmQgT0NSCnJlY29nbml6ZWRfd29yZHMgPSBvY3Jfc3lzdGVtLm9jcihpbWFnZV9wYXRoKQoKIyBPdXRwdXQgcmVjb2duaXplZCB3b3JkcwpwcmludChyZWNvZ25pemVkX3dvcmRzKQ==)

from IndicPhotoOCR.ocr import OCR

# Initialize the OCR system with automatic language identification

ocr\_system = OCR(identifier\_lang=”auto”)

# Define input image path

image\_path = ”path/to/image.jpg”

# Perform end-to-end OCR

recognized\_words = ocr\_system.ocr(image\_path)

# Output recognized words

print(recognized\_words)

The tool is reasonably lightweight; the detection module consists of 30M parameters, the script identification module contains 80M parameters, and the 12 recognition modules (23M each) aggregate to 386M parameters in total. This architecture offers a viable alternative to large vision-language-based OCR systems, particularly for deployment in resource-constrained and on-device computing environments.
Detailed documentation for usage of our toolkit is available here1111
11
<https://bhashini-iitj.github.io/IndicPhotoOCR/>.
