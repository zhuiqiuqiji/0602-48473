## 1. 架构设计

```mermaid
graph TD
    A["Vue 3 应用层"] --> B["游戏主组件 PoleVaultGame.vue"]
    B --> C["Canvas 渲染层"]
    B --> D["游戏状态管理"]
    B --> E["物理引擎模块"]
    C --> F["场景渲染"]
    C --> G["角色渲染"]
    E --> H["助跑物理"]
    E --> I["撑杆弹性物理"]
    E --> J["抛体运动物理"]
    D --> K["游戏状态机"]
    D --> L["分数与高度管理"]
```

## 2. 技术描述

- **前端框架**：Vue 3 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **渲染方式**：HTML5 Canvas 2D
- **状态管理**：Vue Composition API (ref/reactive)
- **构建工具**：Vite

## 3. 目录结构

```
src/
├── components/
│   └── PoleVaultGame.vue     # 游戏主组件
├── composables/
│   ├── useGameEngine.ts      # 游戏引擎逻辑
│   └── usePhysics.ts         # 物理计算模块
├── types/
│   └── game.ts               # 类型定义
├── utils/
│   └── constants.ts          # 游戏常量配置
├── App.vue                   # 应用根组件
├── main.ts                   # 入口文件
└── style.css                 # 全局样式
```

## 4. 路由定义

| 路由 | 用途 |
|------|------|
| / | 游戏主页面，包含完整游戏体验 |

## 5. 游戏状态定义

### 5.1 游戏状态枚举

```typescript
enum GameState {
  IDLE = 'idle',         // 待开始
  RUNNING = 'running',   // 助跑中
  PLANTING = 'planting', // 插杆瞬间
  BENDING = 'bending',   // 撑杆弯曲
  LAUNCHING = 'launching', // 弹起升空
  FLYING = 'flying',     // 腾空飞行
  CLEARING = 'clearing', // 过杆中
  FALLING = 'falling',   // 下落
  SUCCESS = 'success',   // 成功
  FAIL = 'fail',         // 失败
}
```

### 5.2 运动员状态

```typescript
interface PlayerState {
  x: number;           // 水平位置
  y: number;           // 垂直位置
  vx: number;          // 水平速度
  vy: number;          // 垂直速度
  angle: number;       // 身体角度
}
```

### 5.3 撑杆状态

```typescript
interface PoleState {
  x: number;           // 插地点x坐标
  angle: number;       // 撑杆角度
  bendAmount: number;  // 弯曲程度 0-1
  length: number;      // 撑杆长度
}
```

## 6. 核心物理计算

### 6.1 助跑阶段
- 加速度随按键时间线性增加
- 最大速度限制
- 位置更新：x += vx * dt

### 6.2 撑杆弯曲阶段
- 动能转化为弹性势能
- 撑杆角度逐渐增大
- 弯曲程度先增后减

### 6.3 腾空阶段
- 重力加速度作用
- 抛物线运动轨迹
- 碰撞检测（与横杆）

## 7. 渲染层

使用 Canvas 2D API 绘制：
- 背景（天空渐变、云朵、草地、跑道）
- 跳高架和横杆
- 运动员（简笔画风格）
- 撑杆（带弯曲变形效果）
- UI 文字（分数、高度、提示）
