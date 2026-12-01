using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        // ---- Part A: test image, ROI around the green circle ----
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(60, 60, 60));
        Cv2.Rectangle(img, new Point(40, 100), new Point(120, 200), new Scalar(0, 0, 255), -1);
        Cv2.Circle(img, new Point(200, 150), 45, new Scalar(0, 200, 0), -1);
        Cv2.Rectangle(img, new Point(280, 110), new Point(360, 190), new Scalar(255, 120, 0), -1);

        Rect box = new Rect(150, 100, 100, 100);      // x, y, width, height
        Mat roi = new Mat(img, box);                  // a VIEW, not a copy
        Scalar m = Cv2.Mean(roi);
        Console.WriteLine($"ROI size = {roi.Cols} x {roi.Rows}");
        Console.WriteLine($"ROI mean B={m.Val0:F1} G={m.Val1:F1} R={m.Val2:F1}");

        // Draw the ROI box on the image so we can see it (yellow, 2 px)
        Cv2.Rectangle(img, box, new Scalar(0, 255, 255), 2);
        Cv2.ImShow("Test image + ROI", img);
        Cv2.ImShow("ROI only", roi);

        // ---- Part B: your photo, ROI = centre half ----
        Mat photo = Cv2.ImRead(@"C:\Users\zamir\Desktop\projects\MV\mv-week1-csharp\sample.png");
        if (!photo.Empty())
        {
            Rect centre = new Rect(photo.Cols / 4, photo.Rows / 4, photo.Cols / 2, photo.Rows / 2);
            Scalar pm = Cv2.Mean(new Mat(photo, centre));
            Console.WriteLine($"Photo centre mean B={pm.Val0:F1} G={pm.Val1:F1} R={pm.Val2:F1}");
        }

        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}
