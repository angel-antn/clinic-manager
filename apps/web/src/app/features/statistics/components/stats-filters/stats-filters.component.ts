import { Component, OnInit, input, output, signal } from '@angular/core';
import type { DateRangeInput } from '../../../../../graphql/generated/graphql';

@Component({
  selector: 'cm-stats-filters',
  standalone: true,
  templateUrl: './stats-filters.component.html',
  styleUrl: './stats-filters.component.css',
})
export class StatsFiltersComponent implements OnInit {
  readonly initialFrom = input('');
  readonly initialTo = input('');
  readonly filterChange = output<DateRangeInput>();

  readonly dateFrom = signal('');
  readonly dateTo = signal('');

  get hasFilters(): boolean {
    return !!(this.dateFrom() || this.dateTo());
  }

  ngOnInit(): void {
    this.dateFrom.set(this.initialFrom());
    this.dateTo.set(this.initialTo());
  }

  onDateChange(field: 'dateFrom' | 'dateTo', value: string): void {
    if (field === 'dateFrom') this.dateFrom.set(value);
    else this.dateTo.set(value);
    this.emit();
  }

  clearFilters(): void {
    this.dateFrom.set('');
    this.dateTo.set('');
    this.emit();
  }

  private emit(): void {
    const range: DateRangeInput = {};
    if (this.dateFrom()) range.dateFrom = new Date(this.dateFrom() + 'T00:00:00.000Z').toISOString();
    if (this.dateTo()) range.dateTo = new Date(this.dateTo() + 'T23:59:59.999Z').toISOString();
    this.filterChange.emit(range);
  }
}
