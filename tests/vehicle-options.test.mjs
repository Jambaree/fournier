import test from 'node:test';
import assert from 'node:assert/strict';
import { vehicleOptionsUrl, parseVehicleOptions } from '../src/lib/vehicle-options.ts';

test('catalogue requests use fixed provider endpoints and exact make IDs',()=>{
 assert.equal(vehicleOptionsUrl('makes').hostname,'vpic.nhtsa.dot.gov');
 assert.equal(vehicleOptionsUrl('models','448','2020').pathname,'/api/vehicles/GetModelsForMakeIdYear/makeId/448/modelyear/2020');
 assert.equal(vehicleOptionsUrl('models','448','1985').pathname,'/api/vehicles/GetModelsForMakeId/448');
 for(const id of ['0','../secret','https://example.com','-2','448/make'])assert.throws(()=>vehicleOptionsUrl('models',id,'2020'));
 assert.throws(()=>vehicleOptionsUrl('models','448','oops'));
 assert.throws(()=>vehicleOptionsUrl('unknown'));
});
test('catalogue results are deduplicated and invalid entries discarded',()=>{
 assert.deepEqual(parseVehicleOptions({Results:[{Make_ID:448,Make_Name:'Toyota'},{Make_ID:448,Make_Name:'Toyota'},null,{Make_ID:'bad',Make_Name:'Bad'},{Make_ID:1,Make_Name:''}]},'makes'),{makes:[{id:448,name:'Toyota'}]});
 assert.deepEqual(parseVehicleOptions({Results:[{Model_Name:'Corolla'},{Model_Name:'Corolla'},null,{Model_Name:''},{Model_Name:123},{Model_Name:'Camry'}]},'models'),{models:['Camry','Corolla']});
 assert.throws(()=>parseVehicleOptions({},'models'));
});
