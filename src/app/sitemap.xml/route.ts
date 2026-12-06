import { sitemapIndex, xmlResponse } from "@/lib/sitemapXml";
export function GET() { return xmlResponse(sitemapIndex()); }
