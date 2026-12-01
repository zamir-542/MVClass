using System;
using OpenCvSharp;

class Program
{
    static void Main()
    {
        // @ lets us write \ in a Windows path without doubling it
        string path = @"C:\Users\zamir\Desktop\projects\MV\mv-week1-csharp\sample.png";

        // 1. Load the file into a Mat (a grid of pixel numbers)
        Mat img = Cv2.ImRead(path, ImreadModes.Color);

        // 2. Safety check: wrong path = empty Mat, not a crash
        if (img.Empty())
        {
            Console.WriteLine("Failed to load the image. Check the path.");
            return;
        }

        // 3. Print basic facts about the image
        Console.WriteLine($"Loaded! Width = {img.Cols}, Height = {img.Rows}");
        Console.WriteLine($"Total pixels = {img.Cols * img.Rows}");

        // 4. Show it. WaitKey(0) = wait forever for a key press
        Cv2.ImShow("My photo", img);
        Cv2.WaitKey(0);
        Cv2.DestroyAllWindows();
    }
}
