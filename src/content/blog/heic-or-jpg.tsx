import type { Post } from "./types";

export const heicOrJpg: Post = {
  slug: "heic-or-jpg",
  title: "HEIC or JPG: which one should you keep?",
  description: "Your iPhone saves photos as HEIC, and some programs refuse to open them. What the two formats are good at, and when to convert.",
  date: "2026-12-31",
  minutes: 3,
  category: "image",
  tools: ["image/heic-to-jpg", "image/image-compressor"],
  body: (
    <>
      <p>
        You send a photo to a colleague, and the answer is that the file will not open. Nothing is wrong with the photo. iPhones have saved pictures as HEIC
        since 2017, and not every program can read that format.
      </p>
      <h2>What HEIC is good at</h2>
      <p>
        HEIC squeezes a photo harder than JPG does. The same picture needs roughly half the space, and you will not see a difference on a normal screen. That
        is why phones like it: twice as many photos fit in the same storage.
      </p>
      <h2>What JPG is good at</h2>
      <p>JPG opens everywhere. Every browser, every email program, every print shop and every old computer can show it. It has been around since 1992, and that is its whole advantage.</p>
      <h2>When to convert</h2>
      <ul>
        <li>You upload the photo to a form or a website that asks for JPG.</li>
        <li>You send it to someone and do not know what they use.</li>
        <li>You want to have it printed.</li>
        <li>A program on your computer shows an error instead of the picture.</li>
      </ul>
      <p>In all other cases, leave the photo as it is. Converting costs a tiny bit of quality, because JPG throws away some detail each time it is saved. So keep the HEIC as your original and send the JPG.</p>
      <h2>How to make your iPhone save JPG</h2>
      <p>Open Settings, then Camera, then Formats, and choose Most Compatible. New photos are then saved as JPG. They take more space, and the photos you already have stay HEIC.</p>
    </>
  ),
};
