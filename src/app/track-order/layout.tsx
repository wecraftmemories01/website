import type {Metadata} from 'next';
import type {ReactNode} from 'react';
export const metadata:Metadata={title:'Private order tracking',robots:{index:false,follow:false},referrer:'no-referrer'};
export default function PrivateLayout({children}:{children:ReactNode}){return children;}
