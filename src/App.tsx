import { VirtualList } from "./vl";

// 模拟海量数据
export interface ListItem {
  id: number;
  text: string;
}

const largeListData: ListItem[] = [];
for (let i = 0; i < 10000; i++) {
  largeListData.push({ id: i, text: `列表项 ${i + 1}` });
}

const App = () => {
  return (
    <div className="App">
      <VirtualList
        data={largeListData}
        containerHeight={400} // 容器高度
        itemHeight={50}
      >
        {(item, _, props) => (
          <div {...props} style={{ ...props.style, height: '50px', border: '1px solid #ccc', padding: '10px' }}>
            {item.text}
          </div>
        )}
      </VirtualList>
    </div>
  );
};

export default App;
