import type { MetadataRoute } from "next";
import {appUrl} from "../../lib/site";
import fixture from "../../lib/browser/seed.json";
function sitemap():MetadataRoute.Sitemap {
  return ["/","/memoriales","/planes",...fixture.pets.map(p=>"/memorial/"+p.slug)].map(path=>({url:new URL(path,appUrl()).href}));
}

export function GET() {
  const entries=sitemap().map(({url})=>"<url><loc>"+url.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")+"</loc></url>");
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.join("")+"</urlset>",{headers:{"Content-Type":"application/xml; charset=utf-8"}});
}
