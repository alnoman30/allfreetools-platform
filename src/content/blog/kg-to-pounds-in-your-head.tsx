import type { Post } from "./types";

const examples = [
  ["5 kg", "10 + 1 = 11 lb", "11.02 lb"],
  ["20 kg", "40 + 4 = 44 lb", "44.09 lb"],
  ["70 kg", "140 + 14 = 154 lb", "154.32 lb"],
  ["100 kg", "200 + 20 = 220 lb", "220.46 lb"],
];

export const kgToPounds: Post = {
  slug: "kg-to-pounds-in-your-head",
  title: "Kilograms to pounds in your head",
  description: "Double it and add a tenth. The trick is off by less than a quarter of a percent, and it works in the other direction too.",
  date: "2026-12-31",
  minutes: 2,
  category: "unit-converters",
  tools: ["unit-converters/kg-to-lbs", "unit-converters/lbs-to-kg"],
  body: (
    <>
      <p>A suitcase may weigh 23 kg, a gym in Europe labels its plates in kilograms, and your phone is in your bag. This is quick enough to do on the spot.</p>
      <h2>From kilograms to pounds</h2>
      <p>Double the number, then add a tenth of what you got. For 23 kg that is 46, plus 4.6, so about 50.6 pounds. The exact answer is 50.71.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Weight</th>
            <th scope="col">In your head</th>
            <th scope="col">Exact</th>
          </tr>
        </thead>
        <tbody>
          {examples.map(([weight, trick, exact]) => (
            <tr key={weight}>
              <th scope="row">{weight}</th>
              <td>{trick}</td>
              <td>{exact}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Why it works</h2>
      <p>One kilogram is 2.2046 pounds. Doubling gives you 2, and a tenth of that is 0.2. Together that makes 2.2, which is almost the real number.</p>
      <h2>From pounds to kilograms</h2>
      <p>Go the other way: take half, then take a tenth of that away. For 150 pounds that is 75, minus 7.5, so about 67.5 kilograms. The exact answer is 68.04, so this one lands a little low.</p>
      <h2>When close is not close enough</h2>
      <p>For medicine, for shipping and for anything with a hard limit, use the exact number. Our converter shows pounds and ounces as well.</p>
    </>
  ),
};
