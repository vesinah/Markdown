# Collaborative Workflows for Handwritten Text Recognition in Under-Resourced Manuscript Collections

> [!NOTE]
> **สรุปย่อภาษาไทยสำหรับโครงการเหมรังษี**
> - **ข้อมูลเอกสาร:** Marieke Meelen & Rachael M. Griffiths (University of Cambridge / EPHE-PSL) | *Journal of Open Humanities Data*, 11: 54, pp. 1–16 (2025)
> - **แหล่งต้นทางออนไลน์:** [https://doi.org/10.5334/johd.388](https://doi.org/10.5334/johd.388)
> - **ไฟล์ PDF ต้นฉบับในเครื่อง:** [21_collaborative_htr_johd2025.pdf](21_collaborative_htr_johd2025.pdf)
> - **หมายเหตุการดึงข้อมูล:** ดึงข้อความและภาพประกอบทั้ง 8 ภาพโดยตรงจากไฟล์ PDF ฉบับเต็ม (16 หน้า) โดยจัดรูปแบบตารางที่ 1–2 เป็น Markdown table และแปลงเชิงอรรถ 22 รายการ รวมถึงบรรณานุกรมทั้ง 26 รายการให้ครบถ้วน
> - **สาระสำคัญและแนวทางประยุกต์ใช้ในเหมรังษี:**
>   - **เวิร์กโฟลว์ตรวจทาน 3 ชั้น (Triple-Check Collaborative Workflow):** ผสานทีมวิจัยภายใน (Digital Humanities + นิรุกติศาสตร์) + พันธมิตรเทคนิคภายนอก (BDRC / Esukhia / PechaTools) + ผู้เชี่ยวชาญท้องถิ่น (พระสงฆ์ TNI กรุงกาฐมาณฑุ ทีม A เขียนใหม่ทั้งหน้า 2,233 ใบลาน / ทีม B ตรวจแก้รายบรรทัดรวม 178,263 บรรทัด) โดยการตรวจชั้นที่ 3 ช่วยจับข้อผิดพลาดแบบ Diplomatic ที่ตกหล่นจากหัวหน้าทีมได้ถึง **10–15%**
>   - **การฝึกโมเดล Layout & HTR แบบวนซ้ำ (Iterative Fine-Tuning):** ต่อยอดจากโมเดล TibSchol บน Transkribus ด้วยเทคนิคขยายเส้นฐานบรรทัดแบบ **Buffer Approach** สู่โมเดลโครงร่าง `Tibetan Manuscript 3` (`229409`, 15,006 หน้า) และ HTR `PaganTibet Ume 2` (`193821`, 900 หน้า) ลด CER เหลือ **`5.56%`** (เทียบ `6.99%` บน 490 หน้าของ `Ume 1`)
>   - **ข้อค้นพบ IAA & Error Analysis:** การวัด `Cohen's Kappa = 0.66` (20 ใบลาน / 118 บรรทัด) ชี้ว่าความแตกต่างส่วนใหญ่เกิดจากการแสดงผล Unicode สระซ้อนต่างกันระหว่าง macOS กับ Windows, ยืนยันว่า **ห้ามใช้ LLM Post-Correction** กับงานถอดความแบบ Diplomatic ที่มีตัวย่อโบราณ, และแก้สัญลักษณ์สับสน (`che mgo` / `yig mgo`) ด้วยสคริปต์แทนที่หลังประมวลผล

---

### Page 1

**DISCUSSION PAPER**

**CORRESPONDING AUTHORS:**
- **Marieke Meelen** — University of Cambridge, UK (`mm986@cam.ac.uk`)
- **Rachael M. Griffiths** — University of Cambridge, UK; EPHE-PSL, Paris, FR (`rachael.griffiths@ephe.psl.eu`)

**KEYWORDS:** handwritten text recognition; automated transcription; under-resourced languages; collaborative workflows

**TO CITE THIS ARTICLE:** Meelen, M., & Griffiths, R. M. (2025). Collaborative Workflows for Handwritten Text Recognition in Under-Resourced Manuscript Collections. *Journal of Open Humanities Data*, 11: 54, pp. 1–16. DOI: https://doi.org/10.5334/johd.388

# Collaborative Workflows for Handwritten Text Recognition in Under-Resourced Manuscript Collections

**MARIEKE MEELEN**  
**RACHAEL M. GRIFFITHS**  
*\*Author affiliations can be found in the back matter of this article*

#### ABSTRACT

This article addresses important questions that arise when trying to transcribe large and diverse historical manuscript collections, with a focus on under-resourced languages and scripts. Using a pilot study of challenging Tibetan manuscripts, we propose an efficient collaborative workflow that leverages existing layout recognition and HTR models and tools, including Transkribus, with iterative model training, and quantitative and qualitative error analysis. We show how this approach not only improves transcription accuracy but also provides a flexible framework adaptable to other under-resourced manuscript collections, supporting scalable text digitisation projects.

---

### Page 2

## 1 INTRODUCTION

Manuscript analysis and exploration present significant challenges, from complex palaeographic characteristics and the vast scale of collections to resource constraints and preservation concerns. While recent advances in handwritten text recognition (HTR) have enhanced manuscript digitisation projects and facilitated access to a greater range of materials (Nockels et al., 2024 and Terras, 2022), with notable successes through crowdsourcing initiatives (e.g. Andersdotter & Nauwerck, 2022, Causer et al., 2018, and Van Hyning et al., 2022), such approaches are not viable for all contexts, and most progress has been achieved with materials in widely-used languages and writing systems.[^1] Quick and efficient Information Retrieval (IR) tools are indispensable to access the content of handwritten resources, but for most scripts and languages, these tools are not yet available and methods to develop them have not been fully explored. Since IR crucially depends on the availability of searchable text, automating and optimising HTR is an important starting point. Therefore, this paper aims to present solutions for developing HTR for (extremely) under-resourced and/or challenging materials, using a unique collection of Tibetan manuscripts as a case study.[^2]

The focus is on presenting a workflow for digitisation and transcription, providing step-by-step guidance on planning, implementation, and the integration of automatic layout analysis and HTR.[^3] We use a corpus of circa 100,000 manuscript pages in a challenging form of Tibetan language and script to illustrate this,[^4] as it will touch on all these issues. This corpus contains a variety of ‘standard’ Tibetan Buddhist and Bön canonical works, but also more unusual texts that show traces of a religious tradition predating the introduction of Buddhism to Tibet in the 8th century. These manuscripts, collected from across Nepal and the Sino-Tibetan borderlands, represent critical yet largely unexplored textual archives. The corpus presents distinctive challenges, including complex abbreviation systems, varying states of preservation, and the extensive use of punctuation marks, ligatures, and codicological features that lack Unicode equivalents (Griffiths & Meelen, 2024). With only 12 months allocated for producing diplomatic eTexts and given the specialised nature of the content, approaches such as crowdsourcing prove unfeasible. As such, the corpus provides a perfect case study for the present article.

In Section 2, we first explore different types of pipelines to address the most important practical questions and demonstrate how a collaborative workflow (as recommended by, among others, Nockels et al., 2024, 158) can often provide the best solutions. Following these generic guidelines, in Section 3 we provide an example of training automatic layout recognition and HTR models for documents that exhibit various challenging features. This could be in terms of script or language, but also regarding the state of the manuscripts, the quality of the images, etc. We then focus on the benefits of using both quantitative and qualitative evaluation methods to further optimise the results in Section 4 before we conclude in Section 5.

## 2 CREATING A COLLABORATIVE WORKFLOW

Despite the growing popularity of crowdsourcing in the development and refinement of HTR, its success depends heavily on available expertise and resources. The Municipal Archives of Belfort project, for instance, uses an online collaborative tool called Callico to transcribe historical French documents, which is configured so that each document can be annotated

[^1]: This is not to say that advancements have not been made in low-resource languages, for example see Enstad et al. (2025), Erhard (2025), Kirmizialtin and Wrisley (2020), Noëmie et al. (2022), O’Neill and Hill (2022), and Rowinski and Keutzer (2016).
[^2]: For more details on the collection, see Berounský and Ramble (2025).
[^3]: The focus of this article is on workflows for the creation of Ground Truth and model training. For a more comprehensive roadmap covering project planning, grant writing, model training, project outputs, etc., see Romein et al. (2025).
[^4]: Tibetan is written/printed in a syllabic script based on the mid-7th century Indic Brahmi script, featuring 30 consonants with vowels positioned above or below. Many consonants can be “stacked” vertically, but only in a dedicated order and often with special forms creating specific ligatures not found elsewhere. The basic unit is the syllable, separated by a small dot (*tsheg*). Larger units (somewhat, but not exactly like clauses or sentences) are separated by a vertical stroke (*shad*). Tibetan is written horizontally from left to right. There are two basic types of Tibetan script: the “headed” or *uchen* (*dbu can*), with short horizontal lines (the ‘heads’) along the tops of many letters, and the “headless” or *umé* (*dbu med*) without them. Our manuscripts are primarily *umé*, which is significantly more challenging for HTR than *uchen* due to extensive ligatures, non-standard stacks, and a greater variety of styles, including ornamental styles for official edicts, simple styles for teaching, and elaborate cursive styles for handwritten manuscripts (cf. Van Schaik, 2014).

---

### Page 3

by two different annotators, enabling quality control through multiple editions and the exploration of different HTR training approaches (Tarride et al., 2023). Another example is *The Shakespeare’s World* project, which successfully engaged 3,926 registered volunteers and additional anonymous participants to transcribe 14,330 digital images of manuscript pages in Early Modern English over four years (Van Hyning & Wang, 2024). Such approaches and numbers are difficult to replicate for projects dealing with languages, scripts, or genres that require specialised palaeographic, linguistic, and/or cultural expertise, where the potential pool of capable and motivated transcribers is far smaller. Time constraints – particularly in the context of time-limited funding – further complicate such initiatives. As such, alternative collaborative workflows can offer more sustainable and efficient options for both OCR (as shown by the approach taken by Luo & Van der Kuijp, 2024 for Tibetan *uchen* texts) and HTR, as we demonstrate in this paper.

Therefore, before starting any transcription project, especially when source materials present difficulties, it is important to consider not only the available tools but also the design of an appropriate workflow. Here we focus on practical considerations that should be addressed prior to transcription work, including issues specific to manuscript collections that contain difficult languages and/or scripts, or that present other difficulties due to poor accessibility, low image quality and/or simpler, but equally challenging, considerations of corpus size.

### 2.1 PRACTICAL QUESTIONS

The most important question to ask from the outset is: what has already been done for the new (type of) dataset? Are there others who have already tried to develop HTR models for this particular language and script? If so, are these models available and can they be applied effectively to the new dataset? If not directly applicable, can they be fine-tuned further and/or optimised, for example, by adding more Ground Truth from the new dataset? Any models that are freely available – either for layout analysis (i.e. detecting text blocks on a page) or for HTR – are worth testing first before developing a new HTR project from scratch.

If no models are available, one option for transcribing materials (whether audiovisual or written texts/manuscripts) is to outsource the task to a commercial provider. For handwritten texts, for example, companies like CalfaHTR[^5] can train or fine-tune existing models using supplied data. Even when funding permits, however, this option comes with notable limitations. First, many providers charge not only for the training and fine-tuning of a dedicated model but also for every subsequent batch of transcriptions and addition of Ground Truth. Secondly, commercial enterprises usually do not release the models trained on client data, or they may only be accessible within the company’s platform. This can create difficulties with dissemination and obligations set by funding agencies, which often require outputs of academic projects that are publicly funded to be accessible to the public. It also severely limits future research in the same area. Finally, reliance on third-party providers for even minor updates or adjustments can be both costly and time-consuming.

For academic projects in particular, it is often more viable to train and/or fine-tune your own model(s), either completely from scratch or using dedicated HTR platforms or software such as Transkribus,[^6] eScriptorium,[^7] OCR4all,[^8] or Kraken.[^9] Differences among these lie in the extent to which they require some technical knowledge and/or access to server environments with sufficient processing power to store and train models. This is the case for eScriptorium, OCR4all and Kraken, which may be a disadvantage for teams without such resources. Transkribus, by contrast, is fully web-based with a more user-friendly interface, but models trained on the platform are not open source: they can be shared publicly, but only within the Transkribus ecosystem. In addition, some Transkribus features are paid-for and processing large batches can take time depending on queue length.

[^5]: https://calfa.fr/direct-ocr.
[^6]: https://www.transkribus.org/.
[^7]: https://gitlab.com/scripta/escriptorium/.
[^8]: https://www.ocr4all.org/.
[^9]: https://kraken.re/main/index.html.

---

### Page 4

The questions of available time and funding are therefore as critical as those concerning a project’s specific starting point: are there existing models available, and how can resources be best used to optimise results? The following section presents pragmatic answers to these questions through the creation of a collaborative workflow for a large corpus of challenging Tibetan texts.

### 2.2 PRAGMATIC ANSWERS

For a growing corpus of Tibetan manuscripts, we propose answering the above questions pragmatically by developing a collaborative HTR pipeline that makes optimal use of both new technologies and human expertise. Despite a recent increase in digital resources for processing and analysing Tibetan texts, including Natural Language Processing (NLP) resources and corpora (cf. Barnett & Engels, 2025 and Meelen et al., 2024), as well as OCR and HTR models (Erhard, 2025, Griffiths, 2024, and Rowinski & Keutzer, 2016), initial testing of the latter suggested that these would not be suitable for the corpus of the current study. Instead, we evaluated two publicly available models on Transkribus (*Tibetan Cursive (Drutsa): 176765* and *Tibetan Cursive (Betsug): 54935*), developed by the *TibSchol* project at the Austrian Academy of Sciences,[^10] and using the recently released BDRC OCR app.[^11] The *TibSchol* models were trained on 500 pages of *umé* script from a corpus of Tibetan Buddhist scholastic literature written between the 11th and 14th centuries. Transcriptions are produced in Wylie (i.e. romanised script cf. Wylie, 1959). The BDRC app is an open-source desktop application that provides five models for different script styles (*Betsug*, *Drutsa*, *Modern*, *Woodblock*, and *Woodblock-Stacks*), offering broad OCR coverage across Tibetan text varieties. Transcriptions can be produced in Wylie or Tibetan Unicode. Although the amount of training data used is not specified, it draws on transcriptions from a range of sources including BDRC and MonlamAI.[^12]

As shown in Figure 5, existing models perform poorly on our manuscripts (detailed in Section 4), as both the script and the language differ significantly from the standard Classical and Modern Tibetan texts that those tools and resources were trained on. From the point of view of NLP, the proposed workflow is therefore specifically designed for no- or low-resource (historical) languages where any kind of model must be trained from scratch. This approach leverages a collaborative framework of stakeholders, implements strict transcription conventions, and integrates multiple evaluation methods to ensure quality while maintaining efficiency.

Figure 1 shows the multi-phase process fostering interdisciplinary collaboration between academic, technical, and local expertise. It involves three key entities: the Internal HTR Team, the External HTR Team, and the Annotation Teams.

![Figure 1: Collaborative HTR Workflow](images/pdf_fig_01.png)

**Figure 1** Collaborative HTR Workflow.

[^10]: The Dawn of Tibetan Scholasticism (11th–13thc.) (H2020-Cog-101001002), https://cordis.europa.eu/project/id/101001002/reporting.
[^11]: https://github.com/buda-base/tibetan-ocr-app.
[^12]: https://monlam.ai/.

---

### Page 5

The Internal HTR Team consists of experts in Digital Humanities and Tibetan philology. They are responsible for selecting and uploading batches of manuscript images for processing, reviewing the quality of transcriptions generated during the workflow, and training HTR models. The External HTR Team comprises two critical partner organisations: BDRC and Esukhia. BDRC, a leader in the digital preservation of Buddhist texts, acts as the central repository for images and transcriptions, facilitating data sharing between collaborators and ensuring accessibility and continuity. The second partner, Esukhia, is a global NGO focusing on Tibetan language teaching and tech solutions. Within our workflow, they set up the manuscript images and transcriptions on PechaTools, a platform developed by Esukhia especially for Tibetan HTR and OCR. This online tool is easy to use and therefore serves as a centralised platform for all collaborators in the transcription process.[^13] The third collaborative partners are the Tibetan monks from the Triten Norbutse Institute (TNI) in Kathmandu, who are experts at reading the difficult types of *umé* Tibetan script in our corpus.

#### 2.2.1 Transcription Process

The transcription process is divided into two primary tasks: manual transcription and correction of automated transcriptions. These tasks are carried out by two separate annotation teams, Team A and Team B, based at the TNI in Kathmandu. The Internal HTR Team first selects images for processing based on criteria such as image quality and script type, currently focusing on a wide range of versions of the *umé* script. These selected manuscripts are then organised into batches for either manual transcription (Team A) or correcting automatic transcription (Team B), streamlining our processing efforts in subsequent stages. Team A inputs transcriptions of images of entire pages to create new Ground Truth from scratch. Team B focuses on correcting automated transcriptions, line by line, ensuring that errors introduced by the automated process are identified and rectified. Initially, these transcriptions were generated by one of the *TibSchol* models mentioned above (*TibSchol Cursive (Drutsa)*). However, as the project progressed we have switched to using our own models, which produce significantly fewer errors for correction. The transcriptions from both teams are submitted to the respective team leaders, which are double-checked for accuracy, before undergoing a final review by the Internal HTR Team. The team leaders play a key role in overseeing the transcription process, flagging potential errors, and ensuring high-quality output through the PechaTools platform.

The final round of checks conducted by the Internal HTR Team verify accuracy and consistency, paying particular attention to whether transcriptions remain diplomatic (i.e. retain spelling variants and abbreviations) or have been silently expanded or standardised. This third and final check proved an essential step in the overall workflow, with 10-15% of errors missed by team leaders during the initial checks. Common mistakes identified by the Internal HTR Team are used to improve training materials, discussed in Section 2.2.2. In the course of four months, 2,233 folios were transcribed by Team A and reviewed by their team leader. They then switched to HTR correction tasks for the remaining eight months, after the first HTR model was trained, refining transcriptions for future model training alongside Team B. Over the course of 12 months, a total of 178,263 lines were corrected by the annotators and reviewed by team leaders.

Once the transcriptions were finalised by the Internal HTR Team, they were exported to Transkribus as Ground Truth for training HTR models. This choice was made because of the existing *TibSchol* models on Transkribus, and using it avoided the need to set up separate servers. Strategies for optimising and improving these models are discussed in Section 3.

#### 2.2.2 Training & Tool usability

At its core, PechaTools is designed to optimise the transcription workflow by integrating multiple stages of proofreading within a single interface. By consolidating transcription efforts and minimising the risk of errors and oversights, the tool ensures stringent quality control throughout the transcription process. Figure 2 shows the basic functionalities of the manual input tasks with a field on top showing the image of an entire page, in the typical Tibetan ‘pecha’ (i.e. pothi) format. Below the image is a text field where Team A members can type the

[^13]: For PechaTool customisation options, join the OpenPecha community and contact the developers with specific requests and server access.

---

### Page 6

text in Tibetan Unicode script, to render the text of the original image as closely as possible. Since not all complex graphemes, abbreviated forms, or foreign-script symbols in the original text exist in Tibetan Unicode, a detailed transcription manual was created and is regularly updated (Meelen & Griffiths, 2025).

![Figure 2: Screenshot of PechaTools manual input interface](images/pdf_fig_02.png)

**Figure 2** Screenshot of PechaTools manual input interface.

Before starting transcription tasks, the Internal HTR Team held an afternoon training session with the annotators at the TNI in Kathmandu. The PechaTools interface proved intuitive and straightforward; the main difficulties involved creating Google accounts (the simplest access method). Annotators were then given two weeks to test the tool and its functionalities, during which they arranged one remote video conference to troubleshoot issues mostly related to Google accounts and WiFi connectivity (if there is insufficient access to a stable internet connection, larger images may take longer to load). All technical issues were logged in a shared document for the Esukhia developers to resolve.

After the two-week testing period, the Internal HTR Team revisited the TNI annotators with an updated transcription manual and improved networking equipment. In addition, the Esukhia programmers refined the interface based on feedback, adding a key feature: reviewers could now highlight errors in red (using buttons located above the image, shown in Figure 3). This functionality significantly improved the workflow by facilitating error correction and enabling learning from mistakes without requiring reviewers’ physical presence. Following this second visit, the transcription manual was updated once more and the first batch of images were uploaded to the tool. Subsequent issues were reported to the team leaders, who liaised with the local project contact in Kathmandu and the Internal HTR Team.

![Figure 3: Screenshot of PechaTools line correction interface with built-in dictionary](images/pdf_fig_03.png)

**Figure 3** Screenshot of PechaTools line correction interface with built-in dictionary.

---

### Page 7

Reviews of the first few batches revealed a number of recurring issues with challenging glyphs and characters, which prompted the Internal HTR Team to create an additional ‘cheat sheet’ with 10 easy rules for transcription input and correction (Griffiths & Meelen, 2025a), discussed with the annotators in a follow-up online training session. Another feature to aid transcription conventions is the PechaTools inbuilt ‘dictionary’ that displays a list of over 10,000 glyphs of Tibetan abbreviations, their expansions, and how to accurately represent them in diplomatic transcriptions, shown on the top left of Figure 3. These types of transcriptions that provide the closest possible rendition of what is in the original manuscript (i.e. including contracted forms and any spelling variation) are of crucial importance for philological and linguistic research. The diplomatic versions will at a later stage be normalised to create additional transcriptions in a more standardised form of Tibetan that is better suited for IR and other downstream NLP tasks (cf. Griffiths & Meelen, 2025b). The Annotation Teams can reference these, alongside the more detailed transcription manual, to ensure consistent rendering of the original manuscript. The dictionary, cheat sheet, and manual are continuously updated to capture and document new abbreviations, graphemes, and so forth.

To aid usability, the PechaTools interface can be displayed in Tibetan (Figure 2) or English (Figure 3), with clearly marked buttons to submit (green) and reject (red, for team leaders and the Internal HTR Team only) tasks. Tasks are rejected if there are mistakes, which team leaders or members of the Internal HTR Team can highlight in red, as shown in Figure 3. In this way, the TNI team leaders can return tasks to the annotators, and the Internal HTR Team members can return tasks to the team leaders so they can see and fix their errors, ask questions, and receive further feedback whenever necessary to learn more and improve transcription accuracy. All users can monitor their progress and navigate back to submitted tasks through the history panel on the left. The one feature that proved underused was the inbuilt dictionary; this was not due to usability issues but rather the challenging nature of this particular corpus and the existing expertise of the TNI annotators. The dictionary is made up of abbreviations that the annotators were familiar with and comfortable transcribing, however, the unfamiliar abbreviations they needed help with were not yet included. From a usability point of view, this feature should be tested again on a different type of dataset. For our current dataset, this issue can only be resolved through additional work, such as normalisation and dictionary checking, which are implemented further down the pipeline (cf. Griffiths & Meelen, 2025b).

Large-scale HTR projects that rely on crowdsourcing typically calculate Inter-Annotator Agreement (IAA) to track progress and annotator accuracy. Our workflow employs a different quality control strategy: we use specialist annotators with demonstrated expertise in these challenging texts and implement a triple-check workflow with tiered review by experienced team members. To validate the clarity of our transcription conventions and ensure consistent application of diplomatic transcription rules, we conducted a limited IAA test on 20 folios (118 lines) where each line was independently transcribed by two different annotators from the team. The resulting Cohen’s Kappa of 0.66 indicated moderate agreement. Analysis of the discrepancies showed that variation often stemmed from Unicode rendering issues, such as double vowels and stacking being displayed differently on Mac and Windows systems, rather than genuine transcription errors. Our triple-check workflow systematically identifies and corrects these platform-specific errors, making it both more reliable and more time-efficient than repeated IAA testing for ensuring transcription consistency.

Although we made a deliberate choice to work with Tibetan-specific collaborators such as the BDRC and Esukhia, our general workflow can be transferred to any other collection of under-resourced languages. The core components of our workflow – image selection, batch assignment, transcription and correction tasks, and multi-tiered review – are language-agnostic and can be readily applied to other languages, scripts, and contexts. The Tibetan-specific elements lie primarily in the transcription conventions, the PechaTools dictionary of abbreviations, and the interface’s accommodation of Tibetan Unicode and pecha formats. By modularising these language-dependent components, the workflow facilitates straightforward adaptation through the substitution of relevant transcription manuals, character sets, and data repositories.

## 3 TRAINING LAYOUT & HTR MODELS

As outlined above, when it comes to HTR training, leveraging existing models is generally recommended as it can save considerable time and resources. However, the suitability of pre-

---

### Page 8

trained models varies significantly depending on the target corpus. For both layout recognition and HTR, we began by testing models developed by the *TibSchol* project to asses its capabilities with our materials and evaluate whether adaptation or a complete rebuild would be more appropriate.

### 3.1 AUTOMATIC LAYOUT RECOGNITION

While the Tibetan Pecha model (Transkribus Model ID: 54306), designed specifically for pothi format manuscripts, provided a useful starting point for layout recognition, it proved insufficient for our corpus. One factor is the difference in image quality: while the *TibSchol* model was primarily trained on black-and-white scans of manuscripts, the dataset for the present case study includes a combination of high- and low-resolution digital images and scanned materials. Additionally, these new manuscripts feature more ornate elements, including drawings with labels or descriptions, tables, and decorated borders, which were less common in the original *TibSchol* training data.

Rather than starting from scratch, we adopted an iterative approach that progressively refines model performance through the incorporation of additional Ground Truth, enabling targeted improvements and reducing the computational and environmental costs associated with repeated large-scale training. We initially applied the Tibetan Pecha layout recognition model for automatic detection of baselines and text regions and its output was then corrected by the Internal HTR Team. Corrections ranged from minimal adjustments, such as extending baselines to include stray letters to complete redrawing of baselines and text regions. These corrections formed our initial dataset of 900 training pages, resulting in a fine-tuned model with an accuracy percentage of 7.43%.[^14] As we processed more manuscripts, it became evident that the corpus contained greater layout variations than initially anticipated – a common challenge when working with large, diverse collections. However, the robustness of the initial layout recognition model allowed us to systematically address these variations through continued iteration. Additional rounds of manual corrections and retraining were undertaken, using: 7,212 training pages (yielding an mAP of 4.8%), and 15,006 training pages (mAP of 5.43%).[^15] This gradual expansion of training data enabled us to develop a generalised layout model (*Tibetan Manuscript 3: 229409*) capable of accurately segmenting text regions across our corpus. This model now accommodates variations in layout and quality, making it sufficiently robust for broader applications beyond our specific dataset.

### 3.2 HANDWRITTEN TEXT RECOGNITION

For HTR, we initially used the Drutsa and Betsug models, transcribing text into the Wylie transliteration system, which presented significant limitations for our purposes. While Wylie is a widely used system for Tibetan studies, it poses accessibility challenges for downstream applications. Additionally, these models exhibited limited success in handling the linguistic and orthographic features in the present corpus. To make the most of the available tools and navigate these constraints, we decided to leverage the pre-trained *TibSchol* models to generate initial transcription data, which we then converted to Tibetan Unicode format. These converted transcriptions underwent thorough correction, as detailed in the workflow above, before being used as Ground Truth for training.

We followed a similar iterative approach to training HTR models as we proposed for layout analysis in the previous section. We initially trained a model using 490 pages of triple-checked data, achieving a Character Error Rate (CER) of 6.99%.[^16] This model was used to generate transcriptions, replacing the *TibSchol* models, which were then corrected and incorporated back into the training data. Our subsequent model, trained on 900 pages, achieved an improved CER of 5.56% and has become our primary HTR solution, demonstrating satisfactory results across

[^14]: This model was trained in May 2024. Transkribus labels the accuracy percentage as ‘mAP’ in their interface, but this refers to an accuracy percentage for layout recognition evaluation, where lower values indicate better performance. This should not be confused with standard Mean Average Precision (mAP) metrics, where higher values typically indicate better performance. Transkribus reserves true mAP calculations for more complex layout models such as their ‘Table’ and ‘Field’ models.
[^15]: These models were trained in August and November 2024, respectively.
[^16]: This first HTR model (*PaganTibet Ume 1: 131553*) was trained in July 2024, https://app.transkribus.org/models/public/text/pagantibet-ume-1.

---

### Page 9

the corpus.[^17] Although a CER below 10% is considered efficient for automated transcription, the considerable diversity of scripts, hands, and other palaeographic features in our corpus (see Figure 4) means that performance inevitably varies, with clearer and more common scripts yielding better results than others. This variety in performance is discussed further in Section 4.1. We therefore anticipate further improvements through additional Ground Truth and plan to train more models accordingly.

![Figure 4: Selection of images from different subcollections for qualitative evaluation](images/pdf_fig_04.png)

**Figure 4** Selection of images from different subcollections for qualitative evaluation.

[^17]: The second model (*PaganTibet Ume 2: 193821*) was trained in October 2024, https://app.transkribus.org/models/public/text/pagantibet-ume-2-v2.

---

### Page 10

The CERs in this section are those provided by Transkribus, which is currently their only way of evaluating new HTR models. Since CER is not always an insightful or sufficient metric, in the next section we present a more detailed, qualitative evaluation to understand how these results can be improved in the most efficient way.

## 4 EVALUATING, OPTIMISING & SHARING RESULTS

Although measuring CERs is the standard way to evaluate and compare different HTR models within Transkribus, there are some issues with this approach. First, as an evaluation metric it differs from usual approaches in NLP tasks because it effectively uses the validation split as a test set to calculate the error rates. This means that the rates are properly calculated (i.e. on unseen data), but it also means that the validation set cannot be used to optimise parameters as is usually the case for NLP tasks.[^18] In general, quantitative evaluation through CER comparison is useful to quickly compare models that are trained in similar ways and also to compare models externally, i.e. to other available HTR models. When it comes to improving HTR models in the most efficient way (i.e. not simply through adding more Ground Truth), it is important to understand the types of errors, which is why we also conducted an in-depth qualitative error analysis presented in the next section. Based on these findings, we propose specific suggestions for optimising results in large, difficult collections.

### 4.1 QUALITATIVE ERROR ANALYSIS

In addition to comparing CERs of different models, it is useful to carry out a qualitative evaluation of the results to get a more accurate picture of the actual errors. Better insight into these is not only useful for selecting suitable models, but can also guide decisions about which materials should be prioritised for Ground Truth to speed up and improve accuracies (Romein et al., 2025). A common issue with HTR models for large and varied datasets is overfitting, i.e. training a model that performs well on one specific subset of the data (e.g. one type of Tibetan *umé* script), but yields very bad results for any other types as it fails to generalise beyond the very specific handwriting found in the training set. Because both time and resources are usually limited, particularly in academic contexts, it is often worth conducting an in-depth error analysis in the initial stages to be able to make strategic decisions about model training.

In order to evaluate and improve HTR performance, we tested four different models on 10 randomly selected pages of unseen images, some of these are shown in Figure 4. These images were deliberately chosen from two texts (labelled here as 070 and 073) in a subcollection of the corpus that was not yet represented in the training data. The 10 images, five from each text, contain title pages and full manuscript pages. These pages are challenging for any Tibetan *umé* model because they represent a wide variety of writing styles, layouts, as well as text and image quality. Since all of these styles are amply represented in our larger corpus, they form a good test case for in-depth error analysis. In addition to measuring the Levenshtein distances (i.e. the minimum number of single-character edits including insertions, deletions, or substitutions) and the percentage of difference from the original Ground Truth (which was manually transcribed and checked), we go through each page and analyse the types of errors and why they may have occurred.

The first model is the *TibSchol* Drutsa model and the second is the Drutsa model from the BDRC app. The third and fourth models are our own models (‘Ume1’ and ‘Ume2’) trained on 490 and 900 pages respectively from the present corpus, but from different subcollections. Table 1 shows an overview of the % errors, while Table 2 provides the Levenshtein distances for the same set of images.

[^18]: For details, see https://blog.transkribus.org/en/how-is-the-cer-calculated-in-transkribus. Note that Transkribus calculates CERs for both the training and validation sets. The former are usually much lower than those on the validation sets, but we do not report them here as we do not consider it to be a helpful evaluation metric.

---

### Page 11

**Table 1** % Errors from four HTR models for 10 pages from two different texts (070 and 073) per page followed by the averages of five pages.

| PAGEID | TIBSCHOL | BDRC | UME1 (490 PAGES) | UME2 (900 PAGES) |
| --- | ---: | ---: | ---: | ---: |
| 070_1 | 58.30% | 43.75% | 25.70% | 7.46% |
| 070_2 | 51.05% | 44.53% | 21.37% | 12.75% |
| 070_3 | 58.59% | 56.86% | 28.41% | 6.12% |
| 070_4 | 35.32% | 37.36% | 23.17% | 3.46% |
| 070_5 | 38.93% | 46.20% | 16.76% | 7.42% |
| **Av070** | **48.44%** | **45.74%** | **23.08%** | **7.44%** |
| 073_1 | 73.47% | 100.00% | 45.95% | 29.41% |
| 073_2 | 78.73% | 83.93% | 68.48% | 36.14% |
| 073_3 | 48.94% | 50.50% | 31.93% | 16.35% |
| 073_4 | 73.38% | 44.17% | 25.71% | 16.89% |
| 073_5 | 69.27% | 60.00% | 23.82% | 18.04% |
| **Av073** | **68.76%** | **67.72%** | **39.18%** | **23.37%** |

**Table 2** Levenshtein distances per HTR model for the same 10 pages from texts 070 and 073 including averages of fives pages.

| PAGEID | TIBSCHOL | BDRC | UME1 (490 PAGES) | UME2 (900 PAGES) |
| --- | ---: | ---: | ---: | ---: |
| 070_1 | 243 | 179 | 95 | 31 |
| 070_2 | 169 | 145 | 64 | 38 |
| 070_3 | 273 | 278 | 128 | 26 |
| 070_4 | 118 | 127 | 75 | 14 |
| 070_5 | 136 | 170 | 59 | 27 |
| **Av070** | **187.8** | **179.8** | **84.2** | **27.2** |
| 073_1 | 21 | 63 | 12 | 7 |
| 073_2 | 163 | 187 | 135 | 63 |
| 073_3 | 110 | 128 | 68 | 37 |
| 073_4 | 169 | 101 | 48 | 31 |
| 073_5 | 167 | 145 | 53 | 36 |
| **Av073** | **126** | **124.8** | **63.2** | **34.8** |

Figure 5 visualises the Levenshtein distances from Table 2 for easier comparison. Although there is no page-to-page development, a line chart clearly shows how well each model performs on every single page. For title pages with little text, like 073_1, numbers for all models are naturally lower as there are fewer opportunities for deletions and substitutions in particular. For pages with five or six lines of text, such as 070_1 and 070_3, Levenshtein distances are naturally higher. Overall a clear pattern emerges, however, with the *TibSchol* and BDRC models yielding very similar results with higher error rates for all test pages than the new Ume models. Although writing styles in the Ground Truth for both the Ume1 and Ume2 models differ from those found in these test pages, they outperform the other two models on every single test page. Crucially, the larger Ume2 model, trained on 900 pages, is consistently better than the smaller model. This is not surprising, but it does provide a good indication that it is very likely that more significant gains can be made in lowering error rates when more (and more varied) Ground Truth from our corpus is added. Another reason for the higher error rates with the *TibSchol* and BDRC models lies in the nature of their Ground Truth, which is of a more consistent variety of Tibetan *umé* with fewer exceptional spellings, abbreviations, etc. They differ in terms of content too, with training data focused mainly on Buddhist texts. Our present corpus also contains a mixture of Buddhist and Bön texts, as well as pre-Buddhist rituals and myths. When aberrant orthography and specific abbreviations are found in the Ground Truth, they are easier to recognise and therefore transcribe correctly in the unseen images. Finally, the *TibSchol* model has a specific disadvantage in this particular test setting because of the additional step of converting Tibetan Wylie to Tibetan Unicode, discussed in Section 3.2.

---

### Page 12

![Figure 5: Levenshtein distances compared to the Ground Truth per test page for each model](images/pdf_fig_05.png)

**Figure 5** Levenshtein distances compared to the Ground Truth per test page for each model.

When it comes to specific errors, images that are of poorer quality and/or feature a very different form of *umé* script, such as Figure 4c, are much more challenging for any HTR model. Although Figure 4c contains only three lines of text, Figure 5 shows relatively high Levenshtein distances across all four models for this page (073_2). This is confirmed by the high percentage of differences for the corresponding page in Table 1. To address these challenges in future or other HTR projects, preprocessing images to enhance quality could be beneficial. Additionally, including more samples of these diverse script forms in the Ground Truth could improve model performance.

Other frequent errors are those with special symbols. An example of this is shown in Figure 6 with an excerpt of a glyph called *che mgo*, often found at the start of new texts (e.g. Figure 4d). As there are two similar-looking symbols in Tibetan Unicode, annotators often confuse the two, leading to higher error rates. Similar issues arise with decorative symbols: our transcription conventions prescribe a simpler rendering, but some annotators produce a more decorated version, thus complicating the training data and increasing the model’s error rates. An example of this is shown in Figure 7. Finally, some frequent “errors” occur when the model output is actually correct, but the reference transcription it was compared to contains mistakes. These, alongside the other errors discussed here can easily be addressed, which we will turn to in the next section.

![Figure 6: A che mgo symbol with the incorrect (in red) and correct (in green) transcriptions](images/pdf_fig_06.png)

**Figure 6** A *che mgo* symbol with the incorrect (in red) and correct (in green) transcriptions.

![Figure 7: A decorative yig mgo symbol with the incorrect and correct transcriptions](images/pdf_fig_07.png)

**Figure 7** A decorative *yig mgo* symbol with the incorrect and correct transcriptions.

---

### Page 13

### 4.2 OPTIMISING RESULTS

The detailed error analysis shows that there are multiple ways to improve the workflow and specific parts of the pipeline to optimise the results of our layout and HTR models. For layout recognition, for example, it is important to think about careful cropping of images to avoid cutting off marginal data that could be important. Similarly while correcting baselines can feel inconsequential, even small misalignments (e.g. lines that do not fully extend) can cause glyphs to be missed and significantly affect HTR results. To address this, we implemented a ‘buffer’ approach during Ground Truth preparation, manually extending baselines beyond the actual writing boundaries, shown in Figure 8. This improved results in many cases, although effectiveness still varied depending on factors such as image fading, skewed image orientation, and manuscript warping.

![Figure 8: Example of the buffer approach used in layout recognition](images/pdf_fig_08.png)

**Figure 8** Example of the ‘buffer’ approach used in layout recognition. While the method performs well on clean, well-aligned images (top), its accuracy decreases when image quality is poor or the orientation is skewed (bottom).

When it comes to HTR, the most obvious way to optimise results is paying closer attention to the training data. Since we require diplomatic transcriptions of challenging texts with complex abbreviations, using Large Language Models (LLM) for postcorrection, which is used in the workflow presented by Luo and Van der Kuijp (2024), does not work in our case. Just like the manual transcriptions for the 10 test pages, the Ground Truth from the *TibSchol* and BDRC models was not triple-checked, but only single- or double-checked by expert annotators and yielded worse results as a consequence. This is why the proposed workflow above contains checks by at least three different experts, which helped the performance of the new Ume models. These annotators all need to be trained well to provide high-quality diplomatic Ground Truth, however. This is why it is useful to regularly conduct detailed analyses like the above 10-page test of different subcollections to check for frequent errors. With these qualitative results, it is possible to update and extend transcription manuals and provide additional training opportunities for all annotators. Recurring errors that appear in the same context, especially those to do with non-text symbols such as those in Figures 6 and 7 can furthermore be automatically changed with a postprocessing replacement script.[^19] Finally, deliberately selecting texts with writing styles not yet represented in the Ground Truth helps prioritise which data to correct for expanding the training corpus.

### 4.3 STORING & SHARING RESULTS

The proposed collaborative workflow is designed in part to facilitate secure data sharing and storage. Rather than maintaining images and transcriptions (in the form of eTexts) in a single location, they are stored and backed up on local servers, cloud storage, and BDRC servers. As

[^19]: https://github.com/pagantibet/htr/.

---

### Page 14

a digital library, the BDRC provides ample secure storage, but more importantly, images and eTexts can be shared through their multilingual, user-friendly online archive called BUDA.[^20] While Transkribus offers many advantages for HTR workflows, it does not allow downloads of layout recognition or HTR models. Our models are publicly available, but only on the Transkribus platform, which requires a (free) user account.[^21] Meanwhile our code, Ground Truth, and training materials are backed up and available open-access.[^22]

## 5 CONCLUSION

In this article we first outlined important questions that arise when trying to transcribe a large corpus of very complex historical manuscripts. We propose solutions in the form of an efficient collaborative workflow, leveraging existing models and tools such as Transkribus, as well as conducting both quantitative and qualitative error analyses to continuously update and improve transcription conventions and training materials for annotators. In terms of portability, Transkribus’s options are limited, but our models are publicly available on their platform and our code and Ground Truth are available open-access so future Tibetan HTR projects can consider using alternatives like Kraken or eScriptorium if it suits their needs.

Our case study shows that strong results can be achieved through the strategic integration of different stakeholders and collaborative infrastructures. We specifically found that starting with existing models, followed by targeted refinement and gradual scaling, to be an effective approach for balancing efficiency with optimal performance across diverse manuscripts. This not only reduced computational resources and environmental impact compared to training from scratch but also proved particularly effective for managing the inherent complexities of historical manuscript collections. While pre-trained models offer valuable starting points for both layout analysis and HTR, successful adaptation to large specialised collections requires systematic iteration and careful attention to corpus diversity. As outlined in Section 2.2, our workflow is optimised for Tibetan, and our workflow, code, models and tools can be directly implemented and used by anyone working on Tibetan *umé* manuscripts. Beyond that, this workflow provides a scalable model for projects developing HTR pipelines for non-Latin, under-represented, and/or under-resourced collections.

## ACKNOWLEDGEMENTS

We would like to thank the journal’s editor and four anonymous reviewers for their valuable feedback. We also express our gratitude to the internal PaganTibet project members, our collaborators at the BDRC and Esukhia, and especially our annotators at the TNI in Kathmandu: Sherab Chokgyal (Team Leader), Tsewang Drukgyal, Tsultrim Gyaltsen (Team Leader), Tsognyi Gyatso, Tritsuk Lhundup, Tsultrim Palsang, Palgyi Wangchuk, Tsukphud Rabsal, Tsugphud Woeser, and Sherap Woser.

## FUNDING STATEMENT

This work was partially funded by the European Union (ERC, Pagan Tibet, 101097364). Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the European Union or the European Research Council Executive Agency. Neither the European Union nor the granting authority can be held responsible for them.

## COMPETING INTERESTS

The authors have no competing interests to declare.

[^20]: www.bdrc.io/buda-archive/.
[^21]: See Models *PaganTibet Ume 1* (Transkribus ID: 131553) and *PaganTibet Ume 2* (ID: 193821).
[^22]: The code is available through the PaganTibet GitHub repository. The Ground Truth (Griffiths et al., 2025) is deposited on Zenodo, as are the HTR Manual (Meelen & Griffiths, 2025), and the HTR Cheat sheet (Griffiths & Meelen, 2025a).

---

### Page 15

## AUTHOR AFFILIATIONS

- **Marieke Meelen** ([orcid.org/0000-0003-0395-8372](https://orcid.org/0000-0003-0395-8372))  
  University of Cambridge, UK
- **Rachael M. Griffiths** ([orcid.org/0000-0003-1381-0718](https://orcid.org/0000-0003-1381-0718))  
  University of Cambridge, UK; EPHE-PSL, Paris, FR

## REFERENCES

- Andersdotter, K., & Nauwerck, M. (2022). Secretaries at work: Accessing Astrid Lindgren’s stenographed manuscripts through expert crowdsourcing. In K. Berglund, M. La Mela, & I. Zwart (Eds.), *Proceedings of the 6th digital humanities in the Nordic and Baltic countries conference (dhnb 2022)* (p. 9–22). Retrieved from https://dhnb.eu/conferences/dhnb2022/
- Barnett, R., & Engels, J. (2025). Assembling a Digital Toolkit: An Introduction to Text-mining for Modern Tibetan. *Revue d’Etudes Tibétaines*, 74, 5–43.
- Causer, T., Grint, K., Sichani, A.-M., & Terras, M. M. (2018). ‘Making such bargain’: Transcribe Bentham and the quality and cost-effectiveness of crowdsourced transcription. *Digital Scholarship in the Humanities*, 33, 467–487. Retrieved from https://api.semanticscholar.org/CorpusID:52185436
- Enstad, T., Trosterud, T., Røsok, M. I., Beyer, Y., & Roald, M. (2025). Comparative analysis of optical character recognition methods for Sámi texts from the National Library of Norway. Retrieved from https://arxiv.org/abs/2501.07300
- Erhard, F. X. (2025). Text and Layout Recognition for Tibetan Newspapers with Transkribus. *Revue d’Etudes Tibétaines*, 74, 128–171.
- Griffiths, R. M. (2024). Handwritten text recognition (HTR) for Tibetan manuscripts in cursive script. *Revue d’Etudes Tibétaines*, 72, 43–51. https://doi.org/10.1553/TibSchol_ERC_HTR
- Griffiths, R. M., & Meelen, M. (2024). Uncovering Tibet’s Oldest Religion through AI-enhanced Handwritten Text Recognition. *Cambridge Open Engage*. https://doi.org/10.33774/coe-2024-6d77x
- Griffiths, R. M., & Meelen, M. (2025a). *HTR Input and Correction Cheat Sheet: 10 Basic Rules and Protocols for Diplomatic Transcription*. Zenodo. https://doi.org/10.5281/zenodo.17251318
- Griffiths, R. M., & Meelen, M. (2025b). How ‘Pagan’ is my text? Information Extraction from untranscribed data. In *Proceedings of Computational Humanities Research 2025*.
- Griffiths, R. M., Meelen, M., Berounský, D., des Jardins, M., Gurung, K. N., Mulraney, S., … & Woser, S. (2025). *Ground Truth for PaganTibet Ume models 1 and 2*. Zenodo. https://doi.org/10.5281/zenodo.17275724
- Kirmizialtin, S., & Wrisley, D. (2020). Automated Transcription of Non-Latin Script Periodicals: A Case Study in the Ottoman Turkish Print Archive. Retrieved from https://arxiv.org/abs/2011.01139
- Luo, Q., & Van der Kuijp, L. (2024). Norbu Ketaka: Auto-Correcting BDRC’s E-Text Corpora Using Natural Language Processing and Computer Vision Methods. *Revue d’Etudes Tibétaines*, 72, 26–42.
- Meelen, M., & Griffiths, R. M. (2025). *HTR Input and Correction Manual*. Zenodo. https://doi.org/10.5281/zenodo.17257009
- Meelen, M., Nehrdich, S., & Keutzer, K. (2024). Breakthroughs in Tibetan NLP and Digital Humanities. *Revue d’Etudes Tibétaines*, 72, 5–25.
- Nockels, J., Gooding, P., & Terras, M. (2024). The Implications of Handwritten Text Recognition for Accessing the Past at Scale. *Journal of Documentation*, 80(7), 148–167. https://doi.org/10.1108/JD-09-2023-0183
- Noëmie, L., Salah, C., & Vidal-Gorène, C. (2022). New Results for the Text Recognition of Arabic Maghribī Manuscripts – Managing an Under-resourced Script. Retrieved from https://arxiv.org/abs/2211.16147
- O’Neill, A. J., & Hill, N. (2022). Text Recognition for Nepalese Manuscripts in Pracalit Script. *Journal of Open Humanities Data*, 8(0), 26. Retrieved 2024-01-30, from https://openhumanitiesdata.metajnl.com/articles/10.5334/johd.90
- Ramble, C., & Berounský, D. (2025). Leu Texts from Eastern Tibet: The Emergence of a Canon of Pagan Tibetan Literature? In *Canons, Kangyurs, and Collections – Multidisciplinary Approaches in the Study of Tibetan Canonical Literature*, edited by Markus Viehbeck, Bruno Lainé, Kurt Tropper, and Verena Widorn, Verlag der Österreichischen Akademie der Wissenschaften; Beiträge zur Kultur- und Geistesgeschichte Asiens.
- Romein, A. C., Kırmızıaltın, S., Reshef, R., et al. (2025). A guide from the Transkribus community on planning and executing workflows for researchers and GLAM-professionals. *International Journal of Digital Humanities*. https://doi.org/10.1007/s42803-025-00107-7
- Rowinski, Z., & Keutzer, K. (2016). Namsel: An optical character recognition system for Tibetan text. *Himalayan Linguistics*, 15(1), 12–30. https://doi.org/10.5070/H915129937
- Tarride, S., Faine, T., Boillet, M., Mouchère, H., & Kermorvant, C. (2023). Handwritten text recognition from crowdsourced annotations. In *Proceedings of the 7th International Workshop on Historical Document Imaging and Processing* (pp. 1–6). https://doi.org/10.1145/3604951.3605517

---

### Page 16

- Terras, M. (2022). Chapter 7: Inviting AI into the Archives: The Reception of Handwritten Recognition Technology into Historical Manuscript Transcription. In L. Jaillant (Ed.), *Archives, Access and Artificial Intelligence* (pp. 179–204). Bielefeld University Press. https://doi.org/10.1515/9783839455845-008
- Van Hyning, V., Algee, L., Jones, M., Osborn, C., Owens, T., Seroka, L., & Shelton, A. (2022, Feb). By the People Crowdsourcing Datasets from the Library of Congress. *Journal of Open Humanities Data*. https://doi.org/10.5334/johd.67
- Van Hyning, V., & Wang, Z. (2024). The Shakespeare’s World Crowdsourced Transcription Project Datasets. *Journal of Open Humanities Data*, 10(0), 52. Retrieved 2024-01-30, from https://openhumanitiesdata.metajnl.com/articles/10.5334/johd.237
- Van Schaik, S. (2014). Towards a Tibetan palaeography: Developing a typology of writing styles in early Tibet. *Manuscript Cultures: Mapping the Field*, 1, 299–337. https://doi.org/10.1515/9783110225631.299
- Wylie, T. (1959). A Standard System of Tibetan Transcription. *Harvard Journal of Asiatic Studies*, 22, 261–267. https://doi.org/10.2307/2718544

---

**Publication Details:**
- **TO CITE THIS ARTICLE:** Meelen, M., & Griffiths, R. M. (2025). Collaborative Workflows for Handwritten Text Recognition in Under-Resourced Manuscript Collections. *Journal of Open Humanities Data*, 11: 54, pp. 1–16. DOI: https://doi.org/10.5334/johd.388
- **Submitted:** 01 September 2025 | **Accepted:** 08 October 2025 | **Published:** 03 November 2025
- **COPYRIGHT:** © 2025 The Author(s). This is an open-access article distributed under the terms of the Creative Commons Attribution 4.0 International License (CC-BY 4.0), which permits unrestricted use, distribution, and reproduction in any medium, provided the original author and source are credited. See http://creativecommons.org/licenses/by/4.0/.
- *Journal of Open Humanities Data* is a peer-reviewed open access journal published by Ubiquity Press.
