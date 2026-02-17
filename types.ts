
export enum TimerPhase {
  IDLE = 'IDLE',
  PREPARING = 'PREPARING',
  WORK = 'WORK',
  REST = 'REST',
  LONG_REST = 'LONG_REST',
  COOL_DOWN = 'COOL_DOWN',
  COMPLETED = 'COMPLETED'
}

export type Language = 'en' | 'zh' | 'ja';
export type AppTab = 'stopwatch' | 'hiit';

export interface HIITConfig {
  prepTime: number;
  workTime: number;
  restTime: number;
  cycles: number;
  rounds: number;
  longRestTime: number;
  coolDownTime: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  icon: string; // 存储图标组件的名称
  config: HIITConfig;
  createdAt: number;
}

export interface TimerState {
  currentPhase: TimerPhase;
  remainingTime: number;
  currentCycle: number;
  currentRound: number;
  isActive: boolean;
  isPaused: boolean;
}

export const DEFAULT_CONFIG: HIITConfig = {
  prepTime: 10,
  workTime: 30,
  restTime: 15,
  cycles: 4,
  rounds: 2,
  longRestTime: 60,
  coolDownTime: 120,
};

export const PHASE_COLORS: Record<TimerPhase, string> = {
  [TimerPhase.IDLE]: 'bg-slate-200 text-slate-700',
  [TimerPhase.PREPARING]: 'bg-amber-100 text-amber-900 border-amber-300',
  [TimerPhase.WORK]: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  [TimerPhase.REST]: 'bg-rose-100 text-rose-900 border-rose-300',
  [TimerPhase.LONG_REST]: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  [TimerPhase.COOL_DOWN]: 'bg-blue-100 text-blue-900 border-blue-300',
  [TimerPhase.COMPLETED]: 'bg-green-100 text-green-900 border-green-300',
};

export const TRANSLATIONS: Record<Language, any> = {
  en: {
    title: 'Interval Timer',
    stopwatchTitle: 'Stopwatch',
    add: 'Add Plan',
    save: 'Save',
    start: 'Start Workout',
    cancel: 'Cancel',
    set: 'Set',
    min: 'Min',
    sec: 'Sec',
    hour: 'Hr',
    lap: 'Lap',
    reset: 'Reset',
    total: 'Total',
    hiitTab: 'HIIT',
    stopwatchTab: 'Stopwatch',
    enterPlanName: 'Plan Name',
    prep: 'Prep',
    work: 'Work',
    rest: 'Rest',
    cycles: 'Cycles',
    rounds: 'Rounds',
    longRest: 'Long Rest',
    coolDown: 'Cool Down',
    ready: 'Ready',
    go: 'Go!',
    recovery: 'Recovery',
    finished: 'Finished',
    cycle: 'Cycle',
    round: 'Round',
    restart: 'Restart',
    myPlans: 'Interval Timer',
    defaultPlanName: 'Plan',
    delete: 'Delete',
    edit: 'Edit',
    selectIcon: 'Select Focus',
    chest: 'Chest',
    back: 'Back',
    shoulders: 'Shoulders',
    arms: 'Arms',
    abs: 'Abs',
    legs: 'Legs',
    glutes: 'Glutes',
    cardio: 'Cardio',
    anaerobic: 'Strength'
  },
  zh: {
    title: '间歇计时器',
    stopwatchTitle: '秒表',
    add: '添加计划',
    save: '保存',
    start: '开始训练',
    cancel: '取消',
    set: '设定',
    min: '分',
    sec: '秒',
    hour: '时',
    lap: '计圈',
    reset: '重置',
    total: '总计',
    hiitTab: '间歇',
    stopwatchTab: '秒表',
    enterPlanName: '计划名称',
    prep: '准备',
    work: '锻炼',
    rest: '休息',
    cycles: '周期',
    rounds: '循环',
    longRest: '循环间休息',
    coolDown: '冷却',
    ready: '准备',
    go: '开始',
    recovery: '恢复',
    finished: '完成',
    cycle: '周期',
    round: '循环',
    restart: '重新开始',
    myPlans: '间歇计时器',
    defaultPlanName: '训练计划',
    delete: '删除',
    edit: '编辑',
    selectIcon: '选择部位',
    chest: '胸部',
    back: '背部',
    shoulders: '肩部',
    arms: '手臂',
    abs: '腹部',
    legs: '腿部',
    glutes: '臀部',
    cardio: '有氧',
    anaerobic: '无氧'
  },
  ja: {
    title: 'インターバルタイマー',
    stopwatchTitle: 'ストップウォッチ',
    add: 'プランを追加',
    save: '保存',
    start: 'トレーニング開始',
    cancel: 'キャンセル',
    set: '設定',
    min: '分',
    sec: '秒',
    hour: '時',
    lap: 'ラップ',
    reset: 'リセット',
    total: '合計',
    hiitTab: 'HIIT',
    stopwatchTab: '秒表',
    enterPlanName: 'プラン名',
    prep: '準備',
    work: 'ワークアウト',
    rest: '休憩',
    cycles: 'サイクル',
    rounds: 'ラウンド',
    longRest: '長い休憩',
    coolDown: 'クールダウン',
    ready: '準備',
    go: 'ゴー',
    recovery: '回復',
    finished: '終了',
    cycle: 'サイクル',
    round: 'ラウンド',
    restart: '再開',
    myPlans: 'インターバルタイマー',
    defaultPlanName: 'プラン',
    delete: '削除',
    edit: '編集',
    selectIcon: '部位を選択',
    chest: '胸',
    back: '背中',
    shoulders: '肩',
    arms: '腕',
    abs: '腹',
    legs: '足',
    glutes: '尻',
    cardio: '有酸素',
    anaerobic: '無酸素'
  }
};
