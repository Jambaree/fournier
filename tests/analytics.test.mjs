import test from 'node:test';
import assert from 'node:assert/strict';
import {analyticsPage,analyticsReferrer,isCompanyPhoneLink,trackSuccessfulIcbcEnquiry,sendAnalyticsEvent,ANALYTICS_CHOICE_KEY} from '../src/lib/analytics.ts';

test('measurement admits known public routes and drops queries, fragments and arbitrary titles',()=>{
 const page=analyticsPage('/vehicle-write-off?email=private@example.com#documents=private-grant');
 assert.equal(page.page_location,'https://www.rfautogroup.com/vehicle-write-off');
 assert.equal(JSON.stringify(page).includes('private'),false);
 for(const route of ['/api/forms/submit','/request-appraisal','/test-form/8','/client/private-name','https://evil.example/vehicle-write-off'])assert.equal(analyticsPage(route),undefined);
});
test('referrer tracking retains search source without private paths or query strings',()=>{
 assert.equal(analyticsReferrer('https://www.google.com/search?q=private-name'), 'https://www.google.com/');
 assert.equal(analyticsReferrer('https://www.rfautogroup.com/vehicle-write-off?email=private#documents=grant'),'https://www.rfautogroup.com/vehicle-write-off');
 for(const url of ['https://example.com/customer/private','https://rfautogroup.com/client/name','javascript:alert(1)','bad'])assert.equal(analyticsReferrer(url),'');
});
test('only the public company telephone number matches phone-click measurement',()=>{
 for(const href of ['tel:+17789082804','tel:778-908-2804','tel:(778) 908-2804'])assert.equal(isCompanyPhoneLink(href),true);
 for(const href of ['tel:1234567890','mailto:info@rfautogroup.com','tel:+17789082804?name=private','tel:+17789082804;ext=private'])assert.equal(isCompanyPhoneLink(href),false);
});
test('ICBC completion is counted only after a strict successful backend result, with no form data',()=>{
 const originalWindow=globalThis.window,originalDocument=globalThis.document,originalStorage=globalThis.localStorage;
 const calls=[];let choice='accepted';
 globalThis.window={location:{pathname:'/vehicle-write-off'},fournierAnalyticsEnabled:true,gtag:(...args)=>calls.push(args)};
 globalThis.document={referrer:'https://www.google.ca/search?q=private'};
 globalThis.localStorage={getItem:key=>key===ANALYTICS_CHOICE_KEY?choice:null};
 try{
  for(const accepted of [false,undefined,'true',1])trackSuccessfulIcbcEnquiry(8,'ICBC Total Loss Offer Review',accepted);
  trackSuccessfulIcbcEnquiry(6,'ICBC Total Loss Offer Review',true);
  trackSuccessfulIcbcEnquiry(8,'PST Vehicle Appraisal',true);
  assert.equal(calls.length,0);
  trackSuccessfulIcbcEnquiry(8,'ICBC Total Loss Offer Review',true);
  assert.equal(calls.length,1);assert.equal(calls[0][1],'icbc_enquiry_success');
  assert.deepEqual(Object.keys(calls[0][2]).sort(),['send_to','page_location','page_title','content_group','page_referrer','service_type','form_id'].sort());
  assert.equal(JSON.stringify(calls).includes('private'),false);
  choice='declined';sendAnalyticsEvent('phone_click','/vehicle-write-off');assert.equal(calls.length,1);
  choice='accepted';globalThis.window.gtag=()=>{throw Error('blocked analytics');};
  assert.doesNotThrow(()=>trackSuccessfulIcbcEnquiry(8,'ICBC Total Loss Offer Review',true));
 }finally{globalThis.window=originalWindow;globalThis.document=originalDocument;globalThis.localStorage=originalStorage;}
});
