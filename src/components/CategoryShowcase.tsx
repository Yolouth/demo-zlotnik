import { ArrowUpRight } from 'lucide-react';
import type { Category } from '@/data/studio';

const tiles: { name: Category; image: string; alt: string; index: string }[] = [
  { name: 'Earrings', image: 'https://caitlynminimalist.com/cdn/shop/files/stack2.jpg?v=1746813350&width=1600', alt: 'Złote kolczyki koła na jasnym kamieniu', index: '01' },
  { name: 'Necklaces', image: '/images/zawieszka-trace.webp', alt: 'Złota zawieszka na łańcuszku ułożona na jasnym trawertynie', index: '02' },
  { name: 'Rings', image: 'https://infinitejewelery.com/cdn/shop/files/F4E71258-AF4F-488B-8708-42D6CA67EE72.jpg?v=1753778281&width=1200', alt: 'Delikatne złote pierścionki na kremowym kamieniu', index: '03' },
];

export default function CategoryShowcase() {
  function filter(category: Category) {
    window.dispatchEvent(new CustomEvent('lune:filter-collection', { detail: category }));
    document.getElementById('collection-grid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <div className="category-grid" aria-label="Przeglądaj kategorie biżuterii">
      {tiles.map((tile) => (
        <button type="button" className="category-tile" key={tile.name} onClick={() => filter(tile.name)}>
          <img src={tile.image} alt={tile.alt} loading="lazy" />
          <span className="category-tile-shade" />
          <span className="category-index">{tile.index} / 03</span>
          <span className="category-name">{({ Earrings: 'KOLCZYKI', Necklaces: 'NASZYJNIKI', Rings: 'PIERŚCIONKI' } as Record<Category, string>)[tile.name]}</span>
          <span className="category-arrow"><ArrowUpRight size={17} strokeWidth={1.5} /></span>
        </button>
      ))}
    </div>
  );
}
