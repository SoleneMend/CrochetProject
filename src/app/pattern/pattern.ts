import { Component, computed, signal  } from '@angular/core';
import { listPatterns } from '../data/pattern.data';
import { PatternBlock } from '../pattern-block/pattern-block';

@Component({
  selector: 'app-pattern',
  imports: [PatternBlock],
  templateUrl: './pattern.html',
  styleUrl: './pattern.css',
})
export class Pattern {
  patternList = listPatterns;

  readonly pageSize = 6;
  readonly visibleCount = signal(this.pageSize);

  readonly visiblePatterns = computed(() =>  
    this.patternList.slice(0, this.visibleCount())
  );

  readonly hasMore = computed(
    () => this.visibleCount() < this.patternList.length
  );

  showMore() {
    this.visibleCount.update((n) => n + this.pageSize)
  }
}
