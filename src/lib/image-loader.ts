// next/image loader for the static export. tools/make-image-sizes.mjs saves copies of each image in
// public/images at several widths under public/_img; this points each width next/image asks for
// (its srcset) at the smallest copy at least that wide, or the largest copy there is.
import widths from "./image-widths.json";

const table: Record<string, number[]> = widths;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const list = table[src];
  if (!list) return src; // not in public/images (or the sizes script has not run): the original file
  const w = list.find((x) => x >= width) ?? list[list.length - 1];
  return `/_img${src.replace(/\.[a-z]+$/i, "")}-${w}.webp`;
}
