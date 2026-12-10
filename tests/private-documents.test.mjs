import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDocumentSession, parseDocumentLink, documentFileError } from '../src/lib/private-documents.ts';
const valid = {token:'x'.repeat(43),expires_at:'2026-12-10T04:00:00Z',upload_url:'https://fournierwp.wpenginepowered.com/wp-json/fournier-documents/v1/upload',reference:'RF-279',max_file_bytes:10485760,max_total_bytes:62914560,max_files:12};
test('upload session accepts only the fixed production endpoint and limits',()=>{
 assert.deepEqual(parseDocumentSession(valid),valid);
 for(const patch of [{upload_url:'https://evil.example/upload'},{upload_url:valid.upload_url+'?redirect=evil'},{token:'bad'},{reference:'<script>'},{expires_at:'invalid'},{max_files:1000},{max_file_bytes:99999999}])assert.equal(parseDocumentSession({...valid,...patch}),null);
 for(const value of [null,undefined,'',{},[]])assert.equal(parseDocumentSession(value),null);
});
test('file selection rejects wrong extensions, empty and oversized files',()=>{
 for(const name of ['report.pdf','image.JPG','phone.heic','phone.HEIF','image.png'])assert.equal(documentFileError({name,size:512}),null);
 for(const f of [{name:'run.php',size:5},{name:'report.pdf.exe',size:5},{name:'empty.pdf',size:0},{name:'large.jpg',size:10485761}])assert.ok(documentFileError(f));
});

test('return upload links are bounded, expiring and endpoint-validated',()=>{
 const s={...valid,expires_at:new Date(Date.now()+3600000).toISOString()};
 const link=v=>'#documents='+Buffer.from(JSON.stringify(v)).toString('base64url');
 assert.deepEqual(parseDocumentLink(link(s)),s);
 assert.equal(parseDocumentLink(link({...s,expires_at:'2020-01-01T00:00:00Z'})),null);
 assert.equal(parseDocumentLink(link({...s,upload_url:'https://evil.example'})),null);
 assert.equal(parseDocumentLink('#documents='+ 'a'.repeat(2000)),null);
 assert.equal(parseDocumentLink('#documents=bad'),null);
});
