import { Component, computed, signal } from '@angular/core';
import { StitchCategory } from '../models/stitches.model';
import { listStitches } from '../data/stitches.data';
import { StitchesBlock } from '../stitches-block/stitches-block';

type SortMode = 'default' | 'asc' | 'desc';

const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

@Component({
  selector: 'app-stitches',
  imports: [StitchesBlock],
  templateUrl: './stitches.html',
  styleUrl: './stitches.css',
})

export class Stitches {
  stitchesList = listStitches;

  readonly pageSize = 12;

  readonly categories: { value: StitchCategory; label: string }[] = [
    { value: 'base', label: 'Base' },
    { value: 'variant', label: 'Variantes' },
    { value: 'increase-decrease', label: 'Augmentations / diminutions' },
    { value: 'texture', label: 'Textures' },
    { value: 'fancy', label: 'Fantaisie' },
    { value: 'finishing', label: 'Finitions' },
  ];

  readonly search = signal('');
  readonly category = signal<StitchCategory | 'all'>('all');
  readonly sort = signal<SortMode>('default');
  readonly visibleCount = signal(this.pageSize);

  readonly filteredStitches = computed(() => {
    const query = normalize(this.search());
    const category = this.category();
    const sort = this.sort();

    let items = this.stitchesList.map((stitch, index) => ({ stitch, index }));

    if (category !== 'all') {
      items = items.filter(({ stitch }) => stitch.category === category);
    }

    if (query) {
      items = items.filter(
        ({ stitch }) =>
          normalize(stitch.name).includes(query) ||
          normalize(stitch.abbreviation).includes(query)
      );
    }

    if (sort !== 'default') {
      const direction = sort === 'asc' ? 1 : -1;
      items.sort(
        (a, b) =>
          a.stitch.name.localeCompare(b.stitch.name, 'fr', { sensitivity: 'base' }) *
          direction
      );
    }

    return items;
  });

  readonly visibleStitches = computed(() =>
    this.filteredStitches().slice(0, this.visibleCount())
  );

  readonly hasMore = computed(
    () => this.visibleCount() < this.filteredStitches().length
  );

  onSearch(event: Event) {
    this.search.set((event.target as HTMLInputElement).value);
    this.resetVisible();
  }

  onSort(event: Event) {
    this.sort.set((event.target as HTMLSelectElement).value as SortMode);
    this.resetVisible();
  }

  setCategory(category: StitchCategory | 'all') {
    this.category.set(category);
    this.resetVisible();
  }

  showMore() {
    this.visibleCount.update((n) => n + this.pageSize);
  }

  private resetVisible() {
    this.visibleCount.set(this.pageSize);
  }
}
