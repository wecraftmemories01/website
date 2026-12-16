import HeroClient from '@/components/HeroClient';
import {HomeConfidence} from './StorefrontTrust';
import type {Product} from '@/types/product';
import type {HomepageSettings,HomeCategory} from '@/lib/homepage';

export default function HomeIntro({settings,photos,bannerProducts}:{settings?:HomepageSettings;photos?:HomeCategory[];bannerProducts?:Product[]}) {
    return <div className="home-v255-intro">
        <HeroClient settings={settings} photos={photos} bannerProducts={bannerProducts} />
        <HomeConfidence showReviews={settings?.sections.some(s=>s.id==='reviews'&&s.enabled)??true}/>
    </div>;
}
