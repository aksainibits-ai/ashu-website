import { localizedPageMetadata } from "@/lib/seo";
import BlogList from "@/components/BlogList";import {Lang} from "@/lib/content";
export async function generateMetadata({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;return localizedPageMetadata(lang,"blog");}

export default async function Blog({params}:{params:Promise<{lang:Lang}>}){const {lang}=await params;return <BlogList lang={lang}/>}
