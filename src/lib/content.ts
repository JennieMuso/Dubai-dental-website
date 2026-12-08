import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import { createClient } from '@sanity/client';
import translations from './ar-translations.json';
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
function translate(value:string, lang:Lang) {
  return lang === 'ar' ? (translations as Record<string,string>)[value] || value : value;
}
function applyCopy($:cheerio.CheerioAPI, scope:cheerio.Cheerio<any>, lang:Lang, overrides:Copy[] = []) {
  const extracted:Copy[] = [];
  const nodes:{node:any; source:string; key:string}[] = [];
  function visit(node:any) {
    if (node.type === 'text' && node.data?.trim() && !['script','style','svg'].includes(node.parent?.name)) {
      const key = `t${String(nodes.length+1).padStart(4,'0')}`;
      const source = node.data.trim();
      nodes.push({node,source,key});
    }
    for (const child of node.children || []) visit(child);
  }
  scope.each((_,el)=>visit(el));
  // The original Arabic documents used a shorter template. Ignore their
  // numbered overrides until the shared-template documents are published.
  const values = new Map((overrides.length === nodes.length ? overrides : []).map(item=>[item.key,item.value]));
  for (const {node,source,key} of nodes) {
    const value = values.get(key) ?? translate(source,lang);
    extracted.push({key,label:source.slice(0,72),value});
    node.data = node.data.replace(source,value);
  }
  return extracted;
}
export async function preparePage(id:PageId,lang:Lang, cms?:Awaited<ReturnType<typeof getCmsPage>>) {
  const raw = await readFile(fromRoot(`legacy/${id}.html`),'utf8');
  const $ = cheerio.load(raw);
  const title = cms?.title || translate($('title').first().text(),lang);
  const description = cms?.description || translate($('meta[name="description"]').attr('content') || '',lang);
  const css = $('head link[rel="stylesheet"]').map((_,el)=>rewriteUrl($(el).attr('href') || '',lang)).get();
  if (lang === 'ar') css.push('/arabic.css');
  const structuredData = lang === 'en' ? $('head script[type="application/ld+json"]').map((_,el)=>$(el).html() || '').get() : [];
  const scripts = $('body script[src]').map((_,el)=>rewriteUrl($(el).attr('src') || '',lang)).get();
  $('body script[src]').remove();
  $('body script:not([src])').remove();
  const copy = applyCopy($,$('body'),lang,cms?.copy);
  if (lang === 'ar') $('body [alt], body [placeholder], body [aria-label]').each((_,el)=>{
    for (const attr of ['alt','placeholder','aria-label']) {
      const value = $(el).attr(attr);
      if (value) $(el).attr(attr,translate(value.trim(),lang));
    }
  });
  $('body [href]').each((_,el)=>{const val=$(el).attr('href'); if(val) $(el).attr('href',rewriteUrl(val,lang));});
  $('body [src]').each((_,el)=>{const val=$(el).attr('src'); if(val) $(el).attr('src',rewriteUrl(val,lang));});
  applySettings($,await getCmsSettings(lang),lang);
  const currentPath = pagePath(id,lang);
  $('header :is(.desktop-nav, .page-nav, .doctor-nav, .mobile-menu) > a').each((_,el)=>{
    const link = $(el);
    if (link.attr('href') === currentPath) link.attr('aria-current','page');
  });
  $('header').first().append(languageSwitch(id,lang));
  const bodyClass = `${$('body').attr('class') || ''}${lang === 'ar' ? ' arabic-page' : ''}`.trim();
  const body = $('body').html() || '';
  return {title,description,body,copy,css,scripts,structuredData,bodyClass};
}
function languageSwitch(id:PageId, lang:Lang) {
  const current = lang === 'ar' ? '🇦🇪 AR' : '🇬🇧 ENG';
  const target = lang === 'ar' ? 'en' : 'ar';
  const option = target === 'ar' ? '🇦🇪 AR' : '🇬🇧 ENG';
  return `<details class="language-switch" dir="ltr"><summary aria-label="${lang === 'ar' ? 'اللغة: العربية' : 'Language: English'}">${current}</summary><a href="${pagePath(id,target)}" lang="${target}" hreflang="${target}" aria-label="${target === 'ar' ? 'التبديل إلى العربية' : 'Switch to English'}">${option}</a></details>`;
}
