// ============================================================================
// MVClass — Complete 6-Module Curriculum Data (Exact 6-Part Chunk Structure)
// 1. What It Is | 2. Why It Matters | 3. How It Works |
// 4. Code Breakdown | 5. Common Mistakes | 6. Try It (with Expected Output)
// ============================================================================
window.MODULES = [
  // ==========================================================================
  // MODULE 1: HOW COMPUTERS "SEE" IMAGES (THE PIXEL GRID)
  // ==========================================================================
  {
    id: 1,
    pacing: "1.5–2 hours",
    title: "How Computers 'See' Images (The Pixel Grid)",
    bridge: "You already know how to read an Excel spreadsheet using row and column numbers. To a computer, a photo is just a giant spreadsheet where every cell holds a brightness number from 0 (black) to 255 (white).",
    objectives: [
      "Load an image from disk into a Mat and guard against missing files with img.Empty().",
      "Create a synthetic BGR image and read exact (B, G, R) values using img.At<Vec3b>(y, x).",
      "Modify brightness safely with saturating arithmetic (Cv2.Add) instead of 8-bit byte overflow."
    ],
    checkpoints: [
      "I can explain the difference between new Point(x, y) and img.At<Vec3b>(y, x).",
      "I can predict the colour of any Scalar(B, G, R) before running my code."
    ],
    chunks: [
      {
        tab: "1.1 Mat & Empty()",
        title: "Chunk 1.1 — Loading Images & the Empty() Safety Guard",
        whatItIs: "A <code>Mat</code> (short for Matrix) is OpenCV's container for an image—think of it like a giant Excel spreadsheet where <code>Rows</code> is the image height and <code>Cols</code> is the image width. <code>img.Empty()</code> is a safety check that asks: 'Did this spreadsheet actually load any cells, or is it 0×0 blank?'",
        whyItMatters: "On a real factory line, a camera cable can come loose or a file path can be misspelled. <code>Cv2.ImRead</code> does NOT throw a C# exception on a bad path—it silently returns an empty 0×0 Mat. Without checking <code>img.Empty()</code>, your station could crash mid-shift or skip inspection and pass a defective part!",
        howItWorks: [
          "Store the image file path in a C# string (using <code>@\"...\"</code> so Windows backslashes don't need doubling).",
          "Call <code>Cv2.ImRead(path, ImreadModes.Color)</code> to decode the PNG/JPG file into a <code>Mat</code> in RAM.",
          "Immediately test <code>if (img.Empty())</code>. If true, print an error and return safely so no inspection code runs on blank memory.",
          "Read <code>img.Cols</code> (width) and <code>img.Rows</code> (height) to confirm the camera resolution, then display it with <code>Cv2.ImShow</code>."
        ],
        codeBreakdown: {
          snippet: `Mat img = Cv2.ImRead(@"Learning\\crop_1.png", ImreadModes.Color);
if (img.Empty()) { Console.WriteLine("Failed!"); return; }
Console.WriteLine($"Width={img.Cols}, Height={img.Rows}");`,
          lines: [
            { code: `Cv2.ImRead(path, ImreadModes.Color)`, explain: "`path` is the file location; `ImreadModes.Color` forces a 3-channel BGR colour image." },
            { code: `if (img.Empty())`, explain: "Returns `true` if the file was missing, corrupt, or unreadable. Always check this immediately!" },
            { code: `img.Cols / img.Rows`, explain: "`Cols` = width in pixels (left-to-right); `Rows` = height in pixels (top-to-bottom)." }
          ]
        },
        commonMistakes: [
          "Skipping <code>if (img.Empty())</code> and getting confusing native OpenCV crashes 20 lines later when trying to resize or threshold an empty Mat.",
          "Forgetting <code>Cv2.WaitKey(0)</code> after <code>Cv2.ImShow</code> — without WaitKey, the Windows image window flashes and closes in 1 millisecond."
        ],
        tryIt: {
          task: "Click '▶ Run C# Now' to load Learning\\crop_1.png. Then change 'crop_1.png' to 'does_not_exist.png' and run again to trigger your safety guard.",
          expected: "Valid path: 'Loaded! Width = 1024, Height = 1024' and 'Total pixels = 1048576' (plus your photo appears!). Wrong path: 'SAFE STOP: Failed to load image. Check the path!'"
        },
        q: "Why must a factory inspection program check if (img.Empty()) before running any measurements?",
        a: "Because Cv2.ImRead fails silently and returns a 0×0 Mat. Without Empty(), a missing frame crashes later or skips inspection and passes a bad part!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        string path = @"Learning\\crop_1.png";
        Mat img = Cv2.ImRead(path, ImreadModes.Color);

        // Safety guard: wrong path = empty Mat, not an exception!
        if (img.Empty())
        {
            Console.WriteLine("SAFE STOP: Failed to load image. Check the path!");
            return;
        }

        Console.WriteLine($"Loaded! Width = {img.Cols}, Height = {img.Rows}");
        Console.WriteLine($"Total pixels = {img.Cols * img.Rows}");

        Cv2.ImShow("Chunk 1.1 - Loaded Image", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "1.2 BGR & (y, x)",
        title: "Chunk 1.2 — BGR Colour Order & Reading Pixels (y, x)",
        whatItIs: "Every colour pixel in OpenCV is a tiny package of 3 numbers from 0 to 255—like three dimmer switches for <strong>Blue, Green, and Red</strong> light. OpenCV stores them in reverse alphabetical order: <strong>BGR</strong> (not RGB!).",
        whyItMatters: "When drawing red 'NG' failure boxes or reading pixel colours on a sensor, mixing up RGB with BGR turns red alarms blue! Worse, swapping <code>(y, x)</code> in <code>img.At&lt;Vec3b&gt;(y, x)</code> reads the completely wrong spot on the metal part.",
        howItWorks: [
          "Create a blank canvas with <code>new Mat(rows, cols, MatType.CV_8UC3, backgroundScalar)</code>.",
          "Draw shapes using <code>new Point(x, y)</code> (column first, row second) and <code>new Scalar(B, G, R)</code> (Blue first, Red last!).",
          "Read any pixel's exact 3 bytes with <code>Vec3b p = img.At&lt;Vec3b&gt;(y, x)</code> (Row <code>y</code> FIRST, Column <code>x</code> SECOND!).",
          "Access the 3 channels via <code>p.Item0</code> (Blue), <code>p.Item1</code> (Green), and <code>p.Item2</code> (Red)."
        ],
        codeBreakdown: {
          snippet: `Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(50, 50, 50));
Cv2.Rectangle(img, new Point(40, 100), new Point(140, 200), new Scalar(0, 0, 255), -1);
Vec3b p = img.At<Vec3b>(150, 90);`,
          lines: [
            { code: `new Mat(300, 400, MatType.CV_8UC3, ...)`, explain: "`300` = height (rows), `400` = width (cols), `CV_8UC3` = 8-bit unsigned (0–255), 3 channels." },
            { code: `new Scalar(0, 0, 255), -1`, explain: "Colour is `(B=0, G=0, R=255)` = pure Red. Thickness `-1` means solid filled shape." },
            { code: `img.At<Vec3b>(150, 90)`, explain: "Reads pixel at `row y=150, col x=90`. `Vec3b` = Vector of 3 bytes (`Item0=B, Item1=G, Item2=R`)." }
          ]
        },
        commonMistakes: [
          "Writing <code>new Scalar(255, 0, 0)</code> expecting Red — in OpenCV that draws pure Blue!",
          "Calling <code>img.At&lt;Vec3b&gt;(x, y)</code> instead of <code>(y, x)</code> — at <code>(x=90, y=150)</code>, passing <code>(90, 150)</code> reads row 90, col 150 (empty grey background!) instead of the red square."
        ],
        tryIt: {
          task: "Run the code below. Then change the red square's colour to new Scalar(255, 0, 0) and run again.",
          expected: "Original: 'Red Square : B=0 G=0 R=255'. After changing to Scalar(255, 0, 0): the square turns bright Blue and prints 'B=255 G=0 R=0'."
        },
        q: "What colour does new Scalar(255, 0, 0) draw in OpenCV, and what happens if you pass (x, y) into At<Vec3b>?",
        a: "Scalar(255, 0, 0) is pure BLUE (B=255). Passing (x, y) swaps row and column, reading the wrong spot on the image (or crashing if x >= img.Rows)!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(50, 50, 50));
        Cv2.Rectangle(img, new Point(40, 100), new Point(140, 200), new Scalar(0, 0, 255), -1); // Red
        Cv2.Circle(img,    new Point(250, 150), 50,                 new Scalar(0, 200, 0), -1); // Green

        Vec3b redPx   = img.At<Vec3b>(150, 90);  // row y=150, col x=90
        Vec3b greenPx = img.At<Vec3b>(150, 250); // row y=150, col x=250

        Console.WriteLine($"Red Square  : B={redPx.Item0} G={redPx.Item1} R={redPx.Item2}");
        Console.WriteLine($"Green Circle: B={greenPx.Item0} G={greenPx.Item1} R={greenPx.Item2}");

        Cv2.ImShow("Chunk 1.2 - BGR Shapes", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "1.3 Safe Brightness",
        title: "Chunk 1.3 — Safe Brightness vs. 8-Bit Byte Overflow",
        whatItIs: "An 8-bit pixel is like a car odometer that only goes from <code>0</code> to <code>255</code>. If you add 100 to 200 using plain C# byte math, the odometer rolls past 255 and wraps back around to <code>44</code> (dark!). OpenCV uses <strong>saturation (clamping)</strong>: anything above 255 stops at 255.",
        whyItMatters: "If you brighten a factory image with raw C# byte loops instead of OpenCV's clamped functions, shiny metal highlights suddenly wrap around to dark black patches—creating fake holes or defects!",
        howItWorks: [
          "Test raw C# byte math: <code>unchecked((byte)(200 + 100))</code> gives <code>300 - 256 = 44</code> (overflow bug).",
          "Use <code>Cv2.Add(src, new Scalar(100, 100, 100), dst)</code> to add +100 to every channel safely.",
          "Any channel that exceeds 255 is clamped to <code>255</code> (saturated white).",
          "Notice that clamping R=255 while B and G rise from 0 to 100 washes pure red out into pastel pink—showing why over-exposing a camera destroys colour & detail!"
        ],
        codeBreakdown: {
          snippet: `byte wrapped = unchecked((byte)(200 + 100)); // 44 (BUG!)
Mat bright = new Mat();
Cv2.Add(img, new Scalar(100, 100, 100), bright);`,
          lines: [
            { code: `unchecked((byte)(200 + 100))`, explain: "Demonstrates standard 8-bit modulo-256 wrap-around: 300 wraps to 44." },
            { code: `Cv2.Add(img, scalar, bright)`, explain: "Adds `scalar` (B, G, R) to every pixel in `img`, saturating at 0 and 255, and stores result in `bright`." }
          ]
        },
        commonMistakes: [
          "Writing manual pixel loops in C# with <code>byte</code> math without clamping via <code>Math.Clamp(val, 0, 255)</code>.",
          "Trying to fix an over-exposed camera (pixels already clipped at 255) in software — once clipped at 255, surface texture is lost forever; always reduce camera exposure first."
        ],
        tryIt: {
          task: "Run the code below. Then change Scalar(100, 100, 100) to Scalar(200, 200, 200) and observe what happens to the dark grey background (60) and red square.",
          expected: "With +100: 'OpenCV Clamped Red + 100 => B=100 G=100 R=255'. With +200: background hits 255 (pure white) and red becomes B=200 G=200 R=255 (nearly invisible!)."
        },
        q: "If a pixel is (B=0, G=0, R=255) and you add Scalar(100, 100, 100), why does the red square turn pastel pink?",
        a: "Red is already at the ceiling (255) and clamps at 255, while Blue and Green jump from 0 to 100—adding white/pink washout to the red!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        byte a = 200;
        byte wrapped = unchecked((byte)(a + 100));
        Console.WriteLine($"Plain C# byte 200 + 100 = {wrapped} (OVERFLOW BUG!)");

        Mat img = new Mat(240, 320, MatType.CV_8UC3, new Scalar(60, 60, 60));
        Cv2.Rectangle(img, new Point(40, 60), new Point(140, 180), new Scalar(0, 0, 255), -1);

        Mat bright = new Mat();
        Cv2.Add(img, new Scalar(100, 100, 100), bright);
        Vec3b p = bright.At<Vec3b>(120, 90);
        Console.WriteLine($"OpenCV Clamped Red + 100 => B={p.Item0} G={p.Item1} R={p.Item2} (Clamped safely at 255!)");

        Cv2.ImShow("Original", img);
        Cv2.ImShow("Bright +100 (Clamped)", bright);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Module 1 Challenge",
        isChallenge: true,
        title: "Module 1 Challenge — Traffic Light Pixel Verifier",
        whatItIs: "Your first complete C# pixel inspection mini-project: a digital quality checker that verifies whether the Red, Yellow, and Green bulbs on a traffic light display are lit with the exact right BGR values.",
        whyItMatters: "LED status boards, car dashboard clusters, and indicator panels on factory machines are tested by cameras reading exact BGR values at each bulb's known `(x, y)` coordinate.",
        howItWorks: [
          "Create a 300×150 dark grey housing (`Scalar(30, 30, 30)`).",
          "Draw 3 filled circles vertically: Top Red `(0, 0, 255)`, Middle Yellow `(0, 255, 255)`, Bottom Green `(0, 220, 0)`.",
          "Write a reusable `VerifyLight(img, x, y, name, expB, expG, expR)` helper that reads `img.At<Vec3b>(y, x)` and compares all 3 channels.",
          "Print `OK` or `NG!` for each bulb and display the traffic light image."
        ],
        codeBreakdown: {
          snippet: `Cv2.Circle(img, new Point(75, 150), 32, new Scalar(0, 255, 255), -1);
VerifyLight(img, 75, 150, "YELLOW", 0, 255, 255);`,
          lines: [
            { code: `new Point(75, 150), 32`, explain: "Circle center at `(x=75, y=150)` with radius `32` pixels." },
            { code: `new Scalar(0, 255, 255)`, explain: "Yellow = Blue 0 + Green 255 + Red 255 in OpenCV's BGR order." },
            { code: `VerifyLight(...)`, explain: "Encapsulates the `At<Vec3b>(y, x)` check so you don't repeat code for each bulb." }
          ]
        },
        commonMistakes: [
          "Passing `new Scalar(255, 255, 0)` for Yellow — in BGR, Blue+Green produces Cyan, not Yellow!",
          "Swapping `x` and `y` inside `VerifyLight`: `img.At<Vec3b>(x, y)` instead of `img.At<Vec3b>(y, x)`."
        ],
        tryIt: {
          task: "Run the challenge so all 3 bulbs pass. Then break the Yellow bulb by changing Scalar(0, 255, 255) to Scalar(0, 255, 0) and re-run to watch your verifier catch 'YELLOW NG!'",
          expected: "All good: 'RED OK', 'YELLOW OK', 'GREEN OK'. With broken bulb: 'YELLOW at (75,150): B=0 G=255 R=0 => YELLOW NG!'"
        },
        q: "Why does Yellow require both Green=255 and Red=255 in BGR — Scalar(0, 255, 255)?",
        a: "Digital screens use additive light mixing (Red + Green light = Yellow). Since OpenCV orders channels (B, G, R), Yellow is (0, 255, 255).",
        code: `using System;
using OpenCvSharp;

// MODULE 1 CHALLENGE: Traffic Light Pixel Verifier
class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 150, MatType.CV_8UC3, new Scalar(30, 30, 30));
        Cv2.Circle(img, new Point(75,  60), 32, new Scalar(0, 0, 255), -1);   // Top: Red
        Cv2.Circle(img, new Point(75, 150), 32, new Scalar(0, 255, 255), -1); // Mid: Yellow (G+R)
        Cv2.Circle(img, new Point(75, 240), 32, new Scalar(0, 220, 0), -1);   // Bot: Green

        VerifyLight(img, 75,  60, "RED",    0,   0, 255);
        VerifyLight(img, 75, 150, "YELLOW", 0, 255, 255);
        VerifyLight(img, 75, 240, "GREEN",  0, 220,   0);

        Cv2.ImShow("Module 1 Challenge - Traffic Light", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void VerifyLight(Mat img, int x, int y, string name, byte expB, byte expG, byte expR)
    {
        Vec3b p = img.At<Vec3b>(y, x); // row y FIRST, col x SECOND!
        bool ok = (p.Item0 == expB && p.Item1 == expG && p.Item2 == expR);
        Console.WriteLine($"{name,-6} at ({x},{y}): B={p.Item0,3} G={p.Item1,3} R={p.Item2,3} => {(ok ? name + " OK" : name + " NG!")}");
    }
}`
      }
    ]
  },

  // ==========================================================================
  // MODULE 2: FOCUSING WHERE IT MATTERS (GRAYSCALE, CHANNELS, ROI & HSV)
  // ==========================================================================
  {
    id: 2,
    pacing: "2–2.5 hours",
    title: "Focusing Where It Matters (Grayscale, Channels, ROI & HSV)",
    bridge: "In Module 1, you read single pixels one by one. Real conveyor images have millions of pixels and messy backgrounds—so now you will ignore clutter with ROIs, simplify colour into 1 channel, and detect colours reliably under shadows using HSV.",
    objectives: [
      "Convert BGR to grayscale and select the single Cv2.Split channel with the best part contrast.",
      "Crop a zero-copy Region of Interest (Rect) and build an OK/NG presence check with Cv2.Mean.",
      "Segment a coloured object under shadows using BGR2HSV, Cv2.InRange, and Cv2.CountNonZero."
    ],
    checkpoints: [
      "I can create an ROI without accidentally mutating the pixels I am measuring.",
      "I can explain why HSV survives factory shadows better than BGR."
    ],
    chunks: [
      {
        tab: "2.1 Gray & Split",
        title: "Chunk 2.1 — Grayscale & Channel Splitting (Cv2.Split)",
        whatItIs: "<strong>Grayscale</strong> merges 3 colour numbers into 1 brightness number (like printing a colour photo on a black-and-white printer). <strong>Channel Splitting</strong> separates the photo into 3 separate black-and-white sheets: one showing only Blue, one only Green, and one only Red.",
        whyItMatters: "90% of machine vision algorithms run on 1-channel images because they are 3× smaller and faster. Even better: a red part on a grey belt looks dim in standard grayscale (76 vs 50), but jumps to blinding white (255 vs 50) in the Red channel—free contrast!",
        howItWorks: [
          "Convert 3-channel BGR to 1-channel gray using <code>Cv2.CvtColor(img, gray, ColorConversionCodes.BGR2GRAY)</code> (OpenCV computes <code>0.114·B + 0.587·G + 0.299·R</code>).",
          "Split the BGR image into 3 single-channel Mats with <code>Mat[] ch = Cv2.Split(img)</code> (<code>ch[0]</code>=B, <code>ch[1]</code>=G, <code>ch[2]</code>=R).",
          "Read 1-channel pixel values using <code>At&lt;byte&gt;(y, x)</code> (1 byte per pixel, not <code>Vec3b</code>!).",
          "Compare the contrast of the red square in `gray` vs `ch[2]`."
        ],
        codeBreakdown: {
          snippet: `Cv2.CvtColor(img, gray, ColorConversionCodes.BGR2GRAY);
Mat[] ch = Cv2.Split(img);
byte redVal = ch[2].At<byte>(150, 90);`,
          lines: [
            { code: `Cv2.CvtColor(img, gray, BGR2GRAY)`, explain: "Converts 3-channel `img` into 1-channel `gray` using human-eye brightness weights." },
            { code: `Mat[] ch = Cv2.Split(img)`, explain: "Returns an array of 3 grayscale Mats: `ch[0]`=Blue, `ch[1]`=Green, `ch[2]`=Red." },
            { code: `ch[2].At<byte>(150, 90)`, explain: "Single-channel Mats hold 1 `byte` per pixel, so use `At<byte>(row, col)`." }
          ]
        },
        commonMistakes: [
          "Calling <code>gray.At&lt;Vec3b&gt;(y, x)</code> on a 1-channel grayscale Mat — this reads garbage memory across 3 neighbouring pixels! Always use <code>At&lt;byte&gt;</code>.",
          "Assuming standard grayscale is always best — always inspect individual B, G, R channels when inspecting coloured parts."
        ],
        tryIt: {
          task: "Run the code below. Then add a line printing ch[1].At<byte>(150, 250) (Green channel at the green circle) and display ch[1] with Cv2.ImShow.",
          expected: "Red part in Grayscale = 76, Red part in Red ch[2] = 255! Green circle in Green ch[1] = 200 (while the red square drops to 0!)."
        },
        q: "Why do you use At<byte>(y, x) instead of At<Vec3b>(y, x) on a grayscale or split-channel image?",
        a: "Because a grayscale or single split channel has only 1 channel (1 byte per pixel), whereas Vec3b is for 3-channel BGR images.",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(50, 50, 50));
        Cv2.Rectangle(img, new Point(40, 100), new Point(140, 200), new Scalar(0, 0, 255), -1);
        Cv2.Circle(img,    new Point(250, 150), 50,                 new Scalar(0, 200, 0), -1);

        Mat gray = new Mat();
        Cv2.CvtColor(img, gray, ColorConversionCodes.BGR2GRAY);
        Mat[] ch = Cv2.Split(img); // ch[0]=B, ch[1]=G, ch[2]=R

        Console.WriteLine($"Red part in Grayscale : {gray.At<byte>(150, 90)} (hard to separate from 50)");
        Console.WriteLine($"Red part in Red ch[2] : {ch[2].At<byte>(150, 90)} (HUGE contrast: 255 vs 50!)");

        Cv2.ImShow("Grayscale", gray);
        Cv2.ImShow("Red Channel ch[2]", ch[2]);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "2.2 ROI & Mean",
        title: "Chunk 2.2 — Region of Interest (ROI) & Average Colour",
        whatItIs: "An <strong>ROI (Region of Interest)</strong> is like cutting a small rectangular window out of a piece of cardboard and holding it over a photo so you only see the exact spot where a part should sit. <code>Cv2.Mean(roi)</code> averages all pixel numbers inside that window.",
        whyItMatters: "Factory cameras see moving chains, fixtures, and worker hands around the part. Measuring only inside a tight ROI makes your program faster and prevents background clutter from causing false alarms.",
        howItWorks: [
          "Define the window coordinates with <code>Rect box = new Rect(x, y, width, height)</code> where <code>(x, y)</code> is the top-left corner.",
          "Create a zero-copy view into the original image: <code>Mat roi = new Mat(img, box)</code>.",
          "Compute average BGR inside the ROI using <code>Scalar mean = Cv2.Mean(roi)</code> (<code>Val0</code>=B, <code>Val1</code>=G, <code>Val2</code>=R).",
          "Apply a simple pass/fail rule (e.g., <code>mean.Val1 &gt; 100</code>) BEFORE drawing any visual boxes on the image."
        ],
        codeBreakdown: {
          snippet: `Rect box = new Rect(200, 100, 100, 100);
Mat roi = new Mat(img, box);
Scalar mean = Cv2.Mean(roi);`,
          lines: [
            { code: `new Rect(200, 100, 100, 100)`, explain: "Top-left corner `(x=200, y=100)`, size `100` px wide by `100` px tall." },
            { code: `new Mat(img, box)`, explain: "Creates a zero-copy view sharing `img`'s pixel memory (use `.Clone()` if you want an independent copy)." },
            { code: `Cv2.Mean(roi)`, explain: "Returns a `Scalar` with average `Val0` (Blue), `Val1` (Green), and `Val2` (Red) inside the ROI." }
          ]
        },
        commonMistakes: [
          "Drawing a yellow rectangle on <code>img</code> BEFORE calling <code>Cv2.Mean(roi)</code> — because `roi` shares memory with `img`, the yellow border pixels pollute your measurement!",
          "Setting `x + width > img.Cols` or `y + height > img.Rows`, which throws an out-of-bounds OpenCV exception."
        ],
        tryIt: {
          task: "Run the code to see 'PART OK'. Then change new Rect(200, 100, 100, 100) to new Rect(10, 10, 100, 100) (empty belt) and run again.",
          expected: "Over circle: 'ROI Mean => B=10.8 G=167.7 R=10.8 => PART OK'. Over empty belt: 'B=50.0 G=50.0 R=50.0 => PART MISSING (NG)'."
        },
        q: "Why should you measure Cv2.Mean(roi) before drawing a yellow diagnostic rectangle onto img?",
        a: "Because Mat roi = new Mat(img, box) shares memory with img! Drawing yellow pixels on the border changes the pixel averages inside the ROI.",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(50, 50, 50));
        Cv2.Circle(img, new Point(250, 150), 50, new Scalar(0, 200, 0), -1);

        Rect box = new Rect(200, 100, 100, 100);
        Mat roi = new Mat(img, box); // Zero-copy view
        Scalar mean = Cv2.Mean(roi); // Measure BEFORE drawing!

        bool ok = mean.Val1 > 100;
        Console.WriteLine($"ROI Mean => B={mean.Val0:F1} G={mean.Val1:F1} R={mean.Val2:F1} => {(ok ? "PART OK" : "PART MISSING (NG)")}");

        Cv2.Rectangle(img, box, ok ? new Scalar(0, 255, 0) : new Scalar(0, 0, 255), 2);
        Cv2.ImShow("ROI Inspection", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "2.3 HSV Mask",
        title: "Chunk 2.3 — Colour Detection in HSV (Cv2.InRange)",
        whatItIs: "Think of paint: <strong>Hue (H)</strong> is the colour swatch you chose (red, green, blue); <strong>Saturation (S)</strong> is how vivid vs. washed-out it is; <strong>Value (V)</strong> is how bright the room light is. HSV separates colour from lighting!",
        whyItMatters: "When a cloud passes a factory skylight or an LED dims, a BGR colour check breaks because B, G, and R all drop together. In HSV, a shadow mainly drops V while H stays steady—making colour sorting reliable all day.",
        howItWorks: [
          "Convert BGR to HSV with <code>Cv2.CvtColor(img, hsv, ColorConversionCodes.BGR2HSV)</code> (OpenCV Hue is <code>0–179</code>; S and V are <code>0–255</code>).",
          "Define a lower and upper HSV range (e.g., Green: <code>H=40..85, S=80..255, V=60..255</code>).",
          "Call <code>Cv2.InRange(hsv, lower, upper, mask)</code>: every pixel inside the range turns pure white (255); everything else turns black (0).",
          "Count white pixels with <code>Cv2.CountNonZero(mask)</code> to decide <code>PART FOUND</code> vs. <code>NO PART</code>."
        ],
        codeBreakdown: {
          snippet: `Cv2.CvtColor(img, hsv, ColorConversionCodes.BGR2HSV);
Cv2.InRange(hsv, new Scalar(40, 80, 60), new Scalar(85, 255, 255), mask);
int px = Cv2.CountNonZero(mask);`,
          lines: [
            { code: `ColorConversionCodes.BGR2HSV`, explain: "Converts BGR into HSV where H is `0..179` (Green≈60, Blue≈110, Red=0..10 or 170..179)." },
            { code: `Cv2.InRange(hsv, lower, upper, mask)`, explain: "Outputs a 1-channel black/white mask: white (255) where `lower <= pixel <= upper`." },
            { code: `Cv2.CountNonZero(mask)`, explain: "Counts how many white pixels matched your target colour." }
          ]
        },
        commonMistakes: [
          "Using 0–360° for Hue — OpenCV divides Hue by 2 so it fits in 1 byte (`0–179`).",
          "Setting minimum Saturation (`S`) to `0` — dark grey/black shadows have random noisy Hue values and will falsely match your mask!"
        ],
        tryIt: {
          task: "Run the code to detect the Green circle (H: 40..85). Then change the range to Scalar(100, 80, 60) .. Scalar(130, 255, 255) to isolate the Blue square instead!",
          expected: "Green range: 'Matched pixels: 7845 => PART FOUND' (circle is white in mask). Blue range: 'Matched pixels: 10201 => PART FOUND' (square is white in mask)."
        },
        q: "What goes wrong if you set minimum Saturation (S) to 0 in Cv2.InRange?",
        a: "Grey/black background pixels have almost zero colour but random noisy Hue numbers—so setting S_min=0 causes background shadows to falsely match your colour mask!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(50, 50, 50));
        Cv2.Circle(img,    new Point(130, 150), 50,                  new Scalar(0, 200, 0), -1);   // Green
        Cv2.Rectangle(img, new Point(240, 100), new Point(340, 200), new Scalar(255, 120, 0), -1); // Blue

        Mat hsv = new Mat(), mask = new Mat();
        Cv2.CvtColor(img, hsv, ColorConversionCodes.BGR2HSV);
        Cv2.InRange(hsv, new Scalar(40, 80, 60), new Scalar(85, 255, 255), mask);

        int px = Cv2.CountNonZero(mask);
        Console.WriteLine($"Matched pixels: {px} => {(px > 1000 ? "PART FOUND" : "NO PART")}");

        Cv2.ImShow("Original", img);
        Cv2.ImShow("HSV Mask", mask);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Module 2 Challenge",
        isChallenge: true,
        title: "Module 2 Challenge — Bottle Cap Colour Sorter",
        whatItIs: "A 3-slot conveyor sorting station that combines ROIs (Chunk 2.2) + HSV Masks (Chunk 2.3) + Red Hue wrap-around (`BitwiseOr`) to identify whether each bottle slot has a Red Cap, Green Cap, Blue Cap, or is Empty.",
        whyItMatters: "Beverage and pharmaceutical bottling lines verify that the right colour cap was applied to every bottle before sealing—and automatically eject mismatched or uncapped bottles.",
        howItWorks: [
          "Define 3 slot ROIs (`slots[0]`, `slots[1]`, `slots[2]`) along the conveyor.",
          "For each slot ROI, convert to HSV and build 3 colour masks: Red (`0..10` OR `170..179` via `Cv2.BitwiseOr`), Green (`40..85`), and Blue (`100..130`).",
          "Count white pixels in each mask; if `> 1000`, return that cap's colour label; otherwise return `EMPTY`.",
          "Draw each ROI box and label on a display clone so operators see the live sorting result."
        ],
        codeBreakdown: {
          snippet: `Cv2.InRange(hsv, new Scalar(0, 80, 60), new Scalar(10, 255, 255), r1);
Cv2.InRange(hsv, new Scalar(170, 80, 60), new Scalar(179, 255, 255), r2);
Cv2.BitwiseOr(r1, r2, rMask);`,
          lines: [
            { code: `r1` + " and " + `r2`, explain: "Red wraps around the 0/179 seam of the Hue wheel, so we capture both ends." },
            { code: `Cv2.BitwiseOr(r1, r2, rMask)`, explain: "Combines both red masks: a pixel is white in `rMask` if it is white in `r1` OR `r2`." }
          ]
        },
        commonMistakes: [
          "Testing only `H: 0..10` for Red and missing slightly magenta-tinted red caps sitting at `H: 172..179`.",
          "Drawing the yellow ROI boxes directly on `belt` inside the loop instead of `belt.Clone()`."
        ],
        tryIt: {
          task: "Run the Bottle Cap Sorter below. Then comment out the Slot 2 Green Cap line (// Cv2.Circle...) and re-run to verify Slot 2 reports 'EMPTY'!",
          expected: "All 3 caps: 'Slot 1: RED CAP', 'Slot 2: GREEN CAP', 'Slot 3: BLUE CAP'. With Slot 2 commented out: 'Slot 2: EMPTY'."
        },
        q: "Why do we need TWO InRange calls joined with BitwiseOr to detect the Red Cap?",
        a: "Because Red sits at the wrap-around seam of the 0–179 Hue wheel (H = 0..10 AND H = 170..179).",
        code: `using System;
using OpenCvSharp;

// MODULE 2 CHALLENGE: 3-Slot Bottle Cap Colour Sorter (ROI + HSV)
class Program
{
    static void Main()
    {
        Mat belt = new Mat(240, 420, MatType.CV_8UC3, new Scalar(45, 45, 45));
        Cv2.Circle(belt, new Point(75,  120), 38, new Scalar(0, 0, 240), -1);   // Slot 1: Red Cap
        Cv2.Circle(belt, new Point(210, 120), 38, new Scalar(0, 200, 0), -1);   // Slot 2: Green Cap
        Cv2.Circle(belt, new Point(345, 120), 38, new Scalar(240, 120, 0), -1); // Slot 3: Blue Cap

        Rect[] slots = { new Rect(25, 70, 100, 100), new Rect(160, 70, 100, 100), new Rect(295, 70, 100, 100) };
        Mat display = belt.Clone();

        for (int i = 0; i < slots.Length; i++)
        {
            string label = ClassifyCap(new Mat(belt, slots[i]));
            Console.WriteLine($"Slot {i + 1}: {label}");
            Cv2.Rectangle(display, slots[i], new Scalar(0, 255, 255), 2);
            Cv2.PutText(display, label, new Point(slots[i].X, slots[i].Y - 8),
                        HersheyFonts.HersheySimplex, 0.55, Scalar.White, 2);
        }

        Cv2.ImShow("Module 2 Challenge - Cap Sorter", display);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static string ClassifyCap(Mat roi)
    {
        Mat hsv = new Mat();
        Cv2.CvtColor(roi, hsv, ColorConversionCodes.BGR2HSV);

        Mat r1 = new Mat(), r2 = new Mat(), rMask = new Mat(), gMask = new Mat(), bMask = new Mat();
        Cv2.InRange(hsv, new Scalar(0, 80, 60),   new Scalar(10, 255, 255),  r1);
        Cv2.InRange(hsv, new Scalar(170, 80, 60), new Scalar(179, 255, 255), r2);
        Cv2.BitwiseOr(r1, r2, rMask);
        Cv2.InRange(hsv, new Scalar(40, 80, 60),  new Scalar(85, 255, 255),  gMask);
        Cv2.InRange(hsv, new Scalar(100, 80, 60), new Scalar(130, 255, 255), bMask);

        if (Cv2.CountNonZero(rMask) > 1000) return "RED CAP";
        if (Cv2.CountNonZero(gMask) > 1000) return "GREEN CAP";
        if (Cv2.CountNonZero(bMask) > 1000) return "BLUE CAP";
        return "EMPTY";
    }
}`
      }
    ]
  },

  // ==========================================================================
  // MODULE 3: CLEANING REAL-WORLD CAMERA NOISE
  // ==========================================================================
  {
    id: 3,
    pacing: "2–2.5 hours",
    title: "Cleaning Real-World Camera Noise",
    bridge: "Modules 1–2 used crisp, computer-drawn images. Real industrial cameras suffer from heat grain and dust specks—so before measuring a real part, you must diagnose the noise type and pick the exact filter that cleans it without ruining edges.",
    objectives: [
      "Diagnose Gaussian grain vs. Salt-and-Pepper spikes using Cv2.MeanStdDev and extreme pixel counts in a flat ROI.",
      "Calculate a 3×3 Mean filter vs. 3×3 Median filter by hand on a 5×5 matrix.",
      "Choose between GaussianBlur, MedianBlur, and BilateralFilter using noise-left and edge-sharpness scores."
    ],
    checkpoints: [
      "I know why MedianBlur is the first choice for Salt & Pepper noise.",
      "I can justify a filter choice using two numbers: noise left (std) and edge sharpness."
    ],
    chunks: [
      {
        tab: "3.1 Measure Noise",
        title: "Chunk 3.1 — Measuring Noise (Gaussian vs. Salt & Pepper)",
        whatItIs: "<strong>Noise</strong> is random error between what the camera should see and what it records. <strong>Gaussian noise</strong> is like fine film grain (every pixel wobbles slightly). <strong>Salt & Pepper noise</strong> is like scattered white and black dust dots (a few pixels jump straight to 255 or 0).",
        whyItMatters: "Before you pick a filter, you must know *which* noise you have. Surprisingly, Gaussian (σ=20) and 2% Salt & Pepper BOTH produce <code>std ≈ 20</code>! Measuring extreme pixel counts tells them apart instantly.",
        howItWorks: [
          "Pick a flat background ROI (`Rect(20, 20, 60, 60)`) that contains NO part edges.",
          "Measure standard deviation (`std`) using <code>Cv2.MeanStdDev(roi, out mean, out std)</code> — 0 means perfectly clean; higher means noisier.",
          "Count extreme bright pixels (`>= 250`) and extreme dark pixels (`<= 5`) using `Cv2.InRange` + `Cv2.CountNonZero`.",
          "Many extremes (`~36` each) = Salt & Pepper; near-zero extremes = Gaussian grain!"
        ],
        codeBreakdown: {
          snippet: `Cv2.MeanStdDev(roi, out _, out Scalar std);
Cv2.InRange(roi, new Scalar(250), new Scalar(255), hi);
int whiteSpikes = Cv2.CountNonZero(hi);`,
          lines: [
            { code: `Cv2.MeanStdDev(roi, out _, out Scalar std)`, explain: "Computes mean (ignored with `_`) and standard deviation `std.Val0` inside the flat ROI." },
            { code: `Cv2.InRange(roi, Scalar(250), Scalar(255), hi)`, explain: "Flags any 'salt' pixels near pure white (250–255)." }
          ]
        },
        commonMistakes: [
          "Placing the noise ROI across a part edge — the 60→180 jump creates a huge `std` even on a 100% noise-free image!",
          "Adding negative Gaussian noise directly to a `CV_8U` image instead of converting to `CV_32F` float first."
        ],
        tryIt: {
          task: "Run the code below and compare the 'std' vs. '>=250' count between Gaussian and Salt & Pepper.",
          expected: "Both show std ≈ 19–20, but Gaussian has '0' pixels >= 250 while Salt & Pepper has '~36' pixels >= 250 and '~36' pixels <= 5!"
        },
        q: "Why will measuring std on an ROI that crosses a part edge give a misleading noise reading?",
        a: "Because a part edge jumps from 60 to 180—creating a huge standard deviation even when the image has zero noise!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat clean = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(clean, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);

        Mat gauss = AddGaussian(clean, 20);
        Mat sp    = AddSaltPepper(clean, 0.02);
        Rect flat = new Rect(20, 20, 60, 60); // Empty flat background ONLY

        Diagnose("Gaussian (s=20)", gauss, flat);
        Diagnose("Salt&Pepper 2%",  sp,    flat);

        Cv2.ImShow("Gaussian Grain", gauss);
        Cv2.ImShow("Salt & Pepper", sp);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void Diagnose(string name, Mat img, Rect flat)
    {
        Mat roi = new Mat(img, flat);
        Cv2.MeanStdDev(roi, out _, out Scalar std);
        Mat hi = new Mat(), lo = new Mat();
        Cv2.InRange(roi, new Scalar(250), new Scalar(255), hi);
        Cv2.InRange(roi, new Scalar(0),   new Scalar(5),   lo);
        Console.WriteLine($"{name,-16} | std={std.Val0,5:F1} | >=250: {Cv2.CountNonZero(hi),3} | <=5: {Cv2.CountNonZero(lo),3}");
    }

    static Mat AddGaussian(Mat s, double sig) { Mat f=new(), n=new(s.Size(),MatType.CV_32F), d=new(); s.ConvertTo(f,MatType.CV_32F); Cv2.Randn(n,new Scalar(0),new Scalar(sig)); Cv2.Add(f,n,f); f.ConvertTo(d,MatType.CV_8U); return d; }
    static Mat AddSaltPepper(Mat s, double amt) { Mat d=s.Clone(), r=new(s.Size(),MatType.CV_32F), hi=new(), lo=new(); Cv2.Randu(r,new Scalar(0),new Scalar(1)); Cv2.InRange(r,new Scalar(1-amt/2),new Scalar(1),hi); Cv2.InRange(r,new Scalar(0),new Scalar(amt/2),lo); d.SetTo(new Scalar(255),hi); d.SetTo(new Scalar(0),lo); return d; }
}`
      },
      {
        tab: "3.2 5×5 Convolution",
        title: "Chunk 3.2 — Kernels & Convolution by Hand (5×5 Grid)",
        whatItIs: "A <strong>kernel</strong> is like a tiny 3×3 magnifying glass that slides over every pixel one by one. A <strong>Mean filter</strong> averages all 9 numbers under the glass; a <strong>Median filter</strong> sorts the 9 numbers and picks the middle (5th) one—like taking a majority vote!",
        whyItMatters: "Almost every OpenCV filter (blur, sharpen, Sobel, Laplacian) uses this exact sliding-window math. Understanding it on a tiny 5×5 grid removes all guesswork when tuning filter sizes.",
        howItWorks: [
          "Build a 5×5 test grid with a sharp edge (`10` on the left, `200` on the right) plus ONE noise spike (`255`) at row 2, col 1.",
          "Mean 3×3 at the spike adds eight `10`s + one `255` = `335`, divided by 9 = `37` (the spike shrinks, but smears into all 8 neighbours!).",
          "Median 3×3 sorts `[10, 10, 10, 10, 10, 10, 10, 10, 255]` and picks the 5th number = `10` (spike completely gone, edge stays sharp!)."
        ],
        codeBreakdown: {
          snippet: `Cv2.Blur(src, mean, new Size(3, 3));
Cv2.MedianBlur(src, med, 3);`,
          lines: [
            { code: `Cv2.Blur(src, mean, new Size(3, 3))`, explain: "3×3 Box/Mean filter: replaces each pixel with the average of its 9 neighbours." },
            { code: `Cv2.MedianBlur(src, med, 3)`, explain: "3×3 Median filter: `k` must always be an odd number >= 3 (`3, 5, 7...`)." }
          ]
        },
        commonMistakes: [
          "Passing an even number like <code>Cv2.MedianBlur(src, med, 4)</code> — OpenCV throws an error because an even grid has no center pixel!",
          "Creating a custom `Filter2D` kernel as `CV_8U` instead of `CV_32F` — integer division turns `1/9` into `0` and outputs an all-black image."
        ],
        tryIt: {
          task: "Run the 5×5 grid code below. Then change the spike from 255 to 0 (pepper noise) and verify that MedianBlur still outputs 10 everywhere on the dark side!",
          expected: "Mean 3×3 shows 37, 64, 101, 137 (smeared spike & blurred edge). Median 3 outputs pure 10s on cols 0–2 and pure 200s on cols 3–4!"
        },
        q: "Why does a 3×3 Mean filter smear a 255 spike into a 37 smudge while MedianBlur erases it completely?",
        a: "Mean averages the extreme outlier into its neighbours, while Median sorts the 9 numbers and discards the extreme outlier at the end of the sorted list.",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        byte[,] data = {
            { 10, 10,  10, 200, 200 },
            { 10, 10,  10, 200, 200 },
            { 10, 255, 10, 200, 200 }, // 255 spike!
            { 10, 10,  10, 200, 200 },
            { 10, 10,  10, 200, 200 }
        };
        Mat src = new(5, 5, MatType.CV_8UC1);
        for (int y = 0; y < 5; y++) for (int x = 0; x < 5; x++) src.Set<byte>(y, x, data[y, x]);

        Mat mean = new(), med = new();
        Cv2.Blur(src, mean, new Size(3, 3));
        Cv2.MedianBlur(src, med, 3);

        Print("Mean 3x3 (Smears spike to 37 & blurs edge)", mean);
        Print("Median 3 (Erases spike & keeps 10->200 edge!)", med);
    }

    static void Print(string title, Mat m)
    {
        Console.WriteLine($"--- {title} ---");
        for (int y = 0; y < m.Rows; y++) { for (int x = 0; x < m.Cols; x++) Console.Write($"{m.At<byte>(y, x),5}"); Console.WriteLine(); }
    }
}`
      },
      {
        tab: "3.3 Filter Benchmark",
        title: "Chunk 3.3 — Gaussian vs. Median vs. Bilateral",
        whatItIs: "Think of the 3 main filters like 3 cleaning tools: <strong>GaussianBlur</strong> is a soft sponge (fast, smooths fine grain, softens edges); <strong>MedianBlur</strong> is tweezers (plucks out salt & pepper dots cleanly); <strong>BilateralFilter</strong> is a smart painter (smooths flat walls but stops at sharp edges).",
        whyItMatters: "When measuring a metal plate's width, Gaussian blur cleans noise well but smears the 120-level edge jump down to ~47—moving your edge measurement! Benchmarking noise-left vs. edge-jump lets you pick with data instead of guesses.",
        howItWorks: [
          "Run `GaussianBlur(5×5)`, `MedianBlur(5)`, and `BilateralFilter(9, 75, 75)` on the exact same noisy image.",
          "Measure **Noise Left** (`std` in the flat background ROI — lower is cleaner).",
          "Measure **Edge Jump** (average brightness difference between `x=99` background and `x=100` plate — closer to `120` is sharper!).",
          "Compare the table to see why Median achieves `Noise=0.0` AND `Edge Jump=120.0` on Salt & Pepper!"
        ],
        codeBreakdown: {
          snippet: `Cv2.GaussianBlur(noisy, g, new Size(5, 5), 0);
Cv2.MedianBlur(noisy, m, 5);
Cv2.BilateralFilter(noisy, b, 9, 75, 75);`,
          lines: [
            { code: `GaussianBlur(..., Size(5, 5), 0)`, explain: "`Size(5,5)` = odd kernel size; `sigmaX=0` tells OpenCV to calculate bell width automatically." },
            { code: `MedianBlur(noisy, m, 5)`, explain: "Sorts the 5×5 = 25 neighbours and picks the 13th middle value." },
            { code: `BilateralFilter(noisy, b, 9, 75, 75)`, explain: "`d=9` neighbourhood diameter, `sigmaColor=75` brightness similarity, `sigmaSpace=75` distance spread." }
          ]
        },
        commonMistakes: [
          "Blindly using `GaussianBlur` on Salt & Pepper noise — it smears every white speck into a grey haze.",
          "Using huge kernels (e.g., 15×15) — they erase real 3-pixel-wide surface scratches along with the noise!"
        ],
        tryIt: {
          task: "Run the benchmark below. Then change MedianBlur kernel size from 5 to 3 and compare the Noise Std and Edge Jump.",
          expected: "On 2% Salt & Pepper: Gaussian drops Edge Jump to ~45; Bilateral leaves ~7 noise; Median 5 gets Noise Std = 0.0 and Edge Jump = 120.0 / 120!"
        },
        q: "What danger happens if you use a huge 15×15 blur kernel to make an image 'extra clean'?",
        a: "Large kernels round off corners and erase real small defects (like a 3-pixel-wide scratch or crack)!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat clean = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(clean, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Mat noisy = AddSaltPepper(clean, 0.02);

        Mat g = new(), m = new(), b = new();
        Cv2.GaussianBlur(noisy, g, new Size(5, 5), 0);
        Cv2.MedianBlur(noisy, m, 5);
        Cv2.BilateralFilter(noisy, b, 9, 75, 75);

        Score("No Filter",   noisy);
        Score("Gaussian 5",  g);
        Score("Median 5",    m);
        Score("Bilateral 9", b);

        Cv2.ImShow("Noisy", noisy);
        Cv2.ImShow("Median 5 (Clean)", m);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void Score(string name, Mat img)
    {
        Cv2.MeanStdDev(new Mat(img, new Rect(20, 20, 60, 60)), out _, out Scalar std);
        double jump = 0; for (int y = 100; y <= 140; y++) jump += img.At<byte>(y, 100) - img.At<byte>(y, 99);
        Console.WriteLine($"{name,-12} | Noise Std={std.Val0,5:F1} | Edge Jump={jump / 41,5:F1} / 120");
    }

    static Mat AddSaltPepper(Mat s, double amt) { Mat d=s.Clone(), r=new(s.Size(),MatType.CV_32F), hi=new(), lo=new(); Cv2.Randu(r,new Scalar(0),new Scalar(1)); Cv2.InRange(r,new Scalar(1-amt/2),new Scalar(1),hi); Cv2.InRange(r,new Scalar(0),new Scalar(amt/2),lo); d.SetTo(new Scalar(255),hi); d.SetTo(new Scalar(0),lo); return d; }
}`
      },
      {
        tab: "🏆 Module 3 Challenge",
        isChallenge: true,
        title: "Module 3 Challenge — Auto-Noise Diagnostic & Cleaner",
        whatItIs: "A smart camera pre-processor that inspects any incoming noisy image, diagnoses whether the noise is Salt & Pepper or Gaussian grain, and automatically picks the winning filter!",
        whyItMatters: "Multi-camera factory cells often mix older cameras (hot pixels / salt & pepper) with high-gain low-light cameras (Gaussian grain). Automatic noise diagnostics keep every camera clean with zero manual guesswork.",
        howItWorks: [
          "Measure `beforeStd` and count extreme pixels (`>=250` + `<=5`) in the flat 60×60 ROI.",
          "If `extremes > 10`, classify as **Salt & Pepper** and apply `Cv2.MedianBlur(noisy, cleaned, 5)`.",
          "Otherwise, classify as **Gaussian Grain** and apply `Cv2.BilateralFilter(noisy, cleaned, 9, 75, 75)` to keep edges sharp.",
          "Re-measure `afterStd` and log the before/after improvement!"
        ],
        codeBreakdown: {
          snippet: `if (extremes > 10) Cv2.MedianBlur(noisy, cleaned, 5);
else Cv2.BilateralFilter(noisy, cleaned, 9, 75, 75);`,
          lines: [
            { code: `extremes > 10`, explain: "Decision threshold: Salt & Pepper produces ~50–70 extreme pixels in 3600 px; Gaussian produces ~0–3." },
            { code: `MedianBlur / BilateralFilter`, explain: "Routes each noise type to its mathematically optimal edge-preserving filter." }
          ]
        },
        commonMistakes: [
          "Choosing the filter based only on `beforeStd > 15` — both noise types have `std ≈ 19`, so `std` alone cannot separate them!"
        ],
        tryIt: {
          task: "Run the Auto-Noise Cleaner on both FrameA (Salt & Pepper) and FrameB (Gaussian) and inspect the console report + both cleaned OpenCV images!",
          expected: "FrameA picks MedianBlur(5) (Std: ~19.7 -> 0.0). FrameB picks BilateralFilter(9) (Std: ~18.0 -> ~3.0) with sharp plate edges!"
        },
        q: "How does the AutoCleaner tell Salt & Pepper apart from Gaussian Grain automatically?",
        a: "By counting extreme pixels (>= 250 or <= 5) inside the flat background ROI: Salt & Pepper produces dozens of extreme spikes, while Gaussian produces almost none!",
        code: `using System;
using OpenCvSharp;

// MODULE 3 CHALLENGE: Auto-Noise Diagnostic & Cleaner
class Program
{
    static void Main()
    {
        Mat clean = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(clean, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Cv2.Circle(clean, new Point(200, 150), 30, new Scalar(60), -1);

        AutoClean("FrameA_SaltPepper", AddSaltPepper(clean, 0.02));
        AutoClean("FrameB_Gaussian",   AddGaussian(clean, 18));

        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void AutoClean(string name, Mat noisy)
    {
        Rect flat = new Rect(20, 20, 60, 60);
        Mat roi = new Mat(noisy, flat), hi = new(), lo = new();
        Cv2.MeanStdDev(roi, out _, out Scalar beforeStd);
        Cv2.InRange(roi, new Scalar(250), new Scalar(255), hi);
        Cv2.InRange(roi, new Scalar(0),   new Scalar(5),   lo);
        int extremes = Cv2.CountNonZero(hi) + Cv2.CountNonZero(lo);

        Mat cleaned = new();
        string chosen;
        if (extremes > 10)
        {
            chosen = "MedianBlur(5) [Salt & Pepper detected]";
            Cv2.MedianBlur(noisy, cleaned, 5);
        }
        else
        {
            chosen = "BilateralFilter(9) [Gaussian grain detected]";
            Cv2.BilateralFilter(noisy, cleaned, 9, 75, 75);
        }

        Cv2.MeanStdDev(new Mat(cleaned, flat), out _, out Scalar afterStd);
        Console.WriteLine($"{name,-18} | Extremes={extremes,3} | {chosen,-44} | Std: {beforeStd.Val0:F1} -> {afterStd.Val0:F1}");
        Cv2.ImShow($"{name}_Cleaned", cleaned);
    }

    static Mat AddGaussian(Mat s, double sig) { Mat f=new(), n=new(s.Size(),MatType.CV_32F), d=new(); s.ConvertTo(f,MatType.CV_32F); Cv2.Randn(n,new Scalar(0),new Scalar(sig)); Cv2.Add(f,n,f); f.ConvertTo(d,MatType.CV_8U); return d; }
    static Mat AddSaltPepper(Mat s, double amt) { Mat d=s.Clone(), r=new(s.Size(),MatType.CV_32F), hi=new(), lo=new(); Cv2.Randu(r,new Scalar(0),new Scalar(1)); Cv2.InRange(r,new Scalar(1-amt/2),new Scalar(1),hi); Cv2.InRange(r,new Scalar(0),new Scalar(amt/2),lo); d.SetTo(new Scalar(255),hi); d.SetTo(new Scalar(0),lo); return d; }
}`
      }
    ]
  },

  // ==========================================================================
  // MODULE 4: MASTERING LIGHTING, HISTOGRAMS & BINARY MASKS
  // ==========================================================================
  {
    id: 4,
    pacing: "2.5–3 hours",
    title: "Mastering Lighting, Histograms & Binary Masks",
    bridge: "Now that your image is clean, you need to tell the computer exactly which pixels belong to the part (white) and which belong to the background (black), even when factory shadows cut across the belt.",
    objectives: [
      "Interpret a 256-bin histogram (Cv2.CalcHist) to spot under-exposure, clipping, or bimodal valleys.",
      "Rescue unevenly lit images using local CLAHE and Cv2.AdaptiveThreshold when global thresholding fails.",
      "Clean binary masks of outside white dust and inside black pinholes using Morphological Open & Close."
    ],
    checkpoints: [
      "I can tell from a histogram whether an image is too dark, clipped, or ready for thresholding.",
      "I know when to use Opening (remove outside dust) vs. Closing (fill inside pinholes)."
    ],
    chunks: [
      {
        tab: "4.1 Histogram & Otsu",
        title: "Chunk 4.1 — Histograms & Global / Otsu Thresholding",
        whatItIs: "A <strong>Histogram</strong> is like a class grade chart for brightness—it counts how many pixels sit at every brightness value from <code>0</code> (pure black) to <code>255</code> (pure white). <strong>Otsu's method</strong> automatically finds the empty valley between the dark-background hill and bright-part hill!",
        whyItMatters: "Guessing threshold numbers by trial-and-error wastes hours when a new product arrives. Reading the histogram shows you in 3 seconds whether your part and background separate cleanly—and Otsu picks the optimal cutoff automatically.",
        howItWorks: [
          "Compute a 256-bin histogram with <code>Cv2.CalcHist</code> using <code>new Rangef(0, 256)</code> (upper bound is exclusive so 255 is included!).",
          "Read exact bin counts via <code>hist.Get&lt;float&gt;(i)</code> to see where background (`60`) and part (`180`) sit.",
          "Call <code>Cv2.Threshold(gray, bin, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu)</code>.",
          "Every pixel above the Otsu threshold becomes pure white (`255` = part); everything at or below becomes black (`0` = background)."
        ],
        codeBreakdown: {
          snippet: `Cv2.CalcHist(new[] { gray }, new[] { 0 }, null, hist, 1, new[] { 256 }, new[] { new Rangef(0, 256) });
double t = Cv2.Threshold(gray, bin, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu);`,
          lines: [
            { code: `new[] { gray }, new[] { 0 }, null`, explain: "Input image array, channel index `0` (grayscale), and `null` mask (count whole image)." },
            { code: `new[] { 256 }, new[] { new Rangef(0, 256) }`, explain: "`256` bins covering values `0` through `255` (`256` is excluded!)." },
            { code: `ThresholdTypes.Binary | ThresholdTypes.Otsu`, explain: "Ignores the `0` threshold argument and returns Otsu's automatically chosen valley threshold `t`." }
          ]
        },
        commonMistakes: [
          "Writing <code>new Rangef(0, 255)</code> — the upper end is excluded, so pure-white `255` pixels silently vanish from your histogram!",
          "Passing a 3-channel BGR image with `channels: new[] { 0 }` thinking it measures brightness — it only measures the Blue channel."
        ],
        tryIt: {
          task: "Run the code below to verify the exact pixel counts at Bin 60 and Bin 180 and see Otsu's automatic threshold.",
          expected: "'Bin 60 (background+hole): 94480 px', 'Bin 180 (metal plate): 25520 px', 'Otsu auto threshold = 60' (every pixel > 60 turns white in the mask!)."
        },
        q: "Why does writing new Rangef(0, 255) in Cv2.CalcHist accidentally drop pure white (255) pixels?",
        a: "Because the upper bound of Rangef is exclusive—so you must write new Rangef(0, 256) to include value 255!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat gray = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(gray, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Cv2.Circle(gray, new Point(200, 150), 30, new Scalar(60), -1);

        Mat hist = new();
        Cv2.CalcHist(new[] { gray }, new[] { 0 }, null, hist, 1, new[] { 256 }, new[] { new Rangef(0, 256) });
        Console.WriteLine($"Bin  60 (background+hole): {hist.Get<float>(60)} px");
        Console.WriteLine($"Bin 180 (metal plate)    : {hist.Get<float>(180)} px");

        Mat bin = new();
        double t = Cv2.Threshold(gray, bin, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu);
        Console.WriteLine($"Otsu auto threshold = {t}");

        Cv2.ImShow("Otsu Binary Mask", bin);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "4.2 CLAHE & Adaptive",
        title: "Chunk 4.2 — Beating Shadows with CLAHE & Adaptive Threshold",
        whatItIs: "If a global threshold is one bouncer at the front door using one rule for the whole building, <strong>Adaptive Thresholding</strong> puts a mini-bouncer in every small room (neighbourhood) so a dark shadowed corner and a sunny window each get their own local cutoff!",
        whyItMatters: "When a conveyor sits near a factory window or uneven overhead lights, the bright-side background can actually be *lighter* than the dark-side part—making any single global threshold (even Otsu!) completely impossible.",
        howItWorks: [
          "Simulate an unevenly lit conveyor where the left side is in shadow and the right side is bright.",
          "Run global Otsu (`Cv2.Threshold`) and observe how the shadow breaks the mask in half.",
          "Run <code>Cv2.AdaptiveThreshold</code> with a local `51×51` Gaussian neighbourhood and offset `C = -5`.",
          "Each pixel is compared against its *own* local average, cleanly extracting BOTH parts regardless of the shadow ramp!"
        ],
        codeBreakdown: {
          snippet: `Cv2.AdaptiveThreshold(uneven, adaptive, 255,
    AdaptiveThresholdTypes.GaussianC, ThresholdTypes.Binary, 51, -5);`,
          lines: [
            { code: `AdaptiveThresholdTypes.GaussianC`, explain: "Computes a weighted local average around each pixel (nearer neighbours count more)." },
            { code: `51`, explain: "`blockSize` (must be odd > 1): size of the local window. Choose a size wider than the part features you want to keep." },
            { code: `-5`, explain: "`C` constant subtracted from the local mean: negative C requires a pixel to be brighter than its local surroundings to turn white." }
          ]
        },
        commonMistakes: [
          "Passing an even `blockSize` like `50` — OpenCV throws an error because `blockSize` must be odd (`11, 31, 51...`).",
          "Using a tiny `blockSize` like `7` on a large solid part — the solid interior of the part turns hollow because every interior pixel looks identical to its 7×7 neighbours!"
        ],
        tryIt: {
          task: "Run the code below and compare the '2. Otsu Fails' vs. '3. Adaptive Clean!' images. Then try changing blockSize from 51 to 11 to see the hollowing effect!",
          expected: "Otsu turns the entire right half white (~60,000+ px). Adaptive (51, -5) cleanly isolates ONLY the left square and right circle (~21,000 px)!"
        },
        q: "Why can global EqualizeHist never fix a shadow where the bright-side background is lighter than the dark-side part?",
        a: "Because global equalization preserves the relative brightness order across the entire image—any background pixel brighter than a part pixel stays brighter!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat uneven = new Mat(300, 400, MatType.CV_8UC1, new Scalar(50));
        Cv2.Rectangle(uneven, new Point(50, 90),  new Point(150, 210), new Scalar(150), -1);
        Cv2.Circle(uneven,    new Point(290, 150), 55,                 new Scalar(150), -1);
        for (int y = 0; y < uneven.Rows; y++)
            for (int x = 0; x < uneven.Cols; x++)
                uneven.Set<byte>(y, x, (byte)Math.Min(255, uneven.At<byte>(y, x) * 0.6 + x * 0.4));

        Mat otsu = new(), adaptive = new();
        Cv2.Threshold(uneven, otsu, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu);
        Cv2.AdaptiveThreshold(uneven, adaptive, 255, AdaptiveThresholdTypes.GaussianC, ThresholdTypes.Binary, 51, -5);

        Console.WriteLine($"Otsu Global white px : {Cv2.CountNonZero(otsu)} (shadow breaks it!)");
        Console.WriteLine($"Adaptive white px    : {Cv2.CountNonZero(adaptive)} (both parts clean!)");

        Cv2.ImShow("1. Shadowed Input", uneven);
        Cv2.ImShow("2. Otsu Fails", otsu);
        Cv2.ImShow("3. Adaptive Clean!", adaptive);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "4.3 Morphology",
        title: "Chunk 4.3 — Morphology: Sweeping Dust (Open) & Pinholes (Close)",
        whatItIs: "Imagine white pixels as islands in a black ocean. <strong>Erode</strong> shrinks islands (tiny dust specks vanish!). <strong>Dilate</strong> grows islands (tiny black puddles inside close up!). <strong>Opening</strong> (`Erode → Dilate`) sweeps away outside dust without shrinking the part; <strong>Closing</strong> (`Dilate → Erode`) fills inside pinholes without growing the part!",
        whyItMatters: "Real thresholded masks almost always have stray white specks on the belt and black glare pinholes on shiny metal. Running Open + Close turns a messy mask into a spotless silhouette ready for accurate counting and measuring.",
        howItWorks: [
          "Create a structuring element (brush shape) with <code>Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(9, 9))</code>.",
          "Apply <code>Cv2.MorphologyEx(messy, opened, MorphTypes.Open, k)</code> to erase small outside white specks.",
          "Apply <code>Cv2.MorphologyEx(opened, cleaned, MorphTypes.Close, k)</code> to seal small inside black pinholes.",
          "Verify the white pixel count matches the exact true area of the rectangle!"
        ],
        codeBreakdown: {
          snippet: `Mat k = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(9, 9));
Cv2.MorphologyEx(messy,  opened,  MorphTypes.Open,  k);
Cv2.MorphologyEx(opened, cleaned, MorphTypes.Close, k);`,
          lines: [
            { code: `MorphShapes.Ellipse, new Size(9, 9)`, explain: "Round 9×9 brush — larger than the 6 px dust/pinholes so they get completely cleaned." },
            { code: `MorphTypes.Open`, explain: "Erode then Dilate: removes small bright objects outside while preserving main part size." },
            { code: `MorphTypes.Close`, explain: "Dilate then Erode: fills small dark holes inside while preserving outer boundary." }
          ]
        },
        commonMistakes: [
          "Using a Closing kernel larger than a real punched mounting hole — Closing will accidentally seal the real hole shut!",
          "Using `Erode` alone instead of `Open` — Erode removes dust, but also shrinks your real part's width and area!"
        ],
        tryIt: {
          task: "Run the code below. Then change new Size(9, 9) to new Size(3, 3) and observe why a too-small brush fails to remove the 6 px dust dots and pinhole.",
          expected: "With 9×9: 'Messy px=32390 -> Clean px=32361' (exact 201×161 rectangle, spotless!). With 3×3: dust specks and pinhole still remain!"
        },
        q: "What happens if your Closing kernel is larger than a real punched hole you want to inspect?",
        a: "Closing will accidentally fill in the real punched hole so your inspection thinks the hole is missing!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat messy = new Mat(300, 400, MatType.CV_8UC1, new Scalar(0));
        Cv2.Rectangle(messy, new Point(100, 70), new Point(300, 230), new Scalar(255), -1);
        Cv2.Circle(messy, new Point(40, 40),   3, new Scalar(255), -1); // Outside dust
        Cv2.Circle(messy, new Point(350, 250), 3, new Scalar(255), -1); // Outside dust
        Cv2.Circle(messy, new Point(200, 150), 3, new Scalar(0), -1);   // Inside pinhole

        Mat k = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(9, 9));
        Mat opened = new(), cleaned = new();
        Cv2.MorphologyEx(messy,  opened,  MorphTypes.Open,  k);
        Cv2.MorphologyEx(opened, cleaned, MorphTypes.Close, k);

        Console.WriteLine($"Messy px={Cv2.CountNonZero(messy)} -> Clean px={Cv2.CountNonZero(cleaned)}");
        Cv2.ImShow("1. Messy Mask", messy);
        Cv2.ImShow("2. Open + Close (Spotless)", cleaned);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Module 4 Challenge",
        isChallenge: true,
        title: "Module 4 Challenge — Shadow-Proof Silhouette Extractor",
        whatItIs: "A production-grade mask builder that combines Module 3 (`MedianBlur`) + Module 4 (`AdaptiveThreshold` + `MorphologyEx Open & Close`) to defeat shadows and camera noise simultaneously.",
        whyItMatters: "Real factory cameras rarely have just *one* problem—they have noise AND shadows AND dust at the same time. Chaining tools in the right order is the core secret of reliable vision pipelines.",
        howItWorks: [
          "Start with a 2-part shadowed frame corrupted by 2% Salt & Pepper noise.",
          "Step 1: Run `Cv2.MedianBlur(frame, denoised, 5)` FIRST to eliminate salt & pepper spikes.",
          "Step 2: Run `Cv2.AdaptiveThreshold` to beat the left-to-right shadow ramp.",
          "Step 3: Run `MorphTypes.Open` + `MorphTypes.Close` (7×7 ellipse) to sweep any leftover edge specks and verify 0 dust in the background ROI."
        ],
        codeBreakdown: {
          snippet: `Cv2.MedianBlur(frame, denoised, 5);
Cv2.AdaptiveThreshold(denoised, mask, 255, AdaptiveThresholdTypes.GaussianC, ThresholdTypes.Binary, 51, -8);
Cv2.MorphologyEx(mask, clean, MorphTypes.Open, k);`,
          lines: [
            { code: `MedianBlur -> AdaptiveThreshold -> Open`, explain: "Order matters! Denoise first so spikes don't distort local threshold means; then sweep residual mask specks." }
          ]
        },
        commonMistakes: [
          "Running `AdaptiveThreshold` BEFORE `MedianBlur` — salt & pepper spikes corrupt the local mean and leave noisy craters in the binary mask."
        ],
        tryIt: {
          task: "Run the Shadow-Proof Silhouette Extractor and confirm 'Background Dust: 0 (Goal: 0)' while both parts appear crisp white in '2. Spotless Silhouette'!",
          expected: "'Final Silhouette White Pixels: ~19800 | Background Dust: 0 (Goal: 0)' with both the square and circle cleanly extracted."
        },
        q: "Why do we run MedianBlur BEFORE AdaptiveThreshold instead of after?",
        a: "Because salt & pepper spikes corrupt the local neighbourhood average inside AdaptiveThreshold; removing them first produces a much cleaner binary mask.",
        code: `using System;
using OpenCvSharp;

// MODULE 4 CHALLENGE: Shadow-Proof Silhouette Extractor (Median + Adaptive + Morphology)
class Program
{
    static void Main()
    {
        // 1. Build shadowed 2-part frame + 2% salt & pepper noise
        Mat frame = new Mat(300, 400, MatType.CV_8UC1, new Scalar(50));
        Cv2.Rectangle(frame, new Point(55, 90),  new Point(155, 210), new Scalar(165), -1);
        Cv2.Circle(frame,    new Point(290, 150), 50,                 new Scalar(165), -1);
        int rows = frame.Rows, cols = frame.Cols;
        for (int y = 0; y < rows; y++)
            for (int x = 0; x < cols; x++)
                frame.Set<byte>(y, x, (byte)Math.Min(255, frame.At<byte>(y, x) * 0.6 + x * 0.35));

        Mat r = new(frame.Size(), MatType.CV_32F), hi = new(), lo = new();
        Cv2.Randu(r, new Scalar(0), new Scalar(1));
        Cv2.InRange(r, new Scalar(0.99), new Scalar(1.0), hi);
        Cv2.InRange(r, new Scalar(0.0),  new Scalar(0.01), lo);
        frame.SetTo(new Scalar(255), hi);
        frame.SetTo(new Scalar(0),   lo);

        // 2. Chain: MedianBlur -> AdaptiveThreshold -> Morphology Open + Close
        Mat denoised = new(), mask = new(), clean = new();
        Cv2.MedianBlur(frame, denoised, 5);
        Cv2.AdaptiveThreshold(denoised, mask, 255, AdaptiveThresholdTypes.GaussianC, ThresholdTypes.Binary, 51, -8);

        Mat k = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(7, 7));
        Cv2.MorphologyEx(mask,  clean, MorphTypes.Open,  k);
        Cv2.MorphologyEx(clean, clean, MorphTypes.Close, k);

        int bgDust = Cv2.CountNonZero(new Mat(clean, new Rect(5, 5, 40, 290)));
        Console.WriteLine($"Final Silhouette White Pixels: {Cv2.CountNonZero(clean)} | Background Dust: {bgDust} (Goal: 0)");

        Cv2.ImShow("1. Shadow + Noise Raw", frame);
        Cv2.ImShow("2. Spotless Silhouette", clean);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      }
    ]
  },

  // ==========================================================================
  // MODULE 5: FINDING, COUNTING & MEASURING PARTS IN MILLIMETERS
  // ==========================================================================
  {
    id: 5,
    pacing: "2.5–3 hours",
    title: "Finding, Counting & Measuring Parts in Millimeters",
    bridge: "Module 4 gave you a spotless black-and-white mask. Now you will turn white shapes into real engineering measurements: counting parts, finding (X, Y) centers for robots, catching blurry lenses, and converting pixels into real millimeters (mm).",
    objectives: [
      "Extract part outlines with Cv2.FindContours to count parts, filter dust by ContourArea, and find centroids via Cv2.Moments.",
      "Distinguish outer part boundaries from inner punched holes using RetrievalModes.Tree hierarchy.",
      "Verify camera focus with Laplacian variance (CV_64F) and convert pixel dimensions to real millimeters (px / pxPerMm)."
    ],
    checkpoints: [
      "I can find both outer parts and inner holes in a single Cv2.FindContours call.",
      "I can convert any pixel measurement to millimeters and explain why camera height must stay fixed."
    ],
    chunks: [
      {
        tab: "5.1 Contours & Centroids",
        title: "Chunk 5.1 — Contours, Area Filtering & Robot Centroids",
        whatItIs: "<strong>Contours</strong> are like tracing around every white shape on your binary mask with a neon marker. Each traced outline is an array of `(x, y)` points that instantly gives you its <strong>Area</strong>, <strong>Bounding Box</strong>, and <strong>Centroid</strong> (center of gravity).",
        whyItMatters: "Pick-and-place robots need the exact `(cx, cy)` center of every part on a conveyor to grab it cleanly, and packaging lines count contours to verify no item is missing or broken.",
        howItWorks: [
          "Call <code>Cv2.FindContours(mask, out contours, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple)</code>.",
          "Loop through each contour and compute <code>double area = Cv2.ContourArea(c)</code>; skip tiny dust with <code>if (area &lt; 200) continue;</code>.",
          "Compute the bounding rectangle with <code>Cv2.BoundingRect(c)</code> and center point via <code>Moments m = Cv2.Moments(c); cx = m.M10 / m.M00; cy = m.M01 / m.M00</code>.",
          "Classify each part as green `OK` (`area >= 3500`) or red `NG (Small)`."
        ],
        codeBreakdown: {
          snippet: `Cv2.FindContours(mask, out Point[][] contours, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);
Moments m = Cv2.Moments(c);
int cx = (int)(m.M10 / m.M00), cy = (int)(m.M01 / m.M00);`,
          lines: [
            { code: `RetrievalModes.External`, explain: "Finds only the outermost outline of each white blob (ignores inner holes)." },
            { code: `ContourApproximationModes.ApproxSimple`, explain: "Compresses straight edges into just their corner endpoints to save memory." },
            { code: `m.M10 / m.M00, m.M01 / m.M00`, explain: "Standard physics center-of-mass formula (`M00` = area) giving the exact `(cx, cy)` pick point." }
          ]
        },
        commonMistakes: [
          "Dividing by `m.M00` without skipping tiny zero-area contours (`if (area < 200) continue;`) — causes a divide-by-zero crash!",
          "Passing a 3-channel BGR image into `Cv2.FindContours` — it requires a 1-channel binary mask (`CV_8UC1`)."
        ],
        tryIt: {
          task: "Run the code below. Then raise the OK area rule from 'area >= 3500' to 'area >= 7000' and watch the medium circle flip from OK to NG!",
          expected: "With >= 3500: 2 parts pass OK (Area ≈ 6300 and 9000), 1 small circle fails NG (Area ≈ 1230), and the 3 px dust speck is ignored."
        },
        q: "How does Circularity = 4 * PI * Area / Perimeter² distinguish a circle from a square?",
        a: "A perfect circle has circularity ≈ 1.0, while a square has circularity ≈ 0.785 — giving you instant shape sorting!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat mask = new Mat(300, 420, MatType.CV_8UC1, new Scalar(0));
        Cv2.Circle(mask,    new Point(80, 150),  45, new Scalar(255), -1);
        Cv2.Rectangle(mask, new Point(170, 100), new Point(260, 200), new Scalar(255), -1);
        Cv2.Circle(mask,    new Point(340, 150), 20, new Scalar(255), -1); // Too small!
        Cv2.Circle(mask,    new Point(25, 25),   3,  new Scalar(255), -1); // Dust

        Cv2.FindContours(mask, out Point[][] contours, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);
        Mat vis = new(); Cv2.CvtColor(mask, vis, ColorConversionCodes.GRAY2BGR);

        int n = 0;
        foreach (var c in contours)
        {
            double area = Cv2.ContourArea(c);
            if (area < 200) continue;
            n++;
            Rect box = Cv2.BoundingRect(c);
            Moments m = Cv2.Moments(c);
            int cx = (int)(m.M10 / m.M00), cy = (int)(m.M01 / m.M00);
            bool ok = area >= 3500;
            Scalar col = ok ? new Scalar(0, 220, 0) : new Scalar(0, 0, 255);
            Cv2.Rectangle(vis, box, col, 2);
            Cv2.Circle(vis, new Point(cx, cy), 4, new Scalar(0, 255, 255), -1);
            Console.WriteLine($"Part #{n}: Area={area,5:F0} px | Center=({cx,3},{cy,3}) => {(ok ? "OK" : "NG (Small)")}");
        }
        Cv2.ImShow("Contours & Centroids", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "5.2 Tree Hierarchy",
        title: "Chunk 5.2 — Parent/Child Hierarchy (Finding Holes Inside Parts)",
        whatItIs: "Think of <strong>Contour Hierarchy</strong> like a family tree: the outer edge of a metal plate is the <strong>Parent</strong> (<code>Parent == -1</code>), and any punched hole sitting inside that plate is its <strong>Child</strong> (<code>Parent >= 0</code>)!",
        whyItMatters: "Stamped brackets, washers, and circuit boards have mounting holes that MUST be checked for presence and diameter. Using <code>RetrievalModes.Tree</code> lets you inspect both the outer part AND every hole inside it in one single pass!",
        howItWorks: [
          "Call <code>Cv2.FindContours(..., out contours, out HierarchyIndex[] hier, RetrievalModes.Tree, ...)</code>.",
          "Loop with index `i`: check <code>hier[i].Parent == -1</code> (outer part) vs. <code>hier[i].Parent >= 0</code> (inner hole).",
          "Use <code>Cv2.MinEnclosingCircle(contours[i], out center, out radius)</code> to measure each hole's diameter (`radius * 2`)."
        ],
        codeBreakdown: {
          snippet: `Cv2.FindContours(mask, out Point[][] contours, out HierarchyIndex[] hier, RetrievalModes.Tree, ContourApproximationModes.ApproxSimple);
string kind = hier[i].Parent == -1 ? "OUTER PART" : "INNER HOLE";`,
          lines: [
            { code: `out HierarchyIndex[] hier`, explain: "Array storing each contour's family links (`Parent`, `Child`, `Next`, `Previous`)." },
            { code: `RetrievalModes.Tree`, explain: "Builds the full nested family tree so inner holes are linked to their exact parent part." },
            { code: `Cv2.MinEnclosingCircle(...)`, explain: "Fits the tightest circle around a contour and returns its `center` and `radius` in pixels." }
          ]
        },
        commonMistakes: [
          "Using `RetrievalModes.External` when you need to count inner holes — `External` ignores every hole completely!",
          "Forgetting to filter tiny 1–2 pixel noise holes inside `hier[i].Parent >= 0`."
        ],
        tryIt: {
          task: "Run the code below. Then add a 3rd punched hole at new Point(200, 130) with radius 15 and confirm Contour Tree detects 1 OUTER PART and 3 INNER HOLES!",
          expected: "Default: prints 1 OUTER PART and 2 INNER HOLES (Diameter ≈ 41 px each). With 3rd hole added: prints 3 INNER HOLES."
        },
        q: "In HierarchyIndex[], how do you tell whether contour i is an outer part vs. an internal hole?",
        a: "hier[i].Parent == -1 means it has no parent (outer boundary); hier[i].Parent >= 0 means it sits inside a parent contour (an internal hole)!",
        code: `using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat mask = new Mat(260, 400, MatType.CV_8UC1, new Scalar(0));
        Cv2.Rectangle(mask, new Point(70, 60), new Point(330, 200), new Scalar(255), -1);
        Cv2.Circle(mask, new Point(140, 130), 20, new Scalar(0), -1);
        Cv2.Circle(mask, new Point(260, 130), 20, new Scalar(0), -1);

        Cv2.FindContours(mask, out Point[][] contours, out HierarchyIndex[] hier,
                         RetrievalModes.Tree, ContourApproximationModes.ApproxSimple);

        for (int i = 0; i < contours.Length; i++)
        {
            string kind = hier[i].Parent == -1 ? "OUTER PART" : "INNER HOLE";
            Cv2.MinEnclosingCircle(contours[i], out Point2f c, out float r);
            Console.WriteLine($"Contour #{i}: {kind,-10} | Center=({c.X:F0},{c.Y:F0}) | Diameter={r * 2:F1} px");
        }
        Cv2.ImShow("Plate with 2 Holes", mask);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "5.3 Focus & mm",
        title: "Chunk 5.3 — Focus Alarm (Laplacian) & Pixel-to-mm Calibration",
        whatItIs: "<strong>Calibration</strong> is placing a known ruler under your camera once: if a 10 mm block measures 100 pixels, then <code>10 px = 1 mm</code> forever! <strong>Focus Score</strong> (variance of the Laplacian) is an automatic sharpness meter that rings an alarm if a lens goes blurry.",
        whyItMatters: "Factory bosses never ask 'is this bolt 200 pixels wide?'—they ask 'is it 20.0 mm ± 0.5 mm?' And if a forklift bumps the camera mount, images turn slightly soft without crashing; the Laplacian Focus Alarm catches it immediately!",
        howItWorks: [
          "Compute the Laplacian edge map in 64-bit float (`MatType.CV_64F`) so negative edge jumps are preserved.",
          "Measure `std` of the Laplacian and square it (`focus = std * std`). Sharp images score high (`> 200`); blurry ones drop below `20`!",
          "Find the bar's pixel width (`box.Width`) and divide by `PxPerMm` (`10.0`) to get real millimeters (`20.1 mm`)."
        ],
        codeBreakdown: {
          snippet: `Cv2.Laplacian(gray, lap, MatType.CV_64F);
Cv2.MeanStdDev(lap, out _, out Scalar std);
double focus = std.Val0 * std.Val0;
double widthMm = box.Width / PxPerMm;`,
          lines: [
            { code: `MatType.CV_64F`, explain: "Mandatory 64-bit float output! Using `CV_8U` clamps negative edge values to 0 and ruins the focus score." },
            { code: `std.Val0 * std.Val0`, explain: "Variance of the Laplacian — the industry-standard 1-line camera focus metric." },
            { code: `box.Width / PxPerMm`, explain: "Converts raw pixel width into real-world millimeters (`200 px / 10 px/mm = 20.0 mm`)." }
          ]
        },
        commonMistakes: [
          "Passing `MatType.CV_8U` to `Cv2.Laplacian` — half of all edges have negative values and get zeroed out!",
          "Changing camera mounting height after calibration without re-measuring `PxPerMm`."
        ],
        tryIt: {
          task: "Run the code below to see 'Focus=267.1 (OK) | Size=20.1mm x 8.1mm'. Then change 'bool blurryLens = false;' to 'true' and re-run!",
          expected: "With blurryLens = true: Focus plunges below 10 and prints 'BLURRY ALARM!' right away."
        },
        q: "Why must you denoise Salt & Pepper spikes before computing the Laplacian focus score?",
        a: "Because bright/black noise spikes create huge fake pixel jumps that fool Laplacian variance into thinking a blurry camera is sharp!",
        code: `using System;
using OpenCvSharp;

class Program
{
    const double PxPerMm = 10.0;
    static void Main()
    {
        bool blurryLens = false;
        Mat gray = new Mat(260, 400, MatType.CV_8UC1, new Scalar(40));
        Cv2.Rectangle(gray, new Point(100, 90), new Point(300, 170), new Scalar(200), -1);
        if (blurryLens) Cv2.GaussianBlur(gray, gray, new Size(9, 9), 0);

        Mat lap = new();
        Cv2.Laplacian(gray, lap, MatType.CV_64F);
        Cv2.MeanStdDev(lap, out _, out Scalar std);
        double focus = std.Val0 * std.Val0;

        Mat bin = new(); Cv2.Threshold(gray, bin, 120, 255, ThresholdTypes.Binary);
        Cv2.FindContours(bin, out Point[][] cs, out _, RetrievalModes.External, ContourApproximationModes.ApproxSimple);
        Rect box = Cv2.BoundingRect(cs[0]);
        Console.WriteLine($"Focus={focus:F1} ({(focus >= 100 ? "OK" : "BLURRY ALARM!")}) | Size={box.Width / PxPerMm:F1}mm x {box.Height / PxPerMm:F1}mm");

        Cv2.ImShow("Calibrated Bar", gray);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}`
      },
      {
        tab: "🏆 Module 5 Challenge",
        isChallenge: true,
        title: "Module 5 Challenge — Calibrated Precision Washer Inspector",
        whatItIs: "A multi-part dimensional gauging station that checks camera focus, finds 3 metal washers in one frame, links each washer to its own inner hole via `Tree` hierarchy, and verifies BOTH outer (`8.0 ± 0.4 mm`) and inner (`3.0 ± 0.3 mm`) diameters!",
        whyItMatters: "Fastener and washer manufacturers inspect hundreds of parts per minute for worn punching dies (oversized holes) and bad blanks (undersized outer rings).",
        howItWorks: [
          "Check camera focus via `Cv2.Laplacian(CV_64F)` variance.",
          "Threshold and run `Cv2.FindContours(..., RetrievalModes.Tree)`.",
          "For each outer washer (`hier[i].Parent == -1`), search for its child hole (`hier[j].Parent == i`).",
          "Convert both radii to millimeters (`(r * 2) / PxPerMm`), check tolerances, and draw green `OK` or red `NG` circles."
        ],
        codeBreakdown: {
          snippet: `if (hier[i].Parent != -1) continue; // Outer washer
for (int j = 0; j < cs.Length; j++)
    if (hier[j].Parent == i) { /* measure this washer's exact hole */ }`,
          lines: [
            { code: `hier[j].Parent == i`, explain: "Guarantees each hole is matched to the exact washer contour `i` that surrounds it." },
            { code: `(orad * 2.0) / PxPerMm`, explain: "Converts pixel radius → pixel diameter → real millimeters." }
          ]
        },
        commonMistakes: [
          "Assuming contour index `i + 1` is always the child hole — always check `hier[j].Parent == i` explicitly!"
        ],
        tryIt: {
          task: "Run the Washer Inspector below and verify Washer #1 passes OK while Washer #2 (4.4mm hole) and Washer #3 (6.4mm outer) are rejected NG!",
          expected: "Washer #1: Outer=8.0mm, Hole=3.0mm => PASS (OK). Washer #2: Hole=4.4mm => REJECT (NG). Washer #3: Outer=6.4mm => REJECT (NG)."
        },
        q: "Why does the code link each inner hole to its exact parent washer using hier[j].Parent == i?",
        a: "Because multiple washers sit in the same frame! Checking hier[j].Parent == i guarantees you match each hole to the exact washer it belongs to.",
        code: `using System;
using OpenCvSharp;

// MODULE 5 CHALLENGE: Calibrated Precision Washer Inspector (10 px = 1.0 mm)
class Program
{
    const double PxPerMm = 10.0;

    static void Main()
    {
        // 3 washers: #1 Good (8.0mm outer, 3.0mm hole), #2 Oversized hole (4.4mm), #3 Undersized outer (6.4mm)
        Mat gray = new Mat(260, 440, MatType.CV_8UC1, new Scalar(40));
        DrawWasher(gray,  80, 130, outerR: 40, holeR: 15); // Good: 8.0mm / 3.0mm
        DrawWasher(gray, 220, 130, outerR: 40, holeR: 22); // NG: hole = 4.4mm!
        DrawWasher(gray, 360, 130, outerR: 32, holeR: 15); // NG: outer = 6.4mm!

        // Focus check
        Mat lap = new(); Cv2.Laplacian(gray, lap, MatType.CV_64F);
        Cv2.MeanStdDev(lap, out _, out Scalar std);
        Console.WriteLine($"Camera Focus Score: {std.Val0 * std.Val0:F1} (OK)");
        Console.WriteLine();

        Mat bin = new(); Cv2.Threshold(gray, bin, 110, 255, ThresholdTypes.Binary);
        Cv2.FindContours(bin, out Point[][] cs, out HierarchyIndex[] hier,
                         RetrievalModes.Tree, ContourApproximationModes.ApproxSimple);

        Mat vis = new(); Cv2.CvtColor(gray, vis, ColorConversionCodes.GRAY2BGR);
        int wNum = 0;
        for (int i = 0; i < cs.Length; i++)
        {
            if (hier[i].Parent != -1) continue; // Outer washer only
            wNum++;
            Cv2.MinEnclosingCircle(cs[i], out Point2f oc, out float orad);
            double outerMm = (orad * 2.0) / PxPerMm;

            double holeMm = 0;
            for (int j = 0; j < cs.Length; j++)
            {
                if (hier[j].Parent == i)
                {
                    Cv2.MinEnclosingCircle(cs[j], out _, out float hrad);
                    holeMm = (hrad * 2.0) / PxPerMm;
                }
            }

            bool outerOk = Math.Abs(outerMm - 8.0) <= 0.4;
            bool holeOk  = Math.Abs(holeMm  - 3.0) <= 0.3;
            bool pass    = outerOk && holeOk;
            Scalar col   = pass ? new Scalar(0, 220, 0) : new Scalar(0, 0, 255);

            Cv2.Circle(vis, (Point)oc, (int)orad, col, 2);
            Cv2.PutText(vis, pass ? "OK" : "NG", new Point((int)oc.X - 15, (int)oc.Y - (int)orad - 8),
                        HersheyFonts.HersheySimplex, 0.65, col, 2);
            Console.WriteLine($"Washer #{wNum}: Outer={outerMm:F1}mm, Hole={holeMm:F1}mm => {(pass ? "PASS (OK)" : "REJECT (NG)")}");
        }

        Cv2.ImShow("Module 5 Challenge - Washer Inspector", vis);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void DrawWasher(Mat m, int cx, int cy, int outerR, int holeR)
    {
        Cv2.Circle(m, new Point(cx, cy), outerR, new Scalar(200), -1);
        Cv2.Circle(m, new Point(cx, cy), holeR,  new Scalar(40),  -1);
    }
}`
      }
    ]
  },

  // ==========================================================================
  // MODULE 6: REAL-LIFE CAPSTONE PROJECT
  // ==========================================================================
  {
    id: 6,
    pacing: "2.5–3 hours",
    title: "CAPSTONE: 6-Stage Automated Factory Inspection Station",
    bridge: "You now have every core tool a Machine Vision Engineer uses on the job: pixel math, HSV colour checks, noise filtering, thresholding, morphology, contours, focus monitoring, and millimeter calibration. Now you will assemble all 5 modules into one production-style C# vision station.",
    objectives: [
      "Architect a 6-stage industrial vision pipeline in C# (Denoise → Focus Gate → Segment & Clean → mm Gauging + Hole Count → HSV Sticker → Operator Overlay).",
      "Validate the station against good parts and 3+ real factory failure modes with zero false rejects.",
      "Output clear operator defect reason codes and annotated PASS/REJECT images."
    ],
    checkpoints: [
      "Good noisy part passes with PASS (OK) and calibrated mm dimensions.",
      "Missing hole fails with REJECT: HOLES=1/2.",
      "Missing green QC sticker fails with REJECT: NO QC STICKER.",
      "Out-of-focus camera fails with REJECT: BLURRY LENS."
    ],
    chunks: [
      {
        tab: "🏆 Final Capstone Project",
        isChallenge: true,
        title: "Module 6 Capstone — Automated Factory Bracket & QC Sticker Station",
        whatItIs: "A complete, real-world <strong>6-Stage Automated Machine Vision Inspection Station</strong> in C#—combining every skill from Modules 1–5 to inspect stamped metal brackets with 2 mounting holes and a green QC pass sticker on a noisy conveyor camera.",
        whyItMatters: "This is the exact pipeline architecture deployed in automotive and electronics factories: catching missing holes, worn dies, missing labels, and bumped blurry cameras at high speed while reporting the exact defect reason to operators.",
        howItWorks: [
          "<strong>Stage 1 — Grayscale & Denoise (Modules 2 & 3):</strong> Convert BGR → Gray and apply `MedianBlur(5)` FIRST so salt & pepper spikes never fool the focus check!",
          "<strong>Stage 2 — Focus Gate (Module 5):</strong> Compute `Laplacian(CV_64F)` variance; flag `BLURRY LENS` if score `< 80`.",
          "<strong>Stage 3 — Segment & Clean (Module 4):</strong> `Threshold(110)` + `MorphologyEx.Open` to sweep belt dust.",
          "<strong>Stage 4 — Tree Contours & mm Gauging (Module 5):</strong> Verify outer bracket width (`24.0 ± 1.0 mm`) and count `2/2` mounting holes (`2.6–3.8 mm`).",
          "<strong>Stage 5 — HSV QC Sticker (Module 2):</strong> Convert BGR → HSV and verify `> 250` green sticker pixels.",
          "<strong>Stage 6 — Operator Verdict (Module 1):</strong> Stamp green `PASS (OK)` or red `REJECT: <Exact Defect>` and log the summary line."
        ],
        codeBreakdown: {
          snippet: `Cv2.MedianBlur(gray, cleanGray, 5);                 // Stage 1: Denoise FIRST
Cv2.Laplacian(cleanGray, lap, MatType.CV_64F);      // Stage 2: Focus Gate
Cv2.FindContours(mask, out cs, out hier, Tree, ...);// Stage 4: Outer + Holes
Cv2.InRange(hsv, Scalar(40,80,60), Scalar(85,255,255), greenMask); // Stage 5: Sticker`,
          lines: [
            { code: `MedianBlur(gray, cleanGray, 5)`, explain: "Must run BEFORE Laplacian so dead/hot pixels don't create a fake high focus score!" },
            { code: `RetrievalModes.Tree`, explain: "Extracts both the outer bracket (`Parent == -1`) and both punched holes (`Parent >= 0`)." },
            { code: `defects = new List<string>()`, explain: "Collects every failure reason so operators see exact root causes instead of just 'NG'." }
          ]
        },
        commonMistakes: [
          "Running the Laplacian Focus Gate *before* MedianBlur — 1.5% salt & pepper spikes give a blurry lens a fake focus score of ~7,000 and let blurry frames pass!",
          "Returning early on the first defect instead of collecting all defects into a list for the factory log."
        ],
        tryIt: {
          task: "Click '▶ Run C# Now (Console + Real OpenCV Images)' to run all 4 factory cases and view all 4 annotated OpenCV output images! Then add a 5th call with 'holeR: 24' to test catching an oversized worn die!",
          expected: "Case1: PASS (OK), Focus≈393. Case2: REJECT: HOLES=1/2. Case3: REJECT: NO QC STICKER. Case4: REJECT: BLURRY LENS (score≈4)."
        },
        q: "Why does Stage 1 run MedianBlur(5) BEFORE Stage 2 runs the Laplacian Focus Gate?",
        a: "Because salt & pepper noise spikes on a blurry frame create huge fake pixel jumps that make Laplacian variance read ~7000 instead of ~4! Denoising first ensures the Focus Gate accurately catches blurry lenses.",
        code: `using System;
using System.Collections.Generic;
using OpenCvSharp;

// ============================================================================
// MODULE 6 CAPSTONE: 6-Stage Automated Factory Bracket & QC Sticker Station
// ============================================================================
class Program
{
    const double PxPerMm = 10.0; // 10 px = 1.0 mm

    static void Main()
    {
        Console.WriteLine("=== AUTOMATED BRACKET VISION STATION (6-STAGE PIPELINE) ===");
        Console.WriteLine();

        InspectPart("Case1_Good_Part",       MakeCameraFrame(holes: 2, holeR: 16, greenSticker: true,  blurry: false));
        InspectPart("Case2_Missing_Hole",    MakeCameraFrame(holes: 1, holeR: 16, greenSticker: true,  blurry: false));
        InspectPart("Case3_Missing_Sticker", MakeCameraFrame(holes: 2, holeR: 16, greenSticker: false, blurry: false));
        InspectPart("Case4_Blurry_Camera",   MakeCameraFrame(holes: 2, holeR: 16, greenSticker: true,  blurry: true));

        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void InspectPart(string name, Mat bgr)
    {
        var defects = new List<string>();
        Mat overlay = bgr.Clone();

        // STAGE 1: Grayscale + Denoise FIRST (so salt & pepper never fools Focus Gate!)
        Mat gray = new(), cleanGray = new();
        Cv2.CvtColor(bgr, gray, ColorConversionCodes.BGR2GRAY);
        Cv2.MedianBlur(gray, cleanGray, 5);

        // STAGE 2: Camera Focus Gate (Laplacian Variance in CV_64F)
        Mat lap = new();
        Cv2.Laplacian(cleanGray, lap, MatType.CV_64F);
        Cv2.MeanStdDev(lap, out _, out Scalar lapStd);
        double focusScore = lapStd.Val0 * lapStd.Val0;
        if (focusScore < 80.0) defects.Add($"BLURRY LENS (score={focusScore:F0})");

        // STAGE 3: Threshold + Morphological Open
        Mat mask = new();
        Cv2.Threshold(cleanGray, mask, 110, 255, ThresholdTypes.Binary);
        Mat k = Cv2.GetStructuringElement(MorphShapes.Ellipse, new Size(5, 5));
        Cv2.MorphologyEx(mask, mask, MorphTypes.Open, k);

        // STAGE 4: Tree Contours (Calibrated mm Outer Size + Mounting Hole Verification)
        Cv2.FindContours(mask, out Point[][] contours, out HierarchyIndex[] hier,
                         RetrievalModes.Tree, ContourApproximationModes.ApproxSimple);

        double widthMm = 0, heightMm = 0;
        int validHoles = 0;

        for (int i = 0; i < contours.Length; i++)
        {
            if (Cv2.ContourArea(contours[i]) < 150) continue;
            if (hier[i].Parent == -1)
            {
                Rect box = Cv2.BoundingRect(contours[i]);
                widthMm = box.Width / PxPerMm;
                heightMm = box.Height / PxPerMm;
                Cv2.Rectangle(overlay, box, new Scalar(255, 200, 0), 2);
                Cv2.PutText(overlay, $"{widthMm:F1}x{heightMm:F1}mm", new Point(box.X, box.Y - 8),
                            HersheyFonts.HersheySimplex, 0.55, new Scalar(255, 200, 0), 2);
                if (Math.Abs(widthMm - 24.0) > 1.0) defects.Add($"BAD WIDTH ({widthMm:F1}mm)");
            }
            else
            {
                Cv2.MinEnclosingCircle(contours[i], out Point2f center, out float r);
                double diamMm = (r * 2.0) / PxPerMm;
                if (diamMm >= 2.6 && diamMm <= 3.8)
                {
                    validHoles++;
                    Cv2.Circle(overlay, (Point)center, (int)r, new Scalar(0, 255, 0), 2);
                }
                else
                {
                    defects.Add($"BAD HOLE SIZE ({diamMm:F1}mm)");
                    Cv2.Circle(overlay, (Point)center, (int)r, new Scalar(0, 0, 255), 2);
                }
            }
        }
        if (validHoles != 2) defects.Add($"HOLES={validHoles}/2");

        // STAGE 5: HSV Colour Check for Green QC Sticker
        Mat hsv = new(), greenMask = new();
        Cv2.CvtColor(bgr, hsv, ColorConversionCodes.BGR2HSV);
        Cv2.InRange(hsv, new Scalar(40, 80, 60), new Scalar(85, 255, 255), greenMask);
        bool stickerOk = Cv2.CountNonZero(greenMask) > 250;
        if (!stickerOk) defects.Add("NO QC STICKER");

        // STAGE 6: Final Verdict & Operator Overlay
        bool pass = defects.Count == 0;
        Scalar col = pass ? new Scalar(0, 220, 0) : new Scalar(0, 0, 255);
        string verdict = pass ? "PASS (OK)" : "REJECT: " + string.Join(", ", defects);
        Cv2.PutText(overlay, verdict, new Point(12, 28), HersheyFonts.HersheySimplex, 0.62, col, 2);

        Console.WriteLine($"{name,-22} | Focus={focusScore,5:F0} | Size={widthMm:F1}x{heightMm:F1}mm | Holes={validHoles}/2 | Sticker={(stickerOk ? "YES" : "NO ")} => {verdict}");
        Cv2.ImShow(name, overlay);
    }

    static Mat MakeCameraFrame(int holes, int holeR, bool greenSticker, bool blurry)
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(45, 45, 45));
        Cv2.Rectangle(img, new Point(80, 80), new Point(320, 220), new Scalar(185, 185, 185), -1);
        if (holes >= 1) Cv2.Circle(img, new Point(135, 150), holeR, new Scalar(45, 45, 45), -1);
        if (holes >= 2) Cv2.Circle(img, new Point(265, 150), holeR, new Scalar(45, 45, 45), -1);
        if (greenSticker) Cv2.Rectangle(img, new Point(185, 130), new Point(215, 170), new Scalar(0, 200, 0), -1);
        if (blurry) Cv2.GaussianBlur(img, img, new Size(11, 11), 0);

        Mat r = new(img.Size(), MatType.CV_32F), s = new(), p = new();
        Cv2.Randu(r, new Scalar(0), new Scalar(1));
        Cv2.InRange(r, new Scalar(0.992), new Scalar(1.0), s);
        Cv2.InRange(r, new Scalar(0.0),   new Scalar(0.008), p);
        img.SetTo(new Scalar(255, 255, 255), s);
        img.SetTo(new Scalar(0, 0, 0), p);
        return img;
    }
}`
      }
    ]
  }
];

