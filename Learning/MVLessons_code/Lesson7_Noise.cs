// Week 2 - Lesson 1: What noise is, and how to measure it
using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        // 1. A clean gray "part": background 60, part 180, hole 60
        Mat clean = MakePart();

        // 2. Two kinds of noise
        Mat gauss = AddGaussianNoise(clean, 20);    // every pixel shifted a little
        Mat sp = AddSaltPepper(clean, 0.02);        // 2% of pixels become pure white or black

        // 3. Measure noise in a FLAT area (background only, no edges)
        Rect flat = new Rect(20, 20, 60, 60);
        Report("clean", clean, flat);
        Report("gaussian", gauss, flat);
        Report("salt & pepper", sp, flat);

        // 4. Count the extreme pixels in the flat area
        CountExtremes("gaussian", gauss, flat);
        CountExtremes("salt & pepper", sp, flat);

        Cv2.ImShow("Clean", clean);
        Cv2.ImShow("Gaussian noise (sigma 20)", gauss);
        Cv2.ImShow("Salt & pepper (2%)", sp);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static Mat MakePart()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));            // 1 channel gray
        Cv2.Rectangle(img, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Cv2.Circle(img, new Point(200, 150), 30, new Scalar(60), -1);              // hole
        return img;
    }

    static Mat AddGaussianNoise(Mat src, double sigma)
    {
        Mat f = new Mat();
        src.ConvertTo(f, MatType.CV_32F);                   // float: can hold negative numbers
        Mat noise = new Mat(src.Size(), MatType.CV_32F);
        Cv2.Randn(noise, new Scalar(0), new Scalar(sigma)); // random, average 0, spread sigma
        Cv2.Add(f, noise, f);
        Mat dst = new Mat();
        f.ConvertTo(dst, MatType.CV_8U);                    // back to 0..255 (clamped, rounded)
        return dst;
    }

    static Mat AddSaltPepper(Mat src, double amount)
    {
        Mat dst = src.Clone();
        Mat r = new Mat(src.Size(), MatType.CV_32F);
        Cv2.Randu(r, new Scalar(0), new Scalar(1));         // every pixel gets a random 0..1
        Mat salt = new Mat(), pepper = new Mat();
        Cv2.InRange(r, new Scalar(1 - amount / 2), new Scalar(1), salt);   // top 1%    -> white
        Cv2.InRange(r, new Scalar(0), new Scalar(amount / 2), pepper);     // bottom 1% -> black
        dst.SetTo(new Scalar(255), salt);
        dst.SetTo(new Scalar(0), pepper);
        return dst;
    }

    static void Report(string name, Mat img, Rect area)
    {
        Cv2.MeanStdDev(new Mat(img, area), out Scalar mean, out Scalar std);
        Console.WriteLine($"{name,-14} flat area: mean={mean.Val0,6:F1}  std={std.Val0,5:F1}");
    }

    static void CountExtremes(string name, Mat img, Rect area)
    {
        Mat roi = new Mat(img, area);
        Mat white = new Mat(), black = new Mat();
        Cv2.InRange(roi, new Scalar(250), new Scalar(255), white);
        Cv2.InRange(roi, new Scalar(0), new Scalar(5), black);
        int nWhite = Cv2.CountNonZero(white), nBlack = Cv2.CountNonZero(black);
        Console.WriteLine($"{name,-14} pixels >= 250: {nWhite,4}   " +
                          $"pixels <= 5: {nBlack,4}   (of {roi.Total()})");
    }
}
