import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ArrowRight, X, Sparkles } from 'lucide-react';
import { defaultStudioData, type Category, type Piece } from '@/data/studio';
import { formatPrice, readStudioData, subscribeToStudioData } from '@/lib/storage';
import { categoryLabel, materialLabel, pieceNameLabel } from '@/lib/pl';

export default function CollectionExperience() {
  const [pieces, setPieces] = useState<Piece[]>(defaultStudioData.pieces);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);

  useEffect(() => {
    setPieces(readStudioData().pieces);
    const unsubscribe = subscribeToStudioData((data) => setPieces(data.pieces));
    const handleFilter = (event: Event) => {
      const category = (event as CustomEvent<Category | 'All'>).detail;
      if (category) setActiveCategory(category);
    };
    window.addEventListener('lune:filter-collection', handleFilter);
    return () => {
      unsubscribe();
      window.removeEventListener('lune:filter-collection', handleFilter);
    };
  }, []);

  useEffect(() => {
    if (!selectedPiece) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedPiece(null);
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedPiece]);

  const filteredPieces = useMemo(
    () => activeCategory === 'All' ? pieces : pieces.filter((piece) => piece.category === activeCategory),
    [activeCategory, pieces],
  );

  return (
    <div className="collection-experience" id="collection-grid">
      <div className="collection-toolbar">
        <p className="eyebrow">Niewielka kolekcja stworzona do codziennego noszenia</p>
        <div className="filter-row" role="group" aria-label="Filtruj kolekcję">
          {(['All', 'Earrings', 'Necklaces', 'Rings'] as const).map((category) => (
            <button
              key={category === 'All' ? 'Wszystkie' : categoryLabel(category)}
              type="button"
              className={`filter-pill ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category === 'All' ? 'Wszystkie' : categoryLabel(category)}
            </button>
          ))}
        </div>
      </div>

      {filteredPieces.length > 0 ? (
        <div className="piece-grid">
          {filteredPieces.map((piece) => (
            <button
              className="piece-card"
              key={piece.id}
              type="button"
              onClick={() => setSelectedPiece(piece)}
              aria-label={`Zobacz szczegóły: ${piece.name}`}
            >
              <span className="piece-image-wrap">
                <img src={piece.image} alt={piece.imageAlt} loading="lazy" />
                <span className="piece-open"><ArrowUpRight size={18} strokeWidth={1.5} /></span>
              </span>
              <span className="piece-caption">
                <span className="piece-caption-name"><span>{piece.number}.</span> {pieceNameLabel(piece.name).toUpperCase()}</span>
                <span className="piece-price">{formatPrice(piece.price)}</span>
              </span>
              <span className="piece-category">{categoryLabel(piece.category)}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-collection">
          <Sparkles size={20} />
          <p>Pracujemy nad nowymi projektami. Zajrzyj do nas ponownie już wkrótce.</p>
        </div>
      )}

      {selectedPiece && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedPiece(null)}>
          <section
            className="piece-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="piece-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close" type="button" onClick={() => setSelectedPiece(null)} aria-label="Zamknij szczegóły produktu">
              <X size={19} strokeWidth={1.5} />
            </button>
            <div className="piece-modal-image"><img src={selectedPiece.image} alt={selectedPiece.imageAlt} /></div>
            <div className="piece-modal-copy">
              <p className="eyebrow">{selectedPiece.number} / {categoryLabel(selectedPiece.category)}</p>
              <h3 id="piece-modal-title">{pieceNameLabel(selectedPiece.name)}</h3>
              <p className="piece-modal-price">{formatPrice(selectedPiece.price)}</p>
              <p className="piece-modal-description">{selectedPiece.details}</p>
              <dl className="spec-list">
                <div><dt>Materiał</dt><dd>{materialLabel(selectedPiece.material)}</dd></div>
                <div><dt>Wykończenie i uwagi</dt><dd>{selectedPiece.finish}</dd></div>
                <div><dt>Dopasowanie i rozmiar</dt><dd>{selectedPiece.sizing}</dd></div>
              </dl>
              <a className="button button-dark modal-book" href={`/book?piece=${selectedPiece.id}`}>
                Umów przymiarkę lub zapytaj <ArrowRight size={16} />
              </a>
              <p className="modal-footnote">Wykonujemy krótkie serie. Na warianty na zamówienie przeznaczamy około 2–3 tygodni.</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
