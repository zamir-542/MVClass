using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        // 1. New image: 300 rows (height) x 400 cols (width), 3 channels,
        //    every pixel = (60, 60, 60) dark grey. CV_8UC3 = 8-bit, 3 channels
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(60, 60, 60));

        // 2. Draw 3 "parts". Colours are (B, G, R). Thickness -1 = filled
        Cv2.Rectangle(img, new Point(40, 100), new Point(120, 200),
                      new Scalar(0, 0, 255), -1);                 // red square
        Cv2.Circle(img, new Point(200, 150), 45,
                   new Scalar(0, 200, 0), -1);                    // green circle
        Cv2.Rectangle(img, new Point(280, 110), new Point(360, 190),
                      new Scalar(255, 120, 0), -1);               // blue square

        // 3. Image facts
        Console.WriteLine($"Width={img.Cols} Height={img.Rows} Channels={img.Channels()}");

        // 4. Read 4 pixels
        PrintPixel(img, 10, 10, "background");
        PrintPixel(img, 80, 150, "red part");
        PrintPixel(img, 200, 150, "green part");
        PrintPixel(img, 320, 150, "blue part");

        Cv2.ImShow("Test image", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static void PrintPixel(Mat img, int x, int y, string name)
    {
        Vec3b p = img.At<Vec3b>(y, x);   // row (y) first, then column (x)!
        Console.WriteLine($"{name,-11} (x={x}, y={y}): B={p.Item0} G={p.Item1} R={p.Item2}");
    }
}
