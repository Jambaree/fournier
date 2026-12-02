import type { ACFBlock } from "@/lib/wordpress";
import Button from "./Button";

const BG_MAP: Record<string, string> = {
  "background-one": "bg-background-one",
  "background-two": "bg-background-two",
  "primary": "bg-primary",
  "secondary": "bg-secondary",
};

export default function Hero({ image, headline, subline, buttons, alignment, bgcolor }: ACFBlock) {
  const bgClass = bgcolor ? (BG_MAP[bgcolor] || "bg-gray-600") : "bg-gray-600";
  return (
    <section className={`${bgClass} text-primary-contrast body-font pb-16`}>
      <div className="w-full mx-auto flex items-center justify-center flex-col">
        <div className="w-full flex justify-center bg-slate-100 mb-[10px] sm:mb-[30px]">
          {image ? (
            <img
              src={image.sourceUrl}
              alt={image.altText || "hero"}
              className="block h-auto w-auto max-w-full max-h-[220px] sm:max-h-[360px] object-contain object-center"
            />
          ) : (
            <img className="block h-auto w-auto max-w-full max-h-[220px] sm:max-h-[360px] object-contain object-center" alt="hero" src="https://dummyimage.com/1620x550" />
          )}
        </div>
        <div className={`${alignment === "Center" ? "text-center" : "text-start"} lg:w-2/3 w-5/6`}>
          {headline && (
            <h1
              className="font-black sm:text-4xl text-3xl pb-4 text-primary-contrast"
              dangerouslySetInnerHTML={{ __html: headline }}
            />
          )}
          {subline && (
            <div
              className="prose my-[30px] max-w-full text-start text-white [&_p]:text-white [&_h1]:text-[#060606] [&_h1]:font-black [&_h2]:text-white [&_h2]:font-black [&_h2]:text-[2.25em] [&_h3]:text-white [&_h3]:font-bold [&_ol>li::before]:text-white [&_ul>li::before]:bg-white"
              dangerouslySetInnerHTML={{ __html: subline }}
            />
          )}
          <div className={`flex justify-center ${buttons && buttons.length > 0 ? "py-5" : ""} w-full`}>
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
