import { Component, OnDestroy, OnInit, output, signal } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import type { MedicalEntriesFilterInput } from '../../../../../graphql/generated/graphql';
import { CmIconComponent } from '../../../../components/icon/icon.component';

@Component({
  selector: 'cm-records-filters',
  standalone: true,
  imports: [CmIconComponent],
  templateUrl: './records-filters.component.html',
  styleUrl: './records-filters.component.css',
})
export class RecordsFiltersComponent implements OnInit, OnDestroy {
  readonly filterChange = output<MedicalEntriesFilterInput>();

  readonly dateFrom = signal('');
  readonly dateTo = signal('');
  readonly diagnosis = signal('');

  private readonly diagnosis$ = new Subject<string>();
  private sub?: Subscription;

  ngOnInit(): void {
    this.sub = this.diagnosis$
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(() => this.emitFilter());
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  onDiagnosisInput(value: string): void {
    this.diagnosis.set(value);
    this.diagnosis$.next(value);
  }

  onDateChange(field: 'dateFrom' | 'dateTo', value: string): void {
    if (field === 'dateFrom') this.dateFrom.set(value);
    else this.dateTo.set(value);
    this.emitFilter();
  }

  clearFilters(): void {
    this.dateFrom.set('');
    this.dateTo.set('');
    this.diagnosis.set('');
    this.emitFilter();
  }

  get hasFilters(): boolean {
    return !!(this.dateFrom() || this.dateTo() || this.diagnosis());
  }

  private emitFilter(): void {
    const f: MedicalEntriesFilterInput = {};
    if (this.dateFrom()) f.dateFrom = new Date(this.dateFrom() + 'T00:00:00.000Z').toISOString();
    if (this.dateTo()) f.dateTo = new Date(this.dateTo() + 'T23:59:59.999Z').toISOString();
    if (this.diagnosis()) f.diagnosis = this.diagnosis();
    this.filterChange.emit(f);
  }
}
