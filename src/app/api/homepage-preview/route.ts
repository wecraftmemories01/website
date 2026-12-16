import {validateHomepageDraft} from '@/lib/homepagePreviewDraft';
import {loadHomeIntro,loadHomeCatalogue,loadHomeCategories} from '@/lib/homepageData';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'};
// Read-only public catalogue data. No admin credentials, database writes or publish calls.
export async function POST(request:Request){
 if(request.headers.get('sec-fetch-site')&&request.headers.get('sec-fetch-site')!=='same-origin')return Response.json({error:'Open the website preview first.'},{status:403,headers});
 if(!request.headers.get('content-type')?.startsWith('application/json'))return Response.json({error:'Expected JSON draft.'},{status:415,headers});
 let settings;
 try{
  if(Number(request.headers.get('content-length')||0)>65536)return Response.json({error:'Draft is too large.'},{status:413,headers});
  const body=await request.text();if(body.length>65536)return Response.json({error:'Draft is too large.'},{status:413,headers});
  settings=validateHomepageDraft(JSON.parse(body));
 }catch(e){return Response.json({error:e instanceof Error?e.message:'Invalid draft.'},{status:400,headers});}
 try{
  const categories=await loadHomeCategories();
  const [intro,catalogue]=await Promise.all([loadHomeIntro(settings,categories),loadHomeCatalogue(settings,categories)]);
  return Response.json({settings,intro,catalogue},{headers});
 }catch{return Response.json({error:'Could not load the storefront catalogue. Try again.'},{status:502,headers});}
}
