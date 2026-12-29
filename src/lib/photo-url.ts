/** Unsplash ids are resized by their CDN; full https links are used as they are. */
export function photoUrl(src: string, width: number) {
  return src.startsWith("http")
    ? src
    : `https://images.unsplash.com/photo-${src}?auto=format&fit=crop&w=${width}&q=75`;
}
