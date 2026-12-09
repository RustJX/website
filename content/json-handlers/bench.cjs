const http = require('node:http');
const assert = require('node:assert/strict');
const {performance} = require('node:perf_hooks');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const out = process.env.RESULT_DIR || '/data';
const handlers = [
  {name:'Go', host:'next', route:'/api/bench/go', runtime:'go'},
  {name:'TypeScript', host:'next', route:'/api/bench/node', runtime:'node'},
  {name:'RustJX', host:'rust', route:'/api/bench/rust', runtime:'rustjx'},
];
const levels = [1,16,64];
const rounds = [], pooled = new Map(), order = [];
let sequence = 0;
const nearest = (sorted,p) => sorted[Math.ceil(sorted.length*p)-1];
const save = (name,data) => fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n');

function fetchPage(handler, id, agent, capture = false) {
  let total = 0;
  for(let i=0, seed=Number(id); i<32; i++) total += (seed+7*i)%41;
  const expected = Buffer.from(JSON.stringify({requestId:id,total}));
  const headers = {accept:'application/json','accept-encoding':'identity','x-bench-id':id};
  return new Promise((resolve,reject)=>{
    const start = performance.now();
    const req = http.get({hostname:handler.host,port:3000,path:handler.route,headers,agent}, res=>{
      const chunks = [];
      res.on('data',chunk=>chunks.push(chunk));
      res.on('error',reject);
      res.on('end',()=>{
        const ms = performance.now()-start;
        try {
          const body = Buffer.concat(chunks);
          assert.equal(res.statusCode,200);
          assert.equal(res.headers['content-type'],'application/json');
          assert.equal(res.headers['cache-control'],'private, no-store');
          assert.equal(res.headers['x-bench-runtime'],handler.runtime);
          assert.ok(!res.headers['content-encoding'] || res.headers['content-encoding']==='identity');
          assert.ok(body.equals(expected),'JSON byte mismatch');
          resolve(capture ? {body, headers:res.headers, status:res.statusCode} : ms);
        } catch(e) { reject(e); }
      });
    });
    req.setTimeout(15000,()=>req.destroy(new Error('15s timeout')));
    req.on('error',reject);
  });
}

async function preflight() {
  const evidence = [];
  for(const id of ['00000000','00000001','00006173','12345678','99999999']) {
    let first;
    for(const handler of handlers) {
      const {body,headers,status} = await fetchPage(handler,id,false,true);
      if(first) assert.ok(body.equals(first),'handler responses differ');
      first = body;
      evidence.push({handler:handler.name, id, status, body:body.toString(), hex:body.toString('hex'),
        contentType:headers['content-type'],cacheControl:headers['cache-control'],runtime:headers['x-bench-runtime']});
    }
  }
  save('preflight.json',evidence);
}

async function phase(handler, c, seconds, window) {
  const agent = new http.Agent({keepAlive:true, maxSockets:c});
  const samples = [], errors = {};
  let issued=0, successful=0;
  const startedAt = new Date().toISOString();
  if(window) console.error('START',window.index);
  const start=performance.now(), cutoff=start+seconds*1000;
  async function client() {
    while(performance.now()<cutoff) {
      const id=String(++sequence).padStart(8,'0');
      issued++;
      try {
        const ms=await fetchPage(handler,id,agent);
        successful++;
        if(window) samples.push(ms);
      } catch(e) {
        const key=e.code || e.message;
        errors[key]=(errors[key]||0)+1;
      }
    }
  }
  await Promise.all(Array.from({length:c},client));
  const elapsed=(performance.now()-start)/1000;
  if(window) console.error('END',window.index);
  agent.destroy();
  if(!window) {
    assert.equal(issued,successful,'warm-up failed: '+JSON.stringify(errors));
    return;
  }
  const endedAt=new Date().toISOString();
  const key=handler.name+':'+c;
  if(!pooled.has(key)) pooled.set(key,{samples:[],seconds:0,errors:0});
  const bucket=pooled.get(key);
  bucket.seconds+=elapsed;
  bucket.errors+=issued-successful;
  for(const ms of samples) bucket.samples.push(ms);
  const rawFile='latencies/window-'+String(window.index).padStart(2,'0')+'.f64le.gz';
  const binary=Buffer.allocUnsafe(samples.length*8);
  samples.forEach((ms,i)=>binary.writeDoubleLE(ms,i*8));
  fs.writeFileSync(path.join(out,rawFile),zlib.gzipSync(binary,{level:1}));
  samples.sort((a,b)=>a-b);
  const record={...window,startedAt,endedAt,elapsedSeconds:elapsed,issued,successful,errors:issued-successful,errorCounts:errors,
    p95ms:nearest(samples,.95),p99ms:nearest(samples,.99),requestsPerSecond:successful/elapsed,rawFile};
  rounds.push(record);
  save('rounds.json',rounds);
  console.error(JSON.stringify(record));
}

(async()=>{
  fs.mkdirSync(path.join(out,'latencies'),{recursive:true});
  await preflight();
  for(const h of handlers) await phase(h,8,4);
  for(let round=0;round<3;round++) {
    for(const c of round===1?[64,16,1]:levels) {
      const first=(round+levels.indexOf(c))%handlers.length;
      const rotated=[...handlers.slice(first),...handlers.slice(0,first)];
      for(const [position,h] of rotated.entries()) {
        await phase(h,c,1);
        const w={index:order.length+1,round:round+1,connections:c,position:position+1,handler:h.name};
        order.push(w);
        await phase(h,c,10,w);
      }
    }
  }
  const rows=[];
  for(const h of handlers) {
    for(const c of levels) {
      const b=pooled.get(h.name+':'+c);
      b.samples.sort((a,b)=>a-b);
      rows.push({handler:h.name,connections:c,p99ms:nearest(b.samples,.99),p95ms:nearest(b.samples,.95),
        requestsPerSecond:b.samples.length/b.seconds,successful:b.samples.length,errors:b.errors,elapsedSeconds:b.seconds});
    }
  }
  save('results.json',{frameworks:{next:'16.5.1',rustjx:'0.2.3'},rows,order});
})().catch(e=>{console.error(e);process.exitCode=1;});
