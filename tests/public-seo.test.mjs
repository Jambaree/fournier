import test from 'node:test';
import assert from 'node:assert/strict';
import { publicPageUrl, buildMarketingSitemap, marketingPageDescription } from '../src/lib/public-seo.ts';
import { prioritizeTotalLossOnHomepage } from '../src/lib/home-service-priority.ts';

test('canonical URLs point to the public host with the production slash convention',()=>{
 assert.equal(publicPageUrl('/'), 'https://www.rfautogroup.com/');
 assert.equal(publicPageUrl('/vehicle-write-off/'), 'https://www.rfautogroup.com/vehicle-write-off');
 assert.equal(publicPageUrl('https://fournierwp.wpenginepowered.com/vehicle-write-off/?test=1#request'), 'https://www.rfautogroup.com/vehicle-write-off');
});

test('sitemap keeps final addresses, deduplicates variants and never invents modification dates',()=>{
 const entries=buildMarketingSitemap([
  {uri:'/',modified:'2026-12-01T10:00:00Z'},
  {uri:'/vehicle-write-off/',modified:'2026-12-01T10:00:00Z'},
  {uri:'/vehicle-write-off',modified:'2026-12-03T10:00:00Z'},
  {uri:'/faq/',modified:'invalid'},
  {uri:'/footer/'},{uri:'/test-form/6'},{uri:'/request-appraisal'},{uri:'/portal-preview'}
 ]);
 assert.deepEqual(entries,[
  {url:'https://www.rfautogroup.com/',lastModified:'2026-12-01T10:00:00Z'},
  {url:'https://www.rfautogroup.com/vehicle-write-off',lastModified:'2026-12-03T10:00:00Z'},
  {url:'https://www.rfautogroup.com/faq'}
 ]);
});

test('homepage promotion preserves the rebuilt hero, artwork and secondary services',()=>{
 const html='<style>existing brand</style><section id="fag-home-hero"><h1>Independent Vehicle Appraisals</h1><p><strong>Remote appraisals are available across North America.</strong><br>Need a B.C. used-car tax appraisal or a second opinion on an ICBC write-off offer? Start here.</p><div class="fag-hero-actions"><a href="/vehicle-valuations/pst-vehicle-appraisals">Used-Car Tax Appraisal (FIN 320)</a><a href="/vehicle-write-off">ICBC Total Loss Offer Review</a></div><img src="existing-artwork.webp"></section><section>Other services and reviews</section>';
 const result=prioritizeTotalLossOnHomepage(html);
 assert.ok(result.indexOf('href="/vehicle-write-off"')<result.indexOf('href="/vehicle-valuations/pst-vehicle-appraisals"'));
 assert.ok(result.includes('ICBC write-off offer lower than you expected?'));
 assert.ok(result.includes('<img src="existing-artwork.webp">'));
 assert.ok(result.endsWith('<section>Other services and reviews</section>'));
 assert.equal(prioritizeTotalLossOnHomepage(result),result);
 assert.equal(prioritizeTotalLossOnHomepage('<section>Unrelated CMS content</section>'),'<section>Unrelated CMS content</section>');
});

test('sitemap reflects dated frontend changes while preserving newer CMS updates',()=>{
 const updates={'/vehicle-write-off':'2026-12-11'};
 const entries=buildMarketingSitemap([
  {uri:'/vehicle-write-off/',modified:'2026-12-08T20:36:11Z'},
  {uri:'/faq/',modified:'2026-12-05'},
  {uri:'/icbc-offer-too-low',modified:'2026-12-11'},
 ],updates);
 assert.equal(entries[0].lastModified,'2026-12-11');
 assert.equal(entries[1].lastModified,'2026-12-05');
 assert.equal(entries[2].url,'https://www.rfautogroup.com/icbc-offer-too-low');
 assert.equal(buildMarketingSitemap([{uri:'/vehicle-write-off',modified:'2026-12-15'}],updates)[0].lastModified,'2026-12-15');
 assert.deepEqual(buildMarketingSitemap([{uri:'/vehicle-write-off',modified:'bad'}],{'/vehicle-write-off':'invalid'}),[{url:'https://www.rfautogroup.com/vehicle-write-off'}]);
});


test('supporting-page descriptions preserve CMS edits and stay scoped to the intended pages',()=>{
 const descriptions=['/about/','/reviews','/faq/','/contact'].map(uri=>marketingPageDescription(uri));
 assert.ok(descriptions.every(description=>typeof description==='string'&&description.length>=70&&description.length<=160));
 assert.equal(new Set(descriptions).size,4);
 assert.equal(marketingPageDescription('/about','  Owner-written description.  '),'Owner-written description.');
 assert.equal(marketingPageDescription('/contact/','  '),marketingPageDescription('/contact'));
 assert.equal(marketingPageDescription('/unrelated-page'),undefined);
 assert.equal(marketingPageDescription('/vehicle-write-off'),undefined);
});
