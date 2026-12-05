import { Search } from 'lucide-react';

export function SearchForm({
  term = '',
  id = 'search-query',
}: {
  term?: string;
  id?: string;
}) {
  return (
    <form className="search-form" role="search" method="get" action="/suche">
      <label htmlFor={id}>Suchbegriff</label>
      <div>
        <input
          id={id}
          name="q"
          type="search"
          maxLength={100}
          defaultValue={term}
          placeholder="Titel, Stichwort oder Name"
          required
        />
        <button type="submit" className="button">
          <Search size={18} aria-hidden /> Suchen
        </button>
      </div>
    </form>
  );
}
