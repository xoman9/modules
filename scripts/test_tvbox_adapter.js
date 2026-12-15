// Offline protocol test: synthetic, non-adult fixtures only.
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const adapter=fs.readFileSync(process.argv[2],"utf8");
const json={class:[{type_id:2,type_name:"Documentary"}],page:1,pagecount:3,list:[{
  vod_id:"42",vod_name:"Demo",vod_pic:"https://example.test/a.jpg",vod_remarks:"HD",
  vod_content:"Sample",vod_play_url:"Episode 1$https://media.example.test/a.mp4#Episode 2$https://media.example.test/b.m3u8",
  vod_play_from:"demo"}]};
const xml= '<rss><class><ty id="2">Documentary</ty></class><list page="1" pagecount="3" pagesize="2" recordcount="6">'+
  '<video><id>42</id><name><![CDATA[Demo & Test]]></name><pic>https://example.test/a.jpg</pic><note>HD</note>'+
  '<des><![CDATA[Sample]]></des><dl><dd flag="demo"><![CDATA[Episode 1$https://media.example.test/a.mp4#Episode 2$https://media.example.test/b.m3u8]]></dd></dl></video></list></rss>';
for (const type of [0,1]) {
  const calls=[];
  const config={type,endpoint:"https://example.test/catalog?fixed=1",legacy:false,filterable:true,searchable:true};
  const context={module:{exports:{}},host:{source:"demo",dramaId:s=>"demo:"+s,
    chapterId:(s,k)=>"demo:"+s+":"+k,fetch:r=>{calls.push(r.url);return {body:type?JSON.stringify(json):xml};},
    resolveUrl:(b,r)=>new URL(r,b).toString()}};
  vm.runInNewContext("const CONFIG="+JSON.stringify(config)+";\n"+adapter,context);
  const mod=context.module.exports;
  assert.equal(mod.categories()[0].id,"2");
  const list=mod.catalogPage(1,"2");
  assert.equal(list.items[0].sourceId,"42");
  assert.equal(list.items[0].title,type?"Demo":"Demo & Test");
  assert.equal(list.items[0].cover,"https://example.test/a.jpg");
  assert.equal(list.hasMore,true);
  assert.equal(mod.search(1,"test & query").items.length,1);
  assert(calls.some(u=>u.includes("wd=test%20%26%20query")));
  assert(calls.every(u=>u.includes("fixed=1")));
  const detail=mod.detail("42");
  assert.equal(detail.chapters.length,2);
  assert.equal(mod.resolveMedia({chapter:detail.chapters[0]}).url,"https://media.example.test/a.mp4");
  assert.throws(()=>mod.resolveMedia({chapter:{videoUrl:"https://example.test/watch/1"}}));
}
console.log("XML and JSON catalog, search, cover, detail and direct media fixtures passed.");
