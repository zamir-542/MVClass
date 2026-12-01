// Week 2 - Lesson 2: Kernels and convolution, by hand and in code
using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        // 1. A tiny 5x5 gray image: dark left, bright right (an edge),
        //    plus ONE noise spike (255) in the middle of the dark side
        byte[,] data =
        {
            { 10, 10,  10, 200, 200 },
            { 10, 10,  10, 200, 200 },
            { 10, 255, 10, 200, 200 },
            { 10, 10,  10, 200, 200 },
            { 10, 10,  10, 200, 200 },
        };
        Mat src = new Mat(5, 5, MatType.CV_8UC1);
        for (int y = 0; y < 5; y++)
            for (int x = 0; x < 5; x++)
                src.Set<byte>(y, x, data[y, x]);
        Print("Original", src);

        // 2. Mean (box) filter 3x3: each pixel = average of its 3x3 neighbourhood
        Mat mean = new Mat();
        Cv2.Blur(src, mean, new Size(3, 3));
        Print("Cv2.Blur 3x3 (mean)", mean);

        // 3. The SAME thing with our own kernel: nine cells of 1/9
        Mat kernel = new Mat(3, 3, MatType.CV_32F, new Scalar(1.0 / 9.0));
        Mat custom = new Mat();
        Cv2.Filter2D(src, custom, MatType.CV_8U, kernel);
        Print("Cv2.Filter2D with 1/9 kernel", custom);

        // 4. Median 3x3: each pixel = the MIDDLE value of its 9 neighbours (sorted)
        Mat median = new Mat();
        Cv2.MedianBlur(src, median, 3);
        Print("Cv2.MedianBlur 3", median);
    }

    static void Print(string title, Mat m)
    {
        Console.WriteLine($"--- {title} ---");
        for (int y = 0; y < m.Rows; y++)
        {
            for (int x = 0; x < m.Cols; x++)
                Console.Write($"{m.At<byte>(y, x),5}");
            Console.WriteLine();
        }
        Console.WriteLine();
    }
}
