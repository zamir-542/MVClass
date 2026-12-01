using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(60, 60, 60));
        Cv2.Rectangle(img, new Point(40, 100), new Point(120, 200), new Scalar(0, 0, 255), -1);
        Cv2.Circle(img, new Point(200, 150), 45, new Scalar(0, 200, 0), -1);
        Cv2.Rectangle(img, new Point(280, 110), new Point(360, 190), new Scalar(255, 120, 0), -1);

        // 1. BGR -> HSV
        Mat hsv = new Mat();
        Cv2.CvtColor(img, hsv, ColorConversionCodes.BGR2HSV);
        Vec3b g = hsv.At<Vec3b>(150, 200);
        Console.WriteLine($"green part in HSV: H={g.Item0} S={g.Item1} V={g.Item2}");

        // 2. Mask: keep pixels with H 40-85 (green), S >= 80, V >= 60
        Scalar lower = new Scalar(40, 80, 60);
        Scalar upper = new Scalar(85, 255, 255);
        Mat mask = new Mat();
        Cv2.InRange(hsv, lower, upper, mask);

        // 3. Decision
        int whitePixels = Cv2.CountNonZero(mask);
        double ratio = (double)whitePixels / mask.Total();
        string result = ratio > 0.01 ? "PART FOUND" : "NO PART";
        Console.WriteLine($"green pixels = {whitePixels} of {mask.Total()} ({ratio:P2})");
        Console.WriteLine($"RESULT: {result}");

        // 4. Show only the green part, write the result on it
        Mat shown = new Mat();
        Cv2.BitwiseAnd(img, img, shown, mask);
        Cv2.PutText(shown, result, new Point(10, 30), HersheyFonts.HersheySimplex,
                    0.8, Scalar.White, 2);

        Cv2.ImShow("Original", img);
        Cv2.ImShow("Mask", mask);
        Cv2.ImShow("Result", shown);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}
