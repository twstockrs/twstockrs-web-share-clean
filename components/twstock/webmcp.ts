import {analysisIssues,classifyStockInput,stateCatalog,type AnalysisState} from './model';

type LiveWorkspace={state:AnalysisState;ready:boolean;add:(ids:string[],stableIds?:boolean)=>string[]};
type AddResult={added:string[];count:number;rejected:string[];error?:{code:string;message:string}};

// Keep the published names compatible with existing clients. "demo" in a
// legacy name does not determine the currently enabled dataset.
export function createWebMcpTools(current:()=>LiveWorkspace,commit:(action:()=>void)=>void){
 return [
  {
   name:'read_twstockrs_demo_state',
   description:'讀取目前 TWStockRS 分析條件與股票清單。currentList 是可直接交給 add_demo_stocks 的穩定 ID；runtime.catalog 另有股票代號 code。runtime.dataset_kind 為 source 時使用匯入來源價格，test 為合成測試價格；無 runtime 時為 DEMO。只讀目前狀態，不重算或保證來源品質；名稱中的 demo 保留作相容用途。',
   inputSchema:{type:'object',properties:{},additionalProperties:false},
   annotations:{readOnlyHint:true},
   execute:()=>{const {state}=current();return {...state,currentList:[...state.currentList]}}
  },
  {
   name:'add_demo_stocks',
   description:'將股票代號（如 2330）或 read_twstockrs_demo_state 回傳的 currentList／runtime.catalog.id 穩定 ID 加入目前 Stock Move 清單，可混用，最多 100 筆。只接受目前市場可選的股票／ETF，沿用當下方案容量、去重與分析限制，不建立行情。回傳 added 穩定 ID、count 與 rejected 拒絕原因；格式或工作台狀態錯誤回傳 error。名稱中的 demo 僅為相容名稱。',
   inputSchema:{type:'object',properties:{ids:{type:'array',description:'股票代號或目前市場目錄中的穩定 ID，可在同一批混用。',items:{type:'string',minLength:1,maxLength:128},minItems:1,maxItems:100}},required:['ids'],additionalProperties:false},
   annotations:{readOnlyHint:false},
   execute:(input:unknown):AddResult=>{
    const live=current(),result:AddResult={added:[],count:live.state.currentList.length,rejected:[]};
    const fail=(code:string,message:string):AddResult=>({...result,error:{code,message}});
    if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>key!=='ids'))return fail('INVALID_INPUT','請提供 {ids:[股票代號或穩定 ID]}，不接受其他欄位。');
    const ids=(input as {ids?:unknown}).ids;
    if(!Array.isArray(ids)||ids.length<1||ids.length>100||ids.some(id=>typeof id!=='string'||!id.trim()||id.length>128))return fail('INVALID_INPUT','ids 須為 1–100 筆非空字串，每筆最多 128 字元；可使用股票代號或目前目錄的穩定 ID。');
    if(!live.ready)return fail('NOT_READY','市場資料尚未就緒，請等待工作台載入完成後重試。');
    if(live.state.mode!=='Stock Move')return fail('STOCK_MODE_REQUIRED','請先切換至 Stock Move，再新增股票。');
    const issues=analysisIssues(live.state);
    if(issues.length)return fail('ANALYSIS_RESTRICTED','目前分析條件不適用：'+issues.join('；'));
    const available=stateCatalog(live.state),resolved:string[]=[];
    for(const inputId of ids as string[]){
     const id=inputId.trim(),byId=available.filter(entity=>entity.id===id),matches=byId.length?byId:available.filter(entity=>entity.code===id);
     if(matches.length!==1){result.rejected.push(inputId+(matches.length?' 對應多個標的，請使用目錄中的穩定 ID':' 不在目前市場目錄中'));continue}
     const entity=matches[0];
     if(entity.searchable===false||entity.kind&&entity.kind!=='stock'&&entity.kind!=='etf'){result.rejected.push(inputId+' 不是目前可選的股票／ETF');continue}
     resolved.push(entity.id);
    }
    const classified=classifyStockInput(resolved,live.state,true);
    result.rejected.push(...classified.rejected);
    if(classified.accepted.length)commit(()=>{result.added=current().add(classified.accepted,true)});
    result.count=current().state.currentList.length;
    return result;
   }
  }
 ];
}
