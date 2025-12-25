/**
 * Mirror Desire - 全局配置和工具函数
 * 供所有页面统一使用
 */

// ============================================
// 配置
// ============================================
const PX_CONFIG = {
  // API 配置 - 留空则使用演示模式
  API_BASE: '',
  
  // 演示模式配置
  DEMO_MODE: true, // API_BASE 为空时自动启用
  DEMO_DELAY: 800, // 模拟网络延迟 (ms)
  
  // 本地存储键名 - 统一管理所有 localStorage 键
  STORAGE_KEYS: {
    // 认证相关
    AUTH_TOKEN: 'px_auth_token',
    AUTH_USER: 'px_auth_user',
    AUTH_EMAIL: 'px_auth_email',
    
    // 探索相关
    EXPLORATION_RESULT: 'px_exploration_result',
    INIT_CONFIG: 'px_init_config',
    INIT_VECTORS: 'px_init_vectors',
    FANTASY_START: 'px_fantasy_start',
    EXPLORATION_HISTORY: 'px_exploration_history',
    
    // 内容相关
    CHAT_DATA: 'px_chat_data',
    CHARACTERS: 'px_characters',
    STORIES: 'px_stories_local',
    FRAGMENTS: 'px_fragments',
    TEMPLATES: 'px_templates',
    ARCHIVES: 'px_archives',
    
    // 配置相关
    MODELS: 'px_models',
    PREFERENCES: 'px_pref',
    ENGINE_CONFIG: 'px_engine_config',
    
    // 社区相关
    COMMUNITY_LIKES: 'px_community_likes',
    COMMUNITY_COLLECTS: 'px_community_collects',
    COMMUNITY_COMMENTS: 'px_community_comments',
    COMMUNITY_POSTS: 'px_community_posts',
    
    // UI 状态
    ONBOARDING: 'px_onboarding_completed',
    PROGRESS_BANNER_HIDDEN: 'px_progress_banner_hidden',
    THEME: 'px_theme'
  },
  
  // 版本
  VERSION: '1.0.0'
};

// 检测是否为演示模式
PX_CONFIG.DEMO_MODE = !PX_CONFIG.API_BASE;

// ============================================
// Toast 通知系统
// ============================================
const PXToast = {
  container: null,
  
  init() {
    if (this.container) return;
    this.container = document.createElement('div');
    this.container.id = 'px-toast-container';
    this.container.style.cssText = `
      position: fixed;
      top: 80px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
  },
  
  show(message, type = 'info', duration = 3000) {
    this.init();
    
    const toast = document.createElement('div');
    const colors = {
      info: { bg: 'rgba(42, 34, 61, 0.95)', border: 'rgba(244, 241, 237, 0.2)', color: '#F4F1ED' },
      success: { bg: 'rgba(42, 34, 61, 0.95)', border: '#6FA8A1', color: '#6FA8A1' },
      error: { bg: 'rgba(42, 34, 61, 0.95)', border: '#C9A24D', color: '#C9A24D' },
      warning: { bg: 'rgba(42, 34, 61, 0.95)', border: '#C9A24D', color: '#C9A24D' },
      demo: { bg: 'rgba(124, 93, 255, 0.15)', border: '#7c5dff', color: '#a699ff' }
    };
    const c = colors[type] || colors.info;
    
    toast.style.cssText = `
      padding: 12px 24px;
      border-radius: 12px;
      background: ${c.bg};
      border: 1px solid ${c.border};
      color: ${c.color};
      font-size: 14px;
      backdrop-filter: blur(10px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      opacity: 0;
      transform: translateY(-20px);
      transition: all 0.3s ease;
      pointer-events: auto;
    `;
    toast.textContent = message;
    
    this.container.appendChild(toast);
    
    // 动画显示
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });
    
    // 自动消失
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-20px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
    
    return toast;
  },
  
  info: (msg, duration) => PXToast.show(msg, 'info', duration),
  success: (msg, duration) => PXToast.show(msg, 'success', duration),
  error: (msg, duration) => PXToast.show(msg, 'error', duration),
  warning: (msg, duration) => PXToast.show(msg, 'warning', duration),
  demo: (msg, duration) => PXToast.show('🎭 演示模式: ' + msg, 'demo', duration)
};

// ============================================
// 加载状态管理
// ============================================
const PXLoading = {
  overlay: null,
  
  show(message = '加载中...') {
    if (this.overlay) return;
    
    this.overlay = document.createElement('div');
    this.overlay.id = 'px-loading-overlay';
    this.overlay.innerHTML = `
      <div style="
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10001;
      ">
        <div style="
          background: rgba(42, 34, 61, 0.95);
          border: 1px solid rgba(244, 241, 237, 0.1);
          border-radius: 16px;
          padding: 24px 32px;
          text-align: center;
        ">
          <div style="
            width: 40px;
            height: 40px;
            border: 3px solid rgba(244, 241, 237, 0.2);
            border-top-color: #B56A7A;
            border-radius: 50%;
            animation: px-spin 0.8s linear infinite;
            margin: 0 auto 16px;
          "></div>
          <div style="color: #F4F1ED; font-size: 14px;">${message}</div>
        </div>
      </div>
      <style>
        @keyframes px-spin {
          to { transform: rotate(360deg); }
        }
      </style>
    `;
    document.body.appendChild(this.overlay);
  },
  
  hide() {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }
};

// ============================================
// API 请求封装
// ============================================
const PXApi = {
  async request(endpoint, options = {}) {
    // 演示模式
    if (PX_CONFIG.DEMO_MODE) {
      return this.mockRequest(endpoint, options);
    }
    
    const url = PX_CONFIG.API_BASE + endpoint;
    const token = localStorage.getItem(PX_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    if (token && !options.noAuth) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
      const response = await fetch(url, {
        ...options,
        headers
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `请求失败 (${response.status})`);
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
  
  // 演示模式模拟请求
  async mockRequest(endpoint, options = {}) {
    await new Promise(r => setTimeout(r, PX_CONFIG.DEMO_DELAY));
    
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body) : {};
    
    // 模拟各种 API 响应
    if (endpoint === '/api/auth/login' && method === 'POST') {
      if (body.username && body.password) {
        return {
          code: 200,
          data: {
            token: 'demo_token_' + Date.now(),
            userInfo: { username: body.username }
          },
          message: '登录成功（演示模式）'
        };
      }
      throw new Error('用户名或密码不能为空');
    }
    
    if (endpoint === '/api/auth/register' && method === 'POST') {
      return {
        code: 200,
        data: { success: true },
        message: '注册成功（演示模式）'
      };
    }
    
    if (endpoint.startsWith('/api/model')) {
      return { code: 200, data: [], message: '演示模式' };
    }
    
    if (endpoint.startsWith('/api/stories')) {
      return { code: 200, data: [], message: '演示模式' };
    }
    
    if (endpoint.startsWith('/api/characters')) {
      return { code: 200, data: [], message: '演示模式' };
    }
    
    if (endpoint.startsWith('/api/templates')) {
      return { code: 200, data: [], message: '演示模式' };
    }
    
    // 默认响应
    return { code: 200, data: null, message: '演示模式' };
  },
  
  // 快捷方法
  get: (endpoint) => PXApi.request(endpoint, { method: 'GET' }),
  post: (endpoint, data) => PXApi.request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  put: (endpoint, data) => PXApi.request(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (endpoint) => PXApi.request(endpoint, { method: 'DELETE' })
};

// ============================================
// 用户偏好关联系统
// ============================================
const PXPreference = {
  // 获取探索结果
  getExplorationResult() {
    const raw = localStorage.getItem(PX_CONFIG.STORAGE_KEYS.EXPLORATION_RESULT);
    return raw ? JSON.parse(raw) : null;
  },
  
  // 获取初始配置
  getInitConfig() {
    const raw = localStorage.getItem(PX_CONFIG.STORAGE_KEYS.INIT_CONFIG);
    return raw ? JSON.parse(raw) : null;
  },
  
  // 获取幻想起始数据
  getFantasyStart() {
    const raw = localStorage.getItem(PX_CONFIG.STORAGE_KEYS.FANTASY_START);
    return raw ? JSON.parse(raw) : null;
  },
  
  // 计算综合偏好向量
  getPreferenceVector() {
    const exploration = this.getExplorationResult();
    const config = this.getInitConfig();
    const fantasy = this.getFantasyStart();
    
    // 默认向量
    const vector = {
      control: 0.5,
      initiative: 0.5,
      safety: 0.5,
      attachment: 0.5,
      emotional: 0.5,
      imaginal: 0.5,
      somatic: 0.5,
      power_dynamic: 0.5
    };
    
    // 从探索结果更新
    if (exploration) {
      if (exploration.scores) {
        vector.control = exploration.scores.control || vector.control;
        vector.initiative = exploration.scores.initiative || vector.initiative;
        vector.safety = exploration.scores.safety || vector.safety;
      }
    }
    
    // 从初始配置更新
    if (config) {
      if (config.drive_core) {
        vector.emotional = config.drive_core.emotional || vector.emotional;
        vector.imaginal = config.drive_core.imaginal || vector.imaginal;
        vector.somatic = config.drive_core.somatic || vector.somatic;
        vector.power_dynamic = config.drive_core.power_dynamic || vector.power_dynamic;
      }
    }
    
    // 从幻想起始更新
    if (fantasy && fantasy.weights) {
      // 根据情境选择调整权重
      Object.keys(fantasy.weights).forEach(key => {
        if (vector[key] !== undefined) {
          vector[key] = (vector[key] + fantasy.weights[key]) / 2;
        }
      });
    }
    
    return vector;
  },
  
  // 获取推荐的角色类型
  getRecommendedCharacterType() {
    const vector = this.getPreferenceVector();
    
    // 基于偏好向量推荐角色类型
    if (vector.power_dynamic > 0.7) {
      return { type: 'assertive_mentor', name: '权威导师', reason: '你对权力动态有较高敏感度' };
    }
    if (vector.safety > 0.7 && vector.emotional > 0.6) {
      return { type: 'calm_guardian', name: '沉静守护者', reason: '你重视安全感和情感联结' };
    }
    if (vector.initiative > 0.7) {
      return { type: 'warm_explorer', name: '温暖探索者', reason: '你喜欢主动探索新体验' };
    }
    if (vector.imaginal > 0.7) {
      return { type: 'mysterious_mirror', name: '神秘镜像', reason: '你的想象力驱动较强' };
    }
    
    return { type: 'playful_trickster', name: '戏谑挑逗者', reason: '适合大多数探索场景' };
  },
  
  // 生成 AI 对话的系统提示词
  generateSystemPrompt() {
    const vector = this.getPreferenceVector();
    const exploration = this.getExplorationResult();
    const config = this.getInitConfig();
    
    let prompt = `你是一个幻想情境中的虚拟角色。请根据以下用户偏好调整你的回应方式：\n\n`;
    
    // 偏好描述
    prompt += `## 用户偏好概况\n`;
    prompt += `- 控制偏好: ${vector.control > 0.6 ? '倾向主导' : vector.control < 0.4 ? '倾向被引导' : '平衡'}\n`;
    prompt += `- 主动度: ${vector.initiative > 0.6 ? '高主动' : vector.initiative < 0.4 ? '倾向观望' : '适度主动'}\n`;
    prompt += `- 安全感需求: ${vector.safety > 0.6 ? '高' : vector.safety < 0.4 ? '较低' : '中等'}\n`;
    prompt += `- 情感驱动: ${vector.emotional > 0.6 ? '强' : '一般'}\n`;
    prompt += `- 想象驱动: ${vector.imaginal > 0.6 ? '强' : '一般'}\n\n`;
    
    // 探索结果
    if (exploration && exploration.type) {
      prompt += `## 探索者类型\n`;
      prompt += `用户被识别为「${exploration.type}」类型。\n\n`;
    }
    
    // 互动规则
    prompt += `## 互动规则\n`;
    prompt += `- 当用户犹豫时: ${vector.safety > 0.5 ? '给予安慰和确认' : '保持耐心等待'}\n`;
    prompt += `- 当用户主动时: ${vector.initiative > 0.5 ? '积极回应并升级' : '稳定匹配节奏'}\n`;
    prompt += `- 当用户退缩时: ${vector.safety > 0.6 ? '暂停并确认意愿' : '温和邀请'}\n\n`;
    
    prompt += `请用自然、沉浸的方式与用户互动。不要机械地引用这些规则。`;
    
    return prompt;
  },
  
  // 检查是否完成了基础探索
  hasCompletedBasicExploration() {
    return !!this.getExplorationResult() || !!this.getInitConfig();
  }
};

// ============================================
// 按钮加载状态
// ============================================
const PXButton = {
  setLoading(button, loading = true, text = '处理中...') {
    if (loading) {
      button.disabled = true;
      button.dataset.originalText = button.textContent;
      button.innerHTML = `<span style="display: inline-flex; align-items: center; gap: 8px;">
        <span style="width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: px-spin 0.8s linear infinite;"></span>
        ${text}
      </span>`;
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalText || '提交';
    }
  }
};

// ============================================
// 演示模式提示横幅
// ============================================
const PXDemoBanner = {
  show() {
    if (!PX_CONFIG.DEMO_MODE) return;
    if (document.getElementById('px-demo-banner')) return;
    
    const banner = document.createElement('div');
    banner.id = 'px-demo-banner';
    banner.innerHTML = `
      <div style="
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        background: linear-gradient(90deg, rgba(124, 93, 255, 0.9), rgba(181, 106, 122, 0.9));
        color: white;
        padding: 12px 24px;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        z-index: 9999;
        backdrop-filter: blur(10px);
      ">
        <span>🎭 <strong>演示模式</strong> — 数据存储在本地，换设备会丢失。登录/API功能为模拟。</span>
        <button onclick="this.parentElement.parentElement.remove()" style="
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 12px;
        ">知道了</button>
      </div>
    `;
    document.body.appendChild(banner);
  }
};

// ============================================
// 初始化
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  // 演示模式显示提示
  PXDemoBanner.show();
});

// ============================================
// 统一状态管理
// ============================================
const PXState = {
  // 获取存储值
  get(key) {
    const storageKey = PX_CONFIG.STORAGE_KEYS[key] || key;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  },
  
  // 设置存储值
  set(key, value) {
    const storageKey = PX_CONFIG.STORAGE_KEYS[key] || key;
    if (value === null || value === undefined) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, typeof value === 'string' ? value : JSON.stringify(value));
    }
  },
  
  // 删除存储值
  remove(key) {
    const storageKey = PX_CONFIG.STORAGE_KEYS[key] || key;
    localStorage.removeItem(storageKey);
  },
  
  // 检查是否存在
  has(key) {
    const storageKey = PX_CONFIG.STORAGE_KEYS[key] || key;
    return localStorage.getItem(storageKey) !== null;
  },
  
  // 清除所有 px_ 数据
  clearAll() {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('px_')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    sessionStorage.clear();
  },
  
  // 获取认证状态
  getAuth() {
    return {
      token: this.get('AUTH_TOKEN') || sessionStorage.getItem(PX_CONFIG.STORAGE_KEYS.AUTH_TOKEN),
      user: this.get('AUTH_USER'),
      email: this.get('AUTH_EMAIL'),
      isLoggedIn: !!(this.get('AUTH_TOKEN') || sessionStorage.getItem(PX_CONFIG.STORAGE_KEYS.AUTH_TOKEN))
    };
  },
  
  // 设置认证状态
  setAuth(token, user, email, remember = true) {
    if (remember) {
      this.set('AUTH_TOKEN', token);
    } else {
      sessionStorage.setItem(PX_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
    }
    this.set('AUTH_USER', user);
    if (email) this.set('AUTH_EMAIL', email);
  },
  
  // 清除认证状态
  clearAuth() {
    this.remove('AUTH_TOKEN');
    this.remove('AUTH_USER');
    this.remove('AUTH_EMAIL');
    sessionStorage.removeItem(PX_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  },
  
  // 获取探索进度
  getProgress() {
    return {
      exploration: this.has('EXPLORATION_RESULT'),
      initConfig: this.has('INIT_CONFIG'),
      fantasyStart: this.has('FANTASY_START'),
      hasChats: (this.get('CHAT_DATA')?.chats || []).length > 0,
      get percent() {
        let count = 0;
        if (this.exploration) count++;
        if (this.initConfig) count++;
        if (this.fantasyStart) count++;
        if (this.hasChats) count++;
        return Math.round((count / 4) * 100);
      }
    };
  },
  
  // 获取统计数据
  getStats() {
    const chatData = this.get('CHAT_DATA') || {};
    const archives = this.get('ARCHIVES') || [];
    const history = this.get('EXPLORATION_HISTORY') || [];
    
    return {
      explorations: history.length || (this.has('EXPLORATION_RESULT') ? 1 : 0),
      chats: (chatData.chats || []).length,
      archives: archives.length,
      characters: (this.get('CHARACTERS') || []).length,
      stories: (this.get('STORIES') || []).length
    };
  },
  
  // 导出所有数据
  exportAll() {
    const data = {};
    Object.keys(PX_CONFIG.STORAGE_KEYS).forEach(key => {
      const value = this.get(key);
      if (value !== null) {
        data[key] = value;
      }
    });
    return {
      version: PX_CONFIG.VERSION,
      exportedAt: new Date().toISOString(),
      data
    };
  },
  
  // 导入数据
  importAll(exportedData) {
    if (!exportedData || !exportedData.data) {
      throw new Error('无效的导入数据');
    }
    Object.keys(exportedData.data).forEach(key => {
      this.set(key, exportedData.data[key]);
    });
  }
};

// ============================================
// 通用工具函数
// ============================================
const PXUtils = {
  // 格式化日期
  formatDate(date, format = 'YYYY-MM-DD HH:mm') {
    const d = new Date(date);
    const pad = n => String(n).padStart(2, '0');
    
    return format
      .replace('YYYY', d.getFullYear())
      .replace('MM', pad(d.getMonth() + 1))
      .replace('DD', pad(d.getDate()))
      .replace('HH', pad(d.getHours()))
      .replace('mm', pad(d.getMinutes()))
      .replace('ss', pad(d.getSeconds()));
  },
  
  // 相对时间
  timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return '刚刚';
    if (seconds < 3600) return Math.floor(seconds / 60) + '分钟前';
    if (seconds < 86400) return Math.floor(seconds / 3600) + '小时前';
    if (seconds < 604800) return Math.floor(seconds / 86400) + '天前';
    
    return this.formatDate(date, 'MM-DD');
  },
  
  // 生成唯一ID
  generateId(prefix = '') {
    return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  },
  
  // 防抖
  debounce(fn, delay = 300) {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },
  
  // 节流
  throttle(fn, delay = 300) {
    let last = 0;
    return function(...args) {
      const now = Date.now();
      if (now - last >= delay) {
        last = now;
        fn.apply(this, args);
      }
    };
  },
  
  // 复制到剪贴板
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      PXToast.success('已复制到剪贴板');
      return true;
    } catch {
      PXToast.error('复制失败');
      return false;
    }
  },
  
  // 下载文件
  downloadFile(content, filename, type = 'application/json') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  
  // 页面跳转
  navigateTo(url) {
    window.location.href = url;
  },
  
  // 检查登录并跳转
  requireAuth(redirectTo = 'auth.html') {
    if (!PXState.getAuth().isLoggedIn) {
      PXToast.warning('请先登录');
      setTimeout(() => {
        window.location.href = redirectTo;
      }, 500);
      return false;
    }
    return true;
  }
};

// 导出给全局使用
window.PX = {
  CONFIG: PX_CONFIG,
  Toast: PXToast,
  Loading: PXLoading,
  Api: PXApi,
  Preference: PXPreference,
  Button: PXButton,
  DemoBanner: PXDemoBanner,
  State: PXState,
  Utils: PXUtils
};

console.log('🪞 Mirror Desire Global Utils Loaded', PX_CONFIG.DEMO_MODE ? '(Demo Mode)' : '');

