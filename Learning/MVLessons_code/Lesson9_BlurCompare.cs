// Week 2 - Lesson 3: Gaussian vs Median vs Bilateral - which blur for which noise?
using System;
using System.Diagnostics;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat clean = MakePart();
        Mat gauss = AddGaussianNoise(clean, 20);
        Mat sp = AddSaltPepper(clean, 0.02);

        Console.WriteLine("Clean reference:");
        Measure("clean (no filter)", clean, clean);

        Console.WriteLine("\nGaussian noise (sigma 20):");
        Compare(gauss, clean);

        Console.WriteLine("\nSalt & pepper noise (2%):");
        Compare(sp, clean);
    }

    static void Compare(Mat noisy, Mat clean)
    {
        Measure("no filter", noisy, clean);

        var sw = Stopwatch.StartNew();
        Mat g = new Mat();
        Cv2.GaussianBlur(noisy, g, new Size(5, 5), 0);       // 0 = let OpenCV pick sigma from size
        Measure($"Gaussian 5x5  ({sw.Elapsed.TotalMilliseconds,5:F2} ms)", g, clean);

        sw.Restart();
        Mat m = new Mat();
        Cv2.MedianBlur(noisy, m, 5);                          // must be odd: 3, 5, 7...
        Measure($"Median 5      ({sw.Elapsed.TotalMilliseconds,5:F2} ms)", m, clean);

        sw.Restart();
        Mat b = new Mat();
        Cv2.BilateralFilter(noisy, b, 9, 75, 75);             // d, sigmaColor, sigmaSpace
        Measure($"Bilateral 9   ({sw.Elapsed.TotalMilliseconds,5:F2} ms)", b, clean);

        Cv2.ImShow("Noisy", noisy);
        Cv2.ImShow("Gaussian 5x5", g);
        Cv2.ImShow("Median 5", m);
        Cv2.ImShow("Bilateral", b);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    // noise left  = std in a flat background area (lower = cleaner)
    // edge step   = average jump from pixel x=99 to x=100 on the left edge (higher = sharper)
    // error       = average difference from the clean image (lower = closer to the truth)
    static void Measure(string name, Mat img, Mat clean)
    {
        Cv2.MeanStdDev(new Mat(img, new Rect(20, 20, 60, 60)), out _, out Scalar std);

        double step = 0;
        for (int y = 100; y <= 140; y++)
            step += img.At<byte>(y, 100) - img.At<byte>(y, 99);
        step /= 41;

        Mat diff = new Mat();
        Cv2.Absdiff(img, clean, diff);
        double err = Cv2.Mean(diff).Val0;

        Console.WriteLine($"  {name,-30} noise left={std.Val0,5:F1}  " +
                          $"edge step={step,6:F1}  error={err,5:F1}");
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

    static Mat AddSaltPepper(Mat src, double amount)
    {
        Mat dst = src.Clone();
        Mat r = new Mat(src.Size(), MatType.CV_32F);
        Cv2.Randu(r, new Scalar(0), new Scalar(1));
        Mat salt = new Mat(), pepper = new Mat();
        Cv2.InRange(r, new Scalar(1 - amount / 2), new Scalar(1), salt);
        Cv2.InRange(r, new Scalar(0), new Scalar(amount / 2), pepper);
        dst.SetTo(new Scalar(255), salt);
        dst.SetTo(new Scalar(0), pepper);
        return dst;
    }
}
