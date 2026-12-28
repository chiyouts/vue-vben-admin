/**
 * 全能型权限指令
 * 支持多种权限控制行为和提示方式
 *
 * @example 简化写法
 * v-access:code="'edit'"
 * v-access:role="['admin', 'user']"
 *
 * @example 装饰形式
 * v-access.code.if="'edit'"       // 移除元素
 * v-access.code.show="'edit'"     // 隐藏元素
 * v-access.code.disabled="'edit'"  // 禁用元素
 * v-access.code.confirm="'edit'" // 禁止操作
 *
 * @example 配置对象
 * v-access:code="{ value: 'edit', behavior: 'disabled', tip: '需要编辑权限' }"
 */
import type { App, Directive, DirectiveBinding } from 'vue';

import { useTippy } from 'vue-tippy';

import { useAccess } from '@vben/access';
import { alert } from '@vben/common-ui';
import { useUserStore } from '@vben/stores';

// ==================== 类型定义 ====================

/**
 * 逻辑操作符
 */
export type PermissionOper = 'AND' | 'NOT' | 'OR';

/**
 * 行为模式
 * - if: 移除元素
 * - show: 隐藏元素 (display: none)
 * - disabled: 软禁用元素（保留 hover/focus，用于 tooltip）
 * - confirm: 元素可见但接管事件，点击后触发tip
 */
export type AccessBehavior = 'confirm' | 'disabled' | 'if' | 'show';

/**
 * 权限判断模式
 * - code: 使用权限码判断
 * - role: 使用角色判断
 * - auto: 根据 accessMode 和 arg 自动判断
 */
export type PermissionMode = 'auto' | 'code' | 'role';

/**
 * Tip 配置（支持 Tippy.js 所有配置）
 */
export interface TipConfig {
  content: string;
  title?: string; // 用于 alert 模式的标题
  theme?: '' | 'dark' | 'light';
  placement?:
    | 'bottom'
    | 'bottom-end'
    | 'bottom-start'
    | 'left'
    | 'left-end'
    | 'left-start'
    | 'right'
    | 'right-end'
    | 'right-start'
    | 'top'
    | 'top-end'
    | 'top-start';
  delay?: [number, number] | number;
  arrow?: boolean;
  trigger?: string;
  hideOnClick?: boolean;
  interactive?: boolean;
  animation?: 'fade' | 'perspective' | 'scale' | 'shift-away' | 'shift-toward';
  [key: string]: any;
}

type TipValue = false | string | TipConfig;

interface PermissionTippyInstance {
  destroy: () => void;
  setProps: (value: Record<string, any>) => void;
}

/**
 * 完整的权限配置对象
 */
export interface AccessConfig {
  value?: string | string[];
  mode?: PermissionMode;
  oper?: PermissionOper;
  behavior?: AccessBehavior;
  tip?: TipValue;
}

/**
 * 指令绑定值类型（支持多种写法）
 */
export type AccessBindingValue = AccessConfig | string | string[];

/**
 * 指令实例上下文
 */
export interface PermissionInstance {
  el: HTMLElement;
  config: AccessConfig;
  hasPermission: boolean;
  originalDisplay?: string;
}

/**
 * 扩展 HTMLElement 类型
 */
declare global {
  interface HTMLElement {
    _permission_instance?: PermissionInstance;
    _permission_processed?: boolean;
    _permission_disabled?: boolean;
    _permission_disabled_handler?: (e: Event) => void;
    _permission_confirm?: boolean;
    _permission_confirm_handler?: (e: Event) => void;
    _permission_tippy?: boolean;
    _permission_tippy_instance?: PermissionTippyInstance;
    _permission_had_disabled_class?: boolean;
    _permission_original_aria_disabled?: null | string;
    _permission_original_cursor?: string;
    _originalDisplay?: string;
    $tippy?: any;
    _tippy?: any;
  }
}

// ==================== 核心函数 ====================

const SOFT_DISABLED_EVENTS = ['click', 'keydown', 'mousedown', 'touchstart'];

function createTippyOptions(tip: TipValue) {
  const options: Record<string, any> =
    typeof tip === 'string' ? { content: tip } : { ...tip };

  if (!options.content) {
    options.content = null;
  }

  return options;
}

function shouldBlockSoftDisabledEvent(e: Event) {
  if (e.type !== 'keydown') {
    return true;
  }

  const { key } = e as KeyboardEvent;
  return key === ' ' || key === 'Enter' || key === 'Spacebar';
}

/**
 * 标准化绑定值
 */
function normalizeBinding(
  binding: DirectiveBinding<AccessBindingValue>,
): AccessConfig {
  const { value, arg, modifiers } = binding;

  // 从修饰符提取 behavior
  let behaviorFromModifier: AccessBehavior | undefined;
  if (modifiers.if) behaviorFromModifier = 'if';
  else if (modifiers.show) behaviorFromModifier = 'show';
  else if (modifiers.disabled) behaviorFromModifier = 'disabled';
  else if (modifiers.confirm) behaviorFromModifier = 'confirm';

  // 字符串值
  if (typeof value === 'string') {
    return {
      value,
      mode: (arg as PermissionMode) || 'auto',
      behavior: behaviorFromModifier || 'if',
      oper: 'OR',
    };
  }

  // 数组值
  if (Array.isArray(value)) {
    return {
      value,
      mode: (arg as PermissionMode) || 'auto',
      behavior: behaviorFromModifier || 'if',
      oper: 'OR',
    };
  }

  // 配置对象（装饰形式的 behavior 优先级更高）
  const config = value;
  return {
    mode: config.mode || (arg as PermissionMode) || 'auto',
    oper: config.oper || 'OR',
    behavior: behaviorFromModifier || config.behavior || 'if',
    ...config,
  };
}

/**
 * 检查权限
 */
function checkPermission(
  values: string[],
  mode: PermissionMode,
  oper: PermissionOper,
  bindingArg?: string,
): boolean {
  const userStore = useUserStore();
  const { accessMode, hasAccessByCodes, hasAccessByRoles } = useAccess();

  if (userStore.userInfo?.isSuper) {
    return true;
  }

  // 确定检查方法
  let checker: (vals: string[]) => boolean;

  if (mode === 'auto') {
    // auto 模式：根据 accessMode 和 arg 自动判断
    checker =
      accessMode.value === 'frontend' && bindingArg === 'role'
        ? hasAccessByRoles
        : hasAccessByCodes;
  } else {
    checker = mode === 'role' ? hasAccessByRoles : hasAccessByCodes;
  }

  // 执行逻辑判断
  const valuesArray = Array.isArray(values) ? values : [values];

  if (oper === 'AND') {
    // AND：所有权限都必须拥有
    return valuesArray.every((v) => checker([v]));
  }

  if (oper === 'NOT') {
    // NOT：不拥有这些权限
    return !checker(valuesArray);
  }

  // OR：拥有任意一个权限即可（默认行为）
  return checker(valuesArray);
}

/**
 * 应用 Tippy 提示
 */
function applyTippy(el: HTMLElement, tip: TipValue) {
  if (!tip) return;

  const tippyOptions = createTippyOptions(tip);

  if (el._permission_tippy_instance) {
    el._permission_tippy_instance.setProps(tippyOptions);
  } else {
    el._permission_tippy_instance = useTippy(el, tippyOptions);
  }

  el._permission_tippy = true;
}

/**
 * 移除 Tippy
 */
function removeTippy(el: HTMLElement) {
  if (el._permission_tippy_instance) {
    el._permission_tippy_instance.destroy();
    delete el._permission_tippy_instance;
  } else if (el._permission_tippy) {
    if (el.$tippy) {
      el.$tippy.destroy();
    } else if (el._tippy) {
      el._tippy.destroy();
    }
  }

  delete el._permission_tippy;
}

/**
 * 应用软禁用状态，保留 hover/focus 以支持 tooltip
 */
function applyDisabled(
  el: HTMLElement,
  _binding: DirectiveBinding,
  _vnode?: any,
) {
  if (el._permission_disabled) return;

  el._permission_disabled = true;
  el._permission_original_aria_disabled = el.getAttribute('aria-disabled');
  el._permission_had_disabled_class = el.classList.contains('is-disabled');
  el._permission_original_cursor = el.style.cursor;

  el.setAttribute('aria-disabled', 'true');
  el.dataset.accessDisabled = 'true';
  el.classList.add('is-disabled', 'is-access-disabled');
  el.style.cursor = 'not-allowed';

  const handler = (e: Event) => {
    if (!shouldBlockSoftDisabledEvent(e)) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  };

  SOFT_DISABLED_EVENTS.forEach((eventName) => {
    el.addEventListener(eventName, handler, true);
  });

  el._permission_disabled_handler = handler;
}

/**
 * 移除禁用状态
 */
function removeDisabled(
  el: HTMLElement,
  _binding: DirectiveBinding,
  _vnode?: any,
) {
  el._permission_disabled = false;

  if (el._permission_original_aria_disabled === null) {
    el.removeAttribute('aria-disabled');
  } else if (el._permission_original_aria_disabled !== undefined) {
    el.setAttribute('aria-disabled', el._permission_original_aria_disabled);
  }

  if (el._permission_had_disabled_class) {
    // 保留元素原有 disabled 类
  } else {
    el.classList.remove('is-disabled');
  }

  el.classList.remove('is-access-disabled');
  delete el.dataset.accessDisabled;

  if (el._permission_original_cursor === undefined) {
    el.style.removeProperty('cursor');
  } else {
    el.style.cursor = el._permission_original_cursor;
  }

  if (el._permission_disabled_handler) {
    SOFT_DISABLED_EVENTS.forEach((eventName) => {
      el.removeEventListener(eventName, el._permission_disabled_handler!, true);
    });
    delete el._permission_disabled_handler;
  }

  delete el._permission_had_disabled_class;
  delete el._permission_original_aria_disabled;
  delete el._permission_original_cursor;
}

/**
 * 应用事件拦截（confirm 模式）
 */
function applyConfirm(el: HTMLElement, tip?: TipValue) {
  el._permission_confirm = true;

  // 事件拦截处理器
  const handler = async (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    // 如果有 tip，显示 alert
    if (tip) {
      const message = typeof tip === 'string' ? tip : tip.content || '无权限';
      const title = typeof tip === 'string' ? '警告' : tip.title || '警告';

      await alert({
        content: message,
        overlayBlur: 5,
        title,
        icon: 'error',
        centered: false,
        bordered: false,
      });
    }

    return false;
  };

  // 拦截所有交互事件
  ['click', 'mousedown', 'touchstart'].forEach((eventName) => {
    el.addEventListener(eventName, handler, true);
  });

  el._permission_confirm_handler = handler;
}

/**
 * 移除事件拦截
 */
function removeConfirm(el: HTMLElement) {
  el._permission_confirm = false;
  el.style.cursor = '';
  el.style.opacity = '';

  const handler = el._permission_confirm_handler;
  if (handler) {
    ['click', 'mousedown', 'touchstart'].forEach((eventName) => {
      el.removeEventListener(eventName, handler, true);
    });
    delete el._permission_confirm_handler;
  }
}

/**
 * 应用无权限行为
 */
function applyBehavior(
  el: HTMLElement,
  behavior: AccessBehavior,
  tip?: TipValue,
  binding?: DirectiveBinding,
  vnode?: any,
) {
  switch (behavior) {
    case 'confirm': {
      // 接管事件（使用 alert，不应用 tippy）
      applyConfirm(el, tip);
      break;
    }
    case 'disabled': {
      // disabled 模式下使用软禁用，避免破坏 tooltip 的 hover/focus
      if (binding) {
        applyDisabled(el, binding, vnode);
      }
      if (tip) {
        applyTippy(el, tip);
      }
      break;
    }
    case 'if': {
      // 移除元素
      el.remove();
      break;
    }
    case 'show': {
      // 隐藏元素（保存原始 display 值）
      if (!el._originalDisplay) {
        const computed = window.getComputedStyle(el);
        el._originalDisplay = computed.display;
      }
      el.style.display = 'none';
      break;
    }
  }
}

/**
 * 恢复元素（有权限时）
 */
function restoreBehavior(
  el: HTMLElement,
  behavior: AccessBehavior,
  binding?: DirectiveBinding,
  vnode?: any,
) {
  switch (behavior) {
    case 'confirm': {
      // 移除事件拦截（confirm 模式下不使用 tippy）
      removeConfirm(el);
      break;
    }
    case 'disabled': {
      // 取消禁用
      if (binding) {
        removeDisabled(el, binding, vnode);
      }
      removeTippy(el);
      break;
    }
    case 'show': {
      // 恢复显示
      const originalDisplay = el._originalDisplay || '';
      el.style.display = originalDisplay;
      delete el._originalDisplay;
      break;
    }
  }
}

/**
 * 判断两个配置是否相等
 */
function isEqualConfig(a: AccessConfig, b: AccessConfig): boolean {
  return (
    JSON.stringify(a.value) === JSON.stringify(b.value) &&
    a.mode === b.mode &&
    a.oper === b.oper &&
    a.behavior === b.behavior &&
    JSON.stringify(a.tip) === JSON.stringify(b.tip)
  );
}

/**
 * 创建权限实例
 */
function createPermissionInstance(
  el: HTMLElement,
  binding: DirectiveBinding<AccessBindingValue>,
): PermissionInstance {
  const config = normalizeBinding(binding);

  return {
    el,
    config,
    hasPermission: false,
  };
}

/**
 * 检查并应用权限
 */
function checkAndApplyPermission(
  instance: PermissionInstance,
  binding: DirectiveBinding,
  vnode?: any,
) {
  const { el, config } = instance;
  const { value, mode = 'auto', oper = 'OR', behavior = 'if', tip } = config;

  // 没有配置权限值，默认有权限
  if (!value) {
    instance.hasPermission = true;
    return;
  }

  // 检查权限
  const values = Array.isArray(value) ? value : [value];
  const hasPermission = checkPermission(
    values,
    mode,
    oper,
    binding.arg as string,
  );
  instance.hasPermission = hasPermission;

  if (hasPermission) {
    // 有权限：恢复元素（如果之前被处理过）
    if (el._permission_processed) {
      restoreBehavior(el, behavior, binding, vnode);
      el._permission_processed = false;
    }
  } else {
    // 无权限：应用行为
    if (!el._permission_processed) {
      applyBehavior(el, behavior, tip, binding, vnode);
      el._permission_processed = true;
    }
  }
}

/**
 * 清理实例
 */
function cleanupInstance(
  instance: PermissionInstance,
  binding?: DirectiveBinding,
  vnode?: any,
) {
  const { el } = instance;

  removeTippy(el);
  removeConfirm(el);
  if (binding) {
    removeDisabled(el, binding, vnode);
  }

  delete el._permission_instance;
  delete el._permission_processed;
}

// ==================== 指令定义 ====================

const accessDirective: Directive<HTMLElement, AccessBindingValue> = {
  mounted(el, binding, vnode) {
    const instance = createPermissionInstance(el, binding);
    el._permission_instance = instance;
    checkAndApplyPermission(instance, binding, vnode);
  },

  updated(el, binding, vnode) {
    const instance = el._permission_instance;
    if (!instance) return;

    // 重新解析配置
    const newConfig = normalizeBinding(binding);

    // 配置未变化，跳过
    if (isEqualConfig(instance.config, newConfig)) {
      return;
    }

    // 先恢复元素
    if (el._permission_processed) {
      restoreBehavior(el, instance.config.behavior || 'if', binding, vnode);
      el._permission_processed = false;
    }

    // 更新配置并重新检查
    instance.config = newConfig;
    checkAndApplyPermission(instance, binding, vnode);
  },

  unmounted(el, binding, vnode) {
    const instance = el._permission_instance;
    if (!instance) return;

    cleanupInstance(instance, binding, vnode);
  },
};

/**
 * 注册权限指令
 */
export function registerAccessDirective(app: App) {
  app.directive('access', accessDirective);
}
