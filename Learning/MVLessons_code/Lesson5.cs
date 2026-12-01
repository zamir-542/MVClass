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

        // 1. Plain byte maths: WRAPS AROUND
        byte a = 200;
        byte wrapped = unchecked((byte)(a + 100));
        Console.WriteLine($"byte 200 + 100 = {wrapped}   <-- overflow bug");

        // 2. OpenCV brightness: +100 to every channel, CLAMPS at 255
        Mat bright = new Mat();
        Cv2.Add(img, new Scalar(100, 100, 100), bright);
        Print(bright, 10, 10, "bright background");
        Print(bright, 80, 150, "bright red");
        Print(bright, 320, 150, "bright blue");

        // 3. Contrast: new = 1.5 * old + 0, also clamps
        Mat contrast = new Mat();
        img.ConvertTo(contrast, MatType.CV_8UC3, 1.5, 0);
        Print(contrast, 10, 10, "contrast background");
        Print(contrast, 200, 150, "contrast green");

        Cv2.ImShow("Original", img);
        Cv2.ImShow("Brightness +100", bright);
        Cv2.ImShow("Contrast x1.5", contrast);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void Print(Mat m, int x, int y, string name)
    {
        Vec3b p = m.At<Vec3b>(y, x);
        Console.WriteLine($"{name,-20}: B={p.Item0} G={p.Item1} R={p.Item2}");
    }
}
