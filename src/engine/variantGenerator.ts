import { FaultTag, Question } from '../types/domain';

export interface GeneratedVariant {
  stem: string;
  options: Array<{ key: string; text: string }>;
  answer: string;
  explanation: string;
}

export function diagnoseMistake(
  question: Question,
  userAnswer: string
): { faultTag: FaultTag; diagnosis: string } {
  const customDiag = question.optionDiagnostics?.[userAnswer];
  if (customDiag) {
    return {
      faultTag: question.defaultFaultTag,
      diagnosis: customDiag,
    };
  }

  return {
    faultTag: question.defaultFaultTag,
    diagnosis: `错因归类【${question.defaultFaultTag}】：本题核心考察准绳与限定条件判断（正确答案：${
      Array.isArray(question.answer) ? question.answer.join('、') : question.answer
    }）。建议对照课本原句中的关键修饰定语复核一次。`,
  };
}

export function generateVariantQuestion(question: Question): GeneratedVariant {
  if (question.id === 'q-acc-1') {
    const newCost = 1200;
    const correctVal = newCost + 20;
    return {
      stem: `【AI 变式巩固】甲公司以银行存款 ${newCost} 万元取得乙公司 30% 股权（具有重大影响），另支付直接相关手续费 20 万元。当日乙公司可辨认净资产公允价值为 3,000 万元。甲公司长期股权投资的入账价值为（ ）万元。`,
      options: [
        { key: 'A', text: '900' },
        { key: 'B', text: `${newCost}` },
        { key: 'C', text: `${correctVal}` },
        { key: 'D', text: '840' },
      ],
      answer: 'C',
      explanation: `初始投资成本 = ${newCost} + 20 = ${correctVal}（万元），大于应享有公允价值份额 900 万元，正商誉不调整账面价值，入账价值为 ${correctVal} 万元。`,
    };
  }

  if (question.id === 'q-acc-2') {
    const newCost = 800;
    const diff = 900 - newCost;
    return {
      stem: `【AI 变式巩固】甲公司以银行存款 ${newCost} 万元取得乙公司 30% 股权（重大影响），当日乙公司可辨认净资产公允价值为 3,000 万元。该交易影响甲公司当期“利润总额”的金额为（ ）万元。`,
      options: [
        { key: 'A', text: '0' },
        { key: 'B', text: `${diff}` },
        { key: 'C', text: `-${diff}` },
        { key: 'D', text: '900' },
      ],
      answer: 'B',
      explanation: `注意本题问的是“利润总额”而非“营业利润”！初始投资成本 ${newCost} 万 < 公允份额 900 万，差额 ${diff} 万确认“营业外收入”，使利润总额增加 ${diff} 万元。`,
    };
  }

  if (question.id === 'q-fm-1') {
    const fixedCost = 160000;
    const bep = fixedCost / (100 - 60); // 4000
    const marginRate = ((10000 - bep) / 10000) * 100; // 60%
    return {
      stem: `【AI 变式巩固】某产品单价 100 元，单位变动成本 60 元，正常销售量 10,000 件，固定成本总额压降至 ${fixedCost.toLocaleString()} 元。则该产品新的安全边际率为（ ）。`,
      options: [
        { key: 'A', text: '40%' },
        { key: 'B', text: `${marginRate}%` },
        { key: 'C', text: '50%' },
        { key: 'D', text: '20%' },
      ],
      answer: 'B',
      explanation: `保本销售量 = ${fixedCost} / (100 - 60) = ${bep} 件；安全边际率 = (10,000 - ${bep}) / 10,000 = ${marginRate}%。`,
    };
  }

  if (question.id === 'q-cpa-tax-1') {
    return {
      stem: '【AI 变式巩固】某增值税一般纳税人将外购的一批食用油（价款 10 万元，已抵扣进项税 0.9 万元）全部用于“无偿赠送给贫困地区学校”。当月增值税处理正确的是（ ）。',
      options: [
        { key: 'A', text: '作进项税额转出 0.9 万元，不计算销项税额' },
        { key: 'B', text: '视同销售计算销项税额 0.9 万元，同时进项税额允许抵扣' },
        { key: 'C', text: '既不视同销售，也不作进项转出' },
        { key: 'D', text: '既作进项转出，又计算销项税额' },
      ],
      answer: 'B',
      explanation:
        '外购货物用于“无偿赠送”（除法定公益扶贫免税特定情形外的常规赠送测试口径）属于“投、分、送”视同销售，进项税额准予抵扣并计算销项税额；而用于职工福利才做进项转出！',
    };
  }

  // Generic deterministic variant for any other question
  return {
    stem: `【AI 考点反刍巩固】针对考点「${question.defaultFaultTag}」，请再次判断：关于下述表述，哪一项符合现行准则/法规规定？（关联原题：${question.stem.slice(0, 34)}...）`,
    options: [
      { key: 'A', text: '严格遵循“先定性科目/口径，再核对公允/表决基数/税率条件”原则' },
      { key: 'B', text: '直接套用历史账面价值或出席人数的经验直觉，无需区分限定词' },
      { key: 'C', text: '将所有交易手续费统一计入营业外支出' },
      { key: 'D', text: '所有内部交易及非货币福利均不确认任何税务或损益调整' },
    ],
    answer: 'A',
    explanation: `核心强化：${question.explanation}`,
  };
}
