const CONFIG = {"base": "https://jable.tv", "host": "jable.tv"};
// SPDX-License-Identifier: MIT
// Port of Jable.java from CatVodSpider18, copyright 2024 bizhangjie.
// The adapter reads public page metadata only; it does not handle access challenges.
const str = v => v == null ? "" : String(v);
const base = CONFIG.base;
const rootUrl = base + "/";
function attr(n,k) { return str(n && n.attrs && n.attrs[k]); }
function find(root, pred) {
  if (!root) return [];
  const stack=[root], found=[];
  while (stack.length) {
    const n=stack.pop();
    if (pred(n)) found.push(n);
    const children=n.children || [];
    for (let i=children.length-1;i>=0;i--) stack.push(children[i]);
  }
  return found;
}
function first(root,pred) { return find(root,pred)[0]; }
function cls(n,c) { return attr(n,"class").split(/\s+/).includes(c); }
function tag(t) { return n=>n.tag===t; }
function byClass(t,c) { return n=>n.tag===t && cls(n,c); }
function text(n) { return find(n,x=>!x.tag && typeof x.text==="string").map(x=>x.text).join(" ").replace(/\s+/g," ").trim(); }
function address(raw, from) {
  try {
    const u=host.parseUrl(host.resolveUrl(from||rootUrl,str(raw).trim().replace(/\\\//g,"/")));
    return u && ["https","http"].includes(u.scheme) && u.hostname && !u.userInfo ? u : null;
  } catch (_) { return null; }
}
function absolute(raw,from) { if(!raw) return ""; const u=address(raw,from); return u?u.href:""; }
function own(raw,from) {
  if(!raw) return null;
  const u=address(raw,from);
  return u && u.scheme==="https" && u.hostname.toLowerCase()===CONFIG.host && (!u.port || String(u.port)==="443") ? u : null;
}
const slugValid = id => /^[a-z0-9][a-z0-9._-]{0,127}$/i.test(str(id)) && id!=="." && id!=="..";
function slug(raw, prefix) {
  const u=own(raw);
  if(!u) return "";
  const m=new RegExp("^/"+prefix+"/([^/]+)/?$").exec(u.path);
  return m && slugValid(m[1]) ? m[1] : "";
}
function get(url) {
  const target=own(url);
  if(!target) throw Error("不支援的站源網址");
  const res=host.fetch({url:target.href,method:"GET",headers:{Accept:"text/html,application/xhtml+xml"},timeoutMs:15000,limit:4*1024*1024,followRedirects:false});
  const status=Number(res.status || res.statusCode || 200);
  if(status===403 || status===429) throw Error("站點拒絕訪問或流量限制（HTTP "+status+"）");
  if(status<200 || status>=300) throw Error("站點 HTTP "+status);
  const final=own(res.url || target.href);
  if(!final || final.path!==target.path) throw Error("站點跳轉，請確認訪問權限");
  const body=str(res.body);
  if(/(?:checking your browser|attention required|just a moment|cf-chl-)/i.test(body.slice(0,8000))) {
    throw Error("站點要求瀏覽器驗證，未嘗試繞過");
  }
  return {body,root:host.parseHtml(body)};
}
function makeDrama(id,title,cover,intro) {
  return {id:host.dramaId(id),source:host.source,sourceId:id,title,name:title,cover,coverUrl:cover,
    intro:intro||"",totalEpisode:1,episodeCount:1};
}
function parseCards(root) {
  const out=[], seen=new Set();
  for(const card of find(root,byClass("div","video-img-box"))) {
    const a=find(card,tag("a")).find(n=>slug(attr(n,"href"),"videos"));
    const id=slug(attr(a,"href"),"videos");
    const detail=first(card,byClass("div","detail"));
    const title=text(first(detail,tag("h6")));
    const pic=absolute(attr(first(card,tag("img")),"data-src"));
    if(!id||!title||seen.has(id)||/\.gif(?:[?#]|$)/i.test(pic)) continue;
    seen.add(id);
    out.push(makeDrama(id,title,pic));
  }
  return out;
}
function categories() {
  const {root}=get(base+"/categories/");
  const seen=new Set(), out=[];
  for(const card of find(root,byClass("div","img-box"))) {
    const a=find(card,tag("a")).find(n=>slug(attr(n,"href"),"categories"));
    const id=slug(attr(a,"href"),"categories");
    const name=text(first(first(card,byClass("div","absolute-center")),tag("h4")));
    if(id && name && !seen.has(id)) { seen.add(id); out.push({id,name}); }
  }
  if(!out.length) throw Error("未辨識到分類，請確認網站結構或訪問權限");
  return out;
}
function catalogPage(page, category) {
  page=Number(page); category=str(category);
  if(!Number.isInteger(page)||page<1||page>9999) throw Error("頁碼無效");
  if(category && !slugValid(category)) throw Error("分類無效");
  if(!category && page>1) return {items:[],hasMore:false};
  const url=category ? base+"/categories/"+encodeURIComponent(category)+"/?mode=async&function=get_block&block_id=list_videos_common_videos_list&sort_by=post_date&from="+String(page).padStart(2,"0")+"&_="+Date.now() : rootUrl;
  const items=parseCards(get(url).root);
  return {items,hasMore:!!category&&items.length>=20};
}
function search(page,query) {
  query=str(query).trim();
  if(Number(page)!==1||!query) return {items:[],hasMore:false};
  if(query.length>200) throw Error("搜尋字串過長");
  return {items:parseCards(get(base+"/search/"+encodeURIComponent(query)+"/").root),hasMore:false};
}
function meta(root,key) {
  return attr(first(root,n=>n.tag==="meta"&&attr(n,"property")===key),"content");
}
function pageUrl(id) {
  if(!slugValid(id)) throw Error("影片 ID 無效");
  return base+"/videos/"+encodeURIComponent(id)+"/";
}
function media(raw,from) {
  const u=address(raw,from);
  return u && u.scheme==="https" && /\.m3u8$/i.test(u.path) ? u.href : "";
}
function detailPage(id) {
  const url=pageUrl(id), d=get(url);
  const title=meta(d.root,"og:title").trim();
  if(!title) throw Error("站點未提供有效詳情");
  // Only a literal public field, never execute page scripts or invoke a parser.
  const m=/\bhlsUrl\s*=\s*(["'])([^"'\r\n]+)\1/.exec(d.body);
  const video=m?media(m[2],url):"";
  return {title,cover:absolute(meta(d.root,"og:image"),url),intro:meta(d.root,"og:description"),url,video};
}
function detail(id) {
  id=str(id);
  const d=detailPage(id);
  return {drama:makeDrama(id,d.title,d.cover,d.intro),
    chapters:d.video?[{id:host.chapterId(id,"1"),source:host.source,title:"正片",currentEpisode:1,
      pageUrl:d.url,videoUrl:d.url,referer:d.url}]:[]};
}
function resolveMedia(task) {
  const chapter=task&&task.chapter;
  const id=slug(chapter&&chapter.videoUrl,"videos");
  if(!id) throw Error("播放任務無效");
  const d=detailPage(id);
  if(!d.video) throw Error("站點未公開直接媒體網址");
  return {url:d.video,referer:d.url};
}
module.exports={categories,catalogPage,search,detail,resolveMedia};
