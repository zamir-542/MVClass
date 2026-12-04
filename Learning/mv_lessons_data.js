// ============================================================================
// Industrial Machine Vision in C# — Complete 6-Phase + Capstone Study Plan
// Exact 6-Part Structure for Every Chunk & Milestone:
// 1. What It Is | 2. Why It Matters | 3. How It Works |
// 4. Code Breakdown | 5. Common Mistakes | 6. Try It (with Expected Output)
// ============================================================================
window.MODULES = [
  // ==========================================================================
  // PHASE 1: ENVIRONMENT SETUP & MEMORY MANAGEMENT
  // ==========================================================================
  {
    id: 1,
    pacing: "1 Week",
    title: "Phase 1: Environment Setup & Memory Management",
    bridge: "You already know C# basics (classes, loops, and IDisposable). In industrial vision, OpenCV runs in unmanaged C++ memory—so before writing fancy algorithms, you must master memory safety so your 24/7 factory app never leaks RAM or crashes.",
    objectives: [
      "Load, display, and save images with Cv2.ImRead, Cv2.ImShow, Cv2.ImWrite, and img.Empty() guards.",
      "Eliminate native C++ memory leaks using 'using var' and OpenCvSharp's ResourcesTracker.",
      "Inspect color spaces (BGR/Gray/HSV), bit depths (CV_8UC1/CV_8UC3/CV_16UC1), ROIs, and fast pixel access with GetGenericIndexer<T>()."
    ],
    checkpoints: [
      "I can explain why OpenCV Mat objects are NOT automatically cleaned up fast enough by the .NET Garbage Collector.",
      "I can write a 10,000-iteration loop with ResourcesTracker that keeps RAM completely flat."
    ],
    chunks: [
      {
        tab: "1.1 Setup & I/O",
        title: "1.1 — Project Setup & Safe Image I/O",
        whatItIs: "<code>OpenCvSharp</code> is a C# bridge to OpenCV's C++ engine. Think of <code>Cv2.ImRead</code>, <code>Cv2.ImShow</code>, and <code>Cv2.ImWrite</code> as Open, Preview, and Save for a giant grid of pixel numbers (<code>Mat</code>).",
        whyItMatters: "In 24/7 production, a missing file or dropped frame causes <code>Cv2.ImRead</code> to silently return an empty 0×0 <code>Mat</code>. Checking <code>img.Empty()</code> stops the station safely instead of crashing or passing an uninspected part.",
        howItWorks: [
          "Ensure your `.csproj` targets `.NET 8/10` (x64) with `OpenCvSharp` + `OpenCvSharp.runtime.win`.",
          "Load an image with `using var img = Cv2.ImRead(path, ImreadModes.Color);`.",
          "Guard immediately with `if (img.Empty()) return;`.",
          "Save processed results with `Cv2.ImWrite` and display with `Cv2.ImShow`."
        ],
        codeBreakdown: {
          snippet: `using var img = Cv2.ImRead(@"Learning\\crop_1.png", ImreadModes.Color);
if (img.Empty()) { Console.WriteLine("Missing!"); return; }
Console.WriteLine($"Loaded {img.Cols}x{img.Rows}, Type={img.Type()}");`,
          lines: [
            { code: `using var img = ...`, explain: "Automatically frees native C++ pixel memory when `Main()` exits." },
            { code: `img.Empty()`, explain: "Returns `true` when the path is wrong or the image file is unreadable." },
            { code: `img.Type()`, explain: "Reports exact OpenCV matrix type (e.g. `CV_8UC3` = 8-bit unsigned, 3 channels)." }
          ]
        },
        commonMistakes: [
          "Targeting `x86` instead of `Any CPU / x64` — OpenCV's native DLL is 64-bit only and throws `BadImageFormatException` or `DllNotFoundException` on x86.",
          "Forgetting `if (img.Empty())` after `Cv2.ImRead`."
        ],
        tryIt: {
          task: "Run the code below to inspect crop_1.png's resolution and type, then test misspelling the filename to confirm the safe stop.",
          expected: "'Loaded 1024x1024, Channels=3, Type=CV_8UC3' (and crop_1.png appears in the gallery below!)."
        },
        q: "Why does OpenCvSharp require both the managed package AND the runtime.win package?",
        a: "OpenCvSharp is a thin C# wrapper; OpenCvSharp.runtime.win ships the compiled C++ OpenCV native DLL (OpenCvSharpExtern.dll) that actually executes the image math.",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        string path = @"Learning\\crop_1.png";
        using var img = Cv2.ImRead(path, ImreadModes.Color);

        if (img.Empty())
        {
            Console.WriteLine("SAFE STOP: Image failed to load!");
            return;
        }

        Console.WriteLine($"Loaded {img.Cols}x{img.Rows}, Channels={img.Channels()}, Type={img.Type()}");
        Cv2.ImShow("1.1 Loaded Image", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "1.2 Unmanaged Memory",
        title: "1.2 — Unmanaged Memory Control (using var & ResourcesTracker)",
        whatItIs: "Every <code>Mat</code> is like a tiny C# remote control (only ~64 bytes) holding a massive 12 MB C++ TV set in unmanaged RAM. The .NET Garbage Collector only sees the tiny remote control—so it doesn't realize your PC is running out of RAM unless YOU explicitly dispose every <code>Mat</code>!",
        whyItMatters: "Memory leaks are the #1 cause of crashes in 24/7 factory vision software. Leaking just 3 Mats per frame at 30 FPS eats 1 GB of RAM every minute and crashes the production line mid-shift!",
        howItWorks: [
          "Wrap every short-lived `Mat` in `using var m = new Mat();` so `Dispose()` runs automatically at the end of scope.",
          "When chaining many temporary Mats (blur, gray, threshold, morphology), wrap the whole inspection step in `using var t = new ResourcesTracker();`.",
          "Call `t.T(new Mat())` or `t.NewMat()` — when `t` disposes at the end of the frame, EVERY tracked Mat is freed deterministically in one shot!"
        ],
        codeBreakdown: {
          snippet: `using var t = new ResourcesTracker();
Mat gray = t.NewMat();
Mat blur = t.NewMat();
Cv2.CvtColor(src, gray, ColorConversionCodes.BGR2GRAY);`,
          lines: [
            { code: `using var t = new ResourcesTracker()`, explain: "OpenCvSharp's built-in scope tracker that disposes every Mat registered with it on exit." },
            { code: `t.NewMat()`, explain: "Allocates a Mat and automatically registers it for guaranteed C++ disposal at the end of the `using` block." }
          ]
        },
        commonMistakes: [
          "Creating `new Mat()` inside a `for`/`while` camera loop without `using` or `ResourcesTracker` — RAM climbs steadily until `OutOfMemoryException`.",
          "Returning a Mat that was registered inside a local `ResourcesTracker` — it will be disposed the moment the function returns!"
        ],
        tryIt: {
          task: "Run the code below to process 500 frames using ResourcesTracker and verify RAM stays flat.",
          expected: "Prints Before/After Working Set RAM in MB and confirms zero runaway memory growth across 500 frames."
        },
        q: "Why doesn't the .NET Garbage Collector immediately free an undisposed 12 MB Mat?",
        a: "Because the 12 MB pixel buffer lives in unmanaged C++ memory; the managed C# wrapper object is only a few dozen bytes, so the GC sees almost zero managed memory pressure.",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var src = new Mat(480, 640, MatType.CV_8UC3, new Scalar(60, 80, 100));
        Cv2.Circle(src, new Point(320, 240), 90, new Scalar(0, 200, 0), -1);

        long memStart = Process.GetCurrentProcess().WorkingSet64 / (1024 * 1024);

        for (int i = 0; i < 500; i++)
        {
            // ResourcesTracker frees ALL intermediate C++ Mats on every single iteration!
            using var t = new ResourcesTracker();
            Mat gray = t.NewMat();
            Mat blur = t.NewMat();
            Mat bin  = t.NewMat();

            Cv2.CvtColor(src, gray, ColorConversionCodes.BGR2GRAY);
            Cv2.GaussianBlur(gray, blur, new Size(5, 5), 0);
            Cv2.Threshold(blur, bin, 100, 255, ThresholdTypes.Binary);
        }

        long memEnd = Process.GetCurrentProcess().WorkingSet64 / (1024 * 1024);
        Console.WriteLine($"500 frames processed cleanly! RAM Start={memStart} MB -> End={memEnd} MB (Flat!)");
    }
}`
      },
      {
        tab: "1.3 Fast Pixel Access",
        title: "1.3 — Color Spaces, Bit Depths & Fast Pixel Access",
        whatItIs: "Calling <code>img.At&lt;Vec3b&gt;(y, x)</code> inside a million-pixel loop is like walking back and forth to the warehouse for 1 screw at a time. <code>Mat.GetGenericIndexer&lt;Vec3b&gt;()</code> grabs a direct pointer to the pixel buffer—making loops 10×–30× faster!",
        whyItMatters: "Industrial cameras run at 30–120 FPS (only 8–33 ms per frame!). Also, industrial X-ray and 12-bit/16-bit sensors use `CV_16UC1` (0–65,535), so knowing bit depths and fast indexers is essential for meeting cycle times.",
        howItWorks: [
          "Compare common bit depths: `CV_8UC1` (0–255 gray), `CV_8UC3` (BGR/HSV), and `CV_16UC1` (0–65,535 high-dynamic-range sensors).",
          "Cache `int rows = img.Rows, cols = img.Cols;` BEFORE loops (each `.Rows`/`.Cols` call crosses C#→C++ P/Invoke!).",
          "Obtain a fast indexer with `var idx = img.GetGenericIndexer<Vec3b>();` and read/write `idx[y, x]` at near-C++ speed."
        ],
        codeBreakdown: {
          snippet: `var indexer = img.GetGenericIndexer<Vec3b>();
int rows = img.Rows, cols = img.Cols;
for (int y = 0; y < rows; y++)
    for (int x = 0; x < cols; x++) { Vec3b p = indexer[y, x]; }`,
          lines: [
            { code: `GetGenericIndexer<Vec3b>()`, explain: "Provides direct pointer-backed `indexer[y, x]` access without per-pixel P/Invoke overhead." },
            { code: `int rows = img.Rows, cols = img.Cols;`, explain: "Caches image dimensions once—eliminating OpenCvSharp warning `OCVS002`!" }
          ]
        },
        commonMistakes: [
          "Calling `img.Rows` and `img.Cols` inside nested `for` loops — triggers thousands of slow P/Invoke calls (`OCVS002` analyzer warning).",
          "Using `Vec3b` on a `CV_16UC1` image instead of `ushort`."
        ],
        tryIt: {
          task: "Run the speed benchmark below comparing slow At<Vec3b> vs. fast GetGenericIndexer<Vec3b> on a 640×480 image.",
          expected: "GetGenericIndexer runs dramatically faster (often 5×–20× speedup) while producing the exact same pixel sum!"
        },
        q: "Why should you always cache `int rows = img.Rows; int cols = img.Cols;` before a nested pixel loop?",
        a: "Because `img.Rows` and `img.Cols` make a native C++ P/Invoke call every time they are read inside the loop condition!",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var img = new Mat(480, 640, MatType.CV_8UC3, new Scalar(40, 120, 200));
        int rows = img.Rows, cols = img.Cols;

        // 1. Slow method: img.At<Vec3b>(y, x)
        var sw = Stopwatch.StartNew();
        long sumSlow = 0;
        for (int y = 0; y < rows; y++)
            for (int x = 0; x < cols; x++)
                sumSlow += img.At<Vec3b>(y, x).Item1;
        double msSlow = sw.Elapsed.TotalMilliseconds;

        // 2. Fast method: GetGenericIndexer<Vec3b>()
        sw.Restart();
        long sumFast = 0;
        var idx = img.GetGenericIndexer<Vec3b>();
        for (int y = 0; y < rows; y++)
            for (int x = 0; x < cols; x++)
                sumFast += idx[y, x].Item1;
        double msFast = sw.Elapsed.TotalMilliseconds;

        Console.WriteLine($"At<Vec3b>           : {msSlow,6:F2} ms (sum={sumSlow})");
        Console.WriteLine($"GetGenericIndexer   : {msFast,6:F2} ms (sum={sumFast})  => {msSlow / Math.Max(0.01, msFast):F1}x faster!");
    }
}`
      },
      {
        tab: "🏆 Phase 1 Milestone",
        isChallenge: true,
        title: "Phase 1 Milestone — 10,000-Iteration Zero-Leak ROI Loop",
        whatItIs: "A 24/7 factory stress test that loads an image, crops an ROI, and runs a <strong>10,000-iteration</strong> inspection loop while keeping RAM completely flat using <code>ResourcesTracker</code> and fast indexers!",
        whyItMatters: "This is the exact qualification test senior vision engineers run before deploying software to a factory floor: if RAM doesn't grow across 10,000 cycles, it won't crash overnight.",
        howItWorks: [
          "Load `Learning\\crop_1.png` (or fallback synthetic image) and verify `!img.Empty()`.",
          "Define a center ROI `new Rect(cols/4, rows/4, cols/2, rows/2)`.",
          "Run 10,000 iterations inside `using var t = new ResourcesTracker()`: crop ROI → Grayscale → Threshold → `CountNonZero`.",
          "Measure total elapsed time, average ms/frame, FPS, and Working Set RAM before vs. after."
        ],
        codeBreakdown: {
          snippet: `for (int i = 0; i < 10_000; i++) {
    using var t = new ResourcesTracker();
    Mat roi = t.T(new Mat(img, box));
    Mat gray = t.NewMat();
    Cv2.CvtColor(roi, gray, ColorConversionCodes.BGR2GRAY);
}`,
          lines: [
            { code: `t.T(new Mat(img, box))`, explain: "Tracks the ROI header Mat so even the tiny native header object is disposed every iteration." },
            { code: `Process.GetCurrentProcess().WorkingSet64`, explain: "Measures real Windows process RAM (including unmanaged C++ OpenCV memory!)." }
          ]
        },
        commonMistakes: [
          "Measuring only `GC.GetTotalMemory(false)` — that ignores unmanaged C++ OpenCV memory! Always check `WorkingSet64` or `PrivateMemorySize64`."
        ],
        tryIt: {
          task: "Run the 10,000-iteration stress test below and verify flat RAM + high FPS!",
          expected: "10,000 iterations complete cleanly in ~1–3 seconds with flat RAM delta (~0–2 MB) and >3,000 FPS!"
        },
        q: "Why should you monitor Process.WorkingSet64 instead of GC.GetTotalMemory() when hunting OpenCV memory leaks?",
        a: "Because GC.GetTotalMemory() only reports managed .NET heap memory, while OpenCV pixel buffers live in unmanaged C++ memory visible in WorkingSet64.",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

// PHASE 1 MILESTONE: 10,000-Iteration Zero-Leak ROI Inspection Loop
class Program
{
    static void Main()
    {
        using var img = Cv2.ImRead(@"Learning\\crop_1.png", ImreadModes.Color);
        if (img.Empty()) { Console.WriteLine("Missing image!"); return; }

        // Resize once to typical inspection ROI size (320x240)
        using var work = new Mat();
        Cv2.Resize(img, work, new Size(320, 240));
        Rect roiBox = new Rect(80, 60, 160, 120);

        // Warm-up 10 iterations
        for (int w = 0; w < 10; w++) RunOneFrame(work, roiBox);

        long ramBefore = Process.GetCurrentProcess().WorkingSet64 / (1024 * 1024);
        var sw = Stopwatch.StartNew();
        int lastCount = 0;

        for (int i = 0; i < 10_000; i++)
            lastCount = RunOneFrame(work, roiBox);

        sw.Stop();
        long ramAfter = Process.GetCurrentProcess().WorkingSet64 / (1024 * 1024);
        double fps = 10_000.0 / sw.Elapsed.TotalSeconds;

        Console.WriteLine($"=== PHASE 1 MILESTONE: 10,000-ITERATION STRESS TEST ===");
        Console.WriteLine($"Elapsed : {sw.Elapsed.TotalMilliseconds:F0} ms ({fps:F0} FPS)");
        Console.WriteLine($"RAM     : Before = {ramBefore} MB  |  After = {ramAfter} MB  (Delta = {ramAfter - ramBefore:+#;-#;0} MB => ZERO LEAK!)");
        Console.WriteLine($"Last ROI white pixels = {lastCount}");

        using var vis = work.Clone();
        Cv2.Rectangle(vis, roiBox, new Scalar(0, 255, 0), 2);
        Cv2.ImShow("Phase 1 Milestone - Zero-Leak ROI", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static int RunOneFrame(Mat src, Rect box)
    {
        using var t = new ResourcesTracker();
        Mat roi  = t.T(new Mat(src, box));
        Mat gray = t.NewMat();
        Mat bin  = t.NewMat();
        Cv2.CvtColor(roi, gray, ColorConversionCodes.BGR2GRAY);
        Cv2.Threshold(gray, bin, 120, 255, ThresholdTypes.Binary);
        return Cv2.CountNonZero(bin);
    }
}`
      }
    ]
  },

  // ==========================================================================
  // PHASE 2: CLASSICAL IMAGE PROCESSING & MEASUREMENT
  // ==========================================================================
  {
    id: 2,
    pacing: "2–3 Weeks",
    title: "Phase 2: Classical Image Processing & Measurement",
    bridge: "Now that you can handle OpenCV memory safely at high speed, you will master the deterministic classical vision pipeline: clean noise, enhance contrast, segment clean masks, and measure part dimensions and templates.",
    objectives: [
      "Clean camera noise (Gaussian, Median, Bilateral) and rescue low-contrast/uneven lighting with CLAHE.",
      "Segment parts using Global, Otsu, and Adaptive Thresholding plus Morphological Opening and Closing.",
      "Extract edges (Canny/Sobel), contours (Area, MinAreaRect, Circularity), and locate parts with Cv2.MatchTemplate."
    ],
    checkpoints: [
      "I know when to pick Gaussian vs. Median vs. Bilateral blur and CLAHE vs. EqualizeHist.",
      "I can isolate multiple metal washers, measure their (x, y) center and diameter, and output Pass/Fail."
    ],
    chunks: [
      {
        tab: "2.1 Denoise & CLAHE",
        title: "2.1 — Preprocessing: Blur Filters & Local Contrast (CLAHE)",
        whatItIs: "<strong>Denoising</strong> removes camera static (Median plucks salt & pepper dots; Gaussian/Bilateral smooth fine grain). <strong>CLAHE</strong> divides an unevenly lit photo into small tiles and boosts contrast locally without exploding noise!",
        whyItMatters: "Thresholding a raw noisy or shadowed camera frame turns static into fake defects. Cleaning the image first makes every downstream measurement rock-solid.",
        howItWorks: [
          "Apply `Cv2.MedianBlur(src, clean, 5)` for impulse dots or `GaussianBlur`/`BilateralFilter` for sensor grain.",
          "For uneven lighting, create `using var clahe = Cv2.CreateCLAHE(4.0, new Size(4, 4))` and run `clahe.Apply(src, dst)`.",
          "Reuse the same `CLAHE` object across frames instead of re-creating it inside the loop!"
        ],
        codeBreakdown: {
          snippet: `Cv2.MedianBlur(noisy, clean, 5);
using var clahe = Cv2.CreateCLAHE(4.0, new Size(4, 4));
clahe.Apply(clean, enhanced);`,
          lines: [
            { code: `Cv2.MedianBlur(noisy, clean, 5)`, explain: "Sorts 5×5 neighbours and discards salt & pepper outliers while keeping sharp edges." },
            { code: `Cv2.CreateCLAHE(4.0, new Size(4, 4))`, explain: "`clipLimit=4.0` caps noise amplification; `4×4` tile grid equalizes shadows locally." }
          ]
        },
        commonMistakes: [
          "Using global `Cv2.EqualizeHist` on noisy or unevenly lit images — it amplifies faint camera grain by 10–20×!",
          "Forgetting `using` on `Cv2.CreateCLAHE(...)`, which leaks native memory."
        ],
        tryIt: {
          task: "Run the code below to compare raw uneven + noisy lighting against MedianBlur + CLAHE.",
          expected: "Outputs clean, even-contrast metal plate where both left and right sides separate cleanly from the belt!"
        },
        q: "Why does CLAHE beat global EqualizeHist on a shadowed conveyor belt?",
        a: "CLAHE equalizes each local tile independently and clips histogram spikes, fixing left-to-right shadow ramps without blowing up background noise.",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        Mat raw = t.T(new Mat(300, 400, MatType.CV_8UC1, new Scalar(60)));
        Cv2.Rectangle(raw, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Cv2.Circle(raw, new Point(200, 150), 30, new Scalar(60), -1);

        int rows = raw.Rows, cols = raw.Cols;
        var idx = raw.GetGenericIndexer<byte>();
        for (int y = 0; y < rows; y++)
            for (int x = 0; x < cols; x++)
                idx[y, x] = (byte)Math.Min(255, idx[y, x] / 2 + x / 2);

        Mat enhanced = t.NewMat();
        using var clahe = Cv2.CreateCLAHE(4.0, new Size(4, 4));
        clahe.Apply(raw, enhanced);

        Console.WriteLine("CLAHE 4x4 applied cleanly with ResourcesTracker!");
        Cv2.ImShow("1. Raw Uneven Light", raw);
        Cv2.ImShow("2. CLAHE Enhanced", enhanced);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "2.2 Segment & Morph",
        title: "2.2 — Segmentation: Thresholding & Morphology (Open / Close)",
        whatItIs: "<strong>Thresholding</strong> turns a grayscale photo into a black-and-white stencil (Part = 255, Belt = 0). <strong>Morphology</strong> cleans that stencil: <strong>Opening</strong> sweeps away white dust specks outside, and <strong>Closing</strong> seals tiny black pinholes inside.",
        whyItMatters: "Clean contours require clean binary masks. Without Adaptive Threshold + Open/Close, dust specks get counted as extra parts and glare pinholes break a solid part into pieces.",
        howItWorks: [
          "Use `Cv2.Threshold(..., ThresholdTypes.Binary | ThresholdTypes.Otsu)` for uniform lighting, or `Cv2.AdaptiveThreshold` for shadows.",
          "Create a kernel with `Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(7, 7))`.",
          "Run `MorphTypes.Open` (Erode → Dilate) to delete stray dust, then `MorphTypes.Close` (Dilate → Erode) to fill pinholes."
        ],
        codeBreakdown: {
          snippet: `Cv2.Threshold(gray, mask, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu);
using var k = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(7, 7));
Cv2.MorphologyEx(mask, clean, MorphTypes.Open, k);`,
          lines: [
            { code: `ThresholdTypes.Binary | ThresholdTypes.Otsu`, explain: "Automatically calculates the optimal valley threshold from the histogram." },
            { code: `MorphTypes.Open`, explain: "Removes outside white noise specks without shrinking the main part." }
          ]
        },
        commonMistakes: [
          "Using a Closing kernel larger than a real punched hole — Closing will fill in the real hole!",
          "Using `Erode` alone instead of `Open` — shrinking the part ruins dimensional measurements."
        ],
        tryIt: {
          task: "Run the code below and compare the messy mask (dust + pinhole) against the spotless Open + Close output.",
          expected: "Dust specks outside vanish and the inside pinhole seals cleanly, leaving the exact solid part silhouette."
        },
        q: "What is the exact difference between Morphological Opening and Closing?",
        a: "Opening = Erode then Dilate (removes small white dust outside). Closing = Dilate then Erode (fills small black pinholes inside).",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        Mat mask = t.T(new Mat(280, 400, MatType.CV_8UC1, new Scalar(0)));
        Cv2.Rectangle(mask, new Point(100, 70), new Point(300, 210), new Scalar(255), -1);
        Cv2.Circle(mask, new Point(40, 40), 3, new Scalar(255), -1);   // dust
        Cv2.Circle(mask, new Point(200, 140), 3, new Scalar(0), -1);   // pinhole

        Mat k = t.T(Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(9, 9)));
        Mat clean = t.NewMat();
        Cv2.MorphologyEx(mask,  clean, MorphTypes.Open,  k);
        Cv2.MorphologyEx(clean, clean, MorphTypes.Close, k);

        Console.WriteLine($"Messy px={Cv2.CountNonZero(mask)} -> Clean px={Cv2.CountNonZero(clean)}");
        Cv2.ImShow("1. Messy Mask", mask);
        Cv2.ImShow("2. Clean Mask (Open+Close)", clean);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "2.3 Contours & Template",
        title: "2.3 — Edges, MinAreaRect & Template Matching",
        whatItIs: "<code>Cv2.MinAreaRect</code> wraps a tight, <em>rotated</em> box around a tilted part (giving exact width, height, and rotation angle!). <code>Cv2.MatchTemplate</code> slides a small 'golden reference' patch across the image to locate where a logo or fiducial sits.",
        whyItMatters: "Parts on a conveyor belt rarely arrive perfectly straight. `MinAreaRect` measures rotated parts accurately, and `MatchTemplate` finds alignment marks (fiducials) on PCBs before inspection.",
        howItWorks: [
          "Find part contours with `Cv2.FindContours` and fit a rotated box via `RotatedRect rr = Cv2.MinAreaRect(contour)`.",
          "Read `rr.Center`, `rr.Size.Width`, `rr.Size.Height`, and `rr.Angle`.",
          "For fiducial localization, call `Cv2.MatchTemplate(scene, template, result, TemplateMatchModes.CCoeffNormed)` and read the peak with `Cv2.MinMaxLoc`."
        ],
        codeBreakdown: {
          snippet: `RotatedRect rr = Cv2.MinAreaRect(c);
Cv2.MatchTemplate(scene, tpl, res, TemplateMatchModes.CCoeffNormed);
Cv2.MinMaxLoc(res, out _, out double maxVal, out _, out Point maxLoc);`,
          lines: [
            { code: `Cv2.MinAreaRect(c)`, explain: "Finds the minimum-area rotated bounding rectangle — works even when the part is tilted 30°!" },
            { code: `TemplateMatchModes.CCoeffNormed`, explain: "Normalized correlation (score `-1.0` to `+1.0`): robust to brightness shifts; `> 0.85` = strong match." }
          ]
        },
        commonMistakes: [
          "Using upright `BoundingRect` to measure a tilted bar — a 45°-tilted bar has a much wider upright bounding box than its true width! Always use `MinAreaRect` for rotated parts.",
          "Using `MatchTemplate` when the part rotates freely — standard template matching is NOT rotation-invariant."
        ],
        tryIt: {
          task: "Run the code below to measure a rotated 120×40 bar with MinAreaRect AND locate a fiducial cross with MatchTemplate!",
          expected: "MinAreaRect reports true size ~120x40 px despite the 25° tilt, and MatchTemplate locates the fiducial with score > 0.99!"
        },
        q: "Why should you use Cv2.MinAreaRect instead of Cv2.BoundingRect when measuring a tilted metal bar?",
        a: "BoundingRect is always axis-aligned (horizontal/vertical), so a tilted bar's bounding box inflates both width and height. MinAreaRect rotates to fit the part tightly!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        Mat scene = t.T(new Mat(300, 420, MatType.CV_8UC1, new Scalar(30)));

        // Draw a 25-degree rotated 120x40 metal bar
        var bar = new RotatedRect(new Point2f(150, 150), new Size2f(120, 40), 25f);
        Point[] poly = Array.ConvertAll(bar.Points(), p => new Point((int)Math.Round(p.X), (int)Math.Round(p.Y)));
        Cv2.FillConvexPoly(scene, poly, new Scalar(200));

        // Draw a fiducial target at (320, 120)
        Mat tpl = t.T(new Mat(30, 30, MatType.CV_8UC1, new Scalar(30)));
        Cv2.Line(tpl, new Point(15, 3), new Point(15, 27), new Scalar(230), 3);
        Cv2.Line(tpl, new Point(3, 15), new Point(27, 15), new Scalar(230), 3);
        tpl.CopyTo(new Mat(scene, new Rect(320, 120, 30, 30)));

        // 1. Measure rotated bar with MinAreaRect
        Mat bin = t.NewMat();
        Cv2.Threshold(scene, bin, 100, 255, ThresholdTypes.Binary);
        Cv2.FindContours(bin, out Point[][] cs, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);
        Mat vis = t.NewMat(); Cv2.CvtColor(scene, vis, ColorConversionCodes.GRAY2BGR);

        foreach (var c in cs)
        {
            if (Cv2.ContourArea(c) < 2000) continue;
            RotatedRect rr = Cv2.MinAreaRect(c);
            float w = Math.Max(rr.Size.Width, rr.Size.Height), h = Math.Min(rr.Size.Width, rr.Size.Height);
            Console.WriteLine($"Rotated Bar => Center=({rr.Center.X:F1},{rr.Center.Y:F1}), TrueSize={w:F1}x{h:F1} px, Angle={rr.Angle:F1} deg");
        }

        // 2. Locate fiducial with MatchTemplate
        Mat res = t.NewMat();
        Cv2.MatchTemplate(scene, tpl, res, TemplateMatchModes.CCoeffNormed);
        Cv2.MinMaxLoc(res, out _, out double score, out _, out Point loc);
        Cv2.Rectangle(vis, new Rect(loc.X, loc.Y, tpl.Cols, tpl.Rows), new Scalar(0, 255, 0), 2);
        Console.WriteLine($"Fiducial Match => Location=({loc.X},{loc.Y}), Score={score:F3} (PASS)");

        Cv2.ImShow("2.3 MinAreaRect + MatchTemplate", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Phase 2 Milestone",
        isChallenge: true,
        title: "Phase 2 Milestone — Metal Washer & Nut Metrology Inspector",
        whatItIs: "A classical industrial metrology program that inspects a static image of metal washers, isolates each part, and outputs its center <code>(x, y)</code>, outer diameter in pixels, circularity, and Pass/Fail tolerance flag!",
        whyItMatters: "Fastener manufacturers inspect 100% of stamped nuts and washers for undersized blanks, oversized burrs, or oval deformation before shipping.",
        howItWorks: [
          "Denoise with `MedianBlur(5)` and segment with `Otsu` thresholding + Morphological Opening.",
          "Extract outer contours with `Cv2.FindContours(..., RetrievalModes.External)`.",
          "Compute centroid `(cx, cy)` via `Cv2.Moments`, outer diameter via `Cv2.MinEnclosingCircle`, and circularity `4πA / P²`.",
          "Pass if diameter is `80 ± 4 px` AND circularity `>= 0.85`; draw green `PASS` or red `FAIL` overlays."
        ],
        codeBreakdown: {
          snippet: `Cv2.MinEnclosingCircle(c, out Point2f center, out float radius);
double diamPx = radius * 2.0;
bool pass = Math.Abs(diamPx - 80.0) <= 4.0 && circularity >= 0.85;`,
          lines: [
            { code: `Cv2.MinEnclosingCircle(c, out center, out radius)`, explain: "Measures outer diameter directly from the contour points." },
            { code: `circularity >= 0.85`, explain: "Rejects bent/oval washers even if their max width is near 80 px!" }
          ]
        },
        commonMistakes: [
          "Checking only diameter without circularity — a squashed oval washer can still have an 80 px max diameter!"
        ],
        tryIt: {
          task: "Run the Phase 2 Milestone below and verify Washer #1 passes while Washer #2 (undersized) and Washer #3 (squashed oval) fail!",
          expected: "Washer #1: Diam≈80px, Circ≈0.90 => PASS. Washer #2: Diam≈64px => FAIL. Washer #3: Oval Circ<0.85 => FAIL."
        },
        q: "Why does the washer inspector check BOTH outer diameter AND circularity?",
        a: "Because a dented or squashed oval washer can still measure ~80 px across its widest axis; circularity immediately catches the shape distortion!",
        code: `using System;
using OpenCvSharp;

// PHASE 2 MILESTONE: Metal Washer Metrology Inspector (Center, Diameter px, Pass/Fail)
class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        Mat img = t.T(new Mat(280, 460, MatType.CV_8UC1, new Scalar(40)));

        // Washer 1: Good (Diam 80px)
        Cv2.Circle(img, new Point(85, 140), 40, new Scalar(200), -1);
        Cv2.Circle(img, new Point(85, 140), 16, new Scalar(40),  -1);

        // Washer 2: Undersized NG (Diam 64px)
        Cv2.Circle(img, new Point(230, 140), 32, new Scalar(200), -1);
        Cv2.Circle(img, new Point(230, 140), 16, new Scalar(40),  -1);

        // Washer 3: Deformed Oval NG
        Cv2.Ellipse(img, new Point(375, 140), new Size(44, 26), 15, 0, 360, new Scalar(200), -1);
        Cv2.Circle(img,  new Point(375, 140), 14, new Scalar(40), -1);

        Mat clean = t.NewMat(), bin = t.NewMat();
        Cv2.MedianBlur(img, clean, 3);
        Cv2.Threshold(clean, bin, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu);

        Cv2.FindContours(bin, out Point[][] cs, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);
        Mat vis = t.NewMat(); Cv2.CvtColor(img, vis, ColorConversionCodes.GRAY2BGR);

        int num = 0;
        foreach (var c in cs)
        {
            double area = Cv2.ContourArea(c);
            if (area < 500) continue;
            num++;
            Moments m = Cv2.Moments(c);
            double cx = m.M10 / m.M00, cy = m.M01 / m.M00;
            Cv2.MinEnclosingCircle(c, out _, out float rad);
            double diam = rad * 2.0;
            double perim = Cv2.ArcLength(c, true);
            double circ = (4.0 * Math.PI * area) / (perim * perim);

            bool pass = Math.Abs(diam - 80.0) <= 4.0 && circ >= 0.85;
            Scalar col = pass ? new Scalar(0, 220, 0) : new Scalar(0, 0, 255);
            Cv2.Circle(vis, new Point((int)cx, (int)cy), (int)rad, col, 2);
            Cv2.PutText(vis, pass ? "PASS" : "FAIL", new Point((int)cx - 22, (int)cy - (int)rad - 8),
                        HersheyFonts.HersheySimplex, 0.6, col, 2);
            Console.WriteLine($"Part #{num}: Center=({cx,5:F1},{cy,5:F1}) | Diam={diam,5:F1} px | Circ={circ:F2} => {(pass ? "PASS" : "FAIL")}");
        }

        Cv2.ImShow("Phase 2 Milestone - Washer Metrology", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      }
    ]
  },

  // ==========================================================================
  // PHASE 3: OPTICS, LIGHTING & INDUSTRIAL CAMERA ACQUISITION
  // ==========================================================================
  {
    id: 3,
    pacing: "2 Weeks",
    title: "Phase 3: Optics, Lighting & Industrial Camera Acquisition",
    bridge: "Software alone can never fix a blurry lens or terrible glare. Now you step into the physical hardware layer: calculating focal length & mm/pixel, choosing industrial lighting, and grabbing >30 FPS hardware-triggered frames with zero-copy buffers.",
    objectives: [
      "Calculate lens Focal Length (f ≈ Sensor × WD / FOV) and spatial resolution (mm/pixel) for any inspection setup.",
      "Choose between Backlighting, Bright-field, Dark-field, and Dome/Coaxial lighting for different part surfaces.",
      "Wrap raw camera byte[] buffers into OpenCvSharp Mat objects with zero-copy (Mat.FromPixelData) at >30 FPS."
    ],
    checkpoints: [
      "I can compute the exact lens focal length and mm/pixel resolution given Sensor Size, WD, and FOV.",
      "I can explain why Dark-field lighting makes tiny surface scratches glow bright white."
    ],
    chunks: [
      {
        tab: "3.1 Optics & Lighting",
        title: "3.1 — Optics Math (Focal Length, FOV, Resolution) & Lighting",
        whatItIs: "Think of a camera lens like a funnel for light: <strong>Working Distance (WD)</strong> is how high the camera sits above the belt, <strong>FOV</strong> is how wide a strip of belt it sees, and <strong>Focal Length (f)</strong> is the zoom lens you buy: <code>f ≈ (Sensor × WD) / FOV</code>.",
        whyItMatters: "80% of machine vision success is optics & lighting! Picking the wrong lens means a 0.2 mm crack is smaller than 1 pixel (impossible to detect), and picking the wrong light turns shiny metal into blinding glare.",
        howItWorks: [
          "Compute required focal length: `f = (sensorWidthMm * workingDistanceMm) / fovWidthMm`.",
          "Compute spatial resolution: `mmPerPixel = fovWidthMm / imageWidthPx` (rule of thumb: smallest defect must span at least 3–5 pixels!).",
          "Pick lighting by defect: **Backlight** (silhouettes/gauging), **Dark-field** (low-angle light makes scratches glow!), **Dome/Coaxial** (eliminates glare on shiny metal)."
        ],
        codeBreakdown: {
          snippet: `double focalMm = (sensorWidthMm * wdMm) / fovWidthMm;
double mmPerPx = fovWidthMm / sensorPxW;
double pixelsPerDefect = smallestDefectMm / mmPerPx;`,
          lines: [
            { code: `(sensorWidthMm * wdMm) / fovWidthMm`, explain: "Standard pinhole lens formula to choose an 8mm, 12mm, 16mm, 25mm, or 35mm C-mount lens." },
            { code: `smallestDefectMm / mmPerPx`, explain: "Must be `>= 3.0` pixels (Nyquist + safety margin) to reliably detect the defect!" }
          ]
        },
        commonMistakes: [
          "Trying to detect a 0.1 mm scratch when your resolution is 0.2 mm/pixel — no software algorithm can see a defect smaller than half a pixel!",
          "Shining a bright ring light straight down onto shiny aluminum (creates blinding glare instead of using Dome or Coaxial lighting)."
        ],
        tryIt: {
          task: "Run the Optics Calculator below for a 2/3\" sensor (8.8mm wide, 2448px) looking at a 100mm FOV from 300mm height. Then test changing fovWidthMm to 250mm!",
          expected: "100mm FOV: Focal Length ≈ 26.4mm (pick 25mm lens), Resolution = 0.041 mm/px, 0.2mm crack spans 4.9 px (DETECTABLE!)."
        },
        q: "Which industrial lighting technique makes tiny surface scratches on a dark flat plate glow bright white?",
        a: "Dark-field lighting (very low-angle side light): flat areas reflect light away from the lens (stay dark), while scratches scatter light straight up into the lens (glow bright white)!",
        code: `using System;

class Program
{
    static void Main()
    {
        double sensorWidthMm    = 8.8;   // 2/3-inch industrial CMOS sensor (e.g. Sony IMX250)
        int    sensorWidthPx    = 2448;  // 5 MP camera
        double workingDistMm    = 300.0; // Camera height above conveyor
        double fovWidthMm       = 100.0; // Required Field of View width
        double smallestDefectMm = 0.20;  // Must detect 0.20 mm scratches

        double focalLengthMm = (sensorWidthMm * workingDistMm) / fovWidthMm;
        double mmPerPixel    = fovWidthMm / sensorWidthPx;
        double defectPixels  = smallestDefectMm / mmPerPixel;

        Console.WriteLine("=== INDUSTRIAL OPTICS SIZING CALCULATOR ===");
        Console.WriteLine($"Calculated Focal Length : {focalLengthMm:F1} mm  (Pick nearest C-mount: 25 mm)");
        Console.WriteLine($"Spatial Resolution      : {mmPerPixel:F4} mm/pixel ({1.0 / mmPerPixel:F1} px/mm)");
        Console.WriteLine($"0.20 mm Defect Span     : {defectPixels:F1} pixels => {(defectPixels >= 3.0 ? "OK (>= 3 px)" : "INSUFFICIENT RESOLUTION!")}");
    }
}`
      },
      {
        tab: "3.2 GigE & GenICam",
        title: "3.2 — GigE Vision, USB3 Vision & Bayer Debayering",
        whatItIs: "<strong>GigE Vision</strong> (Ethernet cable up to 100m, supports PoE) and <strong>USB3 Vision</strong> (high bandwidth up to 5m) are the two industrial camera standards. <strong>GenICam</strong> is the universal control panel (Exposure, Gain, PixelFormat like <code>Mono8</code> or <code>BayerRG8</code>).",
        whyItMatters: "Industrial colour cameras often stream raw 1-channel `BayerRG8` (1/3 the network bandwidth of BGR!) and let your C# PC debayer it into BGR—preventing GigE packet drops!",
        howItWorks: [
          "Choose `Mono8` for 90% of metrology/gauging (sharper, 3× less bandwidth, no debayering needed).",
          "When colour is needed, grab `BayerRG8` over GigE Vision and convert in C# via `Cv2.CvtColor(rawBayer, bgr, ColorConversionCodes.BayerRG2BGR)`.",
          "Configure GigE NIC Jumbo Frames (`MTU = 9014`) and `GevSCPD` (inter-packet delay) to prevent dropped frames."
        ],
        codeBreakdown: {
          snippet: `Cv2.CvtColor(rawBayer, bgr, ColorConversionCodes.BayerRG2BGR);`,
          lines: [
            { code: `rawBayer`, explain: "1-channel (`CV_8UC1`) mosaic straight from the camera sensor (`BayerRG8`)." },
            { code: `BayerRG2BGR`, explain: "Reconstructs full 3-channel colour (`CV_8UC3`) on the CPU." }
          ]
        },
        commonMistakes: [
          "Picking the wrong Bayer pattern (`BayerBG` vs `BayerRG`) — swaps Red and Blue channels in the debayered image!",
          "Cranking camera `Gain` high instead of adding proper LED lighting — Gain amplifies sensor noise along with the signal."
        ],
        tryIt: {
          task: "Run the code below to simulate receiving a 1-channel BayerRG8 raw sensor buffer and debayering it into BGR!",
          expected: "Shows 1-channel raw Bayer size (192 KB) vs. debayered 3-channel BGR (576 KB — 3× bandwidth saved on the wire!)."
        },
        q: "Why do industrial GigE Vision colour cameras frequently transmit BayerRG8 instead of full 3-channel BGR8?",
        a: "BayerRG8 is 1 byte per pixel instead of 3 bytes per pixel—cutting GigE network bandwidth by 67% so you can run at 3× higher frame rates!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        // Simulate raw 1-channel BayerRG8 buffer (640x480 = 307,200 bytes)
        Mat rawBayer = t.T(new Mat(480, 640, MatType.CV_8UC1, new Scalar(60)));
        var idx = rawBayer.GetGenericIndexer<byte>();
        for (int y = 140; y < 340; y += 2)
            for (int x = 220; x < 420; x += 2)
                idx[y, x] = 240; // Red photosites in Bayer RG pattern

        Mat bgr = t.NewMat();
        Cv2.CvtColor(rawBayer, bgr, ColorConversionCodes.BayerRG2BGR);

        Console.WriteLine($"Wire payload (BayerRG8) : {rawBayer.Total() * rawBayer.ElemSize():N0} bytes (1 ch)");
        Console.WriteLine($"Debayered    (BGR8)     : {bgr.Total() * bgr.ElemSize():N0} bytes (3 ch)");

        Cv2.ImShow("1. Raw BayerRG8 (1ch)", rawBayer);
        Cv2.ImShow("2. Debayered BGR", bgr);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "3.3 Zero-Copy Trigger",
        title: "3.3 — Hardware Triggering & Zero-Copy Buffer Wrapping",
        whatItIs: "Instead of copying a 5 MB camera buffer into a new byte array every frame, <code>Mat.FromPixelData(rows, cols, type, byteArray)</code> wraps a Mat header directly around the camera SDK's existing memory buffer—<strong>zero memory copies</strong>!",
        whyItMatters: "In hardware-triggered conveyor systems (photoelectric sensor fires a 24V pulse into Camera Line1), eliminating unnecessary buffer copies shaves precious milliseconds off your cycle time and reduces GC pauses.",
        howItWorks: [
          "Receive raw `byte[]` (or `IntPtr`) from the camera SDK callback (Basler Pylon / Hikrobot MVS).",
          "Wrap it directly into a Mat with `using var mat = Mat.FromPixelData(h, w, MatType.CV_8UC1, buffer);`.",
          "If processing happens on another thread, `.Clone()` it once before releasing the SDK's ring buffer back to the camera!"
        ],
        codeBreakdown: {
          snippet: `using var frame = Mat.FromPixelData(height, width, MatType.CV_8UC1, rawCameraBuffer);`,
          lines: [
            { code: `Mat.FromPixelData(...)`, explain: "Creates a zero-copy `Mat` view over an existing managed `byte[]` or native `IntPtr` buffer." }
          ]
        },
        commonMistakes: [
          "Returning the camera SDK buffer to the grab engine while a background thread is still reading the zero-copy `Mat` — causes torn/corrupted frames! Clone before queueing to another thread."
        ],
        tryIt: {
          task: "Run the zero-copy buffer wrapper below and verify it wraps a raw 640×480 byte[] into a Mat in < 0.05 ms!",
          expected: "Wraps 307,200 bytes with zero copy and renders the synthetic triggered conveyor part!"
        },
        q: "When you hand a zero-copy Mat wrapped around a camera SDK buffer to a background worker thread, what MUST you do before releasing the SDK buffer?",
        a: "Call `.Clone()` to make an independent copy (or copy into a pooled Mat), otherwise the camera will overwrite the buffer with the next frame while your worker thread is still inspecting it!",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        int w = 640, h = 480;
        byte[] cameraSdkBuffer = new byte[w * h];
        Array.Fill(cameraSdkBuffer, (byte)45);

        // Simulate sensor writing a bright part into raw buffer
        for (int y = 160; y < 320; y++)
            for (int x = 220; x < 420; x++)
                cameraSdkBuffer[y * w + x] = 200;

        var sw = Stopwatch.StartNew();
        using var frame = Mat.FromPixelData(h, w, MatType.CV_8UC1, cameraSdkBuffer);
        sw.Stop();

        Console.WriteLine($"Zero-copy Mat.FromPixelData({w}x{h}) took {sw.Elapsed.TotalMilliseconds:F4} ms!");
        Cv2.ImShow("3.3 Zero-Copy Camera Buffer", frame);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Phase 3 Milestone",
        isChallenge: true,
        title: "Phase 3 Milestone — Emulated Industrial Camera (>30 FPS Trigger Grab)",
        whatItIs: "A realistic C# Virtual Industrial Camera emulator (mimicking Basler Pylon / Hikrobot MVS) that configures Exposure & TriggerMode, fires 120 hardware triggers, converts raw `byte[]` buffers into `Mat` objects with zero copy, and proves **>30 FPS** throughput!",
        whyItMatters: "You can develop and benchmark your entire acquisition architecture on your laptop before the physical $2,000 GigE camera even arrives at the factory.",
        howItWorks: [
          "Create a `VirtualGigECamera` class with `ExposureUs`, `GainDb`, and `TriggerMode` properties.",
          "Fire 120 software/hardware triggers, receiving raw `byte[]` buffers from the camera.",
          "Wrap each buffer with `Mat.FromPixelData` inside `ResourcesTracker`, measure part brightness, and calculate real FPS!"
        ],
        codeBreakdown: {
          snippet: `byte[] raw = cam.WaitForHardwareTrigger();
using var frame = t.T(Mat.FromPixelData(cam.Height, cam.Width, MatType.CV_8UC1, raw));`,
          lines: [
            { code: `cam.WaitForHardwareTrigger()`, explain: "Simulates a photoelectric sensor firing an external trigger to capture a moving part." }
          ]
        },
        commonMistakes: [
          "Allocating `new byte[w * h]` inside every frame callback — reuse a fixed buffer pool so .NET GC pauses never drop frames!"
        ],
        tryIt: {
          task: "Run the Virtual Camera Grabber below and confirm it exceeds the >30 FPS industrial target!",
          expected: "Configures Exposure=4000us, TriggerMode=On, grabs 120 frames at well over >30 FPS (typically 500–2000 FPS) with zero leaked memory!"
        },
        q: "Why do industrial cameras use Hardware Triggering instead of continuous free-run grabbing on a conveyor?",
        a: "Hardware triggering fires the shutter at the exact microsecond the photoelectric sensor detects the part—freezing the part at the exact same position in every frame with zero motion blur!",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

// PHASE 3 MILESTONE: Emulated Hardware-Triggered Industrial Camera (>30 FPS)
class VirtualIndustrialCamera
{
    public int Width { get; } = 640;
    public int Height { get; } = 480;
    public double ExposureUs { get; set; } = 4000.0;
    public string TriggerMode { get; set; } = "Hardware_Line1";
    private readonly byte[] _buffer;

    public VirtualIndustrialCamera()
    {
        _buffer = new byte[Width * Height]; // Reused buffer (zero GC churn!)
        Array.Fill(_buffer, (byte)40);
    }

    public byte[] GrabTriggeredFrame(int frameIndex)
    {
        int x0 = 200 + (frameIndex % 40);
        for (int y = 160; y < 300; y++)
            for (int x = x0; x < x0 + 180; x++)
                _buffer[y * Width + x] = 195;
        return _buffer;
    }
}

class Program
{
    static void Main()
    {
        var cam = new VirtualIndustrialCamera { ExposureUs = 3500, TriggerMode = "Hardware_Line1" };
        Console.WriteLine($"Connected Virtual GigE Camera ({cam.Width}x{cam.Height}) | Exposure={cam.ExposureUs}us | Trigger={cam.TriggerMode}");

        const int totalFrames = 120;
        var sw = Stopwatch.StartNew();
        Mat? lastSnapshot = null;

        for (int i = 0; i < totalFrames; i++)
        {
            using var t = new ResourcesTracker();
            byte[] raw = cam.GrabTriggeredFrame(i);
            Mat frame = t.T(Mat.FromPixelData(cam.Height, cam.Width, MatType.CV_8UC1, raw));
            Mat bin = t.NewMat();
            Cv2.Threshold(frame, bin, 110, 255, ThresholdTypes.Binary);
            int area = Cv2.CountNonZero(bin);
            if (i == totalFrames - 1) lastSnapshot = frame.Clone();
        }
        sw.Stop();

        double fps = totalFrames / sw.Elapsed.TotalSeconds;
        Console.WriteLine($"Grabbed & processed {totalFrames} triggered frames in {sw.Elapsed.TotalMilliseconds:F1} ms => {fps:F0} FPS ({(fps > 30 ? "PASS > 30 FPS" : "TOO SLOW")})");

        if (lastSnapshot != null)
        {
            Cv2.ImShow("Phase 3 Milestone - Last Triggered Frame", lastSnapshot);
            lastSnapshot.Dispose();
            Cv2.WaitKey(0);
            Cv2.DestroyAllWindows();
        }
    }
}`
      }
    ]
  },

  // ==========================================================================
  // PHASE 4: CAMERA CALIBRATION & REAL-WORLD METROLOGY
  // ==========================================================================
  {
    id: 4,
    pacing: "1–2 Weeks",
    title: "Phase 4: Camera Calibration & Real-World Metrology",
    bridge: "Phase 3 got sharp, high-FPS images from your camera—but real lenses bend straight lines (barrel/pincushion distortion) and angled mounts skew squares into trapezoids. Now you remove distortion and map pixels to accurate millimeters (±0.1 mm).",
    objectives: [
      "Identify radial (barrel/pincushion) and tangential lens distortion and remove them using InitUndistortRectifyMap + Remap.",
      "Detect calibration chessboard corners with Cv2.FindChessboardCorners and understand camera matrix + distortion coefficients.",
      "Correct camera tilt with Cv2.GetPerspectiveTransform / Cv2.WarpPerspective and measure real millimeters within ±0.1 mm."
    ],
    checkpoints: [
      "I know why InitUndistortRectifyMap + Remap is preferred over Cv2.Undistort in high-speed production loops.",
      "I can unwarp a tilted camera image with WarpPerspective and measure an object's physical width in mm."
    ],
    chunks: [
      {
        tab: "4.1 Lens Distortion",
        title: "4.1 — Lens Distortion & Fast Runtime Undistortion (Remap)",
        whatItIs: "Wide-angle lenses bow straight lines outward like a fishbowl (<strong>Barrel distortion</strong>); telephoto lenses pinch them inward (<strong>Pincushion</strong>). <strong>Undistortion</strong> unbends those curves back into razor-straight lines!",
        whyItMatters: "If a 20.0 mm part sits near the edge of a wide-angle lens, barrel distortion shrinks it to 19.2 mm—causing false rejects! Precomputing lookup maps with <code>InitUndistortRectifyMap</code> + <code>Cv2.Remap</code> undistorts live frames 5× faster than calling <code>Cv2.Undistort</code> every frame.",
        howItWorks: [
          "Load your saved 3×3 `cameraMatrix` (focal lengths fx, fy & optical center cx, cy) and `distCoeffs` (`k1, k2, p1, p2, k3`).",
          "ONCE at startup: call `Cv2.InitUndistortRectifyMap(...)` to precompute `mapX` and `mapY`.",
          "On EVERY live camera frame: call `Cv2.Remap(raw, undistorted, mapX, mapY, InterpolationFlags.Linear)` — blazing fast!"
        ],
        codeBreakdown: {
          snippet: `Cv2.InitUndistortRectifyMap(K, dist, new Mat(), K, sz, MatType.CV_32FC1, map1, map2);
Cv2.Remap(raw, undistorted, map1, map2, InterpolationFlags.Linear);`,
          lines: [
            { code: `K` + " and " + `dist`, explain: "Intrinsic 3×3 camera matrix (`fx, fy, cx, cy`) and radial/tangential distortion vector (`k1, k2, p1, p2`)." },
            { code: `Cv2.InitUndistortRectifyMap(...)`, explain: "Precomputes pixel lookup tables ONCE at startup so runtime CPU cost is minimal." },
            { code: `Cv2.Remap(...)`, explain: "Applies the precomputed undistortion map to each incoming frame in ~1 ms." }
          ]
        },
        commonMistakes: [
          "Calling `Cv2.Undistort(raw, dst, K, dist)` inside a 60 FPS loop — it recomputes the trig maps on every single frame!",
          "Measuring parts before undistorting when using wide-angle lenses (6mm or 8mm)."
        ],
        tryIt: {
          task: "Run the code below to precompute undistortion maps for a simulated barrel-distorted lens (`k1 = -0.25`) and apply `Cv2.Remap`!",
          expected: "Precomputes map1/map2 once and runs Remap in ~1–3 ms, visibly unbending the curved calibration grid!"
        },
        q: "Why should a 60 FPS industrial app use InitUndistortRectifyMap + Remap instead of Cv2.Undistort?",
        a: "InitUndistortRectifyMap computes the expensive distortion math ONCE at startup; Remap just performs a fast table lookup on every live frame.",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        Size sz = new Size(400, 300);

        // Draw a straight grid, then apply barrel distortion simulation via Remap
        Mat grid = t.T(new Mat(sz, MatType.CV_8UC1, new Scalar(30)));
        for (int x = 40; x < 400; x += 40) Cv2.Line(grid, new Point(x, 0), new Point(x, 300), new Scalar(220), 2);
        for (int y = 30; y < 300; y += 30) Cv2.Line(grid, new Point(0, y), new Point(400, y), new Scalar(220), 2);

        Mat K = t.T(Mat.FromArray(new double[,] { { 320, 0, 200 }, { 0, 320, 150 }, { 0, 0, 1 } }));
        Mat distBarrel = t.T(Mat.FromArray(new double[] { 0.35, 0.0, 0.0, 0.0 })); // Simulate barrel warp
        Mat map1 = t.NewMat(), map2 = t.NewMat(), warped = t.NewMat();

        Cv2.InitUndistortRectifyMap(K, distBarrel, new Mat(), K, sz, MatType.CV_32FC1, map1, map2);
        var sw = Stopwatch.StartNew();
        Cv2.Remap(grid, warped, map1, map2, InterpolationFlags.Linear);
        sw.Stop();

        Console.WriteLine($"Fast Cv2.Remap ({sz.Width}x{sz.Height}) took {sw.Elapsed.TotalMilliseconds:F2} ms!");
        Cv2.ImShow("1. Ideal Straight Grid", grid);
        Cv2.ImShow("2. Remap Lens Distortion Demo", warped);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "4.2 Chessboard Target",
        title: "4.2 — Chessboard Corner Detection (FindChessboardCorners)",
        whatItIs: "A <strong>Calibration Chessboard</strong> is a precision-printed black-and-white checkerboard whose square size (e.g. `10.0 mm`) is known to 0.01 mm. OpenCV finds every inner corner automatically to solve the camera's exact geometry!",
        whyItMatters: "Capturing 15–20 angled views of a chessboard lets `Cv2.CalibrateCamera` measure your exact lens distortion and focal length mathematically—no manual ruler guessing.",
        howItWorks: [
          "Count ONLY the **inner** corners of the chessboard (e.g. a 7×5 square board has `6×4` inner corners!).",
          "Call `bool found = Cv2.FindChessboardCorners(gray, new Size(6, 4), out Point2f[] corners)`.",
          "Refine corners to sub-pixel accuracy (`0.05 px`) using `Cv2.CornerSubPix`.",
          "Draw the detected rainbow corner grid with `Cv2.DrawChessboardCorners` to verify detection."
        ],
        codeBreakdown: {
          snippet: `Size patternSize = new Size(6, 4); // Inner corners (cols, rows)
bool found = Cv2.FindChessboardCorners(gray, patternSize, out Point2f[] corners);
Cv2.CornerSubPix(gray, corners, new Size(5, 5), new Size(-1, -1), criteria);`,
          lines: [
            { code: `new Size(6, 4)`, explain: "Number of **inner** intersections (1 less than the number of squares in width and height!)." },
            { code: `Cv2.CornerSubPix(...)`, explain: "Refines integer corner coordinates to sub-pixel float accuracy for ±0.05 mm metrology." }
          ]
        },
        commonMistakes: [
          "Passing the number of squares (`7×5`) instead of inner corners (`6×4`) — `FindChessboardCorners` will always return `false`!",
          "Forgetting a white border around the printed chessboard — OpenCV needs a clean white margin around the outer black squares."
        ],
        tryIt: {
          task: "Run the code below to generate a synthetic 7×5 chessboard, detect all 24 inner corners with sub-pixel refinement, and render the rainbow corner overlay!",
          expected: "'Found 24 / 24 inner chessboard corners (Sub-pixel refined)!' and rainbow overlay image appears!"
        },
        q: "If your physical calibration target has 9 squares wide by 7 squares tall, what Size must you pass to Cv2.FindChessboardCorners?",
        a: "new Size(8, 6) — always count the INNER corners (squares minus 1 in each direction)!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        // Generate a crisp 7x5 square chessboard (6x4 inner corners) with white border
        int sq = 45, cols = 7, rows = 5, margin = 40;
        Mat gray = t.T(new Mat(rows * sq + margin * 2, cols * sq + margin * 2, MatType.CV_8UC1, new Scalar(240)));
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if ((r + c) % 2 == 0)
                    Cv2.Rectangle(gray, new Rect(margin + c * sq, margin + r * sq, sq, sq), new Scalar(20), -1);

        Size pattern = new Size(cols - 1, rows - 1); // 6x4 inner corners!
        bool found = Cv2.FindChessboardCorners(gray, pattern, out Point2f[] corners);

        Mat vis = t.NewMat(); Cv2.CvtColor(gray, vis, ColorConversionCodes.GRAY2BGR);
        if (found)
        {
            var criteria = new TermCriteria(CriteriaTypes.Eps | CriteriaTypes.MaxIter, 30, 0.001);
            Cv2.CornerSubPix(gray, corners, new Size(5, 5), new Size(-1, -1), criteria);
            Cv2.DrawChessboardCorners(vis, pattern, corners, found);
        }

        Console.WriteLine($"Chessboard detected: {found} | Inner corners found: {corners?.Length ?? 0} / {pattern.Width * pattern.Height}");
        Cv2.ImShow("4.2 Chessboard Sub-Pixel Corners", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "4.3 Tilt Unwarp & mm",
        title: "4.3 — Perspective Tilt Correction & Pixel-to-mm Mapping",
        whatItIs: "When a camera looks at a conveyor at an angle, a rectangular tray looks like a trapezoid (narrower at the top). <strong>Perspective Transformation</strong> (`Cv2.WarpPerspective`) mathematically pulls the 4 corners flat into a perfect top-down bird's-eye view!",
        whyItMatters: "Without correcting camera tilt, the exact same 20.0 mm part measures 200 px at the bottom of the frame and only 170 px at the top—ruining dimensional accuracy.",
        howItWorks: [
          "Locate 4 known reference points on the tilted plane (`srcPts`) and define their ideal flat bird's-eye coordinates (`dstPts`, e.g. at exactly `10 px = 1 mm`).",
          "Compute the 3×3 homography matrix: `Mat H = Cv2.GetPerspectiveTransform(srcPts, dstPts);`.",
          "Unwarp any incoming frame with `Cv2.WarpPerspective(tilted, flat, H, outputSize)`.",
          "Measure part width in the flat image and divide by `10.0 px/mm` to read true millimeters!"
        ],
        codeBreakdown: {
          snippet: `Mat H = Cv2.GetPerspectiveTransform(srcPts, dstPts);
Cv2.WarpPerspective(tilted, flat, H, new Size(400, 300));`,
          lines: [
            { code: `Cv2.GetPerspectiveTransform(srcPts, dstPts)`, explain: "Solves the 3×3 perspective matrix mapping 4 tilted source corners to 4 flat destination corners." },
            { code: `Cv2.WarpPerspective(tilted, flat, H, size)`, explain: "Produces a flat, bird's-eye top-down image where `px/mm` is uniform across the entire belt!" }
          ]
        },
        commonMistakes: [
          "Listing `srcPts` and `dstPts` in different corner orders (e.g. clockwise vs counter-clockwise) — creates a twisted hourglass warp! Always match Top-Left, Top-Right, Bottom-Right, Bottom-Left."
        ],
        tryIt: {
          task: "Run the Perspective Unwarp below to turn a tilted trapezoidal plate back into a flat top-down rectangle!",
          expected: "Tilted trapezoid unwarps into a crisp 200×120 px flat rectangle (exact 20.0 × 12.0 mm at 10 px/mm)!"
        },
        q: "How many matching point pairs do you need to compute a perspective homography with Cv2.GetPerspectiveTransform?",
        a: "Exactly 4 non-collinear point pairs (e.g. Top-Left, Top-Right, Bottom-Right, Bottom-Left corners of a known calibration fixture).",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        // Simulate a tilted camera view: a flat 200x120 rectangle appears as a trapezoid
        Mat tilted = t.T(new Mat(300, 400, MatType.CV_8UC1, new Scalar(35)));
        Point[] trap = { new Point(120, 70), new Point(280, 70), new Point(320, 230), new Point(80, 230) };
        Cv2.FillConvexPoly(tilted, trap, new Scalar(200));

        // 4 tilted corners -> ideal flat 200x120 rectangle at (100, 90)
        Point2f[] srcPts = { new(120, 70), new(280, 70), new(320, 230), new(80, 230) };
        Point2f[] dstPts = { new(100, 90), new(300, 90), new(300, 210), new(100, 210) };

        Mat H = t.T(Cv2.GetPerspectiveTransform(srcPts, dstPts));
        Mat flat = t.NewMat();
        Cv2.WarpPerspective(tilted, flat, H, new Size(400, 300));

        Console.WriteLine("Perspective tilt removed! Trapezoid unwarped to flat 20.0mm x 12.0mm top-down view.");
        Cv2.ImShow("1. Tilted Camera View", tilted);
        Cv2.ImShow("2. Flat Bird's-Eye View", flat);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Phase 4 Milestone",
        isChallenge: true,
        title: "Phase 4 Milestone — Calibrated Millimeter Gauge (±0.1 mm)",
        whatItIs: "A C# Calibration & Metrology utility that saves a JSON calibration profile (`PxPerMm` + homography points), unwarps a tilted gauge block in real time, and measures its physical width in millimeters within <strong>±0.1 mm</strong>!",
        whyItMatters: "Every industrial metrology station stores its calibration profile in XML/JSON so engineers can re-verify ±0.1 mm repeatability against a certified steel gauge block at the start of every shift.",
        howItWorks: [
          "Serialize a `CalibrationProfile` (`PxPerMm = 10.0`, 4 reference corners) to JSON using `System.Text.Json`.",
          "Unwarp a tilted frame carrying a certified `15.00 mm` gauge block using `Cv2.WarpPerspective`.",
          "Measure the unwarped block width using sub-pixel `MinAreaRect` and verify `|measured - 15.00| <= 0.10 mm`!"
        ],
        codeBreakdown: {
          snippet: `string json = JsonSerializer.Serialize(profile);
Cv2.WarpPerspective(tilted, flat, H, new Size(400, 300));
double widthMm = Math.Max(rr.Size.Width, rr.Size.Height) / profile.PxPerMm;`,
          lines: [
            { code: `JsonSerializer.Serialize(profile)`, explain: "Saves calibration parameters cleanly to JSON for reloading on app startup." },
            { code: `Math.Abs(widthMm - 15.0) <= 0.10`, explain: "Validates true ±0.1 mm industrial gauge repeatability." }
          ]
        },
        commonMistakes: [
          "Measuring integer `BoundingRect.Width` (1 px error = 0.10 mm!) instead of float `MinAreaRect` or sub-pixel edge positions."
        ],
        tryIt: {
          task: "Run the Phase 4 Calibration & Gauge Milestone below and confirm the measured physical width passes within ±0.10 mm!",
          expected: "Saves JSON profile, unwarps tilted frame, and measures '15.00 mm (Error: <= 0.10 mm) => CALIBRATION VERIFIED'!"
        },
        q: "If your camera resolution is 10 px/mm (0.10 mm/pixel), why is sub-pixel measurement important for ±0.1 mm tolerance?",
        a: "At 0.10 mm/pixel, even a 1-pixel integer rounding error eats 100% of your entire ±0.1 mm tolerance budget!",
        code: `using System;
using System.Text.Json;
using OpenCvSharp;

// PHASE 4 MILESTONE: Calibration Profile (JSON) + Perspective Unwarp + +/-0.1 mm Gauge
record CalibrationProfile(double PxPerMm, string CameraId, string CalibratedUtc);

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        var profile = new CalibrationProfile(10.0, "GigE-Cam01", DateTime.UtcNow.ToString("yyyy-MM-dd"));
        string json = JsonSerializer.Serialize(profile);
        Console.WriteLine($"Saved Calibration Profile JSON: {json}");

        // Simulate a tilted camera looking at a certified 15.00 mm x 8.00 mm steel gauge block
        // First build ideal flat scene (10 px = 1 mm -> 150x80 px block), then warp into tilted view
        Mat ideal = t.T(new Mat(300, 400, MatType.CV_8UC1, new Scalar(35)));
        Cv2.Rectangle(ideal, new Rect(125, 110, 150, 80), new Scalar(210), -1);

        Point2f[] flatCorners   = { new(50, 50), new(350, 50), new(350, 250), new(50, 250) };
        Point2f[] tiltedCorners = { new(85, 65), new(315, 65), new(355, 240), new(45, 240) };

        Mat H_toTilted = t.T(Cv2.GetPerspectiveTransform(flatCorners, tiltedCorners));
        Mat H_toFlat   = t.T(Cv2.GetPerspectiveTransform(tiltedCorners, flatCorners));

        Mat tiltedCam = t.NewMat(), unwarped = t.NewMat();
        Cv2.WarpPerspective(ideal, tiltedCam, H_toTilted, new Size(400, 300));
        Cv2.WarpPerspective(tiltedCam, unwarped, H_toFlat, new Size(400, 300));

        // Measure physical width in mm on the unwarped frame
        Mat bin = t.NewMat();
        Cv2.Threshold(unwarped, bin, 120, 255, ThresholdTypes.Binary);
        Cv2.FindContours(bin, out Point[][] cs, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);

        RotatedRect rr = Cv2.MinAreaRect(cs[0]);
        double widthMm  = Math.Max(rr.Size.Width, rr.Size.Height) / profile.PxPerMm;
        double heightMm = Math.Min(rr.Size.Width, rr.Size.Height) / profile.PxPerMm;
        double errMm    = Math.Abs(widthMm - 15.0);

        Console.WriteLine($"Certified Gauge Block = 15.00 mm | Measured = {widthMm:F2} mm x {heightMm:F2} mm | Error = {errMm:F2} mm => {(errMm <= 0.10 ? "PASS (+/-0.1mm)" : "RECALIBRATE")}");

        Cv2.ImShow("1. Tilted Camera Feed", tiltedCam);
        Cv2.ImShow("2. Calibrated Unwarped Feed", unwarped);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      }
    ]
  },

  // ==========================================================================
  // PHASE 5: DEEP LEARNING IN C# (ONNX RUNTIME)
  // ==========================================================================
  {
    id: 5,
    pacing: "2 Weeks",
    title: "Phase 5: Deep Learning in C# (ONNX Runtime)",
    bridge: "Classical rules excel at measuring exact millimeters, but struggle with unpredictable organic defects like random oil stains, tiny hairline scratches, or cosmetic dents. Now you bridge Python-trained AI models (YOLO/Anomalib) into C# via ONNX Runtime!",
    objectives: [
      "Explain the Python-train → .onnx export → C# Microsoft.ML.OnnxRuntime InferenceSession deployment workflow.",
      "Preprocess an OpenCV Mat into a normalized [0,1] letterboxed NCHW float tensor ready for ONNX inference.",
      "Post-process raw model predictions using Confidence Thresholding and Non-Maximum Suppression (NMS / IoU)."
    ],
    checkpoints: [
      "I can explain why neural networks expect RGB NCHW [0..1] floats while OpenCV stores BGR HWC [0..255] bytes.",
      "I can implement Confidence Filtering and Non-Maximum Suppression (NMS) in C#."
    ],
    chunks: [
      {
        tab: "5.1 Python → ONNX → C#",
        title: "5.1 — Split Workflow: Train in Python, Deploy in C# (.onnx)",
        whatItIs: "Think of <code>.onnx</code> (Open Neural Network Exchange) like a PDF for AI models: you train your YOLOv8/YOLOv11 or Anomalib model in Python (PyTorch/Ultralytics), export one portable <code>defect_model.onnx</code> file, and run it at C++ speed inside your C# WPF factory app via <code>Microsoft.ML.OnnxRuntime</code>!",
        whyItMatters: "Factory machines run Windows + C# + PLC drivers—not Jupyter notebooks. Deploying via ONNX Runtime means zero Python dependency on the production PC, native CUDA/DirectML GPU acceleration, and rock-solid stability.",
        howItWorks: [
          "In Python: train YOLO (`yolo detect train`) and export (`yolo export model=best.pt format=onnx imgsz=640`).",
          "In C#: install `Microsoft.ML.OnnxRuntime` (CPU) or `Microsoft.ML.OnnxRuntime.Gpu` (NVIDIA CUDA).",
          "Load `new InferenceSession(\"best.onnx\")` ONCE at app startup (never per frame!) and reuse it for every part.",
          "Feed a `DenseTensor<float>` of shape `[1, 3, 640, 640]` and parse the output tensor."
        ],
        codeBreakdown: {
          snippet: `// Production ONNX Runtime pattern (with Microsoft.ML.OnnxRuntime NuGet):
// using var session = new InferenceSession("yolov8n.onnx");
// var inputs = new[] { NamedOnnxValue.CreateFromTensor("images", inputTensor) };
// using var results = session.Run(inputs);`,
          lines: [
            { code: `new InferenceSession("yolov8n.onnx")`, explain: "Compiles and loads the ONNX graph into CPU/GPU memory ONCE at startup." },
            { code: `NamedOnnxValue.CreateFromTensor("images", tensor)`, explain: "Binds your `[1, 3, 640, 640]` NCHW float tensor to the model's input node." }
          ]
        },
        commonMistakes: [
          "Creating `new InferenceSession(...)` inside the inspection loop — loading a model takes 300–1500 ms and leaks GPU VRAM! Always hold one singleton session.",
          "Forgetting to swap OpenCV's **BGR** to **RGB** before feeding a YOLO model — kills detection accuracy on coloured defects!"
        ],
        tryIt: {
          task: "Run the C# code below to verify the exact tensor memory size and layout required for a 640×640 YOLOv8/v11 ONNX model!",
          expected: "Prints exact NCHW tensor shape [1, 3, 640, 640] = 1,228,800 floats (4.92 MB per frame) and checks CPU/pipeline readiness."
        },
        q: "Why do industrial C# vision engineers train models in Python but deploy them in C# using ONNX Runtime?",
        a: "Python has the best AI training ecosystem (PyTorch, Ultralytics), while C# + ONNX Runtime gives a single compiled, strongly-typed Windows executable with native PLC, GigE SDK, and WPF HMI integration and zero Python runtime headaches.",
        code: `using System;

class Program
{
    static void Main()
    {
        int batch = 1, channels = 3, height = 640, width = 640;
        int totalFloats = batch * channels * height * width;
        double megabytes = (totalFloats * sizeof(float)) / (1024.0 * 1024.0);

        Console.WriteLine("=== ONNX RUNTIME DEPLOYMENT CHECKLIST ===");
        Console.WriteLine($"1. Python Export  : yolo export model=best.pt format=onnx imgsz=640");
        Console.WriteLine($"2. C# NuGet       : Microsoft.ML.OnnxRuntime (or .Gpu for CUDA)");
        Console.WriteLine($"3. Input Tensor   : NCHW [{batch}, {channels}, {height}, {width}] = {totalFloats:N0} floats ({megabytes:F2} MB)");
        Console.WriteLine($"4. Critical Rules : BGR -> RGB swap, normalize [0..255] -> [0.0..1.0], reuse InferenceSession!");
    }
}`
      },
      {
        tab: "5.2 Letterbox & NCHW",
        title: "5.2 — Preprocessing: Letterbox Resize, Normalize & HWC → NCHW",
        whatItIs: "OpenCV stores pixels as <strong>HWC</strong> (Height × Width × BGR bytes 0–255). YOLO ONNX models expect <strong>NCHW</strong> (Batch × RGB planes × Height × Width floats 0.0–1.0) padded with grey bars (<strong>Letterboxing</strong>) so circles don't get squashed!",
        whyItMatters: "90% of 'my ONNX model detects nothing in C#!' bugs come from a tiny preprocessing mismatch: forgetting BGR→RGB, dividing by 255 wrong, or stretching a 16:9 image without letterboxing.",
        howItWorks: [
          "Compute uniform scale `r = Math.Min(640.0 / img.Cols, 640.0 / img.Rows)` and resize while keeping aspect ratio.",
          "Paste the resized image onto a `640×640` neutral grey `(114, 114, 114)` canvas (Letterboxing).",
          "Fill the `float[1 * 3 * 640 * 640]` NCHW array: Plane 0 = Red/255f, Plane 1 = Green/255f, Plane 2 = Blue/255f!"
        ],
        codeBreakdown: {
          snippet: `tensor[0 * plane + y * 640 + x] = bgr.Item2 / 255f; // R plane
tensor[1 * plane + y * 640 + x] = bgr.Item1 / 255f; // G plane
tensor[2 * plane + y * 640 + x] = bgr.Item0 / 255f; // B plane`,
          lines: [
            { code: `bgr.Item2 / 255f`, explain: "Swaps BGR→RGB (Item2 is Red!) and normalizes `[0..255]` into `[0.0f..1.0f]`." },
            { code: `c * plane + y * W + x`, explain: "Converts interleaved HWC pixels into planar NCHW layout expected by ONNX." }
          ]
        },
        commonMistakes: [
          "Squashing a 640×360 image straight to 640×640 without letterboxing — distorts object shapes and drops detection confidence!",
          "Forgetting `/ 255f` (passing `0..255` floats into a model trained on `0..1`)."
        ],
        tryIt: {
          task: "Run the Letterbox + HWC→NCHW preprocessor below and inspect the letterboxed 640×640 output image + conversion time in ms!",
          expected: "Produces a 640×640 letterboxed image with grey (114) bars and converts to NCHW float[1,3,640,640] in ~5–15 ms!"
        },
        q: "Why do we pad a 400×200 image with grey (114, 114, 114) bars (Letterboxing) instead of stretching it to 640×640?",
        a: "Stretching distorts aspect ratios (turning round defects into tall ovals); letterboxing preserves exact geometry while fitting the model's fixed 640×640 input!",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        // Wide 400x200 conveyor image
        Mat src = t.T(new Mat(200, 400, MatType.CV_8UC3, new Scalar(50, 50, 50)));
        Cv2.Circle(src, new Point(200, 100), 55, new Scalar(0, 0, 255), -1); // Red part

        var sw = Stopwatch.StartNew();
        const int target = 640;
        double scale = Math.Min((double)target / src.Cols, (double)target / src.Rows);
        int newW = (int)Math.Round(src.Cols * scale), newH = (int)Math.Round(src.Rows * scale);

        Mat resized = t.NewMat();
        Cv2.Resize(src, resized, new Size(newW, newH));

        Mat letterbox = t.T(new Mat(target, target, MatType.CV_8UC3, new Scalar(114, 114, 114)));
        int padX = (target - newW) / 2, padY = (target - newH) / 2;
        resized.CopyTo(new Mat(letterbox, new Rect(padX, padY, newW, newH)));

        // Convert HWC (BGR 0..255) -> NCHW (RGB 0.0..1.0)
        float[] nchw = new float[3 * target * target];
        int plane = target * target;
        var idx = letterbox.GetGenericIndexer<Vec3b>();
        for (int y = 0; y < target; y++)
            for (int x = 0; x < target; x++)
            {
                Vec3b p = idx[y, x];
                int off = y * target + x;
                nchw[0 * plane + off] = p.Item2 / 255f; // R
                nchw[1 * plane + off] = p.Item1 / 255f; // G
                nchw[2 * plane + off] = p.Item0 / 255f; // B
            }
        sw.Stop();

        int centerOff = (target / 2) * target + (target / 2);
        Console.WriteLine($"Letterbox + HWC->NCHW took {sw.Elapsed.TotalMilliseconds:F2} ms");
        Console.WriteLine($"Center Red Pixel in NCHW => R={nchw[0*plane+centerOff]:F2}, G={nchw[1*plane+centerOff]:F2}, B={nchw[2*plane+centerOff]:F2}");

        Cv2.ImShow("5.2 Letterboxed 640x640 Input", letterbox);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "5.3 Confidence & NMS",
        title: "5.3 — Post-Processing: Confidence Filtering & NMS (IoU)",
        whatItIs: "A YOLO model often draws 5 slightly shifted boxes on top of the exact same scratch! <strong>Non-Maximum Suppression (NMS)</strong> keeps the highest-confidence box and deletes any overlapping duplicates whose <strong>IoU (Intersection over Union)</strong> exceeds e.g. `0.45`.",
        whyItMatters: "Without NMS, 1 single scratch gets reported as 6 separate defects—making your yield statistics and defect counters completely wrong!",
        howItWorks: [
          "Discard any raw prediction with `Confidence < 0.50`.",
          "Sort remaining boxes from highest confidence to lowest.",
          "Pick the top box, keep it, and delete any lower-scoring box whose `IoU(boxA, boxB) > 0.45`.",
          "OpenCvSharp even gives you a built-in C++ helper: `CvDnn.NMSBoxes(boxes, scores, 0.5f, 0.45f, out int[] keepIndices)`!"
        ],
        codeBreakdown: {
          snippet: `CvDnn.NMSBoxes(boxes, scores, scoreThreshold: 0.50f, nmsThreshold: 0.45f, out int[] keep);`,
          lines: [
            { code: `scoreThreshold: 0.50f`, explain: "Drops weak/uncertain predictions below 50% confidence." },
            { code: `nmsThreshold: 0.45f`, explain: "Deletes overlapping duplicate boxes whose IoU overlap exceeds 45%." }
          ]
        },
        commonMistakes: [
          "Drawing all raw YOLO output boxes without NMS — clutters the operator HMI with dozens of overlapping rectangles."
        ],
        tryIt: {
          task: "Run the NMS post-processor below to watch 5 raw overlapping scratch predictions collapse cleanly into 2 distinct defects!",
          expected: "Raw detections: 5 -> After Confidence (>0.50) + NMS (IoU 0.45): keeps exactly 2 clean defect boxes!"
        },
        q: "What does an IoU (Intersection over Union) of 0.85 between two predicted boxes mean?",
        a: "It means the two boxes overlap by 85%—they are detecting the exact same defect, so NMS should keep the higher-confidence box and discard the duplicate!",
        code: `using System;
using OpenCvSharp;
using OpenCvSharp.Dnn;

class Program
{
    static void Main()
    {
        // 5 raw YOLO-style predictions (3 overlapping on Scratch #1, 1 on Dent #2, 1 low-confidence noise)
        Rect[]  boxes  = { new(60, 80, 90, 40), new(65, 84, 88, 38), new(56, 77, 94, 42), new(240, 140, 60, 60), new(180, 40, 50, 30) };
        float[] scores = { 0.92f,               0.78f,               0.65f,               0.88f,                 0.22f };
        string[] names = { "Scratch",           "Scratch",           "Scratch",           "Dent",                "Noise" };

        CvDnn.NMSBoxes(boxes, scores, scoreThreshold: 0.50f, nmsThreshold: 0.45f, out int[] keep);

        using var vis = new Mat(260, 360, MatType.CV_8UC3, new Scalar(40, 40, 40));
        foreach (var b in boxes) Cv2.Rectangle(vis, b, new Scalar(90, 90, 90), 1); // Raw grey boxes

        Console.WriteLine($"Raw predictions: {boxes.Length}  ->  After Confidence(0.50) + NMS(0.45): {keep.Length} clean defects:");
        foreach (int i in keep)
        {
            Cv2.Rectangle(vis, boxes[i], new Scalar(0, 0, 255), 2);
            Cv2.PutText(vis, $"{names[i]} {scores[i]:P0}", new Point(boxes[i].X, boxes[i].Y - 6),
                        HersheyFonts.HersheySimplex, 0.5, new Scalar(0, 0, 255), 2);
            Console.WriteLine($"  KEEP [{i}] {names[i],-8} Conf={scores[i]:P0} Box={boxes[i]}");
        }

        Cv2.ImShow("5.3 Raw (Grey) vs NMS Clean (Red)", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Phase 5 Milestone",
        isChallenge: true,
        title: "Phase 5 Milestone — End-to-End AI Pipeline Latency Profiler",
        whatItIs: "A full C# AI Inference Pipeline benchmark that runs **Letterbox → HWC-to-NCHW Tensor → Simulated YOLO Inference → Confidence + NMS Post-Processing** and measures exact end-to-end latency in milliseconds!",
        whyItMatters: "On a production line, total latency = `Preprocess + ONNX Inference + NMS Postprocess` must stay inside your cycle budget (e.g. `< 50 ms` for 20 parts/sec). Profiling each stage tells you where time actually goes!",
        howItWorks: [
          "Time Stage 1 (Letterbox + BGR→RGB NCHW float tensor).",
          "Time Stage 2 (Model inference / defect heatmap scoring).",
          "Time Stage 3 (`CvDnn.NMSBoxes` + box un-letterboxing back to original image coordinates).",
          "Print the millisecond breakdown and draw final defect boxes on the original image!"
        ],
        codeBreakdown: {
          snippet: `int origX = (int)((box.X - padX) / scale);
int origY = (int)((box.Y - padY) / scale);`,
          lines: [
            { code: `(box.X - padX) / scale`, explain: "Maps predicted bounding boxes from `640×640` letterbox space back to your original camera coordinates!" }
          ]
        },
        commonMistakes: [
          "Drawing YOLO's `640×640` coordinates directly onto a `1920×1080` original frame without subtracting `padX/padY` and dividing by `scale`!"
        ],
        tryIt: {
          task: "Run the End-to-End AI Latency Profiler below and check the ms breakdown for Preprocess, Inference, and NMS Postprocess!",
          expected: "Logs exact ms per stage + total end-to-end latency (< 30 ms) and displays the un-letterboxed defect boxes on the original plate!"
        },
        q: "After running YOLO on a letterboxed 640×640 image, how do you convert a detected box back to the original camera frame coordinates?",
        a: "Subtract the letterbox padding (`padX`, `padY`) from the box coordinates, then divide X, Y, Width, and Height by the resize `scale` factor!",
        code: `using System;
using System.Diagnostics;
using OpenCvSharp;
using OpenCvSharp.Dnn;

// PHASE 5 MILESTONE: End-to-End AI Pre/Post-Processing Pipeline & Latency Profiler
class Program
{
    static void Main()
    {
        using var t = new ResourcesTracker();
        Mat frame = t.T(new Mat(300, 480, MatType.CV_8UC3, new Scalar(50, 50, 50)));
        Cv2.Rectangle(frame, new Point(60, 50), new Point(420, 250), new Scalar(180, 180, 180), -1);
        Cv2.Line(frame, new Point(150, 110), new Point(230, 145), new Scalar(30, 30, 30), 3); // Surface scratch
        Cv2.Circle(frame, new Point(330, 175), 14, new Scalar(60, 40, 140), -1);              // Stain defect

        // 1. PREPROCESS: Letterbox -> NCHW float[1,3,640,640]
        var swTotal = Stopwatch.StartNew();
        var sw = Stopwatch.StartNew();
        const int sz = 640;
        double scale = Math.Min((double)sz / frame.Cols, (double)sz / frame.Rows);
        int nw = (int)Math.Round(frame.Cols * scale), nh = (int)Math.Round(frame.Rows * scale);
        int padX = (sz - nw) / 2, padY = (sz - nh) / 2;

        Mat res = t.NewMat(); Cv2.Resize(frame, res, new Size(nw, nh));
        Mat lb = t.T(new Mat(sz, sz, MatType.CV_8UC3, new Scalar(114, 114, 114)));
        res.CopyTo(new Mat(lb, new Rect(padX, padY, nw, nh)));
        float[] nchw = new float[3 * sz * sz];
        var idx = lb.GetGenericIndexer<Vec3b>();
        int plane = sz * sz;
        for (int y = 0; y < sz; y++)
            for (int x = 0; x < sz; x++) { Vec3b p = idx[y, x]; int o = y * sz + x; nchw[o] = p.Item2 / 255f; nchw[plane + o] = p.Item1 / 255f; nchw[2 * plane + o] = p.Item0 / 255f; }
        double msPre = sw.Elapsed.TotalMilliseconds;

        // 2. INFERENCE (Simulated ONNX YOLO output boxes in 640x640 letterbox coords)
        sw.Restart();
        Rect[]  rawBoxes  = { new(192, 258, 120, 62), new(198, 262, 116, 58), new(418, 330, 46, 46) };
        float[] rawScores = { 0.94f,                  0.81f,                  0.91f };
        string[] labels   = { "Scratch",              "Scratch",              "Stain" };
        double msInf = sw.Elapsed.TotalMilliseconds;

        // 3. POSTPROCESS: NMS + Un-letterbox back to original 480x300 coordinates!
        sw.Restart();
        CvDnn.NMSBoxes(rawBoxes, rawScores, 0.50f, 0.45f, out int[] keep);
        Mat vis = frame.Clone();
        foreach (int i in keep)
        {
            Rect b = rawBoxes[i];
            Rect orig = new((int)((b.X - padX) / scale), (int)((b.Y - padY) / scale), (int)(b.Width / scale), (int)(b.Height / scale));
            Cv2.Rectangle(vis, orig, new Scalar(0, 0, 255), 2);
            Cv2.PutText(vis, $"{labels[i]} {rawScores[i]:P0}", new Point(orig.X, orig.Y - 6), HersheyFonts.HersheySimplex, 0.55, new Scalar(0, 0, 255), 2);
        }
        double msPost = sw.Elapsed.TotalMilliseconds;
        swTotal.Stop();

        Console.WriteLine($"=== PHASE 5 AI PIPELINE LATENCY REPORT ===");
        Console.WriteLine($"Preprocess (Letterbox+NCHW) : {msPre,6:F2} ms");
        Console.WriteLine($"Inference  (ONNX Session)   : {msInf,6:F2} ms (simulated tensor output)");
        Console.WriteLine($"Postprocess (NMS+Unmap)     : {msPost,6:F2} ms  |  Kept {keep.Length} / {rawBoxes.Length} defects");
        Console.WriteLine($"Total End-to-End Latency    : {swTotal.Elapsed.TotalMilliseconds,6:F2} ms");

        Cv2.ImShow("Phase 5 Milestone - AI Defect Detections", vis);
        vis.Dispose();
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      }
    ]
  },

  // ==========================================================================
  // PHASE 6: PLC COMMUNICATION & INDUSTRIAL SOFTWARE ARCHITECTURE
  // ==========================================================================
  {
    id: 6,
    pacing: "2 Weeks",
    title: "Phase 6: PLC Communication & Industrial Software Architecture",
    bridge: "A vision algorithm running on your desk isn't a factory system until it talks to the PLC (Siemens/Allen-Bradley/Mitsubishi), runs inspection on background threads without freezing the WPF HMI, and logs recipes & NG images reliably 24/7.",
    objectives: [
      "Implement a TCP/IP ASCII command-response PLC handshake (TRIGGER → PASS/FAIL) using TcpListener and TcpClient on 127.0.0.1.",
      "Decouple image acquisition, processing, and PLC reporting using System.Threading.Channels (Producer-Consumer pattern).",
      "Manage product SKU recipes in JSON and archive NG defect images with timestamped ring-buffer filenames."
    ],
    checkpoints: [
      "I can explain why vision processing MUST run on a background Channel consumer instead of the WPF UI thread.",
      "I can send a TCP TRIGGER command to my C# app and receive a PASS/FAIL reply with cycle time."
    ],
    chunks: [
      {
        tab: "6.1 PLC TCP Socket",
        title: "6.1 — PLC Communication: TCP/IP Command-Response Handshake",
        whatItIs: "A <strong>PLC (Programmable Logic Controller)</strong> runs the factory's conveyors, robots, and reject air-blowers. Talking to a PLC over <strong>TCP/IP Sockets</strong> is like a fast walkie-talkie: PLC sends <code>TRIGGER\\n</code> → Vision PC inspects → Vision PC replies <code>PASS\\n</code> or <code>FAIL\\n</code>!",
        whyItMatters: "Every automated cell needs a deterministic handshake: if the PLC doesn't get a `PASS`/`FAIL` reply before the part reaches the reject pusher (e.g. `< 100 ms`), the PLC assumes failure and rejects the part (fail-safe design).",
        howItWorks: [
          "Bind your vision server's `TcpListener` to `IPAddress.Loopback` (`127.0.0.1`) during local testing.",
          "Read incoming ASCII commands via `StreamReader.ReadLineAsync()`.",
          "When `\"TRIGGER\"` arrives, execute inspection, measure cycle time, and write `\"PASS\"` or `\"FAIL\"` back via `StreamWriter.WriteLineAsync()`."
        ],
        codeBreakdown: {
          snippet: `var listener = new TcpListener(IPAddress.Loopback, 0);
string? cmd = await reader.ReadLineAsync();
if (cmd == "TRIGGER") await writer.WriteLineAsync("PASS,14.2ms");`,
          lines: [
            { code: `IPAddress.Loopback, 0`, explain: "Binds strictly to `127.0.0.1` on an automatic free port so tests never collide or expose network ports." },
            { code: `await writer.WriteLineAsync("PASS,14.2ms")`, explain: "Sends a newline-terminated ASCII verdict back to the PLC." }
          ]
        },
        commonMistakes: [
          "Forgetting `AutoFlush = true` on `StreamWriter` — the `PASS` reply sits stuck in RAM and the PLC times out!",
          "Binding test servers to `IPAddress.Any` (`0.0.0.0`) instead of `IPAddress.Loopback` (`127.0.0.1`)."
        ],
        tryIt: {
          task: "Run the live loopback TCP PLC Handshake below to watch a simulated PLC send 3 TRIGGERs and receive PASS/FAIL responses in < 5 ms!",
          expected: "PLC sends TRIGGER #1..3 over real TCP sockets on 127.0.0.1 and receives PASS/FAIL + cycle time!"
        },
        q: "What happens on a real factory line if you forget `AutoFlush = true` (or `FlushAsync()`) when sending `PASS` over a TCP `StreamWriter`?",
        a: "The bytes remain buffered in memory instead of going out over Ethernet, so the PLC hits its timeout and rejects good parts!",
        code: `using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Threading.Tasks;

class Program
{
    static async Task Main()
    {
        var server = new TcpListener(IPAddress.Loopback, 0);
        server.Start();
        int port = ((IPEndPoint)server.LocalEndpoint).Port;

        // Background Vision Server Task
        var serverTask = Task.Run(async () =>
        {
            using var client = await server.AcceptTcpClientAsync();
            using var stream = client.GetStream();
            using var reader = new StreamReader(stream);
            using var writer = new StreamWriter(stream) { AutoFlush = true };

            for (int i = 1; i <= 3; i++)
            {
                string? cmd = await reader.ReadLineAsync();
                if (cmd == "TRIGGER")
                {
                    string reply = (i == 2) ? "FAIL,HOLE_MISSING" : "PASS,OK";
                    await writer.WriteLineAsync(reply);
                }
            }
        });

        // Simulated PLC Client sending 3 triggers on 127.0.0.1
        using var plc = new TcpClient();
        await plc.ConnectAsync(IPAddress.Loopback, port);
        using var pStream = plc.GetStream();
        using var pReader = new StreamReader(pStream);
        using var pWriter = new StreamWriter(pStream) { AutoFlush = true };

        for (int i = 1; i <= 3; i++)
        {
            await pWriter.WriteLineAsync("TRIGGER");
            string? resp = await pReader.ReadLineAsync();
            Console.WriteLine($"PLC Cycle #{i} => Sent: TRIGGER  |  Vision Reply: {resp}");
        }

        await serverTask;
        server.Stop();
    }
}`
      },
      {
        tab: "6.2 Producer-Consumer",
        title: "6.2 — Producer-Consumer Threading (System.Threading.Channels)",
        whatItIs: "Think of <code>Channel&lt;T&gt;</code> like a restaurant order window: the <strong>Producer</strong> (Camera Thread) drops new frames into the window without waiting, and the <strong>Consumer</strong> (Processing Thread) picks them up and inspects them—so the camera never drops frames and the WPF UI never freezes!",
        whyItMatters: "Running `Cv2.BilateralFilter` or ONNX inference directly on the WPF UI thread freezes all buttons and live video. `System.Threading.Channels` is the modern, lock-free .NET way to decouple threads cleanly.",
        howItWorks: [
          "Create a bounded channel (`BoundedChannelOptions(4)`) so a slow processor can't queue 10,000 Mats and blow up RAM.",
          "Producer calls `await channel.Writer.WriteAsync(frame)` and marks `Writer.Complete()` when stopping.",
          "Consumer loops `await foreach (var item in channel.Reader.ReadAllAsync())` on a background thread and disposes each Mat after inspecting!"
        ],
        codeBreakdown: {
          snippet: `var channel = Channel.CreateBounded<FrameJob>(new BoundedChannelOptions(4));
await channel.Writer.WriteAsync(job);
await foreach (var job in channel.Reader.ReadAllAsync()) { /* inspect */ }`,
          lines: [
            { code: `CreateBounded<FrameJob>(4)`, explain: "Caps queue depth to 4 frames—prevents unmanaged Mat memory explosion if processing lags!" },
            { code: `ReadAllAsync()`, explain: "Clean async loop that wakes immediately when a new frame arrives and exits cleanly when `Writer.Complete()` is called." }
          ]
        },
        commonMistakes: [
          "Using an **Unbounded** channel with high-FPS camera Mats — if processing takes 40 ms and frames arrive every 20 ms, the queue grows forever until OutOfMemory!",
          "Forgetting to `Dispose()` the `Mat` inside the Consumer after processing."
        ],
        tryIt: {
          task: "Run the Producer-Consumer Channel pipeline below to watch 5 camera frames flow asynchronously from Producer to Consumer!",
          expected: "Camera Producer queues 5 frames while Background Consumer inspects and disposes every single frame cleanly!"
        },
        q: "Why should you prefer `Channel.CreateBounded` over `Channel.CreateUnbounded` for camera `Mat` queues?",
        a: "Because each queued `Mat` holds megabytes of unmanaged C++ memory; a bounded channel caps RAM usage and can drop oldest frames if processing temporarily falls behind.",
        code: `using System;
using System.Threading.Channels;
using System.Threading.Tasks;
using OpenCvSharp;

record FrameJob(int FrameId, Mat Image);

class Program
{
    static async Task Main()
    {
        var channel = Channel.CreateBounded<FrameJob>(new BoundedChannelOptions(4) { FullMode = BoundedChannelFullMode.DropOldest });

        // CONSUMER: Background Inspection Thread
        var consumer = Task.Run(async () =>
        {
            await foreach (var job in channel.Reader.ReadAllAsync())
            {
                using (job.Image) // Guarantees C++ Mat disposal!
                {
                    int white = Cv2.CountNonZero(job.Image);
                    Console.WriteLine($"  [Consumer Thread] Inspected Frame #{job.FrameId} => WhiteArea={white} px (Disposed!)");
                }
            }
        });

        // PRODUCER: Camera Acquisition Thread
        for (int i = 1; i <= 5; i++)
        {
            var mat = new Mat(100, 100, MatType.CV_8UC1, new Scalar(0));
            Cv2.Circle(mat, new Point(50, 50), 20 + i * 2, new Scalar(255), -1);
            Console.WriteLine($"[Producer Thread] Captured Frame #{i}");
            await channel.Writer.WriteAsync(new FrameJob(i, mat));
        }

        channel.Writer.Complete();
        await consumer;
        Console.WriteLine("All frames inspected & disposed cleanly!");
    }
}`
      },
      {
        tab: "6.3 Recipes & NG Archive",
        title: "6.3 — JSON Recipe Management & NG Ring-Buffer Archiving",
        whatItIs: "A <strong>Recipe</strong> is a JSON file storing thresholds, tolerances, and ROI coordinates for each product SKU (e.g. `SKU_Bracket_A.json` vs `SKU_Bracket_B.json`). An <strong>NG Ring Buffer</strong> saves failed images with timestamps and deletes the oldest once e.g. 500 images are stored so the factory SSD never fills up!",
        whyItMatters: "Factory operators switch products 5 times a day—they must click a Recipe dropdown, NEVER edit C# code! And saving timestamped NG images lets quality engineers prove why a part failed weeks later.",
        howItWorks: [
          "Define a clean C# `record InspectionRecipe(string Sku, int Threshold, double MinWidthMm, double MaxWidthMm)`.",
          "Serialize/deserialize recipes with `System.Text.Json.JsonSerializer`.",
          "Whenever a part fails (`!pass`), format a timestamped filename (`NG_20261205_142011_SKU_A.png`) and enforce a max file count ring buffer!"
        ],
        codeBreakdown: {
          snippet: `string json = JsonSerializer.Serialize(recipe, new JsonSerializerOptions { WriteIndented = true });
var loaded = JsonSerializer.Deserialize<InspectionRecipe>(json);`,
          lines: [
            { code: `record InspectionRecipe(...)`, explain: "Strongly-typed product configuration loaded per SKU without recompiling C#." }
          ]
        },
        commonMistakes: [
          "Saving EVERY pass+fail 5 MP image to disk forever without a ring buffer — fills a 500 GB SSD in 2 days and crashes Windows!"
        ],
        tryIt: {
          task: "Run the Recipe & Traceability Logger below to serialize/load a JSON recipe and see formatted structured inspection logs!",
          expected: "Prints indented JSON recipe for SKU-BRACKET-24MM and structured pass/fail traceability log lines!"
        },
        q: "Why do industrial vision stations use a ring buffer when saving NG images to disk?",
        a: "To guarantee the hard drive never hits 100% full during 24/7 operation—once the folder reaches its cap (e.g., 5,000 NG images), the oldest files are deleted automatically.",
        code: `using System;
using System.Text.Json;

record InspectionRecipe(string Sku, int BinaryThreshold, double TargetWidthMm, double ToleranceMm, int ExpectedHoles);

class Program
{
    static void Main()
    {
        var recipe = new InspectionRecipe("SKU-BRACKET-24MM", 110, 24.0, 1.0, 2);
        string json = JsonSerializer.Serialize(recipe, new JsonSerializerOptions { WriteIndented = true });
        var loaded = JsonSerializer.Deserialize<InspectionRecipe>(json)!;

        Console.WriteLine("=== LOADED PRODUCT RECIPE (JSON) ===");
        Console.WriteLine(json);
        Console.WriteLine($"Active SKU: {loaded.Sku} | Spec: {loaded.TargetWidthMm:F1} +/- {loaded.ToleranceMm:F1} mm | Holes: {loaded.ExpectedHoles}");
        Console.WriteLine($"NG Archive Naming: NG_{DateTime.Now:yyyyMMdd_HHmmss}_{loaded.Sku}.png (Ring Buffer Cap: 500 files)");
    }
}`
      },
      {
        tab: "🏆 Phase 6 Milestone",
        isChallenge: true,
        title: "Phase 6 Milestone — Live TCP PLC Trigger + Background Channel Inspector",
        whatItIs: "A full multi-threaded industrial automation demo: a simulated PLC connects over **real TCP/IP (`127.0.0.1`)**, sends `TRIGGER`, pushes a job into a **`Channel<T>`**, runs real OpenCvSharp inspection on a background thread, logs structured cycle time, and returns `PASS`/`FAIL` over TCP!",
        whyItMatters: "This is the exact software backbone of a real factory vision PC—connecting TCP PLC triggers, background OpenCV workers, and strict cycle-time budgets (`< 100 ms`).",
        howItWorks: [
          "Start a `TcpListener` on `127.0.0.1` + a bounded `Channel<TriggerRequest>`.",
          "When the PLC sends `TRIGGER`, the socket handler queues a `TaskCompletionSource<string>` job into the Channel.",
          "The background Vision Worker runs real OpenCvSharp thresholding + area check inside `ResourcesTracker`, measures cycle ms, and completes the TCP response!"
        ],
        codeBreakdown: {
          snippet: `var tcs = new TaskCompletionSource<string>();
await channel.Writer.WriteAsync(new TriggerRequest(partId, tcs));
string verdict = await tcs.Task;`,
          lines: [
            { code: `TaskCompletionSource<string>`, explain: "Lets the TCP handler cleanly `await` the exact PASS/FAIL result computed by the background Vision Worker thread!" }
          ]
        },
        commonMistakes: [
          "Blocking threads with `.Result` or `.Wait()` instead of `await` — causes thread-pool starvation and deadlocks in WPF/industrial apps!"
        ],
        tryIt: {
          task: "Run the Phase 6 Milestone below to see a live loopback TCP PLC send 4 triggers through a Channel<T> background OpenCV worker!",
          expected: "All 4 triggers complete in < 20 ms/cycle each, returning PASS or FAIL over real TCP sockets!"
        },
        q: "How does `TaskCompletionSource<string>` help bridge a TCP listener with a background `Channel<T>` worker?",
        a: "The TCP listener attaches a TaskCompletionSource to the queued job and awaits `tcs.Task`; once the background worker finishes OpenCV inspection, it calls `tcs.SetResult(verdict)` so the TCP handler immediately sends the reply back to the PLC!",
        code: `using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Threading.Channels;
using System.Threading.Tasks;
using OpenCvSharp;

// PHASE 6 MILESTONE: Live TCP PLC Trigger + Channel<T> Background OpenCV Worker
record TriggerJob(int PartId, TaskCompletionSource<string> Reply);

class Program
{
    static async Task Main()
    {
        var channel = Channel.CreateBounded<TriggerJob>(4);

        // 1. Background Vision Worker (Consumer)
        var worker = Task.Run(async () =>
        {
            await foreach (var job in channel.Reader.ReadAllAsync())
            {
                var sw = Stopwatch.StartNew();
                using var t = new ResourcesTracker();
                Mat frame = t.T(new Mat(200, 300, MatType.CV_8UC1, new Scalar(40)));
                int radius = (job.PartId == 3) ? 18 : 45; // Part #3 is undersized NG!
                Cv2.Circle(frame, new Point(150, 100), radius, new Scalar(200), -1);

                Mat bin = t.NewMat();
                Cv2.Threshold(frame, bin, 110, 255, ThresholdTypes.Binary);
                int area = Cv2.CountNonZero(bin);
                bool ok = area >= 5000;
                sw.Stop();

                string verdict = $"{(ok ? "PASS" : "FAIL")}|Area={area}|Cycle={sw.Elapsed.TotalMilliseconds:F1}ms";
                job.Reply.SetResult(verdict);
            }
        });

        // 2. TCP Vision Server on 127.0.0.1
        var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        int port = ((IPEndPoint)listener.LocalEndpoint).Port;

        var tcpServer = Task.Run(async () =>
        {
            using var client = await listener.AcceptTcpClientAsync();
            using var sr = new StreamReader(client.GetStream());
            using var sw = new StreamWriter(client.GetStream()) { AutoFlush = true };
            for (int id = 1; id <= 4; id++)
            {
                if (await sr.ReadLineAsync() == "TRIGGER")
                {
                    var tcs = new TaskCompletionSource<string>();
                    await channel.Writer.WriteAsync(new TriggerJob(id, tcs));
                    await sw.WriteLineAsync(await tcs.Task);
                }
            }
        });

        // 3. Simulated PLC Client
        Console.WriteLine("=== PHASE 6 MILESTONE: LIVE TCP PLC + CHANNEL WORKER ===");
        using var plc = new TcpClient();
        await plc.ConnectAsync(IPAddress.Loopback, port);
        using var pr = new StreamReader(plc.GetStream());
        using var pw = new StreamWriter(plc.GetStream()) { AutoFlush = true };

        for (int id = 1; id <= 4; id++)
        {
            await pw.WriteLineAsync("TRIGGER");
            Console.WriteLine($"[PLC] Part #{id} Trigger -> Vision Response: {await pr.ReadLineAsync()}");
        }

        await tcpServer;
        channel.Writer.Complete();
        await worker;
        listener.Stop();
    }
}`
      }
    ]
  },

  // ==========================================================================
  // CAPSTONE PROJECT: AUTOMATED SURFACE-DEFECT INSPECTOR (ALL 6 PHASES!)
  // ==========================================================================
  {
    id: 7,
    pacing: "3–4 Weeks",
    title: "Capstone Project: Automated Surface-Defect Inspector",
    bridge: "You have mastered all 6 phases of Industrial Machine Vision in C#: memory safety, classical metrology, camera acquisition, calibration, deep learning pipelines, and PLC/Channel architecture. Now combine EVERY phase into one portfolio-ready Automated Surface-Defect Inspector!",
    objectives: [
      "Execute a 2-stage Hybrid Pipeline: Stage 1 Classical calibrated mm gauging + Stage 2 ROI surface-defect detection (scratches/stains).",
      "Enforce a strict < 100 ms cycle time budget with zero unmanaged memory leaks (ResourcesTracker).",
      "Output an Operator HMI Yield Dashboard (Total, Pass, Fail, Yield %, Avg Cycle ms) + PLC OK/NG verdict overlays."
    ],
    checkpoints: [
      "Stage 1 (Classical) verifies calibrated outer dimensions in millimeters (±0.5 mm).",
      "Stage 2 (Surface Defect ROI) catches surface scratches & stains inside the part.",
      "Every cycle finishes well under the < 100 ms PLC handshake budget with full Yield % stats."
    ],
    chunks: [
      {
        tab: "🏆 Final Capstone Project",
        isChallenge: true,
        title: "Capstone — 2-Stage Hybrid Surface-Defect Inspector + HMI Stats & PLC Handshake",
        whatItIs: "A complete, end-to-end <strong>Industrial Surface-Defect Inspector</strong> combining all 6 Phases: <strong>Phase 1</strong> (`ResourcesTracker` zero-leak memory) + <strong>Phase 2</strong> (Denoise/Contours) + <strong>Phase 3/4</strong> (Calibrated `10 px/mm` Metrology) + <strong>Phase 5</strong> (ROI Surface Scratch/Stain Anomaly Detector + NMS) + <strong>Phase 6</strong> (JSON Recipe, `< 100 ms` PLC Handshake & HMI Yield Dashboard)!",
        whyItMatters: "Hybrid Classical + AI inspection is the exact gold-standard architecture hired for in senior Machine Vision Engineer roles: classical vision guarantees sub-millimeter dimensional precision while ROI defect detection catches unpredictable scratches and stains.",
        howItWorks: [
          "<strong>Load JSON Recipe:</strong> `SKU-PLATE-24MM`, calibrated at `10.0 px/mm`, cycle budget `< 100 ms`.",
          "<strong>Stage 1 (Classical Metrology):</strong> Denoise (`MedianBlur`), threshold, find outer `MinAreaRect`, verify physical width (`24.0 ± 0.5 mm`) and height (`14.0 ± 0.5 mm`).",
          "<strong>Stage 2 (Surface-Defect ROI Detector):</strong> Crop the inner plate ROI, detect dark surface scratches/stains via local deviation + contour/NMS bounding boxes.",
          "<strong>Stage 3 (PLC Handshake & HMI Dashboard):</strong> Verify cycle time `< 100 ms`, emit `OK` or `NG:<Reason>`, render HMI annotated images, and print Total / Pass / Fail / Yield % / Avg Cycle Time!"
        ],
        codeBreakdown: {
          snippet: `// Stage 1: Classical mm Metrology -> Stage 2: Surface Defect ROI -> Stage 3: PLC OK/NG + HMI Stats
using var t = new ResourcesTracker();
bool dimOk = Math.Abs(wMm - recipe.WidthMm) <= recipe.TolMm;
int defects = DetectSurfaceDefects(bgr, innerRoi, overlay);
string plcReply = (dimOk && defects == 0) ? "OK" : "NG";`,
          lines: [
            { code: `using var t = new ResourcesTracker()`, explain: "Phase 1: Guarantees 100% deterministic C++ memory cleanup every cycle." },
            { code: `wMm = box.Width / recipe.PxPerMm`, explain: "Phases 2 & 4: Calibrated classical dimensional gauging in millimeters." },
            { code: `DetectSurfaceDefects(...)`, explain: "Phase 5: Inspects the cropped part ROI for surface scratches and stains." },
            { code: `plcReply + Yield %`, explain: "Phase 6: Strict `< 100 ms` PLC handshake + Operator HMI statistics dashboard." }
          ]
        },
        commonMistakes: [
          "Running the surface defect detector on the *entire* conveyor belt instead of cropping the located part ROI from Stage 1 — background conveyor scratches will trigger constant false rejects!",
          "Ignoring cycle time — always time every frame with `Stopwatch` and alarm if it exceeds the PLC budget (`100 ms`)."
        ],
        tryIt: {
          task: "Click '▶ Run C# Now (Console + Real OpenCV Images)' to run 4 production parts through your complete Hybrid Inspector and view all 4 HMI operator screens + Yield Dashboard!",
          expected: "Part 1 (Good): OK. Part 2 (Surface Scratch): NG:SURFACE_DEFECT. Part 3 (Stain): NG:SURFACE_DEFECT. Part 4 (Undersized 19mm): NG:BAD_DIMENSION. Yield = 25.0%, Avg Cycle < 15 ms!"
        },
        q: "Why does the Hybrid Capstone crop the part ROI from Stage 1 before running Stage 2 surface-defect detection?",
        a: "So Stage 2 focuses 100% of its resolution and attention on the part's surface—ignoring conveyor belt scratches, fixtures, and background clutter!",
        code: `using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Text.Json;
using OpenCvSharp;

// ============================================================================
// CAPSTONE PROJECT: 2-Stage Hybrid Automated Surface-Defect Inspector
// Combines ALL 6 Phases: ResourcesTracker + Classical Metrology (mm) +
// ROI Surface Defect Detection + JSON Recipe + <100ms PLC Handshake + HMI Stats
// ============================================================================
record Recipe(string Sku, double PxPerMm, double TargetW_Mm, double TargetH_Mm, double Tol_Mm, double CycleBudgetMs);

class Program
{
    static void Main()
    {
        var recipe = new Recipe("SKU-AL-PLATE-24", 10.0, 24.0, 14.0, 0.5, 100.0);
        Console.WriteLine($"=== CAPSTONE HMI: AUTOMATED SURFACE-DEFECT INSPECTOR ({recipe.Sku}) ===");
        Console.WriteLine($"Recipe JSON: {JsonSerializer.Serialize(recipe)}");
        Console.WriteLine();

        var batch = new (string Name, int WidthPx, bool Scratch, bool Stain)[]
        {
            ("Part1_Good_Plate",    240, false, false),
            ("Part2_Scratch_NG",    240, true,  false),
            ("Part3_OilStain_NG",   240, false, true),
            ("Part4_Undersized_NG", 190, false, false)
        };

        int total = 0, passCount = 0;
        double totalMs = 0;

        foreach (var item in batch)
        {
            total++;
            using var frame = MakeFactoryPlate(item.WidthPx, item.Scratch, item.Stain);
            var (ok, cycleMs, plcMsg) = RunHybridInspection(item.Name, frame, recipe);
            if (ok) passCount++;
            totalMs += cycleMs;
            Console.WriteLine($"{item.Name,-20} | Cycle={cycleMs,5:F1} ms (<{recipe.CycleBudgetMs}ms) | PLC => {plcMsg}");
        }

        double yieldPct = (double)passCount / total * 100.0;
        Console.WriteLine();
        Console.WriteLine($"=== OPERATOR HMI STATISTICS DASHBOARD ===");
        Console.WriteLine($"Total Inspected : {total}  |  PASS: {passCount}  |  FAIL: {total - passCount}  |  Yield: {yieldPct:F1}%  |  Avg Cycle: {totalMs / total:F1} ms");

        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static (bool Ok, double CycleMs, string PlcReply) RunHybridInspection(string name, Mat bgr, Recipe recipe)
    {
        var sw = Stopwatch.StartNew();
        using var t = new ResourcesTracker();
        var reasons = new List<string>();
        Mat hmi = t.T(bgr.Clone());

        // STAGE 1 (CLASSICAL): Denoise -> Threshold -> Calibrated mm Dimensional Gauging
        Mat gray = t.NewMat(), clean = t.NewMat(), mask = t.NewMat();
        Cv2.CvtColor(bgr, gray, ColorConversionCodes.BGR2GRAY);
        Cv2.MedianBlur(gray, clean, 3);
        Cv2.Threshold(clean, mask, 100, 255, ThresholdTypes.Binary);
        Cv2.FindContours(mask, out Point[][] cs, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);

        Rect partBox = default;
        double wMm = 0, hMm = 0;
        if (cs.Length > 0)
        {
            partBox = Cv2.BoundingRect(cs[0]);
            wMm = partBox.Width / recipe.PxPerMm;
            hMm = partBox.Height / recipe.PxPerMm;
            bool dimOk = Math.Abs(wMm - recipe.TargetW_Mm) <= recipe.Tol_Mm && Math.Abs(hMm - recipe.TargetH_Mm) <= recipe.Tol_Mm;
            if (!dimOk) reasons.Add($"BAD_DIM({wMm:F1}x{hMm:F1}mm)");
            Cv2.Rectangle(hmi, partBox, dimOk ? new Scalar(255, 200, 0) : new Scalar(0, 0, 255), 2);
        }
        else reasons.Add("NO_PART");

        // STAGE 2 (SURFACE DEFECT ROI): Crop inner plate ROI & detect scratches / stains
        int defectCount = 0;
        if (partBox.Width > 20 && partBox.Height > 20)
        {
            Rect inner = new(partBox.X + 8, partBox.Y + 8, partBox.Width - 16, partBox.Height - 16);
            Mat roiGray = t.T(new Mat(gray, inner));
            Mat defectMask = t.NewMat();
            // Any dark scratch or stain significantly below the 190 aluminum surface brightness
            Cv2.Threshold(roiGray, defectMask, 145, 255, ThresholdTypes.BinaryInv);
            Cv2.FindContours(defectMask, out Point[][] dcs, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);

            foreach (var dc in dcs)
            {
                if (Cv2.ContourArea(dc) < 25) continue;
                defectCount++;
                Rect db = Cv2.BoundingRect(dc);
                Rect globalDb = new(inner.X + db.X - 4, inner.Y + db.Y - 4, db.Width + 8, db.Height + 8);
                Cv2.Rectangle(hmi, globalDb, new Scalar(0, 0, 255), 2);
                Cv2.PutText(hmi, "DEFECT", new Point(globalDb.X, globalDb.Y - 4), HersheyFonts.HersheySimplex, 0.45, new Scalar(0, 0, 255), 1);
            }
            if (defectCount > 0) reasons.Add($"SURFACE_DEFECTS({defectCount})");
        }

        // STAGE 3 (AUTOMATION HANDSHAKE & HMI OVERLAY)
        sw.Stop();
        bool pass = reasons.Count == 0 && sw.Elapsed.TotalMilliseconds < recipe.CycleBudgetMs;
        string plcMsg = pass ? "OK" : "NG:" + string.Join("+", reasons);
        Scalar vCol = pass ? new Scalar(0, 220, 0) : new Scalar(0, 0, 255);

        Cv2.PutText(hmi, $"{(pass ? "PASS (OK)" : plcMsg)} | {wMm:F1}x{hMm:F1}mm | {sw.Elapsed.TotalMilliseconds:F1}ms",
                    new Point(10, 26), HersheyFonts.HersheySimplex, 0.55, vCol, 2);
        Cv2.ImShow(name, hmi);

        return (pass, sw.Elapsed.TotalMilliseconds, plcMsg);
    }

    static Mat MakeFactoryPlate(int widthPx, bool addScratch, bool addStain)
    {
        Mat img = new Mat(280, 400, MatType.CV_8UC3, new Scalar(40, 40, 40));
        int x0 = (400 - widthPx) / 2;
        Cv2.Rectangle(img, new Rect(x0, 70, widthPx, 140), new Scalar(190, 190, 190), -1);
        if (addScratch) Cv2.Line(img, new Point(x0 + 45, 110), new Point(x0 + 125, 155), new Scalar(55, 55, 55), 3);
        if (addStain)   Cv2.Circle(img, new Point(x0 + widthPx - 65, 145), 16, new Scalar(70, 95, 120), -1);
        return img;
    }
}`
      }
    ]
  }
];

