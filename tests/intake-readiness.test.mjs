import test from 'node:test';
import assert from 'node:assert/strict';
import { isIntakeAcceptingSubmissions } from '../src/lib/intake-readiness.ts';
test('unfinished intake defaults to disabled and existing contact forms remain enabled',()=>{
 const original=process.env.APPRAISAL_INTAKE_ENABLED;
 try{
  delete process.env.APPRAISAL_INTAKE_ENABLED;
  assert.equal(isIntakeAcceptingSubmissions(6),false);
  assert.equal(isIntakeAcceptingSubmissions(1),true);
  process.env.APPRAISAL_INTAKE_ENABLED='false';
  assert.equal(isIntakeAcceptingSubmissions(6),false);
  process.env.APPRAISAL_INTAKE_ENABLED='true';
  assert.equal(isIntakeAcceptingSubmissions(6),true);
 }finally{
  if(original===undefined)delete process.env.APPRAISAL_INTAKE_ENABLED;
  else process.env.APPRAISAL_INTAKE_ENABLED=original;
 }
});
