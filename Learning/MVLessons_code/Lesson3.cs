using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        // Same test image as Lesson 2
        Mat img = new Mat(300, 400, MatType.CV_8UC3, new Scalar(60, 60, 60));
        Cv2.Rectangle(img, new Point(40, 100), new Point(120, 200), new Scalar(0, 0, 255), -1);
        Cv2.Circle(img, new Point(200, 150), 45, new Scalar(0, 200, 0), -1);
        Cv2.Rectangle(img, new Point(280, 110), new Point(360, 190), new Scalar(255, 120, 0), -1);

        // 1. Colour -> gray. The output is a NEW Mat with 1 channel
        Mat gray = new Mat();
        Cv2.CvtColor(img, gray, ColorConversionCodes.BGR2GRAY);
        Console.WriteLine($"Gray channels = {gray.Channels()}");

        // 2. Read gray values. 1 channel = 1 byte, so At<byte>
        Console.WriteLine($"background gray = {gray.At<byte>(10, 10)}");
        Console.WriteLine($"red part gray   = {gray.At<byte>(150, 80)}");
        Console.WriteLine($"green part gray = {gray.At<byte>(150, 200)}");
        Console.WriteLine($"blue part gray  = {gray.At<byte>(150, 320)}");

        // 3. Split into 3 single-channel images: ch[0]=B, ch[1]=G, ch[2]=R
        Mat[] ch = Cv2.Split(img);

        Cv2.ImShow("Colour", img);
        Cv2.ImShow("Gray", gray);
        Cv2.ImShow("Blue channel", ch[0]);
        Cv2.ImShow("Green channel", ch[1]);
        Cv2.ImShow("Red channel", ch[2]);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}
