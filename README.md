# Machine Vision Engineer Bootcamp (C# + OpenCvSharp 4.13)

An interactive, beginner-friendly, **100% offline-capable** Machine Vision learning studio built for **.NET 10** and **OpenCvSharp 4.13**. Learn industrial computer vision from scratch through everyday analogies, live browser visual sandboxes, and a **zero-copy-paste Visual Studio / C# live runner bridge** that executes real `.NET 10` code and renders every `Cv2.ImShow(...)` output image directly inside your browser.

---

## Features

- **10-Chapter Beginner → Job-Ready Syllabus (4 Phases):** Starts with basic pixel grids and ends with a real-life 6-stage industrial inspection capstone project.
- **Plain-English Explanations:** Every chapter includes an everyday mental model (*"Think of it like..."*), a real factory use case, 3 short takeaways, 1 beginner trap to avoid, and a hands-on mini-challenge with a collapsible hint.
- **Interactive Visual Sandboxes:** Live `<canvas>` simulators in the browser so you can drag sliders, inject noise/shadows/defects, and see how each algorithm behaves before touching code.
- **Zero Copy-Paste Live C# Runner & Visual Studio Sync:**
  - Click **`▶ Run C# Now (Console + Real OpenCV Images)`** to compile and execute the chapter's C# code directly against `MVLessons.csproj` and display both real `.NET 10` console output and captured `Cv2.ImShow(...)` PNG images right inside the browser.
  - Click **`⚡ Send to Visual Studio (Program.cs)`** (or enable **Auto-Sync**) to write the active chapter straight into `Program.cs` so you can press `F5` in Visual Studio anytime.
  - Automatic one-time backup of your original `Program.cs` and automatic process-lock cleanup on Windows.
- **100% Offline Support:** Bundles `Learning/tailwindcss.min.js` locally—works with zero internet connection.

---

## Curriculum Roadmap

| Phase | Chapter | Topic | Key OpenCvSharp APIs |
| :--- | :---: | :--- | :--- |
| **Phase 1: Foundations** | **1** | **What Is an Image? (Pixel Grid & `Mat`)** | `Mat`, `MatType.CV_8UC3`, `Scalar(B,G,R)`, `img.At<Vec3b>(y, x)` |
| **Phase 1: Foundations** | **2** | **Grayscale, Channels & ROI** | `Cv2.CvtColor(BGR2GRAY)`, `Cv2.Split`, `new Rect`, `Cv2.Mean` |
| **Phase 1: Foundations** | **3** | **HSV Colour Detection (Surviving Shadows)** | `BGR2HSV`, `Cv2.InRange`, `Cv2.BitwiseOr`, `Cv2.CountNonZero` |
| **Phase 2: Cleaning Images** | **4** | **Camera Noise & Choosing the Right Blur** | `Cv2.GaussianBlur`, `Cv2.MedianBlur`, `Cv2.BilateralFilter`, `Cv2.MeanStdDev` |
| **Phase 2: Cleaning Images** | **5** | **Histograms & Uneven Lighting (CLAHE)** | `Cv2.CalcHist`, `Cv2.EqualizeHist`, `Cv2.CreateCLAHE` |
| **Phase 3: Finding Parts** | **6** | **Thresholding (Global, Otsu & Adaptive)** | `Cv2.Threshold`, `ThresholdTypes.Otsu`, `Cv2.AdaptiveThreshold` |
| **Phase 3: Finding Parts** | **7** | **Morphology (Sweeping Dust & Sealing Holes)** | `Cv2.GetStructuringElement`, `Cv2.MorphologyEx` (`Open`, `Close`) |
| **Phase 3: Finding Parts** | **8** | **Contours & Blob Analysis** | `Cv2.FindContours`, `Cv2.ContourArea`, `Cv2.BoundingRect`, `Cv2.Moments` |
| **Phase 3: Finding Parts** | **9** | **Edges, Focus Check & Calibration (px → mm)** | `Cv2.Canny`, `Cv2.Laplacian(CV_64F)`, Pixel-to-mm Calibration |
| **Phase 4: Capstone** | **10** | **Automated Factory Bracket & QC Sticker Inspector** | Full 6-stage pipeline: Denoise → Focus Gate → Morphology → `Tree` Contours + mm Gauging → HSV Sticker → PASS/REJECT Overlay |

---

## Prerequisites

- **Windows (x64)** — OpenCvSharp4 runtime (`OpenCvSharp4.runtime.win`)
- **.NET 10 SDK** (or Visual Studio 2022/2026 with `.NET 10` support)
- **Visual C++ Redistributable (x64)** — required by OpenCV's native C++ engine (`OpenCvSharpExtern.dll`)
- **Python 3.10+** — uses Python standard library only (no `pip install` needed!) to run the local bridge server

---

## Quick Start

### Option A: Full Interactive Mode + Live C# Execution (Recommended)
1. Clone this repository and restore NuGet packages once:
   ```powershell
   git clone https://github.com/zamir-542/MVClass.git
   cd MVClass
   dotnet restore
   ```
2. Double-click **`Learning\Start_MV_Academy.bat`** (or run from PowerShell):
   ```powershell
   python Learning\mv_bridge_server.py
   ```
3. Open your browser to:
   ```text
   http://127.0.0.1:8765/MV_Interactive_Guide.html
   ```
4. Pick any chapter, play with the interactive visual sandbox, edit the C# code, and click **`▶ Run C# Now (Console + Real OpenCV Images)`**!

### Option B: Quick Offline Study Mode (No Bridge Required)
- Double-click **`Learning\MV_Interactive_Guide.html`** directly to read all 10 chapters, use all interactive visual sandboxes, and track your progress completely offline.

### Option C: Classic Visual Studio (`F5`) Workflow
- Open `MVLessons.slnx` in Visual Studio.
- Click **`⚡ Send to Visual Studio (Program.cs)`** in the browser guide (or enable **Auto-Sync `Program.cs`**), switch to Visual Studio, and press **`F5`**.

---

## Project Structure

```text
MVLessons/
├── MVLessons.csproj              # .NET 10 console app + OpenCvSharp4 4.13 NuGet packages
├── MVLessons.slnx                # Visual Studio solution file
├── Program.cs                    # Active C# entry point (synced with browser guide)
├── README.md                     # Project documentation
├── .gitignore                    # Excludes bin/, obj/, .vs/, and live output artifacts
└── Learning/
    ├── MV_Interactive_Guide.html # 10-chapter interactive bootcamp & live sandboxes
    ├── mv_bridge_server.py       # Localhost (127.0.0.1:8765) .NET runner & image capture bridge
    ├── Start_MV_Academy.bat      # One-click Windows launcher for bridge + browser
    ├── tailwindcss.min.js        # Local Tailwind bundle for 100% offline styling
    ├── crop_1.png                # Sample test image
    ├── MV_Week1_CSharp_Lessons.pdf
    ├── MV_Week2_CSharp_Filtering.pdf
    └── MVLessons_code/           # Original Week 1 & Week 2 C# reference lessons (1–13)
```

---

## Security & Local Binding

The local bridge server (`Learning/mv_bridge_server.py`) binds strictly to **`127.0.0.1:8765`** (loopback only) so it is only accessible from your own machine and never exposed to your local network.

---

## License

For personal learning and educational use.
