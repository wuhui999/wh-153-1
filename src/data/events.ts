import { GameEvent } from '../types';

export const RANDOM_EVENTS: GameEvent[] = [
  {
    id: 'tournament_invite',
    type: 'positive',
    title: '业余赛事邀请',
    description: '当地沙狐球协会邀请你举办一场业余赛事，接受可获得额外口碑和收入。',
    choices: [
      {
        label: '接受邀请',
        description: '口碑+8，收入+1000，全体磨损+8',
        effect: { reputation: 8, money: 1000, wearAll: 8 },
      },
      {
        label: '婉拒',
        effect: {},
      },
    ],
  },
  {
    id: 'vip_customer',
    type: 'positive',
    title: '贵宾光临',
    description: '一位VIP顾客来到球馆，出手大方。',
    choices: [
      {
        label: '热情招待',
        description: '收入+500，口碑+3',
        effect: { money: 500, reputation: 3 },
      },
    ],
  },
  {
    id: 'media_coverage',
    type: 'positive',
    title: '媒体报道',
    description: '本地媒体报道了你的球馆，带来了曝光度提升！',
    choices: [
      {
        label: '太好了！',
        description: '口碑+10',
        effect: { reputation: 10 },
      },
    ],
  },
  {
    id: 'equipment_sale',
    type: 'positive',
    title: '器材促销',
    description: '打蜡设备商提供限时折扣。',
    choices: [
      {
        label: '趁机囤货',
        description: '资金-300，获得免费打蜡效果（全体磨损-10）',
        effect: { money: -300, wearAll: -10 },
      },
      {
        label: '不需要',
        effect: {},
      },
    ],
  },
  {
    id: 'customer_complaint',
    type: 'negative',
    title: '顾客投诉',
    description: '有顾客投诉台面太旧，体验不好。',
    choices: [
      {
        label: '道歉并退款',
        description: '资金-200，口碑+2',
        effect: { money: -200, reputation: 2 },
      },
      {
        label: '不予理会',
        description: '口碑-5',
        effect: { reputation: -5 },
      },
    ],
  },
  {
    id: 'slow_day',
    type: 'negative',
    title: '淡季来临',
    description: '今天天气不好，客流稀少。',
    choices: [
      {
        label: '接受现实',
        description: '收入减少',
        effect: { money: -300 },
      },
    ],
  },
  {
    id: 'equipment_failure',
    type: 'negative',
    title: '设备故障',
    description: '打蜡机突然坏了，需要维修费。',
    choices: [
      {
        label: '立即维修',
        description: '资金-500',
        effect: { money: -500 },
      },
    ],
  },
  {
    id: 'regular_visitors',
    type: 'neutral',
    title: '常客聚会',
    description: '一群老顾客来聚会。',
    choices: [
      {
        label: '提供小食招待',
        description: '资金-100，口碑+5',
        effect: { money: -100, reputation: 5 },
      },
      {
        label: '正常服务',
        description: '口碑+1',
        effect: { reputation: 1 },
      },
    ],
  },
  {
    id: 'new_competitor',
    type: 'negative',
    title: '新竞争对手',
    description: '附近新开了一家球馆，分流了部分客源。',
    choices: [
      {
        label: '降价应对',
        description: '单价-10元，吸引更多顾客',
        effect: { money: -200, reputation: -3 },
      },
      {
        label: '维持原价',
        description: '口碑-2',
        effect: { reputation: -2 },
      },
    ],
  },
  {
    id: 'student_group',
    type: 'neutral',
    title: '学生团体来访',
    description: '一群学生想包场打球。',
    choices: [
      {
        label: '给予团体优惠',
        description: '资金+300，全体磨损+5，口碑+3',
        effect: { money: 300, wearAll: 5, reputation: 3 },
      },
      {
        label: '正常收费',
        description: '资金+600，全体磨损+5',
        effect: { money: 600, wearAll: 5 },
      },
    ],
  },
  {
    id: 'rainy_day',
    type: 'positive',
    title: '下雨天',
    description: '今天下雨，室内娱乐项目人气大涨！',
    choices: [
      {
        label: '太棒了',
        description: '本回合额外收入+800',
        effect: { money: 800 },
      },
    ],
  },
  {
    id: 'power_outage',
    type: 'negative',
    title: '临时停电',
    description: '街区临时停电，半天没法营业。',
    choices: [
      {
        label: '自认倒霉',
        description: '资金损失-400',
        effect: { money: -400 },
      },
    ],
  },
];

export function getRandomEvents(count: number = 1): GameEvent[] {
  const shuffled = [...RANDOM_EVENTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
