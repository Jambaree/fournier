// Keep the current CMS-built homepage, its image, trust statement and other services.
// Only the identified hero's introduction and two service choices change.
export function prioritizeTotalLossOnHomepage(html: string): string {
  if (!/<section\b[^>]*\bid=["']fag-home-hero["']/.test(html)) return html;
  return html.replace(/(<section\b[^>]*\bid=["']fag-home-hero["'][\s\S]*?<\/section>)/, (hero) => {
    const updated = hero.replace(/(<div\b[^>]*class=["']fag-hero-actions["'][^>]*>)([\s\S]*?)(<\/div>)/, (group, open, contents, close) => {
      const anchors = contents.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) as string[] | null;
      if (anchors?.length !== 2) return group;
      const loss = anchors.find((a) => /href=["']\/vehicle-write-off\/?["']/.test(a));
      const pst = anchors.find((a) => /href=["']\/vehicle-valuations\/pst-vehicle-appraisals\/?["']/.test(a));
      return loss && pst ? `${open}${loss}${pst}${close}` : group;
    });
    return updated.replace(/<p>(?:(?!<\/p>)[\s\S])*Need a B\.C\. used-car tax appraisal or a second opinion on an ICBC write-off offer\? Start here\.<\/p>/,
      '<p><strong>ICBC write-off offer lower than you expected?</strong><br>Get an independent review of your vehicle\u2019s value and the evidence behind the offer. We also provide B.C. used-car tax appraisals and remote vehicle appraisals across North America.</p>');
  });
}
