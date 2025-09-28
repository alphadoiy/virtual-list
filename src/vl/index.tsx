import { useMemo, useRef, useState } from "react";
import type { ListItem } from "../App";
import "./index.css";

interface VirtualListProps {
  data: ListItem[];
  containerHeight: number;
  itemHeight: number;
}

export const VirtualList = ({
  data,
  containerHeight,
  itemHeight,
}: VirtualListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  const totalHeight = data.length * itemHeight;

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

  return (
    <div
      className="virtual-list-container"
      ref={containerRef}
      style={{ height: `${containerHeight}px`,width:'200px' }}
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
          {visibleData.map((item) => (
            <div
              key={item.id}
              className="list-item"
              style={{
                height: `${itemHeight}px`,
                lineHeight: `${itemHeight}px`,
              }}
            >
              {item.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
