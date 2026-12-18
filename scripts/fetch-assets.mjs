// Downloads artwork for the app from Wikipedia: for each key it takes the lead
// image of the listed Wikipedia article (first article that has one), saves it
// into client/public/assets/<key>.webp (converted with sharp) and records attribution in credits.json.
// It also saves the introduction of the "Mughal Empire" article for the About panel.
//
// Usage: node scripts/fetch-assets.mjs            (skips files that already exist)
//        node scripts/fetch-assets.mjs --force    (re-downloads everything)
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "client", "public", "assets");
const dataDir = path.join(root, "server", "data");
const force = process.argv.includes("--force");
const UA = "TareekhStudentProject/1.0 (educational web engineering lab)";
const API = "https://en.wikipedia.org/w/api.php";

// key -> Wikipedia article titles to try, in order
const SOURCES = {
  babur: ["Babur"],
  humayun: ["Humayun"],
  akbar: ["Akbar"],
  jahangir: ["Jahangir"],
  shahjahan: ["Shah Jahan"],
  aurangzeb: ["Aurangzeb"],
  zafar: ["Bahadur Shah Zafar"],
  nurjahan: ["Nur Jahan"],
  mumtaz: ["Mumtaz Mahal"],
  dara: ["Dara Shikoh"],
  shershah: ["Sher Shah Suri"],
  nadir: ["Nader Shah"],
  hemu: ["Hemu"],
  pratap: ["Maharana Pratap"],
  shivaji: ["Shivaji"],
  panipat1526: ["First Battle of Panipat"],
  khanwa: ["Battle of Khanwa"],
  kannauj: ["Battle of Kannauj", "Sur Empire"],
  humayuntomb: ["Humayun's Tomb"],
  panipat1556: ["Second Battle of Panipat"],
  malwa: ["Baz Bahadur", "Mandu, Madhya Pradesh"],
  fatehpur: ["Fatehpur Sikri", "Buland Darwaza"],
  haldighati: ["Battle of Haldighati"],
  dinilahi: ["Din-i Ilahi", "Ibadat Khana"],
  lahorefort: ["Lahore Fort"],
  jahangirsufi: ["Jahangir Preferring a Sufi Shaikh to Kings", "Mughal painting"],
  deccan: ["Ahmadnagar Sultanate", "Mughal–Ahmadnagar wars"],
  tajmahal: ["Taj Mahal"],
  shalimar: ["Shalimar Gardens, Lahore"],
  redfort: ["Red Fort"],
  samugarh: ["Battle of Samugarh"],
  badshahi: ["Badshahi Mosque"],
  sisganj: ["Gurdwara Sis Ganj Sahib", "Guru Tegh Bahadur"],
  golconda: ["Siege of Golconda", "Golconda Fort"],
  nadirdelhi: ["Nader Shah's invasion of the Mughal Empire", "Battle of Karnal"],
  peacock: ["Peacock Throne"],
  plassey: ["Battle of Plassey"],
  rebellion1857: ["Indian Rebellion of 1857"],
  wazirkhan: ["Wazir Khan Mosque"],
  akbarnama: ["Akbarnama"],
  baburnama: ["Baburnama"],
  padshahnama: ["Padshahnama"],
  hamzanama: ["Hamzanama"],
  mughalpainting: ["Mughal painting"],
  mughalgarden: ["Mughal garden"],
  shahjahanabad: ["Shahjahanabad", "Chandni Chowk"],
  jamamasjid: ["Jama Masjid, Delhi"],
  agrafort: ["Agra Fort"],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stripHtml = (s = "") => s.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

// fetch with polite retries: honours HTTP 429 Retry-After and backs off.
async function politeFetch(url, attempt = 0) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if ((res.status === 429 || res.status >= 500) && attempt < 6) {
    const wait = (Number(res.headers.get("retry-after")) || 5 * 2 ** attempt) * 1000;
    console.log(`      wait ${Math.round(wait / 1000)}s (HTTP ${res.status})`);
    await sleep(wait);
    return politeFetch(url, attempt + 1);
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

async function api(params) {
  const qs = new URLSearchParams({ format: "json", formatversion: "2", redirects: "1", ...params });
  return (await politeFetch(`${API}?${qs}`)).json();
}

// Lead images for up to 50 article titles in one request. Returns Map(requested title -> image).
async function leadImages(titles) {
  const data = await api({ action: "query", titles: titles.join("|"), prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "1400" });
  const alias = new Map();
  for (const n of data?.query?.normalized ?? []) alias.set(n.to, n.from);
  for (const r of data?.query?.redirects ?? []) alias.set(r.to, alias.get(r.from) ?? r.from);
  const out = new Map();
  for (const page of data?.query?.pages ?? []) {
    if (!page.thumbnail?.source || !page.pageimage || /\.svg/i.test(page.pageimage)) continue;
    out.set(alias.get(page.title) ?? page.title, { article: page.title, file: page.pageimage, url: page.thumbnail.source });
  }
  return out;
}

async function credits50(files) {
  const data = await api({ action: "query", titles: files.map((f) => `File:${f}`).join("|"), prop: "imageinfo", iiprop: "url|extmetadata" });
  const out = new Map();
  for (const page of data?.query?.pages ?? []) {
    const info = page.imageinfo?.[0] ?? {};
    const m = info.extmetadata ?? {};
    out.set(page.title.replace(/^File:/, "").replace(/ /g, "_"), {
      artist: stripHtml(m.Artist?.value) || "Unknown",
      license: stripHtml(m.LicenseShortName?.value) || "See source",
      source: info.descriptionurl || "",
    });
  }
  return out;
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });
  await fs.mkdir(dataDir, { recursive: true });
  const creditsPath = path.join(outDir, "credits.json");
  let credits = {};
  try { credits = JSON.parse(await fs.readFile(creditsPath, "utf8")); } catch {}

  const todo = [];
  for (const key of Object.keys(SOURCES)) {
    if (!force && credits[key]) {
      try { await fs.access(path.join(outDir, `${key}.webp`)); continue; } catch {}
    }
    todo.push(key);
  }
  console.log(`${todo.length} assets to fetch`);

  // 1) resolve lead images, trying fallback titles in later rounds
  const chosen = new Map();
  for (let round = 0; round < 3; round++) {
    const want = todo.filter((k) => !chosen.has(k) && SOURCES[k][round]);
    if (!want.length) continue;
    const found = await leadImages(want.map((k) => SOURCES[k][round]));
    want.forEach((k) => found.has(SOURCES[k][round]) && chosen.set(k, found.get(SOURCES[k][round])));
    await sleep(1000);
  }
  todo.filter((k) => !chosen.has(k)).forEach((k) => console.warn(`none  ${k}`));

  // 2) attribution for every chosen file, in one request
  const meta = chosen.size ? await credits50([...new Set([...chosen.values()].map((c) => c.file))]) : new Map();

  // 3) download slowly
  for (const [key, found] of chosen) {
    try {
      const img = await politeFetch(found.url);
      await sharp(Buffer.from(await img.arrayBuffer())).webp({ quality: 82 }).toFile(path.join(outDir, `${key}.webp`));
      credits[key] = {
        file: `${key}.webp`,
        title: found.file.replace(/_/g, " "),
        article: found.article,
        ...(meta.get(found.file) ?? { artist: "Unknown", license: "See source", source: "" }),
      };
      console.log(`ok    ${key} <- ${found.file}`);
      await fs.writeFile(creditsPath, JSON.stringify(credits, null, 2));
    } catch (err) {
      console.warn(`fail  ${key}: ${err.message}`);
    }
    await sleep(1500);
  }
  console.log(`\n${Object.keys(credits).length} assets credited in ${creditsPath}`);

  // Introduction of the Mughal Empire article (CC BY-SA 4.0) for the About panel.
  try {
    const data = await api({ action: "query", titles: "Mughal Empire", prop: "extracts", explaintext: "1", exintro: "1" });
    const text = data?.query?.pages?.[0]?.extract ?? "";
    await fs.writeFile(
      path.join(dataDir, "mughal_empire_intro.json"),
      JSON.stringify({ source: "https://en.wikipedia.org/wiki/Mughal_Empire", license: "CC BY-SA 4.0", text }, null, 2)
    );
    console.log(`saved Mughal Empire intro (${text.length} chars)`);
  } catch (err) {
    console.warn(`fail  intro: ${err.message}`);
  }
}

main();
