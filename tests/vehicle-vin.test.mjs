import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeVehicleVin, isLookupVin, normalizeVin } from '../src/lib/vehicle-vin.ts';
import { getVehicleFieldMap, getEnquiryVehicleFieldMap, prepareEnquiryVehicleData } from '../src/lib/vehicle-form-fields.ts';

const VIN='1HGCM82633A004352';
const row={ErrorCode:'0',ModelYear:'2003',Make:'HONDA',Model:'Accord',Trim:'EX-V6'};
const respond=(value)=>async()=>Response.json({Results:[value]});
const isStatus=(status)=>(error)=>error.status===status;

test('VINs are normalized while short serial numbers remain manual-only',()=>{
 assert.equal(normalizeVin('  '+VIN.toLowerCase()+' '),VIN);
 assert.equal(isLookupVin(VIN),true);
 assert.equal(isLookupVin('ABC123'),false);
 assert.equal(isLookupVin('1HGCM82633A00435I'),false);
});
test('invalid VINs never contact the provider',async()=>{
 let called=false;
 await assert.rejects(decodeVehicleVin('ABC123',undefined,async()=>{called=true;throw Error();}),isStatus(400));
 assert.equal(called,false);
});
test('valid results expose only editable vehicle details and use uncached requests',async()=>{
 const result=await decodeVehicleVin(VIN,2003,async(url,options)=>{
  assert.equal(url.hostname,'vpic.nhtsa.dot.gov');
  assert.equal(url.searchParams.get('modelyear'),'2003');
  assert.equal(options.cache,'no-store');
  assert.ok(options.signal instanceof AbortSignal);
  return Response.json({Results:[{...row,VIN,OwnerName:'must not be returned'}]});
 });
 assert.deepEqual(result.vehicle,{year:'2003',make:'HONDA',model:'Accord',trim:'EX-V6'});
 assert.equal(JSON.stringify(result).includes(VIN),false);
 assert.equal(JSON.stringify(result).includes('OwnerName'),false);
});
test('missing trim remains missing rather than being inferred from series',async()=>{
 const result=await decodeVehicleVin(VIN,undefined,respond({...row,Trim:'',Series:'Sport'}));
 assert.equal(result.vehicle.trim,'');
 assert.equal(result.warnings.length,1);
});
test('not-applicable trim remains a manual field',async()=>{
 const result=await decodeVehicleVin(VIN,undefined,respond({...row,Trim:'Not Applicable'}));
 assert.equal(result.vehicle.trim,'');
});
for(const code of ['1','6,14','8','0,11','']){
 test('provider error '+JSON.stringify(code)+' cannot populate the form',async()=>{
  await assert.rejects(decodeVehicleVin(VIN,undefined,respond({...row,ErrorCode:code})),isStatus(422));
 });
}
test('partial data cannot silently populate a mismatched vehicle',async()=>{
 await assert.rejects(decodeVehicleVin(VIN,undefined,respond({...row,Model:''})),isStatus(422));
});
test('upstream failures and timeouts preserve the manual path',async()=>{
 await assert.rejects(decodeVehicleVin(VIN,undefined,async()=>new Response('unavailable',{status:503})),isStatus(502));
 await assert.rejects(decodeVehicleVin(VIN,undefined,async()=>{throw new DOMException('Timed out','TimeoutError');}),isStatus(502));
 await assert.rejects(decodeVehicleVin(VIN,undefined,async()=>new Response('not-json')),isStatus(502));
});
test('missing results and invalid years fail safely',async()=>{
 await assert.rejects(decodeVehicleVin(VIN,undefined,async()=>Response.json({Results:[]})),isStatus(422));
 await assert.rejects(decodeVehicleVin(VIN,'yesterday',respond(row)),isStatus(400));
});
const fields=['VIN / serial number','Vehicle year','Make','Model','Trim / version'].map((label,i)=>({id:i+1,label,type:'text'}));
test('only the intake form receives lookup controls',()=>{
 assert.equal(getVehicleFieldMap(1,fields),null);
 assert.deepEqual(getVehicleFieldMap(6,fields),{vin:'input_1',year:'input_2',make:'input_3',model:'input_4',trim:'input_5'});
});
test('incomplete or ambiguous fields do not populate unrelated inputs',()=>{
 assert.equal(getVehicleFieldMap(6,fields.slice(0,4)),null);
 assert.equal(getVehicleFieldMap(6,[...fields,{id:10,label:'VIN',type:'text'}]),null);
});
test('field IDs may differ and explicit field markers are supported',()=>{
 const renamed=fields.map((f,i)=>({...f,id:i+20,label:'Custom '+i,cssClass:['vehicle-vin','vehicle-year','vehicle-make','vehicle-model','vehicle-trim'][i]}));
 assert.deepEqual(getVehicleFieldMap(6,renamed),{vin:'input_20',year:'input_21',make:'input_22',model:'input_23',trim:'input_24'});
});

test('the owner’s saved intake labels map to the same editable vehicle fields',()=>{
 const saved=['Vehicle Identification Number (VIN)','Year','Make - Manufacturer','Vehicle Model','Trim'].map((label,i)=>({id:i+6,label,type:'text'}));
 assert.deepEqual(getVehicleFieldMap(6,saved),{vin:'input_6',year:'input_7',make:'input_8',model:'input_9',trim:'input_10'});
});

const enquiryFields=['Vehicle Year','Vehicle Make','Vehicle Model','Trim or Conversion (optional)'].map((label,i)=>({id:[7,8,9,10][i],label,type:'text'}));
test('existing enquiry fields receive VIN support without inventing a Gravity Forms field',()=>{
 assert.deepEqual(getEnquiryVehicleFieldMap(8,enquiryFields),{vin:'vehicle_lookup_vin',year:'input_7',make:'input_8',model:'input_9',trim:'input_10'});
 assert.equal(getEnquiryVehicleFieldMap(1,enquiryFields),null);
 assert.equal(getEnquiryVehicleFieldMap(8,enquiryFields.slice(0,3)),null);
});
test('an enquiry VIN is retained in the existing message and never sent as an invented field',()=>{
 const values={vehicle_lookup_vin:' '+VIN.toLowerCase()+' ',input_7:'2003',input_11:'Please review the offer.'};
 const data=prepareEnquiryVehicleData(values);
 assert.equal(data.vehicle_lookup_vin,undefined);
 assert.equal(data.input_7,'2003');
 assert.equal(data.input_11,'VIN / serial number: '+VIN+'\n\nPlease review the offer.');
 assert.equal(values.input_11,'Please review the offer.');
 assert.equal(prepareEnquiryVehicleData({vehicle_lookup_vin:'',input_11:'Manual enquiry.'}).input_11,'Manual enquiry.');
});
