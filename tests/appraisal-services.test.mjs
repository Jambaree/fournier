import test from 'node:test';
import assert from 'node:assert/strict';
import { APPRAISAL_SERVICES, getAppraisalService, getAppraisalServiceForPath, getServiceRequestUrl, getInitialIntakeValues } from '../src/lib/appraisal-services.ts';
const form={id:6,fields:[{id:1,type:'select',choices:APPRAISAL_SERVICES.map(s=>({text:s.label,value:s.label}))}]};
test('each configured service preselects the actual Gravity Forms choice value',()=>{
 for(const s of APPRAISAL_SERVICES)assert.deepEqual(getInitialIntakeValues(form,s.key),{input_1:s.label});
});
test('invalid service parameters and other forms cannot inject field values',()=>{
 assert.equal(getInitialIntakeValues(form,'<script>'),undefined);
 assert.equal(getInitialIntakeValues({...form,id:1},'pst'),undefined);
 assert.equal(getAppraisalService(['pst']),undefined);
});
test('a missing backend choice is not invented in the browser',()=>{
 assert.equal(getInitialIntakeValues({id:6,fields:[{id:1,type:'select',choices:[]}]},'other'),undefined);
});
test('total-loss enquiries preselect the existing production form choice without enabling unfinished intake',()=>{
 const enquiry={id:8,fields:[{id:1,type:'select',choices:[{text:'ICBC Total Loss Offer Review',value:'existing-total-loss-choice'}]}]};
 assert.deepEqual(getInitialIntakeValues(enquiry,'total-loss'),{input_1:'existing-total-loss-choice'});
 assert.equal(getInitialIntakeValues(enquiry,'pst'),undefined);
 assert.equal(getInitialIntakeValues({...enquiry,fields:[]},'total-loss'),undefined);
});
test('only public service-page links map to request routes',()=>{
 for(const s of APPRAISAL_SERVICES.filter(s=>s.path)){
  assert.equal(getAppraisalServiceForPath(s.path+'/').key,s.key);
  assert.equal(getAppraisalServiceForPath('https://www.rfautogroup.com'+s.path).key,s.key);
  assert.equal(getServiceRequestUrl(s.key),'/request-appraisal?service='+s.key);
 }
 assert.equal(getAppraisalServiceForPath('https://example.com/vehicle-write-off'),undefined);
});
