import { useState } from 'react'

const PRODUCTS = [
  { category: 'Fruits', price: '$1', stocked: true, name: 'Apple' },
  { category: 'Fruits', price: '$1', stocked: true, name: 'Dragonfruit' },
  { category: 'Fruits', price: '$2', stocked: false, name: 'Passionfruit' },
  { category: 'Vegetables', price: '$2', stocked: true, name: 'Spinach' },
  { category: 'Vegetables', price: '$4', stocked: false, name: 'Pumpkin' },
  { category: 'Vegetables', price: '$1', stocked: true, name: 'Peas' },
]

// 第 1 步拆组件：FilterableProductTable → SearchBar + ProductTable → ProductCategoryRow + ProductRow
export default function ThinkingInReact() {
  return (
    <div className="card">
      <h2>任务 3：Thinking in React 四步法</h2>
      <p className="note">照官网“可搜索的产品表格”实例走一遍：拆组件 → 写静态版 → 找 state → 确定 state 位置。</p>

      <div className="sub">
        <h3>第 1 步 拆组件</h3>
        <pre className="code">{`FilterableProductTable
├── SearchBar                      （搜索框 + 仅显示有货复选框）
└── ProductTable                   （表头 + 分行渲染）
    ├── ProductCategoryRow         （分类行）
    └── ProductRow                 （产品行）`}</pre>
      </div>

      <div className="sub">
        <h3>第 2 步 写静态版</h3>
        <p className="note">先用 mock 数据写死 JSX，只画界面、不写任何 state（下面表格的数据就是数据源）。</p>
      </div>

      <div className="sub">
        <h3>第 3 步 找 state</h3>
        <p className="note">
          会变的数据：searchText（搜索词）、inStockOnly（是否只看有货）。<br />
          能算出来的不设 state：过滤后的产品列表、分类行、分类数量，全部由 searchText + inStockOnly + 原始数据计算得到。
        </p>
      </div>

      <div className="sub">
        <h3>第 4 步 确定 state 位置</h3>
        <p className="note">
          searchText 与 inStockOnly 被 SearchBar（输入）和 ProductTable（过滤）同时用到，共同最近父组件是 FilterableProductTable，
          所以两个 state 都放在它里面，通过 props 向下传、通过回调向上改。
        </p>
      </div>

      <div className="sub">
        <h3>运行效果（四步法的产物）</h3>
        <FilterableProductTable products={PRODUCTS} />
      </div>
    </div>
  )
}

function FilterableProductTable({ products }) {
  const [searchText, setSearchText] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  return (
    <div>
      <SearchBar
        searchText={searchText}
        inStockOnly={inStockOnly}
        onSearchTextChange={setSearchText}
        onInStockOnlyChange={setInStockOnly}
      />
      <ProductTable products={products} searchText={searchText} inStockOnly={inStockOnly} />
    </div>
  )
}

function SearchBar({ searchText, inStockOnly, onSearchTextChange, onInStockOnlyChange }) {
  return (
    <div className="filter-box">
      <input
        value={searchText}
        placeholder="搜索产品…"
        onChange={(e) => onSearchTextChange(e.target.value)}
      />
      <label>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onInStockOnlyChange(e.target.checked)}
        />{' '}
        仅显示有货产品
      </label>
    </div>
  )
}

function ProductTable({ products, searchText, inStockOnly }) {
  const rows = []
  let lastCategory = null

  products.forEach((product) => {
    if (product.name.toLowerCase().indexOf(searchText.toLowerCase()) === -1) return
    if (inStockOnly && !product.stocked) return
    if (product.category !== lastCategory) {
      rows.push(<ProductCategoryRow category={product.category} key={product.category} />)
    }
    rows.push(<ProductRow product={product} key={product.name} />)
    lastCategory = product.category
  })

  return (
    <table className="product-table">
      <thead>
        <tr>
          <th style={{ textAlign: 'left', padding: '7px 10px' }}>Name</th>
          <th style={{ textAlign: 'left', padding: '7px 10px' }}>Price</th>
        </tr>
      </thead>
      <tbody>{rows.length === 0 ? <tr><td colSpan={2}>没有匹配的产品</td></tr> : rows}</tbody>
    </table>
  )
}

function ProductCategoryRow({ category }) {
  return (
    <tr>
      <td colSpan={2} style={{ fontWeight: 700, background: '#fafbfe' }}>
        {category}
      </td>
    </tr>
  )
}

function ProductRow({ product }) {
  const name = product.stocked ? product.name : <span style={{ color: '#dc2626' }}>{product.name}</span>
  return (
    <tr className={product.stocked ? '' : 'out'}>
      <td>{name}</td>
      <td>{product.price}</td>
    </tr>
  )
}
