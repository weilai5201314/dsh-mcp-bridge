/**
 * Browser & Desktop client half of @local/dsh-mcp-bridge.
 *
 * Uses DSH's native `@deepseek-ai/dsh-client-ui-primitives/client` (`Menu`,
 * `IconChevronDownOutlineRegular`, `PermissionIcon*Regular`, `StateDot`) so all
 * dropdown menus, checkmarks, search inputs, and status indicators match the
 * native DSH interface seamlessly.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-mcp-bridge',
  factory(require) {
    const React = require('react');
    const Primitives = require('@deepseek-ai/dsh-client-ui-primitives/client');
    const h = React.createElement;

    const {
      Menu,
      Button,
      Switch,
      Tag,
      IconChevronDownOutlineRegular,
      IconChevronRightOutlineRegular,
      IconCloseOutlineRegular,
      PermissionIconReadOnlyRegular,
      PermissionIconWorkspaceWriteRegular,
      PermissionIconFullAccessRegular,
      StateDot,
    } = Primitives;

    const NS = 'dshMcpBridge';
    const PANEL_ID = 'dsh-mcp-bridge';
    const CHAT_SLOT = 'dsh-mcp-bridge.chat.conversation';

    const STRINGS = {
      zh: {
        panel: '外部桥接',
        title: '外部 Agent 桥接台',
        subtitle: '登记外部 MCP 调用方、分配模型与权限档位，并在右侧实时查看或接管外部会话。',
        refresh: '刷新',
        globalEnable: '外部接入已开启',
        globalPaused: '外部接入已暂停',
        globalSwitchLabel: '切换外部接入开关',
        details: '详情',
        collapse: '收起',
        summaryEnabled: '已启用',
        summaryEmpty: '暂无登记',
        summaryNoSessions: '暂无会话',
        summaryFollowDefault: '跟随默认',
        permShort: '权限',
        agentIdLabel: '标识',
        defaultsTitle: '默认接入设置（新外部 Agent 兜底）',
        defaultModelMode: '默认模型策略',
        syncDshModel: '同步 DSH 新窗口默认',
        customModel: '单独指定外部默认模型',
        provider: '供应商',
        model: '模型',
        searchModel: '搜索模型...',
        clearSearch: '清除搜索',
        noMatchingModel: '无匹配模型',
        effort: '推理强度',
        effortDefault: '模型默认',
        noEfforts: '无可选推理强度',
        defaultPerm: '默认权限档位',
        syncDshPerm: '同步 DSH 新窗口默认',
        permReadOnly: '仅可查看',
        permWorkspaceWrite: '工作区内修改',
        permFullAccess: '完全权限',
        agentsTitle: '已登记的外部 Agent',
        agentsEmpty: '尚无外部 Agent 连入。任何外部智能体通过 MCP 连接握手时会自动登记在此处。',
        followTopModel: '跟随顶部默认模型',
        customAgentModel: '单独指定模型',
        followTopPerm: '跟随顶部默认权限',
        callsCount: '累计调用',
        lastActive: '最近活跃',
        agentEnabled: '已启用',
        agentDisabled: '已停用',
        removeAgent: '移除登记',
        sessionsTitle: '外部调用会话记录',
        sessionsEmpty: '暂无外部调用会话。外部智能体发起任务后，会话将显示在此处（不会混入主侧栏列表）。',
        clearFinished: '清理已结束会话',
        statusRunning: '运行中',
        statusCompleted: '已完成',
        statusError: '异常',
        deleteSession: '删除',
        turnsUnit: '轮',
        openInMain: '在主窗口打开',
        closeDrawer: '关闭右侧对话',
        callerLabel: '调用方',
        cwdLabel: '目录',
        loading: '正在读取桥接状态...',
        chatError: '无法加载该会话的对话记录（可能已被移除）。',
      },
      en: {
        panel: 'Bridge',
        title: 'External Agent Bridge',
        subtitle: 'Auto-register external MCP agents, manage per-agent models and permissions, and inspect external sessions in a split native chat view.',
        refresh: 'Refresh',
        globalEnable: 'External Access On',
        globalPaused: 'External Access Paused',
        globalSwitchLabel: 'Toggle external bridge access',
        details: 'Details',
        collapse: 'Collapse',
        summaryEnabled: 'Enabled',
        summaryEmpty: 'None',
        summaryNoSessions: 'None',
        summaryFollowDefault: 'Default',
        permShort: 'Permission',
        agentIdLabel: 'ID',
        defaultsTitle: 'Default Settings (Fallback for New Agents)',
        defaultModelMode: 'Default Model Mode',
        syncDshModel: 'Sync with DSH Default',
        customModel: 'Custom External Default Model',
        provider: 'Provider',
        model: 'Model',
        searchModel: 'Search models...',
        clearSearch: 'Clear search',
        noMatchingModel: 'No matching models',
        effort: 'Reasoning Effort',
        effortDefault: 'Model Default',
        noEfforts: 'No adjustable effort',
        defaultPerm: 'Default Permission',
        syncDshPerm: 'Sync with DSH Default',
        permReadOnly: 'Read Only',
        permWorkspaceWrite: 'Workspace Write',
        permFullAccess: 'Full Access',
        agentsTitle: 'Registered External Agents',
        agentsEmpty: 'No external agents registered yet. Any MCP client connecting to dsh-mcp-bridge will auto-register on handshake.',
        followTopModel: 'Follow Top Default Model',
        customAgentModel: 'Override Model',
        followTopPerm: 'Follow Top Default Permission',
        callsCount: 'Calls',
        lastActive: 'Last active',
        agentEnabled: 'Enabled',
        agentDisabled: 'Disabled',
        removeAgent: 'Remove entry',
        sessionsTitle: 'External Call Sessions',
        sessionsEmpty: 'No external sessions yet. Calls made by external agents appear here without cluttering the main sidebar.',
        clearFinished: 'Clear Finished',
        statusRunning: 'Running',
        statusCompleted: 'Completed',
        statusError: 'Error',
        deleteSession: 'Delete',
        turnsUnit: 'turns',
        openInMain: 'Open in Main',
        closeDrawer: 'Close Split Chat',
        callerLabel: 'Caller',
        cwdLabel: 'CWD',
        loading: 'Loading bridge state...',
        chatError: 'Could not open this session transcript (it may have been deleted).',
      },
    };

    const CSS = `
.dmb-shell {
  --dmb-canvas: var(--dsw-alias-bg-base, #ffffff);
  --dmb-section-bg: var(--dsw-static-neutral-bluish-55, #f4f6f9);
  --dmb-section-border: rgba(15, 23, 42, 0.11);
  --dmb-item-bg: #ffffff;
  --dmb-item-hover-bg: #fafcff;
  --dmb-item-selected-bg: rgba(59, 130, 246, 0.06);
  --dmb-item-border: rgba(15, 23, 42, 0.13);
  --dmb-item-hover-border: rgba(15, 23, 42, 0.25);
  --dmb-item-shadow: 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 5px rgba(15, 23, 42, 0.03);
  --dmb-item-hover-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
  --dmb-divider: rgba(15, 23, 42, 0.08);
  --dmb-control-bg: #ffffff;
  --dmb-control-inset-bg: #f6f8fb;
  --dmb-control-hover-bg: #eef2f7;
  --dmb-control-border: rgba(15, 23, 42, 0.16);
  --dmb-control-hover-border: rgba(15, 23, 42, 0.28);
  --dmb-control-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  --dmb-badge-bg: #ebf0f7;
  --dmb-badge-border: rgba(15, 23, 42, 0.14);
  --dmb-count-bg: rgba(15, 23, 42, 0.07);
  --dmb-count-border: rgba(15, 23, 42, 0.11);
  --dmb-success-fg: #15803d;
  --dmb-success-bg: rgba(22, 163, 74, 0.10);
  --dmb-success-hover-bg: rgba(22, 163, 74, 0.17);
  --dmb-success-border: rgba(22, 163, 74, 0.36);
  --dmb-warn-fg: #b45309;
  --dmb-warn-bg: rgba(217, 119, 6, 0.10);
  --dmb-warn-hover-bg: rgba(217, 119, 6, 0.17);
  --dmb-warn-border: rgba(217, 119, 6, 0.38);
  --dmb-danger-fg: #dc2626;
  --dmb-danger-bg: #ffffff;
  --dmb-danger-soft-bg: rgba(220, 38, 38, 0.08);
  --dmb-danger-hover-bg: rgba(220, 38, 38, 0.10);
  --dmb-danger-border: rgba(220, 38, 38, 0.28);
  --dmb-danger-hover-border: rgba(220, 38, 38, 0.48);
  --dmb-running-bg: rgba(59, 130, 246, 0.10);
  --dmb-running-border: rgba(59, 130, 246, 0.38);
  --dmb-focus-ring: rgba(59, 130, 246, 0.18);

  height: 100%;
  width: 100%;
  display: flex;
  overflow: hidden;
  background: var(--dmb-canvas);
  color: var(--dsw-alias-label-primary);
  box-sizing: border-box;
}

body[data-ds-dark-theme] .dmb-shell {
  --dmb-canvas: var(--dsw-alias-bg-base, #151517);
  --dmb-section-bg: var(--dsw-alias-bg-layer-1, #232324);
  --dmb-section-border: rgba(255, 255, 255, 0.08);
  --dmb-item-bg: var(--dsw-alias-bg-base, #151517);
  --dmb-item-hover-bg: #1c1d20;
  --dmb-item-selected-bg: rgba(77, 107, 254, 0.14);
  --dmb-item-border: rgba(255, 255, 255, 0.10);
  --dmb-item-hover-border: rgba(255, 255, 255, 0.22);
  --dmb-item-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
  --dmb-item-hover-shadow: 0 2px 8px rgba(0, 0, 0, 0.32);
  --dmb-divider: rgba(255, 255, 255, 0.08);
  --dmb-control-bg: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2, #353638));
  --dmb-control-inset-bg: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2, #353638));
  --dmb-control-hover-bg: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.11));
  --dmb-control-border: rgba(255, 255, 255, 0.13);
  --dmb-control-hover-border: rgba(255, 255, 255, 0.24);
  --dmb-control-shadow: none;
  --dmb-badge-bg: var(--dsw-alias-bg-layer-2, #2c2c2e);
  --dmb-badge-border: rgba(255, 255, 255, 0.15);
  --dmb-count-bg: var(--dsw-alias-bg-layer-2, #2c2c2e);
  --dmb-count-border: rgba(255, 255, 255, 0.12);
  --dmb-success-fg: var(--dsw-alias-state-success-primary, #4ade80);
  --dmb-success-bg: rgba(34, 197, 94, 0.12);
  --dmb-success-hover-bg: rgba(34, 197, 94, 0.20);
  --dmb-success-border: rgba(34, 197, 94, 0.40);
  --dmb-warn-fg: var(--dsw-alias-state-warn-primary, #fbbf24);
  --dmb-warn-bg: rgba(245, 158, 11, 0.12);
  --dmb-warn-hover-bg: rgba(245, 158, 11, 0.20);
  --dmb-warn-border: rgba(245, 158, 11, 0.42);
  --dmb-danger-fg: var(--dsw-alias-state-error-primary, #f87171);
  --dmb-danger-bg: rgba(239, 68, 68, 0.08);
  --dmb-danger-soft-bg: rgba(239, 68, 68, 0.14);
  --dmb-danger-hover-bg: rgba(239, 68, 68, 0.18);
  --dmb-danger-border: rgba(239, 68, 68, 0.32);
  --dmb-danger-hover-border: rgba(239, 68, 68, 0.50);
  --dmb-running-bg: rgba(77, 107, 254, 0.16);
  --dmb-running-border: rgba(77, 107, 254, 0.46);
  --dmb-focus-ring: rgba(77, 107, 254, 0.28);
}

.dmb-left { flex: 1 1 auto; min-width: 360px; height: 100%; overflow-y: auto; box-sizing: border-box; padding: 24px 28px 44px; }
.dmb-left-inner { max-width: 920px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
.dmb-resizer { flex: 0 0 5px; cursor: col-resize; background: transparent; border-left: 1px solid var(--dmb-section-border); transition: background 120ms ease; }
.dmb-resizer:hover, .dmb-resizer-active { background: var(--dsw-alias-brand-primary); }
.dmb-right { flex: 0 0 auto; height: 100%; display: flex; flex-direction: column; overflow: hidden; background: var(--dmb-canvas); }
.dmb-right-header { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--dmb-section-border); background: var(--dmb-section-bg); }
.dmb-right-meta { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dmb-right-title { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dmb-right-sub { font-size: 12px; color: var(--dsw-alias-label-secondary); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dmb-right-actions { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; }
.dmb-right-body { flex: 1 1 auto; min-height: 0; position: relative; display: flex; flex-direction: column; overflow: hidden; }
.dmb-right-body > * { flex: 1 1 auto; min-height: 0; height: 100%; }

.dmb-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
.dmb-title { margin: 0; font-size: 20px; font-weight: 600; line-height: 1.3; }
.dmb-sub { margin: 4px 0 0; font-size: 13px; color: var(--dsw-alias-label-secondary); }
.dmb-head-controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dmb-global-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 8px 0 11px;
  border-radius: var(--dsw-radius-sm, 8px);
  border: 1px solid var(--dmb-control-border);
  background: var(--dmb-control-bg);
  box-shadow: var(--dmb-control-shadow);
  font-size: 12.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  box-sizing: border-box;
}
.dmb-global-toggle-label { white-space: nowrap; }

.dmb-card { background: var(--dmb-section-bg); border: 1px solid var(--dmb-section-border); border-radius: 14px; padding: 15px 18px 16px; display: flex; flex-direction: column; gap: 14px; transition: padding 140ms ease; }
.dmb-card-collapsed { padding: 11px 16px; gap: 0; }
.dmb-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; min-width: 0; }
.dmb-card-actions { flex: none; display: inline-flex; align-items: center; gap: 6px; }
.dmb-section-toggle {
  appearance: none;
  background: transparent;
  border: none;
  padding: 3px 6px;
  margin: -3px -6px;
  border-radius: 8px;
  flex: 1 1 auto;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  text-align: left;
  color: inherit;
  font: inherit;
  outline: none;
  transition: background 120ms ease;
}
.dmb-section-toggle:hover { background: var(--dmb-control-hover-bg); }
.dmb-section-toggle:focus-visible { box-shadow: 0 0 0 2px var(--dmb-focus-ring); }
.dmb-section-chevron {
  flex: none;
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-label-secondary);
  transition: transform 150ms ease;
}
.dmb-section-chevron-collapsed { transform: rotate(-90deg); }
.dmb-card-title { margin: 0; font-size: 14.5px; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; flex: none; }
.dmb-section-summary { display: inline-flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; margin-left: 2px; }
.dmb-summary-ellipsis { font-size: 12px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.dmb-tag-inline { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; flex: none; }
.dmb-count { font-size: 11.5px; font-weight: 600; padding: 1px 8px; border-radius: 999px; background: var(--dmb-count-bg); color: var(--dsw-alias-label-secondary); border: 1px solid var(--dmb-count-border); }

.dmb-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr)); gap: 11px; }
.dmb-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.dmb-field-label { font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-secondary); }

/* Native DSH Menu Trigger matching ui-permission-presets selector */
.dmb-menu-anchor { display: flex; width: 100%; min-width: 0; }
.dmb-selector {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  height: 34px;
  padding: 0 12px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 1px solid var(--dmb-control-border);
  background: var(--dmb-control-bg);
  box-shadow: var(--dmb-control-shadow);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  outline: none;
  transition: background 120ms ease, border-color 120ms ease, box-shadow 120ms ease;
}
.dmb-agent-row .dmb-selector {
  background: var(--dmb-control-inset-bg);
  box-shadow: none;
}
.dmb-selector:hover:not(:disabled) {
  background: var(--dmb-control-hover-bg);
  border-color: var(--dmb-control-hover-border);
}
.dmb-selector[aria-expanded="true"] {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px var(--dmb-focus-ring);
}
.dmb-selector:focus-visible {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px var(--dmb-focus-ring);
}
.dmb-selector:disabled {
  color: var(--dsw-alias-label-dimmed, var(--dsw-alias-state-idle-primary));
  cursor: default;
  opacity: 0.65;
}
.dmb-selector-content {
  min-width: 0;
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  overflow: hidden;
}
.dmb-selector-icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  color: var(--dsw-alias-label-secondary);
}
.dmb-selector-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dmb-chevron {
  flex: none;
  display: inline-flex;
  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-secondary));
  transition: transform 120ms ease;
}
.dmb-chevron-open {
  transform: rotate(180deg);
}

.dmb-btn { height: 30px; padding: 0 11px; border-radius: var(--dsw-radius-md, 8px); border: 1px solid var(--dmb-control-border); background: var(--dmb-control-bg); box-shadow: var(--dmb-control-shadow); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; transition: background 120ms ease, border-color 120ms ease; }
.dmb-btn:hover:not(:disabled) { background: var(--dmb-control-hover-bg); border-color: var(--dmb-control-hover-border); }
.dmb-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.dmb-btn-danger { color: var(--dmb-danger-fg); background: var(--dmb-danger-bg); border-color: var(--dmb-danger-border); }
.dmb-btn-danger:hover:not(:disabled) { background: var(--dmb-danger-hover-bg); border-color: var(--dmb-danger-hover-border); }
.dmb-btn-toggle-on { background: var(--dmb-success-bg); border-color: var(--dmb-success-border); color: var(--dmb-success-fg); font-weight: 600; box-shadow: none; }
.dmb-btn-toggle-on:hover:not(:disabled) { background: var(--dmb-success-hover-bg); border-color: var(--dmb-success-border); }
.dmb-btn-toggle-off { background: var(--dmb-warn-bg); border-color: var(--dmb-warn-border); color: var(--dmb-warn-fg); font-weight: 600; box-shadow: none; }
.dmb-btn-toggle-off:hover:not(:disabled) { background: var(--dmb-warn-hover-bg); border-color: var(--dmb-warn-border); }

.dmb-btn-danger-ghost { color: var(--dmb-danger-fg) !important; }
.dmb-btn-danger-ghost:hover:not(:disabled) { background: var(--dmb-danger-hover-bg) !important; }
.dmb-btn-danger-outline { color: var(--dmb-danger-fg) !important; }
.dmb-detail-btn { color: var(--dsw-alias-label-secondary) !important; font-weight: 500; gap: 3px; }
.dmb-detail-btn-open { background: var(--dmb-count-bg) !important; color: var(--dsw-alias-label-primary) !important; }
.dmb-detail-chevron { display: inline-flex; align-items: center; opacity: 0.75; }

.dmb-agent-list { display: flex; flex-direction: column; gap: 10px; }
.dmb-agent-row { border: 1px solid var(--dmb-item-border); border-radius: 11px; padding: 11px 14px; background: var(--dmb-item-bg); box-shadow: var(--dmb-item-shadow); display: flex; flex-direction: column; transition: border-color 120ms ease, box-shadow 120ms ease; }
.dmb-agent-row:hover { border-color: var(--dmb-item-hover-border); }
.dmb-agent-row-disabled { border-style: dashed; }
.dmb-agent-summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; }
.dmb-agent-info { min-width: 0; flex: 1 1 auto; display: flex; flex-direction: column; gap: 4px; cursor: pointer; }
.dmb-agent-title-line { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.dmb-agent-name { font-size: 13.5px; font-weight: 600; color: var(--dsw-alias-label-primary); line-height: 1.3; }
.dmb-agent-summary-line { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px; color: var(--dsw-alias-label-secondary); line-height: 1.4; }
.dmb-agent-summary-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dmb-agent-controls { flex: none; display: inline-flex; align-items: center; gap: 8px; }
.dmb-agent-detail { display: flex; flex-direction: column; gap: 11px; padding-top: 12px; margin-top: 11px; border-top: 1px solid var(--dmb-divider); }
.dmb-agent-detail-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--dmb-divider); }
.dmb-meta-text { font-size: 12px; color: var(--dsw-alias-label-secondary); }

.dmb-session-list { display: flex; flex-direction: column; gap: 10px; }
.dmb-session-row { border: 1px solid var(--dmb-item-border); border-radius: 11px; padding: 12px 15px; background: var(--dmb-item-bg); box-shadow: var(--dmb-item-shadow); cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 12px; transition: border-color 120ms ease, background 120ms ease, box-shadow 120ms ease; }
.dmb-session-row:hover { background: var(--dmb-item-hover-bg); border-color: var(--dmb-item-hover-border); box-shadow: var(--dmb-item-hover-shadow); }
.dmb-session-row-selected { border-color: var(--dsw-alias-brand-primary); background: var(--dmb-item-selected-bg); box-shadow: 0 0 0 1px var(--dsw-alias-brand-primary); }
.dmb-session-row-selected:hover { border-color: var(--dsw-alias-brand-primary); background: var(--dmb-item-selected-bg); }
.dmb-session-main { min-width: 0; flex: 1 1 auto; display: flex; flex-direction: column; gap: 5px; }
.dmb-session-title-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dmb-session-title { font-size: 13.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dmb-session-tags { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.dmb-pill { font-size: 11.5px; font-weight: 500; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--dmb-count-border); background: var(--dmb-count-bg); white-space: nowrap; display: inline-flex; align-items: center; gap: 5px; }
.dmb-pill-running { color: var(--dsw-alias-brand-primary); background: var(--dmb-running-bg); border-color: var(--dmb-running-border); font-weight: 600; }
.dmb-pill-completed { color: var(--dmb-success-fg); background: var(--dmb-success-bg); border-color: var(--dmb-success-border); }
.dmb-pill-error { color: var(--dmb-danger-fg); background: var(--dmb-danger-soft-bg); border-color: var(--dmb-danger-border); }
.dmb-empty { font-size: 12.5px; color: var(--dsw-alias-label-secondary); line-height: 1.5; padding: 6px 0; }
.dmb-error-banner { font-size: 12.5px; color: var(--dmb-danger-fg); background: var(--dmb-danger-soft-bg); padding: 9px 13px; border-radius: 9px; border: 1px solid var(--dmb-danger-border); }
`;

    async function callBridgeApi(method, payload) {
      const transportFetch = (typeof window !== 'undefined' && window.__DSH_TRANSPORT__ && window.__DSH_TRANSPORT__.fetch)
        ? window.__DSH_TRANSPORT__.fetch
        : globalThis.fetch.bind(globalThis);
      const response = await transportFetch('api/dsh-mcp-bridge', {
        method,
        headers: method === 'POST' ? { 'content-type': 'application/json' } : {},
        ...(method === 'POST' ? { body: JSON.stringify(payload || {}) } : {}),
      });
      const json = await response.json();
      if (!response.ok || !json || json.ok !== true) {
        throw new Error((json && json.error) || `Bridge request failed (${response.status})`);
      }
      return json;
    }

    function cleanDisplayText(text) {
      return String(text || '').replace(/\u00B7/g, ' - ');
    }

    function formatVersionTag(ver) {
      const raw = String(ver || '').trim();
      if (!raw) return '';
      return raw.replace(/^v+/i, 'v').startsWith('v') ? raw.replace(/^v+/i, 'v') : `v${raw}`;
    }

    function effortsOf(modelObj) {
      const reasoning = modelObj && modelObj.reasoning;
      if (!reasoning || !Array.isArray(reasoning.efforts)) return [];
      return reasoning.efforts.map((e) => ({ id: String(e.id), name: cleanDisplayText(e.name || e.id) }));
    }

    function permissionIconElement(presetId) {
      if (presetId === 'read-only' && PermissionIconReadOnlyRegular) {
        return h(PermissionIconReadOnlyRegular, null);
      }
      if (presetId === 'workspace-write' && PermissionIconWorkspaceWriteRegular) {
        return h(PermissionIconWorkspaceWriteRegular, null);
      }
      if (presetId === 'danger-full-access' && PermissionIconFullAccessRegular) {
        return h(PermissionIconFullAccessRegular, null);
      }
      return null;
    }

    function formatPermissionLabel(presetId, t) {
      if (presetId === 'read-only') return t('permReadOnly');
      if (presetId === 'workspace-write') return t('permWorkspaceWrite');
      if (presetId === 'danger-full-access') return t('permFullAccess');
      return cleanDisplayText(presetId || '');
    }

    function formatRouteLabel(groups, sel) {
      if (!sel || !sel.provider || !sel.model) return '-';
      const group = (groups || []).find((g) => g.id === sel.provider);
      const model = group && (group.models || []).find((m) => m.id === sel.model);
      const pName = cleanDisplayText(group ? group.name : sel.provider);
      const mName = cleanDisplayText(model ? model.name : sel.model);
      const eff = sel.reasoningEffort ? ` (${sel.reasoningEffort})` : '';
      return `${pName} / ${mName}${eff}`;
    }

    function formatTimeAgo(iso) {
      if (!iso) return '-';
      const date = new Date(iso);
      if (Number.isNaN(date.getTime())) return '-';
      const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
      if (diffSec < 60) return `${diffSec}s`;
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
      return `${date.getMonth() + 1}-${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    function formatDuration(ms) {
      const n = Number(ms) || 0;
      if (n <= 0) return '';
      if (n < 1000) return `${n}ms`;
      return `${(n / 1000).toFixed(1)}s`;
    }

    /**
     * Reusable native DSH dropdown selector powered by `@deepseek-ai/dsh-client-ui-primitives` Menu.
     * Supports checkmarks, optional leading icons, and optional live search filtering.
     */
    function NativeMenuSelect({
      value,
      options,
      disabled,
      onSelect,
      searchable,
      searchPlaceholder,
      clearSearchLabel,
      emptySearchMessage,
      ariaLabel,
    }) {
      const [open, setOpen] = React.useState(false);
      const [query, setQuery] = React.useState('');

      React.useEffect(() => {
        if (!open) setQuery('');
      }, [open]);

      React.useEffect(() => {
        if (disabled && open) setOpen(false);
      }, [disabled, open]);

      const safeOptions = options || [];
      const selectedOption = safeOptions.find((opt) => opt.type === undefined && opt.id === value);
      const displayLabel = selectedOption
        ? selectedOption.triggerLabel || selectedOption.label
        : (safeOptions[0] && (safeOptions[0].triggerLabel || safeOptions[0].label)) || '';
      const displayIcon = selectedOption ? selectedOption.icon : undefined;

      const normalizedQuery = query.trim().toLowerCase();
      const filteredItems = React.useMemo(() => {
        if (!searchable || !normalizedQuery) return safeOptions;
        return safeOptions.filter((item) => {
          if (item.type === 'separator' || item.type === 'label') return false;
          const haystack = `${item.searchText || ''} ${typeof item.label === 'string' ? item.label : ''} ${item.id || ''}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        });
      }, [safeOptions, searchable, normalizedQuery]);

      const selectableCount = safeOptions.filter((item) => item.type === undefined).length;
      const enableSearch = Boolean(searchable && selectableCount > 5);

      return h(Menu, {
        open,
        onClose: () => setOpen(false),
        portal: true,
        minWidthFromAnchor: true,
        align: 'start',
        className: 'dmb-menu-anchor',
        selectedId: value,
        items: filteredItems,
        maxVisibleRows: 12,
        ...(enableSearch
          ? {
              search: {
                label: searchPlaceholder || 'Search...',
                clearLabel: clearSearchLabel || 'Clear',
                value: query,
                onChange: setQuery,
                emptyMessage: emptySearchMessage || 'No matches',
                skipAutoFocusOnTouch: true,
              },
            }
          : {}),
        onSelect: (id) => {
          setOpen(false);
          if (id !== value) onSelect(id);
        },
        anchor: h('button', {
          type: 'button',
          className: 'dmb-selector',
          'aria-label': ariaLabel,
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          disabled: Boolean(disabled || selectableCount === 0),
          onClick: () => setOpen((prev) => !prev),
        },
        h('span', { className: 'dmb-selector-content' },
          displayIcon ? h('span', { className: 'dmb-selector-icon', 'aria-hidden': 'true' }, displayIcon) : null,
          h('span', { className: 'dmb-selector-text', title: typeof displayLabel === 'string' ? displayLabel : undefined }, displayLabel)),
        h('span', { className: `dmb-chevron ${open ? 'dmb-chevron-open' : ''}`, 'aria-hidden': 'true' },
          IconChevronDownOutlineRegular ? h(IconChevronDownOutlineRegular, null) : '▾')),
      });
    }

    function BridgeIcon({ size, active }) {
      const stroke = active ? 'var(--dsw-alias-brand-primary)' : 'currentColor';
      return h(
        'svg',
        {
          viewBox: '0 0 36 36',
          width: size,
          height: size,
          fill: 'none',
          'aria-hidden': 'true',
          style: { display: 'block', flex: 'none' },
        },
        h('rect', { x: 5, y: 7.5, width: 10.5, height: 21, rx: 2.8, stroke, strokeWidth: 2.3 }),
        h('rect', { x: 20.5, y: 7.5, width: 10.5, height: 21, rx: 2.8, stroke, strokeWidth: 2.3 }),
        h('path', {
          d: 'M15.5 14.5H20.5M15.5 21.5H20.5',
          stroke: 'var(--dsw-alias-brand-primary)',
          strokeWidth: 2.5,
          strokeLinecap: 'round',
        }),
        h('circle', { cx: 10.2, cy: 14.5, r: 1.8, fill: 'var(--dsw-alias-brand-primary)' }),
        h('circle', { cx: 25.8, cy: 21.5, r: 1.8, fill: 'var(--dsw-alias-brand-primary)' }),
      );
    }

    class ChatErrorBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { hasError: false };
      }
      static getDerivedStateFromError() {
        return { hasError: true };
      }
      componentDidUpdate(prevProps) {
        if (prevProps.sessionId !== this.props.sessionId && this.state.hasError) {
          this.setState({ hasError: false });
        }
      }
      render() {
        if (this.state.hasError) {
          return h('div', { style: { padding: '24px' }, className: 'dmb-empty' }, this.props.fallbackText);
        }
        return this.props.children;
      }
    }

    function FixedChatConversationView(props) {
      return props.renderSlot('conversation.session', { view: 'chat' });
    }

    function createEmbeddedConversationPanel(ctx) {
      return function EmbeddedConversationPanel(props) {
        const { sessionId, useSession, useConversation, useSessions, renderFactorySlot } = props;
        const session = useSession((value) => value);
        const conversation = useConversation((value) => value);
        const active = conversation.activeTargets.size > 0
          || (!session.blank && !session.awaitingFirstTurn)
          || session.running;
        const shellPhase = active ? 'active' : session.promptAttempted ? 'engaging' : 'blank';
        const summaryBlank = useSessions((st) => st.byId[sessionId] && st.byId[sessionId].blank);
        const settling = shellPhase === 'blank' && session.openState === 'loading' && summaryBlank !== true;
        const hero = shellPhase === 'blank' && (session.openState === 'open' || summaryBlank === true);
        const phase = settling ? 'settling' : hero ? 'hero' : 'active';
        const openWorkspace = (workspaceId, adopt) => {
          const ws = ctx.get('uiWorkspace');
          if (ws && typeof ws.openWorkspace === 'function') {
            return ws.openWorkspace(workspaceId, adopt);
          }
        };
        return renderFactorySlot(
          'conversation.content',
          { variant: 'embedded', phase, hero, onWorkspaceSelected: openWorkspace },
          { slots: { views: FixedChatConversationView } },
        );
      };
    }

    function SplitSessionChatPane({ sessionRow, ctx, SessionProvider, renderSlot, widthPx, onClose, t }) {
      const [reference, setReference] = React.useState(null);
      const sessionId = sessionRow.sessionId;

      React.useEffect(() => {
        if (!sessionId || !ctx.sessions || typeof ctx.sessions.retain !== 'function') {
          setReference(null);
          return undefined;
        }
        let disposed = false;
        const controller = new AbortController();
        const ref = ctx.sessions.retain(sessionId, {
          source: 'dshMcpBridge',
          facets: { conversation: true },
          signal: controller.signal,
        });
        setReference(ref);
        return () => {
          disposed = true;
          controller.abort();
          ref.release();
          if (!disposed) setReference(null);
        };
      }, [sessionId, ctx]);

      const openInMainWindow = () => {
        const ws = ctx.get('uiWorkspace');
        if (ws && typeof ws.openSession === 'function') {
          ws.openSession(sessionId);
        }
      };

      const modelText = cleanDisplayText(`${sessionRow.provider || ''}/${sessionRow.model || ''}`)
        + (sessionRow.reasoningEffort ? ` (${sessionRow.reasoningEffort})` : '');

      return h('div', { className: 'dmb-right', style: { width: `${widthPx}px` } },
        h('div', { className: 'dmb-right-header' },
          h('div', { className: 'dmb-right-meta' },
            h('div', { className: 'dmb-right-title', title: sessionRow.title }, cleanDisplayText(sessionRow.title)),
            h('div', { className: 'dmb-right-sub' },
              h('span', null, `${t('callerLabel')}: ${sessionRow.callerName}`),
              h('span', null, '|'),
              h('span', null, modelText),
              h('span', null, '|'),
              h('span', null, formatPermissionLabel(sessionRow.permission, t)))),
          h('div', { className: 'dmb-right-actions' },
            ctx.get('uiWorkspace')
              ? (Button
                  ? h(Button, { type: 'button', variant: 'outline', size: 'sm', onClick: openInMainWindow }, t('openInMain'))
                  : h('button', { type: 'button', className: 'dmb-btn', onClick: openInMainWindow }, t('openInMain')))
              : null,
            Button
              ? h(Button, {
                  type: 'button',
                  variant: 'ghost',
                  size: 'sm',
                  title: t('closeDrawer'),
                  'aria-label': t('closeDrawer'),
                  icon: IconCloseOutlineRegular ? h(IconCloseOutlineRegular, null) : undefined,
                  onClick: onClose,
                }, IconCloseOutlineRegular ? null : 'X')
              : h('button', {
                  type: 'button',
                  className: 'dmb-btn',
                  title: t('closeDrawer'),
                  onClick: onClose,
                }, 'X'))),
        h('div', { className: 'dmb-right-body' },
          reference === null || !SessionProvider
            ? h('div', { style: { padding: '20px' }, className: 'dmb-empty' }, t('loading'))
            : h(ChatErrorBoundary, { sessionId, fallbackText: t('chatError') },
                h(SessionProvider, { key: sessionId, session: reference },
                  renderSlot(CHAT_SLOT, {})))));
    }

    function ModelRouteControls({ groups, provider, model, reasoningEffort, disabled, onChange, t }) {
      const safeGroups = groups || [];
      const activeGroup = safeGroups.find((g) => g.id === provider) || safeGroups[0];
      const models = (activeGroup && activeGroup.models) || [];
      const activeModel = models.find((m) => m.id === model) || models[0];
      const efforts = effortsOf(activeModel);

      const providerOptions = safeGroups.map((g) => ({
        id: g.id,
        label: cleanDisplayText(g.name),
      }));

      const modelOptions = models.map((m) => ({
        id: m.id,
        label: cleanDisplayText(m.name),
        searchText: `${m.id} ${m.name || ''}`,
      }));

      const effortOptions = efforts.length === 0
        ? [{ id: '__none__', label: t('noEfforts'), disabled: true }]
        : [
            { id: '__def__', label: t('effortDefault') },
            ...efforts.map((ef) => ({ id: ef.id, label: ef.name })),
          ];

      return h('div', { className: 'dmb-grid' },
        h('div', { className: 'dmb-field' },
          h('span', { className: 'dmb-field-label' }, t('provider')),
          h(NativeMenuSelect, {
            ariaLabel: t('provider'),
            value: activeGroup ? activeGroup.id : '',
            options: providerOptions,
            disabled: disabled || providerOptions.length === 0,
            onSelect: (nextProviderId) => {
              const g = safeGroups.find((item) => item.id === nextProviderId);
              const firstModel = g && (g.models || [])[0];
              onChange({
                provider: nextProviderId,
                model: firstModel ? firstModel.id : '',
                reasoningEffort: undefined,
              });
            },
          })),
        h('div', { className: 'dmb-field' },
          h('span', { className: 'dmb-field-label' }, t('model')),
          h(NativeMenuSelect, {
            ariaLabel: t('model'),
            value: activeModel ? activeModel.id : '',
            options: modelOptions,
            disabled: disabled || modelOptions.length === 0,
            searchable: true,
            searchPlaceholder: t('searchModel'),
            clearSearchLabel: t('clearSearch'),
            emptySearchMessage: t('noMatchingModel'),
            onSelect: (nextModelId) => {
              onChange({
                provider: activeGroup ? activeGroup.id : provider,
                model: nextModelId,
                reasoningEffort: undefined,
              });
            },
          })),
        h('div', { className: 'dmb-field' },
          h('span', { className: 'dmb-field-label' }, t('effort')),
          h(NativeMenuSelect, {
            ariaLabel: t('effort'),
            value: efforts.length === 0 ? '__none__' : (reasoningEffort || '__def__'),
            options: effortOptions,
            disabled: disabled || efforts.length === 0,
            onSelect: (nextEffort) => {
              onChange({
                provider: activeGroup ? activeGroup.id : provider,
                model: activeModel ? activeModel.id : model,
                reasoningEffort: nextEffort === '__def__' ? undefined : nextEffort,
              });
            },
          })));
    }

    function renderNativeTag(tone, content, extraClass) {
      if (Tag) {
        return h(Tag, { tone, className: `dmb-tag-inline ${extraClass || ''}`.trim() }, content);
      }
      return h('span', { className: `dmb-count dmb-tag-inline ${extraClass || ''}`.trim() }, content);
    }

    function SectionHeader({ title, count, collapsed, onToggle, summary, actions }) {
      return h('div', { className: 'dmb-card-head' },
        h('button', {
          type: 'button',
          className: 'dmb-section-toggle',
          'aria-expanded': !collapsed,
          onClick: onToggle,
        },
        h('span', {
          className: `dmb-section-chevron ${collapsed ? 'dmb-section-chevron-collapsed' : ''}`,
          'aria-hidden': 'true',
        }, IconChevronDownOutlineRegular ? h(IconChevronDownOutlineRegular, null) : (collapsed ? '>' : 'v')),
        h('h2', { className: 'dmb-card-title' }, title),
        count !== undefined ? renderNativeTag('neutral', String(count)) : null,
        collapsed && summary ? h('div', { className: 'dmb-section-summary' }, summary) : null),
        actions ? h('div', { className: 'dmb-card-actions' }, actions) : null);
    }

    function BridgePage(props) {
      const ctx = props.ctx;
      const t = typeof props.t === 'function' ? props.t : (k) => k;
      const SessionProvider = props.SessionProvider;
      const renderSlot = props.renderSlot;

      const [catalogGroups, setCatalogGroups] = React.useState([]);
      const [snapshot, setSnapshot] = React.useState(null);
      const [errorMsg, setErrorMsg] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [selectedSessionId, setSelectedSessionId] = React.useState(null);
      const [rightWidth, setRightWidth] = React.useState(520);
      const [dragging, setDragging] = React.useState(false);
      const shellRef = React.useRef(null);
      const uiPendingRef = React.useRef(0);

      const loadAll = React.useCallback(async (silent) => {
        if (!silent) setErrorMsg(null);
        try {
          const [bridgeRes, catRes] = await Promise.all([
            callBridgeApi('GET'),
            ctx.remote.session.modelCatalog().catch(() => null),
          ]);
          setSnapshot((prev) => {
            if (prev && prev.state && prev.state.ui && bridgeRes && bridgeRes.state && ((silent && uiPendingRef.current > 0) || !bridgeRes.state.ui)) {
              return {
                ...bridgeRes,
                state: {
                  ...bridgeRes.state,
                  ui: prev.state.ui,
                },
              };
            }
            return bridgeRes;
          });
          if (catRes && catRes.ok === true && catRes.value && Array.isArray(catRes.value.groups)) {
            setCatalogGroups(catRes.value.groups);
          }
        } catch (err) {
          if (!silent) {
            setErrorMsg(err && err.message ? err.message : String(err));
          }
        }
      }, [ctx]);

      React.useEffect(() => {
        loadAll(false);
        const timer = setInterval(() => { loadAll(true); }, 2500);
        return () => clearInterval(timer);
      }, [loadAll]);

      React.useEffect(() => {
        if (!dragging) return undefined;
        const onMove = (e) => {
          const el = shellRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const proposed = Math.round(rect.right - e.clientX);
          const maxW = Math.max(380, Math.floor(rect.width * 0.68));
          const clamped = Math.min(maxW, Math.max(340, proposed));
          setRightWidth(clamped);
        };
        const onUp = () => setDragging(false);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        return () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
        };
      }, [dragging]);

      const mutateBridge = async (payload) => {
        setBusy(true);
        setErrorMsg(null);
        try {
          const next = await callBridgeApi('POST', payload);
          setSnapshot(next);
          return next;
        } catch (err) {
          setErrorMsg(err && err.message ? err.message : String(err));
          return null;
        } finally {
          setBusy(false);
        }
      };

      const updateUiPrefs = (uiPatch) => {
        setSnapshot((prev) => {
          if (!prev || !prev.state) return prev;
          const prevUi = prev.state.ui || {};
          const nextExpanded = { ...(prevUi.expandedAgents || {}) };
          if (uiPatch.expandedAgents && typeof uiPatch.expandedAgents === 'object') {
            for (const [k, v] of Object.entries(uiPatch.expandedAgents)) {
              if (v === true) nextExpanded[k] = true;
              else delete nextExpanded[k];
            }
          }
          return {
            ...prev,
            state: {
              ...prev.state,
              ui: {
                ...prevUi,
                ...(typeof uiPatch.defaultsCollapsed === 'boolean' ? { defaultsCollapsed: uiPatch.defaultsCollapsed } : {}),
                ...(typeof uiPatch.agentsCollapsed === 'boolean' ? { agentsCollapsed: uiPatch.agentsCollapsed } : {}),
                ...(typeof uiPatch.sessionsCollapsed === 'boolean' ? { sessionsCollapsed: uiPatch.sessionsCollapsed } : {}),
                expandedAgents: nextExpanded,
              },
            },
          };
        });
        uiPendingRef.current += 1;
        callBridgeApi('POST', { action: 'updateUi', ui: uiPatch })
          .then((next) => {
            uiPendingRef.current = Math.max(0, uiPendingRef.current - 1);
            if (uiPendingRef.current === 0 && next) {
              setSnapshot(next);
            }
          })
          .catch((err) => {
            uiPendingRef.current = Math.max(0, uiPendingRef.current - 1);
            const msg = err && err.message ? err.message : String(err);
            if (!/Unknown action/i.test(msg)) {
              setErrorMsg(msg);
            }
          });
      };

      const state = (snapshot && snapshot.state) || null;
      const dshDefaults = (snapshot && snapshot.dshDefaults) || {
        model: { provider: '', model: '' },
        permission: 'workspace-write',
        permissionOptions: [
          { id: 'read-only', name: 'read-only' },
          { id: 'workspace-write', name: 'workspace-write' },
          { id: 'danger-full-access', name: 'danger-full-access' },
        ],
      };

      const defaults = (state && state.defaults) || {
        followDshModel: true,
        provider: '',
        model: '',
        reasoningEffort: undefined,
        followDshPermission: true,
        permission: 'workspace-write',
      };

      const agentsList = state && state.agents
        ? Object.values(state.agents).sort((a, b) => String(b.lastSeenAt || '').localeCompare(String(a.lastSeenAt || '')))
        : [];
      const sessionsList = (state && state.sessions) || [];
      const selectedSession = sessionsList.find((s) => s.sessionId === selectedSessionId) || null;

      const dshModelSummary = formatRouteLabel(catalogGroups, dshDefaults.model);
      const dshPermSummary = formatPermissionLabel(dshDefaults.permission, t);
      const permChoices = dshDefaults.permissionOptions || [
        { id: 'read-only', name: 'read-only' },
        { id: 'workspace-write', name: 'workspace-write' },
        { id: 'danger-full-access', name: 'danger-full-access' },
      ];

      const effectiveTopModel = defaults.followDshModel !== false
        ? dshDefaults.model
        : { provider: defaults.provider, model: defaults.model, reasoningEffort: defaults.reasoningEffort };
      const effectiveTopPerm = defaults.followDshPermission !== false
        ? dshDefaults.permission
        : defaults.permission;

      const pickFallbackCustomModel = () => {
        if (defaults.provider && defaults.model) {
          return { provider: defaults.provider, model: defaults.model, reasoningEffort: defaults.reasoningEffort };
        }
        if (dshDefaults.model && dshDefaults.model.provider && dshDefaults.model.model) {
          return {
            provider: dshDefaults.model.provider,
            model: dshDefaults.model.model,
            reasoningEffort: dshDefaults.model.reasoningEffort,
          };
        }
        const g0 = catalogGroups[0];
        const m0 = g0 && (g0.models || [])[0];
        return { provider: g0 ? g0.id : '', model: m0 ? m0.id : '', reasoningEffort: undefined };
      };

      const finishedCount = sessionsList.filter((s) => s.status !== 'running').length;
      const runningCount = sessionsList.filter((s) => s.status === 'running').length;
      const errorCount = sessionsList.filter((s) => s.status === 'error').length;
      const completedCount = sessionsList.filter((s) => s.status !== 'running' && s.status !== 'error').length;
      const enabledAgentCount = agentsList.filter((ag) => ag.enabled !== false).length;

      const rawUi = (state && state.ui && typeof state.ui === 'object') ? state.ui : {};
      const defaultsCollapsed = Boolean(rawUi.defaultsCollapsed);
      const agentsCollapsed = Boolean(rawUi.agentsCollapsed);
      const sessionsCollapsed = Boolean(rawUi.sessionsCollapsed);
      const expandedAgents = (rawUi.expandedAgents && typeof rawUi.expandedAgents === 'object')
        ? rawUi.expandedAgents
        : {};

      const topModelLabelGlobal = formatRouteLabel(catalogGroups, effectiveTopModel);
      const topPermLabelGlobal = formatPermissionLabel(effectiveTopPerm, t);
      const defaultsSummaryNode = h('span', {
        className: 'dmb-summary-ellipsis',
        title: `${topModelLabelGlobal} | ${topPermLabelGlobal}`,
      }, `${topModelLabelGlobal} | ${topPermLabelGlobal}`);

      const agentsSummaryNode = agentsList.length === 0
        ? h('span', { className: 'dmb-summary-ellipsis' }, t('summaryEmpty'))
        : renderNativeTag(
            enabledAgentCount === agentsList.length
              ? 'success'
              : enabledAgentCount > 0
                ? 'warning'
                : 'neutral',
            `${t('summaryEnabled')} ${enabledAgentCount}/${agentsList.length}`,
          );

      const sessionsSummaryNode = sessionsList.length === 0
        ? h('span', { className: 'dmb-summary-ellipsis' }, t('summaryNoSessions'))
        : [
            runningCount > 0
              ? h('span', { key: 'run' }, renderNativeTag('info', [
                  StateDot ? h(StateDot, { key: 'd', state: 'ongoing' }) : null,
                  `${runningCount} ${t('statusRunning')}`,
                ]))
              : null,
            errorCount > 0
              ? h('span', { key: 'err' }, renderNativeTag('danger', `${errorCount} ${t('statusError')}`))
              : null,
            completedCount > 0
              ? h('span', { key: 'done' }, renderNativeTag('success', `${completedCount} ${t('statusCompleted')}`))
              : null,
          ];

      const defaultModelModeOptions = [
        { id: 'sync', label: `${t('syncDshModel')} (${dshModelSummary})` },
        { id: 'custom', label: t('customModel') },
      ];

      const defaultPermOptions = [
        {
          id: '__sync__',
          label: `${t('syncDshPerm')} (${dshPermSummary})`,
          icon: permissionIconElement(dshDefaults.permission),
        },
        { type: 'separator', id: 'sep-default-perm' },
        ...permChoices.map((p) => ({
          id: p.id,
          label: formatPermissionLabel(p.id, t),
          icon: permissionIconElement(p.id),
        })),
      ];

      return h('div', { className: 'dmb-shell', ref: shellRef, 'data-dsh-mcp-bridge': '' },
        h('style', { key: 'css' }, CSS),
        h('div', { className: 'dmb-left' },
          h('div', { className: 'dmb-left-inner' },
            // Header
            h('div', { className: 'dmb-head' },
              h('div', null,
                h('h1', { className: 'dmb-title' }, t('title')),
                h('p', { className: 'dmb-sub' }, t('subtitle'))),
              h('div', { className: 'dmb-head-controls' },
                state
                  ? (Switch
                      ? h('div', { className: 'dmb-global-toggle' },
                          StateDot ? h(StateDot, { state: state.enabled !== false ? 'done' : 'idle' }) : null,
                          h('span', { className: 'dmb-global-toggle-label' },
                            state.enabled !== false ? t('globalEnable') : t('globalPaused')),
                          h(Switch, {
                            checked: state.enabled !== false,
                            disabled: busy,
                            label: t('globalSwitchLabel'),
                            onChange: (next) => mutateBridge({ action: 'setGlobalEnabled', enabled: next }),
                          }))
                      : h('button', {
                          type: 'button',
                          className: `dmb-btn ${state.enabled !== false ? 'dmb-btn-toggle-on' : 'dmb-btn-toggle-off'}`,
                          disabled: busy,
                          onClick: () => mutateBridge({ action: 'setGlobalEnabled', enabled: state.enabled === false }),
                        }, state.enabled !== false ? t('globalEnable') : t('globalPaused')))
                  : null,
                Button
                  ? h(Button, {
                      type: 'button',
                      variant: 'outline',
                      size: 'sm',
                      disabled: busy,
                      onClick: () => loadAll(false),
                    }, t('refresh'))
                  : h('button', {
                      type: 'button',
                      className: 'dmb-btn',
                      disabled: busy,
                      onClick: () => loadAll(false),
                    }, t('refresh')))),

            errorMsg ? h('div', { className: 'dmb-error-banner', role: 'alert' }, errorMsg) : null,

            !state
              ? h('div', { className: 'dmb-card' }, h('span', { className: 'dmb-empty' }, t('loading')))
              : [
                  // 1. Top Card: Default External Settings
                  h('div', {
                    key: 'defaults',
                    className: `dmb-card ${defaultsCollapsed ? 'dmb-card-collapsed' : ''}`,
                  },
                    h(SectionHeader, {
                      title: t('defaultsTitle'),
                      collapsed: defaultsCollapsed,
                      summary: defaultsSummaryNode,
                      onToggle: () => updateUiPrefs({ defaultsCollapsed: !defaultsCollapsed }),
                    }),
                    defaultsCollapsed
                      ? null
                      : [
                          h('div', { key: 'defaults-grid', className: 'dmb-grid' },
                            h('div', { className: 'dmb-field' },
                              h('span', { className: 'dmb-field-label' }, t('defaultModelMode')),
                              h(NativeMenuSelect, {
                                ariaLabel: t('defaultModelMode'),
                                value: defaults.followDshModel !== false ? 'sync' : 'custom',
                                options: defaultModelModeOptions,
                                disabled: busy,
                                onSelect: (val) => {
                                  if (val === 'sync') {
                                    mutateBridge({ action: 'updateDefaults', defaults: { followDshModel: true } });
                                  } else {
                                    const seed = pickFallbackCustomModel();
                                    mutateBridge({
                                      action: 'updateDefaults',
                                      defaults: { followDshModel: false, ...seed },
                                    });
                                  }
                                },
                              })),
                            h('div', { className: 'dmb-field' },
                              h('span', { className: 'dmb-field-label' }, t('defaultPerm')),
                              h(NativeMenuSelect, {
                                ariaLabel: t('defaultPerm'),
                                value: defaults.followDshPermission !== false ? '__sync__' : (defaults.permission || 'workspace-write'),
                                options: defaultPermOptions,
                                disabled: busy,
                                onSelect: (val) => {
                                  if (val === '__sync__') {
                                    mutateBridge({ action: 'updateDefaults', defaults: { followDshPermission: true } });
                                  } else {
                                    mutateBridge({
                                      action: 'updateDefaults',
                                      defaults: { followDshPermission: false, permission: val },
                                    });
                                  }
                                },
                              }))),
                          defaults.followDshModel === false
                            ? h(ModelRouteControls, {
                                key: 'defaults-route',
                                groups: catalogGroups,
                                provider: defaults.provider,
                                model: defaults.model,
                                reasoningEffort: defaults.reasoningEffort,
                                disabled: busy,
                                t,
                                onChange: (nextRoute) => mutateBridge({
                                  action: 'updateDefaults',
                                  defaults: {
                                    followDshModel: false,
                                    provider: nextRoute.provider,
                                    model: nextRoute.model,
                                    reasoningEffort: nextRoute.reasoningEffort || null,
                                  },
                                }),
                              })
                            : null,
                        ]),

                  // 2. Middle Card: Registered External Agents
                  h('div', {
                    key: 'agents',
                    className: `dmb-card ${agentsCollapsed ? 'dmb-card-collapsed' : ''}`,
                  },
                    h(SectionHeader, {
                      title: t('agentsTitle'),
                      count: agentsList.length,
                      collapsed: agentsCollapsed,
                      summary: agentsSummaryNode,
                      onToggle: () => updateUiPrefs({ agentsCollapsed: !agentsCollapsed }),
                    }),
                    agentsCollapsed
                      ? null
                      : (agentsList.length === 0
                          ? h('div', { className: 'dmb-empty' }, t('agentsEmpty'))
                          : h('div', { className: 'dmb-agent-list' },
                              agentsList.map((ag) => {
                                const topModelLabel = topModelLabelGlobal;
                                const topPermLabel = topPermLabelGlobal;
                                const agentModelOptions = [
                                  { id: 'follow', label: `${t('followTopModel')} (${topModelLabel})` },
                                  { id: 'custom', label: t('customAgentModel') },
                                ];
                                const agentPermOptions = [
                                  {
                                    id: '__follow__',
                                    label: `${t('followTopPerm')} (${topPermLabel})`,
                                    icon: permissionIconElement(effectiveTopPerm),
                                  },
                                  { type: 'separator', id: `sep-perm-${ag.id}` },
                                  ...permChoices.map((p) => ({
                                    id: p.id,
                                    label: formatPermissionLabel(p.id, t),
                                    icon: permissionIconElement(p.id),
                                  })),
                                ];
                                const verTag = formatVersionTag(ag.version);
                                const isExpanded = expandedAgents[ag.id] === true;
                                const isEnabled = ag.enabled !== false;
                                const agentModelSummary = ag.followDefaultModel !== false
                                  ? `${t('summaryFollowDefault')} (${topModelLabel})`
                                  : formatRouteLabel(catalogGroups, {
                                      provider: ag.provider,
                                      model: ag.model,
                                      reasoningEffort: ag.reasoningEffort,
                                    });
                                const agentPermSummary = ag.followDefaultPermission !== false
                                  ? `${t('summaryFollowDefault')} (${topPermLabel})`
                                  : formatPermissionLabel(ag.permission, t);
                                const summaryLineText = `${isEnabled ? t('agentEnabled') : t('agentDisabled')} | ${t('model')}: ${agentModelSummary} | ${t('permShort')}: ${agentPermSummary}`;

                                const toggleExpand = () => updateUiPrefs({
                                  expandedAgents: { [ag.id]: !isExpanded },
                                });

                                return h('div', {
                                  key: ag.id,
                                  className: `dmb-agent-row ${!isEnabled ? 'dmb-agent-row-disabled' : ''}`,
                                },
                                  h('div', { className: 'dmb-agent-summary' },
                                    h('div', {
                                      className: 'dmb-agent-info',
                                      role: 'button',
                                      tabIndex: 0,
                                      'aria-expanded': isExpanded,
                                      onClick: toggleExpand,
                                      onKeyDown: (e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                          e.preventDefault();
                                          toggleExpand();
                                        }
                                      },
                                    },
                                      h('div', { className: 'dmb-agent-title-line' },
                                        h('span', { className: 'dmb-agent-name' }, ag.name || ag.id),
                                        verTag ? h('span', { className: 'dmb-meta-text' }, verTag) : null,
                                        h('span', { className: 'dmb-meta-text' },
                                          `${t('callsCount')}: ${ag.callCount || 0} | ${formatTimeAgo(ag.lastSeenAt)}`)),
                                      h('div', { className: 'dmb-agent-summary-line', title: summaryLineText },
                                        StateDot ? h(StateDot, { state: isEnabled ? 'done' : 'idle' }) : null,
                                        h('span', { className: 'dmb-agent-summary-text' }, summaryLineText))),
                                    h('div', { className: 'dmb-agent-controls' },
                                      Button
                                        ? h(Button, {
                                            type: 'button',
                                            variant: 'ghost',
                                            size: 'sm',
                                            className: `dmb-detail-btn ${isExpanded ? 'dmb-detail-btn-open' : ''}`,
                                            'aria-expanded': isExpanded,
                                            onClick: toggleExpand,
                                          },
                                            isExpanded ? t('collapse') : t('details'),
                                            !isExpanded
                                              ? h('span', { className: 'dmb-detail-chevron', 'aria-hidden': 'true' },
                                                  IconChevronRightOutlineRegular ? h(IconChevronRightOutlineRegular, null) : '>')
                                              : null)
                                        : h('button', {
                                            type: 'button',
                                            className: 'dmb-btn',
                                            onClick: toggleExpand,
                                          }, isExpanded ? t('collapse') : `${t('details')} >`),
                                      Switch
                                        ? h(Switch, {
                                            checked: isEnabled,
                                            disabled: busy,
                                            label: `${ag.name || ag.id}: ${isEnabled ? t('agentEnabled') : t('agentDisabled')}`,
                                            onChange: (next) => mutateBridge({
                                              action: 'updateAgent',
                                              agentId: ag.id,
                                              patch: { enabled: next },
                                            }),
                                          })
                                        : h('button', {
                                            type: 'button',
                                            className: `dmb-btn ${isEnabled ? 'dmb-btn-toggle-on' : 'dmb-btn-toggle-off'}`,
                                            disabled: busy,
                                            onClick: () => mutateBridge({
                                              action: 'updateAgent',
                                              agentId: ag.id,
                                              patch: { enabled: !isEnabled },
                                            }),
                                          }, isEnabled ? t('agentEnabled') : t('agentDisabled')))),

                                  isExpanded
                                    ? h('div', { className: 'dmb-agent-detail' },
                                        h('div', { className: 'dmb-grid' },
                                          h('div', { className: 'dmb-field' },
                                            h('span', { className: 'dmb-field-label' }, t('model')),
                                            h(NativeMenuSelect, {
                                              ariaLabel: t('model'),
                                              value: ag.followDefaultModel !== false ? 'follow' : 'custom',
                                              options: agentModelOptions,
                                              disabled: busy,
                                              onSelect: (val) => {
                                                if (val === 'follow') {
                                                  mutateBridge({
                                                    action: 'updateAgent',
                                                    agentId: ag.id,
                                                    patch: { followDefaultModel: true },
                                                  });
                                                } else {
                                                  const seed = (ag.provider && ag.model)
                                                    ? { provider: ag.provider, model: ag.model, reasoningEffort: ag.reasoningEffort }
                                                    : pickFallbackCustomModel();
                                                  mutateBridge({
                                                    action: 'updateAgent',
                                                    agentId: ag.id,
                                                    patch: {
                                                      followDefaultModel: false,
                                                      provider: seed.provider,
                                                      model: seed.model,
                                                      reasoningEffort: seed.reasoningEffort || null,
                                                    },
                                                  });
                                                }
                                              },
                                            })),
                                          h('div', { className: 'dmb-field' },
                                            h('span', { className: 'dmb-field-label' }, t('defaultPerm')),
                                            h(NativeMenuSelect, {
                                              ariaLabel: t('defaultPerm'),
                                              value: ag.followDefaultPermission !== false ? '__follow__' : (ag.permission || 'workspace-write'),
                                              options: agentPermOptions,
                                              disabled: busy,
                                              onSelect: (val) => {
                                                if (val === '__follow__') {
                                                  mutateBridge({
                                                    action: 'updateAgent',
                                                    agentId: ag.id,
                                                    patch: { followDefaultPermission: true },
                                                  });
                                                } else {
                                                  mutateBridge({
                                                    action: 'updateAgent',
                                                    agentId: ag.id,
                                                    patch: { followDefaultPermission: false, permission: val },
                                                  });
                                                }
                                              },
                                            }))),
                                        ag.followDefaultModel === false
                                          ? h(ModelRouteControls, {
                                              groups: catalogGroups,
                                              provider: ag.provider,
                                              model: ag.model,
                                              reasoningEffort: ag.reasoningEffort,
                                              disabled: busy,
                                              t,
                                              onChange: (nextRoute) => mutateBridge({
                                                action: 'updateAgent',
                                                agentId: ag.id,
                                                patch: {
                                                  followDefaultModel: false,
                                                  provider: nextRoute.provider,
                                                  model: nextRoute.model,
                                                  reasoningEffort: nextRoute.reasoningEffort || null,
                                                },
                                              }),
                                            })
                                          : null,
                                        h('div', { className: 'dmb-agent-detail-foot' },
                                          h('span', { className: 'dmb-meta-text' }, `${t('agentIdLabel')}: ${ag.id}`),
                                          Button
                                            ? h(Button, {
                                                type: 'button',
                                                variant: 'ghost',
                                                size: 'sm',
                                                className: 'dmb-btn-danger-ghost',
                                                disabled: busy,
                                                onClick: () => mutateBridge({ action: 'removeAgent', agentId: ag.id }),
                                              }, t('removeAgent'))
                                            : h('button', {
                                                type: 'button',
                                                className: 'dmb-btn dmb-btn-danger',
                                                disabled: busy,
                                                onClick: () => mutateBridge({ action: 'removeAgent', agentId: ag.id }),
                                              }, t('removeAgent'))))
                                    : null);
                              })))),

                  // 3. Bottom Card: External Call Sessions
                  h('div', {
                    key: 'sessions',
                    className: `dmb-card ${sessionsCollapsed ? 'dmb-card-collapsed' : ''}`,
                  },
                    h(SectionHeader, {
                      title: t('sessionsTitle'),
                      count: sessionsList.length,
                      collapsed: sessionsCollapsed,
                      summary: sessionsSummaryNode,
                      onToggle: () => updateUiPrefs({ sessionsCollapsed: !sessionsCollapsed }),
                      actions: finishedCount > 0
                        ? (Button
                            ? h(Button, {
                                type: 'button',
                                variant: 'outline',
                                size: 'sm',
                                className: 'dmb-btn-danger-outline',
                                disabled: busy,
                                onClick: async () => {
                                  if (selectedSession && selectedSession.status !== 'running') {
                                    setSelectedSessionId(null);
                                  }
                                  await mutateBridge({ action: 'clearFinishedSessions' });
                                },
                              }, `${t('clearFinished')} (${finishedCount})`)
                            : h('button', {
                                type: 'button',
                                className: 'dmb-btn dmb-btn-danger',
                                disabled: busy,
                                onClick: async () => {
                                  if (selectedSession && selectedSession.status !== 'running') {
                                    setSelectedSessionId(null);
                                  }
                                  await mutateBridge({ action: 'clearFinishedSessions' });
                                },
                              }, `${t('clearFinished')} (${finishedCount})`))
                        : null,
                    }),
                    sessionsCollapsed
                      ? null
                      : (sessionsList.length === 0
                          ? h('div', { className: 'dmb-empty' }, t('sessionsEmpty'))
                          : h('div', { className: 'dmb-session-list' },
                              sessionsList.map((sess) => {
                                const isSelected = sess.sessionId === selectedSessionId;
                                const statusTone = sess.status === 'running'
                                  ? 'info'
                                  : sess.status === 'error'
                                    ? 'danger'
                                    : 'success';
                                const statusClass = sess.status === 'running'
                                  ? 'dmb-pill-running'
                                  : sess.status === 'error'
                                    ? 'dmb-pill-error'
                                    : 'dmb-pill-completed';
                                const statusLabel = sess.status === 'running'
                                  ? t('statusRunning')
                                  : sess.status === 'error'
                                    ? t('statusError')
                                    : t('statusCompleted');
                                const dotState = sess.status === 'running'
                                  ? 'ongoing'
                                  : sess.status === 'error'
                                    ? 'error'
                                    : 'done';
                                const routeText = formatRouteLabel(catalogGroups, {
                                  provider: sess.provider,
                                  model: sess.model,
                                  reasoningEffort: sess.reasoningEffort,
                                });
                                const durText = formatDuration(sess.durationMs);
                                return h('div', {
                                  key: sess.sessionId,
                                  className: `dmb-session-row ${isSelected ? 'dmb-session-row-selected' : ''}`,
                                  onClick: () => setSelectedSessionId(isSelected ? null : sess.sessionId),
                                },
                                h('div', { className: 'dmb-session-main' },
                                  h('div', { className: 'dmb-session-title-line' },
                                    Tag
                                      ? h(Tag, { tone: statusTone, className: 'dmb-tag-inline' },
                                          StateDot ? h(StateDot, { state: dotState }) : null,
                                          statusLabel)
                                      : h('span', { className: `dmb-pill ${statusClass}` },
                                          StateDot ? h(StateDot, { state: dotState }) : null,
                                          statusLabel),
                                    h('span', { className: 'dmb-session-title', title: sess.title }, cleanDisplayText(sess.title))),
                                  h('div', { className: 'dmb-session-tags' },
                                    h('span', null, `${t('callerLabel')}: ${sess.callerName}`),
                                    h('span', null, '|'),
                                    h('span', null, routeText),
                                    h('span', null, '|'),
                                    h('span', null, formatPermissionLabel(sess.permission, t)),
                                    sess.turnCount ? h('span', null, `| ${sess.turnCount} ${t('turnsUnit')}`) : null,
                                    durText ? h('span', null, `| ${durText}`) : null,
                                    h('span', null, `| ${formatTimeAgo(sess.updatedAt)}`)),
                                  sess.cwd
                                    ? h('div', { className: 'dmb-meta-text', style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
                                        `${t('cwdLabel')}: ${sess.cwd}`)
                                    : null,
                                  sess.lastError
                                    ? h('div', { style: { fontSize: '12px', color: 'var(--dsw-alias-state-error-primary)' } }, sess.lastError)
                                    : null),
                                h('div', { className: 'dmb-right-actions' },
                                  Button
                                    ? h(Button, {
                                        type: 'button',
                                        variant: 'ghost',
                                        size: 'sm',
                                        className: 'dmb-btn-danger-ghost',
                                        disabled: busy,
                                        onClick: (e) => {
                                          e.stopPropagation();
                                          if (selectedSessionId === sess.sessionId) {
                                            setSelectedSessionId(null);
                                          }
                                          mutateBridge({ action: 'deleteSession', sessionId: sess.sessionId });
                                        },
                                      }, t('deleteSession'))
                                    : h('button', {
                                        type: 'button',
                                        className: 'dmb-btn dmb-btn-danger',
                                        disabled: busy,
                                        onClick: (e) => {
                                          e.stopPropagation();
                                          if (selectedSessionId === sess.sessionId) {
                                            setSelectedSessionId(null);
                                          }
                                          mutateBridge({ action: 'deleteSession', sessionId: sess.sessionId });
                                        },
                                      }, t('deleteSession'))));
                              })))),
                ])),

        // Right Split Pane (Native DSH Embedded Conversation)
        selectedSession
          ? h('div', {
              className: `dmb-resizer ${dragging ? 'dmb-resizer-active' : ''}`,
              onMouseDown: (e) => {
                e.preventDefault();
                setDragging(true);
              },
            })
          : null,
        selectedSession
          ? h(SplitSessionChatPane, {
              sessionRow: selectedSession,
              ctx,
              SessionProvider,
              renderSlot,
              widthPx: rightWidth,
              onClose: () => setSelectedSessionId(null),
              t,
            })
          : null);
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.session', 'sessions'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, STRINGS), 'dsh-mcp-bridge: locale');
        const t = ctx.locale.bind(NS);
        const EmbeddedPanel = createEmbeddedConversationPanel(ctx);
        const Page = (props) => h(BridgePage, { ...props, ctx });

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          children: {
            [CHAT_SLOT]: { kind: 'single', scope: 'session' },
          },
        }, Page));

        ctx.slots.inject(CHAT_SLOT, () => ctx.slots.register({
          name: CHAT_SLOT,
        }, EmbeddedPanel));

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          locale: NS,
          label: () => t('panel'),
        }, BridgeIcon));
      },
    };
  },
});
