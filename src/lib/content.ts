import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import { createClient } from '@sanity/client';
import { arabicPage } from './arabic';
import { pagePath, type PageId } from './routes';

type Lang = 'en' | 'ar';
type Copy = {key:string; label:string; value:string};
const projectId = import.meta.env?.PUBLIC_SANITY_PROJECT_ID || process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env?.PUBLIC_SANITY_DATASET || process.env.PUBLIC_SANITY_DATASET || 'production';
const offline = import.meta.env?.SANITY_OFFLINE_BUILD === '1' || process.env.SANITY_OFFLINE_BUILD === '1';
const client = !offline && projectId && projectId !== 'your_project_id'
  ? createClient({projectId,dataset,apiVersion:'2025-02-01',useCdn:false}) : null;
let cmsReadyPromise: Promise<void> | undefined;
function requireCms() {
  if (!client) return Promise.resolve();
  if (!cmsReadyPromise) cmsReadyPromise = client.fetch('1', {}, {signal:AbortSignal.timeout(3500)})
    .then(()=>{}).catch(()=>{throw new Error('Sanity API unavailable. Build stopped to avoid publishing stale content. Set SANITY_OFFLINE_BUILD=1 only for a local bundled-copy preview.');});
  return cmsReadyPromise;
}
const fromRoot = (path:string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
export async function getCmsPage(id:PageId,lang:Lang) {
  if (!client) return null;
  await requireCms();
  return client.fetch<{title?:string;description?:string;copy?:Copy[]} | null>(
    `*[_type == "sitePage" && pageId == $id && language == $lang][0]{title,description,copy}`,
    {id,lang}
  );
}
function rewriteUrl(url:string, lang:Lang) {
  if (/^(https?:|mailto:|tel:|#|data:|\/\/)/.test(url)) return url;
  if (url.startsWith('assets/')) return `/${url}`;
  if (/^(style|pages|doctor|homepage-alternate)\.css$/.test(url)) return `/${url}`;
  if (/^(site|page|script|doctor|homepage-alternate)\.js$/.test(url)) return `/${url}`;
  const match = url.match(/^([\w-]+)\.html(.*)$/);
  if (match) return `${lang === 'ar' ? '/ar' : ''}${match[1] === 'index' ? '/' : `/${match[1]}`}${match[2]}`;
  return url;
}
export async function getCmsSettings(lang:Lang) {
  if (!client) return null;
  await requireCms();
  return client.fetch<{home?:string;services?:string;about?:string;contact?:string;book?:string} | null>(
    `*[_type == "siteSettings" && language == $lang][0]{home,services,about,contact,book}`, {lang});
}
function applySettings($:cheerio.CheerioAPI, settings:Awaited<ReturnType<typeof getCmsSettings>>, lang:Lang) {
  if (!settings) return;
  const paths:Record<string,string> = {home:lang === 'ar' ? '/ar/' : '/', services:lang === 'ar' ? '/ar/services' : '/services', about:lang === 'ar' ? '/ar/about' : '/about', contact:lang === 'ar' ? '/ar/contact' : '/contact'};
  for (const [field,path] of Object.entries(paths)) {
    if (settings[field as keyof typeof settings]) $('header a[href], footer a[href]').filter((_,el)=>$(el).attr('href') === path).text(settings[field as keyof typeof settings]!);
  }
  if (settings.book) { $('header').first().attr('data-book-label',settings.book); $('header .header-book, header .doctor-header-book, header .nav-book').text(settings.book); }
}
function applyCopy($:cheerio.CheerioAPI, scope:cheerio.Cheerio<any>, overrides:Copy[] = []) {
  const values = new Map(overrides.map(item=>[item.key,item.value]));
  const extracted:Copy[] = [];
  let count = 0;
  function visit(node:any) {
    if (node.type === 'text' && node.data?.trim() && !['script','style','svg'].includes(node.parent?.name)) {
      const key = `t${String(++count).padStart(4,'0')}`;
      const source = node.data.trim();
      extracted.push({key,label:source.slice(0,72),value:source});
      if (values.has(key)) node.data = node.data.replace(source, values.get(key) || '');
    }
    for (const child of node.children || []) visit(child);
  }
  scope.each((_,el)=>visit(el));
  return extracted;
}
export async function preparePage(id:PageId,lang:Lang, cms?:Awaited<ReturnType<typeof getCmsPage>>) {
  if (lang === 'ar') {
    const source = arabicPage(id);
    const $ = cheerio.load(source.html, null, false);
    const copy = applyCopy($,$.root(),cms?.copy);
    applySettings($,await getCmsSettings(lang),lang);
    $('.ar-header').append(languageSwitch(id,lang));
    const description = cms?.description || $('main p').filter((_,el)=>$(el).text().trim().length > 30).first().text().trim();
    return {title:cms?.title || source.title, description, body:$.html(), copy, css:['/pages.css','/arabic.css'], scripts:['/site.js'], structuredData:[], bodyClass:'arabic-page'};
  }
  const raw = await readFile(fromRoot(`legacy/${id}.html`),'utf8');
  const $ = cheerio.load(raw);
  const title = cms?.title || $('title').first().text();
  const description = cms?.description || $('meta[name="description"]').attr('content') || '';
  const css = $('head link[rel="stylesheet"]').map((_,el)=>rewriteUrl($(el).attr('href') || '',lang)).get();
  const structuredData = $('head script[type="application/ld+json"]').map((_,el)=>$(el).html() || '').get();
  const scripts = $('body script[src]').map((_,el)=>rewriteUrl($(el).attr('src') || '',lang)).get();
  $('body script[src]').remove();
  $('body script:not([src])').remove();
  const copy = applyCopy($,$('body'),cms?.copy);
  $('body [href]').each((_,el)=>{const val=$(el).attr('href'); if(val) $(el).attr('href',rewriteUrl(val,lang));});
  $('body [src]').each((_,el)=>{const val=$(el).attr('src'); if(val) $(el).attr('src',rewriteUrl(val,lang));});
  applySettings($,await getCmsSettings(lang),lang);
  $('header').first().append(languageSwitch(id,lang));
  const bodyClass = $('body').attr('class') || '';
  const body = $('body').html() || '';
  return {title,description,body,copy,css,scripts,structuredData,bodyClass};
}
function languageSwitch(id:PageId, lang:Lang) {
  return `<nav class="language-switch" aria-label="${lang === 'ar' ? 'اللغة' : 'Language'}"><a href="${pagePath(id,'en')}" lang="en" hreflang="en" ${lang === 'en' ? 'aria-current="true"' : ''}>🇬🇧 ENG</a><a href="${pagePath(id,'ar')}" lang="ar" hreflang="ar" ${lang === 'ar' ? 'aria-current="true"' : ''}>🇦🇪 AR</a></nav>`;
}
