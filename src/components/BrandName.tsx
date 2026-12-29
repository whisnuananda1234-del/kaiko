export const brandName = "San You Hao";
export const brandHanzi = "三友好";

export function BrandName() {
  return <span className="brand-name">
    <span>{brandName}</span>
    <span className="brand-hanzi" lang="zh-Hans">{brandHanzi}</span>
  </span>;
}
