import { cloneElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type RefAttributes } from "react";
import type { ListItem } from "../App";
import "./index.css";

interface RenderFunc<T> {
  (item: T, index: number, props: { style: React.CSSProperties; itemIndex: number }
  ):  ReactElement<RefAttributes<HTMLElement>>
}

interface VirtualListProps<T> {
  containerHeight: number;
  itemHeight: number;
  data?: ListItem[];
  isDynamic?: boolean;
  children: RenderFunc<T>
}

const useCacheChildrenNodes = (children: VirtualListProps<any>["children"]): VirtualListProps<any>["children"] => {
  const elMap = useRef<Map<number, ReactElement<RefAttributes<HTMLElement>>>>(new Map())
  const refPrevChildren = useRef(children);
  useEffect(() => {
    elMap.current = new Map();
    refPrevChildren.current = children;
  }, [children]);

  return (item, index, props) => {
    if (!elMap.current.has(index)) {
      elMap.current.set(index, children(item, index, props))
    }
    return elMap.current.get(index)!
  }
}

const getNodeHeight=(el:HTMLElement)=>{
  return el.offsetHeight
}



export const VirtualList = ({
  data,
  containerHeight,
  itemHeight,
  isDynamic = true,
  children
}: VirtualListProps<any>) => {

  const containerRef = useRef<HTMLDivElement>(null);
  const elHeightMap=useRef<Map<number,number>>(new Map())
  const [scrollTop, setScrollTop] = useState(0);
  const renderChild = useCacheChildrenNodes(children);
  let totalHeight;


  const handleScroll = () => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  };

  const visibleCount = useMemo(() => {
    return Math.floor(containerHeight / itemHeight);
  }, [containerHeight, itemHeight]);

  const [startIndex, endIndex] = useMemo(() => {
    const startIndex = scrollTop <= 0 ? 0 : Math.floor(scrollTop / itemHeight);
    return [startIndex, startIndex + visibleCount + 1];
  }, [itemHeight, scrollTop, visibleCount]);

  const visibleData = useMemo(() => {
    return data.slice(startIndex, endIndex);
  }, [data, endIndex, startIndex]);

  const renderChildren=useCallback((list:ListItem[],startIndex:number)=>{
    return list.map((item,index)=>{
      const originIndex=startIndex+index;
      const node=renderChild(item,originIndex,{
        style:{},
        itemIndex:index
      })
      return cloneElement(node,{
        key:originIndex,
        ref:(el: HTMLElement) => {
          const heightMap = elHeightMap.current
          if (el) {
            heightMap.set(originIndex, getNodeHeight(el))
          }
        },
      })
    })

  },[])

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
          style={{ transform: `translateY(${itemHeight * startIndex}px)` }}
        >
          {visibleData.map((item, index) => {
            return elMap.current.get(item.id) || (
              <div
                key={item.id}
                data-id={item.id}
                ref={firstElRef}
                className="list-item"
                style={{
                  height: `${itemHeight}px`,
                  lineHeight: `${itemHeight}px`,
                }}
              >
                {item.text}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
};
