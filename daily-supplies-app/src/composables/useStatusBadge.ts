// src/composables/useStatusBadge.ts

import type { StockStatus } from '@/types/stockMetrics';

/**
 * 狀態標籤配置 Composable
 * 職責：提供狀態標籤的視覺配置（顏色、文字、圖示）
 */
export function useStatusBadge() {
  interface StatusConfig {
    text: string;
    icon: string;
    colorClass: string;
    bgClass: string;
    borderClass: string;
  }

  const statusConfigs: Record<StockStatus, StatusConfig> = {
    depleted: {
      text: '已用完 ⚠️',
      icon: '🔴',
      colorClass: 'text-red-800',
      bgClass: 'bg-red-100',
      borderClass: 'border-red-300'
    },
    'need-restock': {
      text: '需要補充',
      icon: '🔴',
      colorClass: 'text-red-800',
      bgClass: 'bg-red-100',
      borderClass: 'border-red-300'
    },
    'running-low': {
      text: '即將用完',
      icon: '🟡',
      colorClass: 'text-yellow-800',
      bgClass: 'bg-yellow-100',
      borderClass: 'border-yellow-300'
    },
    normal: {
      text: '正常',
      icon: '🟢',
      colorClass: 'text-green-800',
      bgClass: 'bg-green-100',
      borderClass: 'border-green-300'
    }
  };

  /**
   * 取得狀態配置
   */
  function getStatusConfig(status: StockStatus): StatusConfig {
    return statusConfigs[status];
  }

  /**
   * 取得狀態文字
   */
  function getStatusText(status: StockStatus): string {
    return statusConfigs[status].text;
  }

  /**
   * 取得狀態圖示
   */
  function getStatusIcon(status: StockStatus): string {
    return statusConfigs[status].icon;
  }

  /**
   * 取得完整的 CSS class 字串
   */
  function getStatusClasses(status: StockStatus): string {
    const config = statusConfigs[status];
    return `${config.bgClass} ${config.colorClass} ${config.borderClass}`;
  }

  return {
    getStatusConfig,
    getStatusText,
    getStatusIcon,
    getStatusClasses
  };
}
