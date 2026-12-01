// Week 2 - Lesson 6: Fixing washed-out and unevenly lit images
using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat part = MakePart();

        // ---------- Problem A: washed out (low contrast) ----------
        // new = 0.25 x old + 90  ->  background 60 -> 105, part 180 -> 135
        Mat flat = new Mat();
        part.ConvertTo(flat, MatType.CV_8U, 0.25, 90);
        Mat flatNoisy = AddGaussianNoise(flat, 3);   // a real camera always has a little noise

        Mat eqA = new Mat(), clA = new Mat();
        Cv2.EqualizeHist(flatNoisy, eqA);
        using (var clahe = Cv2.CreateCLAHE(2.0, new Size(8, 8)))
            clahe.Apply(flatNoisy, clA);

        Console.WriteLine("Problem A: washed out          contrast   noise");
        ReportA("washed out (noisy)", flatNoisy);
        ReportA("  + EqualizeHist", eqA);
        ReportA("  + CLAHE 2.0, 8x8", clA);

        // ---------- Problem B: uneven lighting ----------
        // Half contrast + a light ramp: left side dark, right side very bright
        Mat uneven = part.Clone();
        for (int y = 0; y < uneven.Rows; y++)
            for (int x = 0; x < uneven.Cols; x++)
            {
                int v = uneven.At<byte>(y, x) / 2 + x / 2;
                uneven.Set<byte>(y, x, (byte)Math.Min(v, 255));
            }

        Mat eqB = new Mat(), clB1 = new Mat(), clB2 = new Mat();
        Cv2.EqualizeHist(uneven, eqB);
        using (var c1 = Cv2.CreateCLAHE(2.0, new Size(8, 8))) c1.Apply(uneven, clB1);
        using (var c2 = Cv2.CreateCLAHE(4.0, new Size(4, 4))) c2.Apply(uneven, clB2);

        Console.WriteLine("\nProblem B: uneven light   L.part L.bg  R.part R.bg   margin");
        ReportB("uneven", uneven);
        ReportB("  + EqualizeHist", eqB);
        ReportB("  + CLAHE 2.0, 8x8", clB1);
        ReportB("  + CLAHE 4.0, 4x4", clB2);

        Cv2.ImShow("A: washed out", flatNoisy);
        Cv2.ImShow("A: EqualizeHist", eqA);
        Cv2.ImShow("A: CLAHE", clA);
        Cv2.ImShow("B: uneven", uneven);
        Cv2.ImShow("B: EqualizeHist", eqB);
        Cv2.ImShow("B: CLAHE 4.0 4x4", clB2);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static double M(Mat img, int x, int y) => Cv2.Mean(new Mat(img, new Rect(x, y, 30, 40))).Val0;

    // contrast = part minus background (left side); noise = std of a flat background area
    static void ReportA(string name, Mat img)
    {
        Cv2.MeanStdDev(new Mat(img, new Rect(20, 20, 60, 60)), out _, out Scalar std);
        Console.WriteLine($"{name,-24} {M(img, 110, 90) - M(img, 60, 90),8:F1} {std.Val0,7:F1}");
    }

    // margin = darkest part area minus brightest background area.
    // margin > 0  -> ONE threshold can separate part from background everywhere
    // margin < 0  -> no single threshold works
    static void ReportB(string name, Mat img)
    {
        double lp = M(img, 110, 90), lb = M(img, 60, 90);     // left:  part, background
        double rp = M(img, 260, 90), rb = M(img, 310, 90);    // right: part, background
        double margin = Math.Min(lp, rp) - Math.Max(lb, rb);
        Console.WriteLine($"{name,-24} {lp,6:F0} {lb,5:F0} {rp,6:F0} {rb,5:F0} {margin,8:F1}");
    }

    static Mat MakePart()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(img, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Cv2.Circle(img, new Point(200, 150), 30, new Scalar(60), -1);
        return img;
    }

    static Mat AddGaussianNoise(Mat src, double sigma)
    {
        Mat f = new Mat();
        src.ConvertTo(f, MatType.CV_32F);
        Mat noise = new Mat(src.Size(), MatType.CV_32F);
        Cv2.Randn(noise, new Scalar(0), new Scalar(sigma));
        Cv2.Add(f, noise, f);
        Mat dst = new Mat();
        f.ConvertTo(dst, MatType.CV_8U);
        return dst;
    }
}
