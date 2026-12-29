import { PictureFailure } from "./pool";

/** Fetches the parts of a large file at once and puts them together. */
export async function download(urls: readonly string[], size: number, report?: (share: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  let got = 0;
  try {
    const parts = await Promise.all(
      urls.map(async (url) => {
        const response = await fetch(url);
        if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
        const chunks: Uint8Array[] = [];
        for (const reader = response.body.getReader(); ; ) {
          const { done, value } = await reader.read();
          if (done) return chunks;
          chunks.push(value);
          got += value.length;
          report?.(Math.min(1, got / size));
        }
      }),
    );
    const all = new Uint8Array(got);
    let at = 0;
    for (const chunk of parts.flat()) {
      all.set(chunk, at);
      at += chunk.length;
    }
    return all;
  } catch (error) {
    console.error(error);
    throw new PictureFailure("offline");
  }
}
