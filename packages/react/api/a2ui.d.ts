// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
import { Catalog, ComponentApi } from "@a2ui/web_core";
import { ReactCatalogComponent } from "@a2ui/react";
import { z } from "zod";
import "./_shared/index.js";
import { Severity } from "./_shared/series-geometry.js";
/** 目录的 id：智能体在 createSurface 里写它，文档站把目录 JSON 发布在这个地址。 */
export declare const KATANA_CATALOG_ID = "https://xartlab.github.io/KatanaUI/a2ui/katana/v1.json";
/**
 * 从基础目录并进来的排版与文字件。不并的：Image、Video、AudioPlayer（会加载外部地址）、Icon（要图标字体）、
 * Modal（弹层要有宿主的焦点管理），它们的位置由 Katana 件或以后的 Katana 版接手。
 */
export declare const BASIC_LAYOUT_NAMES: readonly ['Row', 'Column', 'List', 'Card', 'Tabs', 'Divider', 'Text'];
/** 基础目录的函数里不要的：openUrl 会让智能体绕过宿主打开任意链接（安全规则：链接只能走 Action 由宿主决定）。 */
export declare const EXCLUDED_FUNCTIONS: readonly string[];
/** 我们登记的组件，按文档里的顺序。 */
export declare const KATANA_COMPONENTS: readonly ReactCatalogComponent[];
/** 给智能体的用法说明，写进目录文档的 instructions。 */
export declare const KATANA_INSTRUCTIONS: string;
export declare const katanaCatalog: Catalog<ReactCatalogComponent, import("@a2ui/web_core").FunctionImplementation>;
/** 我们登记的组件的 API（名字加 schema），文档站与测试读它。 */
export declare const KATANA_APIS: readonly ComponentApi[];
export declare const KatanaBeeswarmApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodString;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
    data: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      link: z.ZodOptional<z.ZodObject<{
        account: z.ZodOptional<z.ZodString>;
        strategy: z.ZodOptional<z.ZodString>;
        venue: z.ZodOptional<z.ZodString>;
        symbol: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodString>;
        fill: z.ZodOptional<z.ZodString>;
        executionMethod: z.ZodOptional<z.ZodString>;
        sector: z.ZodOptional<z.ZodString>;
        tradeDate: z.ZodOptional<z.ZodString>;
        time: z.ZodOptional<z.ZodNumber>;
      }, "strict", z.ZodTypeAny, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }>>;
      label: z.ZodString;
    } & {
      category: z.ZodString;
      values: z.ZodRecord<z.ZodString, z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      category: string;
      values: Record<string, number>;
    }, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      category: string;
      values: Record<string, number>;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    categories: z.ZodArray<z.ZodObject<{
      key: z.ZodString;
      label: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      key: string;
      label: string;
    }, {
      key: string;
      label: string;
    }>, "many">;
    metric: z.ZodString;
    metricLabel: z.ZodString;
    empty: z.ZodString;
    onBrush: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
  }, "strict", z.ZodTypeAny, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    data: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      category: string;
      values: Record<string, number>;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    categories: {
      key: string;
      label: string;
    }[];
    metric: string;
    metricLabel: string;
    empty: string;
    onBrush?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
  }, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    data: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      category: string;
      values: Record<string, number>;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    categories: {
      key: string;
      label: string;
    }[];
    metric: string;
    metricLabel: string;
    empty: string;
    onBrush?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
  }>;
};
export declare const KatanaBeeswarm: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaBranchGraphApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodString;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
    nodes: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      link: z.ZodOptional<z.ZodObject<{
        account: z.ZodOptional<z.ZodString>;
        strategy: z.ZodOptional<z.ZodString>;
        venue: z.ZodOptional<z.ZodString>;
        symbol: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodString>;
        fill: z.ZodOptional<z.ZodString>;
        executionMethod: z.ZodOptional<z.ZodString>;
        sector: z.ZodOptional<z.ZodString>;
        tradeDate: z.ZodOptional<z.ZodString>;
        time: z.ZodOptional<z.ZodNumber>;
      }, "strict", z.ZodTypeAny, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }>>;
      label: z.ZodString;
    } & {
      parentIds: z.ZodArray<z.ZodString, "many">;
      lane: z.ZodNumber;
      tag: z.ZodOptional<z.ZodString>;
      detail: z.ZodOptional<z.ZodString>;
      value: z.ZodOptional<z.ZodString>;
      time: z.ZodOptional<z.ZodString>;
      description: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      parentIds: string[];
      lane: number;
      tag?: string | undefined;
      detail?: string | undefined;
      value?: string | undefined;
      time?: string | undefined;
      description?: string | undefined;
    }, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      parentIds: string[];
      lane: number;
      tag?: string | undefined;
      detail?: string | undefined;
      value?: string | undefined;
      time?: string | undefined;
      description?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    empty: z.ZodString;
  }, "strict", z.ZodTypeAny, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    nodes: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      parentIds: string[];
      lane: number;
      tag?: string | undefined;
      detail?: string | undefined;
      value?: string | undefined;
      time?: string | undefined;
      description?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    empty: string;
  }, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    nodes: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      parentIds: string[];
      lane: number;
      tag?: string | undefined;
      detail?: string | undefined;
      value?: string | undefined;
      time?: string | undefined;
      description?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    empty: string;
  }>;
};
export declare const KatanaBranchGraph: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaAgentHandoffsApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodString;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
    agents: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      name: z.ZodString;
      glyph: z.ZodOptional<z.ZodEnum<["merge", "orbit", "grid", "pulse"]>>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      name: string;
      glyph?: "grid" | "merge" | "orbit" | "pulse" | undefined;
    }, {
      id: string;
      name: string;
      glyph?: "grid" | "merge" | "orbit" | "pulse" | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    handoffs: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      link: z.ZodOptional<z.ZodObject<{
        account: z.ZodOptional<z.ZodString>;
        strategy: z.ZodOptional<z.ZodString>;
        venue: z.ZodOptional<z.ZodString>;
        symbol: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodString>;
        fill: z.ZodOptional<z.ZodString>;
        executionMethod: z.ZodOptional<z.ZodString>;
        sector: z.ZodOptional<z.ZodString>;
        tradeDate: z.ZodOptional<z.ZodString>;
        time: z.ZodOptional<z.ZodNumber>;
      }, "strict", z.ZodTypeAny, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }>>;
      from: z.ZodString;
      to: z.ZodString;
      note: z.ZodString;
      seconds: z.ZodNumber;
      value: z.ZodNumber;
      unit: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      from: string;
      to: string;
      note: string;
      seconds: number;
      value: number;
      unit?: string | undefined;
    }, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      from: string;
      to: string;
      note: string;
      seconds: number;
      value: number;
      unit?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    labels: z.ZodObject<{
      play: z.ZodString;
      pause: z.ZodString;
      replay: z.ZodString;
      seek: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      play: string;
      pause: string;
      replay: string;
      seek: string;
      empty: string;
    }, {
      play: string;
      pause: string;
      replay: string;
      seek: string;
      empty: string;
    }>;
  }, "strict", z.ZodTypeAny, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    agents: {
      id: string;
      name: string;
      glyph?: "grid" | "merge" | "orbit" | "pulse" | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    handoffs: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      from: string;
      to: string;
      note: string;
      seconds: number;
      value: number;
      unit?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    labels: {
      play: string;
      pause: string;
      replay: string;
      seek: string;
      empty: string;
    };
  }, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    agents: {
      id: string;
      name: string;
      glyph?: "grid" | "merge" | "orbit" | "pulse" | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    handoffs: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      from: string;
      to: string;
      note: string;
      seconds: number;
      value: number;
      unit?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    labels: {
      play: string;
      pause: string;
      replay: string;
      seek: string;
      empty: string;
    };
  }>;
};
export declare const KatanaAgentHandoffs: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaAiInsightCardApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodString;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
    series: z.ZodString;
    points: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      link: z.ZodOptional<z.ZodObject<{
        account: z.ZodOptional<z.ZodString>;
        strategy: z.ZodOptional<z.ZodString>;
        venue: z.ZodOptional<z.ZodString>;
        symbol: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodString>;
        fill: z.ZodOptional<z.ZodString>;
        executionMethod: z.ZodOptional<z.ZodString>;
        sector: z.ZodOptional<z.ZodString>;
        tradeDate: z.ZodOptional<z.ZodString>;
        time: z.ZodOptional<z.ZodNumber>;
      }, "strict", z.ZodTypeAny, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }>>;
      label: z.ZodString;
    } & {
      value: z.ZodNullable<z.ZodNumber>;
      reference: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      value: number | null;
      reference?: number | null | undefined;
    }, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      value: number | null;
      reference?: number | null | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    drivers: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      link: z.ZodOptional<z.ZodObject<{
        account: z.ZodOptional<z.ZodString>;
        strategy: z.ZodOptional<z.ZodString>;
        venue: z.ZodOptional<z.ZodString>;
        symbol: z.ZodOptional<z.ZodString>;
        order: z.ZodOptional<z.ZodString>;
        fill: z.ZodOptional<z.ZodString>;
        executionMethod: z.ZodOptional<z.ZodString>;
        sector: z.ZodOptional<z.ZodString>;
        tradeDate: z.ZodOptional<z.ZodString>;
        time: z.ZodOptional<z.ZodNumber>;
      }, "strict", z.ZodTypeAny, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }, {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      }>>;
      label: z.ZodString;
    } & {
      amount: z.ZodNumber;
      value: z.ZodString;
      point: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      amount: number;
      value: string;
      point?: number | undefined;
    }, {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      amount: number;
      value: string;
      point?: number | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    summary: z.ZodString;
    source: z.ZodString;
    labels: z.ZodObject<{
      explain: z.ZodString;
      stop: z.ZodString;
      retry: z.ZodString;
      error: z.ZodString;
      loading: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      explain: string;
      stop: string;
      retry: string;
      error: string;
      loading: string;
      empty: string;
    }, {
      explain: string;
      stop: string;
      retry: string;
      error: string;
      loading: string;
      empty: string;
    }>;
  }, "strict", z.ZodTypeAny, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    series: string;
    points: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      value: number | null;
      reference?: number | null | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    drivers: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      amount: number;
      value: string;
      point?: number | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    summary: string;
    source: string;
    labels: {
      explain: string;
      stop: string;
      retry: string;
      error: string;
      loading: string;
      empty: string;
    };
  }, {
    label: string;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
    series: string;
    points: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      value: number | null;
      reference?: number | null | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    drivers: {
      id: string;
      link?: {
        account?: string | undefined;
        strategy?: string | undefined;
        venue?: string | undefined;
        symbol?: string | undefined;
        order?: string | undefined;
        fill?: string | undefined;
        executionMethod?: string | undefined;
        sector?: string | undefined;
        tradeDate?: string | undefined;
        time?: number | undefined;
      } | undefined;
      label: string;
      amount: number;
      value: string;
      point?: number | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    summary: string;
    source: string;
    labels: {
      explain: string;
      stop: string;
      retry: string;
      error: string;
      loading: string;
      empty: string;
    };
  }>;
};
export declare const KatanaAiInsightCard: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaAiStatusApi: {
  name: string;
  schema: z.ZodObject<{
    status: z.ZodUnion<[z.ZodEnum<["thinking", "searching", "writing", "done", "error"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    detail: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    elapsed: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    status: "done" | "error" | "searching" | "thinking" | "writing" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    detail?: any;
    elapsed?: any;
    weight?: number | undefined;
  }, {
    status: "done" | "error" | "searching" | "thinking" | "writing" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    detail?: any;
    elapsed?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaAiStatus: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaAlertApi: {
  name: string;
  schema: z.ZodObject<{
    tone: z.ZodOptional<z.ZodDefault<z.ZodEnum<["neutral", "ok", "warn", "danger"]>>>;
    title: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    description: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    tone?: "danger" | "neutral" | "ok" | "warn" | undefined;
    title?: any;
    description?: any;
    weight?: number | undefined;
  }, {
    tone?: "danger" | "neutral" | "ok" | "warn" | undefined;
    title?: any;
    description?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaAlert: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaCheckboxApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaCheckbox: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaToggleGroupApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    options: z.ZodArray<z.ZodObject<{
      label: z.ZodString;
      value: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      label: string;
      value: string;
    }, {
      label: string;
      value: string;
    }>, "many">;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    size: z.ZodOptional<z.ZodDefault<z.ZodEnum<["md", "sm"]>>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    options: {
      label: string;
      value: string;
    }[];
    value?: any;
    size?: "md" | "sm" | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    options: {
      label: string;
      value: string;
    }[];
    value?: any;
    size?: "md" | "sm" | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaToggleGroup: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaMultiSelectApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    options: z.ZodArray<z.ZodObject<{
      label: z.ZodString;
      value: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      label: string;
      value: string;
    }, {
      label: string;
      value: string;
    }>, "many">;
    values: z.ZodUnion<[z.ZodArray<z.ZodString, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    empty: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    separator: z.ZodString;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    options: {
      label: string;
      value: string;
    }[];
    values?: any;
    empty?: any;
    separator: string;
    weight?: number | undefined;
  }, {
    label?: any;
    options: {
      label: string;
      value: string;
    }[];
    values?: any;
    empty?: any;
    separator: string;
    weight?: number | undefined;
  }>;
};
export declare const KatanaMultiSelect: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaChipGroupApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    items: z.ZodArray<z.ZodObject<{
      value: z.ZodString;
      label: z.ZodString;
      count: z.ZodOptional<z.ZodNumber>;
      disabled: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      value: string;
      label: string;
      count?: number | undefined;
      disabled?: boolean | undefined;
    }, {
      value: string;
      label: string;
      count?: number | undefined;
      disabled?: boolean | undefined;
    }>, "many">;
    value: z.ZodUnion<[z.ZodArray<z.ZodString, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    selection: z.ZodOptional<z.ZodDefault<z.ZodEnum<["multiple", "single"]>>>;
    labels: z.ZodOptional<z.ZodObject<{
      clear: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      clear?: string | undefined;
    }, {
      clear?: string | undefined;
    }>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    items: {
      value: string;
      label: string;
      count?: number | undefined;
      disabled?: boolean | undefined;
    }[];
    value?: any;
    selection?: "multiple" | "single" | undefined;
    labels?: {
      clear?: string | undefined;
    } | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    items: {
      value: string;
      label: string;
      count?: number | undefined;
      disabled?: boolean | undefined;
    }[];
    value?: any;
    selection?: "multiple" | "single" | undefined;
    labels?: {
      clear?: string | undefined;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaChipGroup: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaNumberInputApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    min: z.ZodOptional<z.ZodNumber>;
    max: z.ZodOptional<z.ZodNumber>;
    step: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    unit: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    autoValue: z.ZodOptional<z.ZodNumber>;
    autoText: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    size: z.ZodOptional<z.ZodDefault<z.ZodEnum<["default", "sm"]>>>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    min?: number | undefined;
    max?: number | undefined;
    step?: number | undefined;
    unit?: any;
    autoValue?: number | undefined;
    autoText?: any;
    size?: "default" | "sm" | undefined;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    min?: number | undefined;
    max?: number | undefined;
    step?: number | undefined;
    unit?: any;
    autoValue?: number | undefined;
    autoText?: any;
    size?: "default" | "sm" | undefined;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaNumberInput: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaDecimalFieldApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    step: z.ZodString;
    base: z.ZodOptional<z.ZodString>;
    unit: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    placeholder: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    status: z.ZodOptional<z.ZodEnum<["error", "warning"]>>;
    labels: z.ZodOptional<z.ZodObject<{
      decrease: z.ZodString;
      increase: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      decrease: string;
      increase: string;
    }, {
      decrease: string;
      increase: string;
    }>>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    readOnly: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    step: string;
    base?: string | undefined;
    unit?: any;
    placeholder?: any;
    status?: "error" | "warning" | undefined;
    labels?: {
      decrease: string;
      increase: string;
    } | undefined;
    disabled?: any;
    readOnly?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    step: string;
    base?: string | undefined;
    unit?: any;
    placeholder?: any;
    status?: "error" | "warning" | undefined;
    labels?: {
      decrease: string;
      increase: string;
    } | undefined;
    disabled?: any;
    readOnly?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaDecimalField: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaPeriodPickerApi: {
  name: string;
  schema: z.ZodObject<{
    periods: z.ZodObject<{
      fy: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
      }, "strict", z.ZodTypeAny, {
        id: string;
        label: string;
      }, {
        id: string;
        label: string;
      }>, "many">;
      q: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
      }, "strict", z.ZodTypeAny, {
        id: string;
        label: string;
      }, {
        id: string;
        label: string;
      }>, "many">;
      ttm: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
      }, "strict", z.ZodTypeAny, {
        id: string;
        label: string;
      }, {
        id: string;
        label: string;
      }>, "many">;
    }, "strict", z.ZodTypeAny, {
      fy: {
        id: string;
        label: string;
      }[];
      q: {
        id: string;
        label: string;
      }[];
      ttm: {
        id: string;
        label: string;
      }[];
    }, {
      fy: {
        id: string;
        label: string;
      }[];
      q: {
        id: string;
        label: string;
      }[];
      ttm: {
        id: string;
        label: string;
      }[];
    }>;
    frequency: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    start: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    end: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    labels: z.ZodObject<{
      frequency: z.ZodString;
      start: z.ZodString;
      end: z.ZodString;
      empty: z.ZodString;
      fy: z.ZodString;
      q: z.ZodString;
      ttm: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      frequency: string;
      start: string;
      end: string;
      empty: string;
      fy: string;
      q: string;
      ttm: string;
    }, {
      frequency: string;
      start: string;
      end: string;
      empty: string;
      fy: string;
      q: string;
      ttm: string;
    }>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    periods: {
      fy: {
        id: string;
        label: string;
      }[];
      q: {
        id: string;
        label: string;
      }[];
      ttm: {
        id: string;
        label: string;
      }[];
    };
    frequency?: any;
    start?: any;
    end?: any;
    labels: {
      frequency: string;
      start: string;
      end: string;
      empty: string;
      fy: string;
      q: string;
      ttm: string;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    periods: {
      fy: {
        id: string;
        label: string;
      }[];
      q: {
        id: string;
        label: string;
      }[];
      ttm: {
        id: string;
        label: string;
      }[];
    };
    frequency?: any;
    start?: any;
    end?: any;
    labels: {
      frequency: string;
      start: string;
      end: string;
      empty: string;
      fy: string;
      q: string;
      ttm: string;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaPeriodPicker: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaDateRangePickerApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    start: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    end: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    today: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    weekStart: z.ZodOptional<z.ZodDefault<z.ZodEnum<["mon", "sun"]>>>;
    min: z.ZodOptional<z.ZodString>;
    max: z.ZodOptional<z.ZodString>;
    locale: z.ZodOptional<z.ZodDefault<z.ZodEnum<["en-CA", "zh-CN"]>>>;
    labels: z.ZodObject<{
      start: z.ZodString;
      end: z.ZodString;
      pickRange: z.ZodString;
      calendar: z.ZodString;
      previousMonth: z.ZodString;
      nextMonth: z.ZodString;
      presets: z.ZodString;
      today: z.ZodString;
      week: z.ZodString;
      month: z.ZodString;
      ytd: z.ZodString;
      custom: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      start: string;
      end: string;
      pickRange: string;
      calendar: string;
      previousMonth: string;
      nextMonth: string;
      presets: string;
      today: string;
      week: string;
      month: string;
      ytd: string;
      custom: string;
    }, {
      start: string;
      end: string;
      pickRange: string;
      calendar: string;
      previousMonth: string;
      nextMonth: string;
      presets: string;
      today: string;
      week: string;
      month: string;
      ytd: string;
      custom: string;
    }>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    start?: any;
    end?: any;
    today?: any;
    weekStart?: "mon" | "sun" | undefined;
    min?: string | undefined;
    max?: string | undefined;
    locale?: "en-CA" | "zh-CN" | undefined;
    labels: {
      start: string;
      end: string;
      pickRange: string;
      calendar: string;
      previousMonth: string;
      nextMonth: string;
      presets: string;
      today: string;
      week: string;
      month: string;
      ytd: string;
      custom: string;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    start?: any;
    end?: any;
    today?: any;
    weekStart?: "mon" | "sun" | undefined;
    min?: string | undefined;
    max?: string | undefined;
    locale?: "en-CA" | "zh-CN" | undefined;
    labels: {
      start: string;
      end: string;
      pickRange: string;
      calendar: string;
      previousMonth: string;
      nextMonth: string;
      presets: string;
      today: string;
      week: string;
      month: string;
      ytd: string;
      custom: string;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaDateRangePicker: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaDurationPickerApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    hours: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    minutes: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    maxHours: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    maxMinutes: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    labels: z.ZodObject<{
      hours: z.ZodString;
      minutes: z.ZodString;
      edit: z.ZodString;
      save: z.ZodString;
      hoursInput: z.ZodString;
      minutesInput: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      hours: string;
      minutes: string;
      edit: string;
      save: string;
      hoursInput: string;
      minutesInput: string;
    }, {
      hours: string;
      minutes: string;
      edit: string;
      save: string;
      hoursInput: string;
      minutesInput: string;
    }>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    hours?: any;
    minutes?: any;
    maxHours?: number | undefined;
    maxMinutes?: number | undefined;
    labels: {
      hours: string;
      minutes: string;
      edit: string;
      save: string;
      hoursInput: string;
      minutesInput: string;
    };
    disabled?: any;
    weight?: number | undefined;
  }, {
    label?: any;
    hours?: any;
    minutes?: any;
    maxHours?: number | undefined;
    maxMinutes?: number | undefined;
    labels: {
      hours: string;
      minutes: string;
      edit: string;
      save: string;
      hoursInput: string;
      minutesInput: string;
    };
    disabled?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaDurationPicker: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaComboboxApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    options: z.ZodArray<z.ZodObject<{
      label: z.ZodString;
      value: z.ZodString;
      keywords: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    }, "strict", z.ZodTypeAny, {
      label: string;
      value: string;
      keywords?: string[] | undefined;
    }, {
      label: string;
      value: string;
      keywords?: string[] | undefined;
    }>, "many">;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    placeholder: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    searchPlaceholder: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    emptyText: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    options: {
      label: string;
      value: string;
      keywords?: string[] | undefined;
    }[];
    value?: any;
    placeholder?: any;
    searchPlaceholder?: any;
    emptyText?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    options: {
      label: string;
      value: string;
      keywords?: string[] | undefined;
    }[];
    value?: any;
    placeholder?: any;
    searchPlaceholder?: any;
    emptyText?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaCombobox: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaPasswordInputApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>;
    labels: z.ZodObject<{
      toggle: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      toggle: string;
    }, {
      toggle: string;
    }>;
    placeholder: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value: {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    labels: {
      toggle: string;
    };
    placeholder?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value: {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    labels: {
      toggle: string;
    };
    placeholder?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaPasswordInput: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
type KatanaToastRequest = {
  title: string;
  description?: string;
  tone?: Severity;
};
/** 宿主在 A2uiSurface 外面包一层它，toast 就走宿主自己的队列与定时；不包就在原位画。 */
export declare const KatanaToastHostContext: import("react").Context<((toast: KatanaToastRequest) => void) | null>;
export declare const KatanaToastApi: {
  name: string;
  schema: z.ZodObject<{
    title: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    description: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    tone: z.ZodOptional<z.ZodEnum<["neutral", "ok", "warn", "danger"]>>;
    closeLabel: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    onClose: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    title?: any;
    description?: any;
    tone?: "danger" | "neutral" | "ok" | "warn" | undefined;
    closeLabel?: any;
    onClose?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    title?: any;
    description?: any;
    tone?: "danger" | "neutral" | "ok" | "warn" | undefined;
    closeLabel?: any;
    onClose?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaToast: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaCodeBlockApi: {
  name: string;
  schema: z.ZodObject<{
    code: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    language: z.ZodOptional<z.ZodString>;
    filename: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    showLineNumbers: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    highlightLines: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    showCopyButton: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    labels: z.ZodObject<{
      copy: z.ZodString;
      copied: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      copy: string;
      copied: string;
    }, {
      copy: string;
      copied: string;
    }>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    code?: any;
    language?: string | undefined;
    filename?: any;
    showLineNumbers?: boolean | undefined;
    highlightLines?: number[] | undefined;
    showCopyButton?: boolean | undefined;
    labels: {
      copy: string;
      copied: string;
    };
    weight?: number | undefined;
  }, {
    code?: any;
    language?: string | undefined;
    filename?: any;
    showLineNumbers?: boolean | undefined;
    highlightLines?: number[] | undefined;
    showCopyButton?: boolean | undefined;
    labels: {
      copy: string;
      copied: string;
    };
    weight?: number | undefined;
  }>;
};
export declare const KatanaCodeBlock: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaJsonViewerApi: {
  name: string;
  schema: z.ZodObject<{
    value: z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    labels: z.ZodObject<{
      search: z.ZodString;
      matches: z.ZodString;
      noMatches: z.ZodString;
      more: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      search: string;
      matches: string;
      noMatches: string;
      more: string;
    }, {
      search: string;
      matches: string;
      noMatches: string;
      more: string;
    }>;
    defaultExpandDepth: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    maxChildren: z.ZodOptional<z.ZodNumber>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    value?: any;
    label?: any;
    labels: {
      search: string;
      matches: string;
      noMatches: string;
      more: string;
    };
    defaultExpandDepth?: number | undefined;
    maxChildren?: number | undefined;
    weight?: number | undefined;
  }, {
    value?: any;
    label?: any;
    labels: {
      search: string;
      matches: string;
      noMatches: string;
      more: string;
    };
    defaultExpandDepth?: number | undefined;
    maxChildren?: number | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaJsonViewer: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSymbolMarkApi: {
  name: string;
  schema: z.ZodObject<{
    symbol: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    name: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    size: z.ZodOptional<z.ZodDefault<z.ZodUnion<[z.ZodEnum<["sm", "md"]>, z.ZodNumber]>>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    symbol?: any;
    name?: any;
    size?: number | "md" | "sm" | undefined;
    weight?: number | undefined;
  }, {
    symbol?: any;
    name?: any;
    size?: number | "md" | "sm" | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSymbolMark: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaCommandApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      group: z.ZodOptional<z.ZodString>;
      hint: z.ZodOptional<z.ZodString>;
      keywords: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
      disabled: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      group?: string | undefined;
      hint?: string | undefined;
      keywords?: string[] | undefined;
      disabled?: boolean | undefined;
    }, {
      id: string;
      label: string;
      group?: string | undefined;
      hint?: string | undefined;
      keywords?: string[] | undefined;
      disabled?: boolean | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    placeholder: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    emptyText: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    onSelect: z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    items: {
      id: string;
      label: string;
      group?: string | undefined;
      hint?: string | undefined;
      keywords?: string[] | undefined;
      disabled?: boolean | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    placeholder?: any;
    emptyText?: any;
    onSelect: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    };
    weight?: number | undefined;
  }, {
    label?: any;
    items: {
      id: string;
      label: string;
      group?: string | undefined;
      hint?: string | undefined;
      keywords?: string[] | undefined;
      disabled?: boolean | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    placeholder?: any;
    emptyText?: any;
    onSelect: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    };
    weight?: number | undefined;
  }>;
};
export declare const KatanaCommand: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaButtonApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    variant: z.ZodOptional<z.ZodDefault<z.ZodEnum<["default", "primary", "danger", "ghost"]>>>;
    size: z.ZodOptional<z.ZodDefault<z.ZodEnum<["md", "sm"]>>>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    action: z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    variant?: "danger" | "default" | "ghost" | "primary" | undefined;
    size?: "md" | "sm" | undefined;
    disabled?: any;
    action: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    variant?: "danger" | "default" | "ghost" | "primary" | undefined;
    size?: "md" | "sm" | undefined;
    disabled?: any;
    action: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaButton: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaChangeTextApi: {
  name: string;
  schema: z.ZodObject<{
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    digits: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    arrow: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    value?: any;
    digits?: number | undefined;
    arrow?: boolean | undefined;
    weight?: number | undefined;
  }, {
    value?: any;
    digits?: number | undefined;
    arrow?: boolean | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaChangeText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaDateTimeInputApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    enableTime: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    min: z.ZodOptional<z.ZodString>;
    max: z.ZodOptional<z.ZodString>;
    locale: z.ZodOptional<z.ZodDefault<z.ZodEnum<["en-CA", "zh-CN"]>>>;
    labels: z.ZodObject<{
      date: z.ZodString;
      pickDate: z.ZodString;
      calendar: z.ZodString;
      time: z.ZodString;
      previousMonth: z.ZodString;
      nextMonth: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      date: string;
      pickDate: string;
      calendar: string;
      time: string;
      previousMonth: string;
      nextMonth: string;
    }, {
      date: string;
      pickDate: string;
      calendar: string;
      time: string;
      previousMonth: string;
      nextMonth: string;
    }>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    enableTime?: boolean | undefined;
    min?: string | undefined;
    max?: string | undefined;
    locale?: "en-CA" | "zh-CN" | undefined;
    labels: {
      date: string;
      pickDate: string;
      calendar: string;
      time: string;
      previousMonth: string;
      nextMonth: string;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    enableTime?: boolean | undefined;
    min?: string | undefined;
    max?: string | undefined;
    locale?: "en-CA" | "zh-CN" | undefined;
    labels: {
      date: string;
      pickDate: string;
      calendar: string;
      time: string;
      previousMonth: string;
      nextMonth: string;
    };
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaDateTimeInput: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaDecisionQueueApi: {
  name: string;
  schema: z.ZodObject<{
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      action: z.ZodString;
      target: z.ZodString;
      targetTag: z.ZodOptional<z.ZodString>;
      rationale: z.ZodString;
      confidence: z.ZodOptional<z.ZodNumber>;
      basis: z.ZodOptional<z.ZodString>;
      sources: z.ZodOptional<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        href: z.ZodEffects<z.ZodString, string, string>;
      }, "strict", z.ZodTypeAny, {
        label: string;
        href: string;
      }, {
        label: string;
        href: string;
      }>, "many">>;
      createdAt: z.ZodString;
      expiresAt: z.ZodOptional<z.ZodString>;
      status: z.ZodOptional<z.ZodEnum<["pending", "snoozed", "accepted", "rejected", "expired"]>>;
      resolvedBy: z.ZodOptional<z.ZodString>;
      resolvedAt: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      action: string;
      target: string;
      targetTag?: string | undefined;
      rationale: string;
      confidence?: number | undefined;
      basis?: string | undefined;
      sources?: {
        label: string;
        href: string;
      }[] | undefined;
      createdAt: string;
      expiresAt?: string | undefined;
      status?: "accepted" | "expired" | "pending" | "rejected" | "snoozed" | undefined;
      resolvedBy?: string | undefined;
      resolvedAt?: string | undefined;
    }, {
      id: string;
      action: string;
      target: string;
      targetTag?: string | undefined;
      rationale: string;
      confidence?: number | undefined;
      basis?: string | undefined;
      sources?: {
        label: string;
        href: string;
      }[] | undefined;
      createdAt: string;
      expiresAt?: string | undefined;
      status?: "accepted" | "expired" | "pending" | "rejected" | "snoozed" | undefined;
      resolvedBy?: string | undefined;
      resolvedAt?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    now: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    labels: z.ZodObject<{
      queue: z.ZodString;
      filters: z.ZodString;
      filterPending: z.ZodString;
      filterAccepted: z.ZodString;
      filterRejected: z.ZodString;
      filterExpired: z.ZodString;
      accept: z.ZodString;
      reject: z.ZodString;
      snooze: z.ZodString;
      acceptHint: z.ZodString;
      acceptedButton: z.ZodString;
      snoozed: z.ZodString;
      statusPending: z.ZodString;
      statusSnoozed: z.ZodString;
      statusAccepted: z.ZodString;
      statusRejected: z.ZodString;
      statusExpired: z.ZodString;
      confidence: z.ZodString;
      basis: z.ZodString;
      sources: z.ZodString;
      details: z.ZodString;
      createdAgo: z.ZodString;
      expiresIn: z.ZodString;
      expired: z.ZodString;
      resolvedBy: z.ZodString;
      secondsAgo: z.ZodString;
      minutesAgo: z.ZodString;
      hoursAgo: z.ZodString;
      emptyPending: z.ZodString;
      emptyAccepted: z.ZodString;
      emptyRejected: z.ZodString;
      emptyExpired: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      queue: string;
      filters: string;
      filterPending: string;
      filterAccepted: string;
      filterRejected: string;
      filterExpired: string;
      accept: string;
      reject: string;
      snooze: string;
      acceptHint: string;
      acceptedButton: string;
      snoozed: string;
      statusPending: string;
      statusSnoozed: string;
      statusAccepted: string;
      statusRejected: string;
      statusExpired: string;
      confidence: string;
      basis: string;
      sources: string;
      details: string;
      createdAgo: string;
      expiresIn: string;
      expired: string;
      resolvedBy: string;
      secondsAgo: string;
      minutesAgo: string;
      hoursAgo: string;
      emptyPending: string;
      emptyAccepted: string;
      emptyRejected: string;
      emptyExpired: string;
    }, {
      queue: string;
      filters: string;
      filterPending: string;
      filterAccepted: string;
      filterRejected: string;
      filterExpired: string;
      accept: string;
      reject: string;
      snooze: string;
      acceptHint: string;
      acceptedButton: string;
      snoozed: string;
      statusPending: string;
      statusSnoozed: string;
      statusAccepted: string;
      statusRejected: string;
      statusExpired: string;
      confidence: string;
      basis: string;
      sources: string;
      details: string;
      createdAgo: string;
      expiresIn: string;
      expired: string;
      resolvedBy: string;
      secondsAgo: string;
      minutesAgo: string;
      hoursAgo: string;
      emptyPending: string;
      emptyAccepted: string;
      emptyRejected: string;
      emptyExpired: string;
    }>;
    onAccept: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onReject: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onSnooze: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onOpenSource: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    items: {
      id: string;
      action: string;
      target: string;
      targetTag?: string | undefined;
      rationale: string;
      confidence?: number | undefined;
      basis?: string | undefined;
      sources?: {
        label: string;
        href: string;
      }[] | undefined;
      createdAt: string;
      expiresAt?: string | undefined;
      status?: "accepted" | "expired" | "pending" | "rejected" | "snoozed" | undefined;
      resolvedBy?: string | undefined;
      resolvedAt?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    now?: any;
    labels: {
      queue: string;
      filters: string;
      filterPending: string;
      filterAccepted: string;
      filterRejected: string;
      filterExpired: string;
      accept: string;
      reject: string;
      snooze: string;
      acceptHint: string;
      acceptedButton: string;
      snoozed: string;
      statusPending: string;
      statusSnoozed: string;
      statusAccepted: string;
      statusRejected: string;
      statusExpired: string;
      confidence: string;
      basis: string;
      sources: string;
      details: string;
      createdAgo: string;
      expiresIn: string;
      expired: string;
      resolvedBy: string;
      secondsAgo: string;
      minutesAgo: string;
      hoursAgo: string;
      emptyPending: string;
      emptyAccepted: string;
      emptyRejected: string;
      emptyExpired: string;
    };
    onAccept?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onReject?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onSnooze?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onOpenSource?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    items: {
      id: string;
      action: string;
      target: string;
      targetTag?: string | undefined;
      rationale: string;
      confidence?: number | undefined;
      basis?: string | undefined;
      sources?: {
        label: string;
        href: string;
      }[] | undefined;
      createdAt: string;
      expiresAt?: string | undefined;
      status?: "accepted" | "expired" | "pending" | "rejected" | "snoozed" | undefined;
      resolvedBy?: string | undefined;
      resolvedAt?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    now?: any;
    labels: {
      queue: string;
      filters: string;
      filterPending: string;
      filterAccepted: string;
      filterRejected: string;
      filterExpired: string;
      accept: string;
      reject: string;
      snooze: string;
      acceptHint: string;
      acceptedButton: string;
      snoozed: string;
      statusPending: string;
      statusSnoozed: string;
      statusAccepted: string;
      statusRejected: string;
      statusExpired: string;
      confidence: string;
      basis: string;
      sources: string;
      details: string;
      createdAgo: string;
      expiresIn: string;
      expired: string;
      resolvedBy: string;
      secondsAgo: string;
      minutesAgo: string;
      hoursAgo: string;
      emptyPending: string;
      emptyAccepted: string;
      emptyRejected: string;
      emptyExpired: string;
    };
    onAccept?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onReject?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onSnooze?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onOpenSource?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaDecisionQueue: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaHypothesisLedgerApi: {
  name: string;
  schema: z.ZodObject<{
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      claim: z.ZodString;
      layer: z.ZodEnum<["strategy", "credit", "fiscal", "crossborder", "industry", "profit", "allocation", "haven"]>;
      status: z.ZodEnum<["pending", "supported", "refuted", "expired"]>;
      failure: z.ZodString;
      deadline: z.ZodString;
      evidence: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        kind: z.ZodEnum<["scholar", "policy", "data", "filing"]>;
        source: z.ZodString;
        href: z.ZodEffects<z.ZodString, string, string>;
        publishedAt: z.ZodString;
        summary: z.ZodString;
        stance: z.ZodEnum<["support", "oppose"]>;
      }, "strict", z.ZodTypeAny, {
        id: string;
        kind: "data" | "filing" | "policy" | "scholar";
        source: string;
        href: string;
        publishedAt: string;
        summary: string;
        stance: "oppose" | "support";
      }, {
        id: string;
        kind: "data" | "filing" | "policy" | "scholar";
        source: string;
        href: string;
        publishedAt: string;
        summary: string;
        stance: "oppose" | "support";
      }>, "many">;
      assets: z.ZodOptional<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        tag: z.ZodOptional<z.ZodString>;
      }, "strict", z.ZodTypeAny, {
        label: string;
        tag?: string | undefined;
      }, {
        label: string;
        tag?: string | undefined;
      }>, "many">>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      claim: string;
      layer: "allocation" | "credit" | "crossborder" | "fiscal" | "haven" | "industry" | "profit" | "strategy";
      status: "expired" | "pending" | "refuted" | "supported";
      failure: string;
      deadline: string;
      evidence: {
        id: string;
        kind: "data" | "filing" | "policy" | "scholar";
        source: string;
        href: string;
        publishedAt: string;
        summary: string;
        stance: "oppose" | "support";
      }[];
      assets?: {
        label: string;
        tag?: string | undefined;
      }[] | undefined;
    }, {
      id: string;
      claim: string;
      layer: "allocation" | "credit" | "crossborder" | "fiscal" | "haven" | "industry" | "profit" | "strategy";
      status: "expired" | "pending" | "refuted" | "supported";
      failure: string;
      deadline: string;
      evidence: {
        id: string;
        kind: "data" | "filing" | "policy" | "scholar";
        source: string;
        href: string;
        publishedAt: string;
        summary: string;
        stance: "oppose" | "support";
      }[];
      assets?: {
        label: string;
        tag?: string | undefined;
      }[] | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    now: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    labels: z.ZodObject<{
      ledger: z.ZodString;
      views: z.ZodString;
      viewLedger: z.ZodString;
      viewWatch: z.ZodString;
      statusFilter: z.ZodString;
      layerFilter: z.ZodString;
      clearLayers: z.ZodString;
      all: z.ZodString;
      layerStrategy: z.ZodString;
      layerCredit: z.ZodString;
      layerFiscal: z.ZodString;
      layerCrossborder: z.ZodString;
      layerIndustry: z.ZodString;
      layerProfit: z.ZodString;
      layerAllocation: z.ZodString;
      layerHaven: z.ZodString;
      statusPending: z.ZodString;
      statusSupported: z.ZodString;
      statusRefuted: z.ZodString;
      statusExpired: z.ZodString;
      kindScholar: z.ZodString;
      kindPolicy: z.ZodString;
      kindData: z.ZodString;
      kindFiling: z.ZodString;
      stanceSupport: z.ZodString;
      stanceOppose: z.ZodString;
      failure: z.ZodString;
      evidence: z.ZodString;
      assets: z.ZodString;
      noEvidence: z.ZodString;
      tally: z.ZodString;
      dueToday: z.ZodString;
      deadlineIn: z.ZodString;
      overdueBy: z.ZodString;
      empty: z.ZodString;
      watchLayer: z.ZodString;
      watchEvidence: z.ZodString;
      watchConfusion: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      ledger: string;
      views: string;
      viewLedger: string;
      viewWatch: string;
      statusFilter: string;
      layerFilter: string;
      clearLayers: string;
      all: string;
      layerStrategy: string;
      layerCredit: string;
      layerFiscal: string;
      layerCrossborder: string;
      layerIndustry: string;
      layerProfit: string;
      layerAllocation: string;
      layerHaven: string;
      statusPending: string;
      statusSupported: string;
      statusRefuted: string;
      statusExpired: string;
      kindScholar: string;
      kindPolicy: string;
      kindData: string;
      kindFiling: string;
      stanceSupport: string;
      stanceOppose: string;
      failure: string;
      evidence: string;
      assets: string;
      noEvidence: string;
      tally: string;
      dueToday: string;
      deadlineIn: string;
      overdueBy: string;
      empty: string;
      watchLayer: string;
      watchEvidence: string;
      watchConfusion: string;
    }, {
      ledger: string;
      views: string;
      viewLedger: string;
      viewWatch: string;
      statusFilter: string;
      layerFilter: string;
      clearLayers: string;
      all: string;
      layerStrategy: string;
      layerCredit: string;
      layerFiscal: string;
      layerCrossborder: string;
      layerIndustry: string;
      layerProfit: string;
      layerAllocation: string;
      layerHaven: string;
      statusPending: string;
      statusSupported: string;
      statusRefuted: string;
      statusExpired: string;
      kindScholar: string;
      kindPolicy: string;
      kindData: string;
      kindFiling: string;
      stanceSupport: string;
      stanceOppose: string;
      failure: string;
      evidence: string;
      assets: string;
      noEvidence: string;
      tally: string;
      dueToday: string;
      deadlineIn: string;
      overdueBy: string;
      empty: string;
      watchLayer: string;
      watchEvidence: string;
      watchConfusion: string;
    }>;
    onOpenSource: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    items: {
      id: string;
      claim: string;
      layer: "allocation" | "credit" | "crossborder" | "fiscal" | "haven" | "industry" | "profit" | "strategy";
      status: "expired" | "pending" | "refuted" | "supported";
      failure: string;
      deadline: string;
      evidence: {
        id: string;
        kind: "data" | "filing" | "policy" | "scholar";
        source: string;
        href: string;
        publishedAt: string;
        summary: string;
        stance: "oppose" | "support";
      }[];
      assets?: {
        label: string;
        tag?: string | undefined;
      }[] | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    now?: any;
    labels: {
      ledger: string;
      views: string;
      viewLedger: string;
      viewWatch: string;
      statusFilter: string;
      layerFilter: string;
      clearLayers: string;
      all: string;
      layerStrategy: string;
      layerCredit: string;
      layerFiscal: string;
      layerCrossborder: string;
      layerIndustry: string;
      layerProfit: string;
      layerAllocation: string;
      layerHaven: string;
      statusPending: string;
      statusSupported: string;
      statusRefuted: string;
      statusExpired: string;
      kindScholar: string;
      kindPolicy: string;
      kindData: string;
      kindFiling: string;
      stanceSupport: string;
      stanceOppose: string;
      failure: string;
      evidence: string;
      assets: string;
      noEvidence: string;
      tally: string;
      dueToday: string;
      deadlineIn: string;
      overdueBy: string;
      empty: string;
      watchLayer: string;
      watchEvidence: string;
      watchConfusion: string;
    };
    onOpenSource?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    items: {
      id: string;
      claim: string;
      layer: "allocation" | "credit" | "crossborder" | "fiscal" | "haven" | "industry" | "profit" | "strategy";
      status: "expired" | "pending" | "refuted" | "supported";
      failure: string;
      deadline: string;
      evidence: {
        id: string;
        kind: "data" | "filing" | "policy" | "scholar";
        source: string;
        href: string;
        publishedAt: string;
        summary: string;
        stance: "oppose" | "support";
      }[];
      assets?: {
        label: string;
        tag?: string | undefined;
      }[] | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    now?: any;
    labels: {
      ledger: string;
      views: string;
      viewLedger: string;
      viewWatch: string;
      statusFilter: string;
      layerFilter: string;
      clearLayers: string;
      all: string;
      layerStrategy: string;
      layerCredit: string;
      layerFiscal: string;
      layerCrossborder: string;
      layerIndustry: string;
      layerProfit: string;
      layerAllocation: string;
      layerHaven: string;
      statusPending: string;
      statusSupported: string;
      statusRefuted: string;
      statusExpired: string;
      kindScholar: string;
      kindPolicy: string;
      kindData: string;
      kindFiling: string;
      stanceSupport: string;
      stanceOppose: string;
      failure: string;
      evidence: string;
      assets: string;
      noEvidence: string;
      tally: string;
      dueToday: string;
      deadlineIn: string;
      overdueBy: string;
      empty: string;
      watchLayer: string;
      watchEvidence: string;
      watchConfusion: string;
    };
    onOpenSource?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaHypothesisLedger: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaMetricCardApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    unit: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    changes: z.ZodOptional<z.ZodArray<z.ZodObject<{
      label: z.ZodString;
      value: z.ZodNullable<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
      label: string;
      value: number | null;
    }, {
      label: string;
      value: number | null;
    }>, "many">>;
    series: z.ZodOptional<z.ZodUnion<[z.ZodArray<z.ZodNumber, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    labels: z.ZodOptional<z.ZodObject<{
      spark: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      spark: string;
    }, {
      spark: string;
    }>>;
    trendTone: z.ZodOptional<z.ZodDefault<z.ZodEnum<["direction", "neutral", "inverse"]>>>;
    source: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    updatedAt: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    unit?: any;
    changes?: {
      label: string;
      value: number | null;
    }[] | undefined;
    series?: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    labels?: {
      spark: string;
    } | undefined;
    trendTone?: "direction" | "inverse" | "neutral" | undefined;
    source?: any;
    updatedAt?: any;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    unit?: any;
    changes?: {
      label: string;
      value: number | null;
    }[] | undefined;
    series?: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    labels?: {
      spark: string;
    } | undefined;
    trendTone?: "direction" | "inverse" | "neutral" | undefined;
    source?: any;
    updatedAt?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaMetricCard: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaPnlTextApi: {
  name: string;
  schema: z.ZodObject<{
    text: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    arrow: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    tone: z.ZodOptional<z.ZodEnum<["up", "down", "flat"]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    text?: any;
    value?: any;
    arrow?: boolean | undefined;
    tone?: "down" | "flat" | "up" | undefined;
    weight?: number | undefined;
  }, {
    text?: any;
    value?: any;
    arrow?: boolean | undefined;
    tone?: "down" | "flat" | "up" | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaPnlText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSelectApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    options: z.ZodArray<z.ZodObject<{
      label: z.ZodString;
      value: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      label: string;
      value: string;
    }, {
      label: string;
      value: string;
    }>, "many">;
    value: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    placeholder: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    options: {
      label: string;
      value: string;
    }[];
    value?: any;
    placeholder?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    options: {
      label: string;
      value: string;
    }[];
    value?: any;
    placeholder?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSelect: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSliderApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    min: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    max: z.ZodNumber;
    step: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    min?: number | undefined;
    max: number;
    step?: number | undefined;
    value?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    min?: number | undefined;
    max: number;
    step?: number | undefined;
    value?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSlider: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSparklineApi: {
  name: string;
  schema: z.ZodObject<{
    values: z.ZodUnion<[z.ZodArray<z.ZodNumber, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    tone: z.ZodOptional<z.ZodEnum<["up", "down", "flat"]>>;
    variant: z.ZodOptional<z.ZodEnum<["area", "line", "baseline", "bars", "winloss"]>>;
    baseline: z.ZodOptional<z.ZodNumber>;
    showLast: z.ZodOptional<z.ZodBoolean>;
    lastLabel: z.ZodOptional<z.ZodString>;
    showExtremes: z.ZodOptional<z.ZodBoolean>;
    extremeLabels: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    curve: z.ZodOptional<z.ZodEnum<["linear", "monotone"]>>;
    times: z.ZodOptional<z.ZodUnion<[z.ZodArray<z.ZodNumber, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    domain: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    sessions: z.ZodOptional<z.ZodArray<z.ZodArray<z.ZodNumber, "many">, "many">>;
    axisPrice: z.ZodOptional<z.ZodBoolean>;
    lastTag: z.ZodOptional<z.ZodBoolean>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    values: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    tone?: "down" | "flat" | "up" | undefined;
    variant?: "area" | "bars" | "baseline" | "line" | "winloss" | undefined;
    baseline?: number | undefined;
    showLast?: boolean | undefined;
    lastLabel?: string | undefined;
    showExtremes?: boolean | undefined;
    extremeLabels?: string[] | undefined;
    curve?: "linear" | "monotone" | undefined;
    times?: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    domain?: number[] | undefined;
    sessions?: number[][] | undefined;
    axisPrice?: boolean | undefined;
    lastTag?: boolean | undefined;
    weight?: number | undefined;
  }, {
    values: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    tone?: "down" | "flat" | "up" | undefined;
    variant?: "area" | "bars" | "baseline" | "line" | "winloss" | undefined;
    baseline?: number | undefined;
    showLast?: boolean | undefined;
    lastLabel?: string | undefined;
    showExtremes?: boolean | undefined;
    extremeLabels?: string[] | undefined;
    curve?: "linear" | "monotone" | undefined;
    times?: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    domain?: number[] | undefined;
    sessions?: number[][] | undefined;
    axisPrice?: boolean | undefined;
    lastTag?: boolean | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSparkline: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSwitchApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSwitch: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaTextFieldApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    placeholder: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    inputType: z.ZodOptional<z.ZodDefault<z.ZodEnum<["text", "number", "search"]>>>;
    disabled: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    '@checks': z.ZodOptional<z.ZodArray<z.ZodObject<{
      condition: z.ZodUnion<[z.ZodEffects<z.ZodObject<{
        '@path': z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }, {
        path?: string | undefined;
        '@path'?: string | undefined;
      }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>]>;
      message: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      message?: string | undefined;
      condition?: any;
    }, {
      message?: string | undefined;
      condition?: any;
    }>, "many">>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    placeholder?: any;
    inputType?: "number" | "search" | "text" | undefined;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    placeholder?: any;
    inputType?: "number" | "search" | "text" | undefined;
    disabled?: any;
    '@checks'?: {
      message?: string | undefined;
      condition?: any;
    }[] | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaTextField: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaWebSearchApi: {
  name: string;
  schema: z.ZodObject<{
    sources: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      site: z.ZodString;
      title: z.ZodString;
      snippet: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      site: string;
      title: string;
      snippet?: string | undefined;
    }, {
      id: string;
      site: string;
      title: string;
      snippet?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["searching", "done"]>>>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    labels: z.ZodObject<{
      more: z.ZodString;
      less: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      more: string;
      less: string;
    }, {
      more: string;
      less: string;
    }>;
    onOpen: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    sources: {
      id: string;
      site: string;
      title: string;
      snippet?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    status?: "done" | "searching" | undefined;
    label?: any;
    labels: {
      more: string;
      less: string;
    };
    onOpen?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    sources: {
      id: string;
      site: string;
      title: string;
      snippet?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    status?: "done" | "searching" | undefined;
    label?: any;
    labels: {
      more: string;
      less: string;
    };
    onOpen?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaWebSearch: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaBadgeGroupApi: {
  name: string;
  schema: z.ZodObject<{
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      text: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      text: string;
    }, {
      id: string;
      label: string;
      text: string;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    items: {
      id: string;
      label: string;
      text: string;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    weight?: number | undefined;
  }, {
    items: {
      id: string;
      label: string;
      text: string;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    weight?: number | undefined;
  }>;
};
export declare const KatanaBadgeGroup: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaLedApi: {
  name: string;
  schema: z.ZodObject<{
    tone: z.ZodUnion<[z.ZodEnum<["off", "neutral", "accent", "ok", "warn", "danger"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    group: z.ZodOptional<z.ZodEnum<["A", "B", "C", "D"]>>;
    hollow: z.ZodOptional<z.ZodBoolean>;
    bare: z.ZodOptional<z.ZodBoolean>;
    small: z.ZodOptional<z.ZodBoolean>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    tone: "accent" | "danger" | "neutral" | "off" | "ok" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    group?: "A" | "B" | "C" | "D" | undefined;
    hollow?: boolean | undefined;
    bare?: boolean | undefined;
    small?: boolean | undefined;
    weight?: number | undefined;
  }, {
    tone: "accent" | "danger" | "neutral" | "off" | "ok" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    group?: "A" | "B" | "C" | "D" | undefined;
    hollow?: boolean | undefined;
    bare?: boolean | undefined;
    small?: boolean | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaLed: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaLcdApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    tone: z.ZodOptional<z.ZodUnion<[z.ZodEnum<["neutral", "ok", "warn", "danger", "up", "down", "flat", "accent"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    note: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    inline: z.ZodOptional<z.ZodBoolean>;
    fill: z.ZodOptional<z.ZodBoolean>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    tone?: "accent" | "danger" | "down" | "flat" | "neutral" | "ok" | "up" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    note?: any;
    inline?: boolean | undefined;
    fill?: boolean | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    tone?: "accent" | "danger" | "down" | "flat" | "neutral" | "ok" | "up" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    note?: any;
    inline?: boolean | undefined;
    fill?: boolean | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaLcd: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaRollingTextApi: {
  name: string;
  schema: z.ZodObject<{
    text: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    animate: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    text?: any;
    value?: any;
    animate?: boolean | undefined;
    weight?: number | undefined;
  }, {
    text?: any;
    value?: any;
    animate?: boolean | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaRollingText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaStatusIconApi: {
  name: string;
  schema: z.ZodObject<{
    tone: z.ZodUnion<[z.ZodEnum<["ok", "warn", "danger", "neutral", "info", "pending"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    tone: "danger" | "info" | "neutral" | "ok" | "pending" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    weight?: number | undefined;
  }, {
    tone: "danger" | "info" | "neutral" | "ok" | "pending" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaStatusIcon: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaProgressApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    max: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    tone: z.ZodOptional<z.ZodUnion<[z.ZodEnum<["neutral", "ok", "warn", "danger"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    max?: number | undefined;
    tone?: "danger" | "neutral" | "ok" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    max?: number | undefined;
    tone?: "danger" | "neutral" | "ok" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaProgress: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaMeterApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    max: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    valueText: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    tone: z.ZodOptional<z.ZodUnion<[z.ZodEnum<["accent", "ok", "warn", "danger", "off"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    display: z.ZodOptional<z.ZodEnum<["bar", "sync", "gauge"]>>;
    mark: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    markLabel: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    max?: number | undefined;
    valueText?: any;
    tone?: "accent" | "danger" | "off" | "ok" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    display?: "bar" | "gauge" | "sync" | undefined;
    mark?: any;
    markLabel?: any;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    max?: number | undefined;
    valueText?: any;
    tone?: "accent" | "danger" | "off" | "ok" | "warn" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    display?: "bar" | "gauge" | "sync" | undefined;
    mark?: any;
    markLabel?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaMeter: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaRatingTextApi: {
  name: string;
  schema: z.ZodObject<{
    level: z.ZodUnion<[z.ZodEnum<["strong-sell", "sell", "neutral", "buy", "strong-buy"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    text: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    level: "buy" | "neutral" | "sell" | "strong-buy" | "strong-sell" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    text?: any;
    weight?: number | undefined;
  }, {
    level: "buy" | "neutral" | "sell" | "strong-buy" | "strong-sell" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    text?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaRatingText: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaEstimateBadgeApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    title: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    title?: any;
    weight?: number | undefined;
  }, {
    label?: any;
    title?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaEstimateBadge: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaPriceTagApi: {
  name: string;
  schema: z.ZodObject<{
    name: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    last: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    changePct: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    digits: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    label: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    name?: any;
    last?: any;
    changePct?: any;
    digits?: number | undefined;
    label?: any;
    weight?: number | undefined;
  }, {
    name?: any;
    last?: any;
    changePct?: any;
    digits?: number | undefined;
    label?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaPriceTag: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaQuoteCardApi: {
  name: string;
  schema: z.ZodObject<{
    name: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    symbol: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    last: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    change: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    changePct: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    digits: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    spark: z.ZodOptional<z.ZodUnion<[z.ZodArray<z.ZodNumber, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    labels: z.ZodOptional<z.ZodObject<{
      spark: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      spark: string;
    }, {
      spark: string;
    }>>;
    size: z.ZodOptional<z.ZodEnum<["md", "sm"]>>;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    name?: any;
    symbol?: any;
    last?: any;
    change?: any;
    changePct?: any;
    digits?: number | undefined;
    spark?: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    labels?: {
      spark: string;
    } | undefined;
    size?: "md" | "sm" | undefined;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    name?: any;
    symbol?: any;
    last?: any;
    change?: any;
    changePct?: any;
    digits?: number | undefined;
    spark?: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    labels?: {
      spark: string;
    } | undefined;
    size?: "md" | "sm" | undefined;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaQuoteCard: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaGaugeBarApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    unavailable: z.ZodOptional<z.ZodUnion<[z.ZodBoolean, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    share: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    level: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    note: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    unavailable?: any;
    share?: any;
    level?: any;
    note?: any;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    unavailable?: any;
    share?: any;
    level?: any;
    note?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaGaugeBar: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaRatingGaugeApi: {
  name: string;
  schema: z.ZodObject<{
    score: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    zones: z.ZodArray<z.ZodString, "many">;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    extra: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    score?: any;
    zones: string[];
    label?: any;
    extra?: any;
    weight?: number | undefined;
  }, {
    score?: any;
    zones: string[];
    label?: any;
    extra?: any;
    weight?: number | undefined;
  }>;
};
export declare const KatanaRatingGauge: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaRangeBarApi: {
  name: string;
  schema: z.ZodObject<{
    low: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    high: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    title: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    lowLabel: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    highLabel: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    digits: z.ZodOptional<z.ZodNumber>;
    marker: z.ZodOptional<z.ZodEnum<["bar", "triangle"]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    low?: any;
    high?: any;
    value?: any;
    label?: any;
    title?: any;
    lowLabel?: any;
    highLabel?: any;
    digits?: number | undefined;
    marker?: "bar" | "triangle" | undefined;
    weight?: number | undefined;
  }, {
    low?: any;
    high?: any;
    value?: any;
    label?: any;
    title?: any;
    lowLabel?: any;
    highLabel?: any;
    digits?: number | undefined;
    marker?: "bar" | "triangle" | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaRangeBar: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSparkTileApi: {
  name: string;
  schema: z.ZodObject<{
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    unit: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    series: z.ZodUnion<[z.ZodArray<z.ZodNumber, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    labels: z.ZodObject<{
      spark: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      spark: string;
    }, {
      spark: string;
    }>;
    trendTone: z.ZodOptional<z.ZodEnum<["series", "neutral"]>>;
    threshold: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    status: z.ZodOptional<z.ZodUnion<[z.ZodEnum<["normal", "near", "over"]>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    changePct: z.ZodOptional<z.ZodUnion<[z.ZodNumber, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    note: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    label?: any;
    value?: any;
    unit?: any;
    series: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    labels: {
      spark: string;
    };
    trendTone?: "neutral" | "series" | undefined;
    threshold?: any;
    status?: "near" | "normal" | "over" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    changePct?: any;
    note?: any;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    label?: any;
    value?: any;
    unit?: any;
    series: number[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    labels: {
      spark: string;
    };
    trendTone?: "neutral" | "series" | undefined;
    threshold?: any;
    status?: "near" | "normal" | "over" | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    changePct?: any;
    note?: any;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSparkTile: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaKeyStatsApi: {
  name: string;
  schema: z.ZodObject<{
    title: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      value: z.ZodOptional<z.ZodString>;
      unit: z.ZodOptional<z.ZodString>;
      badge: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      value?: string | undefined;
      unit?: string | undefined;
      badge?: string | undefined;
    }, {
      id: string;
      label: string;
      value?: string | undefined;
      unit?: string | undefined;
      badge?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    columns: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    onTitle: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    title?: any;
    items: {
      id: string;
      label: string;
      value?: string | undefined;
      unit?: string | undefined;
      badge?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    columns?: number | undefined;
    onTitle?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    title?: any;
    items: {
      id: string;
      label: string;
      value?: string | undefined;
      unit?: string | undefined;
      badge?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    columns?: number | undefined;
    onTitle?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaKeyStats: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaPerformanceStripApi: {
  name: string;
  schema: z.ZodObject<{
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      change: z.ZodNullable<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      change: number | null;
    }, {
      id: string;
      label: string;
      change: number | null;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    value: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    digits: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    items: {
      id: string;
      label: string;
      change: number | null;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    value?: any;
    digits?: number | undefined;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    items: {
      id: string;
      label: string;
      change: number | null;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    value?: any;
    digits?: number | undefined;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaPerformanceStrip: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaPeerCardsApi: {
  name: string;
  schema: z.ZodObject<{
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      symbol: z.ZodString;
      name: z.ZodString;
      last: z.ZodNumber;
      unit: z.ZodOptional<z.ZodString>;
      changePct: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
      id: string;
      symbol: string;
      name: string;
      last: number;
      unit?: string | undefined;
      changePct: number;
    }, {
      id: string;
      symbol: string;
      name: string;
      last: number;
      unit?: string | undefined;
      changePct: number;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    digits: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    labels: z.ZodObject<{
      list: z.ZodString;
      prev: z.ZodString;
      next: z.ZodString;
      compare: z.ZodString;
      add: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      list: string;
      prev: string;
      next: string;
      compare: string;
      add: string;
    }, {
      list: string;
      prev: string;
      next: string;
      compare: string;
      add: string;
    }>;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onAdd: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onCompare: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    items: {
      id: string;
      symbol: string;
      name: string;
      last: number;
      unit?: string | undefined;
      changePct: number;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    digits?: number | undefined;
    labels: {
      list: string;
      prev: string;
      next: string;
      compare: string;
      add: string;
    };
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onAdd?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onCompare?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    items: {
      id: string;
      symbol: string;
      name: string;
      last: number;
      unit?: string | undefined;
      changePct: number;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    digits?: number | undefined;
    labels: {
      list: string;
      prev: string;
      next: string;
      compare: string;
      add: string;
    };
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onAdd?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onCompare?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaPeerCards: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaStatementTableApi: {
  name: string;
  schema: z.ZodObject<{
    items: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      parent: z.ZodOptional<z.ZodString>;
      kind: z.ZodOptional<z.ZodEnum<["line", "subtotal", "total"]>>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      parent?: string | undefined;
      kind?: "line" | "subtotal" | "total" | undefined;
    }, {
      id: string;
      label: string;
      parent?: string | undefined;
      kind?: "line" | "subtotal" | "total" | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    periods: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
    }, {
      id: string;
      label: string;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    values: z.ZodUnion<[z.ZodRecord<z.ZodString, z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodNumber, z.ZodNull, z.ZodObject<{
      value: z.ZodNullable<z.ZodNumber>;
      revision: z.ZodOptional<z.ZodNumber>;
      note: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      value: number | null;
      revision?: number | undefined;
      note?: string | undefined;
    }, {
      value: number | null;
      revision?: number | undefined;
      note?: string | undefined;
    }>]>>>, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    periodsPerYear: z.ZodOptional<z.ZodNumber>;
    valueFormat: z.ZodOptional<z.ZodObject<{
      style: z.ZodEnum<["number", "percent", "money", "compact"]>;
      digits: z.ZodOptional<z.ZodNumber>;
      unit: z.ZodOptional<z.ZodString>;
      signed: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }>>;
    mode: z.ZodOptional<z.ZodEnum<["value", "yoy", "qoq"]>>;
    labels: z.ZodObject<{
      table: z.ZodString;
      item: z.ZodString;
      modeGroup: z.ZodString;
      value: z.ZodString;
      yoy: z.ZodString;
      qoq: z.ZodString;
      collapse: z.ZodString;
      expand: z.ZodString;
      revised: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      table: string;
      item: string;
      modeGroup: string;
      value: string;
      yoy: string;
      qoq: string;
      collapse: string;
      expand: string;
      revised: string;
      empty: string;
    }, {
      table: string;
      item: string;
      modeGroup: string;
      value: string;
      yoy: string;
      qoq: string;
      collapse: string;
      expand: string;
      revised: string;
      empty: string;
    }>;
    source: z.ZodOptional<z.ZodString>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    items: {
      id: string;
      label: string;
      parent?: string | undefined;
      kind?: "line" | "subtotal" | "total" | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    periods: {
      id: string;
      label: string;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    values: Record<string, Record<string, number | {
      value: number | null;
      revision?: number | undefined;
      note?: string | undefined;
    } | null>> | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    periodsPerYear?: number | undefined;
    valueFormat?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    mode?: "qoq" | "value" | "yoy" | undefined;
    labels: {
      table: string;
      item: string;
      modeGroup: string;
      value: string;
      yoy: string;
      qoq: string;
      collapse: string;
      expand: string;
      revised: string;
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }, {
    items: {
      id: string;
      label: string;
      parent?: string | undefined;
      kind?: "line" | "subtotal" | "total" | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    periods: {
      id: string;
      label: string;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    values: Record<string, Record<string, number | {
      value: number | null;
      revision?: number | undefined;
      note?: string | undefined;
    } | null>> | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    periodsPerYear?: number | undefined;
    valueFormat?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    mode?: "qoq" | "value" | "yoy" | undefined;
    labels: {
      table: string;
      item: string;
      modeGroup: string;
      value: string;
      yoy: string;
      qoq: string;
      collapse: string;
      expand: string;
      revised: string;
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaStatementTable: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaCompsTableApi: {
  name: string;
  schema: z.ZodObject<{
    rows: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      symbol: z.ZodString;
      name: z.ZodOptional<z.ZodString>;
      subject: z.ZodOptional<z.ZodBoolean>;
      values: z.ZodRecord<z.ZodString, z.ZodNullable<z.ZodNumber>>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      symbol: string;
      name?: string | undefined;
      subject?: boolean | undefined;
      values: Record<string, number | null>;
    }, {
      id: string;
      symbol: string;
      name?: string | undefined;
      subject?: boolean | undefined;
      values: Record<string, number | null>;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    metrics: z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      sub: z.ZodOptional<z.ZodString>;
      group: z.ZodOptional<z.ZodString>;
      better: z.ZodOptional<z.ZodEnum<["higher", "lower"]>>;
      format: z.ZodOptional<z.ZodObject<{
        style: z.ZodEnum<["number", "percent", "money", "compact"]>;
        digits: z.ZodOptional<z.ZodNumber>;
        unit: z.ZodOptional<z.ZodString>;
        signed: z.ZodOptional<z.ZodBoolean>;
      }, "strict", z.ZodTypeAny, {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      }, {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      }>>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      sub?: string | undefined;
      group?: string | undefined;
      better?: "higher" | "lower" | undefined;
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }, {
      id: string;
      label: string;
      sub?: string | undefined;
      group?: string | undefined;
      better?: "higher" | "lower" | undefined;
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }>, "many">;
    groups: z.ZodOptional<z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
    }, {
      id: string;
      label: string;
    }>, "many">>;
    labels: z.ZodObject<{
      table: z.ZodString;
      symbol: z.ZodString;
      groups: z.ZodString;
      median: z.ZodString;
      mean: z.ZodString;
      subject: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      table: string;
      symbol: string;
      groups: string;
      median: string;
      mean: string;
      subject: string;
      empty: string;
    }, {
      table: string;
      symbol: string;
      groups: string;
      median: string;
      mean: string;
      subject: string;
      empty: string;
    }>;
    source: z.ZodOptional<z.ZodString>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    rows: {
      id: string;
      symbol: string;
      name?: string | undefined;
      subject?: boolean | undefined;
      values: Record<string, number | null>;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    metrics: {
      id: string;
      label: string;
      sub?: string | undefined;
      group?: string | undefined;
      better?: "higher" | "lower" | undefined;
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }[];
    groups?: {
      id: string;
      label: string;
    }[] | undefined;
    labels: {
      table: string;
      symbol: string;
      groups: string;
      median: string;
      mean: string;
      subject: string;
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }, {
    rows: {
      id: string;
      symbol: string;
      name?: string | undefined;
      subject?: boolean | undefined;
      values: Record<string, number | null>;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    metrics: {
      id: string;
      label: string;
      sub?: string | undefined;
      group?: string | undefined;
      better?: "higher" | "lower" | undefined;
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }[];
    groups?: {
      id: string;
      label: string;
    }[] | undefined;
    labels: {
      table: string;
      symbol: string;
      groups: string;
      median: string;
      mean: string;
      subject: string;
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaCompsTable: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaValuationBandApi: {
  name: string;
  schema: z.ZodObject<{
    prices: z.ZodArray<z.ZodNullable<z.ZodNumber>, "many">;
    multiples: z.ZodArray<z.ZodNullable<z.ZodNumber>, "many">;
    quantiles: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    xLabels: z.ZodArray<z.ZodString, "many">;
    priceFormat: z.ZodOptional<z.ZodObject<{
      style: z.ZodEnum<["number", "percent", "money", "compact"]>;
      digits: z.ZodOptional<z.ZodNumber>;
      unit: z.ZodOptional<z.ZodString>;
      signed: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }>>;
    multipleFormat: z.ZodOptional<z.ZodObject<{
      style: z.ZodEnum<["number", "percent", "money", "compact"]>;
      digits: z.ZodOptional<z.ZodNumber>;
      unit: z.ZodOptional<z.ZodString>;
      signed: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }>>;
    title: z.ZodOptional<z.ZodString>;
    labels: z.ZodObject<{
      chart: z.ZodString;
      actions: z.ZodObject<{
        group: z.ZodString;
        table: z.ZodString;
        exportCsv: z.ZodString;
        fullscreen: z.ZodString;
      }, "strict", z.ZodTypeAny, {
        group: string;
        table: string;
        exportCsv: string;
        fullscreen: string;
      }, {
        group: string;
        table: string;
        exportCsv: string;
        fullscreen: string;
      }>;
      table: z.ZodString;
      x: z.ZodString;
      price: z.ZodString;
      multiple: z.ZodString;
      band: z.ZodString;
      percentile: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      chart: string;
      actions: {
        group: string;
        table: string;
        exportCsv: string;
        fullscreen: string;
      };
      table: string;
      x: string;
      price: string;
      multiple: string;
      band: string;
      percentile: string;
      empty: string;
    }, {
      chart: string;
      actions: {
        group: string;
        table: string;
        exportCsv: string;
        fullscreen: string;
      };
      table: string;
      x: string;
      price: string;
      multiple: string;
      band: string;
      percentile: string;
      empty: string;
    }>;
    source: z.ZodOptional<z.ZodString>;
    onExport: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    onFullscreen: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    prices: (number | null)[];
    multiples: (number | null)[];
    quantiles?: number[] | undefined;
    xLabels: string[];
    priceFormat?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    multipleFormat?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    title?: string | undefined;
    labels: {
      chart: string;
      actions: {
        group: string;
        table: string;
        exportCsv: string;
        fullscreen: string;
      };
      table: string;
      x: string;
      price: string;
      multiple: string;
      band: string;
      percentile: string;
      empty: string;
    };
    source?: string | undefined;
    onExport?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onFullscreen?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    prices: (number | null)[];
    multiples: (number | null)[];
    quantiles?: number[] | undefined;
    xLabels: string[];
    priceFormat?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    multipleFormat?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    title?: string | undefined;
    labels: {
      chart: string;
      actions: {
        group: string;
        table: string;
        exportCsv: string;
        fullscreen: string;
      };
      table: string;
      x: string;
      price: string;
      multiple: string;
      band: string;
      percentile: string;
      empty: string;
    };
    source?: string | undefined;
    onExport?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    onFullscreen?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaValuationBand: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaCompanyProfileApi: {
  name: string;
  schema: z.ZodObject<{
    name: z.ZodString;
    facts: z.ZodOptional<z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      label: z.ZodString;
      value: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      label: string;
      value?: string | undefined;
    }, {
      id: string;
      label: string;
      value?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>>;
    description: z.ZodOptional<z.ZodString>;
    collapsedLines: z.ZodOptional<z.ZodNumber>;
    labels: z.ZodObject<{
      more: z.ZodString;
      less: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      more: string;
      less: string;
      empty: string;
    }, {
      more: string;
      less: string;
      empty: string;
    }>;
    source: z.ZodOptional<z.ZodString>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    name: string;
    facts?: {
      id: string;
      label: string;
      value?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    description?: string | undefined;
    collapsedLines?: number | undefined;
    labels: {
      more: string;
      less: string;
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }, {
    name: string;
    facts?: {
      id: string;
      label: string;
      value?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    } | undefined;
    description?: string | undefined;
    collapsedLines?: number | undefined;
    labels: {
      more: string;
      less: string;
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaCompanyProfile: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaKpiChartApi: {
  name: string;
  schema: z.ZodObject<{
    title: z.ZodString;
    label: z.ZodString;
    value: z.ZodOptional<z.ZodString>;
    delta: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    labels: z.ZodArray<z.ZodString, "many">;
    series: z.ZodArray<z.ZodObject<{
      key: z.ZodString;
      label: z.ZodString;
      values: z.ZodArray<z.ZodNullable<z.ZodNumber>, "many">;
      format: z.ZodOptional<z.ZodObject<{
        style: z.ZodEnum<["number", "percent", "money", "compact"]>;
        digits: z.ZodOptional<z.ZodNumber>;
        unit: z.ZodOptional<z.ZodString>;
        signed: z.ZodOptional<z.ZodBoolean>;
      }, "strict", z.ZodTypeAny, {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      }, {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      }>>;
    }, "strict", z.ZodTypeAny, {
      key: string;
      label: string;
      values: (number | null)[];
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }, {
      key: string;
      label: string;
      values: (number | null)[];
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }>, "many">;
    scale: z.ZodOptional<z.ZodEnum<["shared", "normalized"]>>;
    format: z.ZodOptional<z.ZodObject<{
      style: z.ZodEnum<["number", "percent", "money", "compact"]>;
      digits: z.ZodOptional<z.ZodNumber>;
      unit: z.ZodOptional<z.ZodString>;
      signed: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }, {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    }>>;
    emptyText: z.ZodString;
    footer: z.ZodOptional<z.ZodString>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    title: string;
    label: string;
    value?: string | undefined;
    delta?: number | null | undefined;
    labels: string[];
    series: {
      key: string;
      label: string;
      values: (number | null)[];
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }[];
    scale?: "normalized" | "shared" | undefined;
    format?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    emptyText: string;
    footer?: string | undefined;
    weight?: number | undefined;
  }, {
    title: string;
    label: string;
    value?: string | undefined;
    delta?: number | null | undefined;
    labels: string[];
    series: {
      key: string;
      label: string;
      values: (number | null)[];
      format?: {
        style: "compact" | "money" | "number" | "percent";
        digits?: number | undefined;
        unit?: string | undefined;
        signed?: boolean | undefined;
      } | undefined;
    }[];
    scale?: "normalized" | "shared" | undefined;
    format?: {
      style: "compact" | "money" | "number" | "percent";
      digits?: number | undefined;
      unit?: string | undefined;
      signed?: boolean | undefined;
    } | undefined;
    emptyText: string;
    footer?: string | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaKpiChart: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaSeasonalChartApi: {
  name: string;
  schema: z.ZodObject<{
    years: z.ZodArray<z.ZodObject<{
      year: z.ZodNumber;
      points: z.ZodArray<z.ZodObject<{
        day: z.ZodNumber;
        pct: z.ZodNumber;
      }, "strict", z.ZodTypeAny, {
        day: number;
        pct: number;
      }, {
        day: number;
        pct: number;
      }>, "many">;
    }, "strict", z.ZodTypeAny, {
      year: number;
      points: {
        day: number;
        pct: number;
      }[];
    }, {
      year: number;
      points: {
        day: number;
        pct: number;
      }[];
    }>, "many">;
    highlight: z.ZodOptional<z.ZodNumber>;
    digits: z.ZodOptional<z.ZodNumber>;
    labels: z.ZodObject<{
      chart: z.ZodString;
      legend: z.ZodString;
      months: z.ZodArray<z.ZodString, "many">;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      chart: string;
      legend: string;
      months: string[];
      empty: string;
    }, {
      chart: string;
      legend: string;
      months: string[];
      empty: string;
    }>;
    source: z.ZodOptional<z.ZodString>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    years: {
      year: number;
      points: {
        day: number;
        pct: number;
      }[];
    }[];
    highlight?: number | undefined;
    digits?: number | undefined;
    labels: {
      chart: string;
      legend: string;
      months: string[];
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }, {
    years: {
      year: number;
      points: {
        day: number;
        pct: number;
      }[];
    }[];
    highlight?: number | undefined;
    digits?: number | undefined;
    labels: {
      chart: string;
      legend: string;
      months: string[];
      empty: string;
    };
    source?: string | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaSeasonalChart: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaDocReaderApi: {
  name: string;
  schema: z.ZodObject<{
    title: z.ZodString;
    meta: z.ZodOptional<z.ZodString>;
    blocks: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      kind: z.ZodEnum<["heading", "paragraph"]>;
      text: z.ZodString;
      level: z.ZodOptional<z.ZodNumber>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      kind: "heading" | "paragraph";
      text: string;
      level?: number | undefined;
    }, {
      id: string;
      kind: "heading" | "paragraph";
      text: string;
      level?: number | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    activeId: z.ZodOptional<z.ZodString>;
    hideOutline: z.ZodOptional<z.ZodBoolean>;
    height: z.ZodOptional<z.ZodNumber>;
    labels: z.ZodObject<{
      reader: z.ZodString;
      outline: z.ZodString;
      search: z.ZodString;
      matches: z.ZodString;
      noMatch: z.ZodString;
      previous: z.ZodString;
      next: z.ZodString;
      cite: z.ZodString;
      empty: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      reader: string;
      outline: string;
      search: string;
      matches: string;
      noMatch: string;
      previous: string;
      next: string;
      cite: string;
      empty: string;
    }, {
      reader: string;
      outline: string;
      search: string;
      matches: string;
      noMatch: string;
      previous: string;
      next: string;
      cite: string;
      empty: string;
    }>;
    source: z.ZodOptional<z.ZodString>;
    onCite: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    title: string;
    meta?: string | undefined;
    blocks: {
      id: string;
      kind: "heading" | "paragraph";
      text: string;
      level?: number | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    activeId?: string | undefined;
    hideOutline?: boolean | undefined;
    height?: number | undefined;
    labels: {
      reader: string;
      outline: string;
      search: string;
      matches: string;
      noMatch: string;
      previous: string;
      next: string;
      cite: string;
      empty: string;
    };
    source?: string | undefined;
    onCite?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    title: string;
    meta?: string | undefined;
    blocks: {
      id: string;
      kind: "heading" | "paragraph";
      text: string;
      level?: number | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    activeId?: string | undefined;
    hideOutline?: boolean | undefined;
    height?: number | undefined;
    labels: {
      reader: string;
      outline: string;
      search: string;
      matches: string;
      noMatch: string;
      previous: string;
      next: string;
      cite: string;
      empty: string;
    };
    source?: string | undefined;
    onCite?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaDocReader: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaFlowGaugesApi: {
  name: string;
  schema: z.ZodObject<{
    gauges: z.ZodUnion<[z.ZodArray<z.ZodDiscriminatedUnion<"kind", [z.ZodObject<{
      kind: z.ZodLiteral<"pressure" | "priceChange">;
      id: z.ZodString;
      title: z.ZodString;
      value: z.ZodNullable<z.ZodNumber>;
      valueText: z.ZodString;
      note: z.ZodOptional<z.ZodString>;
      estimated: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      kind: "pressure" | "priceChange";
      id: string;
      title: string;
      value: number | null;
      valueText: string;
      note?: string | undefined;
      estimated?: boolean | undefined;
    }, {
      kind: "pressure" | "priceChange";
      id: string;
      title: string;
      value: number | null;
      valueText: string;
      note?: string | undefined;
      estimated?: boolean | undefined;
    }>, z.ZodObject<{
      kind: z.ZodLiteral<"pressure" | "priceChange">;
      id: z.ZodString;
      title: z.ZodString;
      value: z.ZodNullable<z.ZodNumber>;
      valueText: z.ZodString;
      note: z.ZodOptional<z.ZodString>;
      estimated: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      kind: "pressure" | "priceChange";
      id: string;
      title: string;
      value: number | null;
      valueText: string;
      note?: string | undefined;
      estimated?: boolean | undefined;
    }, {
      kind: "pressure" | "priceChange";
      id: string;
      title: string;
      value: number | null;
      valueText: string;
      note?: string | undefined;
      estimated?: boolean | undefined;
    }>, z.ZodObject<{
      kind: z.ZodLiteral<"dom">;
      id: z.ZodString;
      title: z.ZodString;
      bids: z.ZodArray<z.ZodNumber, "many">;
      asks: z.ZodArray<z.ZodNumber, "many">;
      summary: z.ZodString;
      note: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      kind: "dom";
      id: string;
      title: string;
      bids: number[];
      asks: number[];
      summary: string;
      note?: string | undefined;
    }, {
      kind: "dom";
      id: string;
      title: string;
      bids: number[];
      asks: number[];
      summary: string;
      note?: string | undefined;
    }>, z.ZodObject<{
      kind: z.ZodLiteral<"divergence">;
      id: z.ZodString;
      title: z.ZodString;
      rows: z.ZodArray<z.ZodObject<{
        window: z.ZodString;
        cells: z.ZodNullable<z.ZodArray<z.ZodEnum<["off", "on", "ok", "warn"]>, "many">>;
        summary: z.ZodString;
      }, "strict", z.ZodTypeAny, {
        window: string;
        cells: ("off" | "ok" | "on" | "warn")[] | null;
        summary: string;
      }, {
        window: string;
        cells: ("off" | "ok" | "on" | "warn")[] | null;
        summary: string;
      }>, "many">;
      note: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      kind: "divergence";
      id: string;
      title: string;
      rows: {
        window: string;
        cells: ("off" | "ok" | "on" | "warn")[] | null;
        summary: string;
      }[];
      note?: string | undefined;
    }, {
      kind: "divergence";
      id: string;
      title: string;
      rows: {
        window: string;
        cells: ("off" | "ok" | "on" | "warn")[] | null;
        summary: string;
      }[];
      note?: string | undefined;
    }>]>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    labels: z.ZodObject<{
      na: z.ZodString;
      estimate: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      na: string;
      estimate: string;
    }, {
      na: string;
      estimate: string;
    }>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    gauges: ({
      kind: "pressure" | "priceChange";
      id: string;
      title: string;
      value: number | null;
      valueText: string;
      note?: string | undefined;
      estimated?: boolean | undefined;
    } | {
      kind: "dom";
      id: string;
      title: string;
      bids: number[];
      asks: number[];
      summary: string;
      note?: string | undefined;
    } | {
      kind: "divergence";
      id: string;
      title: string;
      rows: {
        window: string;
        cells: ("off" | "ok" | "on" | "warn")[] | null;
        summary: string;
      }[];
      note?: string | undefined;
    })[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    labels: {
      na: string;
      estimate: string;
    };
    weight?: number | undefined;
  }, {
    gauges: ({
      kind: "pressure" | "priceChange";
      id: string;
      title: string;
      value: number | null;
      valueText: string;
      note?: string | undefined;
      estimated?: boolean | undefined;
    } | {
      kind: "dom";
      id: string;
      title: string;
      bids: number[];
      asks: number[];
      summary: string;
      note?: string | undefined;
    } | {
      kind: "divergence";
      id: string;
      title: string;
      rows: {
        window: string;
        cells: ("off" | "ok" | "on" | "warn")[] | null;
        summary: string;
      }[];
      note?: string | undefined;
    })[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    labels: {
      na: string;
      estimate: string;
    };
    weight?: number | undefined;
  }>;
};
export declare const KatanaFlowGauges: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export declare const KatanaRegimeStripApi: {
  name: string;
  schema: z.ZodObject<{
    states: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      id: z.ZodString;
      name: z.ZodString;
      color: z.ZodNumber;
      detail: z.ZodOptional<z.ZodString>;
    }, "strict", z.ZodTypeAny, {
      id: string;
      name: string;
      color: number;
      detail?: string | undefined;
    }, {
      id: string;
      name: string;
      color: number;
      detail?: string | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    segments: z.ZodUnion<[z.ZodArray<z.ZodObject<{
      from: z.ZodNumber;
      to: z.ZodNumber;
      state: z.ZodString;
      estimated: z.ZodOptional<z.ZodBoolean>;
    }, "strict", z.ZodTypeAny, {
      from: number;
      to: number;
      state: string;
      estimated?: boolean | undefined;
    }, {
      from: number;
      to: number;
      state: string;
      estimated?: boolean | undefined;
    }>, "many">, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>]>;
    label: z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>;
    title: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    current: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    labels: z.ZodObject<{
      current: z.ZodOptional<z.ZodString>;
      estimate: z.ZodString;
    }, "strict", z.ZodTypeAny, {
      current?: string | undefined;
      estimate: string;
    }, {
      current?: string | undefined;
      estimate: string;
    }>;
    activeState: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
      '@path': z.ZodOptional<z.ZodString>;
      path: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }, {
      path?: string | undefined;
      '@path'?: string | undefined;
    }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
      '@call': z.ZodOptional<z.ZodString>;
      call: z.ZodOptional<z.ZodString>;
      catalogId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }, {
      call?: string | undefined;
      '@call'?: string | undefined;
      catalogId?: string | undefined;
    }>, z.ZodAny>>]>>;
    onSelect: z.ZodOptional<z.ZodUnion<[z.ZodObject<{
      event: z.ZodObject<{
        name: z.ZodString;
        userMessage: z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>;
        context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodArray<z.ZodAny, "many">, z.ZodEffects<z.ZodRecord<z.ZodString, z.ZodUnknown>, Record<string, unknown>, Record<string, unknown>>, z.ZodEffects<z.ZodObject<{
          '@path': z.ZodOptional<z.ZodString>;
          path: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }, {
          path?: string | undefined;
          '@path'?: string | undefined;
        }>, z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
          '@call': z.ZodOptional<z.ZodString>;
          call: z.ZodOptional<z.ZodString>;
          catalogId: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }, {
          call?: string | undefined;
          '@call'?: string | undefined;
          catalogId?: string | undefined;
        }>, z.ZodAny>>]>>>;
      }, "strict", z.ZodTypeAny, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }, {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      }>;
    }, "strict", z.ZodTypeAny, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }, {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    }>, z.ZodObject<{
      functionCall: z.ZodIntersection<z.ZodRecord<z.ZodString, z.ZodAny>, z.ZodIntersection<z.ZodEffects<z.ZodObject<{
        '@call': z.ZodOptional<z.ZodString>;
        call: z.ZodOptional<z.ZodString>;
        catalogId: z.ZodOptional<z.ZodString>;
      }, "strip", z.ZodTypeAny, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }, {
        call?: string | undefined;
        '@call'?: string | undefined;
        catalogId?: string | undefined;
      }>, z.ZodAny>>;
    }, "strict", z.ZodTypeAny, {
      functionCall?: any;
    }, {
      functionCall?: any;
    }>]>>;
    weight: z.ZodOptional<z.ZodNumber>;
  }, "strict", z.ZodTypeAny, {
    states: {
      id: string;
      name: string;
      color: number;
      detail?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    segments: {
      from: number;
      to: number;
      state: string;
      estimated?: boolean | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    title?: any;
    current?: any;
    labels: {
      current?: string | undefined;
      estimate: string;
    };
    activeState?: any;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }, {
    states: {
      id: string;
      name: string;
      color: number;
      detail?: string | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    segments: {
      from: number;
      to: number;
      state: string;
      estimated?: boolean | undefined;
    }[] | {
      path?: string | undefined;
      '@path'?: string | undefined;
    };
    label?: any;
    title?: any;
    current?: any;
    labels: {
      current?: string | undefined;
      estimate: string;
    };
    activeState?: any;
    onSelect?: {
      event: {
        name: string;
        context?: Record<string, any> | undefined;
        userMessage?: any;
      };
    } | {
      functionCall?: any;
    } | undefined;
    weight?: number | undefined;
  }>;
};
export declare const KatanaRegimeStrip: import("@a2ui/react").ReactComponentImplementation<z.ZodTypeAny>;
export type { KatanaToastRequest };
