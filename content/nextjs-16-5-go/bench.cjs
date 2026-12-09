const http = require('node:http');
const {performance} = require('node:perf_hooks');
const assert = require('node:assert/strict');

const paths = {
  site: ['/', '/pricing', '/tr-TR/pricing', '/docs', '/blog/a-diff-is-only-half-the-story', '/tr-TR'],
  ssr: ['/bench/live'], go: ['/api/bench/go'], node: ['/api/bench/node'],
};
const profiles = Object.keys(paths);
const levels = [1, 16, 64];
const totals = new Map(), runs = [], expected = new Map();
let sequence = 0;
const nearest = (sorted,p) => sorted[Math.ceil(sorted.length * p)-1];

function fetchPage(profile, path, agent, preflight=false) {
  const requestId = String(++sequence).padStart(8,'0');
  const api = profile === 'node' || profile === 'go';
  const headers = {accept:api?'application/json':'text/html', 'accept-language':'en-GB','accept-encoding':'identity'};
  if (profile !== 'site') headers['x-bench-id'] = requestId;
  return new Promise((resolve,reject) => {
    const start = performance.now();
    const req = http.get({hostname:'next',port:3000,path,agent,headers},res=>{
      const chunks = [];
      let bytes = 0;
      res.on('data',chunk=>{
        bytes += chunk.length;
        if (preflight || profile !== 'site') chunks.push(chunk);
      });
      res.on('error',reject);
      res.on('end',()=>{
        const ms = performance.now()-start;
        try {
          assert.equal(res.statusCode,200);
          if(profile === 'site' && !preflight) assert.equal(bytes,expected.get(path));
          else {
            const body = Buffer.concat(chunks).toString();
            if(profile === 'site') {
              assert.ok(body.includes('<main') && body.includes('lang="'+(path.startsWith('/tr-TR')?'tr-TR':'en-GB')+'"'));
              assert.ok(body.includes('https://inkspect.ai'+path) || path === '/');
              expected.set(path,bytes);
            } else {
              assert.match(res.headers['cache-control'] || '', /no-store/);
              let total = 0;
              for(let i=0;i<32;i++) total += (Number(requestId)+7*i)%41;
              if(api) {
                assert.equal(res.headers['x-bench-runtime'],profile);
                assert.equal(body,JSON.stringify({requestId,total}));
              } else {
                assert.ok(body.includes('<main data-request="'+requestId+'" data-total="'+total+'">'));
                if(preflight) assert.equal((body.match(/<tr>/g)||[]).length,32);
              }
            }
          }
          resolve(ms);
        } catch(e) { reject(e); }
      });
    });
    req.setTimeout(15000,()=>req.destroy(new Error('timeout')));
    req.on('error',reject);
  });
}

async function phase(profile,c,seconds,record,round) {
  const agent = new http.Agent({keepAlive:true,maxSockets:c});
  const samples = [], errors = {};
  let issued = 0;
  const start = performance.now(), end = start+seconds*1000;
  async function client() {
    while(performance.now()<end) {
      const path=paths[profile][issued++ % paths[profile].length];
      try { const ms = await fetchPage(profile,path,agent); if(record) samples.push(ms); }
      catch(e) { errors[e.message]=(errors[e.message]||0)+1; }
    }
  }
  await Promise.all(Array.from({length:c}, client));
  const elapsed=(performance.now()-start)/1000;
  agent.destroy();
  assert.equal(Object.keys(errors).length,0,JSON.stringify(errors));
  if(!record) return;
  const key=profile+':'+c;
  if(!totals.has(key)) totals.set(key,{samples:[],seconds:0,rounds:0});
  const bucket=totals.get(key);
  for(const ms of samples) bucket.samples.push(ms);
  bucket.seconds+=elapsed;
  bucket.rounds++;
  samples.sort((a,b)=>a-b);
  const result={round,profile,c,issued,errors,p99ms:nearest(samples,.99),rps:issued/elapsed};
  runs.push(result);
  console.error(JSON.stringify(result));
}

(async()=>{
  for(const profile of profiles) {
    for(const path of paths[profile]) await fetchPage(profile,path,false,true);
    await phase(profile,8,4,false);
  }
  for(let round=0;round<3;round++) {
    for(const c of round===1?[64,16,1]:levels) {
      const first=(round+levels.indexOf(c))%profiles.length;
      for(const profile of [...profiles.slice(first),...profiles.slice(0,first)]) {
        await phase(profile,c,1,false);
        console.error('START',round,profile,c);
        await phase(profile,c,10,true,round+1);
        console.error('END',round,profile,c);
      }
    }
  }
  const pooled={};
  for(const [key,b] of totals) {
    b.samples.sort((a,b)=>a-b);
    pooled[key]={p99ms:nearest(b.samples,.99),p95ms:nearest(b.samples,.95),
      rps:b.samples.length/b.seconds,successful:b.samples.length,rounds:b.rounds};
  }
  console.log(JSON.stringify({version:'16.5.1',routes:paths,bytes:Object.fromEntries(expected),runs,pooled},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
