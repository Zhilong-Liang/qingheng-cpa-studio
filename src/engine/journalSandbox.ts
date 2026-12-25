import { JournalEntryLine } from '../types/domain';

export type SandboxScenarioId =
  | 'equity-method-initial'
  | 'fvoci-equity-lifecycle'
  | 'vat-deemed-sale'
  | 'revenue-returnable-sale';

export interface SandboxParams {
  scenarioId: SandboxScenarioId;
  costOrPrice: number; // 万元
  fairValueOrCostBasis: number; // 万元
  ratioOrRate: number; // % (e.g., 30%持股 or 13%税率 or 10%退货率)
}

export interface StatementImpact {
  statement: '资产负债表' | '利润表' | '所有者权益变动表';
  item: string;
  direction: '↑ 增加' | '↓ 减少' | '— 不变';
  delta: number;
}

export interface SandboxResult {
  title: string;
  summary: string;
  entries: JournalEntryLine[];
  debitTotal: number;
  creditTotal: number;
  isBalanced: boolean;
  impacts: StatementImpact[];
  intermediateVsCpa: {
    intermediate: string;
    cpa: string;
    trapWarning: string;
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function validateSandboxParams(params: SandboxParams): string | null {
  if (!Number.isFinite(params.costOrPrice) || params.costOrPrice <= 0) {
    return '金额/对价必须大于 0（万元）。';
  }
  if (!Number.isFinite(params.fairValueOrCostBasis) || params.fairValueOrCostBasis <= 0) {
    return '基准价值/公允价值必须大于 0（万元）。';
  }
  if (!Number.isFinite(params.ratioOrRate) || params.ratioOrRate < 0 || params.ratioOrRate > 100) {
    return '比例/税率必须在 0% 至 100% 之间。';
  }
  return null;
}

export function computeJournalSandbox(params: SandboxParams): SandboxResult {
  const { scenarioId, costOrPrice, fairValueOrCostBasis, ratioOrRate } = params;

  if (scenarioId === 'equity-method-initial') {
    const shareFairValue = round2((fairValueOrCostBasis * ratioOrRate) / 100);
    const diff = round2(shareFairValue - costOrPrice);

    const entries: JournalEntryLine[] =
      diff > 0
        ? [
            {
              direction: '借',
              account: '长期股权投资——投资成本',
              amount: shareFairValue,
              note: `按公允份额 ${fairValueOrCostBasis} × ${ratioOrRate}% 入账`,
            },
            {
              direction: '贷',
              account: '银行存款',
              amount: round2(costOrPrice),
              note: '实际支付对价',
            },
            {
              direction: '贷',
              account: '营业外收入',
              amount: diff,
              note: '负商誉差额计入当期营业外收入',
            },
          ]
        : [
            {
              direction: '借',
              account: '长期股权投资——投资成本',
              amount: round2(costOrPrice),
              note: `含内含正商誉 ${round2(-diff)} 万元，不调整初始成本`,
            },
            {
              direction: '贷',
              account: '银行存款',
              amount: round2(costOrPrice),
              note: '实际支付对价',
            },
          ];

    const debitTotal = round2(entries.filter((e) => e.direction === '借').reduce((s, e) => s + e.amount, 0));
    const creditTotal = round2(entries.filter((e) => e.direction === '贷').reduce((s, e) => s + e.amount, 0));

    return {
      title: '长期股权投资——权益法初始投资成本调整',
      summary:
        diff > 0
          ? `初始投资成本 ${costOrPrice} 万 < 公允价值份额 ${shareFairValue} 万，触发负商誉调增 ${diff} 万并确认营业外收入。`
          : `初始投资成本 ${costOrPrice} 万 ≥ 公允价值份额 ${shareFairValue} 万，正商誉不调整账面成本。`,
      entries,
      debitTotal,
      creditTotal,
      isBalanced: Math.abs(debitTotal - creditTotal) < 0.001,
      impacts: [
        {
          statement: '资产负债表',
          item: '长期股权投资',
          direction: '↑ 增加',
          delta: diff > 0 ? shareFairValue : round2(costOrPrice),
        },
        {
          statement: '资产负债表',
          item: '货币资金',
          direction: '↓ 减少',
          delta: round2(costOrPrice),
        },
        {
          statement: '利润表',
          item: '营业利润',
          direction: '— 不变',
          delta: 0,
        },
        {
          statement: '利润表',
          item: '利润总额（营业外收入）',
          direction: diff > 0 ? '↑ 增加' : '— 不变',
          delta: diff > 0 ? diff : 0,
        },
      ],
      intermediateVsCpa: {
        intermediate: '中级实务重点考察单个投资时点的初始比较调账及后续净利润调整计算题。',
        cpa: 'CPA 会在第 2 年追问跨界增资（成本法转权益法追溯或公允价值重新计量）以及合表内部抵销。',
        trapWarning: '无论正商誉还是负商誉，均影响“利润总额”口径而不影响“营业利润”！',
      },
    };
  }

  if (scenarioId === 'fvoci-equity-lifecycle') {
    const initialCost = round2(costOrPrice);
    const endingFairValue = round2(fairValueOrCostBasis);
    const gainOrLoss = round2(endingFairValue - initialCost);
    const dividend = round2((initialCost * ratioOrRate) / 100);

    const entries: JournalEntryLine[] = [
      {
        direction: '借',
        account: '其他权益工具投资——成本',
        amount: initialCost,
        note: '初始公允价值+交易费用入账',
      },
      {
        direction: '贷',
        account: '银行存款',
        amount: initialCost,
      },
    ];

    if (gainOrLoss > 0) {
      entries.push(
        {
          direction: '借',
          account: '其他权益工具投资——公允价值变动',
          amount: gainOrLoss,
        },
        {
          direction: '贷',
          account: '其他综合收益',
          amount: gainOrLoss,
          note: '公允变动不进损益',
        }
      );
    } else if (gainOrLoss < 0) {
      const absLoss = round2(-gainOrLoss);
      entries.push(
        {
          direction: '借',
          account: '其他综合收益',
          amount: absLoss,
        },
        {
          direction: '贷',
          account: '其他权益工具投资——公允价值变动',
          amount: absLoss,
        }
      );
    }

    if (dividend > 0) {
      entries.push(
        {
          direction: '借',
          account: '应收股利',
          amount: dividend,
        },
        {
          direction: '贷',
          account: '投资收益',
          amount: dividend,
          note: '唯一进损益的项目',
        }
      );
    }

    const debitTotal = round2(entries.filter((e) => e.direction === '借').reduce((s, e) => s + e.amount, 0));
    const creditTotal = round2(entries.filter((e) => e.direction === '贷').reduce((s, e) => s + e.amount, 0));

    return {
      title: '金融资产——其他权益工具投资（FVOCI）持有期全分录',
      summary: `初始成本 ${initialCost} 万，期末公允 ${endingFairValue} 万（变动 ${gainOrLoss >= 0 ? '+' : ''}${gainOrLoss} 万计入其他综合收益），现金股利 ${dividend} 万计入投资收益。`,
      entries,
      debitTotal,
      creditTotal,
      isBalanced: Math.abs(debitTotal - creditTotal) < 0.001,
      impacts: [
        {
          statement: '资产负债表',
          item: '其他权益工具投资',
          direction: '↑ 增加',
          delta: endingFairValue,
        },
        {
          statement: '所有者权益变动表',
          item: '其他综合收益',
          direction: gainOrLoss >= 0 ? '↑ 增加' : '↓ 减少',
          delta: Math.abs(gainOrLoss),
        },
        {
          statement: '利润表',
          item: '投资收益（仅现金股利）',
          direction: dividend > 0 ? '↑ 增加' : '— 不变',
          delta: dividend,
        },
      ],
      intermediateVsCpa: {
        intermediate: '中级侧重识别“不可撤销指定”以及处置时转留存收益分录。',
        cpa: 'CPA 常将其与递延所得税（公允变动形成暂时性差异对应其他综合收益，而非所得税费用）联合出综合题。',
        trapWarning: '绝对不能对“其他权益工具投资”计提信用减值损失！',
      },
    };
  }

  if (scenarioId === 'vat-deemed-sale') {
    const marketPrice = round2(costOrPrice);
    const costAmount = round2(fairValueOrCostBasis);
    const taxRate = ratioOrRate / 100;
    const vatOutput = round2(marketPrice * taxRate);

    const entries: JournalEntryLine[] = [
      {
        direction: '借',
        account: '应付职工薪酬——非货币性福利',
        amount: round2(marketPrice + vatOutput),
        note: '自产货物发职工按含税公允价值计量',
      },
      {
        direction: '贷',
        account: '主营业务收入',
        amount: marketPrice,
        note: '会计确认收入，税法视同销售',
      },
      {
        direction: '贷',
        account: '应交税费——应交增值税（销项税额）',
        amount: vatOutput,
      },
      {
        direction: '借',
        account: '主营业务成本',
        amount: costAmount,
        note: '同步结转存货账面成本',
      },
      {
        direction: '贷',
        account: '库存商品',
        amount: costAmount,
      },
    ];

    const debitTotal = round2(entries.filter((e) => e.direction === '借').reduce((s, e) => s + e.amount, 0));
    const creditTotal = round2(entries.filter((e) => e.direction === '贷').reduce((s, e) => s + e.amount, 0));

    return {
      title: '自产产品发放职工非货币性福利（会税协同）',
      summary: `自产货物市场价 ${marketPrice} 万、成本 ${costAmount} 万、税率 ${ratioOrRate}%，确认收入与销项税 ${vatOutput} 万并结转成本。`,
      entries,
      debitTotal,
      creditTotal,
      isBalanced: Math.abs(debitTotal - creditTotal) < 0.001,
      impacts: [
        {
          statement: '利润表',
          item: '营业收入与营业毛利',
          direction: marketPrice >= costAmount ? '↑ 增加' : '↓ 减少',
          delta: round2(Math.abs(marketPrice - costAmount)),
        },
        {
          statement: '资产负债表',
          item: '应交税费（销项税）',
          direction: '↑ 增加',
          delta: vatOutput,
        },
      ],
      intermediateVsCpa: {
        intermediate: '中级实务重点在于职工薪酬章“自产 vs 外购”会计确认收入还是成本转出。',
        cpa: 'CPA 税法 + 会计双视角：若改为“外购货物发职工”，会计不确认收入、税务不做视同销售，改做“进项税额转出”！',
        trapWarning: '千万别把自产产品发职工漏掉“结转主营业务成本”这一步！',
      },
    };
  }

  // revenue-returnable-sale
  const totalSales = round2(costOrPrice);
  const totalCost = round2(fairValueOrCostBasis);
  const returnRate = ratioOrRate / 100;
  const recognizedRev = round2(totalSales * (1 - returnRate));
  const refundLiability = round2(totalSales * returnRate);
  const recognizedCost = round2(totalCost * (1 - returnRate));
  const returnAsset = round2(totalCost * returnRate);

  const entries: JournalEntryLine[] = [
    {
      direction: '借',
      account: '银行存款',
      amount: totalSales,
      note: '按总售价全额收款',
    },
    {
      direction: '贷',
      account: '主营业务收入',
      amount: recognizedRev,
      note: `扣除预计退货率 ${ratioOrRate}% 后确认收入`,
    },
    {
      direction: '贷',
      account: '预计负债——应付退货款',
      amount: refundLiability,
    },
    {
      direction: '借',
      account: '主营业务成本',
      amount: recognizedCost,
    },
    {
      direction: '借',
      account: '应收退货成本',
      amount: returnAsset,
      note: '预计退回商品的资产权利',
    },
    {
      direction: '贷',
      account: '库存商品',
      amount: totalCost,
    },
  ];

  const debitTotal = round2(entries.filter((e) => e.direction === '借').reduce((s, e) => s + e.amount, 0));
  const creditTotal = round2(entries.filter((e) => e.direction === '贷').reduce((s, e) => s + e.amount, 0));

  return {
    title: '收入五步法——附有销售退回条款的销售业务',
    summary: `总售价 ${totalSales} 万、总成本 ${totalCost} 万、预计退货率 ${ratioOrRate}%：确认收入 ${recognizedRev} 万、预计负债 ${refundLiability} 万，并确认应收退货成本 ${returnAsset} 万。`,
    entries,
    debitTotal,
    creditTotal,
    isBalanced: Math.abs(debitTotal - creditTotal) < 0.001,
    impacts: [
      {
        statement: '利润表',
        item: '主营业务收入',
        direction: '↑ 增加',
        delta: recognizedRev,
      },
      {
        statement: '资产负债表',
        item: '预计负债（应付退货款）',
        direction: '↑ 增加',
        delta: refundLiability,
      },
      {
        statement: '资产负债表',
        item: '应收退货成本',
        direction: '↑ 增加',
        delta: returnAsset,
      },
    ],
    intermediateVsCpa: {
      intermediate: '中级考法直接给出预计退货率，考查发货时及期末退货率重新估计的调整分录。',
      cpa: 'CPA 会结合“所得税暂时性差异”（税法不认预计负债和应收退货成本，需按净额确认可抵扣暂时性差异）联合命题！',
      trapWarning: '科目名称切勿写成“预计退货资产”，准则标准科目为“应收退货成本”！',
    },
  };
}
