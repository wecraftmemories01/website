'use client';
import {usePathname} from 'next/navigation';
import type {ReactNode} from 'react';
export function StorefrontOnly({children}:{children:ReactNode}){return usePathname()==='/homepage-preview'?null:<>{children}</>;}
export function PreviewChrome({children}:{children:ReactNode}){const preview=usePathname()==='/homepage-preview';return preview?<div inert className="contents">{children}</div>:<>{children}</>;}
