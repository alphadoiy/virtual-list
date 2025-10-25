# Virtual List

一个基于 React + TypeScript 实现的高性能虚拟列表组件，支持海量数据的流畅滚动。

## ✨ 特性

- 🚀 **高性能**: 只渲染可见区域的列表项，支持 10000+ 数据量
- 📦 **轻量级**: 零依赖，核心代码不到 200 行
- 🎯 **TypeScript**: 完整的类型定义支持
- 🔧 **灵活配置**: 支持固定高度和动态高度
- 💾 **智能缓存**: 内置 DOM 节点缓存机制，避免重复渲染
- 📐 **精确计算**: 基于滚动百分比的精确可见区域计算

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

## 📖 使用示例

### 基础用法

```tsx
import { VirtualList } from "./vl";

interface ListItem {
  id: number;
  text: string;
}

const data: ListItem[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i,
  text: `列表项 ${i + 1}`
}));

function App() {
  return (
    <VirtualList
      data={data}
      containerHeight={400}
      itemHeight={50}
    >
      {(item, index, props) => (
        <div {...props} style={{ ...props.style, height: '50px' }}>
          {item.text}
        </div>
      )}
    </VirtualList>
  );
}
```

### 动态高度

```tsx
<VirtualList
  data={data}
  containerHeight={400}
  isDynamic={true}
>
  {(item, index, props) => (
    <div {...props}>
      {/* 内容高度可变 */}
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </div>
  )}
</VirtualList>
```

## 🔧 API

### VirtualListProps

| 属性 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `data` | `T[]` | ✅ | - | 列表数据源 |
| `containerHeight` | `number` | ✅ | - | 容器高度（px） |
| `itemHeight` | `number` | ❌ | `32` | 列表项固定高度（px），不传则自动计算 |
| `isDynamic` | `boolean` | ❌ | `false` | 是否为动态高度模式 |
| `children` | `RenderFunc<T>` | ✅ | - | 渲染函数 |

### RenderFunc

```typescript
type RenderFunc<T> = (
  item: T,
  index: number,
  props: {
    style: React.CSSProperties;
    "data-index": number;
  }
) => ReactElement<RefAttributes<HTMLElement>>;
```

**参数说明：**
- `item`: 当前列表项数据
- `index`: 在原始数据中的索引
- `props`: 必须传递给渲染元素的属性对象
  - `style`: 样式对象（用于定位）
  - `data-index`: 数据索引属性

**注意事项：**
- 必须将 `props` 展开到渲染的元素上
- 返回的元素必须支持 `ref` 属性

## 🎯 核心原理

### 1. 虚拟滚动

只渲染可视区域内的列表项，减少 DOM 节点数量：

```
总数据: 10000 条
容器高度: 400px
列表项高度: 50px
实际渲染: 约 8-10 个列表项
```

### 2. 滚动计算

通过滚动百分比计算当前可见的数据范围：

```typescript
const scrollPercentage = scrollTop / (totalHeight - containerHeight);
const itemIndex = Math.floor(scrollPercentage * data.length);
const beforeCount = Math.floor(visibleCount * scrollPercentage);
const afterCount = visibleCount - beforeCount;
```

### 3. 高度管理

- **固定高度**: 使用 `itemHeight` 属性
- **动态高度**: 实时测量每个元素的 `offsetHeight` 并缓存
- **估算高度**: 基于已渲染元素的平均高度估算未渲染元素

### 4. 性能优化

- **节点缓存**: 缓存已创建的 React 元素，避免重复创建
- **精确定位**: 使用 `transform: translateY()` 实现高性能的位置更新
- **边界处理**: 防止滚动溢出和边界计算错误

## 📂 项目结构

```
virtual-list/
├── src/
│   ├── vl/
│   │   ├── index.tsx      # 虚拟列表核心组件
│   │   └── index.css      # 样式文件
│   ├── App.tsx            # 示例应用
│   ├── main.tsx           # 入口文件
│   └── index.css          # 全局样式
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🛠️ 技术栈

- **React 19**: UI 框架
- **TypeScript 5**: 类型系统
- **Vite**: 构建工具
- **ESLint**: 代码检查
- **Husky + Commitlint**: Git 提交规范

## 📝 开发规范

本项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```bash
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
perf: 性能优化
test: 测试相关
chore: 构建/工具链相关
```

## 🐛 已知问题

- 动态高度模式下首次渲染可能会有轻微的位置跳动
- 滚动惯性可能导致 `scrollTop` 超出预期范围（已处理）

## 🔮 后续计划

- [ ] 支持横向虚拟滚动
- [ ] 添加滚动到指定位置的 API
- [ ] 优化动态高度的计算性能
- [ ] 添加单元测试
- [ ] 支持无限加载

## 📄 License

MIT

## 👨‍💻 作者

alphadoiy

---

⭐ 如果这个项目对你有帮助，欢迎 Star！

