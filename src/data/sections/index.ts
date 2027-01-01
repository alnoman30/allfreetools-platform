import type { PageSections } from "../types";
import { developmentSections } from "./development";
import { educationSections } from "./education";
import { financeSections } from "./finance";
import { gameSections } from "./games";
import { generatorSections } from "./generators";
import { healthSections } from "./health";
import { homeSections } from "./home";
import { imageSections } from "./image";
import { marketingSections } from "./marketing";
import { networkSections } from "./network";
import { pdfSections } from "./pdf";
import { securitySections } from "./security";
import { socialSections } from "./social";
import { textSections } from "./text";
import { timeSections } from "./time";
import { unitSections } from "./units";

/** What every finished tool says on its page, by "category/tool". */
export const sections: Record<string, PageSections> = {
  ...developmentSections,
  ...educationSections,
  ...financeSections,
  ...gameSections,
  ...generatorSections,
  ...healthSections,
  ...homeSections,
  ...imageSections,
  ...marketingSections,
  ...networkSections,
  ...pdfSections,
  ...securitySections,
  ...socialSections,
  ...textSections,
  ...timeSections,
  ...unitSections,
};
