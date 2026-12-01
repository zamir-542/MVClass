using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(50, 50, 50));
        Cv2.Rectangle(img, new Point(40, 90),  new Point(130, 210), new Scalar(0, 0, 255), -1);
        Cv2.Circle(img,    new Point(210, 150), 50,                 new Scalar(0, 200, 0), -1);
        Cv2.Rectangle(img, new Point(290, 100), new Point(365, 200), new Scalar(255, 130, 0), -1);

        // 1. Convert BGR -> HSV (Hue 0..179, Saturation 0..255, Value 0..255)
        Mat hsv = new Mat();
        Cv2.CvtColor(img, hsv, ColorConversionCodes.BGR2HSV);

        // 2. Build a binary mask for GREEN (Hue 40..85, strong colour S>=80, not black V>=60)
        Scalar lower = new Scalar(100, 80, 60);
        Scalar upper = new Scalar(130, 255, 255);
        Mat mask = new Mat();
        Cv2.InRange(hsv, lower, upper, mask);

        // 3. Count white pixels to make an automated PART FOUND / NO PART decision
        int matched = Cv2.CountNonZero(mask);
        double pct = (double)matched / mask.Total() * 100.0;
        string status = pct > 1.0 ? "PART FOUND" : "NO PART";
        Console.WriteLine($"Matched pixels: {matched} ({pct:F2}% of frame) => {status}");

        // 4. Highlight only the matched colour
        Mat isolated = new Mat();
        Cv2.BitwiseAnd(img, img, isolated, mask);
        Cv2.PutText(isolated, status, new Point(12, 32), HersheyFonts.HersheySimplex, 0.9, Scalar.White, 2);

        Cv2.ImShow("Original", img);
        Cv2.ImShow("HSV Mask", mask);
        Cv2.ImShow("Detected Colour", isolated);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}