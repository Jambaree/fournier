import test from 'node:test';
import assert from 'node:assert/strict';
import {validCustomerSession,isAccountOrigin,isCustomerAction} from '../src/lib/customer-accounts.ts';
import {isMarketingPage} from '../src/lib/public-seo.ts';
import {analyticsPage} from '../src/lib/analytics.ts';
test('only expected account actions and native opaque session formats are admitted',()=>{assert.equal(validCustomerSession('12:'+ 'A'.repeat(43)),true);for(const v of [null,'','0:'+ 'A'.repeat(43),'12:'+ 'A'.repeat(42),'12:../../etc','12:'+ 'A'.repeat(43)+'\n'])assert.equal(validCustomerSession(v),false);for(const a of ['login','register','forgot','reset','logout'])assert.equal(isCustomerAction(a),true);for(const a of ['approve','enable','session','../../admin',null])assert.equal(isCustomerAction(a),false)});
test('account writes require the exact public origin and reject lookalikes and missing origins',()=>{assert.equal(isAccountOrigin('https://www.rfautogroup.com','https://www.rfautogroup.com/api/customer-account'),true);for(const origin of [null,'null','https://rfautogroup.com','https://www.rfautogroup.com.evil.test','http://www.rfautogroup.com'])assert.equal(isAccountOrigin(origin,'https://www.rfautogroup.com/api/customer-account'),false)});
test('customer account routes stay outside the public sitemap and Analytics allowlist',()=>{for(const path of ['/customer-login','/customer-account']){assert.equal(isMarketingPage(path),false);assert.equal(analyticsPage(path+'#key=private'),undefined)}});
