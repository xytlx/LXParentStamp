'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const file = process.argv[2] || path.join(__dirname, '../LXParentStamp.html');
const source = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
const script = source.match(/<script id="core">([\s\S]+?)<\/script>/)?.[1];
function engine() {
  assert.ok(script, 'Offline page must provide its mapping and archive engine');
  return new Function(script + '\nreturn {plan, archive, validate, readEntries}')();
}
const items = (...paths) => paths.map((path,i)=>({path, file:new File([String(i)],path.split('/').pop())}));
const names = rows => rows.map(r=>r.output);

test('prefix uses nearest ancestors in original order and keeps shallow names', ()=>{
  const {plan} = engine();
  const input = items('Field/A/Day/file.tar.gz','Field/.env','loose.txt');
  assert.deepEqual(names(plan(input, 2, '-')), ['Field-.env','A-Day-file.tar.gz','loose.txt']);
  assert.deepEqual(names(plan(input, 0, ' ')), ['Field .env','Field A Day file.tar.gz','loose.txt']);
  assert.ok(plan(input, 2, '-')[0].issues.includes('shallow'));
  assert.ok(plan(input, 1, '_')[2].issues.includes('root'));
});
test('existing numbered outputs stay intact, even under case and Unicode folding', ()=>{
  const r = engine().plan(items('a/May/X.png','b/may/x.PNG','c/May/X (2).png','e/é/a','f/e\u0301/a'), 1, '_');
  assert.deepEqual(names(r), ['May_X.png','may_x (3).PNG','May_X (2).png','é_a','é_a (2)']);
  assert.ok(r[1].issues.includes('case'));
  assert.ok(r[4].issues.includes('duplicate'));
});
test('30 namesakes keep 30 distinct copies and stable paths', ()=>{
  const input=items(...Array.from({length:30},(_,i)=>'Trip/'+String(i).padStart(2,'0')+'/May/A.md'));
  const {plan} = engine();
  const r = plan(input,1,'_');
  assert.equal(r.length,30);
  assert.equal(new Set(names(r)).size,30);
  assert.equal(r[29].output,'May_A (30).md');
  assert.deepEqual(names(plan(input.reverse(),1,'_')), names(r));
  assert.equal(r[0].path,'Trip/00/May/A.md');
});
test('device names, bidi tricks, separators and trailing periods cannot escape copies', ()=>{
  const r=engine().plan(items('CON.txt','Lpt¹.a.b','a/b?/x:*.txt.','A\\B/\u202ecat','bad /AUX.txt','CON.foo/test'),1,'_');
  for (const row of r) {
    assert.doesNotMatch(row.output, /[<>:"/\\|?*\u202e]|[ .]$|^(con|aux|lpt¹)\./i);
    assert.ok(row.issues.length);
  }
  assert.equal(r.filter(x=>x.issues.includes('reserved')).length,4);
  for (const p of ['/out','../evil','root/../x','a//b','a/./b','a/\0b']) {
    assert.throws(()=>engine().plan(items(p),1,'_'));
  }
});
test('length budget counts UTF-8 including suffix and preserves the extension', ()=>{
  const dir='文🌐'.repeat(43);
  const rows=engine().plan(items(dir+'/A.csv',dir+'/A.csv'),1,'_');
  for(const row of rows) {
    assert.ok(Buffer.byteLength(row.output)<=180);
    assert.match(row.output, /\.csv$/);
    assert.doesNotMatch(row.output,/\uFFFD/u);
    assert.ok(row.issues.includes('shortened'));
    assert.ok(row.issues.includes('longPath'));
  }
  assert.notEqual(rows[0].output,rows[1].output);
});
test('limits and empty batches fail before reading', ()=>{
  const {validate}=engine();
  assert.throws(()=>validate([]),/empty/);
  assert.throws(()=>validate(Array(3001).fill(items('x')[0])),/limit/);
  assert.throws(()=>validate([{path:'a',file:{size:536870913}}]),/limit/);
  assert.throws(()=>validate(items('x'.repeat(4097))),/limit/);
});
test('directory reading continues past page 1 and propagates errors', async()=>{
  const {readEntries}=engine();
  const leaf=name=>({isFile:true,name,file:ok=>ok(new File([name],name))});
  const pages=[[leaf('a')],[leaf('b')],[]];
  const folder={name:'D',isDirectory:true,createReader:()=>({readEntries:ok=>ok(pages.shift())})};
  assert.deepEqual((await readEntries([folder],()=>{})).map(x=>x.path),['D/a','D/b']);
  const fail={name:'bad',isFile:true,file:(_,err)=>err(Error('lost'))};
  await assert.rejects(readEntries([leaf('ok'),fail],()=>{}),/lost/);
});
test('ZIP export has real headers, cancellation and no partial success on read failure', async()=>{
  const {plan,archive}=engine();
  const r=plan(items('a/文.txt'),1,'_');
  const zip=await archive(r,'en',()=>{});
  const bytes=Buffer.from(await zip.arrayBuffer());
  assert.equal(bytes.readUInt32LE(0),0x04034b50);
  assert.equal(bytes.readUInt32LE(bytes.length-22),0x06054b50);
  assert.equal(bytes.readUInt16LE(bytes.length-12),3);
  await assert.rejects(archive(r,'en',()=>{throw Error('cancel')}),/cancel/);
  r[0].file={size:10,arrayBuffer:async()=>{throw Error('gone')}};
  await assert.rejects(archive(r,'en',()=>{}),/gone/);
});
test('case matching also protects against sharp-s forms', ()=>{
  const rows=engine().plan(items('1/A/ß.txt','2/A/ẞ.txt'),1,'_');
  assert.equal(rows[1].output,'A_ẞ (2).txt');
});
test('directory handles preserve nested paths and propagate missing files', async()=>{
  const {readEntries}=engine();
  const entry={kind:'file',name:'data',getFile:async()=>new File(['content'],'data')};
  const folder={kind:'directory',name:'Initial',async *values(){yield entry}};
  const rows=await readEntries([folder],()=>{});
  assert.deepEqual(rows.map(r=>r.path),['Initial/data']);
  entry.getFile=async()=>{throw Error('missing')};
  await assert.rejects(readEntries([folder],()=>{}),/missing/);
});
test('same relative paths from different dropped roots retain their input positions', async()=>{
  const api=engine();
  const folder=value=>({kind:'directory',name:'May',async *values(){
    yield {kind:'file',name:'a.txt',getFile:async()=>new File([value],'a.txt')};
  }});
  const rows=api.plan(await api.readEntries([folder('N'),folder('S')],()=>{}),1,'_');
  assert.deepEqual(rows.map(r=>r.rootIndex),[1,2]);
  assert.deepEqual(rows.map(r=>r.path),['May/a.txt','May/a.txt']);
  assert.deepEqual(names(rows),['May_a.txt','May_a (2).txt']);
  const archive=await api.archive(rows,'en',()=>{});
  assert.match(await archive.text(),/"rootIndex": 2/);
});
