import type { Metadata } from "next";
import { publicUrl } from "@/lib/seo";
export const metadata: Metadata = {alternates:{canonical:publicUrl("/shipping")}};
export default function Layout({children}: {children:React.ReactNode}) {return children;}
