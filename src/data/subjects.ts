import { Subject } from '../types/domain';

export const SUBJECTS: Subject[] = [
  // ==================== 中级会计职称 ====================
  {
    id: 'acc-mid',
    track: 'intermediate',
    name: '中级会计实务',
    shortName: '中级实务',
    accentHex: '#0F766E',
    examMinutes: 165,
    passScore: 60,
    totalScore: 100,
    tagline: '准则落地与账务处理核心，重在长投、收入、所得税与合并报表',
    chapters: [
      {
        id: 'acc-mid-ch1',
        subjectId: 'acc-mid',
        order: 1,
        title: '长期股权投资与合营安排',
        weightPercent: 18,
        difficulty: '攻坚',
        keyPoints: [
          {
            id: 'kp-mid-lti-1',
            title: '权益法下初始投资成本的调整',
            stars: 3,
            estimatedMinutes: 20,
            summary:
              '初始投资成本大于应享有被投资单位可辨认净资产公允价值份额的，不调整初始投资成本；小于该份额的，差额计入“营业外收入”，同时调增长期股权投资成本。',
            examTips: '客观题高频陷阱：注意“含在初始投资成本中的商誉”不单独确认，只有“负商誉”才调账并计入营业外收入。',
            intermediateVsCpa: {
              intermediate: '重点考查单一主体权益法初始计量与损益调整计算，较少涉及跨年度多层嵌套股权变动。',
              cpa: '常与多次交易分步实现非同一控制企业合并、合营方投出非货币性资产及合并报表抵销结合出大题。',
              keyDiff: 'CPA 会追问“顺流/逆流交易在合并报表与个别报表的二次调整”。',
            },
          },
          {
            id: 'kp-mid-lti-2',
            title: '同一控制下企业合并初始计量',
            stars: 3,
            estimatedMinutes: 25,
            summary:
              '合并方以被合并方所有者权益在最终控制方合并财务报表中的账面价值份额作为初始投资成本，差额依次冲减资本公积（资本溢价/股本溢价）、盈余公积、未分配利润。',
            examTips: '审计、评估等中介费用计入“管理费用”，发行权益性证券手续费冲减“资本公积—股本溢价”。',
          },
          {
            id: 'kp-mid-lti-3',
            title: '权益法后续损益调整与内部交易抵销',
            stars: 2,
            estimatedMinutes: 25,
            summary:
              '计算投资收益前，需先以投资日公允价值为基础调整被投资单位净利润（折旧/摊销差异、存货售出差异），再扣除顺流/逆流未实现内部交易损益。',
            examTips: '顺流、逆流交易产生减值损失的（资产公允低于账面），属于资产实质减值，不得抵销。',
          },
        ],
        textbookSections: [
          {
            id: 'tb-mid-lti-s1',
            heading: '第一节 权益法核算的初始投资成本调整',
            subtitle: '《企业会计准则第2号——长期股权投资》核心条款精读',
            segments: [
              {
                id: 'seg-mid-lti-1',
                text: '投资方取得对联营企业或合营企业的投资，采用权益法核算。在确认初始投资成本后，应将其与投资时应享有被投资单位可辨认净资产公允价值份额进行比较。',
              },
              {
                id: 'seg-mid-lti-2',
                text: '长期股权投资的初始投资成本大于投资时应享有被投资单位可辨认净资产公允价值份额的，不调整长期股权投资的初始投资成本。',
                annotation: {
                  kpId: 'kp-mid-lti-1',
                  title: '正商誉不调账原则',
                  stars: 3,
                  questionTypes: ['单选题', '判断题'],
                  examAngles: [
                    '给出支付对价 1,000 万元（含直接相关费用），占 30% 股权且被投资方可辨认净资产公允价值 3,000 万元，问长期股权投资入账价值（1,000 万还是 900 万）。',
                    '考查该差额 100 万元是否单独确认为“商誉”科目（答案：不单独确认）。',
                  ],
                  traps: [
                    '陷阱 1：考生误将差额 100 万元计入“营业外支出”或“商誉”。',
                    '陷阱 2：题干故意给出“可辨认净资产账面价值”迷惑，必须用“公允价值”乘以持股比例！',
                  ],
                  sampleQuestionId: 'q-acc-1',
                },
              },
              {
                id: 'seg-mid-lti-3',
                text: '长期股权投资的初始投资成本小于投资时应享有被投资单位可辨认净资产公允价值份额的，其差额应当计入当期损益（营业外收入），同时调整长期股权投资的成本。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-mid-lti-1',
                  title: '负商誉调增成本并确认营业外收入',
                  stars: 3,
                  questionTypes: ['单选题', '多选题', '计算分析题'],
                  examAngles: [
                    '计算该项投资对当期“利润总额”或“营业利润”的影响（注意：营业外收入影响利润总额，不影响营业利润！）。',
                    '要求编制补差调整分录：借：长期股权投资——投资成本，贷：营业外收入。',
                  ],
                  traps: [
                    '经典陷阱：问“影响当期营业利润的金额”时，营业外收入不计入营业利润，必须填 0（或仅考虑交易费用对投资收益的影响，注意联营企业直接相关费用计入成本而非管理费用）。',
                  ],
                  sampleQuestionId: 'q-acc-2',
                },
              },
              {
                id: 'seg-mid-lti-4',
                text: '提示：非企业合并方式下以支付现金取得的长期股权投资，与取得投资直接相关的手续费等必要支出计入初始投资成本；而企业合并方式下的审计、法律服务等中介费用则计入当期管理费用。',
                annotation: {
                  kpId: 'kp-mid-lti-2',
                  title: '交易费用的会计科目区分',
                  stars: 3,
                  questionTypes: ['多选题', '判断题'],
                  examAngles: [
                    '同时对比“同控/非同控合并”、“权益法联营企业”及“金融资产（交易性 vs 其他权益工具）”的手续费去向。',
                  ],
                  traps: [
                    '高频混考点：交易性金融资产手续费计入“投资收益”借方；企业合并中介费计入“管理费用”；其他长投/债权投资/其他权益工具投资均计入初始成本。',
                  ],
                  sampleQuestionId: 'q-acc-3',
                },
              },
            ],
          },
        ],
      },
      {
        id: 'acc-mid-ch2',
        subjectId: 'acc-mid',
        order: 2,
        title: '收入的确认和计量（五步法）',
        weightPercent: 16,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-mid-rev-1',
            title: '识别合同中的单项履约义务',
            stars: 3,
            estimatedMinutes: 18,
            summary: '商品本身可明确区分，且在合同层面也能够明确区分（非高度关联、非重大定制整合）时，构成单项履约义务。',
            examTips: '质保服务区分“保证类质保”（按或有事项提预计负债）与“服务类质保”（单项履约义务）。',
            intermediateVsCpa: {
              intermediate: '聚焦五步法基础计算、附有退货权销售、售后回购与保证/服务类质保区分。',
              cpa: '深入考查主要责任人 vs 代理人（总额法 vs 净额法）、客户额外购买选择权及知识产权许可。',
              keyDiff: 'CPA 更强调合同条款实质重于形式的职业判断表述。',
            },
          },
          {
            id: 'kp-mid-rev-2',
            title: '某一时段内履行履约义务的三个条件',
            stars: 3,
            estimatedMinutes: 15,
            summary: '满足下列条件之一即属时段履约：(1)客户边履约边消耗；(2)客户能控制企业履约过程中在建的商品；(3)具有不可替代用途且有权就累计至今已完成履约部分收取款项。',
            examTips: '条件(3)必须“不可替代用途”+“合格收款权”同时满足，缺一不可。',
          },
        ],
        textbookSections: [
          {
            id: 'tb-mid-rev-s1',
            heading: '第一节 履约义务的时点与时段判断',
            segments: [
              {
                id: 'seg-mid-rev-1',
                text: '企业应当在履行了合同中的履约义务，即在客户取得相关商品控制权时确认收入。满足下列条件之一的，属于在某一时段内履行履约义务，否则属于在某一时点履行履约义务。',
              },
              {
                id: 'seg-mid-rev-2',
                text: '（一）客户在企业履约的同时即取得并消耗企业履约所带来的经济利益；（二）客户能够控制企业履约过程中在建的商品；（三）企业履约过程中所产出的商品具有不可替代用途，且该企业在整个合同期间内有权就累计至今已完成的履约部分收取款项。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-mid-rev-2',
                  title: '时段履约三大判定条件',
                  stars: 3,
                  questionTypes: ['多选题', '综合题判断理由'],
                  examAngles: [
                    '给出保洁/保安/常规咨询服务（选条件一）、在客户土地上建造厂房（选条件二）、定制化软件开发且违约时有权按成本加合理利润收款（选条件三）。',
                  ],
                  traps: [
                    '陷阱：只有“不可替代用途”，但合同约定“除非最终交付验收，否则客户无权付款/违约仅退还已收预付款”，不满足条件三，仍应按时点确认！',
                  ],
                  sampleQuestionId: 'q-acc-4',
                },
              },
            ],
          },
        ],
      },
      {
        id: 'acc-mid-ch3',
        subjectId: 'acc-mid',
        order: 3,
        title: '所得税会计（资产负债表债务法）',
        weightPercent: 14,
        difficulty: '攻坚',
        keyPoints: [
          {
            id: 'kp-mid-tax-1',
            title: '应纳税与可抵扣暂时性差异判定',
            stars: 3,
            estimatedMinutes: 22,
            summary: '资产账面 > 计税基础 → 应纳税暂时性差异（递延所得税负债）；资产账面 < 计税基础 → 可抵扣暂时性差异（递延所得税资产）。负债则完全相反！',
            examTips: '核心口诀：“资产大负小小资，负债大小小小负”。使用未来转回期间税率计量！',
          },
        ],
        textbookSections: [],
      },
    ],
  },
  {
    id: 'fm-mid',
    track: 'intermediate',
    name: '财务管理',
    shortName: '中级财管',
    accentHex: '#0369A1',
    examMinutes: 135,
    passScore: 60,
    totalScore: 100,
    tagline: '公式推导与财务决策模型，重点突破货币时间价值、项目投资与本量利',
    chapters: [
      {
        id: 'fm-mid-ch1',
        subjectId: 'fm-mid',
        order: 1,
        title: '本量利分析与利润敏感性',
        weightPercent: 15,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-mid-fm-1',
            title: '盈亏平衡点与安全边际率',
            stars: 3,
            estimatedMinutes: 18,
            summary: '盈亏平衡作业率 + 安全边际率 = 1；销售利润率 = 安全边际率 × 边际贡献率。',
            examTips: '注意区分“边际贡献率 = 1 - 变动成本率”，综合题常先求加权平均边际贡献率再算盈亏平衡销售额。',
          },
        ],
        textbookSections: [
          {
            id: 'tb-mid-fm-s1',
            heading: '第一节 单一产品本量利分析核心公式',
            segments: [
              {
                id: 'seg-mid-fm-1',
                text: '利润 = 销售收入 - 变动成本 - 固定成本 = (单价 - 单位变动成本) × 销售量 - 固定成本 = 边际贡献总额 - 固定成本。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-mid-fm-1',
                  title: '本量利基本损益方程式',
                  stars: 3,
                  questionTypes: ['单选题', '计算分析题'],
                  examAngles: [
                    '已知保本销售量与安全边际率，反推目标利润或销售息税前利润率。',
                    '计算单价、单位变动成本、销量、固定成本四因素的敏感系数（利润变动百分比 / 因素变动百分比）。',
                  ],
                  traps: [
                    '计算敏感系数时，销售量的敏感系数等于经营杠杆系数（DOL）= 基期边际贡献 / 基期息税前利润；单价敏感系数一定最大！',
                  ],
                  sampleQuestionId: 'q-fm-1',
                },
              },
            ],
          },
        ],
      },
      {
        id: 'fm-mid-ch2',
        subjectId: 'fm-mid',
        order: 2,
        title: '项目投资决策指标（NPV / IRR）',
        weightPercent: 18,
        difficulty: '攻坚',
        keyPoints: [
          {
            id: 'kp-mid-fm-2',
            title: '净现值（NPV）与内含收益率（IRR）',
            stars: 3,
            estimatedMinutes: 25,
            summary: '独立方案优先看 NPV ≥ 0；寿命期不同的互斥方案应采用年金净流量（ANCF）或共同年限法比较。',
            examTips: '计算营业现金净流量 NCF = 税后营业收入 - 税后付现成本 + 折旧×税率（不要忘记折旧抵税！）。',
          },
        ],
        textbookSections: [],
      },
    ],
  },
  {
    id: 'law-mid',
    track: 'intermediate',
    name: '经济法（中级）',
    shortName: '中级经济法',
    accentHex: '#B45309',
    examMinutes: 120,
    passScore: 60,
    totalScore: 100,
    tagline: '新公司法与合同法条精准记忆，重在程序人数比例、时间期限与民事责任',
    chapters: [
      {
        id: 'law-mid-ch1',
        subjectId: 'law-mid',
        order: 1,
        title: '公司法律制度（新公司法重点）',
        weightPercent: 22,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-mid-law-1',
            title: '有限责任公司五年认缴出资期限与股东会表决权',
            stars: 3,
            estimatedMinutes: 20,
            summary: '全体股东认缴的出资额由股东按照公司章程的规定自公司成立之日起五年内缴足；修改章程、增减资、合并分立解散变更形式须经代表三分之二以上表决权的股东通过。',
            examTips: '注意区分“代表三分之二以上表决权”（股东会特别决议）与“全体股东过半数/其他股东过半数”等不同基数！',
            intermediateVsCpa: {
              intermediate: '偏重公司治理表决比例、法定代表人辞任补选、股东失权及抽逃出资责任。',
              cpa: '除基础治理外，强考察上市公司独立董事、审计委员会替代监事会及证券法交叉案例。',
              keyDiff: '新《公司法》5年认缴实缴期限及董事会催缴失权制度在两考中均属必考新规！',
            },
          },
        ],
        textbookSections: [
          {
            id: 'tb-mid-law-s1',
            heading: '第一节 有限责任公司股东会决议比例',
            segments: [
              {
                id: 'seg-mid-law-1',
                text: '股东会会议作出修改公司章程、增加或者减少注册资本的决议，以及公司合并、分立、解散或者变更公司形式的决议，应当经代表三分之二以上表决权的股东通过。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-mid-law-1',
                  title: '股东会特别决议“七件事”与表决基数',
                  stars: 3,
                  questionTypes: ['单选题', '多选题', '简答题'],
                  examAngles: [
                    '简答题给出某股东会“出席会议股东表决权的 2/3 通过”——错误！有限责任公司特别决议看的是“代表全部表决权的 2/3 以上”，而非“出席会议”。',
                  ],
                  traps: [
                    '极易混淆：有限公司股东会看“全体表决权”（2/3以上）；股份有限公司股东会看“出席会议的股东所持表决权”（普通过半数、特别2/3以上）！',
                  ],
                  sampleQuestionId: 'q-law-1',
                },
              },
            ],
          },
        ],
      },
      {
        id: 'law-mid-ch2',
        subjectId: 'law-mid',
        order: 2,
        title: '合同法律制度（保证、抵押与违约责任）',
        weightPercent: 20,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-mid-law-2',
            title: '保证方式未约定推定为一般保证',
            stars: 3,
            estimatedMinutes: 15,
            summary: '《民法典》规定当事人在保证合同中对保证方式没有约定或者约定不明确的，按照一般保证承担保证责任；一般保证人享有先诉抗辩权。',
            examTips: '注意：以前《担保法》推定连带，现行《民法典》已改为推定“一般保证”，切勿记混！',
          },
        ],
        textbookSections: [],
      },
    ],
  },

  // ==================== CPA 专业阶段 ====================
  {
    id: 'cpa-acc',
    track: 'cpa',
    name: '会计（CPA）',
    shortName: 'CPA 会计',
    accentHex: '#0F766E',
    examMinutes: 180,
    passScore: 60,
    totalScore: 100,
    tagline: 'CPA 考试基石学科，聚焦合并财务报表、金融工具、长投转换与新租赁准则',
    chapters: [
      {
        id: 'cpa-acc-ch1',
        subjectId: 'cpa-acc',
        order: 1,
        title: '金融工具确认、分类与重分类',
        weightPercent: 14,
        difficulty: '攻坚',
        keyPoints: [
          {
            id: 'kp-cpa-fin-1',
            title: '金融资产“三分类”判定标准',
            stars: 3,
            estimatedMinutes: 25,
            summary: '依据管理金融资产的业务模式与合同现金流量特征（SPPI测试），分为 AC（摊余成本）、FVOCI（公允价值变动计入其他综合收益）及 FVTPL（公允价值变动计入当期损益）。',
            examTips: '股权投资无法通过 SPPI 测试（本金+利息特征），原则上只能划入 FVTPL，除非初始直接指定为“其他权益工具投资”（不可撤销且处置不转损益）。',
          },
        ],
        textbookSections: [
          {
            id: 'tb-cpa-fin-s1',
            heading: '第一节 权益工具指定为 FVOCI（其他权益工具投资）的特殊规则',
            segments: [
              {
                id: 'seg-cpa-fin-1',
                text: '在初始确认时，企业可以将非交易性权益工具投资指定为以公允价值计量且其变动计入其他综合收益的金融资产（其他权益工具投资），该指定一经做出，不得撤销。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-cpa-fin-1',
                  title: '“其他权益工具投资”的不可逆性与损益隔离',
                  stars: 3,
                  questionTypes: ['单选题', '多选题', '综合题'],
                  examAngles: [
                    '持有期间公允价值变动计入“其他综合收益”，处置时累计其他综合收益转入“留存收益”，绝对不进投资收益！',
                    '持有期间被投资方宣告发放现金股利，计入“投资收益”（唯一进损益的项目）。',
                    '不计提信用减值损失！',
                  ],
                  traps: [
                    '头号必杀陷阱：对比“其他债权投资（债务工具 FVOCI）”与“其他权益工具投资（权益工具 FVOCI）”：前者需提减值且处置时转“投资收益”，后者不提减值且处置时转“留存收益”！',
                  ],
                  sampleQuestionId: 'q-cpa-acc-1',
                },
              },
            ],
          },
        ],
      },
      {
        id: 'cpa-acc-ch2',
        subjectId: 'cpa-acc',
        order: 2,
        title: '企业合并与合并财务报表',
        weightPercent: 20,
        difficulty: '攻坚',
        keyPoints: [
          {
            id: 'kp-cpa-cons-1',
            title: '购买法下母公司长投与子公司所有者权益抵销',
            stars: 3,
            estimatedMinutes: 30,
            summary: '合并报表工作底稿中，先按购买日公允价值调整子公司账面资产，再按权益法将母公司成本法长投调整为权益法，最后抵销母公司长投与子公司所有者权益并确认商誉与少数股东权益。',
            examTips: '商誉 = 合并成本 - 购买日享有的可辨认净资产公允价值份额（仅归属于母公司）。',
          },
        ],
        textbookSections: [],
      },
    ],
  },
  {
    id: 'cpa-audit',
    track: 'cpa',
    name: '审计',
    shortName: 'CPA 审计',
    accentHex: '#0D9488',
    examMinutes: 150,
    passScore: 60,
    totalScore: 100,
    tagline: '风险导向审计思维，重在认定、函证、存货监盘与审计报告意见类型判断',
    chapters: [
      {
        id: 'cpa-audit-ch1',
        subjectId: 'cpa-audit',
        order: 1,
        title: '函证程序与应收账款审计',
        weightPercent: 16,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-cpa-aud-1',
            title: '应当实施函证的例外情形与消极函证限制',
            stars: 3,
            estimatedMinutes: 20,
            summary: '银行存款（含零余额账户与本期已注销账户）必须函证；应收账款应当函证，除非不重要或函证很可能无效。消极式函证不得单独作为充分适当的审计证据，除非同时满足重大错报风险低、大量小额、预期不存在大量错误等4项严格条件。',
            examTips: '简答题高频套路：“企业已提供银行对账单，因此未发函”——错！对账单内部可靠性不足，银行存款必须发函。',
          },
        ],
        textbookSections: [
          {
            id: 'tb-cpa-aud-s1',
            heading: '第一节 银行存款与应收账款函证控制',
            segments: [
              {
                id: 'seg-cpa-aud-1',
                text: '注册会计师应当对银行存款（包括零余额账户和在本期内注销的账户）、借款及与金融机构往来的其他重要信息实施函证程序，除非有充分证据表明某一银行存款、借款及与金融机构往来的其他重要信息对财务报表不重要且与之相关的重大错报风险很低。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-cpa-aud-1',
                  title: '银行存款函证全覆盖与控制要求',
                  stars: 3,
                  questionTypes: ['简答题（找错并说明理由）', '多选题'],
                  examAngles: [
                    '项目组由被审计单位出纳陪同去银行亲函，或由被审计单位财务部代寄询证函——严重违反“保持对函证全过程的控制”！',
                    '本期已注销的银行账户未列入函证范围——错！本期注销账户也应当函证。',
                  ],
                  traps: [
                    '审计简答题扣分点：不仅要答“不恰当”，必须写出“未保持对询证函发出与收回过程的控制”或“零余额/已注销账户也应实施函证”。',
                  ],
                  sampleQuestionId: 'q-cpa-aud-1',
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'cpa-fm',
    track: 'cpa',
    name: '财务成本管理（CPA）',
    shortName: 'CPA 财管',
    accentHex: '#0284C7',
    examMinutes: 150,
    passScore: 60,
    totalScore: 100,
    tagline: '高计算量实战学科，聚焦加权平均资本成本（WACC）、实体现金流量折现与期权定价',
    chapters: [
      {
        id: 'cpa-fm-ch1',
        subjectId: 'cpa-fm',
        order: 1,
        title: '企业价值评估（实体现金流量折现）',
        weightPercent: 18,
        difficulty: '攻坚',
        keyPoints: [
          {
            id: 'kp-cpa-fm-1',
            title: '实体现金流量与股权现金流量恒等转换',
            stars: 3,
            estimatedMinutes: 25,
            summary: '实体现金流量 = 税后经营净利润 - 净经营资产增加 = 营业现金净流量 - 资本支出；股权现金流量 = 实体现金流量 - 税后利息净支出 + 净负债增加。',
            examTips: '注意匹配原则：实体现金流量用加权平均资本成本（WACC）折现；股权现金流量用股权资本成本（Ks）折现！',
          },
        ],
        textbookSections: [],
      },
    ],
  },
  {
    id: 'cpa-tax',
    track: 'cpa',
    name: '税法',
    shortName: 'CPA 税法',
    accentHex: '#059669',
    examMinutes: 120,
    passScore: 60,
    totalScore: 100,
    tagline: '碎而精的政策实战库，主抓增值税视同销售与进项抵扣、企业所得税纳税调整',
    chapters: [
      {
        id: 'cpa-tax-ch1',
        subjectId: 'cpa-tax',
        order: 1,
        title: '增值税视同销售与不得抵扣进项税额',
        weightPercent: 22,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-cpa-tax-1',
            title: '外购货物“投分送” vs “集福自用”税务处理差异',
            stars: 3,
            estimatedMinutes: 20,
            summary: '外购货物用于“投资、分配、无偿赠送”→ 视同销售（计算销项，进项可抵）；外购货物用于“集体福利、个人消费”→ 不视同销售，属于进项税额不得抵扣（已抵需作进项转出）。自产或委托加工货物则无论对内对外 8 种情形均视同销售！',
            examTips: '黄金区分口诀：“自产全视同，外购只管投分送；外购集福不视同，进项转出别弄错”。',
          },
        ],
        textbookSections: [
          {
            id: 'tb-cpa-tax-s1',
            heading: '第一节 外购与自产货物视同销售辨析',
            segments: [
              {
                id: 'seg-cpa-tax-1',
                text: '将自产、委托加工的货物用于集体福利或者个人消费的，视同销售货物；将购买的货物用于集体福利或者个人消费的，其进项税额不得从销项税额中抵扣（不视同销售）。',
                isFormulaOrRule: true,
                annotation: {
                  kpId: 'kp-cpa-tax-1',
                  title: '外购货物用于职工福利的进项转出规则',
                  stars: 3,
                  questionTypes: ['单选题', '计算问答题'],
                  examAngles: [
                    '某一般纳税人将外购一批月饼（已抵扣进项）发给职工过中秋，问增值税处理（应做进项税额转出，而非按市价计算销项）。',
                    '若将外购月饼无偿赠送给客户，则属于“无偿赠送”，必须按视同销售计算销项税额，进项可以抵扣！',
                  ],
                  traps: [
                    '高频易错：把“外购发职工”误算成视同销售销项，或者把“外购送客户”误算成进项转出！',
                  ],
                  sampleQuestionId: 'q-cpa-tax-1',
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'cpa-law',
    track: 'cpa',
    name: '经济法（CPA）',
    shortName: 'CPA 经济法',
    accentHex: '#D97706',
    examMinutes: 120,
    passScore: 60,
    totalScore: 100,
    tagline: '民商法与证券破产深度案例分析，聚焦物权变动、证券发行上市条件与破产撤销权',
    chapters: [
      {
        id: 'cpa-law-ch1',
        subjectId: 'cpa-law',
        order: 1,
        title: '企业破产法律制度（管理人与撤销权）',
        weightPercent: 18,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-cpa-law-1',
            title: '破产申请受理前 1 年内可撤销行为 vs 6 个月内个别清偿',
            stars: 3,
            estimatedMinutes: 18,
            summary: '受理前 1 年内无偿转让、明显不合理价格交易、对没有财产担保的债务提供财产担保、对未到期的债务提前清偿、放弃债权的，管理人有权请求法院撤销；受理前 6 个月内具备破产原因仍对个别债权人清偿的，可撤销（但使债务人财产受益的除外）。',
            examTips: '注意“1 年内”与“6 个月内”时间窗口绝对不可混淆！',
          },
        ],
        textbookSections: [],
      },
    ],
  },
  {
    id: 'cpa-strategy',
    track: 'cpa',
    name: '公司战略与风险管理',
    shortName: 'CPA 战略',
    accentHex: '#4F46E5',
    examMinutes: 120,
    passScore: 60,
    totalScore: 100,
    tagline: '商业案例分析与模型拆解，重在波特五力、SWOT、一体化战略与风险应对策略',
    chapters: [
      {
        id: 'cpa-strat-ch1',
        subjectId: 'cpa-strat',
        order: 1,
        title: '总体战略与业务单位战略选择',
        weightPercent: 24,
        difficulty: '核心',
        keyPoints: [
          {
            id: 'kp-cpa-strat-1',
            title: '发展战略：纵向一体化 vs 横向一体化 vs 多元化',
            stars: 3,
            estimatedMinutes: 16,
            summary: '前向一体化控制下游销售/分销渠道；后向一体化控制上游原材料供应；相关多元化依托现有技术或市场协同，非相关多元化纯粹分散财务风险。',
            examTips: '主观题答题模板：先写战略小类名称，再精准摘抄题干对应事实原文！',
          },
        ],
        textbookSections: [],
      },
    ],
  },
];

export function getSubjectsByTrack(track: 'intermediate' | 'cpa'): Subject[] {
  return SUBJECTS.filter((s) => s.track === track);
}

export function findSubjectById(id: string): Subject | undefined {
  return SUBJECTS.find((s) => s.id === id);
}
