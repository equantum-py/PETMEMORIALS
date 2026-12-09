import type { MetadataRoute } from "next";
import { appUrl } from "../lib/session";
export default function robots():MetadataRoute.Robots {
  return {rules:{userAgent:"*",allow:"/"},sitemap:new URL("/sitemap.xml",appUrl()).href};
}
