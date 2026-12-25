import { AIConfig, TutorMessage } from '../types/domain';

export interface TutorContextPayload {
  subjectName: string;
  chapterTitle: string;
  segmentText?: string;
  kpTitle?: string;
}

export function buildLocalTutorAnswer(
  question: string,
  ctx: TutorContextPayload
): NonNullable<TutorMessage['structured']> {
  const q = `${question} ${ctx.segmentText ?? ''} ${ctx.kpTitle ?? ''}`.toLowerCase();

  if (q.includes('营业外收入') || q.includes('负商誉') || q.includes('权益法') || q.includes('长期股权投资')) {
    return {
      conclusion:
        '权益法下初始投资成本小于应享有被投资单位可辨认净资产公允价值份额的差额，本质上是“捡漏收益”，应调增长期股权投资成本并计入“营业外收入”（影响利润总额，但不影响营业利润）。',
      basis:
        '依据《企业会计准则第 2 号——长期股权投资》第十条：初始投资成本大于公允价值份额的不调账（正商誉含在成本中）；小于份额的，差额计入当期损益（营业外收入），同时调整长期股权投资成本。',
      analogy:
        '好比你花 850 万买下一家估值 3,000 万公司的 30% 股权（公允值 900 万）。账本上不能把值 900 万的东西记成 850 万，于是把资产调高到 900 万，多出来的 50 万就像天上掉下的补贴，记进“营业外收入”。',
      mnemonic: '口诀：大不调、小补差；正商誉留账里，负商誉进营业外（不影响营业利润）。',
    };
  }

  if (q.includes('其他权益工具') || q.includes('fvoci') || q.includes('金融资产') || q.includes('留存收益')) {
    return {
      conclusion:
        '指定为“其他权益工具投资”的非交易性股权投资属于“损益绝缘体”：公允价值变动进其他综合收益，处置时累计其他综合收益和处置差额全部转入“留存收益”，且不计提减值！',
      basis:
        '依据《企业会计准则第 22 号——金融工具确认和计量》：指定为以公允价值计量且其变动计入其他综合收益的权益工具投资，除现金股利计入投资收益外，其余利得和损失均计入其他综合收益，终止确认时转入留存收益，不得转入当期损益。',
      analogy:
        '可以把它理解为放进“股东专属保险箱”里的战略股权：平时涨跌和最后卖出赚亏都直接绕开利润表（防利润操纵），只在分红时尝一口“投资收益”。',
      mnemonic: '口诀：股权指定 OCI，一经指定不可逆；分红进损益，其余全绕道（转留存，不减值）。',
    };
  }

  if (q.includes('时段') || q.includes('时点') || q.includes('履约义务') || q.includes('收入')) {
    return {
      conclusion:
        '判断属于“某一时段内履约”必须满足三个条件之一；尤其是条件（三），必须“不可替代用途”与“整个合同期有权就累计已完工程收款（合格收款权）”同时成立！',
      basis:
        '依据《企业会计准则第 14 号——收入》第十一条：客户边履约边消耗、客户控制再建资产、或不可替代用途+合格收款权（按成本加合理利润补偿），满足其一按履约进度确认收入，否则按控制权转移时点确认。',
      analogy:
        '就像你定制一件印着你名字的西装（不可替代），但如果合同写着“没做完前你随时可以退单且裁缝只能退还定金、拿不到补偿”，裁缝就还不算真正把控制权转给你，只能等交货时确认收入。',
      mnemonic: '口诀：边做边耗、客户控在建、不可替代加收款（缺一就变时点！）。',
    };
  }

  if (q.includes('进项') || q.includes('视同销售') || q.includes('增值税') || q.includes('月饼') || q.includes('福利')) {
    return {
      conclusion:
        '增值税最关键区分货物来源：自产/委托加工货物用于集体福利或个人消费要“视同销售”（进项可抵、算销项）；外购货物用于集体福利/个人消费“不视同销售”，直接做进项税额不得抵扣（已抵要转出）！',
      basis:
        '依据《增值税暂行条例实施细则》第四条及第十条：外购货物仅在用于“投、分、送”（投资、分配、无偿赠送）时视同销售；用于非应税/集体福利/个人消费时不得抵扣进项税额。',
      analogy:
        '外购东西发给自家员工，相当于企业替员工团购消费，增值链条在企业这里就断了，所以国家不让你抵进项；而自产东西相当于经历过生产增值环节，必须视同对外销售交税。',
      mnemonic: '口诀：自产全视同，外购只管投分送；外购集福不视同，进项转出别弄错。',
    };
  }

  if (q.includes('函证') || q.includes('审计') || q.includes('银行存款') || q.includes('控制')) {
    return {
      conclusion:
        '注册会计师必须对银行存款（包括零余额账户和本期注销账户）实施函证，且必须由会计师事务所独立保持对询证函发出与收回全过程的控制！',
      basis:
        '依据《中国注册会计师审计准则第 1312 号——函证》第十二条及第十四条：不得用企业提供的银行对账单替代函证，也不得交由被审计单位人员代寄或陪同获取未受控回函。',
      analogy:
        '函证就像向第三方“暗访求证”。如果让嫌疑人（被审计单位财务）自己把信寄出去再拿回来，中途随时可能被掉包，证据就失去了独立性。',
      mnemonic: '口诀：银行存款必发函（零余额、已注销全算），全过程控制不假手他人。',
    };
  }

  if (q.includes('股东会') || q.includes('表决') || q.includes('2/3') || q.includes('三分之二') || q.includes('公司法')) {
    return {
      conclusion:
        '新《公司法》下，有限责任公司股东会特别决议（修章、增减资、合并分立解散变更形式）须经“代表全部表决权 2/3 以上”股东通过，而股份有限公司看的是“出席会议所持表决权的 2/3 以上”！',
      basis:
        '依据《中华人民共和国公司法》第六十六条、第一百一十六条：有限重人合看全部表决权基数，股份重资合看出席会议股东所持表决权基数。',
      analogy:
        '有限责任公司股东少、像“合伙开店”，大事得让全体老板里占 2/3 话语权的人点头才算数；上市公司股东成千上万不可能全到场，所以按到场开会的股东里 2/3 同意算。',
      mnemonic: '口诀：有限看全体，股份看出席；特别七件事（修章增减资、合分解变形式）三分之二起。',
    };
  }

  if (q.includes('安全边际') || q.includes('本量利') || q.includes('盈亏平衡') || q.includes('敏感')) {
    return {
      conclusion:
        '本量利分析的抓手是“单位边际贡献 = 单价 - 单位变动成本”。记住两个 100% 恒等式：盈亏平衡作业率 + 安全边际率 = 1；销售利润率 = 安全边际率 × 边际贡献率。',
      basis:
        '依据中级/CPA《财务管理》本量利分析核心模型：利润 = 边际贡献 - 固定成本 = 安全边际量 × 单位边际贡献 = 安全边际额 × 边际贡献率。',
      analogy:
        '保本点就是“刚好不赔钱的底线”，超出底线往上卖出的每一件（安全边际），因为固定成本已经被前面卖的货覆盖光了，所以安全边际里赚到的边际贡献直接变成纯利润！',
      mnemonic: '口诀：保本之上全是利，安全边际乘贡献率等于利润率。',
    };
  }

  return {
    conclusion: `围绕「${ctx.subjectName} · ${ctx.chapterTitle}」，建议抓住“确认条件 → 初始/后续计量 → 报表影响口径”三步拆解你的问题「${question}」。`,
    basis: ctx.segmentText
      ? `结合教材原文核心句：“${ctx.segmentText.slice(0, 72)}...” —— 命题人通常在此处的定语（如“全部/出席”“公允/账面”“营业利润/利润总额”）设置反向干扰项。`
      : '建议对照本节准则原文中的定量比例、时间窗口与核算科目归属进行逐项排查。',
    analogy:
      '学习会计与财税法条时，可以想象“站在税务局/审计师/准则制定者的立场上防止企业虚增资产或操纵利润”，绝大多数规定都能迎刃而解。',
    mnemonic: '做题三查：查主体口径（有限/股份、自产/外购）、查会计科目（损益/权益）、查时间节点！',
  };
}

export async function callOptionalBYOKTutor(
  question: string,
  ctx: TutorContextPayload,
  aiConfig: AIConfig
): Promise<{ text: string; usedFallback: boolean; fallbackReason?: string }> {
  const baseUrl = aiConfig.baseUrl.trim().replace(/\/+$/, '');
  const apiKey = aiConfig.apiKey.trim();

  if (!baseUrl || !apiKey) {
    return { text: '', usedFallback: true };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: aiConfig.model.trim() || 'gpt-4o-mini',
        temperature: 0.3,
        messages: [
          {
            role: 'system',
            content:
              '你是中国中级会计与CPA专业阶段金牌名师。请用清晰、准确、通俗且结合最新企业会计准则/税法/公司法的语言解答学生问题，并给出记忆口诀。',
          },
          {
            role: 'user',
            content: `科目：${ctx.subjectName}\n章节：${ctx.chapterTitle}\n教材上下文：${ctx.segmentText ?? '无'}\n学生提问：${question}`,
          },
        ],
      }),
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        text: '',
        usedFallback: true,
        fallbackReason: `自定义 API 返回状态 ${res.status}，已自动切换至内置名师推理引擎作答。`,
      };
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = json.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return {
        text: '',
        usedFallback: true,
        fallbackReason: '自定义 API 未返回有效内容，已自动切换至内置名师推理引擎作答。',
      };
    }

    return { text: reply, usedFallback: false };
  } catch (err) {
    clearTimeout(timeoutId);
    const reason =
      err instanceof Error && err.name === 'AbortError'
        ? '自定义 API 请求超时（>8s），已自动切换至内置名师推理引擎作答。'
        : '自定义 API 连接失败或跨域受限，已自动切换至内置名师推理引擎作答。';
    return { text: '', usedFallback: true, fallbackReason: reason };
  }
}
