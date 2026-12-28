import webp from "@/lib/blog-webp.generated.json";

/** Only local, build-verified alternatives; keep the JPEG fallback, attributes
 * and original URL so external RSS images and sharing metadata stay intact. */
export default function BlogImage({ src, ...props }) {
  const alternative = Object.hasOwn(webp, src) ? webp[src] : null;
  // eslint-disable-next-line @next/next/no-img-element
  const original = <img src={src} {...props} />;
  return alternative ? (
    <picture>
      <source srcSet={alternative} type="image/webp" />
      {original}
    </picture>
  ) : original;
}
