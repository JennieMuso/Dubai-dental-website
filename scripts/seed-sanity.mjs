import {createClient} from '@sanity/client';
import {writeFile} from 'node:fs/promises';
import {pages} from '../src/lib/routes.ts';
import {preparePage} from '../src/lib/content.ts';
const projectId=process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset=process.env.PUBLIC_SANITY_DATASET||'production';
const token=process.env.SANITY_API_TOKEN;
const dryRun=process.argv.includes('--dry-run');
if(!dryRun && (!projectId||!token)) throw new Error('Set PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN in your environment.');
const client=dryRun?null:createClient({projectId,dataset,token,useCdn:false,apiVersion:'2025-02-01'});
const documents=[];
for(const id of pages) for(const language of ['en','ar']){
  const data=await preparePage(id,language,null);
  const doc={_id:`sitePage.${language}.${id}`,_type:'sitePage',pageId:id,language,title:data.title,description:data.description,
    copy:data.copy.map(item=>({_type:'copyItem',_key:item.key,...item}))};
  if(dryRun) documents.push(doc);
  else await client.createIfNotExists(doc);
  console.log(`${language}/${id}`);
}

const settings={en:{home:'Home',services:'Services',about:'About',contact:'Contact',book:'Book a visit'},ar:{home:'الرئيسية',services:'الخدمات',about:'من نحن',contact:'تواصل معنا',book:'احجز زيارة'}};
for(const language of ['en','ar']) {const doc={_id:`siteSettings.${language}`,_type:'siteSettings',language,...settings[language]}; if(dryRun) documents.push(doc); else await client.createIfNotExists(doc);}
if(dryRun) {await writeFile('sanity-seed.ndjson',documents.map(doc=>JSON.stringify(doc)).join('\n')+'\n'); console.log('Wrote sanity-seed.ndjson');}
