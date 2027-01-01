import dynamic from "next/dynamic";

import type { Tool } from "@/data/types";
import { toolId } from "@/lib/tools";

import { FileWorkspace } from "./file-workspace";
import { FormWorkspace } from "./form-workspace";
import { TextWorkspace } from "./text-workspace";

/** Finished tools. Each is a download of its own, so a page only loads its tool. */
const apps: Record<string, React.ComponentType> = {
  "image/image-compressor": dynamic(() => import("@/components/image/tools/compressor").then((m) => m.Compressor)),
  "image/image-resizer": dynamic(() => import("@/components/image/tools/resizer").then((m) => m.Resizer)),
  "image/png-to-jpg": dynamic(() => import("@/components/image/tools/converter").then((m) => m.PngToJpg)),
  "image/jpg-to-png": dynamic(() => import("@/components/image/tools/converter").then((m) => m.JpgToPng)),
  "image/webp-to-png": dynamic(() => import("@/components/image/tools/converter").then((m) => m.WebpToPng)),
  "image/heic-to-jpg": dynamic(() => import("@/components/image/tools/converter").then((m) => m.HeicToJpg)),
  "image/crop-image": dynamic(() => import("@/components/image/tools/cropper").then((m) => m.Cropper)),
  "generators/flip-a-coin": dynamic(() => import("@/components/coin/flip-a-coin").then((m) => m.FlipACoin)),
  "generators/qr-code-generator": dynamic(() => import("@/components/image/tools/qr-maker").then((m) => m.QrMaker)),
  "generators/yes-or-no-wheel": dynamic(() => import("@/components/generators/yes-or-no-wheel").then((m) => m.YesOrNoWheel)),
  "generators/random-number-wheel": dynamic(() => import("@/components/generators/random-number-wheel").then((m) => m.RandomNumberWheel)),
  "generators/icebreaker-questions-generator": dynamic(() => import("@/components/generators/icebreaker").then((m) => m.Icebreaker)),
  "generators/would-you-rather-questions": dynamic(() => import("@/components/generators/would-you-rather").then((m) => m.WouldYouRather)),
  "generators/fantasy-name-generator": dynamic(() => import("@/components/generators/fantasy-names").then((m) => m.FantasyNames)),
  "generators/nickname-generator": dynamic(() => import("@/components/generators/nicknames").then((m) => m.Nicknames)),
  "generators/random-object-generator": dynamic(() => import("@/components/generators/random-objects").then((m) => m.RandomObjects)),
  "unit-converters/kg-to-lbs": dynamic(() => import("@/components/units/kg-to-lbs").then((m) => m.KgToLbs)),
  "unit-converters/lbs-to-kg": dynamic(() => import("@/components/units/lbs-to-kg").then((m) => m.LbsToKg)),
  "unit-converters/mm-to-inches": dynamic(() => import("@/components/units/length").then((m) => m.MmToInches)),
  "unit-converters/cm-to-inches": dynamic(() => import("@/components/units/length").then((m) => m.CmToInches)),
  "unit-converters/celsius-to-fahrenheit": dynamic(() => import("@/components/units/temperature").then((m) => m.CelsiusToFahrenheit)),
  "unit-converters/fahrenheit-to-celsius": dynamic(() => import("@/components/units/temperature").then((m) => m.FahrenheitToCelsius)),
  "business-finance/401k-calculator": dynamic(() => import("@/components/money/plan-401k").then((m) => m.Plan401k)),
  "business-finance/amortization-calculator": dynamic(() => import("@/components/money/amortization").then((m) => m.AmortizationCalculator)),
  "business-finance/budget-calculator": dynamic(() => import("@/components/money/budget").then((m) => m.BudgetCalculator)),
  "business-finance/discount-calculator": dynamic(() => import("@/components/money/discount").then((m) => m.DiscountCalculator)),
  "business-finance/future-value-calculator": dynamic(() => import("@/components/money/future-value").then((m) => m.FutureValue)),
  "business-finance/loan-calculator": dynamic(() => import("@/components/money/loan").then((m) => m.LoanCalculator)),
  "business-finance/tip-calculator": dynamic(() => import("@/components/money/tip").then((m) => m.TipCalculator)),
  "date-time/age-calculator": dynamic(() => import("@/components/time/age-calculator").then((m) => m.AgeCalculator)),
  "date-time/countdown-to-christmas": dynamic(() => import("@/components/time/christmas").then((m) => m.Christmas)),
  "date-time/hours-calculator": dynamic(() => import("@/components/time/hours-calculator").then((m) => m.HoursCalculator)),
  "date-time/military-time-converter": dynamic(() => import("@/components/time/military-time").then((m) => m.MilitaryTime)),
  "date-time/stopwatch": dynamic(() => import("@/components/time/stopwatch").then((m) => m.Stopwatch)),
  "date-time/time-calculator": dynamic(() => import("@/components/time/time-calculator").then((m) => m.TimeCalculator)),
  "date-time/time-card-calculator": dynamic(() => import("@/components/time/time-card").then((m) => m.TimeCard)),
  "fun-games/2048-game": dynamic(() => import("@/components/games/game-2048").then((m) => m.Game2048)),
  "fun-games/cps-test": dynamic(() => import("@/components/games/cps-test").then((m) => m.CpsTest)),
  "fun-games/magic-8-ball": dynamic(() => import("@/components/games/magic-ball").then((m) => m.MagicBall)),
  "fun-games/snake-game": dynamic(() => import("@/components/games/snake-game").then((m) => m.SnakeGame)),
  "fun-games/tic-tac-toe": dynamic(() => import("@/components/games/tic-tac-toe").then((m) => m.TicTacToe)),
  "home-auto-diy/square-footage-calculator": dynamic(() => import("@/components/home/square-footage").then((m) => m.SquareFootage)),
  "home-auto-diy/gravel-calculator": dynamic(() => import("@/components/home/gravel").then((m) => m.GravelCalculator)),
  "home-auto-diy/roofing-calculator": dynamic(() => import("@/components/home/roofing").then((m) => m.RoofingCalculator)),
  "home-auto-diy/board-foot-calculator": dynamic(() => import("@/components/home/board-foot").then((m) => m.BoardFoot)),
  "text/character-counter": dynamic(() => import("@/components/text/character-counter").then((m) => m.CharacterCounter)),
  "text/syllable-counter": dynamic(() => import("@/components/text/syllable-counter").then((m) => m.SyllableCounter)),
  "text/cursive-text-generator": dynamic(() => import("@/components/text/cursive-text").then((m) => m.CursiveText)),
  "text/bold-text-generator": dynamic(() => import("@/components/text/bold-text").then((m) => m.BoldText)),
  "text/morse-code-translator": dynamic(() => import("@/components/text/morse-code").then((m) => m.MorseCode)),
  "text/binary-translator": dynamic(() => import("@/components/text/binary-code").then((m) => m.BinaryCode)),
  "text/nato-phonetic-alphabet-converter": dynamic(() => import("@/components/text/nato-alphabet").then((m) => m.NatoAlphabet)),
  "text/invisible-character": dynamic(() => import("@/components/text/invisible-character").then((m) => m.InvisibleCharacter)),
  "social-media/discord-timestamp-generator": dynamic(() => import("@/components/social/discord-timestamp").then((m) => m.DiscordTimestamp)),
  "social-media/instagram-fonts": dynamic(() => import("@/components/social/instagram-fonts").then((m) => m.InstagramFonts)),
  "education/gpa-calculator": dynamic(() => import("@/components/education/gpa").then((m) => m.GpaCalculator)),
  "education/multiplication-chart": dynamic(() => import("@/components/education/multiplication").then((m) => m.MultiplicationChart)),
  "education/typing-test": dynamic(() => import("@/components/education/typing-test").then((m) => m.TypingTest)),
  "health-fitness/tdee-calculator": dynamic(() => import("@/components/health/tdee").then((m) => m.Tdee)),
  "health-fitness/macro-calculator": dynamic(() => import("@/components/health/macro").then((m) => m.MacroCalculator)),
  "health-fitness/water-intake-calculator": dynamic(() => import("@/components/health/water").then((m) => m.WaterIntake)),
  "health-fitness/one-rep-max-calculator": dynamic(() => import("@/components/health/one-rep-max").then((m) => m.OneRepMax)),
  "health-fitness/sleep-calculator": dynamic(() => import("@/components/health/sleep").then((m) => m.SleepCalculator)),
  "health-fitness/period-calculator": dynamic(() => import("@/components/health/period").then((m) => m.PeriodCalculator)),
  "health-fitness/ovulation-calculator": dynamic(() => import("@/components/health/ovulation").then((m) => m.OvulationCalculator)),
  "health-fitness/reaction-time-test": dynamic(() => import("@/components/health/reaction-time").then((m) => m.ReactionTime)),
  "development/binary-to-decimal": dynamic(() => import("@/components/code/binary-to-decimal").then((m) => m.BinaryToDecimal)),
  "development/xml-formatter": dynamic(() => import("@/components/code/xml-formatter").then((m) => m.XmlFormatter)),
  "pdf/merge-pdf": dynamic(() => import("@/components/pdf/merge-pdf").then((m) => m.MergePdf)),
  "security/caesar-cipher": dynamic(() => import("@/components/security/caesar-cipher").then((m) => m.CaesarCipher)),
  "marketing/cpm-calculator": dynamic(() => import("@/components/marketing/cpm").then((m) => m.CpmCalculator)),
  "network-web/keyboard-tester": dynamic(() => import("@/components/keyboard/keyboard-tester").then((m) => m.KeyboardTester)),
  "image/image-upscaler": dynamic(() => import("@/components/image/tools/upscaler").then((m) => m.Upscaler)),
  "image/background-remover": dynamic(() => import("@/components/image/tools/background-remover").then((m) => m.BackgroundRemover)),
  "image/watermark-image": dynamic(() => import("@/components/image/tools/watermarker").then((m) => m.Watermarker)),
};

/** Picks the workspace a tool needs. Add a finished tool to `apps` above. */
export function Workspace({ tool }: { tool: Tool }) {
  const App = apps[toolId(tool)];
  return App ? <App /> : <Placeholder tool={tool} />;
}

function Placeholder({ tool }: { tool: Tool }) {
  if (tool.workspace === "text") return <TextWorkspace tool={tool} />;
  if (tool.workspace === "form" || tool.workspace === "play" || !tool.accepts.length) return <FormWorkspace tool={tool} />;
  return <FileWorkspace tool={tool} />;
}
