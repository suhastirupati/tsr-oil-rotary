import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, resolveAssetUrl } from '../lib/api';

export function OurProductsPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  return (
    <div className="pt-28 sm:pt-36 pb-16 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="max-w-3xl mb-16">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-earth mb-3">Our Products</p>
        <h1 className="font-display text-5xl sm:text-7xl text-forest leading-[0.98] mb-5">
          Four collections. <span className="italic text-earth">One pure standard.</span>
        </h1>
        <p className="text-base sm:text-lg text-charcoal-soft leading-relaxed">
          Whether you are frying Sunday pooris, oiling your hair, lighting a morning lamp, or craving fiery homemade Avakaya — every TSR jar and bottle starts with zero shortcuts.
        </p>
      </div>

      <div className="space-y-8">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className={`grid lg:grid-cols-12 gap-8 items-center rounded-[3rem] border border-forest/[0.08] p-6 sm:p-10 shadow-card ${
              idx % 2 === 0 ? 'bg-white/85' : 'bg-ivory-warm'
            }`}
          >
            <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <div className="aspect-square max-w-sm mx-auto rounded-[2.25rem] overflow-hidden bg-ivory shadow-sm">
                <img
                  src={resolveAssetUrl(cat.image_url)}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
              <span className="inline-block rounded-full bg-butter/40 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-forest mb-4">
                0{idx + 1} · {cat.product_count} item{cat.product_count === 1 ? '' : 's'}
              </span>
              <h2 className="font-display text-4xl sm:text-5xl text-forest mb-4">{cat.name}</h2>
              <p className="text-base text-charcoal-soft leading-relaxed max-w-xl mb-7">
                {cat.description}
              </p>
              <Link to={`/shop?category=${cat.slug}`} className="btn-primary">
                Explore {cat.name}
                <ArrowRight className="h-4 w-4 text-butter" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
