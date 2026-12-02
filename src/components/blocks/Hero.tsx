import type { ACFBlock } from "@/lib/wordpress";
import Button from "./Button";

const BG_MAP: Record<string, string> = {
  "background-one": "bg-background-one",
  "background-two": "bg-background-two",
  "primary": "bg-primary",
  "secondary": "bg-secondary",
};

type Props = ACFBlock & { layout?: "split" };

export default function Hero({ image, headline, subline, buttons, alignment, bgcolor, layout }: Props) {
  const isSplit = layout === "split";
  const imageClass = isSplit
    ? "block h-auto w-auto max-w-full max-h-[220px] sm:max-h-[320px] object-contain object-center rounded-lg"
    : "block h-auto w-auto max-w-full max-h-[220px] sm:max-h-[360px] object-contain object-center";
  const bgClass = bgcolor ? (BG_MAP[bgcolor] || "bg-gray-600") : "bg-gray-600";
  return (
    <section className={`${bgClass} text-primary-contrast body-font ${isSplit ? "py-10 sm:py-12" : "pb-16"}`}>
      <div className={isSplit
        ? "mx-auto grid w-full max-w-6xl items-center gap-8 px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10"
        : "w-full mx-auto flex items-center justify-center flex-col"}>
        <div className={isSplit
          ? "order-2 flex min-w-0 items-center justify-center"
          : "w-full flex justify-center bg-slate-100 mb-[10px] sm:mb-[30px]"}>
          {image ? (
            <img
              src={image.sourceUrl}
              alt={image.altText || "hero"}
              className={imageClass}
            />
          ) : (
            <img className={imageClass} alt="hero" src="https://dummyimage.com/1620x550" />
          )}
        </div>
        <div className={isSplit
          ? "order-1 min-w-0 text-left"
          : `${alignment === "Center" ? "text-center" : "text-start"} lg:w-2/3 w-5/6`}>
          {headline && (
            <h1
              className={isSplit
                ? "text-3xl font-bold leading-tight text-primary-contrast sm:text-4xl"
                : "font-black sm:text-4xl text-3xl pb-4 text-primary-contrast"}
              dangerouslySetInnerHTML={{ __html: headline }}
            />
          )}
          {subline && (
            <div
              className={isSplit
                ? "mt-5 text-base leading-relaxed text-white [&_p]:m-0 [&_p+p]:mt-3"
                : "prose my-[30px] max-w-full text-start text-white [&_p]:text-white [&_h1]:text-[#060606] [&_h1]:font-black [&_h2]:text-white [&_h2]:font-black [&_h2]:text-[2.25em] [&_h3]:text-white [&_h3]:font-bold [&_ol>li::before]:text-white [&_ul>li::before]:bg-white"}
              dangerouslySetInnerHTML={{ __html: subline }}
            />
          )}
          <div className={isSplit
            ? `flex flex-wrap justify-start gap-3 ${buttons?.length ? "mt-6" : ""}`
            : `flex justify-center ${buttons && buttons.length > 0 ? "py-5" : ""} w-full`}>
            {buttons &&
              buttons.length > 0 &&
              buttons.map((obj, i) => (
                <Button key={i} {...obj.button} variant={obj.variant} />
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
