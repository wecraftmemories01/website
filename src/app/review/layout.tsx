import type {Metadata} from 'next';
import type {ReactNode} from 'react';
export const metadata:Metadata={title:'Share your review',robots:{index:false,follow:false},referrer:'no-referrer'};
export default function PrivateLayout({children}:{children:ReactNode}){return children;}
