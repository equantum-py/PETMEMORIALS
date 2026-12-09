import type { MetadataRoute } from "next";
import { db } from "../lib/db";
import { appUrl } from "../lib/session";
export const dynamic="force-dynamic";
export default function sitemap():MetadataRoute.Sitemap {
  const publicPets=db().prepare("SELECT slug FROM memorials WHERE state='published' AND visibility='public'").all() as {slug:string}[];
  return ["/","/memoriales","/planes",...publicPets.map(pet=>"/memorial/"+pet.slug)].map(path=>({url:new URL(path,appUrl()).href}));
}
