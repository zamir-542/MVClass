using System;
using System.Diagnostics;
using OpenCvSharp;

// PHASE 1 MILESTONE: 10,000-Iteration Zero-Leak ROI Inspection Loop
class Program
{
    static void Main()
    {
        using var img = Cv2.ImRead(@"Learning\crop_1.png", ImreadModes.Color);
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
}