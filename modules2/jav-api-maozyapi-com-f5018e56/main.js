const CONFIG = {
  "endpoint": "https://api.maozyapi.com/inc/api.php/provide/vod/at/xml/",
  "type": 0,
  "legacy": false,
  "searchable": true,
  "filterable": true
};
// Generic public catalog API adapter; generated modules prepend CONFIG.
// SPDX-License-Identifier: GPL-3.0-only
const str = value => value == null ? "" : String(value);
function num(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
function decodeXml(value) {
  return str(value).replace(/&(?:#x[0-9a-f]+|#[0-9]+|amp|lt|gt|quot|apos);/gi, entity => {
    const named = {"&amp;":"&","&lt;":"<","&gt;":">","&quot;":"\"","&apos;":"'"};
    if (Object.prototype.hasOwnProperty.call(named, entity)) return named[entity];
    const n = entity.toLowerCase().startsWith("&#x") ?
      parseInt(entity.slice(3,-1),16) : parseInt(entity.slice(2,-1),10);
    return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : entity;
  });
}
function xmlText(value) {
  const text = str(value).trim();
  const parts = text.split(/(<!\[CDATA\[[\s\S]*?\]\]>)/);
  return parts.map(part => part.startsWith("<![CDATA[") ?
    part.slice(9,-3) : decodeXml(part.replace(/<[^>]*>/g,""))).join("").trim();
}
function attr(attrs, name) {
  const match = new RegExp("(?:^|\\s)" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')","i").exec(attrs);
  return match ? decodeXml(match[1] == null ? match[2] : match[1]) : "";
}
function elements(text, tag) {
  const re = new RegExp("<" + tag + "(?:\\s+([^>]*))?\\s*>([\\s\\S]*?)<\\/" + tag + "\\s*>","gi");
  const out = [];
  let m;
  while ((m = re.exec(text)) !== null) out.push({attrs:m[1] || "",body:m[2]});
  return out;
}
function field(text, names) {
  for (const name of names) {
    const found = elements(text,name)[0];
    if (found) {
      const value = xmlText(found.body);
      if (value) return value;
    }
  }
  return "";
}
function parseXml(text) {
  if (!/<(?:rss|list|class|video)(?:\s|>)/i.test(text)) throw new Error("非預期 XML 資料格式");
  const classes = elements(text,"class")[0];
  const list = elements(text,"list")[0];
  return {
    class:classes ? elements(classes.body,"ty").map(x => ({
      type_id:attr(x.attrs,"id"),type_name:xmlText(x.body)
    })) : [],
    list:elements(list ? list.body : text,"video").map(x => {
      const b = x.body;
      const dl = elements(b,"dl")[0];
      const lines = dl ? elements(dl.body,"dd") : [];
      return {
        vod_id:field(b,["id","vod_id"]),vod_name:field(b,["name","vod_name"]),
        vod_pic:field(b,["pic","vod_pic"]),vod_remarks:field(b,["note","vod_remarks"]),
        type_name:field(b,["type","vod_type","type_name"]),
        vod_content:field(b,["des","desc","vod_content"]),
        vod_play_from:lines.map(x => attr(x.attrs,"flag")).join("$$$"),
        vod_play_url:lines.length ? lines.map(x => xmlText(x.body)).join("$$$") :
          field(b,["vod_play_url","playurl"])
      };
    }),
    page:list ? attr(list.attrs,"page") : "",pagecount:list ? attr(list.attrs,"pagecount") : "",
    total:list ? attr(list.attrs,"recordcount") : "",limit:list ? attr(list.attrs,"pagesize") : ""
  };
}
function parseResponse(body) {
  body = str(body).replace(/^\uFEFF/,"").trim();
  if (body.startsWith("{")) {
    const value = JSON.parse(typeof host.preserveIntegers === "function" ? host.preserveIntegers(body) : body);
    if (!value || typeof value !== "object" || (!Array.isArray(value.list) && !Array.isArray(value.class))) {
      throw new Error("非預期 JSON 資料格式");
    }
    return value;
  }
  return parseXml(body);
}
function request(params) {
  const split = CONFIG.endpoint.split("?");
  const query = (split[1] || "").split("&").filter(Boolean).filter(pair => {
    const name = pair.split("=")[0];
    return !Object.prototype.hasOwnProperty.call(params,name);
  });
  Object.keys(params).forEach(k => {
    if (params[k] !== "" && params[k] != null) query.push(encodeURIComponent(k)+"="+encodeURIComponent(str(params[k])));
  });
  const res = host.fetch({url:split[0]+(query.length?"?"+query.join("&"):""), method:"GET",
    headers:{"Accept":"application/json, application/xml, text/xml, */*"},
    timeoutMs:15000,limit:4*1024*1024,followRedirects:true});
  return parseResponse(res.body);
}
function emptyPage() {
  return {items:[],hasMore:false};
}
function absUrl(value) {
  value = str(value).trim();
  if (value.startsWith("//")) return "https:"+value;
  if (/^https?:\/\//i.test(value)) return value;
  if (value && typeof host.resolveUrl === "function") {
    try { const result=host.resolveUrl(CONFIG.endpoint,value); return /^https?:\/\//i.test(result)?result:""; } catch (_) {}
  }
  return "";
}
function directUrl(value) {
  value = str(value).trim();
  if (value.startsWith("//")) value = "https:"+value;
  // Only direct HTTP(S) media. Never call TVBox external parsing services or JARs.
  return /^https?:\/\/[^/\s?#]+(?:[/?#]|$)/i.test(value) &&
    /\.(?:m3u8|mp4|m4v|webm|flv|ts|mov)(?:[?#]|$)/i.test(value) ? value : "";
}
function playableChapters(record, sid) {
  const result = [];
  const lines = str(record.vod_play_url || record.play_url).split("$$$");
  const seen = Object.create(null);
  lines.forEach((line,lineIndex) => {
    line.split("#").forEach((entry,index) => {
      const sep = entry.indexOf("$");
      const title = sep < 0 ? "第 "+(index+1)+" 集" : entry.slice(0,sep).trim();
      const url = directUrl(sep < 0 ? entry : entry.slice(sep+1));
      if (!url || seen[url]) return;
      seen[url] = true;
      result.push({id:host.chapterId(sid,(lineIndex+1)+"-"+(index+1)),source:host.source,
        title:(title || "第 "+(index+1)+" 集")+(lineIndex ? "（線路 "+(lineIndex+1)+"）" : ""),
        currentEpisode:result.length+1,videoUrl:url});
    });
  });
  return result;
}
function drama(record) {
  const sourceId = str(record.vod_id == null ? record.id : record.vod_id).trim();
  const title = str(record.vod_name || record.name).trim();
  if (!sourceId || !title) return null;
  const count = str(record.vod_play_url || record.play_url).split("$$$")[0].split("#").filter(Boolean).length;
  return {id:host.dramaId(sourceId),source:host.source,sourceId,title,
    cover:absUrl(record.vod_pic || record.pic),intro:str(record.vod_content || record.vod_blurb || record.desc),
    categoryName:str(record.type_name),badge:str(record.vod_remarks || record.note),totalEpisode:count || 1};
}
function detailAction() {
  return CONFIG.type === 0 && CONFIG.legacy ? "videolist" : "detail";
}
function queryDetails(params) {
  // Legacy XML collections use videolist; modern CMS uses detail.
  const first = detailAction();
  let response;
  try { response = request(Object.assign({ac:first}, params)); }
  catch (error) {
    if (error && (error.status === 403 || error.status === 429 || error.blocked || error.backoff)) throw error;
    if (CONFIG.type !== 0) throw error;
    return request(Object.assign({ac:first === "detail" ? "videolist" : "detail"},params));
  }
  if (CONFIG.type !== 0 || (Array.isArray(response.list) && response.list.length)) return response;
  return request(Object.assign({ac:first === "detail" ? "videolist" : "detail"},params));
}
function pageResult(response, page) {
  const items = (response.list || []).map(drama).filter(Boolean);
  const last = num(response.pagecount,0);
  const total = num(response.total || response.recordcount,0), size = num(response.limit || response.pagesize,0);
  return {items,hasMore:items.length > 0 && (last ? page < last : total && size ? page*size < total : items.length >= 20)};
}
module.exports = {
  categories() {
    if (!CONFIG.filterable) return [];
    const response = request({ac:"list"});
    const list = Array.isArray(response.class) ? response.class : [];
    return list.map(c => ({id:str(c.type_id == null ? c.id : c.type_id),
      name:str(c.type_name || c.name)})).filter(c => c.id && c.name);
  },
  catalogPage(page, category) {
    page = num(page,1);
    return pageResult(queryDetails({pg:page,t:CONFIG.filterable ? str(category):""}),page);
  },
  search(page, query) {
    query=str(query).trim();
    if (!CONFIG.searchable || !query) return emptyPage();
    page=num(page,1);
    return pageResult(queryDetails({pg:page,wd:query}),page);
  },
  detail(sourceId) {
    sourceId=str(sourceId).trim();
    if (!sourceId) throw new Error("缺少影片 ID");
    const response=queryDetails({ids:sourceId});
    const record=(response.list || []).find(r => str(r.vod_id == null ? r.id : r.vod_id) === sourceId);
    if (!record) throw new Error("找不到影片資料");
    const item=drama(record);
    if (!item) throw new Error("影片資料不完整");
    const chapters=playableChapters(record,sourceId);
    return {drama:Object.assign(item,{totalEpisode:chapters.length}),chapters};
  },
  resolveMedia(task) {
    const url=directUrl(task && task.chapter && task.chapter.videoUrl);
    if (!url) throw new Error("沒有可直接播放的媒體網址");
    return {url};
  }
};
