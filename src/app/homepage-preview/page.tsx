import type {Metadata} from 'next';
import HomepagePreview from '@/components/HomepagePreview';
import '../homepage.css';
export const metadata:Metadata={title:'Homepage draft preview',robots:{index:false,follow:false}};
export default function Page(){return <HomepagePreview/>;}
