import type { MetadataRoute } from "next";
import { db } from "../../lib/db";
import { appUrl } from "../../lib/session";
export const dynamic="force-dynamic";
function sitemap():MetadataRoute.Sitemap {
  const publicPets=db().prepare("SELECT slug FROM memorials WHERE state='published' AND visibility='public'").all() as {slug:string}[];
  return ["/","/memoriales","/planes",...publicPets.map(pet=>"/memorial/"+pet.slug)].map(path=>({url:new URL(path,appUrl()).href}));
}

export function GET() {
  const entries=sitemap().map(({url})=>"<url><loc>"+url.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")+"</loc></url>");
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.join("")+"</urlset>",{headers:{"Content-Type":"application/xml; charset=utf-8"}});
}
