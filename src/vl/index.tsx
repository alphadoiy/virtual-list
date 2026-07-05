import { cloneElement, useCallback, useEffect, useMemo, useRef, useState, type ReactElement, type RefAttributes } from "react";
import type { ListItem } from "../App";
import "./index.css";

interface RenderFunc<T> {
  (item: T, index: number, props: { style: React.CSSProperties; "data-index": number }
  ): ReactElement<RefAttributes<HTMLElement>>
}

export interface VirtualListProps<T> {
  containerHeight: number;
  itemHeight?: number;
  data: T[];
  isDynamic?: boolean;
  children: RenderFunc<T>
}

const defaultItemHeight = 32

const useCacheChildrenNodes = (children: VirtualListProps<ListItem>["children"]): VirtualListProps<ListItem>["children"] => {
  const elMap = useRef<Map<number, ReactElement<RefAttributes<HTMLElement>>>>(new Map())
  // 缓存生成子节点的函数
  const refPrevChildren = useRef(children);
  // 每次children变化时，清空缓存，并缓存新的children
  useEffect(() => {
    elMap.current = new Map();
    refPrevChildren.current = children;
  }, [children]);

  // 重新包装生成子节点的函数
  return (item, index, props) => {
    if (!elMap.current.has(index)) {
      elMap.current.set(index, children(item, index, props))
    }
    return elMap.current.get(index)!
  }
}

const getNodeHeight = (el: HTMLElement) => {
  return el.offsetHeight
}



export const VirtualList = ({
  data,
  containerHeight,
  itemHeight: propItemHeight,
  children
}: VirtualListProps<ListItem>) => {

  const containerRef = useRef<HTMLDivElement>(null);
  const elHeightMap = useRef<{ [key: number | symbol]: number }>({})
  const [scrollTop, setScrollTop] = useState(0);
  const renderChild = useCacheChildrenNodes(children);

  const itemHeight = propItemHeight || elHeightMap.current[Symbol.for("estimatedItemHeight")] || defaultItemHeight
  const visibleCount = useMemo(() => Math.ceil(containerHeight / itemHeight), [containerHeight, itemHeight])
  const totalHeight = useMemo(() => data.length * itemHeight, [data, itemHeight])
  // 这里需要减去containerHeight，因为无法滚动到最后一个元素
  const scrollPercentage = useMemo(() => {
    const maxScroll = Math.max(0, totalHeight - containerHeight);
    return maxScroll === 0 ? 0 : Math.min(1, scrollTop / maxScroll);
  }, [scrollTop, totalHeight, containerHeight])

  useEffect(() => {
    if (containerRef.current) {
      // 计算第一次渲染的元素高度
      const firstRenderElements = Object.values(elHeightMap.current)
      const averageHeight = firstRenderElements.reduce((sum, value) => sum + value, 0) / firstRenderElements.length;
      elHeightMap.current[Symbol.for("estimatedItemHeight")] = averageHeight;
    }
  }, [data])


  const handleScroll = () => {
    if (containerRef.current) {
      // 存在惯性滚动，需要限制
      setScrollTop(containerRef.current.scrollTop);
    }
  };

  // 将 useMemo 修改为 useCallback 并命名为 getRange
  const [startIndex, endIndex, startItemTop] = useMemo(() => {
    // 这里采用百分比的方式估计可见数据
    const itemIndex = Math.floor(scrollPercentage * data.length)
    console.log("itemIndex", itemIndex)
    // 计算前后的可见数据，也是一种估计
    const beforeCount = Math.floor(visibleCount * scrollPercentage)
    // 这里的减1 是因为itemIndex已经包含了一个元素
    const afterCount = visibleCount - beforeCount

    const itemScrollPercentage = itemIndex / data.length

    const itemHeight = elHeightMap.current[itemIndex] || defaultItemHeight;
    // 这里满足两个条件即可：
    // 基准元素的初始位置为containerHeight * scrollPercentage
    // 下一个基准元素和当前基准元素的距离为当前基准元素的高度
    // 本质上是构造一个连续的函数，初态（第一个元素在最开头）和终态（最后一个元素在最结尾）都有了，
    // 考虑自变量为每个元素，只需要映射好每个元素所在的位置即可，最简单的就是均分可见容器的高度，
    // 即每个元素的初始位置为containerHeight * scrollPercentage
    // 滚动条本质上就是进度条，尤其在当前虚拟列表的实现，滚动不一定是均匀的，
    // 同样1%的滚动，可能对应不同的高度，因为实际上的滚动依赖于当前的startItemTop的计算
    // 尽管不均匀，但是要确保连续，也就是滚动过程中，元素不会重叠错位，本质上就是确保元素之间的相对距离是正确的，也需要纳入函数构造的考虑范围内
    const itemRelativeTop = (containerHeight * scrollPercentage - (scrollPercentage - itemScrollPercentage) / (1 / data.length)) * itemHeight

    let startItemTop = itemRelativeTop + scrollTop;
    console.log("scrollTop", scrollTop)

    console.log("scrollPercentage", scrollPercentage)
    console.log("itemRelativeTop", itemRelativeTop)
    for (let i = 1; i <= beforeCount; i++) {
      const height = elHeightMap.current[itemIndex - i] || defaultItemHeight;
      startItemTop -= height;
    }

    return [Math.max(0, itemIndex - beforeCount), Math.min(data.length, itemIndex + afterCount), startItemTop]
  }, [scrollPercentage, data.length, visibleCount, containerHeight, scrollTop])

  const visibleData = useMemo(() => {
    console.log(startIndex, endIndex)
    return data.slice(startIndex, endIndex)
  }, [startIndex, endIndex, data])

  const renderChildren = useCallback((list: ListItem[], startIndex: number) => {
    return list.map((item, index) => {
      const originIndex = startIndex + index;
      const node = renderChild(item, originIndex, {
        style: {},
        "data-index": index,
      })
      return cloneElement(node, {
        key: originIndex,
        ref: (el: HTMLElement) => {
          const heightMap = elHeightMap.current
          if (el) {
            heightMap[originIndex] = getNodeHeight(el)
          }
        },
      })
    })

  }, [renderChild])

  return (
    <div
      className="virtual-list-container"
      ref={containerRef}
      style={{ height: `${containerHeight}px`, width: '200px' }}
      onScroll={handleScroll}
    >
      <div
        className="virtual-list-phantom"
        style={{ height: `${totalHeight}px` }}
      >
        <div
          className="virtual-list-content"
          style={{ transform: `translateY(${startItemTop}px)` }}
        >
          {renderChildren(visibleData, startIndex)}
        </div>
      </div>
    </div>
  );
};
