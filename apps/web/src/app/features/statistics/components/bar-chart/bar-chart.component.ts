import { Component, computed, input } from '@angular/core';

export interface BarDatum {
  label: string;
  value: number;
}

@Component({
  selector: 'cm-bar-chart',
  standalone: true,
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.css',
})
export class BarChartComponent {
  readonly data = input.required<BarDatum[]>();
  readonly chartHeight = input(100);

  private readonly maxValue = computed(() =>
    Math.max(...this.data().map(d => d.value), 1)
  );

  barPx(value: number): number {
    return Math.max((value / this.maxValue()) * this.chartHeight(), value > 0 ? 3 : 0);
  }
}
