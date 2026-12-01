# MVClass: Absolute Beginner Machine Vision Syllabus (C# & OpenCvSharp)

**Target Learner:** Complete beginner to Machine Vision (basic C# familiarity)  
**Total Pacing:** ~13–16 hours across **6 Modules** (designed for 45–60 min study sessions)  
**Instructional Design:** Backward Design • Small Chunks • Prerequisite Bridges • Active Practice & Self-Checks • Module Challenges  
**End Goal:** Build a real-world, 6-stage automated factory part inspection system in C# (.NET 10 + OpenCvSharp 4.13)

---

## Summary Pacing Table

| Module | Core Focus | Est. Time | Module Challenge (Mini-Project) |
| :--- | :--- | :---: | :--- |
| **Module 1** | Pixel Grid, BGR, `(y, x)` & Safe Math | 1.5–2 hrs | Traffic Light Pixel Verifier |
| **Module 2** | Grayscale, Split Channels, ROI & HSV | 2–2.5 hrs | Bottle Cap Colour Sorter |
| **Module 3** | Noise Measurement, Kernels & Blur Filters | 2–2.5 hrs | Auto-Noise Diagnostic & Cleaner |
| **Module 4** | Histograms, CLAHE, Adaptive Threshold & Morphology | 2.5–3 hrs | Shadow-Proof Silhouette Extractor |
| **Module 5** | Contours, Hierarchy, Focus Alarm & `px → mm` | 2.5–3 hrs | Calibrated Precision Washer Inspector |
| **Module 6** | **Real-Life Capstone Project** | 2.5–3 hrs | **6-Stage Factory Bracket & QC Station** |

---

## Module 1: How Computers "See" Images (The Pixel Grid)
**Estimated Pacing:** 1.5–2 hours  
**Prerequisite Bridge:** You already know how to read an Excel spreadsheet using row and column numbers. To a computer, a photo is just a giant spreadsheet where every cell holds a brightness number from `0` (black) to `255` (white).

### Measurable Learning Objectives (Backward Design)
1. **Load** an image from disk into an OpenCV `Mat` and **guard** against missing files using `img.Empty()`.
2. **Create** a synthetic colour image in code and **read** exact `(B, G, R)` values at any `(x, y)` coordinate without triggering the row/column swap bug.
3. **Modify** image brightness safely using saturating arithmetic (`Cv2.Add`) instead of overflowing 8-bit bytes.

### Small-Chunk Lessons & Active Practice
- **Chunk 1.1 — Loading Images & the `Empty()` Safety Guard:** Load `crop_1.png`, print width/height/total pixels, and test a misspelled path to confirm `img.Empty()` stops safely.
- **Chunk 1.2 — BGR Colour Order & Reading Pixels `(y, x)`:** Draw a red square and green circle using `Scalar(B, G, R)` and read pixels with `img.At<Vec3b>(y, x)`.
- **Chunk 1.3 — Safe Brightness vs. 8-Bit Byte Overflow:** Compare raw C# byte wrap-around (`200 + 100 = 44`) against OpenCV clamped `Cv2.Add`.

### Module 1 Challenge: *Traffic Light Pixel Verifier*
Generate a 300×150 dark canvas with Red, Yellow, and Green circles stacked vertically. Verify each circle's BGR value with `ReadLight(Mat img, int x, int y)` and print `"RED OK"`, `"YELLOW OK"`, `"GREEN OK"`.

### Beginner Checkpoint
- [ ] I can explain the difference between `new Point(x, y)` and `img.At<Vec3b>(y, x)`.
- [ ] I can predict the colour of any `Scalar(B, G, R)` before running my code.

---

## Module 2: Focusing Where It Matters (Grayscale, Channels, ROI & HSV)
**Estimated Pacing:** 2–2.5 hours  
**Prerequisite Bridge:** In Module 1, you read single pixels one by one. Real conveyor images have millions of pixels and messy backgrounds—so now you will ignore clutter, simplify colour into 1 channel, and isolate parts reliably even when shadows appear.

### Measurable Learning Objectives (Backward Design)
1. **Convert** a BGR image to grayscale and **select** the single `Cv2.Split` channel that gives the highest contrast for a target part.
2. **Crop** a zero-copy Region of Interest (`Rect`) and **build** an `OK / NG` presence detector using `Cv2.Mean`.
3. **Segment** a coloured object under changing lighting using `BGR2HSV`, `Cv2.InRange`, and `Cv2.CountNonZero`.

### Small-Chunk Lessons & Active Practice
- **Chunk 2.1 — Grayscale & Channel Splitting (`Cv2.Split`)**
- **Chunk 2.2 — Region of Interest (ROI) & Average Brightness (`Cv2.Mean`)**
- **Chunk 2.3 — Colour Detection in HSV (`Cv2.InRange` + `Cv2.BitwiseOr`)**

### Module 2 Challenge: *Bottle Cap Colour Sorter*
Inspect 3 bottle-cap ROI slots (left, center, right) using HSV masks to classify each slot as **Red Cap**, **Green Cap**, **Blue Cap**, or **Empty** and draw the detected label above each slot.

### Beginner Checkpoint
- [ ] I can create an ROI without accidentally mutating the pixels I am measuring.
- [ ] I can explain why HSV survives factory shadows better than BGR.

---

## Module 3: Cleaning Real-World Camera Noise
**Estimated Pacing:** 2–2.5 hours  
**Prerequisite Bridge:** Modules 1–2 used crisp, computer-drawn images. Real industrial cameras suffer from heat grain and dust specks—so before measuring a real part, you must diagnose the noise type and pick the exact filter that cleans it without ruining edges.

### Measurable Learning Objectives (Backward Design)
1. **Diagnose** Gaussian grain vs. Salt-and-Pepper spikes by measuring `std` (`Cv2.MeanStdDev`) and extreme pixel counts in a flat ROI.
2. **Calculate** a 3×3 Mean filter and 3×3 Median filter by hand on a 5×5 grid.
3. **Select** the optimal filter (`GaussianBlur`, `MedianBlur`, or `BilateralFilter`) based on noise type, edge sharpness, and speed.

### Small-Chunk Lessons & Active Practice
- **Chunk 3.1 — Measuring Noise (Gaussian vs. Salt & Pepper)**
- **Chunk 3.2 — Kernels & Convolution by Hand (5×5 Grid)**
- **Chunk 3.3 — Choosing Between Gaussian, Median & Bilateral**

### Module 3 Challenge: *Auto-Noise Diagnostic & Cleaner*
Inspect a flat background ROI on an unknown noisy plate, automatically classify whether the noise is **Salt & Pepper** or **Gaussian Grain**, apply the matching best filter automatically, and report before/after noise `std` and edge sharpness.

### Beginner Checkpoint
- [ ] I know why `MedianBlur` is the first choice for Salt & Pepper noise.
- [ ] I can justify a filter choice using two numbers: **noise left (`std`)** and **edge sharpness**.

---

## Module 4: Mastering Lighting, Histograms & Binary Masks
**Estimated Pacing:** 2.5–3 hours  
**Prerequisite Bridge:** Now that your image is clean, you need to tell the computer *exactly* which pixels belong to the part (white) and which belong to the background (black), even when factory shadows cut across the belt.

### Measurable Learning Objectives (Backward Design)
1. **Interpret** a 256-bin histogram (`Cv2.CalcHist`) to spot under-exposure, clipping, or bimodal valleys.
2. **Rescue** unevenly lit images using local `Cv2.CreateCLAHE` and `Cv2.AdaptiveThreshold` when global thresholding fails.
3. **Clean** binary masks of stray white dust and internal black pinholes using Morphological Opening and Closing (`Cv2.MorphologyEx`).

### Small-Chunk Lessons & Active Practice
- **Chunk 4.1 — Histograms & Global / Otsu Thresholding**
- **Chunk 4.2 — Beating Shadows with CLAHE & Adaptive Thresholding**
- **Chunk 4.3 — Morphology: Sweeping Dust (`Open`) & Sealing Pinholes (`Close`)**

### Module 4 Challenge: *Shadow-Proof Silhouette Extractor*
Take a conveyor frame with 2 parts under a strong shadow ramp plus 2% Salt & Pepper noise. Chain **MedianBlur → AdaptiveThreshold → Morphological Open + Close** to output a spotless binary mask.

### Beginner Checkpoint
- [ ] I can tell from a histogram whether an image is too dark, clipped, or ready for thresholding.
- [ ] I know when to use **Opening** (remove outside dust) vs. **Closing** (fill inside pinholes).

---

## Module 5: Finding, Counting & Measuring Parts in Millimeters
**Estimated Pacing:** 2.5–3 hours  
**Prerequisite Bridge:** Module 4 gave you a spotless black-and-white mask. Now you will turn white shapes into real engineering measurements: counting parts, finding `(X, Y)` centers for robots, catching blurry lenses, and converting pixels into real millimeters (`mm`).

### Measurable Learning Objectives (Backward Design)
1. **Extract** part outlines (`Cv2.FindContours`) to count valid parts, filter dust by `ContourArea`, and compute centroids via `Cv2.Moments`.
2. **Distinguish** outer part boundaries from inner holes using `RetrievalModes.Tree` hierarchy.
3. **Verify** camera focus using Laplacian variance (`CV_64F`) and **convert** pixel dimensions into real millimeters (`px / pxPerMm`).

### Small-Chunk Lessons & Active Practice
- **Chunk 5.1 — Contours, Area Filtering & Robot Centroids**
- **Chunk 5.2 — Parent/Child Hierarchy (Finding Holes Inside Parts)**
- **Chunk 5.3 — Camera Focus Alarm (`Laplacian`) & Pixel-to-mm Calibration**

### Module 5 Challenge: *Calibrated Precision Washer Inspector*
Inspect 3 metal washers (each with an inner hole) calibrated at `10 px/mm`. Check camera focus first, then verify outer diameter (`8.0 mm ± 0.4 mm`) AND inner hole diameter (`3.0 mm ± 0.3 mm`), drawing green `OK` / red `NG` overlays.

### Beginner Checkpoint
- [ ] I can find both outer parts and inner holes in a single `Cv2.FindContours` call.
- [ ] I can convert any pixel measurement to millimeters and explain why camera height must stay fixed.

---

## Module 6: Real-Life Capstone Project — Automated Factory Inspection Station
**Estimated Pacing:** 2.5–3 hours  
**Prerequisite Bridge:** You now have every core tool a Machine Vision Engineer uses on the job. Now you will assemble all 5 modules into one production-style, 6-stage C# quality inspection station.

### Measurable Learning Objectives (Backward Design)
1. **Architect** a modular, 6-stage industrial vision pipeline in C# (`Denoise → Focus Gate → Segment & Clean → Gauging & Hole Count → HSV Sticker Check → Verdict Overlay`).
2. **Validate** the station against good parts and realistic factory failure modes (missing hole, oversized hole, missing QC sticker, blurry camera, sensor noise) with zero false rejects.
3. **Output** human-readable defect reason codes and annotated inspection images ready for factory operators.

### Final Graduation Gate
- [ ] **Good noisy part** passes with `PASS (OK)` and exact mm dimensions.
- [ ] **Missing hole** fails with `REJECT: HOLES=1/2`.
- [ ] **Oversized worn hole** fails with `REJECT: BAD HOLE SIZE`.
- [ ] **Missing green QC sticker** fails with `REJECT: NO QC STICKER`.
- [ ] **Out-of-focus camera** fails with `REJECT: BLURRY LENS`.
