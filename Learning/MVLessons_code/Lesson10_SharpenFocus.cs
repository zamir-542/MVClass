// Week 2 - Lesson 4: Sharpening, and checking if the camera is in focus
using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        Mat sharp = MakePart();

        // 1. Simulate a camera going out of focus with stronger and stronger blur
        Mat soft = new Mat(), veryBlurry = new Mat();
        Cv2.GaussianBlur(sharp, soft, new Size(5, 5), 0);
        Cv2.GaussianBlur(sharp, veryBlurry, new Size(15, 15), 0);

        // 2. Focus score = variance of the Laplacian (how strong the edges are)
        Console.WriteLine("Focus score (higher = sharper):");
        Console.WriteLine($"  in focus      : {FocusScore(sharp),8:F1}");
        Console.WriteLine($"  slightly soft : {FocusScore(soft),8:F1}");
        Console.WriteLine($"  very blurry   : {FocusScore(veryBlurry),8:F1}");

        // 3. Sharpen the soft image, method A: sharpening kernel
        Mat kernel = KernelFrom(new float[,]
        {
            {  0, -1,  0 },
            { -1,  5, -1 },
            {  0, -1,  0 },
        });
        Mat sharpenedA = new Mat();
        Cv2.Filter2D(soft, sharpenedA, MatType.CV_8U, kernel);

        // 4. Method B: unsharp mask = original + amount x (original - blurred)
        Mat blurOfSoft = new Mat(), sharpenedB = new Mat();
        Cv2.GaussianBlur(soft, blurOfSoft, new Size(5, 5), 0);
        Cv2.AddWeighted(soft, 1.5, blurOfSoft, -0.5, 0, sharpenedB);   // 1.5*soft - 0.5*blur

        Console.WriteLine("\nAfter sharpening the slightly soft image:");
        Console.WriteLine($"  kernel sharpen : {FocusScore(sharpenedA),8:F1}");
        Console.WriteLine($"  unsharp mask   : {FocusScore(sharpenedB),8:F1}");

        // 5. The catch: sharpening also boosts noise
        Mat noisy = AddGaussianNoise(sharp, 10);
        Mat noisySharpened = new Mat();
        Cv2.Filter2D(noisy, noisySharpened, MatType.CV_8U, kernel);
        Rect flat = new Rect(20, 20, 60, 60);
        Cv2.MeanStdDev(new Mat(noisy, flat), out _, out Scalar s1);
        Cv2.MeanStdDev(new Mat(noisySharpened, flat), out _, out Scalar s2);
        Console.WriteLine($"\nNoise std before sharpening: {s1.Val0,5:F1}   after: {s2.Val0,5:F1}");

        Cv2.ImShow("In focus", sharp);
        Cv2.ImShow("Slightly soft", soft);
        Cv2.ImShow("Very blurry", veryBlurry);
        Cv2.ImShow("Soft -> kernel sharpen", sharpenedA);
        Cv2.ImShow("Soft -> unsharp mask", sharpenedB);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }

    static double FocusScore(Mat gray)
    {
        Mat lap = new Mat();
        Cv2.Laplacian(gray, lap, MatType.CV_64F);           // 64-bit float: keeps negative values
        Cv2.MeanStdDev(lap, out _, out Scalar std);
        return std.Val0 * std.Val0;                         // variance = std squared
    }

    static Mat KernelFrom(float[,] k)
    {
        Mat m = new Mat(k.GetLength(0), k.GetLength(1), MatType.CV_32F);
        for (int y = 0; y < k.GetLength(0); y++)
            for (int x = 0; x < k.GetLength(1); x++)
                m.Set<float>(y, x, k[y, x]);
        return m;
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
