import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { emailRelay, safeCity, signArrival } from '../lib/visitor-email-server.ts';
import { notifyVisitorArrival } from '../lib/visitor-email-client.ts';

const secret = 'a'.repeat(64);
const event = { id: randomUUID(), at: Date.now(), page: '/packages', device: 'mobile', os: 'iOS', browser: 'Mobile Safari', city: 'Chennai', country: 'India', pace: 'f'.repeat(24) };

test('Google relay URL is server-only and the city is constrained to a location label', () => {
  const url = 'https://script.google.com/macros/s/test/exec';
  assert.deepEqual(emailRelay(url + '#' + secret), { url, key: secret });
  for (const invalid of [url, url.replace('google.com', 'google.com.example') + '#' + secret, url + '?email=test#' + secret, url + '#wrong']) assert.equal(emailRelay(invalid), null);
  assert.equal(safeCity('S%C3%A3o%20Paulo'), 'São Paulo');
  assert.equal(safeCity('Chennai%0Aforward'), '');
  assert.equal(safeCity('broken%'), '');
});

test('Google mail sends to the fixed inbox once, rejects unsigned events and protects the lead quota', () => {
  const properties = new Map([['VISITOR_EMAIL_KEY', secret]]);
  const props = { getProperty: key => properties.get(key), setProperty: (k, v) => properties.set(k, v), deleteProperty: k => properties.delete(k), getProperties: () => Object.fromEntries(properties) };
  const pace = new Map(), messages = [];
  let remaining = 100, fail = false;
  const env = {
    PropertiesService: { getScriptProperties: () => props },
    CacheService: { getScriptCache: () => ({ get: k => pace.get(k), put: (k,v) => pace.set(k,v) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: value => ({ setMimeType: () => JSON.parse(value) }) },
    Utilities: { Charset: { UTF_8: 'utf8' }, computeHmacSha256Signature: (message, key) => [...createHmac('sha256',key).update(message).digest()], formatDate: () => '01 Dec 2026, 9:00 AM' },
    MailApp: { getRemainingDailyQuota: () => remaining, sendEmail: msg => { if (fail) throw Error('transient mail failure'); messages.push(msg); } },
  };
  vm.createContext(env);
  vm.runInContext(readFileSync(new URL('../integrations/visitor-email/Code.gs',import.meta.url),'utf8'), env);
  const post = (visit, key = secret) => {
    const message=JSON.stringify(visit);
    return env.doPost({postData:{contents:JSON.stringify({message,signature:signArrival(key,message)})}}).status;
  };
  assert.equal(post(event,'wrong'),'invalid');
  assert.equal(post({...event,at:event.at - 3600000}),'invalid');
  assert.equal(post({...event,to:'untrusted@example.com'}),'sent');
  assert.equal(post(event),'duplicate');
  remaining=10;
  const second = {...event,id:randomUUID()};
  assert.equal(post(second),'limited');
  remaining=95; fail=true;
  assert.equal(post(second),'retry');
  fail=false;
  assert.equal(post(second),'sent');
  assert.equal(messages.length,2);
  assert.equal(messages[0].to,'bindbuilds@gmail.com');
  for (const term of ['/packages','Chennai, India','iOS','Mobile Safari','IST']) assert.ok(messages[0].body.includes(term));
  assert.ok(!messages[0].body.includes(event.id) && !messages[0].body.includes(event.pace));
});

test('retries and other pages keep a single arrival ID and the clean landing path', async t => {
  const saved=new Map(), requests=[];
  let status=503;
  const window={location:new URL('https://www.bindbuilds.com/packages?phone=private#notes'),localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)}};
  const globals={window, document:{visibilityState:'visible'}, navigator:{locks:{request:(_k,fn)=>fn()}}, fetch:async (_url,opts)=>{requests.push(JSON.parse(opts.body));return {status};}};
  for (const [name,value] of Object.entries(globals)) {
    const original=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>original?Object.defineProperty(globalThis,name,original):delete globalThis[name]);
  }
  await notifyVisitorArrival();
  window.location=new URL('https://www.bindbuilds.com/contact?email=private');
  status=204;
  await notifyVisitorArrival(); await notifyVisitorArrival();
  assert.equal(requests.length,2);
  assert.deepEqual(requests[0],requests[1]);
  assert.equal(requests[0].page,'/packages');
  const key=[...saved.keys()][0], old=JSON.parse(saved.get(key));
  saved.set(key,JSON.stringify({...old,lastSeen:Date.now()-31*60000}));
  await notifyVisitorArrival();
  assert.notEqual(requests[2].id,old.id);
  assert.equal(requests[2].page,'/contact');
  globalThis.navigator.globalPrivacyControl=true;
  saved.clear();
  await notifyVisitorArrival();
  assert.equal(requests.length,3);
  assert.equal(saved.size,0);
});
