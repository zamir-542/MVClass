# Industrial Machine Vision in C#: Complete Study Plan

A structured, six-phase roadmap to take you from C# image processing fundamentals to building a production-ready, industrial-grade machine vision system.

---

## Prerequisites & Core Tech Stack

Before starting, ensure you have a solid grasp of C# fundamentals (OOP, `async`/`await`, `IDisposable`, multithreading, and basic WPF or WinForms).

* **Runtime:** .NET 8 (or later)
* **Classical Vision:** `OpenCvSharp5` (C# wrapper for OpenCV)
* **Deep Learning Inference:** `Microsoft.ML.OnnxRuntime` (CPU or CUDA/DirectML)
* **UI Framework:** WPF (preferred for industrial HMIs due to hardware acceleration and MVVM support)
* **Hardware SDKs:** Vendor-specific .NET SDKs (e.g., Basler Pylon, Hikrobot MVS, IDS Peak, or Flir Spinnaker)

---

## Phase 1: Environment Setup & Memory Management
**Goal:** Configure your development environment and master native memory safety—the #1 cause of crashes in 24/7 industrial vision software.

### Key Topics
1. **Project Setup:**
   * Create a .NET 8 solution and install `OpenCvSharp5` and `OpenCvSharp5.runtime.win`.
   * Load, display, and save images using `Cv2.ImRead`, `Cv2.ImShow`, and `Cv2.ImWrite`.
2. **Unmanaged Memory Control:**
   * Understand why OpenCV `Mat` objects allocate unmanaged C++ memory outside the .NET Garbage Collector's direct visibility.
   * Enforce strict disposal using `using` statements, `using var`, and `ResourcesTracker` to guarantee zero memory leaks during continuous inspection loops.
3. **Image Data Fundamentals:**
   * Color spaces (BGR, Grayscale, HSV), bit depths (`CV_8UC1`, `CV_8UC3`, `CV_16UC1`), and Regions of Interest (ROI).
   * Fast pixel access using `Mat.GetGenericIndexer<T>()` or `unsafe` pointers (avoiding slow per-pixel managed calls).

### Milestone
Build a console app that loads an image, crops an ROI, and runs a 10,000-iteration processing loop while maintaining flat RAM usage in Task Manager / Visual Studio Diagnostic Tools.

---

## Phase 2: Classical Image Processing & Measurement
**Goal:** Master deterministic algorithms used for presence/absence checks, alignment, and dimensional gauging.

### Key Topics
1. **Preprocessing:**
   * Noise reduction: Gaussian blur, Median blur, Bilateral filtering.
   * Contrast enhancement: Histogram equalization and CLAHE.
2. **Segmentation:**
   * Global thresholding, Otsu’s method, and Adaptive thresholding.
   * Morphological operations: Erosion, Dilation, Opening, and Closing to clean up binary masks.
3. **Feature Extraction & Metrology:**
   * Edge detection: Canny edge detector, Sobel gradients.
   * Contour analysis (`Cv2.FindContours`): Area, perimeter, bounding boxes, minimum area rectangles (`MinAreaRect`), and circularity.
   * Blob detection and template matching (`Cv2.MatchTemplate`) for part localization.

### Milestone
Write a C# program that inspects a static image of metal washers or nuts, isolates each part, and outputs its center coordinates $(x, y)$, outer diameter in pixels, and a Pass/Fail flag based on size tolerances.

---

## Phase 3: Optics, Lighting & Industrial Camera Acquisition
**Goal:** Understand the physical hardware layer and transition from static image files to live, hardware-triggered industrial cameras.

### Key Topics
1. **Optics & Lighting Fundamentals:**
   * Field of View (FOV), Working Distance (WD), Sensor Size, and Focal Length ($f$):
     $$f \approx \frac{\text{Sensor Size} \times \text{WD}}{\text{FOV}}$$
   * Calculating spatial resolution (mm/pixel) and understanding Depth of Field (DoF).
   * Lighting techniques: Backlighting (for silhouettes/gauging), Bright-field, Dark-field (for surface scratches), and Dome/Coaxial lighting (for reflective surfaces).
2. **Industrial Camera Interfaces:**
   * GigE Vision (Power over Ethernet, jumbo frames, packet delay) vs. USB3 Vision.
   * GenICam standard parameters: Exposure time, Gain, White Balance, and Pixel Format (`Mono8`, `BayerRG8`).
3. **Hardware Triggering & Acquisition:**
   * Integrate a vendor .NET SDK (or use a virtual camera emulator provided by Basler Pylon / Hikrobot MVS).
   * Implement continuous grabbing vs. hardware-triggered acquisition (e.g., triggered by a photoelectric sensor on a conveyor).
   * Convert raw camera buffers directly into OpenCvSharp `Mat` objects without unnecessary memory copies.

### Milestone
Create a C# application that connects to a real or emulated industrial camera, configures exposure and hardware trigger mode, and converts incoming frames into `Mat` objects at >30 FPS.

---

## Phase 4: Camera Calibration & Real-World Metrology
**Goal:** Remove optical lens distortion and translate pixel measurements into accurate real-world units (millimeters).

### Key Topics
1. **Lens Distortion:**
   * Understand radial distortion (barrel/pincushion) and tangential distortion.
2. **Chessboard Calibration:**
   * Capture 15–20 images of a precision calibration target (chessboard or circle grid) at various angles.
   * Use `Cv2.FindChessboardCorners` and `Cv2.CalibrateCamera` to compute the camera matrix and distortion coefficients.
   * Save and load calibration parameters (XML/JSON) and apply `Cv2.Undistort` (or `InitUndistortRectifyMap` + `Remap` for high-speed runtime).
3. **Pixel-to-Millimeter Mapping:**
   * Perspective transformation (`Cv2.GetPerspectiveTransform` / `Cv2.WarpPerspective`) to correct camera tilt.
   * Compute exact $\text{mm/pixel}$ scale factors and validate repeatability against a known gauge block.

### Milestone
Build a calibration utility in C# that saves a calibration profile, undistorts a live camera feed in real time, and measures the physical width of an object in millimeters within $\pm 0.1\text{ mm}$ accuracy.

---

## Phase 5: Deep Learning in C# (ONNX Runtime)
**Goal:** Combine classical vision with modern AI for complex defect detection (scratches, stains, anomalies) where rule-based algorithms fail.

### Key Topics
1. **Model Export & Workflow:**
   * Understand the split workflow: Train models in Python (e.g., Ultralytics YOLO, Anomalib, or PyTorch) and export to `.onnx` format for C# deployment.
2. **ONNX Runtime in C#:**
   * Install `Microsoft.ML.OnnxRuntime` (or `Microsoft.ML.OnnxRuntime.Gpu` for NVIDIA CUDA).
   * Load an `.onnx` model into an `InferenceSession`.
3. **Pre- & Post-Processing Pipeline:**
   * Preprocessing: Resize (letterboxing), normalize pixel values ($[0, 255] \rightarrow [0, 1]$), and convert HWC (Height-Width-Channel) `Mat` to NCHW `DenseTensor<float>`.
   * Post-processing: Parse output tensors, apply confidence thresholding, and run Non-Maximum Suppression (NMS) to draw bounding boxes and labels.

### Milestone
Run a pre-trained YOLOv8/YOLOv11 `.onnx` model in C# on a live video feed, measuring end-to-end inference latency (preprocessing + inference + post-processing) in milliseconds.

---

## Phase 6: PLC Communication & Industrial Software Architecture
**Goal:** Connect your vision system to factory automation hardware and design a resilient, multi-threaded application.

### Key Topics
1. **PLC Communication Protocols:**
   * **TCP/IP Sockets:** Simple ASCII/byte-array command-response protocols (e.g., `TRIGGER`, `PASS`, `FAIL`).
   * **Industrial Protocols:** Modbus TCP (`NModbus`), OPC UA, or vendor libraries (e.g., `S7NetPlus` for Siemens PLCs).
   * **Digital I/O:** Triggering reject solenoids or stack lights via camera GPIO lines or a USB/Ethernet I/O module.
2. **Producer-Consumer Threading Architecture:**
   * Decouple image acquisition, image processing, UI rendering, and PLC communication using `System.Threading.Channels` or `BlockingCollection<T>`.
   * Prevent UI freezing by dispatching processed `WriteableBitmap` updates to the WPF UI thread asynchronously.
3. **Industrial Reliability:**
   * Structured logging (`Serilog`) for errors, cycle times, and inspection results.
   * Automatic image saving (e.g., save all `NG`/`FAIL` images to disk with timestamps, with a ring buffer to prevent filling the hard drive).
   * Recipe management (JSON files storing thresholds, ROIs, and model paths per product SKU).

### Milestone
Simulate a PLC using a TCP test tool; send a trigger command to your C# app, run an inspection on a background thread, log the result, and return a `PASS`/`FAIL` response within your target cycle time.

---

## Capstone Project: Automated Surface-Defect Inspector

Bring all six phases together into a complete, portfolio-ready industrial application.

### System Requirements
* **Operator HMI (WPF):**
  * Live image viewer with Pass/Fail overlays, bounding boxes, and measurement readouts.
  * Statistics dashboard (Total Inspected, Pass Count, Fail Count, Yield %, Cycle Time in ms).
  * Recipe selector and parameter tuning panel (password-protected for engineers).
* **Inspection Pipeline:**
  * **Stage 1 (Classical):** Locate the part, check orientation, and verify outer dimensions in millimeters using your calibration profile.
  * **Stage 2 (Deep Learning):** Crop the part ROI and run an ONNX defect-detection model to find surface scratches, dents, or stains.
* **Automation Handshake:**
  * Listen for a trigger signal (hardware trigger or TCP/IP PLC command).
  * Send the final `OK` / `NG` decision back to the PLC within a strict cycle time budget (e.g., $< 100\text{ ms}$).
  * Automatically archive `NG` images and inspection data to a CSV/SQLite database for traceability.

---

## Suggested Timeline (Self-Paced)

| Phase | Focus Area | Estimated Duration |
| :--- | :--- | :--- |
| **Phase 1** | Setup & Memory Management | 1 Week |
| **Phase 2** | Classical Vision & Metrology | 2–3 Weeks |
| **Phase 3** | Optics & Camera Acquisition | 2 Weeks |
| **Phase 4** | Calibration & Real-World Units | 1–2 Weeks |
| **Phase 5** | Deep Learning (ONNX Runtime) | 2 Weeks |
| **Phase 6** | PLC Comms & Architecture | 2 Weeks |
| **Capstone** | End-to-End Industrial Inspector | 3–4 Weeks |