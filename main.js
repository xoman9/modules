const APP_ID = "317142890720681984";
const SIGN_SECRET = "df102b5f0aec55a5a6a4914312b86b59";
const MASTER_SECRET = "d36d10a9dd9a08cfcb44bd218cfcc0e9";
const DEVICE_ID_RE = /^[0-9a-f]{64}$/;
const HOSTS = ["qbfbf.zshtys888.com", "rgxbm.xiaoxiangkj.com"];
const TABLES_B64 = [
  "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",
].join("");

const B64_ALPHABET = host.utf8Encode("ghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/abcdef");
const ID_LIST = [0x19, 0x3b, 0x75, 0x82, 0x9a, 0xe4];
const ALGO_KEYS = { 0xe4: 8, 0x19: 16, 0x82: 0, 0x9a: 16, 0x3b: 44, 0x75: 16 };
const MASK_DOMAIN = host.utf8Encode("wire-code-mask");
const INTEGRITY_DOMAIN = host.utf8Encode("payload-integrity");
const CAPS = ["v2ts"];
const AD_SLOT_ID = "1418522685259468";
const AD_SLOT_CODE = "player_pre_roll";
const DEFAULT_PLAYER = "Taimi";

const PATHS = {
  "type.listActive": "/api/v1/app/client/type/listActive",
  "home.recommend": "/api/v1/app/client/home/recommend",
  "search.videos": "/api/v1/app/client/video/search",
  "video.detail": "/api/v1/app/client/video/detail",
  "resolve.episodes": "/api/v1/app/client/resolve/episodes",
  "resolve.qualities": "/api/v1/app/client/resolve/qualities",
  "resolve.exchange": "/api/v1/app/client/resolve/exchange",
  "ad.getSignature": "/api/v1/app/client/ad/getSignature",
  "ad.getConfig": "/api/v1/app/client/ad/getConfig",
  "ad.claimReward": "/api/v1/app/client/ad/claimReward",
};

function beBytes64(value) {
  const out = new Uint8Array(8);
  let rest = value;
  for (let i = 7; i >= 0; i--) {
    out[i] = rest & 0xff;
    rest = Math.floor(rest / 256);
  }
  return out;
}

function concatBytes(parts) {
  let total = 0;
  for (let i = 0; i < parts.length; i++) total += parts[i].length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < parts.length; i++) {
    out.set(parts[i], offset);
    offset += parts[i].length;
  }
  return out;
}

function toBytes(value) {
  if (value instanceof Uint8Array) return value;
  if (value && value.buffer) return new Uint8Array(value.buffer, value.byteOffset || 0, value.byteLength);
  return new Uint8Array(value || []);
}

function rol8(x, n) {
  x &= 0xff;
  return ((x << n) | (x >>> (8 - n))) & 0xff;
}

function rol32(x, n) {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}

function sha256(data) {
  return toBytes(host.sha256(data));
}

function hmacSha256(key, data) {
  key = toBytes(key);
  if (key.length > 64) key = sha256(key);
  const pad = new Uint8Array(64);
  pad.set(key);
  const inner = new Uint8Array(64 + data.length);
  const outer = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) {
    inner[i] = pad[i] ^ 0x36;
    outer[i] = pad[i] ^ 0x5c;
  }
  inner.set(data, 64);
  outer.set(sha256(inner), 64);
  return sha256(outer);
}

function randomHex(bytes) {
  return host.hexEncode(host.randomBytes(bytes));
}

function xorCrypt(data, key, decrypt) {
  const out = new Uint8Array(data.length);
  let prev = 0x5a;
  for (let i = 0; i < data.length; i++) {
    if (decrypt) {
      out[i] = key[i & 7] ^ ((prev + i) & 0xff) ^ rol8(data[i], 5);
      prev = data[i];
    } else {
      const v = data[i] ^ ((prev + i) & 0xff) ^ key[i & 7];
      out[i] = rol8(v, 3);
      prev = out[i];
    }
  }
  return out;
}

function rc4Crypt(data, key, decrypt) {
  const s = new Uint8Array(256);
  for (let i = 0; i < 256; i++) s[i] = (i + 13) & 0xff;
  let j = 0;
  for (let i = 0; i < 256; i++) {
    const si = s[i];
    j = (si + (i ^ 0xaa) + j + key[i & 15]) & 0xff;
    s[i] = s[j];
    s[j] = si;
  }
  const out = new Uint8Array(data.length);
  let a = 17;
  let b = 34;
  for (let i = 0; i < data.length; i++) {
    const p = (a + b + 1) & 0xff;
    const pb = s[p];
    const q = (pb + b) & 0xff;
    s[p] = s[q];
    s[q] = pb;
    out[i] = s[((s[p] + pb) ^ key[i & 15]) & 0xff] ^ data[i];
    b = (b + pb) & 0xff;
    a = p;
  }
  return out;
}

function b64Encode(data) {
  const out = [];
  let i = 0;
  const n = data.length;
  for (; i + 3 <= n; i += 3) {
    const a = data[i];
    const b = data[i + 1];
    const c = data[i + 2];
    out.push(B64_ALPHABET[a >> 2]);
    out.push(B64_ALPHABET[((a & 3) << 4) | (b >> 4)]);
    out.push(B64_ALPHABET[((b & 15) << 2) | (c >> 6)]);
    out.push(B64_ALPHABET[c & 63]);
  }
  const rem = n - i;
  if (rem === 1) {
    const a = data[i];
    out.push(B64_ALPHABET[a >> 2]);
    out.push(B64_ALPHABET[(a & 3) << 4]);
  } else if (rem === 2) {
    const a = data[i];
    const b = data[i + 1];
    out.push(B64_ALPHABET[a >> 2]);
    out.push(B64_ALPHABET[((a & 3) << 4) | (b >> 4)]);
    out.push(B64_ALPHABET[(b & 15) << 2]);
  }
  return new Uint8Array(out);
}

function b64Decode(data) {
  const rev = new Uint8Array(256);
  for (let i = 0; i < B64_ALPHABET.length; i++) rev[B64_ALPHABET[i]] = i;
  const out = [];
  let i = 0;
  const n = data.length;
  for (; i + 4 <= n; i += 4) {
    const v = (rev[data[i]] << 18) | (rev[data[i + 1]] << 12) | (rev[data[i + 2]] << 6) | rev[data[i + 3]];
    out.push((v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff);
  }
  const rem = n - i;
  if (rem === 3) {
    const v = (rev[data[i]] << 18) | (rev[data[i + 1]] << 12) | (rev[data[i + 2]] << 6);
    out.push((v >> 16) & 0xff, (v >> 8) & 0xff);
  } else if (rem === 2) {
    const v = (rev[data[i]] << 18) | (rev[data[i + 1]] << 12);
    out.push((v >> 16) & 0xff);
  }
  return new Uint8Array(out);
}

function pad8(data) {
  const n = 8 - (data.length & 7);
  const out = new Uint8Array(data.length + n);
  out.set(data);
  out.fill(n, data.length);
  return out;
}

function stripPad(data) {
  if (!data.length) return data;
  const n = data[data.length - 1];
  if (n >= 1 && n <= 8) {
    let ok = true;
    for (let i = data.length - n; i < data.length; i++) {
      if (data[i] !== n) {
        ok = false;
        break;
      }
    }
    if (ok) return data.subarray(0, data.length - n);
  }
  return data;
}

const TEA_DELTA = 0xb7e15163;

function teaDecryptBlock(v0, v1, k) {
  let sum = (TEA_DELTA * 32) >>> 0;
  for (let i = 0; i < 32; i++) {
    v1 = (v1 - (((k[2] + (v0 << 5)) >>> 0) ^ ((v0 + sum) >>> 0) ^ ((k[3] + (v0 >>> 3)) >>> 0))) >>> 0;
    v0 = (v0 - (((k[0] + (v1 << 5)) >>> 0) ^ ((v1 + sum) >>> 0) ^ ((k[1] + (v1 >>> 3)) >>> 0))) >>> 0;
    sum = (sum - TEA_DELTA) >>> 0;
  }
  return [v0 >>> 0, v1 >>> 0];
}

function teaEncryptBlock(v0, v1, k) {
  let sum = TEA_DELTA >>> 0;
  for (let i = 0; i < 32; i++) {
    v0 = (v0 + (((k[0] + (v1 << 5)) >>> 0) ^ ((v1 + sum) >>> 0) ^ ((k[1] + (v1 >>> 3)) >>> 0))) >>> 0;
    v1 = (v1 + (((k[2] + (v0 << 5)) >>> 0) ^ ((v0 + sum) >>> 0) ^ ((k[3] + (v0 >>> 3)) >>> 0))) >>> 0;
    sum = (sum + TEA_DELTA) >>> 0;
  }
  return [v0 >>> 0, v1 >>> 0];
}

function teaCrypt(data, key, decrypt) {
  const k = [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) {
    k[i] = ((key[i * 4] << 24) | (key[i * 4 + 1] << 16) | (key[i * 4 + 2] << 8) | key[i * 4 + 3]) >>> 0;
  }
  if (decrypt) {
    const out = new Uint8Array(data.length);
    for (let i = 0; i + 8 <= data.length; i += 8) {
      const v0 = ((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | data[i + 3]) >>> 0;
      const v1 = ((data[i + 4] << 24) | (data[i + 5] << 16) | (data[i + 6] << 8) | data[i + 7]) >>> 0;
      const r = teaDecryptBlock(v0, v1, k);
      out[i] = (r[0] >>> 24) & 0xff;
      out[i + 1] = (r[0] >>> 16) & 0xff;
      out[i + 2] = (r[0] >>> 8) & 0xff;
      out[i + 3] = r[0] & 0xff;
      out[i + 4] = (r[1] >>> 24) & 0xff;
      out[i + 5] = (r[1] >>> 16) & 0xff;
      out[i + 6] = (r[1] >>> 8) & 0xff;
      out[i + 7] = r[1] & 0xff;
    }
    return stripPad(out);
  }
  const padded = pad8(data);
  const out = new Uint8Array(padded.length);
  for (let i = 0; i + 8 <= padded.length; i += 8) {
    const v0 = ((padded[i] << 24) | (padded[i + 1] << 16) | (padded[i + 2] << 8) | padded[i + 3]) >>> 0;
    const v1 = ((padded[i + 4] << 24) | (padded[i + 5] << 16) | (padded[i + 6] << 8) | padded[i + 7]) >>> 0;
    const r = teaEncryptBlock(v0, v1, k);
    out[i] = (r[0] >>> 24) & 0xff;
    out[i + 1] = (r[0] >>> 16) & 0xff;
    out[i + 2] = (r[0] >>> 8) & 0xff;
    out[i + 3] = r[0] & 0xff;
    out[i + 4] = (r[1] >>> 24) & 0xff;
    out[i + 5] = (r[1] >>> 16) & 0xff;
    out[i + 6] = (r[1] >>> 8) & 0xff;
    out[i + 7] = r[1] & 0xff;
  }
  return out;
}

const CHACHA_CONST = [0x6967416d, 0x48432063, 0x61684341, 0x754f5220];

function chachaBlock(key44, counter) {
  const st = CHACHA_CONST.slice();
  for (let i = 0; i < 8; i++) {
    const o = i * 4;
    st.push((key44[o] | (key44[o + 1] << 8) | (key44[o + 2] << 16) | (key44[o + 3] << 24)) >>> 0);
  }
  st.push(counter >>> 0);
  for (let i = 0; i < 3; i++) {
    const o = 32 + i * 4;
    st.push((key44[o] | (key44[o + 1] << 8) | (key44[o + 2] << 16) | (key44[o + 3] << 24)) >>> 0);
  }
  const x = st.slice();
  const rounds = [
    [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
    [0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14],
  ];
  for (let d = 0; d < 10; d++) {
    for (let r = 0; r < rounds.length; r++) {
      const a = rounds[r][0];
      const b = rounds[r][1];
      const c = rounds[r][2];
      const dd = rounds[r][3];
      x[a] = (x[a] + x[b]) >>> 0;
      x[dd] = rol32(x[dd] ^ x[a], 15);
      x[c] = (x[c] + x[dd]) >>> 0;
      x[b] = rol32(x[b] ^ x[c], 11);
      x[a] = (x[a] + x[b]) >>> 0;
      x[dd] = rol32(x[dd] ^ x[a], 9);
      x[c] = (x[c] + x[dd]) >>> 0;
      x[b] = rol32(x[b] ^ x[c], 6);
    }
  }
  const out = new Uint8Array(64);
  for (let i = 0; i < 16; i++) {
    const v = (x[i] + st[i]) >>> 0;
    out[i * 4] = v & 0xff;
    out[i * 4 + 1] = (v >>> 8) & 0xff;
    out[i * 4 + 2] = (v >>> 16) & 0xff;
    out[i * 4 + 3] = (v >>> 24) & 0xff;
  }
  return out;
}

function chachaCrypt(data, key44, decrypt) {
  const out = new Uint8Array(data.length);
  let counter = 1;
  for (let offset = 0; offset < data.length; offset += 64) {
    const ks = chachaBlock(key44, counter);
    const limit = Math.min(64, data.length - offset);
    for (let i = 0; i < limit; i++) out[offset + i] = data[offset + i] ^ ks[i];
    counter += 1;
  }
  return out;
}

let BF_BASE = null;

function u32le(bytes, offset) {
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}

function blowfishTables() {
  if (!BF_BASE) {
    const raw = toBytes(host.base64Decode(TABLES_B64));
    const p = new Uint32Array(18);
    for (let i = 0; i < 18; i++) p[i] = u32le(raw, i * 4);
    const s = [];
    for (let box = 0; box < 4; box++) {
      const values = new Uint32Array(256);
      for (let i = 0; i < 256; i++) values[i] = u32le(raw, 72 + box * 1024 + i * 4);
      s.push(values);
    }
    BF_BASE = { p, s };
  }
  return BF_BASE;
}

function blowfishInit(key) {
  const base = blowfishTables();
  const P = new Uint32Array(base.p);
  const S = base.s.map((box) => new Uint32Array(box));
  for (let i = 0; i < 18; i++) {
    const offset = (4 * i) % key.length;
    let word = 0;
    for (let j = 0; j < 4; j++) {
      word = ((word << 8) | (offset + j < key.length ? key[offset + j] : 0)) >>> 0;
    }
    P[i] = (P[i] ^ word) >>> 0;
  }
  let left = 0;
  let right = 0;
  function f(x) {
    return ((((S[0][(x >>> 24) & 255] + S[1][(x >>> 16) & 255]) >>> 0) ^ S[2][(x >>> 8) & 255]) + S[3][x & 255]) >>> 0;
  }
  function enc(l, r) {
    for (let i = 0; i < 16; i++) {
      l = (l ^ P[i]) >>> 0;
      r = (r ^ f(l)) >>> 0;
      const t = l;
      l = r;
      r = t;
    }
    const t = l;
    l = r;
    r = t;
    r = (r ^ P[16]) >>> 0;
    l = (l ^ P[17]) >>> 0;
    return [l >>> 0, r >>> 0];
  }
  function dec(l, r) {
    for (let i = 17; i > 1; i--) {
      l = (l ^ P[i]) >>> 0;
      r = (r ^ f(l)) >>> 0;
      const t = l;
      l = r;
      r = t;
    }
    const t = l;
    l = r;
    r = t;
    r = (r ^ P[1]) >>> 0;
    l = (l ^ P[0]) >>> 0;
    return [l >>> 0, r >>> 0];
  }
  for (let i = 0; i < 18; i += 2) {
    const r = enc(left, right);
    left = r[0];
    right = r[1];
    P[i] = left;
    P[i + 1] = right;
  }
  for (let box = 0; box < 4; box++) {
    for (let j = 0; j < 256; j += 2) {
      const r = enc(left, right);
      left = r[0];
      right = r[1];
      S[box][j] = left;
      S[box][j + 1] = right;
    }
  }
  return { P, S, f, enc, dec };
}

function blowfishCrypt(data, key, decrypt) {
  const bf = blowfishInit(key);
  function block(l, r) {
    return decrypt ? bf.dec(l, r) : bf.enc(l, r);
  }
  if (decrypt) {
    const out = new Uint8Array(data.length);
    for (let i = 0; i + 8 <= data.length; i += 8) {
      const l = ((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | data[i + 3]) >>> 0;
      const r = ((data[i + 4] << 24) | (data[i + 5] << 16) | (data[i + 6] << 8) | data[i + 7]) >>> 0;
      const v = block(l, r);
      out[i] = (v[0] >>> 24) & 0xff;
      out[i + 1] = (v[0] >>> 16) & 0xff;
      out[i + 2] = (v[0] >>> 8) & 0xff;
      out[i + 3] = v[0] & 0xff;
      out[i + 4] = (v[1] >>> 24) & 0xff;
      out[i + 5] = (v[1] >>> 16) & 0xff;
      out[i + 6] = (v[1] >>> 8) & 0xff;
      out[i + 7] = v[1] & 0xff;
    }
    return stripPad(out);
  }
  const padded = pad8(data);
  const out = new Uint8Array(padded.length);
  for (let i = 0; i + 8 <= padded.length; i += 8) {
    const l = ((padded[i] << 24) | (padded[i + 1] << 16) | (padded[i + 2] << 8) | padded[i + 3]) >>> 0;
    const r = ((padded[i + 4] << 24) | (padded[i + 5] << 16) | (padded[i + 6] << 8) | padded[i + 7]) >>> 0;
    const v = block(l, r);
    out[i] = (v[0] >>> 24) & 0xff;
    out[i + 1] = (v[0] >>> 16) & 0xff;
    out[i + 2] = (v[0] >>> 8) & 0xff;
    out[i + 3] = v[0] & 0xff;
    out[i + 4] = (v[1] >>> 24) & 0xff;
    out[i + 5] = (v[1] >>> 16) & 0xff;
    out[i + 6] = (v[1] >>> 8) & 0xff;
    out[i + 7] = v[1] & 0xff;
  }
  return out;
}

const ALGO_FUNCS = {
  0xe4: xorCrypt,
  0x19: rc4Crypt,
  0x82: function (data, key, decrypt) { return decrypt ? b64Decode(data) : b64Encode(data); },
  0x9a: teaCrypt,
  0x3b: chachaCrypt,
  0x75: blowfishCrypt,
};

function applyChain(ids, keys, data, decrypt) {
  if (decrypt) {
    for (let i = ids.length - 1; i >= 0; i--) data = ALGO_FUNCS[ids[i]](data, keys[i], true);
  } else {
    for (let i = 0; i < ids.length; i++) data = ALGO_FUNCS[ids[i]](data, keys[i], false);
  }
  return data;
}

function deriveCode(secret, now) {
  const slot = Math.floor(now / 3600);
  let digest = hmacSha256(secret, beBytes64(slot));
  const n = Math.max(2, Math.min(8, (digest[1] % 3) + 2));
  const code = [n];
  for (let i = 1; i <= n; i++) {
    if (i > 1) {
      const input = new Uint8Array([i - 2]);
      digest = hmacSha256(digest, input);
    }
    code.push(ID_LIST[digest[0] % ID_LIST.length]);
  }
  return new Uint8Array(code);
}

function deriveMask(secret, slot) {
  return hmacSha256(secret, concatBytes([beBytes64(slot), MASK_DOMAIN]));
}

function encryptV3(secretText, plain, now) {
  const secret = host.utf8Encode(secretText);
  const slot = Math.floor(now / 3600);
  const code = deriveCode(secret, now);
  const ids = Array.from(code.subarray(1));
  const keys = ids.map((id) => toBytes(host.randomBytes(ALGO_KEYS[id])));
  const payload = applyChain(ids, keys, plain, false);
  const mask = deriveMask(secret, slot);
  const obf = new Uint8Array(code);
  for (let i = 1; i < obf.length; i++) obf[i] ^= mask[(i - 1) % mask.length];
  const keyBlobParts = [];
  for (let i = 0; i < keys.length; i++) {
    const len = new Uint8Array([(keys[i].length >> 8) & 0xff, keys[i].length & 0xff]);
    keyBlobParts.push(len, keys[i]);
  }
  const keyBlob = concatBytes(keyBlobParts);
  const header = concatBytes([
    new Uint8Array([3, 0]),
    beBytes64(slot),
    new Uint8Array([obf.length]),
    obf,
    new Uint8Array([(keyBlob.length >> 8) & 0xff, keyBlob.length & 0xff]),
    keyBlob,
    payload,
  ]);
  return concatBytes([header, hmacSha256(secret, concatBytes([INTEGRITY_DOMAIN, header]))]);
}

function decryptV3(secretText, wire) {
  const secret = host.utf8Encode(secretText);
  if (wire.length < 45 || wire[0] !== 3) throw new Error("泰圈响应格式错误");
  const flag = wire[1];
  const slot = (function () {
    let value = 0;
    for (let i = 2; i < 10; i++) value = value * 256 + wire[i];
    return value;
  })();
  const codeLen = wire[10];
  const obf = new Uint8Array(wire.subarray(11, 11 + codeLen));
  let pos = 11 + codeLen;
  const keyBlobLen = (wire[pos] << 8) | wire[pos + 1];
  pos += 2;
  const keyBlob = wire.subarray(pos, pos + keyBlobLen);
  pos += keyBlobLen;
  let payload = wire.subarray(pos, wire.length - 32);
  const mac = wire.subarray(wire.length - 32);
  const body = wire.subarray(0, wire.length - 32);
  const calc = hmacSha256(secret, concatBytes([INTEGRITY_DOMAIN, body]));
  let diff = 0;
  for (let i = 0; i < 32; i++) diff |= mac[i] ^ calc[i];
  if (diff !== 0) throw new Error("泰圈响应校验失败");
  let chunkCount = 0;
  let chunkFirst = 0;
  if (flag === 1) {
    if (payload.length < 16 || payload[0] !== 0x45 || payload[1] !== 0x43 || payload[2] !== 0x53 || payload[3] !== 0x4d) {
      throw new Error("泰圈分块头无效");
    }
    chunkCount = ((payload[8] << 24) | (payload[9] << 16) | (payload[10] << 8) | payload[11]) >>> 0;
    chunkFirst = ((payload[12] << 24) | (payload[13] << 16) | (payload[14] << 8) | payload[15]) >>> 0;
    payload = payload.subarray(16);
  }
  const mask = deriveMask(secret, slot);
  for (let i = 1; i < obf.length; i++) obf[i] ^= mask[(i - 1) % mask.length];
  const ids = Array.from(obf.subarray(1));
  const keys = [];
  let p = 0;
  while (p < keyBlobLen) {
    const kl = (keyBlob[p] << 8) | keyBlob[p + 1];
    p += 2;
    keys.push(keyBlob.subarray(p, p + kl));
    p += kl;
  }
  if (flag === 0) return applyChain(ids, keys, payload, true);
  const out = [];
  let offset = 0;
  let length = chunkFirst;
  const count = Math.max(1, chunkCount);
  for (let index = 0; index < count; index++) {
    if (index > 0) {
      if (offset + 4 > payload.length) throw new Error("泰圈分块长度无效");
      length = ((payload[offset] << 24) | (payload[offset + 1] << 16) | (payload[offset + 2] << 8) | payload[offset + 3]) >>> 0;
      offset += 4;
    }
    const chunk = payload.subarray(offset, offset + length);
    offset += length;
    out.push(applyChain(ids, keys, chunk, true));
  }
  return concatBytes(out);
}

function deviceCredentials() {
  let id = host.cacheGet("deviceId");
  if (!id || !DEVICE_ID_RE.test(id)) {
    id = host.exclusive(function () {
      let stored = host.cacheGet("deviceId");
      if (stored && DEVICE_ID_RE.test(stored)) return stored;
      try {
        stored = String(host.loadState("deviceId") || "").trim().toLowerCase();
      } catch (error) {
        stored = "";
      }
      if (!DEVICE_ID_RE.test(stored)) {
        stored = randomHex(32);
        try {
          host.saveState("deviceId", stored);
        } catch (error) {}
      }
      host.cacheSet("deviceId", stored, 0);
      return stored;
    });
  }
  const secretKey = "deviceSecret:" + id;
  let secret = host.cacheGet(secretKey);
  if (!secret) {
    secret = host.hexEncode(hmacSha256(host.utf8Encode(MASTER_SECRET), host.utf8Encode("device:" + id)));
    host.cacheSet(secretKey, secret, 0);
  }
  return { id, secret };
}

function request(op, params, extraHeaders) {
  const path = PATHS[op];
  if (!path) throw new Error("泰圈未知操作 " + op);
  const creds = deviceCredentials();
  let lastError = null;
  for (let i = 0; i < HOSTS.length; i++) {
    const hostName = HOSTS[i];
    try {
      const now = Math.floor(Date.now() / 1000);
      const wire = encryptV3(creds.secret, host.utf8Encode(JSON.stringify(params)), now);
      const ts = Date.now();
      const nonce = randomHex(16);
      const signature = host.hexEncode(host.md5(host.utf8Encode(String(ts) + nonce + APP_ID + SIGN_SECRET)));
      const headers = {
        "Content-Type": "application/octet-stream",
        Accept: "application/json",
        "X-App-Id": APP_ID,
        "X-Platform": "android",
        "X-Timestamp": String(ts),
        "X-Nonce": nonce,
        "X-Signature": signature,
        "X-Device-Id": creds.id,
        "X-Encrypted": "esdk-v3",
        "User-Agent": "Myuko Ktor Client",
      };
      if (extraHeaders) {
        const names = Object.keys(extraHeaders);
        for (let k = 0; k < names.length; k++) {
          const name = names[k];
          if (extraHeaders[name]) headers[name] = String(extraHeaders[name]);
        }
      }
      const response = host.fetch({
        url: "https://" + hostName + path,
        method: "POST",
        headers,
        body: wire,
        binary: true,
        anyStatus: true,
        timeoutMs: 20000,
      });
      if (response.status !== 200) {
        lastError = new Error("泰圈接口 " + response.status);
        continue;
      }
      const raw = toBytes(response.body);
      let text;
      if (raw.length && raw[0] === 0x7b) {
        text = host.utf8Decode(raw);
      } else {
        text = host.utf8Decode(decryptV3(creds.secret, raw));
      }
      const data = JSON.parse(text.replace(/\u0000+$/g, ""));
      if (data && data.code === 200) return data;
      lastError = new Error("泰圈接口返回 " + (data && data.code) + " " + (data && data.msg));
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("泰圈接口不可用");
}

function qualityRank(value) {
  const text = String(value || "").toUpperCase();
  const match = text.match(/(\d{3,4})\s*P/);
  if (match) return Number(match[1]);
  if (text.indexOf("8K") >= 0) return 4320;
  if (text.indexOf("4K") >= 0) return 2160;
  if (text.indexOf("2K") >= 0) return 1440;
  const digits = text.match(/\d{3,4}/);
  return digits ? Number(digits[0]) : 0;
}

function playerCodeOf(video) {
  if (video && video.player && video.player.length && video.player[0].playerCode) {
    return String(video.player[0].playerCode);
  }
  const name = video && video.playerName ? String(video.playerName) : "";
  if (/^[A-Za-z][A-Za-z0-9]*$/.test(name)) return name;
  return DEFAULT_PLAYER;
}

function drama(video) {
  return {
    id: host.dramaId(video.id),
    source: host.source,
    sourceId: String(video.id),
    title: video.title || "",
    name: video.title || "",
    desc: video.description || video.subTitle || "",
    intro: video.description || "",
    cover: video.coverUrl || "",
    coverUrl: video.coverUrl || "",
    totalEpisode: video.currentEpisodes || video.totalEpisodes || 0,
    episodeCount: video.currentEpisodes || video.totalEpisodes || 0,
    categoryName: video.categoryName || "",
    remark: video.subTitle || "",
    score: video.score === undefined || video.score === null ? "" : String(video.score),
    tags: video.categories || [],
  };
}

function buildPlaylist(playlist) {
  const segments = playlist.segments || [];
  let target = 10;
  for (let i = 0; i < segments.length; i++) {
    const duration = Number(segments[i].duration || 0);
    if (duration > target) target = Math.ceil(duration);
  }
  const lines = [
    "#EXTM3U",
    "#EXT-X-VERSION:3",
    "#EXT-X-TARGETDURATION:" + target,
    "#EXT-X-MEDIA-SEQUENCE:0",
    "#EXT-X-PLAYLIST-TYPE:VOD",
  ];
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    lines.push("#EXTINF:" + Number(segment.duration || 10).toFixed(3) + ",");
    lines.push(segment.url);
  }
  lines.push("#EXT-X-ENDLIST");
  return lines.join("\n") + "\n";
}

function resolveRedirects(urls) {
  if (!urls || !urls.length) return urls || [];
  try {
    const resolved = host.resolveRedirects(urls);
    if (resolved && resolved.length === urls.length) return resolved;
  } catch (error) {
    host.log("resolveRedirects failed: " + (error && error.message ? error.message : String(error)));
  }
  return urls;
}

function rewritePlaylistText(playlistText, baseUrl) {
  const lines = String(playlistText || "").replace(/\r\n/g, "\n").split("\n");
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  const gateLines = [];
  const gateUrls = [];
  let firstSegmentLine = -1;
  let hasEndlist = false;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    if (trimmed.indexOf("#") === 0) {
      if (trimmed === "#EXT-X-ENDLIST") hasEndlist = true;
      continue;
    }
    const resolvedUrl = host.resolveUrl(baseUrl, trimmed);
    lines[i] = resolvedUrl;
    if (firstSegmentLine < 0) firstSegmentLine = i;
    if (resolvedUrl.indexOf("/sign/") >= 0) {
      gateLines.push(i);
      gateUrls.push(resolvedUrl);
    }
  }
  if (gateUrls.length) {
    const resolved = resolveRedirects(gateUrls);
    for (let i = 0; i < gateLines.length; i++) {
      const target = resolved[i];
      if (target && target.indexOf("/sign/") < 0) {
        lines[gateLines[i]] = target;
      }
    }
  }
  if (!hasEndlist) lines.push("#EXT-X-ENDLIST");
  return {
    url: firstSegmentLine >= 0 ? lines[firstSegmentLine] : baseUrl,
    playlist: lines.join("\n") + "\n",
  };
}

function page(result) {
  const data = result.data || {};
  return {
    items: (data.videos || []).map(drama),
    hasMore: data.pageinfo ? Number(data.pageinfo.pageIndex) < Number(data.pageinfo.pages) : false,
  };
}

const categories = [
  { id: "99", name: "推荐" },
  { id: "317200575545815040", name: "电影" },
  { id: "317200576606973952", name: "泰剧" },
  { id: "317200577131261952", name: "韩剧" },
  { id: "317200577512943628", name: "日剧" },
  { id: "317200577877848077", name: "美剧" },
  { id: "317200578452467712", name: "英剧" },
  { id: "317200578754457601", name: "华语" },
  { id: "325812097356431360", name: "短剧" },
];

module.exports = {
  validCategory(category) {
    return !category || categories.some((entry) => entry.id === category);
  },

  categories() {
    return categories;
  },

  catalogPage(pageNumber, category) {
    const result = request("home.recommend", {
      categoryId: category || "99",
      tags: [],
      pageIndex: pageNumber,
      pageSize: 20,
    });
    const data = result.data || {};
    const feed = data.guessYouLike || {};
    return {
      items: (feed.videos || []).map(drama),
      hasMore: feed.hasMore === true,
    };
  },

  search(pageNumber, keyword) {
    const text = String(keyword || "").trim();
    if (!text) return { items: [], hasMore: false };
    return page(request("search.videos", { keyword: text, pageIndex: pageNumber, pageSize: 20 }));
  },

  detail(sourceId) {
    const videoId = String(sourceId || "").trim();
    if (!videoId) throw new Error("泰圈剧集 ID 为空");
    const result = request("video.detail", { videoId });
    const video = result.data && result.data.video;
    if (!video) throw new Error("泰圈未找到该剧集");
    const code = playerCodeOf(video);
    const episodes = request("resolve.episodes", { videoId, code });
    const list = (episodes.data && episodes.data.episodes) || [];
    return {
      drama: drama(video),
      chapters: list.map((episode) => {
        const num = Number(episode.episodeNum) || 1;
        return {
          id: host.chapterId(videoId, String(num)),
          source: host.source,
          title: episode.displayName || episode.episodeName || "第 " + num + " 集",
          currentEpisode: num,
          videoUrl: "taiquan://" + videoId + "|" + num + "|" + (episode.code || code),
        };
      }),
    };
  },

  resolveMedia(task) {
    const chapter = task.chapter || {};
    const raw = String(chapter.videoUrl || "");
    let videoId = "";
    let episodeNum = 1;
    let code = DEFAULT_PLAYER;
    if (raw.indexOf("taiquan://") === 0) {
      const parts = raw.slice("taiquan://".length).split("|");
      videoId = parts[0] || "";
      episodeNum = Number(parts[1]) || 1;
      code = parts[2] || DEFAULT_PLAYER;
    } else {
      const parts = String(chapter.id || "").split(":");
      videoId = parts.length > 1 ? parts[1] : "";
      episodeNum = Number(chapter.currentEpisode) || 1;
    }
    if (!videoId) throw new Error("泰圈章节缺少视频 ID，请刷新剧集后重试");

    const qualities = request("resolve.qualities", { videoId, code, episodeNum, caps: CAPS });
    const qualityData = qualities.data || {};
    const exchangeToken = qualityData.exchangeToken;
    if (!exchangeToken) throw new Error("泰圈取流令牌缺失");
    const qualitiesList = qualityData.qualities || [];
    let quality = "720p";
    for (let i = 0; i < qualitiesList.length; i++) {
      const item = qualitiesList[i];
      if (!item || !item.quality) continue;
      if (item.isDefault || i === 0) quality = item.quality;
      if (item.isDefault) break;
    }

    let signature = null;
    try {
      const sig = request("ad.getSignature", {
        slotCode: AD_SLOT_CODE,
        slotId: AD_SLOT_ID,
        adSessionId: randomHex(8),
      });
      signature = sig.data ? sig.data.signature : null;
    } catch (error) {}
    let nonce = null;
    try {
      const config = request("ad.getConfig", {
        placementId: AD_SLOT_ID,
        slotCode: AD_SLOT_CODE,
        isVertical: true,
      });
      nonce = config.data ? config.data.nonce : null;
    } catch (error) {}
    let adToken = null;
    if (nonce) {
      try {
        const reward = request("ad.claimReward", { nonce, slotCode: AD_SLOT_CODE, taskCode: null });
        adToken = reward.data ? reward.data.adToken : null;
      } catch (error) {}
    }

    const exchange = request(
      "resolve.exchange",
      {
        videoId,
        code,
        episodeNum,
        quality,
        exchangeToken,
        adToken,
        caps: CAPS,
      },
      signature ? { "X-Ad-Signature": signature } : null
    );
    const exchangeData = exchange.data || {};
    const playlist = exchangeData.playlist;
    if (playlist && playlist.segments && playlist.segments.length) {
      const gateIndexes = [];
      const gateUrls = [];
      for (let i = 0; i < playlist.segments.length; i++) {
        const url = playlist.segments[i].url;
        if (url && url.indexOf("/sign/") >= 0) {
          gateIndexes.push(i);
          gateUrls.push(url);
        }
      }
      const resolved = resolveRedirects(gateUrls);
      for (let i = 0; i < gateIndexes.length; i++) {
        const target = resolved[i];
        if (target && target.indexOf("/sign/") < 0) {
          playlist.segments[gateIndexes[i]].url = target;
        }
      }
      const text = buildPlaylist(playlist);
      return {
        url: playlist.segments[0].url,
        playlist: text,
        quality: qualityRank(exchangeData.quality || quality),
        durationMs: Math.round(Number(playlist.totalDuration || 0) * 1000),
      };
    }
    if (exchangeData.playUrl) {
      const fetched = host.fetchPlaylist({ url: exchangeData.playUrl });
      const rewritten = rewritePlaylistText(fetched.playlist, fetched.url || exchangeData.playUrl);
      return {
        url: rewritten.url,
        playlist: rewritten.playlist,
        quality: qualityRank(exchangeData.quality || quality),
        durationMs: fetched.durationMs || 0,
      };
    }
    throw new Error("泰圈没有返回可播放的分段");
  },
};
