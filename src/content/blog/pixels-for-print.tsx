import type { Post } from "./types";

const sizes = [
  ["4 × 6 in", "1200 × 1800", "800 × 1200"],
  ["5 × 7 in", "1500 × 2100", "1000 × 1400"],
  ["8 × 10 in", "2400 × 3000", "1600 × 2000"],
  ["11 × 14 in", "3300 × 4200", "2200 × 2800"],
  ["16 × 20 in", "4800 × 6000", "3200 × 4000"],
];

export const pixelsForPrint: Post = {
  slug: "how-many-pixels-to-print-a-photo",
  title: "How many pixels do you need to print a photo?",
  description: "Multiply the inches by 300. A short table for the usual sizes, and what to do when your photo is too small.",
  date: "2026-12-31",
  minutes: 3,
  category: "image",
  tools: ["image/image-resizer", "image/crop-image", "image/image-upscaler"],
  body: (
    <>
      <p>
        A photo that looks sharp on a phone can come back from the printer soft and blocky. The reason is almost always the same: there were not enough pixels
        for the size of the paper.
      </p>
      <h2>The rule</h2>
      <p>
        Print shops ask for 300 pixels per inch. Multiply both sides of the print by 300, and you know how large the photo has to be. For a 4 × 6 inch print
        that is 1200 × 1800 pixels.
      </p>
      <h2>The usual sizes</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Print</th>
            <th scope="col">Sharp up close</th>
            <th scope="col">Good enough</th>
          </tr>
        </thead>
        <tbody>
          {sizes.map(([print, best, fine]) => (
            <tr key={print}>
              <th scope="row">{print}</th>
              <td>{best}</td>
              <td>{fine}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The last column uses 200 pixels per inch. That is fine for a picture on the wall, because nobody looks at it from a few inches away. The larger the
        print, the further away people stand, and the fewer pixels it needs.
      </p>
      <h2>What your phone gives you</h2>
      <p>A 12 megapixel photo has 4032 × 3024 pixels. At 300 pixels per inch that is enough for about 13 × 10 inches. If you crop half of the photo away, only half of it is left to print, so crop first and count after.</p>
      <h2>When the photo is too small</h2>
      <p>Making it larger in a photo editor only stretches the pixels it has. An upscaler makes a better guess at the missing detail, and that helps with edges and faces. It cannot bring back what the camera never saw, so choose a smaller print when you can.</p>
    </>
  ),
};
