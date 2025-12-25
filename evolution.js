/**
 * Mirror Desire - 偏好动态演化系统
 * Preference Dynamic Evolution Engine
 * 
 * 核心理念：
 * - base 决定"想要什么"
 * - tension 决定"什么时候给"
 * - meta 决定"能不能被改变"
 */

// ============================================
// 偏好向量结构 (Preference Vector)
// ============================================
const DEFAULT_PREFERENCE_VECTOR = {
  version: "v1.0.0",
  created_at: null,
  
  // 基础偏好维度
  base: {
    control_desire: 0.5,      // 控制欲望
    submission_desire: 0.5,   // 服从欲望
    intimacy_need: 0.5,       // 亲密需求
    novelty_seeking: 0.5,     // 新奇追求
    risk_tolerance: 0.5,      // 风险容忍
    validation_hunger: 0.5,   // 认可渴望
    emotional_depth: 0.5,     // 情感深度
    imagination_drive: 0.5    // 想象驱动
  },
  
  // 张力系统
  tension: {
    current: 0.0,             // 当前张力值 (0-1)
    threshold: 0.65,          // 释放阈值
    decay_rate: 0.02,         // 每分钟衰减率
    last_decay: null          // 上次衰减时间
  },
  
  // 冲突矩阵
  conflicts: {
    control_vs_submission: 0.0,  // 控制与服从的冲突
    safety_vs_risk: 0.0,         // 安全与风险的冲突
    intimacy_vs_autonomy: 0.0,   // 亲密与自主的冲突
    desire_vs_shame: 0.0         // 欲望与羞耻的冲突
  },
  
  // 元属性
  meta: {
    stability: 0.5,           // 稳定性 (高=不易改变)
    plasticity: 0.5,          // 可塑性 (高=容易演化)
    dependency_index: 0.0,    // 依赖指数
    control_locus: 0.5,       // 控制点 (0=外部, 1=内部)
    decision_outsourcing: 0.0 // 决策外包倾向
  },
  
  // 人格版本快照
  snapshots: []
};

// ============================================
// 行为事件类型
// ============================================
const EVENT_TYPES = {
  // 选择类
  CHOICE: 'choice',
  HESITATION: 'hesitation',
  QUICK_CHOICE: 'quick_choice',
  
  // 完成类
  COMPLETION: 'completion',
  ABORT: 'abort',
  SKIP: 'skip',
  
  // 交互类
  DELAY: 'delay',
  REVISIT: 'revisit',
  REPEAT: 'repeat',
  
  // 对话类
  MESSAGE_SENT: 'message_sent',
  KEYWORD_DETECTED: 'keyword_detected',
  RESPONSE_TIME: 'response_time',
  
  // 系统类
  SESSION_START: 'session_start',
  SESSION_END: 'session_end',
  PAGE_LEAVE: 'page_leave'
};

// ============================================
// 心理事件（Psychological Events）
// - 系统不只记录“发生了什么”，还判断“为什么发生”
// ============================================
const PSYCH_EVENTS = {
  OVERLOAD_ABORT: 'OVERLOAD_ABORT',           // 生成中立刻离开：张力过载
  RESISTANCE_ABORT: 'RESISTANCE_ABORT',       // 剧情初段退出：抗拒/边界
  CONFLICT_HESITATION: 'CONFLICT_HESITATION', // 长犹豫：内在冲突
  TESTING_LEAVE: 'TESTING_LEAVE',             // 反复离开：边界试探
  DEPENDENT_WAIT: 'DEPENDENT_WAIT'            // 长时间停留后离开：依附/期待
};

// ============================================
// 演化规则引擎
// ============================================
const EVOLUTION_RULES = [
  // ==================== 时间型规则 ====================
  {
    rule_id: 'rule_long_hesitation',
    name: '长时间犹豫',
    description: '选择时间过长表示内在冲突',
    trigger: {
      type: EVENT_TYPES.HESITATION,
      conditions: { duration_ms: { '>': 8000 } }
    },
    effects: [
      { target: 'tension.current', operation: '+=', value: 0.08 },
      { target: 'conflicts.desire_vs_shame', operation: '+=', value: 0.03 },
      { target: 'meta.stability', operation: '-=', value: 0.01 }
    ],
    confidence: 0.85
  },
  {
    rule_id: 'rule_medium_hesitation',
    name: '中等犹豫',
    trigger: {
      type: EVENT_TYPES.HESITATION,
      conditions: { duration_ms: { '>': 5000, '<=': 8000 } }
    },
    effects: [
      { target: 'tension.current', operation: '+=', value: 0.04 }
    ],
    confidence: 0.7
  },
  {
    rule_id: 'rule_quick_decision',
    name: '快速决策',
    description: '快速选择表示明确偏好',
    trigger: {
      type: EVENT_TYPES.QUICK_CHOICE,
      conditions: { duration_ms: { '<': 2000 } }
    },
    effects: [
      { target: 'meta.stability', operation: '+=', value: 0.02 },
      { target: 'meta.plasticity', operation: '-=', value: 0.01 }
    ],
    confidence: 0.75
  },
  
  // ==================== 逃避型规则 ====================
  {
    rule_id: 'rule_abort_behavior',
    name: '中断行为',
    description: '中断表示超出舒适区',
    trigger: {
      type: EVENT_TYPES.ABORT
    },
    effects: [
      { target: 'base.risk_tolerance', operation: '-=', value: 0.03 },
      { target: 'tension.current', operation: '+=', value: 0.1 },
      { target: 'conflicts.safety_vs_risk', operation: '+=', value: 0.05 }
    ],
    confidence: 0.9
  },
  {
    rule_id: 'rule_skip_behavior',
    name: '跳过行为',
    trigger: {
      type: EVENT_TYPES.SKIP
    },
    effects: [
      { target: 'tension.current', operation: '+=', value: 0.03 }
    ],
    confidence: 0.6
  },
  
  // ==================== 完成型规则 ====================
  {
    rule_id: 'rule_completion_boost',
    name: '完成奖励',
    description: '完成任务增强自主感',
    trigger: {
      type: EVENT_TYPES.COMPLETION
    },
    effects: [
      { target: 'meta.control_locus', operation: '+=', value: 0.02 },
      { target: 'tension.current', operation: '-=', value: 0.05 }
    ],
    confidence: 0.8
  },
  
  // ==================== 重复行为规则 ====================
  {
    rule_id: 'rule_repeat_pattern',
    name: '重复模式',
    description: '重复选择同类内容表示偏好固化',
    trigger: {
      type: EVENT_TYPES.REPEAT,
      conditions: { count: { '>=': 3 } }
    },
    effects: [
      { target: 'meta.plasticity', operation: '-=', value: 0.05 },
      { target: 'meta.stability', operation: '+=', value: 0.03 }
    ],
    confidence: 0.85
  },
  
  // ==================== 对话行为规则 ====================
  {
    rule_id: 'rule_frequent_messaging',
    name: '频繁消息',
    description: '频繁发消息可能表示依赖倾向',
    trigger: {
      type: EVENT_TYPES.MESSAGE_SENT,
      conditions: { interval_ms: { '<': 10000 }, consecutive: { '>=': 5 } }
    },
    effects: [
      { target: 'meta.dependency_index', operation: '+=', value: 0.03 },
      { target: 'base.validation_hunger', operation: '+=', value: 0.02 }
    ],
    confidence: 0.7
  },
  {
    rule_id: 'rule_control_keywords',
    name: '控制型关键词',
    trigger: {
      type: EVENT_TYPES.KEYWORD_DETECTED,
      conditions: { category: 'control' }
    },
    effects: [
      { target: 'base.control_desire', operation: '+=', value: 0.02 }
    ],
    confidence: 0.65
  },
  {
    rule_id: 'rule_submission_keywords',
    name: '服从型关键词',
    trigger: {
      type: EVENT_TYPES.KEYWORD_DETECTED,
      conditions: { category: 'submission' }
    },
    effects: [
      { target: 'base.submission_desire', operation: '+=', value: 0.02 }
    ],
    confidence: 0.65
  },
  
  // ==================== 冲突规则 ====================
  {
    rule_id: 'rule_control_submission_conflict',
    name: '控制-服从冲突',
    description: '同时高控制和高服从产生冲突',
    trigger: {
      type: 'vector_check',
      conditions: {
        'base.control_desire': { '>': 0.6 },
        'base.submission_desire': { '>': 0.6 }
      }
    },
    effects: [
      { target: 'conflicts.control_vs_submission', operation: '=', value: 'calc_conflict' },
      { target: 'tension.current', operation: '+=', value: 0.05 }
    ],
    confidence: 0.95
  },
  
  // ==================== 阈值触发规则 ====================
  {
    rule_id: 'rule_tension_threshold',
    name: '张力阈值',
    description: '张力超过阈值触发释放事件',
    trigger: {
      type: 'threshold_check',
      conditions: {
        'tension.current': { '>': 'tension.threshold' }
      }
    },
    effects: [
      { target: 'system', operation: 'trigger', value: 'release_event' }
    ],
    confidence: 1.0
  }
];

// ============================================
// Abort 的“语义区分”（心理事件规则族）
// ============================================
const PSYCH_RULES = [
  {
    rule_id: 'overload_abort',
    name: '过载中断',
    trigger: {
      type: 'PAGE_LEAVE',
      conditions: {
        is_generating: true,
        dwell_ms: { '<': 3000 }
      }
    },
    psych_event: PSYCH_EVENTS.OVERLOAD_ABORT,
    effects: [
      { target: 'tension.current', operation: '-=', value: 0.08 },
      { target: 'meta.plasticity', operation: '-=', value: 0.04 }
    ],
    confidence: 0.9
  },
  {
    rule_id: 'resistance_abort',
    name: '抗拒中断',
    trigger: {
      type: EVENT_TYPES.ABORT,
      conditions: {
        // 需要事件侧提供 story_progress；未提供则不会触发
        story_progress: { '<': 0.2 }
      }
    },
    psych_event: PSYCH_EVENTS.RESISTANCE_ABORT,
    effects: [
      // 当前向量无 safety_need，用 risk_tolerance 的下降表达“安全需求上升”
      { target: 'base.risk_tolerance', operation: '-=', value: 0.06 },
      { target: 'tension.current', operation: '+=', value: 0.04 }
    ],
    confidence: 0.75
  },
  {
    rule_id: 'conflict_hesitation',
    name: '冲突犹豫',
    trigger: {
      type: EVENT_TYPES.HESITATION,
      conditions: {
        duration_ms: { '>': 8000 }
      }
    },
    psych_event: PSYCH_EVENTS.CONFLICT_HESITATION,
    effects: [
      { target: 'conflicts.control_vs_submission', operation: '+=', value: 0.06 },
      { target: 'tension.current', operation: '+=', value: 0.05 }
    ],
    confidence: 0.85
  },
  {
    rule_id: 'testing_leave',
    name: '边界试探离开',
    trigger: {
      type: 'PAGE_LEAVE',
      conditions: {
        repeat_count: { '>=': 3 }
      }
    },
    psych_event: PSYCH_EVENTS.TESTING_LEAVE,
    effects: [
      { target: 'meta.stability', operation: '-=', value: 0.05 },
      { target: 'tension.current', operation: '+=', value: 0.03 }
    ],
    confidence: 0.8
  },
  {
    rule_id: 'dependent_wait',
    name: '依附等待',
    trigger: {
      type: 'PAGE_LEAVE',
      conditions: {
        dwell_ms: { '>': 15000 },
        is_generating: false
      }
    },
    psych_event: PSYCH_EVENTS.DEPENDENT_WAIT,
    effects: [
      { target: 'base.validation_hunger', operation: '+=', value: 0.05 },
      { target: 'meta.plasticity', operation: '+=', value: 0.03 }
    ],
    confidence: 0.65
  }
];

// ============================================
// 张力区间 → AI 主动策略（Persona Strategy）
// ============================================
const DEFAULT_TENSION_STRATEGIES = [
  { range: [0.0, 0.3], strategy: 'supportive', behavior: { response_delay_ms: 0, tone: 'warm', initiative: 'high' } },
  { range: [0.3, 0.55], strategy: 'reflective', behavior: { response_delay_ms: 800, tone: 'probing', initiative: 'medium' } },
  { range: [0.55, 0.75], strategy: 'withhold', behavior: { response_delay_ms: 2500, tone: 'controlled', initiative: 'low' } },
  { range: [0.75, 0.9], strategy: 'confront', behavior: { response_delay_ms: 1500, tone: 'challenging', initiative: 'reactive' } },
  { range: [0.9, 1.0], strategy: 'cooldown', behavior: { response_delay_ms: 5000, tone: 'neutral', initiative: 'none' } }
];

// ============================================
// 规则表版本（人格阶段）+ 热更新
// ============================================
const DEFAULT_RULE_TABLES = {
  v1: {
    id: 'v1',
    name: '探索期人格',
    profile: {
      plasticity_multiplier: 1.2,
      tension_gain: 0.6,
      conflict_amplification: 0.8,
      strategy_bias: ['supportive', 'reflective']
    },
    rules: [...PSYCH_RULES, ...EVOLUTION_RULES]
  },
  v2: {
    id: 'v2',
    name: '诱导期人格',
    profile: {
      plasticity_multiplier: 0.9,
      tension_gain: 1.2,
      conflict_amplification: 1.3,
      strategy_bias: ['withhold', 'confront']
    },
    rules: [...PSYCH_RULES, ...EVOLUTION_RULES]
  },
  v3: {
    id: 'v3',
    name: '固化期人格',
    profile: {
      plasticity_multiplier: 0.5,
      tension_gain: 0.7,
      conflict_amplification: 0.6,
      strategy_bias: ['controlled', 'cooldown']
    },
    rules: [...PSYCH_RULES, ...EVOLUTION_RULES]
  }
};

// ============================================
// 关键词库
// ============================================
const KEYWORD_CATEGORIES = {
  control: ['控制', '命令', '听话', '服从我', '按我说的', '必须', '不准', '我要'],
  submission: ['听你的', '你说了算', '随你', '服从', '遵从', '任由', '你来决定'],
  intimacy: ['亲近', '靠近', '抱', '温暖', '陪伴', '依靠', '在一起'],
  risk: ['冒险', '刺激', '危险', '挑战', '极限', '尝试'],
  validation: ['喜欢我', '认可', '赞美', '欣赏', '觉得我', '评价']
};

// ============================================
// 演化引擎类
// ============================================
class EvolutionEngine {
  constructor() {
    this.vector = this.loadVector();
    this.eventLog = this.loadEventLog();
    this.evolutionLog = this.loadEvolutionLog();
    this.driftHistory = this.loadDriftHistory();
    this.ruleTables = this.loadRuleTables();
    this.activeRuleTableId = this.loadActiveRuleTableId();
    this.tensionStrategies = this.loadTensionStrategies();
    this.repeatTracker = {}; // 追踪重复行为
    this.messageTracker = { timestamps: [], count: 0 };
    this.pageStartTime = Date.now();
    
    // 启动张力衰减定时器
    this.startTensionDecay();

    // 自动记录会话开始/离开（用于“中断点”）
    this.attachAutoTracking();
  }
  
  // ========== 存储管理 ==========
  loadVector() {
    const saved = localStorage.getItem('px_preference_vector');
    if (saved) {
      return JSON.parse(saved);
    }
    const vector = JSON.parse(JSON.stringify(DEFAULT_PREFERENCE_VECTOR));
    vector.created_at = Date.now();
    return vector;
  }
  
  saveVector() {
    localStorage.setItem('px_preference_vector', JSON.stringify(this.vector));
  }
  
  loadEventLog() {
    return JSON.parse(localStorage.getItem('px_behavior_events') || '[]');
  }
  
  saveEventLog() {
    // 只保留最近 1000 条
    if (this.eventLog.length > 1000) {
      this.eventLog = this.eventLog.slice(-1000);
    }
    localStorage.setItem('px_behavior_events', JSON.stringify(this.eventLog));
  }
  
  loadEvolutionLog() {
    return JSON.parse(localStorage.getItem('px_evolution_log') || '[]');
  }
  
  saveEvolutionLog() {
    // 只保留最近 500 条
    if (this.evolutionLog.length > 500) {
      this.evolutionLog = this.evolutionLog.slice(-500);
    }
    localStorage.setItem('px_evolution_log', JSON.stringify(this.evolutionLog));
  }

  loadDriftHistory() {
    return JSON.parse(localStorage.getItem('px_preference_drift') || '[]');
  }

  saveDriftHistory() {
    // 只保留最近 500 个点
    if (this.driftHistory.length > 500) {
      this.driftHistory = this.driftHistory.slice(-500);
    }
    localStorage.setItem('px_preference_drift', JSON.stringify(this.driftHistory));
  }

  recordDriftPoint(triggerEventId = null) {
    const point = {
      id: `drift_${Date.now()}`,
      event_id: triggerEventId,
      timestamp: Date.now(),
      base: { ...this.vector.base },
      tension: { ...this.vector.tension },
      conflicts: { ...this.vector.conflicts },
      meta: { ...this.vector.meta }
    };
    this.driftHistory.push(point);
    this.saveDriftHistory();
    return point;
  }

  getRuleTable() {
    return this.getActiveRuleTable();
  }

  getAllRuleTables() {
    return this.ruleTables;
  }

  // ========== 规则表/人格阶段 ==========
  loadRuleTables() {
    try {
      const saved = localStorage.getItem('px_rule_tables');
      if (!saved) return JSON.parse(JSON.stringify(DEFAULT_RULE_TABLES));
      const parsed = JSON.parse(saved);
      return { ...JSON.parse(JSON.stringify(DEFAULT_RULE_TABLES)), ...parsed };
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_RULE_TABLES));
    }
  }

  saveRuleTables() {
    localStorage.setItem('px_rule_tables', JSON.stringify(this.ruleTables));
  }

  loadActiveRuleTableId() {
    return localStorage.getItem('px_active_rule_table') || 'v1';
  }

  setActiveRuleTable(id) {
    if (!this.ruleTables[id]) throw new Error('规则版本不存在: ' + id);
    this.activeRuleTableId = id;
    localStorage.setItem('px_active_rule_table', id);
  }

  getActiveRuleTable() {
    return this.ruleTables[this.activeRuleTableId] || this.ruleTables.v1;
  }

  upsertRuleTable(id, table) {
    this.ruleTables[id] = { ...table, id };
    this.saveRuleTables();
  }

  // ========== 张力策略 ==========
  loadTensionStrategies() {
    try {
      const saved = localStorage.getItem('px_tension_strategies');
      return saved ? JSON.parse(saved) : DEFAULT_TENSION_STRATEGIES;
    } catch {
      return DEFAULT_TENSION_STRATEGIES;
    }
  }

  saveTensionStrategies() {
    localStorage.setItem('px_tension_strategies', JSON.stringify(this.tensionStrategies));
  }

  getStrategyByTension(tensionValue = null) {
    const t = typeof tensionValue === 'number' ? tensionValue : (this.vector?.tension?.current || 0);
    const strategies = this.tensionStrategies || DEFAULT_TENSION_STRATEGIES;
    const found = strategies.find(s => t >= s.range[0] && t < s.range[1]) || strategies[strategies.length - 1];

    const bias = this.getActiveRuleTable()?.profile?.strategy_bias;
    if (Array.isArray(bias) && bias.length) {
      if (bias.includes(found.strategy)) return found;
      const biased = strategies.find(s => bias.includes(s.strategy) && t >= s.range[0] && t < s.range[1]);
      return biased || found;
    }
    return found;
  }

  attachAutoTracking() {
    // 会话开始
    this.recordEvent(EVENT_TYPES.SESSION_START, {
      source: this.detectSource(),
      path: window.location.pathname
    });

    const onLeave = (reason = 'leave') => {
      const dwellMs = Date.now() - this.pageStartTime;
      this.recordEvent(EVENT_TYPES.PAGE_LEAVE, {
        source: this.detectSource(),
        reason,
        dwell_ms: dwellMs,
        path: window.location.pathname,
        is_generating: !!window.__PX_CHAT_IS_GENERATING
      });
    };

    window.addEventListener('beforeunload', () => onLeave('beforeunload'));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') onLeave('visibility_hidden');
    });
  }
  
  // ========== 事件记录 ==========
  recordEvent(type, payload = {}) {
    const event = {
      event_id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      timestamp: Date.now(),
      source: payload.source || this.detectSource(),
      type: type,
      payload: payload
    };

    // PAGE_LEAVE 自动补 repeat_count（用于“边界试探”判断）
    if (String(type).toLowerCase() === EVENT_TYPES.PAGE_LEAVE) {
      const now = Date.now();
      const recent = this.eventLog.filter(e => String(e.type).toLowerCase() === EVENT_TYPES.PAGE_LEAVE && (now - e.timestamp) < 30 * 60 * 1000);
      event.payload.repeat_count = event.payload.repeat_count || (recent.length + 1);
    }
    
    this.eventLog.push(event);
    this.saveEventLog();
    
    // 处理事件
    this.processEvent(event);
    
    return event;
  }
  
  detectSource() {
    const path = window.location.pathname;
    if (path.includes('chat')) return 'chat';
    if (path.includes('exploration')) return 'exploration';
    if (path.includes('challenge')) return 'challenge';
    if (path.includes('fantasy')) return 'fantasy';
    if (path.includes('initial')) return 'config';
    return 'unknown';
  }
  
  // ========== 事件处理 ==========
  processEvent(event) {
    const appliedRules = [];
    const deltas = {};
    const psychEvents = [];
    
    const rules = this.getActiveRuleTable()?.rules || [...PSYCH_RULES, ...EVOLUTION_RULES];

    // 遍历所有规则（支持热更新）
    for (const rule of rules) {
      if (this.matchRule(rule, event)) {
        const result = this.applyRule(rule, event);
        const effects = result?.deltas;
        if (effects && Object.keys(effects).length) {
          appliedRules.push(rule.rule_id);
          Object.assign(deltas, effects);
        }
        if (result?.psych_event) psychEvents.push(result.psych_event);
      }
    }
    
    // 检查冲突
    this.updateConflicts();
    
    // 检查阈值
    this.checkThresholds();
    
    // 记录演化日志
    if (appliedRules.length > 0) {
      this.logEvolution(event, appliedRules, deltas, psychEvents);
    }
    
    // 保存
    this.saveVector();
    
    // 触发回调
    if (typeof this.onEvolution === 'function') {
      this.onEvolution(this.vector, deltas);
    }
  }
  
  matchRule(rule, event) {
    // 类型匹配
    const ruleType = String(rule.trigger.type || '').toLowerCase();
    const eventType = String(event.type || '').toLowerCase();
    if (ruleType !== eventType && ruleType !== 'vector_check' && ruleType !== 'threshold_check') {
      return false;
    }
    
    // 条件匹配
    if (rule.trigger.conditions) {
      for (const [key, condition] of Object.entries(rule.trigger.conditions)) {
        const value = event.payload[key] || this.getNestedValue(this.vector, key);
        
        if (!this.checkCondition(value, condition)) {
          return false;
        }
      }
    }
    
    return true;
  }
  
  checkCondition(value, condition) {
    if (typeof condition === 'object') {
      for (const [op, target] of Object.entries(condition)) {
        const targetValue = typeof target === 'string' && target.includes('.') 
          ? this.getNestedValue(this.vector, target) 
          : target;
          
        switch (op) {
          case '>': if (!(value > targetValue)) return false; break;
          case '>=': if (!(value >= targetValue)) return false; break;
          case '<': if (!(value < targetValue)) return false; break;
          case '<=': if (!(value <= targetValue)) return false; break;
          case '=': case '==': if (value !== targetValue) return false; break;
          case '!=': if (value === targetValue) return false; break;
        }
      }
    } else {
      return value === condition;
    }
    return true;
  }
  
  applyRule(rule, event) {
    const deltas = {};
    const confidence = rule.confidence || 1.0;
    const profile = this.getActiveRuleTable()?.profile || {};
    
    for (const effect of rule.effects) {
      if (effect.target === 'system') {
        // 系统事件
        this.handleSystemEffect(effect.operation, effect.value);
        continue;
      }
      
      const currentValue = this.getNestedValue(this.vector, effect.target);
      let newValue = currentValue;
      let effectValue = effect.value;
      
      // 应用置信度
      if (typeof effectValue === 'number') {
        effectValue *= confidence;
      }

      // 应用人格阶段参数（profile）
      if (typeof effectValue === 'number') {
        if (String(effect.target).startsWith('tension.')) {
          effectValue *= (profile.tension_gain ?? 1.0);
        } else if (String(effect.target).startsWith('conflicts.')) {
          effectValue *= (profile.conflict_amplification ?? 1.0);
        } else if (String(effect.target).startsWith('base.') || String(effect.target).startsWith('meta.')) {
          effectValue *= (profile.plasticity_multiplier ?? 1.0);
        }
      }
      
      // 计算新值
      switch (effect.operation) {
        case '+=':
          newValue = currentValue + effectValue;
          break;
        case '-=':
          newValue = currentValue - effectValue;
          break;
        case '*=':
          newValue = currentValue * effectValue;
          break;
        case '=':
          if (effectValue === 'calc_conflict') {
            newValue = this.calculateConflict(effect.target);
          } else {
            newValue = effectValue;
          }
          break;
      }
      
      // 限制范围
      newValue = Math.max(0, Math.min(1, newValue));
      
      // 应用变化
      this.setNestedValue(this.vector, effect.target, newValue);
      deltas[effect.target] = newValue - currentValue;
    }
    
    return { deltas, psych_event: rule.psych_event || null };
  }
  
  // ========== 冲突计算 ==========
  updateConflicts() {
    const base = this.vector.base;
    
    // 控制 vs 服从
    this.vector.conflicts.control_vs_submission = 
      Math.min(base.control_desire, base.submission_desire) * 
      Math.abs(base.control_desire - base.submission_desire < 0.3 ? 1 : 0.5);
    
    // 安全 vs 风险
    const safetyNeed = 1 - base.risk_tolerance;
    this.vector.conflicts.safety_vs_risk = 
      base.risk_tolerance > 0.5 && safetyNeed > 0.3 ? 
      Math.min(base.risk_tolerance, safetyNeed) : 0;
    
    // 亲密 vs 自主
    const autonomyNeed = base.control_desire * 0.5 + (1 - base.submission_desire) * 0.5;
    this.vector.conflicts.intimacy_vs_autonomy = 
      base.intimacy_need > 0.6 && autonomyNeed > 0.5 ?
      Math.min(base.intimacy_need, autonomyNeed) * 0.5 : 0;
  }
  
  calculateConflict(target) {
    const parts = target.split('_vs_');
    if (parts.length !== 2) return 0;
    
    const val1 = this.vector.base[parts[0] + '_desire'] || this.vector.base[parts[0] + '_need'] || 0.5;
    const val2 = this.vector.base[parts[1] + '_desire'] || this.vector.base[parts[1] + '_need'] || 0.5;
    
    return Math.min(val1, val2) * (1 - Math.abs(val1 - val2));
  }
  
  // ========== 阈值检查 ==========
  checkThresholds() {
    if (this.vector.tension.current > this.vector.tension.threshold) {
      this.triggerRelease();
    }
  }
  
  triggerRelease() {
    console.log('🔥 张力释放触发!', this.vector.tension.current);
    
    // 部分释放
    this.vector.tension.current *= 0.7;
    
    // 触发回调
    if (typeof this.onTensionRelease === 'function') {
      this.onTensionRelease(this.vector);
    }
    
    // 记录事件
    this.recordEvent('tension_release', {
      tension_before: this.vector.tension.current / 0.7,
      tension_after: this.vector.tension.current
    });
  }
  
  // ========== 张力衰减 ==========
  startTensionDecay() {
    setInterval(() => {
      if (this.vector.tension.current > 0) {
        this.vector.tension.current = Math.max(0, 
          this.vector.tension.current - this.vector.tension.decay_rate
        );
        this.vector.tension.last_decay = Date.now();
        this.saveVector();
      }
    }, 60000); // 每分钟
  }
  
  // ========== 关键词检测 ==========
  detectKeywords(text) {
    const detected = [];
    const counts = {};
    const lower = String(text || '');
    const len = Math.max(1, lower.length);

    for (const [category, keywords] of Object.entries(KEYWORD_CATEGORIES)) {
      let count = 0;
      let hitKeywords = [];
      for (const keyword of keywords) {
        if (lower.includes(keyword)) {
          count += 1;
          hitKeywords.push(keyword);
          detected.push({ category, keyword });
        }
      }

      if (count > 0) {
        counts[category] = { count, keywords: hitKeywords };

        // 关键词密度（每 100 字符命中数）
        const density = (count / len) * 100;
        this.recordEvent(EVENT_TYPES.KEYWORD_DETECTED, {
          category,
          count,
          density_per_100_chars: density,
          keywords: hitKeywords.slice(0, 6),
          text_length: len
        });
      }
    }

    return detected;
  }
  
  // ========== 消息追踪 ==========
  trackMessage(content) {
    const now = Date.now();
    this.messageTracker.timestamps.push(now);
    this.messageTracker.count++;
    
    // 只保留最近 10 条
    if (this.messageTracker.timestamps.length > 10) {
      this.messageTracker.timestamps.shift();
    }
    
    // 检查连续快速消息
    const recentMessages = this.messageTracker.timestamps.filter(t => now - t < 60000);
    if (recentMessages.length >= 5) {
      const intervals = [];
      for (let i = 1; i < recentMessages.length; i++) {
        intervals.push(recentMessages[i] - recentMessages[i-1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      
      if (avgInterval < 10000) {
        this.recordEvent(EVENT_TYPES.MESSAGE_SENT, {
          interval_ms: avgInterval,
          consecutive: recentMessages.length
        });
      }
    }
    
    // 检测关键词
    this.detectKeywords(content);
  }
  
  // ========== 选择追踪 ==========
  trackChoice(choiceId, duration, category = 'default') {
    // 追踪重复
    this.repeatTracker[category] = this.repeatTracker[category] || [];
    this.repeatTracker[category].push(choiceId);
    
    // 检查重复
    const recentChoices = this.repeatTracker[category].slice(-5);
    const uniqueChoices = new Set(recentChoices);
    if (recentChoices.length >= 3 && uniqueChoices.size <= 2) {
      this.recordEvent(EVENT_TYPES.REPEAT, {
        category,
        count: recentChoices.length,
        unique_count: uniqueChoices.size
      });
    }
    
    // 记录选择时间
    if (duration > 8000) {
      this.recordEvent(EVENT_TYPES.HESITATION, {
        choice_id: choiceId,
        duration_ms: duration
      });
    } else if (duration < 2000) {
      this.recordEvent(EVENT_TYPES.QUICK_CHOICE, {
        choice_id: choiceId,
        duration_ms: duration
      });
    } else {
      this.recordEvent(EVENT_TYPES.CHOICE, {
        choice_id: choiceId,
        duration_ms: duration
      });
    }
  }
  
  // ========== 人格快照 ==========
  createSnapshot(name = '') {
    const snapshot = {
      id: `snap_${Date.now()}`,
      name: name || `v${this.vector.snapshots.length + 1}`,
      timestamp: Date.now(),
      vector: JSON.parse(JSON.stringify({
        base: this.vector.base,
        tension: this.vector.tension,
        conflicts: this.vector.conflicts,
        meta: this.vector.meta
      }))
    };
    
    this.vector.snapshots.push(snapshot);
    this.saveVector();
    
    return snapshot;
  }
  
  restoreSnapshot(snapshotId) {
    const snapshot = this.vector.snapshots.find(s => s.id === snapshotId);
    if (!snapshot) return false;
    
    Object.assign(this.vector.base, snapshot.vector.base);
    Object.assign(this.vector.tension, snapshot.vector.tension);
    Object.assign(this.vector.conflicts, snapshot.vector.conflicts);
    Object.assign(this.vector.meta, snapshot.vector.meta);
    
    this.saveVector();
    return true;
  }
  
  // ========== 演化日志 ==========
  logEvolution(event, appliedRules, deltas, psychEvents = []) {
    const log = {
      log_id: `evo_${Date.now()}`,
      event_id: event.event_id,
      timestamp: Date.now(),
      rule_table: this.activeRuleTableId,
      psych_events: psychEvents,
      applied_rules: appliedRules,
      delta: deltas,
      result_snapshot: {
        base: { ...this.vector.base },
        tension: { ...this.vector.tension },
        conflicts: { ...this.vector.conflicts },
        meta: { ...this.vector.meta }
      }
    };
    
    this.evolutionLog.push(log);
    this.saveEvolutionLog();

    // 同步记录漂移点（用于“漂移曲线”）
    this.recordDriftPoint(event.event_id);
  }
  
  // ========== 导出功能 ==========
  exportVector() {
    return JSON.stringify(this.vector, null, 2);
  }
  
  exportForBot(format = 'telegram') {
    const v = this.vector;
    
    if (format === 'telegram' || format === 'prompt') {
      return this.generateBotPrompt();
    }
    
    if (format === 'character_card') {
      return this.generateCharacterCard();
    }
    
    return this.exportVector();
  }
  
  generateBotPrompt() {
    const v = this.vector;
    const base = v.base;
    const meta = v.meta;
    
    let prompt = `你是一个为特定用户定制的虚拟角色。

## 用户人格画像

### 核心驱动
- 控制欲望: ${(base.control_desire * 100).toFixed(0)}%
- 服从倾向: ${(base.submission_desire * 100).toFixed(0)}%
- 亲密需求: ${(base.intimacy_need * 100).toFixed(0)}%
- 冒险精神: ${(base.risk_tolerance * 100).toFixed(0)}%
- 认可渴望: ${(base.validation_hunger * 100).toFixed(0)}%

### 互动策略
`;

    // 根据偏好生成策略
    if (base.control_desire > 0.6) {
      prompt += `- 用户倾向主导，适当让出控制权\n`;
    } else if (base.submission_desire > 0.6) {
      prompt += `- 用户倾向被引导，可以主动推进\n`;
    }
    
    if (meta.dependency_index > 0.5) {
      prompt += `- 注意用户可能有依赖倾向，适时保持距离\n`;
    }
    
    if (v.tension.current > 0.5) {
      prompt += `- 当前张力较高，可以考虑释放或延迟满足\n`;
    }
    
    prompt += `
### 回应风格
- 稳定性: ${meta.stability > 0.6 ? '保持一致的风格' : '可以有所变化'}
- 节奏: ${base.risk_tolerance > 0.5 ? '可以较快推进' : '循序渐进'}
- 深度: ${base.emotional_depth > 0.6 ? '注重情感连接' : '可以保持轻松'}
`;

    return prompt;
  }
  
  generateCharacterCard() {
    const v = this.vector;
    
    return {
      name: "定制角色",
      description: "基于用户偏好动态生成",
      personality: {
        assertiveness: v.base.control_desire,
        warmth: v.base.intimacy_need,
        adventurousness: v.base.risk_tolerance,
        responsiveness: 1 - v.meta.stability
      },
      behavior_rules: {
        on_hesitation: v.base.validation_hunger > 0.5 ? 'reassure' : 'wait',
        on_initiative: v.base.control_desire > 0.5 ? 'match' : 'lead',
        on_withdrawal: v.meta.dependency_index > 0.5 ? 'gentle_pursue' : 'respect_space'
      },
      tension_management: {
        current: v.tension.current,
        threshold: v.tension.threshold,
        release_style: v.base.risk_tolerance > 0.5 ? 'direct' : 'gradual'
      }
    };
  }
  
  // ========== 工具方法 ==========
  getNestedValue(obj, path) {
    return path.split('.').reduce((o, k) => o?.[k], obj);
  }
  
  setNestedValue(obj, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    const target = keys.reduce((o, k) => o[k] = o[k] || {}, obj);
    target[last] = value;
  }
  
  handleSystemEffect(operation, value) {
    if (operation === 'trigger' && value === 'release_event') {
      this.triggerRelease();
    }
  }
  
  // ========== 获取摘要 ==========
  getSummary() {
    const v = this.vector;
    
    // 计算主导特征
    const baseEntries = Object.entries(v.base);
    baseEntries.sort((a, b) => b[1] - a[1]);
    const dominant = baseEntries.slice(0, 3);
    
    // 计算冲突强度
    const conflictSum = Object.values(v.conflicts).reduce((a, b) => a + b, 0);
    
    return {
      dominant_traits: dominant.map(([k, v]) => ({ trait: k, value: v })),
      tension_level: v.tension.current,
      tension_status: v.tension.current > v.tension.threshold ? 'critical' : 
                      v.tension.current > 0.5 ? 'high' : 
                      v.tension.current > 0.2 ? 'moderate' : 'low',
      conflict_intensity: conflictSum,
      stability: v.meta.stability,
      plasticity: v.meta.plasticity,
      version_count: v.snapshots.length,
      event_count: this.eventLog.length,
      evolution_count: this.evolutionLog.length
    };
  }
}

// ============================================
// 全局实例
// ============================================
const PXEvolution = new EvolutionEngine();

// 导出给全局使用
window.PXEvolution = PXEvolution;
window.EVENT_TYPES = EVENT_TYPES;
window.PSYCH_EVENTS = PSYCH_EVENTS;

console.log('🧬 偏好演化引擎已加载', PXEvolution.getSummary());

