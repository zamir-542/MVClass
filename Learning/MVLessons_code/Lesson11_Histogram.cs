// Week 2 - Lesson 5: Histograms - the brightness "fingerprint" of an image
using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat gray = MakePart();

        // 1. Calculate the histogram: how many pixels have each value 0..255
        Mat hist = new Mat();
        Cv2.CalcHist(
            new[] { gray },          // images (an array, even for one image)
            new[] { 0 },             // which channel (0 = the only one)
            null,                    // mask: null = whole image
            hist,                    // output: 256 rows x 1 column, float
            1,                       // dimensions (1 = brightness only)
            new[] { 256 },           // number of bins
            new[] { new Rangef(0, 256) });   // value range (upper bound is excluded)

        // 2. Print the bins that are not empty
        Console.WriteLine("Value : pixel count");
        double total = 0;
        for (int i = 0; i < 256; i++)
        {
            float count = hist.Get<float>(i);
            total += count;
            if (count > 0) Console.WriteLine($"{i,5} : {count,8}");
        }
        Console.WriteLine($"Total : {total,8} (should be {gray.Total()})");

        // 3. Otsu: let OpenCV choose the best threshold from the histogram
        Mat binary = new Mat();
        double t = Cv2.Threshold(gray, binary, 0, 255, ThresholdTypes.Binary | ThresholdTypes.Otsu);
        Console.WriteLine($"\nOtsu picked threshold = {t}");

        // 4. Draw the histogram as a picture
        Mat chart = DrawHistogram(hist);
        Cv2.ImShow("Image", gray);
        Cv2.ImShow("Histogram", chart);
        Cv2.ImShow("Otsu result", binary);

        // 5. Optional: your own photo (change the path)
        string path = @"C:\Users\zamir\Desktop\projects\MV\crop_1.png";
        Mat photo = Cv2.ImRead(path, ImreadModes.Grayscale);
        if (!photo.Empty())
        {
            Mat ph = new Mat();
            Cv2.CalcHist(new[] { photo }, new[] { 0 }, null, ph, 1,
                         new[] { 256 }, new[] { new Rangef(0, 256) });
            Cv2.ImShow("Your photo histogram", DrawHistogram(ph));
        }

        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static Mat DrawHistogram(Mat hist)
    {
        int w = 512, h = 300;
        Mat chart = new Mat(h, w, MatType.CV_8UC3, new Scalar(255, 255, 255));
        Mat norm = new Mat();
        Cv2.Normalize(hist, norm, 0, h - 20, NormTypes.MinMax);    // tallest bar = h-20 px
        for (int i = 0; i < 256; i++)
        {
            int barH = (int)norm.Get<float>(i);
            Cv2.Line(chart, new Point(i * 2, h - 1), new Point(i * 2, h - 1 - barH),
                     new Scalar(80, 80, 80), 2);
        }
        return chart;
    }

    static Mat MakePart()
    {
        Mat img = new Mat(300, 400, MatType.CV_8UC1, new Scalar(60));
        Cv2.Rectangle(img, new Point(100, 80), new Point(300, 220), new Scalar(180), -1);
        Cv2.Circle(img, new Point(200, 150), 30, new Scalar(60), -1);
        return img;
    }
}
