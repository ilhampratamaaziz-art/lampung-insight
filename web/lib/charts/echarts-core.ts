/**
 * Tree-shaken Apache ECharts 6.1.0 core registration for Lampung Insight (Wave 4E).
 * Registers strictly the minimal chart types, components, and renderer needed.
 * Never import this file inside React Server Components — client boundary only.
 */

import * as echarts from "echarts/core";
import {
  BarChart,
  LineChart,
  ScatterChart,
  type BarSeriesOption,
  type LineSeriesOption,
  type ScatterSeriesOption,
} from "echarts/charts";
import {
  AriaComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
  type AriaComponentOption,
  type GridComponentOption,
  type LegendComponentOption,
  type MarkLineComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { ComposeOption } from "echarts/core";

let registered = false;

export function getEChartsCore(): typeof echarts {
  if (!registered) {
    echarts.use([
      LineChart,
      BarChart,
      ScatterChart,
      GridComponent,
      TooltipComponent,
      LegendComponent,
      MarkLineComponent,
      AriaComponent,
      CanvasRenderer,
    ]);
    registered = true;
  }
  return echarts;
}

export type LampungChartOption = ComposeOption<
  | LineSeriesOption
  | BarSeriesOption
  | ScatterSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
  | MarkLineComponentOption
  | AriaComponentOption
>;
