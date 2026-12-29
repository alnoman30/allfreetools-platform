"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Contact, Download, ImagePlus, Link2, Mail, Phone, Type, Wifi, X } from "lucide-react";

import { ColorField, Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { save } from "@/components/image/use-pictures";
import { Button } from "@/components/ui/button";
import { contents, drawQr, loadQr, paintQr, readsBack, type ContentKind, type Fields, type QrLook } from "@/lib/qr/code";
import { cn } from "@/lib/utils";

const kinds = [
  { value: "link", label: "Link", icon: Link2 },
  { value: "text", label: "Text", icon: Type },
  { value: "wifi", label: "Wi-Fi", icon: Wifi },
  { value: "contact", label: "Contact", icon: Contact },
  { value: "email", label: "Email", icon: Mail },
  { value: "phone", label: "Phone", icon: Phone },
] as const;

interface FieldInfo {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "url" | "email" | "tel";
  long?: boolean;
  half?: boolean;
}

const forms: Record<ContentKind, readonly FieldInfo[]> = {
  link: [{ key: "url", label: "Web address", placeholder: "example.com/menu", type: "url" }],
  text: [{ key: "text", label: "Text", placeholder: "Anything you want people to read", long: true }],
  wifi: [
    { key: "name", label: "Network name" },
    { key: "password", label: "Password", placeholder: "Leave empty for an open network" },
  ],
  contact: [
    { key: "first", label: "First name", half: true },
    { key: "last", label: "Last name", half: true },
    { key: "phone", label: "Phone", type: "tel", half: true },
    { key: "email", label: "Email", type: "email", half: true },
    { key: "company", label: "Company", half: true },
    { key: "site", label: "Website", type: "url", half: true },
  ],
  email: [
    { key: "to", label: "Send to", placeholder: "name@example.com", type: "email" },
    { key: "subject", label: "Subject" },
    { key: "body", label: "Message", long: true },
  ],
  phone: [{ key: "number", label: "Phone number", placeholder: "+1 555 010 0199", type: "tel" }],
};

const inks = [
  { value: "#0a2e2d", name: "Ink" },
  { value: "#000000", name: "Black" },
  { value: "#004b49", name: "Petrol" },
  { value: "#1d57b0", name: "Blue" },
  { value: "#a8321a", name: "Red" },
  { value: "#762c82", name: "Purple" },
];

const papers = [
  { value: "#ffffff", name: "White" },
  { value: "transparent", name: "See-through" },
  { value: "#ffc247", name: "Amber" },
  { value: "#dceeec", name: "Mint" },
  { value: "#fbe7e1", name: "Rose" },
];

const example = "https://example.com";

export function QrMaker({ aside }: { aside: React.ReactNode }) {
  const [kind, setKind] = useState<ContentKind>("link");
  const [fields, setFields] = useState<Fields>({});
  const [dots, setDots] = useState<QrLook["dots"]>("square");
  const [color, setColor] = useState(inks[0].value);
  const [background, setBackground] = useState(papers[0].value);
  const [logo, setLogo] = useState<{ url: string; ratio: number; name: string }>();
  const [side, setSide] = useState("1024");
  const [code, setCode] = useState<{ svg?: string; text: string; reads?: boolean }>();
  const logoInput = useRef<HTMLInputElement>(null);

  const typed = contents[kind](fields);
  const text = typed || example;

  useEffect(() => {
    let current = true;
    void loadQr().then(async () => {
      const svg = drawQr(text, { dots, color, background, logo });
      if (!current) return;
      setCode((old) => ({ svg, text, reads: old?.reads }));
      const reads = svg ? await readsBack(svg, text).catch(() => false) : false;
      if (current) setCode({ svg, text, reads });
    });
    return () => {
      current = false;
    };
  }, [text, dots, color, background, logo]);

  const name = `qr-code-${kind}`;
  const usable = Boolean(typed && code?.svg && code.text === text);

  async function savePng() {
    if (!code?.svg) return;
    const { canvas } = await paintQr(code.svg, Number(side));
    canvas.toBlob((blob) => blob && save(blob, `${name}.png`), "image/png");
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
      <div className="rounded-panel border border-input bg-card p-5 md:p-6">
        <div role="group" aria-label="What the code holds" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {kinds.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className={cn(
                "flex h-19 flex-col items-center justify-center gap-2 rounded-control border text-sm font-medium transition-colors duration-120",
                kind === value ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
              )}
            >
              <Icon aria-hidden className="size-5.5" strokeWidth={1.75} />
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4">
          {forms[kind].map((field) => (
            <TextField key={kind + field.key} info={field} value={fields[field.key] ?? ""} onChange={(value) => setFields({ ...fields, [field.key]: value })} />
          ))}
          {kind === "wifi" && (
            <div className="col-span-2">
              <ToggleRow label="Hidden network" note="Turn on when the name does not show up in the list." checked={Boolean(fields.hidden)} onChange={(on) => setFields({ ...fields, hidden: on ? "1" : "" })} />
            </div>
          )}
        </div>

        <div className="mt-6 border-t pt-5">
          <div>
            <Setting title="Dots" hint={dots === "square" ? undefined : "Phone cameras read this style. Some older scanners only read square dots."}>
              <Segmented
                label="Dots"
                value={dots}
                onChange={setDots}
                options={[
                  { value: "square", label: "Square" },
                  { value: "round", label: "Rounded" },
                  { value: "circle", label: "Circles" },
                ]}
                className="max-w-90"
              />
            </Setting>
          </div>
          <div className="mt-5 grid gap-5 border-t pt-5 sm:grid-cols-2 sm:gap-6">
            <div>
              <Setting title="Code color">
                <ColorField label="Code color" value={color} onChange={setColor} colors={inks} />
              </Setting>
            </div>
            <div>
              <Setting title="Background">
                <ColorField label="Background" value={background} onChange={setBackground} colors={papers} />
              </Setting>
            </div>
          </div>
          <div className="mt-5 border-t pt-5">
            <Setting title="Logo in the middle">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" className="min-w-0" onClick={() => logoInput.current?.click()}>
                  <ImagePlus strokeWidth={1.75} />
                  <span className="max-w-50 truncate">{logo ? logo.name : "Choose a logo"}</span>
                </Button>
                {logo && (
                  <Button variant="ghost" onClick={() => setLogo(undefined)}>
                    <X />
                    Remove
                  </Button>
                )}
              </div>
              <input
                ref={logoInput}
                type="file"
                hidden
                accept="image/png,image/svg+xml,image/webp,image/jpeg"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) setLogo(await readLogo(file).catch(() => undefined));
                }}
              />
            </Setting>
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-6">
        <div className="rounded-panel border border-input bg-card p-5">
          <div className={cn("grid aspect-square place-items-center overflow-hidden rounded-control border", background === "transparent" ? "checkers" : "bg-background")}>
            {code?.svg ? (
              <div
                role="img"
                aria-label={typed ? "Your QR code" : "Example QR code"}
                // Made by drawQr from numbers, chosen colors and a data address.
                dangerouslySetInnerHTML={{ __html: code.svg }}
                className={cn("size-full transition-opacity duration-120 [&>svg]:size-full", !typed && "opacity-25")}
              />
            ) : (
              <p className="px-6 text-center text-muted-foreground">{code ? "This is too much text for one code. Shorten it a little." : "Getting ready…"}</p>
            )}
          </div>
          <p role="status" className="mt-4 flex min-h-11 items-start gap-2 text-sm">
            {!typed ? (
              <span className="text-muted-foreground">This is an example. Fill in the form and your own code appears here.</span>
            ) : code?.svg && code.reads === false ? (
              <>
                <CircleAlert aria-hidden className="size-5 shrink-0 text-error" strokeWidth={1.75} />
                <span className="text-error">This code would be hard to scan. Use a darker code color on a lighter background.</span>
              </>
            ) : code?.svg && code.reads ? (
              <>
                <CircleCheck aria-hidden className="size-5 shrink-0 text-success" strokeWidth={1.75} />
                <span>
                  <span className="font-medium text-success">Easy to read.</span> We read the finished code back and got your {kind === "link" ? "link" : "details"}.
                </span>
              </>
            ) : null}
          </p>
          <Segmented
            label="PNG size"
            value={side}
            onChange={setSide}
            options={[
              { value: "512", label: "512 px" },
              { value: "1024", label: "1024 px" },
              { value: "2048", label: "2048 px" },
            ]}
            className="mt-3"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button className="h-12" disabled={!usable} onClick={savePng}>
              <Download />
              PNG
            </Button>
            <Button
              variant="outline"
              className="h-12"
              disabled={!usable}
              onClick={() => code?.svg && save(new Blob([code.svg], { type: "image/svg+xml" }), `${name}.svg`)}
            >
              <Download />
              SVG
            </Button>
          </div>
          <p className="mt-3 text-sm text-tertiary">Choose SVG for print: it stays sharp at any size.</p>
        </div>
        <div className="mt-5">{aside}</div>
      </div>
    </div>
  );
}

function TextField({ info, value, onChange }: { info: FieldInfo; value: string; onChange: (value: string) => void }) {
  const id = useId();
  const style = "w-full rounded-control border border-input bg-background px-3 transition-colors duration-120 placeholder:text-tertiary placeholder:opacity-100 hover:border-brand-line";
  return (
    <div className={info.half ? "max-sm:col-span-2" : "col-span-2"}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {info.label}
      </label>
      {info.long ? (
        <textarea id={id} rows={3} value={value} placeholder={info.placeholder} onChange={(event) => onChange(event.target.value)} className={cn(style, "resize-y py-2.5")} />
      ) : (
        <input
          id={id}
          type={info.type === "url" ? "text" : (info.type ?? "text")}
          inputMode={info.type}
          autoComplete="off"
          autoCapitalize={info.type ? "none" : undefined}
          spellCheck={false}
          value={value}
          placeholder={info.placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(style, "h-12")}
        />
      )}
    </div>
  );
}

/** Puts the logo inside the SVG itself, small enough to keep the file light. */
async function readLogo(file: File) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  await image.decode();
  const [w, h] = [image.naturalWidth || 400, image.naturalHeight || 400];
  const scale = Math.min(file.type === "image/svg+xml" ? 10 : 1, 400 / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(image.src);
  return { url: canvas.toDataURL("image/png"), ratio: w / h, name: file.name };
}
