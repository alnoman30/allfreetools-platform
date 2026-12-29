/** Packs files into one ZIP. Pictures are already compressed, so they are stored as they are. */

const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});

function crc32(bytes: Uint8Array) {
  let crc = ~0;
  for (let i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
  return ~crc >>> 0;
}

export async function zip(files: readonly { name: string; blob: Blob }[], now = new Date()): Promise<Blob> {
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts: BlobPart[] = [];
  const index: Uint8Array<ArrayBuffer>[] = [];
  let offset = 0;

  for (const { name, blob } of files) {
    const crc = crc32(new Uint8Array(await blob.arrayBuffer()));
    const label = new TextEncoder().encode(name);
    const header = (central: boolean) => {
      const fixed = central ? 46 : 30;
      const bytes = new Uint8Array(fixed + label.length);
      const view = new DataView(bytes.buffer);
      view.setUint32(0, central ? 0x02014b50 : 0x04034b50, true);
      const at = central ? 6 : 4;
      if (central) view.setUint16(4, 20, true);
      view.setUint16(at, 20, true);
      view.setUint16(at + 2, 0x0800, true); // The name is UTF-8.
      view.setUint16(at + 6, time, true);
      view.setUint16(at + 8, date, true);
      view.setUint32(at + 10, crc, true);
      view.setUint32(at + 14, blob.size, true);
      view.setUint32(at + 18, blob.size, true);
      view.setUint16(at + 22, label.length, true);
      if (central) view.setUint32(42, offset, true);
      bytes.set(label, fixed);
      return bytes;
    };
    const local = header(false);
    index.push(header(true));
    parts.push(local, blob);
    offset += local.length + blob.size;
  }

  const size = index.reduce((sum, entry) => sum + entry.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, index.length, true);
  end.setUint16(10, index.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...index, end.buffer], { type: "application/zip" });
}

/** "photo.jpg", "photo (2).jpg": no two files in a ZIP share a name. */
export function uniqueNames(names: readonly string[]) {
  const used = new Set<string>();
  return names.map((name) => {
    const dot = name.lastIndexOf(".");
    const [base, ending] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
    let result = name;
    for (let n = 2; used.has(result.toLowerCase()); n++) result = `${base} (${n})${ending}`;
    used.add(result.toLowerCase());
    return result;
  });
}
