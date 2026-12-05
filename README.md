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

## Curriculum Roadmap (See Full [SYLLABUS.md](SYLLABUS.md))

Designed for **absolute beginners** using Backward Design, Small Chunks, Prerequisite Bridges, Active Practice + Self-Checks, and hands-on Module Challenges (~13–16 hours total):

| Module | Topic | Est. Time | Module Challenge (Mini-Project) |
| :---: | :--- | :---: | :--- |
| **1** | **How Computers "See" Images (Pixel Grid, BGR, Overflow)** | 1.5–2 hrs | Traffic Light Pixel Verifier |
| **2** | **Focusing Where It Matters (Grayscale, Channels, ROI & HSV)** | 2–2.5 hrs | Bottle Cap Colour Sorter |
| **3** | **Cleaning Real-World Camera Noise (Gaussian, Median, Bilateral)** | 2–2.5 hrs | Auto-Noise Diagnostic & Cleaner |
| **4** | **Mastering Lighting, Histograms, CLAHE & Morphology** | 2.5–3 hrs | Shadow-Proof Silhouette Extractor |
| **5** | **Finding, Counting & Measuring Parts in Millimeters** | 2.5–3 hrs | Calibrated Precision Washer Inspector |
| **6** | **Capstone Project: 6-Stage Factory Bracket & QC Station** | 2.5–3 hrs | Automated Bracket & QC Sticker Inspector |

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

## Run Free on Your Phone (Render Free Docker + Installable PWA)

Want to edit C# code, run real `.NET 10` + `OpenCvSharp4` outputs, and use all interactive labs from your phone anywhere—100% free with no credit card and your laptop off?

1. **Create a Free Account:** Sign up at [Render](https://render.com) using GitHub (no credit card required).
2. **Deploy Directly from GitHub:** Click **New + → Blueprint** (or **Web Service**), connect `zamir-542/MVClass`, and Render reads [`render.yaml`](render.yaml) + [`Dockerfile`](Dockerfile) automatically on the **Free** plan.
3. **Set Your Runner Passcode:** When prompted for `MV_RUNNER_PASSCODE` (or under **Environment**), enter any private passcode (8+ characters). Without this variable, the cloud runner stays safely locked (`503`).
4. **Install on Your Phone:** Open your `https://<your-service>.onrender.com` URL on Android Chrome or iOS Safari → tap **Add to Home Screen** to install **MV Vision Studio** with your custom logo icon. Enter your `MV_RUNNER_PASSCODE` once in the **Cloud Runner Passcode** box and tap **Unlock**. *(Note: Render free tier sleeps after 15 minutes of inactivity and wakes in ~30–50 seconds.)*

To test the exact 512 MB Render memory ceiling locally first (bound strictly to `127.0.0.1:7860`):

```bash
cp .env.example .env   # set a real MV_RUNNER_PASSCODE
docker compose up --build
```

---

## License

For personal learning and educational use.
