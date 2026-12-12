// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { ReactNode } from "react";
import { Severity } from "./series-geometry.js";
/** 一天里的一件事：财报、宏观数据、除权、期权到期、半日市这类；tone 是点的颜色语气（默认 neutral）。 */
export type CalendarDayEvent = {
  /** 读出来的话，例如「AAPL 财报」「美国 CPI」。 */
  label: string;
  /** 点的语气：neutral 灰、ok 绿、warn 黄、danger 红。 */
  tone?: Severity;
  /** 稳定的键；不给就用 label。 */
  id?: string;
};
/** 事件的来源：按日期索引的表（YYYY-MM-DD → 当天的事），或一个按日期查的函数（事件很多、按需算的时候）。 */
export type CalendarEventSource = Readonly<Record<string, readonly CalendarDayEvent[]>> | ((day: string) => readonly CalendarDayEvent[] | undefined);
/** 日历底部的一条洞察：图标加一句话，例如「已避开 11-27 美股半日市」。 */
export type CalendarInsight = {
  /** 那一句话。 */
  text: string;
  /** 字前的图标；不给用星花。 */
  icon?: ReactNode;
  /** 语气（neutral 默认）：只改图标颜色。 */
  tone?: Severity;
};
/** 四个日历共有的两个可选 prop。 */
export type CalendarEventProps = {
  /** Events by day (a YYYY-MM-DD table or a lookup function): days with events get dots, hover or focus reads them out. */
  events?: CalendarEventSource;
  /** One line under the calendar: an icon and a sentence, for example "Avoided the 11-27 half day". */
  insight?: CalendarInsight;
};
