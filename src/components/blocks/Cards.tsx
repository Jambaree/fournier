import Link from "next/link";
import { getAppraisalServiceForPath, getServiceRequestUrl } from "@/lib/appraisal-services";
import type { ACFBlock, AcfLink } from "@/lib/wordpress";
import Button from "./Button";

type CardItem = {
  headline: string;
  text: string;
  link: AcfLink;
};

type Props = ACFBlock & { intakeLinksEnabled?: boolean };

export default function Cards({ introduction, columns, items, intakeLinksEnabled }: Props) {
  const cardItems = items as unknown as CardItem[] | undefined;
  const cols = columns || 3;

  return (
    <div className="bg-background">
      <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:py-12">
        {introduction && (
          <div className="mb-7 max-w-4xl text-left">
            <div
              className="[&_h2]:mb-3 [&_h2]:text-balance [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:leading-tight [&_h2_strong]:font-bold [&_p]:text-base [&_p]:leading-relaxed [&_p]:text-slate-600"
              dangerouslySetInnerHTML={{ __html: introduction }}
            />
          </div>
        )}
        <div className={`grid items-stretch gap-6 ${cols > 1 ? "sm:grid-cols-2" : "sm:grid-cols-1"} ${cols === 1 ? "lg:grid-cols-1" : cols === 2 ? "lg:grid-cols-2" : cols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {cardItems?.map((o, i) => (
            <article key={i} className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              {o.headline && (
                <h3 className="mb-3 text-xl font-bold leading-snug text-slate-900 sm:min-h-[3.5rem]">
                  {o.headline}
                </h3>
              )}
              {o.text && <p className="text-sm leading-6 text-slate-600">{o.text}</p>}
              {o.link && (
                <div className="mt-auto flex flex-wrap gap-3 pt-6 [&_a]:min-h-11 [&_a]:justify-center">
                  {intakeLinksEnabled && getAppraisalServiceForPath(o.link.url) && (
                    <Link
                      href={getServiceRequestUrl(getAppraisalServiceForPath(o.link.url)!.key)}
                      className="inline-flex items-center rounded bg-sky-800 px-4 py-2 font-bold text-white"
                    >
                      START REQUEST
                    </Link>
                  )}
                  <Button {...o.link} variant="text" />
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
