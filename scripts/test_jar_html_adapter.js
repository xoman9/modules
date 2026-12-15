const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const code=fs.readFileSync(process.argv[2]||"jar_html_adapter.js","utf8");
const cfg={base:"https://example.test",host:"example.test"};
const t=s=>({text:s}), n=(tag,attrs={},...children)=>({tag,attrs,children});
const category=n("div",{class:"img-box"},n("a",{href:"/categories/example/"}),n("div",{class:"absolute-center"},n("h4",{},t("Category"))));
const card=n("div",{class:"video-img-box"},n("img",{"data-src":"https://example.test/cover.jpg"}),n("a",{href:"/videos/sample/"}),n("div",{class:"detail"},n("h6",{},t("Sample"))));
const details=n("html",{},n("meta",{property:"og:title",content:"Sample"}),n("meta",{property:"og:image",content:"https://example.test/cover.jpg"}));
let current, forced=0;
const calls=[];
const host={source:"test",dramaId:id=>"test:"+id,chapterId:(id,p)=>"test:"+id+":"+p,
  resolveUrl:(base,ref)=>new URL(ref,base).href,
  parseUrl:raw=>{const u=new URL(raw);return {href:u.href,scheme:u.protocol.slice(0,-1),hostname:u.hostname,port:u.port,path:u.pathname,userInfo:u.username||u.password};},
  fetch:opts=>{calls.push(opts.url); const p=new URL(opts.url).pathname;
    if(forced)return {status:forced,body:""};
    current=p==="/categories/"?n("html",{},category):p==="/videos/sample/"?details:n("html",{},card);
    return {status:200,url:opts.url,body:p.startsWith("/videos/")?'var hlsUrl = "https://example.test/fixture.m3u8";':"fixture"};},
  parseHtml:()=>current};
const box={module:{exports:{}},host,CONFIG:cfg};
vm.runInNewContext(code,box);
const m=box.module.exports;
assert.equal(m.categories()[0].id,"example");
assert.equal(m.catalogPage(1,"").items[0].title,"Sample");
assert.equal(m.catalogPage(2,"example").items[0].sourceId,"sample");
assert.match(calls.at(-1),/from=02/);
assert.equal(m.search(1,"test").items.length,1);
assert.equal(m.search(2,"test").items.length,0);
let d=m.detail("sample");
assert.equal(d.drama.cover,"https://example.test/cover.jpg");
assert.equal(m.resolveMedia({chapter:d.chapters[0]}).url,"https://example.test/fixture.m3u8");
assert.throws(()=>m.detail("../anything"));
forced=403; assert.throws(()=>m.catalogPage(1,""),/HTTP 403/);
forced=429; assert.throws(()=>m.catalogPage(1,""),/HTTP 429/);
console.log("Synthetic JAR adapter tests passed");
