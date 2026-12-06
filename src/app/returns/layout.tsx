import type { Metadata } from "next";
import { publicUrl } from "@/lib/seo";
export const metadata: Metadata = {alternates:{canonical:publicUrl("/returns")}};
export default function Layout({children}: {children:React.ReactNode}) {return children;}
