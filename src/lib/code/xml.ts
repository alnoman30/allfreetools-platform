/**
 * Reads XML, finds what is wrong with it, and writes it again with a tidy layout.
 *
 * Written for this site because the parser of a browser stops at the first mistake, says little
 * about it, and forgets how things were typed. This one remembers where everything stands, so
 * quotes, entities and CDATA come out exactly as they went in, and most mistakes can be mended.
 */

export type NodeKind = "element" | "text" | "cdata" | "comment" | "pi" | "doctype";

export interface XmlNode {
  kind: NodeKind;
  /** Where it stands in the source. */
  start: number;
  end: number;
  parent?: XmlNode;
  /** Only for elements. */
  name: string;
  /** As typed, such as `id="7"`. */
  attributes: readonly string[];
  children: XmlNode[];
  /** Written as <a/>. */
  short: boolean;
}

export type Edit = readonly [start: number, end: number, text: string];

export interface Problem {
  /** The same mistake in several places is one problem. */
  kind: string;
  at: number;
  length: number;
  title: string;
  help: string;
  count: number;
  /** Nothing can be written before this is mended. */
  stops?: boolean;
  /** Worth knowing, but the XML is not broken. */
  note?: boolean;
  /** Another place that belongs to it, such as the tag that was never closed. */
  other?: { at: number; text: string };
  fix?: { label: string; done: string; edits: Edit[] };
}

export interface Xml {
  source: string;
  nodes: XmlNode[];
  problems: Problem[];
  elements: number;
  /** How many elements are inside of each other. */
  deepest: number;
}

const START = "[:A-Z_a-z\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2FF}\\u{370}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}\\u{200D}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}]";
const NAME = `${START}(?:${START}|[-.0-9\\u{B7}\\u{300}-\\u{36F}\\u{203F}\\u{2040}])*`;
const nameHere = new RegExp(NAME, "uy");
const closing = new RegExp(`</(${NAME})[ \\t\\n]*`, "uy");
const reference = new RegExp(`&(?:#[0-9]+;|#x[0-9a-fA-F]+;|(${NAME});)?`, "gu");
const spaceHere = /[ \t\n]*/y;
/** What can neither be a name nor end a tag. */
const stray = new RegExp(`(?:(?!${START}|/>)[^\\s<>])+`, "uy");
const bareValue = /(?:[^\s>"'<=`/]|\/(?!>))+/y;
const forbidden = /[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g;

const declaration = /^<\?xml\s+version\s*=\s*(?:"1\.\d+"|'1\.\d+')(?:\s+encoding\s*=\s*(?:"[A-Za-z][\w.-]*"|'[A-Za-z][\w.-]*'))?(?:\s+standalone\s*=\s*(?:"(?:yes|no)"|'(?:yes|no)'))?\s*\?>$/;

const MOST_LEVELS = 1000;
const known = new Set(["amp", "lt", "gt", "quot", "apos"]);
/** HTML signs that people paste into XML, and their numbers. */
const htmlSigns: Record<string, number> = {
  nbsp: 160, iexcl: 161, cent: 162, pound: 163, yen: 165, sect: 167, uml: 168, copy: 169, laquo: 171, shy: 173, reg: 174, deg: 176, plusmn: 177, acute: 180, micro: 181, para: 182, middot: 183, raquo: 187, frac14: 188, frac12: 189, frac34: 190, iquest: 191,
  Agrave: 192, Aacute: 193, Acirc: 194, Atilde: 195, Auml: 196, Aring: 197, AElig: 198, Ccedil: 199, Egrave: 200, Eacute: 201, Ecirc: 202, Euml: 203, Iacute: 205, Ntilde: 209, Oacute: 211, Ocirc: 212, Ouml: 214, times: 215, Oslash: 216, Uacute: 218, Uuml: 220, szlig: 223,
  agrave: 224, aacute: 225, acirc: 226, atilde: 227, auml: 228, aring: 229, aelig: 230, ccedil: 231, egrave: 232, eacute: 233, ecirc: 234, euml: 235, igrave: 236, iacute: 237, icirc: 238, iuml: 239, ntilde: 241, ograve: 242, oacute: 243, ocirc: 244, otilde: 245, ouml: 246, divide: 247, oslash: 248, ugrave: 249, uacute: 250, ucirc: 251, uuml: 252,
  ndash: 8211, mdash: 8212, lsquo: 8216, rsquo: 8217, sbquo: 8218, ldquo: 8220, rdquo: 8221, bdquo: 8222, bull: 8226, hellip: 8230, euro: 8364, trade: 8482, larr: 8592, uarr: 8593, rarr: 8594, darr: 8595, ne: 8800, le: 8804, ge: 8805,
};
/** Tags that HTML leaves open. */
const openInHtml = new Set(["br", "hr", "img", "input", "meta", "link", "area", "base", "col", "embed", "source", "track", "wbr"]);

const tag = (name: string) => `<${name}>`;

/** How many letters have to change to get from one name to the other. Only for short names. */
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2 || a.length > 60) return 9;
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Line ends of Windows and old Macs become plain ones, as the rules for XML ask for. */
export const plain = (text: string) => text.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");

class Stop extends Error {}

export function readXml(source: string): Xml {
  const nodes: XmlNode[] = [];
  const problems = new Map<string, Problem>();
  const open: XmlNode[] = [];
  const prefixes = new Map<string, number>([["xml", 1], ["xmlns", 1]]);
  const declared: string[][] = [];
  const entities = new Set<string>();
  let anyEntity = false;
  let elements = 0;
  let deepest = 0;
  let at = 0;

  /** A mistake that does not keep us from reading on. */
  function report(problem: Omit<Problem, "count" | "fix">, fix?: { label: string; done: string }, ...edits: Edit[]) {
    const before = problems.get(problem.kind);
    if (before) {
      before.count++;
      before.fix?.edits.push(...edits);
    } else problems.set(problem.kind, { ...problem, count: 1, ...(fix && { fix: { ...fix, edits } }) });
  }
  function stop(problem: Omit<Problem, "count" | "fix" | "stops">, fix?: { label: string; done: string }, ...edits: Edit[]): never {
    problems.set(problem.kind, { ...problem, count: 1, stops: true, ...(fix && { fix: { ...fix, edits } }) });
    throw new Stop();
  }

  function add(kind: NodeKind, start: number, end: number): XmlNode {
    const parent = open.at(-1);
    const node: XmlNode = { kind, start, end, parent, name: "", attributes: none, children: [], short: false };
    (parent?.children ?? nodes).push(node);
    return node;
  }

  /** Every & has to begin a sign such as &amp; that somebody knows. */
  function checkReferences(start: number, end: number) {
    if (source.indexOf("&", start) >= end || source.indexOf("&", start) < 0) return;
    for (const match of source.slice(start, end).matchAll(reference)) {
      const place = start + match.index;
      const name = match[1];
      if (match[0] === "&") {
        report({ kind: "ampersand", at: place, length: 1, title: "An & stands alone", help: "In XML, & begins a sign such as &lt;. A plain & in a text or a link has to be written as &amp;." }, { label: "Write & as &amp;", done: "& written as &amp;" }, [place, place + 1, "&amp;"]);
      } else if (name && !known.has(name) && !entities.has(name) && !anyEntity) {
        const sign = htmlSigns[name];
        report(
          { kind: `sign-${sign ? "html" : name}`, at: place, length: match[0].length, title: `XML does not know ${match[0]}`, help: sign ? "It is a sign from HTML. XML only knows &amp;, &lt;, &gt;, &quot; and &apos;. All others are written with their number." : "XML only knows &amp;, &lt;, &gt;, &quot; and &apos;, unless the file says what a sign stands for. If it is a plain &, write it as &amp;." },
          sign ? { label: "Write it with its number", done: "HTML signs written with their numbers" } : { label: "Write & as &amp;", done: "& written as &amp;" },
          sign ? [place, place + match[0].length, `&#${sign};`] : [place, place + 1, "&amp;"],
        );
      } else if (!name) {
        const code = match[0][2] === "x" ? parseInt(match[0].slice(3), 16) : Number(match[0].slice(2, -1));
        if (!(code === 9 || code === 10 || code === 13 || (code >= 32 && code < 0xd800) || (code >= 0xe000 && code < 0xfffe) || (code >= 0x10000 && code <= 0x10ffff)))
          report({ kind: "code", at: place, length: match[0].length, title: `${match[0]} is not allowed`, help: "Control signs cannot be in XML, not even with their number." }, { label: "Take it out", done: "Forbidden signs taken out" }, [place, place + match[0].length, ""]);
      }
    }
  }

  function readText(start: number, end: number) {
    add("text", start, end);
    const inside = open.length > 0;
    const text = source.slice(start, end);
    if (!inside) {
      const lead = text.search(/[^ \t\n]/);
      if (lead < 0) return;
      const length = text.trimEnd().length - lead;
      report(
        { kind: "outside", at: start + lead, length: Math.min(length, 40), title: "There is text outside of the tags", help: "Everything has to be inside of one outer tag. Text in front of it often comes from a log or an email." },
        { label: "Take it out", done: "Text outside of the tags taken out" },
        [start + lead, start + lead + length, ""],
      );
      return;
    }
    checkReferences(start, end);
    for (let place = text.indexOf("]]>"); place >= 0; place = text.indexOf("]]>", place + 3)) {
      report({ kind: "brackets", at: start + place, length: 3, title: "]]> is not allowed in a text", help: "These three signs end a CDATA part, so a text has to write the last one as &gt;." }, { label: "Write it as ]]&gt;", done: "]]> written as ]]&gt;" }, [start + place, start + place + 3, "]]&gt;"]);
    }
  }

  /** Reads what stands between < and > after the name. Returns the attributes as they were typed. */
  function readAttributes(start: number, name: string) {
    const attributes: string[] = [];
    const names = new Set<string>();
    for (;;) {
      spaceHere.lastIndex = at;
      spaceHere.exec(source);
      const spaced = spaceHere.lastIndex > at;
      at = spaceHere.lastIndex;
      const sign = source[at];
      if (sign === ">" || (sign === "/" && source[at + 1] === ">")) return attributes;
      if (sign === undefined || sign === "<") {
        const end = source.slice(start, at).trimEnd().length + start;
        stop({ kind: "tag-open", at: start, length: Math.min(end - start, 60), title: `The tag <${name} has no end`, help: sign ? "Another tag begins before this one is closed with >." : "The XML stops in the middle of a tag. Maybe a part was not copied." }, { label: "Add the >", done: `The > of <${name}> added` }, [end, end, ">"]);
      }
      nameHere.lastIndex = at;
      const attribute = nameHere.exec(source)?.[0];
      if (!attribute) {
        stray.lastIndex = at;
        const signs = stray.exec(source)?.[0] ?? sign;
        stop({ kind: "tag-sign", at, length: signs.length, title: `${signs.length > 20 ? "Something" : `“${signs}”`} does not belong here`, help: `Inside of <${name}> there can only be names with a value, such as id="7".` }, { label: "Take it out", done: signs.length > 20 ? "Signs without a meaning taken out" : `“${signs}” taken out` }, [at, at + signs.length, ""]);
      }
      if (!spaced) report({ kind: "gap", at, length: attribute.length, title: "A space is missing", help: "There has to be a space between two attributes." }, { label: "Add the space", done: "Missing spaces added" }, [at, at, " "]);
      const begin = at;
      at = nameHere.lastIndex;
      if (names.has(attribute)) report({ kind: `twice-${attribute}`, at: begin, length: attribute.length, title: `${attribute} is there twice`, help: `A tag can have each attribute only once. Take one of them out of <${name}>.` });
      names.add(attribute);
      spaceHere.lastIndex = at;
      spaceHere.exec(source);
      if (source[spaceHere.lastIndex] !== "=") {
        report({ kind: "no-value", at: begin, length: attribute.length, title: `${attribute} has no value`, help: "HTML allows that, but in XML every attribute needs a value in quotes." }, { label: `Write ${attribute}="${attribute}"`, done: "Missing values added" }, [at, at, `="${attribute}"`]);
        attributes.push(attribute);
        continue;
      }
      spaceHere.lastIndex++;
      spaceHere.exec(source);
      at = spaceHere.lastIndex;
      const quote = source[at];
      if (quote === '"' || quote === "'") {
        const close = source.indexOf(quote, at + 1);
        const value = close < 0 ? source.slice(at + 1) : source.slice(at + 1, close);
        const less = value.indexOf("<");
        // If the value runs into other tags, and the next quote opens another value, its own was forgotten.
        if (close < 0 || (/=\s*$/.test(value) && (less >= 0 || (/\s[^\s=]+\s*=\s*$/.test(value) && !/[\s/>]/.test(source[close + 1] ?? ">"))))) {
          const length = (value + quote).search(/\s+[^\s=<>"']+\s*=\s*["']|\/?>|[<\n]/);
          const end = at + 1 + (length < 0 ? value.trimEnd().length : length);
          stop({ kind: "quote", at, length: Math.max(1, Math.min(60, end - at)), title: `A quote is missing after ${attribute}`, help: `The value begins with ${quote} and has to end with ${quote}, too.` }, { label: "Add the quote", done: `Quote of ${attribute} added` }, [end, end, quote]);
        }
        for (let place = less; place >= 0; place = value.indexOf("<", place + 1)) {
          report({ kind: "less-value", at: at + 1 + place, length: 1, title: "A < stands in a value", help: "Inside of quotes, < has to be written as &lt;." }, { label: "Write < as &lt;", done: "< written as &lt;" }, [at + 1 + place, at + 2 + place, "&lt;"]);
        }
        checkReferences(at + 1, close);
        attributes.push(`${attribute}=${quote}${value}${quote}`);
        at = close + 1;
      } else {
        bareValue.lastIndex = at;
        const value = bareValue.exec(source)?.[0];
        if (!value) stop({ kind: "no-value", at: begin, length: at - begin, title: `${attribute} has no value`, help: "After the = there has to be a value in quotes." }, { label: `Write ${attribute}=""`, done: "Missing values added" }, [at, at, '""']);
        const curly = /^[“”„‟″‘’‚‛]/.test(value);
        if (curly) {
          // “two words” has a space in it, so it goes up to the other curly quote.
          const end = source.slice(at + 1).search(/[“”‟″‘’‛]/);
          const stretch = end < 0 || /[<>]/.test(source.slice(at, at + 1 + end)) ? value.length : end + 2;
          const inner = source.slice(at + 1, at + stretch).replace(/[“”‟″‘’‛]$/, "");
          report({ kind: "curly", at, length: stretch, title: "Curly quotes around a value", help: "Word and many chats change straight quotes into curly ones. XML only takes \" and '." }, { label: "Make them straight", done: "Curly quotes made straight" }, [at, at + stretch, `"${inner.replaceAll('"', "&quot;")}"`]);
          attributes.push(`${attribute}=${source.slice(at, at + stretch)}`);
          at += stretch;
        } else {
          report({ kind: "bare", at, length: value.length, title: `The value of ${attribute} has no quotes`, help: "HTML allows that, but in XML every value needs quotes around it." }, { label: "Add the quotes", done: "Missing quotes added" }, [at, at + value.length, `"${value}"`]);
          checkReferences(at, at + value.length);
          attributes.push(`${attribute}=${value}`);
          at += value.length;
        }
      }
    }
  }

  function readElement(name: string) {
    const start = at;
    at += 1 + name.length;
    const attributes = readAttributes(start, name);
    if (!open.length && nodes.some(({ kind }) => kind === "element")) {
      const first = nodes.find(({ kind }) => kind === "element")!;
      report({ kind: "roots", at: start, length: name.length + 1, title: "There is more than one outer tag", help: `XML has exactly one tag around everything. Here ${tag(first.name)} ends, and ${tag(name)} begins next to it.` }, { label: "Put <root> around all of it", done: "<root> put around everything" }, [first.start, first.start, "<root>\n"], [source.length, source.length, "\n</root>"]);
    }
    const node = add("element", start, at);
    node.name = name;
    node.attributes = attributes;
    elements++;

    const own: string[] = [];
    for (const attribute of attributes) if (attribute.startsWith("xmlns:")) own.push(attribute.slice(6, attribute.indexOf("=")));
    for (const prefix of own) prefixes.set(prefix, (prefixes.get(prefix) ?? 0) + 1);
    for (const full of [name, ...attributes]) {
      const word = full.split("=", 1)[0].trimEnd();
      const colon = word.indexOf(":");
      if (colon < 0) continue;
      if (!/^[^:]+:[^:]+$/.test(word)) {
        report({ kind: "colon", at: start, length: name.length + 1, note: true, title: `The colon in ${word} is in the wrong place`, help: "A name can have one colon, with a prefix in front of it and a name behind it, such as xs:element. Many programs refuse anything else." });
        continue;
      }
      const prefix = word.slice(0, colon);
      if (!prefixes.get(prefix)) report({ kind: `prefix-${prefix}`, at: start, length: name.length + 1, note: true, title: `Nothing says what ${prefix}: stands for`, help: `The layout is fine, but many programs refuse it. The outer tag needs xmlns:${prefix}="…", with the address from the rules of this format. It may be missing because this is only a part of a file.` });
    }

    if (source[at] === "/") {
      at += 2;
      node.short = true;
      node.end = at;
      deepest = Math.max(deepest, open.length + 1);
      for (const prefix of own) prefixes.set(prefix, prefixes.get(prefix)! - 1);
      return;
    }
    at++;
    open.push(node);
    declared.push(own);
    deepest = Math.max(deepest, open.length);
    if (open.length > MOST_LEVELS) stop({ kind: "deep", at: start, length: name.length + 1, title: "It is too deep", help: `More than ${MOST_LEVELS.toLocaleString("en-US")} tags are inside of each other. Nobody could read that, whatever the layout.` });
  }

  /** A closing tag that does not fit, or the end of the source. Finds out what was meant. */
  function mismatch(start: number, name?: string): never {
    const top = open.at(-1);
    const close = (node: XmlNode) => `</${node.name}>`;
    if (!top) {
      return stop({ kind: "extra", at: start, length: name!.length + 3, title: `</${name}> closes nothing`, help: `There is no open ${tag(name!)} at this place.` }, { label: "Take it out", done: `</${name}> taken out` }, [start, source.indexOf(">", start) + 1, ""]);
    }
    const line = lineOf(source, top.start);
    const other = { at: top.start, text: `${tag(top.name)} begins in line ${line}` };
    const html = openInHtml.has(top.name.toLowerCase()) && (/<html[\s>]/i.test(source) || ["br", "hr", "img", "input", "meta"].includes(top.name.toLowerCase()));
    if (html) {
      const end = top.children[0]?.start ?? (name === undefined ? source.length : start);
      return stop({ kind: "html", at: top.start, length: top.name.length + 1, title: `${tag(top.name)} is never closed`, help: `HTML allows that, but in XML a tag without a partner ends with a slash: <${top.name}/>.` }, { label: "Add the slash", done: `Slash added to ${tag(top.name)}` }, [end - 1, end - 1, "/"]);
    }
    if (name !== undefined) {
      const length = name.length + 3;
      if (top.name.toLowerCase() === name.toLowerCase()) {
        return stop({ kind: "case", at: start, length, title: `</${name}> and ${tag(top.name)} are not the same`, help: "XML sees a difference between large and small letters.", other }, { label: `Write ${close(top)}`, done: `</${name}> changed to ${close(top)}` }, [start + 2, start + 2 + name.length, top.name]);
      }
      const place = open.findLastIndex((node) => node.name === name);
      if (place < 0) {
        if (distance(top.name, name) <= Math.min(2, Math.floor(top.name.length / 2))) {
          return stop({ kind: "typo", at: start, length, title: `</${name}> does not fit to ${tag(top.name)}`, help: "It looks like a typing mistake.", other }, { label: `Write ${close(top)}`, done: `</${name}> changed to ${close(top)}` }, [start + 2, start + 2 + name.length, top.name]);
        }
        return stop({ kind: "extra", at: start, length, title: `</${name}> closes nothing`, help: `There is no open ${tag(name)}. The tag that is open here is ${tag(top.name)}.`, other }, { label: "Take it out", done: `</${name}> taken out` }, [start, source.indexOf(">", start) + 1, ""]);
      }
    }
    // The tag was forgotten. If it holds a text, it most likely ends right behind it.
    const first = top.children.find((child) => child.kind !== "comment");
    const written = first?.kind === "text" && /[^ \t\n]/.test(source.slice(first.start, first.end));
    const end = written ? first.start + source.slice(first.start, first.end).trimEnd().length : name === undefined ? source.trimEnd().length : start;
    return stop(
      { kind: "unclosed", at: top.start, length: top.name.length + 1, title: `${tag(top.name)} is never closed`, help: name === undefined ? "The XML ends before this tag does. Maybe a part was not copied." : `</${name}> comes in line ${lineOf(source, start)}, but ${tag(top.name)} is still open then.` },
      { label: `Add ${close(top)}`, done: `${close(top)} added` },
      [end, end, close(top)],
    );
  }

  function readDoctype(start: number) {
    // The part in square brackets has tags and quotes of its own.
    let inside = false;
    let place = start + 9;
    for (; place < source.length; place++) {
      const sign = source[place];
      if (sign === '"' || sign === "'") place = source.indexOf(sign, place + 1);
      else if (sign === "<" && source.startsWith("<!--", place)) place = source.indexOf("-->", place) + 2;
      else if (sign === "[") inside = true;
      else if (sign === "]") inside = false;
      else if (sign === ">" && !inside) break;
      if (place < start) break;
    }
    if (place < start || place >= source.length) stop({ kind: "doctype", at: start, length: 9, title: "The DOCTYPE has no end", help: "It has to be closed with >, and every quote and bracket in it, too." });
    at = place + 1;
    const text = source.slice(start, at);
    if (nodes.some(({ kind }) => kind === "element")) report({ kind: "late-doctype", at: start, length: 9, title: "The DOCTYPE comes too late", help: "It has to stand in front of the first tag." });
    if (!text.startsWith("<!DOCTYPE")) report({ kind: "doctype-case", at: start, length: 9, title: "DOCTYPE has to be in capitals", help: "HTML does not mind, but XML does." }, { label: "Write it in capitals", done: "DOCTYPE written in capitals" }, [start, start + 9, "<!DOCTYPE"]);
    for (const [, name] of text.matchAll(/<!ENTITY\s+([^\s%]+)/g)) entities.add(name);
    // Another file may explain more signs, and we do not load it.
    if (/^<!DOCTYPE\s+\S+\s+(SYSTEM|PUBLIC)\b/i.test(text) || /%[^\s;]+;/.test(text)) anyEntity = true;
    add("doctype", start, at);
  }

  function readDeclaration(start: number, end: number) {
    if (start === 0) {
      if (!declaration.test(source.slice(0, end))) {
        report({ kind: "declaration", at: 0, length: Math.min(end, 40), title: "The first line is not right", help: 'It says which version and which letters the file has, in this order: <?xml version="1.0" encoding="UTF-8"?>' }, { label: "Write it anew", done: "First line written anew" }, [0, end, '<?xml version="1.0" encoding="UTF-8"?>']);
      }
      return;
    }
    const before = source.slice(0, start);
    if (!before.trim()) report({ kind: "late", at: start, length: 5, title: "Nothing may stand before <?xml", help: "Not even a space or an empty line." }, { label: "Take out the space", done: "Space before <?xml taken out" }, [0, start, ""]);
    else if (nodes.every(({ kind }) => kind === "text")) report({ kind: "late", at: start, length: 5, title: "Nothing may stand before <?xml", help: "The first line of the file has to begin with it." }, { label: "Take out what comes before it", done: "Text before <?xml taken out" }, [0, start, ""]);
    else report({ kind: "second", at: start, length: 5, title: "A second <?xml", help: "It can only be at the very beginning. Maybe two files were put together." }, { label: "Take it out", done: "Second <?xml taken out" }, [start, end, ""]);
  }

  const whole = wholeProblem(source);
  if (whole) return { source, nodes, problems: [whole], elements, deepest };

  for (const match of source.matchAll(forbidden)) report({ kind: "control", at: match.index, length: 1, title: "There is a hidden control sign", help: "It cannot be seen, and XML does not allow it. It often comes from a database or a PDF." }, { label: "Take it out", done: "Control signs taken out" }, [match.index, match.index + 1, ""]);

  try {
    while (at < source.length) {
      const textStart = at;
      let next = source.indexOf("<", at);
      for (; next >= 0; next = source.indexOf("<", next + 1)) {
        const after = source[next + 1];
        if (after === "/" || after === "!" || after === "?") break;
        nameHere.lastIndex = next + 1;
        if (nameHere.test(source)) break;
        report({ kind: "less", at: next, length: 1, title: "A < stands in a text", help: "In XML, < begins a tag. In a text it has to be written as &lt;." }, { label: "Write < as &lt;", done: "< written as &lt;" }, [next, next + 1, "&lt;"]);
      }
      if (next !== textStart) readText(textStart, next < 0 ? source.length : next);
      if (next < 0) break;
      at = next;
      if (source.startsWith("<!--", at)) {
        const end = source.indexOf("-->", at + 4);
        if (end < 0) stop({ kind: "comment", at, length: 4, title: "A comment has no end", help: "A comment begins with <!-- and ends with -->." });
        const body = source.slice(at + 4, end);
        if (body.includes("--") || body.endsWith("-")) {
          const edits: Edit[] = [...body.matchAll(/-(?=-|$)/g)].map(({ index }) => [next + 5 + index, next + 5 + index, " "]);
          report({ kind: "dashes", at: at + 4 + Math.max(0, body.indexOf("--")), length: 2, title: "Two dashes in a comment", help: "Inside of a comment, -- is not allowed, because --> ends it." }, { label: "Put spaces between them", done: "Dashes in comments put apart" }, ...edits);
        }
        add("comment", at, end + 3);
        at = end + 3;
      } else if (source.startsWith("<![CDATA[", at)) {
        const end = source.indexOf("]]>", at + 9);
        if (end < 0) stop({ kind: "cdata", at, length: 9, title: "A CDATA part has no end", help: "It begins with <![CDATA[ and ends with ]]>." });
        if (!open.length) report({ kind: "cdata-outside", at, length: 9, title: "CDATA is outside of the tags", help: "Everything has to be inside of one outer tag." });
        add("cdata", at, end + 3);
        at = end + 3;
      } else if (source.startsWith("<?", at)) {
        const end = source.indexOf("?>", at + 2);
        if (end < 0) stop({ kind: "pi", at, length: 2, title: "A <? has no end", help: "It has to be closed with ?>." });
        nameHere.lastIndex = at + 2;
        const target = nameHere.exec(source)?.[0];
        if (!target) stop({ kind: "pi-name", at, length: 2, title: "A name is missing after <?", help: "Right behind <? comes a name, without a space." });
        if (target.toLowerCase() === "xml") readDeclaration(at, end + 2);
        else if (!/[ \t\n?]/.test(source[nameHere.lastIndex])) report({ kind: "pi-space", at, length: target.length + 2, title: `A space is missing after <?${target}`, help: "A space has to stand between the name and the rest." });
        add("pi", at, end + 2);
        at = end + 2;
      } else if (/^<!doctype/i.test(source.slice(at, at + 9))) {
        readDoctype(at);
      } else if (source[at + 1] === "!") {
        stop({ kind: "bang", at, length: 2, title: "<! begins something unknown", help: "It can only be a comment <!--, a <![CDATA[ or a <!DOCTYPE." });
      } else if (source[at + 1] === "/") {
        closing.lastIndex = at;
        const name = closing.exec(source)?.[1];
        if (!name) stop({ kind: "close-name", at, length: 2, title: "A name is missing after </", help: "A closing tag has the name of the tag it closes, such as </note>." }, open.length ? { label: `Write </${open.at(-1)!.name}>`, done: `</${open.at(-1)!.name}> written out` } : undefined, [at, /^<\/\s*>/.exec(source.slice(at, at + 20)) ? source.indexOf(">", at) + 1 : at + 2, `</${open.at(-1)?.name}>`]);
        if (open.at(-1)?.name !== name) mismatch(at, name);
        if (source[closing.lastIndex] !== ">") {
          const end = source.slice(at, closing.lastIndex).trimEnd().length + at;
          stop({ kind: "close-open", at, length: end - at, title: `</${name} has no end`, help: "A closing tag ends with >." }, { label: "Add the >", done: `The > of </${name}> added` }, [end, end, ">"]);
        }
        at = closing.lastIndex + 1;
        open.pop()!.end = at;
        for (const prefix of declared.pop()!) prefixes.set(prefix, prefixes.get(prefix)! - 1);
      } else {
        nameHere.lastIndex = at + 1;
        readElement(nameHere.exec(source)![0]);
      }
    }
    if (open.length) mismatch(source.length);
    if (!elements && source.trim()) stop({ kind: "no-element", at: 0, length: 1, title: "There is no tag in it", help: "A first line or a comment is not enough. XML needs one outer tag, such as <note>Hello</note>." });
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
  }
  const found = [...problems.values()].sort((a, b) => a.at - b.at);
  return { source, nodes, problems: found, elements, deepest };
}
const none: readonly string[] = [];

/** Things that are wrong with all of it, such as JSON, or XML that was written into a text. */
function wholeProblem(source: string): Problem | undefined {
  const text = source.trim();
  if (!text) return undefined;
  const from = source.indexOf(text);
  const all = (kind: string, title: string, help: string, fix?: { label: string; done: string }, next?: string): Problem => ({ kind, at: from, length: Math.min(text.length, 40), title, help, count: 1, stops: true, ...(fix && { fix: { ...fix, edits: [[0, source.length, next!]] } }) });
  if (/^["']?\s*&lt;[\w?!]/.test(text) && !/<\w/.test(text)) {
    const signs: Record<string, string> = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
    return all("escaped", "This XML was turned into a text", "Every < was written as &lt;, so that it could stand inside of something else.", { label: "Turn it back into XML", done: "&lt; turned back into <" }, text.replace(/&(lt|gt|quot|apos|amp);/g, (_, sign: string) => signs[sign]));
  }
  if (/^"?\s*<[\s\S]*\\["nrt]/.test(text) && /\\"|\\n/.test(text) && !/="[^"\\]*"/.test(text)) {
    const back = text.replace(/^"|"$/g, "").replace(/\\(["\\/nrt])/g, (_, sign: string) => ({ n: "\n", r: "", t: "\t" })[sign] ?? sign);
    return all("json-text", "This XML comes out of a program", "There is a \\ before every quote, as in JSON or in code.", { label: "Take out the \\", done: "\\ taken out" }, back);
  }
  if (!text.includes("<")) return /^[[{]/.test(text) ? all("json", "This looks like JSON", "JSON has brackets { } where XML has tags < >. This page is only for XML.") : all("nothing", "There is no tag in it", "XML is made of tags, such as <note>Hello</note>.");
  if (/^[[{]\s*["\]}[{]/.test(text)) return all("json", "This looks like JSON", "JSON has brackets { } where XML has tags < >. This page is only for XML.");
  return undefined;
}

export function applyEdits(source: string, edits: readonly Edit[]) {
  let text = "";
  let at = 0;
  for (const [start, end, next] of [...edits].sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
    // Two changes at the same place would spoil each other. The second one comes in the next round.
    if (start < at) continue;
    text += source.slice(at, start) + next;
    at = end;
  }
  return text + source.slice(at);
}

/** Mends one mistake after the other, until none is left that we know how to mend. */
export function repair(source: string): { source: string; done: readonly (readonly [what: string, count: number])[]; left: readonly Problem[] } {
  const done = new Map<string, number>();
  let text = source;
  let { problems } = readXml(text);
  let last = "";
  let size = 0;
  for (let round = 0; round < 500; round++) {
    const fixable = problems.filter(({ fix }) => fix);
    if (!fixable.length) break;
    // First what does not keep us from reading. What stops us may be a result of it.
    const now = fixable.some(({ stops }) => !stops) ? fixable.filter(({ stops }) => !stops) : fixable;
    // If a repair leaves the same mistake at the same place, we did not understand it.
    const mark = now.map(({ kind, at }) => `${kind} ${at}`).join();
    if (mark === last && text.length > size) break;
    last = mark;
    size = text.length;
    for (const { fix, kind } of now) done.set(fix!.done, (done.get(fix!.done) ?? 0) + (kind === "roots" ? 1 : fix!.edits.length));
    text = applyEdits(text, now.flatMap(({ fix }) => fix!.edits));
    ({ problems } = readXml(text));
  }
  return { source: text, done: [...done], left: problems };
}

export const lineOf = (source: string, at: number) => {
  let line = 1;
  for (let place = source.indexOf("\n"); place >= 0 && place < at; place = source.indexOf("\n", place + 1)) line++;
  return line;
};

export const columnOf = (source: string, at: number) => at - source.lastIndexOf("\n", at - 1);

/* ------------------------------------------------------------------ writing */

export interface Layout {
  indent: string;
  /** Long tags get a line for each attribute. */
  breakTags: boolean;
  comments: boolean;
  /** <a></a> becomes <a/>. */
  shortTags: boolean;
  /** Line breaks around a text stay. */
  exactText: boolean;
}

/** What a line begins in the middle of. */
export type State = "" | "tag" | '"' | "'" | "comment" | "cdata" | "other";

export interface Line {
  depth: number;
  text: string;
  state: State;
  node: XmlNode;
  /** The last line of a tag with other tags in it, for folding. */
  end?: number;
}

/** From here on, a tag with several attributes is long. */
const LONG = 80;

const blank = (text: string) => !/[^ \t\n]/.test(text);

class Writer {
  /** Tags with text and other tags in them. Their spaces may mean something, so they stay. */
  mixed = 0;
  constructor(
    readonly source: string,
    readonly layout: Layout,
  ) {}

  slice = (node: XmlNode) => this.source.slice(node.start, node.end);

  /** What is written of a node, and how. */
  sort(node: XmlNode) {
    const children = this.layout.comments ? node.children : node.children.filter(({ kind }) => kind !== "comment");
    const isText = ({ kind }: XmlNode) => kind === "text" || kind === "cdata";
    const text = children.some((child) => child.kind === "cdata" || (child.kind === "text" && !blank(this.slice(child))));
    const tags = children.some((child) => !isText(child));
    const keep = node.attributes.some((attribute) => /^xml:space=["']preserve["']$/.test(attribute));
    if (keep || (text && tags)) return { how: "mixed", children, keep } as const;
    if (tags) return { how: "block", children: children.filter((child) => !isText(child)), keep } as const;
    return { how: "text", children, keep } as const;
  }

  start(node: XmlNode, empty: boolean) {
    return `<${[node.name, ...node.attributes].join(" ")}${empty ? "/" : ""}>`;
  }

  /** Exactly as it was typed, apart from comments and empty tags if they were asked for. */
  raw(node: XmlNode): string {
    if (node.kind !== "element" || (this.layout.comments && !this.layout.shortTags)) return this.slice(node);
    const inner = this.sort(node).children.map((child) => this.raw(child)).join("");
    const empty = !inner && (node.short || this.layout.shortTags);
    return empty ? this.start(node, true) : `${this.start(node, false)}${inner}</${node.name}>`;
  }

  /** The content of a tag that stays on one line, or undefined if each child gets its own. */
  inline(node: XmlNode): string | undefined {
    const { how, children, keep } = this.sort(node);
    if (how === "block") return undefined;
    if (how === "mixed" && !keep) this.mixed++;
    const inner = children.map((child) => this.raw(child)).join("");
    // Line breaks around a text come from an older layout. Spaces alone may be meant.
    return keep || this.layout.exactText ? inner : inner.replace(/^[ \t]*\n[ \t\n]*/, "").replace(/[ \t]*\n[ \t\n]*$/, "");
  }
}

export interface Written {
  lines: Line[];
  mixed: number;
}

export function formatXml({ source, nodes }: Xml, layout: Layout): Written {
  const writer = new Writer(source, layout);
  const lines: Line[] = [];

  function push(depth: number, text: string, node: XmlNode) {
    if (!text.includes("\n")) {
      lines.push({ depth, text, state: "", node });
      return;
    }
    let state: State = "";
    text.split("\n").forEach((part, index) => {
      // Only the first line is ours. The others belong to a text or a value and stay as they are.
      lines.push({ depth: index ? 0 : depth, text: part, state, node });
      state = colorize(part, state).state;
    });
  }

  function write(node: XmlNode, depth: number) {
    if (node.kind !== "element") {
      if (node.kind === "comment") {
        if (layout.comments) writeComment(node, depth);
      } else if (node.kind !== "text" || !blank(writer.slice(node))) push(depth, writer.slice(node).replace(/^[ \t\n]+|[ \t\n]+$/g, ""), node);
      return;
    }
    const inner = writer.inline(node);
    const empty = inner === "" && (node.short || layout.shortTags);
    const head = writer.start(node, empty);
    if (layout.breakTags && node.attributes.length > 1 && head.length > LONG) {
      push(depth, `<${node.name}`, node);
      node.attributes.forEach((attribute, index) => {
        const last = index === node.attributes.length - 1;
        const first = lines.length;
        push(depth + 1, attribute + (last ? `${empty ? "/" : ""}>${inner === undefined || empty ? "" : `${inner}</${node.name}>`}` : ""), node);
        lines[first].state = "tag";
        // The lines after the first one depend on how that one began.
        for (let line = first + 1; line < lines.length; line++) lines[line].state = colorize(lines[line - 1].text, lines[line - 1].state).state;
      });
    } else push(depth, inner === undefined || empty ? head : `${head}${inner}</${node.name}>`, node);
    if (inner !== undefined) return;
    const first = lines.length - 1;
    for (const child of writer.sort(node).children) write(child, depth + 1);
    push(depth, `</${node.name}>`, node);
    lines[first].end = lines.length - 1;
  }

  /** Comments are not data, so their lines can move along. */
  function writeComment(node: XmlNode, depth: number) {
    const text = writer.slice(node);
    const [head, ...rest] = text.split("\n");
    if (!rest.length) return push(depth, text, node);
    const closes = /^\s*-->$/.test(rest.at(-1)!);
    const inside = (closes ? rest.slice(0, -1) : rest).filter((line) => line.trim());
    const own = Math.min(...inside.map((line) => line.search(/\S/)));
    lines.push({ depth, text: head.trimEnd(), state: "", node });
    rest.forEach((line, index) => {
      const last = closes && index === rest.length - 1;
      const text = last ? "-->" : line.slice(own).trimEnd();
      lines.push({ depth: text ? depth + (last || !closes ? 0 : 1) : 0, text, state: "comment", node });
    });
  }

  for (const node of nodes) write(node, 0);
  return { lines, mixed: writer.mixed };
}

export const joinLines = (lines: readonly Line[], indent: string) => lines.map(({ depth, text }) => indent.repeat(depth) + text).join("\n");

/** Everything on one line, as small as it gets without touching a text. */
export function minifyXml({ source, nodes }: Xml, layout: Layout): string {
  const writer = new Writer(source, layout);
  const parts: string[] = [];
  function write(node: XmlNode) {
    if (node.kind === "element") {
      const inner = writer.inline(node);
      if (inner === undefined) {
        parts.push(writer.start(node, false));
        writer.sort(node).children.forEach(write);
        parts.push(`</${node.name}>`);
      } else if (!inner && (node.short || layout.shortTags)) parts.push(writer.start(node, true));
      else parts.push(writer.start(node, false), inner, `</${node.name}>`);
    } else if (node.kind === "comment" ? layout.comments : node.kind !== "text" || !blank(writer.slice(node))) parts.push(writer.slice(node).trim());
  }
  nodes.forEach(write);
  return parts.join("");
}

/** Where a line belongs, such as /catalog/book[2]/title. Programs call it an XPath. */
export function pathOf(node: XmlNode): string {
  const parts: string[] = [];
  for (let own: XmlNode | undefined = node.kind === "element" ? node : node.parent; own; own = own.parent) {
    const name = own.name;
    const same = own.parent?.children.filter((child) => child.kind === "element" && child.name === name) ?? [];
    parts.unshift(same.length > 1 ? `${name}[${same.indexOf(own) + 1}]` : name);
  }
  return parts.length ? `/${parts.join("/")}` : "";
}

/* ------------------------------------------------------------------- colors */

export type Paint = "sign" | "name" | "attribute" | "value" | "text" | "quiet";

/** Cuts a line into parts of one color. Goes on from the state the line before ended in. */
export function colorize(line: string, state: State): { parts: [Paint, string][]; state: State } {
  const parts: [Paint, string][] = [];
  const put = (paint: Paint, text: string) => text && parts.push([paint, text]);
  let at = 0;
  /** Takes everything up to and with the end that is looked for. */
  const through = (paint: Paint, end: string, from = at) => {
    const place = line.indexOf(end, from);
    put(paint, line.slice(at, place < 0 ? undefined : place + end.length));
    at = place < 0 ? line.length : place + end.length;
    return place >= 0;
  };
  while (at < line.length) {
    if (state === "comment" || state === "other") {
      if (through("quiet", state === "comment" ? "-->" : "\u0000")) state = "";
    } else if (state === "cdata") {
      const place = line.indexOf("]]>", at);
      put("text", line.slice(at, place < 0 ? undefined : place));
      if (place >= 0) put("sign", "]]>");
      at = place < 0 ? line.length : place + 3;
      if (place >= 0) state = "";
    } else if (state === '"' || state === "'") {
      if (through("value", state)) state = "tag";
    } else if (state === "tag") {
      const [space] = /^\s*/.exec(line.slice(at))!;
      put("sign", space);
      at += space.length;
      const sign = line[at];
      if (sign === undefined) break;
      if (sign === ">" || line.startsWith("/>", at)) {
        put("sign", sign === ">" ? ">" : "/>");
        at += sign === ">" ? 1 : 2;
        state = "";
      } else if (sign === '"' || sign === "'") {
        if (!through("value", sign, at + 1)) state = sign;
      } else if (sign === "=") {
        put("sign", "=");
        at++;
      } else {
        const [name] = /^[^\s=>"'/]+|^./.exec(line.slice(at))!;
        put("attribute", name);
        at += name.length;
      }
    } else {
      const next = line.indexOf("<", at);
      if (next < 0) {
        put("text", line.slice(at));
        break;
      }
      put("text", line.slice(at, next));
      at = next;
      if (line.startsWith("<!--", at)) {
        if (!through("quiet", "-->", at + 4)) state = "comment";
      }
      else if (line.startsWith("<![CDATA[", at)) {
        put("sign", "<![CDATA[");
        at += 9;
        state = "cdata";
      } else if (line.startsWith("<?", at)) {
        if (!through("quiet", "?>")) state = "other";
      } else if (line.startsWith("<!", at)) state = "other";
      else {
        const [whole, sign, name] = /^(<\/?)([^\s>/]*)/.exec(line.slice(at))!;
        put("sign", sign);
        put("name", name);
        at += whole.length;
        state = "tag";
      }
    }
  }
  return { parts, state };
}
