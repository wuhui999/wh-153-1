## 1. 架构设计

```mermaid
graph TD
    "React 前端（Vite）" --> "Zustand 状态管理"
    "Zustand 状态管理" --> "游戏核心逻辑（回合/磨损/经济）"
    "游戏核心逻辑（回合/磨损/经济）" --> "React 组件渲染"
    "Zustand 状态管理" --> "localStorage 本地存档"
    "React 组件渲染" --> "页面（球馆/操作/事件/统计/结算）"
    "React 组件渲染" --> "UI 组件（卡片/按钮/图表）"
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **状态管理**：Zustand@4（轻量、简洁，适合游戏状态）
- **样式方案**：Tailwind CSS@3
- **路由**：React Router DOM@6
- **图表**：原生 SVG 自绘折线图（减少外部依赖）
- **图标**：lucide-react
- **后端**：无（纯前端，localStorage 存档）
- **数据库**：localStorage（浏览器本地存储）

## 3. 路由定义
| 路由 | 页面 | 用途 |
|-----|-----|-----|
| `/` | 球馆页 | 首页，展示球馆状态与台面 |
| `/action` | 操作页 | 选择经营行动 |
| `/events` | 事件页 | 查看回合事件 |
| `/stats` | 统计页 | 历史数据与趋势 |
| `/settlement` | 结算页 | 季度评分 |

## 5. 数据模型

### 5.1 数据模型定义

```mermaid
erDiagram
    "GameState" {
        int round "当前回合"
        int quarter "当前季度"
        float money "资金"
        float reputation "口碑 0-100"
        int actionPoints "剩余行动点"
        float basePrice "基础单价"
        Table[] tables "台面数组"
        HistoryRecord[] history "历史记录"
        GameEvent[] events "本回合事件"
        int quarterStartRound "季度起始回合"
    }
    "Table" {
        int id "台面ID"
        string name "台号"
        float wear "磨损值 0-100"
        int quality "品质等级 1-3"
    }
    "HistoryRecord" {
        int round "回合数"
        float money "资金"
        float reputation "口碑"
        float avgWear "平均磨损"
        float income "本回合收入"
        int customers "客流"
    }
    "GameEvent" {
        string id "事件ID"
        string type "positive/negative/neutral"
        string title "事件标题"
        string description "事件描述"
        EventChoice[] choices "可选项"
    }
    "EventChoice" {
        string label "选项文字"
        function effect "效果函数"
    }
```

### 5.2 游戏核心数值设定

**初始状态**
- 资金：10000 元
- 口碑：70
- 回合：1
- 行动点/回合：2
- 台面数量：4 张
- 初始磨损：每台 10-20
- 基础单价：50 元/局

**成本与效果**
| 操作 | 成本 | 行动点 | 效果 |
|-----|-----|-------|-----|
| 打蜡 | 200元/台 | 1 | 选中台面磨损 -30 |
| 换台 | 3000元/台 | 2 | 选中台面磨损归零，品质+1 |
| 办赛 | 1500元 | 1 | 本回合收入×2，全部台面磨损+15，口碑+5 |
| 调价 | 0 | 1 | 调整基础单价 ±10元，影响客流系数 |

**磨损机制**
- 每回合自然磨损：+3 ~ +8（随机）
- 磨损 > 70：顾客满意度下降，口碑 -2/回合
- 磨损 > 90：无法使用，收入损失

**客流与收入**
- 基础客流 = 10 + 口碑 × 0.5
- 客流系数：价格 50 元时=1.0，每±10元系数∓0.1
- 单回合收入 = 客流 × 单价 × 可用台数比例
