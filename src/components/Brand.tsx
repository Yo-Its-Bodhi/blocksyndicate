export function Brand({compact=false}:{compact?:boolean}){
  return <div className={`brand ${compact?'brand--compact':''}`} aria-label="Block Syndicate">
    <span className="brand__stamp">BS</span><span className="brand__words"><b>BLOCK</b><em>SYNDICATE</em></span>
  </div>;
}
