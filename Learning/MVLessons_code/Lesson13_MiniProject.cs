// Week 2 - Lesson 7 (mini project): area check on a noisy camera image
// Scenario: a stamped metal plate with a punched hole. Good part = correct area.
// If the hole is missing or too big, the white area changes -> NG.
using System;
using OpenCvSharp;

class Program
{
    const int GoodArea = 25520;          // measured from a clean, known-good part
    const double Tolerance = 0.02;       // +/- 2% allowed

    static void Main()
    {
        // hole radius 30 = good, 0 = hole missing, 45 = hole too big
        Inspect("good part, clean image", MakePart(30), false);
        Inspect("good part, noisy camera", Camera(MakePart(30)), false);
        Inspect("good part, noisy + median filter", Camera(MakePart(30)), true);
        Inspect("NG: hole missing, filtered", Camera(MakePart(0)), true);
        Inspect("NG: hole too big, filtered", Camera(MakePart(45)), true);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void Inspect(string name, Mat img, bool useFilter)
    {
        Mat work = img;
        if (useFilter)
        {
            work = new Mat();
            Cv2.MedianBlur(img, work, 5);                 // kills salt & pepper, keeps edges
        }

        Mat binary = new Mat();
        Cv2.Threshold(work, binary, 120, 255, ThresholdTypes.Binary);   // part = white

        int area = Cv2.CountNonZero(binary);
        double errorPct = (area - GoodArea) * 100.0 / GoodArea;
        bool ok = Math.Abs(errorPct) <= Tolerance * 100;

        // Background should be 100% black. Any white here = noise fooling us
        int falseWhite = Cv2.CountNonZero(new Mat(binary, new Rect(10, 10, 80, 60)));

        Console.Write($"{name,-34} area={area,6} ({errorPct,6:+0.0;-0.0}%) " +
                      $"false white={falseWhite,3} -> ");
        Console.ForegroundColor = ok ? ConsoleColor.Green : ConsoleColor.Red;
        Console.WriteLine(ok ? "OK" : "NG");
        Console.ResetColor();

        Mat show = new Mat();
        Cv2.CvtColor(binary, show, ColorConversionCodes.GRAY2BGR);
        Cv2.PutText(show, ok ? "OK" : "NG", new Point(10, 290), HersheyFonts.HersheySimplex, 1.0,
                    ok ? new Scalar(0, 200, 0) : new Scalar(0, 0, 255), 2);
        Cv2.ImShow(name, show);
    }

    // A real camera: grain (Gaussian 15) plus 2% dead/hot pixels (salt & pepper)
    static Mat Camera(Mat clean) => AddSaltPepper(AddGaussianNoise(clean, 15), 0.02);

    static Mat MakePart(int holeRadius)
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(img, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        if (holeRadius > 0)
            Cv2.Circle(img, new Point(200, 150), holeRadius, new Scalar(60), -1);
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
