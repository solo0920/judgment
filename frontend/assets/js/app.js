(()=>{var su=Object.defineProperty;var Ra=(e,t)=>{for(var a in t)su(e,a,{get:t[a],enumerable:!0})};var Vr="judgment.api_base",us="judgment.admin_token",Wr="http://127.0.0.1:9200",Ot=class extends Error{constructor(t,a=0,s=null){super(t),this.name="ApiError",this.status=a,this.detail=s}};function Fo(e){return["localhost","127.0.0.1","::1","[::1]"].includes(e)}function Pa(e){let t=String(e??"").trim();if(!t||t==="/")return"";t=t.replace(/\/+$/,""),!/^https?:\/\//i.test(t)&&!t.startsWith("/")&&(t=`${Fo(t.split(":")[0])?"http":"https"}://${t}`);try{let a=new URL(t,window.location.href);return a.protocol!=="http:"&&a.protocol!=="https:"?"":`${a.origin}${a.pathname==="/"?"":a.pathname.replace(/\/+$/,"")}`}catch{return t}}function Kr(e){let t=Pa(e);if(!t)return!0;try{let a=new URL(t);return a.protocol==="http:"||a.protocol==="https:"}catch{return!1}}function Yr(){try{let e=new URLSearchParams(window.location.search);return e.has("api")?Pa(e.get("api")):null}catch{return null}}function Xr(){try{let e=window.localStorage.getItem(Vr);return e===null?null:Pa(e)}catch{return null}}function Zr(){let e=window.JUDGMENT_CONFIG&&window.JUDGMENT_CONFIG.apiBase;return Pa(e||"")}function $a(){let e=Yr();if(e!==null)return e;let t=Xr();if(t!==null)return t;let a=Zr();return a||(window.location.protocol==="file:"?Wr:"")}function nu(){if(Yr()!==null)return!0;let e=Xr();return e!==null?!!e:!!Zr()}function da(){return Yr()!==null?"query":Xr()!==null?"storage":Zr()?"config":window.location.protocol==="file:"?"file-default":"same-origin"}function En(){return nu()||window.location.protocol==="file:"||!window.JUDGMENT_CONFIG?!1:!Fo(window.location.hostname)}function ei(e){let t=Pa(e);try{t?window.localStorage.setItem(Vr,t):window.localStorage.removeItem(Vr)}catch{}return t}function Nn(){try{let e=String(window.sessionStorage.getItem(us)||"").trim();if(e)return e;let t=String(window.localStorage.getItem(us)||"").trim();return t?(window.sessionStorage.setItem(us,t),window.localStorage.removeItem(us),t):""}catch{return""}}function Cn(e){let t=String(e||"").trim();try{t?window.sessionStorage.setItem(us,t):window.sessionStorage.removeItem(us),window.localStorage.removeItem(us)}catch{}return t}function jn(){return da()==="query"?"":Nn()}function Ja(e=$a()){return e||"\u540C\u6E90\uFF08\u76EE\u524D\u7DB2\u57DF\uFF09"}function qt(e,t=$a()){return t?`${t}${e.startsWith("/")?e:`/${e}`}`:e}function Jr(){return da()==="query"?"":$a()}async function ru(){let e=jn(),t={Accept:"application/json"};e&&(t["X-Judgment-Admin-Token"]=e);try{let a=await fetch(qt("/api/auth/sse-ticket"),{method:"POST",headers:t,credentials:"include"});if(!a.ok)return"";let s=await a.json();return String(s.ticket||"")}catch{return""}}function Dt(e,t,{onError:a=null,onProgress:s=null}={}){if(document.body.classList.contains("is-demo-visitor"))return()=>{};let n=(Array.isArray(e)?e:[e]).map(b=>String(b||"").trim()).filter(Boolean);if(!n.length||typeof EventSource>"u")return()=>{};let i=null,o=0,l=!1,d=null,u=b=>{let p={};try{p=JSON.parse(b.data||"{}")}catch{p={}}p.initial&&o<=1&&!p.snapshot||t?.(p.topic||n[0],p)},v=b=>{let p={};try{p=JSON.parse(b.data||"{}")}catch{p={}}s?.(p.topic||n[0],p)},h=async()=>{if(l)return;let b=await ru();if(l)return;let p=new URLSearchParams({topic:n.join(",")});b&&p.set("ticket",b),i=new EventSource(qt(`/api/events/stream?${p.toString()}`),{withCredentials:!0}),i.onopen=()=>{o+=1,d&&(window.clearTimeout(d),d=null)},i.addEventListener("refresh",u),i.addEventListener("progress",v),i.onerror=()=>{a?.(),!(l||!i)&&(i.close(),i=null,!d&&(d=window.setTimeout(()=>{d=null,h()},3e3)))}};return h(),()=>{l=!0,d&&(window.clearTimeout(d),d=null),i&&(i.removeEventListener("refresh",u),i.removeEventListener("progress",v),i.close(),i=null)}}var Mn=new Map,Tn=new Map;function iu({cached:e=!1}={}){let t=e?"/api/quality?cached=1":"/api/quality",a=Tn.get(t);if(a)return a;let s=X(t,{timeout:18e4,trackClient:!1});Tn.set(t,s);let n=()=>window.setTimeout(()=>{Tn.get(t)===s&&Tn.delete(t)},1500);return s.then(n,n),s}function ou({cached:e=!1,slim:t=!1}={}){let a=new URLSearchParams;e&&a.set("cached","1"),t&&a.set("slim","1");let s=a.toString(),n=`/api/processing${s?`?${s}`:""}`,i=Mn.get(n);if(i)return i;let o=X(n,{timeout:45e3,trackClient:!1});Mn.set(n,o);let l=()=>window.setTimeout(()=>{Mn.get(n)===o&&Mn.delete(n)},1500);return o.then(l,l),o}function ti(e){return`\u7121\u6CD5\u9023\u7DDA\u5230\u4F3A\u670D\u5668${e?`\uFF08${e}\uFF09`:""}\uFF0C\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u662F\u5426\u555F\u52D5\uFF0C\u6216\u5230\u300C\u7CFB\u7D71\u6E2C\u8A66\u300D\u9801\u8A2D\u5B9A\u5F8C\u7AEF\u4F4D\u5740\u3002`}async function X(e,t={}){let{base:a,...s}=t,n=a!==void 0?Pa(a):$a(),i=new AbortController,o=t.timeout===void 0?3e4:t.timeout,l=o>0?window.setTimeout(()=>i.abort(),o):null,d=Date.now(),u=performance.now(),v=t.requestId||Ho(),h={Accept:"application/json",...t.body?{"Content-Type":"application/json"}:{},"X-Judgment-Request-Id":v,"X-Judgment-Client-Started-At":String(d),...jn()?{"X-Judgment-Admin-Token":jn()}:{},...t.headers||{}},b;try{b=await fetch(qt(e,n),{...s,headers:h,credentials:"include",signal:i.signal})}catch(x){throw x.name==="AbortError"?new Ot("\u8ACB\u6C42\u903E\u6642\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",0,null):new Ot(ti(n),0,x)}finally{l&&window.clearTimeout(l)}let p=null;if((b.headers.get("content-type")||"").includes("application/json"))try{p=await b.json()}catch{p=null}else try{p=await b.text()}catch{p=null}let y=performance.now(),_=b.headers.get("X-Judgment-Request-Id")||v;if(t.trackClient!==!1&&_){let x=Math.round(performance.now()-u);window.requestAnimationFrame(()=>{window.requestAnimationFrame(()=>{zo({request_id:_,route:`${window.location.pathname}${window.location.hash||""}`,total_ms:x,render_ms:Math.max(0,Math.round(performance.now()-y)),status:b.ok?"success":"failed"})})})}if(!b.ok){b.status===403&&p&&typeof p=="object"&&["demo_closed","demo_hard_disabled"].includes(p.code)&&window.dispatchEvent(new CustomEvent("judgment:demo-denied",{detail:p}));let x=p&&typeof p=="object"?p.detail||p.message:p,L=typeof x=="string"&&x?x:`\u4F3A\u670D\u5668\u56DE\u61C9 ${b.status}\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002`;throw new Ot(L,b.status,x)}return p}function Ho(){try{if(window.crypto&&typeof window.crypto.randomUUID=="function")return window.crypto.randomUUID().replace(/-/g,"").slice(0,32)}catch{}return`req${Date.now().toString(36)}${Math.random().toString(36).slice(2,10)}`}function zo(e){if(!document.body.classList.contains("is-demo-visitor"))try{fetch(qt("/api/performance/client",$a()),{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(e),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}async function Uo(e){let t=Pa(e);if(!Kr(t))throw new Ot("API \u4F4D\u5740\u683C\u5F0F\u4E0D\u6B63\u78BA\uFF0C\u8ACB\u8F38\u5165 http:// \u6216 https:// \u958B\u982D\u7684\u7DB2\u5740\u3002");let a=performance.now(),s=new AbortController,n=window.setTimeout(()=>s.abort(),1e4);try{let i=await fetch(qt("/api/health",t),{headers:{Accept:"application/json"},signal:s.signal});if(!i.ok)throw new Ot(`API \u56DE\u61C9 ${i.status}\u3002`,i.status);let o=await i.json();return{base:t,version:o.version||"\u2014",duration_ms:Math.round(performance.now()-a)}}catch(i){throw i instanceof Ot?i:i.name==="AbortError"?new Ot("\u9023\u7DDA\u6E2C\u8A66\u903E\u6642\uFF0C\u8ACB\u78BA\u8A8D API \u4F4D\u5740\u8207\u7DB2\u8DEF\u3002",0,i):new Ot(ti(t),0,i)}finally{window.clearTimeout(n)}}var B={health(){return X("/api/health")},authMe(){return X("/api/auth/me",{base:Jr(),trackClient:!1})},authLogout(){return X("/api/auth/logout",{method:"POST",base:Jr(),trackClient:!1})},authLogoutAll(){return X("/api/auth/logout-all",{method:"POST",base:Jr(),trackClient:!1})},demoStatus(){return X("/api/demo/status",{timeout:15e3,trackClient:!1})},adminDemo(){return X("/api/admin/demo",{timeout:15e3,trackClient:!1})},updateDemo(e){return X("/api/admin/demo",{method:"PUT",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},adminSecurityAudit(e=20){return X(`/api/admin/security-audit?limit=${encodeURIComponent(e)}`,{timeout:15e3,trackClient:!1})},closeDemo(){return X("/api/admin/demo/close",{method:"POST",body:JSON.stringify({}),timeout:3e4,trackClient:!1})},adminSiteVersion(){return X("/api/admin/site",{timeout:15e3,trackClient:!1})},checkSiteVersion(){return X("/api/admin/site/check",{method:"POST",body:JSON.stringify({}),timeout:3e4,trackClient:!1})},deploySiteVersion(){return X("/api/admin/site/deploy",{method:"POST",body:JSON.stringify({}),timeout:3e4,trackClient:!1})},demoAudit(e=20){let t=new URLSearchParams({limit:String(e)});return X(`/api/admin/demo/audit?${t.toString()}`,{timeout:15e3,trackClient:!1})},status(){return X("/api/status",{trackClient:!1})},ollamaHosts(){return X("/api/llama-server/hosts",{timeout:3e4,trackClient:!1})},addOllamaHost(e){return X("/api/llama-server/hosts",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},updateOllamaHost(e,t){return X(`/api/llama-server/hosts/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},deleteOllamaHost(e){return X(`/api/llama-server/hosts/${encodeURIComponent(e)}`,{method:"DELETE",timeout:3e4,trackClient:!1})},activateOllamaHost(e){return X(`/api/llama-server/hosts/${encodeURIComponent(e)}/activate`,{method:"POST",timeout:3e4,trackClient:!1})},deactivateOllamaHosts(){return X("/api/llama-server/hosts/deactivate",{method:"POST",timeout:3e4,trackClient:!1})},reorderOllamaHosts(e){return X("/api/llama-server/hosts/reorder",{method:"POST",body:JSON.stringify({host_ids:e}),timeout:3e4,trackClient:!1})},checkOllamaCapabilities(){return X("/api/llama-server/hosts/capabilities/test",{method:"POST",timeout:18e4,trackClient:!1})},selectOllamaModel(e,t){return X(`/api/llama-server/hosts/${encodeURIComponent(e)}/models/select`,{method:"POST",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},clearOllamaModel(e,t){return X(`/api/llama-server/hosts/${encodeURIComponent(e)}/models/clear`,{method:"POST",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},systemUsage(){return X("/api/system-usage",{trackClient:!1})},indexVersions(){return X("/api/index-versions",{trackClient:!1})},indexVersion(e){return X(`/api/index-versions/${encodeURIComponent(e)}`,{trackClient:!1})},validateIndexVersion(e){return X(`/api/index-versions/${encodeURIComponent(e)}/validate`,{method:"POST",trackClient:!1})},activateIndexVersion(e){return X(`/api/index-versions/${encodeURIComponent(e)}/activate`,{method:"POST",trackClient:!1})},rollbackIndexVersion(){return X("/api/index-versions/rollback",{method:"POST",trackClient:!1})},reconcileIndexAlias(e=!1){return X("/api/index-alias/reconcile",{method:"POST",body:JSON.stringify({repair:!!e}),trackClient:!1})},catalog(){return X("/api/catalog")},homeSummary(){return X("/api/home")},judgmentStats(){return X("/api/judgment-stats")},query({database:e,filters:t,page:a=1,pageSize:s=25}){return X("/api/query",{method:"POST",body:JSON.stringify({database:e,filters:t,page:a,page_size:s})})},dataSuggest({kind:e,query:t="",limit:a=12}){let s=new URLSearchParams({kind:e,query:t,limit:String(a)});return X(`/api/data/suggest?${s.toString()}`,{timeout:45e3,trackClient:!1})},schemaSuggest({database:e,table:t,column:a,query:s,limit:n=1e3}){let i=new URLSearchParams({database:e,table:t,column:a,q:s||"",limit:String(n)});return X(`/api/schema/suggest?${i.toString()}`,{timeout:3e4})},lawDetail(e,t="",a="",s=""){let n=new URLSearchParams({law_key:e});return t&&n.set("source_type",t),a&&n.set("version_id",String(a)),s&&n.set("article_no",String(s)),X(`/api/law?${n.toString()}`,{timeout:45e3})},judgmentDetail(e,t=""){let a=new URLSearchParams({jid:e});return t&&a.set("source",t),X(`/api/judgment?${a.toString()}`,{timeout:45e3})},testMode(){return X("/api/test-mode",{trackClient:!1})},llmModels(){return X("/api/llm/models",{timeout:6e4,trackClient:!1})},testLlmModels(){return X("/api/llm/models/test",{method:"POST",timeout:12e4,trackClient:!1})},rerankStatus(){return X("/api/rerank/status",{timeout:6e4,trackClient:!1})},testReranker(){return X("/api/rerank/test",{method:"POST",timeout:12e4,trackClient:!1})},selectLlmModel(e,t=null){return X("/api/llm/model",{method:"POST",body:JSON.stringify({model:e,host_id:t}),timeout:3e4,trackClient:!1})},setTestMode(e){return X("/api/test-mode",{method:"POST",body:JSON.stringify({enabled:!!e}),trackClient:!1})},testRuns(e=20){let t=new URLSearchParams({limit:String(e)});return X(`/api/test-runs?${t.toString()}`,{trackClient:!1})},testRunCurrent(){return X("/api/test-runs/current",{trackClient:!1})},testRun(e){return X(`/api/test-runs/${encodeURIComponent(e)}`,{trackClient:!1})},performanceOptions(){return X("/api/performance/options",{trackClient:!1})},performance(e={},t=1,a=25){let s=new URLSearchParams;for(let[n,i]of Object.entries(e))i==null||i===""||s.set(n,String(i));return s.set("page",String(t)),s.set("page_size",String(a)),X(`/api/performance?${s.toString()}`,{timeout:45e3,trackClient:!1})},quality({cached:e=!1}={}){return iu({cached:e})},demoQuality(){return X("/api/demo/quality",{timeout:2e4,trackClient:!1})},processing({cached:e=!1,slim:t=!1}={}){return ou({cached:e,slim:t})},demoProcessing(){return X("/api/demo/processing",{timeout:2e4,trackClient:!1})},processingActive(){return X("/api/processing/active",{timeout:3e3,trackClient:!1})},judgmentDownloadStatus(){return X("/api/judgment-download/status",{timeout:3e4,trackClient:!1})},versioningSummary(){return X("/api/versioning/summary",{trackClient:!1})},updatesStatus(){return X("/api/updates/status",{trackClient:!1})},checkCourts(){return X("/api/courts/check",{timeout:6e4,trackClient:!1})},checkLawVersions(){return X("/api/law-versions/check",{timeout:6e4,trackClient:!1})},checkUpdates(e=[]){let t=Array.isArray(e)&&e.length?{source_types:e}:{};return X("/api/updates/check",{method:"POST",body:JSON.stringify(t),timeout:12e4,trackClient:!1})},versioningSnapshots(e={}){let t=new URLSearchParams;return e.issue_month&&t.set("issue_month",e.issue_month),e.limit&&t.set("limit",String(e.limit)),X(`/api/versioning/judgments/snapshots?${t.toString()}`,{trackClient:!1})},versioningChanges(e={}){let t=new URLSearchParams;return e.issue_month&&t.set("issue_month",e.issue_month),e.since_id&&t.set("since_id",String(e.since_id)),e.limit&&t.set("limit",String(e.limit)),X(`/api/versioning/judgments/changes?${t.toString()}`,{trackClient:!1})},versioningJudgment(e){return X(`/api/versioning/judgments/${encodeURIComponent(e)}`,{trackClient:!1})},versioningVersion(e){return X(`/api/versioning/judgments/versions/${encodeURIComponent(e)}`,{trackClient:!1})},versioningVector(e,t){return X(`/api/versioning/judgments/${encodeURIComponent(e)}/vectors/${encodeURIComponent(t)}`,{trackClient:!1})},versioningAudit(e={}){let t=new URLSearchParams;return e.issue_month&&t.set("issue_month",e.issue_month),e.since_id&&t.set("since_id",String(e.since_id)),e.limit&&t.set("limit",String(e.limit||500)),X(`/api/versioning/audit?${t.toString()}`,{trackClient:!1})},questionBankStats(){return X("/api/question-bank/stats",{trackClient:!1})},questionBankItems(e={},t=50,a=0){let s=new URLSearchParams;for(let[n,i]of Object.entries(e))if(!(i==null||i==="")){if(Array.isArray(i)){for(let o of i)o==null||o===""||s.append(n,String(o));continue}s.set(n,String(i))}return s.set("limit",String(t)),s.set("offset",String(a)),X(`/api/question-bank/items?${s.toString()}`,{timeout:45e3,trackClient:!1})},questionBankTags(e="",t=12){let a=new URLSearchParams({query:e,limit:String(t)});return X(`/api/question-bank/tags?${a.toString()}`,{timeout:45e3,trackClient:!1})},questionBankItem(e){return X(`/api/question-bank/items/${encodeURIComponent(e)}`,{timeout:45e3,trackClient:!1})},createQuestionBankItem(e){return X("/api/question-bank/items",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},createQuestionBankItemWithAI(e){return X("/api/question-bank/ai-items",{method:"POST",body:JSON.stringify(e),timeout:42e4,trackClient:!1})},updateQuestionBankItem(e,t){return X(`/api/question-bank/items/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},deleteQuestionBankItem(e){return X(`/api/question-bank/items/${encodeURIComponent(e)}`,{method:"DELETE",timeout:45e3,trackClient:!1})},restoreQuestionBankItem(e){return X(`/api/question-bank/items/${encodeURIComponent(e)}/restore`,{method:"POST",timeout:45e3,trackClient:!1})},submitQuestionBankItemForReview(e){return X(`/api/question-bank/items/${encodeURIComponent(e)}/submit`,{method:"POST",timeout:45e3,trackClient:!1})},reviewQuestionBankItem(e,t){return X(`/api/question-bank/items/${encodeURIComponent(e)}/review`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},importQuestionBank(e){return X("/api/question-bank/import",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},exportQuestionBank({status:e="accepted"}={}){let t=new URLSearchParams({status:e});return X(`/api/question-bank/export?${t.toString()}`,{timeout:45e3,trackClient:!1})},revalidateQuestionBank(){return X("/api/question-bank/revalidate",{method:"POST",body:JSON.stringify({}),timeout:12e4,trackClient:!1})},benchmarkReadyQuestions(e=200){return X(`/api/question-bank/benchmark-ready?limit=${e}`,{timeout:45e3,trackClient:!1})},benchmarkSuites(){return X("/api/benchmark/suites",{timeout:45e3,trackClient:!1})},benchmarkSuiteLatestAnswers(e){return X(`/api/benchmark/suites/${encodeURIComponent(e)}/latest-answers`,{timeout:45e3,trackClient:!1})},removeBenchmarkSuiteItem(e,t){return X(`/api/benchmark/suites/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`,{method:"DELETE",timeout:45e3,trackClient:!1})},createBenchmarkSuite(e){return X("/api/benchmark/suites",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},updateBenchmarkSuite(e,t){return X(`/api/benchmark/suites/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},deleteBenchmarkSuite(e){return X(`/api/benchmark/suites/${encodeURIComponent(e)}`,{method:"DELETE",timeout:45e3,trackClient:!1})},benchmarkRuns(e=20){return X(`/api/benchmark/runs?limit=${e}`,{timeout:45e3,trackClient:!1})},startBenchmarkRun(e){return X("/api/benchmark/runs",{method:"POST",body:JSON.stringify(e),timeout:45e3,trackClient:!1})},benchmarkRun(e,t=!0){return X(`/api/benchmark/runs/${encodeURIComponent(e)}?include_cases=${t}`,{timeout:45e3,trackClient:!1})},stopBenchmarkRun(e){return X(`/api/benchmark/runs/${encodeURIComponent(e)}/stop`,{method:"POST",body:JSON.stringify({}),timeout:45e3,trackClient:!1})},reviewBenchmarkResult(e,t){return X(`/api/benchmark/results/${encodeURIComponent(e)}/review`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},benchmarkModels(){return X("/api/benchmark/models",{timeout:45e3,trackClient:!1})},benchmarkFingerprintHistory(e,t=50){return X(`/api/benchmark/fingerprints/${encodeURIComponent(e)}?limit=${t}`,{timeout:45e3,trackClient:!1})},processingPlan(){return X("/api/processing/plan",{timeout:45e3,trackClient:!1})},startProcessingWorkflow(e){return X(`/api/processing/workflows/${encodeURIComponent(e)}/run`,{method:"POST",body:JSON.stringify({})})},startProcessingUpdate(e=!1){return X("/api/processing/update",{method:"POST",body:JSON.stringify({index:!!e}),timeout:45e3,trackClient:!1})},stopProcessingUpdate(){return X("/api/processing/stop",{method:"POST",body:JSON.stringify({}),timeout:45e3,trackClient:!1})},rag(e,t={}){return X("/api/rag/query",{method:"POST",body:JSON.stringify({question:e,conversation_id:t.conversationId||""}),timeout:t.testMode?0:3e5})},ragShareCreate(e){return X("/api/rag/share",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragShareGet(e){return X(`/api/rag/share/${encodeURIComponent(e)}`,{timeout:3e4,trackClient:!1})},ragFeedbackCreate(e){return X("/api/rag/feedback",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragQuestionCandidateCreate(e){return X("/api/rag/question-bank-candidate",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragFeedbackStats(){return X("/api/rag/feedback/stats",{timeout:3e4,trackClient:!1})},ragOpencodeSummary(){return X("/api/rag/opencode/summary",{timeout:3e4,trackClient:!1})},ragOpencodeQueue(e={}){let t=new URLSearchParams;for(let[s,n]of Object.entries(e))n==null||n===""||t.set(s,String(n));let a=t.toString()?`?${t.toString()}`:"";return X(`/api/rag/opencode/queue${a}`,{timeout:45e3,trackClient:!1})},ragOpencodeBatches(e={}){let t=new URLSearchParams;for(let[s,n]of Object.entries(e))n==null||n===""||t.set(s,String(n));let a=t.toString()?`?${t.toString()}`:"";return X(`/api/rag/opencode/batches${a}`,{timeout:45e3,trackClient:!1})},ragOpencodeBatchCreate(e){return X("/api/rag/opencode/batches",{method:"POST",body:JSON.stringify(e),timeout:6e4,trackClient:!1})},ragOpencodeBatchDetail(e){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}`,{timeout:6e4,trackClient:!1})},ragOpencodeBatchUpdate(e,t){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},ragOpencodeBatchDeliver(e){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}/deliver`,{method:"POST",body:JSON.stringify({}),timeout:45e3,trackClient:!1})},ragOpencodeBatchRerun(e,t=5){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}/rerun`,{method:"POST",body:JSON.stringify({limit:t}),timeout:0,trackClient:!1})},ragOpencodeItemUpdate(e,t,a){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`,{method:"PATCH",body:JSON.stringify(a),timeout:3e4,trackClient:!1})},ragOpencodeItemAccept(e,t,a={}){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}/accept`,{method:"POST",body:JSON.stringify(a),timeout:3e4,trackClient:!1})},ragOpencodeItemReject(e,t,a={}){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}/reject`,{method:"POST",body:JSON.stringify(a),timeout:3e4,trackClient:!1})},ragOpencodeBatchAccept(e,t={}){return X(`/api/rag/opencode/batches/${encodeURIComponent(e)}/accept`,{method:"POST",body:JSON.stringify(t),timeout:6e4,trackClient:!1})},async ragOpencodeHandoffDownload(e){let t=jn(),a=await fetch(qt(`/api/rag/opencode/batches/${encodeURIComponent(e)}/handoff`),{credentials:"include",cache:"no-store",headers:t?{"X-Judgment-Admin-Token":t}:{}});if(!a.ok)throw new Error(`\u4E0B\u8F09 handoff \u5931\u6557\uFF08HTTP ${a.status}\uFF09`);return a.blob()},ragFeedbackList(e={}){let t=new URLSearchParams;for(let[s,n]of Object.entries(e))n==null||n===""||t.set(s,String(n));let a=t.toString()?`?${t.toString()}`:"";return X(`/api/rag/feedback${a}`,{timeout:45e3,trackClient:!1})},ragFeedbackIssues(e={}){let t=new URLSearchParams;for(let[s,n]of Object.entries(e))n==null||n===""||t.set(s,String(n));let a=t.toString()?`?${t.toString()}`:"";return X(`/api/rag/feedback-issues${a}`,{timeout:3e4,trackClient:!1})},ragFeedbackIssueDetail(e,t=30){return X(`/api/rag/feedback-issues/${encodeURIComponent(e)}?days=${encodeURIComponent(t)}`,{timeout:45e3,trackClient:!1})},holdoutRotations(e="pending",t=50){return X(`/api/rag/holdout-rotations?status=${encodeURIComponent(e)}&limit=${encodeURIComponent(t)}`,{timeout:45e3,trackClient:!1})},planHoldoutRotations(e={}){return X("/api/rag/holdout-rotations/plan",{method:"POST",body:JSON.stringify(e),timeout:6e4,trackClient:!1})},applyHoldoutRotation(e,t={}){return X(`/api/rag/holdout-rotations/${encodeURIComponent(e)}/apply`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},rejectHoldoutRotation(e,t={}){return X(`/api/rag/holdout-rotations/${encodeURIComponent(e)}/reject`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},ragFeedbackIssueBatch(e,t){return X(`/api/rag/feedback-issues/${encodeURIComponent(e)}/batch`,{method:"POST",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},ragFeedbackIssueCreate(e){return X("/api/rag/feedback-issues",{method:"POST",body:JSON.stringify(e),timeout:3e4,trackClient:!1})},ragFeedbackIssueUpdate(e,t){return X(`/api/rag/feedback-issues/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},ragFeedbackDetail(e){return X(`/api/rag/feedback/${encodeURIComponent(e)}`,{timeout:45e3,trackClient:!1})},ragFeedbackUpdate(e,t){return X(`/api/rag/feedback/${encodeURIComponent(e)}`,{method:"PATCH",body:JSON.stringify(t),timeout:45e3,trackClient:!1})},ragFeedbackPromote(e){return X(`/api/rag/feedback/${encodeURIComponent(e)}/promote`,{method:"POST",body:JSON.stringify({}),timeout:6e4,trackClient:!1})},ragFeedbackRerun(e){return X(`/api/rag/feedback/${encodeURIComponent(e)}/rerun`,{method:"POST",body:JSON.stringify({}),timeout:3e5,trackClient:!1})},ragReviewQueue(e={}){let t=new URLSearchParams;for(let[s,n]of Object.entries(e))n==null||n===""||t.set(s,String(n));let a=t.toString()?`?${t.toString()}`:"";return X(`/api/rag/feedback/review-queue${a}`,{timeout:45e3,trackClient:!1})},ragReviewCandidate(e){return X(`/api/rag/feedback/review-queue/${encodeURIComponent(e)}`,{timeout:45e3,trackClient:!1})},ragReviewMark(e,t){return X(`/api/rag/feedback/review-queue/${encodeURIComponent(e)}/review`,{method:"POST",body:JSON.stringify(t),timeout:3e4,trackClient:!1})},ragQualityReport(e=7){return X(`/api/rag/feedback/report?days=${encodeURIComponent(e)}`,{timeout:6e4,trackClient:!1})},ragFeedbackExperiment(e){return X("/api/rag/feedback/experiments",{method:"POST",body:JSON.stringify(e),timeout:9e5,trackClient:!1})},ragFeedbackExperiments(e=20){return X(`/api/rag/feedback/experiments?limit=${encodeURIComponent(e)}`,{timeout:3e4,trackClient:!1})},ragFeedbackEvaluate(e){return X("/api/rag/feedback/evaluate",{method:"POST",body:JSON.stringify(e),timeout:6e5,trackClient:!1})},ragFeedbackEvaluations(e=20){return X(`/api/rag/feedback/evaluations?limit=${encodeURIComponent(e)}`,{timeout:3e4,trackClient:!1})},async ragFeedbackExport(e={}){let t=new URLSearchParams;for(let[s,n]of Object.entries(e))n==null||n===""||t.set(s,String(n));let a=t.toString()?`?${t.toString()}`:"";return X(`/api/rag/feedback/export${a}`,{timeout:6e4,trackClient:!1})},async ragStream(e,{testMode:t=!1,conversationId:a="",onStep:s=null,onPartial:n=null,onQueued:i=null,onToken:o=null,onTokenReset:l=null}={}){let d=$a(),u=new AbortController,v=t?0:3e5,h=v>0?window.setTimeout(()=>u.abort(),v):null,b=Date.now(),p=performance.now(),m=Ho(),y={Accept:"text/event-stream","Content-Type":"application/json","X-Judgment-Request-Id":m,"X-Judgment-Client-Started-At":String(b)},_;try{_=await fetch(qt("/api/rag/query/stream",d),{method:"POST",headers:y,body:JSON.stringify({question:e,conversation_id:a}),credentials:"include",signal:u.signal})}catch(Z){throw Z.name==="AbortError"?new Ot("\u8ACB\u6C42\u903E\u6642\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",0,null):new Ot(ti(d),0,Z)}finally{h&&window.clearTimeout(h)}if(!_.ok){let Z=null;try{Z=await _.json()}catch{Z=null}let se=Z&&typeof Z=="object"&&Z.detail?String(Z.detail):`\u4F3A\u670D\u5668\u56DE\u61C9 ${_.status}\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002`;throw new Ot(se,_.status,Z)}if(!_.body)throw new Ot("\u4F3A\u670D\u5668\u6C92\u6709\u56DE\u50B3\u53EF\u8B80\u53D6\u7684\u6D41\u7A0B\u4E32\u6D41\u3002",0,null);let x=_.body.getReader(),L=new TextDecoder,w="",C=null,F=null;try{for(;;){let{value:Z,done:se}=await x.read();if(se)break;w+=L.decode(Z,{stream:!0});let W=w.indexOf(`

`);for(;W>=0;){let N=w.slice(0,W).replace(/\r/g,"");w=w.slice(W+2);let k="message",T=[];for(let H of N.split(`
`))H.startsWith("event:")?k=H.slice(6).trim():H.startsWith("data:")&&T.push(H.slice(5).trimStart());if(T.length){let H=null;try{H=JSON.parse(T.join(`
`))}catch{H=null}if(H)if(k==="step"&&typeof s=="function")try{s(H)}catch{}else if(k==="partial"){if(typeof n=="function")try{n(H)}catch{}}else if(k==="queued"){if(typeof i=="function")try{i(H)}catch{}}else if(k==="token"){if(typeof o=="function")try{o(String(H.text||""))}catch{}}else if(k==="token_reset"){if(typeof l=="function")try{l()}catch{}}else k==="result"?C=H:k==="error"&&(F=new Ot(H.message||H.detail||"RAG \u6D41\u7A0B\u5931\u6557\u3002",0,H))}W=w.indexOf(`

`)}}}finally{try{await x.cancel()}catch{}h&&window.clearTimeout(h)}if(F)throw F;if(!C)throw new Ot("\u6D41\u7A0B\u4E32\u6D41\u7D50\u675F\uFF0C\u4F46\u6C92\u6709\u6536\u5230\u6700\u7D42\u56DE\u7B54\u3002",0,null);let E=Math.round(performance.now()-p);return zo({request_id:m,route:`${window.location.pathname}${window.location.hash||""}`,total_ms:E,render_ms:0,status:"success"}),C&&typeof C=="object"&&(C._client_request_id=m),C}};var Qt="Judgment\uFF5C\u91D1\u878D\u6CD5\u5F8B\u5224\u6C7A RAG AI \u667A\u6167\u5206\u6790\u5E73\u53F0";var lu={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},cu={operational:{label:"\u6B63\u5E38",tone:"ok"},success:{label:"\u6210\u529F",tone:"ok"},ok:{label:"\u6B63\u5E38",tone:"ok"},healthy:{label:"\u6B63\u5E38",tone:"ok"},degraded:{label:"\u964D\u7D1A",tone:"warn"},warning:{label:"\u6CE8\u610F",tone:"warn"},empty:{label:"\u7121\u8CC7\u6599",tone:"warn"},no_change:{label:"\u7121\u8B8A\u66F4",tone:"info"},running:{label:"\u57F7\u884C\u4E2D",tone:"info"},pending:{label:"\u7B49\u5F85",tone:"idle"},skipped:{label:"\u7565\u904E",tone:"idle"},partial:{label:"\u90E8\u5206\u6210\u529F",tone:"warn"},preview:{label:"\u9810\u89BD\u6A21\u5F0F",tone:"info"},retrieval_only:{label:"\u50C5\u6AA2\u7D22\u7D50\u679C",tone:"warn"},not_indexed:{label:"\u5C1A\u672A\u7D22\u5F15",tone:"warn"},missing_query:{label:"\u7B49\u5F85\u67E5\u8A62",tone:"idle"},client_side:{label:"\u700F\u89BD\u5668\u7AEF",tone:"info"},not_configured:{label:"\u672A\u8A2D\u5B9A",tone:"idle"},unavailable:{label:"\u96E2\u7DDA",tone:"danger"},failed:{label:"\u5931\u6557",tone:"danger"},error:{label:"\u932F\u8AA4",tone:"danger"}},du={ok:"badge-ok",warn:"badge-warn",danger:"badge-danger",info:"badge-info",idle:"badge-neutral"},uu={ok:"is-ok",warn:"is-warn",danger:"is-danger",info:"is-idle",idle:"is-idle"},Go={search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',send:'<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',refresh:'<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20.5 4v5.5H15"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',share:'<path d="M12 16V4"/><path d="m8 8 4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M12 8H7.5a2.5 2.5 0 1 1 0-5H12"/><path d="M12 8h4.5a2.5 2.5 0 1 0 0-5H12"/>',check:'<path d="m5 12 4.2 4.2L19 6.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',trash:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',upload:'<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M5 3h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',external:'<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>',message:'<path d="M21 12a8.5 8.5 0 0 1-8.5 8.5H6l-3 2 1.3-4.2A8.5 8.5 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',thumbUp:'<path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Z"/><path d="M7 10.5 11.2 3a2.2 2.2 0 0 1 3.6 2.3L13.5 9H19a2 2 0 0 1 2 2.4l-1.4 6.8A2.2 2.2 0 0 1 17.4 20H7"/>',thumbDown:'<path d="M7 14V4H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3Z"/><path d="M7 13.5 11.2 21a2.2 2.2 0 0 0 3.6-2.3L13.5 15H19a2 2 0 0 0 2-2.4l-1.4-6.8A2.2 2.2 0 0 0 17.4 4H7"/>',history:'<path d="M3.2 12a8.8 8.8 0 1 0 2.8-6.3L3.2 8.5"/><path d="M3 3.5v5h5"/><path d="M12 7.5V12l3 1.8"/>',database:'<ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/><path d="M4.5 11.5v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>',layers:'<path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z"/><path d="m3 12.2 9 4.8 9-4.8"/><path d="m3 16.7 9 4.8 9-4.8"/>',cube:'<path d="m12 2.8 8.2 4.6v9.2L12 21.2l-8.2-4.6V7.4L12 2.8Z"/><path d="m3.8 7.4 8.2 4.6 8.2-4.6"/><path d="M12 12v9.2"/>',browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M6.5 6.5h.01"/>',download:'<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',chevronLeft:'<path d="m14.5 5-7 7 7 7"/>',chevronRight:'<path d="m9.5 5 7 7-7 7"/>',chevronDown:'<path d="m5 9 7 7 7-7"/>',arrowRight:'<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',alert:'<path d="M12 3 2.5 20.5h19L12 3Z"/><path d="M12 9v4.5"/><path d="M12 17.5h.01"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',sparkles:'<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9 9.5V20M15 9.5V20"/>',sliders:'<path d="M4 7h8M16 7h4M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="14" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',palette:'<path d="M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h4a5 5 0 0 0 0-10h-4Z"/><circle cx="7.5" cy="10.5" r=".8" fill="currentColor" stroke="none"/><circle cx="10" cy="6.8" r=".8" fill="currentColor" stroke="none"/><circle cx="14.5" cy="6.8" r=".8" fill="currentColor" stroke="none"/>',server:'<rect x="3" y="4" width="18" height="6" rx="1.6"/><rect x="3" y="14" width="18" height="6" rx="1.6"/><path d="M7 7h.01M7 17h.01"/>',brain:'<path d="M9.7 4.2a2.8 2.8 0 0 0-3 2.8 2.8 2.8 0 0 0-1.1 5.2A2.9 2.9 0 0 0 7.8 18a2.9 2.9 0 0 0 3.9 2V4.2a2.8 2.8 0 0 0-2 0Z"/><path d="M14.3 4.2a2.8 2.8 0 0 1 3 2.8 2.8 2.8 0 0 1 1.1 5.2A2.9 2.9 0 0 1 16.2 18a2.9 2.9 0 0 1-3.9 2"/>',cloud:'<path d="M7 18.5h10.5a3.5 3.5 0 0 0 .4-7 5.5 5.5 0 0 0-10.6-1.3A4.2 4.2 0 0 0 7 18.5Z"/>',code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',play:'<path d="M7 4.5v15l13-7.5-13-7.5Z"/>',file:'<path d="M6 2.8h8l4.5 4.5v13.9H6V2.8Z"/><path d="M14 2.8V7.5h5"/>',activity:'<path d="M3 12h4l2.2-5 4.1 10 2.2-5H21"/>',shield:'<path d="M12 2.8 20 6v6c0 4.7-3.2 8-8 9.2C7.2 20 4 16.7 4 12V6l8-3.2Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',terminal:'<path d="m5 7 5 5-5 5"/><path d="M12 17h7"/>',filter:'<path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z"/>',link:'<path d="M10 13a5 5 0 0 0 7.1 0l1.4-1.4a5 5 0 0 0-7.1-7.1L10.2 5.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-1.4 1.4a5 5 0 0 0 7.1 7.1l1.2-1.2"/>',grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>',pin:'<path d="M9 3.5h6l-1.1 5 2.6 2.6v2.4H7.5v-2.4L10.1 8.5 9 3.5Z"/><path d="M12 13.5v7"/>',more:'<circle cx="4.2" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="19.8" cy="12" r="2.6" fill="currentColor" stroke="none"/>',folder:'<path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.7l2 2H18a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5v-9Z"/>',cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5z"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'};function r(e){return String(e??"").replace(/[&<>"']/g,t=>lu[t])}function Yt(e,t="#"){let a=String(e??"").trim();if(!a)return t;if(a.startsWith("#"))return a;if(a.startsWith("//")||a.startsWith("/\\"))return t;if(a.startsWith("/"))return a;try{let s=new URL(a,window.location.origin);return["http:","https:"].includes(s.protocol)?a:t}catch{return t}}function f(e,t=16,a=""){let s=Go[e]||Go.info;return`<svg${a?` class="${r(a)}"`:""} width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`}function c(e,t="\u2014"){if(e==null||e==="")return t;let a=Number(e);return Number.isFinite(a)?new Intl.NumberFormat("zh-TW").format(a):t}function Ie(e){if(e==null||e==="")return"\u2014";let t=Number(e);if(!Number.isFinite(t))return"\u2014";let a=["B","KB","MB","GB","TB"],s=0;for(;t>=1024&&s<a.length-1;)t/=1024,s+=1;return s===0?`${t.toFixed(0)} B`:`${t.toFixed(1)} ${a[s]}`}function ai(e){if(e instanceof Date)return e;if(typeof e=="number"){let n=new Date(e);return Number.isNaN(n.getTime())?null:n}let t=String(e??"").trim();if(!t)return null;if(/^\d{8}$/.test(t))return new Date(Number(t.slice(0,4)),Number(t.slice(4,6))-1,Number(t.slice(6,8)));let a=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(t),s=new Date(a?`${t}Z`:t);return Number.isNaN(s.getTime())?null:s}function ya(e){let t=ai(e);return t?new Intl.DateTimeFormat("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit"}).format(t):e?r(e):"\u2014"}function we(e){let t=ai(e);return t?new Intl.DateTimeFormat("zh-TW",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:!1}).format(t):e?r(e):"\u2014"}function Zs(e){let t=ai(e);if(!t)return"";let a=Date.now()-t.getTime();return a<45e3?"\u525B\u525B":a<36e5?`${Math.max(1,Math.round(a/6e4))} \u5206\u9418\u524D`:a<864e5?`${Math.round(a/36e5)} \u5C0F\u6642\u524D`:a<6048e5?`${Math.round(a/864e5)} \u5929\u524D`:ya(t)}function Se(e){if(e==null||e==="")return"\u2014";let t=Number(e);if(!Number.isFinite(t))return"\u2014";if(t<1e3)return`${Math.round(t)} ms`;if(t<6e4)return`${(t/1e3).toFixed(1)} s`;let a=Math.floor(t/6e4),s=Math.round(t%6e4/1e3);return`${a}m ${s}s`}function ua(e){return cu[e]||{label:e?String(e):"\u672A\u77E5",tone:"idle"}}function Oe(e,t){let a=ua(e);return`<span class="badge ${du[a.tone]}"><span class="status-dot ${uu[a.tone]}"></span>${r(t||a.label)}</span>`}function pu(e){return e==="law"?'<span class="badge badge-info">\u6CD5\u898F</span>':e==="order"?'<span class="badge badge-neutral">\u547D\u4EE4</span>':e?`<span class="badge badge-neutral">${r(e)}</span>`:'<span class="cell-empty">\u2014</span>'}function Rn(e,t){let a=String(e??"");return a.length>t?`${a.slice(0,t)}\u2026`:a}function On(e,t="text"){if(e==null||e==="")return'<span class="cell-empty">\u2014</span>';switch(t){case"boolean":return e?'<span class="badge badge-ok">\u662F</span>':'<span class="badge badge-neutral">\u5426</span>';case"status":return Oe(String(e));case"source":return pu(String(e));case"number":return`<span class="mono">${c(e)}</span>`;case"duration":return`<span class="mono">${Se(e)}</span>`;case"datetime":return`<span class="mono">${we(e)}</span>`;case"date":return`<span class="mono">${ya(e)}</span>`;case"url":{let a=String(e),s=Rn(a.replace(/^https?:\/\//,""),46);return`<span class="cell-url"><a href="${r(Yt(a))}" target="_blank" rel="noopener noreferrer" title="${r(a)}">${f("external",10)}${r(s)}</a></span>`}case"mono":{let a=String(e);return`<span class="cell-mono cell-truncate" title="${r(a)}">${r(Rn(a,54))}</span>`}case"longtext":{let a=String(e);return`<span class="cell-truncate" title="${r(a)}">${r(Rn(a,100))}</span>`}default:{let a=String(e);return`<span class="cell-truncate" title="${r(a)}">${r(Rn(a,90))}</span>`}}}function Be({tone:e="info",title:t,text:a,iconName:s="info"}){let n=e==="ok"?"check":e==="danger"||e==="warn"?"alert":"i";return`<div class="notice notice-${e}" role="status">
    <span class="notice-icon" aria-hidden="true">${n==="i"?"i":f(n,12)}</span>
    <div class="notice-body">
      ${t?`<strong>${r(t)}</strong>`:""}
      ${a?`<p>${a}</p>`:""}
    </div>
  </div>`}function _t({iconName:e="search",title:t,text:a="",actions:s="",className:n=""}){return`<div class="empty-state ${n}">
    <span class="empty-icon">${f(e,24)}</span>
    <div class="empty-state-copy">
      <h3 class="empty-title">${r(t)}</h3>
      ${a?`<p class="empty-text">${a}</p>`:""}
      ${s?`<div class="empty-actions">${s}</div>`:""}
    </div>
  </div>`}function ke(e,t,a="\u8655\u7406\u4E2D\u2026"){e&&(t?(e.dataset.idleHtml||(e.dataset.idleHtml=e.innerHTML),e.disabled=!0,e.classList.add("is-loading"),e.innerHTML=`<span class="spinner" aria-hidden="true"></span><span>${r(a)}</span>`):(e.disabled=!1,e.classList.remove("is-loading"),e.dataset.idleHtml&&(e.innerHTML=e.dataset.idleHtml,delete e.dataset.idleHtml)))}function A(e,t="info",a=4200,s={}){let n=document.getElementById("toast-region");if(!n)return null;let{detail:i="",actionLabel:o="",onAction:l=null}=s&&typeof s=="object"?s:{},d={info:"i",ok:"\u2713",warn:"!",danger:"\xD7"},u=document.createElement("div");u.className=`toast toast-${t}`,u.setAttribute("role",t==="danger"?"alert":"status"),u.innerHTML=`<span class="toast-mark" aria-hidden="true">${d[t]||"i"}</span>
    <div class="toast-body">${r(e)}${i?`<span class="toast-detail">${r(i)}</span>`:""}</div>
    ${o?`<button class="toast-action" type="button">${r(o)}</button>`:""}
    <button class="toast-close" type="button" aria-label="\u95DC\u9589\u901A\u77E5">\xD7</button>`;let v=()=>{u.isConnected&&(u.classList.add("is-leaving"),window.setTimeout(()=>u.remove(),190))};u.querySelector(".toast-close").addEventListener("click",v);let h=u.querySelector(".toast-action");return h&&typeof l=="function"&&h.addEventListener("click",b=>{b.preventDefault(),l(),v()}),n.appendChild(u),a>0&&window.setTimeout(v,a),u}async function Va(e){try{return await navigator.clipboard.writeText(e),!0}catch{let a=document.createElement("textarea");a.value=e,a.setAttribute("readonly",""),a.style.position="fixed",a.style.opacity="0",document.body.appendChild(a),a.select();let s=!1;try{s=document.execCommand("copy")}catch{s=!1}return a.remove(),s}}function Jt(e,t,a="text/plain;charset=utf-8"){let s=new Blob([t],{type:a}),n=URL.createObjectURL(s),i=document.createElement("a");i.href=n,i.download=e,document.body.appendChild(i),i.click(),i.remove(),window.setTimeout(()=>URL.revokeObjectURL(n),1e3)}function Ia(e,t){try{let a=JSON.parse(window.localStorage.getItem(e)||"null");return!a||!Object.prototype.hasOwnProperty.call(a,"value")||Date.now()-Number(a.saved_at||0)>t?null:a.value}catch{return null}}function La(e,t){try{window.localStorage.setItem(e,JSON.stringify({value:t,saved_at:Date.now()}))}catch{}}function pa(e,t=[],a="overview"){let s=window.location.hash.replace(/^#\/?/,"").trim(),[n,i]=s.split("/");return n!==e?a:(t instanceof Set?t:new Set(t||[])).has(i)?i:a}function na(e,t){let a=String(t||"").trim()||"overview",s=`#/${e}/${a}`;window.location.hash!==s&&window.history.replaceState(null,"",s),window.dispatchEvent(new CustomEvent("judgment:subnav-sync",{detail:{route:e,tab:a}}))}function Jo({name:e,label:t,value:a=4}={}){let s=Math.max(1,Math.min(5,Math.round(Number(a)||4)));return`<div class="field qb-score-field" data-score-field>
    <span class="field-label">${r(t||"")}</span>
    <div class="qb-score-cells" role="radiogroup" aria-label="${r(t||"")}\u5206\u6578">
      ${[1,2,3,4,5].map(n=>`<button class="qb-score-cell${n===s?" is-active":""}" type="button" role="radio" aria-checked="${n===s?"true":"false"}" data-score-cell data-score="${n}" aria-label="${r(t||"")} ${n} \u5206">${n}</button>`).join("")}
    </div>
    <input type="hidden" name="${r(e||"")}" value="${s}" data-score-input />
  </div>`}function Pn(){Pn.installed||(Pn.installed=!0,document.addEventListener("click",e=>{let t=e.target.closest?.("[data-score-cell]");if(!t)return;let a=t.closest("[data-score-field]");if(!a)return;let s=Math.max(1,Math.min(5,Math.round(Number(t.dataset.score)||0)));a.querySelectorAll("[data-score-cell]").forEach(i=>{let o=Number(i.dataset.score)===s;i.classList.toggle("is-active",o),i.setAttribute("aria-checked",o?"true":"false")});let n=a.querySelector("[data-score-input]");n&&(n.value=String(s))}))}var Qo=["[data-demo-lock-tooltip]","[data-tooltip]","[data-rag-wf-tip]","[data-stage-key]"].join(", ");function In(){if(In.installed)return;In.installed=!0;let e=null,t=0,a=null,s="",n=null,i=()=>(e?.isConnected||(e=document.createElement("div"),e.className="site-tooltip",e.id="site-tooltip",e.setAttribute("role","tooltip"),e.hidden=!0,document.body.appendChild(e)),e),o=()=>{a?.isConnected&&n!==null&&!a.hasAttribute("title")&&a.setAttribute("title",n),n=null},l=()=>{t&&(window.clearTimeout(t),t=0),o(),a=null,s="",e&&(e.hidden=!0,e.textContent="")},d=h=>{if(!e)return;let b=h.getBoundingClientRect(),p=e.getBoundingClientRect(),m=8,y=8,_=b.left+b.width/2-p.width/2;_=Math.max(y,Math.min(_,window.innerWidth-p.width-y));let x=b.bottom+m;x+p.height>window.innerHeight-y&&(x=b.top-p.height-m),x=Math.max(y,Math.min(x,window.innerHeight-p.height-y)),e.style.left=`${Math.round(_)}px`,e.style.top=`${Math.round(x)}px`},u=()=>{if(t=0,!a?.isConnected||!s){l();return}a.hasAttribute("title")&&(n=a.getAttribute("title"),a.removeAttribute("title"));let h=i();h.textContent=s,h.hidden=!1,d(a)},v=h=>{if(h===a)return;l();let b=String(h.getAttribute("title")||"").trim();b&&(a=h,s=b,t=window.setTimeout(u,100))};document.addEventListener("pointerover",h=>{let b=h.target.closest?.("[title]");if(!b){a&&!a.contains(h.target)&&l();return}if(b!==a){if(b.closest?.(Qo)){l();return}v(b)}}),document.addEventListener("pointerout",h=>{if(!a)return;let b=h.relatedTarget;b instanceof Node&&a.contains(b)||l()}),document.addEventListener("focusin",h=>{let b=h.target.closest?.("[title]");!b||b.closest?.(Qo)||b!==a&&v(b)}),document.addEventListener("focusout",l),window.addEventListener("scroll",l,{capture:!0,passive:!0}),window.addEventListener("resize",l)}var Wo=["rag","data","quality","performance","processing","status"],Fn={rag:"RAG \u63D0\u554F",data:"\u8CC7\u6599\u5EAB",quality:"\u8CC7\u6599\u54C1\u8CEA",performance:"\u6548\u80FD\u5831\u8868",processing:"\u8CC7\u6599\u8655\u7406",status:"\u7CFB\u7D71\u72C0\u614B"},Xe={loaded:!1,admin:!1,enabled:!1,features:{},expiresAt:null,reason:"",me:null},Ko="judgment.demo_context.v1",mu=300*1e3;function Yo(){try{let e=JSON.parse(window.localStorage.getItem(Ko)||"null");return!e||typeof e!="object"||Date.now()-Number(e.saved_at||0)>mu||typeof e.admin!="boolean"?null:e}catch{return null}}function Xo(e){return e&&(Xe.admin=!!e.admin,Xe.enabled=!!e.enabled,Xe.features=e.features||{},Xe.expiresAt=e.expiresAt||null,Xe.reason=e.reason||"",Xe.me=e.me||null,Xe.loaded=!0),Xe}function gu(){try{window.localStorage.setItem(Ko,JSON.stringify({admin:Xe.admin,enabled:Xe.enabled,features:Xe.features,expiresAt:Xe.expiresAt,reason:Xe.reason,me:Xe.me,saved_at:Date.now()}))}catch{}}function Oa(){return!!Xe.admin}function ma(){return!Xe.admin}function Wa(){return!!Xe.enabled}function Ka(e){return Xe.admin?!0:e==="home"?Xe.enabled:!!(Xe.enabled&&Xe.features?.[e])}function fu(e){return Fn[e]||e}function Hn(e){if(!e)return"\u2014";let t=Date.parse(e);if(!Number.isFinite(t))return"\u2014";let a=Math.max(0,Math.round((t-Date.now())/1e3));if(a<=0)return"\u5DF2\u5230\u671F";let s=Math.floor(a/3600),n=Math.floor(a%3600/60);return s>0?`${s} \u5C0F\u6642 ${n} \u5206`:`${Math.max(1,n)} \u5206`}async function zn(){let e=await Promise.allSettled([B.authMe()]),t=e[0].status==="fulfilled"?e[0].value:null,a=t?.demo||await B.demoStatus().catch(()=>null);return Xe.admin=!!t?.admin,Xe.enabled=!!a?.enabled,Xe.features=a?.features||{},Xe.expiresAt=a?.expires_at||null,Xe.reason=a?.reason||"",Xe.me=t,Xe.loaded=!0,Xe.admin&&(Xe.enabled=!1),gu(),Xe}function ms(){let e=!Xe.admin,t=!!Xe.enabled;document.body.classList.toggle("is-demo-visitor",e&&t),document.body.classList.toggle("is-demo-closed",e&&!t),document.body.classList.toggle("is-admin",Xe.admin),document.querySelectorAll(".nav-link[data-route]").forEach(s=>{let n=s.dataset.route||"";if(!e){s.hidden=!1;return}if(n==="tests"){s.hidden=!0;return}s.hidden=!Xe.enabled||!Ka(n)}),document.querySelectorAll("[data-nav-group]").forEach(s=>{let n=s.querySelector(".nav-link[data-route]");n&&(s.hidden=!!n.hidden)});let a=document.getElementById("demo-banner");a&&(e&&t?(a.hidden=!1,a.innerHTML=`<span class="demo-banner-dot" aria-hidden="true"></span>
      <strong>\u5C55\u793A\u6A21\u5F0F</strong>
      <span>\u5269\u9918 ${r(Hn(Xe.expiresAt))}</span>
      <span class="demo-banner-note">\u53EF\u700F\u89BD\u5B8C\u6574\u8CC7\u6599\u9801\uFF1B\u7BA1\u7406\u64CD\u4F5C\u5DF2\u9396\u5B9A</span>`):(a.hidden=!0,a.innerHTML=""))}function Zo(e){e.innerHTML=`<section class="page demo-closed-page">
    <div class="demo-state-card">
      <div class="demo-state-mark">${f("shield",22)}</div>
      <div class="eyebrow">DEMO MODE</div>
      <h1 class="page-title">\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E</h1>
      <p class="page-subtitle">
        \u6B64\u529F\u80FD\u50C5\u5728\u9762\u8A66\u5C55\u793A\u671F\u9593\u958B\u653E\u3002\u9996\u9801\u4ECD\u53EF\u700F\u89BD\uFF1B\u82E5\u4F60\u662F\u7BA1\u7406\u8005\uFF0C\u8ACB\u7531\u53F3\u4E0A\u89D2 Login\u3002
      </p>
      <div class="demo-state-actions">
        <a class="btn btn-secondary" href="https://github.com/solo0920/judgment" target="_blank" rel="noopener noreferrer">\u67E5\u770B\u5C08\u6848</a>
      </div>
    </div>
  </section>`}function si(e,t){e.innerHTML=`<section class="page demo-closed-page">
    <div class="demo-state-card">
      <div class="demo-state-mark">${f("shield",22)}</div>
      <div class="eyebrow">DEMO MODE</div>
      <h1 class="page-title">\u6B64\u529F\u80FD\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A</h1>
      <p class="page-subtitle">
        ${r(t==="tests"?"\u7CFB\u7D71\u6E2C\u8A66":fu(t))}\u76EE\u524D\u7531\u7BA1\u7406\u8005\u95DC\u9589\uFF1B\u5C55\u793A\u671F\u9593\u4ECD\u53EF\u5207\u63DB\u5176\u4ED6\u5DF2\u958B\u653E\u529F\u80FD\u3002
      </p>
      <div class="demo-state-actions">
        <a class="btn btn-primary" href="#/home">\u56DE\u5230\u9996\u9801</a>
      </div>
    </div>
  </section>`}function Un(){return`<section class="page demo-closed-page">
    <div class="demo-state-card">
      <div class="demo-state-mark">${f("shield",22)}</div>
      <div class="eyebrow">ADMIN ONLY</div>
      <h1 class="page-title">\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650</h1>
      <p class="page-subtitle">\u8ACB\u7531\u53F3\u4E0A\u89D2 Login \u4EE5\u7BA1\u7406\u8005 Google \u5E33\u865F\u767B\u5165\u3002</p>
    </div>
  </section>`}function gs(e,t){return`<div class="demo-lock-card">
    <span class="demo-lock-icon">${f("shield",18)}</span>
    <div class="demo-lock-copy">
      <strong>${r(e||"\u6B64\u529F\u80FD\u7531\u7BA1\u7406\u8005\u64CD\u4F5C")}</strong>
      <p>${r(t||"\u5C55\u793A\u6A21\u5F0F\u50C5\u63D0\u4F9B\u6AA2\u8996\uFF0C\u57F7\u884C\u3001\u8A2D\u5B9A\u8207\u7BA1\u7406\u6309\u9215\u5DF2\u9396\u5B9A\u3002")}</p>
      <span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>
    </div>
  </div>`}var Bt=null,en=0,ps=null,Ms={x:0,y:0};function bu(){return Bt?.isConnected||(Bt=document.createElement("div"),Bt.className="demo-lock-tooltip",Bt.setAttribute("role","tooltip"),Bt.hidden=!0,document.body.appendChild(Bt)),Bt}function el(){if(!Bt||Bt.hidden)return;let e=18,t=Bt.getBoundingClientRect(),a=Ms.x+e,s=Ms.y+14;a+t.width>window.innerWidth-8&&(a=Ms.x-t.width-e),s+t.height>window.innerHeight-8&&(s=Ms.y-t.height-14),Bt.style.transform=`translate3d(${Math.round(Math.max(8,a))}px, ${Math.round(Math.max(8,s))}px, 0)`}function vu(e){let t=String(e?.dataset.demoLockTooltip||"").trim();if(!t)return;let a=bu();a.textContent=t,a.hidden=!1,el()}function Dn(){en&&(window.clearTimeout(en),en=0),ps=null,Bt&&(Bt.hidden=!0)}function Vo(e,t,a){!e||ps===e||(Dn(),ps=e,Ms={x:t,y:a},en=window.setTimeout(()=>{en=0,ps===e&&vu(e)},100))}function Bn(){Bn.installed||(Bn.installed=!0,document.addEventListener("pointerover",e=>{let t=e.target.closest?.("[data-demo-lock-tooltip]");t&&Vo(t,e.clientX,e.clientY)}),document.addEventListener("pointermove",e=>{ps&&(Ms={x:e.clientX,y:e.clientY},Bt&&!Bt.hidden&&el())}),document.addEventListener("pointerout",e=>{if(!ps)return;let t=e.relatedTarget;t&&ps.contains?.(t)||Dn()}),document.addEventListener("focusin",e=>{let t=e.target.closest?.("[data-demo-lock-tooltip]");if(!t)return;let a=t.getBoundingClientRect();Vo(t,a.right,a.top)}),document.addEventListener("focusout",()=>Dn()),window.addEventListener("scroll",Dn,{capture:!0,passive:!0}))}var ni=`
  <svg class="auth-google-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.35Z"/>
    <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.24-2.5c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.58A10 10 0 0 0 12 22Z"/>
    <path fill="#FBBC05" d="M6.41 13.92A6 6 0 0 1 6.1 12c0-.67.11-1.32.31-1.92V7.5H3.06A10 10 0 0 0 2 12c0 1.61.39 3.14 1.06 4.5l3.35-2.58Z"/>
    <path fill="#EA4335" d="M12 6.04c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.5l3.35 2.58C7.2 7.8 9.4 6.04 12 6.04Z"/>
  </svg>`,hu={google_not_configured:"Google \u767B\u5165\u5C1A\u672A\u8A2D\u5B9A\uFF0C\u8ACB\u5148\u8A2D\u5B9A GOOGLE_CLIENT_ID \u8207 GOOGLE_CLIENT_SECRET\u3002",state_mismatch:"\u767B\u5165\u6D41\u7A0B\u5DF2\u904E\u671F\uFF0C\u8ACB\u91CD\u65B0\u767B\u5165\u3002",access_denied:"\u4F60\u53D6\u6D88\u4E86 Google \u767B\u5165\u3002",email_unverified:"\u9019\u500B Google \u5E33\u865F\u7684\u96FB\u5B50\u90F5\u4EF6\u5C1A\u672A\u9A57\u8B49\u3002",not_allowed:"\u9019\u500B Google \u5E33\u865F\u6C92\u6709\u7BA1\u7406\u54E1\u6B0A\u9650\u3002",oauth_failed:"Google \u767B\u5165\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"},ht=null;function $u(){return da()==="query"?"":$a()}function tl(){let e=$u(),t=`${window.location.origin}${window.location.pathname}${window.location.search}${window.location.hash}`;return qt(`/api/auth/google/start?next=${encodeURIComponent(t)}`,e)}function yu(e){let t=String(e?.name||"").trim();if(t)return t;let a=String(e?.email||"").trim();return a?a.split("@")[0]:"\u5DF2\u767B\u5165"}function Gn(){let e=ht?.querySelector("#auth-menu"),t=ht?.querySelector(".auth-user-trigger, .auth-login-trigger");e&&(e.hidden=!0),t&&t.setAttribute("aria-expanded","false")}function ii(){return document.getElementById("settings-trigger-template")?.innerHTML?.trim()||""}function oi(){ht?.querySelector("#settings-trigger")?.addEventListener("click",()=>{Gn()})}function al(e,t){t||!e||e.addEventListener("click",a=>{a.preventDefault(),A("Google \u767B\u5165\u5C1A\u672A\u8A2D\u5B9A\uFF0C\u8ACB\u5148\u8A2D\u5B9A GOOGLE_CLIENT_ID \u8207 GOOGLE_CLIENT_SECRET\u3002","warn",5200)})}function wu(e={}){let t=!!e.google_enabled;ht.innerHTML=`
    <div class="auth-user auth-demo">
      <button type="button"
              class="auth-user-trigger"
              id="auth-demo-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="\u76EE\u524D\u662F Demo \u5C55\u793A\u8A2A\u5BA2\uFF0C\u958B\u555F\u5E33\u865F\u9078\u55AE">
        <span class="auth-avatar auth-avatar-demo" aria-hidden="true">D</span>
        <span class="auth-user-copy">
          <span class="auth-user-name">Demo</span>
          <span class="auth-user-role">\u5C55\u793A\u8A2A\u5BA2</span>
        </span>
        <svg class="auth-chevron" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
             stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </button>
      <div class="auth-menu" id="auth-menu" role="menu" hidden>
        <div class="auth-menu-head">
          <span class="auth-menu-name">Demo \u5C55\u793A\u8A2A\u5BA2</span>
          <span class="auth-menu-email">\u76EE\u524D\u672A\u767B\u5165</span>
        </div>
        <a class="auth-menu-item auth-menu-login${t?"":" is-disabled"}"
           id="auth-demo-login"
           href="${r(tl())}"
           role="menuitem"
           ${t?"":'aria-disabled="true"'}>
          ${ni}
          <span>\u4EE5 Google \u767B\u5165</span>
        </a>
        ${ii()}
      </div>
    </div>`;let a=ht.querySelector("#auth-demo-trigger"),s=ht.querySelector("#auth-menu");a?.addEventListener("click",n=>{n.stopPropagation();let i=!!s?.hidden;s&&(s.hidden=!i),a.setAttribute("aria-expanded",i?"true":"false")}),al(ht.querySelector("#auth-demo-login"),t),oi()}function sl(e={}){let t=!!e.google_enabled;if(Wa()){wu(e);return}ht.innerHTML=`
    <div class="auth-user auth-guest">
      <button type="button"
              class="auth-login auth-login-trigger"
              id="auth-login-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="\u958B\u555F\u5E33\u865F\u9078\u55AE"
              title="\u958B\u555F\u5E33\u865F\u9078\u55AE">
        ${ni}
        <span>Login</span>
        <svg class="auth-chevron" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
             stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </button>
      <div class="auth-menu" id="auth-menu" role="menu" hidden>
        <div class="auth-menu-head">
          <span class="auth-menu-name">\u5C1A\u672A\u767B\u5165</span>
          <span class="auth-menu-email">\u4F7F\u7528 Google \u7BA1\u7406\u54E1\u5E33\u865F\u767B\u5165</span>
        </div>
        <a class="auth-menu-item auth-menu-login${t?"":" is-disabled"}"
           id="auth-login"
           href="${r(tl())}"
           role="menuitem"
           ${t?"":'aria-disabled="true"'}>
          ${ni}
          <span>\u4EE5 Google \u767B\u5165</span>
        </a>
        ${ii()}
      </div>
    </div>`;let a=ht.querySelector("#auth-login-trigger"),s=ht.querySelector("#auth-menu");a?.addEventListener("click",n=>{n.stopPropagation();let i=!!s?.hidden;s&&(s.hidden=!i),a.setAttribute("aria-expanded",i?"true":"false")}),al(ht.querySelector("#auth-login"),t),oi()}function _u(e){let t=yu(e),a=e?.admin?"Admin":t,s=String(e?.email||""),n=e?.admin?"\u7BA1\u7406\u54E1":"\u4F7F\u7528\u8005";ht.innerHTML=`
    <div class="auth-user">
      <button type="button"
              class="auth-user-trigger"
              id="auth-user-trigger"
              aria-haspopup="menu"
              aria-expanded="false"
              aria-label="\u5DF2\u767B\u5165\uFF1A${r(s||a)}\uFF0C\u958B\u555F\u5E33\u865F\u9078\u55AE"
              title="${r(s||a)}">
        <span class="auth-avatar" aria-hidden="true">${r(a.slice(0,1).toUpperCase()||"A")}</span>
        <span class="auth-user-copy">
          <span class="auth-user-name">${r(a)}</span>
          <span class="auth-user-role">${r(n)}</span>
        </span>
        <svg class="auth-chevron" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
             stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </button>
      <div class="auth-menu" id="auth-menu" role="menu" hidden>
        <div class="auth-menu-head">
          <span class="auth-menu-name">${r(t)}</span>
          <span class="auth-menu-email">${r(s)}</span>
        </div>
        ${e?.admin?'<a class="auth-menu-item" id="auth-admin-settings" href="#/admin" role="menuitem">\u7BA1\u7406\u8A2D\u5B9A</a>':""}
        ${ii()}
        <button type="button" class="auth-menu-item" id="auth-logout" role="menuitem">
          \u767B\u51FA
        </button>
        <button type="button" class="auth-menu-item auth-menu-item-danger" id="auth-logout-all" role="menuitem">
          \u767B\u51FA\u6240\u6709\u88DD\u7F6E
        </button>
      </div>
    </div>`;let i=ht.querySelector("#auth-user-trigger"),o=ht.querySelector("#auth-menu");i?.addEventListener("click",l=>{l.stopPropagation();let d=!!o?.hidden;o&&(o.hidden=!d),i.setAttribute("aria-expanded",d?"true":"false")}),ht.querySelector("#auth-admin-settings")?.addEventListener("click",()=>{Gn()}),oi(),ht.querySelector("#auth-logout-all")?.addEventListener("click",async l=>{if(!window.confirm("\u9019\u6703\u8B93\u6240\u6709\u88DD\u7F6E\u4E0A\u7684 Google \u767B\u5165\u7ACB\u5373\u5931\u6548\uFF0C\u5305\u542B\u76EE\u524D\u9019\u53F0\u88DD\u7F6E\u3002\u78BA\u5B9A\u8981\u7E7C\u7E8C\u55CE\uFF1F"))return;let d=l.currentTarget;d.disabled=!0,d.textContent="\u767B\u51FA\u6240\u6709\u88DD\u7F6E\u4E2D\u2026";try{await B.authLogoutAll(),A("\u5DF2\u767B\u51FA\u6240\u6709\u88DD\u7F6E\u3002","ok",3e3),await ri(),window.dispatchEvent(new CustomEvent("judgment:auth-changed"))}catch(u){d.disabled=!1,d.textContent="\u767B\u51FA\u6240\u6709\u88DD\u7F6E",A(u.message||"\u767B\u51FA\u6240\u6709\u88DD\u7F6E\u5931\u6557\u3002","danger",5200)}}),ht.querySelector("#auth-logout")?.addEventListener("click",async l=>{let d=l.currentTarget;d.disabled=!0,d.textContent="\u767B\u51FA\u4E2D\u2026";try{await B.authLogout(),A("\u5DF2\u767B\u51FA\u3002","ok",2400),await ri(),window.dispatchEvent(new CustomEvent("judgment:auth-changed"))}catch(u){d.disabled=!1,d.textContent="\u767B\u51FA",A(u.message||"\u767B\u51FA\u5931\u6557\u3002","danger",5200)}})}function li(e){e?.authenticated?_u(e):sl(e||{google_enabled:!1})}async function ri(){if(ht)try{let e=await B.authMe();e?.authenticated&&Cn(""),li(e)}catch{sl({google_enabled:!1})}}function ku(){let e;try{e=new URL(window.location.href)}catch{return}let t=e.searchParams.get("auth"),a=e.searchParams.get("auth_error");!t&&!a||(e.searchParams.delete("auth"),e.searchParams.delete("auth_error"),window.history.replaceState(null,"",`${e.pathname}${e.search}${e.hash}`),t==="ok"?A("\u5DF2\u4F7F\u7528 Google \u5E33\u865F\u767B\u5165\u3002","ok",3600):a&&A(hu[a]||"Google \u767B\u5165\u5931\u6557\u3002","danger",6e3))}function Qn(e){ht&&li(e)}function ci({user:e=null}={}){ht=document.getElementById("auth-slot"),ht&&(ku(),document.addEventListener("click",t=>{t.target.closest(".auth-user")||Gn()}),document.addEventListener("keydown",t=>{t.key==="Escape"&&Gn()}),e?li(e):ri())}var nl="judgment.theme",di="claude",Jn=[{id:"claude",name:"Claude",description:"\u6696\u767D\u7D19\u5F35 \xB7 \u9676\u571F\u6A58 \xB7 \u6C89\u7A69\u5C0D\u6BD4",swatches:["#d97757","#141413","#faf9f5"],metaColor:"#faf9f5",metaColorDark:"#1f1e1d"},{id:"vercel",name:"Vercel",description:"\u9ED1\u767D\u7CBE\u6E96 \xB7 Geist \xB7 \u5E7E\u4F55\u7559\u767D",swatches:["#0070f3","#171717","#fafafa"],metaColor:"#ffffff"},{id:"apple",name:"Apple",description:"SF Pro \xB7 \u5927\u5713\u89D2 \xB7 \u6C89\u6D78\u7559\u767D",swatches:["#0066cc","#1d1d1f","#f5f5f7"],metaColor:"#fbfbfd"},{id:"meta",name:"Meta",description:"Optimistic \xB7 \u660E\u4EAE\u85CD \xB7 \u81A0\u56CA\u5143\u4EF6",swatches:["#0064e0","#0091ff","#f1f4f7"],metaColor:"#ffffff"},{id:"nvidia",name:"NVIDIA",description:"GPU \u7DA0 \xB7 \u9ED1\u5E95 \xB7 \u92B3\u5229\u76F4\u89D2",swatches:["#76b900","#000000","#f7f7f7"],metaColor:"#000000"},{id:"ibm",name:"IBM",description:"Carbon \xB7 Plex Sans \xB7 \u4F01\u696D\u85CD",swatches:["#0f62fe","#161616","#f4f4f4"],metaColor:"#161616"},{id:"stripe",name:"Stripe",description:"\u7D2B\u975B\u6F38\u5C64 \xB7 \u7CBE\u5BC6\u91D1\u878D\u611F",swatches:["#635bff","#ea2261","#f6f9fc"],metaColor:"#ffffff"},{id:"linear",name:"Linear",description:"\u6DF1\u7A7A\u9ED1 \xB7 \u975B\u7D2B \xB7 \u6975\u7C21\u7DDA\u689D",swatches:["#17171d","#5e6ad2","#e8e8ec"],metaColor:"#010102"},{id:"figma",name:"Figma",description:"\u591A\u5F69\u8272\u584A \xB7 \u5354\u4F5C\u611F \xB7 \u85CD\u8272\u7126\u9EDE",swatches:["#0d99ff","#a259ff","#0acf83"],metaColor:"#ffffff"},{id:"notion",name:"Notion",description:"\u6696\u767D\u7D19\u5F35 \xB7 \u896F\u7DDA\u6A19\u984C \xB7 \u77E5\u8B58\u5EAB",swatches:["#0075de","#191918","#f7f6f3"],metaColor:"#ffffff"},{id:"openai",name:"OpenAI",description:"\u6696\u7070\u756B\u5E03 \xB7 \u9ED1\u8272\u884C\u52D5 \xB7 \u7DA0\u8272\u8A0A\u865F",swatches:["#10a37f","#0d0d0d","#f9f9f7"],metaColor:"#f9f9f7"}],ui=new Map(Jn.map(e=>[e.id,e]));function Su(e){return ui.has(e)}function pi(e){return ui.get(e)||ui.get(di)}function Vn(){try{let e=window.localStorage.getItem(nl);return Su(e)?e:di}catch{return di}}function mi(e,{persist:t=!0}={}){let a=pi(e);document.documentElement.dataset.theme=a.id;let s=document.getElementById("theme-color-meta");if(s){let n=document.documentElement.dataset.appearance==="dark";s.setAttribute("content",n&&a.metaColorDark||a.metaColor)}if(document.querySelectorAll(".theme-option").forEach(n=>{let i=n.dataset.themeId===a.id;n.classList.toggle("is-active",i),n.setAttribute("aria-checked",i?"true":"false")}),t)try{window.localStorage.setItem(nl,a.id)}catch{}return window.dispatchEvent(new CustomEvent("judgment:theme",{detail:{theme:a.id}})),a}var Wn="judgment.fontSizes.v1",hi="judgment.appearance",dl=new Set(["light","dark","system"]),rl="system",tn=window.matchMedia("(prefers-color-scheme: dark)"),xu="font-size",Ta=10,sn=[{id:"page-title",label:"\u9801\u9762\u6A19\u984C",hint:"\u5404\u9801\u6700\u4E0A\u65B9\u7684 h1 \u6A19\u984C",selectors:[".page-title"],defaultPx:40,min:20,max:72},{id:"home-title",label:"\u9996\u9801\u4E3B\u8996\u89BA\u6A19\u984C",hint:"\u9996\u9801\u6700\u5927\u7684\u4E3B\u6A19\u984C",selectors:[".home-title"],defaultPx:88,min:40,max:140},{id:"section-title",label:"\u5340\u584A\u6A19\u984C",hint:"\u5831\u8868\u3001\u5361\u7247\u8207\u5340\u584A\u6A19\u984C",selectors:[".section-title",".report-title",".side-card-title",".filter-title",".tests-card-title",".status-sidebar-title",".judgment-dialog-head h2"],defaultPx:16,min:Ta,max:36},{id:"body",label:"\u5167\u6587\u8207\u8AAA\u660E",hint:"\u6BB5\u843D\u3001\u56DE\u7B54\u3001\u8AAA\u660E\u8207\u6458\u8981\u6587\u5B57",selectors:[".answer-text",".page-subtitle",".report-sub",".home-lead",".empty-text",".notice-body p",".citation-snippet",".side-card-body",".detail-list",".field-help",".report-empty-inline",".processing-section-sub",".summary-value-text",".status-summary",".warnings",".law-dialog-warning"],defaultPx:14,min:Ta,max:28},{id:"table",label:"\u8868\u683C\u5167\u5BB9",hint:"\u8CC7\u6599\u8868\u683C\u7684\u8868\u982D\u8207\u5132\u5B58\u683C",selectors:[".data-table th",".data-table td"],defaultPx:12,min:Ta,max:24},{id:"meta",label:"\u6A19\u7C64\u8207\u8F14\u52A9\u6587\u5B57",hint:"badge\u3001chip\u3001\u6B04\u4F4D\u6A19\u7C64\u8207 metadata",selectors:[".badge",".chip",".citation-meta",".citation-index",".answer-section-label",".report-kicker",".report-section-title",".eyebrow",".field-label",".summary-label",".metric-label",".footer-bottom",".nav-update-badge"],defaultPx:10,min:Ta,max:20},{id:"button",label:"\u6309\u9215\u8207\u5C0E\u89BD",hint:"\u64CD\u4F5C\u6309\u9215\u3001\u9801\u9996\u5C0E\u89BD\u8207\u9023\u7D50",selectors:[".btn",".nav-link",".page-btn",".law-link",".judgment-link",".theme-option-name",".theme-option-desc"],defaultPx:13,min:Ta,max:24},{id:"form",label:"\u8868\u55AE\u8207\u8F38\u5165",hint:"\u8F38\u5165\u6846\u3001\u4E0B\u62C9\u9078\u55AE\u8207 textarea",selectors:["input","textarea","select",".input",".field-input"],defaultPx:14,min:Ta,max:28},{id:"mono",label:"\u7A0B\u5F0F\u78BC\u8207\u6578\u503C",hint:"\u7B49\u5BEC\u6587\u5B57\u3001\u67E5\u8A62\u8A9E\u53E5\u8207\u7D71\u8A08\u6578\u503C",selectors:[".mono",".cell-mono",".cell-number",".query-code","code",".metric-value",".summary-value",".perf-stat-value",".mini-stat-value"],defaultPx:13,min:Ta,max:30},{id:"law-page",label:"\u6CD5\u898F\u689D\u6587\uFF08\u9801\u9762\uFF09",hint:"\u6CD5\u898F\u6AA2\u7D22\u7D50\u679C\u8207\u6CD5\u898F\u4F86\u6E90\u5361\u689D\u6587",selectors:[".law-answer-article-text",".law-answer-article-no",".law-source-article-text",".law-source-article-no",".law-article-text",".law-article-no"],excludeAncestors:[".law-dialog"],defaultPx:12,min:Ta,max:28},{id:"law-dialog",label:"\u6CD5\u898F\u689D\u6587\uFF08\u5F48\u51FA\u8996\u7A97\uFF09",hint:"\u6309\u4E0B\u689D\u6587\u5F8C\u958B\u555F\u7684\u6CD5\u898F dialog",selectors:[".law-dialog .law-article-text",".law-dialog .law-article-no",".law-dialog .law-chapter"],defaultPx:16,min:Ta,max:32},{id:"judgment-dialog",label:"\u5224\u6C7A\u5168\u6587\uFF08\u5F48\u51FA\u8996\u7A97\uFF09",hint:"\u5224\u6C7A\u539F\u6587 dialog \u7684\u5168\u6587\u5340\u584A",selectors:[".judgment-dialog-text"],defaultPx:23,min:12,max:48}],js=new Map(sn.map(e=>[e.id,e])),an=new WeakMap,Da=gl(),Vt={...Da},ja=pl(),gi=new Set,Ts=null,Ft=null,fs=null,il=null,Ya=xu,Xa=!1,fi=null,bi=!1,Kn="";function ul(e,t,a){return Math.min(a,Math.max(t,e))}function $i(e){return Math.round(e*10)/10}function Xn(e){return Number.isInteger(e)?String(e):e.toFixed(1)}function pl(){try{let e=window.localStorage.getItem(hi);return dl.has(e)?e:rl}catch{return rl}}function Au(){return ja==="system"?tn.matches?"dark":"light":ja}function ml(){document.querySelectorAll("[data-appearance-option]").forEach(e=>{let t=e.dataset.appearanceOption===ja;e.classList.toggle("is-active",t),e.setAttribute("aria-pressed",t?"true":"false")})}function Yn({persist:e=!1}={}){let t=Au();document.documentElement.dataset.appearance=t,document.documentElement.dataset.appearanceMode=ja;let a=document.getElementById("theme-color-meta");if(a){let s=pi(Vn());a.setAttribute("content",t==="dark"&&s.metaColorDark||s.metaColor)}if(ml(),e)try{window.localStorage.setItem(hi,ja)}catch{}}function qu(e){dl.has(e)&&(ja=e,Yn({persist:!0}))}function ol(){ja==="system"&&Yn()}typeof tn.addEventListener=="function"?tn.addEventListener("change",ol):typeof tn.addListener=="function"&&tn.addListener(ol);function gl(){let e=null;try{e=JSON.parse(window.localStorage.getItem(Wn)||"null")}catch{e=null}if(!e||typeof e!="object"||Array.isArray(e))return{};let t={};for(let a of sn){let s=Number(e[a.id]);Number.isFinite(s)&&(t[a.id]=$i(ul(s,a.min,a.max)))}return t}function Lu(){try{return Object.keys(Da).length?window.localStorage.setItem(Wn,JSON.stringify(Da)):window.localStorage.removeItem(Wn),!0}catch{return!1}}function rn(e){let t=new Set;for(let a of e.selectors)document.querySelectorAll(a).forEach(s=>{s.closest(".settings-sidebar")||Array.isArray(e.excludeAncestors)&&e.excludeAncestors.some(n=>s.closest(n))||t.add(s)});return Array.from(t)}function fl(){if(!Kn)return;let e=js.get(Kn);if(e)for(let t of rn(e))t.classList.add("font-size-highlight")}function bl(e){if(Es(),!js.get(e))return;Kn=e;let a=Ft.querySelector(`.font-size-row[data-font-group="${e}"]`);a&&a.classList.add("is-previewing"),fl()}function Es(){Kn="",Ft.querySelectorAll(".font-size-row.is-previewing").forEach(e=>e.classList.remove("is-previewing")),document.querySelectorAll(".font-size-highlight").forEach(e=>e.classList.remove("font-size-highlight"))}function Mu(e){if(an.has(e))return an.get(e);let t={inline:e.style.fontSize||"",computed:parseFloat(window.getComputedStyle(e).fontSize)||0};return an.set(e,t),t}function Tu(e){let t=an.get(e);t&&(t.inline?e.style.fontSize=t.inline:e.style.removeProperty("font-size"))}function ju(e){let t=Vt[e.id];if(!Number.isFinite(t))return;let a=Math.max(Ta,t);for(let s of rn(e))Mu(s),s.style.fontSize=`${a}px`}function Eu(e){for(let t of rn(e))Tu(t)}function Za(){for(let e of gi){let t=js.get(e);t&&Eu(t)}gi=new Set;for(let e of sn)Number.isFinite(Vt[e.id])&&(ju(e),gi.add(e.id));fl()}function vl(){Za(),Xa&&Ya==="font-size"&&nn()}function hl(){bi||(bi=!0,window.requestAnimationFrame(()=>{bi=!1,Za()}))}function Nu(){fi||!document.body||(fi=new MutationObserver(e=>{if(Object.keys(Vt).length){for(let t of e)if(t.type==="childList"&&(t.addedNodes.length||t.removedNodes.length)){hl();return}}}),fi.observe(document.body,{childList:!0,subtree:!0}))}function Cu(e){let t=e.filter(a=>typeof a.getClientRects=="function"&&a.getClientRects().length);return t.length?t:e}function Ru(){let e=sn.filter(t=>rn(t).length>0||Number.isFinite(Vt[t.id]));return e.length?e:sn}function Zn(e){let t=Vt[e.id];if(Number.isFinite(t))return t;let s=Cu(rn(e)).map(o=>{let l=an.get(o);return l&&l.computed?l.computed:parseFloat(window.getComputedStyle(o).fontSize)||0}).filter(o=>o>0).sort((o,l)=>o-l);if(!s.length)return e.defaultPx;let n=Math.floor(s.length/2),i=s.length%2?s[n]:(s[n-1]+s[n])/2;return $i(i)}function Pu(){let e=[{id:"font-size",label:"\u5B57\u578B\u5927\u5C0F",hint:"\u8ABF\u6574\u5404\u6587\u5B57\u5340\u584A",glyph:'<span class="settings-option-aa" aria-hidden="true">Aa</span>'},{id:"theme",label:"\u4ECB\u9762\u98A8\u683C",hint:"\u5207\u63DB\u54C1\u724C\u8996\u89BA\u8A9E\u8A00",glyph:f("palette",15)}];fs.innerHTML=e.map(t=>`<button class="settings-option${Ya===t.id?" is-active":""}" type="button" role="tab"
        data-settings-panel="${t.id}"
        aria-selected="${Ya===t.id?"true":"false"}">
        <span class="settings-option-icon">${t.glyph}</span>
        <span class="settings-option-copy">
          <strong>${r(t.label)}</strong>
          <small>${r(t.hint)}</small>
        </span>
        ${f("chevronRight",12,"settings-option-chevron")}
      </button>`).join("")}function nn(){Es();let e=Ru(),t=e.map(a=>{let s=Xn(Zn(a));return`<section class="font-size-row" data-font-group="${a.id}">
      <div class="font-size-row-head">
        <div class="font-size-row-copy">
          <strong>${r(a.label)}</strong>
          <small>${r(a.hint)}</small>
        </div>
        <label class="font-size-number">
          <input class="input font-size-number-input" type="number"
            min="${a.min}" max="${a.max}" step="0.1"
            value="${s}" aria-label="${r(a.label)} font size" />
          <span>px</span>
        </label>
      </div>
      <input class="font-size-slider" type="range"
        min="${a.min}" max="${a.max}" step="0.1" value="${s}"
        aria-label="${r(a.label)} font size slider" />
      <div class="font-size-preview" style="font-size:${s}px">
        \u5B57\u578B\u9810\u89BD Aa 123 \xB7 ${r(a.label)}
      </div>
    </section>`}).join("");Ft.innerHTML=`<div class="settings-panel-head">
      <div>
        <h3>\u5B57\u578B\u5927\u5C0F</h3>
        <p>\u62C9\u52D5\u6ED1\u687F\u6216\u76F4\u63A5\u8F38\u5165\u6578\u503C\uFF1B\u6E05\u55AE\u53EA\u5217\u51FA\u76EE\u524D\u9801\u9762\u51FA\u73FE\u7684\u6587\u5B57\u5340\u584A\uFF0C\u8B8A\u66F4\u6703\u7ACB\u5373\u5957\u7528\u3002</p>
      </div>
      <span class="badge badge-info">${e.length} \u500B\u5340\u584A</span>
    </div>
    <div class="font-size-list">${t}</div>
    <div class="settings-actions">
      <button class="btn btn-primary btn-sm" type="button" data-settings-action="save">\u5132\u5B58</button>
      <button class="btn btn-secondary btn-sm" type="button" data-settings-action="cancel">\u53D6\u6D88</button>
      <button class="btn btn-ghost btn-sm" type="button" data-settings-action="reset">\u56DE\u5FA9\u9810\u8A2D\u503C</button>
    </div>`}function Iu(){Es();let e=Vn(),t=Jn.map((n,i)=>{let o=n.swatches.map(l=>`<i style="--swatch:${r(l)}"></i>`).join("");return`<button class="theme-option${n.id===e?" is-active":""}" type="button" role="menuitemradio"
      data-theme-id="${r(n.id)}"
      data-theme="${r(n.id)}"
      aria-checked="${n.id===e?"true":"false"}">
      <span class="theme-option-index">${String(i+1).padStart(2,"0")}</span>
      <span class="theme-option-body">
        <span class="theme-option-name">${r(n.name)}</span>
        <span class="theme-option-desc">${r(n.description)}</span>
      </span>
      <span class="theme-option-active-preview" aria-hidden="true">
        ${f("sliders",11)}
        <span>\u4F5C\u7528\u4E2D</span>
        <span class="theme-option-active-preview-badge">2</span>
      </span>
      <span class="theme-option-swatches" aria-hidden="true">${o}</span>
      <span class="theme-option-check" aria-hidden="true">${f("check",14)}</span>
    </button>`}).join(""),s=`<div class="appearance-switch" role="group" aria-label="\u660E\u6697\u6A21\u5F0F">
    ${[{id:"system",label:"\u7CFB\u7D71"},{id:"light",label:"\u660E\u4EAE"},{id:"dark",label:"\u6697\u8272"}].map(n=>`<button class="appearance-option${ja===n.id?" is-active":""}" type="button"
          data-appearance-option="${n.id}"
          aria-pressed="${ja===n.id?"true":"false"}"
          title="${n.id==="system"?"\u8DDF\u96A8\u7CFB\u7D71\u660E\u6697":`${n.label}\u6A21\u5F0F`}">${n.label}</button>`).join("")}
  </div>`;Ft.innerHTML=`<div class="settings-panel-head">
      <div>
        <h3>\u4ECB\u9762\u98A8\u683C</h3>
        <p>\u9078\u64C7\u4E3B\u63A7\u53F0\u7684\u54C1\u724C\u8996\u89BA\u8A9E\u8A00\uFF1B\u4E3B\u984C\u6703\u7ACB\u5373\u5957\u7528\u4E26\u4FDD\u7559\u3002</p>
      </div>
      <div class="settings-panel-head-actions">
        <span class="badge badge-info">${Jn.length} \u7A2E</span>
        ${s}
      </div>
    </div>
    <div class="settings-theme-list" role="menu" aria-label="\u4ECB\u9762\u98A8\u683C">${t}</div>`,ml()}function Ou(){fs.querySelectorAll("[data-settings-panel]").forEach(e=>{let t=e.dataset.settingsPanel===Ya;e.classList.toggle("is-active",t),e.setAttribute("aria-selected",t?"true":"false")})}function yi(e=Ya){Ya=e==="theme"?"theme":"font-size",Ou(),Ya==="theme"?Iu():nn()}function ll(e,t,a){let s=Number(t);if(!Number.isFinite(s))return;let n=$i(ul(s,e.min,e.max));Vt[e.id]=n;let i=a?.querySelector(".font-size-slider");i&&(i.value=String(n));let o=a?.querySelector(".font-size-preview");o&&(o.style.fontSize=`${n}px`),hl()}function Du(){Ft.querySelectorAll(".font-size-row").forEach(e=>{let t=js.get(e.dataset.fontGroup);if(!t)return;let a=Vt[t.id]??Zn(t),s=e.querySelector(".font-size-number-input");s&&(s.value=Xn(a));let n=e.querySelector(".font-size-slider");n&&(n.value=String(a));let i=e.querySelector(".font-size-preview");i&&(i.style.fontSize=`${a}px`)})}function cl(e){let t=e.target.closest(".font-size-row");if(!t)return;let a=js.get(t.dataset.fontGroup);if(!a)return;let s=e.target.classList.contains("font-size-number-input");if(!(s&&e.target.value==="")){if(e.type==="input"&&s){let n=Number(e.target.value);if(!Number.isFinite(n))return;ll(a,n,t);return}if(ll(a,e.target.value,t),e.type==="input"){let n=t.querySelector(".font-size-number-input");n&&document.activeElement!==n&&(n.value=Xn(Vt[a.id]??Zn(a)))}}}function Bu(e){if(!e.target.classList.contains("font-size-number-input"))return;let t=e.target.closest(".font-size-row"),a=t?js.get(t.dataset.fontGroup):null;if(!a)return;let s=Vt[a.id]??Zn(a);e.target.value=Xn(s)}function Fu(e){let t=e.target.closest(".font-size-row");!t||t.contains(e.relatedTarget)||bl(t.dataset.fontGroup)}function Hu(e){let t=e.target.closest(".font-size-row");!t||t.contains(e.relatedTarget)||Es()}function zu(e){let t=e.target.closest(".font-size-row");t&&bl(t.dataset.fontGroup)}function Uu(e){let t=e.target.closest(".font-size-row");!t||t.contains(e.relatedTarget)||Es()}function Gu(e){let t=e.target.closest("[data-settings-panel]");if(t){yi(t.dataset.settingsPanel);return}let a=e.target.closest("[data-settings-action]");if(a){let i=a.dataset.settingsAction;if(i==="save"){Da={...Vt};let o=Lu();Du(),A(o?"\u5B57\u578B\u5927\u5C0F\u5DF2\u5132\u5B58\u3002":"\u5B57\u578B\u5927\u5C0F\u5DF2\u5957\u7528\uFF0C\u4F46\u700F\u89BD\u5668\u7121\u6CD5\u5132\u5B58\u8A2D\u5B9A\u3002",o?"ok":"warn");return}if(i==="cancel"){Vt={...Da},Za(),nn(),A("\u5DF2\u53D6\u6D88\u672A\u5132\u5B58\u7684\u5B57\u578B\u8B8A\u66F4\u3002","info");return}i==="reset"&&(Vt={},Za(),nn(),A("\u5DF2\u56DE\u5FA9\u9810\u8A2D\u5B57\u578B\uFF1B\u6309\u300C\u5132\u5B58\u300D\u4FDD\u7559\u8B8A\u66F4\u3002","info"));return}let s=e.target.closest("[data-appearance-option]");if(s){qu(s.dataset.appearanceOption);return}let n=e.target.closest(".theme-option");n&&mi(n.dataset.themeId)}function $l(){return document.getElementById("settings-trigger")}function yl(e){let t=$l();t&&t.setAttribute("aria-expanded",String(e))}function Qu(){let e=document.querySelector(".auth-user-trigger, .auth-login-trigger");if(e instanceof HTMLElement&&e.getClientRects().length>0){e.focus({preventScroll:!0});return}let t=document.getElementById("app-topbar-menu");if(t instanceof HTMLElement&&t.getClientRects().length>0){t.focus({preventScroll:!0});return}$l()?.focus({preventScroll:!0})}function Ju(){Xa||(Xa=!0,Vt={...Da},document.body.classList.add("settings-open"),Ts.removeAttribute("inert"),Ts.setAttribute("aria-hidden","false"),yl(!0),yi(Ya),Za(),window.requestAnimationFrame(()=>{let e=fs.querySelector(".settings-option.is-active")||fs.querySelector(".settings-option");e&&e.focus({preventScroll:!0})}))}function vi({restoreFocus:e=!0}={}){Xa&&(Xa=!1,Es(),Vt={...Da},Za(),document.body.classList.remove("settings-open"),e&&Qu(),Ts.setAttribute("aria-hidden","true"),Ts.setAttribute("inert",""),yl(!1))}function wl(){Ts=document.getElementById("settings-sidebar"),Ft=document.getElementById("settings-panel"),fs=document.getElementById("settings-options"),il=document.getElementById("settings-close"),!(!Ts||!Ft||!fs)&&(Yn(),mi(Vn(),{persist:!1}),Pu(),nn(),Nu(),Za(),document.addEventListener("click",e=>{e.target.closest?.("#settings-trigger")&&(Xa?vi():Ju())}),il?.addEventListener("click",()=>vi()),fs.addEventListener("click",e=>{let t=e.target.closest("[data-settings-panel]");t&&yi(t.dataset.settingsPanel)}),Ft.addEventListener("click",Gu),Ft.addEventListener("input",cl),Ft.addEventListener("change",cl),Ft.addEventListener("blur",Bu,!0),Ft.addEventListener("pointerover",Fu),Ft.addEventListener("pointerout",Hu),Ft.addEventListener("focusin",zu),Ft.addEventListener("focusout",Uu),Ft.addEventListener("keydown",e=>{e.key==="Enter"&&e.target.classList.contains("font-size-number-input")&&(e.preventDefault(),e.target.blur())}),document.addEventListener("keydown",e=>{e.key==="Escape"&&Xa&&vi()}),window.addEventListener("storage",e=>{if(e.key===hi){ja=pl(),Yn();return}e.key===Wn&&(Da=gl(),Xa||(Vt={...Da},Za()))}))}var wi={};Ra(wi,{render:()=>Ku,securityAuditRows:()=>_l});var on=[{hours:2,label:"2 \u5C0F\u6642"},{hours:24,label:"24 \u5C0F\u6642"},{hours:168,label:"7 \u5929"}];function Vu(e,t){return`<label class="demo-toggle-row" for="demo-feature-${e}">
    <span class="demo-toggle-copy">
      <strong>${r(Fn[e]||e)}</strong>
      <small>${t?"\u8A2A\u5BA2\u53EF\u4F7F\u7528\u6B64\u529F\u80FD\u7684\u552F\u8B80\uFF0F\u516C\u958B\u90E8\u5206":"\u76EE\u524D\u672A\u958B\u653E\u7D66\u8A2A\u5BA2"}</small>
    </span>
    <span class="demo-switch">
      <input type="checkbox" id="demo-feature-${e}" data-demo-feature="${e}" aria-label="${r(Fn[e]||e)}" ${t?"checked":""} />
      <span aria-hidden="true"></span>
    </span>
  </label>`}function Wu(e){return e?.length?`<div class="demo-audit-list">${e.map(t=>`<div class="demo-audit-row">
        <span>${r(t.created_at||"\u2014")}</span>
        <strong>${r(t.action||"\u2014")}</strong>
        <small>${r(t.actor_email||"\u2014")}</small>
      </div>`).join("")}</div>`:'<div class="demo-empty">\u5C1A\u7121\u5207\u63DB\u7D00\u9304\u3002</div>'}function _l(e){return e?.length?`<div class="security-audit-list">${e.map(t=>`<div class="security-audit-row">
        <span>${r(t.created_at||"\u2014")}</span>
        <strong>${r(`${t.event_type||"\u2014"} \xB7 ${t.outcome||"\u2014"}`)}</strong>
        <span>${r(`${t.method||""} ${t.path||""}`.trim()||"\u2014")}</span>
        <small>${r([t.actor||t.source||"\u2014",t.client_ip_hash?`IP ${t.client_ip_hash}`:""].filter(Boolean).join(" \xB7 "))}</small>
      </div>`).join("")}</div>`:'<div class="demo-empty">\u5C1A\u7121\u5B89\u5168\u7A3D\u6838\u4E8B\u4EF6\u3002</div>'}async function Ku(e){if(!Oa()){e.innerHTML=Un();return}e.innerHTML=`<section class="page admin-page">
    <div class="page-header">
      <div class="data-page-heading">
        <div class="eyebrow">ADMIN SETTINGS</div>
        <div class="data-title-line">
          <h1 class="page-title">\u7BA1\u7406\u8A2D\u5B9A</h1>
          <p class="page-subtitle data-page-subtitle">\u63A7\u5236\u9762\u8A66\u5C55\u793A\u671F\u9593\u5C0D\u5916\u958B\u653E\u7684\u529F\u80FD\uFF1B\u95DC\u9589\u7E3D\u958B\u95DC\u5F8C\uFF0C\u8A2A\u5BA2\u4E0B\u4E00\u500B\u8ACB\u6C42\u5373\u5931\u6548\u3002</p>
        </div>
      </div>
      <div class="page-actions">
        <span class="badge badge-neutral badge-mono" id="demo-admin-badge" role="status" aria-live="polite">DEMO \xB7 \u8B80\u53D6\u4E2D</span>
      </div>
    </div>
    <section class="site-release-panel" id="site-release-panel" aria-label="\u7248\u672C\u8207\u7DB2\u7AD9\u767C\u5E03">
      <div class="processing-loading"><span class="spinner"></span><span>\u8B80\u53D6\u7248\u672C\u8CC7\u8A0A\u2026</span></div>
    </section>
    <section class="status-panel admin-panel" id="demo-admin-panel" aria-label="\u5C55\u793A\u6A21\u5F0F\u8A2D\u5B9A">
      <div class="processing-loading"><span class="spinner"></span><span>\u8B80\u53D6\u5C55\u793A\u8A2D\u5B9A\u2026</span></div>
    </section>
  </section>`;let t=e.querySelector("#demo-admin-panel"),a=e.querySelector("#demo-admin-badge"),s=null,n={events:[]},i=0,o=2,l=!1,d=0,u=!1,v=e.querySelector("#site-release-panel"),h=null,b=0,p=!1,m=!1,y=(R,D="")=>{let ae=String(R||"").match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);return ae?`${ae[1]}-${ae[2]}-${ae[3]} ${ae[4]}:${ae[5]}`:D?we(D):String(R||"\u2014")},_=R=>(R?.deployment||{}).status==="running"?{label:"\u767C\u5E03\u4E2D",tone:"badge-warn",detail:"\u6B63\u5728\u91CD\u5EFA\u524D\u7AEF\u4E26\u4E0A\u50B3\u5230\u5C55\u793A\u7AD9\uFF0C\u5B8C\u6210\u5F8C\u6703\u81EA\u52D5\u91CD\u65B0\u6AA2\u67E5\u3002"}:R?.status==="current"?{label:"\u5DF2\u662F\u6700\u65B0",tone:"badge-ok",detail:"\u5C55\u793A\u7AD9\u8207\u672C\u6A5F\u524D\u7AEF\u4F7F\u7528\u76F8\u540C\u4F86\u6E90\uFF0C\u7248\u672C\u4E00\u81F4\u3002"}:R?.update_available?{label:"\u6709\u65B0\u7248\u672C",tone:"badge-warn",detail:"\u672C\u6A5F\u5DF2\u6709\u8F03\u65B0\u7684\u524D\u7AEF\u7248\u672C\uFF0C\u767C\u5E03\u5F8C\u5C55\u793A\u7AD9\u6703\u540C\u6B65\u66F4\u65B0\u3002"}:R?.status==="unreachable"?{label:"\u7121\u6CD5\u6AA2\u67E5",tone:"badge-danger",detail:R?.remote?.error||"\u7121\u6CD5\u9023\u7DDA\u5C55\u793A\u7AD9\u3002"}:R?.status==="unconfigured"?{label:"\u672A\u8A2D\u5B9A",tone:"badge-neutral",detail:"\u8ACB\u5728 .env \u8A2D\u5B9A JUDGMENT_SITE_URL \u5F8C\u91CD\u65B0\u555F\u52D5\u5F8C\u7AEF\u3002"}:{label:"\u6AA2\u67E5\u4E2D",tone:"badge-neutral",detail:"\u6B63\u5728\u8B80\u53D6\u5C55\u793A\u7AD9\u7248\u672C\u2026"},x=()=>{if(!v||m)return;if(!h){v.innerHTML='<div class="processing-loading"><span class="spinner"></span><span>\u8B80\u53D6\u7248\u672C\u8CC7\u8A0A\u2026</span></div>';return}let R=h,D=R.project||{},ae=R.local||{},ne=ae.build||{},P=R.remote||{},me=R.deployment||{},le=_(R),qe=String(D.git_commit||"").slice(0,8),Pe=D.git_dirty===!0,Ee=`v${D.version||"\u2014"}${qe?` \xB7 ${qe}${Pe?"+":""}`:""}`,Je=D.started_at?we(D.started_at):"\u2014",ye=String(ne.asset_version||"\u2014"),ie=String(P.asset_version||"\u2014"),Ne=ne.built_at?we(ne.built_at):y(ne.asset_version),je=P.built_at?we(P.built_at):y(P.asset_version),Le=ne.present?ae.build_stale?"\u4F86\u6E90\u5DF2\u8B8A\u66F4\uFF0C\u767C\u5E03\u6642\u6703\u81EA\u52D5\u91CD\u5EFA":"\u5DF2\u4F9D\u76EE\u524D\u4F86\u6E90\u5EFA\u7F6E":"\u5C1A\u672A\u5EFA\u7F6E",Ge=P.reachable?P.checked_at?`\u6AA2\u67E5\u65BC ${we(P.checked_at)}`:"\u5DF2\u9023\u7DDA":P.error?"\u7121\u6CD5\u9023\u7DDA":"\u5C1A\u7121\u7248\u672C\u8CC7\u6599",xe=!!R.update_available,I=me.status==="running",Q=!!(R.deploy_enabled&&xe&&!I),J=R.deploy_enabled?I?"\u767C\u5E03\u4E2D\uFF0C\u8ACB\u7A0D\u5019\u3002":xe?"\u6703\u5148\u5F9E src/judgment/web/static \u91CD\u5EFA\uFF0C\u518D\u90E8\u7F72\u5230\u5C55\u793A\u7AD9\u3002":"\u76EE\u524D\u6C92\u6709\u53EF\u767C\u5E03\u7684\u65B0\u7248\u672C\u3002":"\u90E8\u7F72\u529F\u80FD\u672A\u555F\u7528\uFF1A\u8ACB\u8A2D\u5B9A JUDGMENT_SITE_DEPLOY_ENABLED=1\u3002",ee=me.status==="error"?`<div class="notice notice-danger" role="alert">
            <span class="notice-icon" aria-hidden="true">${f("alert",12)}</span>
            <div class="notice-body"><strong>\u7DB2\u7AD9\u767C\u5E03\u5931\u6557</strong><p>${r(me.message||"\u8ACB\u67E5\u770B\u90E8\u7F72\u8F38\u51FA\u3002")}</p></div>
          </div>
          <details class="site-release-log">
            <summary>\u90E8\u7F72\u8F38\u51FA</summary>
            <pre>${r(me.output||"\u2014")}</pre>
          </details>`:me.status==="success"?`<div class="notice notice-ok" role="status">
              <span class="notice-icon" aria-hidden="true">${f("check",12)}</span>
              <div class="notice-body"><strong>\u7DB2\u7AD9\u5DF2\u66F4\u65B0</strong><p>${me.deploy_url?`<a href="${r(me.deploy_url)}" target="_blank" rel="noopener noreferrer">${r(me.deploy_url)}</a>`:"\u5C55\u793A\u7AD9\u5DF2\u53D6\u5F97\u6700\u65B0\u524D\u7AEF\u3002"}</p></div>
            </div>`:"";v.innerHTML=`<div class="report-card site-release-card">
      <div class="site-release-section">
        <table class="site-release-table">
          <caption class="site-release-caption">
            <div class="site-release-caption-inner">
              <div class="report-title-group">
                <div class="report-kicker">PROJECT &amp; SITE RELEASE</div>
                <div class="report-title">\u5C08\u6848\u8207\u7DB2\u7AD9\u7248\u672C</div>
                <div class="report-sub">\u5C55\u793A\u7AD9\u8207\u7BA1\u7406\u8005\u4E3B\u63A7\u53F0\u4F7F\u7528\u540C\u4E00\u4EFD <span class="mono">src/judgment/web/static</span> \u4F86\u6E90\u3002</div>
              </div>
              <div class="site-release-caption-actions">
                <span class="badge ${le.tone}">${r(le.label)}</span>
                <button class="btn btn-secondary btn-sm" type="button" id="site-release-check">
                  ${f("refresh",14)}<span>\u91CD\u65B0\u6AA2\u67E5</span>
                </button>
                ${R.site_url?`<a class="btn btn-ghost btn-sm" href="${r(R.site_url)}" target="_blank" rel="noopener noreferrer">${f("external",12)}<span>\u958B\u555F\u5C55\u793A\u7AD9</span></a>`:""}
              </div>
            </div>
          </caption>
          <thead>
            <tr>
              <th scope="col">\u90E8\u7F72\u9805\u76EE</th>
              <th scope="col">\u7248\u672C</th>
              <th scope="col">\u6642\u9593</th>
              <th scope="col">\u66F4\u65B0\u9078\u9805</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">\u5F8C\u7AEF</th>
              <td data-label="\u7248\u672C">
                <strong class="mono">${r(Ee)}</strong>
                <small>FastAPI \xB7 \u5F8C\u7AEF</small>
              </td>
              <td data-label="\u6642\u9593">
                <strong>${r(Je)}</strong>
                <small>\u555F\u52D5</small>
              </td>
              <td class="site-release-empty" data-label="\u66F4\u65B0\u9078\u9805"></td>
            </tr>
            <tr>
              <th scope="row">\u672C\u6A5F\u524D\u7AEF</th>
              <td data-label="\u7248\u672C">
                <strong class="mono">${r(ye)}</strong>
                <small>${r(Le)}</small>
              </td>
              <td data-label="\u6642\u9593">
                <strong>${r(Ne)}</strong>
                <small>\u672C\u6A5F\u5EFA\u7F6E</small>
              </td>
              <td class="site-release-empty" data-label="\u66F4\u65B0\u9078\u9805"></td>
            </tr>
            <tr>
              <th scope="row">Cloudflare \u524D\u7AEF</th>
              <td data-label="\u7248\u672C">
                <strong class="mono">${r(ie)}</strong>
                <small>${P.reachable?"Cloudflare Pages":"\u7121\u6CD5\u53D6\u5F97\u7248\u672C"}</small>
              </td>
              <td data-label="\u6642\u9593">
                <strong>${r(je)}</strong>
                <small>${r(Ge)}</small>
              </td>
              <td class="site-release-update-cell" data-label="\u66F4\u65B0\u9078\u9805">
                <div class="site-release-actions">
                  <button class="btn ${Q?"btn-primary":"btn-secondary"} btn-sm" type="button" id="site-release-deploy" ${Q?"":"disabled"} title="${r(J)}">
                    ${f("upload",14)}<span>${I?"\u767C\u5E03\u4E2D\u2026":"\u767C\u5E03\u66F4\u65B0"}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="site-release-footer">
          <p class="site-release-status">${r(le.detail)}</p>
          ${ee}
          <p class="site-release-hint">${r(J)}</p>
        </div>
      </div>
    </div>`,v.querySelector("#site-release-check")?.addEventListener("click",()=>w({force:!0})),v.querySelector("#site-release-deploy")?.addEventListener("click",async Y=>{let U=Y.currentTarget;if(window.confirm("\u78BA\u5B9A\u8981\u5C07\u76EE\u524D\u524D\u7AEF\u7248\u672C\u767C\u5E03\u5230 judgment.ragdemo.win \u55CE\uFF1F")){U.disabled=!0;try{h=await B.deploySiteVersion(),x(),L(),A("\u5DF2\u958B\u59CB\u767C\u5E03\u7DB2\u7AD9\u66F4\u65B0\u3002","ok",3600),window.dispatchEvent(new CustomEvent("judgment:site-version",{detail:h}))}catch(ge){A(ge.message||"\u7121\u6CD5\u958B\u59CB\u767C\u5E03\u7DB2\u7AD9\u66F4\u65B0\u3002","danger",6e3),U.disabled=!1}}})},L=()=>{b&&(window.clearInterval(b),b=0),(h?.remote?.checking||h?.status==="checking"||h?.deployment?.status==="running")&&(b=window.setInterval(()=>{w()},2e3))},w=async({force:R=!1}={})=>{if(!(p||m)){p=!0;try{h=R?await B.checkSiteVersion():await B.adminSiteVersion(),x(),L(),window.dispatchEvent(new CustomEvent("judgment:site-version",{detail:h}))}catch(D){m||(v.innerHTML=`<div class="report-card"><div class="report-head">
          <div class="report-title-group"><div class="report-kicker">PROJECT &amp; SITE RELEASE</div>
          <div class="report-title">\u7121\u6CD5\u8B80\u53D6\u7248\u672C\u8CC7\u8A0A</div>
          <div class="report-sub">${r(D.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}</div></div>
        </div></div>`)}finally{p=!1}}},C=R=>{t?.querySelectorAll("#demo-enabled, #demo-duration, #demo-feature-all, #demo-open, #demo-close, [data-demo-feature]").forEach(D=>{D.disabled=R})},F=()=>{if(!s)return;let R=!!s.effective?.enabled;a.textContent=R?"DEMO \xB7 \u5DF2\u958B\u555F":"DEMO \xB7 \u5DF2\u95DC\u9589",a.classList.toggle("badge-ok",R),a.classList.toggle("badge-danger",!R)},E=()=>{e.querySelectorAll("[data-demo-remaining]").forEach(R=>{R.textContent=Hn(s?.effective?.expires_at)})},Z=()=>{if(!s)return;let R=s.stored||{},D=s.effective||{},ae=s.usage||{},ne=R.features||{},P=!!D.enabled,me=!!s.hard_disabled;F(),t.innerHTML=`<div class="report-card">
      <div class="report-head demo-report-head">
        <div class="report-title-group">
          <div class="report-kicker">DEMO MODE</div>
          <div class="report-title">
            \u5C55\u793A\u6A21\u5F0F
            <span class="demo-status-pill ${P?"is-on":"is-off"}">${P?"ON":"OFF"}</span>
          </div>
          <div class="report-sub">
            \u5BE6\u969B\u751F\u6548\uFF1A<strong>${P?"\u958B\u555F":"\u95DC\u9589"}</strong>
            ${D.reason?` \xB7 \u539F\u56E0\uFF1A${r(D.reason)}`:""}
          </div>
        </div>
        <div class="demo-controls" id="demo-controls" role="group" aria-label="\u5C55\u793A\u6A21\u5F0F\u63A7\u5236">
          <label class="field" for="demo-duration">
            <span class="field-label">\u958B\u653E\u6642\u9593</span>
            <select class="select" id="demo-duration">
              ${on.map(qe=>`<option value="${qe.hours}" ${qe.hours===o?"selected":""}>${qe.label}</option>`).join("")}
            </select>
          </label>
          <div class="demo-controls-actions">
            <button class="btn btn-primary" type="button" id="demo-open">
              ${f("play",15)}<span>\u958B\u555F\u5C55\u793A</span>
            </button>
            <button class="btn btn-secondary" type="button" id="demo-close">
              ${f("x",15)}<span>\u7ACB\u5373\u95DC\u9589\u5C55\u793A</span>
            </button>
          </div>
        </div>
      </div>
      <div class="report-section">
        ${me?`<div class="notice notice-danger" role="alert">
                <span class="notice-icon" aria-hidden="true">${f("alert",12)}</span>
                <div class="notice-body"><strong>\u74B0\u5883\u8B8A\u6578\u5F37\u5236\u95DC\u9589</strong>
                <p>JUDGMENT_DEMO_HARD_DISABLE=1\uFF0CDB \u958B\u95DC\u76EE\u524D\u7121\u6548\u3002</p></div>
              </div>`:""}
        <div class="demo-admin-stats">
          <div><span>\u5269\u9918\u6642\u9593</span><strong data-demo-remaining>${r(Hn(D.expires_at))}</strong></div>
          <div><span>\u4ECA\u65E5\u63D0\u554F</span><strong>${c(ae.requests||0)}</strong></div>
          <div><span>\u4ECA\u65E5 tokens</span><strong>${c(ae.tokens||0)}</strong></div>
          <div><span>\u8A2D\u5B9A\u7248\u672C</span><strong>${c(R.version||0)}</strong></div>
        </div>

        <div class="demo-master-row">
          <div>
            <strong>\u7E3D\u958B\u95DC\uFF08\u7ACB\u5373\u751F\u6548\uFF09</strong>
            <small>\u95DC\u9589\u6642\u4FDD\u7559\u9996\u9801\u8207\u7BA1\u7406\u8005 Login\uFF1BRAG \u8207\u5176\u4ED6\u529F\u80FD API \u62D2\u7D55\u8A2A\u5BA2\u3002\u529F\u80FD\u65D7\u6A19\u4ECD\u53EF\u5148\u8A2D\u5B9A\uFF0C\u958B\u555F\u6642\u6CBF\u7528\u3002</small>
          </div>
          <span class="demo-switch demo-switch-lg">
            <input type="checkbox" id="demo-enabled" aria-label="\u5C55\u793A\u6A21\u5F0F\u7E3D\u958B\u95DC" ${R.enabled?"checked":""} />
            <span aria-hidden="true"></span>
          </span>
        </div>

        <div class="report-section-head">
          <span class="report-section-title">\u529F\u80FD\u65D7\u6A19</span>
          <button class="btn btn-ghost btn-sm" type="button" id="demo-feature-all">\u5168\u90E8\u52FE\u9078</button>
        </div>
        <div class="demo-feature-list">
          ${Wo.map(qe=>Vu(qe,!!ne[qe])).join("")}
        </div>

        <p class="demo-open-hint">
          \u9078\u9805\u8B8A\u66F4\u6703\u81EA\u52D5\u5132\u5B58\uFF1B\u5C55\u793A\u958B\u555F\u6642\u6703\u4F9D\u300C\u958B\u653E\u6642\u9593\u300D\u91CD\u65B0\u8A08\u7B97\u5230\u671F\u6642\u9593\u3002
          \u300C\u958B\u555F\u5C55\u793A\u300D\u6703\u4EE5\u76EE\u524D\u52FE\u9078\u7684\u529F\u80FD\u8207\u671F\u9650\u5C0D\u8A2A\u5BA2\u958B\u653E\uFF1B\u7E3D\u958B\u95DC\u958B\u555F\u4E0D\u4EE3\u8868\u5168\u90E8\u529F\u80FD\u958B\u555F\uFF0CRAG \u63D0\u554F\u5FC5\u9808\u53E6\u5916\u52FE\u9078 RAG\u3002
        </p>
        ${P&&!ne.rag?`<div class="notice notice-warn" role="status">
                <span class="notice-icon" aria-hidden="true">${f("alert",12)}</span>
                <div class="notice-body">
                  <strong>\u5C55\u793A\u5DF2\u958B\u555F\uFF0C\u4F46 RAG \u672A\u52FE\u9078</strong>
                  <p>\u8A2A\u5BA2\u9996\u9801\u7684\u63D0\u554F\u6846\u6703\u4FDD\u6301\u9396\u5B9A\u3002\u52FE\u9078 RAG \u5F8C\u8A2D\u5B9A\u6703\u81EA\u52D5\u5132\u5B58\uFF1B\u5C55\u793A\u958B\u555F\u6642\uFF0C\u4E0B\u4E00\u500B\u8ACB\u6C42\u5373\u751F\u6548\u3002</p>
                </div>
              </div>`:""}

        <div class="demo-admin-section">
          <div class="report-section-head"><span class="report-section-title">\u6700\u8FD1\u5207\u63DB\u7D00\u9304</span></div>
          ${Wu(s.audit)}
        </div>

        <div class="demo-admin-section">
          <div class="report-section-head"><span class="report-section-title">\u5B89\u5168\u7A3D\u6838\uFF08\u6700\u8FD1 20 \u7B46\uFF09</span></div>
          ${_l(n.events)}
        </div>
      </div>
    </div>`;let le=[...t.querySelectorAll("[data-demo-feature]")];le.forEach(qe=>{qe.addEventListener("change",k)}),t.querySelector("#demo-enabled")?.addEventListener("change",k),t.querySelector("#demo-feature-all")?.addEventListener("click",()=>{le.forEach(qe=>{qe.checked=!0}),k()}),t.querySelector("#demo-duration")?.addEventListener("change",qe=>{o=Number(qe.currentTarget.value||2),k()}),t.querySelector("#demo-open")?.addEventListener("click",()=>{N({enabled:!0,label:"\u5C55\u793A\u6A21\u5F0F\u5DF2\u958B\u555F\u3002"})}),t.querySelector("#demo-close")?.addEventListener("click",async()=>{W(),a.textContent="DEMO \xB7 \u95DC\u9589\u4E2D\u2026",a.classList.remove("badge-ok","badge-danger"),C(!0);try{s=await B.closeDemo(),A("\u5C55\u793A\u6A21\u5F0F\u5DF2\u95DC\u9589\u3002","ok",3200),Z()}catch(qe){A(qe.message||"\u7121\u6CD5\u95DC\u9589\u5C55\u793A\u6A21\u5F0F\u3002","danger",6e3),C(!1),F()}}),i&&window.clearInterval(i),i=window.setInterval(E,1e3)},se=()=>Object.fromEntries([...t.querySelectorAll("[data-demo-feature]")].map(R=>[R.dataset.demoFeature,R.checked])),W=()=>{d&&(window.clearTimeout(d),d=0)},N=async({enabled:R,label:D=""}={})=>{if(u)return;W(),u=!0,C(!0),a.textContent="DEMO \xB7 \u5132\u5B58\u4E2D\u2026",a.classList.remove("badge-ok","badge-danger");let ae=Number(t.querySelector("#demo-duration")?.value||2),ne=se();if(R&&!Object.values(ne).some(Boolean)){A("\u8ACB\u81F3\u5C11\u958B\u555F\u4E00\u500B\u529F\u80FD\uFF0C\u624D\u80FD\u958B\u555F\u5C55\u793A\u3002","warn",5200),u=!1,Z();return}try{s=await B.updateDemo({enabled:R,duration_hours:R?ae:null,features:ne,version:s?.stored?.version}),Z(),D&&A(D,"ok",3200)}catch(P){P.status===409?(A("\u8A2D\u5B9A\u5DF2\u88AB\u5176\u4ED6\u7BA1\u7406\u8005\u66F4\u65B0\uFF0C\u5DF2\u91CD\u65B0\u8F09\u5165\u6700\u65B0\u72C0\u614B\u3002","warn",6e3),l=!1,await H()):(A(D?P.message||"\u7121\u6CD5\u66F4\u65B0\u5C55\u793A\u8A2D\u5B9A\u3002":`\u81EA\u52D5\u5132\u5B58\u5931\u6557\uFF1A${P.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}`,"danger",6e3),C(!1),F())}finally{u=!1}},k=()=>{u||(W(),d=window.setTimeout(()=>{d=0;let R=t.querySelector("#demo-enabled");N({enabled:!!R?.checked})},350))},T=R=>{let D=Date.parse(R||"");if(!Number.isFinite(D))return on[0].hours;let ae=Math.max(0,(D-Date.now())/36e5);return on.find(ne=>ne.hours>=ae)?.hours??on[on.length-1].hours},H=async()=>{try{let[R,D]=await Promise.all([B.adminDemo(),B.adminSecurityAudit(20).catch(()=>({events:[]}))]);s=R,n=D||{events:[]},l||(o=T(s.effective?.expires_at),l=!0),Z()}catch(R){t.innerHTML=`<div class="report-card"><div class="report-head">
        <div class="report-title-group"><div class="report-kicker">ADMIN SETTINGS</div>
        <div class="report-title">\u7121\u6CD5\u8B80\u53D6\u5C55\u793A\u8A2D\u5B9A</div>
        <div class="report-sub">${r(R.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}</div></div>
      </div></div>`}};return w(),await H(),()=>{m=!0,b&&window.clearInterval(b),b=0,i&&window.clearInterval(i),i=0,W()}}var Ti={};Ra(Ti,{render:()=>cp});function Yu(e){let t=e&&typeof e=="object"?e:{},a=t.judgment_total,s=t.financial_total,n=Number(a),i=Number(s),o=a!=null&&Number.isFinite(n)&&n>=0,l=s!=null&&Number.isFinite(i)&&i>=0;return{total:o?n:null,financial:l?i:null,ratio:o&&l&&n>0?i/n*100:null}}function Ea(e,{loading:t=!1}={}){let a=Yu(e),s=t?"\u8B80\u53D6\u4E2D\u2026":c(a.total),n=t?"\u8B80\u53D6\u4E2D\u2026":c(a.financial),i=t?"\u8B80\u53D6\u4E2D\u2026":a.ratio===null?"\u2014":`${a.ratio.toFixed(1)}%`;return`<div class="processing-summary-card">
    <span class="processing-summary-label">\u5224\u6C7A\u7E3D\u4EF6\u6578</span>
    <span class="processing-summary-value mono" data-judgment-stat="total">${s}</span>
    <span class="processing-summary-hint">\u5168\u90E8\u5DF2\u5099\u4EFD\u5224\u6C7A</span>
  </div>
  <div class="processing-summary-card">
    <span class="processing-summary-label">\u91D1\u878D\u76F8\u95DC\u7E3D\u4EF6\u6578</span>
    <span class="processing-summary-value mono" data-judgment-stat="financial">${n}</span>
    <span class="processing-summary-hint">PostgreSQL current \u5224\u6C7A</span>
  </div>
  <div class="processing-summary-card is-ratio">
    <span class="processing-summary-label">JUDGMENT COVERAGE \xB7 \u91D1\u878D\u6848\u4EF6\u4F54\u6BD4</span>
    <span class="processing-summary-value mono" data-judgment-stat="ratio">${i}</span>
    <span class="processing-summary-hint">\u91D1\u878D\u76F8\u95DC\u5224\u6C7A\u5360\u5168\u90E8\u5DF2\u5099\u4EFD\u5224\u6C7A\u7684\u6BD4\u4F8B\u3002</span>
  </div>`}var _i=11,Xu=15e3,kl="judgment.home.summary.v1",er=new Set,Zu=[{route:"rag",icon:"message",kicker:"RAG",title:"RAG \u63D0\u554F",summary:"\u7528\u81EA\u7136\u8A9E\u8A00\u627E\u5230\u76F8\u4F3C\u5224\u6C7A\u8207\u73FE\u884C\u6CD5\u898F\uFF0C\u56DE\u7B54\u9644\u4E0A\u53EF\u56DE\u6EAF\u7684\u5F15\u7528\u3002",metric:"Citations first",tone:"feature",wide:!0,metricKey:"rag"},{route:"data",icon:"database",kicker:"EXPLORE",title:"\u8CC7\u6599\u5EAB\u67E5\u8A62",summary:"\u8DE8 PostgreSQL\u3001Parquet\u3001Qdrant \u8207 IndexedDB \u6AA2\u8996\u539F\u59CB\u8CC7\u6599\u3002",metric:"4 \u7A2E\u8CC7\u6599\u4F86\u6E90",tone:"blue",metricKey:"data"},{route:"quality",icon:"shield",kicker:"QUALITY",title:"\u8CC7\u6599\u54C1\u8CEA",summary:"\u7528 DuckDB \u6AA2\u67E5\u539F\u59CB\u5224\u6C7A\u7684\u91CD\u8907\u3001\u7F3A\u6F0F\u8207\u5F15\u7528\u4E00\u81F4\u6027\u3002",metric:"DuckDB native",tone:"green",metricKey:"quality"},{route:"performance",icon:"activity",kicker:"OBSERVE",title:"\u6548\u80FD\u5831\u8868",summary:"\u5F9E\u55AE\u6B21 RAG \u5230\u7D22\u5F15\u5EFA\u7F6E\uFF0C\u8FFD\u8E64\u6BCF\u500B\u968E\u6BB5\u7684\u8017\u6642\u8207\u74F6\u9838\u3002",metric:"Flow \xB7 Waterfall",tone:"amber",metricKey:"performance"},{route:"processing",icon:"sliders",kicker:"PIPELINE",title:"\u8CC7\u6599\u8655\u7406",summary:"\u4E0B\u8F09\u3001\u532F\u5165\u3001\u5099\u4EFD\u8207\u7D22\u5F15\uFF0C\u96C6\u4E2D\u7BA1\u7406\u8CC7\u6599\u751F\u547D\u9031\u671F\u3002",metric:"End-to-end",tone:"violet",metricKey:"processing"},{route:"status",icon:"server",kicker:"STATUS",title:"\u7CFB\u7D71\u72C0\u614B",summary:"\u6AA2\u8996\u670D\u52D9\u5065\u5EB7\u3001\u8F09\u5165 Pipeline\u3001\u67B6\u69CB\u3001\u8CC7\u6599\u7248\u672C\u8207 API \u76EE\u9304\u3002",metric:"10 \u670D\u52D9\u5143\u4EF6",tone:"slate",metricKey:"status"},{route:"tests",icon:"check",kicker:"VERIFY",title:"\u7CFB\u7D71\u6E2C\u8A66",summary:"\u8A2D\u5B9A API Base\uFF0C\u6E2C\u8A66 LLM \u6A21\u578B\u8207 Reranker \u670D\u52D9\u3002",metric:"LLM \xB7 Reranker",tone:"rose",metricKey:"tests"}];function Ns(e,t=1){let a=Number(e);return Number.isFinite(a)?`${a.toFixed(t)}%`:"\u2014"}function Si(e){let t=e?.year_min,a=e?.year_max;return!t&&!a?"\u2014":t&&a&&t!==a?`${t}\u2013${a}`:String(t||a)}function xl(e){let t=Number(e?.year_span);return Number.isFinite(t)&&t>0?`${t} \u5E74`:"\u2014"}function ep(e){let t=e.route==="rag"&&!Ka("rag"),a=Wa();return`<a class="home-tile tone-${r(e.tone)}${e.wide?" is-wide":""}${t?" is-locked":""}" href="#/${e.route}"${t?' aria-disabled="true"':""}>
    <span class="home-tile-watermark" aria-hidden="true">${f(e.icon,148)}</span>
    <span class="home-tile-head">
      <span class="home-tile-icon">${f(e.icon,22)}</span>
      <span class="home-tile-kicker">${r(e.kicker)}</span>
    </span>
    <span class="home-tile-copy">
      <strong>${r(e.title)}</strong>
      <span>${r(e.summary)}</span>
    </span>
    <span class="home-tile-foot">
      <span class="home-tile-metric" data-home-tile-metric="${r(e.metricKey)}">${r(e.metric)}</span>
      <span class="home-tile-cta">${t?`${f("shield",13)} ${a?"RAG \u672A\u958B\u555F":"\u5C55\u793A\u672A\u958B\u653E"}`:`\u63A2\u7D22 ${f("arrowRight",13)}`}</span>
    </span>
  </a>`}function xi(e,{loading:t=!1}={}){let a=e?.laws||{},s=n=>t?"\u8B80\u53D6\u4E2D\u2026":c(n);return`<div class="processing-summary-card">
    <span class="processing-summary-label">\u6CD5\u898F</span>
    <span class="processing-summary-value mono" data-home-law-stat="law">${s(a.law_count)}</span>
    <span class="processing-summary-hint">\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB current \u7248\u672C</span>
  </div>
  <div class="processing-summary-card">
    <span class="processing-summary-label">\u547D\u4EE4</span>
    <span class="processing-summary-value mono" data-home-law-stat="order">${s(a.order_count)}</span>
    <span class="processing-summary-hint">\u73FE\u884C\u547D\u4EE4\u8207\u7D30\u5247</span>
  </div>
  <div class="processing-summary-card is-ratio">
    <span class="processing-summary-label">\u6CD5\u898F\uFF0F\u547D\u4EE4\u689D\u6587</span>
    <span class="processing-summary-value mono" data-home-law-stat="articles">${s(a.article_count)}</span>
    <span class="processing-summary-hint">${t?"\u689D\u6587\u7D22\u5F15\u4F86\u6E90":`\u6CD5\u898F ${c(a.law_article_count)} \xB7 \u547D\u4EE4 ${c(a.order_article_count)}`}</span>
  </div>`}function tp(e,{loading:t=!1}={}){if(t)return`<div class="home-live-rows is-loading">
      <span class="skeleton skeleton-line"></span>
      <span class="skeleton skeleton-line"></span>
      <span class="skeleton skeleton-line"></span>
      <span class="skeleton skeleton-line"></span>
    </div>`;let a=e?.laws||{},s=e?.judgments||{},n=e?.rag?.judgment_index||{};return`<div class="home-live-rows">
    <div class="home-live-row">
      <span class="home-live-label">\u6CD5\u898F\uFF0F\u547D\u4EE4</span>
      <span class="home-live-value mono">${c(a.law_count)} <i>/</i> ${c(a.order_count)}</span>
    </div>
    <div class="home-live-row">
      <span class="home-live-label">\u91D1\u878D\u5224\u6C7A</span>
      <span class="home-live-value mono" data-home-live="judgments">${c(s.financial_total)}</span>
    </div>
    <div class="home-live-row">
      <span class="home-live-label">\u88C1\u5224\u5E74\u4EFD</span>
      <span class="home-live-value mono">${r(Si(s))} <i>\xB7</i> ${r(xl(s))}</span>
    </div>
    <div class="home-live-row">
      <span class="home-live-label">\u5224\u6C7A\u5411\u91CF\u7D22\u5F15</span>
      <span class="home-live-value mono">${c(n.indexed)} <i>\xB7</i> ${r(Ns(n.coverage_pct))}</span>
    </div>
  </div>`}function ar(e,{loading:t=!1,error:a="",generatedAt:s=""}={}){return a?`<div class="home-live-error" role="status">
      <span class="home-live-error-icon">${f("alert",18)}</span>
      <div>
        <strong>\u5373\u6642\u6458\u8981\u66AB\u6642\u7121\u6CD5\u53D6\u5F97</strong>
        <p>${r(a)}</p>
        <button class="btn btn-secondary btn-sm" type="button" id="home-retry">
          ${f("refresh",13)}<span>\u91CD\u65B0\u8F09\u5165</span>
        </button>
      </div>
    </div>`:`${tp(e,{loading:t})}
    <div class="home-live-foot">
      <span class="home-live-source">${f("link",12)}\u53F8\u6CD5\u9662 OpenData \xB7 \u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB</span>
      <span class="home-live-time">${t||!s?"\u540C\u6B65\u4E2D\u2026":`\u66F4\u65B0 ${we(s)}`}</span>
    </div>`}function Ai(e,{loading:t=!1}={}){if(t)return`<span class="home-fact is-loading"><span class="skeleton skeleton-line"></span></span>
      <span class="home-fact is-loading"><span class="skeleton skeleton-line"></span></span>
      <span class="home-fact is-loading"><span class="skeleton skeleton-line"></span></span>`;let a=e?.judgments||{},s=e?.raw||{},n=e?.rag?.judgment_index||{};return`<span class="home-fact">
      <span class="home-fact-label">\u539F\u59CB\u5224\u6C7A\u5099\u4EFD</span>
      <strong>${c(s.raw_total)}</strong>
      <small>${c(s.archive_count)} \u500B archive \xB7 \u53F8\u6CD5\u9662 OpenData</small>
    </span>
    <span class="home-fact">
      <span class="home-fact-label">\u91D1\u878D\u5224\u6C7A\u5E74\u4EFD</span>
      <strong>${r(Si(a))}</strong>
      <small>${r(xl(a))} \xB7 ${c(a.financial_total)} \u7B46 current</small>
    </span>
    <span class="home-fact">
      <span class="home-fact-label">\u5411\u91CF\u7D22\u5F15\u8986\u84CB</span>
      <strong>${r(Ns(n.coverage_pct))}</strong>
      <small>${c(n.indexed)} / ${c(n.total)} \u7B46 \xB7 ${r(n.model||"\u2014")}</small>
    </span>`}function tr(e,t){let a=t?.laws||{},s=t?.judgments||{},n=t?.raw||{},i=t?.sources||{};if(e==="opendata"){let l=i.opendata||{};return`<article class="home-source-card">
      <div class="home-source-head">
        <span class="home-source-icon">${f("cloud",20)}</span>
        <div>
          <strong>${r(l.label||"\u53F8\u6CD5\u9662\u8CC7\u6599\u958B\u653E\u5E73\u81FA")}</strong>
          <small>\u88C1\u5224\u66F8\u539F\u59CB\u8CC7\u6599</small>
        </div>
        <a class="home-source-link" href="${r(Yt(l.url,"https://opendata.judicial.gov.tw/"))}" target="_blank" rel="noopener noreferrer">${f("external",12)}\u4F86\u6E90</a>
      </div>
      <p class="home-source-copy">\u5224\u6C7A\u5168\u6587\u3001\u6848\u865F\u3001\u6CD5\u9662\u3001\u88C1\u5224\u65E5\u671F\u8207 PDF \u9023\u7D50\u7686\u4FDD\u7559\u539F\u59CB\u6B04\u4F4D\uFF1B\u532F\u5165\u524D\u5148\u5BEB\u5165\u4E0D\u53EF\u8B8A\u7684 raw Parquet \u5099\u4EFD\u3002</p>
      <dl class="home-source-facts">
        <div><dt>\u539F\u59CB\u5224\u6C7A</dt><dd>${c(n.raw_total)}</dd></div>
        <div><dt>Archive</dt><dd>${c(n.archive_count)}</dd></div>
        <div><dt>\u88C1\u5224\u5E74\u4EFD</dt><dd>${r(Si(s))}</dd></div>
        <div><dt>\u5206\u985E\u4EE3\u78BC</dt><dd>${r(l.category||"051")}</dd></div>
      </dl>
      <div class="home-source-flow"><span>RAR</span>${f("arrowRight",11)}<span>raw Parquet</span>${f("arrowRight",11)}<span>PostgreSQL</span></div>
    </article>`}let o=i.laws||{};return`<article class="home-source-card">
    <div class="home-source-head">
      <span class="home-source-icon">${f("layers",20)}</span>
      <div>
        <strong>${r(o.label||"\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB")}</strong>
        <small>\u6CD5\u898F\u3001\u547D\u4EE4\u8207\u689D\u6587\u7248\u672C</small>
      </div>
      <a class="home-source-link" href="${r(Yt(o.url,"https://law.moj.gov.tw/"))}" target="_blank" rel="noopener noreferrer">${f("external",12)}\u4F86\u6E90</a>
    </div>
    <p class="home-source-copy">\u4EE5\u5B98\u65B9 JSON \u7AEF\u9EDE\u4E0B\u8F09\u73FE\u884C\u6CD5\u898F\u8207\u547D\u4EE4\uFF0C\u4FDD\u7559\u7248\u672C\u3001\u689D\u6587\u8207\u8B8A\u66F4\u4E8B\u4EF6\uFF1B\u5224\u6C7A\u5F15\u7528\u53EF\u56DE\u5230\u5C0D\u61C9\u689D\u865F\u3002</p>
    <dl class="home-source-facts">
      <div><dt>\u6CD5\u898F</dt><dd>${c(a.law_count)}</dd></div>
      <div><dt>\u547D\u4EE4</dt><dd>${c(a.order_count)}</dd></div>
      <div><dt>\u689D\u6587</dt><dd>${c(a.article_count)}</dd></div>
      <div><dt>\u8CC7\u6599\u7248\u672C</dt><dd>${c(a.version_count)}</dd></div>
    </dl>
    <div class="home-source-flow"><span>ZIP</span>${f("arrowRight",11)}<span>Parquet</span>${f("arrowRight",11)}<span>PostgreSQL</span>${f("arrowRight",11)}<span>Qdrant</span></div>
  </article>`}function qi(e,{loading:t=!1,error:a=""}={}){if(t)return'<div class="home-laws-loading skeleton skeleton-card"></div>';if(a)return`<div class="home-laws-error" role="status">${f("alert",16)}<span>${r(a)}</span></div>`;let s=e?.financial_laws||{},n=Array.isArray(s.laws)?s.laws:[],i=Number(s.count)||n.length,o=Math.ceil(i/_i)||0,l=String(s.source_sha256||""),d=l?`${l.slice(0,12)}\u2026`:"\u2014",u=s.modified_at?ya(s.modified_at):"\u2014";return`<details class="home-laws" id="home-laws">
    <summary class="home-laws-summary">
      <span class="home-laws-count">${c(i)}</span>
      <span class="home-laws-title">
        <strong>\u91D1\u878D\u6CD5\u898F\u6E05\u55AE</strong>
        <small>${r(s.source_path||"documents/\u91D1\u878D\u6CD5\u898F.md")} \xB7 ${_i} \u6B04 \xD7 ${o} \u5217</small>
      </span>
      <span class="home-laws-toggle">
        <span>\u5C55\u958B\u6E05\u55AE</span>${f("chevronDown",14)}
      </span>
    </summary>
    <div class="home-laws-body">
      <div class="home-laws-toolbar">
        <span>\u4F86\u6E90 ${r(s.source_path||"documents/\u91D1\u878D\u6CD5\u898F.md")} \xB7 SHA-256 <span class="mono">${r(d)}</span> \xB7 \u4FEE\u6539 ${r(u)}</span>
        <button class="btn btn-secondary btn-sm" type="button" id="home-laws-download">
          ${f("download",13)}<span>\u4E0B\u8F09\u6E05\u55AE</span>
        </button>
      </div>
      ${n.length?`<div class="home-laws-grid" style="--home-law-columns:${_i}" role="list">
              ${n.map((v,h)=>`<span class="home-law" role="listitem" title="${r(v)}">
                    <span class="home-law-index">${String(h+1).padStart(2,"0")}</span>
                    <span class="home-law-name">${r(v)}</span>
                  </span>`).join("")}
            </div>`:'<p class="home-laws-empty">\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u6CD5\u898F\u540D\u7A31\u3002</p>'}
    </div>
  </details>`}function Li(e,{loading:t=!1,error:a=""}={}){if(t)return`<div class="home-rag-card is-loading"><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line"></span></div>
      <div class="home-rag-card is-loading"><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line"></span></div>
      <div class="home-rag-card is-loading"><span class="skeleton skeleton-line"></span><span class="skeleton skeleton-line"></span></div>`;if(a)return`<div class="home-rag-error">${f("alert",16)}<span>${r(a)}</span></div>`;let s=e?.rag||{},n=s.judgment_index||{},i=s.legal_index||{},o=s.models||{},l=Number(n.coverage_pct),d=Number.isFinite(l)?Math.max(0,Math.min(100,l)):0;return`<article class="home-rag-card">
      <span class="home-rag-kicker">JUDGMENT RETRIEVAL</span>
      <strong class="home-rag-value mono">${c(n.indexed)}<small> / ${c(n.total)}</small></strong>
      <span class="home-rag-label">\u5DF2\u7D22\u5F15 / \u91D1\u878D\u5224\u6C7A</span>
      <span class="home-rag-progress" role="img" aria-label="\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u8986\u84CB ${r(Ns(n.coverage_pct))}"><span style="width:${d.toFixed(1)}%"></span></span>
      <span class="home-rag-meta">${r(Ns(n.coverage_pct))} \xB7 ${r(n.model||"\u2014")} \xB7 ${r(n.alias||"\u2014")} \u2192 ${r(n.collection||"\u2014")}</span>
      <a class="home-rag-link" href="#/rag">\u958B\u59CB\u63D0\u554F ${f("arrowRight",12)}</a>
    </article>
    <article class="home-rag-card">
      <span class="home-rag-kicker">LEGAL GROUNDING</span>
      <strong class="home-rag-value mono">${c(i.points_count)}<small> \u689D\u6587</small></strong>
      <span class="home-rag-label">\u6CD5\u898F\uFF0F\u547D\u4EE4\u5411\u91CF\u7D22\u5F15</span>
      <span class="home-rag-progress" role="img" aria-label="\u6CD5\u898F\u547D\u4EE4\u7D22\u5F15 ${c(i.points_count)} \u689D\u6587"><span style="width:${Number(i.points_count)>0?"100":"0"}%"></span></span>
      <span class="home-rag-meta">${c(i.current_article_count??i.article_count)} \u73FE\u884C\u689D\u6587 \xB7 ${r(i.model||"\u2014")} \xB7 ${r(i.collection||"\u2014")}${i.version_id?` \xB7 v${i.version_id}`:""}</span>
      <a class="home-rag-link" href="#/data">\u67E5\u770B\u8CC7\u6599 ${f("arrowRight",12)}</a>
    </article>
    <article class="home-rag-card">
      <span class="home-rag-kicker">LLM \xB7 RERANK</span>
      <strong class="home-rag-value mono">${r(o.llm||"\u2014")}</strong>
      <span class="home-rag-label">\u56DE\u7B54\u6A21\u578B</span>
      <span class="home-rag-chips">
        <span class="home-chip">Embedding ${r(o.embedding||"\u2014")}</span>
        <span class="home-chip ${o.rerank_enabled?"is-on":""}">Rerank ${o.rerank_enabled?"\u555F\u7528":"\u505C\u7528"}</span>
      </span>
      <span class="home-rag-meta">${r(o.rerank||"\u2014")} \xB7 \u56DE\u7B54\u5FC5\u9808\u9644\u5F15\u7528\u7DE8\u865F\uFF0C\u7F3A\u5C11\u6709\u6548\u5F15\u7528\u6642\u964D\u7D1A\u70BA\u6AA2\u7D22\u7D50\u679C\u3002</span>
      <a class="home-rag-link" href="#/performance">\u67E5\u770B RAG Pipeline ${f("arrowRight",12)}</a>
    </article>`}function ap(){return`<ol class="home-rag-flow" aria-label="RAG \u57F7\u884C\u6D41\u7A0B">
    ${[["01","\u554F\u984C","1\u2013500 \u5B57","message"],["02","Embedding","bge-m3","brain"],["03","\u6AA2\u7D22","\u5224\u6C7A + \u6CD5\u898F\uFF0F\u547D\u4EE4","database"],["04","Rerank","cross-encoder","sliders"],["05","LLM","\u4F9D\u6AA2\u7D22\u5167\u5BB9\u56DE\u7B54","sparkles"],["06","\u5F15\u7528","[n] \u2192 \u539F\u59CB\u4F86\u6E90","link"]].map(([t,a,s,n])=>`<li class="home-rag-step">
          <span class="home-rag-step-icon">${f(n,17)}</span>
          <span class="home-rag-step-copy">
            <small>${t}</small>
            <strong>${r(a)}</strong>
            <span>${r(s)}</span>
          </span>
        </li>`).join("")}
  </ol>`}function sp(){return`<div class="home-trace">
    <div class="home-trace-row">
      <span class="home-trace-label">\u5224\u6C7A\u5F15\u7528</span>
      <span class="home-trace-path">
        <span class="home-trace-node">\u56DE\u7B54 [n]</span>${f("arrowRight",11)}
        <span class="home-trace-node">\u6848\u865F \xB7 \u6CD5\u9662 \xB7 \u65E5\u671F</span>${f("arrowRight",11)}
        <span class="home-trace-node">PDF / \u539F\u59CB Parquet \u5168\u6587</span>${f("arrowRight",11)}
        <a class="home-trace-node is-link" href="#/data">PostgreSQL</a>
      </span>
    </div>
    <div class="home-trace-row">
      <span class="home-trace-label">\u6CD5\u898F\u5F15\u7528</span>
      <span class="home-trace-path">
        <span class="home-trace-node">\u56DE\u7B54 [n]</span>${f("arrowRight",11)}
        <span class="home-trace-node">\u6CD5\u898F\uFF0F\u547D\u4EE4 \xB7 \u689D\u865F</span>${f("arrowRight",11)}
        <a class="home-trace-node is-link" href="#/data">\u689D\u6587\u7248\u672C\u8207\u4F86\u6E90</a>${f("arrowRight",11)}
        <a class="home-trace-node is-link" href="https://law.moj.gov.tw/" target="_blank" rel="noopener noreferrer">\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB ${f("external",10)}</a>
      </span>
    </div>
    <p class="home-trace-note">RAG \u53EA\u6839\u64DA\u5BE6\u969B\u6AA2\u7D22\u5230\u7684\u6CD5\u898F\uFF0F\u547D\u4EE4\u8207\u5224\u6C7A\u7247\u6BB5\u751F\u6210\u56DE\u7B54\uFF1B\u6C92\u6709\u6709\u6548\u4F86\u6E90\u6642\u986F\u793A\u6AA2\u7D22\u7D50\u679C\uFF0C\u4E0D\u4EE5\u63A8\u6E2C\u88DC\u9F4A\u3002</p>
  </div>`}function ki(e){return e==="failed"?"\u5931\u6557":e==="skipped"?"\u7565\u904E":e==="running"?"\u57F7\u884C\u4E2D":e==="pending"?"\u7B49\u5F85":"\u5B8C\u6210"}function np(e,t,a,s,n,i){let o=String(e.status||"success"),l=o==="skipped"||o==="pending",d=Math.max(0,Number(e.duration_ms)||0),u=l?"\u2014":Se(d),v=o==="failed"?"var(--danger)":e.color||"#64748b",h=[`is-${o}`,o==="failed"?"is-error":"",l?"is-missing":"",i&&e.key===i?"is-slowest":""].filter(Boolean).join(" "),b=String(e.key||`stage-${t}`),p=[["\u72C0\u614B",ki(o),!0],["\u958B\u59CB",e.started_at?we(e.started_at):"\u2014",!0],["\u7D50\u675F",e.finished_at?we(e.finished_at):"\u2014",!0],["\u8017\u6642",u,!0],["\u5360\u6574\u9AD4",Ns(n),!0],["\u8AAA\u660E",e.message||e.caption||"",!1]].map(([y,_,x])=>x||_?`<span class="rag-wf-detail"><span>${r(y)}</span><strong>${r(String(_||"\u2014"))}</strong></span>`:"").join(""),m=l?"":`<span class="rag-wf-bar is-sequential" style="left:${a.toFixed(3)}%;width:${s.toFixed(4)}%;top:0;height:12px;--bar-color:${r(v)}" aria-hidden="true"></span>`;return`<details class="rag-wf-stage home-wf-stage ${h}${er.has(b)?" is-open":""}" data-home-wf-stage="${r(b)}"${er.has(b)?" open":""} style="--stage-color:${r(e.color||"#64748b")}">
    <summary class="rag-wf-stage-summary">
      <span class="rag-wf-stage-head">
        <span class="rag-wf-stage-label">
          <i aria-hidden="true"></i>
          <span><strong><span class="home-wf-step">${String(t+1).padStart(2,"0")}</span> ${r(e.label||e.key||"\u968E\u6BB5")}${i&&e.key===i?' <span class="home-wf-slow">\u6700\u6162</span>':""}</strong>${e.caption?`<small>${r(e.caption)}</small>`:""}</span>
        </span>
        <span class="rag-wf-stage-meta">${r(u)} \xB7 ${r(ki(o))} <span class="rag-wf-chevron">${f("chevronRight",12)}</span></span>
      </span>
      <span class="rag-wf-track" style="height:12px" role="img" aria-label="${r(`${e.label||e.key}\uFF1A${ki(o)}\uFF0C\u8017\u6642 ${u}\uFF0C\u5360\u6574\u9AD4 ${Ns(n)}`)}">${m}</span>
    </summary>
    <div class="rag-wf-details">${p}</div>
  </details>`}function Mi(e,{loading:t=!1,error:a="",clientMs:s=null}={}){if(t)return`<div class="report-card home-wf-loading" aria-live="polite">
      <div class="side-card-head index-runtime-head">
        <span class="side-card-title">${f("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
        <span class="home-wf-loading-label">\u91CF\u6E2C\u4E2D\u2026</span>
      </div>
      <div class="home-wf-loading-body">
        <span class="skeleton skeleton-line"></span>
        <span class="skeleton skeleton-line"></span>
        <span class="skeleton skeleton-line"></span>
      </div>
    </div>`;if(a)return`<div class="report-card home-wf-error" role="status">
      <div class="side-card-head index-runtime-head">
        <span class="side-card-title">${f("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
      </div>
      <div class="home-wf-error-body">${f("alert",16)}<span>${r(a)}</span></div>
    </div>`;let n=e?.pipeline,i=Array.isArray(n?.stages)?n.stages:[];if(!n||!i.length)return`<div class="report-card home-wf-error">
      <div class="side-card-head index-runtime-head">
        <span class="side-card-title">${f("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
      </div>
      <div class="home-wf-error-body">\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u968E\u6BB5\u8A08\u6642\u3002</div>
    </div>`;let o=Math.max(0,Number(n.total_ms)||i.reduce((L,w)=>L+(Number(w.duration_ms)||0),0)),l=Math.max(0,Number(s)||0),d=Math.max(0,l-o),u=Math.max(o,i.reduce((L,w)=>L+(Number(w.duration_ms)||0),0),1),v=i.reduce((L,w)=>(Number(w.duration_ms)||0)>(Number(L?.duration_ms)||0)?w:L,i[0]),h=1.25,b=i.map(L=>String(L.status||"success")==="skipped"?0:Math.max((Number(L.duration_ms)||0)/u*100,h)),p=b.reduce((L,w)=>L+w,0),m=p>100?100/p:1,y=0,_=i.map((L,w)=>{let C=["skipped","pending"].includes(String(L.status||"success")),F=C?0:b[w]*m,E=y;C||(y+=F);let Z=u>0?(Number(L.duration_ms)||0)/u*100:0;return np(L,w,E,F,Z,v?.key)}).join(""),x=i.filter(L=>L.status==="failed").length;return`<section class="report-card status-wf-card home-wf-card" data-home-pipeline>
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${f("activity",14)}\u9996\u9801\u5373\u6642\u8CC7\u6599\u8F09\u5165 Pipeline</span>
      <span class="home-wf-links">
        <a class="home-wf-link" href="#/status">\u5B8C\u6574\u670D\u52D9 Pipeline ${f("arrowRight",11)}</a>
        <a class="home-wf-link" href="#/performance">RAG Flow ${f("arrowRight",11)}</a>
      </span>
    </div>
    <div class="index-runtime-metrics home-wf-metrics">
      <span class="index-runtime-metric" title="\u5F8C\u7AEF /api/home \u5F9E\u7B2C\u4E00\u500B\u67E5\u8A62\u5230\u56DE\u61C9\u7D44\u88DD\u5B8C\u6210\u7684\u968E\u6BB5\u7E3D\u8017\u6642\u3002"><span>\u968E\u6BB5\u7E3D\u8017\u6642</span><strong>${r(Se(o))}</strong></span>
      <span class="index-runtime-metric" title="\u700F\u89BD\u5668\u5F9E\u9001\u51FA\u8ACB\u6C42\u5230\u6536\u5230\u56DE\u61C9\u7684\u5BE6\u969B\u5F80\u8FD4\u6642\u9593\u3002"><span>HTTP \u5F80\u8FD4</span><strong>${r(l?Se(l):"\u2014")}</strong></span>
      <span class="index-runtime-metric" title="HTTP \u5F80\u8FD4\u6263\u6389\u5F8C\u7AEF\u968E\u6BB5\u7E3D\u8017\u6642\u5F8C\u7684\u50B3\u8F38\u8207\u6392\u968A\u6642\u9593\u3002"><span>\u50B3\u8F38\uFF0F\u6392\u968A</span><strong>${r(l?Se(d):"\u2014")}</strong></span>
      <span class="index-runtime-metric" title="\u672C\u6B21\u8F09\u5165\u8017\u6642\u6700\u9577\u7684\u968E\u6BB5\uFF0C\u4E5F\u5C31\u662F\u76EE\u524D\u6700\u660E\u986F\u7684\u74F6\u9838\u3002"><span>\u6700\u6162\u968E\u6BB5</span><strong>${r(`${v?.label||"\u2014"} \xB7 ${Se(v?.duration_ms||0)}`)}</strong></span>
      <span class="index-runtime-metric" title="\u5DF2\u5B8C\u6210\u968E\u6BB5\u6578 / \u7E3D\u968E\u6BB5\u6578\u3002"><span>\u5B8C\u6210\u968E\u6BB5</span><strong>${c(i.length-x)} / ${c(i.length)}${x?` \xB7 \u5931\u6557 ${c(x)}`:""}</strong></span>
      <span class="index-runtime-metric" title="\u672C\u6B21\u6458\u8981\u7684\u7522\u751F\u6642\u9593\u3002"><span>\u66F4\u65B0\u6642\u9593</span><strong>${r(n.finished_at?we(n.finished_at):"\u2014")}</strong></span>
    </div>
    <div class="status-wf-chart">
      <div class="rag-wf-axis"><span>0 ms</span><span>${r(Se(o))}</span></div>
      <div class="rag-wf-stages">${_}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u5BE6\u969B\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0Cbar \u9577\u5EA6\u70BA\u8A72\u968E\u6BB5\u8017\u6642\u5360\u6BD4\uFF1B\u6A19\u793A\u300C\u6700\u6162\u300D\u7684\u968E\u6BB5\u5373\u672C\u6B21\u8F09\u5165\u74F6\u9838\u3002\u9EDE\u64CA\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u8017\u6642\u3001\u5360\u6BD4\u8207\u8AAA\u660E\u3002</p>
    </div>
  </section>`}function rp(e){return`<div class="home-source-error">${f("alert",16)}<span>${r(e)}</span></div>`}function ip(){let e=!Ka("rag"),t=Wa(),a=t?"RAG \u63D0\u554F\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A\uFF1B\u7BA1\u7406\u8005\u53EF\u5728\u5C55\u793A\u8A2D\u5B9A\u52FE\u9078 RAG\u3002":"\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E\uFF1B\u7BA1\u7406\u8005\u8ACB\u7531\u53F3\u4E0A\u89D2 Login\u3002",s=Zu.map(ep).join("");return`<section class="page home-page${e?" is-rag-locked":""}" id="home-page">
    <div class="home-hero">
      <div class="home-hero-copy">
        <span class="home-eyebrow">JUDICIAL OPEN DATA \xB7 FINANCIAL LAW RAG</span>
        <h1 class="home-title">\u8B93\u91D1\u878D\u6CD5\u898F\uFF0C<span>\u56DE\u5230\u5224\u6C7A\u8207\u689D\u6587\u3002</span></h1>
        <p class="home-lead">\u4EE5\u91D1\u878D\u6CD5\u898F\u6E05\u55AE\u3001\u73FE\u884C\u6CD5\u898F\uFF0F\u547D\u4EE4\u689D\u6587\u8207\u53F8\u6CD5\u9662\u5224\u6C7A\u5168\u6587\u70BA\u57FA\u790E\u3002
          Qdrant \u627E\u51FA\u76F8\u4F3C\u5224\u6C7A\uFF0CLLM \u4F9D\u5BE6\u969B\u6AA2\u7D22\u5167\u5BB9\u751F\u6210\u9644\u5F15\u7528\u7DE8\u865F\u7684\u56DE\u7B54\uFF1B\u6BCF\u500B\u5F15\u7528\u90FD\u80FD\u56DE\u5230\u539F\u59CB\u6CD5\u898F\u3001\u547D\u4EE4\u6216\u5224\u6C7A\u3002</p>
        <form class="home-ask${e?" is-locked":""}" id="home-ask-form" autocomplete="off">
          <label class="sr-only" for="home-question">\u8F38\u5165\u6CD5\u5F8B\u554F\u984C</label>
          <div class="home-ask-box">
            <textarea class="home-ask-input" id="home-question" name="question" rows="1"
              maxlength="500" placeholder="${e?t?"RAG \u63D0\u554F\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A":"\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E\uFF0CRAG \u63D0\u554F\u5DF2\u9396\u5B9A":"\u554F\u4E00\u500B\u6CD5\u5F8B\u554F\u984C\uFF0C\u4F8B\u5982\uFF1A\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5\u5982\u4F55\u8655\u7406\u91D1\u878D\u6D88\u8CBB\u722D\u8B70\uFF1F"}"
              aria-describedby="home-ask-help" ${e?'disabled aria-disabled="true"':""}></textarea>
            <button class="btn btn-primary home-ask-submit" type="submit" ${e?"disabled":""}>
              ${f(e?"shield":"sparkles",16)}<span>${e?t?"RAG \u672A\u958B\u555F":"\u76EE\u524D\u672A\u958B\u653E":"\u958B\u59CB\u6AA2\u7D22"}</span>
            </button>
          </div>
          <div class="home-ask-help" id="home-ask-help">
            ${e?`<span class="home-ask-lock-note">${f("shield",13)} ${r(a)}</span>`:`<span><kbd>Enter</kbd> \u9001\u51FA</span>
            <span><kbd>Shift</kbd> + <kbd>Enter</kbd> \u63DB\u884C</span>
            <span>\u9001\u51FA\u5F8C\u5728 RAG \u63D0\u554F\u4E2D\u958B\u555F</span>`}
          </div>
        </form>
        <div class="home-hero-meta">
          <span>${f("shield",13)}\u5F15\u7528\u53EF\u8FFD\u6EAF</span>
          <span>${f("database",13)}\u6CD5\u898F\uFF0B\u547D\u4EE4\uFF0B\u5224\u6C7A</span>
          <span>${f("activity",13)}Pipeline waterfall</span>
        </div>
      </div>
      <aside class="home-live-card" id="home-live-card" aria-label="\u5373\u6642\u8CC7\u6599\u6458\u8981">
        <div class="home-live-head">
          <span class="home-live-kicker">LIVE DATASET</span>
          <button class="home-live-refresh" type="button" id="home-refresh" aria-label="\u91CD\u65B0\u6574\u7406\u9996\u9801\u5373\u6642\u8CC7\u6599">
            ${f("refresh",14)}
          </button>
        </div>
        <div id="home-live-body" aria-live="polite">${ar(null,{loading:!0})}</div>
      </aside>
    </div>

    <section class="home-section home-metrics-section" aria-labelledby="home-metrics-title">
      <div class="home-section-head">
        <div>
          <span class="home-kicker">LIVE METRICS</span>
          <h2 id="home-metrics-title">\u91CD\u8981\u6578\u64DA\uFF0C\u8207\u5176\u4ED6\u9801\u9762\u540C\u6B65\u3002</h2>
        </div>
        <p>\u6240\u6709\u6578\u5B57\u90FD\u4F86\u81EA PostgreSQL\u3001Qdrant \u8207\u6700\u65B0 manifest\uFF1B\u8207\u8CC7\u6599\u5EAB\u3001\u8655\u7406\u7E3D\u89BD\u8207\u7CFB\u7D71\u72C0\u614B\u9801\u4F7F\u7528\u76F8\u540C\u5B9A\u7FA9\uFF0C\u4E0D\u786C\u7DE8\u78BC\u3002</p>
      </div>
      <div class="processing-summary judgment-stats-cards home-metric-grid">
        <div class="home-metric-group" id="home-judgment-stats">
          ${Ea(null,{loading:!0})}
        </div>
        <div class="home-metric-group" id="home-law-metrics">
          ${xi(null,{loading:!0})}
        </div>
      </div>
      <div class="home-metric-strip" id="home-metric-strip">
        ${Ai(null,{loading:!0})}
      </div>
    </section>

    <section class="home-section home-rag-section" aria-labelledby="home-rag-title">
      <div class="home-section-head">
        <div>
          <span class="home-kicker">RAG CAPABILITY</span>
          <h2 id="home-rag-title">\u5F9E\u554F\u984C\uFF0C\u5230\u53EF\u4EE5\u9A57\u8B49\u7684\u5F15\u7528\u3002</h2>
        </div>
        <p>\u5224\u6C7A\u8207\u6CD5\u898F\uFF0F\u547D\u4EE4\u4F7F\u7528\u7368\u7ACB\u5411\u91CF\u7D22\u5F15\uFF1B\u5FC5\u8981\u6642\u4EE5 reranker \u91CD\u65B0\u6392\u5E8F\uFF0C\u518D\u4EA4\u7D66 LLM \u751F\u6210\u56DE\u7B54\u3002</p>
      </div>
      ${ap()}
      <div class="home-rag-values" id="home-rag-values">
        ${Li(null,{loading:!0})}
      </div>
      ${sp()}
    </section>

    <section class="home-section home-source-section" aria-labelledby="home-source-title">
      <div class="home-section-head">
        <div>
          <span class="home-kicker">PROVENANCE</span>
          <h2 id="home-source-title">\u6BCF\u4E00\u7B46\u8CC7\u6599\uFF0C\u90FD\u6709\u4F86\u6E90\u3002</h2>
        </div>
        <p>\u5224\u6C7A\u4F86\u81EA\u53F8\u6CD5\u9662\u8CC7\u6599\u958B\u653E\u5E73\u81FA\uFF0C\u6CD5\u898F\uFF0F\u547D\u4EE4\u4F86\u81EA\u5168\u570B\u6CD5\u898F\u8CC7\u6599\u5EAB\uFF1B\u4E0B\u8F09\u3001\u7248\u672C\u8207\u532F\u5165\u72C0\u614B\u53EF\u5728\u8CC7\u6599\u8655\u7406\u9801\u8FFD\u8E64\u3002</p>
      </div>
      <div class="home-source-grid" id="home-source-grid">
        ${tr("opendata",null)}
        ${tr("laws",null)}
      </div>
      <div id="home-laws-slot">
        ${qi(null,{loading:!0})}
      </div>
    </section>

    <section class="home-section home-wf-section" aria-labelledby="home-wf-title">
      <div class="home-section-head">
        <div>
          <span class="home-kicker">PIPELINE WATERFALL</span>
          <h2 id="home-wf-title">\u8F09\u5165\u6642\u9593\u82B1\u5728\u54EA\u88E1\uFF0C\u4E00\u773C\u770B\u898B\u3002</h2>
        </div>
        <p>\u4E0B\u5716\u662F\u672C\u6B21 <span class="mono">GET /api/home</span> \u7684\u5BE6\u969B\u968E\u6BB5\u8A08\u6642\uFF1B\u6700\u6162\u968E\u6BB5\u6703\u88AB\u6A19\u793A\u51FA\u4F86\uFF0C\u65B9\u4FBF\u76F4\u63A5\u5B9A\u4F4D bottleneck\u3002</p>
      </div>
      <div id="home-waterfall-slot">
        ${Mi(null,{loading:!0})}
      </div>
    </section>

    <section class="home-section home-feature-section" aria-labelledby="home-feature-title">
      <div class="home-section-head">
        <div>
          <span class="home-kicker">EXPLORE THE CONSOLE</span>
          <h2 id="home-feature-title">\u4E00\u5957\u7CFB\u7D71\uFF0C\u5F9E\u63D0\u554F\u8D70\u5230\u8CC7\u6599\u7DAD\u904B\u3002</h2>
        </div>
        <p>\u6BCF\u500B\u5DE5\u4F5C\u5340\u90FD\u9023\u5230\u53EF\u9A57\u8B49\u7684\u8CC7\u6599\u4F86\u6E90\u8207\u6A21\u578B\u670D\u52D9\uFF0C\u6C92\u6709\u6A21\u64EC\u8CC7\u6599\uFF0C\u4E5F\u4E0D\u4EE5\u63A8\u6E2C\u88DC\u9F4A\u3002</p>
      </div>
      <div class="home-tile-grid">${s}</div>
    </section>

    <section class="home-trust" aria-label="\u7CFB\u7D71\u539F\u5247">
      <div class="home-trust-item">
        <span class="home-trust-icon">${f("shield",18)}</span>
        <strong>\u4F86\u6E90\u512A\u5148</strong>
        <p>\u56DE\u7B54\u53EA\u6839\u64DA\u6AA2\u7D22\u5230\u7684\u6CD5\u898F\u3001\u547D\u4EE4\u8207\u5224\u6C7A\u7247\u6BB5\u751F\u6210\uFF0C\u5F15\u7528\u7DE8\u865F\u53EF\u56DE\u5230\u539F\u59CB\u8CC7\u6599\u3002</p>
      </div>
      <div class="home-trust-item">
        <span class="home-trust-icon">${f("server",18)}</span>
        <strong>\u672C\u6A5F\u6A21\u578B</strong>
        <p>\u900F\u904E llama-server \u4F7F\u7528\u672C\u6A5F\u6216\u5340\u7DB2\u6A21\u578B\uFF0C\u6A21\u578B\u8207\u4E3B\u6A5F\u512A\u5148\u9806\u5E8F\u90FD\u53EF\u8ABF\u6574\u3002</p>
      </div>
      <div class="home-trust-item">
        <span class="home-trust-icon">${f("layers",18)}</span>
        <strong>\u7248\u672C\u53EF\u8FFD\u6EAF</strong>
        <p>\u6CD5\u898F\u3001\u5224\u6C7A\u8207\u5411\u91CF\u7D22\u5F15\u4FDD\u7559\u7248\u672C\u8207\u66F4\u65B0\u7D00\u9304\uFF0C\u8CC7\u6599\u8B8A\u66F4\u4E0D\u6703\u9ED8\u9ED8\u6D88\u5931\u3002</p>
      </div>
    </section>
  </section>`}function op(e,t){let a=t?.laws||{},s=t?.judgments||{},n=t?.raw||{},i=t?.rag?.judgment_index||{},o={rag:`${c(i.indexed)} \u7B46\u7D22\u5F15`,data:`${c(a.law_count)} \u6CD5\u898F \xB7 ${c(a.order_count)} \u547D\u4EE4`,quality:`${c(n.raw_total)} \u539F\u59CB\u5224\u6C7A`,processing:`${c(n.archive_count)} archive`,performance:"Flow \xB7 Waterfall",status:"10 \u670D\u52D9\u5143\u4EF6",tests:"LLM \xB7 Reranker"};e.querySelectorAll("[data-home-tile-metric]").forEach(l=>{let d=l.dataset.homeTileMetric;d&&o[d]&&(l.textContent=o[d])})}function Sl(e,t,{clientMs:a=null}={}){let s=t?.data||{},n=t?.generated_at||"",i=e.querySelector("#home-live-body");i&&(i.innerHTML=ar(s,{generatedAt:n}));let o=e.querySelector("#home-judgment-stats"),l=s.judgments||{};o&&(o.innerHTML=Ea({judgment_total:l.raw_total,financial_total:l.financial_total,financial_ratio:l.financial_ratio}));let d=e.querySelector("#home-law-metrics");d&&(d.innerHTML=xi(s));let u=e.querySelector("#home-metric-strip");u&&(u.innerHTML=Ai(s));let v=e.querySelector("#home-rag-values");v&&(v.innerHTML=Li(s));let h=e.querySelector("#home-source-grid");h&&(h.innerHTML=`${tr("opendata",s)}${tr("laws",s)}`);let b=e.querySelector("#home-laws-slot");if(b){let y=!!b.querySelector("#home-laws")?.open;b.innerHTML=qi(s);let _=b.querySelector("#home-laws");_&&y&&(_.open=!0)}let p=e.querySelector("#home-waterfall-slot");p&&(p.innerHTML=Mi({...s,pipeline:t?.pipeline},{clientMs:a})),op(e,s)}function lp(e,t){let a=e.querySelector("#home-live-body");a&&(a.innerHTML=ar(null,{error:t}));let s=e.querySelector("#home-judgment-stats");s&&(s.innerHTML=Ea(null));let n=e.querySelector("#home-law-metrics");n&&(n.innerHTML=xi(null));let i=e.querySelector("#home-metric-strip");i&&(i.innerHTML=Ai(null));let o=e.querySelector("#home-rag-values");o&&(o.innerHTML=Li(null,{error:t}));let l=e.querySelector("#home-source-grid");l&&(l.innerHTML=rp(t));let d=e.querySelector("#home-laws-slot");d&&(d.innerHTML=qi(null,{error:t}));let u=e.querySelector("#home-waterfall-slot");u&&(u.innerHTML=Mi(null,{error:t}))}async function cp(e,t){let a=!Ka("rag"),n=Wa()?"RAG \u63D0\u554F\u76EE\u524D\u672A\u958B\u653E\u5C55\u793A\uFF1B\u7BA1\u7406\u8005\u53EF\u5728\u5C55\u793A\u8A2D\u5B9A\u52FE\u9078 RAG\u3002":"\u5C55\u793A\u76EE\u524D\u672A\u958B\u653E\uFF0CRAG \u63D0\u554F\u5DF2\u9396\u5B9A\u3002",i=!1,o=!1,l=!1,d=null,u=null,v=null,h=null,b=0;e.innerHTML=ip();let p=e.querySelector("#home-ask-form"),m=e.querySelector("#home-question"),y=e.querySelector("#home-refresh"),_=()=>{if(a){A(n,"warn",4800);return}let E=String(m?.value||"").trim().slice(0,500);if(!E){m?.focus();return}try{window.sessionStorage.setItem("judgment.pending_question",E)}catch{}window.__judgmentPendingQuestion=E,t&&typeof t.navigate=="function"?t.navigate("rag"):window.location.hash="#/rag"},x=()=>{m&&(m.style.height="auto",m.style.height=`${Math.min(m.scrollHeight,140)}px`)},L=E=>{y&&(y.disabled=E,y.classList.toggle("is-loading",E),y.setAttribute("aria-busy",E?"true":"false"))},w=async({quiet:E=!1}={})=>{if(i)return;if(o){l=!0;return}if(o=!0,b=Date.now(),L(!0),!E){let se=e.querySelector("#home-live-body");se&&(se.innerHTML=ar(null,{loading:!0}))}let Z=performance.now();try{let se=await B.homeSummary();if(i||!e.isConnected)return;u=se?.data||null,v=se?.data?.financial_laws||null,La(kl,se),Sl(e,se,{clientMs:Math.round(performance.now()-Z)})}catch(se){if(i||!e.isConnected)return;lp(e,se.message||"\u7121\u6CD5\u53D6\u5F97\u9996\u9801\u5373\u6642\u8CC7\u6599\u3002")}finally{o=!1,L(!1),l&&!i&&(l=!1,w({quiet:!0}))}};m?.addEventListener("input",x),p?.addEventListener("submit",E=>{E.preventDefault(),_()}),m?.addEventListener("keydown",E=>{E.key==="Enter"&&!E.shiftKey&&!E.isComposing&&(E.preventDefault(),_())});let C=()=>{if(i||h)return;let E=Math.max(0,Xu-(Date.now()-b));if(E===0){w({quiet:!0});return}h=window.setTimeout(()=>{h=null,i||w({quiet:!0})},E)};a&&e.addEventListener("click",E=>{E.target.closest?.('a[href="#/rag"]')&&(E.preventDefault(),A(n,"warn",4800))}),e.addEventListener("click",E=>{if(E.target.closest("#home-refresh")||E.target.closest("#home-retry")){h&&(window.clearTimeout(h),h=null),w();return}if(E.target.closest("#home-laws-download")){let Z=v?.content||`${(v?.laws||[]).join(`
`)}
`;Z.trim()&&Jt("\u91D1\u878D\u6CD5\u898F.md",Z)}}),e.addEventListener("toggle",E=>{let Z=E.target.closest?.("[data-home-wf-stage]");if(!Z||!e.contains(Z))return;let se=Z.dataset.homeWfStage||"";se&&(Z.open?er.add(se):er.delete(se))},!0),x(),a||m?.focus({preventScroll:!0});let F=Ia(kl,300*1e3);if(F?(u=F?.data||null,v=F?.data?.financial_laws||null,Sl(e,F,{clientMs:0}),w({quiet:!0})):await w(),!i&&Ka("rag"))try{d=Dt("processing",(E,Z)=>{i||Z?.initial||C()},{onError:()=>{}})}catch{d=null}return()=>{i=!0,h&&(window.clearTimeout(h),h=null),typeof d=="function"&&d(),d=null}}var so={};Ra(so,{render:()=>dg});var Al="judgment-console";var jt="query_history",wa="settings",_a="audit_events";var pt={history:[],settings:new Map,audit:[],nextId:1},sr=null,wt=!("indexedDB"in window);function ra(e){return new Promise((t,a)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>a(e.error)})}function Xt(e){return new Promise((t,a)=>{e.oncomplete=()=>t(),e.onerror=()=>a(e.error),e.onabort=()=>a(e.error||new Error("transaction aborted"))})}function ia(){return sr||(sr=new Promise((e,t)=>{if(!("indexedDB"in window)){wt=!0,t(new Error("IndexedDB is unavailable"));return}let a;try{a=window.indexedDB.open(Al,2)}catch(s){wt=!0,t(s);return}a.onupgradeneeded=()=>{let s=a.result;if(!s.objectStoreNames.contains(jt)){let n=s.createObjectStore(jt,{keyPath:"id",autoIncrement:!0});n.createIndex("created_at","created_at"),n.createIndex("kind","kind")}if(s.objectStoreNames.contains(wa)||s.createObjectStore(wa,{keyPath:"key"}),!s.objectStoreNames.contains(_a)){let n=s.createObjectStore(_a,{keyPath:"key"});n.createIndex("created_at","created_at"),n.createIndex("dataset","dataset"),n.createIndex("jid","jid"),n.createIndex("issue_month","issue_month")}},a.onsuccess=()=>{let s=a.result;s.onversionchange=()=>s.close(),e(s)},a.onerror=()=>{wt=!0,t(a.error||new Error("Unable to open IndexedDB"))},a.onblocked=()=>{wt=!0,t(new Error("IndexedDB upgrade blocked by another tab"))}}),sr)}function ql(){return"indexedDB"in window}function Ll(){return wt}function ln(){return wt?"memory":"indexeddb"}function dp(e){let t=e.created_at||new Date().toISOString();return{kind:e.kind||"query",title:String(e.title||""),detail:String(e.detail||""),payload:e.payload||{},turns:Array.isArray(e.turns)?e.turns:[],pinned:!!e.pinned,project_id:String(e.project_id||""),created_at:t,updated_at:e.updated_at||t}}async function up(){try{let t=(await ia()).transaction(jt,"readwrite"),a=t.objectStore(jt),s=await ra(a.count());if(s>120){let n=s-120,i=a.index("created_at").openCursor();await new Promise((o,l)=>{i.onsuccess=()=>{let d=i.result;if(!d||n<=0){o();return}d.delete(),n-=1,d.continue()},i.onerror=()=>l(i.error)})}await Xt(t)}catch{wt=!0}}async function cn(e){let t=dp(e);try{let s=(await ia()).transaction(jt,"readwrite"),n=s.objectStore(jt),i=await ra(n.add(t));return await Xt(s),await up(),i}catch{wt=!0;let s=pt.nextId++;return pt.history.push({id:s,...t}),pt.history.length>120&&pt.history.shift(),s}}async function es(e,t={}){let a=Number(e);if(!Number.isFinite(a))return null;try{let n=(await ia()).transaction(jt,"readwrite"),i=n.objectStore(jt),o=await ra(i.get(a));if(!o)return await Xt(n),null;let l={...o,...t,id:a};return await ra(i.put(l)),await Xt(n),l}catch{wt=!0;let n=pt.history.findIndex(i=>Number(i.id)===a);return n===-1?null:(pt.history[n]={...pt.history[n],...t,id:a},pt.history[n])}}async function Ml(e){let t=Number(e);if(!Number.isFinite(t))return!1;try{let s=(await ia()).transaction(jt,"readwrite");return s.objectStore(jt).delete(t),await Xt(s),!0}catch{wt=!0;let s=pt.history.findIndex(n=>Number(n.id)===t);return s===-1?!1:(pt.history.splice(s,1),!0)}}async function nr({keyword:e="",limit:t=50}={}){let a=e.trim().toLowerCase();try{let n=(await ia()).transaction(jt,"readonly"),i=n.objectStore(jt),o=await ra(i.getAll());return await Xt(n),o.filter(l=>a?`${l.kind} ${l.title} ${l.detail}`.toLowerCase().includes(a):!0).sort((l,d)=>String(d.updated_at||d.created_at).localeCompare(String(l.updated_at||l.created_at))).slice(0,t)}catch{return wt=!0,pt.history.filter(n=>a?`${n.kind} ${n.title} ${n.detail}`.toLowerCase().includes(a):!0).slice().sort((n,i)=>String(i.updated_at||i.created_at).localeCompare(String(n.updated_at||n.created_at))).slice(0,t)}}async function Tl(){try{let t=(await ia()).transaction(jt,"readwrite");t.objectStore(jt).clear(),await Xt(t)}catch{wt=!0}pt.history=[]}function pp(e){let t=Number(e.id??e.event_id??0)||0,a=String(e.dataset||e.kind||"judgment"),s=String(e.key||`${a}:${t||`${Date.now()}:${Math.random().toString(36).slice(2)}`}`),n=String(e.jid||""),i=String(e.issue_month||""),o=String(e.change_type||""),l=String(e.detected_at||e.created_at||new Date().toISOString());return{key:s,event_id:t,dataset:a,jid:n,issue_month:i,change_type:o,title:String(e.title||n||i||"\u7248\u672C\u8B8A\u66F4"),detail:String(e.detail||[o,i,n].filter(Boolean).join(" \xB7 ")),created_at:l,payload:e}}async function mp(){try{let t=(await ia()).transaction(_a,"readwrite"),a=t.objectStore(_a),s=await ra(a.count());if(s>2e3){let n=s-2e3,i=a.index("created_at").openCursor();await new Promise((o,l)=>{i.onsuccess=()=>{let d=i.result;if(!d||n<=0){o();return}d.delete(),n-=1,d.continue()},i.onerror=()=>l(i.error)})}await Xt(t)}catch{wt=!0}}async function jl(e){let t=(Array.isArray(e)?e:[]).filter(a=>a&&typeof a=="object").map(pp);if(!t.length)return 0;try{let s=(await ia()).transaction(_a,"readwrite"),n=s.objectStore(_a);for(let i of t)await ra(n.put(i));return await Xt(s),await mp(),t.length}catch{wt=!0;let s=new Map(pt.audit.map(n=>[n.key,n]));for(let n of t)s.set(n.key,n);return pt.audit=Array.from(s.values()).sort((n,i)=>String(i.created_at).localeCompare(String(n.created_at))).slice(0,2e3),t.length}}async function El({keyword:e="",limit:t=200}={}){let a=e.trim().toLowerCase(),s=n=>a?`${n.dataset} ${n.jid} ${n.issue_month} ${n.change_type} ${n.detail}`.toLowerCase().includes(a):!0;try{let i=(await ia()).transaction(_a,"readonly"),o=i.objectStore(_a),l=await ra(o.getAll());return await Xt(i),l.filter(s).sort((d,u)=>String(u.created_at).localeCompare(String(d.created_at))).slice(0,t)}catch{return wt=!0,pt.audit.filter(s).slice().sort((i,o)=>String(o.created_at).localeCompare(String(i.created_at))).slice(0,t)}}async function Nl(){let e={name:Al,version:2,supported:"indexedDB"in window,mode:ln(),degraded:wt,stores:[jt,wa,_a],caps:{history:120,audit:2e3},usage_bytes:null,quota_bytes:null};if(typeof navigator<"u"&&navigator.storage?.estimate)try{let t=await navigator.storage.estimate();e.usage_bytes=Number.isFinite(t.usage)?t.usage:null,e.quota_bytes=Number.isFinite(t.quota)?t.quota:null}catch{}try{let a=(await ia()).transaction([jt,wa,_a],"readonly"),s=Xt(a),[n,i,o]=await Promise.all([ra(a.objectStore(jt).count()),ra(a.objectStore(wa).count()),ra(a.objectStore(_a).count()),s]);return{...e,available:!0,counts:{query_history:n,settings:i,audit_events:o},total:n+i+o}}catch{return wt=!0,{...e,available:!1,degraded:!0,mode:"memory",counts:{query_history:pt.history.length,settings:pt.settings.size,audit_events:pt.audit.length},total:pt.history.length+pt.settings.size+pt.audit.length}}}async function dn(e,t){let a={key:String(e),value:t,updated_at:new Date().toISOString()};try{let n=(await ia()).transaction(wa,"readwrite");return n.objectStore(wa).put(a),await Xt(n),a}catch{return wt=!0,pt.settings.set(a.key,a),a}}async function ts(e,t=null){try{let s=(await ia()).transaction(wa,"readonly"),n=s.objectStore(wa),i=await ra(n.get(String(e)));return await Xt(s),i?i.value:t}catch{wt=!0;let s=pt.settings.get(String(e));return s?s.value:t}}async function Cl({keyword:e=""}={}){let t=e.trim().toLowerCase();try{let s=(await ia()).transaction(wa,"readonly"),n=s.objectStore(wa),i=await ra(n.getAll());return await Xt(s),i.filter(o=>t?`${o.key} ${JSON.stringify(o.value)}`.toLowerCase().includes(t):!0).sort((o,l)=>String(o.key).localeCompare(String(l.key)))}catch{return wt=!0,Array.from(pt.settings.values()).filter(s=>t?`${s.key} ${JSON.stringify(s.value)}`.toLowerCase().includes(t):!0)}}function Rl(e){if(typeof e=="string")return e;try{return JSON.stringify(e)}catch{return String(e)}}var Ji={};Ra(Ji,{buildFlowWaterfallStages:()=>kc,render:()=>Tm,renderRagPipelineWaterfall:()=>Ps,renderTestFlowPanel:()=>Is,renderWaterfallStages:()=>hr});var gp={running:["\u57F7\u884C\u4E2D","badge-info"],stopping:["\u505C\u6B62\u4E2D","badge-warn"],success:["\u5B8C\u6210","badge-ok"],interrupted:["\u5DF2\u4E2D\u6B62","badge-warn"],failed:["\u5931\u6557","badge-danger"],pending:["\u7B49\u5F85","badge-neutral"],skipped:["\u7565\u904E","badge-neutral"]},fp=new Set(["running","stopping"]);function or(e){let[t,a]=gp[e]||[e||"\u672A\u77E5","badge-neutral"];return`<span class="badge ${a}">${r(t)}</span>`}function rr(e){return String(e).padStart(2,"0")}function Cs(e=new Date){let t=e instanceof Date?e:new Date(e);return`RAG Benchmark ${t.getFullYear()}-${rr(t.getMonth()+1)}-${rr(t.getDate())} ${rr(t.getHours())}:${rr(t.getMinutes())}`}function ir(e){return fp.has(e)}function Ba(e,t="\u2014"){if(e==null||e==="")return t;let a=Number(e);return Number.isFinite(a)?a.toFixed(3):t}function bs(e){if(e==null)return"\u2014";let t=Number(e);return Number.isFinite(t)?`${(t*100).toFixed(1)}%`:"\u2014"}function as(e,t,a=""){return`<div class="bench-metric">
    <span class="summary-label">${r(e)}</span>
    <strong>${r(String(t))}</strong>
    ${a?`<small>${r(a)}</small>`:""}
  </div>`}function Pl(e={}){let t=e.score_components||e,a=e.gate||{},s=String(a.status||""),n=s==="pass"?"Gate \u901A\u904E":s==="fail"?"Gate \u5931\u6557":s==="no_data"?"Gate \u7121\u8CC7\u6599":"";return`${n?`<span class="badge ${s==="pass"?"badge-ok":s==="fail"?"badge-danger":"badge-neutral"}">${r(n)}</span>`:""}<div class="bench-metrics">
    ${as("Law Recall",bs(t.law_recall))}
    ${as("Article Recall",bs(t.article_recall))}
    ${as("Citation Valid",bs(t.citation_valid_rate))}
    ${as("Judge",Ba(t.judge_overall))}
    ${as("Human",Ba(t.human_overall))}
    ${as("p50",Se(e.duration_p50_ms))}
    ${as("p95",Se(e.duration_p95_ms))}
    ${as("Success",`${c(e.success||0)} / ${c(e.total||0)}`)}
  </div>`}function Il(e={}){let t=Object.entries(e.stages||{}).filter(([a])=>a.startsWith("rag.")).slice(0,8);return t.length?`<div class="bench-stage-grid">${t.map(([a,s])=>`<div class="bench-stage">
      <span>${r(a.replace(/^rag\./,""))}</span>
      <strong>${Se(s.p50_ms)}</strong>
      <small>p95 ${Se(s.p95_ms)}</small>
    </div>`).join("")}</div>`:""}function Ol(e){let t=e.summary||{},a=t.score_components||{};return`<span>Law ${bs(a.law_recall)}</span>
    <span>Article ${bs(a.article_recall)}</span>
    <span>Judge ${Ba(a.judge_overall)}</span>
    <span>p95 ${Se(t.duration_p95_ms)}</span>`}function Dl(e){let t=e.summary||{},a=t.score_components||{};return JSON.stringify([a.law_recall,a.article_recall,a.judge_overall,t.duration_p95_ms])}function Bl(e,t){let a=e.config||{};return`<button class="bench-run ${t?"is-active":""}" type="button" data-bench-action="open-run" data-run-id="${r(e.run_id)}">
    <span class="bench-run-head">
      <strong data-bench-slot="run-label">${r(e.label||"RAG Benchmark")}</strong>
      <span data-bench-slot="run-status" data-status="${r(e.status||"")}">${or(e.status)}</span>
      <span class="mono">${r(e.run_id.slice(0,10))}</span>
    </span>
    <span class="bench-run-meta">
      <span>${r(we(e.started_at))}</span>
      <span data-bench-slot="run-completed">${c(e.completed_cases||0)} / ${c(e.total_cases||0)} \u984C</span>
      <span>${r(a.llm_model||"\u2014")}</span>
      <span>v${e.suite_version||1}</span>
    </span>
    <span class="bench-run-scores" data-bench-slot="run-scores" data-signature="${r(Dl(e))}">${Ol(e)}</span>
  </button>`}function Ei(e,t=[]){let a=e.metrics||{},s=e.judge||{},n=e.human_review||{},i=a.scores||{},o=e.stage_ms||{},l=Object.entries(o).filter(([u])=>u.startsWith("rag.")).map(([u,v])=>`<span class="chip">${r(u)} ${Se(v)}</span>`).join(""),d=(e.law_sources||[]).map(u=>`<span class="chip">${r(u.law_name||"\u6CD5\u898F")} ${c((u.articles||[]).length)} \u689D</span>`).join("");return`<summary>
      <span class="bench-case-question">${r(e.question)}</span>
      ${or(e.status)}
      <span class="bench-case-time">${Se(e.duration_ms)}</span>
      <span class="bench-case-score">Det ${Ba(i.deterministic)} \xB7 Judge ${Ba(i.judge)} \xB7 Human ${Ba(i.human)}</span>
    </summary>
    <div class="bench-case-body">
      <div class="bench-case-meta">
        <span class="mono">fingerprint ${r((e.fingerprint||"").slice(0,20))}</span>
        <span>item #${e.item_id} \xB7 v${e.item_version}</span>
        <button class="btn btn-ghost btn-sm" type="button" data-bench-action="fingerprint-history" data-fingerprint="${r(e.fingerprint||"")}">${f("history",13)}<span>\u540C\u984C\u6B77\u53F2</span></button>
      </div>
      <div class="bench-case-stages">${l||'<span class="qb-muted">\u6C92\u6709 stage timing</span>'}</div>
      <div class="bench-case-metrics">
        <span>Law recall ${bs(a.law_recall)}</span>
        <span>Article recall ${bs(a.article_recall)}</span>
        <span>Citation ${a.citation_valid?"valid":"invalid"}</span>
        <span>Refusal ${a.refusal_correct===null?"\u2014":a.refusal_correct?"correct":"wrong"}</span>
      </div>
      <div class="chips">${d||'<span class="qb-muted">\u6C92\u6709\u6CD5\u898F\u4F86\u6E90</span>'}</div>
      <div class="bench-answer"><strong>\u56DE\u7B54</strong><p>${r(e.answer||"\u2014")}</p></div>
      <div class="bench-judge"><strong>LLM judge</strong><p>${r(s.rationale||s.reason||"\u2014")}</p><span>${[["correctness",s.correctness],["grounding",s.grounding],["citation",s.citation],["clarity",s.clarity],["overall",s.overall]].map(([u,v])=>`${u} ${v??"\u2014"}`).join(" \xB7 ")}</span></div>
      <form class="bench-human-form" data-bench-form="human" data-result-id="${e.id}">
        <div class="bench-human-grid">
          ${[["correctness","\u6B63\u78BA\u6027",n.scores?.correctness??4],["grounding","\u6709\u64DA\u6027",n.scores?.grounding??4],["citation","\u5F15\u7528",n.scores?.citation??4],["clarity","\u6E05\u695A",n.scores?.clarity??4],["overall","\u6574\u9AD4",n.overall??4]].map(([u,v,h])=>Jo({name:`score_${u}`,label:v,value:h})).join("")}
        </div>
        <label class="field"><span class="field-label">\u4EBA\u5DE5\u6279\u6CE8</span><input class="input" name="comment" value="${r(n.comment||"")}" placeholder="\u56DE\u7B54\u54C1\u8CEA\u3001\u5F15\u7528\u6216\u4E8B\u5BE6\u932F\u8AA4" /></label>
        <button class="btn btn-secondary btn-sm" type="submit">${f("check",13)}<span>\u5132\u5B58\u4EBA\u5DE5\u8A55\u5206</span></button>
      </form>
      ${t.length?`<div class="bench-history"><strong>\u540C\u984C\u6B77\u53F2 \xB7 ${t.length} \u7B46</strong>${t.map(u=>`<div class="bench-history-row"><span>${r(we(u.run?.started_at))}</span><span>${r(u.run?.config?.llm_model||"\u2014")}</span><span>Det ${Ba(u.metrics?.scores?.deterministic)}</span><span>Judge ${Ba(u.metrics?.scores?.judge)}</span><span>Human ${Ba(u.metrics?.scores?.human)}</span><span>${Se(u.duration_ms)}</span></div>`).join("")}</div>`:""}
    </div>`}function ji(e,t=[]){return JSON.stringify([e.status,e.duration_ms,e.answer,e.metrics,e.judge,e.human_review,e.stage_ms,e.law_sources,t.map(a=>[a.id,a.duration_ms,a.metrics?.scores?.human,a.finished_at])])}function Fl(e,t=[]){return`<details class="bench-case" data-result-id="${e.id}">
    ${Ei(e,t)}
  </details>`}function Hl(e){return`${or(e.status)}
    <span class="mono">${r(e.run_id)}</span>
    ${ir(e.status)?`<button class="btn btn-secondary btn-sm" type="button" data-bench-action="stop" data-run-id="${r(e.run_id)}">${f("x",13)}<span>\u505C\u6B62</span></button>`:""}`}function bp(e,t){let a=e.cases||[];return`<section class="report-card bench-detail" data-run-id="${r(e.run_id)}">
    <div class="side-card-head">
      <span class="side-card-title">${f("activity",14)}${r(e.label||"RAG Benchmark")}</span>
      <div class="qb-actions" data-bench-detail-actions data-signature="${r((e.status||"")+":"+e.run_id)}">
        ${Hl(e)}
      </div>
    </div>
    <div data-bench-detail="metrics">${Pl(e.summary||{})}</div>
    <div data-bench-detail="stages">${Il(e.summary||{})}</div>
    <div class="bench-run-config">
      <span><strong>Suite</strong> v${e.suite_version} \xB7 ${c((e.suite_snapshot?.items||[]).length)} \u984C</span>
      <span><strong>Embedding</strong> ${r(e.config?.embedding_model||"\u2014")}</span>
      <span><strong>LLM</strong> ${r(e.config?.llm_model||"\u2014")}</span>
      <span><strong>Judge</strong> ${r(e.config?.judge_model||"\u2014")}</span>
      <span><strong>Index</strong> ${r(e.index_version?.physical_collection||"\u2014")}</span>
      <span><strong>Top K</strong> ${r(String(e.config?.top_k??"\u2014"))}</span>
      <span><strong>Law retrieval</strong> ${e.config?.enable_law_retrieval?"on":"off"}</span>
      <span><strong>Config hash</strong> <span class="mono">${r((e.config_hash||"").slice(0,16))}</span></span>
    </div>
    <div class="bench-cases" data-bench-cases>${a.length?a.map(s=>Fl(s,t[s.fingerprint]||[])).join(""):Be({tone:"info",title:"\u5C1A\u7121\u984C\u76EE\u7D50\u679C",text:"Benchmark \u57F7\u884C\u5F8C\u6703\u5728\u9019\u88E1\u986F\u793A\u9010\u984C\u7D50\u679C\u3002"})}</div>
  </section>`}function zl(e){return`<button class="btn btn-primary" type="submit" ${e?"disabled":""}>${f("play",14)}<span>${e?"Benchmark \u57F7\u884C\u4E2D":"\u57F7\u884C Benchmark"}</span></button>
    ${e?`<button class="btn btn-secondary" type="button" data-bench-action="stop" data-run-id="${r(e.run_id)}">${f("x",14)}<span>\u505C\u6B62</span></button>`:""}`}function Ul(e,t=[]){let a=Math.max(0,Number(e.total_cases)||0),s=Math.max(0,Math.min(a,Number(e.completed_cases)||0)),n=Date.now(),i=Date.parse(e.started_at||""),o=Number.isFinite(i)?Math.max(0,n-i):0,l=(t||[]).filter(m=>["success","failed"].includes(m.status)).map(m=>Number(m.duration_ms)||0).filter(m=>m>0),d=null;if(l.length)d=l.reduce((m,y)=>m+y,0)/l.length;else if(s>0){let m=Date.parse(e.updated_at||""),y=Number.isFinite(m)?m:i;Number.isFinite(y)&&y>i?d=(y-i)/s:o>0&&(d=o/s)}let u=(t||[]).find(m=>m.status==="running")||null,v=0;if(s<a&&d&&d>0){let m=u?Date.parse(u.started_at||""):NaN,y=Date.parse(e.updated_at||""),_=Number.isFinite(m)?m:y;Number.isFinite(_)&&(v=Math.max(0,Math.min(.95,(n-_)/d)))}let h=Math.min(a,s+v),b=a>0?Math.max(0,Math.min(100,h/a*100)):0,p=d===null?null:Math.max(0,a-h)*d;return{total:a,completed:s,elapsedMs:o,averageMs:d,progress:b,etaMs:p,ratePerMin:d?6e4/d:null,running:u}}function Gl(e){return e===null?"\u9810\u4F30\u5269\u9918\uFF1A\u8A08\u7B97\u4E2D\u2026":e<1e3?"\u9810\u4F30\u5269\u9918\uFF1A\u5373\u5C07\u5B8C\u6210":`\u9810\u4F30\u5269\u9918 ${Se(e)}`}function Ql(e,t=[]){let a=Ul(e,t),s=e.status==="stopping";return`<div class="bench-progress" data-bench-live data-run-id="${r(e.run_id)}">
    <div class="bench-progress-head">
      <span class="bench-progress-state"><span class="spinner" aria-hidden="true"></span><span data-bench-slot="progress-state">${s?"\u6B63\u5728\u505C\u6B62":"\u57F7\u884C\u4E2D"}</span></span>
      <strong data-bench-slot="progress-count">${c(a.completed)} / ${c(a.total)} \u984C</strong>
      <span data-bench-slot="progress-percent">${a.progress.toFixed(1)}%</span>
      <span class="bench-progress-eta" data-bench-slot="progress-eta">${Gl(a.etaMs)}</span>
      <span data-bench-slot="progress-rate">${a.ratePerMin===null?"\u901F\u5EA6\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u7D04 ${a.ratePerMin.toFixed(1)} \u984C\uFF0F\u5206`}</span>
    </div>
    <div class="processing-bar processing-bar-lg bench-progress-bar${a.completed===0?" is-waiting":""}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a.progress.toFixed(1)}" data-bench-slot="progress-bar">
      <span class="processing-bar-fill" data-bench-slot="progress-fill" style="width:${a.progress.toFixed(2)}%"></span>
    </div>
    <div class="bench-progress-foot">
      <span data-bench-slot="progress-elapsed">\u5DF2\u57F7\u884C ${Se(a.elapsedMs)}</span>
      <span data-bench-slot="progress-average">${a.averageMs===null?"\u5E73\u5747\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u5E73\u5747 ${Se(a.averageMs)}\uFF0F\u984C`}</span>
      <span>\u5373\u6642\u9810\u4F30 \xB7 \u6BCF\u5B8C\u6210\u4E00\u984C\u6821\u6B63</span>
    </div>
  </div>`}function vp(e){let t=e.models?.models||{},a=e.suites||[],s=un(e),n=e.selectedRun;return`<section class="report-card bench-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("brain",14)}RAG Benchmark</span>
      <span class="badge ${e.indexVersion?.physical_collection?"badge-ok":"badge-warn"}">${r(e.indexVersion?.physical_collection||"\u7D22\u5F15\u672A\u8A2D\u5B9A")}</span>
    </div>
    <form class="bench-form" data-bench-form="run">
      <div class="bench-form-grid">
        <label class="field"><span class="field-label">Benchmark \u984C\u5EAB</span><select class="select" name="suite_id">${a.map(i=>`<option value="${i.id}" ${e.selectedSuiteId===i.id?"selected":""}>${r(i.name)} \xB7 ${c(i.item_count)} \u984C</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Embedding</span><select class="select" name="embedding_model">${(t.embedding||[]).map(i=>`<option value="${r(i)}" ${i===e.config.embedding_model?"selected":""}>${r(i)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">LLM</span><select class="select" name="llm_model">${(t.llm||[]).map(i=>`<option value="${r(i)}" ${i===e.config.llm_model?"selected":""}>${r(i)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Judge model</span><select class="select" name="judge_model"><option value="">\u4E0D\u57F7\u884C LLM judge</option>${(t.llm||[]).map(i=>`<option value="${r(i)}" ${i===e.config.judge_model?"selected":""}>${r(i)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Top K</span><input class="input" type="number" min="1" max="20" name="top_k" value="${r(String(e.config.top_k||4))}" /></label>
        <label class="field"><span class="field-label">Score threshold</span><input class="input" type="number" min="0" max="1" step="0.01" name="score_threshold" value="${r(String(e.config.score_threshold||.35))}" /></label>
        <label class="field"><span class="field-label">\u91CD\u8907\u6B21\u6578</span><input class="input" type="number" min="1" max="5" name="repeats" value="${r(String(e.config.repeats||1))}" /></label>
        <label class="checkbox-field bench-check"><input type="checkbox" name="enable_law_retrieval" ${e.config.enable_law_retrieval?"checked":""} /><span>\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22</span></label>
        <label class="checkbox-field bench-check"><input type="checkbox" name="judge_enabled" ${e.config.judge_enabled?"checked":""} /><span>LLM judge</span></label>
      </div>
      <label class="field"><span class="field-label">Run \u6A19\u7C64</span><input class="input" name="label" value="${r(e.config.label||Cs())}" /></label>
      <div class="qb-actions" data-bench-actions data-signature="${r(s?`${s.run_id}:${s.status}`:"")}">
        ${zl(s)}
      </div>
    </form>
    <div data-bench-live-wrap data-signature="${r(s?`${s.run_id}:${s.status}:${s.total_cases}`:"")}">${s?Ql(s,Ni(e,s)):""}</div>
    <div class="bench-runs-head"><span class="summary-label">\u6B77\u53F2 Run</span><span class="qb-muted">\u540C\u984C\u76EE\u4EE5 fingerprint \u5C0D\u9F4A\uFF0C\u53EF\u5C55\u958B\u9010\u984C\u6BD4\u8F03</span></div>
    <div class="bench-runs" data-bench-runs>${(e.runs||[]).length?e.runs.map(i=>Bl(i,n?.run_id===i.run_id)).join(""):'<div class="qb-empty">\u5C1A\u7121 benchmark \u57F7\u884C\u7D00\u9304\u3002</div>'}</div>
    ${n?bp(n,e.history):""}
  </section>`}function un(e){let t=(e.runs||[]).find(a=>ir(a.status));return t?e.selectedRun&&e.selectedRun.run_id===t.run_id?e.selectedRun.status&&!ir(e.selectedRun.status)?null:{...t,...e.selectedRun,summary:e.selectedRun.summary||t.summary||{},cases:e.selectedRun.cases||[]}:t:null}function Ni(e,t){return!t||!e.selectedRun||e.selectedRun.run_id!==t.run_id?[]:e.selectedRun.cases||[]}function Jl(e,{onNavigate:t=null}={}){let a={models:null,suites:[],runs:[],selectedRun:null,selectedSuiteId:null,history:{},indexVersion:null,config:{label:Cs(),embedding_model:"",llm_model:"",judge_model:"",top_k:4,score_threshold:.35,repeats:1,enable_law_retrieval:!0,judge_enabled:!0},labelTouched:!1,loaded:!1,referenceLoaded:!1,loading:!1,loadAgain:!1,pendingRefreshAll:!1,activeRunId:"",refreshStream:null,tickTimer:null,renderSignature:"",forcedCaseIds:new Set},s=()=>e.querySelector("#performance-panel-benchmark"),n=N=>{let k=new FormData(N);return{label:String(k.get("label")||"").trim()||Cs(),embedding_model:String(k.get("embedding_model")||""),llm_model:String(k.get("llm_model")||""),judge_model:String(k.get("judge_model")||""),top_k:Number(k.get("top_k")||4),score_threshold:Number(k.get("score_threshold")||.35),repeats:Number(k.get("repeats")||1),enable_law_retrieval:N.elements.enable_law_retrieval?.checked??!0,judge_enabled:N.elements.judge_enabled?.checked??!0}},i=()=>JSON.stringify({selectedRunId:a.selectedRun?.run_id||"",references:a.referenceLoaded?[a.indexVersion?.physical_collection||"",(a.models?.models?.embedding||[]).join(","),(a.models?.models?.llm||[]).join(","),(a.suites||[]).map(N=>`${N.id}:${N.name}:${N.item_count}:${N.version}:${N.status}`)]:null,runs:(a.runs||[]).map(N=>`${N.run_id}:${N.label||""}:${N.suite_version||1}`)}),o=()=>{let k=s()?.querySelector("[data-bench-live]"),T=un(a);if(!k||!T)return;let H=Ul(T,Ni(a,T)),R=(ne,P)=>{let me=k.querySelector(`[data-bench-slot="${ne}"]`);me&&me.textContent!==P&&(me.textContent=P)};R("progress-count",`${c(H.completed)} / ${c(H.total)} \u984C`),R("progress-percent",`${H.progress.toFixed(1)}%`),R("progress-eta",Gl(H.etaMs)),R("progress-rate",H.ratePerMin===null?"\u901F\u5EA6\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u7D04 ${H.ratePerMin.toFixed(1)} \u984C\uFF0F\u5206`),R("progress-elapsed",`\u5DF2\u57F7\u884C ${Se(H.elapsedMs)}`),R("progress-average",H.averageMs===null?"\u5E73\u5747\uFF1A\u8A08\u7B97\u4E2D\u2026":`\u5E73\u5747 ${Se(H.averageMs)}\uFF0F\u984C`),R("progress-state",T.status==="stopping"?"\u6B63\u5728\u505C\u6B62":"\u57F7\u884C\u4E2D");let D=k.querySelector('[data-bench-slot="progress-bar"]');D&&(D.setAttribute("aria-valuenow",H.progress.toFixed(1)),D.classList.toggle("is-waiting",H.completed===0));let ae=k.querySelector('[data-bench-slot="progress-fill"]');ae&&(ae.style.width=`${H.progress.toFixed(2)}%`)},l=N=>{let k=N.querySelector("[data-bench-actions]");if(!k)return;let T=un(a),H=T?`${T.run_id}:${T.status}`:"";k.dataset.signature!==H&&(k.dataset.signature=H,k.innerHTML=zl(T))},d=N=>{let k=N.querySelector("[data-bench-live-wrap]");if(!k)return;let T=un(a),H=T?`${T.run_id}:${T.status}:${T.total_cases}`:"";k.dataset.signature!==H&&(k.dataset.signature=H,k.innerHTML=T?Ql(T,Ni(a,T)):"")},u=N=>{let k=N.querySelector("[data-bench-runs]");if(!k)return;let T=a.runs||[],H=[...k.querySelectorAll("[data-run-id]")].map(D=>D.dataset.runId),R=T.map(D=>D.run_id);if(H.join("|")!==R.join("|")){k.innerHTML=T.length?T.map(D=>Bl(D,a.selectedRun?.run_id===D.run_id)).join(""):'<div class="qb-empty">\u5C1A\u7121 benchmark \u57F7\u884C\u7D00\u9304\u3002</div>';return}for(let D of T){let ae=k.querySelector(`[data-run-id="${D.run_id}"]`);if(!ae)continue;ae.classList.toggle("is-active",a.selectedRun?.run_id===D.run_id);let ne=ae.querySelector('[data-bench-slot="run-label"]');ne&&ne.textContent!==(D.label||"RAG Benchmark")&&(ne.textContent=D.label||"RAG Benchmark");let P=ae.querySelector('[data-bench-slot="run-status"]');P&&P.dataset.status!==(D.status||"")&&(P.dataset.status=D.status||"",P.innerHTML=or(D.status));let me=ae.querySelector('[data-bench-slot="run-completed"]');if(me){let Pe=`${c(D.completed_cases||0)} / ${c(D.total_cases||0)} \u984C`;me.textContent!==Pe&&(me.textContent=Pe)}let le=ae.querySelector('[data-bench-slot="run-scores"]'),qe=Dl(D);le&&le.dataset.signature!==qe&&(le.dataset.signature=qe,le.innerHTML=Ol(D))}},v=N=>{let k=a.selectedRun;if(!k)return;let T=N.querySelector(`.bench-detail[data-run-id="${k.run_id}"]`);if(!T)return;let H=T.querySelector("[data-bench-detail-actions]");if(H){let le=`${k.status||""}:${k.run_id}`;H.dataset.signature!==le&&(H.dataset.signature=le,H.innerHTML=Hl(k))}let R=T.querySelector('[data-bench-detail="metrics"]');if(R){let le=JSON.stringify(k.summary||{});R.dataset.signature!==le&&(R.dataset.signature=le,R.innerHTML=Pl(k.summary||{}))}let D=T.querySelector('[data-bench-detail="stages"]');if(D){let le=JSON.stringify((k.summary||{}).stages||{});D.dataset.signature!==le&&(D.dataset.signature=le,D.innerHTML=Il(k.summary||{}))}let ae=T.querySelector("[data-bench-cases]");if(!ae)return;let ne=k.cases||[];if(!ne.length)return;let P=ae.querySelector(".notice");P&&P.remove();let me=new Map([...ae.querySelectorAll("details.bench-case")].map(le=>[Number(le.dataset.resultId),le]));for(let le of ne){let qe=a.history[le.fingerprint]||[],Pe=ji(le,qe),Ee=me.get(Number(le.id));if(!Ee){ae.insertAdjacentHTML("beforeend",Fl(le,qe)),Ee=ae.lastElementChild,Ee&&(Ee._benchSignature=Pe);continue}if(Ee._benchSignature===Pe||!a.forcedCaseIds.delete(Number(le.id))&&Ee.contains(document.activeElement))continue;let ye=Ee.open;Ee.innerHTML=Ei(le,qe),Ee.open=ye,Ee._benchSignature=Pe}},h=()=>{un(a)?a.tickTimer||(a.tickTimer=window.setInterval(o,1e3)):a.tickTimer&&(window.clearInterval(a.tickTimer),a.tickTimer=null)},b=()=>{let N=s();N&&(l(N),d(N),u(N),v(N),o(),h())},p=N=>{let k=a.selectedRun;if(!k)return;let T=N.querySelector('[data-bench-detail="metrics"]');T&&(T.dataset.signature=JSON.stringify(k.summary||{}));let H=N.querySelector('[data-bench-detail="stages"]');H&&(H.dataset.signature=JSON.stringify((k.summary||{}).stages||{}));let R=N.querySelector("[data-bench-cases]");if(!R)return;let D=new Map((k.cases||[]).map(ae=>[Number(ae.id),ae]));for(let ae of R.querySelectorAll("details.bench-case")){let ne=D.get(Number(ae.dataset.resultId));ne&&(ae._benchSignature=ji(ne,a.history[ne.fingerprint]||[]))}},m=(N=!1)=>{let k=s();if(!k)return;let T=i();if(!N&&a.renderSignature===T){b();return}a.renderSignature=T,a.forcedCaseIds.clear(),k.innerHTML=vp(a),p(k),b()},y=async({refreshAll:N=!1,runs:k=null}={})=>{if(a.loading){a.loadAgain=!0,a.pendingRefreshAll=a.pendingRefreshAll||N;return}a.loading=!0;try{if(!a.referenceLoaded||N){let[P,me]=await Promise.all([B.benchmarkModels(),B.benchmarkSuites()]);a.models=P,a.suites=me.suites||[],a.indexVersion=P.index_version,a.referenceLoaded=!0,!a.selectedSuiteId&&a.suites.length&&(a.selectedSuiteId=a.suites[0].id),a.config.embedding_model||(a.config.embedding_model=P.models?.embedding?.[0]||""),a.config.llm_model||(a.config.llm_model=P.models?.llm?.[0]||""),a.config.judge_model||(a.config.judge_model=(P.models?.llm||[]).find(le=>le!==a.config.llm_model)||"")}let T=k?{runs:k}:await B.benchmarkRuns(30);a.runs=T.runs||[];let H=a.activeRunId,R=a.runs.find(P=>ir(P.status))||null;a.activeRunId=R?.run_id||"";let D=a.selectedRun?.run_id||"";D||(D=R?.run_id||a.runs[0]?.run_id||"");let ae=!!(a.selectedRun&&H&&a.selectedRun.run_id===H);D&&(!a.selectedRun||a.selectedRun.run_id!==D||D===R?.run_id||ae)?a.selectedRun=await B.benchmarkRun(D,!0):D||(a.selectedRun=null),a.loaded=!0,m()}catch(T){if(!a.loaded){a.renderSignature="";let H=s();H&&(H.innerHTML=Be({tone:"danger",title:"Benchmark \u8CC7\u6599\u8B80\u53D6\u5931\u6557",text:r(T.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")}))}}finally{if(a.loading=!1,a.loadAgain){let T=a.pendingRefreshAll;a.loadAgain=!1,a.pendingRefreshAll=!1,y({refreshAll:T})}}},_=()=>{a.refreshStream||(a.refreshStream=Dt("benchmark",(N,k)=>{a.loading||y({runs:k?.snapshot?.runs||null})}))},x=async N=>{try{a.selectedRun=await B.benchmarkRun(N,!0),m()}catch(k){A(k.message||"\u8B80\u53D6 benchmark run \u5931\u6557\u3002","danger")}},L=async N=>{!a.labelTouched&&N.elements.label&&(N.elements.label.value=Cs());let k=n(N);a.config=k;let T=Number(N.elements.suite_id?.value||0);if(!T){A("\u8ACB\u5148\u9078\u64C7 benchmark \u984C\u5EAB\u3002","warn");return}try{await B.startBenchmarkRun({suite_id:T,config:k,actor:"anonymous"}),A("Benchmark \u5DF2\u555F\u52D5\u3002","ok"),a.selectedRun=null,a.config.label=Cs(),a.labelTouched=!1,await y()}catch(H){A(H.message||"Benchmark \u555F\u52D5\u5931\u6557\u3002","danger",8e3)}},w=async N=>{try{await B.stopBenchmarkRun(N),A("\u5DF2\u9001\u51FA\u505C\u6B62\u8A0A\u865F\u3002","info"),await y()}catch(k){A(k.message||"\u505C\u6B62\u5931\u6557\u3002","danger")}},C=async N=>{let k=Number(N.dataset.resultId||0),T=new FormData(N),H={};for(let R of["correctness","grounding","citation","clarity","overall"]){let D=Number(T.get(`score_${R}`));Number.isFinite(D)&&(H[R]=D)}try{await B.reviewBenchmarkResult(k,{reviewer:"anonymous",scores:H,comment:String(T.get("comment")||"")}),A("\u4EBA\u5DE5\u8A55\u5206\u5DF2\u5132\u5B58\u3002","ok"),a.selectedRun&&(a.selectedRun=await B.benchmarkRun(a.selectedRun.run_id,!0),a.forcedCaseIds.add(k)),m()}catch(R){A(R.message||"\u4EBA\u5DE5\u8A55\u5206\u5132\u5B58\u5931\u6557\u3002","danger")}},F=async N=>{if(N)try{let k=await B.benchmarkFingerprintHistory(N,50);a.history[N]=k.cases||[];let T=a.selectedRun,H=s();if(!T||!H)return;let R=(T.cases||[]).filter(D=>D.fingerprint===N);for(let D of R){let ae=H.querySelector(`details.bench-case[data-result-id="${D.id}"]`);if(!ae)continue;let ne=ae.open;ae.innerHTML=Ei(D,a.history[N]),ae.open=ne,ae._benchSignature=ji(D,a.history[N])}}catch(k){A(k.message||"\u540C\u984C\u6B77\u53F2\u8B80\u53D6\u5931\u6557\u3002","danger")}},E=async N=>{let k=N.target.closest("[data-bench-action]");if(!k)return;let T=k.dataset.benchAction;T==="open-run"?await x(k.dataset.runId||""):T==="stop"?await w(k.dataset.runId||""):T==="fingerprint-history"&&await F(k.dataset.fingerprint||"")},Z=async N=>{let k=N.target.closest("[data-bench-form]");k&&(N.preventDefault(),k.dataset.benchForm==="run"?await L(k):k.dataset.benchForm==="human"&&await C(k))},se=N=>{N&&(N.elements.label&&N.elements.label.value!==a.config.label&&(a.labelTouched=!0),a.config=n(N),N.elements.suite_id&&(a.selectedSuiteId=Number(N.elements.suite_id.value)||a.selectedSuiteId))},W=N=>{let k=N.target.closest('[data-bench-form="run"]');k&&se(k)};return e.addEventListener("click",E),e.addEventListener("submit",Z),e.addEventListener("input",W),e.addEventListener("change",W),{show(){if(t&&t("benchmark"),!a.labelTouched){a.config.label=Cs();let N=s()?.querySelector('input[name="label"]');N&&(N.value=a.config.label)}_(),y({refreshAll:!a.referenceLoaded})},refresh(){return _(),y({refreshAll:!0})},destroy(){e.removeEventListener("click",E),e.removeEventListener("submit",Z),e.removeEventListener("input",W),e.removeEventListener("change",W),a.refreshStream&&a.refreshStream(),a.refreshStream=null,a.tickTimer&&window.clearInterval(a.tickTimer)}}}var Hi={};Ra(Hi,{exportCsv:()=>mr,exportableResult:()=>gr,render:()=>em,renderReport:()=>dr,reportError:()=>pr,reportLoading:()=>pn});var Ci=["law","judgment","schema"],ec=[10,25,50,100],Vl=500,hp=["law_name","law_level","law_category","law_modified_date","article_count"],$p=["jid","court_normalized","title","jdate","matched_laws","citation_count"],yp={A:"\u689D\u6587",C:"\u7AE0\u7BC0"};function ur(e){return e?.label||e?.id||"\u8CC7\u6599\u5EAB"}function lr(e,t){let a={};for(let s of e.fields||[]){let n=s.type==="checkbox"?!1:s.type==="multiselect"?[]:"",i=s.default===void 0?n:s.default;a[s.key]=Array.isArray(i)?[...i]:i}return{values:a,page:1,pageSize:t,result:null,sort:null,columnFilters:{},fuzzyTerms:[]}}function wp(e,t){let a=e.visibleWhen;if(!a)return!0;for(let[s,n]of Object.entries(a))if(Array.isArray(n)&&!n.map(String).includes(String(t[s]??"")))return!1;return!0}function Fi(e,t){return(e.fields||[]).filter(a=>wp(a,t))}function _p(e,t){return`filter-${e.id}-${t}`}function vs(e){return e==null?"":r(String(e))}function Ri(e,t,a){let s=a[t.key],n=_p(e,t.key),i=t.help?`<span class="field-help">${r(t.help)}</span>`:"";if(t.type==="checkbox")return`<div class="field">
      <label class="checkbox-field" for="${n}">
        <input type="checkbox" id="${n}" name="${r(t.key)}" ${s?"checked":""} />
        <span class="checkbox-copy">
          <strong>${r(t.label)}</strong>
          ${t.help?`<span>${r(t.help)}</span>`:""}
        </span>
      </label>
    </div>`;let o=`<label class="field-label" for="${n}">
      <span>${r(t.label)}</span>
      <span class="field-tag">${r(t.key)}</span>
    </label>`;if(t.type==="select"){let l=(t.options||[]).map(d=>`<option value="${vs(d.value)}" ${String(d.value)===String(s??"")?"selected":""}>${r(d.label??d.value)}</option>`).join("");return`<div class="field">${o}
      <select class="select" id="${n}" name="${r(t.key)}">${l}</select>
      ${i}
    </div>`}if(t.type==="multiselect"){let l=new Set((Array.isArray(s)?s:[]).map(String)),d=(t.options||[]).map(u=>`<label class="multi-option">
          <input type="checkbox" name="${r(t.key)}" value="${vs(u.value)}" ${l.has(String(u.value))?"checked":""} />
          <span>${r(u.label??u.value)}</span>
        </label>`).join("");return`<div class="field">${o}
      <div class="multi-select">${d}</div>
      ${i}
    </div>`}return t.type==="number"?`<div class="field">${o}
      <input class="input" type="number" id="${n}" name="${r(t.key)}"
        value="${vs(s)}"
        ${t.min!==void 0?`min="${t.min}"`:""}
        ${t.max!==void 0?`max="${t.max}"`:""}
        step="${t.step??1}"
        placeholder="${vs(t.placeholder||"")}" />
      ${i}
    </div>`:t.type==="date"?`<div class="field">${o}
      <input class="input" type="date" id="${n}" name="${r(t.key)}"
        value="${vs(s)}" />
      ${i}
    </div>`:`<div class="field">${o}
    <input class="input" type="text" id="${n}" name="${r(t.key)}"
      value="${vs(s)}"
      placeholder="${vs(t.placeholder||"")}" />
    ${i}
  </div>`}function Wl(e,t,{focusTable:a=!1}={}){let s=Fi(e,t.values),n=[];for(let i=0;i<s.length;i+=1){let o=s[i],l=s[i+1];o.type==="date"&&l&&l.type==="date"?(n.push(`<div class="field-row">${Ri(e,o,t.values)}${Ri(e,l,t.values)}</div>`),i+=1):n.push(Ri(e,o,t.values))}return`<form id="data-filter-form" autocomplete="off">
    <div class="filter-block">
      <div class="filter-head">
        <span class="filter-title">Metadata \u689D\u4EF6</span>
        <button class="filter-reset" type="button" data-action="reset">\u91CD\u8A2D</button>
      </div>
      <div class="filter-fields">${n.join("")}</div>
    </div>
    <div class="sidebar-actions">
      <button class="btn btn-primary" type="submit" id="run-query" ${a?'data-focus-table="true"':""}>
        ${f("search",15)}<span>\u57F7\u884C\u67E5\u8A62</span>
      </button>
    </div>
  </form>`}function cr(e,t,a){let s={...a.values};for(let n of Fi(t,s))if(n.type==="checkbox"){let i=e.querySelector(`[name="${n.key}"]`);s[n.key]=!!i?.checked}else if(n.type==="multiselect")s[n.key]=Array.from(e.querySelectorAll(`[name="${n.key}"]:checked`)).map(i=>i.value);else{let i=e.querySelector(`[name="${n.key}"]`);s[n.key]=i?i.value:""}return s}function tc(e,t){let a={};for(let s of Fi(e,t.values)){let n=t.values[s.key];s.type==="checkbox"?a[s.key]=!!n:s.type==="multiselect"?a[s.key]=Array.isArray(n)?n:[]:s.type==="number"?a[s.key]=n===""||n===null?"":Number(n):a[s.key]=n??""}return a}function Pi(e,t){let a=tc(e,t);return Array.isArray(t.fuzzyTerms)&&t.fuzzyTerms.length&&(a.keywords=[...t.fuzzyTerms]),(e.id==="postgres"||e.id==="parquet")&&t.sort?.key&&(a.sort=`${t.sort.key}:${t.sort.direction}`,a.schema_preview=!0),t.columnFilters&&Object.keys(t.columnFilters).length>0&&(a.column_filters=t.columnFilters),a}function kp(e){if(e.status==="operational")return"";let t=e.status==="unavailable"?"danger":e.status==="degraded"?"warn":"info";return`<div class="sidebar-notice">${Be({tone:t,title:`${ur(e)} ${ua(e.status).label}`,text:r(e.detail||"\u76EE\u524D\u7121\u6CD5\u4F7F\u7528\u9019\u500B\u8CC7\u6599\u4F86\u6E90\u3002")})}</div>`}function Sp(e,t){return`<label class="field data-source-field">
    <span class="field-label">\u8CC7\u6599\u4F86\u6E90</span>
    <select class="select" name="database">
      ${e.map(a=>{let s=ua(a.status);return`<option value="${r(a.id)}" ${a.id===t?"selected":""}>${r(a.label)} \xB7 ${r(s.label)}</option>`}).join("")}
    </select>
  </label>`}function xp(e,t,a){if(t.id!=="postgres"&&t.id!=="parquet")return"";let s=Array.isArray(a.fuzzyTerms)?a.fuzzyTerms:[],n=e==="law"?"Fuzzy \u6CD5\u898F\uFF0F\u547D\u4EE4":"Fuzzy \u5224\u6C7A",i=e==="law"?"\u8F38\u5165\u6CD5\u898F\u540D\u7A31\u6216\u76F8\u8FD1\u5B57\u2026":"\u8F38\u5165\u6CD5\u9662\u3001\u6848\u865F\u3001\u6848\u7531\u6216\u76F8\u8FD1\u5B57\u2026";return`<div class="data-fuzzy" data-data-fuzzy data-fuzzy-kind="${e}">
    <div class="data-fuzzy-head">
      <span class="filter-title">${n}</span>
      <span class="field-tag">\u591A\u689D\u4EF6 AND</span>
    </div>
    <div class="data-fuzzy-row">
      <div class="data-fuzzy-values">
        ${s.length?s.map(o=>`<span class="chip data-fuzzy-chip">${r(o)}<button class="data-fuzzy-remove" type="button" data-action="remove-fuzzy-term" data-term="${r(o)}" aria-label="\u79FB\u9664 ${r(o)}">${f("x",9)}</button></span>`).join(""):`<span class="data-fuzzy-placeholder">${i}</span>`}
      </div>
      <button class="data-fuzzy-add" type="button" data-action="open-fuzzy" aria-label="\u52A0\u5165 fuzzy \u689D\u4EF6" aria-haspopup="listbox">${f("plus",13)}</button>
    </div>
    <div class="data-fuzzy-popover" data-data-fuzzy-popover hidden>
      <input class="input" type="search" data-data-fuzzy-search placeholder="${i}" autocomplete="off" />
      <div class="data-fuzzy-results" data-data-fuzzy-results role="listbox" aria-live="polite"></div>
    </div>
  </div>`}function Ii(e,t,a=""){let s=Array.isArray(e.tables)?e.tables:[],n=s.length?s.map(i=>`<button class="schema-item ${String(i.id)===String(a||"")?"is-selected":""}" type="button"
            data-action="select-schema-table"
            data-table-id="${r(i.id)}">
            <span class="schema-item-top">
              <span class="schema-item-name">${r(i.label||i.id)}</span>
              <span class="schema-item-action">${e.id==="qdrant"?"\u6AA2\u8996":"\u9810\u89BD"}</span>
            </span>
            <span class="schema-item-id mono">${r(i.id)}</span>
            <span class="schema-item-desc">${r(i.description||"")}</span>
          </button>`).join(""):'<div class="report-empty-inline">\u9019\u500B\u8CC7\u6599\u5EAB\u6C92\u6709\u53EF\u986F\u793A\u7684\u8CC7\u6599\u8868\u3002</div>';return`<div class="schema-panel">
    <div class="filter-head">
      <span class="filter-title">${r(t||"\u8CC7\u6599\u8868")} \xB7 Schema</span>
      <span class="field-tag">${r(e.label||e.id)}</span>
    </div>
    <div class="schema-list">${n}</div>
    <div class="sidebar-note">\u9EDE\u9078\u8CC7\u6599\u8868\uFF0C\u5728\u53F3\u5074\u9810\u89BD\u6B04\u4F4D\u540D\u7A31\u3001\u524D 10 \u7B46\u8CC7\u6599\u8207\u7E3D\u7B46\u6578\u3002</div>
  </div>`}function Ap(e){return{postgres:"PostgreSQL \u67E5\u8A62\u4F7F\u7528\u53C3\u6578\u5316\u689D\u4EF6\u8207\u5206\u9801\uFF0C\u50C5\u8B80\u53D6\u8CC7\u6599\u3002",parquet:"Parquet \u67E5\u8A62\u76F4\u63A5\u6383\u63CF\u76EE\u524D\u6700\u65B0\u7684\u5FEB\u7167\uFF1B\u52FE\u9078\u539F\u59CB JSON \u6703\u589E\u52A0\u56DE\u50B3\u91CF\u8207\u6E32\u67D3\u6642\u9593\u3002",qdrant:"Qdrant \u4EE5 embedding \u76F8\u4F3C\u5EA6\u6AA2\u7D22\u5224\u6C7A\uFF1B\u9700\u8981\u5148\u5B8C\u6210\u5411\u91CF\u7D22\u5F15\u3002\u6AA2\u7D22\u7D50\u679C\u53EA\u5305\u542B\u7D22\u5F15\u4E2D\u5BE6\u969B\u5B58\u5728\u7684\u5224\u6C7A\uFF0C\u4E0D\u6703\u7522\u751F\u865B\u69CB\u8CC7\u6599\u3002",indexeddb:"IndexedDB \u53EA\u5728\u9019\u500B\u700F\u89BD\u5668\u5167\u67E5\u8A62\uFF0C\u4E0D\u6703\u7D93\u904E\u4F3A\u670D\u5668\uFF1B\u6E05\u9664\u7DB2\u7AD9\u8CC7\u6599\u5F8C\u7D00\u9304\u6703\u6D88\u5931\u3002"}[e.id]||r(e.detail||"")}function qp(e){return`<div class="report-empty">
    ${_t({iconName:"table",title:"\u67E5\u8A62\u5831\u8868\u6703\u986F\u793A\u5728\u9019\u88E1",text:r({postgres:"\u4F7F\u7528\u5DE6\u5074 fuzzy \u67E5\u8A62\u52A0\u5165\u6CD5\u898F\u6216\u5224\u6C7A\u689D\u4EF6\uFF0C\u518D\u8996\u9700\u8981\u5C55\u958B\u9032\u968E metadata \u689D\u4EF6\u3002",parquet:"\u4F7F\u7528\u5DE6\u5074 fuzzy \u67E5\u8A62\u52A0\u5165\u689D\u4EF6\uFF0C\u76F4\u63A5\u6383\u63CF\u539F\u59CB Parquet\uFF1B\u53EF\u5C55\u958B\u9032\u968E\u689D\u4EF6\u8ABF\u6574\u6B04\u4F4D\u3002",qdrant:"\u8F38\u5165\u8A9E\u610F\u67E5\u8A62\u5F8C\uFF0C\u4EE5 embedding \u76F8\u4F3C\u5EA6\u6AA2\u7D22\u5DF2\u5EFA\u7ACB\u5411\u91CF\u7D22\u5F15\u7684\u5224\u6C7A\uFF1B\u672A\u7D22\u5F15\u6642\u6703\u660E\u78BA\u986F\u793A\u72C0\u614B\u3002",indexeddb:"\u67E5\u8A62\u5B58\u5728\u9019\u500B\u700F\u89BD\u5668\u7684\u63D0\u554F\u7D00\u9304\u8207\u8A2D\u5B9A\uFF0C\u4E0D\u9700\u8981\u4F3A\u670D\u5668\u3002"}[e.id]||"\u8A2D\u5B9A\u689D\u4EF6\u5F8C\u57F7\u884C\u67E5\u8A62\u3002")})}
    <div class="query-hint-grid">
      <div class="query-hint">
        <strong>01 \xB7 \u9078\u64C7\u529F\u80FD</strong>
        <span>\u5DE6\u5074\u5207\u63DB\u67E5\u8A62\u6CD5\u898F\u547D\u4EE4\u3001\u67E5\u8A62\u5224\u6C7A\u6216\u8CC7\u6599\u5EAB Schema\u3002</span>
      </div>
      <div class="query-hint">
        <strong>02 \xB7 \u52A0\u5165 fuzzy \u689D\u4EF6</strong>
        <span>\u8F38\u5165\u76F8\u8FD1\u5B57\u4E26\u5F9E suggestion \u9078\u64C7\uFF0C\u6309 + \u53EF\u52A0\u5165\u591A\u500B\u689D\u4EF6\uFF08AND\uFF09\u3002</span>
      </div>
      <div class="query-hint">
        <strong>03 \xB7 \u6AA2\u8996\u7D50\u679C</strong>
        <span>\u53F3\u5074\u7522\u751F\u6458\u8981\u3001\u5206\u5E03\u3001\u5BE6\u969B\u67E5\u8A62\u8A9E\u53E5\u8207\u53EF\u532F\u51FA\u7684\u8CC7\u6599\u8868\u3002</span>
      </div>
    </div>
  </div>`}function pn(e){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUERY REPORT</div>
        <div class="report-title">${r(ur(e))} \u67E5\u8A62\u4E2D</div>
        <div class="report-sub">\u6B63\u5728\u5957\u7528 metadata \u689D\u4EF6\u4E26\u6574\u7406\u5831\u8868\u2026</div>
      </div>
      <span class="spinner" aria-hidden="true"></span>
    </div>
    <div class="report-loading">
      <div class="skeleton skeleton-line" style="width:94%"></div>
      <div class="skeleton skeleton-line" style="width:82%"></div>
      <div class="skeleton skeleton-line" style="width:88%"></div>
      <div class="skeleton skeleton-line" style="width:56%;margin-bottom:0"></div>
    </div>
  </div>`}function pr(e,t){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUERY REPORT</div>
        <div class="report-title">${r(ur(t))} \u67E5\u8A62\u5931\u6557</div>
        <div class="report-sub">\u8ACB\u6C42\u672A\u5B8C\u6210\uFF0C\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63A8\u6E2C\u8CC7\u6599\u3002</div>
      </div>
    </div>
    <div class="report-section">
      ${Be({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u67E5\u8A62\u7D50\u679C",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-action="retry">
          ${f("refresh",14)}<span>\u91CD\u8A66</span>
        </button>
      </div>
    </div>
  </div>`}function Lp(e){if(!e.length)return'<div class="report-empty-inline">\u9019\u6B21\u67E5\u8A62\u6C92\u6709\u53EF\u5448\u73FE\u7684\u5206\u5E03\u8CC7\u6599\u3002</div>';let t=Math.max(...e.map(a=>Number(a.value)||0),1);return`<div class="distribution">
    ${e.map(a=>{let s=Number(a.value)||0,n=Math.max(1.5,s/t*100);return`<div class="dist-row">
          <span class="dist-label" title="${r(a.label||"\u672A\u5206\u985E")}">${r(a.label||"\u672A\u5206\u985E")}</span>
          <span class="dist-track"><span class="dist-bar" style="width:${n.toFixed(1)}%"></span></span>
          <span class="dist-value">${c(s)}</span>
        </div>`}).join("")}
  </div>`}function ac(e){return e&&(e.database==="postgres"||e.database==="parquet")&&e.table==="law_documents"}function Mp(e){return e&&(e.database==="postgres"||e.database==="parquet")&&e.table==="judgment_documents"}function Tp(e){return e&&e.database==="qdrant"&&String(e.table||"").startsWith("judgment")}function jp(e){let t=e._jid||e.jid;return t?`<button class="law-link judgment-link" type="button" data-action="open-judgment"
    data-jid="${r(String(t))}"
    title="\u6AA2\u8996\u300C${r(String(t))}\u300D\u7684\u5224\u6C7A\u539F\u6587">${r(String(t))}${f("chevronRight",12,"law-link-icon")}</button>`:"\u2014"}var Ep={jid:"jid",court:"court",court_normalized:"court",title:"title",jdate:"jdate",matched_laws:"matched_laws",citation_count:"citation_count",full_text_length:"full_text_length"};function Np(e,t,a,s=!1,n=!0,i=!1){let o=s?e.key:e.label||e.key,l=n?t?Ep[e.key]||e.key:i?e.key:null:null;if(!l)return`<th scope="col">${r(o)}</th>`;let d=a?.key===l,u=d?a.direction:null,v=u==="asc"?"ascending":u==="desc"?"descending":"none",h=u==="asc"?"\u2191":u==="desc"?"\u2193":"\u2195";return`<th scope="col" aria-sort="${v}">
    <button class="table-sort${d?" is-active":""}" type="button"
      data-action="sort-column" data-sort-key="${r(l)}"
      title="\u4F9D${r(o)}\u6392\u5E8F">
      <span>${r(o)}</span>
      <span class="table-sort-icon" aria-hidden="true">${h}</span>
    </button>
  </th>`}function Cp(e,t){if(!ac(e)||!t)return null;let a=t._law_key||t.law_name;if(!a)return null;let s=e.meta?.dataset,n=t._law_source_type||(s&&s!=="all"?s:"");return{lawKey:String(a),sourceType:String(n||""),lawName:String(t.law_name||"")}}function Rp(e,t,a){let s=e[t.key];return s==null||s===""?"\u2014":`<button class="law-link" type="button" data-action="open-law"
    data-law-key="${r(a.lawKey)}"
    data-law-source="${r(a.sourceType)}"
    data-law-name="${r(a.lawName)}"
    title="\u6AA2\u8996\u300C${r(String(s))}\u300D\u7684\u5B8C\u6574\u6CD5\u898F\u5831\u8868">${r(String(s))}${f("chevronRight",12,"law-link-icon")}</button>`}function sc(e,{useColumnKeys:t=!1,sortable:a=!0,sortableAll:s=!1,searchValues:n=null,compact:i=!1}={}){let o=Array.isArray(e.columns)?e.columns:[],l=Array.isArray(e.rows)?e.rows:[],d=(e.page-1)*e.page_size,u=ac(e),v=Mp(e),h=Tp(e),b=e.meta?.sort||null,p=n?`<tr class="schema-search-row">
        <th scope="col" class="cell-index-head"></th>
        ${o.map(m=>`<th scope="col">
              <div class="schema-search-wrap">
                <input class="schema-search-input" type="search"
                  data-schema-search="${r(m.key)}"
                  value="${r(String(n[m.key]??""))}"
                  placeholder="\u641C\u5C0B ${r(m.key)}"
                  autocomplete="off" />
              </div>
            </th>`).join("")}
      </tr>`:"";return o.length?l.length?`<div class="report-table-head">
      <span class="report-section-title">\u8CC7\u6599\u5217</span>
      <span class="muted" style="font-size:11px">${c(l.length)} rows \xB7 \u7B2C ${e.page} \u9801${u?" \xB7 \u9EDE\u9078\u6CD5\u898F\u540D\u7A31\u53EF\u6AA2\u8996\u5B8C\u6574\u689D\u6587":v?" \xB7 \u9EDE\u9078\u6848\u865F\u53EF\u6AA2\u8996\u5224\u6C7A\u539F\u6587 \xB7 \u6B04\u4F4D\u6A19\u984C\u53EF\u6392\u5E8F":h?" \xB7 \u9EDE\u9078\u6848\u865F\u53EF\u6AA2\u8996\u5224\u6C7A\u539F\u6587 \xB7 \u4F9D\u76F8\u4F3C\u5EA6\u6392\u5E8F":""}</span>
    </div>
    <div class="table-wrap">
      <table class="data-table${i?" is-compact":""}">
        <thead>${p}<tr>
          <th scope="col" class="cell-index-head">#</th>
          ${o.map(m=>Np(m,v,b,t,a,s)).join("")}
        </tr></thead>
        <tbody>
          ${l.map((m,y)=>`<tr>
                <td class="cell-mono cell-empty cell-index">${d+y+1}</td>
                ${o.map(_=>{if((v||h)&&_.key==="jid")return`<td class="cell-jid">${jp(m)}</td>`;let x=u&&_.key==="law_name"?Cp(e,m):null;if(x)return`<td>${Rp(m,_,x)}</td>`;let w={date:"cell-date",datetime:"cell-datetime",duration:"cell-duration",number:"cell-number"}[_.type];return`<td${w?` class="${w}"`:""}>${On(m[_.key],_.type||"text")}</td>`}).join("")}
              </tr>`).join("")}
        </tbody>
      </table>
    </div>`:`<div class="report-table-head">
        <span class="report-section-title">\u8CC7\u6599\u5217</span>
        <span class="muted" style="font-size:11px">0 rows</span>
      </div>
      ${_t({iconName:"filter",title:"\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u8CC7\u6599",text:"\u653E\u5BEC\u65E5\u671F\u5340\u9593\u3001\u964D\u4F4E\u689D\u6587\u6578\u4E0B\u9650\uFF0C\u6216\u6E05\u9664\u95DC\u9375\u5B57\u5F8C\u518D\u8A66\u4E00\u6B21\u3002"})}`:`<div class="report-table-head">
      <span class="report-section-title">\u8CC7\u6599\u5217</span>
      <span class="muted" style="font-size:11px">\u6B64\u8CC7\u6599\u4F86\u6E90\u6C92\u6709\u8868\u683C\u6B04\u4F4D</span>
    </div>`}function Pp(e){let t=Number(e.total)||0,a=Number(e.page_size)||25,s=Number(e.page)||1,n=Math.max(1,Math.ceil(t/a)),i=t?(s-1)*a+1:0,o=Math.min(s*a,t);return`<div class="pagination-bar">
    <div class="pagination-info">
      \u7B2C <strong>${s}</strong> / ${n} \u9801 \xB7
      \u986F\u793A ${c(i)}\u2013${c(o)} / ${c(t)} \u7B46
    </div>
    <div class="pagination-actions">
      <label class="page-size">\u6BCF\u9801
        <select class="select" data-page-size aria-label="\u6BCF\u9801\u7B46\u6578">
          ${ec.map(l=>`<option value="${l}" ${l===a?"selected":""}>${l}</option>`).join("")}
        </select>
      </label>
      <button class="page-btn" type="button" data-action="prev-page" ${s<=1?"disabled":""} aria-label="\u4E0A\u4E00\u9801">${f("chevronLeft",13)}</button>
      <span class="page-btn" aria-hidden="true">${s}</span>
      <button class="page-btn" type="button" data-action="next-page" ${s>=n?"disabled":""} aria-label="\u4E0B\u4E00\u9801">${f("chevronRight",13)}</button>
    </div>
  </div>`}function nc(e){return!Array.isArray(e)||!e.length?"":`<div class="warnings">${e.map(t=>`<div class="warning-line">${r(t)}</div>`).join("")}</div>`}function dr(e){let t=Array.isArray(e.rows)?e.rows:[],a=Array.isArray(e.columns)?e.columns:[],s=Array.isArray(e.summary)?e.summary:[],n=Array.isArray(e.distribution)?e.distribution:[],i=Number(e.total)||0,o=e.query_text||"",l=e.database||"",d=e.status||"ok",u=e.meta?.table_label||e.table||e.label||"query result";return`<div class="report-card" data-database="${r(l)}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUERY REPORT \xB7 ${r(String(l).toUpperCase())}</div>
        <div class="report-title">
          ${r(e.label||l)}
          ${Oe(d)}
          <span class="chip">${r(u)}</span>
        </div>
        <div class="report-sub">
          ${c(i)} \u7B46\u7B26\u5408 \xB7
          ${Se(e.duration_ms)} \xB7
          ${r(String(l).toUpperCase())} / ${r(String(e.table||"\u2014"))}
        </div>
      </div>
      <div class="report-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-csv" ${t.length?"":"disabled"}>${f("download",14)}<span>CSV</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-json" ${t.length?"":"disabled"}>${f("file",14)}<span>JSON</span></button>
      </div>
    </div>

    ${e.message?`<div class="report-alert">${Be({tone:d==="not_configured"?"info":d==="danger"?"danger":"warn",title:"\u8CC7\u6599\u4F86\u6E90\u63D0\u793A",text:r(e.message)})}</div>`:""}

    ${s.length?`<div class="summary-strip">
            ${s.slice(0,4).map(v=>`<div class="summary-item">
                  <div class="summary-label">${r(v.label)}</div>
                  <div class="summary-value">${r(v.value)}</div>
                </div>`).join("")}
          </div>`:""}

    <div class="report-grid">
      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u7D50\u679C\u5206\u5E03</span>
          <span class="muted" style="font-size:10.5px">${n.length} groups</span>
        </div>
        ${Lp(n)}
      </div>
      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u5BE6\u969B\u67E5\u8A62\u8A9E\u53E5</span>
          <span class="muted" style="font-size:10.5px">${r(e.database==="indexeddb"?"client-side":"read-only")}</span>
        </div>
        <div class="query-box">
          <pre class="query-code">${r(o||"\u2014")}</pre>
          <button class="btn btn-secondary btn-sm btn-copy" type="button" data-action="copy-query">
            ${f("copy",12)}<span>\u8907\u88FD</span>
          </button>
        </div>
        ${nc(e.warnings)}
      </div>
    </div>

    ${a.length||t.length?sc(e,{compact:!0,sortableAll:!0,searchValues:e.meta?.searchable?e.meta.column_filters||{}:null}):""}
    ${i||a.length?Pp({...e,total:i,page:Number(e.page)||1,page_size:Number(e.page_size)||25}):""}
  </div>`}function Kl(e){return`<div class="report-card schema-preview">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SCHEMA PREVIEW</div>
        <div class="report-title">${r(e||"\u8CC7\u6599\u8868")}</div>
        <div class="report-sub">\u6B63\u5728\u8B80\u53D6\u6B04\u4F4D\u8207\u524D 10 \u7B46\u8CC7\u6599\u2026</div>
      </div>
      <span class="spinner" aria-hidden="true"></span>
    </div>
    <div class="report-loading">
      <div class="skeleton skeleton-line" style="width:92%"></div>
      <div class="skeleton skeleton-line" style="width:76%"></div>
      <div class="skeleton skeleton-line" style="width:84%"></div>
    </div>
  </div>`}function Oi(e,t,{columnFilters:a={},searchEnabled:s=!1}={}){let n=Array.isArray(e.columns)?e.columns:[],i=Array.isArray(e.rows)?e.rows:[],o=e.message?`<div class="report-alert">${Be({tone:e.status==="ok"?"info":"warn",title:"\u8CC7\u6599\u4F86\u6E90\u63D0\u793A",text:r(e.message)})}</div>`:"";return`<div class="report-card schema-preview">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SCHEMA PREVIEW \xB7 ${r(String(e.database||"").toUpperCase())}</div>
        <div class="report-title">
          ${r(t||e.table||"\u8CC7\u6599\u8868")}
          ${Oe(e.status||"ok")}
        </div>
        <div class="report-sub">
          ${r(String(e.database||""))} / ${r(String(e.table||"\u2014"))} \xB7 ${n.length} \u6B04\u4F4D \xB7 \u524D ${i.length} \u7B46
        </div>
      </div>
    </div>
    ${o}
    ${sc({...e,page:1,page_size:10},{useColumnKeys:!0,sortable:!0,sortableAll:!0,searchValues:s?a:null})}
    ${nc(e.warnings)}
    <div class="schema-preview-footer">
      <span>\u9810\u89BD\u524D ${c(i.length)} \u7B46</span>
      <strong>\u5171 ${c(e.total)} \u7B46</strong>
    </div>
  </div>`}function Yl(e,t){return`<div class="report-card schema-preview">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SCHEMA PREVIEW</div>
        <div class="report-title">${r(t||"\u8CC7\u6599\u8868")}</div>
        <div class="report-sub">\u7121\u6CD5\u8B80\u53D6\u8CC7\u6599\u8868\u9810\u89BD\u3002</div>
      </div>
    </div>
    ${Be({tone:"danger",title:"\u8B80\u53D6\u5931\u6557",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
  </div>`}function Ip(e){return`<div class="report-empty">
    ${_t({iconName:"table",title:"\u9078\u64C7\u8CC7\u6599\u8868\u9810\u89BD",text:`\u5F9E\u5DE6\u5074 ${ur(e)} \u7684 Schema \u6E05\u55AE\u9EDE\u9078\u8CC7\u6599\u8868\uFF0C\u9019\u88E1\u6703\u986F\u793A\u6B04\u4F4D\u540D\u7A31\u3001\u524D 10 \u7B46\u8CC7\u6599\u8207\u7E3D\u7B46\u6578\u3002`})}
  </div>`}function Di(e){return e.is_current===!0?Oe("ok","\u73FE\u884C"):e.law_abandon_note?Oe("empty","\u5DF2\u5EE2\u6B62"):e.is_current===!1?Oe("empty","\u6B77\u53F2\u7248\u672C"):Oe("not_configured","\u72C0\u614B\u672A\u63D0\u4F9B")}function gt(e,t){return`<div class="law-meta-item">
    <div class="law-meta-label">${r(e)}</div>
    <div class="law-meta-value">${t||"\u2014"}</div>
  </div>`}function hs(e){return e?ya(e):"\u2014"}function Op(e){return e?.meta?.metadata_source==="postgresql"?"PostgreSQL metadata":e?.meta?.metadata_source==="parquet"?"Parquet snapshot":"\u2014"}function Bi(e,t){return t?`<div class="report-section">
    <div class="report-section-head">
      <span class="report-section-title">${r(e)}</span>
    </div>
    <div class="law-text-block">${r(String(t).trim())}</div>
  </div>`:""}function Dp(e,t,{open:a=!1}={}){return t?`<details class="report-section law-disclosure" data-law-history ${a?"open":""}>
    <summary class="law-disclosure-summary">
      <span class="report-section-title">${r(e)}</span>
      <span class="law-disclosure-hint">\u9810\u8A2D\u6536\u5408 \xB7 \u9EDE\u64CA\u5C55\u958B</span>
      ${f("chevronDown",14,"law-disclosure-chevron")}
    </summary>
    <div class="law-text-block">${r(String(t).trim())}</div>
  </details>`:""}function Bp(e){let t=Array.isArray(e)?e:[],a=t.map(s=>{let n=s?.name||s?.url||"";return n?s.url?`<a class="law-attachment" href="${r(Yt(s.url))}" target="_blank" rel="noopener noreferrer">
          ${f("file",12)}<span>${r(n)}</span>${f("external",11)}
        </a>`:`<span class="law-attachment">${f("file",12)}<span>${r(n)}</span></span>`:""}).filter(Boolean).join("");return a?`<div class="report-section">
    <div class="report-section-head">
      <span class="report-section-title">\u9644\u4EF6</span>
      <span class="muted">${c(t.length)}</span>
    </div>
    <div class="law-attachment-list">${a}</div>
  </div>`:""}function rc(e){return String(e||"").replace(/\s+/g,"").replace(/^第/,"").replace(/條$/,"").replace(/之/g,"-")}function Fp(e){let t=Array.isArray(e.articles)?e.articles:[],a=t.filter(o=>o.article_type==="C").length,s=t.length-a,n=a?`${c(s)} \u689D \xB7 ${c(a)} \u7AE0\u7BC0`:`${c(s)} \u689D`,i=t.map(o=>{let l=String(o.article_content||"").trim();if(!l)return"";if(o.article_type==="C")return`<div class="law-chapter">${r(l)}</div>`;let d=yp[o.article_type]||o.article_type;return`<article class="law-article"
        data-article-no="${r(rc(o.article_no))}">
        <div class="law-article-head">
          <span class="law-article-no">${r(o.article_no||"\u689D\u6587")}</span>
          ${d&&d!=="\u689D\u6587"?`<span class="chip">${r(d)}</span>`:""}
        </div>
        <div class="law-article-text">${r(l)}</div>
      </article>`}).join("");return`<div class="report-section law-articles-section">
    <div class="report-section-head">
      <span class="report-section-title">\u689D\u6587\u5167\u5BB9</span>
      <div class="law-article-controls">
        <span class="muted">${n}</span>
        <div class="law-article-jump">
          <input class="input law-article-jump-input law-jump-input" id="law-article-jump"
            type="text" inputmode="numeric" autocomplete="off"
            placeholder="\u8DF3\u81F3\u7B2C\u5E7E\u689D" aria-label="\u8DF3\u81F3\u6307\u5B9A\u689D\u6587" />
          <button class="btn btn-secondary btn-sm" type="button"
            data-action="jump-article" data-jump-input="law-article-jump">\u8DF3\u81F3\u689D\u6587</button>
        </div>
      </div>
    </div>
    ${i?`<div class="law-article-list">${i}</div>`:'<div class="report-empty-inline">\u9019\u500B\u6CD5\u898F\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u689D\u6587\u5167\u5BB9\u3002</div>'}
  </div>`}function Hp(){return`<div class="law-jump-float">
    <input class="input law-article-jump-input law-jump-input"
      id="law-article-jump-float" type="text" inputmode="numeric"
      autocomplete="off" placeholder="\u8DF3\u81F3\u7B2C\u5E7E\u689D" aria-label="\u8DF3\u81F3\u6307\u5B9A\u689D\u6587" />
    <button class="btn btn-secondary btn-sm" type="button"
      data-action="jump-article" data-jump-input="law-article-jump-float">\u8DF3\u81F3</button>
  </div>`}function Rs(){return`<button class="btn btn-secondary btn-sm" type="button" data-action="back-to-results">
    ${f("chevronLeft",14)}<span>\u8FD4\u56DE\u67E5\u8A62\u7D50\u679C</span>
  </button>`}function zp(e){return`<div class="law-report">
    <div class="law-report-topbar">
      ${Rs()}
      <span class="law-report-origin">\u6B63\u5728\u8F09\u5165\u6CD5\u898F\u5831\u8868\u2026</span>
    </div>
    <div class="report-card">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">LAW REPORT</div>
          <div class="report-title">${r(e||"\u6CD5\u898F")}</div>
          <div class="report-sub">\u6B63\u5728\u53D6\u5F97 metadata \u8207\u6700\u65B0 Parquet \u689D\u6587\u2026</div>
        </div>
        <span class="spinner" aria-hidden="true"></span>
      </div>
      <div class="report-loading">
        <div class="skeleton skeleton-line" style="width:92%"></div>
        <div class="skeleton skeleton-line" style="width:78%"></div>
        <div class="skeleton skeleton-line" style="width:86%"></div>
      </div>
    </div>
  </div>`}function Up(e,t){return`<div class="law-report">
    <div class="law-report-topbar">
      ${Rs()}
      <span class="law-report-origin">\u6CD5\u898F\u5831\u8868\u8F09\u5165\u5931\u6557</span>
    </div>
    <div class="report-card">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">LAW REPORT</div>
          <div class="report-title">${r(t||"\u6CD5\u898F")}</div>
          <div class="report-sub">\u7121\u6CD5\u53D6\u5F97\u9019\u500B\u6CD5\u898F\u7684\u5B8C\u6574\u5831\u8868\u3002</div>
        </div>
      </div>
      <div class="report-section">
        ${Be({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u6CD5\u898F\u5831\u8868",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      </div>
    </div>
  </div>`}function Gp(e){let t=Array.isArray(e.versions)?e.versions:[];if(t.length<1)return"";let a=e.selected_version_id??"";return`<label class="law-version-select">
    <span>\u689D\u6587\u7248\u672C</span>
    <select class="select" data-action="select-law-version" aria-label="\u9078\u64C7\u6CD5\u898F\u689D\u6587\u7248\u672C">
      ${t.map(s=>{let n=String(s.update_date||"").match(/\d{4}\/\d{1,2}\/\d{1,2}/)?.[0]||"",i=[`#${s.version_id}`,s.is_current?"\u76EE\u524D":"\u6B77\u53F2",n,s.article_count_for_law?`${c(s.article_count_for_law)} \u7B46`:"\u7121\u689D\u6587\u5FEB\u7167"].filter(Boolean).join(" \xB7 ");return`<option value="${r(s.version_id)}" ${String(s.version_id)===String(a)?"selected":""}>${r(i)}</option>`}).join("")}
    </select>
  </label>`}function Qp(e){let t=e.change_summary||{},a=Object.values(t).reduce((o,l)=>o+(Number(l)||0),0),s=Array.isArray(e.changes)?e.changes:[];if(!e.changes_available&&!a)return"";let n={added:"\u65B0\u589E",modified:"\u4FEE\u6539",removed:"\u79FB\u9664"},i=["added","modified","removed"].map(o=>`${n[o]} ${c(t[o]||0)}`).join(" \xB7 ");return`<details class="report-section law-version-changes">
    <summary>
      <span class="report-section-title">\u7248\u672C\u8B8A\u66F4</span>
      <span class="muted">${r(i)}</span>
    </summary>
    <div class="law-version-change-list">
      ${s.length?s.slice(0,20).map(o=>{let l=o.change_type==="added"?"badge-ok":o.change_type==="removed"?"badge-danger":"badge-warn",d=o.before_content?`<details><summary>\u8B8A\u66F4\u524D</summary><pre>${r(o.before_content)}</pre></details>`:"",u=o.after_content?`<details><summary>\u8B8A\u66F4\u5F8C</summary><pre>${r(o.after_content)}</pre></details>`:"";return`<div class="law-version-change">
                  <div class="law-version-change-head">
                    <span class="badge ${l}">${r(n[o.change_type]||o.change_type)}</span>
                    <strong>${r(o.article_no||o.article_key)}</strong>
                  </div>
                  ${d}${u}
                </div>`}).join(""):'<div class="report-empty-inline">\u6B64\u7248\u672C\u6C92\u6709\u53EF\u986F\u793A\u7684\u689D\u6587\u8B8A\u66F4\u3002</div>'}
      ${e.changes_truncated?'<div class="report-empty-inline">\u50C5\u986F\u793A\u524D 20 \u7B46\u8B8A\u66F4\uFF1BAPI \u56DE\u50B3\u4E0A\u9650 200 \u7B46\u3002</div>':""}
    </div>
  </details>`}function Jp(e,{database:t="",lawPage:a=1,historyOpen:s=!1}={}){let n=Array.isArray(e.warnings)?e.warnings:[],i=e.law_name||e.law_key||"\u6CD5\u898F",o=(Array.isArray(e.articles)?e.articles:[]).filter(y=>y.article_type!=="C").length,l=Op(e),d=e.meta?.articles_source==="postgresql"?"PostgreSQL \u689D\u6587\u7248\u672C":e.meta?.articles_source==="parquet"?"Parquet \u689D\u6587":"\u689D\u6587\u672A\u63D0\u4F9B",u=e.meta?.snapshot||"",v=e.meta?.articles_source==="postgresql"&&e.selected_version_id!==null&&e.selected_version_id!==void 0?`\u689D\u6587\u7248\u672C #${e.selected_version_id}`:"",h=[l,d,v,u].filter(Boolean).join(" \xB7 "),b=e.source_type==="law"?"\u6CD5\u5F8B":e.source_type==="order"?"\u547D\u4EE4":e.source_type||"\u2014",p=e.version||{},m=[gt("\u6CD5\u898F\u4F4D\u968E",r(e.law_level||"\u2014")),gt("\u6CD5\u898F\u985E\u5225",r(e.law_category||"\u2014")),gt("\u7570\u52D5\u65E5\u671F",hs(e.law_modified_date)),gt("\u751F\u6548\u65E5\u671F",hs(e.law_effective_date)),gt("\u689D\u6587\u6578",c(e.article_count)),gt("\u8CC7\u6599\u72C0\u614B",Di(e)),gt("\u82F1\u8B6F\u540D\u7A31",r(e.eng_law_name||"\u2014")),gt("\u6CD5\u898F\u8B58\u5225",`<span class="mono">${r(e.law_key||"\u2014")}</span>`)];return p.first_seen_version_id!==null&&p.first_seen_version_id!==void 0&&m.push(gt("\u9996\u6B21\u6536\u9304\u7248\u672C",`#${r(p.first_seen_version_id)}`)),p.last_seen_version_id!==null&&p.last_seen_version_id!==void 0&&m.push(gt("\u6700\u5F8C\u6536\u9304\u7248\u672C",`#${r(p.last_seen_version_id)}`)),p.last_seen_at&&m.push(gt("\u6700\u5F8C\u6536\u9304\u6642\u9593",r(we(p.last_seen_at)))),p.selected_version_id!==null&&p.selected_version_id!==void 0&&m.push(gt("\u689D\u6587\u7248\u672C",`#${r(p.selected_version_id)} \xB7 ${e.meta?.selected_version_is_current?"\u76EE\u524D":"\u6B77\u53F2"}`)),`<div class="law-report">
    <div class="law-report-topbar">
      ${Rs()}
      <span class="law-report-origin" title="${r(h)}">${r(h)}</span>
    </div>
    <div class="report-card law-report-card" data-database="${r(t)}">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">LAW REPORT \xB7 ${r(String(t||l).toUpperCase())}</div>
          <div class="report-title">
            ${r(i)}
            ${Di(e)}
            <span class="chip">${r(b)}</span>
          </div>
          <div class="report-sub">
            ${r([e.law_level,e.law_category].filter(Boolean).join(" \xB7 ")||"\u2014")} \xB7 ${c(e.article_count)} \u689D \xB7 \u7570\u52D5 ${hs(e.law_modified_date)}
          </div>
        </div>
        <div class="report-actions">
          ${Gp(e)}
          ${e.law_url?`<a class="btn btn-secondary btn-sm" href="${r(e.law_url)}" target="_blank" rel="noopener noreferrer">${f("external",14)}<span>\u4F86\u6E90\u7DB2\u7AD9</span></a>`:""}
        </div>
      </div>

      ${n.length?`<div class="report-alert">${Be({tone:e.status==="degraded"?"warn":"info",title:"\u8CC7\u6599\u4F86\u6E90\u63D0\u793A",text:n.map(y=>r(y)).join("<br />")})}</div>`:""}

      <div class="summary-strip">
        <div class="summary-item">
          <div class="summary-label">\u689D\u6587\u6578</div>
          <div class="summary-value">${c(e.article_count)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u7570\u52D5\u65E5\u671F</div>
          <div class="summary-value">${hs(e.law_modified_date)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u6CD5\u898F\u4F4D\u968E</div>
          <div class="summary-value">${r(e.law_level||"\u2014")}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u76EE\u524D\u72C0\u614B</div>
          <div class="summary-value">${Di(e)}</div>
        </div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u6CD5\u898F\u8CC7\u8A0A</span>
          <span class="muted" style="font-size:10.5px">${r(l)}</span>
        </div>
        <div class="law-meta-grid">${m.join("")}</div>
      </div>

      ${Qp(e)}
      ${Bi("\u6CD5\u898F\u524D\u8A00",e.law_foreword)}
      ${Dp("\u6CD5\u898F\u6CBF\u9769",e.law_histories,{open:s})}
      ${Bi("\u751F\u6548\u8AAA\u660E",e.law_effective_note)}
      ${Bi("\u5EE2\u6B62\u8AAA\u660E",e.law_abandon_note)}
      ${Bp(e.attachments)}
      ${Fp(e)}
    </div>
    ${o>100?Hp():""}
  </div>`}function Vp(e){return`<div class="law-report judgment-report">
    <div class="law-report-topbar">
      ${Rs()}
      <span class="law-report-origin">\u6B63\u5728\u8F09\u5165\u5224\u6C7A\u539F\u6587\u2026</span>
    </div>
    <div class="report-card">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">JUDGMENT REPORT</div>
          <div class="report-title">${r(e||"\u5224\u6C7A")}</div>
          <div class="report-sub">\u6B63\u5728\u53D6\u5F97\u5224\u6C7A\u5168\u6587\u8207\u5F15\u7528\u8CC7\u6599\u2026</div>
        </div>
        <span class="spinner" aria-hidden="true"></span>
      </div>
      <div class="report-loading">
        <div class="skeleton skeleton-line" style="width:92%"></div>
        <div class="skeleton skeleton-line" style="width:78%"></div>
        <div class="skeleton skeleton-line" style="width:86%"></div>
      </div>
    </div>
  </div>`}function Wp(e,t){return`<div class="law-report judgment-report">
    <div class="law-report-topbar">
      ${Rs()}
      <span class="law-report-origin">\u5224\u6C7A\u539F\u6587\u8F09\u5165\u5931\u6557</span>
    </div>
    <div class="report-card">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">JUDGMENT REPORT</div>
          <div class="report-title">${r(t||"\u5224\u6C7A")}</div>
          <div class="report-sub">\u7121\u6CD5\u53D6\u5F97\u9019\u7B46\u5224\u6C7A\u7684\u5B8C\u6574\u5167\u5BB9\u3002</div>
        </div>
      </div>
      <div class="report-section">
        ${Be({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u5224\u6C7A\u539F\u6587",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      </div>
    </div>
  </div>`}function Kp(e){let t=String(e||"").trim();return t?`<button class="law-link judgment-citation-law" type="button"
    data-action="open-law"
    data-law-key="${r(t)}"
    data-law-source=""
    data-law-name="${r(t)}"
    title="\u6AA2\u8996\u300C${r(t)}\u300D\u7684\u5B8C\u6574\u6CD5\u898F\u5831\u8868">${r(t)}${f("chevronRight",12,"law-link-icon")}</button>`:"\u2014"}function Yp(e){let t=new Map;for(let a of Array.isArray(e.citations)?e.citations:[]){let s=String(a.law_name||"").trim();if(!s)continue;t.has(s)||t.set(s,new Set);let n=String(a.article_no||"").trim();n&&t.get(s).add(n)}return t.size?`<div class="judgment-citation-groups">
    ${[...t.entries()].map(([a,s])=>`<div class="judgment-citation-group">
          ${Kp(a)}
          <span class="judgment-citation-articles">${[...s].map(n=>r(n)).join("\u3001")||"\u2014"}</span>
        </div>`).join("")}
  </div>`:'<div class="report-empty-inline">\u9019\u7B46\u5224\u6C7A\u6C92\u6709\u53EF\u986F\u793A\u7684\u5F15\u7528\u660E\u7D30\u3002</div>'}function Xp(e,{database:t="postgres"}={}){let a=Array.isArray(e.matched_laws)?e.matched_laws:[],s=e.title||e.jid||"\u5224\u6C7A",n=String(e.full_text||""),i=Number(e.full_text_length)||n.length||0,o=["PostgreSQL \u5224\u6C7A\u6587\u4EF6",e.source_archive].filter(Boolean).join(" \xB7 "),l=[gt("\u6848\u865F",r(e.jid||"\u2014")),gt("\u5E74\u5EA6",r(e.jyear||"\u2014")),gt("\u5B57\u5225",r(e.jcase||"\u2014")),gt("\u865F\u78BC",r(e.jno||"\u2014")),gt("\u6CD5\u9662",r(e.court||"\u2014")),gt("\u6848\u7531",r(e.title||"\u2014")),gt("\u88C1\u5224\u65E5\u671F",hs(e.jdate)),gt("\u4F86\u6E90\u58D3\u7E2E\u6A94",r(e.source_archive||"\u2014")),gt("\u5168\u6587\u9577\u5EA6",`${c(i)} \u5B57`),gt("\u5F15\u7528\u6578",c(e.citation_count))];return e.import_run_id!==null&&e.import_run_id!==void 0&&l.push(gt("\u532F\u5165 Run",`#${r(e.import_run_id)}`)),`<div class="law-report judgment-report">
    <div class="law-report-topbar">
      ${Rs()}
      <span class="law-report-origin" title="${r(o)}">${r(o)}</span>
    </div>
    <div class="report-card law-report-card judgment-report-card" data-database="${r(t)}">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">JUDGMENT REPORT \xB7 ${r(String(t).toUpperCase())}</div>
          <div class="report-title">
            ${r(s)}
            <span class="chip">\u5224\u6C7A\u6587\u4EF6</span>
          </div>
          <div class="report-sub">
            ${r(e.court||"\u2014")} \xB7 ${hs(e.jdate)} \xB7
            ${c(i)} \u5B57
          </div>
        </div>
        <div class="report-actions">
          ${e.pdf_url?`<a class="btn btn-secondary btn-sm" href="${r(e.pdf_url)}" target="_blank" rel="noopener noreferrer">${f("external",14)}<span>PDF</span></a>`:""}
        </div>
      </div>

      <div class="summary-strip">
        <div class="summary-item">
          <div class="summary-label">\u88C1\u5224\u65E5\u671F</div>
          <div class="summary-value">${hs(e.jdate)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u6CD5\u9662</div>
          <div class="summary-value summary-value-text">${r(e.court||"\u2014")}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u547D\u4E2D\u6CD5\u898F</div>
          <div class="summary-value">${c(a.length)}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">\u5F15\u7528\u6578</div>
          <div class="summary-value">${c(e.citation_count)}</div>
        </div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u5224\u6C7A\u8CC7\u8A0A</span>
          <span class="muted" style="font-size:10.5px">${r(e.jid||"")}</span>
        </div>
        <div class="law-meta-grid">${l.join("")}</div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <span class="report-section-title">\u547D\u4E2D\u6CD5\u898F\u8207\u5F15\u7528</span>
          <span class="muted">${c(a.length)} \u6CD5\u898F \xB7 ${c(e.citation_count)} \u5F15\u7528</span>
        </div>
        ${Yp(e)}
      </div>

      <div class="report-section judgment-text-section">
        <div class="report-section-head">
          <span class="report-section-title">\u5224\u6C7A\u539F\u6587</span>
          <span class="muted">${c(i)} \u5B57</span>
        </div>
        ${n?`<div class="judgment-fulltext">${r(n)}</div>`:'<div class="report-empty-inline">\u9019\u7B46\u5224\u6C7A\u6C92\u6709\u53EF\u986F\u793A\u7684\u5168\u6587\u3002</div>'}
      </div>
    </div>
  </div>`}function Xl(e){return`"${(e==null?"":typeof e=="object"?JSON.stringify(e):String(e)).replace(/"/g,'""')}"`}function mr(e){let t=e.columns||[],a=e.rows||[],s=[["#",...t.map(i=>i.label||i.key)].map(Xl).join(",")],n=((Number(e.page)||1)-1)*(Number(e.page_size)||25);return a.forEach((i,o)=>{s.push([n+o+1,...t.map(l=>i[l.key])].map(Xl).join(","))}),`\uFEFF${s.join(`\r
`)}`}function gr(e){return{...e,rows:(e.rows||[]).map(t=>{let a={};for(let[s,n]of Object.entries(t))s.startsWith("_")||(a[s]=n);return a})}}function Zp(e){return e==="rag"?"RAG \u63D0\u554F":e==="data"?"\u8CC7\u6599\u67E5\u8A62":e||"\u5176\u4ED6"}async function Zl(e,t){let a=performance.now(),s=tc(e,t),n=String(s.store||"query_history"),i=String(s.keyword||""),o=t.page,l=t.pageSize,d=[],u=[],v=[],h=[];if(n==="audit_events"){try{let w=Number(await ts("audit.last_event_id",0))||0,C=await B.versioningAudit({since_id:w,limit:500}),F=Array.isArray(C?.events)?C.events:[];F.length&&await jl(F.map(Z=>({...Z,dataset:"judgment"})));let E=Number(C?.latest_event_id||0);E>w&&await dn("audit.last_event_id",E)}catch(w){d.push(`\u7248\u672C audit \u540C\u6B65\u5931\u6557\uFF1A${w.message||w}`)}u=(await El({keyword:i,limit:Vl})).map(w=>({created_at:w.created_at,dataset:w.dataset,issue_month:w.issue_month,change_type:w.change_type,jid:w.jid,detail:w.detail})),v=[{key:"created_at",label:"\u6642\u9593",type:"datetime"},{key:"dataset",label:"\u8CC7\u6599\u96C6",type:"text"},{key:"issue_month",label:"\u6708\u4EFD",type:"mono"},{key:"change_type",label:"\u8B8A\u66F4",type:"status"},{key:"jid",label:"\u6848\u865F",type:"mono"},{key:"detail",label:"\u6458\u8981",type:"longtext"}];let L=new Map;u.forEach(w=>L.set(w.change_type||"unknown",(L.get(w.change_type||"unknown")||0)+1)),h=Array.from(L.entries()).map(([w,C])=>({label:w,value:C})).sort((w,C)=>C.value-w.value)}else if(n==="settings"){u=(await Cl({keyword:i})).map(w=>({key:w.key,value:Rl(w.value),updated_at:w.updated_at})),v=[{key:"key",label:"\u8A2D\u5B9A\u9375",type:"mono"},{key:"value",label:"\u503C",type:"longtext"},{key:"updated_at",label:"\u66F4\u65B0\u6642\u9593",type:"datetime"}];let L=new Map;u.forEach(w=>{let C=String(w.key||"").split(".")[0]||"\u5176\u4ED6";L.set(C,(L.get(C)||0)+1)}),h=Array.from(L.entries()).map(([w,C])=>({label:w,value:C})).sort((w,C)=>C.value-w.value)}else{u=(await nr({keyword:i,limit:Vl})).map(w=>({kind:Zp(w.kind),title:w.title,detail:w.detail,created_at:w.created_at})),v=[{key:"kind",label:"\u985E\u578B",type:"text"},{key:"title",label:"\u67E5\u8A62\u5167\u5BB9",type:"longtext"},{key:"detail",label:"\u6458\u8981",type:"longtext"},{key:"created_at",label:"\u6642\u9593",type:"datetime"}];let L=new Map;u.forEach(w=>L.set(w.kind,(L.get(w.kind)||0)+1)),h=Array.from(L.entries()).map(([w,C])=>({label:w,value:C})).sort((w,C)=>C.value-w.value)}let b=u.length,p=(o-1)*l,m=u.slice(p,p+l),y=Math.round(performance.now()-a),_=Ll();return _&&d.push("IndexedDB \u7121\u6CD5\u4F7F\u7528\uFF0C\u8CC7\u6599\u66AB\u5B58\u5728\u8A18\u61B6\u9AD4\uFF0C\u91CD\u65B0\u6574\u7406\u5F8C\u6703\u6D88\u5931\u3002"),{database:"indexeddb",label:"IndexedDB",status:_?"degraded":"ok",message:_?"\u700F\u89BD\u5668\u4E0D\u5141\u8A31\u4F7F\u7528 IndexedDB\uFF0C\u672C\u9801\u6539\u7528\u8A18\u61B6\u9AD4\u66AB\u5B58\u3002":null,table:n,columns:v,rows:m,total:b,page:o,page_size:l,duration_ms:y,summary:[{label:"\u7B26\u5408\u7B46\u6578",value:String(b)},{label:"\u76EE\u524D\u9801\u9762",value:`${m.length} \u7B46`},{label:"\u5132\u5B58\u6A21\u5F0F",value:ln()==="indexeddb"?"IndexedDB":"\u8A18\u61B6\u9AD4"},{label:"\u67E5\u8A62\u8017\u6642",value:`${y} ms`}],distribution:h,query_text:`INDEXEDDB OPEN 'judgment-console'
OBJECT STORE '${n}'
FILTER ${i?`keyword \u2248 '${i}'`:"1 = 1"}
ORDER BY created_at DESC
LIMIT ${l} OFFSET ${p}`,warnings:d,meta:{store:n,filters:s,client_side:!0}}}async function em(e,t){let a=!1,s=null,n=[],i="law",o=null,l={},d=0,u=25,v=pa("data",Ci,""),h=v==="schema"?"schema":"query",b=null,p=null,m=0,y=[],_=null,x=-1,L=0,w=0,C=null,F=null,E=null;e.innerHTML=`<section class="page data-page">
    <div class="page-header">
      <div class="data-page-heading">
        <div class="eyebrow">DATA EXPLORER</div>
        <div class="data-title-line">
          <h1 class="page-title">\u8CC7\u6599\u5EAB\u67E5\u8A62\u8207\u5831\u8868</h1>
          <p class="page-subtitle data-page-subtitle">\u5F9E\u4E3B\u9078\u55AE\u300C\u8CC7\u6599\u5EAB\u300D\u7684\u6B21\u9078\u55AE\u9078\u64C7\u300C\u67E5\u8A62\u6CD5\u898F\u547D\u4EE4\u300D\u3001\u300C\u67E5\u8A62\u5224\u6C7A\u300D\u6216\u300C\u8CC7\u6599\u5EAB Schema\u300D\uFF1B\u67E5\u8A62\u652F\u63F4 fuzzy \u591A\u689D\u4EF6\uFF08AND\uFF09\uFF0C\u4E5F\u53EF\u5C55\u958B\u9032\u968E metadata \u7BE9\u9078\u3002</p>
        </div>
      </div>
      <div class="page-actions">
        <span class="badge badge-neutral badge-mono" id="catalog-meta">CATALOG \xB7 \u8B80\u53D6\u4E2D</span>
        <button class="btn btn-secondary" type="button" id="refresh-catalog">
          ${f("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    <div class="processing-summary judgment-stats-cards" id="data-judgment-stats" aria-label="\u91D1\u878D\u6848\u4EF6\u4F54\u6BD4">
      ${Ea(null,{loading:!0})}
    </div>
    <div class="data-layout">
      <aside class="card query-sidebar" id="query-sidebar" aria-label="\u67E5\u8A62\u689D\u4EF6">
        <div id="db-options-wrap">
          <div style="padding:16px">
            <div class="skeleton skeleton-line" style="width:86%"></div>
            <div class="skeleton skeleton-line" style="width:62%"></div>
          </div>
        </div>
        <div id="filter-area"></div>
        <div id="schema-area" hidden></div>
      </aside>
      <section class="query-main" id="query-main" aria-label="\u67E5\u8A62\u5831\u8868" aria-live="polite">
        <div class="report-card">
          <div class="report-loading">
            <div class="skeleton skeleton-line" style="width:88%"></div>
            <div class="skeleton skeleton-line" style="width:70%"></div>
            <div class="skeleton skeleton-line" style="width:80%"></div>
          </div>
        </div>
      </section>
    </div>
    <div id="schema-suggest-popover" class="schema-suggest-popover" hidden></div>
  </section>`;let Z=e.querySelector("#query-sidebar"),se=e.querySelector("#db-options-wrap"),W=e.querySelector("#filter-area"),N=e.querySelector("#schema-area"),k=e.querySelector("#query-main"),T=e.querySelector("#schema-suggest-popover"),H=e.querySelector("#catalog-meta"),R=e.querySelector("#refresh-catalog"),D=e.querySelector("#data-judgment-stats"),ae=j=>n.find(O=>O.id===j),ne=()=>ae(i)?.databases||[],P=j=>ne().find(O=>O.id===j),me=(j,O)=>`${j}:${O}`,le=(j,O=i)=>l[me(O,j.id)],qe=(j,O)=>{dn(j,O).catch(()=>{})},Pe=()=>{if(!s){H.textContent="CATALOG \xB7 \u96E2\u7DDA",H.className="badge badge-danger badge-mono";return}let j=ne(),O=j.filter(K=>K.available).length,z=ae(i);H.textContent=`CATALOG \xB7 ${z?.label||i} \xB7 ${O}/${j.length} \u53EF\u7528`,H.className="badge badge-neutral badge-mono"},Ee=j=>{k.innerHTML=qp(j)},Je=()=>{let j=F?.returnScroll??E?.returnScroll;F=null,E=null;let O=P(o),z=O?le(O):null;h==="schema"&&p?.result?k.innerHTML=Oi(p.result,Le(O,p.tableId),{columnFilters:p.columnFilters||{},searchEnabled:O.id==="postgres"||O.id==="parquet"}):z?.result?k.innerHTML=dr(z.result):O&&Ee(O),typeof j=="number"&&window.requestAnimationFrame(()=>window.scrollTo({top:j,behavior:"smooth"}))},ye=(j="law-article-jump")=>{let O=k.querySelector(`#${j}`),z=rc(O?.value);if(!z){A("\u8ACB\u8F38\u5165\u8981\u8DF3\u81F3\u7684\u689D\u865F\uFF0C\u4F8B\u5982 100 \u6216 \u7B2C100\u689D\u3002","warn"),O?.focus();return}let te=[...k.querySelectorAll("[data-article-no]")].find(fe=>fe.dataset.articleNo===z);if(!te){A(`\u627E\u4E0D\u5230\u7B2C ${z} \u689D\u3002`,"warn");return}te.scrollIntoView({behavior:"instant",block:"center"}),te.classList.add("is-jump-target"),window.setTimeout(()=>te.classList.remove("is-jump-target"),2400)},ie=async({lawKey:j,sourceType:O="",lawName:z="",versionId:K=""})=>{let te=P(o),fe=te?le(te):null,_e=h==="schema"?p?.result:null;if(!te||!fe?.result&&!_e||!j)return;let et=++d;F={seq:et,lawKey:j,sourceType:O,lawName:z,versionId:K?String(K):"",page:1,detail:null,database:te.id,returnScroll:window.scrollY},E=null,k.innerHTML=zp(z||j),k.scrollIntoView({behavior:"smooth",block:"start"});try{let De=await B.lawDetail(j,O,F.versionId);if(a||!F||F.seq!==et)return;F.detail=De,F.page=1,k.innerHTML=Jp(De,{database:F.database,lawPage:F.page})}catch(De){if(a||!F||F.seq!==et)return;k.innerHTML=Up(De,z||j),A(De.message||"\u7121\u6CD5\u53D6\u5F97\u6CD5\u898F\u5831\u8868\u3002","danger")}},Ne=async({jid:j})=>{let O=P(o),z=O?le(O):null,K=h==="schema"?p?.result:null;if(!O||!z?.result&&!K||!j)return;let te=++d;F=null;let fe=O.id==="parquet"?"parquet":"postgres";E={seq:te,jid:j,detail:null,database:O.id,source:fe,returnScroll:window.scrollY},k.innerHTML=Vp(j),k.scrollIntoView({behavior:"smooth",block:"start"});try{let _e=await B.judgmentDetail(j,fe);if(a||!E||E.seq!==te)return;E.detail=_e,k.innerHTML=Xp(_e,{database:E.database})}catch(_e){if(a||!E||E.seq!==te)return;k.innerHTML=Wp(_e,j),A(_e.message||"\u7121\u6CD5\u53D6\u5F97\u5224\u6C7A\u539F\u6587\u3002","danger")}},je=(j,O)=>`${i}:${j.id}:${O}`,Le=(j,O)=>(j.tables||[]).find(z=>z.id===O)?.label||O,Ge=(j,O,{sort:z=null,columnFilters:K={}}={})=>{let te={column_filters:K};return j.id==="postgres"?(te.table=O,te.schema_preview=!0):j.id==="parquet"&&i==="judgment"?(te.table="judgment_documents",te.columns=$p):j.id==="parquet"&&(te.dataset="all",te.columns=hp),z?.key&&(te.sort=`${z.key}:${z.direction}`),te},xe=async(j,O,{sort:z=null,columnFilters:K={},quiet:te=!1}={})=>{if(!O)return;ut();let fe=je(j,O),_e=++m,et=!!(te&&p?.result&&p.key===fe);b={tableId:O},p={key:fe,tableId:O,loading:!0,result:null,error:null,sort:z,columnFilters:K},et?k.setAttribute("aria-busy","true"):(N.innerHTML=Ii(j,ae(i)?.label||i,O),k.innerHTML=Kl(Le(j,O)));try{let De;if(j.id==="indexeddb"){let He=lr(j,10);He.values.store=O,He.page=1,De=await Zl(j,He)}else j.id==="qdrant"?De={database:"qdrant",label:"Qdrant",status:"not_configured",message:"Qdrant collection \u9700\u8981\u8A9E\u610F\u67E5\u8A62\uFF1BSchema \u50C5\u63D0\u4F9B collection \u540D\u7A31\uFF0C\u4E0D\u5217\u51FA\u524D 10 \u7B46\u8CC7\u6599\u3002",table:O,columns:[],rows:[],total:0,page:1,page_size:10,duration_ms:0,summary:[],distribution:[],query_text:"",warnings:[],meta:{}}:(De=await B.query({database:j.id,filters:Ge(j,O,{sort:z,columnFilters:K}),page:1,pageSize:10}),z?.key&&(De.meta={...De.meta||{},sort:z}));if(a||_e!==m)return;p={key:fe,tableId:O,loading:!1,result:De,error:null,sort:z,columnFilters:K},k.removeAttribute("aria-busy"),h==="schema"&&b?.tableId===O&&(N.innerHTML=Ii(j,ae(i)?.label||i,O),k.innerHTML=Oi(De,Le(j,O),{columnFilters:K,searchEnabled:j.id==="postgres"||j.id==="parquet"}))}catch(De){if(a||_e!==m)return;p={key:fe,tableId:O,loading:!1,result:null,error:De,sort:z,columnFilters:K},k.removeAttribute("aria-busy"),h==="schema"&&b?.tableId===O&&(k.innerHTML=Yl(De,Le(j,O)))}},I=()=>{let j=P(o);if(!j)return null;if(h==="schema"&&p?.result)return{db:j,tableId:p.tableId,columnFilters:p.columnFilters||{},sort:p.sort||null,mode:"schema"};let O=j?le(j):null,z=O?.result;return z&&(j.id==="postgres"||j.id==="parquet")?{db:j,tableId:z.table,columnFilters:O.columnFilters||{},sort:O.sort||null,mode:"query"}:null},Q=(j,O,z)=>{if(!j)return;let K=`${j.db.id}:${j.tableId}:${O}`,te=J.get(K);te&&(window.clearTimeout(te),J.delete(K)),ut();let fe={...j.columnFilters||{}},_e=String(z||"").trim();if(_e?fe[O]=_e:delete fe[O],j.mode==="schema"){xe(j.db,j.tableId,{sort:j.sort,columnFilters:fe,quiet:!0});return}let et=le(j.db);et.columnFilters=fe,et.page=1,ct(1)},J=new Map,ee=()=>{(!T||T.hidden)&&!y.length&&!_||(L+=1,y=[],_=null,x=-1,T&&(T.hidden=!0,T.innerHTML=""))},Y=(j,O)=>{let z=String(j||""),K=z.toLocaleLowerCase(),te=String(O||"").toLocaleLowerCase(),fe=new Array(z.length).fill(!1),_e=(at,dt)=>{for(let Ke=at;Ke<at+dt;Ke+=1)Ke>=0&&Ke<fe.length&&(fe[Ke]=!0)},et=K.indexOf(te);if(et>=0)for(;et>=0;)_e(et,te.length),et=K.indexOf(te,et+te.length);else{let at=[];for(let dt of te.match(/[一-鿿]{2,}/g)||[])for(let Ke=0;Ke<dt.length-1;Ke+=1)at.push(dt.slice(Ke,Ke+2));at.push(...te.match(/[a-z0-9]+/g)||[]);for(let dt of at){let Ke=K.indexOf(dt);for(;Ke>=0;)_e(Ke,dt.length),Ke=K.indexOf(dt,Ke+dt.length)}}let De="",He=0;for(;He<z.length;)if(fe[He]){let at=He;for(;at<z.length&&fe[at];)at+=1;De+=`<mark>${r(z.slice(He,at))}</mark>`,He=at}else{let at=He;for(;at<z.length&&!fe[at];)at+=1;De+=r(z.slice(He,at)),He=at}return De||r(z)},U=(j,O)=>{if(!T)return;let z=j.getBoundingClientRect(),K=Math.min(420,Math.max(220,z.width)),te=Math.min(360,34+O*30),fe=z.bottom+4;fe+te>window.innerHeight-8&&(fe=Math.max(8,z.top-te-4));let _e=Math.min(window.innerWidth-K-8,Math.max(8,z.left));T.style.width=`${K}px`,T.style.left=`${_e}px`,T.style.top=`${fe}px`},ge=j=>{if(!T)return;let O=[...T.querySelectorAll(".schema-suggest-item")];O.length&&(x=Math.max(0,Math.min(O.length-1,j)),O.forEach((z,K)=>{z.classList.toggle("is-active",K===x)}),O[x].scrollIntoView({block:"nearest"}))},de=j=>{let O=y[j],z=_;!O||!z||(ee(),Q(z,z.column,O))},Ye=async(j,O,z,K)=>{if(!j||!z.trim()){ee();return}let te=++L;_={...j,column:O,input:K},x=-1;try{let fe=await B.schemaSuggest({database:j.db.id,table:j.tableId,column:O,query:z,limit:1e3});if(te!==L||document.activeElement!==K||!T)return;let _e=Array.isArray(fe.values)?fe.values:[];if(y=_e,!_e.length){ee();return}let et=Number(fe.total)>_e.length?`\u5171 ${c(fe.total)} \u500B\u7B26\u5408\uFF0C\u986F\u793A\u524D ${c(_e.length)} \u500B`:`\u5171 ${c(fe.total)} \u500B\u7B26\u5408`;T.innerHTML=`<div class="schema-suggest-head">${r(et)}</div>${_e.map((De,He)=>`<button class="schema-suggest-item" type="button"
            data-schema-suggest-index="${He}"
            title="${r(De)}">${Y(De,z)}</button>`).join("")}`,U(K,_e.length),T.hidden=!1}catch{ee()}},ut=()=>{let j=document.activeElement;j instanceof HTMLElement&&j.matches("[data-schema-search]")&&j.blur(),ee()},tt=(j,{resetReport:O=!1}={})=>{ut();let z=le(j);if(se.innerHTML=Sp(ne(),j.id),h==="schema")W.hidden=!0,W.innerHTML="",N.hidden=!1,N.innerHTML=`<div class="schema-category-switch" role="tablist" aria-label="Schema \u985E\u5225">
        ${["law","judgment"].map(K=>{let te=n.find(fe=>fe.id===K);return te?`<button class="chip${i===K?" is-active":""}" type="button" role="tab" aria-selected="${i===K}" data-action="schema-category" data-category="${K}">${r(te.label)}</button>`:""}).join("")}
      </div>${Ii(j,ae(i)?.label||i,b?.tableId||"")}`;else{N.hidden=!0,N.innerHTML="",W.hidden=!1;let K=xp(i,j,z),te=Wl(j,z);W.innerHTML=`${kp(j)}${K?`${K}<details class="data-advanced"><summary>\u9032\u968E metadata \u689D\u4EF6</summary>${te}</details>`:te}<div class="sidebar-note">${Ap(j)}</div>`}if(Pe(),h==="schema"){let K=b?je(j,b.tableId):"";if(p&&p.key===K){let te=Le(j,p.tableId);p.loading?k.innerHTML=Kl(te):p.error?k.innerHTML=Yl(p.error,te):k.innerHTML=Oi(p.result,te,{columnFilters:p.columnFilters||{},searchEnabled:j.id==="postgres"||j.id==="parquet"})}else k.innerHTML=Ip(j);return}O?Ee(j):z.result?k.innerHTML=dr(z.result):Ee(j)},$t=(j,{persist:O=!0,resetReport:z=!1}={})=>{let K=ne(),te=K.find(_e=>_e.id===j)||K[0];if(!te)return;F=null,E=null,b=null,p=null,m+=1,o=te.id;let fe=me(i,te.id);l[fe]||(l[fe]=lr(te,u)),tt(te,{resetReport:z}),O&&(qe(`data.last_database.${i}`,te.id),qe("data.last_category",i))},ue=(j,{persist:O=!0,resetReport:z=!0,databaseId:K=null}={})=>{let te=ae(j)||n[0];if(!te)return;i=te.id,F=null,E=null;let fe=te.databases||[],_e=K&&fe.find(et=>et.id===K)||fe.find(et=>et.id===o)||fe[0];if(o=_e?.id||null,!_e){se.innerHTML=`<div class="sidebar-notice">${Be({tone:"warn",title:"\u6C92\u6709\u53EF\u7528\u7684\u8CC7\u6599\u4F86\u6E90",text:"\u9019\u500B\u985E\u5225\u76EE\u524D\u6C92\u6709\u8CC7\u6599\u5EAB\u9078\u9805\u3002"})}</div>`,W.innerHTML="",Pe();return}$t(_e.id,{persist:!1,resetReport:z}),na("data",h==="schema"?"schema":te.id),O&&(qe("data.last_category",te.id),qe(`data.last_database.${te.id}`,_e.id))},Ve=j=>{let O=Ci.includes(j)?j:"law";if(v=O,na("data",O),!n.length)return;let z=P(o);if(O==="schema"){if(h!=="schema"){if(z){let fe=le(z),_e=W.querySelector("#data-filter-form");_e&&(fe.values=cr(_e,z,fe))}h="schema",z&&tt(z)}return}h==="schema"&&(h="query"),i!==O?ue(O,{databaseId:o,resetReport:!1}):z&&tt(z);let K=P(o),te=K?le(K):null;K&&te&&!te.result&&(K.id==="postgres"||K.id==="parquet")&&ct(1)},lt=j=>{j.detail?.route==="data"&&Ve(j.detail.tab||"law")};window.addEventListener("judgment:subnav",lt);let rt=j=>{let O=le(j),z=W.querySelector("#data-filter-form");z&&(O.values=cr(z,j,O))},ct=async(j=null,{quiet:O=!1}={})=>{let z=P(o);if(!z)return;ut();let K=le(z);rt(z),j!==null&&(K.page=j),(!Number.isFinite(K.page)||K.page<1)&&(K.page=1);let te=++d;F=null,E=null;let fe=k.querySelector(".report-card"),_e=document.activeElement?.matches?.("[data-page-size]")?document.activeElement.value:null;!!fe?k.setAttribute("aria-busy","true"):(k.removeAttribute("aria-busy"),k.innerHTML=pn(z));let De=W.querySelector("#run-query");O||ke(De,!0,"\u67E5\u8A62\u4E2D\u2026");try{let He;if(z.id==="indexeddb"?He=await Zl(z,K):He=await B.query({database:z.id,filters:Pi(z,K),page:K.page,pageSize:K.pageSize}),a||te!==d)return;if(He.meta={...He.meta||{},column_filters:K.columnFilters||{},searchable:z.id==="postgres"||z.id==="parquet",sort:K.sort||He.meta?.sort||null},K.result=He,K.page=Number(He.page)||K.page,K.pageSize=Number(He.page_size)||K.pageSize,k.removeAttribute("aria-busy"),k.innerHTML=dr(He),_e!==null){let dt=k.querySelector("[data-page-size]");dt&&(dt.value=String(K.pageSize),dt.focus({preventScroll:!0}))}let at=ae(i)?.label||i;await cn({kind:"data",title:`${at} \xB7 ${z.label} \xB7 ${He.table||He.label||"query"}`,detail:`${c(He.total)} \u7B46 \xB7 ${Se(He.duration_ms)}`,payload:{category:i,database:z.id,filters:Pi(z,K),page:K.page,page_size:K.pageSize}}),qe("data.last_query",{category:i,database:z.id,filters:Pi(z,K),page:K.page,page_size:K.pageSize,at:new Date().toISOString()})}catch(He){if(a||te!==d)return;k.removeAttribute("aria-busy"),k.innerHTML=pr(He,z),A(He.message||"\u67E5\u8A62\u5931\u6557\u3002","danger")}finally{!a&&te===d&&ke(De,!1)}},pe=(j,O)=>{let z=j?.querySelector("[data-data-fuzzy-results]");z&&(z.innerHTML=O.length?O.map(K=>`<button class="data-fuzzy-option" type="button" role="option" data-action="select-fuzzy-term" data-term="${r(K.value)}"><span>${r(K.label||K.value)}</span><small>${r(K.meta||"")}</small></button>`).join(""):'<div class="data-fuzzy-empty">\u6C92\u6709\u76F8\u8FD1\u7D50\u679C\uFF1B\u6309 Enter \u53EF\u76F4\u63A5\u52A0\u5165\u76EE\u524D\u8F38\u5165\u7684\u95DC\u9375\u5B57\u3002</div>')},Ae=async(j,O="")=>{if(!j)return;let z=P(o),K=z?le(z):null;if(!K)return;let te=j.dataset.fuzzyKind||i,fe=j.querySelector("[data-data-fuzzy-results]"),_e=++w;fe&&(fe.innerHTML='<div class="data-fuzzy-loading"><span class="spinner"></span><span>\u641C\u5C0B\u76F8\u8FD1\u7D50\u679C\u2026</span></div>');try{let et=await B.dataSuggest({kind:te,query:O,limit:12});if(_e!==w)return;let De=(et.suggestions||[]).filter(He=>!K.fuzzyTerms.includes(He.value));pe(j,De)}catch(et){if(_e!==w)return;fe&&(fe.innerHTML=`<div class="data-fuzzy-empty">${r(et.message||"\u641C\u5C0B\u5931\u6557\u3002")}</div>`)}},ze=(j,{focus:O=!1}={})=>{if(!j)return;let z=j.querySelector("[data-data-fuzzy-popover]"),K=j.querySelector("[data-data-fuzzy-search]");!z||!K||(z.hidden&&(z.hidden=!1,K.value="",Ae(j,"")),O&&(K.focus(),K.select()))},Fe=j=>{C&&(window.clearTimeout(C),C=null);let O=j?.querySelector("[data-data-fuzzy-popover]");O&&(O.hidden=!0)},zt=async j=>{let O=P(o);if(!O)return;let z=le(O),K=String(j||"").trim();!K||z.fuzzyTerms.includes(K)||(z.fuzzyTerms=[...z.fuzzyTerms,K],Fe(W.querySelector("[data-data-fuzzy]")),tt(O),await ct(1))},yt=async j=>{let O=P(o);if(!O)return;let z=le(O),K=String(j||"").trim();z.fuzzyTerms=z.fuzzyTerms.filter(te=>te!==K),tt(O),await ct(1)},kt=async()=>{R.disabled=!0,ke(R,!0,"\u6574\u7406\u4E2D\u2026");try{let j=Ia("judgment.catalog.v1",6e5),[O,z,K,te,fe]=await Promise.all([j?Promise.resolve(j):B.catalog(),ts("data.last_category","law"),ts("data.last_database.law","postgres"),ts("data.last_database.judgment","postgres"),ts("data.page_size",25)]);if(a)return;j||La("judgment.catalog.v1",O),s=O,D&&(D.innerHTML=Ea(s.judgment_stats)),n=Array.isArray(s.categories)?s.categories:[],u=ec.includes(Number(fe))?Number(fe):25;for(let Ke of n)for(let As of Ke.databases||[]){let is=me(Ke.id,As.id);l[is]||(l[is]=lr(As,u))}let _e=Ci.includes(v)?v:"",et=_e==="judgment"?"judgment":_e==="law"?"law":z,De=n.find(Ke=>Ke.id===et)||n[0];if(!De){se.innerHTML=`<div class="sidebar-notice">${Be({tone:"danger",title:"\u6C92\u6709\u53EF\u7528\u7684\u5206\u985E",text:"Catalog \u6C92\u6709\u56DE\u50B3\u6CD5\u898F\u547D\u4EE4\u6216\u5224\u6C7A\u5206\u985E\u3002"})}</div>`;return}h=_e==="schema"?"schema":"query",v=_e==="schema"?"schema":De.id;let He=De.id==="judgment"?te:K;if(i=De.id,o=null,ue(De.id,{persist:!1,resetReport:!0,databaseId:He}),a)return;let at=P(o),dt=at?le(at):null;at&&dt&&h==="query"&&!dt.result&&(at.id==="postgres"||at.id==="parquet")&&ct(1),A("\u8CC7\u6599\u5EAB catalog \u5DF2\u66F4\u65B0\u3002","ok",2200)}catch(j){if(a)return;s=null,n=[],D&&(D.innerHTML=Ea(null)),Pe(),se.innerHTML=`<div class="sidebar-notice">${Be({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6 catalog",text:r(j.message||"\u8ACB\u78BA\u8A8D API \u662F\u5426\u555F\u52D5\u3002")})}
      <button class="btn btn-secondary btn-sm" type="button" id="catalog-retry" style="margin-top:10px">
        ${f("refresh",14)}<span>\u91CD\u8A66</span>
      </button></div>`,k.innerHTML=`<div class="report-empty">${_t({iconName:"server",title:"API \u76EE\u524D\u7121\u6CD5\u9023\u7DDA",text:"\u67E5\u8A62\u5831\u8868\u9700\u8981 FastAPI \u63D0\u4F9B catalog \u8207\u8CC7\u6599\u67E5\u8A62 API\u3002\u8ACB\u78BA\u8A8D judgment-web \u5DF2\u555F\u52D5\u3002"})}</div>`}finally{a||(R.disabled=!1,ke(R,!1))}};Z.addEventListener("change",j=>{let O=j.target;if(O.name==="category"){ue(O.value);return}if(O.name==="database"){$t(O.value);let fe=P(o),_e=fe?le(fe):null;fe&&_e&&!_e.result&&h==="query"&&(fe.id==="postgres"||fe.id==="parquet")&&ct(1);return}let z=P(o);if(!z)return;let K=le(z),te=W.querySelector("#data-filter-form");!te||!O.name||(K.values=cr(te,z,K),K.page=1,O.name==="table"&&(F=null,E=null,K.sort=null,K.columnFilters={},K.result=null,W.innerHTML=Wl(z,K),Ee(z)))}),Z.addEventListener("input",j=>{let O=j.target.closest("[data-data-fuzzy-search]");if(O){let fe=O.closest("[data-data-fuzzy]");C&&window.clearTimeout(C),C=window.setTimeout(()=>{Ae(fe,O.value)},160);return}let z=P(o);if(!z)return;let K=W.querySelector("#data-filter-form");if(!K||!j.target.name||j.target.name==="table")return;let te=le(z);te.values=cr(K,z,te)}),Z.addEventListener("keydown",j=>{let O=j.target.closest("[data-data-fuzzy-search]");if(!O)return;let z=O.closest("[data-data-fuzzy]");if(j.key==="Escape")j.preventDefault(),Fe(z),O.blur();else if(j.key==="Enter"){j.preventDefault();let K=z?.querySelector("[data-action='select-fuzzy-term']");K?K.click():zt(O.value)}else j.key==="ArrowDown"&&(j.preventDefault(),z?.querySelector("[data-action='select-fuzzy-term']")?.focus())}),Z.addEventListener("mouseover",j=>{let O=j.target.closest("[data-action='open-fuzzy']");O&&ze(O.closest("[data-data-fuzzy]"))}),Z.addEventListener("mouseout",j=>{let O=j.target.closest("[data-data-fuzzy]");O&&(j.relatedTarget&&O.contains(j.relatedTarget)||Fe(O))}),Z.addEventListener("submit",j=>{j.target.id==="data-filter-form"&&(j.preventDefault(),ct(1))}),Z.addEventListener("click",async j=>{let O=W.querySelector("[data-data-fuzzy] [data-data-fuzzy-popover]:not([hidden])")?.closest("[data-data-fuzzy]");O&&!j.target.closest("[data-data-fuzzy]")&&Fe(O);let z=j.target.closest("[data-action]"),K=z?.dataset.action;if(K==="open-fuzzy"){ze(z.closest("[data-data-fuzzy]"),{focus:!0});return}if(K==="select-fuzzy-term"){await zt(z.dataset.term);return}if(K==="remove-fuzzy-term"){await yt(z.dataset.term);return}if(K==="schema-category"){h="schema",ue(z.dataset.category||"law",{resetReport:!0});return}if(K==="select-schema-table"){let te=P(o);if(!te)return;xe(te,z.dataset.tableId||"");return}if(K==="reset"){let te=P(o);if(!te)return;F=null,E=null;let fe=le(te);l[me(i,te.id)]=lr(te,fe.pageSize),tt(te),Ee(te),A("\u5DF2\u91CD\u8A2D\u9019\u500B\u8CC7\u6599\u5EAB\u7684\u67E5\u8A62\u689D\u4EF6\u3002","info",2400);return}j.target.closest("#catalog-retry")&&kt()}),k.addEventListener("input",j=>{let O=j.target.closest("[data-schema-search]");if(!O)return;let z=I();if(!z)return;let K=O.dataset.schemaSearch||"",te=O.value,fe=`${z.mode}:${z.db.id}:${z.tableId}:${K}`,_e=J.get(fe);if(_e&&window.clearTimeout(_e),!te.trim()){J.delete(fe),ee(),Q(z,K,"");return}let et=window.setTimeout(()=>{J.delete(fe),Ye(z,K,te,O)},250);J.set(fe,et)}),k.addEventListener("keydown",j=>{let O=j.target.closest("[data-schema-search]");if(!O)return;let z=I();if(z){if(j.key==="Escape"){ee();return}if(j.key==="ArrowDown"||j.key==="ArrowUp"){if(!T||T.hidden)return;j.preventDefault();let K=j.key==="ArrowDown"?1:-1;ge(x<0?K>0?0:y.length-1:x+K);return}if(j.key==="Enter"){if(j.preventDefault(),T&&!T.hidden&&x>=0){de(x);return}Q(z,O.dataset.schemaSearch||"",O.value)}}}),T?.addEventListener("mousedown",j=>{j.preventDefault()}),T?.addEventListener("click",j=>{let O=j.target.closest("[data-schema-suggest-index]");O&&de(Number(O.dataset.schemaSuggestIndex))});let St=j=>{j.target.closest("[data-schema-search]")||T?.contains(j.target)||ee()};return document.addEventListener("click",St),window.addEventListener("scroll",ee,{capture:!0,passive:!0}),window.addEventListener("resize",ee),k.addEventListener("keydown",j=>{j.target.matches(".law-jump-input")&&j.key==="Enter"&&(j.preventDefault(),ye(j.target.id))}),k.addEventListener("click",async j=>{let O=j.target.closest("[data-action]");if(!O)return;let z=O.dataset.action,K=P(o),te=K?le(K):null,fe=te?.result;if(z==="back-to-results"){Je();return}if(z==="open-law"){ie({lawKey:O.dataset.lawKey||"",sourceType:O.dataset.lawSource||"",lawName:O.dataset.lawName||""});return}if(z==="open-judgment"){Ne({jid:O.dataset.jid||""});return}if(z==="jump-article"){ye(O.dataset.jumpInput||"law-article-jump");return}if(z==="sort-column"){let _e=O.dataset.sortKey||"";if(!_e||!K)return;if(h==="schema"&&p?.result){let He=p.sort,at=_e==="jdate"||_e==="law_modified_date"||_e==="article_count"||_e==="citation_count"||_e==="full_text_length"||_e==="created_at"||_e==="updated_at",dt=He?.key===_e?He.direction==="asc"?"desc":"asc":at?"desc":"asc";xe(K,p.tableId,{sort:{key:_e,direction:dt},columnFilters:p.columnFilters||{},quiet:!0});return}if(!te)return;let et=te.sort,De=et?.key===_e?et.direction==="asc"?"desc":"asc":_e==="jdate"?"desc":"asc";te.sort={key:_e,direction:De},ct(1,{quiet:!0});return}if(z==="retry"){ct(te?.page||1);return}if(fe){if(z==="prev-page"){ct(Math.max(1,Number(fe.page)-1),{quiet:!0});return}if(z==="next-page"){let _e=Math.max(1,Math.ceil(Number(fe.total)/Number(fe.page_size)));ct(Math.min(_e,Number(fe.page)+1),{quiet:!0});return}if(z==="copy-query"){let _e=await Va(fe.query_text||"");A(_e?"\u67E5\u8A62\u8A9E\u53E5\u5DF2\u8907\u88FD\u3002":"\u7121\u6CD5\u8907\u88FD\u67E5\u8A62\u8A9E\u53E5\u3002",_e?"ok":"warn");return}if(z==="export-json"){let _e=`${fe.database}-${fe.table||"query"}-page-${fe.page}.json`;Jt(_e,JSON.stringify(gr(fe),null,2),"application/json;charset=utf-8"),A(`\u5DF2\u532F\u51FA ${_e}`,"ok");return}if(z==="export-csv"){let _e=`${fe.database}-${fe.table||"query"}-page-${fe.page}.csv`;Jt(_e,mr(fe),"text/csv;charset=utf-8"),A(`\u5DF2\u532F\u51FA ${_e}`,"ok")}}}),k.addEventListener("change",j=>{let O=j.target.closest("[data-action='select-law-version']");if(O&&F){ie({lawKey:F.lawKey,sourceType:F.sourceType,lawName:F.lawName,versionId:O.value});return}if(!j.target.matches("[data-page-size]"))return;let z=P(o);if(!z)return;let K=le(z);K.pageSize=Number(j.target.value)||25,K.page=1,qe("data.page_size",K.pageSize),ct(1,{quiet:!0})}),R.addEventListener("click",()=>{kt()}),await kt(),t&&typeof t.setTitle=="function"&&t.setTitle(Qt),()=>{a=!0,window.removeEventListener("judgment:subnav",lt),C&&window.clearTimeout(C);for(let j of J.values())window.clearTimeout(j);J.clear(),ee(),document.removeEventListener("click",St),window.removeEventListener("scroll",ee,{capture:!0}),window.removeEventListener("resize",ee)}}var ic=["overview","pipeline","index-pipeline","benchmark"],gc=[10,25,50,100],tm=[{value:"started_at:desc",label:"Timestamp \u65B0 \u2192 \u820A"},{value:"started_at:asc",label:"Timestamp \u820A \u2192 \u65B0"},{value:"duration_ms:desc",label:"\u8017\u6642\u591A \u2192 \u5C11"},{value:"duration_ms:asc",label:"\u8017\u6642\u5C11 \u2192 \u591A"}];function zi(){return{process:"",module:"",status:"",method:"",model:"",keyword:"",from_date:"",to_date:"",min_duration:"",sort:"started_at:desc"}}function am(e,t=e){return`<option value="${r(e)}">${r(t)}</option>`}function mn(e,t,a,s,n=""){return`<div class="field">
    <label class="field-label" for="performance-${e}">
      <span>${r(t)}</span>
      <span class="field-tag">${r(e)}</span>
    </label>
    <select class="select" id="performance-${e}" name="${r(e)}">
      ${am("","\u5168\u90E8")}
      ${a.map(i=>`<option value="${r(i)}" ${String(i)===String(s)?"selected":""}>${r(i)}</option>`).join("")}
    </select>
    ${n?`<span class="field-help">${r(n)}</span>`:""}
  </div>`}function sm(e,t){let a=tm.map(s=>`<option value="${s.value}" ${s.value===t.sort?"selected":""}>${s.label}</option>`).join("");return`
    ${mn("process","\u7A0B\u5E8F",e.processes||[],t.process)}
    ${mn("module","\u6A21\u7D44",e.modules||[],t.module)}
    ${mn("model","\u6A21\u578B",e.models||[],t.model)}
    ${mn("status","\u72C0\u614B",e.statuses||[],t.status)}
    ${mn("method","\u65B9\u6CD5",e.methods||[],t.method)}
    <div class="field">
      <label class="field-label" for="performance-keyword">
        <span>\u95DC\u9375\u5B57</span>
        <span class="field-tag">keyword</span>
      </label>
      <input class="input" type="text" id="performance-keyword" name="keyword"
        value="${r(t.keyword)}" placeholder="\u7A0B\u5E8F\u3001\u6A21\u7D44\u3001\u8DEF\u5F91\u6216 Request ID" />
    </div>
    <div class="field-row">
      <div class="field">
        <label class="field-label" for="performance-from_date">
          <span>\u65E5\u671F\u8D77</span>
          <span class="field-tag">from_date</span>
        </label>
        <input class="input" type="date" id="performance-from_date" name="from_date"
          value="${r(t.from_date)}" />
      </div>
      <div class="field">
        <label class="field-label" for="performance-to_date">
          <span>\u65E5\u671F\u8FC4</span>
          <span class="field-tag">to_date</span>
        </label>
        <input class="input" type="date" id="performance-to_date" name="to_date"
          value="${r(t.to_date)}" />
      </div>
    </div>
    <div class="field">
      <label class="field-label" for="performance-min_duration">
        <span>\u8017\u6642\u4E0B\u9650\uFF08ms\uFF09</span>
        <span class="field-tag">min_duration</span>
      </label>
      <input class="input" type="number" min="0" step="1" id="performance-min_duration"
        name="min_duration" value="${r(t.min_duration)}" placeholder="\u4F8B\u5982 100" />
    </div>
    <div class="field">
      <label class="field-label" for="performance-sort">
        <span>\u6392\u5E8F</span>
        <span class="field-tag">sort</span>
      </label>
      <select class="select" id="performance-sort" name="sort">${a}</select>
    </div>`}function oc(){let e=document.getElementById("performance-filter-form");if(!e)return zi();let t=new FormData(e);return{process:String(t.get("process")||""),module:String(t.get("module")||""),status:String(t.get("status")||""),method:String(t.get("method")||""),model:String(t.get("model")||""),keyword:String(t.get("keyword")||"").trim(),from_date:String(t.get("from_date")||""),to_date:String(t.get("to_date")||""),min_duration:String(t.get("min_duration")||""),sort:String(t.get("sort")||"started_at:desc")}}function lc(e){if(e==null)return"null";if(typeof e=="object")try{let t=JSON.stringify(e);return t.length>160?`${t.slice(0,157)}\u2026`:t}catch{return String(e)}return String(e)}function cc(e){if(!e)return"";let t=new Date(e);if(Number.isNaN(t.getTime()))return"";let a=String(t.getHours()).padStart(2,"0"),s=String(t.getMinutes()).padStart(2,"0"),n=String(t.getSeconds()).padStart(2,"0"),i=String(t.getMilliseconds()).padStart(3,"0");return`${a}:${s}:${n}.${i}`}function nm(e,t){if(!e)return"";let a=new Date(e);return Number.isNaN(a.getTime())?"":new Date(a.getTime()+Math.max(0,Number(t)||0)).toISOString()}var rm=[{key:"parsing",label:"Parsing",hint:"\u8F38\u5165\u9577\u5EA6\u3001\u89E3\u6790\u6642\u9593",names:["rag.parse_question"],color:"#64748b"},{key:"embedding",label:"Embedding",hint:"Model\u3001Token\u3001Batch\u3001\u8017\u6642",names:["rag.embed_query"],color:"#3984c6"},{key:"qdrant",label:"Qdrant Search",hint:"Collection\u3001Filter\u3001Top K\u3001\u8017\u6642",names:["rag.qdrant_search"],color:"#d97706"},{key:"reranker",label:"Reranker",hint:"Model\u3001\u5019\u9078\u7B46\u6578\u3001\u8017\u6642",names:["rag.rerank"],color:"#8b5cf6"},{key:"context",label:"Context",hint:"Chunk \u6578\u3001Token \u6578\u3001\u8017\u6642",names:["rag.context"],fallbackNames:["rag.fetch_documents","rag.build_citations"],color:"#64748b"},{key:"llm",label:"LLM",hint:"Model\u3001Input/Output Token\u3001TTFT\u3001\u8017\u6642",names:["rag.llm_request"],color:"#16a34a"}],im=[{key:"parsing",label:"Parsing",hint:"\u8F38\u5165\u9577\u5EA6\u3001\u89E3\u6790\u6642\u9593",names:["rag.parse_question"],color:"#64748b"},{key:"law_retrieval",label:"\u6CD5\u898F\u6AA2\u7D22\u8207\u7D71\u8A08",hint:"\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22\u3001\u5224\u6C7A\u5F15\u7528\u7D71\u8A08",names:["rag.law_retrieval","rag.law_stats"],color:"#0ea5e9"},{key:"law_content",label:"\u6CD5\u689D\u8F09\u5165",hint:"Parquet \u689D\u6587\u8F09\u5165",names:["rag.law_content"],color:"#64748b"}],br={ok:"badge-ok",warn:"badge-warn",danger:"badge-danger",info:"badge-info",idle:"badge-neutral"};function fc(e){let t=e?.metadata?.rag_response||{},a=String(t.status||e?.metadata?.rag_status||e?.status||"");return a==="operational"||a==="success"?{label:"Completed",tone:"ok"}:a==="retrieval_only"?{label:"Abstain",tone:"warn"}:a==="preview"?{label:"Preview",tone:"info"}:a==="failed"||a==="error"?{label:"Failed",tone:"danger"}:{label:a||"Unknown",tone:"idle"}}function Ui(e){let t=Math.max(0,Number(e?.offset_ms)||0),a=Math.max(0,Number(e?.duration_ms)||0),s=Math.max(t,Number(e?.end_offset_ms)||t+a);return{...e,offset:t,end:s,duration:Math.max(a,s-t)}}function bc(e,t=0){let a=Array.isArray(e?.segments)?[...e.segments].sort((m,y)=>Number(m.offset_ms||0)-Number(y.offset_ms||0)):[],s=Math.max(Number(e?.total_ms)||0,Number(t)||0,...a.map(m=>Ui(m).end),1),n=String(e?.metadata?.rag_response?.answer_source||""),i=n==="structured"&&a.some(m=>m.name==="rag.law_retrieval"),l=(i?im:rm).map(m=>{let y=a.filter(w=>m.names.includes(w.name));!y.length&&m.fallbackNames&&(y=a.filter(w=>m.fallbackNames.includes(w.name)));let _=y.map(Ui),x=_.length?Math.min(..._.map(w=>w.offset)):null,L=_.length?Math.max(..._.map(w=>w.end)):null;return{...m,spans:_,start:x,end:L,duration:x===null?null:L-x}});for(let m of l){if(m.key!=="embedding"&&m.key!=="llm")continue;let y=[];for(let L of m.spans){let w=L.metadata||{},C=Number(w.load_duration_ms),F=Number.isFinite(C)&&C>0?C:0,E=Math.max(0,Number(L.duration)||0);y.push({...L,offset:L.offset,end:L.offset+F,duration:F,metadata:{...w,source_stage:m.label,model_load_ms:F,request_duration_ms:E,warm_duration_ms:Math.max(0,E-F),cold_start:F>=100},params:{...L.params||{},source_stage:m.label}})}if(!y.length)continue;let _=y.reduce((L,w)=>L+w.duration,0),x=m.spans.reduce((L,w)=>L+Math.max(0,Number(w.duration)||0),0);m.loadInfo={spans:y,total:_,requestTotal:x,ratio:x>0?Math.min(1,Math.max(0,_/x)):0}}let d=[...l],u=Math.max(0,...d.flatMap(m=>m.spans.map(y=>y.end))),v=e?.metadata?.rag_response||{},h=fc(e),b=Math.min(s,u);d.push({key:"response",label:"Response",hint:"\u7E3D\u8017\u6642\u3001\u5F15\u7528\u6578\u3001\u6210\u529F\u6216 Abstain",color:"#0f766e",spans:[{offset:b,end:s,duration:Math.max(0,s-b),status:h.tone==="danger"?"error":"ok",metadata:v,params:{},started_at:e?.started_at,finished_at:e?.finished_at}],start:b,end:s,duration:Math.max(0,s-b),responseMetadata:v});let p=Array.isArray(e?.decisions)?[...e.decisions].sort((m,y)=>Number(m.offset_ms||0)-Number(y.offset_ms||0)):[];for(let m of p){let y=m.stage==="routing"?"parsing":String(m.stage||""),_=d.find(x=>x.key===y)||d[d.length-1];_&&(Array.isArray(_.decisions)||(_.decisions=[]),_.decisions.push(m))}return om(d,s),{total:s,stages:d,decisions:p,decisionCount:p.length,response:v,traceStatus:h,requestId:e?.request_id||"",startedAt:e?.started_at,finishedAt:e?.finished_at,client:e?.client||{},models:Array.isArray(e?.summary?.models)?e.summary.models:[],hasLoad:d.some(m=>!!m.loadInfo),answerSource:n,structuredLaw:i}}function om(e,t){let a=e.reduce((i,o)=>i+Math.max(0,Number(o.duration)||0),0),s=a>0?t/a:1,n=0;for(let i of e){let o=Math.max(0,Number(i.duration)||0)*s;i.displayStart=n,i.displayDuration=o,i.displayEnd=n+o;let l=i.spans[0]||null,d=[],u=!1;if(l){let h=Math.max(0,Number(l.duration)||0),b=i.loadInfo?Math.max(0,Number(i.loadInfo.total)||0):0;if(i.loadInfo&&b>0&&i.spans.length===1&&h>0){let p=Math.min(l.end,l.offset+b),m=Math.max(0,p-l.offset),y=Math.max(0,l.end-p);if(m>0&&y>0){let _=nm(l.started_at,m),x={...l,offset:l.offset,end:p,duration:m,finished_at:_,metadata:{...l.metadata||{},source_stage:i.label,model_load_ms:m,request_duration_ms:h,warm_duration_ms:Math.max(0,h-m),cold_start:m>=100},params:{...l.params||{},source_stage:i.label}},L={...l,offset:p,end:l.end,duration:y,started_at:_,finished_at:l.finished_at};d.push({kind:"load",label:"Model Load",span:x,duration:m}),d.push({kind:"stage",label:`${i.label} \u63A8\u8AD6`,span:L,duration:y}),u=!0}}u||d.push({kind:"stage",label:i.label,span:l,duration:h})}i.detailSegments=d;let v=[];if(l&&o>0)if(u){let[h,b]=d,p=h.duration+b.duration,m=p>0?o*(h.duration/p):0,y={...i,key:"model_load",label:`Model Load \xB7 ${i.label}`,spans:[h.span],duration:h.duration},_={...i,label:`${i.label} \u63A8\u8AD6`,spans:[b.span],duration:b.duration};v.push({offset:n,duration:m,color:"#0ea5e9",kind:"load",tip:fr(y,h.span)}),v.push({offset:n+m,duration:Math.max(0,o-m),color:i.color,kind:"stage",tip:fr(_,b.span,{includeLoad:!1})})}else v.push({offset:n,duration:o,color:i.color,kind:"stage",tip:fr(i,l)});i.displaySegments=v,n+=o}}function Gi(e,{includeLoad:t=!0}={}){let a=[],s=(v,h)=>{h==null||h===""||a.push([v,String(h)])},n=e.spans[0]||null;if(!n)return s("\u72C0\u614B","\u6B64\u7D00\u9304\u6C92\u6709\u9019\u500B span"),a;let i=n.params||{},o=n.metadata||{},l=vc(n),d=Qi(n),u=(v,h)=>{let b=Number(v?.load_duration_ms);if(!Number.isFinite(b))return;let p=Math.max(0,b);s("Model Load",Se(p)),s("\u51B7\u555F\u52D5",p>=100?"\u662F":"\u5426\uFF08\u71B1\u555F\u52D5\uFF09");let m=Math.max(0,Number(h)||0);if(m>0){let y=Math.max(0,m-p);s("\u6263\u9664\u8F09\u5165\u5F8C",Se(y)),s("\u8F09\u5165\u5360\u6BD4",`${(p/m*100).toFixed(p/m>=.1?0:1)}%`)}};if(e.key==="response")return s("Trace \u72C0\u614B",e.responseMetadata.status||"\u2014"),s("Answer source",e.responseMetadata.answer_source||"\u2014"),s("Abstain",e.responseMetadata.abstain?"\u662F":"\u5426"),s("\u5F15\u7528\u7E3D\u6578",e.responseMetadata.citation_count??"\u2014"),s("\u5224\u6C7A\uFF0F\u6CD5\u898F\u5F15\u7528",`${e.responseMetadata.judgment_citations??"\u2014"} / ${e.responseMetadata.law_citations??"\u2014"}`),s("\u7E3D\u8017\u6642",Se(e.duration)),a;if(s("\u958B\u59CB",`${cc(n.started_at)||"\u2014"} \xB7 +${n.offset.toFixed(1)} ms`),s("\u7D50\u675F",`${cc(n.finished_at)||"\u2014"} \xB7 +${n.end.toFixed(1)} ms`),s("\u8017\u6642",Se(n.duration)),e.key==="parsing")s("\u8F38\u5165\u9577\u5EA6",o.input_length??i.input_length),s("\u6B63\u898F\u5316\u9577\u5EA6",o.normalized_length??i.normalized_length),s("\u79FB\u9664\u7A7A\u767D",o.trimmed_chars);else if(e.key==="embedding")s("Model",d||o.model||i.model),s("\u4E3B\u6A5F",l),s("Endpoint",o.active_base_url||o.base_url),s("Input tokens",o.prompt_eval_count),s("Batch",o.batch),s("\u5411\u91CF\u7DAD\u5EA6",o.dimensions),s("Fallback",o.fallback_used?"\u662F":"\u5426"),t&&u(o,n.duration);else if(e.key==="qdrant")s("Collection",o.collection||i.collection),o.filter&&s("Filter",lc(o.filter)),s("Top K",o.top_k??i.limit),s("Hits",o.hits),s("Unique judgments",o.unique_judgments),s("Top score",o.top_score);else if(e.key==="reranker")s("Model",d||o.model||i.model),s("\u4E3B\u6A5F",l),s("Endpoint",o.base_url||i.url),s("Rerank \u72C0\u614B",o.status),s("Fallback",o.fallback_used?"\u662F":"\u5426"),s("\u5019\u9078\u7B46\u6578",o.candidates),s("\u9078\u7528\u7B46\u6578",o.selected),s("Top score",o.top_score),Array.isArray(o.errors)&&o.errors.length&&s("\u932F\u8AA4",o.errors.join(" \xB7 "));else if(e.key==="context")s("Chunks",o.chunks),s("\u5224\u6C7A chunks",o.judgment_chunks),s("\u6CD5\u898F chunks",o.law_chunks),s("Token \u4F30\u7B97",o.token_estimate),s("Context \u5B57\u5143",o.context_chars),s("\u6587\u4EF6\u6578",o.documents);else if(e.key==="llm")s("Model",d||o.model||i.model),s("\u4E3B\u6A5F",l),s("Endpoint",o.base_url||i.url),s("Input tokens",o.input_tokens),s("Output tokens",o.output_tokens),s("TTFT",o.ttft_ms===null||o.ttft_ms===void 0?"\u2014":Se(o.ttft_ms)),s("API \u7E3D\u8017\u6642",o.total_duration_ms===null||o.total_duration_ms===void 0?"\u2014":Se(o.total_duration_ms)),t&&u(o,n.duration),s("Strict retry",o.strict?"\u662F":"\u5426");else if(e.key==="model_load"){if(s("Model",d||o.model||i.model),s("\u4E3B\u6A5F",l),s("\u4F86\u6E90\u968E\u6BB5",o.source_stage),s("\u51B7\u555F\u52D5",o.cold_start?"\u662F":"\u5426\uFF08\u71B1\u555F\u52D5\uFF09"),s("\u6A21\u578B\u547C\u53EB\u7E3D\u8017\u6642",o.request_duration_ms===null||o.request_duration_ms===void 0?"\u2014":Se(o.request_duration_ms)),s("\u8F09\u5165\u8017\u6642",o.model_load_ms===null||o.model_load_ms===void 0?"\u2014":Se(o.model_load_ms)),s("\u6263\u9664\u8F09\u5165\u5F8C\u6D41\u7A0B\u6642\u9593",o.warm_duration_ms===null||o.warm_duration_ms===void 0?"\u2014":Se(o.warm_duration_ms)),Number(o.request_duration_ms)>0&&Number(o.model_load_ms)>=0){let v=Number(o.model_load_ms)/Number(o.request_duration_ms)*100;s("\u8F09\u5165\u5360\u6BD4",`${v.toFixed(v>=10?0:1)}%`)}o.eval_duration_ms!==null&&o.eval_duration_ms!==void 0&&s("\u63A8\u8AD6\u8017\u6642",Se(o.eval_duration_ms))}else if(e.key==="segment"||e.key==="test_stage")if(s("Model",d||o.model||i.model),s("\u72C0\u614B",o.status||n.status),e.key==="test_stage")s("\u9032\u5EA6",o.progress===null||o.progress===void 0?"":`${Number(o.progress)||0}%`),n.error&&s("\u932F\u8AA4",n.error);else{n.error&&s("\u932F\u8AA4",n.error);for(let[v,h]of Object.entries(i).slice(0,10))s(v,lc(h))}return e.spans.length>1&&(e.key==="model_load"?s("\u5404\u6A21\u578B\u8F09\u5165",e.spans.map(v=>`${v.metadata?.source_stage||"model"} ${Qi(v)} ${Se(v.metadata?.model_load_ms||0)}`).join(" \xB7 ")):(s("Span \u6578",e.spans.length),s("Span \u660E\u7D30",e.spans.map((v,h)=>`#${h+1} +${v.offset.toFixed(0)}ms/${Se(v.duration)}`).join(" \xB7 ")))),n.module&&s("Module",n.module),n.function&&s("Function",n.function),a}function lm(e){let t=String(e||"").trim();if(!t)return"";try{return new URL(t.includes("://")?t:`http://${t}`).hostname||t}catch{return t}}function vc(e){let t=e?.metadata||{},a=String(t.provider_name||"").trim();if(a)return a;let s=String(t.active_base_url||t.base_url||e?.params?.url||"").trim();return lm(s)}function cm(e){let t=e?.metadata||{};return String(t.model||e?.params?.model||"").trim()}function Qi(e){let t=vc(e),a=cm(e);return a?t?`${t}:${a}`:a:""}function dm(e){let t=new Set;for(let a of e?.spans||[]){let s=Qi(a);s&&t.add(s)}return[...t]}function fr(e,t,a={}){let s=Gi({...e,spans:[t]},a);return[String(e.label||""),...s.map(([n,i])=>`${n}: ${i}`)].join(`
`)}function um(e,t){let a=e.spans||[],s=Array.isArray(e.decisions)?e.decisions:[],n=dm(e),i=Array.isArray(e.displaySegments)?e.displaySegments:null,o=7,l=Math.max(1,Math.min(4,a.length)),d=a.length>1,u=i?12:d?Math.max(12,l*o):12,v=i?i.map(x=>{if(Number(x.duration)<=0)return"";let L=Math.max(0,Math.min(100,x.offset/t*100)),w=Math.min(100-L,x.duration/t*100);return`<span class="rag-wf-bar is-sequential${x.kind==="load"?" is-load":""}" style="left:${L.toFixed(3)}%;width:${w.toFixed(4)}%;top:0;height:12px;--bar-color:${x.color}"
            data-rag-wf-tip="${r(x.tip)}"
            aria-label="${r(x.tip)}" role="img"></span>`}).join(""):a.slice(0,4).map((x,L)=>{if(Number(x.duration)<=0)return"";let w=Math.max(0,Math.min(100,x.offset/t*100)),C=Math.max(.35,Math.min(100-w,x.duration/t*100)),F=d?L*o:0,E=d?6:12,Z=fr(e,x);return`<span class="rag-wf-bar" style="left:${w.toFixed(3)}%;width:${C.toFixed(3)}%;top:${F}px;height:${E}px"
            data-rag-wf-tip="${r(Z)}"
            aria-label="${r(Z)}" role="img"></span>`}).join(""),h=Array.isArray(e.detailSegments)?e.detailSegments:[],b=h.length>1?h.map(x=>{let L=x.kind==="load"?{...e,key:"model_load",label:`Model Load \xB7 ${e.label}`,spans:[x.span],duration:x.duration}:{...e,label:`${e.label} \u63A8\u8AD6`,spans:[x.span],duration:x.duration},w=Gi(L,{includeLoad:x.kind!=="stage"});return`<div class="rag-wf-detail-group">
              <div class="rag-wf-detail-group-head">
                <strong>${r(x.label)}</strong>
                <span>${r(Se(x.duration))}</span>
              </div>
              <div class="rag-wf-detail-grid">${w.map(([C,F])=>`<span class="rag-wf-detail"><span>${r(C)}</span><strong>${r(F)}</strong></span>`).join("")}</div>
            </div>`}).join(""):"",p=Gi(e).map(([x,L])=>`<span class="rag-wf-detail"><span>${r(x)}</span><strong>${r(L)}</strong></span>`).join(""),m=h.length>1?`<div class="rag-wf-details is-split">${b}</div>`:`<div class="rag-wf-details">${p}</div>`,y=a.length?a.some(x=>x.status==="error")?"is-error":"":"is-missing",_=a.length?Se(e.duration):"\u672A\u8A18\u9304";return`<details class="rag-wf-stage ${y}" style="--stage-color:${e.color}">
    <summary class="rag-wf-stage-summary">
      <span class="rag-wf-stage-head">
        <span class="rag-wf-stage-label">
          <i aria-hidden="true"></i>
          <span><strong>${r(e.label)}</strong><small>${r(e.hint)}</small>${n.length?`<small class="rag-wf-model-line">${r(n.join(" \xB7 "))}</small>`:""}${s.length?`<small class="rag-wf-decision-badge">${c(s.length)} \u6C7A\u7B56</small>`:""}</span>
        </span>
        <span class="rag-wf-stage-meta">${_} \xB7 ${a.length?`${a.length} span`:"\u2014"} <span class="rag-wf-chevron">${f("chevronRight",12)}</span></span>
      </span>
      <span class="rag-wf-track" style="height:${u}px">${v}</span>
    </summary>
    ${gm(s)}
    ${m}
  </details>`}function hc(e,t,a=!1){let s=e.response||{},n=e.client||{},i=e.models||[];return`<div class="rag-wf-summary">
      <span>\u7E3D\u8017\u6642 <strong>${r(Se(e.total))}</strong></span>
      <span>Server <strong>${r(Se(t))}</strong></span>
      ${n.total_ms?`<span>Client <strong>${r(Se(n.total_ms))}</strong></span>`:""}
      ${n.render_ms!==void 0?`<span>Render <strong>${r(Se(n.render_ms))}</strong></span>`:""}
      <span>\u5F15\u7528 <strong>${r(String(s.citation_count??"\u2014"))}</strong></span>
      <span>Abstain <strong>${s.abstain?"\u662F":"\u5426"}</strong></span>
      ${e.decisionCount?`<span>\u6C7A\u7B56 <strong>${c(e.decisionCount)}</strong></span>`:""}
      ${i.length?`<span>Model <strong>${r(i.join(" \xB7 "))}</strong></span>`:""}
      ${a?'<span class="rag-wf-updating">\u66F4\u65B0\u4E2D\u2026</span>':""}
    </div>`}function hr(e,t,a="\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\uFF0C\u67E5\u770B\u53C3\u6578\u3001Token\u3001TTFT\u3001\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u8207\u4F86\u6E90\u6578\u91CF\u3002Waterfall \u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\uFF0C\u5E73\u884C\u57F7\u884C\u7684 span \u6703\u4F9D\u5BE6\u969B\u6642\u9593\u91CD\u758A\u986F\u793A\u3002",{legend:s=""}={}){return`<div class="rag-wf-axis"><span>0 ms</span><span>${r(Se(t))}</span></div>
    ${s}
    <div class="rag-wf-stages">${(e||[]).map(n=>um(n,t)).join("")}</div>
    <p class="rag-wf-hint">${r(a)}</p>`}function pm(e){let t=Array.isArray(e?.selected)?e.selected:e?.selected?[e.selected]:[],a=(Array.isArray(e?.options)?e.options:[]).filter(s=>t.includes(s.id)).map(s=>s.label||s.id);return a.length?a.join("\u3001"):t.length?t.join("\u3001"):"\u2014"}function $c(e){if(e==null||e==="")return"\u2014";if(Array.isArray(e))return e.length?e.map(t=>$c(t)).join("\u3001"):"\u2014";if(typeof e=="object")try{return JSON.stringify(e)}catch{return"\u2014"}return String(e)}function mm(e){let t=Object.entries(e||{}).filter(([,a])=>a!=null&&a!=="").slice(0,10);return t.length?`<div class="rag-wf-decision-result">
    ${t.map(([a,s])=>`<span class="rag-wf-decision-result-item"><span>${r(a)}</span><strong>${r($c(s))}</strong></span>`).join("")}
  </div>`:""}function gm(e){return!Array.isArray(e)||!e.length?"":`<div class="rag-wf-decisions">
    <div class="rag-wf-decisions-head">
      <span>\u6C7A\u7B56\u8A18\u9304</span>
      <span class="badge badge-neutral badge-mono">${c(e.length)}</span>
    </div>
    ${e.map((t,a)=>{let s=pm(t),n=(Array.isArray(t.options)?t.options:[]).map(i=>{let o=!!i.selected,l=i.evaluated!==!1;return`<div class="rag-wf-decision-option ${o?"is-selected":l?"is-considered":"is-skipped"}">
              <span class="rag-wf-decision-option-state">${r(o?"\u9078\u4E2D":l?"\u672A\u9078":"\u672A\u8A55\u4F30")}</span>
              <span class="rag-wf-decision-option-label">${r(i.label||i.id||"\u9078\u9805")}</span>
              <span class="rag-wf-decision-option-reason">${r(i.reason||"\u2014")}</span>
            </div>`}).join("");return`<details class="rag-wf-decision">
          <summary class="rag-wf-decision-summary">
            <span class="rag-wf-decision-seq">${a+1}</span>
            <span class="rag-wf-decision-question">${r(t.question||t.id||"\u6C7A\u7B56")}</span>
            <span class="rag-wf-decision-selected">${r(s)}</span>
            ${t.opaque?'<span class="rag-wf-decision-opaque">LLM \u9ED1\u7BB1</span>':""}
            <span class="rag-wf-chevron">${f("chevronRight",12)}</span>
          </summary>
          <div class="rag-wf-decision-body">
            <div class="rag-wf-decision-meta">
              <span>\u65B9\u6CD5</span><strong>${r(t.method||"\u2014")}</strong>
              <span>\u8017\u6642</span><strong>${r(Se(t.duration_ms||0))}</strong>
            </div>
            ${n||'<div class="rag-wf-decision-empty">\u6C92\u6709\u8A18\u9304\u9078\u9805\u3002</div>'}
            ${mm(t.result)}
            ${t.opaque?'<p class="rag-wf-decision-note">LLM \u5167\u90E8\u63A8\u7406\u4E0D\u53EF\u898B\uFF1B\u53EA\u8A18\u9304\u8F38\u5165\u6458\u8981\u3001\u8F38\u51FA\u8207\u8017\u6642\u3002</p>':""}
          </div>
        </details>`}).join("")}
  </div>`}function yc(e){let t=(e.stages||[]).some(i=>i.loadInfo),a=t?'<div class="rag-wf-legend"><span><i class="is-load"></i>Model Load\uFF08\u968E\u6BB5 bar \u524D\u6BB5\uFF09</span></div>':"",s=e.decisionCount?" \u6BCF\u500B\u968E\u6BB5\u53EF\u5C55\u958B\u6C7A\u7B56\u8A18\u9304\uFF1B\u672A\u8A55\u4F30\u7684\u9078\u9805\u6703\u6A19\u793A\u300C\u672A\u8A55\u4F30\u300D\uFF0C\u4E0D\u6703\u4E8B\u5F8C\u88DC\u7406\u7531\u3002":"",n=(e.structuredLaw?"\u6B64\u984C\u4F7F\u7528\u7D50\u69CB\u5316\u6CD5\u898F\u67E5\u8A62\uFF1A\u5BE6\u969B\u57F7\u884C Parsing\u3001\u6CD5\u898F\u6AA2\u7D22\u8207\u5224\u6C7A\u5F15\u7528\u7D71\u8A08\u3001\u6CD5\u689D\u8F09\u5165\u8207 Response\uFF1BEmbedding\uFF0FQdrant\uFF0FReranker\uFF0FContext\uFF0FLLM \u672A\u57F7\u884C\uFF0C\u56E0\u6B64\u4E0D\u5217\u5165\u6B64 waterfall\u3002":t?"\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7D50\u675F\u5F8C\u63A5\u7E8C\u4E0B\u4E00\u968E\u6BB5\uFF1BEmbedding\uFF0FLLM \u7684\u85CD\u8272\u524D\u6BB5\u70BA Model Load\uFF0C\u5F8C\u6BB5\u70BA\u63A8\u8AD6\u3002\u5BE6\u969B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001Token \u8207\u8F09\u5165\u5360\u6BD4\u53EF\u5C55\u958B\u67E5\u770B\u3002":"\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7D50\u675F\u5F8C\u63A5\u7E8C\u4E0B\u4E00\u968E\u6BB5\u3002\u5BE6\u969B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u8207 Token \u53EF\u5C55\u958B\u67E5\u770B\u3002")+s;return hr(e.stages,e.total,n,{legend:a})}function Ps(e,{serverDurationMs:t=0,loading:a=!1,embedded:s=!1}={}){if(!e||typeof e!="object")return"";let n=bc(e,t),i=n.traceStatus;return`<section class="report-card rag-wf-card${s?" rag-wf-embedded":""}">
    <div class="rag-wf-head">
      <div class="report-title-group">
        <div class="report-kicker">RAG PIPELINE WATERFALL</div>
        <div class="report-title">Single Query Trace
          <span class="badge ${br[i.tone]||br.idle}">${r(i.label)}</span>
        </div>
        <div class="report-sub">Trace ID:
          <span class="mono">${r(n.requestId||"\u2014")}</span>
          \xB7 ${r(we(n.startedAt))}
        </div>
      </div>
      <div class="rag-wf-actions">
        <a class="btn btn-secondary btn-sm" href="#/performance">
          ${f("activity",14)}<span>\u5B8C\u6574 Flow</span>
        </a>
      </div>
    </div>
    ${hc(n,t,a)}
    ${yc(n)}
  </section>`}var Ht=null,gn=0,fn=null,vr=null;function fm(){return Ht?.isConnected||(Ht=document.createElement("div"),Ht.className="rag-wf-tooltip",Ht.hidden=!0,document.body.appendChild(Ht)),Ht}function $r(){gn&&(window.clearTimeout(gn),gn=0),fn=null,Ht&&(Ht.hidden=!0)}function wc(e){if(!Ht||Ht.hidden||!e)return;let t=14,a=10,s=Ht.getBoundingClientRect(),n=e.x+t,i=e.y+t;n+s.width>window.innerWidth-a&&(n=e.x-s.width-t),i+s.height>window.innerHeight-a&&(i=e.y-s.height-t),Ht.style.left=`${Math.max(a,n)}px`,Ht.style.top=`${Math.max(a,i)}px`}document.addEventListener("pointerover",e=>{let t=e.target.closest?.(".rag-wf-bar[data-rag-wf-tip]");if(!t)return;let a=t.dataset.ragWfTip||"";!a||fn===t||($r(),fn=t,vr={x:e.clientX,y:e.clientY},gn=window.setTimeout(()=>{if(gn=0,fn!==t||!t.isConnected)return;let s=fm();s.textContent=a,s.hidden=!1,wc(vr)},100))});document.addEventListener("pointermove",e=>{if(fn){if(!e.target.closest?.(".rag-wf-bar[data-rag-wf-tip]")){$r();return}vr={x:e.clientX,y:e.clientY},Ht&&!Ht.hidden&&wc(vr)}});document.addEventListener("pointerout",e=>{let t=e.target.closest?.(".rag-wf-bar[data-rag-wf-tip]");if(!t)return;let a=e.relatedTarget;a instanceof Node&&t.contains(a)||$r()});window.addEventListener("scroll",$r,{capture:!0,passive:!0});function bm(e,t,a,s){if(s&&!e.length)return`<div class="report-card rag-wf-card">
      ${Be({tone:"danger",title:"RAG Pipeline \u8B80\u53D6\u5931\u6557",text:r(s.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-rag-waterfall">${f("refresh",14)}<span>\u91CD\u8A66</span></button>
      </div>
    </div>`;if(!e.length)return`<div class="report-card rag-wf-card">
      ${_t({iconName:"activity",title:a?"\u8B80\u53D6 RAG Pipeline\u2026":"\u5C1A\u7121 RAG Pipeline \u7D00\u9304",text:a?"\u6B63\u5728\u6574\u7406\u6700\u8FD1\u7684 RAG \u554F\u7B54 Trace\u3002":"\u7522\u751F\u65B0\u7684 RAG \u554F\u7B54\u5F8C\uFF0C\u9019\u88E1\u6703\u986F\u793A Parsing\u3001Embedding\u3001Qdrant\u3001Context\u3001LLM \u8207 Response \u7684 waterfall\u3002"})}
    </div>`;let n=e.find(u=>String(u.id)===String(t))||e[0],i=n.flow&&typeof n.flow=="object"?n.flow:{},o=bc(i,n.duration_ms),l=o.traceStatus,d=e.map(u=>{let v=fc(u.flow||{});return`<option value="${r(String(u.id))}" ${String(u.id)===String(n.id)?"selected":""}>#${r(String(u.id))} \xB7 ${r(we(u.started_at))} \xB7 ${r(Se(u.duration_ms))} \xB7 ${r(v.label)}</option>`}).join("");return`<section class="report-card rag-wf-card">
    <div class="rag-wf-head">
      <div class="report-title-group">
        <div class="report-kicker">RAG PIPELINE WATERFALL</div>
        <div class="report-title">Single Query Trace
          <span class="badge ${br[l.tone]||br.idle}">${r(l.label)}</span>
        </div>
        <div class="report-sub">Trace ID:
          <span class="mono">${r(o.requestId||n.request_id||"\u2014")}</span>
          \xB7 ${r(we(n.started_at))}
        </div>
      </div>
      <div class="rag-wf-actions">
        <label class="rag-wf-select">Trace
          <select class="select" data-rag-trace-select aria-label="\u9078\u64C7 RAG Trace">${d}</select>
        </label>
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-rag-waterfall">
          ${f("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    ${hc(o,n.duration_ms,a)}
    ${yc(o)}
  </section>`}function vm(e){let t=Array.isArray(e?.segments)?e.segments:[],a=Array.isArray(e?.models)?e.models:[],s=e?.client||{},n=Math.max(...t.map(l=>Number(l.avg_ms)||0),1),i=s.samples?Se(s.avg_total_ms??0):"\u2014",o=s.samples?Se(s.avg_render_ms??0):"\u2014";return`<div class="perf-flow-stats">
    <div class="perf-stat-grid">
      <div class="perf-stat">
        <span class="perf-stat-value">${c(e?.avg_segments??0)}</span>
        <span class="perf-stat-label">\u5E73\u5747\u6BB5\u6578\uFF08\u6A23\u672C\uFF09</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-value">${c(e?.max_segments??0)}</span>
        <span class="perf-stat-label">\u6700\u5927\u6BB5\u6578</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-value">${c(e?.sample_size??0)}</span>
        <span class="perf-stat-label">Flow \u6A23\u672C</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-value">${i}</span>
        <span class="perf-stat-label">\u5E73\u5747 Client \u5168\u6D41\u7A0B</span>
      </div>
      <div class="perf-stat">
        <span class="perf-stat-value">${o}</span>
        <span class="perf-stat-label">\u5E73\u5747\u524D\u7AEF Render</span>
      </div>
    </div>
    <div class="perf-flow-stats-grid">
      <div class="perf-flow-stat-panel">
        <div class="report-section-head">
          <span class="report-section-title">\u6A21\u578B\u4F7F\u7528\u6B21\u6578</span>
          <span class="muted" style="font-size:10.5px">flow.summary.models</span>
        </div>
        ${a.length?`<div class="perf-model-list">${a.map(l=>`<div class="perf-model-row">
                    <span class="chip">${r(l.label||"\u2014")}</span>
                    <span class="perf-model-count">${c(l.value)} \u6B21${l.avg_ms?` \xB7 \u5E73\u5747 ${Se(l.avg_ms)}`:""}</span>
                  </div>`).join("")}</div>`:'<p class="muted" style="font-size:12.1px">\u5C1A\u7121\u6A21\u578B\u8CC7\u6599\uFF1B\u65B0\u7684 Flow \u6703\u5F9E params.model \u81EA\u52D5\u5F59\u6574\u3002</p>'}
      </div>
      <div class="perf-flow-stat-panel">
        <div class="report-section-head">
          <span class="report-section-title">\u6700\u6162\u5340\u6BB5\uFF08\u5E73\u5747\uFF09</span>
          <span class="muted" style="font-size:10.5px">\u6700\u8FD1 ${c(e?.sample_size??0)} \u7B46</span>
        </div>
        ${t.length?`<div class="perf-seg-list">${t.slice(0,6).map(l=>`<div class="perf-seg-row">
                    <span class="perf-seg-name" title="${r(l.label)}">${r(l.label)}</span>
                    <span class="perf-seg-track"><span style="width:${Math.max(2,(Number(l.avg_ms)||0)/n*100).toFixed(1)}%"></span></span>
                    <span class="perf-seg-ms">${Se(l.avg_ms)}</span>
                  </div>`).join("")}</div>`:'<p class="muted" style="font-size:12.1px">\u5C1A\u7121\u5340\u6BB5\u8017\u6642\uFF1B\u9700\u6709\u542B flow \u7684\u65B0\u7D00\u9304\u3002</p>'}
      </div>
    </div>
  </div>`}function Et(e){let t=Math.max(0,Number(e)||0);if(!t)return"\u2014";if(t<1e3)return`${Math.round(t)} ms`;let a=Math.round(t/1e3),s=Math.floor(a/3600),n=Math.floor(a%3600/60),i=a%60;return s?`${s}h ${String(n).padStart(2,"0")}m ${String(i).padStart(2,"0")}s`:n?`${n}m ${String(i).padStart(2,"0")}s`:`${(t/1e3).toFixed(1)}s`}function _c(e){let t=String(e?.task||"").trim();return t?t==="auto"?"\u81EA\u52D5\u63A5\u7E8C":`task ${t}`:"\u7D22\u5F15"}function hm(e){let t=(e||[]).slice(-12);if(!t.length)return'<p class="muted" style="font-size:12.1px">\u5C1A\u7121\u7D22\u5F15\u7D00\u9304\u3002</p>';let a=Math.max(...t.map(s=>Number(s.points_per_second)||0),.1);return`<div class="index-run-bars">${t.map(s=>{let n=Number(s.points_per_second)||0,i=Math.max(2,n/a*100);return`<div class="index-run-row">
        <div class="index-run-label">
          <strong>${r(_c(s))}</strong>
          <span>${r(we(s.started_at))}</span>
        </div>
        <div class="index-run-track" title="${r(`${c(s.indexed_count)} \u7B46 \xB7 ${Et(s.duration_ms)} \xB7 ${c(s.batch_count)} \u6279`)}">
          <span style="width:${i.toFixed(1)}%"></span>
        </div>
        <div class="index-run-value">
          <strong>${n.toFixed(1)}</strong><span>\u7B46/\u79D2</span>
          <em>${c(s.indexed_count)} \u7B46 \xB7 ${Et(s.duration_ms)}</em>
        </div>
      </div>`}).join("")}</div>`}function $m(e){let t=(Array.isArray(e.time_breakdown)?e.time_breakdown:[]).map(a=>({...a,ms:Number(a.ms)||0,percent:Number(a.percent)||0})).filter(a=>a.ms>0);return t.length?`<div class="index-breakdown-bar">${t.map(a=>`<span class="index-seg index-seg-${r(a.key)}" style="width:${Math.max(.5,a.percent).toFixed(2)}%" title="${r(`${a.label} ${Et(a.ms)}\uFF08${a.percent.toFixed(1)}%\uFF09`)}"></span>`).join("")}</div>
    <div class="index-breakdown-legend">${t.map(a=>`<span class="index-legend-item">
            <i class="index-seg index-seg-${r(a.key)}"></i>
            <span>${r(a.label)}</span>
            <strong>${Et(a.ms)}</strong>
            <em>${a.percent.toFixed(1)}%</em>
          </span>`).join("")}</div>`:'<div class="index-chart-empty">\u6B64\u7B46\u7D22\u5F15\u7D00\u9304\u5C1A\u672A\u5305\u542B\u968E\u6BB5\u8A08\u6642\uFF1B\u5F8C\u7E8C\u7D22\u5F15\u6703\u8A18\u9304 llama-server Embedding\u3001Qdrant Upsert \u8207 PostgreSQL \u7D22\u5F15\u7D00\u9304\u7684\u6642\u9593\u7D44\u6210\u3002</div>'}function ym(e,t){let a=(Array.isArray(e)?e:[]).map(x=>({elapsed:Math.max(0,Number(x.elapsed_s)||0),indexed:Math.max(0,Number(x.indexed)||0)})).filter(x=>x.indexed>0);if(a.length<2)return"";let s=Math.max(...a.map(x=>x.elapsed),(Number(t)||0)/1e3,1),n=Math.max(...a.map(x=>x.indexed),1),i=760,o=150,l=12,d=12,u=i-l*2,v=o-d*2,h=a.map(x=>[l+x.elapsed/s*u,o-d-x.indexed/n*v]),b=h.map(([x,L],w)=>`${w===0?"M":"L"}${x.toFixed(1)},${L.toFixed(1)}`).join(" "),p=`${b} L${h[h.length-1][0].toFixed(1)},${o-d} L${h[0][0].toFixed(1)},${o-d} Z`,m=Math.max(1,Math.ceil(h.length/14)),y=h.map(([x,L],w)=>w%m===0||w===h.length-1?`<circle cx="${x.toFixed(1)}" cy="${L.toFixed(1)}" r="2.6" />`:"").join(""),_=[0,1,2,3].map(x=>{let L=d+v/3*x;return`<line x1="${l}" y1="${L.toFixed(1)}" x2="${i-l}" y2="${L.toFixed(1)}" class="index-chart-grid" />`}).join("");return`<div class="index-chart-card index-progress-card">
    <div class="index-chart-head">
      <span>\u672C\u6B21\u7D22\u5F15\u9032\u5EA6</span>
      <span>${c(n)} \u7B46 \xB7 ${Et(s*1e3)}</span>
    </div>
    <svg class="index-progress-svg" viewBox="0 0 ${i} ${o}" role="img" aria-label="\u7D22\u5F15\u9032\u5EA6\u6298\u7DDA\u5716">
      ${_}
      <path d="${p}" class="index-progress-area"></path>
      <path d="${b}" class="index-progress-line"></path>
      ${y}
      <line x1="${l}" y1="${o-d}" x2="${i-l}" y2="${o-d}" class="index-chart-axis"></line>
      <line x1="${l}" y1="${d}" x2="${l}" y2="${o-d}" class="index-chart-axis"></line>
    </svg>
    <div class="index-progress-labels">
      <span>0</span>
      <span>${Et(s*500)}</span>
      <span>${Et(s*1e3)}</span>
    </div>
  </div>`}function wm(e){if(!e||!e.latest)return"";let t=e.latest,a=Array.isArray(e.runs)?e.runs:[],s=e.average||{},n=t.coverage||{},i=n.total_judgments>0?`${c(n.indexed_judgments)} / ${c(n.total_judgments)}\uFF08${(100*n.indexed_judgments/n.total_judgments).toFixed(1)}%\uFF09`:"\u2014",o=[{label:"\u7576\u6B21\u57F7\u884C\u7B46\u6578",value:c(t.indexed_count),note:`${c(t.batch_count)} \u6279 \xD7 ${c(t.batch_size)} \u7B46`},{label:"\u5E73\u5747\u6BCF\u79D2\u7B46\u6578",value:`${(Number(t.points_per_second)||0).toFixed(1)}`,note:"\u7B46/\u79D2"},{label:"\u7576\u6B21\u4F7F\u7528\u6642\u9593",value:Et(t.duration_ms),note:`${c(t.scanned_count)} \u7B46\u5DF2\u6383\u63CF`},{label:"\u5E73\u5747\u6BCF\u6279\u6642\u9593",value:Et(t.batch_avg_ms),note:t.batch_min_ms||t.batch_max_ms?`\u6700\u5FEB ${Et(t.batch_min_ms)} \xB7 \u6700\u6162 ${Et(t.batch_max_ms)}`:"\u4EE5\u7E3D\u8017\u6642 \xF7 \u6279\u6578\u8A08\u7B97"}];return`<section class="index-perf-panel">
    <div class="index-perf-head">
      <div>
        <div class="report-section-title">\u7D22\u5F15\u6548\u80FD</div>
        <div class="index-perf-sub">\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 \xB7 \u6700\u8FD1 ${c(e.run_count)} \u6B21\u57F7\u884C</div>
      </div>
      <span class="chip">${r(_c(t))}</span>
    </div>
    <div class="index-perf-summary">
      ${o.map(l=>`<div class="index-perf-stat">
            <div class="summary-label">${r(l.label)}</div>
            <div class="index-perf-value">${r(l.value)}</div>
            <div class="index-perf-note">${r(l.note)}</div>
          </div>`).join("")}
    </div>
    <div class="index-perf-meta">
      <span><strong>\u6700\u8FD1\u4E00\u6B21</strong> ${r(we(t.started_at))}</span>
      <span><strong>batch</strong> ${c(t.batch_size)} \u7B46\uFF0F\u6279</span>
      <span><strong>embedding \u4E0A\u9650</strong> ${t.max_chars?`${c(t.max_chars)} \u5B57`:"\u2014"}</span>
      <span><strong>collection</strong> ${c(t.collection_points)} points</span>
      <span><strong>\u8986\u84CB\u7387</strong> ${r(i)}</span>
      <span><strong>\u5E73\u5747\u6BCF\u6B21\u57F7\u884C</strong> ${Et(s.duration_ms)} \xB7 ${(Number(s.points_per_second)||0).toFixed(1)} \u7B46/\u79D2</span>
    </div>
    <div class="index-charts">
      <div class="index-chart-card">
        <div class="index-chart-head">
          <span>\u6700\u8FD1\u7D22\u5F15\u541E\u5410</span>
          <span>\u7B46/\u79D2</span>
        </div>
        ${hm(a)}
      </div>
      <div class="index-chart-card">
        <div class="index-chart-head">
          <span>\u6700\u65B0\u4E00\u6B21\u6642\u9593\u7D44\u6210</span>
          <span>${Et(t.duration_ms)}</span>
        </div>
        ${$m(t)}
      </div>
    </div>
    ${ym(t.progress,t.duration_ms)}
  </section>`}var dc=["#22d3ee","#a78bfa","#f59e0b","#ec4899","#3b82f6","#10b981","#f97316","#8b5cf6","#64748b"];function uc(e){let t=String(e?.host||e?.url||"").trim(),a=e?.port?`:${e.port}`:"";return`${t||"\u2014"}${a}`}function _m(e,t,a,s){if(s&&!e)return`<div class="report-card rag-wf-card">
      ${Be({tone:"danger",title:"\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline \u8B80\u53D6\u5931\u6557",text:r(s.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-index-pipeline">${f("refresh",14)}<span>\u91CD\u8A66</span></button>
      </div>
    </div>`;let n=Array.isArray(e?.runs)?e.runs:[];if(!n.length)return`<div class="report-card rag-wf-card">
      ${_t({iconName:"layers",title:a?"\u8B80\u53D6\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline\u2026":"\u5C1A\u7121\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline \u7D00\u9304",text:a?"\u6B63\u5728\u6574\u7406\u6700\u8FD1\u7684\u7248\u672C\u5316\u7D22\u5F15\u7D00\u9304\u3002":"\u57F7\u884C\u300CQdrant\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u7248\u672C\u5EFA\u7F6E\u300D\u5F8C\uFF0C\u9019\u88E1\u6703\u986F\u793A host/model\u3001Blue-Green collection \u8207\u5404\u968E\u6BB5\u8017\u6642\u3002"})}
    </div>`;let i=n.find(L=>String(L.id)===String(t))||e?.latest||n[n.length-1],o=i?.pipeline&&typeof i.pipeline=="object"?i.pipeline:null,d=[...n].reverse().map(L=>{let w=Number(L.pipeline?.version_id||L.version_id||0),C=w?`v${String(w).padStart(3,"0")}`:"\u7D22\u5F15";return`<option value="${r(String(L.id))}" ${String(L.id)===String(i.id)?"selected":""}>${r(`${we(L.started_at)} \xB7 ${C} \xB7 ${Et(L.duration_ms)}`)}</option>`}).join(""),u=Number(o?.version_id||i.version_id||0),v=u?`v${String(u).padStart(3,"0")}`:"\u2014",h=o?.host||{},b=uc(h),p=o?.model||i.model||"\u2014",m=Number(o?.total_ms)||Number(i.duration_ms)||0,y=Array.isArray(o?.stages)?o.stages:[],_=y.map((L,w)=>({...L,ms:Math.max(0,Number(L.duration_ms)||0),color:dc[w%dc.length]})).filter(L=>L.ms>0).map(L=>`<span class="index-pipeline-seg" style="width:${(L.ms/Math.max(1,m)*100).toFixed(2)}%;background:${r(L.color)}" title="${r(`${L.label} ${Et(L.ms)}`)}"></span>`).join(""),x=y.map((L,w)=>{let C=Math.max(0,Number(L.duration_ms)||0),F=m>0?C/m*100:0,E=L.host&&typeof L.host=="object"?L.host:null;return`<div class="index-pipeline-row">
        <span class="index-pipeline-step">${String(w+1).padStart(2,"0")}</span>
        <div class="index-pipeline-copy">
          <div class="index-pipeline-title">
            <strong>${r(L.label||L.key||"\u968E\u6BB5")}</strong>
            ${Oe(L.status||"success")}
          </div>
          <span class="index-pipeline-detail">${r(L.detail||"\u2014")}</span>
          ${E?`<span class="index-pipeline-host">${f("server",12)} ${r(uc(E))} \xB7 ${r(L.model||p)}</span>`:""}
        </div>
        <div class="index-pipeline-time">
          <strong>${Et(C)}</strong>
          <span>${F.toFixed(1)}%</span>
        </div>
      </div>`}).join("");return`<section class="index-perf-panel index-pipeline-panel">
    <div class="index-perf-head">
      <div>
        <div class="report-section-title">\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline</div>
        <div class="index-perf-sub">Blue-Green collection\u3001host/model \u8207\u968E\u6BB5\u8017\u6642</div>
      </div>
      <div class="index-pipeline-actions">
        <select class="select index-pipeline-select" data-index-pipeline-select aria-label="\u9078\u64C7\u7D22\u5F15 Pipeline \u7D00\u9304">${d}</select>
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-index-pipeline">${f("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
    </div>
    ${o?`<div class="index-pipeline-meta">
            <span><strong>\u7248\u672C</strong> ${r(v)}</span>
            <span><strong>collection</strong> ${r(String(o.collection||"\u2014"))}</span>
            <span><strong>\u6A21\u5F0F</strong> ${r(String(o.build_mode||"\u2014"))}</span>
            <span><strong>\u672C\u6B21</strong> ${o.resumed?`\u63A5\u7E8C\uFF08\u5DF2\u7D22\u5F15 ${c(o.resumed_indexed)} \u7B46\uFF09`:"\u65B0\u5EFA\u7248\u672C"}</span>
            <span><strong>Host</strong> ${r(b)}</span>
            <span><strong>Model</strong> ${r(String(p))}</span>
            <span><strong>\u7E3D\u8017\u6642</strong> ${Et(m)}</span>
          </div>
          <div class="index-pipeline-bar">${_}</div>
          <div class="index-pipeline-list">${x}</div>`:'<div class="index-chart-empty">\u6B64\u7B46\u7D22\u5F15\u7D00\u9304\u5C1A\u672A\u5305\u542B Pipeline \u968E\u6BB5\u8CC7\u6599\uFF1B\u4E0B\u4E00\u6B21 Qdrant\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u7248\u672C\u5EFA\u7F6E\u6703\u8A18\u9304 host/model \u8207\u5404\u968E\u6BB5\u8017\u6642\u3002</div>'}
  </section>`}function km(e){let t=Number(e.total)||0,a=Number(e.page_size)||25,s=Number(e.page)||1,n=Math.max(1,Math.ceil(t/a)),i=t?(s-1)*a+1:0,o=Math.min(s*a,t);return`<div class="pagination-bar">
    <div class="pagination-info">
      \u7B2C <strong>${s}</strong> / ${n} \u9801 \xB7
      \u986F\u793A ${c(i)}\u2013${c(o)} / ${c(t)} \u7B46
    </div>
    <div class="pagination-actions">
      <label class="page-size">\u6BCF\u9801
        <select class="select" data-page-size aria-label="\u6BCF\u9801\u7B46\u6578">
          ${gc.map(l=>`<option value="${l}" ${l===a?"selected":""}>${l}</option>`).join("")}
        </select>
      </label>
      <button class="page-btn" type="button" data-action="prev-page" ${s<=1?"disabled":""} aria-label="\u4E0A\u4E00\u9801">${f("chevronLeft",13)}</button>
      <span class="page-btn" aria-hidden="true">${s}</span>
      <button class="page-btn" type="button" data-action="next-page" ${s>=n?"disabled":""} aria-label="\u4E0B\u4E00\u9801">${f("chevronRight",13)}</button>
    </div>
  </div>`}function Sm(e){let t=String(e?.module||"");return t.includes("static")||t.includes("frontend")?"#65a30d":t.includes("judgment.rag")?"#8b5cf6":t.includes("judgment.web.app")?"#3b82f6":t.includes("judgment.web.query")?"#d97706":t.includes("judgment.judgment_index")?"#0d9488":"#64748b"}function xm(e){let t=Ui(e),a=Math.max(0,Math.min(8,Number(e.depth)||0));return{key:"segment",label:`${"\u203A ".repeat(a)}${e.name||"unnamed"}`,hint:[e.module||"\u2014",e.function||"\u2014"].join(" \xB7 "),color:Sm(e),spans:[{...t,status:e.status||"ok",error:e.error,metadata:e.metadata||{},params:e.params||{},started_at:e.started_at,finished_at:e.finished_at}],start:t.offset,end:t.end,duration:t.duration}}function kc(e){return(e||[]).map(xm)}function Am(e,t){let a=e.flow&&typeof e.flow=="object"?e.flow:null,s=Array.isArray(a?.segments)?[...a.segments].sort((b,p)=>Number(b.seq)-Number(p.seq)):[],n=a?.summary||{},i=Array.isArray(n.models)?n.models:[],o=a?.client||{},l=a?.metadata||{},d=l.question||"",u=l.answer||"",v=d||u?`<div class="perf-flow-qa">
          ${d?`<div class="perf-flow-qa-row"><strong>RAG \u554F\u984C</strong><span>${r(d)}</span></div>`:""}
          ${u?`<div class="perf-flow-qa-row"><strong>RAG \u7B54\u6848</strong><span>${r(u)}</span></div>`:""}
        </div>`:"",h=Math.max(Number(a?.total_ms)||0,Number(e.duration_ms)||0,...s.map(b=>(Number(b.offset_ms)||0)+(Number(b.duration_ms)||0)),1);return`<details class="perf-record" ${t===0?"open":""}>
    <summary class="perf-record-summary">
      <span class="perf-record-id">#${r(String(e.id))}</span>
      <span class="perf-record-main">
        <span class="perf-record-title">${r(e.process||"\u672A\u547D\u540D")}</span>
        <span class="perf-record-path mono">${r(e.method||"")} ${r(e.path||"")}</span>
      </span>
      <span class="perf-record-time">${we(e.started_at)}</span>
      <span class="perf-record-duration">${Se(e.duration_ms)}</span>
      ${Oe(e.status)}
      <span class="perf-record-chevron">${f("chevronRight",14)}</span>
    </summary>
    <div class="perf-record-body">
      <div class="perf-flow-meta">
        <span><strong>Request</strong> <span class="mono">${r(e.request_id||a?.request_id||"\u2014")}</span></span>
        <span><strong>Server</strong> ${Se(e.duration_ms)}</span>
        ${o.total_ms?`<span><strong>Client \u5168\u6D41\u7A0B</strong> ${Se(o.total_ms)}</span>`:""}
        ${o.render_ms!==void 0?`<span><strong>Render</strong> ${Se(o.render_ms)}</span>`:""}
        <span><strong>Flow</strong> ${s.length} \u6BB5</span>
        ${s.length?"<span><strong>Waterfall</strong> \u6BCF\u500B segment \u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\u3001\u53EF\u9EDE\u9078\u5C55\u958B\u53C3\u6578</span>":""}
      </div>
      ${v}
      ${i.length?`<div class="chips perf-record-models">${i.map(b=>`<span class="chip">${r(b)}</span>`).join("")}</div>`:""}
      ${s.length?hr(kc(s),h,"\u6B64 Flow \u4F7F\u7528\u8207 RAG Pipeline \u76F8\u540C\u7684 waterfall\uFF1B\u6BCF\u500B segment \u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\uFF0C\u9EDE\u9078\u53EF\u67E5\u770B\u53C3\u6578\u3001module\uFF0Ffunction\u3001\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u8207\u932F\u8AA4\u3002"):`<div class="perf-no-flow">\u6B64\u7D00\u9304\u6C92\u6709 flow \u660E\u7D30\uFF08\u53EF\u80FD\u662F\u820A\u8CC7\u6599\u6216 CLI \u7D00\u9304\uFF09\u3002${e.params_text&&e.params_text!=="{}"?`<pre>${r(e.params_text)}</pre>`:""}</div>`}
      ${a?`<details class="flow-json">
              <summary>Flow JSON \xB7 ${s.length} \u6BB5</summary>
              <pre>${r(JSON.stringify(a,null,2))}</pre>
            </details>`:""}
    </div>
  </details>`}var pc={embedding:"Embedding",retrieval:"Qdrant \u6AA2\u7D22",rerank:"Reranker",context:"PostgreSQL \u53D6\u6587",llm:"LLM \u751F\u6210",validation:"\u5F15\u7528\u9A57\u8B49"};function qm(e){return{pending:"\u7B49\u5F85",running:"\u57F7\u884C\u4E2D",success:"\u5B8C\u6210",partial:"\u90E8\u5206\u6210\u529F",failed:"\u5931\u6557",skipped:"\u7565\u904E"}[e]||e||"\u672A\u77E5"}var Lm={embedding:"#3984c6",retrieval:"#d97706",rerank:"#8b5cf6",context:"#64748b",llm:"#16a34a",validation:"#8b5cf6"};function Mm(e,t){let a=Date.parse(e.started_at||""),s=Date.now(),n=Array.isArray(e.stage_order)?[...e.stage_order]:Object.keys(pc);for(let u of t)u.stage&&!n.includes(u.stage)&&n.push(u.stage);let i=[],o=0;for(let u of n){let v=t.filter(p=>p.stage===u);if(!v.length)continue;let h=v.map(p=>{let m=Date.parse(p.started_at||""),y=Number.isFinite(a)&&Number.isFinite(m)?Math.max(0,m-a):0,_=Math.max(0,Number(p.duration_ms)||0);p.status==="running"&&Number.isFinite(m)&&(_=Math.max(_,s-m));let x=y+_;return o=Math.max(o,x),{offset:y,end:x,duration:_,status:p.status==="failed"?"error":p.status==="running"?"running":"ok",started_at:p.started_at,finished_at:p.finished_at,error:p.error_message,metadata:{...p.details||{},model:p.model,status:p.status,progress:Number(p.progress)||0,module:p.module,function:p.function},params:{model:p.model}}}),b=h.reduce((p,m)=>p+m.duration,0);i.push({key:"test_stage",label:pc[u]||u,hint:`${h.length} \u500B\u7A0B\u5E8F`,color:Lm[u]||"#64748b",spans:h,start:h.length?Math.min(...h.map(p=>p.offset)):null,end:h.length?Math.max(...h.map(p=>p.end)):null,duration:b})}let l=e.status==="running"&&Number.isFinite(a)?Math.max(0,s-a):0,d=Math.max(Number(e.total_ms)||0,l,o,1);return{stages:i,total:d}}function Is(e,t,a,s={}){let n=s.showHistory!==!1,i=[`<option value="" ${a?"":"selected"}>\u76EE\u524D\uFF0F\u6700\u65B0\u6E2C\u8A66</option>`,...(t||[]).map(x=>`<option value="${r(x.run_id)}" ${x.run_id===a?"selected":""}>${r(qm(x.status))} \xB7 ${r((x.question||"\u672A\u547D\u540D").slice(0,28))} \xB7 ${r(we(x.started_at))}</option>`)].join(""),o=n?`<label class="test-flow-select-label">\u6B77\u53F2
        <select class="select" id="test-run-select">${i}</select>
      </label>
      <button class="btn btn-secondary btn-sm" type="button" id="test-flow-refresh">
        ${f("refresh",13)}<span>\u66F4\u65B0</span>
      </button>`:`<a class="btn btn-secondary btn-sm" href="#/performance">
        ${f("activity",13)}<span>\u6B77\u53F2 Flow</span>
      </a>`,l=`<div class="test-flow-head">
    <div class="test-flow-heading">
      <div class="eyebrow">PERFORMANCE TEST FLOW</div>
      <div class="test-flow-title">\u6E2C\u8A66\u6D41\u7A0B ${e?Oe(e.status):""}</div>
      <div class="test-flow-question">${e?r(e.question||"\u672A\u547D\u540D\u6E2C\u8A66"):"\u5C1A\u7121\u6E2C\u8A66\u6D41\u7A0B\u3002\u8ACB\u5230\u300C\u7CFB\u7D71\u6E2C\u8A66\u300D\u9801\u958B\u555F\u6E2C\u8A66\u6A21\u5F0F\uFF0C\u4E26\u5728 RAG \u9801\u63D0\u554F\u3002"}</div>
    </div>
    <div class="test-flow-actions">${o}</div>
  </div>`;if(!e)return`<div class="test-flow-panel card">${l}
      ${_t({iconName:"activity",title:"\u7B49\u5F85\u6E2C\u8A66\u6D41\u7A0B",text:"\u5230\u300C\u7CFB\u7D71\u6E2C\u8A66\u300D\u9801\u958B\u555F\u6E2C\u8A66\u6A21\u5F0F\u5F8C\uFF0C\u4E0B\u4E00\u6B21 RAG \u63D0\u554F\u6703\u57F7\u884C\u6240\u6709\u53EF\u7528\u6A21\u578B\uFF0C\u4E26\u5728\u9019\u88E1\u5373\u6642\u986F\u793A\u6BCF\u500B\u968E\u6BB5\u7684\u9032\u5EA6\u3002"})}
    </div>`;let d=Array.isArray(e.steps)?e.steps:[],u=Mm(e,d),v=e.models||{},h=e.status==="running"?`${Se(u.total)}\uFF08\u4F30\u7B97\uFF09`:Se(e.total_ms),b=d.find(x=>x.stage==="llm"&&x.model===e.summary?.primary_model)||d.find(x=>x.stage==="llm"&&x.details?.answer_preview),p=String(b?.details?.provider_name||"").trim(),m=p&&e.summary?.primary_model?`${p}:${e.summary.primary_model}`:e.summary?.primary_model||"",y=e.answer||b?.details?.answer_preview||"",_=`<div class="test-flow-answer">
    <div class="test-flow-answer-head">
      <span>RAG \u5F15\u64CE\u7B54\u6848</span>
      ${m?`<span class="mono">${r(m)}</span>`:""}
    </div>
    <p>${y?r(y):e.status==="running"?"\u6E2C\u8A66\u9032\u884C\u4E2D\uFF0C\u5C1A\u672A\u7522\u751F\u6700\u7D42\u7B54\u6848\u3002":"\u6B64\u6E2C\u8A66\u6C92\u6709\u4FDD\u5B58\u53EF\u986F\u793A\u7684\u7B54\u6848\u3002"}</p>
  </div>`;return`<div class="test-flow-panel card">
    ${l}
    <div class="test-flow-meta">
      <span><strong>Run</strong> <span class="mono">${r(e.run_id)}</span></span>
      <span><strong>\u958B\u59CB</strong> ${r(we(e.started_at))}</span>
      <span><strong>\u7E3D\u8017\u6642</strong> ${h}</span>
      <span><strong>Embedding</strong> ${Array.isArray(v.embedding)?v.embedding.length:0} \u500B</span>
      <span><strong>LLM</strong> ${Array.isArray(v.llm)?v.llm.length:0} \u500B</span>
      <span><strong>\u968E\u6BB5</strong> ${r(e.stage_label||e.stage||"\u2014")}</span>
    </div>
    ${_}
    ${u.stages.length?hr(u.stages,u.total,"\u6E2C\u8A66 Flow \u4F7F\u7528\u8207 RAG Pipeline \u76F8\u540C\u7684 waterfall\uFF1B\u6BCF\u500B\u7A0B\u5E8F\u4EE5\u7D55\u5C0D offset \u5B9A\u4F4D\uFF0C\u9EDE\u9078\u53EF\u67E5\u770B\u6A21\u578B\u3001\u72C0\u614B\u3001\u9032\u5EA6\u3001module\uFF0Ffunction \u8207\u932F\u8AA4\u3002"):'<p class="muted">\u6B64\u6E2C\u8A66\u6C92\u6709\u5340\u6BB5\u8CC7\u6599\u3002</p>'}
    <div class="test-flow-foot">
      <span>${e.status==="running"?"\u6E2C\u8A66\u57F7\u884C\u4E2D\uFF1B\u6B64\u5716\u8868\u6703\u81EA\u52D5\u66F4\u65B0\u3002":n?"\u6E2C\u8A66\u5DF2\u5B8C\u6210\uFF1B\u53EF\u5F9E\u4E0A\u65B9\u300C\u6B77\u53F2\u300D\u9078\u55AE\u9084\u539F\u5176\u4ED6 Flow\u3002":"\u6E2C\u8A66\u5DF2\u5B8C\u6210\uFF1B\u53EF\u81F3\u6548\u80FD\u5831\u8868\u67E5\u770B\u6B77\u53F2 Flow\u3002"}</span>
      ${m?`<span class="mono">primary=${r(m)}</span>`:""}
    </div>
  </div>`}function mc(e){let t=Array.isArray(e.rows)?e.rows:[],a=Array.isArray(e.summary)?e.summary:[],s=e.flow_stats||e.meta?.flow_stats||{},n=e.index_stats||null;return`<div class="report-card performance-flow-report" data-database="performance">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">PERFORMANCE FLOW REPORT</div>
        <div class="report-title">
          \u6548\u80FD\u5831\u8868 ${Oe(e.status||"ok")}
          <span class="chip">performance_records</span>
        </div>
        <div class="report-sub">
          ${c(e.total)} \u7B46\u7B26\u5408 \xB7 ${Se(e.duration_ms)} \xB7
          \u6BCF\u6B21\u57F7\u884C\u6309\u9215\u7684\u5B8C\u6574 Flow
        </div>
      </div>
      <div class="report-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-csv" ${t.length?"":"disabled"}>${f("download",14)}<span>CSV</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-json" ${t.length?"":"disabled"}>${f("file",14)}<span>JSON</span></button>
      </div>
    </div>
    ${a.length?`<div class="summary-strip">${a.map(i=>`<div class="summary-item">
                <div class="summary-label">${r(i.label)}</div>
                <div class="summary-value">${r(i.value)}</div>
              </div>`).join("")}</div>`:""}
    ${wm(n)}
    ${vm(s)}
    <div class="report-section-head perf-flow-list-head">
      <span class="report-section-title">Flow \u7D00\u9304</span>
      <span class="muted" style="font-size:10.5px">\u9EDE\u64CA\u5217\u5C55\u958B\u6A21\u7D44\u3001\u51FD\u6578\u3001\u53C3\u6578\u8207\u5340\u6BB5\u8017\u6642</span>
    </div>
    <div class="perf-record-list">
      ${t.length?t.map((i,o)=>Am(i,o)).join(""):_t({iconName:"activity",title:"\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684 Flow",text:"\u653E\u5BEC\u65E5\u671F\u3001\u6A21\u578B\u6216\u8017\u6642\u689D\u4EF6\u5F8C\u518D\u8A66\u4E00\u6B21\u3002"})}
    </div>
    ${km(e)}
    <details class="perf-query-details">
      <summary>\u67E5\u8A62\u8A9E\u53E5\u8207\u8B66\u544A</summary>
      <div class="query-box">
        <pre class="query-code">${r(e.query_text||"\u2014")}</pre>
        <button class="btn btn-secondary btn-sm btn-copy" type="button" data-action="copy-query">
          ${f("copy",12)}<span>\u8907\u88FD</span>
        </button>
      </div>
      ${Array.isArray(e.warnings)&&e.warnings.length?`<div class="warnings">${e.warnings.map(i=>`<div class="warning-line">${r(i)}</div>`).join("")}</div>`:""}
    </details>
  </div>`}async function Tm(e,t){let a=ma(),s=!1,n=zi(),i={processes:[],modules:[],statuses:[],methods:[],models:[]},o=1,l=25,d=null,u=[],v="",h=!1,b=null,p=!1,m=null,y="",_=!1,x=null,L=!1;e.innerHTML=`<section class="page data-page performance-page">
    <div class="page-header">
      <div class="data-page-heading">
        <div class="eyebrow">PERFORMANCE</div>
        <div class="data-title-line">
          <h1 class="page-title">\u6548\u80FD\u5831\u8868</h1>
          <p class="page-subtitle data-page-subtitle">\u8A18\u9304\u6BCF\u6B21\u57F7\u884C\u6309\u9215\u5F9E\u63A5\u6536\u547D\u4EE4\u5230\u56DE\u50B3\u7D50\u679C\u7684\u5B8C\u6574 Flow\uFF1A\u6A21\u7D44\u3001\u51FD\u6578\u3001\u53C3\u6578\u3001\u6A21\u578B\u8207\u5340\u6BB5\u8017\u6642\u3002</p>
        </div>
      </div>
      <div class="page-actions">
        ${a?'<span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>':""}
        <span class="badge badge-neutral badge-mono" id="performance-meta">PERFORMANCE \xB7 \u8B80\u53D6\u4E2D</span>
        <button class="btn btn-secondary" type="button" id="performance-refresh">
          ${f("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    <section class="status-panel performance-panel">
        <div id="performance-panel-overview">
          <div class="data-layout performance-data-layout">
            <aside class="card query-sidebar" aria-label="\u6548\u80FD\u7BE9\u9078">
              <form id="performance-filter-form" autocomplete="off">
                <div class="filter-block">
                  <div class="filter-head">
                    <span class="filter-title">Metadata \u689D\u4EF6</span>
                    <button class="filter-reset" type="button" data-action="reset">\u91CD\u8A2D</button>
                  </div>
                  <div class="filter-fields" id="performance-filter-fields">
                    <div class="skeleton skeleton-line" style="width:90%"></div>
                    <div class="skeleton skeleton-line" style="width:72%"></div>
                  </div>
                </div>
                <div class="sidebar-actions">
                  <button class="btn btn-primary" type="submit" id="performance-run">
                    ${f("search",15)}<span>\u57F7\u884C\u67E5\u8A62</span>
                  </button>
                </div>
              </form>
              <div class="sidebar-note">Flow \u5BEB\u5165 PostgreSQL \u7684 performance_records.flow\uFF08JSON\uFF09\uFF0C\u9810\u8A2D\u4FDD\u7559\u81F3\u5C11 90 \u5929\uFF1B\u53EF\u4F9D\u6A21\u578B\u3001\u7A0B\u5E8F\u3001\u6A21\u7D44\u8207\u8017\u6642\u7BE9\u9078\u3002</div>
            </aside>
            <section class="query-main" id="performance-main" aria-label="\u6548\u80FD\u5831\u8868" aria-live="polite">
              <div id="performance-test-flow"></div>
              <div id="performance-report">${pn({label:"\u6548\u80FD\u5831\u8868"})}</div>
            </section>
          </div>
        </div>
      <div id="performance-panel-pipeline" hidden></div>
      <div id="performance-panel-index-pipeline" hidden></div>
      <div id="performance-panel-benchmark" hidden></div>
    </section>
  </section>`;let w=e.querySelector("#performance-filter-fields"),C=e.querySelector("#performance-filter-form"),F=e.querySelector("#performance-test-flow"),E=e.querySelector("#performance-report"),Z=e.querySelector("#performance-panel-pipeline"),se=e.querySelector("#performance-panel-index-pipeline"),W=e.querySelector("#performance-meta"),N=e.querySelector("#performance-refresh"),k={overview:e.querySelector("#performance-panel-overview"),pipeline:e.querySelector("#performance-panel-pipeline"),"index-pipeline":e.querySelector("#performance-panel-index-pipeline"),benchmark:e.querySelector("#performance-panel-benchmark")},T=pa("performance",ic,"overview"),H=Y=>{T=ic.includes(Y)?Y:"overview",na("performance",T);for(let[U,ge]of Object.entries(k))ge&&(ge.hidden=U!==T);T==="benchmark"?W.textContent="BENCHMARK \xB7 RAG":T==="pipeline"?W.textContent="PERFORMANCE \xB7 RAG WATERFALL":T==="index-pipeline"?W.textContent="PERFORMANCE \xB7 INDEX PIPELINE":d&&(W.textContent=`PERFORMANCE \xB7 ${c(d.total)} \u7B46`)},R=Jl(e,{onNavigate:Y=>H(Y)});a&&(F.innerHTML=gs("\u7CFB\u7D71\u6E2C\u8A66\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650","\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u6548\u80FD\u5831\u8868\u3001RAG Pipeline \u8207\u7D22\u5F15 Pipeline\uFF1B\u6E2C\u8A66\u6D41\u7A0B\u8207 Benchmark \u57F7\u884C\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002"));let D=()=>{Z&&(Z.innerHTML=bm(u,v,h,b))},ae=async({force:Y=!1}={})=>{if(!(s||h)){if(p&&!Y){D();return}h=!0,u.length||D();try{let U=await B.performance({keyword:"/api/rag"},1,50);if(s)return;let ge=(Array.isArray(U.rows)?U.rows:[]).filter(de=>de.flow&&(String(de.path||"").includes("/api/rag")||String(de.process||"").includes("RAG")));u=ge,(!v||!ge.some(de=>String(de.id)===String(v)))&&(v=ge[0]?String(ge[0].id):""),b=null,p=!0}catch(U){if(s)return;b=U}finally{s||(h=!1,D())}}},ne=()=>{se&&(se.innerHTML=_m(m,y,_,x))},P=async({force:Y=!1}={})=>{if(!(s||_)){if(L&&!Y){ne();return}_=!0,m||ne();try{let U=await B.performance({},1,1);if(s)return;m=U.index_pipeline||U.index_stats||null;let ge=Array.isArray(m?.runs)?m.runs:[];(!y||!ge.some(de=>String(de.id)===String(y)))&&(y=m?.latest?String(m.latest.id):""),x=null,L=!0}catch(U){if(s)return;x=U}finally{s||(_=!1,ne())}}},me=Y=>{if(H(Y),Y==="benchmark"){if(a){let U=k.benchmark;U&&(U.innerHTML=gs("RAG Benchmark \u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650","\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u6548\u80FD\u5831\u8868\u8207 Pipeline\uFF1BBenchmark \u984C\u5EAB\u3001\u6A21\u578B\u8A2D\u5B9A\u3001\u57F7\u884C\u8207\u8A55\u5206\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002"));return}R.show()}Y==="pipeline"&&ae(),Y==="index-pipeline"&&P()},le=Y=>{Y.detail?.route==="performance"&&me(Y.detail.tab||"overview")};window.addEventListener("judgment:subnav",le);let qe=document.querySelector('[data-nav-group="performance"] [data-nav-tab="benchmark"]'),Pe=qe?.querySelector("[data-performance-lock]");qe&&(qe.classList.toggle("is-demo-locked",a),a?qe.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B Benchmark \u57F7\u884C":delete qe.dataset.demoLockTooltip,Pe&&(Pe.hidden=!a)),Z?.addEventListener("change",Y=>{Y.target.matches("[data-rag-trace-select]")&&(v=String(Y.target.value||""),D())}),Z?.addEventListener("click",Y=>{Y.target.closest('[data-action="refresh-rag-waterfall"]')&&ae({force:!0})}),se?.addEventListener("change",Y=>{Y.target.matches("[data-index-pipeline-select]")&&(y=String(Y.target.value||""),ne())}),se?.addEventListener("click",Y=>{Y.target.closest('[data-action="refresh-index-pipeline"]')&&P({force:!0})});let Ee=null,Je=[],ye="",ie=null,Ne="",je=()=>{w.innerHTML=sm(i,n)},Le=()=>{let Y=JSON.stringify({selected:ye,tick:Ee?.status==="running"?Math.floor(Date.now()/1e3):0,runs:Je.map(U=>`${U.run_id}:${U.status}`),run:Ee?{run_id:Ee.run_id,status:Ee.status,progress:Ee.progress,total_ms:Ee.total_ms,steps:(Ee.steps||[]).map(U=>`${U.stage}:${U.model}:${U.status}:${U.progress}:${U.duration_ms}`)}:null});Y!==Ne&&(Ne=Y,F.innerHTML=Is(Ee,Je,ye))},Ge=async()=>{if(!a)try{let Y=await B.testRuns(30);if(s)return;Je=Array.isArray(Y.runs)?Y.runs:[]}catch{if(s)return;Je=[]}},xe=async(Y=null)=>{if(!a)try{let U=Y&&!ye?Y:ye?await B.testRun(ye):await B.testRunCurrent();if(s)return;Ee=U.run||null,!ye&&Ee&&Ee.status!=="running"&&!Je.some(ge=>ge.run_id===Ee.run_id)&&await Ge(),Le()}catch{if(s)return;Ee=null,Le()}},I=async(Y=null)=>{s||ye||await xe(Y)},Q=()=>{a||s||ie||(ie=Dt("test-runs",(Y,U)=>I(U?.snapshot||null)))};F.addEventListener("change",async Y=>{Y.target.id==="test-run-select"&&(ye=String(Y.target.value||""),await xe())}),F.addEventListener("click",async Y=>{Y.target.closest("#test-flow-refresh")&&(ye="",await Ge(),await xe())});let J=async(Y=o,{quiet:U=!1}={})=>{o=Math.max(1,Number(Y)||1),n=oc();let ge=`judgment.performance.result.v1:${JSON.stringify({filters:n,page:o,pageSize:l})}`,de=Ia(ge,120*1e3);de&&o===1&&(d=de,E.innerHTML=mc(de),W.textContent=`PERFORMANCE \xB7 ${c(de.total)} \u7B46`);let Ye=E.querySelector(".report-card"),ut=document.activeElement?.matches?.("[data-page-size]")?document.activeElement.value:null;!!Ye?E.setAttribute("aria-busy","true"):(E.removeAttribute("aria-busy"),E.innerHTML=pn({label:"\u6548\u80FD\u5831\u8868"}));let $t=e.querySelector("#performance-run");U||ke($t,!0,"\u67E5\u8A62\u4E2D\u2026");try{let ue=await B.performance(n,o,l);if(s)return;if(d=ue,La(ge,ue),ue.index_pipeline){m=ue.index_pipeline;let Ve=Array.isArray(m.runs)?m.runs:[];(!y||!Ve.some(lt=>String(lt.id)===String(y)))&&(y=m.latest?String(m.latest.id):""),L=!0,x=null}if(o=Number(ue.page)||o,l=Number(ue.page_size)||l,E.removeAttribute("aria-busy"),E.innerHTML=mc(ue),ut!==null){let Ve=E.querySelector("[data-page-size]");Ve&&(Ve.value=String(l),Ve.focus({preventScroll:!0}))}W.textContent=`PERFORMANCE \xB7 ${c(ue.total)} \u7B46`,W.className="badge badge-neutral badge-mono"}catch(ue){if(s)return;E.removeAttribute("aria-busy"),E.innerHTML=pr(ue,{label:"\u6548\u80FD\u5831\u8868"}),A(ue.message||"\u6548\u80FD\u5831\u8868\u67E5\u8A62\u5931\u6557\u3002","danger")}finally{s||ke($t,!1)}},ee=async()=>{let Y=Ia("judgment.performance.options.v1",3e5);if(Y){i=Y,je(),B.performanceOptions().then(U=>{i=U,La("judgment.performance.options.v1",U),je()}).catch(()=>{});return}try{i=await B.performanceOptions(),La("judgment.performance.options.v1",i)}catch{i={processes:[],modules:[],statuses:[],methods:[],models:[]}}je()};return C.addEventListener("submit",Y=>{Y.preventDefault(),J(1)}),e.querySelector('[data-action="reset"]').addEventListener("click",()=>{n=zi(),o=1,je(),J(1)}),N.addEventListener("click",async()=>{if(T==="pipeline"){ke(N,!0,"\u6574\u7406\u4E2D\u2026");try{await ae({force:!0})}finally{s||ke(N,!1)}return}if(T==="index-pipeline"){ke(N,!0,"\u6574\u7406\u4E2D\u2026");try{await P({force:!0})}finally{s||ke(N,!1)}return}if(T==="benchmark"){if(a)return;ke(N,!0,"\u6574\u7406\u4E2D\u2026");try{await R.refresh()}finally{s||ke(N,!1)}return}n=oc(),N.disabled=!0,ke(N,!0,"\u6574\u7406\u4E2D\u2026"),await ee(),await Ge(),s||await xe(),s||await J(1),s||(N.disabled=!1,ke(N,!1))}),E.addEventListener("click",async Y=>{let U=Y.target.closest("[data-action]");if(!U||!d)return;let ge=U.dataset.action;if(ge==="retry"){J(o);return}if(ge==="prev-page"){J(Math.max(1,Number(d.page)-1),{quiet:!0});return}if(ge==="next-page"){let de=Math.max(1,Math.ceil(Number(d.total)/Number(d.page_size)));J(Math.min(de,Number(d.page)+1),{quiet:!0});return}if(ge==="copy-query"){let de=await Va(d.query_text||"");A(de?"\u67E5\u8A62\u8A9E\u53E5\u5DF2\u8907\u88FD\u3002":"\u7121\u6CD5\u8907\u88FD\u67E5\u8A62\u8A9E\u53E5\u3002",de?"ok":"warn");return}if(ge==="export-json"){let de=`performance-page-${d.page}.json`;Jt(de,JSON.stringify(gr(d),null,2),"application/json;charset=utf-8"),A(`\u5DF2\u532F\u51FA ${de}`,"ok");return}if(ge==="export-csv"){let de=`performance-page-${d.page}.csv`;Jt(de,mr(d),"text/csv;charset=utf-8"),A(`\u5DF2\u532F\u51FA ${de}`,"ok")}}),E.addEventListener("change",Y=>{Y.target.matches("[data-page-size]")&&(l=Number(Y.target.value)||25,gc.includes(l)||(l=25),J(1,{quiet:!0}))}),T!=="overview"&&me(T),a?(await ee(),s||await J(1)):(await Promise.allSettled([ee(),Ge()]),s||(await xe(),await J(1),Q())),t&&typeof t.setTitle=="function"&&t.setTitle(Qt),()=>{s=!0,window.removeEventListener("judgment:subnav",le),ie&&ie(),R.destroy()}}var Ic="q",Oc="share",eo="contentId",to="rag/share",Sc="https://judgment.ragdemo.win",jm=[["off_topic","\u7B54\u975E\u6240\u554F"],["supplement","\u88DC\u5145\u4E8B\u9805"],["suggested_answer","\u5EFA\u8B70\u65B0\u7B54\u6848"]],xc=0;function Em(){return xc+=1,`rag-opinion-panel-${xc}`}function Nm(e){let t=jm.map(([a,s])=>`<label class="rag-opinion-option">
      <input type="checkbox" name="opinion_reason" value="${r(a)}" />
      <span>${r(s)}</span>
    </label>`).join("");return`<section class="rag-opinion-panel" id="${e}" data-rag-opinion-panel hidden>
    <form class="rag-opinion-form" data-rag-opinion-form>
      <div class="rag-opinion-head">
        <div class="rag-opinion-title-group">
          <span class="rag-opinion-kicker">ANSWER OPINION</span>
          <strong class="rag-opinion-title">\u610F\u898B\u56DE\u994B</strong>
        </div>
        <button class="rag-opinion-close" type="button" data-rag-opinion-action="close" aria-label="\u95DC\u9589\u610F\u898B\u56DE\u994B">${f("x",14)}</button>
      </div>
      <fieldset class="rag-opinion-options">
        <legend class="sr-only">\u610F\u898B\u9078\u9805</legend>
        ${t}
      </fieldset>
      <label class="sr-only" for="${e}-comment">\u610F\u898B\u5167\u5BB9</label>
      <textarea class="input rag-opinion-comment" id="${e}-comment" name="comment" rows="3" maxlength="4000" placeholder="\u53EF\u4EE5\u5C07\u60A8\u7684\u610F\u898B\u5728\u4E0A\u65B9\u9EDE\u9078\u5F8C\uFF0C\u6309\u53F3\u4E0B\u300C\u9001\u51FA\u300D\u9375\u9001\u51FA"></textarea>
      <div class="rag-opinion-error" data-rag-opinion-error hidden></div>
      <div class="rag-opinion-footer">
        <span class="rag-opinion-privacy">\u8ACB\u52FF\u8F38\u5165\u500B\u4EBA\u8CC7\u6599\u3002\u610F\u898B\u8207\u63D0\u554F\uFF0F\u56DE\u7B54\u5FEB\u7167\u4FDD\u7559 180 \u5929\u3002</span>
        <button class="btn btn-primary btn-sm" type="submit" data-rag-opinion-submit>\u9001\u51FA</button>
      </div>
    </form>
  </section>`}var Cm=["\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5\u5982\u4F55\u8655\u7406\u91D1\u878D\u6D88\u8CBB\u722D\u8B70\uFF1F","\u8B49\u5238\u4EA4\u6613\u6CD5\u5C0D\u5167\u7DDA\u4EA4\u6613\u6709\u4EC0\u9EBC\u898F\u7BC4\uFF1F","\u9280\u884C\u6CD5\u5C0D\u5438\u6536\u5B58\u6B3E\u8207\u6388\u4FE1\u6709\u54EA\u4E9B\u9650\u5236\uFF1F","\u9280\u884C\u6CD5\u5C0D\u5F9E\u696D\u4EBA\u54E1\u6709\u90A3\u4E9B\u898F\u5B9A\uFF1F","\u4FDD\u96AA\u6CD5\u5C0D\u65BC\u696D\u52D9\u54E1\u4E0D\u7576\u62DB\u652C\u7684\u8CAC\u4EFB\u898F\u5B9A\uFF1F","\u9280\u884C\u6CD5\u6709\u591A\u5C11\u689D\u6587\uFF1F","\u8B49\u5238\u71DF\u696D\u54E1\u5E38\u89F8\u72AF\u4EC0\u9EBC\u6CD5\u898F\u6216\u547D\u4EE4\uFF1F","\u6709\u54EA\u4E9B\u6CD5\u898F\u662F\u548C\u58FD\u96AA\u53CA\u7522\u96AA\u76F8\u95DC\u7684\uFF1F"];function Rm(){return`<div class="answer-placeholder">
    <span class="empty-icon">${f("sparkles",26)}</span>
    <h2 class="empty-title">\u7B54\u6848\u53EA\u6703\u4F86\u81EA\u6AA2\u7D22\u5230\u7684\u5224\u6C7A\u53CA\u6CD5\u898F\u7247\u6BB5</h2>
    <p class="empty-text">\u9001\u51FA\u554F\u984C\u5F8C\uFF0C\u7CFB\u7D71\u6703\u5148\u4EE5 Qdrant \u6AA2\u7D22\u5224\u6C7A\uFF0C\u518D\u7531 LLM \u4F9D\u6AA2\u7D22\u7247\u6BB5\u751F\u6210\u56DE\u7B54\u4E26\u6A19\u793A\u5F15\u7528\u7DE8\u865F\u3002
      \u82E5\u5411\u91CF\u7D22\u5F15\u6216 LLM \u5C1A\u672A\u5C31\u7DD2\uFF0C\u6703\u660E\u78BA\u986F\u793A\u964D\u7D1A\u72C0\u614B\uFF0C\u4E0D\u6703\u6191\u7A7A\u751F\u6210\u7B54\u6848\u3002</p>
  </div>`}function Vi(){return`<section class="card answer-card rag-empty-answer">${Rm()}</section>`}function Dc(e,t={}){let a=r(e),n=!!(t?.feedback||{}).token,o=String(t?.feedback_sentiment||"")==="unsatisfied",l=n?Em():"";return`<div class="rag-answer-actions" role="group" aria-label="\u56DE\u7B54\u64CD\u4F5C">
    <button class="rag-answer-action" type="button" data-rag-answer-action="copy" data-question="${a}" title="\u8907\u88FD\u56DE\u7B54" aria-label="\u8907\u88FD\u56DE\u7B54">${f("copy",15)}<span class="sr-only">\u8907\u88FD\u56DE\u7B54</span></button>
    <button class="rag-answer-action" type="button" data-rag-answer-action="share" data-question="${a}" title="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50" aria-label="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50">${f("share",15)}<span class="sr-only">\u5EFA\u7ACB\u516C\u958B\u9023\u7D50</span></button>
    <button class="rag-answer-action" type="button" data-rag-answer-action="reask" data-question="${a}" title="\u91CD\u65B0\u751F\u6210\u56DE\u7B54" aria-label="\u91CD\u65B0\u751F\u6210\u56DE\u7B54">${f("refresh",15)}<span class="sr-only">\u91CD\u65B0\u751F\u6210\u56DE\u7B54</span></button>
    ${n?`<button class="rag-answer-feedback${o?" is-selected":""}" type="button" data-rag-answer-action="feedback" data-question="${a}" aria-expanded="false" aria-controls="${l}" aria-label="\u610F\u898B\u56DE\u994B">
            <span class="rag-answer-feedback-mark">${f("message",14)}</span>
            <span class="rag-answer-feedback-copy"><strong>\u610F\u898B\u56DE\u994B</strong><small>${o?"\u5DF2\u9001\u51FA\u610F\u898B":"\u56DE\u5831\u7B54\u6848\u554F\u984C"}</small></span>
          </button>`:""}
  </div>
  ${n?Nm(l):""}`}function Ac(e,t,{complete:a=!0}={}){let s=r(e);return`<div class="rag-turn${a?" is-complete":" is-pending"}">
    <div class="rag-user-block">
      <div class="rag-user-bubble">${s}</div>
      <div class="rag-user-actions" role="group" aria-label="\u554F\u984C\u64CD\u4F5C">
        <button class="rag-user-action" type="button" data-rag-question-action="copy" data-question="${s}" title="\u8907\u88FD\u554F\u984C" aria-label="\u8907\u88FD\u554F\u984C">${f("copy",15)}<span class="sr-only">\u8907\u88FD\u554F\u984C</span></button>
        <button class="rag-user-action" type="button" data-rag-question-action="share" data-question="${s}" title="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50" aria-label="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50">${f("share",15)}<span class="sr-only">\u5EFA\u7ACB\u516C\u958B\u9023\u7D50</span></button>
        <button class="rag-user-action" type="button" data-rag-question-action="edit" data-question="${s}" title="\u7DE8\u8F2F\u554F\u984C" aria-label="\u7DE8\u8F2F\u554F\u984C">${f("edit",15)}<span class="sr-only">\u7DE8\u8F2F\u554F\u984C</span></button>
        <button class="rag-user-action" type="button" data-rag-question-action="reask" data-question="${s}" title="\u91CD\u65B0\u63D0\u554F" aria-label="\u91CD\u65B0\u63D0\u554F">${f("refresh",15)}<span class="sr-only">\u91CD\u65B0\u63D0\u554F</span></button>
      </div>
    </div>
    <div class="rag-answer-block">
      <section class="card rag-assistant-turn" data-rag-answer>${t}</section>
    </div>
  </div>`}function Pm(e){let t=new URL(window.location.href);return t.search="",t.hash=`#/${to}?${eo}=${encodeURIComponent(e)}`,t.toString()}function Im(){let e=window.location.hash.replace(/^#\/?/,""),[t,a=""]=e.split("?"),s=t.replace(/\/+$/,"");if(s===to)return String(new URLSearchParams(a).get(eo)||"").trim();let n=s.match(/^rag\/share\/([^/]+)$/);if(!n)return"";try{return decodeURIComponent(n[1])}catch{return n[1]}}function Wi({keepToken:e=!1,token:t=""}={}){try{let a=new URL(window.location.href);a.searchParams.delete(Ic),a.searchParams.delete(Oc),a.hash=e&&t?`#/${to}?${eo}=${encodeURIComponent(t)}`:"#/rag",window.history.replaceState(null,"",`${a.pathname}${a.search}${a.hash}`)}catch{}}function Om(){try{let e=new URL(window.location.href),t=String(e.searchParams.get(Oc)||"").trim(),a=Im()||t,s=String(e.searchParams.get(Ic)||"").trim();return!a&&!s?null:{token:a.slice(0,64),question:s.slice(0,500)}}catch{return null}}function Ki(e){if(!e)return"";let t=Array.from(e.querySelectorAll("[data-rag-answer] .answer-text")).map(s=>String(s.textContent||"").trim()).filter(Boolean);if(t.length)return t.join(`

`);let a=e.querySelector("[data-rag-answer]");return a?String(a.innerText||"").trim():""}function Dm(e){let t=e&&typeof e=="object"?e:{};return{status:t.status,answer:t.answer,answer_source:t.answer_source,notice:t.notice,citations:Array.isArray(t.citations)?t.citations:[],judgments:Array.isArray(t.judgments)?t.judgments:[],reference_judgments:Array.isArray(t.reference_judgments)?t.reference_judgments:[],law_sources:Array.isArray(t.law_sources)?t.law_sources:[],matched_terms:Array.isArray(t.matched_terms)?t.matched_terms:[],law_answer:t.law_answer,law_framework:t.law_framework,llm_model:t.llm_model,embedding_model:t.embedding_model,duration_ms:t.duration_ms,show_sources:t.show_sources,retrieval:t.retrieval,rerank_degraded:t.rerank_degraded,degraded_reason:t.degraded_reason,partial:!1,streaming:!1}}async function Yi(e,t){let a=(Array.isArray(e)?e:[]).filter(o=>String(o?.question||"").trim()).map(o=>({question:String(o.question||"").trim().slice(0,500),asked_at:String(o.asked_at||""),payload:Dm(o.payload)}));if(!a.length){A("\u6C92\u6709\u53EF\u5EFA\u7ACB\u516C\u958B\u9023\u7D50\u7684\u5C0D\u8A71\u3002","warn");return}let s=null;try{s=await B.ragShareCreate({title:String(t||a[0]?.question||"").slice(0,200),turns:a})}catch{s=null}if(!s?.id){A("\u7121\u6CD5\u5EFA\u7ACB\u516C\u958B\u9023\u7D50\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger",6e3);return}let n=Pm(s.id);if(!await Va(n)){A("\u7121\u6CD5\u8907\u88FD\u516C\u958B\u9023\u7D50\uFF0C\u8ACB\u78BA\u8A8D\u700F\u89BD\u5668\u526A\u8CBC\u7C3F\u6B0A\u9650\u3002","danger",6e3);return}A("\u5DF2\u8907\u88FD\u516C\u958B\u9023\u7D50","ok",7e3,{detail:"\u4EFB\u4F55\u64C1\u6709\u6B64\u9023\u7D50\u7684\u4EBA\u90FD\u53EF\u4EE5\u67E5\u770B\u9019\u6BB5\u5C0D\u8A71\u3002",actionLabel:"\u958B\u555F\u9023\u7D50",onAction:()=>{window.open(n,"_blank","noopener,noreferrer")}})}function Bm(e,t){return Promise.race([e,new Promise((a,s)=>{window.setTimeout(()=>s(new Error("pipeline lookup timed out")),t)})])}async function Fm(e){if(!e||e.pipeline_flow)return e;let t=String(e._client_request_id||e.request_id||"").trim();if(!t)return e;for(let a=0;a<3;a+=1){try{let s=await Bm(B.performance({keyword:t},1,5),1800),n=(Array.isArray(s.rows)?s.rows:[]).find(i=>String(i.request_id||"")===t&&i.flow&&typeof i.flow=="object");if(n)return e.pipeline_flow=n.flow,e}catch{}a<2&&await new Promise(s=>window.setTimeout(s,250))}return e}function qc(e){return{status:e.status,answer:e.answer,answer_source:e.answer_source,notice:e.notice,citations:Array.isArray(e.citations)?e.citations:[],judgments:Array.isArray(e.judgments)?e.judgments:[],law_sources:Array.isArray(e.law_sources)?e.law_sources:[],matched_terms:Array.isArray(e.matched_terms)?e.matched_terms:[],law_answer:e.law_answer,law_framework:e.law_framework,llm_model:e.llm_model,embedding_model:e.embedding_model,duration_ms:e.duration_ms,show_sources:e.show_sources,pipeline_flow:e.pipeline_flow||null,test_run:e.test_run||null,request_id:e.request_id||"",feedback:e.feedback||null,feedback_sentiment:e.feedback_sentiment||"",partial:!1,streaming:!1}}var Hm={"http.request":"FastAPI \u63A5\u6536\u8ACB\u6C42","http.response":"\u56DE\u50B3\u7D50\u679C\u7D66\u524D\u7AEF","rag.answer_question":"RAG \u4E3B\u6D41\u7A0B","rag.coverage":"PostgreSQL \u7D22\u5F15\u8986\u84CB\u6AA2\u67E5","rag.law_retrieval":"\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22","rag.law_lookup":"\u6BD4\u5C0D\u554F\u984C\u4E2D\u7684\u6CD5\u898F\uFF0F\u547D\u4EE4\u540D\u7A31","rag.law_content":"\u8B80\u53D6\u6CD5\u898F\uFF0F\u547D\u4EE4\u689D\u6587","rag.qdrant_precheck":"Qdrant collection \u6AA2\u67E5","rag.search":"RAG \u6AA2\u7D22","rag.embed_query":"llama-server embedding \u67E5\u8A62\u5411\u91CF","rag.qdrant_search":"Qdrant \u5411\u91CF\u641C\u5C0B","rag.fetch_documents":"PostgreSQL \u8B80\u53D6\u5224\u6C7A","rag.postgres_fetch":"PostgreSQL \u5224\u6C7A\u67E5\u8A62","rag.build_citations":"\u6574\u7406\u5F15\u7528\u8207\u5224\u6C7A\u7247\u6BB5","rag.extract_excerpt":"\u64F7\u53D6\u76F8\u95DC\u7247\u6BB5","rag.llm":"LLM \u56DE\u7B54\u751F\u6210","rag.llm_request":"llama-server LLM \u751F\u6210","rag.validate_citations":"\u9A57\u8B49\u5F15\u7528\u7DE8\u865F","rag.test_mode":"\u6E2C\u8A66\u6A21\u5F0F\u591A\u6A21\u578B\u6D41\u7A0B","rag.preview_fallback":"\u6CD5\u898F\u9810\u89BD\u964D\u7D1A"};function zm(e){let t=String(e?.name||""),a=e?.params||{},s=String(a.model||a.embedding_model||"").trim();return t==="rag.llm_request"?`llama-server run ${s||"LLM"}`:t==="rag.llm"?`LLM \u56DE\u7B54\u751F\u6210${s?` \xB7 ${s}`:""}`:t==="rag.embed_query"?`llama-server embedding \u67E5\u8A62\u5411\u91CF${s?` \xB7 ${s}`:""}`:Hm[t]||t||"backend step"}function Lc(e){return[e?.module,e?.function,e?.name].filter(Boolean).join(" \xB7 ")}function Mc(e){let t=Number(e);return Number.isFinite(t)?`${c(Math.max(0,Math.round(t)))} ms`:"\u2014"}function Zi(e,t){if(!e)return;e.classList.toggle("is-open",t);let a=e.querySelector("#rag-process-body"),s=e.querySelector(".rag-process-toggle");a&&(a.hidden=!t),s&&(s.setAttribute("aria-expanded",String(t)),s.title=t?"\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B":"\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B")}function Um(){return`<div class="rag-process is-open" id="rag-process">
    <div class="rag-process-control">
      <button type="button" class="rag-process-toggle" id="rag-process-toggle"
        aria-expanded="true" aria-controls="rag-process-body" title="\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B">
        <span class="rag-process-toggle-label-collapsed">\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        <span class="rag-process-toggle-label-expanded">\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        ${f("chevronDown",11)}
      </button>
      <span class="rag-process-summary" id="rag-process-summary">\u57F7\u884C\u4E2D\u2026</span>
    </div>
    <div class="rag-process-body" id="rag-process-body">
      <div class="rag-process-list" id="rag-process-list">
        <div class="rag-process-item is-running" data-process-key="frontend" style="--depth:0">
          <span class="rag-process-dot"></span>
          <span class="rag-process-label">frontend HTTP request \u2192 FastAPI</span>
          <span class="rag-process-meta">\u9001\u51FA</span>
        </div>
      </div>
      <div class="rag-process-hint">\u986F\u793A\u6CD5\u898F\u7D50\u679C\u6642\u6703\u5148\u6536\u5408\uFF1B\u9EDE\u64CA\u6309\u9215\u53EF\u5C55\u958B\u5B8C\u6574\u6D41\u7A0B\u3002</div>
    </div>
  </div>`}function Bc(e){let t=e?.pipeline_flow&&typeof e.pipeline_flow=="object"?e.pipeline_flow:null;if(!t)return"";let a=Ps(t,{serverDurationMs:Number(e.duration_ms)||0,embedded:!0});if(!a)return"";let s=Array.isArray(t.decisions)?t.decisions.length:0;return`<div class="rag-process is-complete" id="rag-process">
    <div class="rag-process-control">
      <button type="button" class="rag-process-toggle" id="rag-process-toggle"
        aria-expanded="false" aria-controls="rag-process-body" title="\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B">
        <span class="rag-process-toggle-label-collapsed">\u5C55\u958B\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        <span class="rag-process-toggle-label-expanded">\u6536\u5408\u5F8C\u7AEF\u8655\u7406\u6D41\u7A0B</span>
        ${f("chevronDown",11)}
      </button>
      <span class="rag-process-summary" id="rag-process-summary">\u5B8C\u6210 \xB7 ${s} \u6C7A\u7B56</span>
    </div>
    <div class="rag-process-body" id="rag-process-body" hidden>${a}</div>
  </div>`}function Gm(e){let t=e.querySelector("#rag-process"),a=t?.querySelector("#rag-process-list"),s=t?.querySelector("#rag-process-summary"),n=performance.now(),i=new Map,o=(b,p,m)=>{let y=b.querySelector(p);y&&(y.textContent=m)},l=b=>{if(b.failed){o(b.element,".rag-process-meta","\u5931\u6557");return}if(b.hasChildren){o(b.element,".rag-process-meta","");return}o(b.element,".rag-process-meta",Mc(b.durationMs))},d=b=>{let p=b-1,m=[...i.values()].reverse();for(let y of m){if(p<0)break;y.depth<=p&&(y.hasChildren||(y.hasChildren=!0,y.element.dataset.hasChildren="true",y.finished&&l(y)),p=y.depth-1)}},u=b=>{if(!a)return null;let p=String(b?.seq??`step-${i.size+1}`),m=i.get(p);if(!m){let y=Math.max(0,Math.min(6,Number(b?.depth)||0));d(y);let _=document.createElement("div");_.className="rag-process-item is-running",_.dataset.processKey=p,_.style.setProperty("--depth",String(y)),_.innerHTML=`<span class="rag-process-dot"></span>
        <span class="rag-process-label"></span>
        <span class="rag-process-meta">\u57F7\u884C\u4E2D\u2026</span>`,a.appendChild(_),m={element:_,depth:y,hasChildren:!1,finished:!1,failed:!1,durationMs:0},i.set(p,m)}return o(m.element,".rag-process-label",zm(b)),m.element.title=Lc(b),m};return{step:b=>{let p=b?.segment;if(!p)return;let m=u(p);if(m){if(b.type==="segment_start"){m.element.classList.add("is-running"),o(m.element,".rag-process-meta","\u57F7\u884C\u4E2D\u2026");return}if(b.type==="segment_end"){let y=p.status==="error";m.element.classList.remove("is-running"),m.element.classList.toggle("is-error",y),m.finished=!0,m.failed=y,m.durationMs=Number(p.duration_ms)||0,l(m),m.element.title=[Lc(p),y&&p.error||""].filter(Boolean).join(" \xB7 ")}}},finish:(b=!0,p=null)=>{if(!t)return"";t.querySelectorAll(".rag-process-item.is-running").forEach(x=>{x.classList.remove("is-running");let L=x.dataset.hasChildren==="true";o(x,".rag-process-meta",L?"":b?"\u5B8C\u6210":"\u4E2D\u65B7")});let m=a?.children.length||i.size,y=Mc(Math.max(0,performance.now()-n)),_=b&&p?.pipeline_flow&&typeof p.pipeline_flow=="object"?p.pipeline_flow:null;if(s&&(s.textContent=b?`\u5B8C\u6210 \xB7 ${m} \u6B65 \xB7 ${y}`:`\u5931\u6557 \xB7 ${m} \u6B65`),_){let x=Ps(_,{serverDurationMs:Number(p.duration_ms)||0,embedded:!0}),L=t.querySelector("#rag-process-body");x&&L&&(L.innerHTML=x)}return t.classList.add("is-complete"),Zi(t,!1),t.outerHTML},collapse:()=>Zi(t,!1)}}function Tc(e,t=!1){let a=t?"\u6E2C\u8A66\u6A21\u5F0F\uFF1A\u6B63\u5728\u4F9D\u5E8F\u57F7\u884C\u6240\u6709\u53EF\u7528 embedding \u8207 LLM \u6A21\u578B\uFF0C\u53EF\u80FD\u9700\u8981\u6578\u5206\u9418\u2026":"\u6B63\u5728\u4EE5\u5411\u91CF\u76F8\u4F3C\u5EA6\u6AA2\u7D22\u5224\u6C7A\u7247\u6BB5\u4E26\u751F\u6210\u56DE\u7B54\uFF1B\u5FEB\u901F\u6A21\u5F0F\u901A\u5E38 2\u201310 \u79D2\u2026";return`<div class="answer-head">
      <div class="answer-head-left">${f("sparkles",16)}
        <span class="answer-head-title">\u6AA2\u7D22\u4E2D</span>
      </div>
      <div class="answer-head-meta"><span class="spinner"></span></div>
      ${t?"":Um()}
    </div>
    <div class="answer-body">
      <p class="answer-text">${a}\u300C${r(e)}\u300D</p>
      <div class="skeleton skeleton-line" style="margin-top:22px;width:92%"></div>
      <div class="skeleton skeleton-line" style="width:76%"></div>
      <div class="skeleton skeleton-line" style="width:84%"></div>
    </div>`}var jc={\u96F6:0,"\u3007":0,\u4E00:1,\u4E8C:2,\u5169:2,\u4E09:3,\u56DB:4,\u4E94:5,\u516D:6,\u4E03:7,\u516B:8,\u4E5D:9},Ec={\u5341:10,\u767E:100,\u5343:1e3};function Nc(e){let t=String(e||"").trim();if(!t)return null;if(/^\d+$/.test(t))return Number(t);let a=0,s=0,n=!1;for(let i of t)Object.prototype.hasOwnProperty.call(jc,i)?(s=jc[i],n=!0):Object.prototype.hasOwnProperty.call(Ec,i)&&(a+=(s||1)*Ec[i],s=0,n=!0);return n?a+s:null}function Fc(e){let t=String(e||"").replace(/\s+/g,"").replace(/^第/u,"");t=t.replace(/第[0-9〇零一二三四五六七八九十百千]+項(?:[、,，及或]?第[0-9〇零一二三四五六七八九十百千]+項)*$/u,""),t=t.replace(/條/g,"");let a=t,s="",n=t.match(/^(.*?)(?:之|-)([0-9〇零一二三四五六七八九十百千]+)$/u);n&&(a=n[1],s=n[2]);let i=Nc(a);if(i===null)return"";let o=s?Nc(s):null;return o?`${i}-${o}`:String(i)}function yr(e){return Fc(e)}function ao(e,{lawKey:t="",sourceType:a="",label:s=""}={}){let n=String(e||"").trim();return n?`<button class="chip chip-action" type="button"
    data-action="open-law-source"
    data-law-key="${r(t||n)}"
    data-source-type="${r(a||"")}"
    title="\u9EDE\u64CA\u958B\u555F ${r(n)} \u7684\u5B8C\u6574\u689D\u6587"
    aria-label="\u958B\u555F ${r(n)} \u7684\u5B8C\u6574\u689D\u6587">${r(s||n)}</button>`:""}function Qm(e){let t=String(e?.law_name||"").trim(),a=String(e?.article_no||"").replace(/\s+/g,"");if(!t||!a)return"";let s=(Array.isArray(e?.paragraphs)?e.paragraphs:[]).map(i=>String(i||"").trim()).filter(Boolean),n=`${t}${a}${s.join("\u3001")}`;return`<button class="chip chip-action" type="button"
    data-action="open-law-source"
    data-law-key="${r(t)}"
    data-source-type=""
    data-article-no="${r(a)}"
    title="\u9EDE\u64CA\u67E5\u770B ${r(n)} \u7684\u5B8C\u6574\u689D\u6587"
    aria-label="\u958B\u555F ${r(n)} \u7684\u5B8C\u6574\u689D\u6587">${r(n)}</button>`}function Jm(e){let t=String(e?.citation_status||"");return t==="cited"?"\u7B54\u6848\u5F15\u7528":t==="provided_not_cited"?"\u5DF2\u63D0\u4F9B\u7D66\u6A21\u578B\uFF0C\u7B54\u6848\u672A\u5F15\u7528":t==="reference_only"||e?.used_for_generation===!1?"\u50C5\u4F9B\u53C3\u8003\uFF08\u672A\u9032\u5165\u751F\u6210 prompt\uFF09":e?.used_for_generation===!0?"\u5DF2\u63D0\u4F9B\u7D66\u6A21\u578B":""}function Hc(e,t){let a=Number(e);return Number.isFinite(a)?a:t}function Vm(e,t,a=new Map){let s=e.score===null||e.score===void 0?"":`\u76F8\u4F3C\u5EA6 ${Number(e.score).toFixed(4)}`,n=String(e.court||"").trim(),i=[n,s].filter(Boolean).map(m=>`<span>${r(m)}</span>`).join(""),o=[n,e.jdate,s].filter(Boolean).map(m=>`<span>${r(m)}</span>`).join(""),l=Jm(e),d=l?`<span>${r(l)}</span>`:"",u=ag(e.law_citations,a,{interactive:!1}),v=(Array.isArray(e.matched_laws)?e.matched_laws:[]).slice(0,5).map(m=>`<span class="chip">${r(m)}</span>`).join(""),h=u||v?'<div class="citation-meta"><span>\u5224\u6C7A\u5F15\u7528\u6CD5\u898F\uFF0F\u547D\u4EE4</span></div>':"",b=e.jid?` data-action="open-parquet-judgment"
        data-jid="${r(e.jid)}"
        role="button"
        tabindex="0"
        aria-label="\u958B\u555F DB \u5132\u5B58\u539F\u6587\u5224\u6C7A ${r(e.jid)}"`:"",p=`
    <div class="citation-meta">${o||"<span>\u5224\u6C7A metadata</span>"}${d}</div>
    ${e.title?`<div class="citation-meta"><span>\u6848\u7531\uFF1A${r(e.title)}</span></div>`:""}
    ${h}
    ${u?`<div class="citation-law-rail">${u}</div>`:v?`<div class="chips" style="margin-top:6px">${v}</div>`:""}
    ${e.snippet?`<p class="citation-snippet">${r(e.snippet)}</p>`:""}
    ${e.jid?'<div class="citation-detail-foot">\u9EDE\u64CA\u5361\u7247\u958B\u555F\u539F\u6587\u5224\u6C7A</div>':""}`;return`<article class="citation citation-judgment">
    <span class="citation-index">[${Hc(e.index,t+1)}]</span>
    <div class="citation-body">
      <div class="citation-head"${b}>
        <h4 class="citation-name">${r(e.jid||"\u672A\u77E5\u6848\u865F")}</h4>
        <div class="citation-meta">${i||"<span>\u5224\u6C7A metadata</span>"}</div>
      </div>
    </div>
    <div class="citation-detail" hidden>${p}</div>
  </article>`}function Wm(e){let t=[e.court,e.jdate].filter(Boolean).map(n=>`<span>${r(n)}</span>`).join(""),a=[e.vector_score!==null&&e.vector_score!==void 0?`\u5411\u91CF ${Number(e.vector_score).toFixed(4)}`:"",e.rerank_score!==null&&e.rerank_score!==void 0?`rerank ${Number(e.rerank_score).toFixed(4)}`:""].filter(Boolean).map(n=>`<span>${r(n)}</span>`).join("");return`<article class="citation reference-judgment">
    <span class="citation-index">\u53C3</span>
    <div class="citation-body">
      <div class="citation-head"${e.jid?` data-action="open-parquet-judgment"
        data-jid="${r(e.jid)}"
        role="button"
        tabindex="0"
        title="\u9EDE\u64CA\u958B\u555F DB \u5132\u5B58\u539F\u6587\u5224\u6C7A"
        aria-label="\u958B\u555F DB \u5132\u5B58\u539F\u6587\u5224\u6C7A ${r(e.jid)}"`:""}>
        <h4 class="citation-name">${r(e.title||e.jid||"\u76F8\u95DC\u5224\u6C7A")}</h4>
        <div class="citation-meta">
          ${t||"<span>\u5224\u6C7A metadata</span>"}
          <span>\u50C5\u4F9B\u53C3\u8003\uFF08\u672A\u7528\u65BC\u751F\u6210\u7B54\u6848\uFF09</span>
        </div>
        ${e.jid?`<div class="citation-meta"><span>${r(e.jid)}</span></div>`:""}
        ${a?`<div class="citation-meta">${a}</div>`:""}
      </div>
    </div>
  </article>`}function Km(e,t){let a=[e.law_level,e.law_category,e.article_count?`${c(e.article_count)} \u689D`:""].filter(Boolean).map(o=>`<span>${r(o)}</span>`).join(""),s=e.law_url?`<a class="citation-link" href="${r(Yt(e.law_url))}" target="_blank" rel="noopener noreferrer">\u4F86\u6E90${f("external",11)}</a>`:"",n=e.law_key||e.law_name||"",i=n?` data-action="open-law-source"
        data-law-key="${r(n)}"
        data-source-type=""
        role="button"
        tabindex="0"
        title="\u9EDE\u64CA\u958B\u555F\u6CD5\u898F\uFF0F\u547D\u4EE4\u539F\u59CB\u689D\u6587"
        aria-label="\u958B\u555F ${r(e.law_name||"\u6CD5\u898F")} \u539F\u59CB\u689D\u6587"`:"";return`<article class="citation">
    <span class="citation-index">${String(Hc(e.index,t+1)).padStart(2,"0")}</span>
    <div class="citation-body"${i}>
      <h4 class="citation-name">${r(e.law_name||"\u672A\u547D\u540D\u6CD5\u898F")}</h4>
      <div class="citation-meta">${a||"<span>\u6CD5\u898F metadata</span>"}</div>
      ${e.snippet?`<p class="citation-snippet">${r(e.snippet)}</p>`:""}
    </div>
    ${s}
  </article>`}function Ym(e,t=150){let a=String(e||"").replace(/\s+/g," ").trim();return a?a.length>t?`${a.slice(0,t)}\u2026`:a:""}function Xm(e,t){return!Array.isArray(e)||!e.length?`<p class="answer-text">${r(t)}</p>`:`<div class="law-answer-list">${e.map(a=>{let s=a.law_key||"",n=a.source_type||"",i=a.law_name||"\u672A\u547D\u540D\u6CD5\u898F",o=a.source_label||(n==="order"?"\u547D\u4EE4":"\u6CD5\u898F"),l=Number(a.article_count||0),d=a.index!=null?`<span class="law-answer-index">[${r(String(a.index))}]</span>`:"",u=s?`<button class="law-answer-law" type="button"
            data-action="open-law-source"
            data-law-key="${r(s)}"
            data-source-type="${r(n)}"
            title="\u9EDE\u64CA\u958B\u555F ${r(i)} \u7684\u5B8C\u6574\u689D\u6587"
            aria-label="\u958B\u555F ${r(i)} \u7684\u5B8C\u6574\u689D\u6587">${r(i)}</button>`:`<strong>${r(i)}</strong>`,v=Array.isArray(a.articles)?a.articles:[],h=v.length?`<div class="law-answer-articles-label">\u76F8\u95DC\u689D\u6587</div>
          <div class="law-answer-articles">${v.map(b=>{let p=String(b.article_no||"").trim(),m=Ym(b.article_content);return!s||!p?`<div class="law-answer-article is-static">
                  <span class="law-answer-article-no">${r(p||"\u689D\u6587")}</span>
                  <span class="law-answer-article-text">${r(m)}</span>
                </div>`:`<button class="law-answer-article" type="button"
                data-action="open-law-source"
                data-law-key="${r(s)}"
                data-source-type="${r(n)}"
                data-article-no="${r(p)}"
                title="\u9EDE\u64CA\u67E5\u770B ${r(p)} \u7684\u5B8C\u6574\u5167\u5BB9"
                aria-label="\u958B\u555F ${r(i)} ${r(p)} \u7684\u5B8C\u6574\u689D\u6587">
                <span class="law-answer-article-no">${r(p)}</span>
                <span class="law-answer-article-text">${r(m)}</span>
              </button>`}).join("")}</div>`:"";return`<div class="law-answer-source">
        <div class="law-answer-source-head">
          ${u}
          <span class="law-answer-source-meta">\uFF08${r(o)}\uFF0C${c(l)} \u689D\uFF09</span>
          ${d}
        </div>
        ${h}
      </div>`}).join("")}</div>`}function _r(e){let t=String(e||"").trim();return t?Fc(t)||t:""}function Zm(e){let t=new Set,a=[],s=i=>{let o=String(i?.article_no||"").trim();if(!o)return;let l=_r(o);!l||t.has(l)||(t.add(l),a.push({article_no:o,article_content:String(i?.article_content||"").trim()}))};s(e?.first_article);let n=String(e?.zhi_example||"").trim();return n&&s({article_no:n}),s(e?.last_article),a}function eg(e){let t=String(e.law_key||""),a=String(e.law_name||"\u672A\u547D\u540D\u6CD5\u898F").trim(),s=String(e.source_type||""),n=e.index!==null&&e.index!==void 0?`<span class="law-rail-index">[${r(String(e.index))}]</span>`:"",i=t?`<button class="law-rail-name" type="button"
        data-action="open-law-source"
        data-law-key="${r(t)}"
        data-source-type="${r(s)}"
        aria-label="\u958B\u555F ${r(a)} \u7684\u5B8C\u6574\u689D\u6587">${r(a)}</button>`:`<span class="law-rail-name">${r(a)}</span>`,o=Array.isArray(e.articles)?e.articles:[],d=(o.length?o:Zm(e)).map(u=>{let v=String(u.article_no||"").trim();if(!v)return"";let h=_r(v);if(!t)return`<span class="law-rail-article is-static">${r(h)}</span>`;let b=String(u.article_content||"").trim(),p=b?`data-law-tip="${r(b)}"`:'data-law-tip-fetch="1"';return`<button class="law-rail-article" type="button"
        data-action="open-law-source"
        data-law-key="${r(t)}"
        data-source-type="${r(s)}"
        data-article-no="${r(v)}"
        data-law-tip-title="${r(`${a} \xB7 \u7B2C ${h} \u689D`)}"
        ${p}
        aria-label="\u67E5\u770B ${r(a)} \u7B2C ${r(h)} \u689D\u5B8C\u6574\u5167\u5BB9">${r(h)}</button>`}).filter(Boolean).join("");return d?`<div class="law-rail-source">
    <div class="law-rail-source-head">
      <span class="law-rail-label">${i}${n}<span class="law-rail-colon" aria-hidden="true">\uFF1A</span></span>
      <span class="law-rail-articles">${d}</span>
    </div>
  </div>`:""}function Cc(e){let t=(Array.isArray(e)?e:[]).map(a=>eg(a)).filter(Boolean).join("");return t?`<div class="law-rail-list">${t}</div>`:""}function tg(e){let t=new Map;return(Array.isArray(e)?e:[]).forEach(a=>{let s=String(a?.law_name||"").trim(),n=String(a?.law_key||""),i=String(a?.source_type||"");(Array.isArray(a?.articles)?a.articles:[]).forEach(o=>{let l=String(o?.article_no||"").trim(),d=_r(l),u=String(o?.article_content||"").trim();!s||!d||!u||t.set(`${s}|${d}`,{articleNo:l,content:u,lawKey:n,sourceType:i})})}),t}function ag(e,t,{interactive:a=!0}={}){if(!Array.isArray(e)||!e.length)return"";let s=new Map;return e.forEach(i=>{let o=String(i?.law_name||"").trim(),l=String(i?.article_no||"").replace(/\s+/g,""),d=_r(l);if(!o||!d)return;let u=s.get(o);u||(u=new Map,s.set(o,u)),u.has(d)||u.set(d,{articleNo:l,shortNo:d})}),s.size?`<div class="law-rail-list">${[...s.entries()].map(([i,o])=>{let l=[...o.values()].map(({shortNo:u})=>{if(!a)return`<span class="law-rail-article is-static">${r(u)}</span>`;let v=t?.get(`${i}|${u}`),h=v?.lawKey||i,b=v?.sourceType||"",p=v?.content||"",m=p?`data-law-tip="${r(p)}"`:'data-law-tip-fetch="1"';return`<button class="law-rail-article" type="button"
            data-action="open-law-source"
            data-law-key="${r(h)}"
            data-source-type="${r(b)}"
            data-article-no="\u7B2C${r(u)}\u689D"
            data-law-tip-title="${r(`${i} \xB7 \u7B2C ${u} \u689D`)}"
            ${m}
            aria-label="\u67E5\u770B ${r(i)} \u7B2C ${r(u)} \u689D\u5B8C\u6574\u5167\u5BB9">${r(u)}</button>`}).join("");return`<div class="law-rail-source">
        <div class="law-rail-source-head">
          <span class="law-rail-label">${a?`<button class="law-rail-name" type="button"
            data-action="open-law-source"
            data-law-key="${r(i)}"
            aria-label="\u958B\u555F ${r(i)} \u7684\u5B8C\u6574\u689D\u6587">${r(i)}</button>`:`<span class="law-rail-name is-static">${r(i)}</span>`}<span class="law-rail-colon" aria-hidden="true">\uFF1A</span></span>
          <span class="law-rail-articles">${l}</span>
        </div>
      </div>`}).join("")}</div>`:""}function sg(e,t){if(!Array.isArray(e)||!e.length)return"";let a=new Map((Array.isArray(t)?t:[]).map(s=>[String(s.law_name||""),s]));return`<div class="answer-section-label" style="margin-top:18px">
      <span>\u547D\u4E2D\u8A5E\u5F59</span>
    </div>
    <div class="chips">${e.map(s=>{let n=a.get(String(s));return n?.law_key?ao(s,{lawKey:n.law_key,sourceType:n.source_type||""}):`<span class="chip">${r(s)}</span>`}).join("")}</div>`}function ng(e){let t=String(e||"");return t==="operational"?"is-ok":t==="standby"?"is-idle":"is-down"}function rg(e){let t=String(e||"");return t==="operational"?"":t==="standby"?"\u5099\u63F4":t==="disabled"?"\u505C\u7528":t==="not_configured"?"\u672A\u8A2D\u5B9A":"\u96E2\u7DDA"}function Xi(e,{fallback:t=!1}={}){if(!e)return`<span class="rag-model-cell is-empty">
      <span class="rag-model-state is-idle" aria-hidden="true"></span>
      <span class="rag-model-name">\u672A\u8A2D\u5B9A</span>
    </span>`;let a=String(e.label||"").trim()||[e.host,e.model].filter(Boolean).join(":"),s=String(e.status||""),n=!["operational","standby"].includes(s),i=t&&!n?"\u5099\u63F4":rg(s),o=n?"is-down":ng(s),l=[a,e.url,i].filter(Boolean).join(" \xB7 ");return`<span class="rag-model-cell" title="${r(l)}">
    <span class="rag-model-state ${o}" aria-hidden="true"></span>
    <span class="rag-model-name">${r(a)}</span>
    ${i?`<span class="rag-model-note">${r(i)}</span>`:""}
  </span>`}function ig(e,t){let a=Array.isArray(e)?e:[],s=[{kind:"chat",label:"Chat"},{kind:"embedding",label:"Embedding"},{kind:"rerank",label:"Rerank"}],n=new Map(a.map(o=>[String(o.kind||""),o])),i=s.map(o=>{let l=n.get(o.kind)||o;return`<tr>
        <td class="rag-model-kind">${r(l.label||o.label)}</td>
        <td>${Xi(l.active)}</td>
        <td>${Xi(l.default)}</td>
        <td>${Xi(l.fallback,{fallback:!0})}</td>
      </tr>`}).join("");return`<div class="rag-model-strip">
    <div class="rag-model-strip-head">
      <span class="rag-model-strip-title">${f("layers",13)} Models</span>
      <button class="btn btn-ghost btn-sm rag-model-refresh" type="button"
        data-rag-action="refresh-models"
        ${t?"disabled":""}>
        ${f("refresh",12)}<span>${t?"\u6AA2\u67E5\u4E2D\u2026":"\u91CD\u65B0\u6AA2\u67E5"}</span>
      </button>
    </div>
    <table class="rag-model-table">
      <thead><tr><th>\u6A21\u578B</th><th>\u4F7F\u7528\u4E2D</th><th>Default x570</th><th>Fallback mbp</th></tr></thead>
      <tbody>${i}</tbody>
    </table>
  </div>`}function wr({tone:e,title:t,text:a,modelSummary:s=[],refreshing:n=!1,expanded:i=!1}){let o=e==="ok"?"is-ok":e==="warn"?"is-warn":"is-info",l=e==="ok"?"check":e==="warn"?"alert":"info",d=e==="ok"?"badge-ok":e==="warn"?"badge-warn":"badge-info";return`<section class="rag-mode-card ${o}${i?" is-expanded":""}">
    <div class="rag-mode-head" role="button" tabindex="0" aria-expanded="${i}">
      <span class="rag-mode-icon" aria-hidden="true">${f(l,14)}</span>
      <div class="rag-mode-copy">
        <strong>${r(t)}</strong>
        <p>${r(a)}</p>
      </div>
      <span class="badge ${d}">3 \u500B\u6A21\u578B</span>
      <span class="rag-mode-chevron" aria-hidden="true">${f("chevronDown",14)}</span>
    </div>
    ${ig(s,n)}
  </section>`}function zc(e,t=""){let a=Array.isArray(e.citations)?e.citations:[],s=Array.isArray(e.judgments)?e.judgments:[],n=Array.isArray(e.reference_judgments)?e.reference_judgments:[],i=Array.isArray(e.law_sources)?e.law_sources:[],o=e.retrieval||{},l=Array.isArray(e.matched_terms)?e.matched_terms:[],d=e.status||"preview",u=!!e.partial,v=!!e.streaming,h=!!e.rerank_degraded,b=!!e.show_sources||!u,p=e.answer_source==="structured",m=String(e.law_answer||"").trim(),y=e.law_framework||null,_=Array.isArray(y?.rows)?y.rows:[],x=Array.isArray(y?.sources)?y.sources:[],L=_.length>0,w=!!m&&!p&&!L,C=w&&i.length>0,F=tg(i),E=s.filter(xe=>xe.used_for_generation===!0).length,Z=s.some(xe=>xe.used_for_generation!==void 0),se=s.length?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u5F15\u7528\u5224\u6C7A \xB7 ${s.length} \u7B46${Z?`\uFF08${E} \u7B46\u9032\u5165 prompt\uFF09`:""}</span>
        <span>vector retrieval \xB7 [\u7DE8\u865F] \u5C0D\u61C9\u56DE\u7B54\u5F15\u7528</span>
      </div>
      <div class="citation-list">${s.map((xe,I)=>Vm(xe,I,F)).join("")}</div>`:"",W=o.judgment_limit_applied&&n.length?`<div class="reference-judgment-note">
          <span>\u672C\u984C\u4F9D\u984C\u610F\u4E3B\u8981\u8A62\u554F\u6CD5\u898F\u898F\u5B9A\uFF0C\u6545\u5224\u6C7A\u50C5\u986F\u793A ${s.length} \u7B46\u4F5C\u70BA\u53C3\u8003\u3002\u53E6\u6709 ${n.length} \u7B46\u76F8\u95DC\u5224\u6C7A\uFF08${n.some(xe=>xe.rerank_score!==null&&xe.rerank_score!==void 0)?"\u4F9D rerank \u5206\u6578\u6392\u5E8F":"\u4F9D\u6AA2\u7D22\u5206\u6578\u6392\u5E8F"}\uFF09\uFF0C</span>
          <details class="reference-judgments">
            <summary><span class="reference-judgments-toggle-closed">\u5C55\u958B\u67E5\u770B</span><span class="reference-judgments-toggle-open">\u6536\u5408\u67E5\u770B</span></summary>
            <div class="citation-list reference-judgment-list">${n.map(xe=>Wm(xe)).join("")}</div>
          </details>
        </div>`:"",N=i.length&&!w?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u5F15\u7528\u6CD5\u898F\uFF0F\u547D\u4EE4 \xB7 ${i.length} \u7B46</span>
        <span>\u9EDE\u64CA\u689D\u865F\u67E5\u770B\u5B8C\u6574\u689D\u6587</span>
      </div>
      ${Cc(i)}`:"",k=!s.length&&a.length?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u5F15\u7528\u6CD5\u898F \xB7 ${a.length} \u7B46</span>
        <span>metadata match</span>
      </div>
      <div class="citation-list">${a.map((xe,I)=>Km(xe,I)).join("")}</div>`:"",T=C?`<div class="answer-divider"></div>
      <div class="answer-section-label">
        <span>\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22\u7D50\u679C</span>
        <span>${i.length} \u7B46\u4F86\u6E90 \xB7 \u9EDE\u64CA\u689D\u865F\u770B\u5168\u6587</span>
      </div>
      ${Cc(i)}`:"",H="",R="",ae=b||u&&i.length>0?[C?T:"",b&&!C?N:"",b?se:"",b?W:"",b?k:""].filter(Boolean).join(""):"";ae?R=`<aside class="rag-answer-sources" aria-label="\u5F15\u7528\u4F86\u6E90">${ae}</aside>`:!u&&!w&&!L&&(H=`<div class="answer-divider"></div>
      ${_t({iconName:"file",title:"\u6C92\u6709\u53EF\u5F15\u7528\u7684\u4F86\u6E90",text:d==="retrieval_only"?"\u76EE\u524D\u5DF2\u5EFA\u7ACB\u7684\u5411\u91CF\u7D22\u5F15\u4E2D\u6C92\u6709\u8DB3\u5920\u76F8\u4F3C\u7684\u5224\u6C7A\uFF0C\u4E5F\u6C92\u6709\u53EF\u5C0D\u61C9\u7684\u6CD5\u898F\u6216\u547D\u4EE4\u3002\u7CFB\u7D71\u4E0D\u6703\u5728\u6C92\u6709\u4F86\u6E90\u6642\u751F\u6210\u7B54\u6848\u3002":"\u5411\u91CF\u7D22\u5F15\u6216 LLM \u5C1A\u672A\u5C31\u7DD2\uFF0C\u4E14\u554F\u984C\u4E2D\u6C92\u6709\u53EF\u76F4\u63A5\u5C0D\u61C9\u7684\u73FE\u884C\u6CD5\u898F\u540D\u7A31\u3002"})}`);let ne=sg(l,i),P=e.test_run,me=String(e.llm_model||P?.primary_model||"").trim(),le=String(e.embedding_model||"").trim(),qe=[me?`LLM\uFF1A${me}`:"",le?`Embedding\uFF1A${le}`:""].filter(Boolean).join(" \xB7 "),Pe=v||e.answer_source==="llm"?"LLM \u7D9C\u5408\u56DE\u7B54":"\u6AA2\u7D22\u7D50\u679C\u6458\u8981",Ee=L?`<div class="answer-block law-framework-block">
        <div class="answer-block-head">
          <span>${r(y.title||"\u76F8\u95DC\u6CD5\u898F\u7684\u8CAC\u4EFB\u67B6\u69CB")}</span>
          <span>${_.length} \u689D</span>
        </div>
        <div class="table-wrap law-framework-table-wrap">
          <table class="data-table is-compact law-framework-table">
            <thead>
              <tr><th scope="col">\u6CD5\u898F</th><th scope="col">\u689D\u6587</th><th scope="col">\u898F\u7BC4\u91CD\u9EDE</th></tr>
            </thead>
            <tbody>
              ${_.map(xe=>`<tr>
                    <td>${r(xe.law_name||"\u2014")}</td>
                    <td class="cell-number">${r(xe.article_no||"\u2014")}</td>
                    <td>${r(xe.focus||"\u2014")}</td>
                  </tr>`).join("")}
            </tbody>
          </table>
        </div>
        ${x.length?`<div class="law-framework-sources">
                <span>\u6CD5\u898F\u4F86\u6E90</span>
                ${x.map(xe=>{let I=String(xe?.law_name||xe||"").trim(),Q=xe&&xe.index!==null&&xe.index!==void 0?` [${r(xe.index)}]`:"";return ao(I,{label:`${I}${Q}`})}).join("")}
              </div>`:""}
      </div>`:"",Je=e.answer_source==="llm"&&me?`<span class="answer-model" title="${r(qe)}">${f("brain",11)}${r(me)}</span>`:p?`<span class="answer-model" title="\u7531 PostgreSQL metadata\u3001Parquet \u689D\u6587\u8207\u5224\u6C7A\u5F15\u7528\u7D71\u8A08\u76F4\u63A5\u6574\u7406">${f("database",11)}\u6CD5\u898F\u8CC7\u6599\u5EAB</span>`:"",ye=v?`${me||"LLM"} \xB7 \u751F\u6210\u4E2D`:Je?me||"structured":"retrieval",ie=P?`<div class="test-run-summary">
        <div class="test-run-summary-head">
          <span class="badge badge-warn">\u6E2C\u8A66\u6A21\u5F0F</span>
          ${Oe(P.status)}
          <span class="mono">${r(P.run_id||"")}</span>
        </div>
        <div class="test-run-summary-body">
          <span>Embedding ${Number(P.models?.embedding?.length||0)} \u500B</span>
          <span>LLM ${Number(P.models?.llm?.length||0)} \u500B</span>
          <span>\u4E3B\u56DE\u7B54 ${r(P.primary_model||"\u2014")}</span>
          <span>${Number(P.total_ms||0)} ms</span>
          <a href="#/performance">\u67E5\u770B\u6E2C\u8A66 Flow</a>
        </div>
      </div>`:"",je=String(e.answer||"").trim()||(v?"\u6B63\u5728\u751F\u6210\u56DE\u7B54\u2026":u?"\u6B63\u5728\u6AA2\u7D22\u5224\u6C7A\u4E26\u751F\u6210 LLM \u56DE\u7B54\u2026":"\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u56DE\u7B54\u3002"),Le=v?" data-partial-answer":"",Ge=v?" is-streaming":"";return`<div class="rag-answer-main">${Ee}
      ${w&&!C?`<div class="answer-block law-answer-block">
              <div class="answer-block-head">
                <span>\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22\u7D50\u679C</span>
                <span>\u6CD5\u898F\u8CC7\u6599\u5EAB</span>
              </div>
              <div class="law-answer-content">${Xm([],m)}</div>
            </div>`:""}
      <div class="answer-block">
        ${w||L?`<div class="answer-block-head">
                <span>${r(Pe)}</span>
                <span>${r(ye)}</span>
              </div>`:""}
        <p class="answer-text${Ge}"${Le}>${r(je)}</p>
      </div>
      ${t}
      ${h?'<div class="answer-notice" data-rerank-degraded="true">\u6392\u5E8F\u7CBE\u7C21\u6A21\u5F0F\uFF1A\u672C\u6B21\u90E8\u5206 rerank \u903E\u6642\u6216\u964D\u7D1A\uFF0C\u4F86\u6E90\u53EF\u80FD\u4EE5\u5411\u91CF\u9806\u5E8F\u986F\u793A\u3002</div>':""}
      ${e.notice?`<div class="answer-notice">${r(e.notice)}</div>`:""}
      ${ie}
      ${ne}
      ${H}</div>${R}`}function Rc(e,t,a=""){let s=t.status||"preview",n=s==="operational"?"\u5B8C\u6210":s==="retrieval_only"?"\u50C5\u6AA2\u7D22\u7D50\u679C":s==="preview"?"\u6CD5\u898F\u9810\u89BD":s==="unavailable"||s==="not_configured"?"\u8CC7\u6599\u4E0D\u53EF\u7528":s==="degraded"?"\u964D\u7D1A":"\u5B8C\u6210",i=t.test_run,o=String(t.llm_model||i?.primary_model||"").trim(),l=String(t.embedding_model||"").trim(),d=[o?`LLM\uFF1A${o}`:"",l?`Embedding\uFF1A${l}`:""].filter(Boolean).join(" \xB7 "),u=t.answer_source==="structured",v=a||Bc(t),h=t.answer_source==="llm"&&o?`<span class="answer-model" title="${r(d)}">${f("brain",11)}${r(o)}</span>`:u?`<span class="answer-model" title="\u7531 PostgreSQL metadata\u3001Parquet \u689D\u6587\u8207\u5224\u6C7A\u5F15\u7528\u7D71\u8A08\u76F4\u63A5\u6574\u7406">${f("database",11)}\u6CD5\u898F\u8CC7\u6599\u5EAB</span>`:"";return`<div class="answer-head">
      <div class="answer-head-left">${f("sparkles",16)}
        <span class="answer-head-title">\u6AA2\u7D22\u7D50\u679C</span>
      </div>
      <div class="answer-head-meta">
        ${Oe(s,n)}
        <span>${Number(t.duration_ms||0)} ms</span>
        ${h}
      </div>
      ${v}
    </div>
    <div class="answer-body">${zc(t,Dc(e,t))}</div>`}function og(e,t="",a=""){return`<div class="answer-head">
      <div class="answer-head-left">${f("alert",16)}
        <span class="answer-head-title">\u7121\u6CD5\u5B8C\u6210\u6AA2\u7D22</span>
      </div>
      ${t}
    </div>
    <div class="answer-body">
      ${Be({tone:"danger",title:"\u8ACB\u6C42\u5931\u6557",text:r(e.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
      ${a?Dc(a):""}
    </div>`}function lg(e){let t=Array.isArray(e.turns)?e.turns:[],a=t.length?t[t.length-1].payload||{}:e.payload||{},s=Array.isArray(a.citations)?a.citations.length:0,n=Array.isArray(a.judgments)?a.judgments.length:0,i=Array.isArray(a.law_sources)?a.law_sources.length:0;return s+n+i}function cg(e,t,a,s=null){let n=e.id??a,i=lg(e),o=t.get(String(e.project_id||"")),l=Array.isArray(e.turns)?e.turns:[],d=e.updated_at||e.created_at,u=s!=null&&String(s)===String(n);return`<div class="rag-history-item${e.pinned?" is-pinned":""}${u?" is-active":""}">
    <button class="rag-history-open" type="button" data-history-open data-history-id="${r(String(n))}">
      <span class="history-question">${r(e.title||"\u672A\u547D\u540D\u63D0\u554F")}</span>
      <span class="history-meta">
        <span>${r(Zs(d))}</span>
        ${o?`<span>\xB7 ${r(o.name)}</span>`:""}
        <span>\xB7 ${i?`${i} \u7B46\u4F86\u6E90`:"\u7121\u5F15\u7528"}</span>
        ${l.length>1?`<span>\xB7 ${l.length} \u8F2A</span>`:""}
      </span>
    </button>
    <div class="rag-history-actions">
      <button class="rag-history-pin${e.pinned?" is-pinned":""}" type="button"
        data-rag-action="toggle-pin" data-history-id="${r(String(n))}"
        data-tooltip="${e.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078"}"
        aria-label="${e.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078\u6B64\u9805\u76EE"}"
        aria-pressed="${e.pinned?"true":"false"}">${f("pin",14)}</button>
      <button class="rag-history-more" type="button"
        data-rag-action="open-history-menu" data-history-id="${r(String(n))}"
        title="\u66F4\u591A\u64CD\u4F5C" aria-label="\u66F4\u591A\u64CD\u4F5C" aria-haspopup="menu" aria-expanded="false">${f("more",14)}</button>
    </div>
  </div>`}function Pc(e,t,a){let s=new Map;for(let i of t){let o=String(i.project_id||"");o&&s.set(o,(s.get(o)||0)+1)}let n=[`<button class="rag-project${a?"":" is-active"}" type="button" data-rag-action="select-project" data-project-id="" aria-pressed="${a?"false":"true"}">
      <span class="rag-project-name">${f("grid",13)}<span>\u5168\u90E8</span></span>
      <span class="rag-project-count">${t.length}</span>
    </button>`];for(let i of e){let o=String(i.id),l=s.get(o)||0;n.push(`<button class="rag-project${a===o?" is-active":""}" type="button" data-rag-action="select-project" data-project-id="${r(o)}" aria-pressed="${a===o?"true":"false"}">
      <span class="rag-project-name">${f("folder",13)}<span>${r(i.name)}</span></span>
      <span class="rag-project-count">${l}</span>
    </button>`)}return e.length||n.push('<div class="rag-library-empty">\u5C1A\u672A\u5EFA\u7ACB\u5C08\u6848\u3002</div>'),n.push(`<div class="rag-project-add-wrap">
    <button class="rag-project-add" type="button" data-rag-action="show-project-form">${f("plus",13)}<span>\u5EFA\u7ACB\u5C08\u6848</span></button>
    <form class="rag-project-form" data-rag-form="project" hidden>
      <input class="input" type="text" name="project_name" maxlength="60" placeholder="\u5C08\u6848\u540D\u7A31" aria-label="\u5C08\u6848\u540D\u7A31" autocomplete="off" />
      <div class="rag-project-form-actions">
        <button class="btn btn-primary btn-sm" type="submit">\u5EFA\u7ACB</button>
        <button class="btn btn-ghost btn-sm" type="button" data-rag-action="cancel-project">\u53D6\u6D88</button>
      </div>
    </form>
  </div>`),n.join("")}async function dg(e){let t=Om();t&&!t.token&&Wi();let a=new WeakMap,s=!1,n=[],i=!1,o=[],l=!1,d="",u=8,v="",h=0,b=null,p=null,m=[],y=!1,_=!1,x={embedding:[],llm:[]},L=null,w=null,C=!1,F=!1;e.innerHTML=`<section class="page rag-page">
    <div class="rag-layout">
      <aside class="rag-library" aria-label="\u5C0D\u8A71\u5EAB">
        <button class="rag-new-chat" type="button" data-rag-action="new-chat">
          <span class="rag-new-chat-mark">${f("plus",16)}</span>
          <span class="rag-new-chat-copy"><strong>\u65B0\u5C0D\u8A71</strong><small>\u958B\u59CB\u65B0\u7684\u6CD5\u5F8B\u6AA2\u7D22</small></span>
        </button>
        <div class="rag-library-context" id="rag-library-context" hidden></div>
        <section class="rag-library-section" data-rag-section="pinned">
          <button class="rag-library-head" type="button" data-rag-toggle="pinned" aria-expanded="true">
            <span class="rag-library-title">${f("pin",13)}\u5DF2\u91D8\u9078</span>
            <span class="rag-library-count" id="rag-pinned-count">0</span>
            ${f("chevronDown",12,"rag-library-chevron")}
          </button>
          <div class="rag-library-body" id="rag-pinned-body">
            <div class="rag-library-empty">\u5C1A\u7121\u91D8\u9078\u9805\u76EE\u3002</div>
          </div>
        </section>
        <section class="rag-library-section" data-rag-section="projects">
          <button class="rag-library-head" type="button" data-rag-toggle="projects" aria-expanded="true">
            <span class="rag-library-title">${f("folder",13)}\u5C08\u6848</span>
            <span class="rag-library-count" id="rag-projects-count">0</span>
            ${f("chevronDown",12,"rag-library-chevron")}
          </button>
          <div class="rag-library-body" id="rag-projects-body"></div>
        </section>
        <section class="rag-library-section rag-library-recent">
          <div class="rag-library-head is-static">
            <span class="rag-library-title">${f("history",13)}\u6700\u8FD1\u9805\u76EE <span class="rag-library-count" id="rag-recent-count">0</span></span>
            <button class="btn btn-ghost btn-sm" type="button" id="rag-clear-history">\u6E05\u9664</button>
          </div>
          <div class="rag-library-body" id="rag-history">
            <div class="rag-library-empty">\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u4E2D\u2026</div>
          </div>
          <div class="rag-library-foot" id="rag-storage-note">
            \u6B77\u53F2\u6E05\u55AE\u53EA\u5B58\u5728\u6B64\u700F\u89BD\u5668\uFF1B\u9001\u51FA\u554F\u984C\u6642\u6703\u50B3\u9001\u5230\u4F3A\u670D\u5668\u7522\u751F\u7B54\u6848\u3002\u4F3A\u670D\u5668\u6703\u4EE5\u96A8\u6A5F\u5C0D\u8A71\u8B58\u5225\u78BC\u5206\u7D44\u4FDD\u7559\u540C\u4E00\u6BB5\u5C0D\u8A71\u7684\u63D0\u554F\u8207\u56DE\u7B54\u5FEB\u7167 180 \u5929\uFF0C\u4F7F\u7528\u8005\u56DE\u994B\u4FDD\u7559 180 \u5929\u6216\u7D50\u6848\u5F8C 180 \u5929\uFF0C\u5B89\u5168\u7A3D\u6838\u4E8B\u4EF6\u4FDD\u7559 180 \u5929\uFF1B\u5099\u4EFD\u4F9D 90 \u5929\u8F2A\u66FF\u653F\u7B56\u7531\u7DAD\u904B\u522A\u9664\uFF0C\u7A0B\u5F0F\u4E0D\u81EA\u52D5\u522A\u9664\u5099\u4EFD\u3002
          </div>
        </section>
      </aside>
      <div class="rag-workspace">
        <div class="rag-workspace-toolbar">
          <div class="rag-workspace-title">RAG \u6AA2\u7D22</div>
          <div class="rag-workspace-actions">
            <a class="rag-friend-link" href="https://judgment.ragdemo.win" target="_blank" rel="noopener noreferrer"
              data-workspace-action="friend-share">${f("gift",14)}<span>\u5206\u4EAB\u7D66\u670B\u53CB</span></a>
            <button class="rag-workspace-icon" type="button" data-workspace-action="menu"
              aria-haspopup="menu" aria-expanded="false" aria-controls="rag-workspace-menu"
              title="\u66F4\u591A\u5C0D\u8A71\u64CD\u4F5C" aria-label="\u66F4\u591A\u5C0D\u8A71\u64CD\u4F5C">${f("more",16)}</button>
            <button class="rag-workspace-icon" type="button" data-workspace-action="share"
              title="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50" aria-label="\u5EFA\u7ACB\u516C\u958B\u9023\u7D50">${f("share",16)}</button>
          </div>
          <div class="rag-history-menu rag-workspace-menu" id="rag-workspace-menu" role="menu" hidden></div>
        </div>
        <header class="rag-hero rag-hero-compact">
      <div id="rag-mode-notice">${Be({tone:"info",title:"RAG \u670D\u52D9\u72C0\u614B\u6AA2\u67E5\u4E2D",text:"\u6B63\u5728\u78BA\u8A8D Qdrant\u3001Embedding \u8207 LLM \u72C0\u614B\uFF1B\u6240\u6709\u56DE\u7B54\u90FD\u6703\u6A19\u793A\u53EF\u56DE\u6EAF\u7684\u4F86\u6E90\u3002"})}</div>
      <div id="rag-test-mode"></div>
      <form class="ask-card" id="rag-form" autocomplete="off">
        <label class="sr-only" for="rag-question">\u8F38\u5165\u6CD5\u5F8B\u554F\u984C</label>
        <textarea class="ask-input" id="rag-question" name="question" rows="3"
          maxlength="500" placeholder="\u4F8B\u5982\uFF1A\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5\u5982\u4F55\u8655\u7406\u91D1\u878D\u6D88\u8CBB\u722D\u8B70\uFF1F"
          aria-describedby="rag-input-help"></textarea>
        <p class="ask-privacy-note">\u8ACB\u52FF\u8F38\u5165\u500B\u4EBA\u8CC7\u6599\uFF1B\u540C\u4E00\u6BB5\u5C0D\u8A71\u7684\u591A\u8F2A\u63D0\u554F\u8207\u56DE\u7B54\u6703\u4EE5\u96A8\u6A5F\u5C0D\u8A71\u8B58\u5225\u78BC\u5206\u7D44\u4FDD\u7559 180 \u5929\uFF0C\u4F7F\u7528\u8005\u56DE\u994B\u4FDD\u7559 180 \u5929\u6216\u7D50\u6848\u5F8C 180 \u5929\uFF0C\u5B89\u5168\u7A3D\u6838\u4FDD\u7559 180 \u5929\uFF1B\u5099\u4EFD\u4F9D 90 \u5929\u8F2A\u66FF\u653F\u7B56\u7BA1\u7406\u3002</p>
        <div class="ask-footer">
          <div class="ask-hints" id="rag-input-help">
            <span><kbd>Enter</kbd> \u9001\u51FA</span>
            <span><kbd>Shift</kbd> + <kbd>Enter</kbd> \u63DB\u884C</span>
            <span>\u6700\u591A 500 \u5B57 \xB7 \u5FEB\u901F\u6A21\u5F0F\u7D04 2\u201310 \u79D2</span>
          </div>
          <button class="btn btn-primary btn-lg ask-submit" type="submit" id="rag-submit">
            ${f("sparkles",16)}<span>\u958B\u59CB\u6AA2\u7D22</span>
          </button>
        </div>
      </form>
      <div class="example-chips" id="example-chips" aria-label="\u7BC4\u4F8B\u554F\u984C">
        ${Cm.map(g=>`<button class="example-chip" type="button" data-question="${r(g)}">${r(g)}</button>`).join("")}
      </div>
    </header>

    <section class="rag-conversation" id="rag-conversation" aria-live="polite">
      <div class="rag-turns" id="rag-turns">
        ${Vi()}
      </div>
      <div class="rag-composer-dock" id="rag-composer-dock" hidden>
        <form class="rag-followup" id="rag-followup-form" hidden>
          <label class="sr-only" for="rag-followup-question">\u7E7C\u7E8C\u63D0\u554F</label>
          <textarea class="rag-followup-input" id="rag-followup-question" name="question" rows="1"
            maxlength="500" placeholder="\u7E7C\u7E8C\u554F\u4E0B\u4E00\u500B\u554F\u984C\u2026 Enter \u9001\u51FA \xB7 Shift + Enter \u63DB\u884C" aria-label="\u7E7C\u7E8C\u63D0\u554F"></textarea>
          <div class="rag-followup-actions">
            <button class="btn btn-primary" type="submit" id="rag-followup-submit">
              ${f("sparkles",15)}<span>\u7E7C\u7E8C\u6AA2\u7D22</span>
            </button>
          </div>
        </form>
      </div>
    </section>
      </div>
    </div>
    <div id="rag-test-flow" class="rag-test-flow"></div>
    <div class="rag-history-menu" id="rag-history-menu" role="menu" hidden></div>
    <dialog id="rag-judgment-dialog" class="judgment-dialog"></dialog>
    <dialog id="rag-law-dialog" class="judgment-dialog law-dialog"></dialog>
  </section>`;let E=e.querySelector("#rag-form"),Z=e.querySelector("#rag-question"),se=e.querySelector("#rag-submit"),W=e.querySelector(".rag-page");W.classList.toggle("is-shared-view",!!t);let N=e.querySelector(".rag-workspace-toolbar"),k=e.querySelector(".rag-workspace-title"),T=e.querySelector("#rag-workspace-menu"),H=e.querySelector('[data-workspace-action="menu"]'),R=e.querySelector("#rag-turns"),D=e.querySelector("#rag-composer-dock"),ae=e.querySelector("#rag-followup-form"),ne=e.querySelector("#rag-followup-question"),P=e.querySelector("#rag-followup-submit"),me=e.querySelector("#rag-history"),le=e.querySelector("#rag-storage-note"),qe=e.querySelector("#rag-clear-history"),Pe=e.querySelector(".rag-library"),Ee=e.querySelector("#rag-pinned-body"),Je=e.querySelector("#rag-projects-body"),ye=e.querySelector("#rag-pinned-count"),ie=e.querySelector("#rag-projects-count"),Ne=e.querySelector("#rag-recent-count"),je=e.querySelector("#rag-library-context"),Le=e.querySelector("#rag-test-mode"),Ge=e.querySelector("#rag-test-flow"),xe=e.querySelector("#rag-history-menu"),I=e.querySelector("#rag-judgment-dialog"),Q=e.querySelector("#rag-law-dialog"),J=e.querySelector("#rag-mode-notice"),ee=document.getElementById("app-sidebar-library"),Y=!!(ee&&Pe);Y&&(ee.replaceChildren(Pe),document.body.classList.add("rag-sidebar-active"));let U=()=>{document.documentElement.classList.toggle("dialog-open",!!e.querySelector("dialog[open]"))};I?.addEventListener("close",U),Q?.addEventListener("close",U);let ge=null,de=null,Ye,ut=null,tt=null,$t=()=>{try{if(window.crypto?.randomUUID)return window.crypto.randomUUID();let g=new Uint8Array(16);window.crypto.getRandomValues(g),g[6]=g[6]&15|64,g[8]=g[8]&63|128;let S=Array.from(g,M=>M.toString(16).padStart(2,"0")).join("");return`${S.slice(0,8)}-${S.slice(8,12)}-${S.slice(12,16)}-${S.slice(16,20)}-${S.slice(20)}`}catch{return""}},ue=()=>{Z.style.height="auto",Z.style.height=`${Math.min(Z.scrollHeight,220)}px`},Ve=()=>{ne.style.height="auto",ne.style.height=`${Math.min(ne.scrollHeight,160)}px`},lt=g=>{if(!g)return;g.style.height="auto";let S=220;g.style.height=`${Math.min(g.scrollHeight,S)}px`,g.style.overflowY=g.scrollHeight>S?"auto":"hidden"},rt=g=>{y=!!g,W.classList.toggle("has-conversation",y)},ct=()=>{y&&(D.hidden=!1,ae.hidden=!1,Ve())},pe=()=>{D.hidden=!0,ae.hidden=!0},Ae=null,ze=0,Fe=null,zt=0,yt=new Map,kt=()=>(Ae?.isConnected||(Ae=document.createElement("div"),Ae.className="law-rail-tip",Ae.setAttribute("role","tooltip"),Ae.hidden=!0,Ae.innerHTML=`<div class="law-rail-tip-head"></div>
      <div class="law-rail-tip-body"></div>
      <div class="law-rail-tip-foot">\u5167\u5BB9\u8F03\u9577 \xB7 \u9EDE\u64CA\u689D\u865F\u67E5\u770B\u5B8C\u6574\u689D\u6587</div>`,document.body.appendChild(Ae)),Ae),St=()=>{ze&&(window.clearTimeout(ze),ze=0),zt+=1,Fe=null,Ae&&!Ae.hidden&&(Ae.hidden=!0)},j=g=>{if(!Ae||Ae.hidden)return;let S=g.getBoundingClientRect(),M=Ae.getBoundingClientRect(),V=9,ce=8,Te=S.left;Te=Math.max(ce,Math.min(Te,window.innerWidth-M.width-ce));let Re=S.top-M.height-V;Re<ce&&(Re=S.bottom+V),Re=Math.max(ce,Math.min(Re,window.innerHeight-M.height-ce)),Ae.style.left=`${Math.round(Te)}px`,Ae.style.top=`${Math.round(Re)}px`},O=(g,S,{loading:M=!1}={})=>{let V=kt();V.querySelector(".law-rail-tip-head").textContent=g.dataset.lawTipTitle||"";let ce=V.querySelector(".law-rail-tip-body");ce.textContent=S||"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002",V.classList.remove("is-truncated"),V.hidden=!1;let Te=!M&&ce.scrollHeight>ce.clientHeight+1;V.classList.toggle("is-truncated",Te),j(g)},z=async g=>{let S=String(g.dataset.lawKey||"").trim(),M=String(g.dataset.sourceType||"").trim(),V=String(g.dataset.articleNo||"").trim();if(!S||!V){O(g,"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002");return}let ce=`${S}|${M}|${V}`,Te=yt.get(ce);if(Te){O(g,Te);return}let Re=++zt;O(g,"\u8B80\u53D6\u689D\u6587\u4E2D\u2026",{loading:!0});try{let Me=await B.lawDetail(S,M,"",V);if(s)return;let nt=yr(V),st=Array.isArray(Me.articles)?Me.articles:[],Tt=st.find(qa=>yr(qa.article_no)===nt)||st[0],vt=String(Tt?.article_content||"").trim()||"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002";if(yt.set(ce,vt),Fe!==g||Re!==zt)return;O(g,vt)}catch{if(s||Fe!==g||Re!==zt)return;O(g,"\u7121\u6CD5\u8B80\u53D6\u689D\u6587\u5167\u5BB9\u3002")}},K=g=>{if(ze=0,!(!g.isConnected||Fe!==g)){if(g.hasAttribute("data-law-tip")){O(g,g.dataset.lawTip||"");return}if(g.hasAttribute("data-law-tip-fetch")){z(g);return}O(g,"\u6B64\u689D\u6587\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002")}};e.addEventListener("pointerover",g=>{let S=g.target.closest?.(".law-rail-article[data-law-tip], .law-rail-article[data-law-tip-fetch]");if(!S){Fe&&!Fe.contains(g.target)&&St();return}S!==Fe&&(St(),Fe=S,ze=window.setTimeout(()=>{Fe===S&&K(S)},100))}),e.addEventListener("pointerout",g=>{let S=g.target.closest?.(".law-rail-article[data-law-tip], .law-rail-article[data-law-tip-fetch]");if(!S)return;let M=g.relatedTarget;M instanceof Node&&S.contains(M)||St()}),e.addEventListener("focusin",g=>{let S=g.target.closest?.(".law-rail-article[data-law-tip], .law-rail-article[data-law-tip-fetch]");S&&(St(),Fe=S,K(S))}),e.addEventListener("focusout",St),e.addEventListener("click",g=>{g.target.closest?.(".law-rail-article, .law-rail-name")&&St()});let te=null,fe=0,_e=null,et=()=>(te?.isConnected||(te=document.createElement("div"),te.className="citation-detail-tip",te.setAttribute("role","tooltip"),te.hidden=!0,te.innerHTML=`<div class="citation-detail-tip-head"></div>
      <div class="citation-detail-tip-body"></div>`,document.body.appendChild(te)),te),De=()=>{fe&&(window.clearTimeout(fe),fe=0),_e=null,te&&!te.hidden&&(te.hidden=!0)},He=g=>{if(!te||te.hidden)return;let S=g.getBoundingClientRect(),M=te.getBoundingClientRect(),V=9,ce=8,Te=S.right-M.width;Te=Math.max(ce,Math.min(Te,window.innerWidth-M.width-ce));let Re=S.bottom+V;Re+M.height>window.innerHeight-ce&&(Re=S.top-M.height-V),Re=Math.max(ce,Math.min(Re,window.innerHeight-M.height-ce)),te.style.left=`${Math.round(Te)}px`,te.style.top=`${Math.round(Re)}px`},at=g=>{if(fe=0,!g.isConnected||_e!==g)return;let S=g.querySelector(".citation-detail");if(!S)return;let M=et();M.querySelector(".citation-detail-tip-head").textContent=g.querySelector(".citation-name")?.textContent?.trim()||"\u5224\u6C7A\u8A73\u60C5",M.querySelector(".citation-detail-tip-body").innerHTML=S.innerHTML,M.hidden=!1,He(g)};e.addEventListener("pointerover",g=>{let S=g.target.closest?.(".citation-judgment");if(!S){_e&&!_e.contains(g.target)&&De();return}S!==_e&&(De(),_e=S,fe=window.setTimeout(()=>{_e===S&&at(S)},100))}),e.addEventListener("pointerout",g=>{let S=g.target.closest?.(".citation-judgment");if(!S)return;let M=g.relatedTarget;M instanceof Node&&S.contains(M)||De()}),e.addEventListener("focusin",g=>{let S=g.target.closest?.(".citation-judgment");S&&(De(),_e=S,at(S))}),e.addEventListener("focusout",g=>{let S=g.target.closest?.(".citation-judgment");if(!S)return;let M=g.relatedTarget;M instanceof Node&&S.contains(M)||De()}),e.addEventListener("click",g=>{g.target.closest?.(".citation-judgment")&&De()});let dt=()=>{St(),De()};window.addEventListener("scroll",dt,{capture:!0,passive:!0}),window.addEventListener("resize",dt);let Ke=()=>{xe.hidden&&!tt||(xe.hidden=!0,xe.innerHTML="",tt&&tt.setAttribute("aria-expanded","false"),ut=null,tt=null)},As=(g,S)=>{let M=R.querySelector(".rag-empty-answer");M&&M.remove(),R.insertAdjacentHTML("beforeend",Ac(g,S,{complete:!1}));let V=R.lastElementChild,ce=V?.querySelector("[data-rag-answer]");return window.requestAnimationFrame(()=>{V?.scrollIntoView({behavior:"smooth",block:"start"})}),{turnElement:V,answerElement:ce}},is=(g,S)=>{let M=g?.querySelector(".rag-user-bubble");M&&(M.textContent=S),g?.querySelectorAll("[data-rag-question-action], [data-rag-answer-action]").forEach(V=>{V.dataset.question=S})},Fr=g=>{let S=a.get(g)||{};return{payload:S,requestId:String(S.request_id||"").trim(),token:String(S.feedback?.token||"").trim()}},kn=g=>{if(!g)return;g.dataset.feedbackSentiment="unsatisfied";let S=a.get(g);S&&(S.feedback_sentiment="unsatisfied");let M=Array.from(R.querySelectorAll(".rag-turn")).indexOf(g);M>=0&&m[M]?.payload&&(m[M].payload.feedback_sentiment="unsatisfied"),b&&es(b,{turns:m,updated_at:new Date().toISOString()});let V=g.querySelector('[data-rag-answer-action="feedback"]');if(V){V.classList.add("is-selected");let ce=V.querySelector("small");ce&&(ce.textContent="\u5DF2\u9001\u51FA\u610F\u898B")}},zs=async(g,{sentiment:S,reasons:M=[],comment:V="",userAnswer:ce="",feedbackScope:Te="turn"})=>{let{requestId:Re,token:Me}=Fr(g);if(!Re||!Me)return A("\u9019\u5247\u56DE\u7B54\u5DF2\u8D85\u904E\u53EF\u56DE\u994B\u671F\u9650\u3002","warn"),!1;try{return await B.ragFeedbackCreate({request_id:Re,feedback_token:Me,sentiment:S,reasons:M,comment:V,user_answer:ce,feedback_scope:Te}),kn(g),A("\u5DF2\u9001\u51FA\u610F\u898B\u56DE\u994B\uFF0C\u8B1D\u8B1D\u3002","ok",4200),!0}catch(nt){return nt.status===410?A("\u6B64\u56DE\u7B54\u5DF2\u8D85\u904E\u56DE\u994B\u671F\u9650\u3002","warn",5200):nt.status===409?A("\u6B64\u56DE\u994B\u5DF2\u8D85\u904E 15 \u5206\u9418\u4FEE\u6539\u671F\u9650\u3002","warn",5200):A(nt.message||"\u610F\u898B\u56DE\u994B\u9001\u51FA\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger"),!1}},va=(g,S="")=>{let M=g?.querySelector("[data-rag-opinion-error]");M&&(M.hidden=!S,M.textContent=S)},xt=g=>{if(!g)return;g.hidden=!0;let M=g.closest(".rag-turn")?.querySelector('[data-rag-answer-action="feedback"]');M?.setAttribute("aria-expanded","false"),M?.classList.remove("is-open")},os=(g=null)=>{R.querySelectorAll("[data-rag-opinion-panel]").forEach(S=>{S!==g&&xt(S)})},Hr=g=>{if(!g||s)return;let S=g.querySelector("[data-rag-opinion-panel]");if(!S)return;let M=S.hidden;os(S),S.hidden=!M;let V=g.querySelector('[data-rag-answer-action="feedback"]');V?.setAttribute("aria-expanded",String(M)),V?.classList.toggle("is-open",M),M&&window.requestAnimationFrame(()=>{lt(S.querySelector(".rag-opinion-comment")),S.querySelector('input[name="opinion_reason"]')?.focus({preventScroll:!0})})},Sn=async g=>{let S=g.target.closest?.("[data-rag-opinion-form]");if(!S)return;g.preventDefault();let M=S.closest("[data-rag-opinion-panel]"),V=S.closest(".rag-turn");if(!M||!V)return;let ce=Array.from(S.querySelectorAll('input[name="opinion_reason"]:checked')).map(nt=>nt.value),Te=String(S.elements.comment?.value||"").trim();if(!ce.length){va(S,"\u8ACB\u81F3\u5C11\u9078\u4E00\u500B\u610F\u898B\u9078\u9805\u3002"),S.querySelector('input[name="opinion_reason"]')?.focus();return}if(ce.includes("suggested_answer")&&!Te){va(S,"\u8ACB\u5728\u8F38\u5165\u6846\u5BEB\u4E0B\u5EFA\u8B70\u7684\u65B0\u7B54\u6848\u3002"),S.elements.comment?.focus();return}va(S,"");let Re=S.querySelector("[data-rag-opinion-submit]");ke(Re,!0,"\u9001\u51FA\u4E2D\u2026");let Me=await zs(V,{sentiment:"unsatisfied",reasons:ce,comment:Te,userAnswer:ce.includes("suggested_answer")?Te:"",feedbackScope:"turn"});ke(Re,!1),Me&&(S.reset(),lt(S.querySelector(".rag-opinion-comment")),xt(M))};R.addEventListener("click",g=>{let S=g.target.closest('[data-rag-opinion-action="close"]');S&&(g.preventDefault(),xt(S.closest("[data-rag-opinion-panel]")))}),R.addEventListener("submit",g=>{Sn(g)}),R.addEventListener("input",g=>{let S=g.target.closest?.(".rag-opinion-comment");S&&lt(S)}),R.addEventListener("change",g=>{let S=g.target.closest?.("[data-rag-opinion-form]");S&&va(S,"")});let qs=()=>{R.innerHTML=m.length?m.map(S=>Ac(S.question,Rc(S.question,S.payload||{},""))).join(""):Vi(),Array.from(R.querySelectorAll(".rag-turn")).forEach((S,M)=>{let V=m[M]?.payload;V&&a.set(S,V)})},Zt=async g=>{try{let S=await B.ragShareGet(g);if(s)return!1;let M=(Array.isArray(S?.turns)?S.turns:[]).map(V=>({question:String(V?.question||"").trim().slice(0,500),asked_at:String(V?.asked_at||""),payload:V?.payload&&typeof V.payload=="object"?V.payload:{}})).filter(V=>V.question);if(!M.length)throw new Error("\u5206\u4EAB\u5167\u5BB9\u662F\u7A7A\u7684\u3002");return b=null,p=null,m=M,v=M[M.length-1]?.question||"",rt(!0),qs(),ct(),Lt(),ke(se,!1),ke(P,!1),Wi({keepToken:!0,token:g}),window.scrollTo({top:0,behavior:"auto"}),A("\u5DF2\u8F09\u5165\u5206\u4EAB\u7684\u5C0D\u8A71\u3002","ok",3200),!0}catch{return Wi(),s||A("\u5206\u4EAB\u9023\u7D50\u5DF2\u5931\u6548\u6216\u7121\u6CD5\u8F09\u5165\u3002","warn",5200),!1}},zr=(g,S)=>{let M=Array.from(R.querySelectorAll(".rag-turn")),V=M.indexOf(g),ce=V>=0?V+1:M.length,Te=[];for(let Re=0;Re<ce;Re+=1){let Me=M[Re],nt=m[Re],st=String(nt?.question||Me?.querySelector(".rag-user-bubble")?.textContent||"").trim();if(!st)continue;let Tt=nt?.payload||a.get(Me)||(Re===V?{status:"operational",answer:Ki(Me),answer_source:"shared"}:{});Te.push({question:st,asked_at:nt?.asked_at||"",payload:Tt})}return!Te.length&&S&&Te.push({question:S,asked_at:"",payload:{status:"operational",answer:Ki(g),answer_source:"shared"}}),Te},Ur=g=>{let S=Array.isArray(g.turns)?g.turns:[];return S.length?(be(),h+=1,Aa(),la(null),b=g.id??null,p=g.server_conversation_id||null,m=S.map(M=>({...M})),v=m[m.length-1]?.question||"",k&&(k.textContent=g.title||"RAG \u6AA2\u7D22"),rt(!0),qs(),ct(),Lt(),ke(se,!1),ke(P,!1),window.setTimeout(()=>{ae.scrollIntoView({behavior:"smooth",block:"end"})},50),!0):!1},Lt=()=>{if(s)return;if(Ke(),!i){me.innerHTML='<div class="rag-library-empty">\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u4E2D\u2026</div>',Ee.innerHTML='<div class="rag-library-empty">\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u4E2D\u2026</div>',ye.textContent="0",Ne.textContent="0",l&&(Je.innerHTML=Pc(o,[],d));return}let g=o.find(Me=>String(Me.id)===d)||null;d&&!g&&(d="");let S=new Map(o.map(Me=>[String(Me.id),Me])),M=n.filter(Me=>!!Me.pinned),V=n.filter(Me=>!Me.pinned),ce=d?V.filter(Me=>String(Me.project_id||"")===d):V,Te=ce.slice(0,u),Re=(Me,nt)=>cg(Me,S,nt,b);Ee.innerHTML=M.length?M.map(Re).join(""):'<div class="rag-library-empty">\u5C1A\u7121\u91D8\u9078\u9805\u76EE\u3002\u5C07\u6700\u8FD1\u9805\u76EE\u91D8\u9078\u5F8C\u6703\u986F\u793A\u5728\u9019\u88E1\u3002</div>',Je.innerHTML=Pc(o,n,d),me.innerHTML=Te.length?Te.map(Re).join(""):`<div class="rag-library-empty">${d?"\u9019\u500B\u5C08\u6848\u9084\u6C92\u6709\u672A\u91D8\u9078\u7684\u9805\u76EE\u3002":M.length?"\u6700\u8FD1\u7684\u9805\u76EE\u90FD\u5DF2\u91D8\u9078\u3002":"\u5C1A\u7121\u63D0\u554F\u7D00\u9304\u3002\u9001\u51FA\u7B2C\u4E00\u500B\u554F\u984C\u5F8C\u6703\u4FDD\u5B58\u5728\u6B64\u700F\u89BD\u5668\u3002"}</div>`,ce.length>u&&me.insertAdjacentHTML("beforeend",`<button class="rag-library-more" type="button" data-rag-action="more-recent">\u986F\u793A\u66F4\u591A \xB7 ${c(ce.length-u)} \u7B46</button>`),ye.textContent=String(M.length),ie.textContent=String(o.length),Ne.textContent=String(ce.length),g?(je.hidden=!1,je.innerHTML=`<span>${f("folder",12)}<strong>${r(g.name)}</strong></span><button type="button" data-rag-action="clear-project" title="\u8FD4\u56DE\u5168\u90E8\u9805\u76EE" aria-label="\u8FD4\u56DE\u5168\u90E8\u9805\u76EE">${f("x",12)}</button>`):(je.hidden=!0,je.innerHTML="")},Gr=async()=>{try{let g=await ts("rag.projects",[]);o=Array.isArray(g)?g.map(S=>({id:String(S?.id||""),name:String(S?.name||"").trim()})).filter(S=>S.id&&S.name):[]}catch{o=[]}l=!0,s||Lt()},Us=g=>{d=String(g||""),u=8,Lt()},Gs=()=>{let g=Je.querySelector('[data-rag-form="project"]');g&&(g.hidden=!1,g.querySelector("input")?.focus())},xn=()=>{let g=Je.querySelector('[data-rag-form="project"]');g&&(g.hidden=!0,g.reset())},An=async g=>{let S=g.elements.project_name,M=String(S?.value||"").trim();if(!M){A("\u8ACB\u8F38\u5165\u5C08\u6848\u540D\u7A31\u3002","warn"),S?.focus();return}if(o.some(ce=>ce.name.toLowerCase()===M.toLowerCase())){A("\u5DF2\u6709\u540C\u540D\u5C08\u6848\u3002","warn"),S?.focus();return}let V=typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID():`project-${Date.now()}-${Math.random().toString(16).slice(2)}`;o=[...o,{id:V,name:M.slice(0,60),created_at:new Date().toISOString()}],d=V,u=8,await dn("rag.projects",o),Lt(),A(`\u5DF2\u5EFA\u7ACB\u5C08\u6848\u300C${M}\u300D\u3002`,"ok")},Ls=async g=>{let S=n.find(ce=>String(ce.id)===String(g));if(!S)return;let M=!S.pinned;if(!await es(S.id,{pinned:M})){A("\u7121\u6CD5\u66F4\u65B0\u91D8\u9078\u72C0\u614B\u3002","danger");return}S.pinned=M,Lt(),A(M?"\u5DF2\u91D8\u9078\u9805\u76EE\u3002":"\u5DF2\u53D6\u6D88\u91D8\u9078\u3002","ok")},Qs=()=>{be(),h+=1,Aa(),la(null),v="",b=null,p=null,m=[],k&&(k.textContent="RAG \u6AA2\u7D22"),rt(!1),pe(),R.innerHTML=Vi(),Z.value="",ue(),ne.value="",Ve(),ke(se,!1),ke(P,!1),Lt(),I?.open&&I.close(),Q?.open&&Q.close(),os(),Z.focus(),window.scrollTo({top:0,behavior:"smooth"})},Js=g=>{if(!g||xe.hidden)return;let S=g.getBoundingClientRect(),M=xe.getBoundingClientRect(),V=6,ce=S.bottom+V;ce+M.height>window.innerHeight-8&&(ce=Math.max(8,S.top-M.height-V));let Te=S.right-M.width;Te=Math.max(8,Math.min(Te,window.innerWidth-M.width-8)),xe.style.left=`${Math.round(Te)}px`,xe.style.top=`${Math.round(ce)}px`},$=g=>{xe.innerHTML=`
      <button type="button" role="menuitem" data-menu-action="rename">${f("edit",13)}<span>\u91CD\u65B0\u547D\u540D</span></button>
      <button type="button" role="menuitem" data-menu-action="toggle-pin">${f("pin",13)}<span>${g.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078"}</span></button>
      <button type="button" role="menuitem" data-menu-action="share">${f("link",13)}<span>\u5EFA\u7ACB\u516C\u958B\u9023\u7D50</span></button>
      <button type="button" role="menuitem" data-menu-action="move">${f("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></button>
      <div class="rag-history-menu-divider"></div>
      <button class="is-danger" type="button" role="menuitem" data-menu-action="delete">${f("trash",13)}<span>\u522A\u9664</span></button>`},q=g=>{let S=String(g.project_id||""),M=[{id:"",name:"\u672A\u5206\u985E"},...o.map(V=>({id:String(V.id),name:V.name}))];xe.innerHTML=`
      <div class="rag-history-menu-head">${f("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></div>
      ${M.map(V=>`<button type="button" role="menuitem"
            data-menu-action="assign-project" data-project-id="${r(V.id)}">
            <span class="rag-history-menu-check">${S===V.id?f("check",12):""}</span>
            <span>${r(V.name)}</span>
          </button>`).join("")}
      ${o.length?"":'<div class="rag-history-menu-note">\u5C1A\u672A\u5EFA\u7ACB\u5C08\u6848\uFF0C\u53EF\u5148\u5F9E\u5DE6\u5074\u5EFA\u7ACB\u3002</div>'}
      <div class="rag-history-menu-divider"></div>
      <button type="button" role="menuitem" data-menu-action="back">${f("chevronLeft",13)}<span>\u8FD4\u56DE</span></button>`},G=(g,S)=>{let M=n.find(V=>String(V.id)===String(S));M&&(Ke(),ut=String(M.id),tt=g,$(M),xe.hidden=!1,g.setAttribute("aria-expanded","true"),Js(g))},ve=async g=>{let S=window.prompt("\u91CD\u65B0\u547D\u540D\u5C0D\u8A71",g.title||"");if(S===null)return;let M=S.trim();if(!M){A("\u540D\u7A31\u4E0D\u80FD\u7A7A\u767D\u3002","warn");return}if(M===g.title)return;if(!await es(g.id,{title:M})){A("\u91CD\u65B0\u547D\u540D\u5931\u6557\u3002","danger");return}g.title=M,Lt(),A("\u5C0D\u8A71\u5DF2\u91CD\u65B0\u547D\u540D\u3002","ok")},$e=async g=>{let S=(Array.isArray(g.turns)?g.turns:[]).map(M=>({question:String(M?.question||"").trim(),asked_at:String(M?.asked_at||""),payload:M?.payload&&typeof M.payload=="object"?M.payload:{}}));S.length||S.push({question:g.title||"\u672A\u547D\u540D\u5C0D\u8A71",asked_at:"",payload:{}}),await Yi(S,g.title||"Judgment RAG \u5C0D\u8A71")},re=async g=>{if(!window.confirm(`\u522A\u9664\u5C0D\u8A71\u300C${g.title||"\u672A\u547D\u540D\u5C0D\u8A71"}\u300D\uFF1F\u6B64\u64CD\u4F5C\u7121\u6CD5\u5FA9\u539F\u3002`))return;if(!await Ml(g.id)){A("\u522A\u9664\u5931\u6557\u3002","danger");return}let M=b!==null&&String(b)===String(g.id);n=n.filter(V=>String(V.id)!==String(g.id)),M?Qs():Lt(),A("\u5C0D\u8A71\u5DF2\u522A\u9664\u3002","ok")},he=async(g,S)=>{if(!await es(g.id,{project_id:S})){A("\u79FB\u81F3\u5C08\u6848\u5931\u6557\u3002","danger");return}g.project_id=S;let V=o.find(ce=>String(ce.id)===String(S));Lt(),A(V?`\u5DF2\u79FB\u81F3\u5C08\u6848\u300C${V.name}\u300D\u3002`:"\u5DF2\u79FB\u51FA\u5C08\u6848\u3002","ok")},oe=()=>n.find(g=>b!==null&&String(g.id)===String(b))||null,be=()=>{T&&(T.hidden=!0,T.innerHTML="",H?.setAttribute("aria-expanded","false"))},Ce=()=>{let g=oe(),S=g?"":" disabled";T.innerHTML=`
      <button type="button" role="menuitem" data-workspace-menu-action="rename"${S}>${f("edit",13)}<span>\u91CD\u65B0\u547D\u540D</span></button>
      <button type="button" role="menuitem" data-workspace-menu-action="pin"${S}>${f("pin",13)}<span>${g?.pinned?"\u53D6\u6D88\u91D8\u9078":"\u91D8\u9078\u5C0D\u8A71"}</span></button>
      <div class="rag-history-menu-divider"></div>
      <button class="is-danger" type="button" role="menuitem" data-workspace-menu-action="delete"${S}>${f("trash",13)}<span>\u522A\u9664</span></button>
      <div class="rag-history-menu-divider"></div>
      <button type="button" role="menuitem" data-workspace-menu-action="move"${S}>${f("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></button>
      ${g?"":'<div class="rag-history-menu-note">\u76EE\u524D\u6C92\u6709\u53EF\u7BA1\u7406\u7684\u5C0D\u8A71\u3002</div>'}`},Ue=g=>{let S=String(g.project_id||""),M=[{id:"",name:"\u672A\u5206\u985E"},...o.map(V=>({id:String(V.id),name:V.name}))];T.innerHTML=`
      <div class="rag-history-menu-head">${f("folder",13)}<span>\u79FB\u81F3\u5C08\u6848</span></div>
      ${M.map(V=>`<button type="button" role="menuitem"
            data-workspace-menu-action="assign-project" data-project-id="${r(V.id)}">
            <span class="rag-history-menu-check">${S===V.id?f("check",12):""}</span>
            <span>${r(V.name)}</span>
          </button>`).join("")}
      ${o.length?"":'<div class="rag-history-menu-note">\u5C1A\u672A\u5EFA\u7ACB\u5C08\u6848\uFF0C\u53EF\u5148\u5F9E\u5DE6\u5074\u5EFA\u7ACB\u3002</div>'}
      <div class="rag-history-menu-divider"></div>
      <button type="button" role="menuitem" data-workspace-menu-action="back">${f("chevronLeft",13)}<span>\u8FD4\u56DE</span></button>`},Qe=()=>{Ke(),Ce(),T.hidden=!1,H?.setAttribute("aria-expanded","true")},ft=async()=>{let g=oe(),S=m.map(M=>({question:M.question,asked_at:M.asked_at||"",payload:M.payload||{}}));if(!S.length&&Array.isArray(g?.turns)&&(S=g.turns.map(M=>({...M}))),!S.length){A("\u76EE\u524D\u6C92\u6709\u53EF\u5EFA\u7ACB\u516C\u958B\u9023\u7D50\u7684\u5C0D\u8A71\u3002","warn");return}await Yi(S,g?.title||"Judgment RAG \u5C0D\u8A71")},Sa=async g=>{let S=g.target.closest("[data-menu-action]");if(!S)return;let M=n.find(ce=>String(ce.id)===ut);if(!M){Ke();return}let V=S.dataset.menuAction;V==="rename"?(Ke(),await ve(M)):V==="toggle-pin"?(Ke(),await Ls(M.id)):V==="share"?(Ke(),await $e(M)):V==="move"?(q(M),Js(tt)):V==="assign-project"?(Ke(),await he(M,S.dataset.projectId||"")):V==="back"?($(M),Js(tt)):V==="delete"&&(Ke(),await re(M))},xa=g=>{let S=typeof g.composedPath=="function"?g.composedPath():[];xe.hidden||!(S.includes(xe)||xe.contains(g.target))&&!g.target.closest('[data-rag-action="open-history-menu"]')&&Ke(),T.hidden||!(S.includes(T)||T.contains(g.target))&&!g.target.closest('[data-workspace-action="menu"]')&&be()},bt=g=>{g.key==="Escape"&&(Ke(),be())},Rt=g=>{g.target instanceof Node&&xe.contains(g.target)||(Ke(),T.hidden||be())},ea=async()=>{try{if(n=await nr({limit:120}),s)return;i=!0,Lt(),le.textContent=ln()==="indexeddb"?"\u6B77\u53F2\u6E05\u55AE\u53EA\u5B58\u5728\u6B64\u700F\u89BD\u5668\uFF1B\u9001\u51FA\u554F\u984C\u6642\u6703\u50B3\u9001\u5230\u4F3A\u670D\u5668\u7522\u751F\u7B54\u6848\u3002\u4F3A\u670D\u5668\u4FDD\u7559\u63D0\u554F\u8207\u56DE\u7B54\u5FEB\u7167 180 \u5929\u3001\u4F7F\u7528\u8005\u56DE\u994B 180 \u5929\u6216\u7D50\u6848\u5F8C 180 \u5929\u3001\u5B89\u5168\u7A3D\u6838\u4E8B\u4EF6 180 \u5929\uFF1B\u5099\u4EFD\u4F9D 90 \u5929\u8F2A\u66FF\u653F\u7B56\u7BA1\u7406\u3002":"\u700F\u89BD\u5668\u5132\u5B58\u4E0D\u53EF\u7528\uFF0C\u63D0\u554F\u7D00\u9304\u53EA\u4FDD\u7559\u5728\u672C\u6B21\u5DE5\u4F5C\u968E\u6BB5\u3002"}catch{if(s)return;n=[],i=!0,Lt(),me.innerHTML='<div class="rag-library-empty">\u7121\u6CD5\u8B80\u53D6\u672C\u6A5F\u7D00\u9304\u3002</div>'}},Na=async(g,S,M,V,{replaceIndex:ce=null}={})=>{let Te=m,Re=b,Me={question:g,asked_at:new Date().toISOString(),payload:qc(S)};Number.isInteger(ce)&&ce>=0&&ce<=Te.length?Te[ce]=Me:Te.push(Me);let nt=Array.isArray(S.citations)?S.citations:[],st=Array.isArray(S.judgments)?S.judgments:[],Tt={question:g,status:S.status,citations:nt.map(Ut=>Ut.law_name),judgments:st.map(Ut=>Ut.jid)},mt=`${S.status||"preview"} \xB7 ${Te.length} \u8F2A`,vt=new Date().toISOString(),qa=Ut=>{V===h&&(b=Ut)};if(Re){if(!await es(Re,{turns:Te,detail:mt,payload:Tt,server_conversation_id:p||"",updated_at:vt})){let Ca=await cn({kind:"rag",title:Te[0]?.question||g,detail:mt,project_id:M,turns:Te,payload:Tt,updated_at:vt});await es(Ca,{server_conversation_id:p||""}),qa(Ca)}}else{let Ut=await cn({kind:"rag",title:Te[0]?.question||g,detail:mt,project_id:M,turns:Te,payload:Tt,updated_at:vt});await es(Ut,{server_conversation_id:p||""}),qa(Ut)}await ea()},ls=()=>{let g=e.querySelector("#rag-mode-notice");if(!g)return;if(ma()){g.innerHTML=Be({tone:"info",title:"\u5C55\u793A\u6A21\u5F0F",text:"\u53EF\u76F4\u63A5\u8F38\u5165\u6CD5\u5F8B\u554F\u984C\uFF1B\u56DE\u7B54\u6703\u6A19\u793A\u53EF\u56DE\u6EAF\u7684\u6CD5\u898F\u8207\u5224\u6C7A\u5F15\u7528\u3002"});return}let S=Array.isArray(L?.model_summary)?L.model_summary:[];if(!L){if(!w)return;g.innerHTML=wr({tone:"warn",title:"\u7121\u6CD5\u53D6\u5F97 RAG \u670D\u52D9\u72C0\u614B",text:w.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\uFF0C\u6216\u524D\u5F80\u7CFB\u7D71\u72C0\u614B\u9801\u67E5\u770B\u3002",modelSummary:S,refreshing:C,expanded:F});return}let M=L.data||{},V=(L.services||[]).find(Re=>Re.id==="rag"),ce=Number(M.judgment_indexed_count||0),Te=Number(M.judgment_count||0);V?.status==="operational"?g.innerHTML=wr({tone:"ok",title:"\u6AA2\u7D22\u8207\u56DE\u7B54\u5C31\u7DD2",text:`Qdrant\u3001Embedding \u8207 LLM \u5747\u53EF\u4F7F\u7528\uFF1B\u76EE\u524D\u7D22\u5F15\u6DB5\u84CB ${c(ce)} / ${c(Te)} \u7B46\u5224\u6C7A\u3002\u56DE\u7B54\u4E0D\u662F\u6CD5\u5F8B\u610F\u898B\u3002`,modelSummary:S,refreshing:C,expanded:F}):V?.status==="degraded"?g.innerHTML=wr({tone:"warn",title:"\u90E8\u5206 AI \u5143\u4EF6\u672A\u5C31\u7DD2",text:V.detail||"RAG \u6703\u964D\u7D1A\u70BA\u53EA\u986F\u793A\u6AA2\u7D22\u7D50\u679C\u3002",modelSummary:S,refreshing:C,expanded:F}):g.innerHTML=wr({tone:"info",title:"\u5411\u91CF\u7D22\u5F15\u5C1A\u672A\u5C31\u7DD2 \xB7 \u4E0D\u662F\u6CD5\u5F8B\u610F\u898B",text:V?.detail||"\u8A2D\u5B9A QDRANT_URL\u3001EMBEDDING_URL \u8207 LLM_URL \u4E26\u57F7\u884C judgment-index-vectors \u5F8C\u5373\u53EF\u555F\u7528\u5224\u6C7A\u6AA2\u7D22\u3002",modelSummary:S,refreshing:C,expanded:F})},cs=async()=>{if(ma()){L=null,w=null,ls();return}try{let g=await B.status();if(s)return;L=g,w=null}catch(g){if(s)return;L=null,w=g}ls()},ds=async()=>{if(!C){C=!0,ls();try{let g=await B.status();if(s)return;L=g,w=null,A("\u5DF2\u66F4\u65B0\u6A21\u578B\u72C0\u614B\u3002","ok",2500)}catch(g){A(g.message||"\u7121\u6CD5\u6AA2\u67E5\u6A21\u578B\u3002","danger",6e3)}finally{C=!1,s||ls()}}},za=()=>{if(!Le)return;if(!_){Le.innerHTML="";return}let g=Array.isArray(x.embedding)?x.embedding.length:0,S=Array.isArray(x.llm)?x.llm.length:0;Le.innerHTML=Be({tone:"warn",title:"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F",text:`\u6BCF\u6B21\u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C ${g} \u500B embedding \u8207 ${S} \u500B LLM \u6A21\u578B\uFF0C\u4E14\u4E0D\u8A2D\u903E\u6642\u3002\u6E2C\u8A66 Flow \u6703\u5728\u9801\u9762\u4E0B\u65B9\u5373\u6642\u986F\u793A\uFF0C\u4E5F\u53EF\u5230 <a href="#/tests">\u7CFB\u7D71\u6E2C\u8A66</a> \u6216 <a href="#/performance">\u6548\u80FD\u5831\u8868</a> \u67E5\u770B\u6B77\u53F2\u3002`})},qn=async()=>{if(ma()){_=!1,za();return}try{let g=await B.testMode();if(s)return;_=!!g.enabled,x=g.models||{embedding:[],llm:[]},za()}catch{if(s)return;_=!1,za()}},Vs=g=>{_=!!g.detail?.enabled,x=g.detail?.models||{embedding:[],llm:[]},za()};window.addEventListener("judgment:test-mode",Vs);let la=g=>{if(!Ge)return;de=g||null;let S=JSON.stringify(g?{run_id:g.run_id,status:g.status,progress:g.progress,total_ms:g.total_ms,stage:g.stage,answer:g.answer||"",steps:(g.steps||[]).map(M=>`${M.stage}:${M.model}:${M.status}:${M.progress}:${M.duration_ms}`)}:null);S!==Ye&&(Ye=S,Ge.innerHTML=g?Is(g,[],"",{showHistory:!1}):"")},Aa=()=>{ge&&(ge(),ge=null)},Ws=async(g=null)=>{if(!s)try{let S=g||await B.testRunCurrent();if(s)return;let M=S.run;M&&M.status==="running"&&la(M)}catch{}},Ks=()=>{s||ge||(Ws(),ge=Dt("test-runs",(g,S)=>Ws(S?.snapshot||null)))},We=async g=>{if(!g){la(null);return}try{let S=await B.testRun(g);if(s)return;la(S.run||null)}catch{s||A("\u6E2C\u8A66\u5DF2\u5B8C\u6210\uFF0C\u4F46\u7121\u6CD5\u8F09\u5165\u6E2C\u8A66 Flow\u3002","warn")}},Mt=async()=>{if(_)try{let g=await B.testRunCurrent();if(s)return;g.run?.status==="running"&&(la(g.run),Ks())}catch{}},it=0,Wt=(g,S)=>`<div class="judgment-dialog-head">
    <div>
      <div class="eyebrow">DB ORIGINAL JUDGMENT</div>
      <h2>${r(g)}</h2>
    </div>
    <button class="judgment-dialog-close" type="button"
      data-action="close-parquet-judgment" aria-label="\u95DC\u9589">${f("x",14)}</button>
  </div>
  <div class="judgment-dialog-body">${S}</div>`,Pt=g=>{let S=(Array.isArray(g.citations)?g.citations:[]).map(Re=>Qm(Re)).filter(Boolean).join(""),M=S||(Array.isArray(g.matched_laws)?g.matched_laws:[]).map(Re=>ao(Re)).join(""),V=[g.court,g.jdate,g.title?`\u6848\u7531\uFF1A${g.title}`:"",g.full_text_length?`${c(g.full_text_length)} \u5B57`:"",g.citation_count?`\u5F15\u7528 ${c(g.citation_count)} \u7B46`:""].filter(Boolean).map(Re=>`<span>${r(Re)}</span>`).join(""),ce=g.parquet_generated_at?`DB \u5132\u5B58\u539F\u6587\uFF08\u539F\u59CB Parquet\uFF09\xB7 ${r(String(g.parquet_generated_at).replace("T"," ").slice(0,19))}`:"DB \u5132\u5B58\u539F\u6587",Te=g.pdf_url?`<a class="btn btn-secondary btn-sm" href="${r(g.pdf_url)}" target="_blank" rel="noopener noreferrer">${f("external",13)}<span>\u53F8\u6CD5\u9662\u539F\u5224\u6C7A PDF</span></a>`:"";return Wt(g.jid||"\u5224\u6C7A\u5168\u6587",`<div class="judgment-dialog-meta">
        <span class="badge badge-info">${r(g.source==="parquet"?"DB \u5132\u5B58\u539F\u6587":"PostgreSQL")}</span>
        ${V}
      </div>
      ${S?'<div class="citation-meta" style="margin-top:8px"><span>\u5224\u6C7A\u5F15\u7528\u6CD5\u898F\uFF0F\u547D\u4EE4</span></div>':""}
      ${M?`<div class="chips" style="margin:8px 0 10px">${M}</div>`:""}
      <div class="judgment-dialog-source">${ce}</div>
      <pre class="judgment-dialog-text">${r(g.full_text||"\u6B64\u5224\u6C7A\u6C92\u6709\u5168\u6587\u3002")}</pre>
      <div class="judgment-dialog-actions">
        ${Te}
        <button class="btn btn-secondary btn-sm" type="button"
          data-action="close-parquet-judgment">\u8FD4\u56DE\u56DE\u7B54</button>
      </div>`)},At=async g=>{if(!I||!g)return;let S=++it;I.open||I.showModal(),U(),I.innerHTML=Wt("\u8B80\u53D6\u5224\u6C7A\u4E2D\u2026",`<div class="judgment-dialog-loading">
        <span class="spinner"></span>
        <span>\u6B63\u5728\u5F9E DB \u5132\u5B58\u539F\u6587\u8B80\u53D6 ${r(g)}\u2026</span>
      </div>`);try{let M=await B.judgmentDetail(g,"parquet");if(s||S!==it)return;I.innerHTML=Pt(M)}catch(M){if(s||S!==it)return;I.innerHTML=Wt("\u7121\u6CD5\u8B80\u53D6 DB \u539F\u6587\u5224\u6C7A",`<div class="notice notice-danger">
          <div class="notice-body"><strong>\u8B80\u53D6\u5931\u6557</strong>
          <p>${r(M.message||"\u627E\u4E0D\u5230\u5224\u6C7A\u5168\u6587\u3002")}</p>
          <p class="muted">\u8ACB\u78BA\u8A8D\u5DF2\u57F7\u884C <span class="mono">uv run judgment-import-judgments --raw-only</span>\uFF0C\u4E14\u539F\u59CB Parquet \u5B58\u5728\u3002</p>
          </div>
        </div>
        <div class="judgment-dialog-actions">
          <button class="btn btn-secondary btn-sm" type="button"
            data-action="close-parquet-judgment">\u95DC\u9589</button>
        </div>`)}},ca=0,Kt=(g,S)=>`<div class="judgment-dialog-head">
    <div>
      <div class="eyebrow">LOCAL PARQUET LAW</div>
      <h2>${r(g)}</h2>
    </div>
    <button class="judgment-dialog-close" type="button"
      data-action="close-law-source" aria-label="\u95DC\u9589">${f("x",14)}</button>
  </div>
  <div class="judgment-dialog-body">${S}</div>`,ta=(g,S="")=>{let M=String(g.selected_article_no||S||"").trim(),V=!!M,ce=Array.isArray(g.articles)?g.articles:[],Te=ce.map(sa=>{let Xs=String(sa.article_content||"").trim();return Xs?sa.article_type==="C"?`<div class="law-chapter">${r(Xs)}</div>`:`<article class="law-article" data-article-no="${r(yr(sa.article_no))}">
          <div class="law-article-head">
            <span class="law-article-no">${r(sa.article_no||"\u689D\u6587")}</span>
          </div>
          <div class="law-article-text">${r(Xs)}</div>
        </article>`:""}).join(""),Re=(Array.isArray(g.warnings)?g.warnings:[]).map(sa=>r(sa)).join("<br />"),Me=g.source_type==="order"?"\u547D\u4EE4":"\u6CD5\u898F",nt=g.meta?.articles_source,st=nt==="parquet"?"Parquet \u689D\u6587":nt==="postgresql"?"PostgreSQL \u689D\u6587":"\u689D\u6587\u672A\u63D0\u4F9B",Tt=g.meta?.snapshot||"",mt=[g.law_level,g.law_category,g.article_count?`${c(g.article_count)} \u689D`:"",g.law_modified_date?`\u7570\u52D5 ${ya(g.law_modified_date)}`:""].filter(Boolean).map(sa=>`<span>${r(sa)}</span>`).join(""),vt=g.law_url?`<a class="btn btn-secondary btn-sm" href="${r(g.law_url)}" target="_blank" rel="noopener noreferrer">${f("external",13)}<span>\u4F86\u6E90\u7DB2\u7AD9</span></a>`:"",qa=!V&&g.law_histories?`<details class="law-dialog-history">
          <summary>\u6CD5\u898F\u6CBF\u9769</summary>
          <div>${r(g.law_histories)}</div>
        </details>`:"",Ut=V?`<span class="badge badge-mono">${r(M)}</span>`:"",Ca=!V&&ce.length>1?`<div class="law-dialog-jump">
          <div class="law-article-jump">
            <input class="input law-article-jump-input law-jump-input"
              id="rag-law-article-jump" type="text" inputmode="numeric"
              autocomplete="off" placeholder="\u8DF3\u81F3\u7B2C\u5E7E\u689D" aria-label="\u8DF3\u81F3\u6307\u5B9A\u689D\u6587" />
            <button class="btn btn-secondary btn-sm" type="button"
              data-action="jump-law-article"
              data-jump-input="rag-law-article-jump">\u8DF3\u81F3\u689D\u6587</button>
          </div>
        </div>`:"",Ys=V?`${g.law_name||g.law_key||"\u6CD5\u898F\uFF0F\u547D\u4EE4"} \xB7 ${M}`:g.law_name||g.law_key||"\u6CD5\u898F\uFF0F\u547D\u4EE4";return Kt(Ys,`<div class="judgment-dialog-meta">
        <span class="badge ${g.source_type==="order"?"badge-warn":"badge-info"}">${r(Me)}</span>
        ${Ut}
        ${mt}
      </div>
      <div class="judgment-dialog-source">${r([st,Tt].filter(Boolean).join(" \xB7 "))}</div>
      ${Re?`<div class="law-dialog-warning">${Re}</div>`:""}
      ${qa}
      ${Ca}
      <div class="law-dialog-articles">${Te||`<div class="report-empty-inline">${V?"\u9019\u689D\u689D\u6587\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u5167\u5BB9\u3002":"\u9019\u500B\u6CD5\u898F\uFF0F\u547D\u4EE4\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u689D\u6587\u3002"}</div>`}</div>
      <div class="judgment-dialog-actions">
        ${vt}
        <button class="btn btn-secondary btn-sm" type="button"
          data-action="close-law-source">\u8FD4\u56DE\u56DE\u7B54</button>
      </div>`)},aa=(g,S)=>{let M=g?.querySelector(`#${S}`),V=yr(M?.value||"");if(!V){A("\u8ACB\u8F38\u5165\u8981\u8DF3\u81F3\u7684\u689D\u865F\uFF0C\u4F8B\u5982 100 \u6216 \u7B2C100\u689D\u3002","warn"),M?.focus();return}let ce=[...g?.querySelectorAll("[data-article-no]")||[]].find(Te=>Te.dataset.articleNo===V);if(!ce){A(`\u627E\u4E0D\u5230\u7B2C ${V} \u689D\u3002`,"warn");return}ce.scrollIntoView({behavior:"instant",block:"center"}),ce.classList.add("is-jump-target"),window.setTimeout(()=>ce.classList.remove("is-jump-target"),2400)},Ua=async(g,S="",M="")=>{if(!Q||!g)return;let V=++ca;Q.open||Q.showModal(),U(),Q.innerHTML=Kt(M?"\u8B80\u53D6\u6CD5\u898F\u689D\u6587\u4E2D\u2026":"\u8B80\u53D6\u6CD5\u898F\uFF0F\u547D\u4EE4\u4E2D\u2026",`<div class="judgment-dialog-loading">
        <span class="spinner"></span>
        <span>\u6B63\u5728\u5F9E\u672C\u5730 Parquet \u8B80\u53D6 ${r([g,M].filter(Boolean).join(" \xB7 "))} \u7684\u539F\u59CB\u689D\u6587\u2026</span>
      </div>`);try{let ce=await B.lawDetail(g,S,"",M);if(s||V!==ca)return;Q.innerHTML=ta(ce,M)}catch(ce){if(s||V!==ca)return;Q.innerHTML=Kt("\u7121\u6CD5\u8B80\u53D6\u6CD5\u898F\uFF0F\u547D\u4EE4\u539F\u6587",`<div class="notice notice-danger">
          <div class="notice-body"><strong>\u8B80\u53D6\u5931\u6557</strong>
          <p>${r(ce.message||"\u627E\u4E0D\u5230\u689D\u6587\u5167\u5BB9\u3002")}</p>
          <p class="muted">\u8ACB\u78BA\u8A8D\u672C\u5730\u539F\u59CB\u6CD5\u898F Parquet \u5B58\u5728\uFF0C\u4E14 PostgreSQL metadata \u8207\u5176\u4E00\u81F4\u3002</p>
          </div>
        </div>
        <div class="judgment-dialog-actions">
          <button class="btn btn-secondary btn-sm" type="button"
            data-action="close-law-source">\u95DC\u9589</button>
        </div>`)}};Q?.addEventListener("click",g=>{let S=g.target.closest('[data-action="jump-law-article"]');if(S){aa(Q,S.dataset.jumpInput||"rag-law-article-jump");return}if(g.target.closest('[data-action="close-law-source"]')){Q.close();return}let M=Q.getBoundingClientRect();(g.clientX<M.left||g.clientX>M.right||g.clientY<M.top||g.clientY>M.bottom)&&Q.close()}),Q?.addEventListener("keydown",g=>{!g.target.matches(".law-jump-input")||g.key!=="Enter"||(g.preventDefault(),aa(Q,g.target.id))}),I?.addEventListener("click",g=>{let S=g.target.closest('[data-action="open-law-source"]');if(S){Ua(S.dataset.lawKey||"",S.dataset.sourceType||"",S.dataset.articleNo||"");return}if(g.target.closest('[data-action="close-parquet-judgment"]')){I.close();return}let M=I.getBoundingClientRect();(g.clientX<M.left||g.clientX>M.right||g.clientY<M.top||g.clientY>M.bottom)&&I.close()}),R.addEventListener("click",g=>{let S=g.target.closest(".rag-process-toggle");if(S){let V=S.closest(".rag-process"),ce=S.getAttribute("aria-expanded")==="true";Zi(V,!ce);return}let M=g.target.closest('[data-action="open-parquet-judgment"], [data-action="open-law-source"]');if(M){if(M.dataset.action==="open-law-source"){Ua(M.dataset.lawKey||"",M.dataset.sourceType||"",M.dataset.articleNo||"");return}At(M.dataset.jid||"")}}),R.addEventListener("keydown",g=>{if(g.key!=="Enter"&&g.key!==" ")return;let S=g.target.closest('[data-action="open-parquet-judgment"], [data-action="open-law-source"]');if(!(!S||S.closest("a, button"))){if(g.preventDefault(),S.dataset.action==="open-law-source"){Ua(S.dataset.lawKey||"",S.dataset.sourceType||"",S.dataset.articleNo||"");return}At(S.dataset.jid||"")}});let ha=async(g,{fresh:S=!1,source:M="hero",replaceTurnElement:V=null}={})=>{let ce=g.trim();if(!ce){A("\u8ACB\u5148\u8F38\u5165\u554F\u984C\u3002","warn"),(M==="followup"?ne:Z).focus();return}be();let Te=V instanceof HTMLElement&&R.contains(V)?V:null,Re=Te?Array.from(R.querySelectorAll(".rag-turn")).indexOf(Te):null,Me=!!Te?.querySelector("[data-rag-answer]")&&Number.isInteger(Re)&&Re>=0;!Me&&(S||!y)&&(b=null,p=$t(),m=[],R.innerHTML="",Lt()),p||(p=$t());let nt=++h,st=()=>s||nt!==h,Tt=d;v=ce,rt(!0),pe(),Me||(M==="followup"?(ne.value="",Ve()):(Z.value="",ue()));let mt,vt,qa="",Ut=null;Me?(mt=Te,vt=mt.querySelector("[data-rag-answer]"),qa=mt.outerHTML,Ut=a.get(mt)||null,is(mt,ce),mt.classList.remove("is-complete"),mt.classList.add("is-pending"),vt.innerHTML=Tc(ce,_),a.delete(mt)):{turnElement:mt,answerElement:vt}=As(ce,Tc(ce,_));let Ca=_?null:Gm(vt);_?(la(null),Ks()):(Aa(),la(null)),ke(se,!0,"\u6AA2\u7D22\u4E2D\u2026"),ke(P,!0,"\u6AA2\u7D22\u4E2D\u2026");let Ys=null,sa="",Xs=ot=>{if(st()||!ot?.partial)return;let It=vt.querySelector(".answer-body");if(!It)return;Ys=ot,sa=String(ot.answer||""),It.innerHTML=zc(ot),Ca?.collapse?.();let Gt=vt.querySelector(".answer-head-title");Gt&&(Gt.textContent=ot.streaming?"LLM \u56DE\u7B54\u751F\u6210\u4E2D":"\u6CD5\u898F\u7D50\u679C\u5DF2\u986F\u793A")},Xd=ot=>{if(st()||!ot||!Ys?.streaming)return;sa+=ot;let It=vt.querySelector("[data-partial-answer]");It&&(It.textContent=sa)},Zd=()=>{if(st()||!Ys?.streaming)return;sa="";let ot=vt.querySelector("[data-partial-answer]");ot&&(ot.textContent="\u6B63\u5728\u91CD\u65B0\u751F\u6210\u56DE\u7B54\u2026")},eu=ot=>{if(st())return;let It=vt.querySelector(".answer-body");if(!It)return;let Gt=It.querySelector("[data-summary-queue]");Gt||(Gt=document.createElement("div"),Gt.className="answer-notice",Gt.dataset.summaryQueue="true",It.appendChild(Gt));let Ln=Number(ot.position||0),tu=Number(ot.eta_s||0),au=ot.lane==="summary"?"\u6458\u8981":"\u6AA2\u7D22";Gt.textContent=`${au}\u6392\u968A\u4E2D\uFF1A\u524D\u9762 ${Ln} \u4F4D\uFF0C\u9810\u4F30\u7D04 ${Math.round(tu)} \u79D2\u3002`};try{let ot=_?await B.rag(ce,{testMode:_,conversationId:p}):await B.ragStream(ce,{conversationId:p,onStep:Gt=>{st()||Ca?.step(Gt)},onPartial:Xs,onQueued:eu,onToken:Xd,onTokenReset:Zd});if(st())return;Aa();let It=Ca?.finish(!0,ot)||"";if(vt.innerHTML=Rc(ce,ot,It),mt&&a.set(mt,qc(ot)),mt?.classList.remove("is-pending"),mt?.classList.add("is-complete"),ot.pipeline_flow||Fm(ot).then(()=>{if(st()||!ot.pipeline_flow)return;let Gt=vt.querySelector(".answer-head");if(!Gt||Gt.querySelector(".rag-wf-card"))return;let Ln=Bc(ot);Ln&&Gt.insertAdjacentHTML("beforeend",Ln)}),ot.test_run?.run_id?await We(ot.test_run.run_id):la(null),await Na(ce,ot,Tt,nt,{replaceIndex:Re}),st())return;ct()}catch(ot){if(st())return;if(Aa(),Me&&qa){mt.outerHTML=qa;let It=R.querySelectorAll(".rag-turn")[Re];It&&Ut&&a.set(It,Ut)}else{let It=Ca?.finish(!1)||"";vt.innerHTML=og(ot,It,ce),mt?.classList.remove("is-pending"),mt?.classList.add("is-complete")}ct(),A(ot.message||"\u6AA2\u7D22\u5931\u6557\u3002","danger")}finally{st()||(Aa(),ke(se,!1),ke(P,!1))}},Ga=null,Qa=({restoreFocus:g=!0}={})=>{let S=Ga;if(!S)return;Ga=null;let{bubble:M,turnElement:V,originalQuestion:ce,width:Te,maxWidth:Re}=S;if(M&&(M.classList.remove("is-editing"),M.style.removeProperty("--rag-edit-width"),M.style.width=Te,M.style.maxWidth=Re,M.textContent=ce),g){let Me=V?.querySelector('[data-rag-question-action="edit"]');Me instanceof HTMLElement&&Me.focus({preventScroll:!0})}},Qr=(g,S)=>{Qa({restoreFocus:!1});let M=g?.querySelector(".rag-user-bubble");if(!M)return;let V=String(S||M.textContent||"").trim();if(!V)return;let ce=M.style.width,Te=M.style.maxWidth,Re=Math.max(160,M.getBoundingClientRect().width||0),Me=document.createElement("textarea");Me.className="rag-user-edit",Me.value=V,Me.rows=1,Me.setAttribute("aria-label","\u7DE8\u8F2F\u554F\u984C"),M.classList.add("is-editing"),M.style.setProperty("--rag-edit-width",`${Re}px`),M.textContent="",M.appendChild(Me),Ga={bubble:M,turnElement:g,textarea:Me,originalQuestion:V,width:ce,maxWidth:Te};let nt=()=>{Me.style.height="auto",Me.style.height=`${Me.scrollHeight}px`};Me.addEventListener("input",nt),Me.addEventListener("keydown",async st=>{if(st.isComposing)return;if(st.key==="Escape"){st.preventDefault(),Qa();return}if(st.key!=="Enter"||st.shiftKey)return;st.preventDefault();let Tt=Me.value.trim();if(!Tt){A("\u8ACB\u5148\u8F38\u5165\u554F\u984C\u3002","warn"),Me.focus();return}if(se.disabled||P.disabled){A("\u76EE\u524D\u4ECD\u5728\u6AA2\u7D22\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","warn");return}Qa({restoreFocus:!1}),await ha(Tt,{fresh:!1,source:"inline_edit",replaceTurnElement:g})}),Me.addEventListener("blur",()=>{window.setTimeout(()=>{Ga?.textarea===Me&&document.activeElement!==Me&&Qa({restoreFocus:!1})},0)}),requestAnimationFrame(()=>{nt(),Me.focus({preventScroll:!0}),Me.select(),Me.setSelectionRange(0,Me.value.length)})};E.addEventListener("submit",g=>{g.preventDefault(),ha(Z.value,{fresh:!0,source:"hero"})}),ae.addEventListener("submit",g=>{g.preventDefault(),ha(ne.value,{fresh:!1,source:"followup"})}),Z.addEventListener("input",ue),Z.addEventListener("keydown",g=>{g.key==="Enter"&&!g.shiftKey&&!g.isComposing&&(g.preventDefault(),E.requestSubmit())}),ne.addEventListener("input",Ve),ne.addEventListener("keydown",g=>{g.key==="Enter"&&!g.shiftKey&&!g.isComposing&&(g.preventDefault(),ae.requestSubmit())}),e.querySelector("#example-chips").addEventListener("click",g=>{let S=g.target.closest("[data-question]");S&&(Z.value=S.dataset.question,ue(),E.requestSubmit())}),e.addEventListener("click",async g=>{let S=g.target.closest("[data-rag-question-action]"),M=g.target.closest("[data-rag-answer-action]");if(S||M){g.preventDefault(),g.stopPropagation();let V=S?S.dataset.ragQuestionAction:M.dataset.ragAnswerAction,ce=S||M,Te=Number(g.detail||0)>0||!!window.matchMedia?.("(pointer: coarse)")?.matches,Re=(st=!1)=>{(st||Te)&&document.activeElement===ce&&ce.blur()},Me=String(ce?.dataset.question||"").trim(),nt=ce?.closest(".rag-turn");if(!Me||!nt)return;if(V==="feedback"){Hr(nt);return}if(V==="copy"){try{let st=S?Me:Ki(nt),Tt=await Va(st);A(Tt?S?"\u5DF2\u8907\u88FD\u554F\u984C\u3002":"\u5DF2\u8907\u88FD\u56DE\u7B54\u3002":"\u7121\u6CD5\u8907\u88FD\u3002",Tt?"ok":"danger")}finally{Re()}return}if(V==="share"){Re(!0);try{await Yi(zr(nt,Me),S?"Judgment RAG \u63D0\u554F":"Judgment RAG \u56DE\u7B54")}finally{Re(!0)}return}if(V==="edit"){Qr(nt,Me);return}if(V==="reask"){if(se.disabled){A("\u76EE\u524D\u4ECD\u5728\u6AA2\u7D22\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","warn");return}await ha(Me,{fresh:!1,source:"followup"})}return}g.target.closest('[data-rag-action="refresh-models"]')&&await ds()}),Pe.addEventListener("click",async g=>{let S=g.target.closest("[data-rag-toggle]");if(S){let Me=S.closest(".rag-library-section").classList.toggle("is-collapsed");S.setAttribute("aria-expanded",String(!Me));return}let M=g.target.closest("[data-rag-action]"),V=M?.dataset.ragAction||"";if(V==="new-chat"){Qs();return}if(V==="open-history-menu"){G(M,M.dataset.historyId);return}if(V==="toggle-pin"){await Ls(M.dataset.historyId);return}if(V==="select-project"){Us(M.dataset.projectId||"");return}if(V==="show-project-form"){Gs();return}if(V==="cancel-project"){xn();return}if(V==="more-recent"){u+=12,Lt();return}if(V==="clear-project"){Us("");return}let ce=g.target.closest("[data-history-open]");if(!ce)return;let Te=n.find(Re=>String(Re.id)===String(ce.dataset.historyId));Te&&(d=String(Te.project_id||""),Lt(),!Ur(Te)&&(b=null,m=[],ha(Te.title,{fresh:!0,source:"history"})))}),Pe.addEventListener("submit",async g=>{let S=g.target.closest('[data-rag-form="project"]');S&&(g.preventDefault(),await An(S))}),J.addEventListener("click",g=>{let S=g.target.closest(".rag-mode-head");!S||g.target.closest("button, a")||(F=!F,S.closest(".rag-mode-card")?.classList.toggle("is-expanded",F),S.setAttribute("aria-expanded",String(F)))}),J.addEventListener("keydown",g=>{if(g.key!=="Enter"&&g.key!==" ")return;let S=g.target.closest(".rag-mode-head");S&&(g.preventDefault(),S.click())}),N.addEventListener("click",async g=>{let S=g.target.closest("[data-workspace-action]");if(!S)return;let M=S.dataset.workspaceAction;if(M==="friend-share"){g.preventDefault();let V=Number(g.detail||0)>0||!!window.matchMedia?.("(pointer: coarse)")?.matches;try{if(typeof navigator.share=="function")try{await navigator.share({title:"Judgment RAG Console",url:Sc});return}catch(Te){if(Te?.name==="AbortError")return}let ce=await Va(Sc);A(ce?"\u5DF2\u8907\u88FD\u7DB2\u7AD9\u9023\u7D50\u3002":"\u7121\u6CD5\u5206\u4EAB\u7DB2\u7AD9\u9023\u7D50\u3002",ce?"ok":"danger")}finally{V&&S.blur()}return}if(M==="menu"){T.hidden?Qe():be();return}if(M==="share"){let V=Number(g.detail||0)>0||!!window.matchMedia?.("(pointer: coarse)")?.matches;V&&S.blur();try{await ft()}finally{V&&S.blur()}}}),T.addEventListener("click",async g=>{let S=g.target.closest("[data-workspace-menu-action]");if(!S)return;let M=S.dataset.workspaceMenuAction;if(M==="back"){Ce();return}let V=oe();if(!V){be(),A("\u76EE\u524D\u6C92\u6709\u53EF\u7BA1\u7406\u7684\u5C0D\u8A71\u3002","warn");return}M==="rename"?(be(),await ve(V)):M==="pin"?(be(),await Ls(V.id)):M==="delete"?(be(),await re(V)):M==="move"?Ue(V):M==="assign-project"&&(be(),await he(V,S.dataset.projectId||""))}),xe.addEventListener("click",Sa),document.addEventListener("click",xa),document.addEventListener("keydown",bt),window.addEventListener("scroll",Rt,{capture:!0,passive:!0}),window.addEventListener("resize",Ke),qe.addEventListener("click",async()=>{if(!n.length){A("\u76EE\u524D\u6C92\u6709\u53EF\u6E05\u9664\u7684\u63D0\u554F\u7D00\u9304\u3002","info");return}window.confirm("\u78BA\u5B9A\u6E05\u9664\u9019\u500B\u700F\u89BD\u5668\u7684\u6240\u6709\u63D0\u554F\u7D00\u9304\uFF1F")&&(await Tl(),await ea(),A("\u5DF2\u6E05\u9664\u672C\u6A5F\u63D0\u554F\u7D00\u9304\u3002","ok"))}),ue(),await Promise.allSettled([cs(),ea(),Gr(),qn()]),await Mt();let Bo=!1;if(t?.token&&(Bo=await Zt(t.token)),!Bo){let g="",S="home";try{g=window.sessionStorage.getItem("judgment.pending_question")||"",window.sessionStorage.removeItem("judgment.pending_question")}catch{g=""}!g&&typeof window.__judgmentPendingQuestion=="string"&&(g=window.__judgmentPendingQuestion),delete window.__judgmentPendingQuestion,!g&&t?.question&&(g=t.question,S="share"),g=String(g||"").trim().slice(0,500),g&&Z&&(Z.value=g,ue(),window.setTimeout(()=>{s||ha(g,{fresh:!0,source:S})},40))}return()=>{s=!0,Aa(),Ke(),os(),Y&&ee.contains(Pe)&&(ee.replaceChildren(),document.body.classList.remove("rag-sidebar-active")),St(),window.removeEventListener("scroll",dt,{capture:!0}),window.removeEventListener("resize",dt),Ae&&(Ae.remove(),Ae=null),document.removeEventListener("click",xa),document.removeEventListener("keydown",bt),window.removeEventListener("scroll",Rt,{capture:!0}),window.removeEventListener("resize",Ke),document.documentElement.classList.remove("dialog-open"),window.removeEventListener("judgment:test-mode",Vs),v&&R.setAttribute("data-last-question",v)}}var vo={};Ra(vo,{clearUpdateConsumed:()=>co,isUpdateConsumed:()=>qr,markUpdateConsumed:()=>td,newRunVisible:()=>xr,render:()=>bf,workflowPanelMarkup:()=>bd});var Uc=["overview","law_download","order_download","legal_index_versions","judgment_download","judgment_import","judgment_parquet","index_versions","normalize_courts","backfill_law_articles"],ro=new Set(["legal_index_versions","judgment_import","index_versions"]),Gc=new Map,io=new Set,oo=new Set;function vn(e){let t=Number(e);if(!Number.isFinite(t)||t<0)return"\u2014";if(t<60)return`${Math.round(t)} \u79D2`;let a=Math.floor(t/60),s=Math.round(t%60);if(a<60)return`${a} \u5206 ${s} \u79D2`;let n=Math.floor(a/60),i=a%60;if(n<24)return`${n} \u5C0F\u6642 ${i} \u5206`;let o=Math.floor(n/24),l=n%24;return`${o} \u5929 ${l} \u5C0F\u6642`}function xr(e,t=""){let a=e?.active_run?.id||e?.last_run?.id||"";return!!e?.active_run||!!(a&&a!==t)}function no(e){return String(e||"").trim().replace(/:latest$/,"")}var ug={running:{label:"\u57F7\u884C\u4E2D",tone:"info"},success:{label:"\u5B8C\u6210",tone:"ok"},partial:{label:"\u90E8\u5206\u5B8C\u6210",tone:"warn"},update:{label:"\u66F4\u65B0",tone:"warn"},failed:{label:"\u5931\u6557",tone:"danger"},interrupted:{label:"\u5DF2\u4E2D\u6B62",tone:"warn"},stale:{label:"\u72C0\u614B\u5931\u6548",tone:"warn"},skipped:{label:"\u7565\u904E",tone:"idle"},pending:{label:"\u7B49\u5F85",tone:"idle"},idle:{label:"\u5F85\u547D",tone:"idle"},no_change:{label:"\u5B8C\u6210",tone:"ok"},operational:{label:"\u6B63\u5E38",tone:"ok"},degraded:{label:"\u964D\u7D1A",tone:"warn"},unavailable:{label:"\u7121\u6CD5\u53D6\u5F97",tone:"danger"},missing:{label:"\u5C1A\u7121\u7D00\u9304",tone:"idle"},error:{label:"\u8B80\u53D6\u5931\u6557",tone:"danger"},ok:{label:"\u6B63\u5E38",tone:"ok"},provided:{label:"\u5916\u90E8\u63D0\u4F9B",tone:"info"}},lo=["download","parquet","postgres","qdrant"],pg={download:"\u4E0B\u8F09",parquet:"Parquet",postgres:"PostgreSQL",qdrant:"Qdrant"},mg={judgment:{download:["download"],parquet:["raw_parquet","extract"],postgres:["postgres"],qdrant:["qdrant"]},law:{download:["download"],parquet:["raw_parquet","parse"],postgres:["postgres"],qdrant:["qdrant"]},order:{download:["download"],parquet:["raw_parquet","parse"],postgres:["postgres"],qdrant:["qdrant"]}},Qc={complete:"\u5B8C\u6210",incomplete:"\u672A\u5B8C\u6210",pending:"\u5F85\u66F4\u65B0",processing:"\u8655\u7406\u4E2D",empty:"\u7121\u8CC7\u6599",not_applicable:"\u5DF2\u53D6\u4EE3"},Jc={complete:"is-green",incomplete:"is-red",pending:"is-pending",processing:"is-gray",empty:"is-empty",not_applicable:"is-empty"};var ga=new Map,fa="",ss="",uo=new Set;function td(e){e&&uo.add(String(e))}function co(e){e&&uo.delete(String(e))}function qr(e){return uo.has(String(e))}var Vc={ok:"badge-ok",warn:"badge-warn",danger:"badge-danger",info:"badge-info",idle:"badge-neutral"},Wc={ok:"is-ok",warn:"is-warn",danger:"is-danger",info:"is-idle",idle:"is-idle"},gg={judgment:"\u5224\u6C7A",law:"\u6CD5\u898F",order:"\u547D\u4EE4",system:"\u7CFB\u7D71"};var Ar={law_download:"law",order_download:"order",judgment_download:"judgment"},fg={law:"law_download",order:"order_download",judgment:"judgment_download"},Kc={law_download:"\u6CD5\u898F\u4E0B\u8F09",order_download:"\u547D\u4EE4\u4E0B\u8F09",judgment_download:"\u5224\u6C7A\u4E0B\u8F09"},bg={law_download:"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u4E26\u6BD4\u5C0D\u55CE\uFF1F\u4E0B\u8F09\u5F8C\u6703\u5BEB\u5165\u539F\u59CB Parquet\uFF1B\u82E5\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u66F4\u65B0 PostgreSQL\u3002",order_download:"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u4E26\u6BD4\u5C0D\u55CE\uFF1F\u4E0B\u8F09\u5F8C\u6703\u5BEB\u5165\u539F\u59CB Parquet\uFF1B\u82E5\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u66F4\u65B0 PostgreSQL\u3002",judgment_download:"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u5224\u6C7A RAR \u55CE\uFF1F\uFF08\u4E0D\u6703\u81EA\u52D5\u532F\u5165 PostgreSQL \u6216\u5EFA\u7ACB Qdrant \u7D22\u5F15\uFF09"},vg=new Set(["law_download","order_download","judgment_download","legal_index_versions","index_versions"]),hg={law_download:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u4E0B\u8F09 ZIP \u2192 \u539F\u59CB Parquet\uFF1B\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u89E3\u6790\u689D\u6587\u4E26\u66F4\u65B0 PostgreSQL\u3002\u6CD5\u898F RAG \u76F4\u63A5\u67E5\u8A62 PostgreSQL\uFF0C\u4E0D\u5BEB\u5165 Qdrant\uFF1BIndexedDB \u53EA\u4FDD\u5B58\u700F\u89BD\u5668\u63D0\u554F\u7D00\u9304\u3002",order_download:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u4E0B\u8F09 ZIP \u2192 \u539F\u59CB Parquet\uFF1B\u5167\u5BB9\u6709\u8B8A\u66F4\u624D\u89E3\u6790\u689D\u6587\u4E26\u66F4\u65B0 PostgreSQL\u3002\u547D\u4EE4 RAG \u76F4\u63A5\u67E5\u8A62 PostgreSQL\uFF0C\u4E0D\u5BEB\u5165 Qdrant\uFF1BIndexedDB \u53EA\u4FDD\u5B58\u700F\u89BD\u5668\u63D0\u554F\u7D00\u9304\u3002",judgment_download:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u53EA\u4E0B\u8F09\u5224\u6C7A RAR\u3002PostgreSQL\uFF0FParquet \u532F\u5165\u8207 Qdrant \u7D22\u5F15\u9700\u53E6\u57F7\u884C\u300C\u5224\u6C7A\u532F\u5165\u300D\u6216\u5B8C\u6574\u8CC7\u6599\u66F4\u65B0\uFF1BIndexedDB \u4E0D\u53C3\u8207\u8CC7\u6599\u7BA1\u7DDA\u3002",judgment_import:"\u6D41\u7A0B\u7BC4\u570D\uFF1ARAR \u2192 \u539F\u59CB\u8CC7\u6599\u6AA2\u67E5\uFF0FParquet \u5099\u4EFD \u2192 \u91D1\u878D\u6CD5\u898F\u7BE9\u9078 \u2192 PostgreSQL\u3002Qdrant \u7D22\u5F15\u9700\u53E6\u57F7\u884C\uFF1BIndexedDB \u4E0D\u53C3\u8207\u8CC7\u6599\u7BA1\u7DDA\u3002",judgment_parquet:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u5F9E PostgreSQL \u532F\u51FA\u67E5\u8A62\u7528 Parquet \u5FEB\u7167\uFF1B\u4E0D\u5BEB\u5165 Qdrant\uFF0FIndexedDB\u3002",index_versions:"\u6D41\u7A0B\u7BC4\u570D\uFF1A\u5EFA\u7ACB\u4E26\u9A57\u8B49\u65B0\u7684 Qdrant collection\uFF0C\u5B8C\u6210\u5F8C\u539F\u5B50\u5207\u63DB alias\uFF1BIndexedDB \u4E0D\u53C3\u8207\u3002"};function ns(e){return ug[e]||{label:e?String(e):"\u672A\u77E5",tone:"idle"}}function oa(e,t){let a=ns(e);return`<span class="badge ${Vc[a.tone]||Vc.idle}"><span class="status-dot ${Wc[a.tone]||Wc.idle}"></span>${r(t||a.label)}</span>`}function Nt(e){if(e==null||e==="")return"\u2014";let t=Number(e);if(!Number.isFinite(t))return"\u2014";let a=Math.max(0,Math.min(100,t));return`${Number.isInteger(a)?a:a.toFixed(1)}%`}function Yc(e){return e==null?"\u7121\u6CD5\u53D6\u5F97":c(e)}function ad(e){return e&&e.color?String(e.color):"var(--accent)"}function po(e){let t=e.unit==="bytes"?"":e.unit||"\u7B46",a=e.current,s=e.total;return["skipped","pending","idle"].includes(e.status)?"\u2014":a==null?e.status==="running"?"\u9032\u884C\u4E2D":"\u2014":e.unit==="bytes"?s?`${Ie(a)} / ${Ie(s)}`:Ie(a):s?`${c(a)} / ${c(s)} ${t}`:`${c(a)} ${t}`}function $s(e,t,a="",s=""){return`<div class="processing-summary-card">
    <span class="processing-summary-label">${r(e)}</span>
    <span class="processing-summary-value">${t}</span>
    ${a?`<span class="processing-summary-hint">${a}</span>`:""}
    ${s}
  </div>`}function $g(e){let t=e.database||{},a=e.index||{},s=e.local_archives||{},n=e.raw_backups||{},i=n.totals||{},o=e.state||{},l=e.capabilities||{},d=e.mode==="running"?"\u57F7\u884C\u4E2D":"\u5F85\u547D",u=t.status==="operational",v=a.status==="operational",h=s.available!==!1,b=n.available!==!1,p=v?`${c(a.indexed)} / ${c(a.total)}`:oa(a.status||"unavailable"),m=v?`${Nt(a.percent)} \xB7 \u5C1A\u9918 ${c(a.remaining)} \u7B46`:r(a.error||"\u7121\u6CD5\u67E5\u8A62 Qdrant \u7D22\u5F15\u8986\u84CB\u7387\u3002"),y=h?`${c(s.unprocessed)} / ${c(s.total)}`:oa("unavailable"),_=h?`\u672A\u8655\u7406 / \u5168\u90E8 \xB7 ${Ie(s.unprocessed_bytes)} \u5F85\u8655\u7406`:r(s.error||"\u627E\u4E0D\u5230\u5224\u6C7A\u8CC7\u6599\u76EE\u9304\u3002");return`<div class="processing-summary">
    ${Ea(Ng(e))}
    ${$s("\u8655\u7406\u72C0\u614B",oa(e.status||"unknown"),`${r(d)} \xB7 \u66F4\u65B0\u65BC <span data-processing-updated-at>\u2014</span>`)}
    ${$s("\u672A\u8655\u7406\u58D3\u7E2E\u6A94",r(y),_)}
    ${$s("\u539F\u59CB\u8CC7\u6599\u5099\u4EFD",b?`${c(n.count)} \u6A94`:oa("unavailable"),b?`\u5171 ${c(i.row_count)} \u7B46 \xB7 ${Ie(i.compressed_bytes)}`:r(n.error||"\u7121\u6CD5\u6383\u63CF\u539F\u59CB\u8CC7\u6599\u5099\u4EFD\u3002"))}
    ${$s("PostgreSQL \u5224\u6C7A",u?c(t.judgment_count):oa("unavailable"),u?`\u6CD5\u898F ${Yc(t.law_count)} \xB7 \u547D\u4EE4 ${Yc(t.order_count)}`:r(t.error||"\u7121\u6CD5\u67E5\u8A62 PostgreSQL\u3002"))}
    ${$s("Qdrant \u7D22\u5F15",p,m)}
    ${$s("\u72C0\u614B\u6A94",oa(o.status||"missing"),o.updated_at?`\u66F4\u65B0\u65BC ${r(we(o.updated_at))}`:r(o.detail||"\u5C1A\u7121\u8655\u7406\u72C0\u614B\u7D00\u9304\u3002"))}
    ${$s("\u5F85\u8655\u7406\u5DE5\u4F5C",l.can_start_update===!1?"\u66AB\u505C\u555F\u52D5":"\u53EF\u958B\u59CB\u66F4\u65B0",l.start_blocked_reason?r(l.start_blocked_reason):`\u672A\u8655\u7406 ${c(l.unprocessed_archives)} \u500B \xB7 \u7D22\u5F15\u5F85\u88DC ${c(l.index_backlog)} \u7B46${l.external_processes?` \xB7 \u5916\u90E8\u7A0B\u5E8F ${c(l.external_processes)} \u500B`:""}`)}
  </div>`}function yg(e){let t=e.timeline||{},a=Array.isArray(t.stages)?t.stages:[],s=`<div class="report-section-head">
    <div>
      <div class="report-kicker">ELAPSED COMPOSITION</div>
      <h2 class="report-section-title">\u6574\u9AD4\u8655\u7406\u6642\u9593</h2>
      <p class="processing-section-sub">\u9577\u5EA6\u4F9D\u5F8C\u7AEF\u8A18\u9304\u7684\u5BE6\u969B\u968E\u6BB5\u8017\u6642\u6BD4\u4F8B\u6392\u5217\uFF1B\u672A\u57F7\u884C\u6216\u7121\u6CD5\u53D6\u5F97\u7684\u968E\u6BB5\u4E0D\u6703\u88AB\u8A08\u5165\u3002</p>
    </div>
  </div>`;if(!t.available||!a.length)return`<section class="report-card processing-card">
      <div class="report-head">${s}</div>
      <div class="report-section">
        <div class="processing-empty">${r(t.label||"\u5C1A\u7121\u53EF\u8A08\u7B97\u7684\u968E\u6BB5\u8017\u6642\uFF1B\u57F7\u884C\u8CC7\u6599\u66F4\u65B0\u6216\u7D22\u5F15\u5F8C\u6703\u986F\u793A\u3002")}</div>
      </div>
    </section>`;let n=a.map(o=>`<span class="processing-stack-segment" style="width:${Math.max(0,Number(o.percent)||0)}%;background:${r(o.color||"var(--accent)")}" title="${r(`${o.label} ${Se(o.duration_ms)} (${Nt(o.percent)})`)}"></span>`).join(""),i=a.map(o=>`<div class="processing-legend-item">
        <span class="processing-legend-swatch" style="background:${r(o.color||"var(--accent)")}"></span>
        <span class="processing-legend-label">${r(o.label)}</span>
        <span class="mono">${Se(o.duration_ms)}</span>
        <span class="processing-legend-percent mono">${Nt(o.percent)}</span>
        ${oa(o.status)}
      </div>`).join("");return`<section class="report-card processing-card">
    <div class="report-head">${s}</div>
    <div class="report-section">
      <div class="processing-timeline-label">
        <span>${r(t.label||"\u968E\u6BB5\u8017\u6642")}</span>
        <span class="mono">\u7E3D\u8A08 ${Se(t.total_ms)}</span>
      </div>
      <div class="processing-stack" role="img" aria-label="\u968E\u6BB5\u8017\u6642\u6BD4\u4F8B">${n}</div>
      <div class="processing-legend">${i}</div>
    </div>
  </section>`}function wg(e){let t=Array.isArray(e.recent_runs)?e.recent_runs:[],a=new Map((e.branches||[]).map(i=>[i.key,i.label])),s=`<div class="report-section-head">
    <div>
      <div class="report-kicker">RECENT RUNS</div>
      <h2 class="report-section-title">\u6700\u8FD1\u8655\u7406\u7D00\u9304</h2>
      <p class="processing-section-sub">\u5305\u542B\u8CC7\u6599\u66F4\u65B0\u3001\u5224\u6C7A\u4E0B\u8F09\u3001\u5224\u6C7A\u532F\u5165\u3001Parquet\u3001Qdrant \u8207\u6CD5\u898F\uFF0F\u547D\u4EE4\u4E0B\u8F09\u3002</p>
    </div>
  </div>`;if(!t.length)return`<section class="report-card processing-card">
      <div class="report-head">${s}</div>
      <div class="report-section"><div class="processing-empty">\u5C1A\u7121\u8655\u7406\u7D00\u9304\u3002</div></div>
    </section>`;let n=t.map(i=>{let o=a.get(i.branch)||gg[i.branch]||i.branch||"\u2014";return`<div class="processing-run">
        <div class="processing-run-head">
          <span class="badge badge-neutral">${r(o)}</span>
          <strong>${r(i.title||"\u8655\u7406")}</strong>
          ${oa(i.status)}
          <span class="grow"></span>
          <span class="mono faint">${r(we(i.finished_at||i.started_at))}</span>
          <span class="mono">${i.duration_ms?Se(i.duration_ms):"\u2014"}</span>
        </div>
        ${i.message?`<div class="processing-run-message">${r(i.message)}</div>`:""}
      </div>`}).join("");return`<section class="report-card processing-card">
    <div class="report-head">${s}</div>
    <div class="report-section"><div class="processing-run-list">${n}</div></div>
  </section>`}function _g(e){let t=Array.isArray(e.notices)?e.notices:[];return t.length?`<div class="processing-notices">${t.map(a=>Be({tone:a.tone||"info",title:a.title,text:r(a.message||"")})).join("")}</div>`:""}function sd(e,t){if(e==="law"||e==="order")return t==="qdrant"?"legal_index_versions":`${e}_download`;if(e==="judgment"){if(t==="download")return"judgment_download";if(t==="parquet"||t==="postgres")return"judgment_import";if(t==="qdrant")return"index_versions"}return""}function mo({month:e,year:t,monthNo:a,stageOrder:s,stageLabels:n,stageStatuses:i,overall:o,active:l,processing:d=!1,workflowForStage:u,stageProgress:v=null,variant:h="legacy"}){let b=i||{},p=h==="index"||h==="import",m=String(e?.month||`${t}${String(a).padStart(2,"0")}`),y=e?.month_label||`${t}-${String(a).padStart(2,"0")}`,_=N=>p&&N==="processing"?"\u57F7\u884C\u4E2D":Qc[N]||Qc.empty,x=N=>{let k=b[N]||"empty";if(!(k==="processing"||N==="qdrant"&&k==="incomplete"))return null;let H;if(typeof v=="function")H=v(N,m,k);else if(h==="import"&&v&&typeof v=="object")H=v[N];else return null;let R=Number(H);return Number.isFinite(R)?Math.max(0,Math.min(100,R)):null},L=s.map(N=>{let k=b[N]||"empty",T=x(N),H=N==="qdrant"&&k==="incomplete"&&T!==null&&T>0,R=H?"\u5DF2\u8655\u7406":_(k),D=!H&&T!==null&&T>0?` ${T.toFixed(1)}%`:"";return`${n[N]||N}\uFF1A${R}${D}`}).join(" \xB7 "),w=(e?.versions||[]).map(N=>N.version_code).filter(Boolean),C=[...new Set([...e?.files||[],...e?.local_files||[],...e?.imported_files||[]])].filter(Boolean),F=w.length?` \xB7 \u7248\u672C ${w.join("\u3001")}`:C.length?` \xB7 ${C.join("\u3001")}`:"",E=e?.detail?` \xB7 ${e.detail}`:"",Z=e?`${y} \xB7 ${L}${F}${E}`:`${y} \xB7 \u7121\u8CC7\u6599`,se=p?o==="empty"?"is-empty":"is-neutral":Jc[o]||"is-empty",W=s.map(N=>{let k=b[N]||"empty",T=k==="incomplete"||k==="pending"?u(N):"",H=T?"button":"span",R=T?` type="button" data-timeline-workflow="${r(T)}"`:"",D=x(N),ae=N==="qdrant"&&k==="incomplete"&&D!==null&&D>0,ne=k==="processing"&&D!==null?` ${D.toFixed(1)}%`:"",P=ae?"\u5DF2\u8655\u7406":_(k),me=k==="complete"?"is-complete":k==="processing"?"is-running":ae?"is-partial":k==="incomplete"?"is-incomplete":k==="pending"?"is-pending":"is-empty",le=p?["index-month-block","processing-month-stage",`is-${N}`,me,T?"is-actionable":""]:["processing-month-stage",`is-${N}`,Jc[k]||"is-empty",me,T?"is-actionable":""],Pe=(k==="processing"||ae)&&D!==null?` style="--stage-progress:${D.toFixed(1)}%"`:"";return`<${H} class="${le.filter(Boolean).join(" ")}"${R}${Pe} title="${r(`${n[N]||N}\uFF1A${P}${ne}${T?"\uFF08\u9EDE\u9078\u524D\u5F80\u8655\u7406\uFF09":""}`)}" aria-label="${r(`${y} ${n[N]||N} ${P}${ne}${T?"\uFF0C\u9EDE\u9078\u524D\u5F80\u8655\u7406":""}`)}"></${H}>`}).join("");return p?`<td class="judgment-month index-month index-month-are processing-month ${se}${l?" is-current":""}${d&&!l?" is-processing-current":""}" data-month="${r(m)}" title="${r(Z)}" aria-label="${r(Z)}"${l?' aria-current="true"':""}>
    <span class="index-month-number">${a}</span>
    <span class="index-month-blocks">${W}</span>
  </td>`:`<td class="judgment-month import-month processing-month${l?" is-current":""} is-${r(o)}" data-month="${r(m)}" title="${r(Z)}" aria-label="${r(Z)}"${l?' aria-current="true"':""}>
    <span class="processing-month-number">${a}</span>
    <span class="processing-month-stages">${W}</span>
  </td>`}function kg(e,t,a,s,n){return mo({month:t,year:a,monthNo:s,stageOrder:lo,stageLabels:pg,stageStatuses:t?.stages||{},overall:t?.overall||"empty",active:!!(t?.active||t?.overall==="processing"),workflowForStage:i=>sd(e.key,i),stageProgress:n,variant:"index"})}function Sg(e,t,a){let s=Number(e?.total_months)||t.length||0,n=Number(a?.complete)||0,i=Number(a?.incomplete)||0,o=Number(a?.superseded)||0,l=s>0?(n+o)/s*100:null,d=["download","prepared","indexed"],u=0,v=0;for(let b of t){let p=b?.stages||{};for(let m of d){let y=p[m];!y||y==="empty"||y==="not_applicable"||(u+=1,y==="complete"&&(v+=1))}}return`<div class="index-runtime-metrics">${[["\u5B8C\u6210\u6708\u4EFD",c(n),"\u5DF2\u5B8C\u6210 D\uFF0FP\uFF0FI \u7684\u6708\u4EFD\u6578\u3002"],["\u672A\u5B8C\u6210\u6708\u4EFD",c(i+(Number(a?.processing)||0)),"\u4ECD\u6709\u968E\u6BB5\u672A\u5B8C\u6210\u6216\u6B63\u5728\u8655\u7406\u7684\u6708\u4EFD\u6578\u3002"],["\u5DF2\u53D6\u4EE3\u6708\u4EFD",c(o),"\u820A\u7248\u672C\u5DF2\u88AB\u76EE\u524D\u7248\u672C\u53D6\u4EE3\u7684\u6708\u4EFD\u6578\u3002"],["\u7E3D\u6708\u4EFD",c(s),"\u6642\u9593\u8868\u6DB5\u84CB\u7684\u6708\u4EFD\u7E3D\u6578\u3002"],["\u5B8C\u6210\u7387",Nt(l),"\u5B8C\u6210\u6216\u5DF2\u53D6\u4EE3\u6708\u4EFD \xF7 \u7E3D\u6708\u4EFD\u3002"],["\u5B8C\u6210\u968E\u6BB5",`${c(v)} / ${c(u)}`,"\u6709\u8CC7\u6599\u4E14\u9700\u8655\u7406\u7684\u968E\u6BB5\u65B9\u683C\u4E2D\uFF0C\u5DF2\u5B8C\u6210\u7684\u65B9\u683C\u6578 / \u7E3D\u65B9\u683C\u6578\u3002"]].map(([b,p,m])=>`<span class="index-runtime-metric" title="${r(m)}"><span>${r(b)}</span><strong>${r(p)}</strong></span>`).join("")}</div>`}function xg(e,t,a,s){let n=Number(e?.total_months)||t.length||0,i=Number(a?.complete)||0,o=Number(a?.incomplete)||0,l=Number(a?.processing)||0,d=Number(s?.gray)||0,u=n>0?i/n*100:null,v=0,h=0;for(let p of t){let m=p?.import_stages||{};for(let y of["extract","raw_parquet","filter","postgres"]){let _=m[y];!_||_==="empty"||(v+=1,_==="complete"&&(h+=1))}}return`<div class="index-runtime-metrics">${[["\u5B8C\u6210\u6708\u4EFD",c(i),"\u56DB\u500B\u532F\u5165\u968E\u6BB5\u90FD\u5B8C\u6210\u7684\u6708\u4EFD\u6578\u3002"],["\u672A\u5B8C\u6210\u6708\u4EFD",c(o+l),"\u4ECD\u6709\u968E\u6BB5\u672A\u5B8C\u6210\u6216\u6B63\u5728\u8655\u7406\u7684\u6708\u4EFD\u6578\uFF08\u542B\u8655\u7406\u4E2D\uFF09\u3002"],["\u6709\u66F4\u65B0\u6708\u4EFD",c(d),"\u5075\u6E2C\u5230\u6709\u65B0\u8CC7\u6599\u53EF\u66F4\u65B0\u7684\u6708\u4EFD\u6578\u3002"],["\u7E3D\u6708\u4EFD",c(n),"\u6642\u9593\u8868\u6DB5\u84CB\u7684\u6708\u4EFD\u7E3D\u6578\u3002"],["\u5B8C\u6210\u7387",Nt(u),"\u5B8C\u6210\u6708\u4EFD \xF7 \u7E3D\u6708\u4EFD\u3002"],["\u5B8C\u6210\u968E\u6BB5",`${c(h)} / ${c(v)}`,"\u6709\u8CC7\u6599\u4E14\u9700\u8655\u7406\u7684\u968E\u6BB5\u65B9\u683C\u4E2D\uFF0C\u5DF2\u5B8C\u6210\u7684\u65B9\u683C\u6578 / \u7E3D\u65B9\u683C\u6578\u3002"]].map(([p,m,y])=>`<span class="index-runtime-metric" title="${r(y)}"><span>${r(p)}</span><strong>${r(m)}</strong></span>`).join("")}</div>`}function Ag(e,{titleSuffix:t="\u7D22\u5F15\u7248\u672C\u6642\u9593\u8868"}={}){let a=`${r(e?.label||"\u6CD5\u898F\uFF0F\u547D\u4EE4")} ${r(t)}`,s=Array.isArray(e?.months)?e.months:[];if(!s.length)return`<section class="report-card processing-card import-files-card law-index-timeline-card">
      <div class="side-card-head">
        <span class="side-card-title">${f(e?.key==="order"?"file":"layers",14)}${a}</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u5C1A\u7121\u4E0B\u8F09\u7248\u672C\u6216\u7D22\u5F15\u7D00\u9304\u3002</div>
    </section>`;let n=new Map(s.map(b=>[String(b.month),b])),i=[...new Set(s.map(b=>b.year))].sort((b,p)=>String(p).localeCompare(String(b))),o=["download","prepared","indexed"],l=e.stage_labels||{download:"D \u4E0B\u8F09\u7248\u672C",prepared:"P \u8CC7\u6599\u5C31\u7DD2",indexed:"I \u7D22\u5F15\u8986\u84CB"},d=e.summary||{},u=e.current||{},v=i.map(b=>{let p=Array.from({length:12},(m,y)=>{let _=y+1,x=`${b}${String(_).padStart(2,"0")}`,L=n.get(x);return mo({month:L,year:b,monthNo:_,stageOrder:o,stageLabels:l,stageStatuses:L?.stages||{},overall:L?.overall||"empty",active:!!L?.active,workflowForStage:w=>w==="indexed"?"legal_index_versions":`${e.key}_download`,variant:"index"})}).join("");return`<tr><th scope="row">${r(b)}</th>${p}</tr>`}).join(""),h=u.month?`<div class="index-current-row">
        <span class="badge badge-info">${f("activity",11)}${r(u.label||"\u76EE\u524D\u7248\u672C")}</span>
        <strong class="mono">${r(u.month_label||Lr(u.month))}</strong>
        <span class="mono">${r(u.file||"\u2014")}</span>
        <span class="index-current-copy">${r(u.detail||"")}</span>
      </div>`:"";return`<section class="report-card processing-card import-files-card law-index-timeline-card" data-law-index-timeline="${r(e.key||"")}">
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${f(e.key==="order"?"file":"layers",14)}${a}</span>
      ${Sg(e,s,d)}
    </div>
    ${h}
    <div class="judgment-months index-months">
      <div class="index-month-are-key processing-timeline-legend" aria-label="\u968E\u6BB5\u984F\u8272\u5716\u4F8B">
        <span class="processing-timeline-legend-label">\u968E\u6BB5</span>
        <span><i class="processing-timeline-swatch is-download"></i>D \u4E0B\u8F09\u7248\u672C</span>
        <span><i class="processing-timeline-swatch is-prepared"></i>P \u8CC7\u6599\u5C31\u7DD2</span>
        <span><i class="processing-timeline-swatch is-indexed"></i>I \u7D22\u5F15\u8986\u84CB</span>
      </div>
      <div class="index-month-are-key processing-timeline-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
        <span class="processing-timeline-legend-label">\u72C0\u614B</span>
        <span><i class="processing-timeline-swatch is-solid-state"></i>\u5B8C\u6210</span>
        <span><i class="processing-timeline-swatch is-hollow-state"></i>\u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
        <span><i class="processing-timeline-swatch is-progress-state"></i>\u57F7\u884C\u4E2D\uFF08\u9032\u5EA6\u689D\uFF09</span>
        <span><i class="processing-timeline-swatch is-empty"></i>\u7121\u8CC7\u6599\uFF0F\u5DF2\u53D6\u4EE3</span>
      </div>
      <div class="judgment-months-scroll">
        <table class="judgment-months-table index-months-table processing-months-table">
          <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(b,p)=>`<th scope="col">${p+1}</th>`).join("")}</tr></thead>
          <tbody>${v}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">D\uFF1A\u4E0B\u8F09\u7248\u672C\uFF1BP\uFF1Araw Parquet + PostgreSQL \u5C31\u7DD2\uFF1BI\uFF1Aactive \u7D22\u5F15\u8986\u84CB\uFF08\u7531\u6CD5\u898F\uFF0F\u547D\u4EE4\u7D22\u5F15\u6D41\u7A0B\u7DAD\u8B77\uFF09\u3002\u5BE6\u5FC3\u65B9\u584A\u8868\u793A\u5B8C\u6210\uFF0C\u672A\u5B8C\u6210\u968E\u6BB5\u4EE5 25% \u6DFA\u8272\u8868\u793A\uFF0C\u57F7\u884C\u4E2D\u7684\u65B9\u584A\u4EE5\u5B8C\u6210\u8272\u9032\u5EA6\u689D\u586B\u5145\uFF0C\u6DE1\u8272\u7A7A\u5FC3\u65B9\u584A\u8868\u793A\u7121\u8CC7\u6599\u6216\u5DF2\u53D6\u4EE3\u3002\u820A\u7248\u672C\u986F\u793A\u300C\u5DF2\u53D6\u4EE3\u300D\uFF0C\u4E0D\u9700\u91CD\u5EFA\u7D22\u5F15\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u7248\u672C\u7DE8\u865F\u3001\u4E0B\u8F09\u6642\u9593\u8207\u7B46\u6578\u3002</p>
    </div>
  </section>`}function qg(e,t={}){let a=Array.isArray(e)?e:[];return a.length?`<div class="law-index-timelines">${a.map(s=>Ag(s,t)).join("")}</div>`:""}function nd({activeMonth:e,activeArchive:t,activePhase:a="",processingMonth:s="",processingArchive:n="",stageLabels:i={}}){if(!e||!t)return"";let o=`${String(e).slice(0,4)}-${String(e).slice(4,6)}`,l=i[a]||(a?"\u6E96\u5099\u4E2D":""),d=`${String(s||"").slice(0,4)}-${String(s||"").slice(4,6)}`,u=!!s&&(s!==e||n!==t);return`<span class="badge badge-info">${f("activity",11)}\u76EE\u524D\u532F\u5165</span>
    <strong class="mono">${r(o)}</strong>
    <span class="mono">${r(t)}</span>
    ${l?`<span class="badge badge-neutral">${r(l)}</span>`:""}
    ${u?`<span class="processing-current-processing">
            <span class="faint">\u8655\u7406\u4E2D</span>
            <strong class="mono">${r(d)}</strong>
            <span class="mono">${r(n||"\u2014")}</span>
          </span>`:""}`}function Lg(e,t,a,s){let n=[];for(let i=1;i<=12;i+=1){let o=`${t}${String(i).padStart(2,"0")}`;n.push(kg(e,a.get(o),t,i,s))}return`<tr><th scope="row">${t}</th>${n.join("")}</tr>`}function Mg(e){let t=e?.models||{};return[["Embedding",t.embedding],["Rerank",t.rerank]].filter(([,a])=>a&&(a.label||a.model)).map(([a,s])=>{let n=s.label||[s.host,s.model].filter(Boolean).join(" ")||"\u2014",i=[`${a} \u4E3B\u6A5F\u8207\u6A21\u578B\uFF1A${n}`,s.url?`\u7AEF\u9EDE\uFF1A${s.url}`:"",a==="Rerank"&&s.enabled===!1?"RAG_RERANK_ENABLED=false":""].filter(Boolean).join(" \xB7 ");return`<span class="processing-timeline-model" title="${r(i)}">${a} <strong class="mono">${r(n)}</strong>${a==="Rerank"&&s.enabled===!1?' <span class="faint">\u672A\u555F\u7528</span>':""}</span>`}).join("")}function Tg(e,t,a){let s=Number(e?.total_months)||t.length||0,n=Number(a?.complete)||0,i=s>0?n/s*100:null,o=t.reduce((v,h)=>{let b=h?.stages||{};return v+lo.filter(p=>!!b[p]&&b[p]!=="empty"&&b[p]!=="not_applicable").length},0),l=t.reduce((v,h)=>{let b=h?.stages||{};return v+lo.filter(p=>b[p]==="complete").length},0),d=(Number(a?.incomplete)||0)+(Number(a?.processing)||0);return`<div class="index-runtime-metrics">${[["\u5B8C\u6210\u6708\u4EFD",c(n),"\u5DF2\u5B8C\u6210\u5168\u90E8\u56DB\u500B\u968E\u6BB5\u7684\u6708\u4EFD\u6578\u3002"],["\u672A\u5B8C\u6210\u6708\u4EFD",c(d),"\u4ECD\u6709\u81F3\u5C11\u4E00\u500B\u968E\u6BB5\u672A\u5B8C\u6210\u6216\u6B63\u5728\u8655\u7406\u7684\u6708\u4EFD\u6578\u3002"],["\u6709\u66F4\u65B0\u6708\u4EFD",c(a?.update||0),"\u5075\u6E2C\u5230\u6709\u65B0\u8CC7\u6599\u53EF\u66F4\u65B0\u7684\u6708\u4EFD\u6578\u3002"],["\u7E3D\u6708\u4EFD",c(s),"\u6642\u9593\u8868\u6DB5\u84CB\u7684\u6708\u4EFD\u7E3D\u6578\u3002"],["\u5B8C\u6210\u7387",Nt(i),"\u5B8C\u6210\u6708\u4EFD \xF7 \u7E3D\u6708\u4EFD\u3002"],["\u5B8C\u6210\u968E\u6BB5",`${c(l)} / ${c(o)}`,"\u6709\u8CC7\u6599\u4E14\u9700\u8655\u7406\u7684\u968E\u6BB5\u65B9\u683C\u4E2D\uFF0C\u5DF2\u5B8C\u6210\u7684\u65B9\u683C\u6578 / \u7E3D\u65B9\u683C\u6578\u3002"]].map(([v,h,b])=>`<span class="index-runtime-metric" title="${r(b)}"><span>${r(v)}</span><strong>${r(h)}</strong></span>`).join("")}</div>`}function jg(e,t){let a=new Map((Array.isArray(e?.workflows)?e.workflows:[]).map(v=>[String(v.id||""),v])),s=t.key==="judgment"?"index_versions":"legal_index_versions",i=a.get(s)?.index_runtime||{},o=v=>{if(v==null||v==="")return null;let h=Number(v);return Number.isFinite(h)?Math.max(0,Math.min(100,h)):null},l=new Map((Array.isArray(i.months)?i.months:[]).map(v=>[String(v?.month||""),o(v?.percent)])),d=new Map(Object.entries(i.active_coverage||{}).map(([v,h])=>[String(v),o(h?.percent)])),u=(v,h)=>{let b=a.get(String(v||""));if(!b)return null;let p=b.progress||{},m=Array.isArray(p.stages)?p.stages:[];for(let y of h){let _=m.find(L=>String(L.key)===y),x=o(_?.percent);if(x!==null)return x}return o(p.percent)};return(v,h,b)=>{let p=String(h||"");if(v==="qdrant"){let _=l.get(p),x=d.get(p);if(b==="processing"){if(_!==null&&_>0)return _;if(x!==null&&x>0)return x}else return b==="incomplete"?_!==null&&_>0?_:x!==null&&x>0?x:0:null}let m=sd(t.key,v);if(!m)return null;let y=(mg[t.key]||{})[v]||[v];return u(m,y)}}function Eg(e){let t=Array.isArray(e.file_timelines)?e.file_timelines:[];return t.length?`<div class="processing-timeline-overview">${t.map(a=>{let s=Array.isArray(a.months)?a.months:[],n=new Map(s.map(v=>[String(v.month||""),v])),i=[...new Set(s.map(v=>Number(v.year)))].filter(v=>Number.isFinite(v)).sort((v,h)=>h-v),o=a.summary||{},l=a.current||null,d=Mg(a),u=jg(e,a);return`<section class="report-card processing-card import-files-card processing-timeline-card" data-processing-timeline="${r(a.key||"")}">
        <div class="side-card-head index-runtime-head">
          <span class="side-card-title">${f(a.icon||"activity",14)}${r(a.title||`${a.label||""}\u8655\u7406\u6642\u9593\u8868`)}</span>
          ${Tg(a,s,o)}
        </div>
        ${d?`<div class="index-runtime-summary">${d}</div>`:""}
        ${l?`<div class="index-current-row">
                <span class="badge badge-info">${f("activity",11)}${r(l.label||"\u76EE\u524D")}</span>
                <strong class="mono">${r(l.month_label||"\u2014")}</strong>
                <span class="mono">${r(l.file||"\u2014")}</span>
                ${l.detail?`<span class="index-current-copy">${r(l.detail)}</span>`:""}
              </div>`:""}
        <div class="judgment-months index-months">
          <div class="index-month-are-key processing-timeline-legend" aria-label="\u968E\u6BB5\u984F\u8272\u5716\u4F8B">
            <span class="processing-timeline-legend-label">\u968E\u6BB5</span>
            <span><i class="processing-timeline-swatch is-download"></i>\u4E0B\u8F09</span>
            <span><i class="processing-timeline-swatch is-parquet"></i>Parquet</span>
            <span><i class="processing-timeline-swatch is-postgres"></i>PostgreSQL</span>
            <span><i class="processing-timeline-swatch is-qdrant"></i>Qdrant</span>
          </div>
          <div class="index-month-are-key processing-timeline-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
            <span class="processing-timeline-legend-label">\u72C0\u614B</span>
            <span><i class="processing-timeline-swatch is-solid-state"></i>\u5B8C\u6210</span>
            <span><i class="processing-timeline-swatch is-hollow-state"></i>\u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
            <span><i class="processing-timeline-swatch is-partial-state"></i>\u5DF2\u8655\u7406\uFF08\u9032\u5EA6\u689D\uFF09</span>
            <span><i class="processing-timeline-swatch is-progress-state"></i>\u57F7\u884C\u4E2D\uFF08\u9032\u5EA6\u689D\uFF09</span>
            <span><i class="processing-timeline-swatch is-empty"></i>\u7121\u8CC7\u6599</span>
          </div>
          ${s.length?`<div class="judgment-months-scroll">
                  <table class="judgment-months-table index-months-table processing-months-table">
                    <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(v,h)=>`<th scope="col">${h+1}</th>`).join("")}</tr></thead>
                    <tbody>${i.map(v=>Lg(a,v,n,u)).join("")}</tbody>
                  </table>
                </div>`:'<div class="processing-workflow-empty">\u76EE\u524D\u6C92\u6709\u8CC7\u6599\u3002</div>'}
          <p class="judgment-months-hint">${a.key==="judgment"?"\u5224\u6C7A\u4EE5\u88C1\u5224\u66F8\u6708\u4EFD\u986F\u793A\u3002":"\u6CD5\u898F\uFF0F\u547D\u4EE4\u4EE5\u4F86\u6E90\u7248\u672C\u6708\u4EFD\u986F\u793A\u3002"}\u6BCF\u683C\u7531\u5DE6\u81F3\u53F3\u70BA\u4E0B\u8F09\u3001Parquet\u3001PostgreSQL\u3001Qdrant \u56DB\u500B\u968E\u6BB5\uFF1B\u5BE6\u5FC3\u65B9\u584A\u8868\u793A\u5B8C\u6210\uFF0C\u672A\u5B8C\u6210\u968E\u6BB5\u4EE5 25% \u6DFA\u8272\u8868\u793A\uFF0CQdrant \u4E4B\u524D\u5DF2\u8655\u7406\u4F46\u5C1A\u672A\u5B8C\u6210\u6642\u4EE5\u5B8C\u6210\u8272\u9032\u5EA6\u689D\u586B\u5145\uFF0C\u6DE1\u8272\u7A7A\u5FC3\u65B9\u584A\u8868\u793A\u7121\u8CC7\u6599\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u6216\u8272\u584A\u53EF\u67E5\u770B\u5404\u968E\u6BB5\u72C0\u614B\u8207\u9032\u5EA6\u3002</p>
        </div>
      </section>`}).join("")}</div>`:'<div class="processing-workflow-empty">\u76EE\u524D\u6C92\u6709\u53EF\u986F\u793A\u7684\u8655\u7406\u6642\u9593\u8868\u3002</div>'}function Ng(e){return e.judgment_stats&&typeof e.judgment_stats=="object"?e.judgment_stats:{judgment_total:(e.raw_backups?.totals||{}).row_count,financial_total:(e.database||{}).judgment_count}}function Xc(e,t=new Set){return`${_g(e)}
    ${$g(e)}
    ${Eg(e)}
    ${yg(e)}
    ${wg(e)}`}function Cg(e,t){return`<div class="report-card processing-card">
    <div class="report-section">
      ${Be({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u8CC7\u6599\u8655\u7406\u72C0\u614B",text:r(e||"\u672A\u77E5\u932F\u8AA4")})}
      ${t?`<p class="processing-section-sub">\u4E0A\u6B21\u6210\u529F\u66F4\u65B0\uFF1A${r(we(t.generated_at))}\u3002\u756B\u9762\u4E0A\u6C92\u6709\u986F\u793A\u66FF\u4EE3\u6216\u63A8\u6E2C\u7684\u9032\u5EA6\u3002</p>`:""}
      <div class="processing-error-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-processing-action="refresh">
          ${f("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
  </div>`}function Rg(e,t){if(e.nodeType!==t.nodeType||e.nodeName!==t.nodeName){e.replaceWith(t.cloneNode(!0));return}if(e.nodeType===Node.TEXT_NODE){e.nodeValue!==t.nodeValue&&(e.nodeValue=t.nodeValue);return}if(e.nodeType===Node.ELEMENT_NODE){for(let a of[...e.attributes])t.hasAttribute(a.name)||e.removeAttribute(a.name);for(let a of[...t.attributes])e.getAttribute(a.name)!==a.value&&e.setAttribute(a.name,a.value);t.hasAttribute("data-preserve-children")||rd(e,t)}}function rd(e,t){let a=[...e.childNodes],s=[...t.childNodes],n=Math.min(a.length,s.length);for(let i=0;i<n;i+=1)Rg(a[i],s[i]);for(let i=n;i<a.length;i+=1)a[i].remove();for(let i=n;i<s.length;i+=1)e.appendChild(s[i].cloneNode(!0))}function bn(e,t){let a=document.createElement("template");a.innerHTML=t,rd(e,a.content)}var Pg={overview:"activity",law_download:"layers",order_download:"file",judgment_download:"download",judgment_import:"database",judgment_parquet:"cube",index_versions:"brain",normalize_courts:"filter",backfill_law_articles:"history"};function Ig(e){let a=(Array.isArray(e.workflows)?e.workflows:[]).map(n=>{let i=n.active_run||null,o=i||n.last_run||null;return{...n,activeRun:i,lastRun:o,status:i?i.status||"running":n.update_available&&!qr(n.id)?"update":o?.status||"idle"}}),s=a.find(n=>n.id==="judgment_parquet");return[{id:"overview",label:"\u8655\u7406\u7E3D\u89BD",description:"\u76EE\u524D\u6D41\u7A0B\u3001\u58D3\u7E2E\u6A94\u8207\u6700\u8FD1\u57F7\u884C\u7D00\u9304",status:e.status||"idle",activeRun:null,lastRun:null},...a.filter(n=>n.id!=="judgment_parquet"),...s?[s]:[]]}function Og(e){let t=Number(e.pending_count)||0,a=e.update_available&&!qr(e.id),s=Number(e.update_count)||(a?t:0);if(!(a&&s>0&&!e.activeRun))return oa(e.status);let i=[e.update_message||`${e.update_origin||"\u66F4\u65B0\u5075\u6E2C"}\u627E\u5230 ${c(s)} \u9805\u53EF\u66F4\u65B0\u5167\u5BB9`,e.update_origin?`\u4F86\u6E90\uFF1A${e.update_origin}`:"",e.update_mechanism?`\u6A5F\u5236\uFF1A${e.update_mechanism}`:""].filter(Boolean).join(" \xB7 ");return`<span class="badge badge-warn badge-mono processing-update-count" title="${r(i)}">${f(e.id==="judgment_import"?"download":"refresh",10)}${c(s)}</span>`}function kr(e){for(let t of Ig(e)){let a=document.querySelector(`[data-processing-badge="${t.id}"]`);a&&(a.innerHTML=Og(t));let s=document.querySelector(`[data-nav-group="processing"] [data-nav-tab="${t.id}"]`);s&&t.description&&(s.title=t.description)}}function Dg(e){if(!e)return'<div class="processing-workflow-empty">\u5C1A\u672A\u57F7\u884C\u3002\u6309\u4E0B\u53F3\u5074\u6309\u9215\u958B\u59CB\u3002</div>';let t=e.meta||{};return`<div class="processing-workflow-run">
    <div class="processing-workflow-run-head">
      ${oa(e.status)}
      <span class="mono">${r(e.id||"\u2014")}</span>
    </div>
    <div class="processing-workflow-run-grid">
      <span>\u958B\u59CB</span><strong>${r(we(e.started_at))}</strong>
      <span>\u8017\u6642</span><strong>${Se(e.duration_ms)}</strong>
      <span>\u8A0A\u606F</span><strong>${r(e.message||"\u2014")}</strong>
      ${t.log_path?`<span>\u65E5\u8A8C</span><strong class="mono">${r(t.log_path)}</strong>`:""}
    </div>
  </div>`}function hn(e){return`${e.year}-${String(e.month_no).padStart(2,"0")}`}function id(e){let t={green:"\u6700\u65B0\u7248",gray:"\u820A\u7248",red:"\u7F3A\u5931"},a=e.status||"red";return[hn(e),t[a]||a,e.latest_fileset_id?`fileset ${e.latest_fileset_id}`:"",e.filename||"",e.local_filename&&e.local_filename!==e.filename?`\u672C\u6A5F\uFF1A${e.local_filename}`:""].filter(Boolean).join(" \xB7 ")}function od(e){if(!e.download_url)return"";let t=hn(e);return`<a class="judgment-month-download" href="${r(Yt(qt(e.download_url)))}" target="_blank" rel="noreferrer" title="\u4E0B\u8F09 ${t} \u5224\u6C7A" aria-label="\u4E0B\u8F09 ${t} \u5224\u6C7A">${f("download",11)}</a>`}function Bg(e){let t=e.status||"red";return`<td class="judgment-month is-${r(t)}" data-judgment-month-key="${r(hn(e))}" title="${r(id(e))}"><span>${e.month_no}</span>${od(e)}</td>`}function Fg(e){return e?.off_hours_enabled===!0}function ld(e){return`\u7DA0\u8272\uFF1A\u6700\u65B0\u7248\u5DF2\u4E0B\u8F09\u5230 raw_rar\uFF1B\u7070\u8272\uFF1A\u672C\u6A5F\u4ECD\u662F\u820A\u7248\uFF0C\u57F7\u884C\u5224\u6C7A\u4E0B\u8F09\u6703\u66F4\u65B0\uFF1B\u7D05\u8272\uFF1A\u8A72\u6708\u4EFD\u7F3A\u5C11\u5224\u6C7A\u8CC7\u6599\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u958B\u555F\u4E0B\u8F09\u9023\u7D50\uFF08${Fg(e)?"\u975E API \u6642\u6BB5\u4E5F\u53EF\u4E0B\u8F09\uFF0C\u5EFA\u8B70\u4E00\u6B21\u53EA\u4E0B\u8F09\u4E00\u500B\u6A94\u6848":"\u4E0B\u8F09\u9023\u7D50\u50C5\u5728 00:00\u201306:00 API \u6642\u6BB5\u53EF\u7528"}\uFF09\u3002\u5F85\u88DC\u9F4A\u6708\u4EFD\u6703\u512A\u5148\u4E0B\u8F09\uFF0C\u5168\u90E8\u88DC\u9F4A\u5F8C\u624D\u7531\u6700\u65B0\u6708\u4EFD\u5F80\u56DE\u9A57\u8B49\u65E2\u6709\u6A94\u6848\uFF1B\u4E2D\u65B7\u7684\u4E0B\u8F09\u6703\u4FDD\u7559 .part\uFF0C\u4F3A\u670D\u5668\u652F\u63F4 Range \u6642\u7E8C\u50B3\uFF0C\u5426\u5247\u5F9E\u96F6\u91CD\u65B0\u4E0B\u8F09\u3002\u9996\u6B21\u5B8C\u6574\u540C\u6B65\u53EF\u80FD\u9700\u4E0B\u8F09\u6578\u767E\u500B\u6708\u4EFD\uFF0C\u9810\u8A2D\u975E\u6642\u6BB5\u4E5F\u53EF\u7E8C\u50B3\uFF1B\u56B4\u683C\u6A21\u5F0F\u6703\u5728 00:00\u201306:00 \u4EE5\u5916\u505C\u6B62\u3002`}var Hg={completed:"\u5B8C\u6210",window_closed:"API \u6642\u6BB5\u7D50\u675F",deadline:"\u63A5\u8FD1 06:00\uFF0C\u4FDD\u7559\u5F85\u4E0B\u8F09\u6708\u4EFD",verification_window_closed:"API \u6642\u6BB5\u7D50\u675F\uFF0C\u9A57\u8B49\u9032\u5EA6\u5DF2\u4FDD\u7559",verification_deadline:"\u63A5\u8FD1 06:00\uFF0C\u9A57\u8B49\u9032\u5EA6\u5DF2\u4FDD\u7559",errors:"\u90E8\u5206\u6708\u4EFD\u4E0B\u8F09\u5931\u6557\uFF0C\u4E0B\u6B21\u91CD\u8A66",pending:"\u4ECD\u6709\u5F85\u4E0B\u8F09\u6708\u4EFD",check_only:"\u50C5\u6AA2\u67E5\uFF0C\u672A\u4E0B\u8F09",incremental:"\u589E\u91CF\u6AA2\u67E5\u5B8C\u6210",status_only:"\u50C5\u66F4\u65B0\u6708\u4EFD\u72C0\u614B",running:"\u57F7\u884C\u4E2D"};function go(e){let t=e?.backfill||{},a=t.verification||{},s=t.last_run||{},n=Number(t.pending_count)||0,i=Number(t.failure_count)||0,o=String(t.resume_from_month||""),l="\u9A57\u8B49\uFF1A\u672A\u958B\u59CB";a.status==="completed"?l="\u9A57\u8B49\u5B8C\u6210":a.next_month?l=`\u9A57\u8B49\u7E8C\u50B3 ${a.next_month}`:a.status==="in_progress"&&(l="\u9A57\u8B49\u9032\u884C\u4E2D");let d=String(s.stop_reason||""),u=d?`\u4E0A\u6B21\u505C\u6B62\uFF1A${Hg[d]||d}`:"";return{pending:n,failures:i,resume:o,verificationText:l,lastText:u}}function zg(e){let t=go(e),a=t.pending>0?`\u5F85\u88DC\u9F4A ${c(t.pending)} \u500B\u6708${t.failures>0?`\uFF08${c(t.failures)} \u500B\u5931\u6557\uFF09`:""}`:"\u5F85\u88DC\u9F4A 0 \u500B\u6708";return`<div class="judgment-backfill" data-judgment-backfill>
    <span class="badge ${t.pending>0?"badge-danger":"badge-ok"}" data-judgment-backfill-pending>${a}</span>
    <span class="badge badge-neutral" data-judgment-backfill-resume ${t.resume&&t.pending>0?"":"hidden"}>\u5F9E ${r(t.resume)} \u7E8C\u50B3</span>
    <span class="badge badge-info" data-judgment-backfill-verification>${r(t.verificationText)}</span>
    <span class="muted" data-judgment-backfill-last ${t.lastText?"":"hidden"}>${r(t.lastText)}</span>
  </div>`}function Ug(e,t){let a=go(t),s=e.querySelector("[data-judgment-backfill-pending]");s&&(s.textContent=a.pending>0?`\u5F85\u88DC\u9F4A ${c(a.pending)} \u500B\u6708${a.failures>0?`\uFF08${c(a.failures)} \u500B\u5931\u6557\uFF09`:""}`:"\u5F85\u88DC\u9F4A 0 \u500B\u6708",s.classList.toggle("badge-danger",a.pending>0),s.classList.toggle("badge-ok",a.pending===0));let n=e.querySelector("[data-judgment-backfill-resume]");if(n){let l=!!a.resume&&a.pending>0;n.hidden=!l,n.textContent=l?`\u5F9E ${a.resume} \u7E8C\u50B3`:""}let i=e.querySelector("[data-judgment-backfill-verification]");i&&(i.textContent=a.verificationText);let o=e.querySelector("[data-judgment-backfill-last]");o&&(o.hidden=!a.lastText,o.textContent=a.lastText)}function fo(){return'<div class="judgment-months-loading"><span class="spinner"></span><span>\u8B80\u53D6\u6708\u4EFD\u4E0B\u8F09\u72C0\u614B\u2026</span></div>'}function Gg(e){if(e?.loading&&!e?.months?.length)return fo();if(e?.error&&!e?.months?.length)return Be({tone:"danger",title:"\u6708\u4EFD\u72C0\u614B\u8B80\u53D6\u5931\u6557",text:r(e.error)});let t=Array.isArray(e?.months)?e.months:[];if(!t.length)return'<div class="processing-empty">\u5C1A\u672A\u6709\u6708\u4EFD\u72C0\u614B\uFF1B\u8ACB\u5148\u57F7\u884C\u5224\u6C7A\u4E0B\u8F09\u3002</div>';let a=new Map(t.map(o=>[hn(o),o])),n=[...new Set(t.map(o=>o.year))].sort((o,l)=>l-o).map(o=>{let l=Array.from({length:12},(d,u)=>{let v=a.get(`${o}-${String(u+1).padStart(2,"0")}`);return v?Bg(v):`<td class="judgment-month is-empty"><span>${u+1}</span></td>`}).join("");return`<tr><th scope="row">${o}</th>${l}</tr>`}).join(""),i=e.summary||{};return`<div class="judgment-months">
    <div class="judgment-months-meta">
      <span class="badge badge-ok" data-judgment-summary="green">\u6700\u65B0\u7248 ${c(i.green||0)}</span>
      <span class="badge badge-neutral" data-judgment-summary="gray">\u820A\u7248 ${c(i.gray||0)}</span>
      <span class="badge badge-danger" data-judgment-summary="red">\u7F3A\u5931 ${c(i.red||0)}</span>
      <span class="muted" data-judgment-total>\u5171 ${c(e.total_months||t.length)} \u500B\u6708</span>
    </div>
    ${zg(e)}
    <div class="judgment-months-scroll">
      <table class="judgment-months-table">
        <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(o,l)=>`<th scope="col">${l+1}</th>`).join("")}</tr></thead>
        <tbody>${n}</tbody>
      </table>
    </div>
    <p class="judgment-months-hint" data-judgment-hint>${r(ld(e))}</p>
  </div>`}function Qg(e,t){let a=Array.isArray(t?.months)?t.months:[],s=t.summary||{},n={green:"\u6700\u65B0\u7248",gray:"\u820A\u7248",red:"\u7F3A\u5931"};e.querySelectorAll("[data-judgment-summary]").forEach(l=>{let d=l.dataset.judgmentSummary||"";l.textContent=`${n[d]||d} ${c(s[d]||0)}`});let i=e.querySelector("[data-judgment-total]");i&&(i.textContent=`\u5171 ${c(t.total_months||a.length)} \u500B\u6708`),Ug(e,t);let o=e.querySelector("[data-judgment-hint]");if(o){let l=ld(t);o.textContent!==l&&(o.textContent=l)}for(let l of a){let d=hn(l),u=e.querySelector(`[data-judgment-month-key="${d}"]`);if(!u)continue;let v=l.status||"red";u.classList.contains(`is-${v}`)||(u.classList.remove("is-green","is-gray","is-red","is-empty"),u.classList.add(`is-${v}`));let h=id(l);u.title!==h&&(u.title=h);let b=u.querySelector(".judgment-month-download");if(l.download_url){let p=qt(l.download_url);b?b.getAttribute("href")!==p&&(b.href=p):u.insertAdjacentHTML("beforeend",od(l))}else b&&b.remove()}}function Jg(e){let t=Array.isArray(e)?e:[];return t.length?`<div class="processing-workflow-history">
    ${t.map(a=>`<div class="processing-workflow-history-row">
          <span class="processing-workflow-history-status">${oa(a.status||"idle")}</span>
          <span class="mono">${r(we(a.started_at))}</span>
          <span class="mono">${r(Se(a.duration_ms||0))}</span>
          <span class="processing-workflow-history-message">${r(a.message||"\u2014")}</span>
        </div>`).join("")}
  </div>`:'<div class="processing-workflow-empty">\u5C1A\u7121\u57F7\u884C\u7D00\u9304\u3002</div>'}function Vg(e){let t=Array.isArray(e.update_history)?e.update_history:[];if(!t.length)return'<div class="processing-workflow-empty">\u5C1A\u7121\u7248\u672C\u6AA2\u67E5\u7D00\u9304\u3002</div>';let a={up_to_date:["\u5DF2\u662F\u6700\u65B0","badge-ok"],update_available:["\u6709\u66F4\u65B0","badge-warn"],error:["\u6AA2\u67E5\u5931\u6557","badge-danger"]};return`<div class="processing-workflow-history">
    ${t.map(s=>{let[n,i]=a[s.status]||[s.status||"\u672A\u77E5","badge-neutral"],o=s.remote_content_length!=null?Ie(s.remote_content_length):"\u2014",l=s.local_version_id?`v${s.local_version_id}`:"\u2014";return`<div class="processing-workflow-history-row">
          <span class="badge ${i}">${r(n)}</span>
          <span class="mono">${r(we(s.checked_at))}</span>
          <span class="mono">\u9060\u7AEF ${r(o)}</span>
          <span class="mono">\u672C\u5730 ${r(l)}</span>
          <span class="processing-workflow-history-message">${r(s.message||"\u2014")}</span>
        </div>`}).join("")}
  </div>`}function cd(e){let t=String(e.key||""),a=ns(e.status);return[`data-stage-key="${r(t)}"`,`data-stage-label="${r(e.label||t)}"`,`data-stage-color="${r(ad(e))}"`,`data-stage-status-key="${r(e.status||"idle")}"`,`data-stage-status="${r(a.label)}"`,`data-stage-percent="${r(Nt(e.percent))}"`,`data-stage-counts="${r(po(e))}"`,`data-stage-duration="${r(ys(e.duration_ms||0))}"`,`data-stage-contribution="${r(Nt(e.contribution_percent))}"`,`data-stage-message="${r(e.message||"")}"`].join(" ")}function Wg(e,t=Date.now()){let a=String(e.status||"idle"),s=Number(e.duration_ms)||0,n=Date.parse(e.started_at||"");if(a==="running"&&Number.isFinite(n))return Math.max(s,t-n);if(s>0)return s;let i=Date.parse(e.finished_at||"");return Number.isFinite(n)&&Number.isFinite(i)?Math.max(0,i-n):0}function dd(e){if(e.key!=="filter")return null;let t=Number(e.financial_processed),a=Number(e.financial_matched);return e.financial_processed===null||e.financial_processed===void 0||!Number.isFinite(t)||!Number.isFinite(a)||t<=0?null:{processed:t,matched:a,percent:Math.round(a/t*100)}}function Kg(e){let t=String(e.status||"idle"),a=[],s=Number(e.total);if(e.key==="postgres"&&["success","no_change"].includes(t)&&Number.isFinite(s)&&s>0)a.push(`\u7E3D\u8A08 ${c(s)} \u7B46`);else{let i=po(e);i!=="\u2014"&&a.push(i)}let n=dd(e);return n&&a.push(`\u91D1\u878D\u4F54\u6BD4 ${n.percent}%`),a.join(" \xB7 ")}function Yg(e,t){let a=String(e.status||"idle"),s=[],n=(d,u,{always:v=!1}={})=>{let h=u==null?"":String(u).trim();!v&&!h||s.push(`<span class="rag-wf-detail"><span>${r(d)}</span><strong>${r(h||"\u2014")}</strong></span>`)};n("\u72C0\u614B",ns(a).label,{always:!0}),n("\u958B\u59CB",e.started_at?we(e.started_at):"\u2014",{always:!0}),n("\u7D50\u675F",e.finished_at?we(e.finished_at):"\u2014",{always:!0}),n("\u8017\u6642",t,{always:!0}),n("\u9032\u5EA6",Nt(e.percent),{always:!0});let i=po(e),o=["extract","raw_parquet"].includes(String(e.key||""));n(o?"\u7D2F\u8A08\u8CC7\u6599\u91CF":"\u8CC7\u6599\u91CF",i!=="\u2014"?i:"");let l=dd(e);return l&&(n("\u91D1\u878D\u6848\u4EF6",`${c(l.matched)} \u7B46`),n("\u5168\u90E8\u6848\u4EF6",`${c(l.processed)} \u7B46`),n("\u91D1\u878D\u4F54\u6BD4",`${l.percent}%`)),n("\u6574\u9AD4\u5360\u6BD4",Nt(e.contribution_percent)),a==="failed"||a==="stale"?(n("\u539F\u56E0",e.error||e.message||"\u968E\u6BB5\u57F7\u884C\u5931\u6557\u3002"),n("\u5EFA\u8B70",e.resolution||"\u67E5\u770B .run \u76EE\u9304\u4E2D\u7684\u6700\u65B0\u65E5\u8A8C\u53D6\u5F97\u5B8C\u6574 traceback\uFF0C\u4FEE\u6B63\u5F8C\u91CD\u65B0\u57F7\u884C\u6B64\u6D41\u7A0B\u3002")):n("\u8AAA\u660E",e.message),s.join("")}function Xg(e){let t=e.progress||{},a=Array.isArray(t.stages)?t.stages:[];if(!a.length)return`<section class="report-card processing-card processing-workflow-progress-card" data-workflow-progress>
      <div class="side-card-head">
        <span class="side-card-title">${f("activity",14)}\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u57F7\u884C\u6B64\u6D41\u7A0B\u5F8C\uFF0C\u6703\u5728\u9019\u88E1\u986F\u793A host/model\u3001Blue-Green \u5EFA\u7F6E\u8207\u5404\u968E\u6BB5\u9032\u5EA6\u3002</div>
    </section>`;let s=new Map(a.map(ue=>[String(ue.key||""),ue])),n=s.get("ollama")||{},i=s.get("qdrant")||{},o=s.get("validate")||{},l=e.index_runtime||{},d=l.summary||{},u=l.copy||{},v=Number(l.index_prior_duration_ms||0),h=l.current||{},b=l.embedding||{},p=b.selected||{},m=b.active||{},y=Number(l.expected_count||d.total||i.total||0),_=Number(d.indexed??i.current??0),x=y>0?Math.min(100,_/y*100):i.status==="success"?100:0,L=Number(u.total||0),w=Number(u.copied||0),C=L>0?Math.min(100,w/L*100):u.status==="success"?100:0,F=String(l.build_mode||""),E=String(t.run_status||""),Z=!!E&&!["running","success","no_change"].includes(E),se=String(u.status||(F==="reuse"?"pending":"skipped"));Z&&se==="pending"&&(se="stale");let W=Number(u.duration_ms||0)/1e3,N=W>0?w/W:0,k=se==="running"&&N>0&&L>w?(L-w)/N:null,T=md(e,l,_),H=fd(l,_,y,T),R=H?.remainingMs&&H.remainingMs>0?H.remainingMs/1e3:null,D=se==="success"||se==="skipped"||_>0||i.status==="success",ae=i.status==="success"?"success":D&&i.status||"pending",ne=String(o.status||"pending"),P=ne==="success"&&/alias 已切換/.test(String(o.message||"")),me=P?"success":ne==="failed"?"failed":E==="running"?"pending":"skipped",le=l.version_id?`v${String(l.version_id).padStart(3,"0")}`:"\u2014",qe=m.host||p.host||m.url||p.url||"\u2014",Pe=m.port||p.port,Ee=Pe?`${qe}:${Pe}`:String(qe),Je=m.model||p.model||l.model||"\u2014",ye=D&&h.month?`${Lr(h.month)}${h.preparing?"\uFF08\u6E96\u5099\u4E2D\uFF09":""}`:t.run_status==="running"?"\u6E96\u5099\u4E2D":"\u2014",ie=String(h.phase||"")==="embedding"?"E \u65B0 embedding":String(h.phase||"")==="reuse"?"R \u91CD\u7528":"\u2014",Ne=(()=>{let ue=Number(i.duration_ms)||0,Ve=Date.parse(i.started_at||"");if(i.status==="running"&&Number.isFinite(Ve))return Math.max(ue,Date.now()-Ve);if(ue>0)return ue;let lt=Date.parse(i.finished_at||"");return Number.isFinite(Ve)&&Number.isFinite(lt)?Math.max(0,lt-Ve):0})(),je=[{key:"probe",label:"llama-server \u4E3B\u6A5F\uFF0F\u6A21\u578B\u6E2C\u8A66",caption:"\u4E3B\u6A5F\uFF0F\u6A21\u578B\u3001\u9023\u7DDA\u6E2C\u8A66",color:"#22c55e",status:n.status||"pending",percent:Number(n.percent)||0,current:Number(n.current)||0,total:Number(n.total)||0,unit:"\u53F0",duration_ms:n.duration_ms,started_at:n.started_at,finished_at:n.finished_at,extraDetails:[["\u4E3B\u6A5F",Ee],["\u6A21\u578B",Je],["\u6E2C\u8A66\u4E3B\u6A5F",`${c(n.current||0)} / ${c(n.total||0)} \u53F0`]],detail:`${c(n.current||0)} / ${c(n.total||0)} \u53F0 \xB7 ${Ee} \xB7 ${Je}`},{key:"version",label:"\u5EFA\u7ACB\uFF0F\u63A5\u7E8C Blue-Green \u7248\u672C",caption:"Blue-Green \u7248\u672C\u3001collection",color:"#06b6d4",status:l.version_id?"success":"pending",percent:l.version_id?100:0,current:l.version_id?1:0,total:1,unit:"\u968E\u6BB5",duration_ms:l.version_duration_ms,started_at:null,finished_at:null,extraDetails:[["\u7248\u672C",le],["Collection",l.collection||"\u2014"],["\u6A21\u5F0F",F||"\u2014"]],detail:`${le} \xB7 ${l.collection||"\u2014"} \xB7 ${F||"\u2014"}`},{key:"copy",label:"\u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF",caption:"\u820A collection \u5411\u91CF\u8907\u88FD",color:"#f59e0b",status:se,percent:C,current:w,total:L,unit:"points",duration_ms:u.duration_ms,started_at:u.started_at,finished_at:u.finished_at,extraDetails:[["\u5DF2\u8907\u88FD",`${c(w)} points`],["\u7E3D points",c(L)],["\u7BC4\u570D","\u5168\u57DF points\uFF1B\u4E0D\u5217\u5165\u6708\u4EFD R\uFF0FE"],["\u8907\u88FD\u901F\u5EA6",N>0?`${N.toFixed(1)} points/\u79D2`:"\u2014"],u.resumed?["\u4F86\u6E90",`\u7E8C\u8DD1\u524D\u5B8C\u6210${u.resumed_from_run_id?`\uFF08${u.resumed_from_run_id}\uFF09`:""}`]:null,["\u9810\u4F30\u5269\u9918",k!==null?vn(k):"\u2014"]],detail:L>0?`${c(w)} / ${c(L)} points \xB7 \u820A collection \u5411\u91CF${u.resumed?" \xB7 \u7E8C\u8DD1\u524D\u5B8C\u6210":""}`:se==="skipped"?"\u672C\u6B21\u4E0D\u9700\u8907\u88FD\u820A\u5411\u91CF":se==="stale"?"\u4E0A\u6B21\u57F7\u884C\u4E2D\u6B62\uFF0C\u672A\u5B8C\u6210\u8907\u88FD":"\u7B49\u5F85\u820A collection \u8907\u88FD"},{key:"index",label:"\u91D1\u878D\u5224\u6C7A\u5411\u91CF\u7D22\u5F15",caption:"R \u85CD\uFF0FE \u7D2B\uFF1B\u672C\u6B21 run \u9032\u5EA6",color:"#a78bfa",barColor:ie==="E \u65B0 embedding"?"#a78bfa":ie==="R \u91CD\u7528"?"#3b82f6":"",status:ae,phaseKey:ie==="R \u91CD\u7528"?"reuse":ie==="E \u65B0 embedding"?"embedding":"",phaseLabel:ae==="running"?ie:"",percent:x,current:_,total:y,unit:"\u7B46",duration_ms:D?i.duration_ms:0,extraDurationMs:v,started_at:D?i.started_at||l.started_at:null,finished_at:i.finished_at,extraDetails:[["\u5DF2\u7D22\u5F15",`${c(_)} / ${c(y)} \u7B46`],v>0?["\u524D\u6B21\u57F7\u884C",ys(v)]:null,v>0?["\u672C\u6B21\u57F7\u884C",ys(Ne)]:null,["\u91CD\u7528",c(d.reused)],["\u65B0 embedding",c(d.embedded)],["\u76EE\u524D\u6708\u4EFD",ye],["\u76EE\u524D\u6279\u6B21",ie],["\u672C\u6279 R\uFF0FE",`R ${c(h.reused||0)} \xB7 E ${c(h.embedded||0)}`],["R \u5B9A\u7FA9","04 \u9010\u6708\u6383\u63CF\u6CBF\u7528\uFF1B03 \u8907\u88FD\u70BA\u5168\u57DF points"],["\u9810\u4F30\u5269\u9918",D&&R!==null?vn(R):"\u2014"]],htmlDetails:sf(l),detail:D?`${c(_)} / ${c(y)} \u7B46 \xB7 \u91CD\u7528 ${c(d.reused)} \xB7 \u65B0 embedding ${c(d.embedded)}${ie==="\u2014"?"":` \xB7 ${ie}`}`:"\u7B49\u5F85\u7248\u672C\u6E96\u5099\uFF08\u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF\uFF09\u5B8C\u6210"},{key:"validate",label:"\u9A57\u8B49\u65B0\u7248\u672C",caption:"\u7B46\u6578\u3001\u7DAD\u5EA6\u3001payload",color:"#eab308",status:ne,percent:ne==="success"?100:0,current:null,total:null,duration_ms:o.duration_ms,started_at:o.started_at,finished_at:o.finished_at,extraDetails:[["\u9A57\u8B49\u8A0A\u606F",o.message||"\u7B49\u5F85\u7D22\u5F15\u5B8C\u6210"]],detail:o.message||(Z?"\u4E0A\u6B21\u57F7\u884C\u4E2D\u6B62\uFF0C\u672A\u9032\u884C\u9A57\u8B49\u3002":"\u7B49\u5F85\u7D22\u5F15\u5B8C\u6210\u5F8C\u9A57\u8B49\u7B46\u6578\u3001\u7DAD\u5EA6\u8207 payload\u3002")},{key:"activate",label:"\u5207\u63DB alias",caption:"judgments_current alias",color:"#3b82f6",status:me,percent:P?100:0,current:null,total:null,duration_ms:0,started_at:null,finished_at:null,extraDetails:[["\u76EE\u6A19 alias","judgments_current"]],detail:P?o.message:Z?"\u4E0A\u6B21\u57F7\u884C\u4E2D\u6B62\uFF0C\u672A\u5207\u63DB alias\u3002":"\u9A57\u8B49\u901A\u904E\u5F8C\u5207\u63DB judgments_current\u3002"}],Le=je.filter(ue=>ue.status!=="skipped"),Ge=Le.length?Le.reduce((ue,Ve)=>ue+Ve.percent,0)/Le.length:0,xe=je.filter(ue=>ue.status==="success").length,I=Nt(Ge),Q=Date.now(),J=ue=>{let Ve=Number(ue.extraDurationMs)||0,lt=Number(ue.duration_ms)||0,rt=Date.parse(ue.started_at||"");if(ue.status==="running"&&Number.isFinite(rt))return Ve+Math.max(lt,Q-rt);if(lt>0)return Ve+lt;let ct=Date.parse(ue.finished_at||"");return Ve+(Number.isFinite(rt)&&Number.isFinite(ct)?Math.max(0,ct-rt):0)},ee=je.map(ue=>{let Ve=J(ue);return{...ue,computedDuration:Ve,drawable:!["skipped","pending"].includes(ue.status)}}),Y=Math.max(ee.reduce((ue,Ve)=>ue+(Ve.drawable?Ve.computedDuration:0),0),Number(t.duration_ms)||0,1),U=1.25,ge=ee.map(ue=>ue.drawable?Math.max(ue.computedDuration/Y*100,U):0),de=ge.reduce((ue,Ve)=>ue+Ve,0),Ye=de>100?100/de:1,ut=0,$t=ee.map((ue,Ve)=>{let lt=ge[Ve]*Ye,rt=lt>0?{start:ut,width:lt}:null;return rt&&(ut+=lt),{...ue,bar:rt}}).map((ue,Ve)=>{let lt=[`is-${ue.status}`,ue.status==="failed"||ue.status==="stale"?"is-error":"",["pending","skipped"].includes(ue.status)?"is-missing":"",ue.status==="running"?"is-running":""].filter(Boolean).join(" "),rt=["pending","skipped"].includes(ue.status)?"\u2014":ys(ue.computedDuration),ct=ue.status==="running"?` \xB7 ${Nt(ue.percent)}`:"",pe=ue.phaseLabel?`<span class="index-wf-phase is-${r(ue.phaseKey||"unknown")}">${r(ue.phaseLabel)}</span>`:"",Ae="";if(ue.bar){let yt=Math.max(0,Math.min(100,ue.bar.start)),kt=Math.max(0,Math.min(100-yt,ue.bar.width)),St=ue.status==="success"?100:Math.max(0,Math.min(100,Number(ue.percent)||0)),j=kt*St/100,O=kt-j,z=r(ue.barColor||ue.color);j>0&&(Ae+=`<span class="rag-wf-bar index-wf-bar is-sequential" style="left:${yt.toFixed(3)}%;width:${j.toFixed(4)}%;top:0;height:12px;--bar-color:${z}" aria-hidden="true"></span>`),O>1e-4&&(Ae+=`<span class="rag-wf-bar index-wf-bar is-hollow is-sequential" style="left:${(yt+j).toFixed(3)}%;width:${O.toFixed(4)}%;top:0;height:12px;--bar-color:${z}" aria-hidden="true"></span>`)}let ze=[],Fe=(yt,kt)=>{kt==null||kt===""||ze.push(`<span class="rag-wf-detail"><span>${r(yt)}</span><strong>${r(String(kt))}</strong></span>`)};Fe("\u72C0\u614B",ns(ue.status).label),Fe("\u958B\u59CB",ue.started_at?we(ue.started_at):"\u2014"),Fe("\u7D50\u675F",ue.finished_at?we(ue.finished_at):"\u2014"),Fe("\u8017\u6642",rt),Fe("\u9032\u5EA6",Nt(ue.percent));for(let yt of ue.extraDetails||[]){if(!yt)continue;let[kt,St]=yt;Fe(kt,St)}Fe("\u8AAA\u660E",ue.detail);let zt={...ue,duration_ms:ue.computedDuration,contribution_percent:Le.length?(Number(ue.percent)||0)/Le.length:null,message:ue.detail};return`<details class="rag-wf-stage index-wf-stage ${lt}" data-index-stage="${r(ue.key)}"${io.has(ue.key)?" open":""} style="--stage-color:${r(ue.color)}" ${cd(zt)}>
        <summary class="rag-wf-stage-summary">
          <span class="rag-wf-stage-head">
            <span class="rag-wf-stage-label">
              <i aria-hidden="true"></i>
              <span><strong><span class="index-wf-step">${String(Ve+1).padStart(2,"0")}</span> ${r(ue.label)}</strong><small>${r(ue.caption||"")}</small></span>
            </span>
            <span class="rag-wf-stage-meta">${r(rt)}${r(ct)}${pe?` \xB7 ${pe}`:""} \xB7 ${r(ns(ue.status).label)} <span class="rag-wf-chevron">${f("chevronRight",12)}</span></span>
          </span>
          <span class="rag-wf-track" style="height:12px">${Ae}</span>
        </summary>
        <div class="rag-wf-details">${ze.join("")}${ue.htmlDetails||""}</div>
      </details>`}).join("");return`<section class="report-card processing-card processing-workflow-progress-card index-wf-card" data-workflow-progress>
    <div class="side-card-head">
      <span class="side-card-title">${f("activity",14)}\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 Pipeline</span>
      <span class="badge ${t.run_status==="running"?"badge-info":"badge-neutral"}">${c(xe)} / ${c(Le.length)} \u968E\u6BB5</span>
    </div>
    <div class="index-wf-summary">
      <span>\u6574\u9AD4 <strong class="mono">${I}</strong></span>
      <span>\u7248\u672C <strong class="mono">${r(le)}</strong></span>
      <span>Collection <strong class="mono">${r(l.collection||"\u2014")}</strong></span>
      <span>\u6A21\u5F0F <strong>${r(F||"\u2014")}</strong></span>
      <span>Host <strong class="mono">${r(Ee)}</strong></span>
      <span>Model <strong class="mono">${r(Je)}</strong></span>
      <span>\u76EE\u524D <strong>${r(ye)}</strong></span>
    </div>
    <div class="index-wf-chart">
      <div class="rag-wf-axis">
        <span>0 ms</span>
        <span>${Y>0?r(ys(Y)):"\u2014"}</span>
      </div>
      <div class="rag-wf-legend index-wf-are-legend" aria-label="\u5224\u6C7A\u7D22\u5F15 R\uFF0FE \u984F\u8272\u5716\u4F8B">
        <span><i class="is-reuse"></i>R \u672C\u6B21\u6CBF\u7528\uFF0804 \u85CD\uFF09</span>
        <span><i class="is-embed"></i>E \u65B0 embedding\uFF0804 \u7D2B\uFF09</span>
        <span><i class="is-hollow"></i>04 \u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
      </div>
      <div class="rag-wf-stages">${$t}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7684\u7D50\u675F\u5373\u4E0B\u4E00\u968E\u6BB5\u7684\u958B\u59CB\uFF1B\u5DF2\u5B8C\u6210\u968E\u6BB5\u586B\u6EFF\u984F\u8272\uFF0C\u9032\u884C\u4E2D\u6216\u672A\u5B8C\u6210\u968E\u6BB5\u53EA\u8457\u8272\u5DF2\u5B8C\u6210\u6BD4\u4F8B\uFF0C\u5176\u9918\u672A\u5B8C\u6210\u5340\u6BB5\u4EE5\u540C\u8272 25% \u6DFA\u8272\u8868\u793A\uFF0C\u7B49\u5F85\u968E\u6BB5\u4FDD\u7559\u7A7A\u5FC3\u8ECC\u9053\u3001\u7565\u904E\u968E\u6BB5\u4E0D\u7E6A\u88FD bar\u3002\u6975\u77ED\u968E\u6BB5\u6703\u4EE5\u6700\u5C0F\u53EF\u898B\u5BEC\u5EA6\u5448\u73FE\u3002\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u9032\u5EA6\u8207\u8A73\u7D30\u6578\u64DA\u3002</p>
    </div>
    <div class="index-wf-overall">
      <div class="index-wf-overall-head">
        <span>\u6574\u9AD4\u9032\u5EA6</span>
        <span class="mono">${I}</span>
      </div>
      <div class="index-wf-overall-track">
        <span style="width:${Math.max(0,Math.min(100,Ge)).toFixed(1)}%"></span>
      </div>
    </div>
  </section>`}function Zg(e){if(e.id==="index_versions")return Xg(e);let t=e.progress||{},a=Array.isArray(t.stages)?t.stages:[];if(!a.length)return`<section class="report-card processing-card processing-workflow-progress-card" data-workflow-progress>
      <div class="side-card-head">
        <span class="side-card-title">${f("activity",14)}\u6D41\u7A0B\u9032\u5EA6</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u57F7\u884C\u6B64\u6D41\u7A0B\u5F8C\uFF0C\u6703\u5728\u9019\u88E1\u986F\u793A\u5404\u968E\u6BB5\u8207\u6574\u9AD4\u9032\u5EA6\u3002</div>
    </section>`;let s=Date.now(),n=a.map(P=>{let me=String(P.status||"idle");return{...P,status:me,computedDuration:Wg(P,s),drawable:!["pending","skipped","idle"].includes(me)}}),i=n.filter(P=>P.status!=="skipped"),o=n.filter(P=>P.drawable).reduce((P,me)=>P+me.computedDuration,0),l=Math.max(o,Number(t.duration_ms)||0,1),d=n.some(P=>P.computedDuration>0),u=1.25,v=n.map(P=>P.drawable?Math.max(P.computedDuration/l*100,u):0),h=v.reduce((P,me)=>P+me,0),b=h>100?100/h:1,p=0,m=n.map((P,me)=>{let le=v[me]*b,qe=P.drawable?{start:p,width:le}:null;return qe&&(p+=le),{...P,bar:qe}}),y=n.filter(P=>["success","no_change"].includes(P.status)).length,_=n.find(P=>P.status==="running"),x=n.filter(P=>P.status==="running").length,L=n.filter(P=>["pending","idle"].includes(P.status)).length,w=n.filter(P=>P.status==="skipped").length,C=i.length||Number(t.total_stages)||0,F=t.overall_percent,E=F==null||F===""?null:Number(F),Z=Number.isFinite(E)?Nt(E):"\u2014",se=d?ys(l):"\u2014",W=String(t.run_status||""),N=W?ns(W).label:"\u2014",k=_&&(_.label||_.key)||"\u2014",T=n.map(P=>Date.parse(P.started_at||"")).filter(P=>Number.isFinite(P)),H=n.map(P=>Date.parse(P.finished_at||"")).filter(P=>Number.isFinite(P)),R=T.length?new Date(Math.min(...T)).toISOString():null,D=_?null:H.length?new Date(Math.max(...H)).toISOString():null,ae=m.map((P,me)=>{let le=P.status,qe=["failed","stale","interrupted"].includes(le),Pe=[`is-${le}`,qe?"is-error":"",["pending","skipped","idle"].includes(le)?"is-missing":"",le==="running"?"is-running":""].filter(Boolean).join(" "),Ee=P.drawable?ys(P.computedDuration):"\u2014",Je=ns(le).label,ye=le==="failed"?`\u539F\u56E0\uFF1A${String(P.error||P.message||"\u968E\u6BB5\u57F7\u884C\u5931\u6557\u3002").trim()}
\u5EFA\u8B70\uFF1A${String(P.resolution||"\u67E5\u770B .run \u76EE\u9304\u4E2D\u7684\u6700\u65B0\u65E5\u8A8C\u53D6\u5F97\u5B8C\u6574 traceback\uFF0C\u4FEE\u6B63\u5F8C\u91CD\u65B0\u57F7\u884C\u6B64\u6D41\u7A0B\u3002").trim()}`:"",ie=ye?`<span class="badge badge-danger is-failure-tip" tabindex="0" aria-label="${r(ye)}" data-failure-tip="${r(ye)}"><span class="status-dot is-danger"></span>\u5931\u6557</span>`:r(Je),Ne=ad(P),je=qe?"var(--danger)":Ne,Le=le==="running"?` \xB7 ${Nt(P.percent)}`:"",Ge="";if(P.bar){let Y=Math.max(0,Math.min(100,P.bar.start)),U=Math.max(0,Math.min(100-Y,P.bar.width)),ge=["success","no_change"].includes(le)?100:Math.max(0,Math.min(100,Number(P.percent)||0)),de=U*ge/100,Ye=U-de;de>0&&(Ge+=`<span class="rag-wf-bar workflow-wf-bar is-sequential" style="left:${Y.toFixed(3)}%;width:${de.toFixed(4)}%;top:0;height:12px;--bar-color:${r(je)}" aria-hidden="true"></span>`),Ye>1e-4&&(Ge+=`<span class="rag-wf-bar workflow-wf-bar is-hollow is-sequential" style="left:${(Y+de).toFixed(3)}%;width:${Ye.toFixed(4)}%;top:0;height:12px;--bar-color:${r(je)}" aria-hidden="true"></span>`)}let xe=P.label||P.key||"\u968E\u6BB5",I=Kg(P),Q=`${xe}\uFF1A${Je}\uFF0C${le==="running"?`\u9032\u5EA6 ${Nt(P.percent)}\uFF0C`:""}\u8017\u6642 ${Ee}`,J={...P,duration_ms:P.computedDuration,message:ye||P.message||I||""},ee=`${e.id}:${P.key||me}`;return`<details class="rag-wf-stage workflow-wf-stage ${Pe}" data-workflow-wf-stage="${r(ee)}"${oo.has(ee)?" open":""} style="--stage-color:${r(Ne)}" ${cd(J)}>
        <summary class="rag-wf-stage-summary">
          <span class="rag-wf-stage-head">
            <span class="rag-wf-stage-label">
              <i aria-hidden="true"></i>
              <span><strong><span class="workflow-wf-step">${String(me+1).padStart(2,"0")}</span> ${r(xe)}</strong>${I?`<small>${r(I)}</small>`:""}</span>
            </span>
            <span class="rag-wf-stage-meta">${r(Ee)}${r(Le)} \xB7 ${ie} <span class="rag-wf-chevron">${f("chevronRight",12)}</span></span>
          </span>
          <span class="rag-wf-track" style="height:12px" role="img" aria-label="${r(Q)}">${Ge}</span>
        </summary>
        <div class="rag-wf-details">${Yg(P,Ee)}</div>
      </details>`}).join(""),ne=hg[e.id]||"";return`<section class="report-card processing-card processing-workflow-progress-card workflow-wf-card" data-workflow-progress>
    <div class="side-card-head index-runtime-head workflow-wf-head">
      <span class="side-card-title">${f("activity",14)}\u6D41\u7A0B\u9032\u5EA6</span>
      <div class="index-runtime-metrics workflow-wf-metrics">
        <span class="index-runtime-metric" title="\u5DF2\u5B8C\u6210\u5168\u90E8\u968E\u6BB5\u7684\u6578\u91CF\u3002"><span>\u5B8C\u6210\u968E\u6BB5</span><strong>${y} / ${C}</strong></span>
        <span class="index-runtime-metric" title="\u76EE\u524D\u57F7\u884C\u4E2D\u7684\u968E\u6BB5\u6578\u91CF\u3002"><span>\u57F7\u884C\u4E2D</span><strong>${x}</strong></span>
        <span class="index-runtime-metric" title="\u5C1A\u672A\u958B\u59CB\u7684\u968E\u6BB5\u6578\u91CF\u3002"><span>\u7B49\u5F85</span><strong>${L}</strong></span>
        <span class="index-runtime-metric" title="\u672C\u6B21\u6D41\u7A0B\u4E0D\u9700\u8981\u57F7\u884C\u7684\u968E\u6BB5\u6578\u91CF\u3002"><span>\u7565\u904E</span><strong>${w}</strong></span>
        <span class="index-runtime-metric" title="\u5404\u968E\u6BB5\u8017\u6642\u5408\u8A08\u3002"><span>\u7E3D\u8017\u6642</span><strong>${r(se)}</strong></span>
        <span class="index-runtime-metric" title="\u5404\u53C3\u8207\u968E\u6BB5\u5B8C\u6210\u6BD4\u4F8B\u7684\u5E73\u5747\u3002"><span>\u6574\u9AD4\u9032\u5EA6</span><strong>${Z}</strong></span>
      </div>
    </div>
    <div class="workflow-wf-summary">
      <span>\u57F7\u884C <strong>${r(N)}</strong></span>
      <span>\u958B\u59CB <strong>${R?r(we(R)):"\u2014"}</strong></span>
      <span>\u7D50\u675F <strong>${_?"\u9032\u884C\u4E2D":D?r(we(D)):"\u2014"}</strong></span>
      <span>\u76EE\u524D <strong>${r(k)}</strong></span>
      <span>Run <strong class="mono">${r(t.run_id||"\u2014")}</strong></span>
    </div>
    <div class="workflow-wf-chart">
      <div class="rag-wf-axis">
        <span>0 ms</span>
        <span>${r(se)}</span>
      </div>
      <div class="rag-wf-legend workflow-wf-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
        <span><i class="is-solid-state"></i>\u5B8C\u6210</span>
        <span><i class="is-hollow-state"></i>\u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
        <span><i class="is-progress-state"></i>\u57F7\u884C\u4E2D\uFF08\u9032\u5EA6\u689D\uFF09</span>
        <span><i class="is-empty-state"></i>\u7B49\u5F85\uFF0F\u7565\u904E</span>
      </div>
      <div class="rag-wf-stages">${ae}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0C\u4E0A\u4E00\u968E\u6BB5\u7684\u7D50\u675F\u5373\u4E0B\u4E00\u968E\u6BB5\u7684\u958B\u59CB\uFF1B\u5DF2\u5B8C\u6210\u968E\u6BB5\u586B\u6EFF\u984F\u8272\uFF0C\u57F7\u884C\u4E2D\u6216\u672A\u5B8C\u6210\u968E\u6BB5\u53EA\u8457\u8272\u5DF2\u5B8C\u6210\u6BD4\u4F8B\uFF0C\u5176\u9918\u672A\u5B8C\u6210\u5340\u6BB5\u4EE5\u540C\u8272 25% \u6DFA\u8272\u8868\u793A\uFF0C\u7B49\u5F85\u968E\u6BB5\u4FDD\u7559\u7A7A\u5FC3\u8ECC\u9053\u3001\u7565\u904E\u968E\u6BB5\u4E0D\u7E6A\u88FD bar\u3002\u6975\u77ED\u968E\u6BB5\u6703\u4EE5\u6700\u5C0F\u53EF\u898B\u5BEC\u5EA6\u5448\u73FE\u3002\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u9032\u5EA6\u8207\u8A73\u7D30\u6578\u64DA\u3002</p>
    </div>
    <div class="workflow-wf-overall">
      <div class="workflow-wf-overall-head">
        <span>\u6574\u9AD4\u9032\u5EA6</span>
        <span class="mono">${Z}</span>
      </div>
      <div class="workflow-wf-overall-track">
        <span style="width:${Math.max(0,Math.min(100,Number.isFinite(E)?E:0)).toFixed(1)}%"></span>
      </div>
    </div>
    ${ne?`<p class="processing-workflow-scope-note">${f("info",12)}<span>${r(ne)}</span></p>`:""}
  </section>`}function Lr(e){let t=String(e||"");return t.length===6?`${t.slice(0,4)}-${t.slice(4)}`:t||"\u2014"}function ud(e){return e?.scan_order==="issue_month"?"\u7D22\u5F15\u6383\u63CF\u9806\u5E8F\u4F9D\u6708\u4EFD\u7531\u820A\u5230\u65B0\uFF1B\u540C\u6708\u4EFD\u518D\u4F9D\u532F\u5165 ID\u3002":"\u6B64 run \u662F\u820A\u7248\u6383\u63CF\u9806\u5E8F\uFF08\u4F9D\u532F\u5165 ID\uFF0C\u975E\u6708\u4EFD\u9806\u5E8F\uFF09\uFF1B\u65B0 run \u624D\u6703\u7531\u6700\u820A\u6708\u4EFD\u958B\u59CB\u3002"}function ef(e,t=!1){let a=Number(e?.reused),s=Number(e?.embedded);if(!Number.isFinite(a)||!Number.isFinite(s)||a<=0&&s<=0)return"";let n=[];if(a>0&&n.push(`<span class="index-current-phase is-reuse"
      title="R \xB7 \u6CBF\u7528\u65E2\u6709\u5411\u91CF\uFF0C\u672C\u6279 ${c(a)} \u7B46">
      <strong>R</strong><span>\u6CBF\u7528 ${c(a)} \u7B46</span>
    </span>`),s>0){let i=e.phase==="embedding"&&t?"\u8A08\u7B97\u4E2D":"\u65B0 embedding";n.push(`<span class="index-current-phase is-embed"
      title="E \xB7 \u672C\u6B21\u91CD\u65B0\u8A08\u7B97 embedding\uFF0C\u672C\u6279 ${c(s)} \u7B46">
      <strong>E</strong><span>${i} ${c(s)} \u7B46</span>
    </span>`)}return`<span class="index-current-phases" aria-label="\u672C\u6279\u6B21 R\uFF0FE \u52D5\u4F5C">
    <span class="index-current-phase-label">\u672C\u6279</span>
    ${n.join("")}
  </span>`}function tf(e){let t=Array.isArray(e.months)?e.months:[],a=new Map;for(let n of t){let i=String(n.month||"");if(!/^\d{6}$/.test(i))continue;let o=a.get(i);o||(o={total:0,processed:0},a.set(i,o)),o.total+=Number(n.total)||0,o.processed+=Number(n.processed)||0}let s=0;for(let n of a.values())n.total>0&&n.processed>=n.total&&(s+=1);return{completed:s,total:a.size}}function Zc(e){let t=String(e||"").match(/(\d{8})Update/i);return t?Number(t[1]):0}function ba(e){let t=Number(e);return Number.isFinite(t)&&t>0?t:0}function ed(e,t){let a=ba(t),s=ba(e);if(a<=0)return{processed:0,total:0,percent:null,fill:0,complete:!1,empty:!0,stateClass:"is-empty"};let n=Math.min(100,Math.round(s/a*1e3)/10),i=s>=a;return{processed:s,total:a,percent:n,fill:i?100:n,complete:i,empty:!1,stateClass:i?"is-complete":"is-incomplete"}}function pd(e){let t=Array.isArray(e.months)?e.months:[],a=e.current||{},s=!!a.preparing&&e.scan_order==="issue_month",n=new Map;for(let i of t){let o=String(i.month||"");if(!/^\d{6}$/.test(o))continue;let l=Number(o.slice(4,6));if(l<1||l>12)continue;let d=n.get(o);d||(d={key:o,year:o.slice(0,4),monthNo:l,rows:[],archives:[],current:!1,preparing:!1,currentArchive:"",jid:""},n.set(o,d));let u=String(i.archive||"");d.rows.push({archive:u,total:ba(i.total),processed:ba(i.processed)}),u&&d.archives.push(u),!s&&a.month===o&&(!a.archive||a.archive===u)&&(d.current=!0,d.preparing=!!a.preparing,d.currentArchive=String(a.archive||u||""),d.jid=String(a.jid||""))}return n}function af(e){let t=pd(e),a=e.summary||{},s=e.copy||{},n=ba(a.total),i=ba(s.total),o=t.size,l=i>0?Math.min(i,n||i):0,d=i>0?Math.max(0,(n||i)-i):n,u=ba(a.reused),v=ba(a.embedded);return{totalMonths:o,reusePool:l,reused:u,reusePercent:l>0?Math.min(100,100*u/l):null,embedPool:d,embedded:v,embedPercent:d>0?Math.min(100,100*v/d):null}}function sf(e){let t=af(e);if(!t.totalMonths)return"";let a=[],s=(n,i,o,l,d)=>{let u=l===null?0:Math.max(0,Math.min(100,l));a.push(`<div class="index-wf-are-row ${n}">
      <span class="index-wf-are-label"><i aria-hidden="true"></i>${r(i)}</span>
      <span class="index-wf-are-value">${r(o)}${d?`<small>${r(d)}</small>`:""}</span>
      <span class="index-wf-are-track" aria-hidden="true"><span style="width:${u.toFixed(1)}%"></span></span>
    </div>`)};return(t.reusePool>0||t.reused>0)&&s("is-reuse","R \u672C\u6B21\u6CBF\u7528",`${c(t.reused)} / ${c(t.reusePool)} \u7B46`,t.reusePercent,"04 \u9010\u6708\u6CBF\u7528"),t.embedPool>0?s("is-embed","E \u672C\u6B21\u65B0 embedding",`${c(t.embedded)} / ${c(t.embedPool)} \u7B46`,t.embedPercent,"E backlog"):s("is-embed is-complete","E \u672C\u6B21\u65B0 embedding","\u7121 E backlog",100,"\u4E0D\u9700\u65B0 embedding"),`<div class="index-wf-are-breakdown" aria-label="R\uFF0FE \u5206\u6D41">
    <div class="index-wf-are-head"><strong>R\uFF0FE \u5206\u6D41</strong><span>\u5169\u689D bar \u5404\u81EA\u4EE5\u81EA\u5DF1\u7684 total \u8A08\u7B97\uFF0C\u4E0D\u53EF\u76F8\u52A0\uFF1B\u7686\u70BA\u672C\u6B21 run\u3002</span></div>
    ${a.join("")}
  </div>`}function nf(e){let t=e.current||{},a=!!e.coverage_only,s=e.active_archive_coverage||{},n=pd(e);if(!n.size)return'<div class="processing-workflow-empty">\u5C1A\u7121\u53EF\u986F\u793A\u7684\u7D22\u5F15\u6708\u4EFD\uFF1B\u958B\u59CB\u7D22\u5F15\u5F8C\u6703\u4F9D\u6642\u9593\u5217\u51FA\u6708\u4EFD\u72C0\u614B\u3002</div>';let i={reuseComplete:0,reuseIncomplete:0,embedComplete:0,embedIncomplete:0};for(let p of n.values()){let m=[...p.rows].sort((D,ae)=>Zc(ae.archive)-Zc(D.archive)),y=m[0],_=m.length>1?m.slice(1):[y],L=(s[p.key]||{})[y.archive],w=ba(L?.total),C=ba(L?.processed),F=w>0&&C>=w,E=_.reduce((D,ae)=>D+ae.total,0),Z=_.reduce((D,ae)=>D+ae.processed,0),se=y.total,W=y.processed,N=ed(Z,E),k=!a&&F,R=ed(k?C:W,k?w:se);p.latest=y,p.baselineRows=_,p.reuseState=N,p.embedState=R,p.reuseComplete=N.complete,p.embedComplete=R.complete,p.embedNoBacklog=k,N.complete?i.reuseComplete+=1:i.reuseIncomplete+=1,R.complete?i.embedComplete+=1:i.embedIncomplete+=1}let l=[...new Set([...n.values()].map(p=>p.year))].sort((p,m)=>m.localeCompare(p)).map(p=>{let m=Array.from({length:12},(y,_)=>{let x=_+1,L=`${p}${String(x).padStart(2,"0")}`,w=n.get(L);if(!w)return`<td class="judgment-month is-empty"><span>${x}</span></td>`;let C=w.current&&e.run_status==="running",F=T=>T.percent===null?"\u2014":`${T.percent}%`,E=T=>T.empty?"\u7121\u8CC7\u6599":T.complete?"\u5B8C\u6210":"\u672A\u5B8C\u6210",Z=String(t.phase||"")==="embedding"?"E \u65B0 embedding":String(t.phase||"")==="reuse"?"R \u91CD\u7528":"R\uFF0FE",se=w.latest&&w.latest.total>0?`${(100*w.latest.processed/w.latest.total).toFixed(1)}%`:"\u2014",W=w.current&&w.latest?`\u672C\u6B21 run ${Z} ${c(w.latest.processed)} / ${c(w.latest.total)}\uFF08${se}\uFF09`:"",N=[`${w.year}-${String(w.monthNo).padStart(2,"0")}`,w.archives.join("\u3001")||"\u2014",`R \u672C\u6B21\u6CBF\u7528 ${c(w.reuseState.processed)} / ${c(w.reuseState.total)}\uFF08${F(w.reuseState)}\uFF09\xB7 ${E(w.reuseState)}`,w.embedNoBacklog?`E \u7121 E backlog\uFF08latest archive \u5DF2\u7531 active \u7248\u672C\u8986\u84CB ${c(w.embedState.total)} \u7B46\uFF1B\u4E0D\u9700\u65B0 embedding\uFF09`:`E \u65B0 embedding ${c(w.embedState.processed)} / ${c(w.embedState.total)}\uFF08${F(w.embedState)}\uFF09\xB7 ${E(w.embedState)}`,w.reuseComplete?"":"\u5F85\u5B8C\u6210\uFF1AR \u65E2\u6709\u5411\u91CF\u91CD\u7528",w.embedComplete?"":"\u5F85\u5B8C\u6210\uFF1AE \u65B0 embedding",W,w.current?`${w.preparing?"\u6E96\u5099\u7D22\u5F15":C?"\u76EE\u524D\u7D22\u5F15":"\u6700\u5F8C\u7D22\u5F15"} \xB7 ${Z}${w.jid?` \xB7 ${w.jid}`:""}`:""].filter(Boolean).join(" \xB7 "),k=[["is-reuse",w.reuseState],["is-embed",w.embedState]].map(([T,H])=>`<span class="index-month-block ${T} ${H.stateClass}" style="--fill:${H.fill.toFixed(1)}%"></span>`).join("");return`<td class="judgment-month index-month index-month-are processing-month is-neutral${C?" is-current":""}" title="${r(N)}"${C?' aria-current="true"':""}><span class="index-month-number">${x}</span><span class="index-month-blocks" aria-hidden="true">${k}</span></td>`}).join("");return`<tr><th scope="row">${r(p)}</th>${m}</tr>`}).join(""),d=e.copy||{},u=ba(d.total),v=ba(d.copied),h=d.status==="success"?"\u5B8C\u6210":d.status==="running"?"\u57F7\u884C\u4E2D":d.status==="stale"?"\u4E2D\u6B62":"\u7B49\u5F85";return`<div class="judgment-months index-months">
    ${!a&&u>0?`<div class="index-copy-global-chip" title="03 \u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF\u662F\u5168\u57DF points \u6E96\u5099\u968E\u6BB5\uFF0C\u4E0D\u5217\u5165\u6708\u4EFD R\uFF0FE\uFF1BR \u662F 04 \u9010\u6708\u6383\u63CF\u9032\u5EA6\u3002">
          <span class="badge badge-neutral">03 \u8907\u88FD\uFF08\u5168\u57DF\uFF09</span>
          <span class="mono">${c(v)} / ${c(u)} points</span>
          <span>\xB7 ${r(h)} \xB7 \u4E0D\u5217\u5165\u6708\u4EFD R\uFF0FE</span>
        </div>`:""}
    <div class="index-runtime-summary index-month-are-summary">
      <span title="R \u5B8C\u6210\uFF1A\u672C\u6B21 run \u5DF2\u8655\u7406\u5B8C\u6210\u7684\u6708\u4EFD\u6578\uFF1B\u5C1A\u672A\u6383\u5230\u7684\u6708\u4EFD\u4E0D\u5217\u5165\u5B8C\u6210\uFF1B\u4EE5\u6708\u4EFD\u8A08\u3002">R \u5B8C\u6210\u6708\u4EFD <strong class="mono">${c(i.reuseComplete)}</strong></span>
      <span title="R \u672A\u5B8C\u6210\uFF1A\u672C\u6B21 run \u5C1A\u672A\u5B8C\u6210 R \u7684\u6708\u4EFD\u6578\uFF1B\u5305\u542B\u5C1A\u672A\u6383\u5230\u7684\u5F8C\u7E8C\u6708\u4EFD\uFF1B\u4EE5\u6708\u4EFD\u8A08\u3002">R \u672A\u5B8C\u6210\u6708\u4EFD <strong class="mono">${c(i.reuseIncomplete)}</strong></span>
      <span title="E \u5B8C\u6210\uFF1Alatest archive \u5DF2\u5B8C\u6574\u8986\u84CB\u3001\u7121\u9700\u65B0 embedding \u7684\u6708\u4EFD\u6578\uFF1B\u5305\u542B\u672A\u8B8A\u66F4\u6708\u4EFD\uFF1B\u4EE5\u6708\u4EFD\u8A08\uFF0C\u4E0D\u662F RAR \u6A94\u6578\u3002">E \u5B8C\u6210\u6708\u4EFD <strong class="mono">${c(i.embedComplete)}</strong></span>
      <span title="E \u672A\u5B8C\u6210\uFF1Alatest archive \u4ECD\u6709\u5F85\u88DC\u65B0 embedding \u7684\u6708\u4EFD\u6578\uFF1B\u4EE5\u6708\u4EFD\u8A08\uFF0C\u4E0D\u662F RAR \u6A94\u6578\u3002">E \u672A\u5B8C\u6210\u6708\u4EFD <strong class="mono">${c(i.embedIncomplete)}</strong></span>
      <span>\u7E3D\u6708\u4EFD <strong class="mono">${c(n.size)}</strong></span>
    </div>
    <div class="index-month-are-key processing-timeline-legend" aria-label="R\uFF0FE \u968E\u6BB5\u5716\u4F8B">
      <span class="processing-timeline-legend-label">04 \u6708\u4EFD\uFF08\u672C\u6B21 run\uFF09</span>
      <span><i class="is-reuse"></i>R \xB7 \u672C\u6B21\u6CBF\u7528\u65E2\u6709\u5411\u91CF</span>
      <span><i class="is-embed"></i>E \xB7 \u672C\u6B21\u65B0 embedding</span>
    </div>
    <div class="index-month-are-key processing-timeline-legend" aria-label="\u7D22\u5F15\u6708\u4EFD\u72C0\u614B\u5716\u4F8B">
      <span class="processing-timeline-legend-label">\u72C0\u614B</span>
      <span><i class="processing-timeline-swatch is-solid-state"></i>\u5B8C\u6210</span>
      <span><i class="processing-timeline-swatch is-hollow-state"></i>\u672A\u5B8C\u6210\uFF08\u672A\u5B8C\u6210\u5340\u6BB5 25% \u6DFA\u8272\uFF09</span>
      <span><i class="processing-timeline-swatch is-progress-state"></i>\u57F7\u884C\u4E2D\uFF08\u9032\u5EA6\u689D\uFF09</span>
      <span><i class="processing-timeline-swatch is-empty"></i>\u7121\u8CC7\u6599\uFF08\u7A7A\u5FC3\uFF09</span>
    </div>
    <div class="index-month-are-key processing-timeline-legend" aria-label="\u7D22\u5F15\u6708\u4EFD\u6846\u7DDA\u5716\u4F8B">
      <span class="processing-timeline-legend-label">\u6846\u7DDA</span>
      <span><i class="processing-timeline-swatch is-current-frame"></i>\u76EE\u524D\u7D22\u5F15\u6708\u4EFD\uFF08\u5BE6\u7DDA\uFF09</span>
    </div>
    <div class="judgment-months-scroll">
      <table class="judgment-months-table index-months-table">
        <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(p,m)=>`<th scope="col">${m+1}</th>`).join("")}</tr></thead>
        <tbody>${l}</tbody>
      </table>
    </div>
    <p class="judgment-months-hint">\u6BCF\u683C\u7531\u5DE6\u81F3\u53F3\u70BA R\uFF08\u672C\u6B21\u6CBF\u7528\u65E2\u6709\u5411\u91CF\uFF09\u3001E\uFF08\u672C\u6B21\u91CD\u65B0\u8A08\u7B97 embedding\uFF09\uFF0C\u5169\u683C\u90FD\u662F\u672C\u6B21 run \u7684\u9032\u5EA6\uFF1B\u5B8C\u6210\u70BA\u5BE6\u5FC3\uFF1B\u672A\u5B8C\u6210\u6642\u5DF2\u5B8C\u6210\u6BD4\u4F8B\u70BA\u5BE6\u8272\u3001\u5269\u9918\u5340\u6BB5\u70BA\u540C\u8272 25% \u6DFA\u8272\uFF0C\u56E0\u6B64 0% \u6642\u6574\u683C\u90FD\u662F\u6DFA\u8272\uFF1B\u7121\u8CC7\u6599\u624D\u662F\u6DE1\u8272\u7A7A\u5FC3\u3002\u6700\u65B0 archive \u5DF2\u88AB active collection \u5B8C\u6574\u8986\u84CB\uFF08\u7121 E backlog\uFF09\u7684\u672A\u8B8A\u66F4\u6708\u4EFD\uFF0CE \u53EF\u4F7F\u7528 active \u8986\u84CB\u986F\u793A\u5B8C\u6210\uFF1BR \u4E00\u5F8B\u4F7F\u7528\u672C\u6B21 run \u7684 processed\uFF0Ftotal\uFF0C\u5C1A\u672A\u6383\u5230\u7684\u5F8C\u7E8C\u6708\u4EFD\u7DAD\u6301 25% \u6DFA\u8272\u3002\u4ECD\u6709 E backlog \u7684\u6708\u4EFD\uFF0CR\uFF0FE \u90FD\u4F7F\u7528\u672C\u6B21 run \u7684 processed\uFF0Ftotal\u3002E \u7121 backlog \u6642\u82E5\u986F\u793A\u5BE6\u5FC3\uFF0Ctooltip \u6703\u6A19\u793A\u4E0D\u9700\u65B0 embedding\u300203 \u8907\u88FD\u53EF\u91CD\u7528\u5411\u91CF\u662F\u5168\u57DF points \u6E96\u5099\u968E\u6BB5\uFF0C\u4E0D\u6703\u91CD\u8907\u756B\u6210\u6708\u4EFD\u5206\u683C\uFF1BR \u662F 04 \u9010\u6708\u6383\u63CF\u9032\u5EA6\u3002summary \u8207\u65B9\u584A\u4F7F\u7528\u540C\u4E00\u4EFD\u72C0\u614B\uFF0Csidebar \u66F4\u65B0 badge \u53E6\u4EE5 E backlog \u6708\u4EFD\u8A08\u3002\u540C\u4E00\u6708\u4EFD\u53EF\u80FD\u6709\u591A\u500B archive\uFF0CR \u4F7F\u7528\u8F03\u820A\u7684\u57FA\u7DDA archive\uFF0CE \u4F7F\u7528\u540D\u7A31\u4E2D\u66F4\u65B0\u65E5\u671F\u6700\u65B0\u7684 archive\uFF1B\u65B0\u820A archive \u4E0D\u6703\u76F8\u52A0\u3002E \u5B8C\u6210\uFF0F\u672A\u5B8C\u6210\u4EE5\u6708\u4EFD\u8A08\uFF0C\u4E0D\u662F RAR \u6A94\u6578\u3002${ud(e)}\u7DA0\u6846\u53EA\u6A19\u793A\u76EE\u524D\u6279\u6B21\u6240\u5728\u6708\u4EFD\u3002\u76EE\u524D\u7D22\u5F15\u6708\u4EFD\u4EE5\u5BE6\u7DDA\u5916\u6846\u6A19\u793A\uFF0Cpadding \u4E0D\u4F7F\u7528\u72C0\u614B\u5E95\u8272\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B R\uFF0FE \u9032\u5EA6\u8207\u76EE\u524D\u6848\u865F\u3002</p>
  </div>`}function rf(e){let t=e.import_timeline||{},a=Array.isArray(t.months)?t.months:[];if(!a.length)return`<section class="report-card processing-card import-files-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("table",14)}\u532F\u5165\u6A94\u6848\u6642\u9593\u8868</span>
        <span class="badge badge-neutral">\u5C1A\u7121</span>
      </div>
      <div class="processing-workflow-empty">\u5C1A\u672A\u53D6\u5F97\u5224\u6C7A\u4E0B\u8F09 manifest \u6216\u672C\u6A5F\u58D3\u7E2E\u6A94\uFF1B\u57F7\u884C\u5224\u6C7A\u4E0B\u8F09\u5F8C\u6703\u986F\u793A\u6708\u4EFD\u72C0\u614B\u3002</div>
    </section>`;let s=new Map(a.map(b=>[String(b.month),b])),n=[...new Set(a.map(b=>b.year))].sort((b,p)=>p-b),i=["extract","raw_parquet","filter","postgres"],o=t.stage_labels||{},l=n.map(b=>{let p=Array.from({length:12},(m,y)=>{let _=y+1,x=`${b}${String(_).padStart(2,"0")}`,L=s.get(x);return mo({month:L,year:b,monthNo:_,stageOrder:i,stageLabels:o,stageStatuses:L?.import_stages||{},stageProgress:L?.import_stage_progress||{},overall:L?.import_overall||"empty",active:!!L?.active,processing:String(L?.month||"")===String(t.processing_month||""),workflowForStage:()=>"judgment_import",variant:"import"})}).join("");return`<tr><th scope="row">${r(b)}</th>${p}</tr>`}).join(""),d=t.summary||{},u=t.stage_summary||{},v=a.find(b=>b.active),h=v?`<div class="index-current-row">${nd({activeMonth:t.active_month||String(v.month||""),activeArchive:t.active_archive||v.active_archive||"",activePhase:t.active_phase||"",processingMonth:t.processing_month||"",processingArchive:t.processing_archive||"",stageLabels:o})}</div>`:"";return`<section class="report-card processing-card import-files-card" data-import-timeline="judgment">
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${f("table",14)}\u532F\u5165\u6A94\u6848\u6642\u9593\u8868</span>
      ${xg(t,a,u,d)}
    </div>
    ${h}
    <div class="judgment-months index-months">
      <div class="index-month-are-key processing-timeline-legend" aria-label="\u968E\u6BB5\u984F\u8272\u5716\u4F8B">
        <span class="processing-timeline-legend-label">\u968E\u6BB5</span>
        <span><i class="processing-timeline-swatch is-extract"></i>RAR \u6AA2\u67E5\uFF0F\u89E3\u58D3\u7E2E</span>
        <span><i class="processing-timeline-swatch is-raw-parquet"></i>\u539F\u59CB\u8CC7\u6599\u6AA2\u67E5\uFF0FParquet \u5099\u4EFD</span>
        <span><i class="processing-timeline-swatch is-filter"></i>\u91D1\u878D\u6CD5\u898F\u7BE9\u9078</span>
        <span><i class="processing-timeline-swatch is-postgres"></i>PostgreSQL metadata</span>
      </div>
      <div class="index-month-are-key processing-timeline-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
        <span class="processing-timeline-legend-label">\u72C0\u614B</span>
        <span><i class="processing-timeline-swatch is-solid-state"></i>\u5B8C\u6210</span>
        <span><i class="processing-timeline-swatch is-pending-state"></i>\u5F85\u66F4\u65B0\uFF08\u6DFA\u8272\uFF09</span>
        <span><i class="processing-timeline-swatch is-hollow-state"></i>\u672A\u5B8C\u6210\uFF0825% \u6DFA\u8272\uFF09</span>
        <span><i class="processing-timeline-swatch is-progress-state"></i>\u57F7\u884C\u4E2D\uFF08\u9032\u5EA6\u689D\uFF09</span>
        <span><i class="processing-timeline-swatch is-empty"></i>\u7121\u8CC7\u6599</span>
      </div>
      <div class="index-month-are-key processing-timeline-legend" aria-label="\u6846\u7DDA\u5716\u4F8B">
        <span class="processing-timeline-legend-label">\u6846\u7DDA</span>
        <span><i class="processing-timeline-swatch is-current-frame"></i>\u76EE\u524D\u532F\u5165\uFF08\u5BE6\u7DDA\uFF09</span>
        <span><i class="processing-timeline-swatch is-processing-frame"></i>\u5BE6\u969B\u8655\u7406\uFF08\u865B\u7DDA\uFF09</span>
      </div>
      <div class="judgment-months-scroll">
        <table class="judgment-months-table import-months-table index-months-table processing-months-table">
          <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(b,p)=>`<th scope="col">${p+1}</th>`).join("")}</tr></thead>
          <tbody>${l}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">\u6BCF\u683C\u7531\u5DE6\u81F3\u53F3\uFF1ARAR \u6AA2\u67E5\uFF0F\u89E3\u58D3\u7E2E\u3001\u539F\u59CB\u8CC7\u6599\u6AA2\u67E5\uFF0FParquet \u5099\u4EFD\u3001\u91D1\u878D\u6CD5\u898F\u7BE9\u9078\u3001PostgreSQL metadata\u3002\u5BE6\u5FC3\u65B9\u584A\u8868\u793A\u5B8C\u6210\uFF1B\u6709\u5F85\u66F4\u65B0\u6A94\u6848\u6642\uFF0C\u5C1A\u672A\u91CD\u505A\u7684\u56DB\u500B\u968E\u6BB5\u65B9\u683C\u4EE5\u6DFA\u6A58\uFF0F\u6DFA\u7D05\uFF0F\u6DFA\u7D2B\uFF0F\u6DFA\u85CD\u8868\u793A\uFF0C\u5B8C\u6210\u5F8C\u8F49\u70BA\u5BE6\u5FC3\u6DF1\u8272\uFF1B\u5C1A\u672A\u5B8C\u6210\u968E\u6BB5\u4EE5 25% \u6DFA\u8272\u8868\u793A\uFF1B\u57F7\u884C\u4E2D\u7684\u65B9\u584A\u4EE5\u5B8C\u6210\u8272\u5782\u76F4\u9032\u5EA6\u689D\u586B\u5145\uFF0C\u672A\u5B8C\u6210\u5340\u6BB5\u7DAD\u6301 25% \u6DFA\u8272\uFF1B\u6DE1\u8272\u7A7A\u5FC3\u65B9\u584A\u8868\u793A\u7121\u8CC7\u6599\u3002\u539F\u59CB\u8CC7\u6599\u968E\u6BB5\u6703\u5148\u6AA2\u67E5\u65E2\u6709 Parquet\uFF0C\u53EF\u6CBF\u7528\u6642\u4E0D\u91CD\u65B0\u5099\u4EFD\uFF1B\u7F3A\u5C11\u6642\u6703\u986F\u793A\u300C\u5EFA\u7ACB YYYY-MM \u5099\u4EFD\u300D\uFF0C\u5B8C\u6210\u5F8C\u986F\u793A\u300C\u5DF2\u5EFA\u7ACB\u5099\u4EFD\u300D\u3002\u7BE9\u9078\u8207 PostgreSQL \u968E\u6BB5\u6703\u986F\u793A\u76EE\u524D\u8655\u7406\u7684\u6708\u4EFD\u8207 archive\u3002\u5BE6\u7DDA\u6846\u6A19\u793A\u76EE\u524D\u532F\u5165\u6708\u4EFD\uFF1B\u82E5\u5BE6\u969B\u8655\u7406\u7684\u662F\u8F03\u820A\u6708\u4EFD\uFF0C\u8A72\u6708\u53E6\u4EE5\u865B\u7DDA\u6846\u6A19\u793A\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u56DB\u500B\u968E\u6BB5\u7684\u72C0\u614B\u3001\u672C\u6A5F\u58D3\u7E2E\u6A94\u8207\u5DF2\u532F\u5165\u6A94\u540D\u3002</p>
    </div>
  </section>`}function md(e,t,a){let n=[t.run_id||e.active_run?.id||e.last_run?.id||"",t.version_id??"",t.collection||"",t.started_at||""].join("|"),i=Date.now(),o=Gc.get(n);if(!o){let b=Date.parse(t.started_at||""),p=Date.parse(t.finished_at||""),m=Date.parse(t.updated_at||"");t.run_status!=="running"&&Number.isFinite(b)&&(Number.isFinite(p)||Number.isFinite(m))?o={at:b,indexed:0}:o={at:i,indexed:Math.max(0,a)},Gc.set(n,o)}let l=Date.parse(t.finished_at||""),d=Date.parse(t.updated_at||""),u=t.run_status==="running"?i:Number.isFinite(l)?l:Number.isFinite(d)?d:i,v=Math.max(0,(u-Number(o.at||0))/1e3),h=Math.max(0,Number(a)-Number(o.indexed||0));return v<=0||h<=0?0:h/v}function ys(e){let t=Number(e);return!Number.isFinite(t)||t<0?"\u2014":t>=36e5?gd(t):Se(t)}function gd(e){if(!Number.isFinite(e)||e<0)return"\u2014";let t=Math.max(0,Math.round(e/1e3)),a=Math.floor(t/3600),s=Math.floor(t%3600/60),n=t%60,i=String(n).padStart(2,"0");return a>0?`${a}h ${String(s).padStart(2,"0")}m ${i}s`:s>0?`${s}m ${i}s`:`${n}s`}function fd(e,t,a,s){let n=Date.parse(e.started_at||"");if(!Number.isFinite(n))return{elapsedMs:null,estimatedTotalMs:null,remainingMs:null,remainingCount:null};let i=e.run_status==="running",o=Date.parse(e.finished_at||""),l=Date.parse(e.updated_at||""),d=i?Date.now():Number.isFinite(o)?o:Number.isFinite(l)?l:Date.now(),u=Math.max(0,d-n),v=Number(a),h=Number(t);if(!Number.isFinite(v)||v<=0)return{elapsedMs:u,estimatedTotalMs:null,remainingMs:null,remainingCount:null};let b=Math.max(0,v-Math.max(0,Number.isFinite(h)?h:0));if(b<=0)return{elapsedMs:u,estimatedTotalMs:u,remainingMs:0,remainingCount:0};if(!i||s<=0)return{elapsedMs:u,estimatedTotalMs:null,remainingMs:null,remainingCount:b};let p=b/s*1e3;return{elapsedMs:u,estimatedTotalMs:u+p,remainingMs:p,remainingCount:b}}function of(e){let t=e.index_runtime||{};if(!t.available)return"";let a=!!t.coverage_only,s=ud(t),n=t.current||{},i=t.summary||{},o=Number(i.indexed??n.indexed??0),l=a?0:md(e,t,o),d=tf(t),u=a?null:fd(t,o,i.total,l),v=u?.remainingCount>0?`\u8207\u5269\u9918 ${c(u.remainingCount)} \u7B46`:"",h=l>0?`\u4F9D\u672C\u6B21\u5E73\u5747 ${l.toFixed(1)} \u7B46/\u79D2${v}\u4F30\u7B97\uFF1B\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u91CD\u65B0\u8A08\u6642\u3002\u5BE6\u969B\u901F\u5EA6\u6703\u96A8 embedding \u8207\u6279\u6B21\u5927\u5C0F\u8B8A\u52D5\u3002`:"\u5C1A\u7121\u8DB3\u5920\u7684\u672C\u9801\u89C0\u5BDF\u8CC7\u6599\u53EF\u4F30\u7B97\uFF1B\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u91CD\u65B0\u8A08\u6642\u3002",b=w=>r(gd(u?u[w]:null)),p=`<div class="index-runtime-metrics">
    <span class="index-runtime-metric" title="\u5DF2\u5B8C\u6210\u7D22\u5F15\u7684\u6708\u4EFD\u6578\uFF1B\u76EE\u524D\u8655\u7406\u4E2D\u7684\u6708\u4EFD\u4E0D\u5217\u5165\uFF0C\u7E3D\u6578\u70BA\u7D22\u5F15\u7BC4\u570D\u5167\u7684\u6709\u6548\u6708\u4EFD\u3002">
      <span>\u5DF2\u8655\u7406\u6708\u4EFD</span>
      <strong>${c(d.completed)} / ${c(d.total)}</strong>
    </span>
    <span class="index-runtime-metric" title="\u5DF2\u7D22\u5F15\u7B46\u6578 / \u7D22\u5F15\u7BC4\u570D\u7E3D\u7B46\u6578\u3002">
      <span>\u5DF2\u8655\u7406\u7B46\u6578</span>
      <strong>${c(o)} / ${c(i.total)}</strong>
    </span>
    <span class="index-runtime-metric" title="\u81EA\u672C\u6B21\u9801\u9762\u958B\u59CB\u89C0\u5BDF\u7684\u7D2F\u8A08\u5E73\u5747\uFF1B\u4E2D\u9014\u52A0\u5165\u4EE5\u9996\u6B21\u89C0\u5BDF\u6642\u9593\u8207\u7B46\u6578\u70BA\u57FA\u6E96\u3002\u5F8C\u6BB5\u82E5\u4EE5\u65B0 embedding \u70BA\u4E3B\uFF0C\u901F\u5EA6\u6703\u4E0B\u964D\u3002">
      <span>\u672C\u6B21\u5E73\u5747</span>
      <strong>${l>0?`${l.toFixed(1)} \u7B46/\u79D2`:"\u2014"}</strong>
    </span>
    <span class="index-runtime-metric" title="\u81EA\u672C\u6B21\u7D22\u5F15 run \u958B\u59CB\u6642\u9593 ${r(we(t.started_at))} \u8D77\u7B97\uFF1B\u4E2D\u9014\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u91CD\u65B0\u8A08\u6642\u3002">
      <span>Elapsed Time</span>
      <strong>${b("elapsedMs")}</strong>
    </span>
    <span class="index-runtime-metric" title="Elapsed Time \u52A0\u4E0A\u4F9D\u5269\u9918\u4EF6\u6578\u8207\u672C\u6B21\u5E73\u5747\u901F\u5EA6\u4F30\u7B97\u7684\u5269\u9918\u6642\u9593\uFF1B\u505C\u6B62\u5F8C\u91CD\u65B0\u57F7\u884C\u6703\u5F9E 0 \u91CD\u65B0\u8A08\u6642\u3002">
      <span>Estimated Total</span>
      <strong>${b("estimatedTotalMs")}</strong>
    </span>
    <span class="index-runtime-metric" title="${r(h)}">
      <span>Time Remaining</span>
      <strong>${b("remainingMs")}</strong>
    </span>
  </div>`,m=t.run_status==="running"?n.preparing?"\u6E96\u5099\u4E2D":"\u76EE\u524D\u8655\u7406":"\u6700\u5F8C\u8655\u7406",y=!!n.preparing&&t.scan_order==="issue_month",_=t.copy||{},x=Number(_.total)>0?`\u8907\u88FD ${c(_.copied)} / ${c(_.total)} points`:"\u5EFA\u7ACB\u65B0\u7248\u672C collection",L=y?`<div class="index-current-row">
        <span class="badge badge-info" title="${r(s)}">${f("activity",11)}\u6E96\u5099\u4E2D</span>
        <span class="index-current-copy">${r(x)}\uFF1B\u7248\u672C\u6E96\u5099\u5B8C\u6210\u5F8C\u6703\u5F9E\u6700\u820A\u6708\u4EFD\u958B\u59CB\u7D22\u5F15\uFF0C\u7B2C\u4E00\u6279\u958B\u59CB\u524D\u4E0D\u6A19\u793A\u76EE\u524D\u6708\u4EFD\u3002</span>
      </div>`:n.jid?`<div class="index-current-row">
        <span class="badge badge-info" title="${r(s)}">${f("activity",11)}${m}</span>
        <strong class="mono">${r(Lr(n.month))}</strong>
        <span class="mono">${r(n.archive||"\u2014")}</span>
        ${n.preparing?"":ef(n,t.run_status==="running")}
        <span class="mono">${r(n.jid||"\u2014")}</span>
        <span class="index-current-copy">${r([n.court,n.title].filter(Boolean).join(" \xB7 ")||"\u2014")}</span>
        <span class="faint">${n.preparing?"\u6E96\u5099\u4E2D":`\u6279\u6B21 ${c(n.batch_size)} \u7B46`}</span>
      </div>`:"";return`<section class="report-card processing-card index-files-card">
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${f("table",14)}04 \u91D1\u878D\u5224\u6C7A\u5411\u91CF\u7D22\u5F15 \xB7 \u6708\u4EFD R\uFF0FE</span>
      ${p}
    </div>
    ${t.error?`<div class="processing-update-notice index-runtime-error">${f("alert",13)}<span>${r(t.error)}</span></div>`:""}
    <div class="index-runtime-summary">
      <span>\u7248\u672C <strong class="mono">v${r(t.version_id??"\u2014")}</strong></span>
      <span>Collection <code>${r(t.collection||"\u2014")}</code></span>
      <span>\u6A21\u5F0F <strong>${r(t.build_mode||"\u2014")}</strong></span>
      <span>\u6383\u63CF\u9806\u5E8F <strong>${r(t.scan_order==="issue_month"?"\u6708\u4EFD\uFF08\u820A\u2192\u65B0\uFF09":"ID\uFF08\u820A run\uFF09")}</strong></span>
      ${a?"":`<span>\u91CD\u7528 <strong class="mono">${c(i.reused)}</strong></span>
            <span>\u65B0 embedding <strong class="mono">${c(i.embedded)}</strong></span>`}
    </div>
    ${L}
    ${nf(t)}
    ${a?'<p class="judgment-months-hint index-coverage-note">\u76EE\u524D\u6C92\u6709\u672C\u6B21\u7D22\u5F15 run\uFF1BR\uFF0FE \u6642\u9593\u8868\u6703\u5728\u7248\u672C\u5EFA\u7F6E\u958B\u59CB\u5F8C\u986F\u793A\u672C\u6B21\u9032\u5EA6\u3002</p>':""}
  </section>`}function lf(e={}){let{storage:t,loading:a,error:s}=e;if(s)return`<section class="report-card processing-card index-storage-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("database",14)}Qdrant \u5132\u5B58\u4F4D\u7F6E</span>
        <button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-index-storage">${f("refresh",12)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      <div class="processing-workflow-empty">${r(s)}</div>
    </section>`;if(!t)return`<section class="report-card processing-card index-storage-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("database",14)}Qdrant \u5132\u5B58\u4F4D\u7F6E</span>
        <span class="badge badge-neutral">${a?"\u8B80\u53D6\u4E2D":"\u5C1A\u7121"}</span>
      </div>
      <div class="processing-workflow-empty">${a?"\u6B63\u5728\u53D6\u5F97 Docker \u5BB9\u5668\u8207 volume \u8CC7\u8A0A\u2026":"\u5207\u63DB\u5230\u6B64\u6D41\u7A0B\u5F8C\u6703\u8B80\u53D6 Qdrant \u5BB9\u5668\u8207 volume \u8CC7\u8A0A\u3002"}</div>
    </section>`;let n=t.qdrant_storage||{},o=(Array.isArray(t.databases)?t.databases:[]).find(v=>v.id==="qdrant")||{},l=n.volume_bytes??o.volume_bytes??null,d=n.points_count??o.points_count,u=n.segments_count??o.segments_count;return`<section class="report-card processing-card index-storage-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("database",14)}Qdrant \u5132\u5B58\u4F4D\u7F6E</span>
      <button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-index-storage">${f("refresh",12)}<span>\u91CD\u65B0\u6574\u7406</span></button>
    </div>
    <div class="index-storage-grid">
      <span>Docker \u4E3B\u6A5F</span><strong>${r(n.host||"\u2014")} <span class="faint">(${r(n.docker_context||"default")})</span></strong>
      <span>Container</span><strong class="mono">${r(n.container||"judgment-qdrant")} \xB7 ${r(n.container_state||"unknown")}</strong>
      <span>Image</span><strong class="mono">${r(n.image||"\u2014")}</strong>
      <span>\u5BB9\u5668\u5167\u8DEF\u5F91</span><strong class="mono">${r(n.container_path||"\u2014")}</strong>
      <span>Docker volume</span><strong class="mono">${r(n.volume_name||"\u2014")}</strong>
      <span>Volume \u5BB9\u91CF</span><strong class="mono">${Ie(l)}${n.volume_size?` \xB7 ${r(n.volume_size)}`:""}</strong>
      <span>Volume \u4F86\u6E90\u8DEF\u5F91</span><strong class="mono index-storage-path">${r(n.host_path||"\u2014")}</strong>
      <span>Collection</span><strong class="mono">${r(n.collection||o.collection||"\u2014")}</strong>
      <span>Alias</span><strong class="mono">${r(n.alias||"\u2014")}</strong>
      <span>Points\uFF0FSegments</span><strong class="mono">${c(d)} / ${c(u)}</strong>
    </div>
    <div class="index-runtime-foot">\u8CC7\u6599\u6642\u9593 ${r(we(t.checked_at))}</div>
  </section>`}function bo({badge:e="",lead:t="",rows:a=[],note:s=""}){return`<section class="report-card processing-card parquet-help-card workflow-help-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("info",14)}\u529F\u80FD\u8AAA\u660E</span>
      ${e?`<span class="badge badge-neutral">${r(e)}</span>`:""}
    </div>
    <div class="parquet-help-body">
      <p class="parquet-help-lead">${t}</p>
      <div class="parquet-help-grid">${a.map(([n,i])=>`<span>${r(n)}</span><strong>${i}</strong>`).join("")}</div>
      ${s?`<p class="parquet-help-note">${s}</p>`:""}
    </div>
  </section>`}function cf(){return bo({badge:"\u552F\u8B80\u532F\u51FA",lead:"\u5C07 PostgreSQL \u76EE\u524D\u6709\u6548\u7684\u5224\u6C7A\uFF08<code>judgment_documents.is_current = true</code>\uFF09\u532F\u51FA\u6210\u7368\u7ACB\u7684 Parquet \u5FEB\u7167\uFF0C\u4F9B\u96E2\u7DDA\u5206\u6790\u3001\u8CC7\u6599\u4EA4\u63DB\u6216\u4FDD\u5B58\u3002",rows:[["\u4F86\u6E90","PostgreSQL <code>judgment_documents</code>\uFF0C\u53EA\u542B\u76EE\u524D\u6709\u6548\u4E14\u5DF2\u547D\u4E2D\u91D1\u878D\u6CD5\u898F\u6E05\u55AE\u7684\u5224\u6C7A\u3002"],["\u8F38\u51FA",'<span class="mono">JUDGMENT_DATA_DIR/parquet/judgments/YYYYMMDD/HHMMSS-xxxxxxxx/judgments.parquet</span>'],["\u9644\u5E36\u6A94",'<span class="mono">\u540C\u76EE\u9304 manifest.json\uFF08\u7B46\u6578\u3001\u6A94\u6848\u5927\u5C0F\u3001\u6B04\u4F4D\u3001\u7522\u751F\u6642\u9593\uFF09</span>'],["\u5167\u5BB9","\u6848\u865F\u3001\u6CD5\u9662\u3001\u6848\u7531\u3001\u5168\u6587\u3001\u547D\u4E2D\u6CD5\u898F\u3001\u5F15\u7528\u3001\u4F86\u6E90\u58D3\u7E2E\u6A94\u8207\u6642\u9593\u6B04\u4F4D\uFF1B<code>citations</code> \u4EE5 JSON \u5B57\u4E32\u4FDD\u5B58\u3002"],["\u8207\u539F\u59CB Parquet","\u8CC7\u6599\u9801\u8207 <code>source=parquet</code> \u4F7F\u7528 <code>parquet/raw_judgments/.../raw.parquet</code>\uFF1B\u672C\u6D41\u7A0B\u7684 <code>parquet/judgments/...</code> \u662F\u53E6\u4E00\u500B\u6B63\u898F\u5316\u5FEB\u7167\u3002"],["\u4E0D\u6703","\u4E0D\u5BEB\u56DE PostgreSQL\u3001\u4E0D\u66F4\u65B0 Qdrant\u3001\u4E0D\u540C\u6B65 IndexedDB\u3001\u4E0D\u522A\u9664\u820A\u5FEB\u7167\uFF1B\u53EA\u532F\u51FA current \u8CC7\u6599\uFF0C\u4E0D\u542B\u6B77\u53F2\u7248\u672C\u3002"],["\u4E2D\u65B7","\u6BCF\u6B21\u57F7\u884C\u5EFA\u7ACB\u65B0\u7684\u5B8C\u6574\u5FEB\u7167\uFF1B\u4E2D\u65B7\u5F8C\u91CD\u65B0\u57F7\u884C\u4E0D\u6703\u7E8C\u5BEB\u540C\u4E00\u500B Parquet \u6A94\u3002"]],note:"\u9069\u5408 DuckDB\u3001pandas\u3001Spark \u7B49\u96E2\u7DDA\u5206\u6790\uFF0C\u6216\u9700\u8981\u56FA\u5B9A\u6642\u9593\u9EDE\u7684\u53EF\u91CD\u73FE\u8CC7\u6599\u5FEB\u7167\u3002\u65E5\u5E38 RAG \u67E5\u8A62\u8207\u8CC7\u6599\u9801\u700F\u89BD\u4E0D\u9700\u8981\u57F7\u884C\u6B64\u6D41\u7A0B\u3002"})}function df(){return bo({badge:"PostgreSQL \u56DE\u586B",lead:"\u5C07\u5224\u6C7A\u7684 <code>court</code> \u8F49\u6210\u6A19\u6E96\u6CD5\u9662\u540D\u7A31\u4E26\u5BEB\u5165 <code>court_normalized</code>\uFF1B\u539F\u59CB <code>court</code> \u6703\u4FDD\u7559\u4F9B\u8FFD\u6EAF\u3002",rows:[["\u8655\u7406\u7BC4\u570D","\u9810\u8A2D\u53EA\u8655\u7406 <code>court_normalized</code> \u70BA\u7A7A\u7684\u8CC7\u6599\uFF1B\u5DF2\u6B63\u898F\u5316\u8CC7\u6599\u6703\u8DF3\u904E\uFF0C\u53EF\u7528 <code>--all</code> \u91CD\u65B0\u8A08\u7B97\u5168\u90E8\u3002"],["\u89E3\u6790\u9806\u5E8F","\u539F\u59CB\u6CD5\u9662\u503C\u958B\u982D\u7B26\u5408\u6A19\u6E96\u540D\u7A31 \u2192 \u5224\u6C7A\u5168\u6587\u524D 8,000 \u5B57\u6700\u65E9\u51FA\u73FE\u7684\u6CD5\u9662 \u2192 \u539F\u59CB\u6CD5\u9662\u503C\u4EFB\u610F\u4F4D\u7F6E\u7684\u6A19\u6E96\u540D\u7A31 \u2192 JID \u5B98\u65B9\u6CD5\u9662\u4EE3\u78BC\u3002"],["\u8F38\u51FA","\u5BEB\u5165 <code>judgment_documents.court_normalized</code>\uFF1B\u4E0D\u4FEE\u6539\u539F\u59CB <code>court</code>\u3001\u5168\u6587\u6216\u5176\u4ED6\u5224\u6C7A\u6B04\u4F4D\u3002"],["\u672A\u89E3\u6790","\u7121\u6CD5\u5224\u65B7\u6642\u4FDD\u7559\u7A7A\u503C\uFF0C\u4E0D\u731C\u6E2C\uFF1B\u6458\u8981\u6703\u5217\u51FA\u672A\u89E3\u6790\u7B46\u6578\u8207\u5E38\u898B\u6A23\u672C\u3002"],["\u5F71\u97FF","\u8CC7\u6599\u9801\u7684\u6CD5\u9662\u4E0B\u62C9\u3001\u7CBE\u78BA\u7BE9\u9078\u3001\u6392\u5E8F\u3001\u7D50\u679C\u6B04\u4F4D\u8207\u5224\u6C7A\u539F\u6587\u4F7F\u7528\u6B63\u898F\u5316\u540D\u7A31\uFF1BAPI \u4ECD\u56DE\u50B3 <code>court_raw</code>\u3002"],["\u4E0D\u6703","\u4E0D\u91CD\u65B0\u532F\u5165\u5224\u6C7A\u3001\u4E0D\u6539\u5168\u6587\u3001\u4E0D\u66F4\u65B0 Qdrant\u3001\u4E0D\u540C\u6B65 IndexedDB\u3001\u4E0D\u522A\u9664\u8CC7\u6599\u3002"],["\u91CD\u8DD1","\u9810\u8A2D\u53EF\u91CD\u8907\u57F7\u884C\uFF1B\u898F\u5247\u66F4\u65B0\u5F8C\u53EF\u7528 <code>--all</code> \u91CD\u7B97\uFF0C\u6216\u5148\u7528 <code>--dry-run</code> \u7D71\u8A08\u3002"]],note:"\u9069\u5408\u5728\u5224\u6C7A\u532F\u5165\u5F8C\u3001\u6CD5\u9662\u540D\u7A31\u898F\u5247\u66F4\u65B0\u5F8C\uFF0C\u6216\u8CC7\u6599\u9801\u6CD5\u9662\u9078\u9805\u51FA\u73FE\u7F3A\u6F0F\u6642\u57F7\u884C\u3002\u7D50\u679C\u4E5F\u6703\u5BEB\u5165\u6548\u80FD\u7D00\u9304\u3002"})}function uf(){return bo({badge:"\u689D\u6587\u6B77\u53F2\u5EFA\u6A94",lead:"\u70BA\u65E2\u6709\u6CD5\u898F\uFF0F\u547D\u4EE4\u7248\u672C\u5EFA\u7ACB <code>law_article_versions</code> \u6B77\u53F2\u689D\u6587\u5FEB\u7167\u8207 <code>law_article_change_events</code> \u8B8A\u66F4\u7D00\u9304\uFF0C\u8B93\u8CC7\u6599\u9801\u80FD\u5207\u63DB\u6B77\u53F2\u7248\u672C\u4E26\u67E5\u770B\u689D\u6587\u5DEE\u7570\u3002",rows:[["\u4F86\u6E90","PostgreSQL \u6CD5\u898F\u7248\u672C\uFF0C\u4EE5\u53CA <code>LAW_DATA_DIR/raw_parquet</code> \u5167\u5C0D\u61C9\u7684\u539F\u59CB\u6CD5\u898F Parquet \u5FEB\u7167\u3002"],["\u5339\u914D\u65B9\u5F0F","\u4EE5 raw Parquet manifest \u7684 <code>zip_sha256</code>\uFF0F<code>raw_json_sha256</code> \u5C0D\u61C9\u6CD5\u898F\u7248\u672C\uFF0C\u4E0D\u731C\u6E2C\u5167\u5BB9\u3002"],["\u7522\u751F\u5167\u5BB9","<code>article_key</code>\uFF08\u689D\u6587\u985E\u578B\uFF0B\u689D\u865F\uFF09\u3001<code>content_hash</code>\u3001\u689D\u6587\u5168\u6587\u8207\u751F\u6548\u65E5\uFF1B\u8207\u524D\u4E00\u7248\u672C\u6BD4\u8F03\u5F8C\u8A18\u9304 <code>added</code>\uFF0F<code>modified</code>\uFF0F<code>removed</code>\u3002"],["\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB","\u5206\u9801\u4E0A\u65B9\u7684\u552F\u8B80\u6AA2\u67E5\u6703\u8B80\u53D6 <code>law_article_versions</code> \u8207\u539F\u59CB Parquet\uFF0C\u5224\u65B7\u7248\u672C\u662F\u5426\u9700\u8981\u5EFA\u7ACB\u6B77\u53F2\uFF1B\u6AA2\u67E5\u672C\u8EAB\u4E0D\u6703\u4FEE\u6539\u8CC7\u6599\u5EAB\u3002"],["\u53EF\u5EFA\u7ACB","\u627E\u5230\u5C0D\u61C9\u539F\u59CB Parquet \u7684\u7248\u672C\uFF0C\u53EF\u76F4\u63A5\u57F7\u884C\u6B64\u6D41\u7A0B\u5EFA\u7ACB\u689D\u6587\u6B77\u53F2\u3002"],["\u7F3A\u539F\u59CB\u6A94","\u627E\u4E0D\u5230\u539F\u59CB Parquet \u7684\u7248\u672C\u6703\u6A19\u793A\u7121\u6CD5\u5EFA\u7ACB\uFF0C\u9700\u5148\u88DC\u4E0B\u8F09\u6216\u5099\u4EFD\uFF1B\u6B64\u6D41\u7A0B\u6703\u8DF3\u904E\u4E26\u5217\u5728 <code>missing_versions</code>\u3002"],["\u6AA2\u67E5\u7D50\u679C","\u5E74\u4EFD\xD7\u6708\u4EFD\u8868\u986F\u793A\u5DF2\u5EFA\u7ACB\uFF0F\u672A\u5EFA\u7ACB\uFF0F\u90E8\u5206\u5EFA\u7ACB\uFF1B\u4E0B\u65B9\u5217\u51FA\u9700\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C\u3001\u6CD5\u898F\uFF0F\u547D\u4EE4\u3001\u7248\u672C\u65E5\u671F\u8207\u53EF\u5EFA\u7ACB\u72C0\u614B\u3002\u76EE\u524D\u72C0\u614B\u4EE5\u4E0A\u65B9\u300C\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB\u300D\u5361\u7247\u5373\u6642\u986F\u793A\u3002"],["\u8DF3\u904E\u689D\u4EF6","\u5DF2\u6709\u689D\u6587\u5FEB\u7167\u7684\u7248\u672C\u6703\u8DF3\u904E\uFF1B\u627E\u4E0D\u5230\u53EF\u8B80\u539F\u59CB Parquet \u7684\u7248\u672C\u6703\u5217\u5165 <code>missing_versions</code>\uFF0C\u4E0D\u5EFA\u7ACB\u865B\u69CB\u689D\u6587\u3002"],["\u4E0D\u6703","\u4E0D\u4E0B\u8F09\u6CD5\u898F\uFF0F\u547D\u4EE4\u3001\u4E0D\u89E3\u6790\u65B0 ZIP\u3001\u4E0D\u4FEE\u6539 <code>law_documents</code> \u6216\u76EE\u524D\u7248\u672C\u3001\u4E0D\u66F4\u65B0 Qdrant\uFF0FIndexedDB\u3002"],["\u8F38\u51FA\u6458\u8981","\u7248\u672C\u6578\u3001\u8DF3\u904E\u7248\u672C\u6578\u3001\u7F3A\u5C11\u5FEB\u7167\u7248\u672C\u3001\u5BEB\u5165\u689D\u6587\u6578\u8207\u689D\u6587\u8B8A\u66F4\u4E8B\u4EF6\u6578\u3002"],["\u91CD\u8DD1","\u53EF\u91CD\u8907\u57F7\u884C\uFF1B\u5DF2\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C\u4E0D\u6703\u91CD\u8907\u63D2\u5165\u3002"]],note:"\u9069\u5408\u5F9E\u820A\u7248 schema \u5347\u7D1A\u3001\u65E2\u6709\u6CD5\u898F\u7248\u672C\u7F3A\u5C11\u6B77\u53F2\u689D\u6587\uFF0C\u6216\u8CC7\u6599\u9801\u6B77\u53F2\u689D\u6587\u7248\u672C\u8207\u8B8A\u66F4\u7D00\u9304\u4E0D\u5B8C\u6574\u6642\u57F7\u884C\u3002\u57F7\u884C\u524D\u53EF\u5148\u7528\u4E0A\u65B9\u300C\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB\u300D\u78BA\u8A8D\u54EA\u4E9B\u7248\u672C\u53EF\u5EFA\u7ACB\u3001\u54EA\u4E9B\u7F3A\u539F\u59CB\u6A94\u3002"})}function pf(e={}){let t=e.courtCheck,a=!!e.courtCheckLoading,s=e.courtCheckError,n=`<button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-court-check"${a?" disabled":""}>${f("refresh",12)}<span>${a?"\u6AA2\u67E5\u4E2D\u2026":"\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31"}</span></button>`;if(s)return`<section class="report-card processing-card court-check-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${r(s)}</div>
    </section>`;if(!t)return`<section class="report-card processing-card court-check-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${a?'<span class="spinner" aria-hidden="true"></span> \u6B63\u5728\u6AA2\u67E5\u5404\u6708\u4EFD\u6CD5\u9662\u540D\u7A31\u2026':"\u9032\u5165\u6B64\u5206\u9801\u5F8C\u6703\u81EA\u52D5\u6AA2\u67E5\uFF1B\u4E5F\u53EF\u6309\u300C\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31\u300D\u91CD\u65B0\u8B80\u53D6\u3002"}</div>
    </section>`;let i=Array.isArray(t.months)?t.months:[],o=t.summary||{},l=t.totals||{};if(!i.length)return`<section class="report-card processing-card court-check-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">\u76EE\u524D\u6C92\u6709\u53EF\u6AA2\u67E5\u7684\u5224\u6C7A\u8CC7\u6599\u3002</div>
    </section>`;let d={green:"\u5DF2\u6AA2\u67E5",red:"\u9700\u6B63\u898F\u5316\uFF08\u5B8C\u5168\u672A\u6AA2\u67E5\uFF09",gray:"\u9700\u6B63\u898F\u5316"},u=new Map(i.map(b=>[String(b.month),b])),h=[...new Set(i.map(b=>b.year))].sort((b,p)=>p-b).map(b=>{let p=Array.from({length:12},(m,y)=>{let _=y+1,x=`${b}${String(_).padStart(2,"0")}`,L=u.get(x);if(!L)return`<td class="judgment-month is-empty"><span>${_}</span></td>`;let w=d[L.status]?L.status:"red",C=[`${b}-${String(_).padStart(2,"0")}`,d[w],`\u7E3D ${c(L.total)} \u7B46`,`\u5DF2\u6AA2\u67E5 ${c(L.checked)} \u7B46`,`\u672A\u6AA2\u67E5 ${c(L.unchecked)} \u7B46`,L.invalid?`\u7121\u6548\u503C ${c(L.invalid)} \u7B46`:"",`\u6709\u6548 ${Nt(L.percent)}`].filter(Boolean).join(" \xB7 ");return`<td class="judgment-month court-check-month is-${w==="gray"?"red":w}" title="${r(C)}"><span>${_}</span></td>`}).join("");return`<tr><th scope="row">${r(b)}</th>${p}</tr>`}).join("");return`<section class="report-card processing-card court-check-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("search",14)}\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31</span>
      ${n}
    </div>
    <div class="judgment-months">
      <div class="judgment-months-meta">
        <span class="badge badge-ok">\u5DF2\u6AA2\u67E5 ${c(o.green||0)}</span>
        <span class="badge badge-danger">\u9700\u6B63\u898F\u5316 ${c((o.red||0)+(o.gray||0))}</span>
        <span class="muted">\u5171 ${c(i.length)} \u500B\u6708</span>
      </div>
      <div class="index-runtime-summary">
        <span>\u5224\u6C7A\u7E3D\u6578 <strong class="mono">${c(l.total)}</strong></span>
        <span>\u5DF2\u6AA2\u67E5 <strong class="mono">${c(l.checked)}</strong></span>
        <span>\u672A\u6AA2\u67E5 <strong class="mono">${c(l.unchecked)}</strong></span>
        <span>\u7121\u6548\u503C <strong class="mono">${c(l.invalid)}</strong></span>
        <span>\u6709\u6548 <strong class="mono">${c(l.valid)}</strong></span>
      </div>
      <div class="judgment-months-scroll">
        <table class="judgment-months-table court-check-months-table">
          <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(b,p)=>`<th scope="col">${p+1}</th>`).join("")}</tr></thead>
          <tbody>${h}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">\u7DA0\u8272\uFF1A\u5168\u90E8\u5DF2\u6B63\u898F\u5316\uFF1B\u7D05\u8272\uFF1A\u9700\u6B63\u898F\u5316\uFF08\u542B\u5B8C\u5168\u672A\u6AA2\u67E5\u3001\u90E8\u5206\u672A\u6B63\u898F\u5316\u6216\u7121\u6548\u503C\uFF09\uFF1B\u7A7A\u767D\uFF1A\u6C92\u6709\u8A72\u6708\u4EFD\u8CC7\u6599\u3002summary \u7684\u7D05\u8272\u6578\u5B57\u70BA\u9700\u6B63\u898F\u5316\u6708\u4EFD\u6578\uFF1B\u4E0B\u65B9\u660E\u7D30\u4ECD\u4FDD\u7559\u672A\u6AA2\u67E5\u8207\u7121\u6548\u503C\u7B46\u6578\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u8A73\u7D30\u7B46\u6578\u8207\u6709\u6548\u6BD4\u4F8B\u3002</p>
      <div class="index-runtime-foot">\u6AA2\u67E5\u6642\u9593 ${r(we(t.checked_at))} \xB7 \u6A19\u6E96\u6CD5\u9662\u540D\u7A31 ${c(t.canonical_count)} \u500B</div>
    </div>
  </section>`}function mf(e={}){let t=e.lawVersionCheck,a=!!e.lawVersionCheckLoading,s=e.lawVersionCheckError,n=`<button class="btn btn-ghost btn-sm" type="button" data-processing-action="refresh-law-version-check"${a?" disabled":""}>${f("refresh",12)}<span>${a?"\u6AA2\u67E5\u4E2D\u2026":"\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB"}</span></button>`;if(s)return`<section class="report-card processing-card law-version-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${r(s)}</div>
    </section>`;if(!t)return`<section class="report-card processing-card law-version-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">${a?'<span class="spinner" aria-hidden="true"></span> \u6B63\u5728\u6AA2\u67E5\u7248\u672C\u8207\u6B77\u53F2\u689D\u6587\u2026':"\u9032\u5165\u6B64\u5206\u9801\u5F8C\u6703\u81EA\u52D5\u6AA2\u67E5\uFF1B\u4E5F\u53EF\u6309\u300C\u6AA2\u67E5\u662F\u5426\u9700\u5EFA\u7ACB\u300D\u91CD\u65B0\u8B80\u53D6\u3002"}</div>
    </section>`;let i=Array.isArray(t.months)?t.months:[],o=t.summary||{},l=t.totals||{};if(!i.length)return`<section class="report-card processing-card law-version-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
        ${n}
      </div>
      <div class="processing-workflow-empty">\u8CC7\u6599\u5EAB\u76EE\u524D\u6C92\u6709\u6CD5\u898F\uFF0F\u547D\u4EE4\u7248\u672C\u8CC7\u6599\u3002</div>
    </section>`;let d={green:"\u5DF2\u5EFA\u7ACB",red:"\u672A\u5EFA\u7ACB",gray:"\u90E8\u5206\u5EFA\u7ACB"},u=new Map(i.map(W=>[String(W.month),W])),h=[...new Set(i.map(W=>W.year))].sort((W,N)=>N-W).map(W=>{let N=Array.from({length:12},(k,T)=>{let H=T+1,R=`${W}${String(H).padStart(2,"0")}`,D=u.get(R);if(!D)return`<td class="judgment-month is-empty"><span>${H}</span></td>`;let ae=d[D.status]?D.status:"red",ne=[`${W}-${String(H).padStart(2,"0")}`,d[ae],`\u7248\u672C ${c(D.version_count)}\uFF08\u6CD5\u898F ${c(D.law_versions)}\uFF0F\u547D\u4EE4 ${c(D.order_versions)}\uFF09`,`\u5DF2\u5EFA\u7ACB ${c(D.backfilled_count)}`,`\u672A\u5EFA\u7ACB ${c(D.missing_count)}`,`\u9700\u5EFA\u7ACB ${c(D.needs_backfill_count)}\uFF08\u53EF\u5EFA\u7ACB ${c(D.backfillable_count)}\uFF0F\u7F3A\u539F\u59CB\u6A94 ${c(D.blocked_count)}\uFF09`,`\u689D\u6587\u5217 ${c(D.article_rows)} / \u9810\u671F ${c(D.article_count)}`,D.current?"\u76EE\u524D\u7248\u672C":"",D.versions?.length?`\u7248\u672C ${D.versions.map(P=>`#${P.version_id}`).join("\u3001")}`:""].filter(Boolean).join(" \xB7 ");return`<td class="judgment-month law-version-month is-${ae}${D.current?" is-current":""}" title="${r(ne)}"><span>${H}</span></td>`}).join("");return`<tr><th scope="row">${r(W)}</th>${N}</tr>`}).join(""),b={law:"\u6CD5\u898F",order:"\u547D\u4EE4"},p=i.flatMap(W=>(W.versions||[]).filter(N=>N.needs_backfill).map(N=>({...N,month:W.month}))).sort((W,N)=>N.version_id-W.version_id),m=p.slice(0,20),y=m.map(W=>{let N=W.backfillable?"badge-info":W.blocked?"badge-danger":"badge-neutral",k=W.backfillable?"\u53EF\u5EFA\u7ACB":W.blocked?"\u7F3A\u539F\u59CB\u6A94":"\u5F85\u6AA2\u67E5";return`<div class="law-backfill-needed-row">
        <strong class="mono">#${W.version_id}</strong>
        <span class="badge ${N}">${k}</span>
        <span>${r(b[W.source_type]||W.source_type||"\u2014")}</span>
        <span class="mono">${r(W.update_date||W.month||"\u2014")}</span>
        <span class="law-backfill-needed-reason">${r(W.reason||"\u2014")}</span>
      </div>`}).join(""),_=p.length?`<div class="law-backfill-needed">
        <div class="law-backfill-needed-head">\u9700\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C <span class="badge badge-warn">${c(p.length)}</span></div>
        <div class="law-backfill-needed-list">${y}</div>
        ${p.length>m.length?`<div class="law-backfill-needed-more">\u53E6\u6709 ${c(p.length-m.length)} \u500B\u7248\u672C\u672A\u5217\u51FA</div>`:""}
      </div>`:'<div class="law-backfill-needed is-clear">\u76EE\u524D\u6C92\u6709\u9700\u8981\u5EFA\u7ACB\u6B77\u53F2\u7684\u7248\u672C\u3002</div>',x=Number(l.needs_backfill_versions)||0,L=Number(l.backfillable_versions)||0,w=Number(l.blocked_versions)||0,C=Number(l.backfilled_versions)||0,F=Number(l.versions)||0,E=x<=0?"ok":w>0?"danger":"warn",Z=x<=0?"\u4E0D\u9700\u8981\u5EFA\u7ACB":"\u9700\u8981\u5EFA\u7ACB",se=x>0?`\u9700\u8981\u5EFA\u7ACB ${c(x)} \u500B\u7248\u672C\u7684\u689D\u6587\u6B77\u53F2\uFF1A\u53EF\u5EFA\u7ACB ${c(L)}\u3001\u7F3A\u539F\u59CB\u6A94 ${c(w)}\u3002\u5DF2\u6709\u6B77\u53F2\u689D\u6587 ${c(C)} \u500B\u7248\u672C${w>0?"\uFF1B\u7F3A\u539F\u59CB\u6A94\u9700\u5148\u88DC\u4E0B\u8F09\u6216\u5099\u4EFD":""}\u3002`:`\u76EE\u524D ${c(F)} \u500B\u7248\u672C\u90FD\u5DF2\u6709\u6B77\u53F2\u689D\u6587\uFF0C\u4E0D\u9700\u8981\u5EFA\u7ACB\u3002`;return`<section class="report-card processing-card law-version-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("database",14)}\u6AA2\u67E5\u689D\u6587\u6B77\u53F2</span>
      ${n}
    </div>
    <div class="law-version-check-status is-${E}" role="status" aria-live="polite">
      <span class="badge badge-${E}">${Z}</span>
      <span>${r(se)}</span>
    </div>
    <div class="judgment-months">
      <div class="judgment-months-meta">
        <span class="badge badge-ok">\u5DF2\u5EFA\u7ACB ${c(o.green||0)}</span>
        <span class="badge badge-danger">\u672A\u5EFA\u7ACB ${c(o.red||0)}</span>
        <span class="badge badge-neutral">\u90E8\u5206\u5EFA\u7ACB ${c(o.gray||0)}</span>
        <span class="muted">\u5171 ${c(i.length)} \u500B\u6708</span>
      </div>
      <div class="index-runtime-summary">
        <span>\u7248\u672C\u6578 <strong class="mono">${c(l.versions)}</strong></span>
        <span>\u5DF2\u5EFA\u7ACB\u7248\u672C <strong class="mono">${c(l.backfilled_versions)}</strong></span>
        <span>\u672A\u5EFA\u7ACB\u7248\u672C <strong class="mono">${c(l.missing_versions)}</strong></span>
        <span>\u9700\u5EFA\u7ACB\u7248\u672C <strong class="mono">${c(l.needs_backfill_versions)}</strong></span>
        <span>\u53EF\u5EFA\u7ACB <strong class="mono">${c(l.backfillable_versions)}</strong></span>
        <span>\u7F3A\u539F\u59CB\u6A94 <strong class="mono">${c(l.blocked_versions)}</strong></span>
        <span>\u689D\u6587\u5217 <strong class="mono">${c(l.article_rows)}</strong></span>
        <span>\u9810\u671F\u689D\u6587 <strong class="mono">${c(l.article_count)}</strong></span>
        <span>\u6CD5\u898F\u7B46\u6578 <strong class="mono">${c(l.law_count)}</strong></span>
      </div>
      <div class="judgment-months-scroll">
        <table class="judgment-months-table law-version-months-table">
          <thead><tr><th scope="col">\u5E74\u4EFD</th>${Array.from({length:12},(W,N)=>`<th scope="col">${N+1}</th>`).join("")}</tr></thead>
          <tbody>${h}</tbody>
        </table>
      </div>
      <p class="judgment-months-hint">\u7DA0\u8272\uFF1A\u8A72\u6708\u4EFD\u6240\u6709\u7248\u672C\u90FD\u6709\u6B77\u53F2\u689D\u6587\uFF1B\u7D05\u8272\uFF1A\u5B8C\u5168\u672A\u5EFA\u7ACB\uFF1B\u7070\u8272\uFF1A\u90E8\u5206\u7248\u672C\u5DF2\u5EFA\u7ACB\uFF1B\u5916\u6846\uFF1A\u76EE\u524D\u7248\u672C\uFF1B\u7A7A\u767D\uFF1A\u6C92\u6709\u8A72\u6708\u4EFD\u7248\u672C\u3002\u6ED1\u9F20\u79FB\u5230\u6708\u4EFD\u53EF\u67E5\u770B\u7248\u672C\u6578\u3001\u6CD5\u898F\uFF0F\u547D\u4EE4\u6578\u8207\u689D\u6587\u5217\u3002</p>
      ${_}
      <div class="index-runtime-foot">\u6AA2\u67E5\u6642\u9593 ${r(we(t.checked_at))}</div>
    </div>
  </section>`}function gf(){return`<div class="processing-ollama-loading">
    <span class="spinner" aria-hidden="true"></span>
    <span>\u6B63\u5728\u6AA2\u67E5 llama-server \u4E3B\u6A5F\u8207\u6A21\u578B\u2026</span>
  </div>`}function ff(e,t,a){let s=Array.isArray(e?.hosts)?e.hosts:[];if(a&&!s.length)return`${Be({tone:"danger",title:"llama-server \u4E3B\u6A5F\u8B80\u53D6\u5931\u6557",text:r(a.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
    <div class="processing-ollama-empty">
      <button class="btn btn-secondary btn-sm" type="button" data-processing-action="refresh-ollama">
        ${f("refresh",13)}<span>\u91CD\u65B0\u6AA2\u67E5</span>
      </button>
    </div>`;if(!s.length)return t?gf():'<div class="processing-ollama-empty">\u5C1A\u672A\u8A2D\u5B9A llama-server \u4E3B\u6A5F\uFF1B\u8ACB\u5230\u300C\u7CFB\u7D71\u72C0\u614B \u2192 Model Provider\u300D\u65B0\u589E\u4E26\u9023\u63A5\u6A21\u578B\u3002</div>';let n=s.map((o,l)=>{let d=o.status==="operational",u=Array.isArray(o.models)?o.models:[],v=u.length?u.map(b=>`<span class="processing-ollama-model ${d?"is-online":"is-offline"}">${r(b.name||"")}</span>`).join(""):'<span class="processing-ollama-model is-offline">\u6C92\u6709\u53EF\u7528\u6A21\u578B</span>',h=[o.embedding_model?`<span class="processing-ollama-role ${d?"is-online":"is-offline"}">\u5D4C\u5165 \xB7 ${r(o.embedding_model)}</span>`:'<span class="processing-ollama-role is-offline">\u672A\u8A2D\u5B9A\u5D4C\u5165\u6A21\u578B</span>',o.chat_model?`<span class="processing-ollama-role is-offline">\u804A\u5929 \xB7 ${r(o.chat_model)}</span>`:""].filter(Boolean).join("");return`<article class="processing-ollama-host ${d?"is-online":"is-offline"}" data-ollama-host data-host-id="${Number(o.id)}">
        <span class="processing-ollama-handle" aria-hidden="true">${f("grid",14)}</span>
        <span class="processing-ollama-rank">${l+1}</span>
        <div class="processing-ollama-main">
          <div class="processing-ollama-title">
            <strong>${r(o.name||o.base_url||`\u4E3B\u6A5F #${o.id}`)}</strong>
            <span class="processing-ollama-status">${d?"\u53EF\u7528":"\u7121\u6CD5\u9023\u7DDA"}</span>
          </div>
          <span class="processing-ollama-url mono">${r(o.base_url||"\u2014")}</span>
          <div class="processing-ollama-models">${v}</div>
          <div class="processing-ollama-meta">${h}${o.detail?`<span class="processing-ollama-detail">${r(o.detail)}</span>`:""}</div>
        </div>
        <div class="processing-ollama-order">
          <button class="btn btn-ghost btn-sm" type="button"
            data-processing-action="move-ollama-host" data-direction="up"
            data-host-id="${Number(o.id)}"
            title="\u4E0A\u79FB\u512A\u5148\u9806\u5E8F" aria-label="\u4E0A\u79FB ${r(o.name||o.base_url||`\u4E3B\u6A5F #${o.id}`)}" ${l===0?"disabled":""}>\u2191</button>
          <button class="btn btn-ghost btn-sm" type="button"
            data-processing-action="move-ollama-host" data-direction="down"
            data-host-id="${Number(o.id)}"
            title="\u4E0B\u79FB\u512A\u5148\u9806\u5E8F" aria-label="\u4E0B\u79FB ${r(o.name||o.base_url||`\u4E3B\u6A5F #${o.id}`)}" ${l===s.length-1?"disabled":""}>\u2193</button>
        </div>
      </article>`}).join(""),i=s.find(o=>Number(o.id)===Number(e?.active_host_id))?.name||s[0]?.name||s[0]?.base_url||"\u2014";return`<div class="processing-ollama-summary">
      <span>\u5171 ${c(s.length)} \u53F0\u4E3B\u6A5F</span>
      <span>\u7B2C\u4E00\u512A\u5148\uFF1A<strong>${r(i)}</strong></span>
      <span class="muted">${t?"\u91CD\u65B0\u6AA2\u67E5\u4E2D\u2026":"\u6BCF 30 \u79D2\u81EA\u52D5\u6AA2\u67E5"}</span>
    </div>
    <div class="processing-ollama-list" data-ollama-list>${n}</div>
    <p class="processing-ollama-hint">\u62D6\u79FB\u6216\u4F7F\u7528\u7BAD\u982D\u8ABF\u6574 embedding \u512A\u5148\u9806\u5E8F\uFF1B\u76EE\u524D\u4E3B\u6A5F\u7121\u6CD5\u4F7F\u7528\u6642\uFF0C\u6703\u4F9D\u5E8F\u81EA\u52D5\u6539\u7528\u4E0B\u4E00\u53F0\uFF08\u5404\u53F0\u9700\u5177\u5099\u76F8\u540C\u7684 embedding \u6A21\u578B\uFF09\uFF0C\u76F4\u5230\u6709\u4E3B\u6A5F\u56DE\u50B3\u5411\u91CF\u3002</p>`}function bd(e,t={}){let a=e.active_run||null,s=a||e.last_run||null,n=fa===e.id,i=!!a||n,o=Ar[e.id]!==void 0,l=vg.has(e.id),d=qr(e.id),u=!l||!!e.update_available&&!d,h=!!e.can_run&&!i&&u,b=i?"\u6B64\u6D41\u7A0B\u6B63\u5728\u57F7\u884C\u4E2D\u3002":e.can_run?u?"":o?e.update_status?.status==="error"?"\u7248\u672C\u6AA2\u67E5\u5931\u6557\uFF0C\u8ACB\u5148\u6309\u300C\u6AA2\u67E5\u66F4\u65B0\u300D\u3002":e.update_status?.status==="up_to_date"?"\u76EE\u524D\u5DF2\u662F\u6700\u65B0\u7248\u672C\uFF0C\u6C92\u6709\u53EF\u66F4\u65B0\u5167\u5BB9\u3002":"\u8ACB\u5148\u6309\u300C\u6AA2\u67E5\u66F4\u65B0\u300D\uFF0C\u78BA\u8A8D\u662F\u5426\u6709\u65B0\u7248\u3002":"\u76EE\u524D\u672A\u5075\u6E2C\u5230\u53EF\u91CD\u5EFA\u7684\u7D22\u5F15\u5167\u5BB9\u3002":e.start_blocked_reason||"\u76EE\u524D\u6709\u5176\u4ED6\u8655\u7406\u7A0B\u5E8F\u57F7\u884C\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002",p=h?e.id==="legal_index_versions"?"\u7ACB\u5373\u91CD\u5EFA\u6CD5\u898F\uFF0F\u547D\u4EE4\u7D22\u5F15\uFF1B\u5B8C\u6210\u9A57\u8B49\u5F8C\u5207\u63DB alias":e.id==="index_versions"?"\u7ACB\u5373\u5EFA\u7ACB\u6216\u63A5\u7E8C\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\uFF1B\u5B8C\u6210\u9A57\u8B49\u5F8C\u5207\u63DB alias":"\u7ACB\u5373\u66F4\u65B0\uFF1B\u6703\u5148\u6AA2\u67E5\u7248\u672C\u4E26\u8A08\u7B97\u7E3D\u5927\u5C0F\u8207\u9810\u4F30\u6642\u9593":b,m=Array.isArray(e.command)?e.command.join(" "):"",y=d?0:Number(e.update_count)||e.update_available&&Number(e.pending_count)||0,_=e.update_origin||"\u66F4\u65B0\u5075\u6E2C",x=e.update_mechanism||"\u65E2\u6709\u66F4\u65B0\u6AA2\u67E5\u7D00\u9304",L=e.update_message||e.update_status&&e.update_status.message||"\u627E\u5230\u53EF\u66F4\u65B0\u5167\u5BB9\u3002",w=e.update_status&&e.update_status.checked_at?we(e.update_status.checked_at):"",C=e.progress||{},F=Array.isArray(C.stages)?C.stages:[],E=String(C.active_stage||""),Z=F.find(H=>String(H.key||"")===E),se=(e.index_runtime&&e.index_runtime.current?e.index_runtime.current.month:"")||"",W=se?Lr(se):Z&&(Z.label||Z.key)||"",N=n&&!a?"\u555F\u52D5\u4E2D":"\u57F7\u884C\u4E2D",k=`<details class="processing-workflow-details">
      <summary>
        <span class="processing-workflow-details-title">${f(Pg[e.id]||"terminal",14)}\u57F7\u884C\u8CC7\u8A0A</span>
      </summary>
      <div class="processing-workflow-command-grid">
        <span>\u7A0B\u5F0F</span><code>${r(e.program||"\u2014")}</code>
        <span>Shell\uFF0F\u5165\u53E3</span><code>${r(e.script||"\u2014")}</code>
        <span>\u5BE6\u969B\u547D\u4EE4</span><code class="processing-workflow-command">${r(m||"\u2014")}</code>
      </div>
      <div class="side-card-foot">
        \u57F7\u884C\u7D50\u679C\u6703\u5BEB\u5165\u5171\u7528\u8655\u7406\u72C0\u614B\u6A94\uFF0C\u53EF\u5F9E\u8655\u7406\u7E3D\u89BD\u67E5\u770B\u3002
      </div>
    </details>`;return`<div class="processing-workflow-panel">
    ${`<div class="notice notice-info processing-workflow-intro">
      <span class="notice-icon" aria-hidden="true">i</span>
      <div class="notice-body">
        <div class="processing-workflow-intro-head">
          <div>
            <strong>${r(e.label)}</strong>
            <p>${r(e.description||"")}</p>
          </div>
          <span class="badge badge-neutral badge-mono">${r(e.branch||"")}</span>
        </div>
      <div class="processing-workflow-actions">
        ${["law_download","order_download","judgment_download"].includes(e.id)?`<button class="btn btn-secondary btn-sm" type="button"
                data-processing-action="check-updates"
                data-workflow-id="${r(e.id)}"
                ${i?"disabled":""}>
                ${f("refresh",14)}<span>\u6AA2\u67E5\u66F4\u65B0</span>
              </button>`:""}
        <button class="btn btn-primary btn-sm" type="button"
          data-processing-action="run-workflow"
          data-workflow-id="${r(e.id)}"
          ${h?"":"disabled"}
          title="${r(p)}">
          ${i?'<span class="spinner" aria-hidden="true"></span>':f("play",14)}<span>${i?N:"\u66F4\u65B0"}</span>
        </button>
        ${i?`<button class="btn btn-secondary btn-sm processing-stop" type="button"
                data-processing-action="stop">${f("x",14)}<span>\u4E2D\u6B62\u57F7\u884C</span></button>`:""}
        ${e.id==="judgment_download"?`<div class="processing-download-progress" data-judgment-progress hidden>
                <div data-judgment-current>
                  <div class="processing-download-progress-head">
                    <span class="badge badge-info" data-judgment-progress-phase>\u6E96\u5099\u4E2D</span>
                    <strong class="processing-download-progress-month mono" data-judgment-progress-month>\u2014</strong>
                    <span class="processing-download-progress-file mono" data-judgment-progress-filename>\u2014</span>
                  </div>
                  <div class="processing-download-progress-track">
                    <span data-judgment-progress-bar></span>
                  </div>
                  <div class="processing-download-progress-meta">
                    <span data-judgment-progress-percent>\u2014</span>
                    <span data-judgment-progress-size>\u2014</span>
                    <span class="muted" data-judgment-progress-note></span>
                  </div>
                </div>
                <div class="processing-download-active" data-judgment-downloads hidden>
                  <div class="processing-download-active-head">
                    <span>\u540C\u6642\u4E0B\u8F09</span>
                    <span data-judgment-downloads-count>\u2014</span>
                  </div>
                  <div class="processing-download-active-list" data-judgment-downloads-list></div>
                </div>
                <div class="processing-download-run" data-judgment-run hidden>
                  <div class="processing-download-run-head">
                    <span>\u6574\u9AD4\u9032\u5EA6</span>
                    <span><strong data-judgment-run-percent>\u2014</strong> \xB7 <span data-judgment-run-files>\u2014</span></span>
                  </div>
                  <div class="processing-download-progress-track processing-download-run-track">
                    <span data-judgment-run-bar></span>
                  </div>
                  <div class="processing-download-progress-meta">
                    <span data-judgment-run-size>\u2014</span>
                    <span data-judgment-run-elapsed>\u2014</span>
                    <span data-judgment-run-eta>\u2014</span>
                  </div>
                </div>
              </div>`:""}
      </div>
      ${i?`<div class="processing-run-strip" data-processing-run-strip role="status">
              <span class="badge badge-info">${f("activity",11)}${N}</span>
              ${a&&a.id?`<span class="mono">${r(a.id)}</span>`:""}
              ${a&&a.started_at?`<span>\u958B\u59CB ${r(we(a.started_at))}</span>`:""}
              ${W?`<span>\u76EE\u524D\u8655\u7406 <strong class="mono">${r(W)}</strong></span>`:""}
            </div>`:""}

        ${ro.has(e.id)?'<div class="processing-embedding-strip-slot" data-processing-embedding-strip data-preserve-children></div>':""}
        ${e.update_available&&u?`<div class="processing-inline-update" role="status" data-processing-update-notice>
                ${f("refresh",13)}
                <span class="processing-inline-update-copy">
                  <strong>${r(_)}\u5075\u6E2C\u5230\u53EF\u66F4\u65B0\u5167\u5BB9</strong>
                  <small>\u5075\u6E2C\u6A5F\u5236\uFF1A${r(x)}${w?` \xB7 \u6AA2\u67E5\u6642\u9593 ${r(w)}`:""}</small>
                  <span data-processing-update-message>${r(L)}</span>
                </span>
                ${y>0?`<span class="badge badge-warn badge-mono" data-processing-update-count>${f("refresh",10)}${c(y)}</span>`:'<span class="badge badge-warn">\u53EF\u66F4\u65B0</span>'}
              </div>`:""}
        ${k}
      </div>
    </div>`}
    ${["legal_index_versions","law_download","order_download"].includes(e.id)?qg(e.index_timelines,{titleSuffix:e.id==="legal_index_versions"?"\u7D22\u5F15\u7248\u672C\u6642\u9593\u8868":"\u4E0B\u8F09\u6642\u9593\u8868"}):""}
    ${e.id==="normalize_courts"?pf(t):""}
    ${e.id==="backfill_law_articles"?mf(t):""}
    ${Zg(e)}
    ${e.id==="judgment_parquet"?cf():""}
    ${e.id==="normalize_courts"?df():""}
    ${e.id==="backfill_law_articles"?uf():""}
    ${e.id==="judgment_import"?rf(e):""}
    ${e.id==="index_versions"?of(e):""}
    ${e.id==="index_versions"?lf(t):""}
    ${e.id==="judgment_download"?`<section class="report-card processing-card">
            <div class="side-card-head">
              <span class="side-card-title">${f("calendar",14)}\u6708\u4EFD\u4E0B\u8F09\u72C0\u614B</span>
              <button class="btn btn-ghost btn-sm" type="button" title="\u91CD\u65B0\u6383\u63CF raw_rar \u76EE\u9304\u8207\u6708\u4EFD\u72C0\u614B" data-processing-action="refresh-judgment-months">${f("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
            </div>
            <div data-judgment-months-slot data-preserve-children>${fo()}</div>
          </section>`:""}
    <section class="report-card processing-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("history",14)}\u6700\u8FD1\u57F7\u884C</span>
        ${oa(s?.status||"idle")}
      </div>
      ${Dg(s)}
    </section>
    <section class="report-card processing-card">
      <div class="side-card-head">
        <span class="side-card-title">${f("history",14)}\u57F7\u884C\u7D00\u9304</span>
        <span class="badge badge-neutral">\u6700\u8FD1 ${c((e.recent_runs||[]).length)} \u7B46</span>
      </div>
      ${Jg(e.recent_runs)}
    </section>
    ${["law_download","order_download","judgment_download"].includes(e.id)?`<section class="report-card processing-card">
            <div class="side-card-head">
              <span class="side-card-title">${f("search",14)}\u7248\u672C\u6AA2\u67E5\u7D00\u9304</span>
              <span class="badge badge-neutral">\u6700\u8FD1 ${c((e.update_history||[]).length)} \u7B46</span>
            </div>
            ${Vg(e)}
          </section>`:""}
  </div>`}function Sr(e,t,a={},s=new Set){if(t==="overview")return Xc(e,s);let i=(Array.isArray(e.workflows)?e.workflows:[]).find(o=>o.id===t);return i?bd(i,a):Xc(e,s)}async function bf(e){let t=ma(),a=`judgment.processing.slim.${t?"visitor":"admin"}`,s=()=>{try{let $=JSON.parse(window.localStorage.getItem(a)||"null");return!$?.snapshot||!$.snapshot.slim||Date.now()-Number($.saved_at||0)>600*1e3?null:$.snapshot}catch{return null}},n=$=>{if($?.slim)try{window.localStorage.setItem(a,JSON.stringify({snapshot:$,saved_at:Date.now()}))}catch{}};e.innerHTML=`<section class="page processing-page">
    <div class="page-header">
      <div class="processing-page-heading">
        <div class="page-kicker">DATA PIPELINE</div>
        <div class="processing-title-line">
          <h1 class="page-title">\u8CC7\u6599\u8655\u7406</h1>
          <p class="page-subtitle processing-page-subtitle">\u5373\u6642\u8FFD\u8E64\u5224\u6C7A\u3001\u6CD5\u898F\u8207\u547D\u4EE4\u7684\u8655\u7406\u9032\u5EA6\uFF0C\u6AA2\u67E5\u672C\u6A5F\u672A\u8655\u7406\u58D3\u7E2E\u6A94\uFF0C\u4E26\u53EF\u63A5\u7E8C\u7DDA\u4E0A\u8CC7\u6599\u66F4\u65B0\u3002</p>
        </div>
      </div>
      <div class="page-actions processing-actions">
        ${t?'<span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>':""}
        <button class="btn btn-secondary btn-sm processing-stop" type="button" data-processing-action="stop" id="processing-stop" hidden>
          ${f("x",14)}<span>\u505C\u6B62\u66F4\u65B0</span>
        </button>
      </div>
    </div>
    <section class="status-panel processing-panel" id="processing-root">
      <div class="processing-loading" role="status">
        <span class="spinner" aria-hidden="true"></span>
        <span>\u6B63\u5728\u8B80\u53D6\u8655\u7406\u72C0\u614B\u2026</span>
      </div>
    </section>
  </section>`;let i=e.querySelector(".processing-page"),o=e.querySelector("#processing-root"),l=e.querySelector("#processing-stop"),d=!1,u=document.createElement("div");u.className="processing-stage-tooltip",u.hidden=!0,i.appendChild(u);let v=0;ga=new Map;let h=!1,b=!1,p=!1,m=null,y="",_=pa("processing",Uc,"overview"),x=null,L=!1,w=null,C=null,F=null,E=!1,Z=null,se=0,W=null,N=!1,k=null,T=0,H=null,R=!1,D=null,ae=0,ne=null,P=!1,me=null,le=0,qe=!1,Pe=null,Ee=!1,Je=!1,ye="",ie=new Set,Ne=null,je=null,Le=null,Ge=-1,xe="",I=0,Q=0,J=null,ee=[],Y=()=>({storage:F,loading:E,error:Z,courtCheck:W,courtCheckLoading:N,courtCheckError:k,lawVersionCheck:H,lawVersionCheckLoading:R,lawVersionCheckError:D}),U=()=>{if(_!=="judgment_download")return;let $=o.querySelector(".processing-workflow-panel");if(!$)return;$.querySelectorAll(".judgment-month.is-active").forEach(We=>{We.classList.remove("is-active"),We.removeAttribute("aria-current")});let q=$.querySelector("[data-judgment-progress]");if(!q)return;let G=x?.progress,$e=!!(m?.workflows||[]).find(We=>We.id==="judgment_download")?.active_run;if((!G||G.active===!1)&&!$e){q.hidden=!0,q.classList.remove("is-indeterminate");let We=q.querySelector("[data-judgment-run]");We&&(We.hidden=!0);return}if(q.hidden=!1,!G||G.active===!1){let We=q.querySelector("[data-judgment-progress-phase]");We&&(We.textContent="\u6E96\u5099\u4E2D");let Mt=q.querySelector("[data-judgment-progress-month]");Mt&&(Mt.textContent="\u2014");let it=q.querySelector("[data-judgment-progress-filename]");it&&(it.textContent="\u7B49\u5F85\u4E0B\u8F09\u7A0B\u5E8F\u56DE\u5831\u9032\u5EA6\u2026",it.title=""),q.classList.add("is-indeterminate");let Wt=q.querySelector("[data-judgment-progress-bar]");Wt&&(Wt.style.width="");let Pt=q.querySelector("[data-judgment-progress-percent]");Pt&&(Pt.textContent="\u2014");let At=q.querySelector("[data-judgment-progress-size]");At&&(At.textContent="\u2014");let ca=q.querySelector("[data-judgment-progress-note]");ca&&(ca.textContent="\u5DF2\u555F\u52D5\uFF0C\u7B49\u5F85\u9032\u5EA6\u56DE\u5831");let Kt=q.querySelector("[data-judgment-run]");Kt&&(Kt.hidden=!0);let ta=q.querySelector("[data-judgment-downloads]");ta&&(ta.hidden=!0);let aa=q.querySelector("[data-judgment-current]");aa&&(aa.hidden=!1);return}let re={preparing:"\u6E96\u5099\u4E2D",planning:"\u8A08\u7B97\u5927\u5C0F",scanning:"\u6383\u63CF\u4E2D",checking:"\u6AA2\u67E5\u4E2D",downloading:"\u4E0B\u8F09\u4E2D",saving:"\u5132\u5B58\u4E2D",finalizing:"\u6574\u7406\u4E2D"},he=re[G.phase]||"\u8655\u7406\u4E2D",oe=Array.isArray(G.downloads)?G.downloads:[],be=oe.length>0,Ce=q.querySelector("[data-judgment-current]");Ce&&(Ce.hidden=be);let Ue=q.querySelector("[data-judgment-downloads]");if(Ue){Ue.hidden=!be;let We=q.querySelector("[data-judgment-downloads-count]");We&&(We.textContent=`${c(oe.length)} \u500B\u9032\u884C\u4E2D`);let Mt=q.querySelector("[data-judgment-downloads-list]");Mt&&be&&(Mt.innerHTML=oe.map(it=>{let Wt=re[it.phase]||he||"\u8655\u7406\u4E2D",Pt=Number(it.bytes_written),At=Number(it.total_bytes),ca=Number.isFinite(At)&&At>0,Kt=it.percent,ta=Kt==null||Kt===""?ca&&Number.isFinite(Pt)?Pt/At*100:null:Number(Kt),aa=ta===null||!Number.isFinite(ta),Ua=aa?"\u2014":`${Math.min(100,Math.max(0,ta)).toFixed(ta>=10?0:1)}%`,ha=ca?`${Ie(Pt)} / ${Ie(At)}`:Number.isFinite(Pt)&&Pt>0?Ie(Pt):"\u2014";return`<div class="processing-download-active-item">
              <div class="processing-download-active-line">
                <strong class="mono">${r(it.month||"\u2014")}</strong>
                <span class="processing-download-active-file mono" title="${r(it.filename||"")}">${r(it.filename||"\u2014")}</span>
                <span class="processing-download-active-percent mono">${r(Ua)}</span>
              </div>
              <div class="processing-download-active-track${aa?" is-indeterminate":""}"><span style="width:${aa?"":`${Math.min(100,Math.max(0,ta)).toFixed(1)}%`}"></span></div>
              <div class="processing-download-active-meta">
                <span>${r(Wt)}</span>
                <span>${r(ha)}</span>
              </div>
            </div>`}).join(""))}let Qe=q.querySelector("[data-judgment-progress-phase]");Qe&&(Qe.textContent=he);let ft=G.month||"",Sa=q.querySelector("[data-judgment-progress-month]");Sa&&(Sa.textContent=ft||"\u2014");let xa=G.filename||"",bt=q.querySelector("[data-judgment-progress-filename]");bt&&(bt.textContent=xa||"\u2014",bt.title=xa);let Rt=new Map;for(let We of oe)We.month&&Rt.set(String(We.month),{percent:We.percent,phase:We.phase});ft&&!Rt.has(ft)&&Rt.set(ft,{percent:G.percent,phase:G.phase}),$.querySelectorAll(".judgment-month.is-active").forEach(We=>{We.classList.remove("is-active","is-downloading"),We.removeAttribute("aria-current"),We.style.removeProperty("--month-progress")});for(let[We,Mt]of Rt){let it=$.querySelector(`[data-judgment-month-key="${We}"]`);if(!it)continue;it.classList.add("is-active"),(Mt?.phase==="downloading"||Mt?.phase==="saving")&&it.classList.add("is-downloading"),it.setAttribute("aria-current","true");let Wt=Number(Mt?.percent);Number.isFinite(Wt)&&it.style.setProperty("--month-progress",`${Math.min(100,Math.max(0,Wt)).toFixed(1)}%`)}let ea=Number(G.bytes_written),Na=Number(G.total_bytes),ls=Number.isFinite(Na)&&Na>0,cs=null,ds=G.percent;ds!=null&&ds!==""&&Number.isFinite(Number(ds))?cs=Number(ds):ls&&Number.isFinite(ea)&&(cs=ea/Na*100);let za=cs===null;q.classList.toggle("is-indeterminate",za);let qn=q.querySelector("[data-judgment-progress-bar]");qn&&(qn.style.width=za?"":`${Math.min(100,Math.max(0,cs)).toFixed(1)}%`);let Vs=q.querySelector("[data-judgment-progress-percent]");if(Vs){let We=za?null:Math.min(100,Math.max(0,cs));Vs.textContent=We===null?"\u2014":`${We.toFixed(We>=10?0:1)}%`}let la=q.querySelector("[data-judgment-progress-size]");if(la){let We=Number.isFinite(ea)&&ea>0?Ie(ea):"\u2014";la.textContent=ls?`${We} / ${Ie(Na)}`:We}let Aa=q.querySelector("[data-judgment-progress-note]");if(Aa){let We=[],Mt=Number(G.candidate_index),it=Number(G.candidate_total);Number.isFinite(Mt)&&Mt>0&&Number.isFinite(it)&&it>0&&We.push(`\u7B2C ${c(Mt)} / ${c(it)} \u500B\u6708`),G.fileset_id&&We.push(`fileset ${G.fileset_id}`),G.message&&G.phase!=="downloading"&&We.push(String(G.message)),Aa.textContent=We.join(" \xB7 ")}let Ws=q.querySelector("[data-judgment-run]"),Ks=G.run_files_total!==null&&G.run_files_total!==void 0;if(Ws&&(Ws.hidden=!Ks,Ks)){let We=Number(G.run_files_total)||0,Mt=Number(G.run_files_done)||0,it=G.run_bytes_total===null||G.run_bytes_total===void 0?null:Number(G.run_bytes_total),Wt=Number(G.run_bytes_done)||0,Pt=G.run_percent,At=Pt==null||Pt===""?null:Number(Pt),ca=q.querySelector("[data-judgment-run-bar]");ca&&(ca.style.width=At===null||!Number.isFinite(At)?"":`${Math.min(100,Math.max(0,At)).toFixed(1)}%`);let Kt=q.querySelector("[data-judgment-run-percent]");Kt&&(Kt.textContent=At===null||!Number.isFinite(At)?"\u2014":`${At.toFixed(At>=10?0:1)}%`);let ta=q.querySelector("[data-judgment-run-files]");ta&&(ta.textContent=`${c(Mt)} / ${c(We)} \u500B\u6708`);let aa=q.querySelector("[data-judgment-run-size]"),Ua=G.phase==="planning";aa&&(it!==null&&it>0?aa.textContent=`\u5DF2\u4E0B\u8F09 ${Ie(Wt)} / ${Ie(it)}`:aa.textContent=`\u5DF2\u4E0B\u8F09 ${Ie(Wt)} \xB7 ${Ua?"\u7E3D\u91CF\u8A08\u7B97\u4E2D":"\u7E3D\u91CF\u672A\u77E5"}`);let ha=q.querySelector("[data-judgment-run-elapsed]");ha&&(ha.textContent=`\u5DF2\u82B1 ${vn(G.elapsed_seconds)}`);let Ga=q.querySelector("[data-judgment-run-eta]");if(Ga){let Qa=Number(G.eta_seconds),Qr=Number(G.estimated_total_seconds);Number.isFinite(Qa)&&Qa>=0?Ga.textContent=`\u5269\u9918 ${vn(Qa)} \xB7 \u9810\u4F30\u7E3D\u8A08 ${vn(Qr)}`:Ga.textContent=Ua&&(G.run_bytes_total===null||G.run_bytes_total===void 0)?"\u5269\u9918\u6642\u9593\uFF1A\u8A08\u7B97\u4E2D":"\u5269\u9918\u6642\u9593\uFF1A\u2014"}}},ge=()=>{if(_!=="judgment_download")return;let $=o.querySelector("[data-judgment-months-slot]");if($){let q=Array.isArray(x?.months)?x.months:[];w&&!x?($.innerHTML=Be({tone:"danger",title:"\u6708\u4EFD\u72C0\u614B\u8B80\u53D6\u5931\u6557",text:r(w)}),delete $.dataset.judgmentMonthCount):x?$.dataset.judgmentMonthCount!==String(q.length)?($.innerHTML=Gg(x),$.dataset.judgmentMonthCount=String(q.length)):Qg($,x):($.querySelector(".judgment-months-loading")||($.innerHTML=fo()),delete $.dataset.judgmentMonthCount)}if(x){let q=go(x),G=C!==q.pending;C=q.pending;let ve=(m?.workflows||[]).find(re=>re.id==="judgment_download");ve&&(ve.update_count=q.pending,ve.update_available=q.pending>0);let $e=o.querySelector("[data-processing-update-notice]");if($e)if(q.pending<=0)$e.remove();else{let re=$e.querySelector("[data-processing-update-count]");re&&(re.innerHTML=`${f("refresh",10)}${c(q.pending)}`);let he=$e.querySelector("[data-processing-update-message]");he&&(he.textContent=`\u5224\u6C7A\u5F85\u88DC\u9F4A ${c(q.pending)} \u500B\u6708`)}G&&m&&kr(m)}U()},de=()=>{let $=Array.isArray(ne?.hosts)?ne.hosts:[];return JSON.stringify({loading:!$.length&&P,error:!$.length&&me?me.message||String(me):"",active:ne?.active_host_id??null,hosts:$.map(q=>({id:q.id,name:q.name,url:q.base_url,status:q.status,detail:q.detail,embedding:q.embedding_model,chat:q.chat_model,models:(q.models||[]).map(G=>G.name)}))})},Ye=()=>{let $=o.querySelector("[data-processing-ollama]");if(!$||le)return;let q=de();$.dataset.ollamaSignature!==q&&($.dataset.ollamaSignature=q,$.innerHTML=ff(ne,P,ne?null:me))},ut=()=>{let q=((m?.sections||[]).find(G=>G.key==="legal")?.stages||[]).find(G=>G.key==="legal_qdrant");return no(q?.model?.label||"")},tt=()=>{let $=o.querySelector("[data-processing-embedding-strip]");if(!$)return;let q=Array.isArray(ne?.hosts)?ne.hosts:[],G=[];for(let be of q)if(be.status==="operational")for(let Ce of be.models||[])Array.isArray(Ce.capabilities)&&Ce.capabilities.includes("embedding")&&G.push({hostId:Number(be.id),model:Ce.name,label:no(`${be.name||be.base_url||`\u4E3B\u6A5F ${be.id}`}:${Ce.name}`),baseUrl:be.base_url||""});let ve=ut(),$e=q.find(be=>Number(be.id)===Number(ne?.active_host_id)),re=G.map(be=>{let Ce=be.label===ve;return`<button class="rag-model-button${Ce?" is-active":""}" type="button"
        data-processing-action="select-embedding-model"
        data-host-id="${be.hostId}"
        data-model="${r(be.model)}"
        title="${r(be.label)}"
        aria-pressed="${Ce?"true":"false"}"
        ${Je?"disabled":""}>
        <span class="rag-model-state" aria-hidden="true"></span>
        <span>${r(be.label)}</span>
        ${Ce?'<span class="rag-model-current">\u4F7F\u7528\u4E2D</span>':""}
      </button>`});ve&&!G.some(be=>be.label===ve)&&re.unshift(`<button class="rag-model-button is-active is-static" type="button" aria-pressed="true" disabled>
          <span class="rag-model-state" aria-hidden="true"></span>
          <span>${r(ve)}</span>
          <span class="rag-model-current">\u4F7F\u7528\u4E2D</span>
        </button>`);let he=G.length?`<div class="rag-model-buttons">${re.join("")}</div>`:`<p class="rag-model-empty">${P?"\u8B80\u53D6\u7DDA\u4E0A\u4E3B\u6A5F\u8207 Embedding model\u2026":me?`\u7121\u6CD5\u8B80\u53D6\u7DDA\u4E0A\u4E3B\u6A5F\uFF1A${r(me.message||String(me))}`:"\u76EE\u524D\u6C92\u6709\u53EF\u7528\u7684 Embedding model\u3002"}</p>`,oe=`<div class="processing-embedding-strip rag-model-strip">
      <div class="rag-model-strip-head">
        <span class="rag-model-strip-title">${f("brain",13)} Embedding \u4E3B\u6A5F\uFF0F\u6A21\u578B</span>
        ${$e?.base_url?`<span class="rag-model-strip-base mono">${r($e.base_url)}</span>`:""}
        <span class="rag-model-strip-current">\u76EE\u524D\uFF1A<strong>${r(ve||"\u2014")}</strong></span>
        <button class="btn btn-ghost btn-sm rag-model-refresh" type="button"
          data-processing-action="refresh-embedding-models"
          ${P?"disabled":""}>
          ${f("refresh",12)}<span>\u6AA2\u67E5\u6A21\u578B</span>
        </button>
      </div>
      ${he}
      <p class="rag-model-hint">\u9EDE\u9078 <span class="mono">\u4E3B\u6A5F:\u6A21\u578B</span> \u5207\u63DB Embedding\uFF1B\u9078\u53D6\u5F8C\u6703\u6210\u70BA\u7B2C\u4E00\u512A\u5148\uFF0C\u5176\u4ED6\u4E3B\u6A5F\u4F9D\u5E8F\u4F5C\u70BA\u5099\u63F4\u3002\u5207\u63DB\u6A21\u578B\u5F8C\u65E2\u6709\u7D22\u5F15\u53EF\u80FD\u9700\u8981\u91CD\u5EFA\u3002</p>
    </div>`;$.innerHTML!==oe&&($.innerHTML=oe)},$t=$=>{let q=o.querySelector('[data-import-timeline="judgment"]');if(!q)return;let G=String($?.active_month||""),ve=String($?.processing_month||"");q.querySelectorAll(".processing-month").forEach(Ue=>{let Qe=!!G&&Ue.dataset.month===G;Ue.classList.toggle("is-current",Qe),Ue.classList.toggle("is-processing-current",!!ve&&Ue.dataset.month===ve),Qe?Ue.setAttribute("aria-current","true"):Ue.removeAttribute("aria-current")});let $e=q.querySelector(".index-current-row");if(!G||!$?.active_archive){$e&&$e.remove();return}let re=m?.workflows?.find(Ue=>Ue.id==="judgment_import")?.import_timeline?.stage_labels||{},he=nd({activeMonth:G,activeArchive:$.active_archive,activePhase:$.active_phase||"",processingMonth:$.processing_month||"",processingArchive:$.processing_archive||"",stageLabels:re});if($e){$e.innerHTML=he;return}let oe=document.createElement("div");oe.className="index-current-row",oe.innerHTML=he;let be=q.querySelector(":scope > .side-card-head");if(be){be.insertAdjacentElement("afterend",oe);return}let Ce=q.querySelector(".judgment-months");Ce&&Ce.prepend(oe)},ue=$=>{let q=Number($?.state_mtime_ns);return Number.isFinite(q)?q:-1},Ve=$=>{let q=String($?.active_month||"");return/^\d{6}$/.test(q)?Number(q):-1},lt=$=>{if(!$)return;let q=ue($);if(q>=0&&q<Ge){Le?.active_month&&$t(Le);return}q>=0&&(Ge=q);let G=String($.active_month||"");if(!!($.run_id&&$.run_id===Le?.run_id)&&Ve($)>=0&&Ve($)<Ve(Le)){let $e={...$,active_month:Le.active_month,active_archive:Le.active_archive};Le=$e,$t($e);return}if(!G&&$.run_status==="running"){Le?.active_month&&Le?.run_id===$.run_id?$t(Le):(Le=$,$t($));return}Le=$,$t($)},rt=$=>{let q=$?.active_import;if(q){lt(q);return}Le?.active_month&&$t(Le)},ct=()=>{if(!(h||Ne)){if(t){je=window.setInterval(()=>{h||Zt({silent:!0,cached:!0})},3e4);return}Ne=Dt(["processing","judgment-download","system-usage","ollama","court-check","law-version-check"],($,q)=>{if(!h){if($==="processing"){q?.snapshot?.live?qs(q.snapshot):q?.snapshot?os(q.snapshot,{silent:!0}):Zt({silent:!0,cached:!0});return}if($==="judgment-download"){_==="judgment_download"&&z({quiet:!0,payload:q?.snapshot||null});return}if($==="system-usage"){_==="index_versions"&&K({quiet:!0,force:!0,payload:q?.snapshot||null});return}if($==="ollama"){ro.has(_)&&ze({quiet:!0,payload:q?.snapshot||null});return}if($==="court-check"){_==="normalize_courts"&&te({quiet:!0,force:!0,payload:q?.snapshot||null});return}$==="law-version-check"&&_==="backfill_law_articles"&&fe({quiet:!0,force:!0,payload:q?.snapshot||null})}},{onProgress:($,q)=>{if($!=="processing")return;let G=q?.event;G&&Sn(G)},onError:()=>{m||Zt({silent:!0,cached:!0})}})}},pe=()=>{Ne&&(Ne(),Ne=null)},Ae=async $=>{if(Je)return;let[q,...G]=String($||"").split("|"),ve=Number(q),$e=G.join("|");if(!ve||!$e){tt();return}let re=(ne?.hosts||[]).find(oe=>Number(oe.id)===ve);if(!re){tt();return}let he=no(`${re.name||re.base_url||`\u4E3B\u6A5F ${re.id}`}:${$e}`);if(he===ut()){tt();return}if(!window.confirm(`\u5207\u63DB Embedding \u70BA ${he}\uFF1F

\u5207\u63DB\u6A21\u578B\u5F8C\uFF0C\u65E2\u6709\u6CD5\u898F\uFF0F\u547D\u4EE4\u8207\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u53EF\u80FD\u4E0D\u76F8\u5BB9\uFF0C\u9700\u8981\u91CD\u65B0\u5EFA\u7ACB\u7D22\u5F15\u3002`)){tt();return}Je=!0,tt();try{await B.selectOllamaModel(ve,{model:$e,role:"embedding"});let oe=(ne?.hosts||[]).map(Ce=>Number(Ce.id)),be=[ve,...oe.filter(Ce=>Ce!==ve)];await B.reorderOllamaHosts(be),A(`\u5DF2\u5207\u63DB Embedding \u70BA ${he}\u3002`,"ok",6e3),ne=null,await ze({quiet:!0}),await Zt({silent:!0})}catch(oe){A(oe.message||"\u7121\u6CD5\u5207\u63DB Embedding model\u3002","danger",7e3),await ze({quiet:!0})}finally{Je=!1,tt()}},ze=async({quiet:$=!1,button:q=null,payload:G=null}={})=>{if(!(h||P)){if(t){P=!1,me=new Error("\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B llama-server \u4E3B\u6A5F\u8207\u6A21\u578B\u8A2D\u5B9A\u3002"),Ye(),tt();return}P=!0,me=null,ne||(Ye(),tt()),q&&ke(q,!0,"\u6AA2\u67E5\u4E2D\u2026");try{let ve=G||await B.ollamaHosts();if(h)return;ne=ve}catch(ve){if(h)return;me=ve,$||A(ve.message||"\u7121\u6CD5\u6AA2\u67E5 llama-server \u4E3B\u6A5F\u3002","danger",6e3)}finally{h||(P=!1,q&&ke(q,!1),Ye(),tt())}}},Fe=async $=>{if(Ee)return;let q=(ne?.hosts||[]).map(re=>Number(re.id)),G=$.map(re=>Number(re));if(!G.length||G.length!==q.length||G.every((re,he)=>re===q[he])){Ye();return}Ee=!0;let ve=new Map((ne?.hosts||[]).map(re=>[Number(re.id),re])),$e=G.map(re=>ve.get(re)).filter(Boolean);if(ne&&$e.length===q.length){ne={...ne,hosts:$e,active_host_id:G[0]};let re=o.querySelector("[data-processing-ollama]");re&&(re.dataset.ollamaSignature=""),Ye()}try{await B.reorderOllamaHosts(G),A("\u5DF2\u66F4\u65B0 llama-server \u4E3B\u6A5F\u512A\u5148\u9806\u5E8F\u3002","ok",3500)}catch(re){A(re.message||"\u7121\u6CD5\u66F4\u65B0 llama-server \u4E3B\u6A5F\u512A\u5148\u9806\u5E8F\u3002","danger",6e3),await ze({quiet:!0})}finally{Ee=!1}},zt=()=>{let $=o.querySelector("[data-processing-ollama]");$&&($.dataset.ollamaSignature=""),Ye()},yt=()=>{let $=Pe;if(!$)return;if(o.querySelector(`[data-ollama-host][data-host-id="${$.hostId}"]`)?.classList.remove("is-dragging"),$.captureTarget?.hasPointerCapture?.($.pointerId))try{$.captureTarget.releasePointerCapture($.pointerId)}catch{}document.documentElement.classList.remove("processing-ollama-dragging"),window.removeEventListener("pointermove",kt),window.removeEventListener("pointerup",St),window.removeEventListener("pointercancel",j),Pe=null,le=0},kt=$=>{let q=Pe;if(!q||$.pointerId!==q.pointerId)return;if(!q.dragging){if(Math.hypot($.clientX-q.startX,$.clientY-q.startY)<5)return;q.dragging=!0,le=q.hostId,qe=!1,o.querySelector(`[data-ollama-host][data-host-id="${q.hostId}"]`)?.classList.add("is-dragging"),document.documentElement.classList.add("processing-ollama-dragging")}$.preventDefault();let G=64;$.clientY<G?window.scrollBy(0,-12):$.clientY>window.innerHeight-G&&window.scrollBy(0,12);let ve=o.querySelector("[data-ollama-list]"),$e=document.elementFromPoint($.clientX,$.clientY)?.closest?.("[data-ollama-host]");if(!ve||!$e||!ve.contains($e))return;let re=ve.querySelector(`[data-ollama-host][data-host-id="${q.hostId}"]`);if(!re||re===$e)return;let he=$e.getBoundingClientRect(),oe=$.clientY>he.top+he.height/2;ve.insertBefore(re,oe?$e.nextSibling:$e),qe=!0},St=$=>{let q=Pe;if(!q||$.pointerId!==q.pointerId)return;let G=q.dragging,ve=qe,$e=o.querySelector("[data-ollama-list]"),re=G&&$e?[...$e.querySelectorAll("[data-ollama-host]")].map(he=>Number(he.dataset.hostId)):[];yt(),G&&ve&&re.length&&Fe(re)},j=()=>{let $=!!Pe?.dragging;yt(),$&&zt()},O=$=>{if($.button!==0||$.pointerType==="mouse"&&$.buttons!==1||Ee||Pe)return;let q=$.target.closest("[data-ollama-host]");if(!q||!o.contains(q)||$.target.closest("button")||$.pointerType==="touch"&&!$.target.closest(".processing-ollama-handle"))return;let G=Number(q.dataset.hostId)||0;if(G){$.preventDefault(),le=G,Pe={hostId:G,pointerId:$.pointerId,startX:$.clientX,startY:$.clientY,dragging:!1,captureTarget:q};try{q.setPointerCapture($.pointerId)}catch{}window.addEventListener("pointermove",kt,{passive:!1}),window.addEventListener("pointerup",St),window.addEventListener("pointercancel",j)}},z=async({quiet:$=!1,payload:q=null}={})=>{if(!L){L=!0,!x&&_==="judgment_download"&&ge();try{x=q||await B.judgmentDownloadStatus(),w=null}catch(G){w=G.message||"\u8B80\u53D6\u6708\u4EFD\u72C0\u614B\u5931\u6557\u3002",$||A(w,"danger",7e3)}finally{L=!1,_==="judgment_download"&&ge()}}},K=async({quiet:$=!0,force:q=!1,payload:G=null}={})=>{if(!E){if(t){E=!1,Z=new Error("\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B Qdrant \u5BB9\u5668\u3001volume \u8207\u4E3B\u6A5F\u5132\u5B58\u8CC7\u8A0A\u3002"),_==="index_versions"&&xt();return}if(!(!q&&F&&Date.now()-se<3e4)){E=!0;try{F=G||await B.systemUsage(),Z=null,se=Date.now()}catch(ve){Z=ve.message||"\u7121\u6CD5\u53D6\u5F97 Qdrant \u5BB9\u5668\u8207 volume \u8CC7\u8A0A\u3002",$||A(Z,"danger",7e3)}finally{E=!1,_==="index_versions"&&xt()}}}},te=async({quiet:$=!0,force:q=!1,payload:G=null}={})=>{if(!N&&!(!q&&W&&Date.now()-T<6e4)){N=!0;try{W=G||await B.checkCourts(),k=null,T=Date.now()}catch(ve){k=ve.message||"\u7121\u6CD5\u6AA2\u67E5\u6CD5\u9662\u540D\u7A31\u3002",$||A(k,"danger",7e3)}finally{N=!1,_==="normalize_courts"&&xt()}}},fe=async({quiet:$=!0,force:q=!1,button:G=null,payload:ve=null}={})=>{if(!R&&!(!q&&H&&Date.now()-ae<6e4)){R=!0,G&&ke(G,!0,"\u6AA2\u67E5\u4E2D\u2026");try{if(H=ve||await B.checkLawVersions(),D=null,ae=Date.now(),!$){let $e=H.totals||{},re=Number($e.needs_backfill_versions)||0,he=Number($e.backfillable_versions)||0,oe=Number($e.blocked_versions)||0;re>0?A(`\u6AA2\u67E5\u5B8C\u6210\uFF1A\u9700\u8981\u5EFA\u7ACB ${re} \u500B\u7248\u672C\u7684\u689D\u6587\u6B77\u53F2\uFF08\u53EF\u5EFA\u7ACB ${he}\u3001\u7F3A\u539F\u59CB\u6A94 ${oe}\uFF09\u3002`,oe>0?"danger":"warn",7e3):A(`\u6AA2\u67E5\u5B8C\u6210\uFF1A\u76EE\u524D ${Number($e.versions)||0} \u500B\u7248\u672C\u90FD\u5DF2\u6709\u6B77\u53F2\u689D\u6587\uFF0C\u4E0D\u9700\u8981\u5EFA\u7ACB\u3002`,"ok",5e3)}}catch($e){D=$e.message||"\u7121\u6CD5\u6AA2\u67E5\u689D\u6587\u6B77\u53F2\u72C0\u614B\u3002",$||A(D,"danger",7e3)}finally{R=!1,G&&ke(G,!1)}}},_e=$=>Array.from(o.querySelectorAll("[data-stage-key]")).find(q=>q.dataset.stageKey===$)||null,et=$=>{if(!$)return;ie.add($);let q=Array.from(o.querySelectorAll(".processing-wf-stage[data-processing-stage]")).find(G=>G.dataset.processingStage===$);q&&(q.open=!0,q.scrollIntoView({behavior:"smooth",block:"center"}))},De=()=>{v&&(window.clearTimeout(v),v=0),ye&&(ye="",u.hidden=!0,o.querySelectorAll("[data-stage-key]").forEach($=>{$.classList.remove("is-stage-hovered")}))},He=$=>{let q=$.dataset.stageKey||"";if(!q)return;ye=q,o.querySelectorAll("[data-stage-key]").forEach(Sa=>{Sa.classList.toggle("is-stage-hovered",Sa.dataset.stageKey===q)});let G=$.dataset.stageStatusKey||"idle",ve=$.dataset.stageStatus||ns(G).label,$e=$.dataset.stageColor||"var(--accent)",re=Number($.dataset.stageUpdate)||0,he=Number($.dataset.stagePending)||0,oe=$.dataset.stageContributionLabel||"\u6574\u9AD4\u5360\u6BD4";u.innerHTML=`<div class="processing-stage-tooltip-head">
      <span class="processing-stage-tooltip-swatch" style="background:${r($e)}"></span>
      <strong>${r($.dataset.stageLabel||q)}</strong>
      ${oa(G,ve)}
    </div>
    <div class="processing-stage-tooltip-meta">
      <span>\u968E\u6BB5\u9032\u5EA6 <strong>${r($.dataset.stagePercent||"\u2014")}</strong></span>
      <span>${r(oe)} <strong>${r($.dataset.stageContribution||"\u2014")}</strong></span>
      <span class="mono">${r($.dataset.stageDuration||"\u2014")}</span>
    </div>
    <div class="processing-stage-tooltip-counts">${r($.dataset.stageCounts||"\u2014")}</div>
    ${re||he?`<div class="processing-stage-tooltip-badges">
            ${re?`<span class="processing-wf-count is-update">${f("refresh",11)}<strong>${c(re)}</strong><span>\u53EF\u66F4\u65B0</span></span>`:""}
            ${he?`<span class="processing-wf-count is-pending">${f("clock",11)}<strong>${c(he)}</strong><span>\u5F85\u57F7\u884C</span></span>`:""}
          </div>`:""}
    ${$.dataset.stageMessage?`<div class="processing-stage-tooltip-message">${r($.dataset.stageMessage)}</div>`:""}`,u.hidden=!1;let be=Math.min(300,Math.max(220,window.innerWidth-24));u.style.width=`${be}px`;let Ce=$.getBoundingClientRect(),Ue=Math.min(window.innerWidth-be-12,Math.max(12,Ce.left)),Qe=Ce.top-u.offsetHeight-10,ft=Qe>=12?Qe:Math.min(window.innerHeight-u.offsetHeight-12,Ce.bottom+10);u.style.left=`${Ue}px`,u.style.top=`${Math.max(12,ft)}px`},at=$=>{ye!==($.dataset.stageKey||"")&&(v&&(window.clearTimeout(v),v=0),v=window.setTimeout(()=>{v=0,!(h||!$.isConnected)&&He($)},100))},dt=$=>{if($.target.closest(".is-failure-tip")){De();return}if($.target.closest(".processing-wf-rail"))return;let q=$.target.closest("[data-stage-key]");!q||!o.contains(q)||q.contains($.relatedTarget)||at(q)},Ke=$=>{let q=$.target.closest("[data-stage-key]");if(!q||!o.contains(q)||q.contains($.relatedTarget))return;let G=$.relatedTarget?.closest?.("[data-stage-key]");G&&G.dataset.stageKey===q.dataset.stageKey||De()},As=$=>Array.isArray($?.active_runs)&&$.active_runs.length||($?.workflows||[]).some(q=>q.active_run)?!0:String($?.update?.status||"")==="running",is=()=>{o.querySelectorAll('[data-processing-action="stop"]').forEach($=>ke($,!0,"\u505C\u6B62\u4E2D\u2026")),l&&ke(l,!0,"\u505C\u6B62\u4E2D\u2026")},Fr=()=>{o.querySelectorAll('[data-processing-action="stop"]').forEach($=>ke($,!1)),l&&ke(l,!1)},kn=new Set(["refresh","open-stage","refresh-judgment-months","refresh-court-check","refresh-law-version-check"]),zs=()=>{t&&(i.querySelectorAll("[data-processing-action]").forEach($=>{kn.has($.dataset.processingAction||"")||("disabled"in $&&($.disabled=!1),$.removeAttribute("disabled"),$.classList.add("is-demo-locked"),$.setAttribute("aria-disabled","true"),$.removeAttribute("title"),$.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u50C5\u4F9B\u6AA2\u8996\uFF0C\u57F7\u884C\u8207\u8A2D\u5B9A\u7531\u7BA1\u7406\u8005\u64CD\u4F5C")}),i.querySelectorAll("[data-ollama-action], [data-processing-embedding-select]").forEach($=>{$.disabled=!0,$.classList.add("is-demo-locked"),$.removeAttribute("title"),$.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u50C5\u4F9B\u6AA2\u8996"}))},va=$=>{let q=$.capabilities||{};d&&!As($)&&(d=!1,Fr()),!p&&l&&(l.hidden=!q.can_stop_update),d&&is(),zs()},xt=()=>{if(!m)return;m.slim&&Zt({silent:!0,cached:!0});let $=Sr(m,_,Y(),ie);$!==y&&(bn(o,$),y=$),ge(),Ye(),tt(),rt(m),zs()},os=($,{silent:q=!1}={})=>{if(h||!$||$.slim&&m&&!m.slim)return;let G=Date.parse($.generated_at||""),ve=Date.parse(m?.generated_at||"");if(Number.isFinite(G)&&Number.isFinite(ve)&&G<ve)return;if(fa){let oe=($.workflows||[]).find(be=>be.id===fa);xr(oe,ss)&&(fa="",ss="")}m=$,window.dispatchEvent(new CustomEvent("judgment:processing-pending",{detail:{count:Number($.capabilities?.unprocessed_archives)||0,index_pending:Number($.capabilities?.index_pending_months)||0,legal_index_pending:Number($.capabilities?.legal_index_pending_count)||0}}));let $e=new Map;for(let oe of $.sections||[])for(let be of oe.stages||[])$e.set(`${oe.key}-${be.key}`,be);for(let[oe,be]of ga){if(be.kind!=="upgrade")continue;let Ce=$e.get(oe);if(Ce){if(Ce.phase==="failed"||Ce.phase==="running"&&Ce.percent!==null){ga.delete(oe);continue}if(Ce.phase==="completed"){let Ue=Date.parse(Ce.last_run?.started_at||"");Number.isFinite(Ue)&&Ue>=Number(be.startedAt||0)-1e3&&ga.delete(oe)}}}kr($);let re=Sr($,_,Y(),ie);if(re!==y&&(bn(o,re),y=re),ge(),Ye(),ye){let oe=_e(ye);oe?He(oe):De()}let he=o.querySelector("[data-processing-updated-at]");if(he){let oe=we($.generated_at);he.textContent!==oe&&(he.textContent=oe)}if(va($),tt(),rt($),!t&&!ne&&!P&&ze({quiet:!0}),ee.length){let oe=ee.splice(0);for(let be of oe)Sn(be)}},Hr=$=>{if(J=$,typeof requestAnimationFrame>"u"){let q=J;J=null,q&&qs(q);return}Q||(Q=requestAnimationFrame(()=>{Q=0;let q=J;J=null,q&&qs(q)}))},Sn=$=>{if(!$)return;if(!m){ee.push($),ee.length>100&&ee.shift();return}let q=String($.run_id||""),G=Number($.seq)||0;if(q&&q===xe&&G>0&&G<=I)return;q&&q!==xe&&(xe=q,I=0),G>0&&(I=G);let ve=String($.workflow_id||"judgment_import"),$e=String($.month||"").replace(/\D/g,"").slice(0,6),re=(m.workflows||[]).find(Qe=>Qe.id===ve);if(!re)return;re.progress||(re.progress={stages:[]}),Array.isArray(re.progress.stages)||(re.progress.stages=[]);let he=String($.stage||""),oe=he?re.progress.stages.find(Qe=>String(Qe.key)===he):null,be=String(re.progress.run_id||"")===String($.run_id||"");if(oe&&$.type==="stage_progress"){let Qe=Number($.current),ft=Number(oe.current);be&&$.status==="running"&&Number.isFinite(Qe)&&Number.isFinite(ft)&&Qe<ft||($.status&&(oe.status=String($.status)),$.current!==void 0&&(oe.current=Number($.current)||0),$.total!==void 0&&(oe.total=Number($.total)||0),$.percent!==void 0&&(oe.percent=Number($.percent)||0),$.message&&(oe.message=String($.message)))}if(oe&&$.extra&&typeof $.extra=="object")for(let Qe of["financial_processed","financial_matched","financial_percent"])$.extra[Qe]!==void 0&&(oe[Qe]=Number($.extra[Qe])||0);if($.type==="stage_progress"&&$.overall_percent!==void 0){let Qe=Number($.overall_percent)||0,ft=Number(re.progress.overall_percent)||0;re.progress.overall_percent=be?Math.max(ft,Qe):Qe}$.type!=="run_finished"&&(re.progress.run_status="running"),($.type==="archive_started"||$.type==="stage_progress")&&!re.active_run&&$.run_id&&(re.active_run={id:$.run_id,status:"running",started_at:$.timestamp,message:$.message||""}),$.type==="run_finished"&&(re.active_run=null,re.progress.run_status=String($.status||"success"),re.can_run=!0);let Ce=[];$e&&$.month_stages&&Ce.push({month:$e,import_stages:$.month_stages,import_overall:$.month_overall||""});let Ue=null;if($.type==="archive_started"&&$e){let Qe=Date.parse($.timestamp||"");Ue={active_month:$e,active_archive:$.archive,active_phase:$.stage||"filter",processing_month:$e,processing_archive:$.archive,run_id:$.run_id,run_status:"running",state_mtime_ns:Number.isFinite(Qe)?Qe*1e6:Date.now()*1e6}}else $.type==="run_finished"&&(Ue={...m.active_import||{},run_status:String($.status||"success")});Hr({live:!0,generated_at:$.timestamp,workflows:[{id:ve,active_run:re.active_run,last_run:re.last_run,progress:re.progress,can_run:re.can_run}],import_timeline_months:Ce,active_import:Ue})},qs=$=>{if(h||!$||!m)return;let q=new Map(($.workflows||[]).map(he=>[he.id,he]));if(fa){let he=q.get(fa);xr(he,ss)&&(fa="",ss="")}for(let he of m.workflows||[]){let oe=q.get(he.id);if(oe){if("active_run"in oe&&(he.active_run=oe.active_run),"last_run"in oe&&(he.last_run=oe.last_run),Array.isArray(oe.recent_runs)&&(he.recent_runs=oe.recent_runs),"index_runtime"in oe){let be=oe.index_runtime;be&&!be.active_coverage&&he.index_runtime?.active_coverage&&(be.active_coverage=he.index_runtime.active_coverage),be&&!be.active_archive_coverage&&he.index_runtime?.active_archive_coverage&&(be.active_archive_coverage=he.index_runtime.active_archive_coverage),he.index_runtime=be}if(oe.progress){let be=oe.progress,Ce=he.progress;if(he.id==="judgment_import"&&Ce?.run_id&&Ce.run_id===be.run_id){let Ue=new Map((Ce.stages||[]).map(Qe=>[String(Qe.key),Qe]));for(let Qe of be.stages||[]){let ft=Ue.get(String(Qe.key));ft&&Qe.status==="running"&&Number(Qe.current)<Number(ft.current)&&(Qe.current=ft.current,Qe.total=ft.total,Qe.percent=ft.percent,Qe.message=ft.message)}be.overall_percent=Math.max(Number(Ce.overall_percent)||0,Number(be.overall_percent)||0)}he.progress=be}typeof oe.can_run=="boolean"&&(he.can_run=oe.can_run)}}let G=he=>{if(!he||!Array.isArray($.import_timeline_months))return;let oe=new Map((he.months||[]).map(Ce=>[String(Ce.month),Ce]));for(let Ce of $.import_timeline_months){let Ue=oe.get(String(Ce.month));Ue&&(Ue.import_stages={...Ue.import_stages||{},...Ce.import_stages||{}},Ce.import_stage_progress&&(Ue.import_stage_progress={...Ue.import_stage_progress||{},...Ce.import_stage_progress||{}}),Ce.import_overall&&(Ue.import_overall=Ce.import_overall))}let be={complete:0,incomplete:0,processing:0,empty:0};for(let Ce of he.months||[]){let Ue=String(Ce.import_overall||"empty");be[Ue]=Number(be[Ue]||0)+1}he.stage_summary=be};(he=>{let oe=(he.workflows||[]).find(bt=>bt.id==="index_versions"),be=oe?.index_runtime;if(!be||!Array.isArray(be.months))return;let Ce=(he.file_timelines||[]).find(bt=>bt.key==="judgment");if(!Ce||!Array.isArray(Ce.months))return;let Ue=(oe.progress?.stages||[]).find(bt=>bt.key==="validate"),Qe=["success","no_change"].includes(String(be.run_status||""))||String(be.run_status||"")!=="running"&&/alias\s*已切換/.test(String(Ue?.message||"")),ft=String(be.current?.month||""),Sa=new Map(Ce.months.map(bt=>[String(bt.month),bt]));for(let bt of be.months){let Rt=Sa.get(String(bt.month||""));if(!Rt)continue;let ea=Rt.stages||(Rt.stages={}),Na=String(bt.status||"");Na==="running"||String(bt.month)===ft?(ea.qdrant="processing",Rt.overall="processing"):Na==="success"&&ea.qdrant!=="complete"&&(ea.qdrant=Qe?"complete":"incomplete",Rt.overall=Qe?"complete":"incomplete")}let xa={complete:0,incomplete:0,processing:0,empty:0,update:0};for(let bt of Ce.months){let Rt=String(bt.overall||"empty");xa[Rt]=Number(xa[Rt]||0)+1,bt.has_update&&(xa.update+=1)}Ce.summary=xa})(m),G(m.import_timeline);for(let he of m.workflows||[])he.id==="judgment_import"&&G(he.import_timeline);$.active_import&&(m.active_import=$.active_import),$.mode&&(m.mode=$.mode),$.generated_at&&(m.generated_at=$.generated_at),kr(m);let $e=Sr(m,_,Y(),ie);$e!==y&&(bn(o,$e),y=$e),ge(),Ye(),tt(),rt(m),va(m);let re=o.querySelector("[data-processing-updated-at]");if(re&&$.generated_at){let he=we($.generated_at);re.textContent!==he&&(re.textContent=he)}},Zt=async({silent:$=!1,cached:q=!1,slim:G=!1}={})=>{if(!(h||b)){b=!0;try{let ve=await B.processing({cached:q,slim:G});G&&n(ve),os(ve,{silent:$})}catch(ve){if(h)return;let $e=Cg(ve.message,m);$e!==y&&(bn(o,$e),y=$e),$||A(ve.message||"\u7121\u6CD5\u53D6\u5F97\u8CC7\u6599\u8655\u7406\u72C0\u614B\u3002","danger",6e3)}finally{b=!1}}},zr=async($,q="")=>{if(p)return;p=!0,ke($,!0,"\u6AA2\u67E5\u4E2D\u2026");let G=Ar[q]||"",ve=String($.dataset.sourceTypes||"").split(",").map(he=>he.trim()).filter(Boolean),$e=ve.length?ve:G?[G]:[],re=$.dataset.stageId||"";re&&(ga.set(re,{kind:"check",phase:"updating",startedAt:Date.now()}),xt());try{let he=await B.checkUpdates($e);if(he&&he.checking)re&&(ga.delete(re),xt()),A("\u5DF2\u6709\u66F4\u65B0\u6AA2\u67E5\u6B63\u5728\u9032\u884C\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u65B0\u6574\u7406\u3002","info",6e3);else if($e.length===1){let oe=(he.sources||{})[$e[0]]||{},be=Kc[q]||($e[0]==="judgment"?"\u5224\u6C7A":$e[0]==="law"?"\u6CD5\u898F":$e[0]==="order"?"\u547D\u4EE4":"\u8CC7\u6599");oe.status==="error"?A(oe.message||`${be}\u7248\u672C\u6AA2\u67E5\u5931\u6557`,oe.details?.retryable?"warn":"danger",8e3):A(oe.update_available?`${be}\u7DDA\u4E0A\u5DF2\u6709\u66F4\u65B0\u7248\u672C\u3002`:`${be}\u7DDA\u4E0A\u5DF2\u662F\u6700\u65B0\u7248\u672C\u3002`,oe.update_available?"warn":"ok",6e3)}else if($e.length>1){let oe=he.sources||{},be=$e.filter(Ue=>oe[Ue]?.update_available),Ce=$e.filter(Ue=>oe[Ue]?.status==="error");if(Ce.length){let Ue=oe[Ce[0]]||{};A(Ue.message||`\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF0C\u4F46\u6709 ${Ce.length} \u9805\u6AA2\u67E5\u5931\u6557\u3002`,Ue.details?.retryable?"warn":"danger",8e3)}else A(be.length?`\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A${be.length} \u9805\u6709\u66F4\u65B0\u3002`:"\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A\u76EE\u524D\u7686\u70BA\u6700\u65B0\u3002",be.length?"warn":"ok",6e3)}else{let oe=Number(he.update_count)||0;A(oe>0?`\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A${oe} \u9805\u6709\u66F4\u65B0\u3002`:"\u66F4\u65B0\u6AA2\u67E5\u5B8C\u6210\uFF1A\u76EE\u524D\u7686\u70BA\u6700\u65B0\u3002",oe>0?"warn":"ok",6e3)}if(!(he&&he.checking))for(let oe of $e)co(fg[oe]);re&&(ga.set(re,{kind:"check",phase:"updated",startedAt:Date.now()}),xt()),window.dispatchEvent(new CustomEvent("judgment:updates-changed")),await Zt({silent:!0})}catch(he){re&&(ga.delete(re),xt()),A(he.message||"\u66F4\u65B0\u6AA2\u67E5\u5931\u6557\u3002","danger",7e3)}finally{p=!1,ke($,!1),m&&va(m)}},Ur=async $=>{let q=Ar[$]||"";if(!q)return!0;let G=null;try{G=await B.checkUpdates([q])}catch($e){return A(`\u7121\u6CD5\u5B8C\u6210\u7248\u672C\u6AA2\u67E5\uFF08${$e.message||"\u7DB2\u8DEF\u932F\u8AA4"}\uFF09\uFF0C\u5C07\u76F4\u63A5\u57F7\u884C\u4E0B\u8F09\u3002`,"warn",7e3),!0}if(!G||G.checking)return G&&G.checking&&A("\u5DF2\u6709\u66F4\u65B0\u6AA2\u67E5\u6B63\u5728\u9032\u884C\uFF0C\u5C07\u76F4\u63A5\u57F7\u884C\u4E0B\u8F09\u3002","info",6e3),!0;let ve=(G.sources||{})[q];if(!ve)return!0;if(window.dispatchEvent(new CustomEvent("judgment:updates-changed")),ve.status==="up_to_date"&&!ve.update_available){let $e=Kc[$]||"\u8CC7\u6599",re=ve.checked_at?`\uFF08${we(ve.checked_at)} \u6AA2\u67E5\uFF09`:"",he=bg[$]||"\u4ECD\u8981\u5F37\u5236\u91CD\u65B0\u4E0B\u8F09\u55CE\uFF1F";return window.confirm(`${$e}\u7DDA\u4E0A\u6AA2\u67E5\u70BA\u6700\u65B0\u7248\u672C${re}\u3002

${he}`)}return ve.status==="error"&&A(ve.message||"\u7248\u672C\u6AA2\u67E5\u5931\u6557\uFF0C\u5C07\u76F4\u63A5\u57F7\u884C\u4E0B\u8F09\u3002",ve.details?.retryable?"warn":"danger",8e3),!0},Lt=async($,q)=>{if(p)return;p=!0;let G=(m?.workflows||[]).find(re=>re.id===q);ss=G?.active_run?.id||G?.last_run?.id||"",fa=q,Ar[q]&&td(q),ke($,!0,"\u57F7\u884C\u4E2D"),xt();let ve=$.dataset.stageId||"",$e=!1;try{if(!await Ur(q))return;ve&&(ga.set(ve,{kind:"upgrade",phase:"upgrading",startedAt:Date.now()}),xt());let he;try{he=await B.startProcessingWorkflow(q)}catch(oe){throw ve&&(ga.delete(ve),xt()),oe}$e=!0,A(`\u5DF2\u555F\u52D5\u300C${G?.label||q}\u300D\u6D41\u7A0B\u3002`,"ok",6e3),he&&he.run_id&&console.info("processing workflow started",he),window.dispatchEvent(new CustomEvent("judgment:updates-changed")),Zt({silent:!0}),window.setTimeout(()=>{if(fa!==q)return;let oe=(m?.workflows||[]).find(be=>be.id===q);xr(oe,ss)||(fa="",ss="",m&&(va(m),y="",xt())),Zt({silent:!0})},12e4)}catch(re){A(re.message||"\u7121\u6CD5\u555F\u52D5\u5DE5\u4F5C\u6D41\u7A0B\u3002","danger",7e3)}finally{p=!1,$e||co(q),(!$e||fa!==q)&&(fa="",ss="",m?(va(m),y="",xt()):ke($,!1))}},Gr=async $=>{if(!(p||d)){p=!0,d=!0,ke($,!0,"\u505C\u6B62\u4E2D\u2026");try{let q=await B.stopProcessingUpdate();for(let[G,ve]of ga)ve.kind==="upgrade"&&ga.delete(G);xt(),Zt({silent:!0}),A(q.message||"\u5DF2\u9001\u51FA\u505C\u6B62\u8A0A\u865F\u3002","info",6e3)}catch(q){d=!1,ke($,!1),A(q.message||"\u7121\u6CD5\u505C\u6B62\u8CC7\u6599\u66F4\u65B0\u3002","danger",7e3)}finally{p=!1,d?is():m&&va(m)}}},Us=$=>{let q=$.target.closest("[data-processing-action]");if(!q||q.disabled)return;if(t&&!kn.has(q.dataset.processingAction||"")){$.preventDefault(),$.stopPropagation(),A("\u5C55\u793A\u6A21\u5F0F\u50C5\u4F9B\u6AA2\u8996\uFF0C\u57F7\u884C\u8207\u8A2D\u5B9A\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002","info",4e3);return}q.closest(".processing-wf-rail")&&($.preventDefault(),$.stopPropagation());let G=q.dataset.processingAction;if(G==="run-workflow"&&m?.capabilities?.can_start_workflow===!1){$.preventDefault(),$.stopPropagation(),A(m.capabilities.start_blocked_reason||"\u76EE\u524D\u6709\u8655\u7406\u7A0B\u5E8F\u57F7\u884C\u4E2D\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","info",5e3);return}if(G==="refresh")Zt({silent:!1,cached:t});else if(G==="open-stage")et(q.dataset.stageId||"");else if(G==="refresh-judgment-months")z({quiet:!1});else if(G==="refresh-index-storage")K({quiet:!1,force:!0});else if(G==="refresh-court-check")te({quiet:!1,force:!0});else if(G==="refresh-law-version-check")fe({quiet:!1,force:!0,button:q});else if(G==="refresh-ollama")ze({quiet:!1,button:q});else if(G==="refresh-embedding-models")ze({quiet:!1,button:q});else if(G==="select-embedding-model"){let ve=q.dataset.hostId||"",$e=q.dataset.model||"";Ae(`${ve}|${$e}`)}else if(G==="move-ollama-host"){let ve=ne?.hosts||[],$e=ve.findIndex(be=>Number(be.id)===Number(q.dataset.hostId)),re=q.dataset.direction,he=re==="up"?$e-1:re==="down"?$e+1:-1;if($e<0||he<0||he>=ve.length)return;let oe=ve.map(be=>Number(be.id));[oe[$e],oe[he]]=[oe[he],oe[$e]],Fe(oe)}else if(G==="check-updates")zr(q,q.dataset.workflowId||"");else if(G==="run-workflow"){let ve=q.dataset.workflowId||"";Lt(q,ve)}else G==="stop"&&Gr(q)},Gs=($,{scroll:q=!1}={})=>{if(_=Uc.includes($)?$:"overview",na("processing",_),m){kr(m);let G=Sr(m,_,Y(),ie);if(bn(o,G),y=G,ge(),Ye(),tt(),rt(m),ye){let ve=_e(ye);ve?He(ve):De()}zs(),q&&o.scrollIntoView({behavior:"smooth",block:"start"})}!t&&ro.has(_)&&ze({quiet:!0}),_==="judgment_download"&&z({quiet:!0}),_==="index_versions"&&(t?(Z=new Error("\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B Qdrant \u5BB9\u5668\u3001volume \u8207\u4E3B\u6A5F\u5132\u5B58\u8CC7\u8A0A\u3002"),E=!1,xt()):K({quiet:!0})),_==="normalize_courts"&&te({quiet:!0}),_==="backfill_law_articles"&&fe({quiet:!0})},xn=$=>{let q=$.target.closest("[data-timeline-workflow]");q&&($.preventDefault(),Gs(q.dataset.timelineWorkflow||"",{scroll:!0}))},An=$=>{$.detail?.route==="processing"&&Gs($.detail.tab||"overview")};window.addEventListener("judgment:subnav",An);let Ls=$=>{let q=$.target.closest?.(".index-wf-stage[data-index-stage]");if(q&&o.contains(q)){let re=q.dataset.indexStage||"";re&&(q.open?io.add(re):io.delete(re));return}let G=$.target.closest?.(".workflow-wf-stage[data-workflow-wf-stage]");if(G&&o.contains(G)){let re=G.dataset.workflowWfStage||"";re&&(G.open?oo.add(re):oo.delete(re));return}let ve=$.target.closest?.(".processing-wf-stage[data-processing-stage]");if(!ve||!o.contains(ve))return;let $e=ve.dataset.processingStage||"";$e&&(ve.open?ie.add($e):ie.delete($e))};i.addEventListener("click",Us),o.addEventListener("click",xn),o.addEventListener("pointerover",dt),o.addEventListener("pointerout",Ke),o.addEventListener("pointerdown",O),o.addEventListener("toggle",Ls,!0),window.addEventListener("scroll",De,{capture:!0,passive:!0});let Qs=s();Qs&&os(Qs,{silent:!0});let Js=Zt({silent:!0,cached:!0,slim:!0});return ct(),await Js,_!=="overview"&&Gs(_),()=>{h=!0,window.removeEventListener("judgment:subnav",An),pe(),je&&(window.clearInterval(je),je=null),i.removeEventListener("click",Us),o.removeEventListener("click",xn),yt(),o.removeEventListener("pointerover",dt),o.removeEventListener("pointerout",Ke),o.removeEventListener("pointerdown",O),o.removeEventListener("toggle",Ls,!0),window.removeEventListener("scroll",De,{capture:!0})}}var Eo={};Ra(Eo,{render:()=>Tb});var Os={none:"\u672A\u6A19\u8A18",requested:"\u5F85\u4EA4\u4ED8",batched:"\u5DF2\u5EFA\u7ACB\u6279\u6B21",delivered:"\u5DF2\u4EA4\u4ED8",verifying:"\u5F85\u9A57\u6536",accepted:"\u9A57\u6536\u901A\u904E",rejected:"\u9A57\u6536\u9000\u56DE"},vf={draft:"\u8349\u7A3F",delivered:"\u5DF2\u4EA4\u4ED8",in_progress:"\u8655\u7406\u4E2D",verifying:"\u5F85\u9A57\u6536",accepted:"\u9A57\u6536\u901A\u904E",partially_accepted:"\u90E8\u5206\u901A\u904E",rejected:"\u5DF2\u9000\u56DE",cancelled:"\u5DF2\u53D6\u6D88"},hf={unknown:"\u5C1A\u672A\u5206\u985E",answer_wrong:"\u7B54\u6848\u5167\u5BB9\u932F\u8AA4",missing_citation:"\u6F0F\u5F15\u7528",wrong_citation:"\u5F15\u7528\u932F\u8AA4",wrong_refusal:"\u904E\u5EA6\uFF0F\u4E0D\u7576\u62D2\u7B54",retrieval_miss:"\u6AA2\u7D22\u672A\u547D\u4E2D",reranker_order:"Reranker \u6392\u5E8F\u4E0D\u7576",context_gap:"Context \u7D44\u88DD\u907A\u6F0F",generation:"\u751F\u6210\u504F\u96E2\u8B49\u64DA",data_quality:"\u8CC7\u6599\u54C1\u8CEA\uFF0F\u7248\u672C",other:"\u5176\u4ED6"},$f={engine:"\u5F15\u64CE\u901A\u7528\u4FEE\u6B63",case:"\u500B\u6848\u8CC7\u6599\u4FEE\u6B63",data:"\u8CC7\u6599\u54C1\u8CEA\u4FEE\u6B63"};function $o(e){return`<span class="badge ${e==="accepted"?"badge-ok":e==="rejected"?"badge-danger":e==="verifying"||e==="delivered"?"badge-warn":"badge-neutral"}">${r(Os[e]||e||"\u2014")}</span>`}function ho(e){return`<span class="badge ${e==="accepted"?"badge-ok":e==="rejected"?"badge-danger":e==="partially_accepted"||e==="verifying"?"badge-warn":"badge-neutral"}">${r(vf[e]||e||"\u2014")}</span>`}function yo(e,t=110){let a=String(e||"").trim();return a?a.length>t?`${a.slice(0,t-1)}\u2026`:a:"\uFF08\u6C92\u6709\u554F\u984C\u6587\u5B57\uFF09"}function $n(e,t){return t?`<section class="opencode-tip-section">
    <strong>${r(e)}</strong>
    <div>${t}</div>
  </section>`:""}function yf(e){let t=(e.reasons||[]).map(i=>`<span class="badge badge-neutral">${r(i)}</span>`).join(" "),a=(e.required_sources||[]).length?`<ul>${e.required_sources.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`:"",s=(e.forbidden_sources||[]).length?`<ul>${e.forbidden_sources.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`:"",n=(e.acceptance_criteria||[]).length?`<ul>${e.acceptance_criteria.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`:"";return`<div class="opencode-tip-head">
      <strong>${r(yo(e.question,160))}</strong>
      <span>${r(we(e.created_at))} \xB7 #${e.id}</span>
    </div>
    <div class="opencode-tip-badges">
      ${$o(e.opencode_state)}
      <span class="badge badge-warn">${r(e.severity||"\u2014")}</span>
      ${t}
    </div>
    ${$n("\u539F\u59CB\u56DE\u7B54",`<pre>${r(e.answer||"\uFF08\u6C92\u6709\u56DE\u7B54\u6587\u5B57\uFF09")}</pre>`)}
    ${$n("\u610F\u898B\u5167\u5BB9",r(e.comment||"\u2014"))}
    ${$n("\u4FEE\u6B63\u898F\u683C",`<div>${r(hf[e.correction_type]||e.correction_type||"\u5C1A\u672A\u5206\u985E")} \xB7 ${r($f[e.correction_scope]||e.correction_scope||"\u2014")}</div>
       <p>${r(e.expected_behavior||"\u5C1A\u672A\u586B\u5BEB expected_behavior")}</p>
       ${a?`<div><em>\u5FC5\u8981\u4F86\u6E90</em>${a}</div>`:""}
       ${s?`<div><em>\u7981\u6B62\u4F86\u6E90</em>${s}</div>`:""}
       ${n?`<div><em>\u9A57\u6536\u6A19\u6E96</em>${n}</div>`:""}
       ${e.root_cause_hypothesis?`<p><em>\u6839\u56E0\u5047\u8A2D</em>\uFF1A${r(e.root_cause_hypothesis)}</p>`:""}
       ${e.correct_answer?`<p><em>\u6B63\u78BA\u7B54\u6848\uFF08\u50C5\u9A57\u6536\u53C3\u8003\uFF09</em>\uFF1A${r(e.correct_answer)}</p>`:""}`)}
    ${$n("\u5224\u5B9A",`<div>root cause\uFF1A${r(e.root_cause_stage||"\u2014")}</div>
       <div>answer verdict\uFF1A${r(e.answer_verdict||"\u2014")}</div>
       <div>\u9810\u671F\u6A21\u5F0F\uFF1A${r(e.expected_answer_mode||"\u2014")} \xB7 \u62D2\u7B54\uFF1A${r(e.expected_refusal||"\u2014")}</div>`)}
    ${e.blockers?.length?$n("\u5C1A\u672A\u7B26\u5408\u4EA4\u4ED8\u689D\u4EF6",`<ul>${e.blockers.map(i=>`<li>${r(i)}</li>`).join("")}</ul>`):""}`}function wf(e){let t=null,a=0,s=null,n=new Map,i=()=>(t?.isConnected||(t=document.createElement("div"),t.className="opencode-tip",t.setAttribute("role","tooltip"),t.hidden=!0,document.body.appendChild(t)),t),o=()=>{a&&(window.clearTimeout(a),a=0),s=null,t&&!t.hidden&&(t.hidden=!0)},l=h=>{if(!t||t.hidden)return;let b=h.getBoundingClientRect(),p=t.getBoundingClientRect(),m=9,y=8,_=b.left+b.width-p.width;_=Math.max(y,Math.min(_,window.innerWidth-p.width-y));let x=b.bottom+m;x+p.height>window.innerHeight-y&&(x=b.top-p.height-m),x=Math.max(y,Math.min(x,window.innerHeight-p.height-y)),t.style.left=`${Math.round(_)}px`,t.style.top=`${Math.round(x)}px`},d=h=>{a=0;let b=n.get(h.dataset.opencodeId);if(!b||!h.isConnected)return;let p=i();p.innerHTML=yf(b),p.hidden=!1,l(h)},u=h=>{let b=h.target.closest?.("[data-opencode-id]");if(!b){s&&!s.contains(h.target)&&o();return}b!==s&&(o(),s=b,a=window.setTimeout(()=>d(b),100))},v=h=>{if(!s)return;let b=h.relatedTarget;b instanceof Node&&s.contains(b)||o()};return e.addEventListener("pointerover",u),e.addEventListener("pointerout",v),e.addEventListener("focusin",h=>{let b=h.target.closest?.("[data-opencode-id]");b&&d(b)}),e.addEventListener("focusout",o),window.addEventListener("scroll",o,{capture:!0,passive:!0}),window.addEventListener("resize",o),{setItems(h){n=new Map(h.map(b=>[String(b.id),b]))},hide:o,destroy(){o(),t?.isConnected&&t.remove(),t=null,n=new Map}}}async function Mr(e,t){let a=await B.ragOpencodeHandoffDownload(e),s=URL.createObjectURL(a),n=document.createElement("a");n.href=s,n.download=`${t||`opencode-batch-${e}`}.zip`,document.body.appendChild(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(s),2e3)}function vd(e,{onStats:t=null,onOpenAcceptance:a=null}={}){let s=null,n=null,i=new Set,o=!1,l=null,d=!1,u=()=>{if(o)return;let p=Array.isArray(s?.items)?s.items:[],m=p.filter(_=>_.ready),y=Array.isArray(n?.batches)?n.batches:[];l&&l.setItems(p),e.innerHTML=`<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">OPENCODE HANDOFF</div>
          <div class="report-title">Opencode \u6279\u6B21\u66F4\u65B0</div>
          <div class="report-sub">\u5C07\u4EBA\u5DE5\u6279\u6CE8\u8F49\u6210\u53EF\u9A57\u8B49\u7684\u5DE5\u7A0B\u9700\u6C42\uFF1B\u4EA4\u4ED8\u6A94\u4E0D\u542B\u539F\u59CB\u7559\u8A00\u8207 correct_answer\uFF0COpenCode \u5FC5\u9808\u5148\u8A3A\u65B7\u6839\u56E0\uFF0C\u518D\u4FEE\u6B63\u901A\u7528\u6A5F\u5236\u3002P0 \u5EFA\u8B70\u5148\u9078 3\u20135 \u984C\u3001\u6DB5\u84CB\u4E0D\u540C root cause\u3002</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="refresh">${f("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      <div class="opencode-summary-strip">
        <span class="badge badge-neutral">\u5F85\u4EA4\u4ED8 ${c(p.length)} \u7B46</span>
        <span class="badge badge-ok">\u53EF\u4EA4\u4ED8 ${c(m.length)} \u7B46</span>
        <span class="badge badge-warn">\u9078\u53D6 ${c(i.size)} \u7B46</span>
      </div>
      <div class="opencode-toolbar">
        <label class="opencode-select-all">
          <input type="checkbox" data-opencode-select-all ${m.length&&i.size===m.length?"checked":""} />
          <span>\u5168\u9078\u53EF\u4EA4\u4ED8</span>
        </label>
        <button class="btn btn-primary btn-sm" type="button" data-opencode-action="create-batch" ${i.size?"":"disabled"}>
          ${f("send",13)}<span>\u6279\u6B21\u4EA4\u4ED8 OpenCode \u8655\u7406${i.size?`\uFF08${i.size}\uFF09`:""}</span>
        </button>
      </div>
      ${p.length?`<div class="opencode-queue-list">${p.map(_=>{let x=i.has(_.id);return`<div class="opencode-queue-item${_.ready?"":" is-blocked"}${x?" is-selected":""}" data-opencode-id="${_.id}" tabindex="0">
                  <label class="opencode-queue-check" title="${_.ready?"\u9078\u53D6":"\u5C1A\u672A\u7B26\u5408\u4EA4\u4ED8\u689D\u4EF6"}">
                    <input type="checkbox" data-opencode-select="${_.id}" ${x?"checked":""} ${_.ready?"":"disabled"} />
                  </label>
                  <span class="opencode-queue-time">${r(we(_.created_at))}</span>
                  <span class="opencode-queue-question">${r(yo(_.question))}</span>
                  <span class="opencode-queue-meta">
                    ${$o(_.opencode_state)}
                    <span class="badge badge-warn">${r(_.severity||"\u2014")}</span>
                    ${(_.reasons||[]).slice(0,2).map(L=>`<span class="badge badge-neutral">${r(L)}</span>`).join("")}
                    ${_.ready?"":`<span class="badge badge-danger">${r(_.blockers?.[0]||"\u672A\u5C31\u7DD2")}</span>`}
                  </span>
                </div>`}).join("")}</div>`:'<div class="opencode-empty">\u76EE\u524D\u6C92\u6709\u88AB\u6A19\u8A18\u300C\u4EA4\u7531 OpenCode \u8655\u7406\u300D\u7684\u56DE\u994B\u3002</div>'}
      <div class="opencode-batches-block">
        <div class="report-section-title">\u6700\u8FD1\u6279\u6B21</div>
        ${y.length?`<div class="opencode-batch-list">${y.map(_=>`<div class="opencode-batch-row">
                    <span class="opencode-batch-code mono">${r(_.batch_code)}</span>
                    ${ho(_.status)}
                    <span>${c(_.item_count)} \u984C</span>
                    <span class="muted">${r(we(_.created_at))}</span>
                    <span class="opencode-batch-actions">
                      ${_.status==="draft"?`<button class="btn btn-primary btn-sm" type="button" data-opencode-action="deliver" data-batch-id="${_.id}" data-batch-code="${r(_.batch_code)}">${f("send",13)}<span>\u4EA4\u4ED8</span></button>`:`<button class="btn btn-secondary btn-sm" type="button" data-opencode-action="download" data-batch-id="${_.id}" data-batch-code="${r(_.batch_code)}">${f("download",13)}<span>\u4E0B\u8F09 ZIP</span></button>`}
                      <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="acceptance" data-batch-id="${_.id}">\u9A57\u6536</button>
                    </span>
                  </div>`).join("")}</div>`:'<div class="opencode-empty">\u5C1A\u672A\u5EFA\u7ACB\u6279\u6B21\u3002</div>'}
      </div>
    </div>`},v=async()=>{if(!(d||o)){d=!0;try{let[p,m]=await Promise.all([B.ragOpencodeQueue({limit:100}),B.ragOpencodeBatches({limit:10})]);if(o)return;s=p,n=m;let y=new Set((p.items||[]).filter(_=>_.ready).map(_=>_.id));i=new Set([...i].filter(_=>y.has(_))),u(),t?.()}catch(p){if(o)return;e.innerHTML=`<div class="report-card">${Be({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6 OpenCode \u5F85\u4EA4\u4ED8\u6E05\u55AE",text:r(p.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</div>`}finally{d=!1}}},h=async()=>{if(!i.size)return;let p=[...i];if(!window.confirm(`\u78BA\u5B9A\u5C07 ${p.length} \u7B46\u56DE\u994B\u5EFA\u7ACB OpenCode \u6279\u6B21\u4E26\u8F38\u51FA handoff\uFF1F`))return;let m=e.querySelector('[data-opencode-action="create-batch"]');ke(m,!0,"\u5EFA\u7ACB\u4E2D\u2026");try{let y=await B.ragOpencodeBatchCreate({feedback_ids:p,title:"",summary:""}),_=await B.ragOpencodeBatchDeliver(y.id);await Mr(y.id,y.batch_code),i=new Set,A(`\u5DF2\u4EA4\u4ED8\u6279\u6B21 ${y.batch_code}\uFF0Chandoff ZIP \u5DF2\u4E0B\u8F09\u3002`,"ok",6e3),await v(),a?.(_.id)}catch(y){A(y.message||"\u5EFA\u7ACB OpenCode \u6279\u6B21\u5931\u6557\u3002","danger")}finally{o||ke(m,!1)}};return e.addEventListener("click",p=>{let m=p.target.closest("[data-opencode-action]");if(m){let x=m.dataset.opencodeAction;x==="refresh"&&v(),x==="create-batch"&&h(),x==="download"&&Mr(Number(m.dataset.batchId),m.dataset.batchCode).catch(L=>A(L.message||"\u4E0B\u8F09 handoff \u5931\u6557\u3002","danger")),x==="deliver"&&(async()=>{let L=Number(m.dataset.batchId);ke(m,!0,"\u4EA4\u4ED8\u4E2D\u2026");try{let w=await B.ragOpencodeBatchDeliver(L);await Mr(L,w.batch_code),A(`\u5DF2\u4EA4\u4ED8\u6279\u6B21 ${w.batch_code}\u3002`,"ok",5e3),await v()}catch(w){A(w.message||"\u4EA4\u4ED8\u6279\u6B21\u5931\u6557\u3002","danger")}finally{o||ke(m,!1)}})(),x==="acceptance"&&a?.(Number(m.dataset.batchId));return}let y=p.target.closest("[data-opencode-select]");if(y){let x=Number(y.dataset.opencodeSelect);y.checked?i.add(x):i.delete(x),y.closest(".opencode-queue-item")?.classList.toggle("is-selected",y.checked);let w=e.querySelector('[data-opencode-action="create-batch"]');w&&(w.disabled=i.size===0,w.querySelector("span").textContent=`\u6279\u6B21\u4EA4\u4ED8 OpenCode \u8655\u7406${i.size?`\uFF08${i.size}\uFF09`:""}`);return}if(p.target.closest("[data-opencode-select-all]")){let L=(Array.isArray(s?.items)?s.items:[]).filter(C=>C.ready).map(C=>C.id);i=L.length>0&&L.every(C=>i.has(C))?new Set:new Set(L),u();return}let _=p.target.closest(".opencode-queue-item");if(_&&!p.target.closest("input, button, label")){let x=Number(_.dataset.opencodeId);if(!(s?.items||[]).find(w=>w.id===x)?.ready)return;i.has(x)?i.delete(x):i.add(x),u()}}),{show:()=>{l=l||wf(e),s&&u(),v()},refresh:v,dispose(){o=!0,l?.destroy(),l=null}}}function hd(e,{onStats:t=null,initialBatchId:a=null}={}){let s=null,n=null,i=!1,o=!1,l=a,d=()=>String(e.querySelector("[data-opencode-review-comment]")?.value||"").trim(),u=()=>{let w=Array.isArray(s?.batches)?s.batches:[];e.innerHTML=`<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">OPENCODE ACCEPTANCE</div>
          <div class="report-title">Opencode \u5DE5\u4F5C\u9A57\u6536</div>
          <div class="report-sub">P0 \u63D0\u4F9B\u539F\u984C\u91CD\u8DD1\u8207\u4EBA\u5DE5\u9A57\u6536\uFF1BL2 \u540C\u985E\u984C\u8207 L3 Regression Benchmark \u6703\u5728 P1 \u63A5\u4E0A\u3002</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="refresh-acceptance">${f("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      ${w.length?`<div class="opencode-batch-list">${w.map(C=>`<button class="opencode-batch-card" type="button" data-opencode-batch-open="${C.id}">
                  <span class="opencode-batch-card-head">
                    <strong class="mono">${r(C.batch_code)}</strong>
                    ${ho(C.status)}
                  </span>
                  <span class="opencode-batch-card-meta">
                    <span>${c(C.item_count)} \u984C</span>
                    <span>\u4EA4\u4ED8 ${r(we(C.delivered_at||C.created_at))}</span>
                    <span>\u901A\u904E ${c(C.accepted_count)} \xB7 \u9000\u56DE ${c(C.rejected_count)}</span>
                  </span>
                  <span class="opencode-batch-card-env mono">env ${r((C.environment_fingerprint||"").slice(0,12)||"\u2014")}</span>
                </button>`).join("")}</div>`:'<div class="opencode-empty">\u5C1A\u672A\u5EFA\u7ACB\u6279\u6B21\u3002</div>'}
    </div>`},v=()=>{if(!n)return;let w=Array.isArray(n.items)?n.items:[];e.innerHTML=`<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <button class="btn btn-secondary btn-sm opencode-back" type="button" data-opencode-action="back">\u2190 \u8FD4\u56DE\u6279\u6B21\u5217\u8868</button>
          <div class="report-kicker">OPENCODE BATCH</div>
          <div class="report-title mono">${r(n.batch_code)}</div>
          <div class="report-sub">${ho(n.status)} \u74B0\u5883\u6307\u7D0B <span class="mono">${r(n.environment_fingerprint||"\u2014")}</span> \xB7 \u4EA4\u4ED8 ${r(we(n.delivered_at||n.created_at))}</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="download-current">${f("download",13)}<span>\u4E0B\u8F09 ZIP</span></button>
      </div>
      <div class="opencode-batch-toolbar">
        <button class="btn btn-primary btn-sm" type="button" data-opencode-action="rerun" ${o?"disabled":""}>${f("refresh",13)}<span>\u91CD\u65B0\u9A57\u8B49\uFF08\u6700\u591A 5 \u984C\uFF09</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="accept-batch" ${w.some(C=>C.acceptance_status==="pending")?"":"disabled"}>${f("check",13)}<span>\u5168\u90E8\u9A57\u6536\u901A\u904E</span></button>
        <span class="badge badge-neutral">\u901A\u904E ${c(n.accepted_count)}</span>
        <span class="badge badge-danger">\u9000\u56DE ${c(n.rejected_count)}</span>
      </div>
      <div class="opencode-batch-form">
        <label>PR URLs\uFF08\u6BCF\u884C\u4E00\u7B46\uFF09
          <textarea class="input" rows="2" data-opencode-prs>${r((n.pr_urls||[]).join(`
`))}</textarea>
        </label>
        <label>\u9A57\u6536\u5099\u8A3B
          <input class="input" type="text" maxlength="4000" data-opencode-review-comment value="${r(n.review_comment||"")}" />
        </label>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="save-batch">\u5132\u5B58\u6279\u6B21\u8CC7\u8A0A</button>
      </div>
      <div class="opencode-acceptance-list">
        ${w.map(C=>{let F=Array.isArray(C.verification_runs)?C.verification_runs:[],E=F.length?F[F.length-1]:null,Z=E?.diff||{},se=E?.current?.answer||C.baseline?.answer||"";return`<section class="opencode-acceptance-item">
              <header>
                <div>
                  <strong>${r(yo(C.question,140))}</strong>
                  <div class="opencode-acceptance-meta">
                    <span class="mono">#${C.feedback_id}</span>
                    ${$o(C.state)}
                    <span class="badge badge-neutral">${r(C.correction?.correction_type||"\u2014")}</span>
                    <span class="badge badge-neutral">\u9A57\u6536 ${r(C.acceptance_status||"pending")}</span>
                    ${F.length?`<span class="badge badge-info">\u91CD\u8DD1 ${F.length} \u6B21</span>`:""}
                  </div>
                </div>
                <div class="opencode-item-actions">
                  <button class="btn btn-primary btn-sm" type="button" data-opencode-action="accept-item" data-item-id="${C.id}">\u9A57\u6536\u901A\u904E</button>
                  <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="reject-item" data-item-id="${C.id}">\u9000\u56DE</button>
                </div>
              </header>
              <div class="opencode-compare-grid">
                <div>
                  <span class="opencode-compare-label">Before\uFF08\u539F\u59CB\u56DE\u7B54\uFF09</span>
                  <pre>${r(C.baseline?.answer||"\uFF08\u6C92\u6709\u56DE\u7B54\uFF09")}</pre>
                </div>
                <div>
                  <span class="opencode-compare-label">After\uFF08\u6700\u8FD1\u91CD\u8DD1\uFF09</span>
                  <pre>${r(E?se||"\uFF08\u6C92\u6709\u56DE\u7B54\uFF09":"\u5C1A\u672A\u91CD\u65B0\u9A57\u8B49")}</pre>
                </div>
              </div>
              ${E?`<div class="opencode-diff-row">
                      <span class="badge ${Z.answer_changed?"badge-warn":"badge-neutral"}">\u56DE\u7B54${Z.answer_changed?"\u5DF2\u8B8A\u66F4":"\u672A\u8B8A\u66F4"}</span>
                      <span class="badge badge-neutral">\u5F15\u7528 +${(Z.citations_added||[]).length} / -${(Z.citations_removed||[]).length}</span>
                      <span class="badge badge-neutral">\u6CD5\u898F +${(Z.laws_added||[]).length} / -${(Z.laws_removed||[]).length}</span>
                      <span class="badge badge-neutral">${r(E.current?.answer_source||"\u2014")}</span>
                      <span class="badge badge-neutral">${r(E.current?.retrieval_mode||"\u2014")}</span>
                    </div>`:""}
              <div class="opencode-spec-grid">
                <div><span class="muted">expected_behavior</span><p>${r(C.expected_behavior||"\u2014")}</p></div>
                <div><span class="muted">\u9A57\u6536\u6A19\u6E96</span><p>${r((C.correction?.acceptance_criteria||[]).join("\uFF1B")||"\u2014")}</p></div>
                <div><span class="muted">\u6B63\u78BA\u7B54\u6848\uFF08\u50C5\u9A57\u6536\uFF09</span><p>${r(C.feedback?.correct_answer||"\u2014")}</p></div>
              </div>
              <div class="opencode-item-edit">
                <label>OpenCode \u6839\u56E0\u5206\u6790
                  <textarea class="input" rows="2" data-opencode-root-cause="${C.id}">${r(C.opencode_root_cause||"")}</textarea>
                </label>
                <label>Changed files\uFF08\u6BCF\u884C\u4E00\u7B46\uFF09
                  <textarea class="input" rows="2" data-opencode-changed-files="${C.id}">${r((C.changed_files||[]).join(`
`))}</textarea>
                </label>
                <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="save-item" data-item-id="${C.id}">\u5132\u5B58\u9805\u76EE\u8CC7\u8A0A</button>
              </div>
            </section>`}).join("")}
      </div>
    </div>`},h=async()=>{if(!(i||o))try{if(s=await B.ragOpencodeBatches({limit:30}),i)return;if(l){let w=l;l=null,await b(w);return}n?v():u(),t?.()}catch(w){if(i)return;e.innerHTML=`<div class="report-card">${Be({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6 OpenCode \u6279\u6B21",text:r(w.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</div>`}},b=async w=>{try{if(n=await B.ragOpencodeBatchDetail(w),i)return;v(),t?.()}catch(C){A(C.message||"\u7121\u6CD5\u8B80\u53D6\u6279\u6B21\u660E\u7D30\u3002","danger")}},p=async()=>{if(!n||o)return;o=!0;let w=e.querySelector('[data-opencode-action="rerun"]');ke(w,!0,"\u91CD\u8DD1\u4E2D\u2026");try{n=(await B.ragOpencodeBatchRerun(n.id,5)).batch,v(),A("\u5DF2\u5B8C\u6210\u6279\u6B21\u91CD\u65B0\u9A57\u8B49\uFF0C\u8ACB\u4EBA\u5DE5\u6AA2\u8996 before/after\u3002","ok",5200),t?.()}catch(C){A(C.message||"\u6279\u6B21\u91CD\u65B0\u9A57\u8B49\u5931\u6557\u3002","danger")}finally{o=!1,i||ke(w,!1)}},m=async()=>{if(!n)return;let w=String(e.querySelector("[data-opencode-prs]")?.value||"").split(`
`).map(C=>C.trim()).filter(Boolean).slice(0,20);try{n=await B.ragOpencodeBatchUpdate(n.id,{pr_urls:w,review_comment:d()}),v(),A("\u5DF2\u5132\u5B58\u6279\u6B21\u8CC7\u8A0A\u3002","ok",2600),t?.()}catch(C){A(C.message||"\u5132\u5B58\u6279\u6B21\u8CC7\u8A0A\u5931\u6557\u3002","danger")}},y=async w=>{if(!n)return;let C=String(e.querySelector(`[data-opencode-root-cause="${w}"]`)?.value||""),F=String(e.querySelector(`[data-opencode-changed-files="${w}"]`)?.value||"").split(`
`).map(E=>E.trim()).filter(Boolean).slice(0,50);try{await B.ragOpencodeItemUpdate(n.id,w,{opencode_root_cause:C,changed_files:F}),n=await B.ragOpencodeBatchDetail(n.id),v(),A("\u5DF2\u5132\u5B58\u9805\u76EE\u8CC7\u8A0A\u3002","ok",2600)}catch(E){A(E.message||"\u5132\u5B58\u9805\u76EE\u8CC7\u8A0A\u5931\u6557\u3002","danger")}},_=async(w,C)=>{if(n)try{n=C?await B.ragOpencodeItemAccept(n.id,w,{review_comment:d()}):await B.ragOpencodeItemReject(n.id,w,{review_comment:d()}),v(),A(C?"\u5DF2\u9A57\u6536\u901A\u904E\u3002":"\u5DF2\u9000\u56DE\u9805\u76EE\u3002","ok",3e3),t?.()}catch(F){A(F.message||"\u66F4\u65B0\u9A57\u6536\u72C0\u614B\u5931\u6557\u3002","danger")}},x=async()=>{if(n&&window.confirm("\u78BA\u5B9A\u5C07\u6B64\u6279\u6B21\u6240\u6709\u5F85\u9A57\u6536\u9805\u76EE\u6A19\u8A18\u70BA\u9A57\u6536\u901A\u904E\uFF1F"))try{n=await B.ragOpencodeBatchAccept(n.id,{review_comment:d()}),v(),A("\u6279\u6B21\u5DF2\u9A57\u6536\u901A\u904E\u3002","ok",3200),t?.()}catch(w){A(w.message||"\u6279\u6B21\u9A57\u6536\u5931\u6557\u3002","danger")}};return e.addEventListener("click",w=>{let C=w.target.closest("[data-opencode-action]");if(C){let E=C.dataset.opencodeAction;E==="refresh-acceptance"&&(n=null,h()),E==="back"&&(n=null,h()),E==="rerun"&&p(),E==="save-batch"&&m(),E==="save-item"&&y(Number(C.dataset.itemId)),E==="accept-item"&&_(Number(C.dataset.itemId),!0),E==="reject-item"&&_(Number(C.dataset.itemId),!1),E==="accept-batch"&&x(),E==="download-current"&&n&&Mr(n.id,n.batch_code).catch(Z=>A(Z.message||"\u4E0B\u8F09 handoff \u5931\u6557\u3002","danger"));return}let F=w.target.closest("[data-opencode-batch-open]");F&&b(Number(F.dataset.opencodeBatchOpen))}),{show:()=>{if(n){v(),t?.();return}if(!s&&!l){h();return}if(l){let w=l;l=null,b(w);return}n?v():u(),t?.()},refresh:h,openBatch:b,dispose(){i=!0}}}var _f={new:"warning",triaged:"info",planned:"preview",resolved:"success",dismissed:"neutral"},$d={satisfied:"\u6EFF\u610F",unsatisfied:"\u610F\u898B"},kf={off_topic:"\u7B54\u975E\u6240\u554F",supplement:"\u88DC\u5145\u4E8B\u9805",suggested_answer:"\u5EFA\u8B70\u65B0\u7B54\u6848",wrong_citation:"\u5F15\u7528\u6216\u689D\u865F\u6709\u8AA4",incomplete:"\u7B54\u6848\u4E0D\u5B8C\u6574",wrong_question:"\u4E0D\u662F\u6211\u554F\u7684",wrong_refusal:"\u4E0D\u8A72\u62D2\u7B54\u537B\u62D2\u7B54",slow_or_error:"\u56DE\u61C9\u592A\u6162\u6216\u51FA\u932F",not_helpful:"\u5167\u5BB9\u6C92\u6709\u5E6B\u52A9\u6216\u7121\u6CD5\u4F7F\u7528",tone_style:"\u98A8\u683C\u6216\u8A9E\u6C23",safety_legal:"\u5B89\u5168\u6216\u6CD5\u5F8B\u7591\u616E",other:"\u5176\u4ED6"};function _d(e){return kf[e]||e||"\u2014"}var Sf={new:"\u5F85\u8655\u7406",triaged:"\u5DF2\u5206\u985E",planned:"\u5DF2\u6392\u5165",resolved:"\u5DF2\u89E3\u6C7A",dismissed:"\u4E0D\u8655\u7406"},wo={low:"\u4F4E",medium:"\u4E2D",high:"\u9AD8"},_o=[["unknown","\u5C1A\u672A\u5224\u5B9A"],["query_parse","\u554F\u984C\u89E3\u6790\uFF0F\u65E5\u671F\u689D\u4EF6"],["financial_scope","\u91D1\u878D\u7BC4\u570D\u5224\u65B7"],["law_retrieval","\u6CD5\u898F\uFF0F\u547D\u4EE4\u6AA2\u7D22"],["judgment_retrieval","\u5224\u6C7A\u6AA2\u7D22"],["reranker","Reranker \u6392\u5E8F"],["context_builder","Context \u7D44\u88DD"],["llm_generation","LLM \u751F\u6210"],["citation_audit","\u5F15\u7528\u9A57\u8B49"],["answer_routing","\u56DE\u7B54\u6A21\u5F0F\u8DEF\u7531"],["refusal_policy","\u62D2\u7B54\u653F\u7B56"],["data_quality","\u8CC7\u6599\u54C1\u8CEA\uFF0F\u7248\u672C"]];var ko=[["pending","\u5F85\u6279\u6CE8","\u5C1A\u672A\u6C7A\u5B9A\u8655\u7406\u65B9\u5F0F"],["record","\u50C5\u8A18\u9304","\u5DF2\u770B\u904E\uFF0C\u66AB\u4E0D\u4EA4\u7D66 OpenCode"],["opencode","\u4EA4\u7531 OpenCode","\u9700\u8981\u4FEE\u6B63 RAG \u901A\u7528\u6A5F\u5236"],["data","\u8CC7\u6599\u554F\u984C","\u8CC7\u6599\u7F3A\u6F0F\uFF0F\u7248\u672C\uFF0C\u8D70\u8CC7\u6599\u4FEE\u6B63"],["dismiss","\u4E0D\u8655\u7406","\u95DC\u9589\u9019\u7B46\u56DE\u994B"]],xf=[...ko,["accepted","\u5DF2\u9A57\u6536","\u5DF2\u901A\u904E OpenCode \u5DE5\u4F5C\u9A57\u6536"]],So=[["answer","\u7B54\u6848\u5167\u5BB9\u4E0D\u5C0D",{correction_type:"answer_wrong",root_cause_stage:"llm_generation",answer_verdict:"incorrect",correction_scope:"engine"}],["citation","\u5F15\u7528\u932F\u8AA4\u6216\u6F0F\u5F15\u7528",{correction_type:"wrong_citation",root_cause_stage:"citation_audit",answer_verdict:"partial",correction_scope:"engine"}],["retrieval","\u627E\u4E0D\u5230\u8A72\u627E\u7684\u8CC7\u6599",{correction_type:"retrieval_miss",root_cause_stage:"law_retrieval",answer_verdict:"incorrect",correction_scope:"engine"}],["refusal","\u62D2\u7B54\u5224\u65B7\u4E0D\u5C0D",{correction_type:"wrong_refusal",root_cause_stage:"refusal_policy",answer_verdict:"incorrect",correction_scope:"engine"}],["query","\u554F\u6CD5\u7406\u89E3\u932F\u8AA4",{correction_type:"other",root_cause_stage:"query_parse",answer_verdict:"incorrect",correction_scope:"engine"}],["data_quality","\u8CC7\u6599\u672C\u8EAB\u6709\u554F\u984C",{correction_type:"data_quality",root_cause_stage:"data_quality",answer_verdict:"incorrect",correction_scope:"data"}]];function kd(e){return String(e?.problem_type||"")}function xo(e){return String(e?.disposition||"pending")}function Sd(e){return e==="accepted"?"\u5DF2\u9A57\u6536":ko.find(([t])=>t===e)?.[1]||e}function Af(e){return So.find(([t])=>t===e)?.[1]||"\u5C1A\u672A\u5206\u985E"}function qf(e){return So.find(([t])=>t===e)?.[2]||{correction_type:"unknown",root_cause_stage:"unknown",answer_verdict:"unknown",correction_scope:"engine"}}var Lf=[["unknown","\u5C1A\u672A\u6307\u5B9A"],["law_first","\u6CD5\u898F\u512A\u5148"],["list","\u5224\u6C7A\u5217\u8868"],["structured","\u7D50\u69CB\u5316\u56DE\u7B54"],["semantic","\u4E00\u822C\u8A9E\u610F\u554F\u7B54"],["refusal","\u61C9\u62D2\u7B54"]],Mf=[["unspecified","\u672A\u6307\u5B9A"],["should_answer","\u61C9\u8A72\u56DE\u7B54"],["should_refuse","\u61C9\u8A72\u62D2\u7B54"]],Tr={open:"\u5F85\u8655\u7406",triaged:"\u5DF2\u5206\u985E",planned:"\u5DF2\u6392\u5165",resolved:"\u5DF2\u89E3\u6C7A",dismissed:"\u4E0D\u8655\u7406"},Tf=[["","\u672A\u6A19\u8A3B"],["supports","\u652F\u6301\u7B54\u6848"],["irrelevant","\u8207\u7B54\u6848\u7121\u95DC"],["wrong","\u5167\u5BB9\u6216\u689D\u865F\u932F\u8AA4"],["unsure","\u4E0D\u78BA\u5B9A"]];function yd(e,t){return String(e[t]||"")}function jr(e,t=96){let a=String(e||"").replace(/\s+/g," ").trim();return a?a.length>t?`${a.slice(0,t)}\u2026`:a:"\uFF08\u6C92\u6709\u53EF\u91CD\u73FE\u7684\u554F\u984C\uFF09"}function jf(e){let t=(e?.by_reason||[]).find(a=>a.code==="suggested_answer")?.count||0;return`<div class="metric-grid quality-coverage-grid rag-feedback-metrics">
    <div class="metric-card"><div class="metric-label">\u56DE\u994B\u7E3D\u6578</div><div class="metric-value">${c(e?.total||0)}</div><div class="metric-desc">\u542B\u820A\u7248\u6EFF\u610F\u8207\u65B0\u7248\u610F\u898B</div></div>
    <div class="metric-card"><div class="metric-label">\u610F\u898B\u56DE\u994B</div><div class="metric-value">${c(e?.unsatisfied||0)}</div><div class="metric-desc">\u4E3B\u8981\u6539\u5584\u4F86\u6E90</div></div>
    <div class="metric-card"><div class="metric-label">\u542B\u5EFA\u8B70\u65B0\u7B54\u6848</div><div class="metric-value">${c(t)}</div><div class="metric-desc">\u53EF\u76F4\u63A5\u8F49\u984C\u5EAB draft</div></div>
    <div class="metric-card"><div class="metric-label">\u5F85\u8655\u7406</div><div class="metric-value">${c(e?.new||0)}</div><div class="metric-desc">\u72C0\u614B\u70BA\u5F85\u8655\u7406</div></div>
    <div class="metric-card"><div class="metric-label">\u53EF\u884C\u52D5</div><div class="metric-value">${c(e?.actionable||0)}</div><div class="metric-desc">\u5DF2\u6A19\u8A18\u53EF\u8F49 regression</div></div>
    <div class="metric-card"><div class="metric-label">\u554F\u984C\u7FA4\u7D44</div><div class="metric-value">${c(e?.open_issues||0)}</div><div class="metric-desc">\u672A\u7D50\u6848 Issue</div></div>
  </div>
  ${Ef(e)}`}function Ef(e){let t=Array.isArray(e?.by_root_cause)?e.by_root_cause:[];if(!t.length)return"";let a=Math.max(...t.map(s=>Number(s.count)||0),1);return`<div class="rag-feedback-attribution-stats">
    <div class="report-section-title">\u932F\u8AA4\u968E\u6BB5\u5206\u5E03</div>
    ${t.map(s=>{let n=Number(s.count)||0,i=Math.max(2,n/a*100);return`<div class="rag-feedback-attribution-row">
          <span>${r(s.label||s.code)}</span>
          <span class="rag-feedback-attribution-track"><i style="width:${i}%"></i></span>
          <strong>${c(n)}</strong>
        </div>`}).join("")}
  </div>`}function xd(e,t){let a=e.find(([s])=>s===t);return a?a[1]:t||"\u2014"}function Nf(e,t){let a=Array.isArray(e)?e:[],s=String(t?.issue_id||"");return`<div class="rag-feedback-issues-head">
      <div>
        <div class="report-section-title">\u554F\u984C\u7FA4\u7D44\uFF08Issue\uFF09</div>
        <p class="rag-feedback-issues-note">\u628A\u76F8\u540C root cause \u7684\u56DE\u994B\u9023\u5230\u540C\u4E00\u500B\u7FA4\u7D44\uFF1B\u9EDE\u9078\u7FA4\u7D44\u53EF\u7BE9\u9078\u56DE\u994B\u3002</p>
      </div>
      <span class="badge badge-neutral badge-mono">${c(a.length)} \u7D44</span>
    </div>
    ${a.length?`<div class="rag-feedback-issues">${a.map(n=>`<button type="button" class="rag-feedback-issue${s===String(n.id)?" is-active":""}"
              data-feedback-issue-id="${n.id}">
              <span class="rag-feedback-issue-main">
                <strong>${r(n.title)}</strong>
                <small>${r(xd(_o,n.root_cause_stage))} \xB7 ${r(Tr[n.status]||n.status)}</small>
              </span>
              <span class="rag-feedback-issue-meta">
                <span class="badge badge-neutral">${c(n.feedback_count||0)} \u7B46</span>
                ${n.linked_pr_url?`<a href="${Yt(n.linked_pr_url)}" target="_blank" rel="noopener noreferrer">PR</a>`:""}
              </span>
            </button>`).join("")}</div>`:'<p class="cell-empty">\u5C1A\u672A\u5EFA\u7ACB\u554F\u984C\u7FA4\u7D44\u3002</p>'}`}function Cf(e,t){let a=e?.reason_options||[],s=e?.status_options||[],n=e?.severity_options||[];return`<form class="rag-feedback-filter" data-feedback-filter>
    <input type="hidden" name="issue_id" value="${r(yd(t,"issue_id"))}" />
    <label>\u8655\u7406\u65B9\u5F0F
      <select name="disposition" class="input">
        <option value="">\u5168\u90E8</option>
        ${xf.map(([i,o])=>`<option value="${i}" ${t.disposition===i?"selected":""}>${r(o)}</option>`).join("")}
      </select>
    </label>
    <label class="rag-feedback-filter-wide">\u95DC\u9375\u5B57
      <input class="input" type="search" name="keyword" maxlength="120" value="${r(yd(t,"keyword"))}" placeholder="\u554F\u984C\u3001\u7559\u8A00\u3001request_id" />
    </label>
    <label class="rag-feedback-filter-check">
      <input type="checkbox" name="actionable" ${t.actionable?"checked":""} />
      <span>\u53EA\u770B\u53EF\u884C\u52D5</span>
    </label>
    <div class="rag-feedback-filter-actions">
      <button class="btn btn-secondary btn-sm" type="submit">\u5957\u7528\u7BE9\u9078</button>
      <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="reset">\u6E05\u9664</button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="export">${f("download",13)}<span>\u532F\u51FA\u4EE3\u7406 JSONL</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="evaluate">${f("refresh",13)}<span>\u6279\u6B21\u91CD\u8DD1\u8A55\u4F30</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="experiment">${f("sliders",13)}<span>A/B \u53C3\u6578\u5BE6\u9A57</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="report">${f("activity",13)}<span>\u54C1\u8CEA\u9031\u5831</span></button>
    </div>
    <details class="rag-feedback-filter-advanced">
      <summary>\u9032\u968E\u7BE9\u9078\uFF1A\u985E\u578B\u3001\u72C0\u614B\u3001\u539F\u56E0\u3001\u932F\u8AA4\u968E\u6BB5\u3001\u56B4\u91CD\u5EA6</summary>
      <div class="rag-feedback-filter-advanced-body">
        <label>\u985E\u578B
          <select name="sentiment" class="input">
            <option value="">\u5168\u90E8</option>
            <option value="unsatisfied" ${t.sentiment==="unsatisfied"?"selected":""}>\u610F\u898B\u56DE\u994B</option>
            <option value="satisfied" ${t.sentiment==="satisfied"?"selected":""}>\u6EFF\u610F\uFF08\u820A\u8CC7\u6599\uFF09</option>
          </select>
        </label>
        <label>\u72C0\u614B
          <select name="status" class="input">
            <option value="">\u5168\u90E8</option>
            ${s.map(i=>`<option value="${r(i.code)}" ${t.status===i.code?"selected":""}>${r(i.label)}</option>`).join("")}
          </select>
        </label>
        <label>\u539F\u56E0
          <select name="reason" class="input">
            <option value="">\u5168\u90E8</option>
            ${a.map(i=>`<option value="${r(i.code)}" ${t.reason===i.code?"selected":""}>${r(i.label)}</option>`).join("")}
          </select>
        </label>
        <label>\u56B4\u91CD\u5EA6
          <select name="severity" class="input">
            <option value="">\u5168\u90E8</option>
            ${n.map(i=>`<option value="${r(i.code)}" ${t.severity===i.code?"selected":""}>${r(i.label)}</option>`).join("")}
          </select>
        </label>
        <label>\u932F\u8AA4\u968E\u6BB5
          <select name="root_cause_stage" class="input">
            <option value="">\u5168\u90E8</option>
            ${_o.map(([i,o])=>`<option value="${i}" ${t.root_cause_stage===i?"selected":""}>${r(o)}</option>`).join("")}
          </select>
        </label>
      </div>
    </details>
  </form>`}function Rf(e,t){let a=e?.items||[];return a.length?`<div class="table-wrap">
    <table class="data-table is-compact rag-feedback-table">
      <thead><tr>
        <th>\u6642\u9593</th><th>\u610F\u898B\u9078\u9805</th><th>\u554F\u984C\u6458\u8981</th><th>\u554F\u984C\u985E\u578B</th>
        <th>\u8655\u7406\u65B9\u5F0F</th><th>OpenCode</th><th>\u56B4\u91CD\u5EA6</th>
      </tr></thead>
      <tbody>
        ${a.map(s=>{let n=xo(s),i=n==="opencode"?"warning":n==="data"?"info":n==="dismiss"?"neutral":n==="record"?"success":"neutral";return`<tr data-feedback-id="${s.id}" class="${Number(t)===Number(s.id)?"is-selected":""}">
              <td class="mono">${r(we(s.created_at))}</td>
              <td>${(s.reasons||[]).map(o=>`<span class="badge badge-neutral">${r(_d(o))}</span>`).join(" ")||'<span class="cell-empty">\u2014</span>'}</td>
              <td class="rag-feedback-question-cell">${r(jr(s.question))}</td>
              <td>${r(Af(kd(s)))}</td>
              <td>${Oe(i,Sd(n))}</td>
              <td>${Oe(s.opencode_state==="accepted"?"success":s.opencode_state==="rejected"?"failed":["delivered","verifying"].includes(s.opencode_state)?"warning":"neutral",Os[s.opencode_state]||s.opencode_state||"\u672A\u6A19\u8A18")}</td>
              <td>${r(wo[s.severity]||s.severity||"\u2014")}</td>
            </tr>`}).join("")}
      </tbody>
    </table>
  </div>
  <div class="rag-feedback-pager">
    <span>\u7B2C ${c(e.page||1)} / ${c(e.pages||1)} \u9801\uFF0C\u5171 ${c(e.total||0)} \u7B46</span>
    <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="prev" ${Number(e.page||1)<=1?"disabled":""}>\u4E0A\u4E00\u9801</button>
    <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="next" ${Number(e.page||1)>=Number(e.pages||1)?"disabled":""}>\u4E0B\u4E00\u9801</button>
  </div>`:_t({iconName:"message",title:"\u76EE\u524D\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u4F7F\u7528\u8005\u56DE\u994B",text:"RAG \u56DE\u7B54\u4E0B\u65B9\u7684\u300C\u610F\u898B\u56DE\u994B\u300D\u9001\u51FA\u5F8C\uFF0C\u6703\u5728\u9019\u88E1\u51FA\u73FE\u53EF\u91CD\u73FE\u7684\u5FEB\u7167\u3002"})}function Pf(e){let t=String(e?.jid||"").trim();return t?`jid:${t}`:`law:${String(e?.law_name||"").trim()}:${String(e?.article_no||"").trim()}`}function wd(e,t){let a=Pf(e),s=String(t?.[a]||"");return`<label class="rag-feedback-citation-verdict">\u4F86\u6E90\u5224\u5B9A
    <select class="input" data-citation-verdict data-citation-key="${r(a)}">
      ${Tf.map(([n,i])=>`<option value="${r(n)}" ${s===n?"selected":""}>${r(i)}</option>`).join("")}
    </select>
  </label>`}function If(e,t){let a=Array.isArray(e?.citations)&&e.citations.length?e.citations:Array.isArray(e?.judgments)?e.judgments:[],s=Array.isArray(e?.law_sources)?e.law_sources:[],n=t?.citation_verdicts||{};return`<div class="rag-feedback-replay-grid">
    <section class="rag-feedback-replay-card">
      <div class="report-section-title">\u5224\u6C7A\u5F15\u7528 ${a.length} \u7B46</div>
      ${a.length?a.map(i=>`<article class="rag-feedback-citation">
                <div class="rag-feedback-citation-head">
                  <strong>${r(i.title||i.jid||"\u5224\u6C7A")}</strong>
                  <span class="mono">${r(i.jid||"")}</span>
                </div>
                <div class="rag-feedback-citation-meta">${r([i.court,i.jdate].filter(Boolean).join(" \xB7 "))}</div>
                ${i.snippet?`<p>${r(i.snippet)}</p>`:""}
                ${wd(i,n)}
              </article>`).join(""):'<p class="cell-empty">\u6C92\u6709\u5224\u6C7A\u5F15\u7528\u3002</p>'}
    </section>
    <section class="rag-feedback-replay-card">
      <div class="report-section-title">\u6CD5\u898F\u4F86\u6E90 ${s.length} \u7B46</div>
      ${s.length?s.map(i=>`<article class="rag-feedback-citation">
                <div class="rag-feedback-citation-head">
                  <strong>${r(i.law_name||"\u6CD5\u898F")}</strong>
                  <span>${r(i.article_no||"")}</span>
                </div>
                ${i.snippet||i.text?`<p>${r(i.snippet||i.text)}</p>`:""}
                ${wd(i,n)}
              </article>`).join(""):'<p class="cell-empty">\u6C92\u6709\u6CD5\u898F\u4F86\u6E90\u3002</p>'}
    </section>
  </div>`}function Of(e){if(!e)return"";let t=e.diff||{},a=[["\u7B54\u6848\u8B8A\u66F4",t.answer_changed],["\u4F86\u6E90\u6A21\u5F0F\u8B8A\u66F4",t.answer_source_changed],["\u72C0\u614B\u8B8A\u66F4",t.status_changed],["\u6AA2\u7D22\u6A21\u5F0F\u8B8A\u66F4",t.retrieval_mode_changed]],s=(n,i,o)=>`<div class="rag-feedback-rerun-list">
    <strong>${r(n)}</strong>
    ${(i||[]).length?i.map(l=>`<span class="badge badge-${o}">${r(l)}</span>`).join(" "):'<span class="cell-empty">\u7121</span>'}
  </div>`;return`<section class="report-card rag-feedback-rerun" data-feedback-rerun>
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">CURRENT PIPELINE RERUN</div>
        <div class="report-title">\u7528\u76EE\u524D\u7CFB\u7D71\u91CD\u8DD1\u540C\u4E00\u984C</div>
        <div class="report-sub">\u6B64\u7D50\u679C\u4E0D\u6703\u8986\u5BEB\u539F\u59CB\u5FEB\u7167\uFF1B\u7528\u4F86\u6BD4\u8F03\u4FEE\u6B63\u524D\u5F8C\u3002</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${a.map(([n,i])=>Oe(i?"warning":"success",`${n}\uFF1A${i?"\u6709":"\u7121"}`)).join("")}
      </div>
    </div>
    <div class="report-section">
      <div class="rag-feedback-rerun-grid">
        <div>
          <div class="report-section-title">\u539F\u59CB\u56DE\u7B54</div>
          <pre class="rag-feedback-replay-answer">${r(e.previous?.answer||"")}</pre>
        </div>
        <div>
          <div class="report-section-title">\u76EE\u524D\u7CFB\u7D71\u56DE\u7B54</div>
          <pre class="rag-feedback-replay-answer">${r(e.current?.answer||"")}</pre>
        </div>
      </div>
      <div class="rag-feedback-rerun-lists">
        ${s("\u65B0\u589E\u5224\u6C7A\u5F15\u7528",t.citations_added,"ok")}
        ${s("\u79FB\u9664\u5224\u6C7A\u5F15\u7528",t.citations_removed,"warn")}
        ${s("\u65B0\u589E\u6CD5\u898F\u4F86\u6E90",t.laws_added,"ok")}
        ${s("\u79FB\u9664\u6CD5\u898F\u4F86\u6E90",t.laws_removed,"warn")}
      </div>
      <div class="rag-feedback-detail-grid">
        <div><span class="muted">\u539F\u59CB answer_source</span><strong>${r(e.previous?.answer_source||"\u2014")}</strong></div>
        <div><span class="muted">\u76EE\u524D answer_source</span><strong>${r(e.current?.answer_source||"\u2014")}</strong></div>
        <div><span class="muted">\u539F\u59CB\u6AA2\u7D22\u6A21\u5F0F</span><strong>${r(e.previous?.retrieval_mode||"\u2014")}</strong></div>
        <div><span class="muted">\u76EE\u524D\u6AA2\u7D22\u6A21\u5F0F</span><strong>${r(e.current?.retrieval_mode||"\u2014")}</strong></div>
      </div>
    </div>
  </section>`}function Df(e){if(!e)return"";let t=e.summary||{},a=Array.isArray(e.results)?e.results:[],s=(n,i,o="")=>`<div class="metric-card"><div class="metric-label">${r(n)}</div><div class="metric-value">${c(i||0)}</div>${o?`<div class="metric-desc">${r(o)}</div>`:""}</div>`;return`<div class="report-card rag-feedback-evaluation" data-feedback-evaluation="${e.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">OFFLINE COUNTERFACTUAL EVALUATION</div>
        <div class="report-title">\u6279\u6B21\u91CD\u8DD1\u8A55\u4F30 #${e.id}</div>
        <div class="report-sub">\u5171 ${c(e.total||0)} \u7B46 \xB7 ${r(Se(e.duration_ms||0))} \xB7 \u4EE5\u76EE\u524D pipeline \u91CD\u8DD1\uFF0C\u5C0D\u7167\u539F\u59CB\u5FEB\u7167</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${Oe(t.failed?"warning":"success",t.failed?`${c(t.failed)} \u7B46\u5931\u6557`:"\u5168\u90E8\u5B8C\u6210")}
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-evaluation-metrics">
        ${s("\u6210\u529F",t.succeeded)}
        ${s("\u5931\u6557",t.failed)}
        ${s("\u7B54\u6848\u8B8A\u66F4",t.answer_changed)}
        ${s("\u4F86\u6E90\u6A21\u5F0F\u8B8A\u66F4",t.answer_source_changed)}
        ${s("\u5224\u6C7A\u5F15\u7528\u65B0\u589E",t.citations_added_total)}
        ${s("\u5224\u6C7A\u5F15\u7528\u79FB\u9664",t.citations_removed_total)}
      </div>
      <div class="rag-feedback-evaluation-list">
        ${a.map(n=>`<button type="button" class="rag-feedback-evaluation-row"
              data-feedback-evaluate-open="${n.feedback_id}">
              <span class="rag-feedback-evaluation-question">#${n.feedback_id} ${r(jr(n.question||"",80))}</span>
              <span class="rag-feedback-evaluation-badges">
                ${Oe(n.status==="success"?"success":"danger",n.status==="success"?"\u5B8C\u6210":"\u5931\u6557")}
                ${n.diff?.answer_changed?Oe("warning","\u7B54\u6848\u8B8A\u66F4"):""}
                ${n.diff?.answer_source_changed?Oe("warning","\u4F86\u6E90\u8B8A\u66F4"):""}
                ${(n.diff?.citations_added||[]).length?Oe("info",`+${n.diff.citations_added.length} \u5F15\u7528`):""}
                ${(n.diff?.citations_removed||[]).length?Oe("info",`-${n.diff.citations_removed.length} \u5F15\u7528`):""}
              </span>
            </button>`).join("")}
      </div>
      <details class="rag-feedback-raw">
        <summary>\u5B8C\u6574\u8A55\u4F30 JSON</summary>
        <pre>${r(JSON.stringify(e,null,2))}</pre>
      </details>
    </div>
  </div>`}function Bf(e){if(!e)return"";let t=Array.isArray(e.variants)?e.variants:[],a=Array.isArray(e.results)?e.results:[],s=e.summary||{};return`<div class="report-card rag-feedback-experiment" data-feedback-experiment="${e.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">OFFLINE A/B PARAMETER EXPERIMENT</div>
        <div class="report-title">A/B \u53C3\u6578\u5BE6\u9A57 #${e.id}</div>
        <div class="report-sub">${c(e.feedback_ids?.length||0)} \u7B46\u56DE\u994B \xB7 ${c(t.length)} \u500B\u8B8A\u9AD4 \xB7 ${r(Se(e.duration_ms||0))}</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${Oe("info","\u96E2\u7DDA\u6BD4\u8F03")}
      </div>
    </div>
    <div class="report-section">
      <div class="table-wrap">
        <table class="data-table is-compact rag-feedback-experiment-table">
          <thead><tr>
            <th>\u8B8A\u9AD4</th><th>\u53C3\u6578</th><th>\u6210\u529F</th><th>\u7B54\u6848\u8B8A\u66F4</th>
            <th>\u4F86\u6E90\u8B8A\u66F4</th><th>\u76EE\u524D\u5F15\u7528\u5E73\u5747</th><th>\u5E73\u5747\u8017\u6642</th>
          </tr></thead>
          <tbody>
            ${t.map((n,i)=>{let o=s[n.name]||a[i]?.summary||{},l=n.overrides||{},d=Object.keys(l).length?Object.entries(l).map(([h,b])=>`${h}=${b}`).join(" \xB7 "):"\u76EE\u524D\u8A2D\u5B9A",u=Number(o.succeeded||0),v=u?(Number(o.current_citations_total||0)/u).toFixed(1):"\u2014";return`<tr>
                  <td><strong>${r(n.name)}</strong></td>
                  <td class="mono">${r(d)}</td>
                  <td>${c(u)} / ${c(Number(o.failed||0)+u)}</td>
                  <td>${c(o.answer_changed||0)}</td>
                  <td>${c(o.answer_source_changed||0)}</td>
                  <td>${r(v)}</td>
                  <td>${r(Se(o.avg_duration_ms||0))}</td>
                </tr>`}).join("")}
          </tbody>
        </table>
      </div>
      <p class="rag-feedback-issues-note">\u9019\u662F\u96E2\u7DDA\u5DEE\u7570\u6BD4\u8F03\uFF0C\u4E0D\u662F\u81EA\u52D5\u5224\u5B9A\u54EA\u500B\u8B8A\u9AD4\u6B63\u78BA\uFF1B\u4ECD\u9700\u4EBA\u5DE5 expected behavior \u8207 benchmark \u9A57\u6536\u3002</p>
      <details class="rag-feedback-raw">
        <summary>\u5B8C\u6574\u5BE6\u9A57 JSON</summary>
        <pre>${r(JSON.stringify(e,null,2))}</pre>
      </details>
    </div>
  </div>`}function Ff(e){if(!e)return"";let t=e.totals||{},a=Array.isArray(e.alerts)?e.alerts:[],s=Array.isArray(e.by_root_cause)?e.by_root_cause:[],n=Array.isArray(e.daily)?e.daily:[],i={info:"info",warning:"warn",danger:"danger"};return`<div class="report-card rag-feedback-report" data-feedback-report>
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUALITY REPORT</div>
        <div class="report-title">\u54C1\u8CEA\u9031\u5831\uFF08\u6700\u8FD1 ${c(e.period?.days||7)} \u5929\uFF09</div>
        <div class="report-sub">${r(we(e.generated_at))} \xB7 ${r(e.period?.start||"")} \uFF5E ${r(e.period?.end||"")}</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="download-report">${f("download",13)}<span>\u4E0B\u8F09 Markdown</span></button>
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-report-metrics">
        <div class="metric-card"><div class="metric-label">\u56DE\u994B</div><div class="metric-value">${c(t.feedback||0)}</div><div class="metric-desc">\u610F\u898B ${c(t.unsatisfied||0)}</div></div>
        <div class="metric-card"><div class="metric-label">\u610F\u898B\u7387</div><div class="metric-value">${t.unsatisfied_rate==null?"\u2014":`${Number(t.unsatisfied_rate).toFixed(1)}%`}</div><div class="metric-desc">\u524D\u671F ${t.previous_unsatisfied_rate==null?"\u2014":`${Number(t.previous_unsatisfied_rate).toFixed(1)}%`}</div></div>
        <div class="metric-card"><div class="metric-label">\u53EF\u884C\u52D5</div><div class="metric-value">${c(t.actionable||0)}</div><div class="metric-desc">\u5F85\u8655\u7406 ${c(t.untriaged_actionable||0)}</div></div>
        <div class="metric-card"><div class="metric-label">Issue</div><div class="metric-value">${c(t.open_issues||0)}</div><div class="metric-desc">\u672A\u7D50\u6848</div></div>
        <div class="metric-card"><div class="metric-label">\u5F85\u5BE9\u62BD\u6A23</div><div class="metric-value">${c(t.unreviewed_reviews||0)}</div><div class="metric-desc">\u4E3B\u52D5\u5B78\u7FD2\u4F47\u5217</div></div>
        <div class="metric-card"><div class="metric-label">\u8A55\u4F30\uFF0F\u5BE6\u9A57</div><div class="metric-value">${c(t.evaluations||0)} / ${c(t.experiments||0)}</div><div class="metric-desc">\u672C\u671F\u5831\u544A</div></div>
      </div>
      <div class="rag-feedback-report-alerts">
        ${a.length?a.map(o=>`<div class="rag-feedback-report-alert is-${i[o.level]||"info"}">
                  ${Oe(o.level==="danger"?"danger":o.level==="warning"?"warning":"info",o.level)}
                  <span>${r(o.message)}</span>
                </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u8B66\u793A\u3002</p>'}
      </div>
      <div class="rag-feedback-report-grid">
        <div>
          <div class="report-section-title">\u932F\u8AA4\u968E\u6BB5</div>
          ${s.length?s.map(o=>`<div class="rag-feedback-attribution-row">
                    <span>${r(o.label||o.code)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.count)||0)/Math.max(...s.map(l=>Number(l.count)||0),1)*100)}%"></i></span>
                    <strong>${c(o.count)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u5C1A\u672A\u6A19\u8A3B\u3002</p>'}
        </div>
        <div>
          <div class="report-section-title">\u6BCF\u65E5\u8DA8\u52E2</div>
          ${n.length?n.map(o=>`<div class="rag-feedback-daily-row">
                    <span>${r(o.date)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.unsatisfied)||0)/Math.max(Number(o.total)||1,1)*100)}%"></i></span>
                    <strong>${c(o.unsatisfied)} / ${c(o.total)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u8CC7\u6599\u3002</p>'}
        </div>
      </div>
      <details class="rag-feedback-raw">
        <summary>Markdown \u5831\u544A</summary>
        <pre>${r(e.markdown||"")}</pre>
      </details>
    </div>
  </div>`}function Hf(e){if(!e?.issue)return"";let t=e.issue,a=Array.isArray(e.feedback)?e.feedback:[],s=Array.isArray(e.daily)?e.daily:[],n=Array.isArray(e.by_reason)?e.by_reason:[],i=Math.max(...s.map(o=>Number(o.total)||0),1);return`<div class="report-card rag-feedback-issue-detail" data-issue-detail="${t.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">ISSUE DETAIL \xB7 #${t.id}</div>
        <div class="report-title">${r(t.title)}</div>
        <div class="report-sub">${r(xd(_o,t.root_cause_stage))} \xB7 ${r(Tr[t.status]||t.status)} \xB7 ${c(t.feedback_count||0)} \u7B46\u56DE\u994B</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${Oe(t.status==="resolved"?"success":t.status==="dismissed"?"neutral":"warning",Tr[t.status]||t.status)}
        <button class="judgment-dialog-close" type="button" data-issue-action="close" aria-label="\u95DC\u9589 Issue \u8A73\u60C5">${f("x",14)}</button>
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-issue-metrics">
        <div class="metric-card"><div class="metric-label">\u95DC\u806F\u56DE\u994B</div><div class="metric-value">${c(a.length)}</div></div>
        <div class="metric-card"><div class="metric-label">\u610F\u898B</div><div class="metric-value">${c(a.filter(o=>o.sentiment==="unsatisfied").length)}</div></div>
        <div class="metric-card"><div class="metric-label">\u5F85\u8655\u7406</div><div class="metric-value">${c(a.filter(o=>o.status==="new").length)}</div></div>
        <div class="metric-card"><div class="metric-label">\u5DF2\u89E3\u6C7A</div><div class="metric-value">${c(a.filter(o=>o.status==="resolved").length)}</div></div>
      </div>
      <div class="rag-feedback-report-grid">
        <div>
          <div class="report-section-title">\u6BCF\u65E5\u8DA8\u52E2</div>
          ${s.length?s.map(o=>`<div class="rag-feedback-daily-row">
                    <span>${r(o.date)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.total)||0)/i*100)}%"></i></span>
                    <strong>${c(o.total)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u8DA8\u52E2\u8CC7\u6599\u3002</p>'}
        </div>
        <div>
          <div class="report-section-title">\u539F\u56E0\u5206\u5E03</div>
          ${n.length?n.map(o=>`<div class="rag-feedback-attribution-row">
                    <span>${r(o.label||o.code)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2,(Number(o.count)||0)/Math.max(...n.map(l=>Number(l.count)||0),1)*100)}%"></i></span>
                    <strong>${c(o.count)}</strong>
                  </div>`).join(""):'<p class="cell-empty">\u6C92\u6709\u539F\u56E0\u8CC7\u6599\u3002</p>'}
        </div>
      </div>
      <form class="rag-feedback-issue-form" data-issue-form data-issue-id="${t.id}">
        <label>\u72C0\u614B
          <select class="input" name="status">
            ${Object.entries(Tr).map(([o,l])=>`<option value="${o}" ${t.status===o?"selected":""}>${r(l)}</option>`).join("")}
          </select>
        </label>
        <label>\u56B4\u91CD\u5EA6
          <select class="input" name="severity">
            ${["low","medium","high"].map(o=>`<option value="${o}" ${t.severity===o?"selected":""}>${r(wo[o]||o)}</option>`).join("")}
          </select>
        </label>
        <label class="rag-feedback-issue-form-wide">Linked PR
          <input class="input" type="url" name="linked_pr_url" maxlength="1000" value="${r(t.linked_pr_url||"")}" placeholder="https://github.com/..." />
        </label>
        <div class="rag-feedback-issue-form-actions">
          <span class="rag-feedback-issue-batch-hint">\u6279\u6B21\u5957\u7528\u5230 ${c(a.length)} \u7B46\u95DC\u806F\u56DE\u994B</span>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="plan">${f("clock",13)}<span>\u6A19\u8A18\u5DF2\u6392\u5165</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="resolve">${f("check",13)}<span>\u5168\u90E8\u89E3\u6C7A</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="dismiss">${f("x",13)}<span>\u5168\u90E8\u5FFD\u7565</span></button>
          <button class="btn btn-primary btn-sm" type="submit">${f("check",13)}<span>\u5132\u5B58 Issue</span></button>
        </div>
      </form>
      <div class="rag-feedback-issue-feedback-list">
        ${a.length?a.map(o=>`<button type="button" class="rag-feedback-issue-feedback-row" data-issue-feedback-open="${o.id}">
                  <span class="rag-feedback-issue-feedback-main">
                    <strong>${r(jr(o.question,100))}</strong>
                    <small>#${o.id} \xB7 ${r(we(o.created_at))} \xB7 ${r((o.reasons||[]).join(", ")||"\u672A\u5206\u985E")}</small>
                  </span>
                  ${Oe(_f[o.status]||"neutral",Sf[o.status]||o.status)}
                </button>`).join(""):'<p class="cell-empty">\u9019\u500B\u7FA4\u7D44\u9084\u6C92\u6709\u56DE\u994B\u3002</p>'}
      </div>
    </div>
  </div>`}function zf(e){return!Array.isArray(e)||!e.length?"":`<div class="report-section rag-feedback-conversation">
    <div class="report-section-title">\u6574\u6BB5\u5C0D\u8A71\u6642\u9593\u7DDA \xB7 ${c(e.length)} \u8F2A</div>
    <div class="rag-feedback-conversation-list">
      ${e.map(t=>`<div class="rag-feedback-conversation-turn ${t.feedback_id?"has-feedback":""}">
            <div class="rag-feedback-conversation-meta">
              <span class="badge badge-neutral">\u7B2C ${c(Number(t.turn_index||0)+1)} \u8F2A</span>
              ${t.feedback_id?Oe(t.feedback_scope==="conversation"?"warning":"info",`\u56DE\u994B #${t.feedback_id}${t.feedback_scope==="conversation"?" \xB7 \u6574\u6BB5\u5C0D\u8A71":""}`):""}
              <span class="muted">${r(we(t.created_at))}</span>
            </div>
            <div class="rag-feedback-conversation-question">${r(t.question||"")}</div>
            <div class="rag-feedback-conversation-answer">${r(t.answer_preview||"\uFF08\u6C92\u6709\u56DE\u7B54\u6587\u5B57\uFF09")}</div>
          </div>`).join("")}
    </div>
  </div>`}function Uf(e,t=[]){let a=xo(e),s=kd(e),n=["batched","delivered","verifying","accepted"].includes(String(e.opencode_state||"")),i=e.opencode_batch_code?`\u6279\u6B21 ${e.opencode_batch_code}`:e.opencode_batch_id?`\u6279\u6B21 #${e.opencode_batch_id}`:"\u6279\u6B21",o=e.expected_answer_mode&&e.expected_answer_mode!=="unknown"?e.expected_answer_mode:"unknown",l=e.expected_refusal||"unspecified";return`<div class="report-section rag-feedback-triage-section">
    <div class="rag-feedback-triage-head">
      <div>
        <div class="report-section-title">\u7BA1\u7406\u8005\u6279\u6CE8</div>
        <p class="rag-feedback-triage-note">\u5148\u5224\u65B7\u8655\u7406\u65B9\u5F0F\u8207\u554F\u984C\u985E\u578B\uFF0C\u518D\u5BEB\u4E0B\u300C\u61C9\u8A72\u600E\u9EBC\u6539\u300D\u8207\u9A57\u6536\u6A19\u6E96\uFF1B\u6839\u56E0\u4EA4\u7531 OpenCode \u8A3A\u65B7\uFF0C\u4E0D\u9700\u8981\u7BA1\u7406\u8005\u9810\u5224\u3002</p>
      </div>
      <span class="badge badge-neutral">${r(Os[e.opencode_state]||e.opencode_state||"\u672A\u6A19\u8A18")}</span>
    </div>
    ${n?`<div class="rag-feedback-triage-locked">\u6B64\u56DE\u994B\u5DF2\u51CD\u7D50\u65BC ${r(i)}\uFF08${r(Os[e.opencode_state]||e.opencode_state)}\uFF09\uFF0C\u6279\u6CE8\u898F\u683C\u4E0D\u53EF\u518D\u4FEE\u6539\u3002\u8ACB\u81F3\u300COpencode\u5DE5\u4F5C\u9A57\u6536\u300D\u9000\u56DE\u5F8C\u518D\u4FEE\u6539\u3002</div>`:""}
    <form class="rag-feedback-triage rag-feedback-triage-simple" data-feedback-triage>
      <fieldset class="rag-feedback-choice-group rag-feedback-triage-wide">
        <legend>\u8655\u7406\u65B9\u5F0F</legend>
        <div class="rag-feedback-choice-options">
          ${ko.map(([d,u,v])=>`<label class="rag-feedback-choice-pill" title="${r(v)}">
                <input type="radio" name="disposition" value="${d}" ${a===d?"checked":""} />
                <span>${r(u)}</span>
              </label>`).join("")}
        </div>
      </fieldset>
      <fieldset class="rag-feedback-choice-group rag-feedback-triage-wide">
        <legend>\u554F\u984C\u985E\u578B</legend>
        <div class="rag-feedback-choice-options">
          ${So.map(([d,u,v])=>`<label class="rag-feedback-choice-pill" title="${r(`root cause \u9810\u8A2D\uFF1A${v.root_cause_stage}`)}">
                <input type="radio" name="problem_type" value="${d}" ${s===d?"checked":""} />
                <span>${r(u)}</span>
              </label>`).join("")}
        </div>
      </fieldset>
      <div class="rag-feedback-triage-row rag-feedback-triage-wide">
        <fieldset class="rag-feedback-choice-group">
          <legend>\u56B4\u91CD\u5EA6</legend>
          <div class="rag-feedback-choice-options">
            ${["low","medium","high"].map(d=>`<label class="rag-feedback-choice-pill">
                    <input type="radio" name="severity" value="${d}" ${(e.severity||"medium")===d?"checked":""} />
                    <span>${r(wo[d]||d)}</span>
                  </label>`).join("")}
          </div>
        </fieldset>
      </div>
      <label class="rag-feedback-triage-wide">\u61C9\u8A72\u600E\u9EBC\u6539\uFF08expected_behavior\uFF09
        <textarea class="input" name="expected_behavior" rows="3" maxlength="4000"
          placeholder="\u8ACB\u63CF\u8FF0\uFF1A\u2460\u61C9\u5F15\u7528\u4EC0\u9EBC \u2461\u4E0D\u61C9\u51FA\u73FE\u4EC0\u9EBC \u2462\u56DE\u7B54\u61C9\u5305\u542B\u7684\u91CD\u9EDE">${r(e.expected_behavior||"")}</textarea>
      </label>
      <label class="rag-feedback-triage-wide" data-opencode-criteria ${a==="opencode"?"":"hidden"}>\u9A57\u6536\u6A19\u6E96\uFF08\u6BCF\u884C\u4E00\u689D\uFF1B\u9078\u300C\u4EA4\u7531 OpenCode\u300D\u6642\u81F3\u5C11\u4E00\u689D\uFF09
        <textarea class="input" name="acceptance_criteria" rows="3" maxlength="4000"
          placeholder="\u4F8B\uFF1A\u5FC5\u9808\u5F15\u7528\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5\u7B2C 13 \u689D&#10;\u5FC5\u9808\u5340\u5206\u7533\u8A34\u8207\u8A55\u8B70\u7A0B\u5E8F">${r((e.acceptance_criteria||[]).join(`
`))}</textarea>
      </label>
      <details class="rag-feedback-triage-advanced">
        <summary>\u9032\u968E\u8A2D\u5B9A\uFF1A\u4F86\u6E90\u3001\u56DE\u7B54\u6A21\u5F0F\u3001\u65E5\u671F\u3001\u554F\u984C\u7FA4\u7D44\u3001\u6839\u56E0</summary>
        <div class="rag-feedback-triage-advanced-body">
          <label>\u56DE\u994B\u7BC4\u570D
            <select class="input" name="feedback_scope">
              <option value="turn" ${(e.feedback_scope||"turn")==="turn"?"selected":""}>\u9019\u4E00\u8F2A\u56DE\u7B54</option>
              <option value="conversation" ${e.feedback_scope==="conversation"?"selected":""}>\u6574\u6BB5\u5C0D\u8A71</option>
            </select>
          </label>
          <label>\u9810\u671F\u56DE\u7B54\u6A21\u5F0F
            <select class="input" name="expected_answer_mode">
              ${Lf.map(([d,u])=>`<option value="${d}" ${o===d?"selected":""}>${r(u)}</option>`).join("")}
            </select>
          </label>
          <label>\u9810\u671F\u62D2\u7B54
            <select class="input" name="expected_refusal">
              ${Mf.map(([d,u])=>`<option value="${d}" ${l===d?"selected":""}>${r(u)}</option>`).join("")}
            </select>
          </label>
          <label>\u9810\u671F\u65E5\u671F\u8D77
            <input class="input" type="date" name="expected_date_from" value="${r(e.expected_date_from||"")}" />
          </label>
          <label>\u9810\u671F\u65E5\u671F\u8FC4
            <input class="input" type="date" name="expected_date_to" value="${r(e.expected_date_to||"")}" />
          </label>
          <label>\u5FC5\u8981\u4F86\u6E90\uFF08\u6BCF\u884C\u4E00\u7B46\uFF09
            <textarea class="input" name="required_sources" rows="2" maxlength="4000"
              placeholder="\u4F8B\uFF1A\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5 \u7B2C 13 \u689D\uFF08\u73FE\u884C\u7248\u672C\uFF09">${r((e.required_sources||[]).join(`
`))}</textarea>
          </label>
          <label>\u7981\u6B62\u4F86\u6E90\uFF08\u6BCF\u884C\u4E00\u7B46\uFF09
            <textarea class="input" name="forbidden_sources" rows="2" maxlength="4000"
              placeholder="\u4F8B\uFF1A\u820A\u7248\u689D\u6587\u3001\u7121\u95DC\u5224\u6C7A">${r((e.forbidden_sources||[]).join(`
`))}</textarea>
          </label>
          <label>\u6839\u56E0\u5047\u8A2D\uFF08\u9078\u586B\uFF09
            <textarea class="input" name="root_cause_hypothesis" rows="2" maxlength="4000"
              placeholder="\u4F8B\uFF1A\u6CD5\u898F\u7248\u672C filter \u672A\u5957\u7528\u3002">${r(e.root_cause_hypothesis||"")}</textarea>
          </label>
          <label>\u4EBA\u5DE5\u78BA\u8A8D\u7684\u6B63\u78BA\u7B54\u6848\uFF08\u50C5\u9A57\u6536\u53C3\u8003\uFF0C\u4E0D\u6703\u9032 OpenCode handoff\uFF09
            <textarea class="input" name="correct_answer" rows="3" maxlength="4000"
              placeholder="\u4F8B\uFF1A\u91D1\u878D\u6D88\u8CBB\u8005\u4FDD\u8B77\u6CD5\u7B2C 13 \u689D\uFF1A\u2026\u2026">${r(e.correct_answer||"")}</textarea>
          </label>
          <label>\u554F\u984C\u7FA4\u7D44
            <select class="input" name="issue_id">
              <option value="">\u672A\u5206\u985E</option>
              ${t.map(d=>`<option value="${d.id}" ${Number(e.issue_id)===Number(d.id)?"selected":""}>#${d.id} ${r(d.title)}\uFF08${c(d.feedback_count||0)} \u7B46\uFF09</option>`).join("")}
            </select>
          </label>
          <label>\u5EFA\u7ACB\u65B0\u7FA4\u7D44
            <input class="input" type="text" name="new_issue_title" maxlength="300" placeholder="\u4F8B\uFF1A\u8FD1\u4E8C\u5E74\u65E5\u671F filter \u672A\u5957\u7528" />
          </label>
          <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="create-issue" data-feedback-id="${e.id}">
            ${f("plus",13)}<span>\u5EFA\u7ACB\u4E26\u9023\u7D50</span>
          </button>
        </div>
      </details>
      <label class="rag-feedback-triage-wide">\u5BE9\u67E5\u5099\u8A3B\uFF08\u50C5\u7BA1\u7406\u8005\u53EF\u898B\uFF09
        <textarea class="input" name="review_comment" rows="2" maxlength="4000"
          placeholder="\u4F8B\uFF1A\u5DF2\u78BA\u8A8D\u662F\u5F15\u7528\u689D\u865F\u932F\u8AA4\uFF1B\u5B8C\u6210\u5F8C\u56DE\u586B PR\u3002">${r(e.review_comment||"")}</textarea>
      </label>
      <div class="rag-feedback-triage-actions">
        <button class="btn btn-primary btn-sm" type="submit" ${n?"disabled":""}>${f("check",13)}<span>\u5132\u5B58\u6279\u6CE8</span></button>
        <button class="btn btn-secondary btn-sm" type="button"
          data-feedback-action="rerun" data-feedback-id="${e.id}">
          ${f("refresh",13)}<span>\u7528\u76EE\u524D\u7CFB\u7D71\u91CD\u8DD1</span>
        </button>
        <button class="btn btn-secondary btn-sm" type="button"
          data-feedback-action="promote" data-feedback-id="${e.id}"
          ${e.linked_question_id||!e.actionable||!String(e.expected_behavior||"").trim()?"disabled":""}
          title="${e.linked_question_id?"\u5DF2\u5EFA\u7ACB\u984C\u5EAB draft":"\u9700\u5148\u6A19\u8A18\u53EF\u884C\u52D5\u4E26\u586B\u5BEB expected_behavior"}">
          ${f("plus",13)}<span>${e.linked_question_id?`\u5DF2\u5EFA\u7ACB\u984C\u5EAB draft #${e.linked_question_id}`:"\u5EFA\u7ACB\u984C\u5EAB draft"}</span>
        </button>
      </div>
    </form>
  </div>`}function Gf(e,t=[]){let a=e?.snapshot||{},s=a.pipeline_flow,n=s?Ps(s,{serverDurationMs:Number(a.duration_ms)||0,embedded:!0}):"",i=Array.isArray(e?.events)?e.events:[],o=zf(e?.conversation),l=`<div class="report-section rag-feedback-priority">
      <div class="rag-feedback-priority-head">
        <span class="report-section-title">\u610F\u898B\u56DE\u994B \xB7 \u6700\u512A\u5148\u6AA2\u8996</span>
        ${Oe(e.sentiment==="satisfied"?"success":"warning",$d[e.sentiment]||"\u610F\u898B")}
      </div>
      <div class="rag-feedback-user-reasons">
        <span class="badge badge-neutral">${e.feedback_scope==="conversation"?"\u6574\u6BB5\u5C0D\u8A71":"\u9019\u4E00\u8F2A\u56DE\u7B54"}</span>
        ${(e.reasons||[]).map(d=>`<span class="badge badge-warn">${r(_d(d))}</span>`).join(" ")||'<span class="cell-empty">\u6C92\u6709\u9078\u610F\u898B\u9078\u9805</span>'}
      </div>
      ${e.comment?`<blockquote class="rag-feedback-comment-view">${r(e.comment)}</blockquote>`:'<p class="cell-empty">\u6C92\u6709\u610F\u898B\u5167\u5BB9\u3002</p>'}
      ${e.user_answer?`<div class="rag-feedback-user-answer">
        <div class="rag-feedback-user-answer-label">\u5EFA\u8B70\u7684\u65B0\u7B54\u6848\uFF08\u4F7F\u7528\u8005\u610F\u898B\uFF0C\u672A\u7D93\u9A57\u8B49\uFF1B\u50C5\u4F5C\u984C\u5EAB\u8349\u7A3F\uFF09</div>
        <pre>${r(e.user_answer)}</pre>
      </div>`:""}
    </div>`;return`<section class="report-card rag-feedback-detail" data-feedback-detail="${e.id}">
    ${l}
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">FEEDBACK REPLAY \xB7 #${e.id}</div>
        <div class="report-title">${r(jr(e.question,140))}</div>
        <div class="report-sub">\u9001\u51FA\u6642\u9593 ${r(we(e.created_at))} \xB7 revision ${c(e.revision)} \xB7 request_id <span class="mono">${r(e.request_id)}</span></div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${Oe(e.sentiment==="satisfied"?"success":"warning",$d[e.sentiment]||"\u610F\u898B")}
        ${Oe("neutral",Sd(xo(e)))}
        ${e.opencode_state&&e.opencode_state!=="none"?Oe(e.opencode_state==="accepted"?"success":e.opencode_state==="rejected"?"failed":"warning",Os[e.opencode_state]||e.opencode_state):""}
        ${e.issue?Oe("info",`Issue #${e.issue.id}`):""}
        ${e.linked_question_id?Oe("info",`\u984C\u5EAB #${e.linked_question_id}`):""}
      </div>
    </div>
    ${Uf(e,t)}
    <div class="report-section">
      <div class="rag-feedback-detail-grid">
        <div><span class="muted">answer_source</span><strong>${r(e.answer_source||"\u2014")}</strong></div>
        <div><span class="muted">LLM</span><strong>${r(e.llm_model||"\u2014")}</strong></div>
        <div><span class="muted">Embedding</span><strong>${r(e.embedding_model||"\u2014")}</strong></div>
        <div><span class="muted">Reranker</span><strong>${r(e.reranker_model||"\u2014")}</strong></div>
        <div><span class="muted">\u8017\u6642</span><strong>${r(Se(e.duration_ms||0))}</strong></div>
        <div><span class="muted">\u53EF\u7DE8\u8F2F\u81F3</span><strong>${r(we(e.editable_until))}</strong></div>
        <div><span class="muted">\u984C\u5EAB draft</span><strong>${e.linked_question_id?`#${e.linked_question_id} \xB7 pending_review`:"\u5C1A\u672A\u5EFA\u7ACB"}</strong></div>
      </div>
    </div>
    <div class="report-section">
      <div class="report-section-title">\u91CD\u73FE\u4F7F\u7528\u8005\u770B\u5230\u7684\u554F\u984C\u8207\u56DE\u7B54</div>
      <div class="rag-feedback-replay">
        <div class="rag-feedback-replay-question">${r(a.question||e.question||"")}</div>
        <pre class="rag-feedback-replay-answer">${r(a.answer||"\uFF08\u6C92\u6709\u56DE\u7B54\u6587\u5B57\uFF09")}</pre>
        ${a.notice?`<div class="answer-notice">${r(a.notice)}</div>`:""}
      </div>
      ${If(a,e)}
    </div>
    ${o?`<details class="rag-feedback-raw rag-feedback-conversation-collapse">
            <summary>\u5C0D\u8A71\u6642\u9593\u7DDA</summary>
            ${o}
          </details>`:""}
    ${n?`<details class="rag-feedback-raw rag-feedback-pipeline-collapse">
            <summary>Pipeline \u5FEB\u7167</summary>
            <div class="rag-process-body">${n}</div>
          </details>`:""}
    <div class="report-section">
      <details class="rag-feedback-raw">
        <summary>Retrieval\u3001\u6C7A\u7B56\u8207\u7CFB\u7D71\u7248\u672C</summary>
        <pre>${r(JSON.stringify({retrieval:a.retrieval,system_version:e.system_version,decisions:s?.decisions||[]},null,2))}</pre>
      </details>
      <details class="rag-feedback-raw">
        <summary>\u56DE\u994B\u4E8B\u4EF6 ${i.length} \u7B46</summary>
        <pre>${r(JSON.stringify(i,null,2))}</pre>
      </details>
    </div>
  </section>`}function Ad(e,{onStats:t}={}){let a=null,s={sentiment:"unsatisfied"},n=1,i=null,o=null,l=null,d=[],u=null,v=null,h=null,b=null,p=!1,m=F=>{typeof t=="function"&&t(F)},y=()=>{e.innerHTML=`<div class="report-card rag-feedback-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">USER FEEDBACK</div>
          <div class="report-title">\u4F7F\u7528\u8005\u56DE\u994B</div>
          <div class="report-sub">\u986F\u793A\u4F7F\u7528\u8005\u9001\u51FA\u7684\u610F\u898B\u9078\u9805\u3001\u5167\u5BB9\u8207 server-side snapshot\uFF1B\u539F\u59CB\u610F\u898B\u50C5\u4F9B\u7BA1\u7406\u8005\u6AA2\u8996\uFF0C\u4EE3\u7406\u532F\u51FA\u4E0D\u542B\u7559\u8A00\u3002</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="refresh">${f("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
      <div class="report-section" data-feedback-stats></div>
      <div class="report-section" data-feedback-issues></div>
      <div data-feedback-issue-detail-slot></div>
      <div class="report-section" data-feedback-filter-slot></div>
      <div class="report-section" data-feedback-list></div>
      <div data-feedback-evaluation-slot></div>
      <div data-feedback-experiment-slot></div>
      <div data-feedback-report-slot></div>
      <div data-feedback-detail-slot></div>
    </div>`},_=()=>{if(!a||p)return;let F=e.querySelector("[data-feedback-stats]"),E=e.querySelector("[data-feedback-issues]"),Z=e.querySelector("[data-feedback-issue-detail-slot]"),se=e.querySelector("[data-feedback-filter-slot]"),W=e.querySelector("[data-feedback-list]"),N=e.querySelector("[data-feedback-evaluation-slot]"),k=e.querySelector("[data-feedback-experiment-slot]"),T=e.querySelector("[data-feedback-report-slot]"),H=e.querySelector("[data-feedback-detail-slot]");F&&(F.innerHTML=jf(a.stats||{})),E&&(E.innerHTML=Nf(d,s)),Z&&(Z.innerHTML=Hf(b)),se&&(se.innerHTML=Cf(a,s)),W&&(W.innerHTML=Rf(a,i)),N&&(N.innerHTML=Df(u)),k&&(k.innerHTML=Bf(v)),T&&(T.innerHTML=Ff(h)),H&&(H.innerHTML=o?`${Gf(o,d)}${Of(l)}`:""),m(a.stats||{})},x=async()=>{try{let F=await B.ragFeedbackIssues({limit:100});d=Array.isArray(F?.issues)?F.issues:[]}catch{d=[]}p||_()},L=async()=>{ke(e.querySelector('[data-feedback-action="refresh"]'),!0,"\u8B80\u53D6\u4E2D\u2026");try{a=await B.ragFeedbackList({...s,page:n,page_size:25}),_()}catch(F){let E=e.querySelector("[data-feedback-list]");E&&(E.innerHTML=Be({tone:"danger",title:"\u7121\u6CD5\u8B80\u53D6\u4F7F\u7528\u8005\u56DE\u994B",text:r(F.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})),A("\u4F7F\u7528\u8005\u56DE\u994B\u8B80\u53D6\u5931\u6557\u3002","danger")}finally{ke(e.querySelector('[data-feedback-action="refresh"]'),!1)}},w=async F=>{i=Number(F),l=null,_();try{o=await B.ragFeedbackDetail(i),p||_()}catch(E){A(E.message||"\u7121\u6CD5\u8B80\u53D6\u56DE\u994B\u660E\u7D30\u3002","danger")}},C=F=>{let E=new FormData(F);s={sentiment:String(E.get("sentiment")||""),status:String(E.get("status")||""),reason:String(E.get("reason")||""),severity:String(E.get("severity")||""),issue_id:String(E.get("issue_id")||""),root_cause_stage:String(E.get("root_cause_stage")||""),keyword:String(E.get("keyword")||"").trim(),actionable:E.get("actionable")?"1":"",disposition:String(E.get("disposition")||"")},u=null,v=null,b=null,n=1};return e.addEventListener("change",F=>{let E=F.target.closest?.('[data-feedback-triage] input[name="disposition"]');if(!E)return;let se=E.closest("[data-feedback-triage]")?.querySelector("[data-opencode-criteria]");se&&(se.hidden=E.value!=="opencode")}),e.addEventListener("submit",async F=>{let E=F.target.closest("[data-feedback-filter]");if(E){F.preventDefault(),C(E),i=null,o=null,l=null,await L();return}let Z=F.target.closest("[data-issue-form]");if(Z){F.preventDefault();let W=Z.dataset.issueId,N=new FormData(Z),k=Z.querySelector('button[type="submit"]');ke(k,!0,"\u5132\u5B58\u4E2D\u2026");try{await B.ragFeedbackIssueUpdate(W,{status:String(N.get("status")||""),severity:String(N.get("severity")||""),linked_pr_url:String(N.get("linked_pr_url")||""),expected_version:Number(b?.issue?.version||0)||null}),b=await B.ragFeedbackIssueDetail(W),await x(),_(),A("\u5DF2\u66F4\u65B0\u554F\u984C\u7FA4\u7D44\u3002","ok",4200)}catch(T){if(T.status===409)try{let H=await B.ragFeedbackIssueDetail(W);b?.issue&&(b.issue.version=H?.issue?.version),A("\u554F\u984C\u7FA4\u7D44\u5DF2\u88AB\u5176\u4ED6\u4EBA\u66F4\u65B0\uFF0C\u5DF2\u8F09\u5165\u6700\u65B0\u7248\u672C\u865F\uFF1B\u8ACB\u78BA\u8A8D\u76EE\u524D\u5167\u5BB9\u5F8C\u518D\u5132\u5B58\u3002","warn",7600)}catch{A(T.message||"\u554F\u984C\u7FA4\u7D44\u66F4\u65B0\u5931\u6557\u3002","danger")}else A(T.message||"\u554F\u984C\u7FA4\u7D44\u66F4\u65B0\u5931\u6557\u3002","danger")}finally{ke(k,!1)}return}let se=F.target.closest("[data-feedback-triage]");if(se){if(F.preventDefault(),!o)return;let W=new FormData(se),N={};e.querySelectorAll("[data-citation-verdict]").forEach(ie=>{let Ne=String(ie.value||"").trim(),je=String(ie.dataset.citationKey||"").trim();Ne&&je&&(N[je]=Ne)});let k=ie=>String(W.get(ie)||"").split(`
`).map(Ne=>Ne.trim()).filter(Boolean).slice(0,20),T=String(W.get("disposition")||"pending"),H=String(W.get("problem_type")||"");if(!["pending","dismiss"].includes(T)&&!H){A("\u8ACB\u5148\u9078\u64C7\u554F\u984C\u985E\u578B\uFF0C\u4E0D\u8981\u76F4\u63A5\u6CBF\u7528\u7CFB\u7D71\u731C\u6E2C\u3002","warn",5200),se.querySelector('input[name="problem_type"]')?.focus();return}if(H==="data_quality"&&T==="opencode"){A("\u8CC7\u6599\u672C\u8EAB\u6709\u554F\u984C\u8ACB\u9078\u300C\u8CC7\u6599\u554F\u984C\u300D\uFF0C\u4E0D\u8981\u4EA4\u7D66 OpenCode \u6279\u6B21\u3002","warn",5200);return}let R=String(W.get("expected_behavior")||"").trim(),D=k("acceptance_criteria"),ae=k("required_sources"),ne=Object.values(N).includes("wrong");if(H==="citation"&&!ne&&!ae.length){A("\u5F15\u7528\u554F\u984C\u8ACB\u5148\u5728\u4E0A\u65B9\u6A19\u8A3B\u4F86\u6E90\u5224\u5B9A\uFF0C\u6216\u586B\u5BEB\u5FC5\u8981\u4F86\u6E90\u3002","warn",5200);let ie=e.querySelector("[data-citation-verdict]");ie?ie.focus():se.querySelector('textarea[name="required_sources"]')?.focus();return}if(T==="opencode"&&!R){A("\u9078\u300C\u4EA4\u7531 OpenCode\u300D\u6642\uFF0C\u8ACB\u586B\u5BEB\u300C\u61C9\u8A72\u600E\u9EBC\u6539\u300D\u3002","warn",5200),se.querySelector('textarea[name="expected_behavior"]')?.focus();return}if(T==="opencode"&&!D.length){A("\u9078\u300C\u4EA4\u7531 OpenCode\u300D\u6642\uFF0C\u8ACB\u81F3\u5C11\u586B\u4E00\u689D\u9A57\u6536\u6A19\u6E96\u3002","warn",5200),se.querySelector('textarea[name="acceptance_criteria"]')?.focus();return}let P=qf(H),me=T==="data"||H==="data_quality",le=T==="opencode"&&!me,qe=le?"planned":T==="dismiss"?"dismissed":T==="pending"?"new":"triaged",Pe=!!H,Ee=Pe?me?"data_quality":H==="citation"?ne?"wrong_citation":"missing_citation":P.correction_type:o.correction_type||"unknown",Je=Pe?me?"data":P.correction_scope:o.correction_scope||"engine";N.missing=ae.length>0;let ye=se.querySelector('button[type="submit"]');ke(ye,!0,"\u5132\u5B58\u4E2D\u2026");try{o=await B.ragFeedbackUpdate(o.id,{status:qe,severity:String(W.get("severity")||"medium"),actionable:le||T==="record"&&!!R,expected_behavior:R,correction_type:Ee,correction_scope:Je,scope_confidence:o.scope_confidence??null,required_sources:ae,forbidden_sources:k("forbidden_sources"),acceptance_criteria:D,root_cause_hypothesis:String(W.get("root_cause_hypothesis")||""),correct_answer:String(W.get("correct_answer")||""),opencode_requested:le,root_cause_stage:Pe?P.root_cause_stage:o.root_cause_stage||"unknown",answer_verdict:Pe?P.answer_verdict:o.answer_verdict||"unknown",expected_answer_mode:String(W.get("expected_answer_mode")||"unknown"),expected_refusal:String(W.get("expected_refusal")||"unspecified"),expected_date_from:String(W.get("expected_date_from")||""),expected_date_to:String(W.get("expected_date_to")||""),citation_verdicts:N,feedback_scope:String(W.get("feedback_scope")||"turn")==="conversation"?"conversation":"turn",issue_id:String(W.get("issue_id")||""),review_comment:String(W.get("review_comment")||"")}),_(),A("\u5DF2\u5132\u5B58\u56DE\u994B triage\u3002","ok"),a=await B.ragFeedbackList({...s,page:n,page_size:25}),_()}catch(ie){A(ie.message||"triage \u5132\u5B58\u5931\u6557\u3002","danger")}finally{ke(ye,!1)}}}),e.addEventListener("click",async F=>{let E=F.target.closest("[data-feedback-action]");if(E){let H=E.dataset.feedbackAction;if(H==="refresh"){await L();return}if(H==="reset"){s={sentiment:"unsatisfied"},n=1,i=null,o=null,await L();return}if(H==="prev"){if(n<=1)return;n-=1,await L();return}if(H==="next"){if(n>=Number(a?.pages||1))return;n+=1,await L();return}if(H==="report"){ke(E,!0,"\u7522\u751F\u4E2D\u2026");try{h=await B.ragQualityReport(7),_(),A("\u5DF2\u7522\u751F\u6700\u8FD1 7 \u5929\u54C1\u8CEA\u9031\u5831\u3002","ok",5200)}catch(R){A(R.message||"\u54C1\u8CEA\u9031\u5831\u7522\u751F\u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}if(H==="download-report"){if(!h?.markdown)return;Jt(`rag-quality-report-${new Date().toISOString().slice(0,10)}.md`,h.markdown,"text/markdown;charset=utf-8");return}if(H==="experiment"){ke(E,!0,"\u5BE6\u9A57\u4E2D\u2026");try{v=await B.ragFeedbackExperiment({filters:s,limit:5,variants:EXPERIMENT_PRESETS}),_(),A(`\u5DF2\u5B8C\u6210 ${c(v.feedback_ids?.length||0)} \u7B46 A/B \u53C3\u6578\u5BE6\u9A57\u3002`,"ok",6200)}catch(R){A(R.message||"A/B \u5BE6\u9A57\u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}if(H==="evaluate"){ke(E,!0,"\u8A55\u4F30\u4E2D\u2026");try{u=await B.ragFeedbackEvaluate({filters:s,limit:10}),_(),A(`\u5DF2\u5B8C\u6210 ${c(u.total||0)} \u7B46\u6279\u6B21\u91CD\u8DD1\u8A55\u4F30\u3002`,"ok",6200)}catch(R){A(R.message||"\u6279\u6B21\u8A55\u4F30\u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}if(H==="export"){ke(E,!0,"\u532F\u51FA\u4E2D\u2026");try{let R=await B.ragFeedbackExport(s);Jt(`rag-feedback-agent-${new Date().toISOString().slice(0,10)}.jsonl`,R,"application/x-ndjson;charset=utf-8"),A("\u5DF2\u532F\u51FA\u4EE3\u7406\u7528 JSONL\uFF1B\u4E0D\u542B\u539F\u59CB\u7559\u8A00\u3002","ok")}catch(R){A(R.message||"\u532F\u51FA\u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}if(H==="create-issue"){let R=E.dataset.feedbackId,D=E.closest("[data-feedback-triage]"),ae=String(D?.elements.new_issue_title?.value||"").trim();if(ae.length<4){A("\u554F\u984C\u7FA4\u7D44\u6A19\u984C\u81F3\u5C11\u9700\u8981 4 \u500B\u5B57\u3002","warn"),D?.elements.new_issue_title?.focus();return}let ne=String(D?.elements.root_cause_stage?.value||"unknown"),P=D?.querySelector('input[name="severity"]:checked')?.value||"medium";ke(E,!0,"\u5EFA\u7ACB\u4E2D\u2026");try{let me=await B.ragFeedbackIssueCreate({title:ae,root_cause_stage:ne,severity:P,description:""});o=await B.ragFeedbackUpdate(R,{issue_id:me.id}),await x(),_(),A(`\u5DF2\u5EFA\u7ACB\u554F\u984C\u7FA4\u7D44 #${me.id} \u4E26\u9023\u7D50\u3002`,"ok",6200)}catch(me){A(me.message||"\u5EFA\u7ACB\u554F\u984C\u7FA4\u7D44\u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}if(H==="rerun"){let R=E.dataset.feedbackId;ke(E,!0,"\u91CD\u8DD1\u4E2D\u2026");try{l=await B.ragFeedbackRerun(R),_(),A("\u5DF2\u5B8C\u6210\u76EE\u524D\u7CFB\u7D71\u91CD\u8DD1\uFF0C\u8ACB\u67E5\u770B diff\u3002","ok",5200)}catch(D){A(D.message||"\u91CD\u8DD1\u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}if(H==="promote"){let R=E.dataset.feedbackId;ke(E,!0,"\u5EFA\u7ACB\u4E2D\u2026");try{let D=await B.ragFeedbackPromote(R);o=D.feedback,await x(),_(),A(D.reused?`\u5DF2\u9023\u7D50\u65E2\u6709\u984C\u5EAB draft #${D.item.id}\u3002`:`\u5DF2\u5EFA\u7ACB\u984C\u5EAB draft #${D.item.id}\uFF08pending_review\uFF09\u3002`,"ok",6200),a=await B.ragFeedbackList({...s,page:n,page_size:25}),_()}catch(D){A(D.message||"\u5EFA\u7ACB\u984C\u5EAB draft \u5931\u6557\u3002","danger")}finally{ke(E,!1)}return}}let Z=F.target.closest("[data-issue-batch]");if(Z){let H=b?.issue?.id;if(!H)return;let R=String(Z.dataset.issueBatch||""),D=R==="plan"?"\u6A19\u8A18\u70BA\u5DF2\u6392\u5165":R==="resolve"?"\u5168\u90E8\u89E3\u6C7A":"\u5168\u90E8\u5FFD\u7565";if((R==="resolve"||R==="dismiss")&&!window.confirm(`\u78BA\u5B9A\u8981\u5C07\u6B64\u554F\u984C\u7FA4\u7D44\u7684\u5168\u90E8\u56DE\u994B${D}\u55CE\uFF1F`))return;let ae=Z.closest("[data-issue-form]"),ne=String(ae?.elements?.linked_pr_url?.value||"").trim();ke(Z,!0,"\u5957\u7528\u4E2D\u2026");try{let P=await B.ragFeedbackIssueBatch(H,{action:R,linked_pr_url:ne||null,expected_version:Number(b?.issue?.version||0)||null});b=await B.ragFeedbackIssueDetail(H),await Promise.all([x(),L()]),A(`\u5DF2\u5C07 ${c(P.updated)} \u7B46\u56DE\u994B${D}\u3002`,"ok",4600)}catch(P){if(A(P.message||"\u6279\u6B21\u64CD\u4F5C\u5931\u6557\u3002","danger"),P.status===409)try{let me=await B.ragFeedbackIssueDetail(H);b?.issue&&(b.issue.version=me?.issue?.version),A("\u554F\u984C\u7FA4\u7D44\u5DF2\u88AB\u5176\u4ED6\u4EBA\u66F4\u65B0\uFF0C\u5DF2\u8F09\u5165\u6700\u65B0\u7248\u672C\u865F\uFF1B\u76EE\u524D\u8868\u55AE\u5167\u5BB9\u4FDD\u7559\uFF0C\u8ACB\u78BA\u8A8D\u5F8C\u518D\u8A66\u3002","warn",7600)}catch{}}finally{ke(Z,!1)}return}if(F.target.closest("[data-issue-action]")?.dataset.issueAction==="close"){b=null,_();return}let W=F.target.closest("[data-issue-feedback-open]");if(W){await w(W.dataset.issueFeedbackOpen);return}let N=F.target.closest("[data-feedback-evaluate-open]");if(N){await w(N.dataset.feedbackEvaluateOpen);return}let k=F.target.closest("[data-feedback-issue-id]");if(k){if(F.target.closest("a"))return;let H=String(k.dataset.feedbackIssueId||"");if(s.issue_id=String(s.issue_id||"")===H?"":H,n=1,i=null,o=null,l=null,u=null,v=null,b=null,s.issue_id)try{b=await B.ragFeedbackIssueDetail(s.issue_id)}catch(R){A(R.message||"\u7121\u6CD5\u8B80\u53D6\u554F\u984C\u7FA4\u7D44\u8A73\u60C5\u3002","danger")}await L();return}let T=F.target.closest("tr[data-feedback-id]");T&&await w(T.dataset.feedbackId)}),y(),{show(){if(!p)return _(),x(),L()},refresh(){return x(),L()},dispose(){p=!0}}}var qo={draft:{label:"\u8349\u7A3F",badge:"badge-neutral"},pending_review:{label:"\u5F85\u5BE9",badge:"badge-warn"},changes_requested:{label:"\u9000\u56DE\u4FEE\u6539",badge:"badge-warn"},accepted:{label:"\u5DF2\u6838\u51C6",badge:"badge-ok"},rejected:{label:"\u5DF2\u62D2\u7D55",badge:"badge-danger"},retired:{label:"\u5DF2\u522A\u9664\uFF0F\u9000\u5F79",badge:"badge-neutral"}},ka={law_concept:"\u6CD5\u898F\u6982\u5FF5",article_lookup:"\u6307\u5B9A\u689D\u6587",judgment_lookup:"\u5224\u6C7A\u6AA2\u7D22",structured:"\u7D50\u69CB\u5316\u554F\u984C",general:"\u4E00\u822C\u554F\u984C",refusal:"\u62D2\u7D55\u56DE\u7B54"},ws={easy:"\u7C21\u55AE",medium:"\u4E2D\u7B49",hard:"\u56F0\u96E3"},qd={smoke:"Smoke",core:"Core",full:"Full",holdout:"Holdout"};function Bs(e){let t=qo[e]||{label:e||"\u672A\u77E5",badge:"badge-neutral"};return`<span class="badge ${t.badge}">${r(t.label)}</span>`}function Lo(e){return String(e||"").split(`
`).map(t=>t.trim()).filter(Boolean)}function Qf(e){return Lo(e).map(t=>{let[a,s]=t.split("|").map(n=>n.trim());return{law_name:a||"",source_type:s||""}})}function Jf(e){return Lo(e).map(t=>{let[a,s]=t.split("|").map(n=>n.trim());return{law_name:a||"",article_no:s||""}})}function Vf(e){return Lo(e).map(t=>({jid:t.trim()}))}function Wf(e){return(e?.expected_laws||[]).map(t=>[t.law_name,t.source_type].filter(Boolean).join("|")).join(`
`)}function Kf(e){return(e?.expected_articles||[]).map(t=>[t.law_name||t.law_key,t.article_no].filter(Boolean).join("|")).join(`
`)}function Yf(e){return(e?.expected_judgments||[]).map(t=>t.jid).join(`
`)}function Xf(e){return(e?.tags||[]).join(", ")}function Ds(e){return`<div class="qb-empty">${f("info",18)}<span>${r(e)}</span></div>`}function Mo(e){let t=(e.expected_laws||[]).map(i=>i.law_name).filter(Boolean),a=(e.expected_articles||[]).map(i=>`${i.law_name||""} ${i.article_no||""}`.trim()).filter(Boolean),s=(e.expected_judgments||[]).map(i=>i.jid).filter(Boolean),n=[...t.map(i=>`<span class="chip">${r(i)}</span>`),...a.map(i=>`<span class="chip">${r(i)}</span>`),...s.map(i=>`<span class="chip chip-mono">${r(i)}</span>`)];return n.length?`<div class="chips qb-labels">${n.join("")}</div>`:'<span class="qb-muted">\u5C1A\u672A\u6A19\u8A3B expected labels</span>'}function To(){return`<details class="qb-import">
    <summary>${f("upload",14)}JSON \u6279\u6B21\u532F\u5165</summary>
    <p class="qb-muted">\u683C\u5F0F\uFF1A<code>{"items":[{question, question_type, difficulty, expected_laws, expected_articles, expected_judgments, reference_answer, tags, rubric}]}</code>\u3002\u76F8\u540C\u984C\u76EE fingerprint \u9810\u8A2D\u66F4\u65B0\u3002</p>
    <textarea class="input" id="qb-import-json" rows="6" placeholder='{"items":[...]}'></textarea>
    <div class="qb-actions">
      <button class="btn btn-secondary btn-sm" type="button" data-qb-action="import-json">${f("upload",13)}<span>\u532F\u5165 JSON</span></button>
    </div>
  </details>`}function Zf(e){let t=e?.item||{},a=Array.isArray(e?.warnings)?e.warnings:[],s=Array.isArray(t.tags)?t.tags:[];return`<section class="report-card qb-card qb-ai-result">
    <div class="side-card-head">
      <span class="side-card-title">${f("sparkles",14)}llama-server \u5DF2\u5EFA\u7ACB\u984C\u76EE #${t.id}</span>
      ${Bs(t.status)}
    </div>
    <div class="qb-ai-answer">
      <strong>${r(t.question||"")}</strong>
      <div class="qb-ai-meta">
        ${r(ka[t.question_type]||t.question_type||"")}
        \xB7 ${r(ws[t.difficulty]||t.difficulty||"")}
        \xB7 ${r(e?.model||"\u672C\u6A5F llama-server")}
      </div>
      ${Mo(t)}
      ${t.reference_answer?`<div class="qb-reference"><span class="summary-label">llama-server \u53C3\u8003\u7B54\u6848</span><p>${r(t.reference_answer)}</p></div>`:""}
      ${s.length?`<div class="chips">${s.map(n=>`<span class="chip">${r(n)}</span>`).join("")}</div>`:""}
      ${a.length?`<div class="qb-ai-warnings"><strong>\u9700\u8981\u6CE8\u610F</strong><ul>${a.map(n=>`<li>${r(n)}</li>`).join("")}</ul></div>`:""}
      <div class="qb-actions">
        <button class="btn btn-primary btn-sm" type="button" data-qb-action="review-ai-item">${f("shield",13)}<span>\u524D\u5F80\u9A57\u6536</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="reset-ai">${f("plus",13)}<span>\u518D\u65B0\u589E\u4E00\u984C</span></button>
      </div>
    </div>
    ${To()}
  </section>`}function eb(e){return e.aiResult?Zf(e.aiResult):`<section class="report-card qb-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("sparkles",14)}AI \u984C\u5EAB\u65B0\u589E</span>
      <span class="badge badge-neutral">\u672C\u6A5F llama-server</span>
    </div>
    <form class="qb-form qb-ai-form" data-qb-form="ai-create" id="qb-create-form">
      <label class="field qb-wide">
        <span class="field-label">\u984C\u76EE <span class="field-tag">question</span></span>
        <textarea class="input" name="question" rows="4" required placeholder="\u8F38\u5165\u554F\u984C\uFF0Cllama-server \u6703\u56DE\u7B54\u4E26\u81EA\u52D5\u5224\u65B7\u984C\u578B\u3001\u96E3\u5EA6\u3001\u6CD5\u898F\uFF0F\u689D\u6587\u3001\u53C3\u8003\u7B54\u6848\u8207\u6A19\u7C64\u3002">${r(e.aiQuestion||"")}</textarea>
      </label>
      <p class="qb-form-hint">\u9001\u51FA\u5F8C\u7531\u672C\u6A5F llama-server \u56DE\u7B54\u4E26\u81EA\u52D5\u5EFA\u7ACB\u6B04\u4F4D\uFF1B\u984C\u76EE\u6703\u4EE5\u300C\u5F85\u5BE9\u300D\u5EFA\u7ACB\uFF0C\u4ECD\u9700\u4EBA\u5DE5\u8986\u6838\u5F8C\u624D\u6703\u6210\u70BA benchmark-ready\u3002</p>
      <div class="qb-actions">
        <button class="btn btn-primary" type="submit" ${e.aiLoading?"disabled":""}>${e.aiLoading?'<span class="spinner"></span><span>llama-server \u7522\u751F\u4E2D\u2026</span>':`${f("sparkles",14)}<span>\u8B93 llama-server \u7522\u751F\u4E26\u5EFA\u7ACB</span>`}</button>
        <button class="btn btn-secondary" type="button" data-qb-action="reset-ai" ${e.aiLoading?"disabled":""}>\u6E05\u9664</button>
      </div>
    </form>
    ${To()}
  </section>`}function tb(e){let t=Array.isArray(e?.reviews)?e.reviews:[],a=`<div class="side-card-head">
    <span class="side-card-title">${f("shield",14)}\u4EBA\u5DE5\u9A57\u6536\u7D00\u9304</span>
    <span class="badge badge-neutral badge-mono">${c(t.length)} \u7B46</span>
  </div>`;if(!t.length)return`<section class="qb-review-scores-block">
      ${a}
      <div class="qb-empty qb-score-history-empty">\u5C1A\u7121\u4EBA\u5DE5\u9A57\u6536\u7D00\u9304\uFF1B\u5B8C\u6210\u9A57\u6536\u5F8C\u6703\u986F\u793A\u7D50\u679C\u3001\u9000\u56DE\u539F\u56E0\u8207\u6279\u6CE8\u3002</div>
    </section>`;let s=t.map(n=>{let i=Array.isArray(n.reasons)?n.reasons:[];return`<tr>
        <td class="cell-date">${r(we(n.created_at))}</td>
        <td>${r(n.reviewer||"\u533F\u540D")}</td>
        <td>${Bs(n.decision==="approved"?"accepted":n.decision)}</td>
        <td>${r(i.map(o=>Er[o]||o).join("\u3001")||"\u2014")}</td>
        <td class="qb-score-comment">${r(n.comment||"\u2014")}</td>
      </tr>`}).join("");return`<section class="qb-review-scores-block">
    ${a}
    <div class="table-wrap">
      <table class="data-table is-compact qb-score-history-table">
        <thead>
          <tr>
            <th scope="col">\u6642\u9593</th>
            <th scope="col">\u5BE9\u6838\u8005</th>
            <th scope="col">\u7D50\u679C</th>
            <th scope="col">\u9000\u56DE\u539F\u56E0</th>
            <th scope="col">\u6279\u6CE8</th>
          </tr>
        </thead>
        <tbody>${s}</tbody>
      </table>
    </div>
  </section>`}function ab(e){return`<section class="report-card qb-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("edit",14)}\u7DE8\u8F2F\u984C\u76EE #${e.id}</span>
      <button class="btn btn-ghost btn-sm" type="button" data-qb-action="new">\u53D6\u6D88\u7DE8\u8F2F</button>
    </div>
    ${Ed(e)}
    <form class="qb-form" data-qb-form="create" id="qb-create-form">
      <input type="hidden" name="item_id" value="${e.id}" />
      <label class="field qb-wide">
        <span class="field-label">\u984C\u76EE <span class="field-tag">question</span></span>
        <textarea class="input" name="question" rows="3" required placeholder="\u4F8B\u5982\uFF1A\u8B49\u5238\u4EA4\u6613\u6CD5\u5C0D\u5167\u7DDA\u4EA4\u6613\u6709\u4EC0\u9EBC\u898F\u7BC4\uFF1F">${r(e?.question||"")}</textarea>
      </label>
      <div class="qb-form-grid">
        <label class="field"><span class="field-label">\u984C\u578B</span>
          <select class="select" name="question_type">${Object.entries(ka).map(([t,a])=>`<option value="${t}" ${e?.question_type===t?"selected":""}>${a}</option>`).join("")}</select>
        </label>
        <label class="field"><span class="field-label">\u96E3\u5EA6</span>
          <select class="select" name="difficulty">${Object.entries(ws).map(([t,a])=>`<option value="${t}" ${e?.difficulty===t?"selected":""}>${a}</option>`).join("")}</select>
        </label>
        <label class="field"><span class="field-label">\u53EF\u898B\u6027</span>
          <select class="select" name="visibility">
            <option value="shared" ${e?.visibility!=="holdout"?"selected":""}>\u5171\u7528</option>
            <option value="holdout" ${e?.visibility==="holdout"?"selected":""}>Holdout</option>
          </select>
        </label>
      </div>
      <div class="qb-form-grid">
        <label class="field"><span class="field-label">\u9810\u671F\u6CD5\u898F\uFF0F\u547D\u4EE4 <span class="field-tag">\u6BCF\u884C\u4E00\u7B46\uFF0C\u53EF\u52A0 |law/order</span></span>
          <textarea class="input" name="expected_laws" rows="3" placeholder="\u8B49\u5238\u4EA4\u6613\u6CD5&#10;\u9280\u884C\u6CD5|law">${r(Wf(e))}</textarea>
        </label>
        <label class="field"><span class="field-label">\u9810\u671F\u689D\u6587 <span class="field-tag">\u6CD5\u898F|\u7B2C 157-1 \u689D</span></span>
          <textarea class="input" name="expected_articles" rows="3" placeholder="\u8B49\u5238\u4EA4\u6613\u6CD5|\u7B2C 157-1 \u689D&#10;\u8B49\u5238\u4EA4\u6613\u6CD5|\u7B2C 171 \u689D">${r(Kf(e))}</textarea>
        </label>
        <label class="field"><span class="field-label">\u9810\u671F\u5224\u6C7A <span class="field-tag">jid\uFF0C\u6BCF\u884C\u4E00\u7B46</span></span>
          <textarea class="input" name="expected_judgments" rows="3" placeholder="TPDM,113,\u91D1\u8A34,27,20241128,1">${r(Yf(e))}</textarea>
        </label>
      </div>
      <label class="field"><span class="field-label">\u53C3\u8003\u7B54\u6848\uFF0Frubric \u8AAA\u660E</span>
        <textarea class="input" name="reference_answer" rows="4" placeholder="\u63D0\u4F9B\u7D66 LLM judge \u8207\u4EBA\u5DE5\u9A57\u6536\u53C3\u8003\uFF1B\u53EF\u7559\u7A7A\uFF0C\u4F46\u54C1\u8CEA\u8A55\u5206\u6703\u8F03\u5F31\u3002">${r(e?.reference_answer||"")}</textarea>
      </label>
      <div class="qb-form-grid">
        <label class="field"><span class="field-label">\u6A19\u7C64 <span class="field-tag">\u9017\u865F\u5206\u9694</span></span>
          <input class="input" name="tags" value="${r(Xf(e))}" placeholder="\u5167\u7DDA\u4EA4\u6613, \u8B49\u5238\u4EA4\u6613\u6CD5" />
        </label>
        <label class="field"><span class="field-label">\u5099\u8A3B</span>
          <input class="input" name="notes" value="${r(e?.notes||"")}" placeholder="\u4F86\u6E90\u3001\u6A19\u8A3B\u7406\u7531\u6216\u5F85\u78BA\u8A8D\u4E8B\u9805" />
        </label>
      </div>
      <label class="checkbox-field qb-checkbox">
        <input type="checkbox" name="must_refuse" ${e?.rubric?.must_refuse?"checked":""} />
        <span>\u6B64\u984C\u61C9\u6B63\u78BA\u62D2\u7D55\u56DE\u7B54\uFF08\u7121\u8CC7\u6599\uFF0F\u8D85\u51FA\u7BC4\u570D\uFF09</span>
      </label>
      <div class="qb-actions">
        <button class="btn btn-primary" type="submit">${f("check",14)}<span>\u5132\u5B58\u65B0\u7248\u672C</span></button>
        <button class="btn btn-secondary" type="button" data-qb-action="reset-create">\u6E05\u9664</button>
      </div>
      <div class="qb-form-hint">\u4FEE\u6539\u5DF2\u5B58\u5728\u7684\u984C\u76EE\u6703\u5EFA\u7ACB\u65B0\u7248\u672C\uFF1B\u5DF2\u6838\u51C6\u984C\u76EE\u4FEE\u6539\u5F8C\u6703\u56DE\u5230\u5F85\u5BE9\uFF0C\u9700\u91CD\u65B0\u9A57\u6536\u3002</div>
    </form>
    ${tb(e)}
    ${To()}
  </section>`}function sb(e,t){return e?ab(e):eb(t)}function nb(e){let t=e?.latest_review||e?.reviews?.[0]||null;if(!t)return'<div class="qb-latest-review is-empty">\u5C1A\u7121\u4EBA\u5DE5\u9A57\u6536\u7D00\u9304</div>';let a=Array.isArray(t.reasons)?t.reasons:[];return`<div class="qb-latest-review" title="${r(`${we(t.created_at)} \xB7 ${t.reviewer||"\u533F\u540D"}`)}">
    <span class="qb-latest-review-label">\u6700\u8FD1\u9A57\u6536</span>
    ${Bs(t.decision==="approved"?"accepted":t.decision)}
    ${a.map(s=>`<span class="chip">${r(Er[s]||s)}</span>`).join("")}
    ${t.comment?`<span class="qb-latest-review-comment">${r(t.comment)}</span>`:""}
    <span class="qb-latest-review-meta">${r(t.reviewer||"\u533F\u540D")} \xB7 ${r(we(t.created_at))}</span>
  </div>`}function rb(e){let t=e.status==="retired"||!!e.deleted_at;return`<article class="qb-item" data-qb-item="${e.id}">
    <div class="qb-item-head">
      <span class="qb-id">#${e.id}</span>
      <div class="qb-item-title">
        <strong>${r(e.question)}</strong>
        <span class="qb-meta">
          ${r(ka[e.question_type]||e.question_type)}
          \xB7 ${r(ws[e.difficulty]||e.difficulty)}
          \xB7 v${e.version}
          ${e.stale?' \xB7 <span class="qb-stale">\u5F85\u91CD\u65B0\u9A57\u6536</span>':""}
          ${e.benchmark_ready?' \xB7 <span class="qb-ready">Benchmark ready</span>':""}
        </span>
      </div>
      ${Bs(e.status)}
    </div>
    <div class="qb-fingerprint mono">fingerprint ${r(e.fingerprint?.slice(0,16)||"\u2014")}</div>
    ${Mo(e)}
    <div class="qb-item-foot">
      <span>\u66F4\u65B0 ${r(we(e.updated_at))}</span>
      ${e.reviewed_by?`<span>\u5BE9\u6838 ${r(e.reviewed_by)}</span>`:""}
      ${e.review_comment?`<span class="qb-comment">${r(e.review_comment)}</span>`:""}
      <div class="qb-actions">
        ${t?`<button class="btn btn-primary btn-sm" type="button" data-qb-action="restore" data-id="${e.id}">${f("refresh",13)}<span>\u5FA9\u539F\u984C\u76EE</span></button>`:`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="edit" data-id="${e.id}">${f("edit",13)}<span>\u7DE8\u8F2F</span></button>
               ${["pending_review","changes_requested"].includes(e.status)?"":`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="submit-review" data-id="${e.id}">${f("upload",13)}<span>${e.status==="draft"?"\u9001\u5BE9":"\u91CD\u65B0\u9001\u5BE9"}</span></button>`}
               <button class="btn btn-secondary btn-sm" type="button" data-qb-action="review" data-id="${e.id}">${f("shield",13)}<span>\u9A57\u6536</span></button>
               <button class="btn btn-ghost btn-sm" type="button" data-qb-action="delete" data-id="${e.id}">${f("trash",13)}<span>\u522A\u9664</span></button>`}
      </div>
      ${nb(e)}
    </div>
  </article>`}function ib(e){let t=Array.isArray(e.rotations)?e.rotations:[],a=e.rotationCoverage||{},s=Array.isArray(a.gaps)?a.gaps:[],n={question_type:"\u984C\u578B",difficulty:"\u96E3\u5EA6",law:"\u6CD5\u898F",tag:"\u6A19\u7C64",refusal:"\u62D2\u7B54"};return`<div class="qb-rotation">
    <div class="side-card-head">
      <span class="side-card-title">${f("refresh",14)}Holdout \u8986\u84CB\u8207\u9000\u4F11</span>
      <div class="qb-actions">
        <span class="qb-muted">\u5F85\u8655\u7406 ${c(t.length)} \u7B46</span>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="rotation-plan">${f("plus",13)}<span>\u7522\u751F\u9000\u4F11\u63D0\u6848</span></button>
        <button class="btn btn-ghost btn-sm" type="button" data-qb-action="rotation-refresh">${f("refresh",13)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
    </div>
    <p class="qb-muted qb-rotation-note">Holdout \u53EA\u80FD\u7531\u4EBA\u5DE5\u64B0\u5BEB\u65B0\u984C\u76EE\u88DC\u5145\uFF0Cshared \u984C\u76EE\u4E0D\u6703\u81EA\u52D5\u6649\u5347\u3002\u4E0B\u65B9\u7F3A\u53E3\u53EA\u7528\u4F86\u5B89\u6392\u4EBA\u5DE5\u51FA\u984C\uFF1B\u9000\u4F11\u63D0\u6848\u53EA\u91DD\u5C0D\u6709\u5BE6\u969B benchmark \u4F7F\u7528\u3001\u4E14\u8D85\u904E 180 \u5929\u672A\u4F7F\u7528\u7684 holdout \u984C\u76EE\uFF0C\u5957\u7528\u53EA\u6A19\u8A18 stale\uFF0C\u4E0D\u522A\u9664\u984C\u76EE\u3002</p>
    <div class="qb-rotation-coverage">
      <span class="badge badge-neutral">Shared ${c(a.shared||0)}</span>
      <span class="badge badge-neutral">Holdout ${c(a.holdout||0)}</span>
      <span class="badge badge-neutral">\u672A\u4F7F\u7528 holdout ${c(a.unused_holdout||0)}</span>
      ${s.length?s.slice(0,10).map(i=>`<span class="chip">${r(n[i.dimension]||i.dimension)} \xB7 ${r(i.key)} \xB7 shared ${c(i.shared)} / holdout 0</span>`).join(""):'<span class="qb-muted">\u76EE\u524D\u6C92\u6709\u660E\u986F\u7684 holdout \u8986\u84CB\u7F3A\u53E3\u3002</span>'}
    </div>
    ${t.length?`<div class="qb-rotation-list">${t.map(i=>`<div class="qb-rotation-row">
                <div class="qb-rotation-main">
                  <div class="qb-rotation-head">
                    <span class="badge ${i.direction==="promote"?"badge-danger":"badge-warn"}">${i.direction==="promote"?"PROMOTE \xB7 \u5DF2\u505C\u7528":"RETIRE \xB7 STALE"}</span>
                    <span class="qb-muted">#${i.id} \xB7 \u984C\u76EE #${i.item?.id??"\u2014"} v${i.item?.version??"\u2014"} \xB7 ${r(ka[i.item?.question_type]||i.item?.question_type||"")} \xB7 ${r(ws[i.item?.difficulty]||i.item?.difficulty||"")}</span>
                  </div>
                  <div class="qb-rotation-question">${r(i.item?.question||"\u984C\u76EE\u5DF2\u4E0D\u5B58\u5728")}</div>
                  <div class="qb-muted qb-rotation-reason">${r(i.reason||"")}</div>
                </div>
                <div class="qb-rotation-actions">
                  <button class="btn btn-primary btn-sm" type="button" data-qb-action="rotation-apply" data-id="${i.id}" ${i.direction==="promote"?"disabled":""}>${f("check",13)}<span>\u6A19\u8A18 stale</span></button>
                  <button class="btn btn-ghost btn-sm" type="button" data-qb-action="rotation-reject" data-id="${i.id}">${f("x",13)}<span>\u62D2\u7D55</span></button>
                </div>
              </div>`).join("")}</div>`:Ds("\u76EE\u524D\u6C92\u6709\u5F85\u8655\u7406\u7684\u9000\u4F11\u63D0\u6848\u3002")}
  </div>`}function ob(e){return`<section class="report-card qb-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("database",14)}\u984C\u5EAB\u7BA1\u7406</span>
      <div class="qb-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="new">${f("plus",13)}<span>\u65B0\u589E</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="revalidate">${f("refresh",13)}<span>\u91CD\u65B0\u9A57\u8B49</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="export">${f("download",13)}<span>\u532F\u51FA JSON</span></button>
      </div>
    </div>
    ${ib(e)}
    <form class="qb-filters" data-qb-form="filter">
      <input class="input" name="query" type="search" placeholder="\u641C\u5C0B\u984C\u76EE\u6216\u53C3\u8003\u7B54\u6848" value="${r(e.filters.query)}" />
      <select class="select" name="status">
        <option value="">\u5168\u90E8\u72C0\u614B</option>
        ${Object.entries(qo).map(([t,a])=>`<option value="${t}" ${e.filters.status===t?"selected":""}>${a.label}</option>`).join("")}
      </select>
      <select class="select" name="question_type">
        <option value="">\u5168\u90E8\u984C\u578B</option>
        ${Object.entries(ka).map(([t,a])=>`<option value="${t}" ${e.filters.question_type===t?"selected":""}>${a}</option>`).join("")}
      </select>
      <select class="select" name="difficulty">
        <option value="">\u5168\u90E8\u96E3\u5EA6</option>
        ${Object.entries(ws).map(([t,a])=>`<option value="${t}" ${e.filters.difficulty===t?"selected":""}>${a}</option>`).join("")}
      </select>
      <div class="qb-tag-filter" data-qb-tag-filter>
        <div class="qb-tag-values">
          ${e.filters.tags.length?e.filters.tags.map(t=>`<span class="chip qb-tag-chip">${r(t)}<button class="qb-tag-remove" type="button" data-qb-action="remove-tag" data-tag="${r(t)}" aria-label="\u79FB\u9664\u6A19\u7C64 ${r(t)}">${f("x",9)}</button></span>`).join(""):'<span class="qb-tag-placeholder">\u6A19\u7C64</span>'}
        </div>
        <button class="qb-tag-add" type="button" data-qb-action="open-tag-search" aria-label="\u52A0\u5165\u6A19\u7C64" aria-haspopup="listbox">${f("plus",13)}</button>
        ${e.filters.tags.map(t=>`<input type="hidden" name="tags" value="${r(t)}" />`).join("")}
        <div class="qb-tag-popover" data-qb-tag-popover hidden>
          <input class="input" type="search" data-qb-tag-search placeholder="\u8F38\u5165\u76F8\u8FD1\u5B57\u641C\u5C0B\u6A19\u7C64\u2026" autocomplete="off" />
          <div class="qb-tag-results" data-qb-tag-results role="listbox" aria-live="polite"></div>
        </div>
      </div>
      <button class="btn btn-primary btn-sm" type="submit">${f("search",13)}<span>\u7BE9\u9078</span></button>
    </form>
    <div class="qb-list">
      ${e.items.length?e.items.map(t=>rb(t)).join(""):Ds("\u76EE\u524D\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u984C\u76EE\u3002")}
    </div>
    <div class="qb-pagination">
      <span>\u5171 ${c(e.total)} \u984C</span>
      <div class="qb-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="prev" ${e.offset<=0?"disabled":""}>\u4E0A\u4E00\u9801</button>
        <button class="btn btn-secondary btn-sm" type="button" data-qb-action="next" ${e.offset+e.limit>=e.total?"disabled":""}>\u4E0B\u4E00\u9801</button>
      </div>
    </div>
  </section>`}var Md=[["pending","\u5F85\u5BE9"],["changes","\u9000\u56DE\u5F85\u4FEE"],["accepted","\u5DF2\u6838\u51C6"]],Ao=[["draft","\u8349\u7A3F"],["rejected","\u5DF2\u62D2\u7D55"]],Td=[["question_unclear","\u984C\u76EE\u4E0D\u6E05\u695A"],["labels_wrong","\u6CD5\u689D\u6A19\u6CE8\u6709\u8AA4"],["answer_wrong","\u53C3\u8003\u7B54\u6848\u6709\u8AA4"],["difficulty_wrong","\u96E3\u5EA6\u6216\u6A19\u7C64\u4E0D\u5C0D"],["other","\u5176\u4ED6"]],Er=Object.fromEntries(Td.map(([e,t])=>[e,t]));function lb(e){let t={pending:["pending_review"],changes:["changes_requested"],accepted:["accepted"],draft:["draft"],rejected:["rejected"]};return t[e]||t.pending}function cb(e){let t=e.stats||{};return{pending:Number(t.pending_review||0),changes:Number(t.changes_requested||0),accepted:Number(t.accepted||0),draft:Number(t.draft||0),rejected:Number(t.rejected||0)}}function db(e){let t=[...Md,...Ao].find(([a])=>a===e);return t?t[1]:"\u5F85\u5BE9"}function ub(e,t){let a=e.reviewFilter||"pending",s={pending:{title:"\u76EE\u524D\u6C92\u6709\u5F85\u5BE9\u984C\u76EE\u3002",text:"\u65B0\u984C\u76EE\u6216\u4FEE\u6539\u5F8C\u7684\u984C\u76EE\u6703\u9032\u5165\u5F85\u5BE9\uFF1B\u6709\u554F\u984C\u7684\u984C\u76EE\u8ACB\u7528\u300C\u9000\u56DE\u300D\u6A19\u8A18\u539F\u56E0\uFF0C\u8B93\u5B83\u79FB\u5230\u9000\u56DE\u5F85\u4FEE\u3002"},changes:{title:"\u76EE\u524D\u6C92\u6709\u9000\u56DE\u5F85\u4FEE\u7684\u984C\u76EE\u3002",text:"\u88AB\u9000\u56DE\u7684\u984C\u76EE\u6703\u7559\u5728\u9019\u88E1\uFF1B\u4FEE\u6539\u4E26\u5B58\u6A94\u5F8C\u6703\u81EA\u52D5\u56DE\u5230\u5F85\u5BE9\uFF0C\u7248\u672C\u865F\u4E5F\u6703\u589E\u52A0\u3002"},accepted:{title:"\u76EE\u524D\u6C92\u6709\u5DF2\u6838\u51C6\u984C\u76EE\u3002",text:"\u984C\u76EE\u901A\u904E\u4EBA\u5DE5\u9A57\u6536\u5F8C\u6703\u5217\u5728\u9019\u88E1\uFF1B\u4E5F\u53EF\u4EE5\u5728\u984C\u5EAB\u7BA1\u7406\u6309\u300C\u9001\u5BE9\u300D\u91CD\u65B0\u9A57\u6536\u3002"},draft:{title:"\u76EE\u524D\u6C92\u6709\u8349\u7A3F\u984C\u76EE\u3002",text:"\u5EFA\u7ACB\u984C\u76EE\u6642\u53D6\u6D88\u52FE\u9078\u300C\u7ACB\u5373\u9001\u5BE9\u300D\u5C31\u6703\u5B58\u6210\u8349\u7A3F\u3002"},rejected:{title:"\u76EE\u524D\u6C92\u6709\u5DF2\u62D2\u7D55\u984C\u76EE\u3002",text:"\u4E0D\u518D\u63A1\u7528\u7684\u984C\u76EE\u53EF\u522A\u9664\uFF1B\u6B77\u53F2 benchmark \u4ECD\u6703\u4FDD\u7559 snapshot\u3002"}}[a]||{title:"\u76EE\u524D\u6C92\u6709\u984C\u76EE\u3002",text:"\u5EFA\u7ACB\u65B0\u984C\u76EE\u5F8C\u6703\u51FA\u73FE\u5728\u9019\u88E1\u3002"},n=[`<button class="btn btn-primary btn-sm" type="button" data-qb-action="new">${f("plus",13)}<span>\u65B0\u589E\u984C\u76EE</span></button>`,a==="pending"&&t.changes?`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="review-filter" data-filter="changes">${f("history",13)}<span>\u67E5\u770B\u9000\u56DE\u5F85\u4FEE ${c(t.changes)}</span></button>`:"",a==="pending"&&t.accepted?`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="review-filter" data-filter="accepted">${f("shield",13)}<span>\u67E5\u770B\u5DF2\u6838\u51C6 ${c(t.accepted)}</span></button>`:"",`<button class="btn btn-secondary btn-sm" type="button" data-qb-action="go-manage">${f("database",13)}<span>\u524D\u5F80\u984C\u5EAB\u7BA1\u7406</span></button>`].filter(Boolean).join("");return`<div class="qb-empty qb-empty-block">
    <span class="qb-empty-icon">${f("info",18)}</span>
    <div class="qb-empty-copy">
      <strong>${r(s.title)}</strong>
      <p>${r(s.text)}</p>
      <div class="qb-actions">${n}</div>
    </div>
  </div>`}function jd(e){return(Array.isArray(e?.latest_review?.reasons)?e.latest_review.reasons:[]).map(a=>Er[a]||a).filter(Boolean)}function pb(e,t){let a=jd(e),n=[e.status==="pending_review"&&e.precheck?.passed===!1?`<span class="qb-review-flag is-warn">${f("alert",10)}\u9810\u6AA2</span>`:"",a.length?`<span class="qb-review-flag">${r(a.slice(0,2).join("\u3001"))}${a.length>2?"\u2026":""}</span>`:""].filter(Boolean).join("");return`<button class="qb-review-item${t?" is-active":""}" type="button" data-qb-action="select-review-item" data-id="${e.id}" aria-pressed="${t?"true":"false"}">
    <span class="qb-review-item-top">
      <span class="qb-id">#${e.id}</span>
      <span class="qb-review-item-meta">
        ${r(ka[e.question_type]||e.question_type)}
        \xB7 ${r(ws[e.difficulty]||e.difficulty)}
        \xB7 v${e.version}
        ${e.benchmark_ready?" \xB7 Benchmark ready":""}
        ${e.stale?' \xB7 <span class="qb-stale">\u5F85\u91CD\u65B0\u9A57\u6536</span>':""}
      </span>
      ${Bs(e.status)}
    </span>
    <strong>${r(e.question)}</strong>
    ${n?`<span class="qb-review-item-flags">${n}</span>`:""}
  </button>`}function mb(e){let t=e.precheck||{},a=Array.isArray(t.checks)?t.checks:[];if(!a.length)return"";let s=Array.isArray(t.missing_citations)?t.missing_citations:[];return`<div class="qb-precheck ${t.passed?"is-ok":"is-warn"}">
    <div class="qb-precheck-head">
      ${f(t.passed?"check":"alert",13)}
      <strong>${t.passed?"\u7CFB\u7D71\u9810\u6AA2\u901A\u904E":"\u7CFB\u7D71\u9810\u6AA2\u6709\u8B66\u793A"}</strong>
    </div>
    <div class="qb-precheck-list">
      ${a.map(n=>`<span class="qb-precheck-item ${n.passed?"is-ok":"is-warn"}">${f(n.passed?"check":"alert",11)}${r(n.label||n.key||"")}</span>`).join("")}
    </div>
    ${s.length?`<div class="qb-precheck-missing">\u672A\u5F15\u7528\uFF1A${r(s.join("\u3001"))}</div>`:""}
  </div>`}function Ed(e){if(e.status!=="changes_requested")return"";let t=e.latest_review;if(!t)return"";let a=jd(e);return`<div class="qb-review-return-note">
    <div class="qb-review-return-note-head">
      ${f("history",13)}
      <strong>\u4E0A\u6B21\u9000\u56DE</strong>
      <span>${r(we(t.created_at))} \xB7 ${r(t.reviewer||"\u533F\u540D")}</span>
    </div>
    ${a.length?`<div class="chips">${a.map(s=>`<span class="chip">${r(s)}</span>`).join("")}</div>`:""}
    ${t.comment?`<p>${r(t.comment)}</p>`:""}
  </div>`}function gb(){return Td.map(([e,t])=>`<label class="qb-reason-chip"><input type="checkbox" name="reasons" value="${e}" /><span>${r(t)}</span></label>`).join("")}function fb(e){return`<article class="qb-review-pane-card qb-review-decision">
    <div class="qb-review-pane-head">
      <div class="qb-review-pane-title">
        <span class="qb-review-item-meta">#${e.id} \xB7 v${e.version} \xB7 ${r(ka[e.question_type]||e.question_type)} \xB7 ${r(ws[e.difficulty]||e.difficulty)}</span>
        <strong>${r(e.question)}</strong>
      </div>
      <div class="qb-review-pane-side">
        ${Bs(e.status)}
        <details class="qb-review-actions-more">
          <summary aria-label="\u66F4\u591A\u64CD\u4F5C" title="\u66F4\u591A\u64CD\u4F5C">\u22EF</summary>
          <div class="qb-review-actions-menu">
            <button class="btn btn-ghost btn-sm" type="button" data-qb-action="edit" data-id="${e.id}">${f("edit",12)}<span>\u7DE8\u8F2F</span></button>
            <button class="btn btn-ghost btn-sm" type="button" data-qb-action="delete" data-id="${e.id}">${f("trash",12)}<span>\u522A\u9664</span></button>
          </div>
        </details>
      </div>
    </div>

    ${Ed(e)}

    <div class="qb-review-decision-body">
      <section class="qb-review-block">
        <div class="qb-review-block-label">\u53C3\u8003\u7B54\u6848</div>
        ${e.reference_answer?`<p class="qb-review-answer">${r(e.reference_answer)}</p>`:`<p class="qb-review-missing">${f("alert",12)} \u5C1A\u672A\u63D0\u4F9B\u53C3\u8003\u7B54\u6848\uFF0C\u6838\u51C6\u524D\u8ACB\u5148\u78BA\u8A8D\u3002</p>`}
      </section>
      <section class="qb-review-block">
        <div class="qb-review-block-label">\u6A19\u6CE8\u6CD5\u898F\uFF0F\u689D\u6587</div>
        ${Mo(e)}
        ${mb(e)}
      </section>
    </div>

    <form class="qb-review-form" data-qb-form="review" data-id="${e.id}">
      <div class="qb-review-primary-actions">
        <button class="btn btn-primary qb-review-approve" type="button" data-qb-action="decide" data-decision="approved" aria-keyshortcuts="A">${f("check",14)}<span>\u6838\u51C6</span><kbd>A</kbd></button>
        <button class="btn btn-secondary qb-review-return-toggle" type="button" data-qb-action="toggle-return" aria-keyshortcuts="R">${f("edit",14)}<span>\u9000\u56DE\u2026</span><kbd>R</kbd></button>
      </div>
      <div class="qb-review-return" data-qb-return-panel hidden>
        <div class="qb-review-reason-grid">${gb()}</div>
        <label class="field"><span class="field-label">\u9000\u56DE\u8AAA\u660E\uFF08\u9078\u586B\uFF09</span><textarea class="input" name="return_comment" rows="2" placeholder="\u4E00\u884C\u8AAA\u660E\u8981\u4FEE\u6539\u7684\u5730\u65B9\u3002"></textarea></label>
        <div class="qb-actions">
          <button class="btn btn-primary btn-sm" type="button" data-qb-action="decide" data-decision="changes_requested">${f("send",13)}<span>\u78BA\u8A8D\u9000\u56DE</span></button>
          <button class="btn btn-ghost btn-sm" type="button" data-qb-action="cancel-return">\u53D6\u6D88</button>
        </div>
      </div>
      <details class="qb-review-note">
        <summary>\u52A0\u8A3B\uFF08\u9078\u586B\uFF09</summary>
        <textarea class="input" name="note" rows="2" placeholder="\u6838\u51C6\u6642\u7684\u5099\u8A3B\u3002"></textarea>
      </details>
    </form>

    <details class="qb-review-meta">
      <summary>\u8A73\u7D30\u8CC7\u8A0A</summary>
      <div class="qb-review-meta-grid">
        <span>Fingerprint</span><code class="mono">${r(e.fingerprint||"\u2014")}</code>
        <span>\u5EFA\u7ACB</span><span>${r(we(e.created_at))}</span>
        <span>\u66F4\u65B0</span><span>${r(we(e.updated_at))}</span>
        ${e.stale_reason?`<span>Stale</span><span class="qb-stale">${r(e.stale_reason)}</span>`:""}
        ${e.latest_review?`<span>\u6700\u8FD1\u9A57\u6536</span><span>${r(we(e.latest_review.created_at))} \xB7 ${r(e.latest_review.reviewer||"\u533F\u540D")}</span>`:""}
      </div>
    </details>
  </article>`}function bb(){return`<div class="qb-empty qb-empty-block qb-review-placeholder">
    <span class="qb-empty-icon">${f("info",18)}</span>
    <div class="qb-empty-copy">
      <strong>\u5F9E\u5DE6\u5074\u9078\u64C7\u984C\u76EE</strong>
      <p>\u5148\u770B\u53C3\u8003\u7B54\u6848\u8207\u6A19\u6CE8\uFF1B\u6C92\u554F\u984C\u6309\u300C\u6838\u51C6\u300D\u6703\u81EA\u52D5\u8DF3\u4E0B\u4E00\u984C\uFF0C\u6709\u554F\u984C\u6309\u300C\u9000\u56DE\u300D\u3002J\uFF0FK \u53EF\u4E0A\u4E0B\u5207\u984C\u3002</p>
    </div>
  </div>`}function vb(e){let t=e.reviewDetail,a=cb(e),s=e.reviewFilter||"pending",n=Md.map(([m,y])=>`<button class="chip qb-review-tab${s===m?" is-active":""}" type="button" role="tab" aria-selected="${s===m?"true":"false"}" data-qb-action="review-filter" data-filter="${m}"><span>${y}</span><span class="qb-review-tab-count">${c(a[m]||0)}</span></button>`).join(""),i=Ao.some(([m])=>m===s)?s:"",o=`<label class="qb-review-more">
    <select class="select" data-qb-review-more aria-label="\u66F4\u591A\u9A57\u6536\u72C0\u614B">
      <option value="">\u66F4\u591A\u2026</option>
      ${Ao.map(([m,y])=>`<option value="${m}" ${i===m?"selected":""}>${r(y)} (${c(a[m]||0)})</option>`).join("")}
    </select>
  </label>`,l=e.reviewItems.filter(m=>m.status==="pending_review"&&m.precheck?.passed===!0),d=s==="pending"&&l.length?`<button class="btn btn-secondary btn-sm qb-review-batch" type="button" data-qb-action="batch-approve">${f("check",13)}<span>\u6279\u6B21\u6838\u51C6\u9810\u6AA2\u901A\u904E ${c(l.length)}</span></button>`:"",u={};if(s==="changes")for(let m of e.reviewItems)for(let y of m.latest_review?.reasons||[])u[y]=(u[y]||0)+1;let v=Object.entries(u).sort((m,y)=>y[1]-m[1]).slice(0,4),h=v.length?`<div class="qb-review-reason-summary">${f("alert",12)}<span>\u5E38\u898B\u9000\u56DE\u539F\u56E0\uFF1A${v.map(([m,y])=>`${r(Er[m]||m)} ${c(y)}`).join(" \xB7 ")}</span></div>`:s==="changes"&&e.reviewItems.length?`<div class="qb-review-reason-summary">${f("info",12)}<span>\u9019\u4E9B\u662F\u820A\u7684\u9000\u56DE\u8CC7\u6599\uFF0C\u7576\u6642\u53EA\u6709\u81EA\u7531\u6587\u5B57\u6279\u6CE8\uFF1B\u65B0\u7684\u9000\u56DE\u6703\u8A18\u9304\u7D50\u69CB\u5316\u539F\u56E0\u3002</span></div>`:"",b=e.reviewItems.length?e.reviewItems.map(m=>pb(m,Number(t?.id)===Number(m.id))).join(""):`<div class="qb-empty qb-empty-compact">${f("info",16)}<span>\u76EE\u524D\u6C92\u6709${r(db(s))}\u984C\u76EE\u3002</span></div>`,p=t?fb(t):e.reviewItems.length?bb():ub(e,a);return`<section class="report-card qb-card qb-review-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("shield",14)}\u984C\u5EAB\u4EBA\u5DE5\u9A57\u6536</span>
      <span class="badge ${a.pending?"badge-warn":"badge-neutral"}">\u5F85\u5BE9 ${c(a.pending)}</span>
    </div>
    <p class="qb-review-hint">\u5148\u770B\u53C3\u8003\u7B54\u6848\u8207\u6A19\u6CE8\u3002\u6838\u51C6\u53EA\u9700\u4E00\u6B21\u9EDE\u64CA\uFF0C\u6703\u81EA\u52D5\u8DF3\u4E0B\u4E00\u984C\uFF1B\u6709\u554F\u984C\u518D\u6309\u300C\u9000\u56DE\u300D\u9078\u539F\u56E0\u3002\u7CFB\u7D71\u9810\u6AA2\u53EA\u662F\u8F14\u52A9\uFF0C\u4E0D\u6703\u81EA\u52D5\u6838\u51C6\u3002</p>
    <div class="qb-review-toolbar">
      <div class="qb-review-tabs" role="tablist" aria-label="\u9A57\u6536\u72C0\u614B">${n}</div>
      ${o}
      ${d}
    </div>
    ${h}
    <div class="qb-review-split">
      <aside class="qb-review-list-pane" aria-label="\u9A57\u6536\u984C\u76EE\u6E05\u55AE">
        <div class="qb-review-list">${b}</div>
      </aside>
      <section class="qb-review-detail-pane" aria-live="polite">${p}</section>
    </div>
  </section>`}function yn(e){if(e==null||e==="")return"";let t=Number(e);return Number.isFinite(t)?`${Math.round(t*100)}%`:""}function hb(e){if(!e||typeof e!="object")return"\u5F15\u7528";let t=String(e.jid||"").trim();if(t)return t;let a=String(e.law_name||"").trim(),s=String(e.article_no||"").trim(),n=`${a} ${s}`.trim();return n||String(e.title||e.text||"\u5F15\u7528").slice(0,80)}function $b(e){let t=e?.metrics||{},a=t.scores||{},s=[["\u6CD5\u898F\u53EC\u56DE",yn(t.law_recall)],["\u689D\u6587\u53EC\u56DE",yn(t.article_recall)],["\u898F\u5247\u5206",yn(a.deterministic)],["Judge",yn(a.judge)],["\u4EBA\u5DE5",yn(a.human)]].filter(([,n])=>n);return s.length?`<div class="qb-bank-stats">${s.map(([n,i])=>`<span class="qb-bank-stat"><span>${r(n)}</span><strong>${r(i)}</strong></span>`).join("")}</div>`:""}function yb(e){let t=Array.isArray(e?.law_sources)?e.law_sources:[],a=Array.isArray(e?.citations)?e.citations:[],s=t.length?`<div class="qb-bank-sources">${t.map(i=>{let o=String(i.law_name||"\u672A\u547D\u540D\u6CD5\u898F"),l=(i.articles||[]).map(u=>String(u.article_no||"").trim()).filter(Boolean),d=`<strong>${r(o)}</strong>${l.length?`<small>${r(l.join("\u3001"))}</small>`:""}`;return i.law_url?`<a class="qb-bank-law" href="${r(Yt(i.law_url))}" target="_blank" rel="noreferrer">${d}</a>`:`<span class="qb-bank-law">${d}</span>`}).join("")}</div>`:"",n=a.length?`<div class="qb-bank-sources qb-bank-citations">${a.map(i=>`<span class="chip chip-mono">${r(hb(i))}</span>`).join("")}</div>`:"";return!s&&!n?"":`<div class="qb-bank-answer-block">
    <div class="qb-bank-section-label"><span>\u5F15\u7528\u4F86\u6E90</span><span>${c(t.length+a.length)} \u7B46</span></div>
    ${s}${n}
  </div>`}function Nd(e,t){if(!e)return`<div class="qb-bank-empty">
      <span class="qb-bank-empty-icon">${f("history",20)}</span>
      <strong>\u5C1A\u7121 RAG \u7B54\u6848</strong>
      <span>\u8DD1\u4E00\u6B21 Benchmark \u5F8C\uFF0C\u6700\u8FD1\u4E00\u6B21\u6210\u529F\u56DE\u7B54\u6703\u986F\u793A\u5728\u9019\u88E1\u3002</span>
    </div>`;let a=Number(e.item_version||0),s=Number(t?.version||0),n=a&&s&&a!==s?`<span class="badge badge-warn">\u7B54\u6848 v${a} \xB7 \u984C\u76EE v${s}</span>`:"",i=e.answer_source==="llm"?"LLM \u751F\u6210":e.answer_source==="structured"?"\u6CD5\u898F\u8CC7\u6599\u5EAB":String(e.answer_source||"RAG");return`<div class="qb-bank-answer-meta">
      <span class="badge badge-ok"><span class="status-dot is-ok"></span>RAG \u5B8C\u6210</span>
      <span class="badge badge-neutral">${r(i)}</span>
      ${n}
      <span class="mono">${r(e.run_label||e.run_id||"")}</span>
      <span>${r(we(e.finished_at))}</span>
      <span>${r(Se(e.duration_ms))}</span>
      ${e.llm_model?`<span class="mono">${r(e.llm_model)}</span>`:""}
    </div>
    <div class="qb-bank-answer-block">
      <div class="qb-bank-section-label"><span>\u56DE\u7B54</span><span>${c(String(e.answer||"").length)} \u5B57</span></div>
      <p class="qb-bank-answer-text">${r(String(e.answer||"").trim()||"\uFF08\u7A7A\u767D\u56DE\u7B54\uFF09")}</p>
    </div>
    ${yb(e)}
    ${$b(e)}`}function Cd(e,t){let a=e.selectedSuiteId,s=t&&e.suiteAnswers?.[String(a)]?.[String(t.id)]||null;return t?`<div class="qb-bank-answer-head">
      <div class="qb-bank-answer-heading">
        <span class="qb-bank-answer-kicker">${f("sparkles",12)}RAG \u6700\u8FD1\u4E00\u6B21\u7B54\u6848</span>
        <strong class="qb-bank-answer-question">#${t.id} ${r(t.question)}</strong>
      </div>
      ${s?`<span class="qb-bank-answer-state">${r(ka[t.question_type]||t.question_type)} \xB7 v${t.version}</span>`:""}
    </div>
    ${Nd(s,t)}`:`<div class="qb-bank-empty">
      <span class="qb-bank-empty-icon">${f("cube",20)}</span>
      <strong>\u9078\u64C7\u984C\u76EE</strong>
      <span>\u5F9E\u5DE6\u5074\u6E05\u55AE\u9078\u64C7\u4E00\u984C\uFF0C\u67E5\u770B\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u3002</span>
    </div>`}function Rd(e){return`<span class="qb-bank-actions">
    <button class="qb-bank-icon" type="button" data-qb-action="edit" data-id="${e.id}" title="\u7DE8\u8F2F\u984C\u76EE" aria-label="\u7DE8\u8F2F\u984C\u76EE #${e.id}">${f("edit",13)}</button>
    <button class="qb-bank-icon is-danger" type="button" data-qb-action="delete" data-id="${e.id}" title="\u5F9E\u984C\u5EAB\u79FB\u9664" aria-label="\u5F9E\u984C\u5EAB\u79FB\u9664 #${e.id}">${f("trash",13)}</button>
  </span>`}function wb(e,t,{selected:a,hasAnswer:s}){return`<div class="qb-bank-row${a?" is-active":""}" data-id="${e.id}">
    <button class="qb-bank-select" type="button" data-qb-action="select-bank-item" data-id="${e.id}" aria-pressed="${a?"true":"false"}">
      <span class="qb-bank-index">${String(t+1).padStart(2,"0")}</span>
      <span class="qb-bank-item-copy">
        <strong>${r(e.question)}</strong>
        <small>${r(ka[e.question_type]||e.question_type)} \xB7 v${e.version} \xB7 ${s?"\u5DF2\u6709 RAG \u7B54\u6848":"\u5C1A\u7121 RAG \u7B54\u6848"}</small>
      </span>
    </button>
    ${Rd(e)}
  </div>`}function _b(e,t,a){return`<article class="qb-bank-full-item" data-id="${e.id}">
    <div class="qb-bank-full-head">
      <span class="qb-bank-index">${String(t+1).padStart(2,"0")}</span>
      <div class="qb-bank-full-title">
        <strong>${r(e.question)}</strong>
        <small>${r(ka[e.question_type]||e.question_type)} \xB7 v${e.version} \xB7 ${r(qo[e.status]?.label||e.status||"")}</small>
      </div>
      ${Rd(e)}
    </div>
    ${Nd(a,e)}
  </article>`}function Ld(e){let t=e.editingSuite,a=Array.isArray(e.suites)?e.suites:[],s=a.find(p=>Number(p.id)===Number(e.selectedSuiteId))||a[0]||null,n=Array.isArray(s?.items)?s.items:[],i=e.suiteAnswers?.[String(s?.id)]||{},o=n.find(p=>Number(p.id)===Number(e.selectedBankItemId))||null,l=!!e.suiteAnswersLoading,d=String(e.suiteAnswersError||""),u=!!e.suiteManageOpen||!a.length,v=e.bankTab==="full"?"full":"split",h=a.length?`<div class="qb-bank-tabs" role="tablist" aria-label="Benchmark \u984C\u5EAB\u6AA2\u8996">
        <button class="qb-bank-tab${v==="split"?" is-active":""}" type="button" role="tab" aria-selected="${v==="split"?"true":"false"}" data-qb-action="bank-tab" data-tab="split">${f("grid",13)}<span>Benchmark \u984C\u5EAB</span><span class="badge badge-neutral">${c(n.length)}</span></button>
        <button class="qb-bank-tab${v==="full"?" is-active":""}" type="button" role="tab" aria-selected="${v==="full"?"true":"false"}" data-qb-action="bank-tab" data-tab="full">${f("table",13)}<span>\u984C\u5EAB\u5168\u5217\u8868</span><span class="badge badge-neutral">${c(n.length)}</span></button>
      </div>`:"",b="";if(!a.length)b=`<div class="qb-bank-empty">
      <span class="qb-bank-empty-icon">${f("cube",20)}</span>
      <strong>\u5C1A\u672A\u5EFA\u7ACB Benchmark \u984C\u5EAB</strong>
      <span>\u5C55\u958B\u4E0B\u65B9 Suite \u8A2D\u5B9A\u4E26\u5EFA\u7ACB\u984C\u5EAB\u5F8C\uFF0C\u5C31\u80FD\u5728\u9019\u88E1\u700F\u89BD\u984C\u76EE\u8207\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u3002</span>
    </div>`;else if(l)b='<div class="qb-bank-loading"><span class="spinner" aria-hidden="true"></span><span>\u8B80\u53D6\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u4E2D\u2026</span></div>';else{let p=d?Be({tone:"warn",title:"\u6700\u8FD1\u4E00\u6B21 RAG \u7B54\u6848\u8B80\u53D6\u5931\u6557",text:r(d)}):"";v==="full"?b=`${p}<div class="qb-bank-full" data-qb-bank-view="full">${n.length?n.map((m,y)=>_b(m,y,i[String(m.id)]||null)).join(""):Ds("\u9019\u500B benchmark \u984C\u5EAB\u76EE\u524D\u6C92\u6709\u984C\u76EE\u3002")}</div>`:b=`${p}<div class="qb-bank-split" data-qb-bank-view="split">
        <div class="qb-bank-list" data-qb-bank-list>${n.length?n.map((m,y)=>wb(m,y,{selected:Number(m.id)===Number(o?.id),hasAnswer:!!i[String(m.id)]})).join(""):Ds("\u9019\u500B benchmark \u984C\u5EAB\u76EE\u524D\u6C92\u6709\u984C\u76EE\u3002")}</div>
        <div class="qb-bank-answer-pane" data-qb-bank-answer>${Cd(e,o)}</div>
      </div>`}return`<section class="report-card qb-card qb-bank-card">
    <div class="side-card-head qb-bank-head">
      <div class="qb-bank-heading">
        <span class="side-card-title">${f("cube",14)}Benchmark \u984C\u5EAB</span>
        <span class="qb-bank-sub">${s?`${r(s.name)} \xB7 v${s.version} \xB7 ${c(s.item_count)} \u984C`:"\u5C1A\u672A\u5EFA\u7ACB suite"}</span>
      </div>
      <div class="qb-bank-controls">
        ${a.length?`<label class="qb-suite-picker"><span>Suite</span><select class="select" data-qb-suite-select aria-label="\u9078\u64C7 benchmark suite">${a.map(p=>`<option value="${p.id}" ${Number(p.id)===Number(s?.id)?"selected":""}>${r(p.name)} \xB7 ${c(p.item_count)} \u984C</option>`).join("")}</select></label>`:""}
        ${s?`<span class="badge ${s.status==="frozen"?"badge-ok":"badge-neutral"}">${s.status==="frozen"?"\u5DF2\u51CD\u7D50":"\u8349\u7A3F"}</span>`:""}
      </div>
    </div>
    ${h}
    ${b}
    <details class="qb-suite-manage" ${u?"open":""}>
      <summary>${f("sliders",14)}Suite \u8A2D\u5B9A\u8207\u7248\u672C <span class="qb-muted">${c(a.length)} \u500B suite \xB7 ${c(e.ready.length)} \u984C benchmark-ready</span></summary>
      <div class="qb-suite-manage-body">
        <form class="qb-suite-form" data-qb-form="suite">
          <input type="hidden" name="suite_id" value="${t?.id||""}" />
          <div class="qb-form-grid">
            <label class="field"><span class="field-label">Suite \u540D\u7A31</span><input class="input" name="name" required value="${r(t?.name||"Pilot 30")}" /></label>
            <label class="field"><span class="field-label">\u7B49\u7D1A</span><select class="select" name="tier">${Object.entries(qd).map(([p,m])=>`<option value="${p}" ${t?.tier===p?"selected":""}>${m}</option>`).join("")}</select></label>
          </div>
          <label class="field"><span class="field-label">\u8AAA\u660E</span><input class="input" name="description" value="${r(t?.description||"30 \u984C pilot\uFF1B\u7528\u65BC RAG benchmark \u8207\u9577\u671F\u540C\u984C\u6BD4\u8F03\u3002")}" /></label>
          <div class="qb-check-list">
            ${e.ready.length?e.ready.map(p=>{let m=t?t.items?.some(y=>Number(y.id)===Number(p.id)):!0;return`<label class="qb-check-row"><input type="checkbox" name="item_ids" value="${p.id}" ${m?"checked":""}/><span><strong>#${p.id}</strong> ${r(p.question)} <small>${r(ka[p.question_type]||p.question_type)}</small></span></label>`}).join(""):Ds("\u6C92\u6709\u5DF2\u9A57\u6536\u4E14 benchmark-ready \u7684\u984C\u76EE\uFF1B\u8ACB\u5148\u5B8C\u6210\u4EBA\u5DE5\u9A57\u6536\u3002")}
          </div>
          <div class="qb-actions">
            <button class="btn btn-primary" type="submit">${f("check",14)}<span>${t?"\u5132\u5B58 suite":"\u5EFA\u7ACB suite"}</span></button>
            ${t?'<button class="btn btn-secondary" type="button" data-qb-action="suite-new">\u53D6\u6D88\u7DE8\u8F2F</button>':""}
          </div>
        </form>
        <div class="qb-list">
          ${a.length?a.map(p=>`<article class="qb-suite">
            <div class="qb-item-head">
              <div class="qb-item-title"><strong>${r(p.name)}</strong><span class="qb-meta">${r(qd[p.tier]||p.tier)} \xB7 v${p.version} \xB7 ${c(p.item_count)} \u984C</span></div>
              <span class="badge ${p.status==="frozen"?"badge-ok":"badge-neutral"}">${p.status==="frozen"?"\u5DF2\u51CD\u7D50":"\u8349\u7A3F"}</span>
            </div>
            <div class="qb-suite-items">${(p.items||[]).slice(0,8).map(m=>`<span class="chip">#${m.id} ${r(m.question.slice(0,22))}${m.question.length>22?"\u2026":""}</span>`).join("")}${p.item_count>8?`<span class="qb-muted">+${p.item_count-8}</span>`:""}</div>
            <div class="qb-actions">
              <button class="btn btn-secondary btn-sm" type="button" data-qb-action="suite-edit" data-id="${p.id}">${f("edit",13)}<span>\u7DE8\u8F2F suite</span></button>
              <button class="btn btn-secondary btn-sm" type="button" data-qb-action="suite-freeze" data-id="${p.id}">${f("shield",13)}<span>\u51CD\u7D50</span></button>
              <button class="btn btn-ghost btn-sm" type="button" data-qb-action="suite-delete" data-id="${p.id}">${f("trash",13)}<span>\u522A\u9664</span></button>
            </div>
          </article>`).join(""):Ds("\u5C1A\u672A\u5EFA\u7ACB benchmark suite\u3002")}
        </div>
      </div>
    </details>
  </section>`}function kb(e){let t=new FormData(e);return{question:String(t.get("question")||"").trim(),question_type:String(t.get("question_type")||"general"),difficulty:String(t.get("difficulty")||"medium"),visibility:String(t.get("visibility")||"shared"),expected_laws:Qf(t.get("expected_laws")),expected_articles:Jf(t.get("expected_articles")),expected_judgments:Vf(t.get("expected_judgments")),reference_answer:String(t.get("reference_answer")||"").trim(),tags:String(t.get("tags")||"").split(",").map(a=>a.trim()).filter(Boolean),notes:String(t.get("notes")||"").trim(),rubric:{must_refuse:!!e.elements.must_refuse?.checked}}}function Pd(e,{onNavigate:t=null,onStats:a=null}={}){let s={create:"question-create",manage:"question-manage",suite:"benchmark-bank",review:"question-review"},n={tab:"",editing:null,editingFrom:"",editingSuite:null,aiQuestion:"",aiLoading:!1,aiResult:null,items:[],total:0,offset:0,limit:50,filters:{query:"",status:"",question_type:"",difficulty:"",tags:[]},stats:{},suites:[],ready:[],selectedSuiteId:null,selectedBankItemId:null,bankTab:"split",suiteAnswers:{},suiteAnswersLoading:!1,suiteAnswersError:"",suiteManageOpen:!1,reviewItems:[],reviewDetail:null,reviewFilter:"pending",rotations:[],rotationCoverage:{}},i=I=>e.querySelector(`#quality-panel-${s[I]}`),o=(I,Q)=>{I&&(I.childElementCount?I.setAttribute("aria-busy","true"):I.innerHTML=`<section class="report-card qb-card"><div class="qb-empty"><span class="spinner"></span><span>${Q}</span></div></section>`)},l=I=>{I?.removeAttribute("aria-busy")},d=0,u=null,v=()=>"anonymous",h=()=>{a&&a(n.stats)},b=I=>{t&&t(I),ae(I)},p=async()=>{try{n.stats=await B.questionBankStats()}catch{n.stats={}}h()},m=()=>{let I=i("create");I&&(I.innerHTML=sb(n.editing,n))},y=(I,Q)=>{let J=I?.querySelector("[data-qb-tag-results]");J&&(J.innerHTML=Q.length?Q.map(ee=>`<button class="qb-tag-option" type="button" role="option" data-qb-action="select-tag" data-tag="${r(ee.tag)}"><span>${r(ee.tag)}</span><small>${c(ee.count)}</small></button>`).join(""):'<div class="qb-tag-empty">\u6C92\u6709\u5176\u4ED6\u76F8\u7B26\u6A19\u7C64</div>')},_=async(I,Q="")=>{if(!I)return;let J=I.querySelector("[data-qb-tag-results]"),ee=++d;J&&(J.innerHTML='<div class="qb-tag-loading"><span class="spinner"></span><span>\u641C\u5C0B\u6A19\u7C64\u2026</span></div>');try{let Y=await B.questionBankTags(Q,12);if(ee!==d)return;let U=(Y.tags||[]).filter(ge=>!n.filters.tags.includes(ge.tag));y(I,U)}catch(Y){if(ee!==d)return;J&&(J.innerHTML=`<div class="qb-tag-empty">${r(Y.message||"\u6A19\u7C64\u641C\u5C0B\u5931\u6557\u3002")}</div>`)}},x=(I,{focus:Q=!1}={})=>{if(!I)return;let J=I.querySelector("[data-qb-tag-popover]"),ee=I.querySelector("[data-qb-tag-search]");!J||!ee||(J.hidden&&(J.hidden=!1,ee.value="",_(I,"")),Q&&(ee.focus(),ee.select()))},L=I=>{u&&(window.clearTimeout(u),u=null);let Q=I?.querySelector("[data-qb-tag-popover]");Q&&(Q.hidden=!0)},w=async I=>{let Q=String(I||"").trim();Q&&(n.filters.tags.includes(Q)?n.filters.tags=n.filters.tags.filter(J=>J!==Q):n.filters.tags=[...n.filters.tags,Q],n.offset=0,await k())},C=()=>{let I=Array.isArray(n.suites)?n.suites:[];if(!I.length)return n.selectedSuiteId=null,n.selectedBankItemId=null,null;let Q=I.find(ee=>Number(ee.id)===Number(n.selectedSuiteId));Q||(Q=I[0],n.selectedSuiteId=Q.id,n.selectedBankItemId=null);let J=Array.isArray(Q.items)?Q.items:[];return J.some(ee=>Number(ee.id)===Number(n.selectedBankItemId))||(n.selectedBankItemId=J[0]?.id??null),Q},F=()=>{let I=i("suite");I&&(I.innerHTML=Ld(n))},E=0,Z=async(I,{force:Q=!1}={})=>{if(!I)return;let J=++E;if(!Q&&n.suiteAnswers[String(I)]){n.suiteAnswersLoading=!1,n.suiteAnswersError="",F();return}n.suiteAnswersLoading=!0,n.suiteAnswersError="",F();try{let ee=await B.benchmarkSuiteLatestAnswers(I);if(J!==E)return;n.suiteAnswers[String(I)]=ee.answers||{}}catch(ee){if(J!==E)return;n.suiteAnswersError=ee.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}finally{J===E&&(n.suiteAnswersLoading=!1,F())}},se=async I=>{n.selectedSuiteId=I,n.selectedBankItemId=null,n.suiteAnswersError="";let Q=C();if(!Q){F();return}await Z(Q.id)},W=I=>{n.bankTab=I==="full"?"full":"split",F()},N=()=>{let I=i("suite");if(!I)return;let Q=C(),ee=(Array.isArray(Q?.items)?Q.items:[]).find(U=>Number(U.id)===Number(n.selectedBankItemId))||null;for(let U of I.querySelectorAll(".qb-bank-row")){let ge=Number(U.dataset.id)===Number(n.selectedBankItemId);U.classList.toggle("is-active",ge);let de=U.querySelector("[data-qb-action='select-bank-item']");de&&de.setAttribute("aria-pressed",ge?"true":"false")}let Y=I.querySelector("[data-qb-bank-answer]");Y&&(Y.innerHTML=Cd(n,ee))},k=async()=>{let I=i("manage");if(I){u&&(window.clearTimeout(u),u=null),o(I,"\u8B80\u53D6\u984C\u5EAB\u4E2D\u2026");try{let[Q,J]=await Promise.all([B.questionBankItems({...n.filters,...n.filters.status==="retired"?{include_deleted:!0}:{}},n.limit,n.offset),B.holdoutRotations("pending",30).catch(()=>({rotations:[]}))]);n.items=Q.items||[],n.total=Number(Q.total||0),n.stats=Q.stats||n.stats,n.rotations=J.rotations||[],n.rotationCoverage=J.coverage||{},l(I),I.innerHTML=ob(n),h()}catch(Q){l(I),I.innerHTML=`<section class="report-card qb-card">${Be({tone:"danger",title:"\u984C\u5EAB\u8B80\u53D6\u5931\u6557",text:r(Q.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</section>`}}},T=async({refreshAnswers:I=!1}={})=>{let Q=i("suite");if(Q){o(Q,"\u8B80\u53D6 benchmark \u984C\u5EAB\u4E2D\u2026");try{let[J,ee]=await Promise.all([B.benchmarkSuites(),B.benchmarkReadyQuestions(300)]);n.suites=J.suites||[],n.ready=ee.items||[];let Y=C();if(n.suiteAnswersError="",n.suiteAnswersLoading=!1,Y&&(I||!n.suiteAnswers[String(Y.id)]))try{let U=await B.benchmarkSuiteLatestAnswers(Y.id);n.suiteAnswers[String(Y.id)]=U.answers||{}}catch(U){n.suiteAnswersError=U.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}l(Q),Q.innerHTML=Ld(n)}catch(J){l(Q),Q.innerHTML=`<section class="report-card qb-card">${Be({tone:"danger",title:"Benchmark \u984C\u5EAB\u8B80\u53D6\u5931\u6557",text:r(J.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</section>`}}},H=()=>{let I=i("review");I&&(I.innerHTML=vb(n))},R=async I=>{let Q=n.reviewItems.find(ee=>Number(ee.id)===Number(I));if(!Q)return;n.reviewDetail=Q,H();let J=i("review")?.querySelector(".qb-review-detail-pane");J&&window.matchMedia("(max-width: 1020px)").matches&&J.scrollIntoView({behavior:"smooth",block:"start"});try{let ee=await B.questionBankItem(Q.id);Number(n.reviewDetail?.id)===Number(Q.id)&&(n.reviewDetail=ee,H())}catch(ee){A(ee.message||"\u984C\u76EE\u5167\u5BB9\u8B80\u53D6\u5931\u6557\u3002","danger")}},D=async({advanceFromId:I=0}={})=>{let Q=i("review");if(!Q)return;o(Q,"\u8B80\u53D6\u9A57\u6536\u984C\u76EE\u4E2D\u2026");let J=n.reviewFilter||"pending",ee=lb(J),Y=n.reviewItems.map(U=>Number(U.id));try{let U=await Promise.all(ee.map(de=>B.questionBankItems({status:de},200,0)));n.reviewItems=U.flatMap(de=>de.items||[]),n.stats=U[0]?.stats||n.stats;let ge=0;if(I){let de=Y.indexOf(Number(I)),Ye=de>=0?Math.min(de,Math.max(0,n.reviewItems.length-1)):0;ge=Number(n.reviewItems[Ye]?.id||0)}else{let de=Number(n.reviewDetail?.id||0);ge=n.reviewItems.some(ut=>Number(ut.id)===de)?de:Number(n.reviewItems[0]?.id||0)}n.reviewDetail=ge?await B.questionBankItem(ge):null,l(Q),H(),h()}catch(U){l(Q),Q.innerHTML=`<section class="report-card qb-card">${Be({tone:"danger",title:"\u9A57\u6536\u984C\u76EE\u8B80\u53D6\u5931\u6557",text:r(U.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}</section>`}};function ae(I){let Q=n.tab;n.tab=I;for(let J of Object.keys(s)){let ee=i(J);ee&&(ee.hidden=J!==I)}I==="create"?(Q!=="create"&&!n.editing&&(n.aiQuestion="",n.aiResult=null),m()):I==="manage"?k():I==="suite"?T():I==="review"&&D()}let ne=I=>{let J=[...n.items,...n.reviewItems,...n.reviewDetail?[n.reviewDetail]:[]].find(Y=>Number(Y.id)===Number(I));n.reviewDetail=J||{id:Number(I)};let ee=J?.status;["accepted","rejected","draft"].includes(ee)?n.reviewFilter=ee:ee==="changes_requested"?n.reviewFilter="changes":ee&&(n.reviewFilter="pending"),b("review")},P=async I=>{let Q=kb(I),J=Number(I.elements.item_id?.value||0);J||(Q.status=I.elements.submit_for_review?.checked?"pending_review":"draft");try{J?(await B.updateQuestionBankItem(J,{...Q,change_note:"\u984C\u5EAB\u7BA1\u7406\u4FEE\u6539"}),A("\u5DF2\u5EFA\u7ACB\u65B0\u7248\u672C\uFF0C\u72C0\u614B\u56DE\u5230\u5F85\u5BE9\u3002","ok")):(await B.createQuestionBankItem(Q),A(Q.status==="draft"?"\u984C\u76EE\u5DF2\u5B58\u70BA\u8349\u7A3F\uFF0C\u53EF\u5728\u984C\u5EAB\u7BA1\u7406\u6309\u300C\u9001\u5BE9\u300D\u3002":"\u984C\u76EE\u5DF2\u5EFA\u7ACB\u4E26\u9001\u4EA4\u4EBA\u5DE5\u9A57\u6536\u3002","ok")),n.editing=null;let ee=["manage","suite","review"].includes(n.editingFrom)?n.editingFrom:"manage";n.editingFrom="",n.suiteAnswers={},await p(),b(ee)}catch(ee){let Y=ee.detail||ee.payload?.detail,U=Y?.errors?.join(" \xB7 ")||Y?.message||ee.message||"\u984C\u76EE\u5132\u5B58\u5931\u6557\u3002";A(U,"danger",8e3)}},me=async I=>{let Q=String(new FormData(I).get("question")||"").trim();if(Q.length<4){A("\u984C\u76EE\u81F3\u5C11\u9700\u8981 4 \u500B\u5B57\u3002","danger");return}n.aiQuestion=Q,n.aiLoading=!0,n.aiResult=null,m();try{let J=await B.createQuestionBankItemWithAI({question:Q});n.aiResult=J,n.aiQuestion="",await p(),A(`llama-server \u5DF2\u5EFA\u7ACB\u984C\u76EE #${J.item.id}\uFF0C\u72C0\u614B\u70BA\u5F85\u5BE9\uFF0C\u8ACB\u4EBA\u5DE5\u8986\u6838\u3002`,"ok",8e3)}catch(J){let ee=J.detail||J.payload?.detail,Y=ee?.errors?.join(" \xB7 ")||ee?.message||J.message||"llama-server \u7522\u751F\u5931\u6557\u3002";A(Y,"danger",12e3)}finally{n.aiLoading=!1,m()}},le=async(I,Q)=>{let J=Number(I.dataset.id||0);if(!J)return;let ee=Q==="changes_requested",Y=ee?Array.from(I.querySelectorAll('input[name="reasons"]:checked')).map(ge=>String(ge.value||"").trim()):[],U=ee?String(I.querySelector('[name="return_comment"]')?.value||"").trim():String(I.querySelector('[name="note"]')?.value||"").trim();if(ee&&!Y.length&&!U){A("\u8ACB\u9078\u64C7\u81F3\u5C11\u4E00\u500B\u9000\u56DE\u539F\u56E0\uFF0C\u6216\u586B\u5BEB\u4E00\u884C\u8AAA\u660E\u3002","warn",5200),I.querySelector('input[name="reasons"]')?.focus();return}try{await B.reviewQuestionBankItem(J,{decision:Q,reviewer:v(),reasons:Y,comment:U}),A(Q==="approved"?"\u984C\u76EE\u5DF2\u6838\u51C6\uFF0C\u8DF3\u5230\u4E0B\u4E00\u984C\u3002":"\u5DF2\u9000\u56DE\u4E26\u8A18\u9304\u539F\u56E0\uFF0C\u8DF3\u5230\u4E0B\u4E00\u984C\u3002",Q==="approved"?"ok":"info"),await p(),await D({advanceFromId:J})}catch(ge){let de=ge.detail||ge.payload?.detail,Ye=de?.errors?.join(" \xB7 ")||de?.message||ge.message||"\u9A57\u6536\u5931\u6557\u3002";A(Ye,"danger",8e3)}},qe=async I=>{let Q=new FormData(I),J=Number(Q.get("suite_id")||0),ee=Array.from(I.querySelectorAll('input[name="item_ids"]:checked')).map(U=>Number(U.value)),Y={name:String(Q.get("name")||"").trim(),tier:String(Q.get("tier")||"core"),description:String(Q.get("description")||"").trim(),item_ids:ee};try{J?(await B.updateBenchmarkSuite(J,Y),A("Benchmark \u984C\u5EAB\u5DF2\u66F4\u65B0\u3002","ok")):(await B.createBenchmarkSuite(Y),A("Benchmark \u984C\u5EAB\u5DF2\u5EFA\u7ACB\u3002","ok")),n.editingSuite=null,n.suiteManageOpen=!0,n.suiteAnswers={},await T()}catch(U){let ge=U.detail||U.payload?.detail,de=ge?.errors?.join(" \xB7 ")||ge?.message||U.message||"Suite \u5132\u5B58\u5931\u6557\u3002";A(de,"danger",8e3)}},Pe=async I=>{let Q=e.querySelector("[data-qb-tag-filter] [data-qb-tag-popover]:not([hidden])")?.closest("[data-qb-tag-filter]");Q&&!I.target.closest("[data-qb-tag-filter]")&&L(Q);let J=I.target.closest("[data-qb-action]")?.dataset.qbAction;if(!J)return;let ee=I.target.closest("[data-qb-action]"),Y=Number(ee.dataset.id||0);if(J==="open-tag-search"){let U=ee.closest("[data-qb-tag-filter]");x(U,{focus:!0});return}if(J==="select-tag"){await w(ee.dataset.tag);return}if(J==="remove-tag"){await w(ee.dataset.tag);return}if(J==="bank-tab"){W(ee.dataset.tab);return}if(J==="select-bank-item"){n.selectedBankItemId=Y,N();return}if(J==="new"){n.editing=null,n.editingFrom="",n.aiQuestion="",n.aiResult=null,n.aiLoading=!1,b("create");return}if(J==="reset-create"){n.editing=null,m();return}if(J==="reset-ai"){n.aiQuestion="",n.aiResult=null,n.aiLoading=!1,m();return}if(J==="edit"){let U=n.suites.find(ut=>Number(ut.id)===Number(n.selectedSuiteId)),de=[...n.items,...n.reviewItems,...U?.items||[],...n.reviewDetail?[n.reviewDetail]:[]].find(ut=>Number(ut.id)===Y);if(!de)return;let Ye=de;try{Ye=await B.questionBankItem(Y)}catch{Ye=de}n.editing=Ye||de,n.editingFrom=n.tab,b("create");return}if(J==="review"){ne(Y);return}if(J==="review-ai-item"){let U=n.aiResult?.item;if(!U)return;n.reviewFilter="pending",n.reviewDetail=U,b("review");return}if(J==="review-filter"){let U=String(ee.dataset.filter||"pending");n.reviewFilter=["pending","changes","accepted","draft","rejected"].includes(U)?U:"pending",n.reviewDetail=null,await D();return}if(J==="select-review-item"){await R(Y);return}if(J==="go-manage"){b("manage");return}if(J==="submit-review"){try{await B.submitQuestionBankItemForReview(Y),A("\u5DF2\u9001\u4EA4\u4EBA\u5DE5\u9A57\u6536\u3002","ok"),await p(),n.tab==="manage"?await k():n.tab==="review"&&await D()}catch(U){let ge=U.detail||U.payload?.detail,de=ge?.errors?.join(" \xB7 ")||ge?.message||U.message||"\u9001\u5BE9\u5931\u6557\u3002";A(de,"danger",8e3)}return}if(J==="restore"){if(!window.confirm(`\u78BA\u5B9A\u5FA9\u539F\u984C\u76EE #${Y}\uFF1F\u5FA9\u539F\u5F8C\u6703\u56DE\u5230\u5F85\u5BE9\u72C0\u614B\uFF0C\u9700\u91CD\u65B0\u9A57\u6536\u3002`))return;try{await B.restoreQuestionBankItem(Y),A("\u984C\u76EE\u5DF2\u5FA9\u539F\u4E26\u56DE\u5230\u5F85\u5BE9\u3002","ok"),await p(),await k()}catch(U){let ge=U.detail||U.payload?.detail,de=ge?.errors?.join(" \xB7 ")||ge?.message||U.message||"\u5FA9\u539F\u5931\u6557\u3002";A(de,"danger",8e3)}return}if(J==="delete"){if(n.tab==="suite"){let U=C();if(!U||!(U.items||[]).find(de=>Number(de.id)===Y)||!window.confirm(`\u78BA\u5B9A\u5F9E\u300C${U.name}\u300D\u79FB\u9664\u984C\u76EE #${Y}\uFF1F\u984C\u76EE\u4ECD\u6703\u4FDD\u7559\u5728\u984C\u5EAB\u7BA1\u7406\u4E2D\u3002`))return;try{await B.removeBenchmarkSuiteItem(U.id,Y),A("\u5DF2\u5F9E Benchmark \u984C\u5EAB\u79FB\u9664\u3002","info"),delete n.suiteAnswers[String(U.id)],Number(n.selectedBankItemId)===Y&&(n.selectedBankItemId=null),await T()}catch(de){A(de.message||"\u79FB\u9664\u5931\u6557\u3002","danger")}return}if(!window.confirm(`\u78BA\u5B9A\u522A\u9664\u984C\u76EE #${Y}\uFF1F\u984C\u76EE\u6703\u6A19\u8A18\u70BA retired\uFF0C\u6B77\u53F2 benchmark \u4ECD\u6703\u4FDD\u7559\u3002`))return;try{await B.deleteQuestionBankItem(Y),A("\u984C\u76EE\u5DF2\u522A\u9664\u3002","info"),await p(),n.tab==="review"?(n.reviewDetail=null,await D()):await k()}catch(U){A(U.message||"\u522A\u9664\u5931\u6557\u3002","danger")}return}if(J==="rotation-plan"){ee.disabled=!0;try{let U=await B.planHoldoutRotations({max_retirements:3});A(U.generated?`\u5DF2\u7522\u751F ${c(U.generated)} \u7B46 Holdout \u8F2A\u66FF\u63D0\u6848\u3002`:"\u76EE\u524D\u6C92\u6709\u7B26\u5408\u689D\u4EF6\u7684\u8F2A\u66FF\u63D0\u6848\u3002",U.generated?"ok":"info",6e3),await k()}catch(U){A(U.message||"\u8F2A\u66FF\u63D0\u6848\u7522\u751F\u5931\u6557\u3002","danger"),ee.disabled=!1}return}if(J==="rotation-refresh"){await k();return}if(J==="rotation-apply"||J==="rotation-reject"){let U=J==="rotation-apply",ge=U?"\u78BA\u5B9A\u628A\u9019\u984C\u6A19\u8A18\u70BA stale\uFF1F\u984C\u76EE\u8207\u6B77\u53F2 benchmark \u7D50\u679C\u90FD\u6703\u4FDD\u7559\u3002":"\u62D2\u7D55\u9019\u7B46\u9000\u4F11\u63D0\u6848\uFF1F";if(!window.confirm(ge))return;let de=window.prompt("\u5BE9\u67E5\u5099\u8A3B\uFF08\u9078\u586B\uFF0C\u50C5\u7BA1\u7406\u8005\u53EF\u898B\uFF09","")||"";ee.disabled=!0;try{U?(await B.applyHoldoutRotation(Y,{review_comment:de}),A("\u5DF2\u5C07 Holdout \u984C\u76EE\u6A19\u8A18 stale\u3002","ok",5e3)):(await B.rejectHoldoutRotation(Y,{review_comment:de}),A("\u5DF2\u62D2\u7D55 Holdout \u9000\u4F11\u63D0\u6848\u3002","info")),await Promise.all([k(),p()])}catch(Ye){A(Ye.message||"\u8F2A\u66FF\u64CD\u4F5C\u5931\u6557\u3002","danger"),ee.disabled=!1}return}if(J==="revalidate"){try{let U=await B.revalidateQuestionBank();A(`\u5DF2\u91CD\u65B0\u9A57\u8B49 ${c(U.checked||0)} \u984C\uFF0C${c(U.stale||0)} \u984C\u9700\u91CD\u65B0\u9A57\u6536\u3002`,"info",7e3),await p(),await k()}catch(U){A(U.message||"\u91CD\u65B0\u9A57\u8B49\u5931\u6557\u3002","danger")}return}if(J==="export"){try{let U=await B.exportQuestionBank({status:""});Jt(`judgment-question-bank-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(U,null,2),"application/json;charset=utf-8")}catch(U){A(U.message||"\u532F\u51FA\u5931\u6557\u3002","danger")}return}if(J==="import-json"){let U=e.querySelector("#qb-import-json");try{let ge=JSON.parse(String(U?.value||"").trim()),de=await B.importQuestionBank(ge);A(`\u532F\u5165\u5B8C\u6210\uFF1A\u65B0\u589E ${de.created}\u3001\u66F4\u65B0 ${de.updated}\u3001\u932F\u8AA4 ${(de.errors||[]).length}\u3002`,(de.errors||[]).length?"warn":"ok",8e3),U&&(U.value=""),await p(),await k()}catch(ge){A(ge.message||"JSON \u532F\u5165\u5931\u6557\u3002","danger",8e3)}return}if(J==="prev"||J==="next"){n.offset=Math.max(0,n.offset+(J==="next"?n.limit:-n.limit)),await k();return}if(J==="suite-edit"){let U=n.suites.find(ge=>Number(ge.id)===Y);if(!U)return;n.editingSuite=U,n.suiteManageOpen=!0,T();return}if(J==="suite-new"){n.editingSuite=null,n.suiteManageOpen=!0,T();return}if(J==="suite-freeze"){try{await B.updateBenchmarkSuite(Y,{freeze:!0}),A("Benchmark \u984C\u5EAB\u5DF2\u51CD\u7D50\u4E26\u5EFA\u7ACB\u65B0\u7248\u672C\u3002","ok"),n.editingSuite=null,n.suiteManageOpen=!0,await T()}catch(U){A(U.message||"\u51CD\u7D50\u5931\u6557\u3002","danger")}return}if(J==="suite-delete"){if(!window.confirm(`\u78BA\u5B9A\u522A\u9664 benchmark \u984C\u5EAB #${Y}\uFF1F\u6B77\u53F2 run \u4ECD\u6703\u4FDD\u7559 snapshot\u3002`))return;try{await B.deleteBenchmarkSuite(Y),A("Benchmark \u984C\u5EAB\u5DF2\u522A\u9664\u3002","info"),n.editingSuite=null,n.suiteAnswers={},n.suiteManageOpen=!0,await T()}catch(U){A(U.message||"\u522A\u9664\u5931\u6557\u3002","danger")}return}if(J==="toggle-return"){let ge=ee.closest("form[data-qb-form='review']")?.querySelector("[data-qb-return-panel]");if(!ge)return;let de=!!ge.hidden;ge.hidden=!de,ee.setAttribute("aria-expanded",de?"true":"false"),de&&ge.querySelector('input[name="reasons"]')?.focus();return}if(J==="cancel-return"){let U=ee.closest("form[data-qb-form='review']"),ge=U?.querySelector("[data-qb-return-panel]");ge&&(ge.hidden=!0),U?.querySelectorAll('input[name="reasons"]:checked').forEach(Ye=>{Ye.checked=!1});let de=U?.querySelector('[name="return_comment"]');de&&(de.value="");return}if(J==="batch-approve"){let U=n.reviewItems.filter(de=>de.status==="pending_review"&&de.precheck?.passed===!0);if(!U.length||!window.confirm(`\u6279\u6B21\u6838\u51C6 ${c(U.length)} \u984C\u7CFB\u7D71\u9810\u6AA2\u901A\u904E\u7684\u984C\u76EE\uFF1F`))return;ee.disabled=!0;let ge=0;try{for(let de of U)await B.reviewQuestionBankItem(de.id,{decision:"approved",reviewer:v(),reasons:[],comment:"\u7CFB\u7D71\u9810\u6AA2\u901A\u904E\uFF0C\u6279\u6B21\u6838\u51C6\u3002"}),ge+=1;A(`\u5DF2\u6279\u6B21\u6838\u51C6 ${c(ge)} \u984C\u3002`,"ok",4200)}catch(de){A(`\u6279\u6B21\u6838\u51C6\u4E2D\u65B7\uFF0C\u5DF2\u6838\u51C6 ${c(ge)} \u984C\uFF1A${de.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002"}`,"danger",8e3)}finally{ee.disabled=!1,await p(),await D()}return}if(J==="decide"){let U=ee.closest("form[data-qb-form='review']");U&&await le(U,String(ee.dataset.decision||""))}},Ee=async I=>{let Q=I.target.closest("[data-qb-form]");if(!Q)return;I.preventDefault();let J=Q.dataset.qbForm;if(J==="create")await P(Q);else if(J==="ai-create")await me(Q);else if(J==="filter"){let ee=new FormData(Q);n.filters={query:String(ee.get("query")||"").trim(),status:String(ee.get("status")||""),question_type:String(ee.get("question_type")||""),difficulty:String(ee.get("difficulty")||""),tags:ee.getAll("tags").map(Y=>String(Y).trim()).filter(Boolean)},n.offset=0,await k()}else J==="suite"&&await qe(Q)},Je=async I=>{let Q=I.target.closest?.("form[data-qb-form='filter'] select");if(Q){Q.form.requestSubmit();return}let J=I.target.closest?.("[data-qb-review-more]");if(J){let U=String(J.value||"");if(!U)return;n.reviewFilter=U,n.reviewDetail=null,await D();return}let ee=I.target.closest?.("[data-qb-suite-select]");if(!ee)return;let Y=Number(ee.value||0);!Y||Y===Number(n.selectedSuiteId)||await se(Y)},ye=I=>{let Q=I.target;Q?.matches?.(".qb-suite-manage")&&(n.suiteManageOpen=!!Q.open)},ie=I=>{let Q=I.target.closest?.("[data-qb-action='open-tag-search']");Q&&x(Q.closest("[data-qb-tag-filter]"))},Ne=I=>{let Q=I.target.closest?.("[data-qb-tag-filter]");Q&&(I.relatedTarget&&Q.contains(I.relatedTarget)||L(Q))},je=I=>{let Q=I.target.closest?.("[data-qb-tag-search]");if(!Q)return;let J=Q.closest("[data-qb-tag-filter]");u&&window.clearTimeout(u),u=window.setTimeout(()=>{_(J,Q.value)},160)},Le=I=>{let Q=I.target.closest?.("[data-qb-tag-search]");if(!Q)return;let J=Q.closest("[data-qb-tag-filter]");I.key==="Escape"?(I.preventDefault(),L(J),Q.blur()):I.key==="Enter"?(I.preventDefault(),J?.querySelector("[data-qb-action='select-tag']")?.click()):I.key==="ArrowDown"&&(I.preventDefault(),J?.querySelector("[data-qb-action='select-tag']")?.focus())},Ge=I=>{if(n.tab!=="review")return;let Q=i("review");if(!Q||Q.hidden)return;if(String(I.key||"").toLowerCase()==="escape"){let ee=Q.querySelector("[data-qb-return-panel]");ee&&!ee.hidden&&(ee.hidden=!0,I.preventDefault());return}if(I.metaKey||I.ctrlKey||I.altKey||I.target?.closest?.("input, textarea, select, [contenteditable='true']"))return;let J=String(I.key||"").toLowerCase();if(J==="a"){let ee=Q.querySelector("[data-qb-return-panel]");if(ee&&!ee.hidden)return;let Y=Q.querySelector("[data-qb-action='decide'][data-decision='approved']");Y&&(I.preventDefault(),Y.click());return}if(J==="r"){let ee=Q.querySelector("[data-qb-action='toggle-return']");ee&&(I.preventDefault(),ee.click());return}if(J==="j"||J==="k"){if(!n.reviewItems.length)return;let ee=n.reviewItems.findIndex(de=>Number(de.id)===Number(n.reviewDetail?.id)),Y=J==="j"?1:-1,U=ee<0?0:Math.min(n.reviewItems.length-1,Math.max(0,ee+Y)),ge=n.reviewItems[U];ge&&Number(ge.id)!==Number(n.reviewDetail?.id)&&(I.preventDefault(),R(ge.id))}};e.addEventListener("click",Pe),e.addEventListener("submit",Ee),e.addEventListener("change",Je),e.addEventListener("toggle",ye,!0),document.addEventListener("keydown",Ge),e.addEventListener("mouseover",ie),e.addEventListener("mouseout",Ne),e.addEventListener("input",je),e.addEventListener("keydown",Le);let xe=async()=>{await p(),n.tab==="create"?m():n.tab==="manage"?await k():n.tab==="suite"?await T({refreshAnswers:!0}):n.tab==="review"&&await D()};return p(),{show:ae,refresh:xe,destroy(){u&&window.clearTimeout(u),e.removeEventListener("click",Pe),e.removeEventListener("submit",Ee),e.removeEventListener("change",Je),e.removeEventListener("toggle",ye,!0),e.removeEventListener("mouseover",ie),e.removeEventListener("mouseout",Ne),e.removeEventListener("input",je),e.removeEventListener("keydown",Le),document.removeEventListener("keydown",Ge)},getStats:()=>n.stats}}var jo=new Set(["overview","create","manage","suite","review","feedback","opencode-queue","opencode-acceptance"]);function Cr(e){if(e==null||e==="")return"\u2014";let t=Number(e);return Number.isFinite(t)?`${t.toFixed(t>=10?1:2)}%`:"\u2014"}function Id(e){return e==null?"\u2014":c(e)}function Sb(e){return e.count?e.severity==="danger"?Oe("failed","\u9700\u8655\u7406"):e.severity==="warn"?Oe("warning","\u6CE8\u610F"):Oe("preview","\u63D0\u793A"):Oe("success","\u901A\u904E")}function xb(e){return e.count?e.severity==="danger"?"is-danger":e.severity==="warn"?"is-warn":"is-info":"is-ok"}function Ab(e){let t=Number(e.count)||0,a=Math.max(0,Math.min(100,Number(e.percent)||0));return`<div class="quality-check ${xb(e)}">
    <div class="quality-check-head">
      <span class="quality-check-label">${r(e.label)}</span>
      ${Sb(e)}
    </div>
    <div class="quality-check-value">
      <strong>${c(t)}</strong>
      <span>\u7B46</span>
      <em>${r(Cr(e.percent))}</em>
    </div>
    <div class="quality-check-desc">${r(e.description)}</div>
    <div class="quality-check-track" aria-hidden="true">
      <span style="width:${a}%"></span>
    </div>
  </div>`}function Nr(e,t,a){let s=Array.isArray(a)?a:[];if(!s.length)return`<div class="index-chart-card">
      <div class="index-chart-head"><span>${r(e)}</span><span>${r(t)}</span></div>
      <div class="index-chart-empty">DuckDB \u6383\u63CF\u5F8C\u6C92\u6709\u53EF\u5448\u73FE\u7684\u8CC7\u6599\u3002</div>
    </div>`;let n=Math.max(...s.map(i=>Number(i.value)||0),1);return`<div class="index-chart-card">
    <div class="index-chart-head"><span>${r(e)}</span><span>${r(t)}</span></div>
    <div class="distribution">
      ${s.map(i=>{let o=Number(i.value)||0,l=Math.max(1.5,o/n*100);return`<div class="dist-row">
            <span class="dist-label" title="${r(i.label||"\u672A\u5206\u985E")}">${r(i.label||"\u672A\u5206\u985E")}</span>
            <span class="dist-track"><span class="dist-bar" style="width:${l.toFixed(2)}%"></span></span>
            <span class="dist-value">${c(o)}</span>
          </div>`}).join("")}
    </div>
  </div>`}function qb(e){let t=e.coverage||{},a=e.totals||{},s=e.source||{},n=Number(a.matched_unique_jids??a.matched_rows??0),i=Number(a.matched_rows??n),o=Math.max(0,i-n),l=t.postgres_diff,d=l==null?"\u2014":l===0?"\u8207\u539F\u59CB\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD JID\uFF09\u4E00\u81F4":`\u8207\u539F\u59CB\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD JID\uFF09\u76F8\u5DEE ${c(Math.abs(l))} \u7B46`,u=t.vector_indexed===null||t.vector_indexed===void 0?t.detail||"\u7121\u6CD5\u53D6\u5F97\u7D22\u5F15\u7D71\u8A08":`${c(t.vector_indexed)} / ${c(t.vector_total)} \xB7 ${t.model||"\u2014"}`;return`<div class="metric-grid quality-coverage-grid">
    <div class="metric-card">
      <div class="metric-label">${f("filter",13)}<span>\u539F\u59CB\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD JID\uFF09</span></div>
      <div class="metric-value">${c(n)}</div>
      <div class="metric-foot">citation_count &gt; 0\uFF1B\u542B\u91CD\u8907 ${c(i)} \u7B46${o?`\uFF0C\u91CD\u8907 ${c(o)} \u7B46`:""}\uFF1B\u5171 ${c(a.citation_total)} \u7B46\u5F15\u7528</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${f("database",13)}<span>PostgreSQL \u6536\u9304</span></div>
      <div class="metric-value">${Id(t.postgres_judgments)}</div>
      <div class="metric-foot">${r(d)}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${f("brain",13)}<span>\u5411\u91CF\u7D22\u5F15</span></div>
      <div class="metric-value">${r(Cr(t.vector_coverage_pct))}</div>
      <div class="metric-foot">${r(u)}</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">${f("layers",13)}<span>DuckDB \u5019\u9078</span></div>
      <div class="metric-value">${Id(s.candidate_total)}</div>
      <div class="metric-foot">${c(s.candidate_archive_count)} / ${c(s.archive_count)} \u500B manifest \u6709 candidate_count</div>
    </div>
  </div>`}function Lb(e){return e.length?`<div class="table-wrap">
    <table class="data-table is-compact quality-archive-table">
      <thead>
        <tr>
          <th scope="col">\u58D3\u7E2E\u6A94</th>
          <th scope="col" class="cell-number">\u7B46\u6578</th>
          <th scope="col" class="cell-number">\u5019\u9078</th>
          <th scope="col" class="cell-number">\u7CBE\u78BA\u547D\u4E2D JID</th>
          <th scope="col" class="cell-number">\u547D\u4E2D\u7387</th>
          <th scope="col" class="cell-number">\u904E\u77ED</th>
          <th scope="col" class="cell-number" title="\u7F3A\u5C11\u6CD5\u9662\u3001\u6B63\u898F\u5316\u6CD5\u9662\u3001\u88C1\u5224\u65E5\u671F\u6216\u6848\u7531\u7684\u6B04\u4F4D\u6B21\u6578">\u7F3A\u4E2D\u7E7C</th>
          <th scope="col" class="cell-number">\u91CD\u8907\u5167\u5BB9</th>
          <th scope="col">\u65E5\u671F\u7BC4\u570D</th>
        </tr>
      </thead>
      <tbody>
        ${e.map(t=>{let a=(Number(t.missing_court_rows)||0)+(Number(t.missing_normalized_rows)||0)+(Number(t.missing_date_rows)||0)+(Number(t.invalid_date_rows)||0)+(Number(t.missing_title_rows)||0),s=t.candidate_count===null||t.candidate_count===void 0?"\u2014":c(t.candidate_count);return`<tr>
              <td class="cell-jid">
                <span class="mono">${r(t.archive||"\u2014")}</span>
                ${t.version?`<span class="chip">v${r(t.version)}</span>`:""}
              </td>
              <td class="cell-number">${c(t.rows)}</td>
              <td class="cell-number">${s}</td>
              <td class="cell-number">${c(t.matched_unique_jids??t.matched_rows)}</td>
              <td class="cell-number">${r(Cr(t.match_rate))}</td>
              <td class="cell-number">${c(t.short_text_rows)}</td>
              <td class="cell-number">${c(a)}</td>
              <td class="cell-number">${c(t.duplicate_content_rows)}</td>
              <td class="cell-date">${r(ya(t.date_min))} \u2013 ${r(ya(t.date_max))}</td>
            </tr>`}).join("")}
      </tbody>
    </table>
  </div>`:_t({iconName:"table",title:"\u6C92\u6709\u539F\u59CB Parquet \u6A94\u6848",text:"\u5B8C\u6210\u5224\u6C7A RAR \u532F\u5165\u5F8C\uFF0C\u9019\u88E1\u6703\u986F\u793A\u6BCF\u500B\u58D3\u7E2E\u6A94\u7684 DuckDB \u7D71\u8A08\u3002"})}function Mb(e){let t=e.totals||{},a=Number(t.matched_unique_jids??t.matched_rows??0),s=e.source||{},n=Array.isArray(e.checks)?e.checks:[],i=e.summary||{},o=e.distributions||{},l=Array.isArray(e.warnings)?e.warnings:[],d=Ie(s.compressed_bytes||0);return`<div class="report-card quality-report" data-database="quality">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">DUCKDB DATA QUALITY</div>
        <div class="report-title">
          \u539F\u59CB Parquet \u8CC7\u6599\u54C1\u8CEA ${Oe(e.status||"operational")}
          <span class="chip">raw.parquet</span>
        </div>
        <div class="report-sub">
          ${c(t.rows)} \u7B46 \xB7 ${c(s.raw_files)} \u500B\u6A94\u6848 \xB7
          ${d} \xB7 \u6383\u63CF ${Se(e.scan_ms||0)} \xB7
          ${r(we(e.generated_at))}
        </div>
      </div>
      <div class="report-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-action="export-quality">
          ${f("download",14)}<span>JSON</span>
        </button>
      </div>
    </div>
    ${l.length?`<div class="report-alert">${Be({tone:"warn",title:"\u76EE\u524D\u9650\u5236\u8207\u5DEE\u7570",text:l.map(u=>r(u)).join("<br>")})}</div>`:""}
    <div class="summary-strip quality-summary-strip">
      <div class="summary-item">
        <div class="summary-label">\u539F\u59CB\u7B46\u6578</div>
        <div class="summary-value">${c(t.rows)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">\u7CBE\u78BA\u547D\u4E2D\uFF08\u53BB\u91CD\uFF09</div>
        <div class="summary-value">${c(a)}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">\u547D\u4E2D\u7387</div>
        <div class="summary-value">${r(Cr(t.match_rate))}</div>
      </div>
      <div class="summary-item">
        <div class="summary-label">\u91CD\u8907\u6848\u865F</div>
        <div class="summary-value">${c(t.duplicate_jid_rows)}</div>
      </div>
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u54C1\u8CEA\u6AA2\u67E5</span>
        <span class="muted" style="font-size:10.5px">
          ${c(i.ok_count)} \u9805\u901A\u904E \xB7
          ${c(i.warning_count)} \u9805\u6CE8\u610F \xB7
          ${c(i.danger_count)} \u9805\u9700\u8655\u7406 \xB7
          ${c(i.info_count)} \u9805\u63D0\u793A
        </span>
      </div>
      <div class="quality-checks">${n.map(Ab).join("")}</div>
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u6536\u9304\u8986\u84CB</span>
        <span class="muted" style="font-size:10.5px">PostgreSQL \u8207\u5411\u91CF\u7D22\u5F15\u70BA\u5373\u6642\u67E5\u8A62\uFF0C\u4E0D\u662F\u5F9E Parquet \u63A8\u4F30</span>
      </div>
      ${qb(e)}
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u6A94\u6848\u660E\u7D30</span>
        <span class="muted" style="font-size:10.5px">${c(s.archive_count)} \u500B\u539F\u59CB Parquet</span>
      </div>
      ${Lb(Array.isArray(e.archives)?e.archives:[])}
    </div>
    <div class="report-section quality-section">
      <div class="report-section-head">
        <span class="report-section-title">\u5206\u5E03\u7D71\u8A08</span>
        <span class="muted" style="font-size:10.5px">DuckDB group by / unnest</span>
      </div>
      <div class="quality-dist-grid">
        ${Nr("\u6CD5\u9662","\u5224\u6C7A\u7B46\u6578",o.courts)}
        ${Nr("\u88C1\u5224\u5E74\u4EFD","\u5224\u6C7A\u7B46\u6578",o.years)}
        ${Nr("\u71B1\u9580\u6CD5\u898F","\u63D0\u53CA\u5224\u6C7A\u6578",o.laws)}
        ${Nr("\u71B1\u9580\u6848\u7531","\u5224\u6C7A\u7B46\u6578",o.titles)}
      </div>
    </div>
  </div>`}async function Tb(e){let t=ma(),a=`judgment.quality.snapshot.${t?"visitor":"admin"}`,s=()=>{try{let k=JSON.parse(window.localStorage.getItem(a)||"null");return!k?.snapshot||Date.now()-Number(k.saved_at||0)>600*1e3?null:k.snapshot}catch{return null}},n=k=>{if(k)try{window.localStorage.setItem(a,JSON.stringify({snapshot:k,saved_at:Date.now()}))}catch{}};e.innerHTML=`<section class="page data-page quality-page">
    <div class="page-header">
      <div class="data-page-heading">
        <div class="eyebrow">DATA QUALITY</div>
        <div class="data-title-line">
          <h1 class="page-title">\u8CC7\u6599\u54C1\u8CEA</h1>
          <p class="page-subtitle data-page-subtitle">
            DuckDB \u76F4\u63A5\u6383\u63CF\u539F\u59CB\u5224\u6C7A Parquet\uFF0C\u6AA2\u67E5\u6848\u865F\u3001\u5168\u6587\u3001\u4E2D\u7E7C\u8CC7\u6599\u3001\u5F15\u7528\u4E00\u81F4\u6027\u8207 archive \u7D71\u8A08\uFF1B\u6578\u503C\u4E0D\u8DB3\u6642\u986F\u793A\u300C\u2014\u300D\uFF0C\u4E0D\u4EE5\u63A8\u6E2C\u88DC\u9F4A\u3002
          </p>
        </div>
      </div>
      <div class="page-actions">
        ${t?'<span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>':""}
        <span class="badge badge-neutral badge-mono" id="quality-meta">DUCKDB \xB7 \u8B80\u53D6\u4E2D</span>
        <button class="btn btn-secondary" type="button" id="quality-refresh">
          ${f("refresh",15)}<span>${t?"\u91CD\u65B0\u6574\u7406":"\u91CD\u65B0\u6383\u63CF"}</span>
        </button>
      </div>
    </div>
    <section class="status-panel quality-panel">
      <div id="quality-panel-overview">
        <div id="quality-content"><div class="report-card">
          <div class="report-head">
            <div class="report-title-group">
              <div class="report-kicker">DUCKDB DATA QUALITY</div>
              <div class="report-title">\u8B80\u53D6\u539F\u59CB Parquet \u7D71\u8A08</div>
              <div class="report-sub">\u6B63\u5728\u6383\u63CF\u6700\u65B0 manifest \u8207\u67E5\u8A62\u6B04\u4F4D\u2026</div>
            </div>
            <span class="spinner" aria-hidden="true"></span>
          </div>
          <div class="report-loading">
            <div class="skeleton skeleton-line" style="width:92%"></div>
            <div class="skeleton skeleton-line" style="width:84%"></div>
            <div class="skeleton skeleton-line" style="width:68%;margin-bottom:0"></div>
          </div>
        </div></div>
      </div>
      <div id="quality-panel-question-create" hidden></div>
      <div id="quality-panel-question-manage" hidden></div>
      <div id="quality-panel-benchmark-bank" hidden></div>
      <div id="quality-panel-question-review" hidden></div>
      <div id="quality-panel-feedback" hidden></div>
      <div id="quality-panel-opencode-queue" hidden></div>
      <div id="quality-panel-opencode-acceptance" hidden></div>
    </section>
  </section>`;let i=e.querySelector("#quality-content"),o=e.querySelector("#quality-refresh"),l=e.querySelector("#quality-meta"),d=[...document.querySelectorAll('[data-nav-group="quality"] .nav-sublink[data-nav-tab]')],u={overview:e.querySelector("#quality-panel-overview"),create:e.querySelector("#quality-panel-question-create"),manage:e.querySelector("#quality-panel-question-manage"),suite:e.querySelector("#quality-panel-benchmark-bank"),review:e.querySelector("#quality-panel-question-review"),feedback:e.querySelector("#quality-panel-feedback"),"opencode-queue":e.querySelector("#quality-panel-opencode-queue"),"opencode-acceptance":e.querySelector("#quality-panel-opencode-acceptance")},v=k=>document.getElementById(`quality-badge-${k}`),h=null,b="overview",p=()=>{if(!h)return;i.innerHTML=Mb(h),l.textContent=`DUCKDB \xB7 ${c(h.totals?.rows)} \u7B46 \xB7 ${Se(h.scan_ms||0)}`;let k=v("overview");k&&(k.textContent=c(h.totals?.rows||0))},m=k=>{b=jo.has(k)?k:"overview",na("quality",b);for(let[T,H]of Object.entries(u))H&&(H.hidden=T!==b);b==="feedback"?l.textContent="USER FEEDBACK \xB7 \u4F7F\u7528\u8005\u56DE\u994B":b==="opencode-queue"?l.textContent="OPENCODE \xB7 \u6279\u6B21\u4EA4\u4ED8":b==="opencode-acceptance"?l.textContent="OPENCODE \xB7 \u5DE5\u4F5C\u9A57\u6536":b!=="overview"?l.textContent="QUESTION BANK \xB7 \u984C\u5EAB\u5DE5\u4F5C\u5340":h&&p()},y=t?null:Ad(u.feedback,{onStats:k=>{let T=v("feedback");T&&(T.textContent=c(k?.new||0))}});t||B.ragFeedbackStats().then(k=>{let T=v("feedback");T&&(T.textContent=c(k?.new||0))}).catch(()=>{});let _=Pd(e,{onNavigate:k=>m(k),onStats:k=>{let T=k||{},H=v("manage"),R=v("suite"),D=v("review");H&&(H.textContent=c(T.total||0)),R&&(R.textContent=c(T.benchmark_ready||0)),D&&(D.textContent=c(T.pending_review||0))}}),x=async()=>{if(!t)try{let k=await B.ragOpencodeSummary(),T=v("opencode"),H=v("opencode-acceptance");T&&(T.textContent=c(k?.requested||0)),H&&(H.textContent=c(k?.verifying||0))}catch{}},L=()=>{},w=t?null:vd(u["opencode-queue"],{onStats:x,onOpenAcceptance:k=>L(k)}),C=t?null:hd(u["opencode-acceptance"],{onStats:x});L=k=>{F("opencode-acceptance"),k&&C?.openBatch(k)},t||x();let F=k=>{if(m(k),k!=="overview"){if(t){let T=u[k];T&&(T.innerHTML=gs(k==="feedback"?"\u4F7F\u7528\u8005\u56DE\u994B\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650":"\u984C\u5EAB\u7BA1\u7406\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650",k==="feedback"?"\u5C55\u793A\u6A21\u5F0F\u53EF\u9001\u51FA\u56DE\u994B\uFF0C\u4F46\u4E0D\u80FD\u8B80\u53D6\u5176\u4ED6\u4EBA\u7684\u554F\u984C\u3001\u56DE\u7B54\u5FEB\u7167\u6216\u7559\u8A00\u3002":"\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u5B8C\u6574\u7684\u8CC7\u6599\u54C1\u8CEA\u7E3D\u89BD\uFF1B\u984C\u5EAB\u65B0\u589E\u3001\u7BA1\u7406\u3001Benchmark \u8207\u4EBA\u5DE5\u9A57\u6536\u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002"));return}if(k==="feedback"){y?.show();return}if(k==="opencode-queue"){w?.show();return}if(k==="opencode-acceptance"){C?.show();return}_.show(k)}},E=k=>{if(k.detail?.route!=="quality")return;let T=String(k.detail?.tab||"");jo.has(T)&&F(T)};window.addEventListener("judgment:subnav",E);let Z=async({cached:k=!1}={})=>{ke(o,!0,k?"\u6574\u7406\u4E2D\u2026":"\u6383\u63CF\u4E2D\u2026");try{h=await B.quality({cached:k}),n(h),p()}catch(T){i.innerHTML=`<div class="report-card">
        <div class="report-head">
          <div class="report-title-group">
            <div class="report-kicker">DUCKDB DATA QUALITY</div>
            <div class="report-title">\u8CC7\u6599\u54C1\u8CEA\u6383\u63CF\u5931\u6557</div>
            <div class="report-sub">\u8ACB\u6C42\u672A\u5B8C\u6210\uFF0C\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63A8\u6E2C\u8CC7\u6599\u3002</div>
          </div>
        </div>
        <div class="report-section">
          ${Be({tone:"danger",title:"\u7121\u6CD5\u53D6\u5F97\u8CC7\u6599\u54C1\u8CEA\u7D71\u8A08",text:r(T.message||"\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002")})}
        </div>
      </div>`,l.textContent="DUCKDB \xB7 \u8B80\u53D6\u5931\u6557",A("\u8CC7\u6599\u54C1\u8CEA\u6383\u63CF\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger")}finally{ke(o,!1)}},se=async()=>{b==="overview"?await Z():b==="feedback"?await y?.refresh():await _.refresh()};o.addEventListener("click",se),i.addEventListener("click",k=>{!k.target.closest("[data-action='export-quality']")||!h||Jt(`judgment-quality-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(h,null,2),"application/json;charset=utf-8")});let W=pa("quality",jo);m(W);let N=s();N&&(h=N,p());for(let k of d){if(!t){k.classList.remove("is-demo-locked"),delete k.dataset.demoLockTooltip;continue}if(k.dataset.navTab==="overview")continue;k.classList.add("is-demo-locked"),k.removeAttribute("title"),k.dataset.demoLockTooltip=k.dataset.navTab.startsWith("opencode")?"\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B OpenCode \u6279\u6B21\u7BA1\u7406":k.dataset.navTab==="feedback"?"\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B\u4F7F\u7528\u8005\u56DE\u994B\u6AA2\u8996":"\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B\u984C\u5EAB\u7BA1\u7406";let T=k.querySelector(".badge");T&&(T.textContent="LOCK")}return W!=="overview"&&F(W),await Z({cached:!0}),()=>{window.removeEventListener("judgment:subnav",E),y?.dispose(),w?.dispose(),C?.dispose(),_.destroy()}}var Po={};Ra(Po,{render:()=>uv});var Rr={};Ra(Rr,{render:()=>No});var Od={query:"\u7DB2\u5740 ?api= \u53C3\u6578",storage:"\u700F\u89BD\u5668\u5132\u5B58\u503C",config:"config.js \u9810\u8A2D\u503C","file-default":"file:// \u9810\u8A2D\u503C","same-origin":"\u540C\u6E90\uFF08\u76EE\u524D\u7DB2\u57DF\uFF09"};function Dd(e,t){let a=Array.isArray(t)?t:[];return`<div class="tests-model-group">
    <span class="tests-model-label">${r(e)}</span>
    <div class="tests-model-chips">${a.length?a.map(s=>`<span class="chip chip-mono">${r(s)}</span>`).join(""):'<span class="tests-model-empty">\u672A\u5075\u6E2C\u5230\u6A21\u578B</span>'}</div>
  </div>`}function jb(e){let t=e?.supports_chat,a=t===!0?"badge-ok":t===!1?"badge-danger":"badge-neutral",s=t===!0?"\u652F\u63F4 chat":t===!1?"\u4E0D\u652F\u63F4 chat":"\u672A\u6E2C\u8A66",n=(Array.isArray(e?.capabilities)?e.capabilities:[]).map(i=>`<span class="chip chip-mono">${r(i)}</span>`).join("");return`<div class="tests-llm-row">
    <div class="tests-llm-model">
      <strong class="mono">${r(e?.model||"\u2014")}</strong>
      <small>${r(e?.detail||"")}</small>
    </div>
    <div class="tests-llm-meta">
      <span class="badge ${a}">${s}</span>
      ${e?.tested_now?'<span class="badge badge-info">\u672C\u6B21\u65B0\u6E2C</span>':""}
      ${n}
      <span class="tests-llm-time">${e?.tested_at?`\u6E2C\u8A66\u65BC ${r(we(e.tested_at))}`:"\u5C1A\u7121\u6E2C\u8A66\u7D00\u9304"}</span>
    </div>
  </div>`}function Eb(e){let t=Array.isArray(e?.models)?e.models:[],a=e?.counts||{},s=Array.isArray(e?.failures)?e.failures:[];return{summary:e?`<span>llama-server <strong>${a.available??t.length}</strong> \u500B\u6A21\u578B</span>
      <span>\u652F\u63F4 chat <strong>${a.chat??0}</strong></span>
      <span>\u4E0D\u652F\u63F4 <strong>${a.unsupported??0}</strong></span>
      <span>\u672A\u6E2C\u8A66 <strong>${a.untested??0}</strong></span>
      <span>\u672C\u6B21\u65B0\u6E2C <strong>${(e.tested_now||[]).length}</strong></span>
      <span class="muted">${r(e.detail||"")}</span>`:"<span>\u6B63\u5728\u8B80\u53D6 llama-server \u6A21\u578B\u6E05\u55AE\u2026</span>",list:t.length?t.map(jb).join(""):'<div class="tests-llm-empty">\u5C1A\u7121\u6A21\u578B\u8CC7\u6599\uFF1B\u8ACB\u78BA\u8A8D llama-server \u5DF2\u555F\u52D5\u4E26\u57F7\u884C LLM \u670D\u52D9\u6E2C\u8A66\u3002</div>',failures:s.length?`<div class="tests-llm-failures">${s.map(i=>`<span><strong class="mono">${r(i.model||"\u2014")}</strong> ${r(i.detail||"\u6E2C\u8A66\u5931\u6557")}</span>`).join("")}</div>`:""}}function Nb(e){let t=String(e?.status||"degraded"),a=t==="operational"?"badge-ok":t==="disabled"?"badge-neutral":"badge-danger",s=Array.isArray(e?.scores)?e.scores.slice(0,4):[],n=Array.isArray(e?.results)?e.results[0]:null;return`<div class="tests-llm-row">
    <div class="tests-llm-model">
      <strong class="mono">${r(`${e?.role||"reranker"} \xB7 ${e?.url||"\u2014"}`)}</strong>
      <small>${r(e?.actual_model||e?.model||"\u2014")}</small>
      ${n?`<div class="tests-rerank-result"><span class="mono">#${r(String(n.index))} \xB7 ${r(Number(n.score).toFixed(4))}</span><span>${r(n.document||"")}</span></div>`:""}
    </div>
    <div class="tests-llm-meta">
      <span class="badge ${a}">${r(t)}</span>
      ${e?.latency_ms!==null&&e?.latency_ms!==void 0?`<span class="mono">${r(String(e.latency_ms))} ms</span>`:""}
      ${e?.top_score!==null&&e?.top_score!==void 0?`<span class="chip chip-mono">top ${r(Number(e.top_score).toFixed(4))}</span>`:""}
      ${s.length?`<span class="chip chip-mono">${r(s.map(i=>Number(i).toFixed(4)).join(" / "))}</span>`:""}
      ${e?.selected_count?`<span class="chip chip-mono">\u9078\u7528 ${r(String(e.selected_count))} / ${r(String(e.candidate_count||0))}</span>`:""}
    </div>
  </div>`}function Cb(e){if(!e)return{summary:"<span>\u6B63\u5728\u8B80\u53D6 reranker \u72C0\u614B\u2026</span>",list:"",failures:""};let t=Array.isArray(e.providers)?e.providers:[],a=e.active||{},s=String(e.status||"degraded"),n=s==="operational"?"badge-ok":s==="not_configured"?"badge-neutral":"badge-danger",i=t.flatMap(o=>(o.errors||[]).map(l=>({model:o.url,detail:l})));return{summary:`<span>\u72C0\u614B <span class="badge ${n}">${r(s)}</span></span>
      <span>\u6A21\u578B <strong>${r(e.model||"\u2014")}</strong></span>
      <span>\u555F\u7528 <strong>${e.enabled?"true":"false"}</strong></span>
      ${a.url?`<span>\u4F5C\u7528\u4E2D <strong class="mono">${r(a.url)}</strong></span>`:""}
      <span class="muted">${r(e.detail||"")}</span>`,list:t.length?t.map(Nb).join(""):'<div class="tests-llm-empty">\u6C92\u6709\u8A2D\u5B9A RERANK_URL\uFF1B\u8ACB\u8A2D\u5B9A primary \u6216 fallback reranker\u3002</div>',failures:i.length?`<div class="tests-llm-failures">${i.map(o=>`<span><strong class="mono">${r(o.model||"\u2014")}</strong> ${r(o.detail||"\u6E2C\u8A66\u5931\u6557")}</span>`).join("")}</div>`:""}}function Rb(e,t,a){return JSON.stringify({selected:a,runs:(t||[]).map(s=>`${s.run_id}:${s.status}`),run:e?{run_id:e.run_id,status:e.status,progress:e.progress,total_ms:e.total_ms,steps:(e.steps||[]).map(s=>`${s.stage}:${s.model}:${s.status}:${s.progress}:${s.duration_ms}`)}:null})}async function No(e,t,{embedded:a=!1}={}){let s=!1,n=!1,i={embedding:[],llm:[]},o=!1,l=null,d=!1,u=null,v=!1,h=null,b=[],p="",m=null,y="",_=`<div class="page-actions">
      <span class="badge badge-neutral badge-mono" id="tests-mode-badge">\u8B80\u53D6\u4E2D</span>
      <button class="btn btn-secondary" type="button" id="tests-refresh">
        ${f("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
      </button>
    </div>`,x=a?`<div class="tests-embed-head">
        <div>
          <div class="eyebrow">SYSTEM TEST</div>
          <div class="tests-embed-title">\u7CFB\u7D71\u6E2C\u8A66</div>
          <div class="tests-embed-copy">\u5F8C\u7AEF API \u9023\u7DDA\u3001\u6E2C\u8A66\u6A21\u5F0F\u8207\u591A\u6A21\u578B\u6E2C\u8A66 Flow\u3002\u6E2C\u8A66\u6A21\u5F0F\u958B\u555F\u5F8C\uFF0C\u4E0B\u4E00\u6B21 RAG \u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C\u6240\u6709\u53EF\u7528 embedding \u8207\u5177\u5099 chat \u80FD\u529B\u7684 LLM \u6A21\u578B\u3002</div>
        </div>
        ${_}
      </div>`:`<div class="page-header">
      <div>
        <div class="eyebrow">SYSTEM TEST</div>
        <h1 class="page-title">\u7CFB\u7D71\u6E2C\u8A66</h1>
        <p class="page-subtitle">\u5408\u4F75\u5F8C\u7AEF API \u9023\u7DDA\u3001\u6E2C\u8A66\u6A21\u5F0F\u8207\u591A\u6A21\u578B\u6E2C\u8A66 Flow\u3002
          \u6E2C\u8A66\u6A21\u5F0F\u958B\u555F\u5F8C\uFF0C\u4E0B\u4E00\u6B21 RAG \u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C\u6240\u6709\u53EF\u7528 embedding \u8207\u5177\u5099 chat \u80FD\u529B\u7684 LLM \u6A21\u578B\uFF0C\u4E14\u4E0D\u8A2D\u903E\u6642\u3002</p>
      </div>
      ${_}
    </div>`;e.innerHTML=`<section class="${a?"tests-page tests-page-embedded":"page tests-page"}">
    ${x}

    <div class="tests-grid">
      <section class="card tests-card tests-api-card" aria-labelledby="tests-api-title">
        <form class="api-dialog-form tests-api-form" id="tests-api-form" novalidate>
          <div class="api-dialog-head">
            <span class="api-dialog-icon" aria-hidden="true">${f("link",17)}</span>
            <div class="api-dialog-heading">
              <div class="api-dialog-title" id="tests-api-title">\u5F8C\u7AEF API \u9023\u7DDA</div>
              <p class="api-dialog-copy">\u524D\u7AEF\u662F\u7D14\u975C\u614B\u6A94\u6848\uFF0C\u53EF\u5F9E\u672C\u6A5F\u6A94\u6848\u3001Cloudflare Pages \u6216\u4EFB\u4F55\u975C\u614B\u4E3B\u6A5F\u958B\u555F\uFF0C\u518D\u9023\u5230 FastAPI \u5F8C\u7AEF\u3002Cloudflare \u90E8\u7F72\u8ACB\u4F7F\u7528 cloudflared \u63D0\u4F9B\u7684 HTTPS \u4F4D\u5740\u3002</p>
            </div>
          </div>
          <label class="field" for="tests-api-input">
            <span class="field-label">API Base URL <span class="field-tag">runtime</span></span>
            <input class="input mono" id="tests-api-input" name="api-base" type="url"
              inputmode="url" autocomplete="url" spellcheck="false"
              placeholder="http://127.0.0.1:9200" />
            <span class="field-help">\u7559\u7A7A\u4EE3\u8868\u540C\u6E90\uFF1B\u4EE5 file:// \u958B\u555F\u6642\u7559\u7A7A\u6703\u4F7F\u7528 http://127.0.0.1:9200\u3002</span>
          </label>
          <label class="field" for="tests-admin-token-input">
            <span class="field-label">\u7BA1\u7406\u6B0A\u6756 <span class="field-tag">remote admin</span></span>
            <input class="input mono" id="tests-admin-token-input" name="admin-token"
              type="password" autocomplete="off" spellcheck="false"
              placeholder="JUDGMENT_ADMIN_TOKEN" />
            <span class="field-help">\u672C\u6A5F 127.0.0.1 \u53EF\u76F4\u63A5\u4F7F\u7528\uFF1B\u900F\u904E cloudflared \u6216\u5176\u4ED6\u4E3B\u6A5F\u9023\u7DDA\u6642\uFF0C\u9060\u7AEF\u7BA1\u7406 API \u9700\u8981\u6B64\u6B0A\u6756\u3002\u6B0A\u6756\u53EA\u4FDD\u7559\u5728\u76EE\u524D\u5206\u9801\uFF0C\u95DC\u9589\u5206\u9801\u5F8C\u9700\u91CD\u65B0\u8F38\u5165\uFF1B\u4E5F\u4E0D\u6703\u9001\u5F80 ?api= \u6307\u5B9A\u7684\u4F4D\u5740\u3002</span>
          </label>
          <div class="api-dialog-preview" id="tests-api-preview"></div>
          <div class="api-dialog-status" id="tests-api-status" role="status"></div>
          <div class="api-dialog-note" id="tests-api-note"></div>
          <div class="api-dialog-actions">
            <button class="btn btn-secondary btn-sm" type="button" id="tests-api-test">
              ${f("activity",14)}<span>\u6E2C\u8A66\u9023\u7DDA</span>
            </button>
            <span class="grow"></span>
            <button class="btn btn-ghost btn-sm" type="button" id="tests-api-reset">\u6062\u5FA9\u9810\u8A2D</button>
            <button class="btn btn-primary btn-sm" type="submit" id="tests-api-save">
              ${f("check",14)}<span>\u5132\u5B58\u4E26\u91CD\u65B0\u8F09\u5165</span>
            </button>
          </div>
        </form>
      </section>

      <section class="card tests-card" aria-labelledby="tests-mode-title">
        <div class="tests-card-head">
          <span class="tests-card-icon">${f("terminal",16)}</span>
          <div>
            <div class="tests-card-title" id="tests-mode-title">\u6E2C\u8A66\u6A21\u5F0F</div>
            <div class="tests-card-copy">\u958B\u555F\u5F8C\uFF0C\u4E0B\u4E00\u6B21 RAG \u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C\u6240\u6709\u53EF\u7528 embedding \u8207\u5177\u5099 chat \u80FD\u529B\u7684 LLM \u6A21\u578B\uFF0C\u7D50\u679C\u5BEB\u5165\u6E2C\u8A66 Flow\u3002</div>
          </div>
        </div>
        <div class="tests-mode-row">
          <button class="header-power test-mode-switch" id="tests-mode-toggle"
            type="button" role="switch" aria-checked="false"
            aria-label="\u6E2C\u8A66\u6A21\u5F0F\u958B\u95DC" title="\u6E2C\u8A66\u6A21\u5F0F" disabled>
            <span class="header-power-label">\u2026</span>
            <span class="header-power-knob" aria-hidden="true"></span>
          </button>
          <div class="tests-mode-summary" id="tests-mode-summary">\u6B63\u5728\u8B80\u53D6\u6E2C\u8A66\u6A21\u5F0F\u2026</div>
        </div>
        <div class="tests-models" id="tests-mode-models"></div>
        <div class="tests-actions">
          <a class="btn btn-primary btn-sm" href="#/rag">
            ${f("sparkles",13)}<span>\u524D\u5F80 RAG \u63D0\u554F</span>
          </a>
          <a class="btn btn-secondary btn-sm" href="#/performance">
            ${f("activity",13)}<span>\u6548\u80FD Flow</span>
          </a>
        </div>
        <div class="tests-status" id="tests-mode-status" role="status"></div>
      </section>
    </div>

    <section class="card tests-card tests-llm-card" aria-labelledby="tests-llm-title">
      <div class="tests-card-head">
        <span class="tests-card-icon">${f("brain",16)}</span>
        <div>
          <div class="tests-card-title" id="tests-llm-title">LLM \u670D\u52D9\u6E2C\u8A66</div>
          <div class="tests-card-copy">\u6AA2\u67E5 llama-server \u4E0A\u6BCF\u500B\u6A21\u578B\u662F\u5426\u652F\u63F4 chat\uFF0C\u4E26\u628A\u7D50\u679C\u5BEB\u5165\u80FD\u529B\u6E05\u55AE\uFF1B\u5DF2\u6709\u6E2C\u8A66\u7D00\u9304\u7684\u6A21\u578B\u4E0D\u6703\u91CD\u6E2C\u3002LLM \u6548\u80FD\u8A55\u4F30\u53EA\u6703\u7D0D\u5165\u652F\u63F4 chat \u7684\u6A21\u578B\u3002</div>
        </div>
      </div>
      <div class="tests-llm-head">
        <div class="tests-llm-summary" id="tests-llm-summary">\u6B63\u5728\u8B80\u53D6 llama-server \u6A21\u578B\u6E05\u55AE\u2026</div>
        <button class="btn btn-primary btn-sm" type="button" id="tests-llm-test">
          ${f("activity",14)}<span>\u57F7\u884C LLM \u670D\u52D9\u6E2C\u8A66</span>
        </button>
      </div>
      <div class="tests-llm-list" id="tests-llm-list"></div>
      <div id="tests-llm-failures"></div>
      <div class="tests-status" id="tests-llm-status" role="status"></div>
    </section>

    <section class="card tests-card tests-llm-card" aria-labelledby="tests-rerank-title">
      <div class="tests-card-head">
        <span class="tests-card-icon">${f("filter",16)}</span>
        <div>
          <div class="tests-card-title" id="tests-rerank-title">Reranker \u670D\u52D9\u6E2C\u8A66</div>
          <div class="tests-card-copy">\u6AA2\u67E5 RAG_RERANK_ENABLED\u3001primary\uFF0Ffallback reranker \u5065\u5EB7\u72C0\u614B\uFF0C\u4E26\u4EE5\u5BE6\u969B rerank \u8ACB\u6C42\u9A57\u8B49\u6A21\u578B\u8207\u5206\u6578\u3002\u6E2C\u8A66\u4E0D\u6703\u4FEE\u6539\u7D22\u5F15\u6216\u9078\u53D6\u7D50\u679C\u3002</div>
        </div>
      </div>
      <div class="tests-llm-head">
        <div class="tests-llm-summary" id="tests-rerank-summary">\u6B63\u5728\u8B80\u53D6 reranker \u72C0\u614B\u2026</div>
        <button class="btn btn-primary btn-sm" type="button" id="tests-rerank-test">
          ${f("activity",14)}<span>\u57F7\u884C Reranker \u670D\u52D9\u6E2C\u8A66</span>
        </button>
      </div>
      <div class="tests-llm-list" id="tests-rerank-list"></div>
      <div id="tests-rerank-failures"></div>
      <div class="tests-status" id="tests-rerank-status" role="status"></div>
    </section>

    <div id="tests-flow"></div>
  </section>`;let L=e.querySelector("#tests-mode-badge"),w=e.querySelector("#tests-mode-toggle"),C=e.querySelector("#tests-mode-summary"),F=e.querySelector("#tests-mode-models"),E=e.querySelector("#tests-mode-status"),Z=e.querySelector("#tests-api-form"),se=e.querySelector("#tests-api-input"),W=e.querySelector("#tests-admin-token-input"),N=e.querySelector("#tests-api-preview"),k=e.querySelector("#tests-api-status"),T=e.querySelector("#tests-api-note"),H=e.querySelector("#tests-api-test"),R=e.querySelector("#tests-api-reset"),D=e.querySelector("#tests-api-save"),ae=e.querySelector("#tests-refresh"),ne=e.querySelector("#tests-flow"),P=e.querySelector("#tests-llm-summary"),me=e.querySelector("#tests-llm-list"),le=e.querySelector("#tests-llm-failures"),qe=e.querySelector("#tests-llm-status"),Pe=e.querySelector("#tests-llm-test"),Ee=e.querySelector("#tests-rerank-summary"),Je=e.querySelector("#tests-rerank-list"),ye=e.querySelector("#tests-rerank-failures"),ie=e.querySelector("#tests-rerank-status"),Ne=e.querySelector("#tests-rerank-test");W&&(W.value=Nn());let je=(pe,Ae,ze="")=>{pe&&(pe.textContent=Ae,pe.className=`tests-status${ze?` is-${ze}`:""}`)},Le=(pe,Ae="")=>{k&&(k.textContent=pe,k.className=`api-dialog-status${Ae?` is-${Ae}`:""}`)},Ge=()=>da()==="query",xe=()=>{let pe=Pa(se.value);return pe||(window.location.protocol==="file:"?Wr:"")},I=()=>{let pe=xe(),Ae=$a(),ze=Od[da()]||da()||"\u540C\u6E90";N.innerHTML=`\u76EE\u524D\u751F\u6548\uFF1A<strong>${r(Ja(Ae))}</strong>${Ae?`\uFF08${r(ze)}\uFF09`:""}<br />\u6B64\u4F4D\u5740\u7684\u5065\u5EB7\u6AA2\u67E5\uFF1A${r(qt("/api/health",pe))}`},Q=()=>{let pe=da(),Ae=`\u76EE\u524D\u4F86\u6E90\uFF1A${Od[pe]||pe||"\u540C\u6E90"}\u3002\u512A\u5148\u9806\u5E8F\u70BA ?api= \u2192 \u700F\u89BD\u5668\u5132\u5B58\u503C \u2192 config.js \u2192 \u540C\u6E90\u3002`,ze="";pe==="query"?(ze="is-warn",Ae="\u6B64\u9801\u7531\u7DB2\u5740\u7684 ?api= \u53C3\u6578\u6307\u5B9A\u5F8C\u7AEF\u4F4D\u5740\uFF0C\u5177\u6709\u6700\u9AD8\u512A\u5148\u9806\u5E8F\u3002\u5132\u5B58\u6216\u6062\u5FA9\u9810\u8A2D\u5728\u6B64\u9801\u4E0D\u6703\u751F\u6548\uFF1B\u8ACB\u5148\u79FB\u9664\u7DB2\u5740\u4E2D\u7684 api \u53C3\u6578\u3002"):En()?(ze="is-warn",Ae="\u6B64\u9801\u4E0D\u662F\u5F9E localhost \u958B\u555F\uFF0C\u4E14\u5C1A\u672A\u8A2D\u5B9A\u5F8C\u7AEF API\u3002\u8ACB\u586B\u5165 cloudflared \u7684 https:// \u4F4D\u5740\uFF0C\u6216\u90E8\u7F72\u6642\u5728 config.js \u6307\u5B9A apiBase\uFF1BHTTP \u4F4D\u5740\u6703\u88AB HTTPS \u9801\u9762\u963B\u64CB\u3002"):(pe==="file-default"||window.location.protocol==="file:")&&(Ae="\u4EE5 file:// \u76F4\u63A5\u958B\u555F\u6642\uFF0C\u9810\u8A2D\u9023\u5230 http://127.0.0.1:9200\u3002\u82E5\u5F8C\u7AEF\u4F7F\u7528\u5176\u4ED6\u9023\u63A5\u57E0\uFF0C\u8ACB\u5728\u6B64\u4FEE\u6539\u4E26\u5132\u5B58\u3002"),Ae+=(W?.value||Nn()).trim()?" \u7BA1\u7406\u6B0A\u6756\uFF1A\u5DF2\u8A2D\u5B9A\uFF0C\u6703\u9001\u5F80\u76EE\u524D\u8A2D\u5B9A\u7684 API Base\u3002":" \u7BA1\u7406\u6B0A\u6756\uFF1A\u672A\u8A2D\u5B9A\uFF1B\u672C\u6A5F loopback \u53EF\u76F4\u63A5\u4F7F\u7528\uFF0C\u9060\u7AEF\u7BA1\u7406 API \u6703\u88AB\u62D2\u7D55\u3002",T.textContent=Ae,T.className=`api-dialog-note${ze?` ${ze}`:""}`;let Fe=pe==="query";D.disabled=Fe,R.disabled=Fe,se.readOnly=Fe},J=()=>{if(!Kr(se.value))return Le("API \u4F4D\u5740\u683C\u5F0F\u4E0D\u6B63\u78BA\uFF0C\u8ACB\u8F38\u5165 http:// \u6216 https:// \u958B\u982D\u7684\u7DB2\u5740\u3002","error"),se.focus(),null;let pe=xe();return window.location.protocol==="https:"&&/^http:\/\//i.test(pe)&&!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test(pe)?(Le("HTTPS \u9801\u9762\u7121\u6CD5\u9023\u7DDA\u5230 HTTP API\uFF08mixed content\uFF09\u3002\u8ACB\u6539\u7528 cloudflared \u63D0\u4F9B\u7684 https:// \u4F4D\u5740\u3002","error"),se.focus(),null):pe},ee=()=>{se.value=$a(),I(),Q(),Le("\u53EF\u5148\u6E2C\u8A66\u9023\u7DDA\uFF0C\u5132\u5B58\u5F8C\u9801\u9762\u6703\u91CD\u65B0\u8F09\u5165\u3002")},Y=()=>{let pe=Array.isArray(i.embedding)?i.embedding.length:0,Ae=Array.isArray(i.llm)?i.llm.length:0;if(L&&(L.textContent=o?"\u5207\u63DB\u4E2D\u2026":n?"\u6E2C\u8A66\u6A21\u5F0F ON":"\u6E2C\u8A66\u6A21\u5F0F OFF",L.className=`badge badge-mono ${o?"badge-info":n?"badge-warn":"badge-neutral"}`),w){w.disabled=o,w.classList.toggle("is-on",n),w.classList.toggle("is-off",!n&&!o),w.classList.toggle("is-busy",o),w.setAttribute("aria-checked",n?"true":"false"),w.setAttribute("aria-busy",o?"true":"false"),w.setAttribute("aria-label",o?"\u6B63\u5728\u5207\u63DB\u6E2C\u8A66\u6A21\u5F0F":n?"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F\uFF0C\u9EDE\u64CA\u95DC\u9589":"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u95DC\u9589\uFF0C\u9EDE\u64CA\u958B\u555F"),w.title=o?"\u6B63\u5728\u5207\u63DB\u6E2C\u8A66\u6A21\u5F0F\u2026":n?"\u6E2C\u8A66\u6A21\u5F0F ON \xB7 \u9EDE\u64CA\u95DC\u9589":"\u6E2C\u8A66\u6A21\u5F0F OFF \xB7 \u9EDE\u64CA\u958B\u555F";let ze=w.querySelector(".header-power-label");ze&&(ze.textContent=o?"\u2026":n?"ON":"OFF")}C&&(C.textContent=n?`\u6BCF\u6B21\u63D0\u554F\u6703\u4F9D\u5E8F\u57F7\u884C ${pe} \u500B embedding \u8207 ${Ae} \u500B LLM \u6A21\u578B\u3002`:"\u76EE\u524D\u4F7F\u7528\u5FEB\u901F\u6A21\u5F0F\uFF1A\u55AE\u4E00 embedding \u8207 LLM\u3002"),F&&(F.innerHTML=Dd("Embedding",i.embedding)+Dd("LLM",i.llm))},U=async()=>{try{let pe=await B.testMode();if(s)return;n=!!pe.enabled,i=pe.models||{embedding:[],llm:[]},je(E,"")}catch(pe){if(s)return;n=!1,i={embedding:[],llm:[]},je(E,pe.message||"\u7121\u6CD5\u8B80\u53D6\u6E2C\u8A66\u6A21\u5F0F\uFF0C\u8ACB\u78BA\u8A8D\u5F8C\u7AEF API\u3002","error")}s||Y()},ge=async()=>{if(o)return;let pe=!n;o=!0,Y(),je(E,pe?"\u6B63\u5728\u958B\u555F\u6E2C\u8A66\u6A21\u5F0F\u2026":"\u6B63\u5728\u95DC\u9589\u6E2C\u8A66\u6A21\u5F0F\u2026");try{let Ae=await B.setTestMode(pe);if(s)return;n=!!Ae.enabled,i=Ae.models||{embedding:[],llm:[]},window.dispatchEvent(new CustomEvent("judgment:test-mode",{detail:{enabled:n,models:i}}));let ze=i.embedding?.length||0,Fe=i.llm?.length||0;je(E,n?`\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F\uFF1A\u4E0B\u6B21 RAG \u63D0\u554F\u6703\u57F7\u884C ${ze} \u500B embedding \u8207 ${Fe} \u500B LLM \u6A21\u578B\u3002`:"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u95DC\u9589\u3002","ok"),A(n?`\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u958B\u555F\uFF1A${ze} \u500B embedding\u3001${Fe} \u500B LLM\u3002`:"\u6E2C\u8A66\u6A21\u5F0F\u5DF2\u95DC\u9589\u3002",n?"ok":"info",6e3),await rt()}catch(Ae){s||(je(E,Ae.message||"\u6E2C\u8A66\u6A21\u5F0F\u5207\u63DB\u5931\u6557\u3002","error"),A(Ae.message||"\u6E2C\u8A66\u6A21\u5F0F\u5207\u63DB\u5931\u6557\u3002","danger",6e3))}finally{o=!1,s||Y()}},de=()=>{let pe=Eb(l);if(P&&(P.innerHTML=pe.summary),me&&(me.innerHTML=pe.list),le&&(le.innerHTML=pe.failures),Pe){Pe.disabled=d,Pe.setAttribute("aria-busy",d?"true":"false");let Ae=Pe.querySelector("span");Ae&&(Ae.textContent=d?"\u6E2C\u8A66\u4E2D\u2026":"\u57F7\u884C LLM \u670D\u52D9\u6E2C\u8A66")}},Ye=async()=>{try{let pe=await B.llmModels();if(s)return;l=pe,je(qe,"")}catch(pe){if(s)return;l=null,je(qe,pe.message||"\u7121\u6CD5\u8B80\u53D6 llama-server \u6A21\u578B\u6E05\u55AE\u3002","error")}s||de()},ut=async()=>{if(!d){d=!0,de(),je(qe,"\u6B63\u5728\u6AA2\u67E5 llama-server \u6A21\u578B\u8207 chat \u80FD\u529B\u2026");try{let pe=await B.testLlmModels();if(s)return;l=pe;let Ae=pe.tested_now?.length||0,ze=pe.chat_models?.length||0,Fe=pe.failures?.length||0;je(qe,`${Ae?`\u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF1A\u672C\u6B21\u65B0\u6E2C ${Ae} \u500B\u6A21\u578B`:"\u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF1A\u6C92\u6709\u65B0\u6A21\u578B"}\uFF0C\u76EE\u524D ${ze} \u500B\u6A21\u578B\u652F\u63F4 chat${Fe?`\uFF1B${Fe} \u500B\u6A21\u578B\u66AB\u6642\u7121\u6CD5\u5224\u5B9A\uFF0C\u4E0B\u6B21\u6703\u91CD\u8A66`:""}\u3002`,Fe?"warn":"ok"),A(Ae?`LLM \u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF0C\u65B0\u589E ${Ae} \u7B46\u80FD\u529B\u7D00\u9304\u3002`:"LLM \u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\uFF0C\u6C92\u6709\u65B0\u6A21\u578B\u9700\u8981\u6E2C\u8A66\u3002",Fe?"warn":"ok",5e3),await U()}catch(pe){s||(je(qe,pe.message||"LLM \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","error"),A(pe.message||"LLM \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","danger",6e3))}finally{d=!1,s||de()}}},tt=()=>{let pe=Cb(u);if(Ee&&(Ee.innerHTML=pe.summary),Je&&(Je.innerHTML=pe.list),ye&&(ye.innerHTML=pe.failures),Ne){Ne.disabled=v,Ne.setAttribute("aria-busy",v?"true":"false");let Ae=Ne.querySelector("span");Ae&&(Ae.textContent=v?"\u6E2C\u8A66\u4E2D\u2026":"\u57F7\u884C Reranker \u670D\u52D9\u6E2C\u8A66")}},$t=async()=>{try{let pe=await B.rerankStatus();if(s)return;u=pe,je(ie,"")}catch(pe){if(s)return;u=null,je(ie,pe.message||"\u7121\u6CD5\u8B80\u53D6 reranker \u72C0\u614B\u3002","error")}s||tt()},ue=async()=>{if(!v){v=!0,tt(),je(ie,"\u6B63\u5728\u5C0D primary\uFF0Ffallback reranker \u57F7\u884C\u5BE6\u969B rerank \u6E2C\u8A66\u2026");try{let pe=await B.testReranker();if(s)return;u=pe;let Ae=Array.isArray(pe.providers)?pe.providers:[],ze=Ae.filter(zt=>zt.status==="operational").length,Fe=Ae.reduce((zt,yt)=>zt+(Array.isArray(yt.errors)?yt.errors.length:0),0);je(ie,Fe?`Reranker \u6E2C\u8A66\u5B8C\u6210\uFF1A${ze} \u500B\u7AEF\u9EDE\u53EF\u7528\uFF0C${Fe} \u500B\u932F\u8AA4\uFF1B\u8A73\u7D30\u5206\u6578\u5DF2\u5217\u5728\u4E0A\u65B9\u3002`:`Reranker \u6E2C\u8A66\u5B8C\u6210\uFF1A${ze} \u500B\u7AEF\u9EDE\u53EF\u7528\uFF0C\u6A21\u578B ${pe.model||"\u2014"}\u3002`,Fe?"warn":"ok"),A(Fe?"Reranker \u90E8\u5206\u7AEF\u9EDE\u5931\u6557\uFF0C\u8ACB\u67E5\u770B\u6E2C\u8A66\u7D50\u679C\u3002":"Reranker \u670D\u52D9\u6E2C\u8A66\u5B8C\u6210\u3002",Fe?"warn":"ok",5e3)}catch(pe){s||(je(ie,pe.message||"Reranker \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","error"),A(pe.message||"Reranker \u670D\u52D9\u6E2C\u8A66\u5931\u6557\u3002","danger",6e3))}finally{v=!1,s||tt()}}},Ve=()=>{if(!ne)return;let pe=Rb(h,b,p);pe!==y&&(y=pe,ne.innerHTML=Is(h,b,p))},lt=async()=>{try{let pe=await B.testRuns(30);if(s)return;b=Array.isArray(pe.runs)?pe.runs:[]}catch{if(s)return;b=[]}},rt=async(pe=null)=>{try{let Ae=pe||(p?await B.testRun(p):await B.testRunCurrent());if(s)return;h=Ae.run||null,!p&&h&&h.status!=="running"&&!b.some(ze=>ze.run_id===h.run_id)&&await lt()}catch{if(s)return;h=null}s||Ve()};se?.addEventListener("input",()=>{I(),Le("\u5C1A\u672A\u6E2C\u8A66\u6B64\u4F4D\u5740\u3002")}),W?.addEventListener("input",()=>{Q()}),H?.addEventListener("click",async()=>{let pe=J();if(pe!==null){ke(H,!0,"\u6E2C\u8A66\u4E2D\u2026"),Le(`\u6B63\u5728\u9023\u7DDA\u5230 ${Ja(pe)||"\u540C\u6E90"}\u2026`);try{let Ae=await Uo(pe);if(s)return;Le(`\u9023\u7DDA\u6210\u529F \xB7 v${Ae.version} \xB7 ${Ae.duration_ms} ms \xB7 GET ${qt("/api/health",pe)}`,"ok")}catch(Ae){s||Le(Ae.message||"\u9023\u7DDA\u6E2C\u8A66\u5931\u6557\u3002","error")}finally{s||ke(H,!1)}}}),Z?.addEventListener("submit",pe=>{if(pe.preventDefault(),Ge())return;let Ae=J();Ae!==null&&(ei(Ae),Cn(W?.value||""),A(`\u5F8C\u7AEF API \u5DF2\u8A2D\u70BA ${Ja(Ae)}\uFF0C\u91CD\u65B0\u8F09\u5165\u4E2D\u2026`,"ok",1600),window.setTimeout(()=>window.location.reload(),120))}),R?.addEventListener("click",()=>{Ge()||(ei(""),A("\u5DF2\u6E05\u9664\u700F\u89BD\u5668\u5132\u5B58\u7684 API \u4F4D\u5740\uFF0C\u91CD\u65B0\u8F09\u5165\u4E2D\u2026","info",1600),window.setTimeout(()=>window.location.reload(),120))}),w?.addEventListener("click",ge),Pe?.addEventListener("click",ut),Ne?.addEventListener("click",ue),ne?.addEventListener("change",async pe=>{pe.target.id==="test-run-select"&&(p=String(pe.target.value||""),await rt())}),ne?.addEventListener("click",async pe=>{pe.target.closest("#test-flow-refresh")&&(p="",await lt(),await rt())}),ae?.addEventListener("click",async()=>{ke(ae,!0,"\u66F4\u65B0\u4E2D\u2026"),ee(),await Promise.allSettled([U(),lt(),Ye(),$t()]),s||await rt(),s||(ke(ae,!1),A("\u7CFB\u7D71\u6E2C\u8A66\u72C0\u614B\u5DF2\u66F4\u65B0\u3002","ok",2200))});let ct=pe=>{n=!!pe.detail?.enabled,i=pe.detail?.models||{embedding:[],llm:[]},Y()};return window.addEventListener("judgment:test-mode",ct),ee(),Y(),de(),tt(),await Promise.allSettled([U(),lt(),Ye(),$t()]),await rt(),m=Dt("test-runs",async(pe,Ae)=>{s||document.hidden||p||await rt(Ae?.snapshot||null)}),!a&&typeof t?.setTitle=="function"&&t.setTitle(Qt),()=>{s=!0,m&&m(),window.removeEventListener("judgment:test-mode",ct)}}var Bd={frontend:"browser",backend:"server",database:"database",storage:"layers",vector:"cube",ai:"brain",default:"cpu"};var Gd={query:"\u7DB2\u5740 ?api= \u53C3\u6578",storage:"\u700F\u89BD\u5668\u5132\u5B58\u503C",config:"config.js \u9810\u8A2D\u503C","file-default":"file:// \u9810\u8A2D\u503C","same-origin":"\u540C\u6E90"},Co=new Set,Fd="judgment.status.payload.v1",Qd=new Set(["tests","resources","local-model","api"]),Ro=[{id:"overview",label:"\u670D\u52D9\u7E3D\u89BD",hint:"\u5065\u5EB7\u72C0\u614B\u8207\u8CC7\u6599\u91CF",icon:"activity"},{id:"tests",label:"\u7CFB\u7D71\u6E2C\u8A66",hint:"API\u3001\u6E2C\u8A66\u6A21\u5F0F\u8207\u6A21\u578B Flow",icon:"terminal"},{id:"resources",label:"\u7CFB\u7D71\u8CC7\u6599\u4F7F\u7528",hint:"CPU\u3001RAM\u3001Docker\u3001\u786C\u789F",icon:"cpu"},{id:"local-model",label:"Model Provider",hint:"llama-server \u4E3B\u6A5F\u8207\u6A21\u578B",icon:"server"},{id:"architecture",label:"\u524D\u5F8C\u7AEF\u67B6\u69CB",hint:"Client \u2192 API \u2192 Pipeline \u2192 Data",icon:"layers"},{id:"data",label:"\u8CC7\u6599\u7248\u672C",hint:"Parquet \u8207 PostgreSQL",icon:"database"},{id:"api",label:"API \u7AEF\u9EDE",hint:"REST \u8207 OpenAPI",icon:"terminal"},{id:"runs",label:"\u6700\u8FD1\u4E0B\u8F09",hint:"\u6CD5\u898F\uFF0F\u547D\u4EE4\u57F7\u884C\u7D00\u9304",icon:"history"}],wn=[{id:"system",label:"\u7CFB\u7D71\u8207\u5373\u6642\u72C0\u614B",icon:"activity",prefixes:["/api/health","/api/status","/api/system-usage","/api/events/stream","/api/processing/events/status","/api/docs","/api/openapi.json"]},{id:"processing",label:"\u8CC7\u6599\u8655\u7406\u8207\u66F4\u65B0",icon:"database",prefixes:["/api/processing","/api/judgment-download","/api/updates","/api/courts","/api/law-versions"]},{id:"data",label:"\u67E5\u8A62\u8207\u8CC7\u6599",icon:"search",prefixes:["/api/query","/api/data","/api/judgment","/api/law","/api/schema","/api/catalog","/api/judgment-stats","/api/quality"]},{id:"rag",label:"RAG \u554F\u7B54",icon:"message",prefixes:["/api/rag"]},{id:"index",label:"\u7248\u672C\u8207\u7D22\u5F15",icon:"layers",prefixes:["/api/index-versions","/api/index-alias","/api/versioning"]},{id:"models",label:"\u6A21\u578B\u8207\u670D\u52D9",icon:"brain",prefixes:["/api/ollama","/api/llm","/api/rerank","/api/test-mode"]},{id:"tests",label:"\u6E2C\u8A66\u8207\u6548\u80FD",icon:"activity",prefixes:["/api/test-runs","/api/performance"]},{id:"question-bank",label:"\u984C\u5EAB",icon:"file",prefixes:["/api/question-bank"]},{id:"benchmark",label:"Benchmark",icon:"grid",prefixes:["/api/benchmark"]},{id:"other",label:"\u5176\u4ED6",icon:"terminal",prefixes:[]}];function Pb(e){return e==="operational"?{label:"\u6838\u5FC3\u670D\u52D9\u6B63\u5E38",tone:"ok",headline:"\u6838\u5FC3\u8CC7\u6599\u7BA1\u7DDA\u904B\u4F5C\u4E2D",copy:"FastAPI\u3001PostgreSQL \u8207 Parquet \u5747\u53EF\u5B58\u53D6\u3002Qdrant\u3001Embedding \u8207 LLM \u6703\u5373\u6642\u6AA2\u67E5\uFF1B\u672A\u8A2D\u5B9A\u6216\u964D\u7D1A\u6642\u4E0D\u5F71\u97FF\u8CC7\u6599\u700F\u89BD\u8207\u67E5\u8A62\u5831\u8868\u3002"}:e==="degraded"?{label:"\u90E8\u5206\u670D\u52D9\u964D\u7D1A",tone:"warn",headline:"\u90E8\u5206\u670D\u52D9\u9700\u8981\u8A2D\u5B9A\u6216\u4FEE\u5FA9",copy:"\u6838\u5FC3\u8CC7\u6599\u670D\u52D9\u76EE\u524D\u672A\u5B8C\u5168\u53EF\u7528\u3002\u8ACB\u67E5\u770B\u4E0B\u65B9\u670D\u52D9\u5361\u7247\u3001\u8CC7\u6599\u7248\u672C\u8207\u6700\u8FD1\u7684\u57F7\u884C\u7D00\u9304\uFF0C\u78BA\u8A8D PostgreSQL\u3001Parquet \u6216\u5916\u90E8\u670D\u52D9\u72C0\u614B\u3002"}:{label:ua(e).label,tone:ua(e).tone,headline:"\u76EE\u524D\u7121\u6CD5\u78BA\u8A8D\u7CFB\u7D71\u72C0\u614B",copy:"\u72C0\u614B API \u56DE\u50B3\u4E86\u975E\u9810\u671F\u7D50\u679C\u3002\u8ACB\u91CD\u65B0\u6574\u7406\uFF0C\u6216\u76F4\u63A5\u6AA2\u67E5 FastAPI \u670D\u52D9\u65E5\u8A8C\u3002"}}function Ib(e){let t=ua(e.status),a=Bd[e.kind]||Bd.default,s=e.latency_ms===null||e.latency_ms===void 0?"":`<span class="service-latency">${c(e.latency_ms)} ms</span>`;return`<article class="service-card">
    <div class="service-top">
      <span class="service-icon">${f(a,14)}</span>
      <span class="service-name" title="${r(e.name)}">${r(e.name)}</span>
      <span class="service-kind">${r(e.kind||"")}</span>
    </div>
    <div class="service-status">
      <span class="status-dot ${t.tone==="ok"?"is-ok":t.tone==="warn"?"is-warn":t.tone==="danger"?"is-danger":"is-idle"}" aria-hidden="true"></span>
      ${r(t.label)}
      ${s}
    </div>
    <p class="service-detail" title="${r(e.detail||"")}">${r(e.detail||"")}</p>
  </article>`}function Ob(e,t){let a=typeof e=="string"?{label:e}:e||{},s=String(a.label||"\u2014"),n=a.service?t.find(l=>l.id===a.service):null,i=n?n.status==="operational":s==="IndexedDB"?ql():!0,o=[a.detail||"",n?`\u72C0\u614B\uFF1A${ua(n.status).label}`:""].filter(Boolean).join(" \xB7 ");return`<div class="arch-node ${i?"":"is-muted"}" title="${r(o||(i?s:"\u5C1A\u672A\u8A2D\u5B9A\u6216\u5C1A\u672A\u63A5\u5165"))}">
    <strong>${r(s)}</strong>
    ${a.detail?`<span class="arch-node-detail">${r(a.detail)}</span>`:""}
  </div>`}function Db(e,t,a=!1){let s=e?.layers||[];if(!s.length)return'<div class="report-empty-inline">\u72C0\u614B API \u672A\u63D0\u4F9B\u67B6\u69CB\u8CC7\u6599\u3002</div>';let n=s.map(o=>{let l=(o.nodes||[]).map(d=>Ob(d,t)).join("");return`<div class="arch-layer">
      <div class="arch-layer-label">${r(o.label||o.id)}</div>
      <div class="arch-nodes">${l}</div>
    </div>`}),i=[];return n.forEach((o,l)=>{l&&i.push(`<div class="arch-arrow" aria-hidden="true">${f("arrowRight",15)}</div>`),i.push(o)}),`<div class="arch-flow">${i.join("")}</div>
    <div class="arch-legend">
      <span><i class="legend-key is-live"></i>\u5DF2\u63A5\u5165\u4E14\u72C0\u614B\u6B63\u5E38</span>
      <span><i class="legend-key is-off"></i>\u5C1A\u672A\u8A2D\u5B9A\u6216\u5C1A\u672A\u63A5\u5165</span>
      <span>${f("info",12)} \u7BC0\u9EDE\u72C0\u614B\u4F86\u81EA\u4E3B\u670D\u52D9\u5065\u5EB7\u6AA2\u67E5</span>
    </div>
    ${Bb(a)}`}function Bb(e=!1){return`<figure class="arch-diagram">
    <figcaption class="arch-diagram-head">
      <span class="section-title">\u6D41\u7A0B\u65B9\u5411\u793A\u610F\u5716</span>
      <span class="section-sub">\u76EE\u524D\u5C08\u6848\u7684\u8ACB\u6C42\u3001SSE\u3001RAG\u3001\u8655\u7406\u6D41\u7A0B\u3001\u80CC\u666F\u6392\u7A0B\u8207\u8CC7\u6599\uFF0F\u6A21\u578B\u670D\u52D9\u65B9\u5411\uFF1B\u5716\u8868\u53EF\u6C34\u5E73\u6372\u52D5</span>
    </figcaption>
    <div class="arch-diagram-scroll">
      <svg class="arch-diagram-svg" viewBox="0 0 1180 740" role="img" aria-labelledby="arch-flow-title arch-flow-desc">
        <title id="arch-flow-title">Judgment RAG Console \u524D\u5F8C\u7AEF\u6D41\u7A0B\u65B9\u5411\u793A\u610F\u5716</title>
        <desc id="arch-flow-desc">\u700F\u89BD\u5668 RAG Console \u900F\u904E REST \u8207 SSE \u9023\u7DDA FastAPI${e?"":" 9200"}\uFF1BFastAPI \u547C\u53EB RAG Orchestrator\u3001Processing Runtime\u3001Scheduler \u8207 Power Agent\u3002RAG \u8207\u8655\u7406\u6D41\u7A0B\u8B80\u5BEB PostgreSQL\u3001Qdrant\u3001Parquet \u8207 llama-server Embedding\u3001Reranker\u3001LLM\u3002\u700F\u89BD\u5668\u53E6\u4EE5 IndexedDB \u4FDD\u5B58\u63D0\u554F\u6B77\u53F2\u8207\u7A3D\u6838\u8CC7\u6599\u3002</desc>
        <defs>
          <marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--faint)"></path>
          </marker>
          <marker id="arch-arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"></path>
          </marker>
        </defs>

        <rect class="arch-diagram-lane" x="18" y="18" width="228" height="632" rx="12"></rect>
        <text class="arch-diagram-lane-label" x="36" y="44">CLIENT \xB7 BROWSER</text>
        <rect class="arch-diagram-lane" x="280" y="18" width="520" height="632" rx="12"></rect>
        <text class="arch-diagram-lane-label" x="298" y="44">APPLICATION \xB7 FASTAPI</text>
        <rect class="arch-diagram-lane" x="840" y="18" width="322" height="632" rx="12"></rect>
        <text class="arch-diagram-lane-label" x="858" y="44">DATA \xB7 STORAGE \xB7 MODELS</text>

        <rect class="arch-diagram-node" x="36" y="70" width="192" height="88" rx="9"></rect>
        <text class="arch-diagram-node-title" x="50" y="94">RAG Console SPA</text>
        <text class="arch-diagram-node-sub" x="50" y="113">#/rag \xB7 #/data \xB7 #/processing</text>
        <text class="arch-diagram-node-sub" x="50" y="129">#/status \xB7 #/performance</text>
        <text class="arch-diagram-node-sub" x="50" y="145">\u4E3B\u984C\u5F15\u64CE \xB7 \u97FF\u61C9\u5F0F UI</text>

        <rect class="arch-diagram-node" x="36" y="294" width="192" height="82" rx="9"></rect>
        <text class="arch-diagram-node-title" x="50" y="318">API Client + SSE</text>
        <text class="arch-diagram-node-sub" x="50" y="337">REST \u8ACB\u6C42 \xB7 timeout</text>
        <text class="arch-diagram-node-sub" x="50" y="353">/api/events/stream</text>

        <rect class="arch-diagram-node" x="36" y="416" width="192" height="76" rx="9"></rect>
        <text class="arch-diagram-node-title" x="50" y="440">IndexedDB</text>
        <text class="arch-diagram-node-sub" x="50" y="459">\u63D0\u554F\u6B77\u53F2 \xB7 audit_events</text>
        <text class="arch-diagram-node-sub" x="50" y="475">\u700F\u89BD\u5668\u7AEF\u4FDD\u5B58</text>

        <rect class="arch-diagram-node" x="298" y="70" width="484" height="86" rx="9"></rect>
        <text class="arch-diagram-node-title" x="314" y="94">${e?"FastAPI \xB7 API":"FastAPI \xB7 127.0.0.1:9200"}</text>
        <text class="arch-diagram-node-sub" x="314" y="113">REST /api/* \xB7 SSE /api/events/stream \xB7 OpenAPI</text>
        <text class="arch-diagram-node-sub" x="314" y="129">query \xB7 catalog \xB7 performance \xB7 benchmark \xB7 quality</text>
        <text class="arch-diagram-node-sub" x="314" y="145">processing \xB7 updates \xB7 status \xB7 Last-Event-ID replay</text>

        <rect class="arch-diagram-node" x="298" y="222" width="484" height="128" rx="9"></rect>
        <text class="arch-diagram-node-title" x="314" y="246">RAG Orchestrator \xB7 judgment.rag</text>
        <text class="arch-diagram-node-sub" x="314" y="265">\u6CD5\u898F\uFF0F\u547D\u4EE4\u6BD4\u5C0D \u2192 \u6CD5\u898F\u689D\u6587\u8207\u5224\u6C7A\u5168\u6587 \u2192 \u5F15\u7528\u7D44\u88DD</text>
        <text class="arch-diagram-node-sub" x="314" y="281">Embedding \u2192 Qdrant top_k=4 \u2192 reranker \u2192 LLM</text>
        <text class="arch-diagram-node-sub" x="314" y="297">SSE partial\uFF0Ftoken\uFF0Fresult \xB7 \u5F15\u7528\u7DE8\u865F\u9A57\u8B49</text>
        <text class="arch-diagram-node-sub" x="314" y="313">preview\uFF0Fretrieval_only \u964D\u7D1A \xB7 \u6548\u80FD Flow</text>
        <text class="arch-diagram-node-sub" x="314" y="329">\u6E2C\u8A66\u6A21\u5F0F\u9010\u4E00\u6A21\u578B\u7522\u751F performance_test_steps</text>

        <rect class="arch-diagram-node" x="298" y="398" width="484" height="108" rx="9"></rect>
        <text class="arch-diagram-node-title" x="314" y="422">Processing Runtime \xB7 Workflow State</text>
        <text class="arch-diagram-node-sub" x="314" y="441">\u5224\u6C7A\u532F\u5165 \xB7 \u4E0B\u8F09 \xB7 \u6CD5\u898F\u7D22\u5F15 \xB7 \u5224\u6C7A\u7D22\u5F15 \xB7 Parquet \u532F\u51FA</text>
        <text class="arch-diagram-node-sub" x="314" y="457">\u6CD5\u9662\u6B63\u898F\u5316 \xB7 \u689D\u6587\u6B77\u53F2 \xB7 \u5B8C\u6574\u8CC7\u6599\u66F4\u65B0</text>
        <text class="arch-diagram-node-sub" x="314" y="473">SSE live payload \xB7 \u53EF\u4E2D\u65B7\u7E8C\u8DD1 \xB7 0.5 \u79D2\u63A8\u9001</text>
        <text class="arch-diagram-node-sub" x="314" y="489">.run \u65E5\u8A8C \xB7 shared state checkpoint</text>

        <rect class="arch-diagram-node" x="298" y="536" width="232" height="54" rx="9"></rect>
        <text class="arch-diagram-node-title" x="313" y="558">Scheduler / CLI</text>
        <text class="arch-diagram-node-sub" x="313" y="575">up.sh \xB7 cron \xB7 judgment-*</text>

        <rect class="arch-diagram-node" x="550" y="536" width="232" height="54" rx="9"></rect>
        <text class="arch-diagram-node-title" x="565" y="558">Power Agent${e?"":" \xB7 :9201"}</text>
        <text class="arch-diagram-node-sub" x="565" y="575">\u4E3B\u6A5F start\uFF0Fstop \u63A7\u5236</text>

        <rect class="arch-diagram-node" x="858" y="70" width="286" height="74" rx="9"></rect>
        <text class="arch-diagram-node-title" x="872" y="94">PostgreSQL</text>
        <text class="arch-diagram-node-sub" x="872" y="113">judgment_documents \xB7 law_documents</text>
        <text class="arch-diagram-node-sub" x="872" y="129">versions \xB7 settings \xB7 performance</text>

        <rect class="arch-diagram-node" x="858" y="160" width="286" height="74" rx="9"></rect>
        <text class="arch-diagram-node-title" x="872" y="184">Qdrant</text>
        <text class="arch-diagram-node-sub" x="872" y="203">judgments_current \u2192 judgments_vNNN</text>
        <text class="arch-diagram-node-sub" x="872" y="219">legal_articles_current \xB7 history collection</text>

        <rect class="arch-diagram-node" x="858" y="250" width="286" height="74" rx="9"></rect>
        <text class="arch-diagram-node-title" x="872" y="274">Parquet / Files</text>
        <text class="arch-diagram-node-sub" x="872" y="293">raw judgments \xB7 deltas \xB7 law articles</text>
        <text class="arch-diagram-node-sub" x="872" y="309">download_manifest \xB7 state \xB7 SQLite journal</text>

        <rect class="arch-diagram-node" x="858" y="340" width="286" height="64" rx="9"></rect>
        <text class="arch-diagram-node-title" x="872" y="364">llama-server Embedding</text>
        <text class="arch-diagram-node-sub" x="872" y="383">bge-m3 \xB7 1,024 dims${e?"":" \xB7 x570\uFF0Flocal fallback"}</text>

        <rect class="arch-diagram-node" x="858" y="420" width="286" height="64" rx="9"></rect>
        <text class="arch-diagram-node-title" x="872" y="444">Reranker</text>
        <text class="arch-diagram-node-sub" x="872" y="463">bge-reranker-v2-m3 \xB7 primary\uFF0Ffallback</text>

        <rect class="arch-diagram-node" x="858" y="500" width="286" height="64" rx="9"></rect>
        <text class="arch-diagram-node-title" x="872" y="524">llama-server LLM</text>
        <text class="arch-diagram-node-sub" x="872" y="543">gemma3 \xB7 chat \xB7 SSE token streaming</text>

        <path class="arch-diagram-flow arch-diagram-flow-accent" d="M228 112 H298"></path>
        <path class="arch-diagram-flow" d="M298 142 H228"></path>
        <path class="arch-diagram-flow arch-diagram-flow-both" d="M228 452 H260 V150 H228"></path>

        <path class="arch-diagram-flow" d="M540 156 V222"></path>
        <path class="arch-diagram-flow" d="M782 113 H812 V430 H782"></path>
        <path class="arch-diagram-flow arch-diagram-flow-accent" d="M782 286 H840"></path>
        <path class="arch-diagram-flow" d="M782 452 H840"></path>
        <path class="arch-diagram-flow" d="M540 536 V506"></path>

        <g class="arch-diagram-flow-badge"><circle cx="263" cy="100" r="8"></circle><text x="263" y="103">\u2460</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="263" cy="156" r="8"></circle><text x="263" y="159">\u2461</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="252" cy="400" r="8"></circle><text x="252" y="403">\u2467</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="548" cy="190" r="8"></circle><text x="548" y="193">\u2462</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="821" cy="220" r="8"></circle><text x="821" y="223">\u2463</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="811" cy="276" r="8"></circle><text x="811" y="279">\u2464</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="811" cy="442" r="8"></circle><text x="811" y="445">\u2465</text></g>
        <g class="arch-diagram-flow-badge"><circle cx="548" cy="521" r="8"></circle><text x="548" y="524">\u2466</text></g>
      </svg>
    </div>
    <div class="arch-diagram-legend">
      <span><b>\u2460</b> REST\uFF0FJSON\uFF1A\u9801\u9762\u67E5\u8A62\u3001RAG\u3001\u8655\u7406\u8207\u72C0\u614B API</span>
      <span><b>\u2461</b> SSE\uFF1Aprocessing\uFF0Fstatus\uFF0Ftest-runs \u5373\u6642\u4E8B\u4EF6</span>
      <span><b>\u2462</b> FastAPI \u547C\u53EB RAG Orchestrator</span>
      <span><b>\u2463</b> workflow run\uFF1A\u8655\u7406\u6D41\u7A0B\u8207\u7248\u672C\u5EFA\u7F6E</span>
      <span><b>\u2464</b> RAG \u8B80\u5BEB PostgreSQL\u3001Qdrant \u8207 llama-server \u6A21\u578B</span>
      <span><b>\u2465</b> \u8655\u7406\u6D41\u7A0B\u8B80\u5BEB Parquet\u3001PostgreSQL\u3001Qdrant</span>
      <span><b>\u2466</b> Scheduler\uFF0FCLI \u89F8\u767C\u6279\u6B21\u5DE5\u4F5C</span>
      <span><b>\u2467</b> \u700F\u89BD\u5668 IndexedDB \u672C\u5730\u4FDD\u5B58</span>
    </div>
  </figure>`}function Jd(e){let t=String(e||""),a=s=>t===s||t.startsWith(`${s}/`);for(let s of wn)if(s.prefixes.some(a))return s;return wn[wn.length-1]}function Fb(e){return`is-${String(e||"get").toLowerCase()}`}function Hb(e){return`<div class="endpoint-row${e.deprecated?" is-deprecated":""}">
    <span class="endpoint-method ${Fb(e.method)}">${r(e.method||"GET")}</span>
    <span class="endpoint-path" title="${r(e.path||"")}">${r(e.path||"")}</span>
    <span class="endpoint-label">${r(e.label||"")}</span>
  </div>`}function zb(e){if(!Array.isArray(e)||!e.length)return'<div class="report-empty-inline">\u6C92\u6709\u7AEF\u9EDE\u8CC7\u8A0A\u3002</div>';let t=new Map(wn.map(a=>[a.id,{group:a,endpoints:[]}]));for(let a of e){let s=Jd(a.path),n=t.get(s.id);n&&n.endpoints.push(a)}return`<div class="api-endpoint-groups">${wn.map(a=>{let n=t.get(a.id)?.endpoints||[];return n.length?(n.sort((i,o)=>String(i.path).localeCompare(String(o.path))||String(i.method).localeCompare(String(o.method))),`<section class="card api-endpoint-group">
        <div class="side-card-head">
          <span class="side-card-title">${f(a.icon,14)}${r(a.label)}</span>
          <span class="badge badge-neutral badge-mono">${c(n.length)}</span>
        </div>
        <div class="endpoint-list">${n.map(Hb).join("")}</div>
      </section>`):""}).join("")}</div>`}function Fa(e,t){return`<div class="detail-row">
    <span class="detail-label">${r(e)}</span>
    <span class="detail-value">${t}</span>
  </div>`}function Ze(e,t,{mono:a=!1,wide:s=!1}={}){return`<div class="data-version-fact${s?" is-wide":""}">
    <span>${r(e)}</span>
    <strong class="${a?"mono":""}">${r(String(t??"\u2014"))}</strong>
  </div>`}function Hd(e,t,a,s=""){let n=t==null?null:Math.max(0,Math.min(100,Number(t)||0));return`<div class="data-version-coverage ${s}">
    <div class="data-version-coverage-head">
      <span>${r(e)}</span>
      <strong>${Pr(n)}</strong>
    </div>
    <div class="data-version-coverage-track"><span style="width:${n===null?0:n.toFixed(1)}%"></span></div>
    <div class="data-version-coverage-foot">${r(a)}</div>
  </div>`}function Ub(e){if(!Array.isArray(e)||!e.length)return _t({iconName:"history",title:"\u5C1A\u7121\u4E0B\u8F09\u57F7\u884C\u7D00\u9304",text:"\u57F7\u884C judgment-law-download \u5F8C\uFF0C\u6210\u529F\u3001\u7121\u8B8A\u66F4\u8207\u5931\u6557\u7684\u7D50\u679C\u6703\u51FA\u73FE\u5728\u9019\u88E1\u3002"});let t=[{key:"id",label:"Run",type:"number"},{key:"source_type",label:"\u985E\u578B",type:"source"},{key:"status",label:"\u72C0\u614B",type:"status"},{key:"started_at",label:"\u958B\u59CB\u6642\u9593",type:"datetime"},{key:"duration_ms",label:"\u8017\u6642",type:"duration"},{key:"law_count",label:"\u6CD5\u898F",type:"number"},{key:"article_count",label:"\u689D\u6587",type:"number"},{key:"error_message",label:"\u932F\u8AA4",type:"longtext"}];return`<div class="table-wrap" style="border-top:0;max-height:340px">
    <table class="data-table runs-table">
      <thead><tr>${t.map(a=>`<th scope="col">${r(a.label)}</th>`).join("")}</tr></thead>
      <tbody>
        ${e.map(a=>`<tr>${t.map(s=>`<td>${On(a[s.key],s.type)}</td>`).join("")}</tr>`).join("")}
      </tbody>
    </table>
  </div>`}function Gb(e){let t=e.data||{},a=Array.isArray(e.services)?e.services:[],s=new Map(a.map(y=>[y.id,y])),n=s.get("qdrant"),i=s.get("embedding"),o=s.get("rag"),l=s.get("llm"),d=Number(t.judgment_indexed_count||0),u=Number(t.judgment_count||0),v=u?(d/u*100).toFixed(1):"0.0",h=t.judgment_vector_points===null||t.judgment_vector_points===void 0?"\u2014":c(t.judgment_vector_points),b=Number(t.judgment_index_remaining||0),p=o?.status==="operational"?"RAG \u5C31\u7DD2":o?.status==="not_configured"?"\u672A\u8A2D\u5B9A":o?.status==="degraded"?"\u964D\u7D1A":"\u672A\u77E5",m=[["cube","Qdrant \u5411\u91CF\u7D22\u5F15",n],["layers",`Embedding\uFF08${t.judgment_vector_model||"\u2014"}\uFF09`,i],["brain","RAG \u56DE\u7B54\u7BA1\u7DDA",o],["sparkles","LLM \u6A21\u578B",l]];return`<section class="card data-section rag-index-card">
    <div class="side-card-head">
      <span class="side-card-title">${f("database",14)}RAG \u8CC7\u6599\u73FE\u6CC1</span>
      ${Oe(o?.status,p)}
    </div>
    <div class="side-card-body">
      <div class="mini-stats">
        <div class="mini-stat">
          <div class="mini-stat-value">${c(u)}</div>
          <div class="mini-stat-label">\u5224\u6C7A</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${c(d)}</div>
          <div class="mini-stat-label">\u5DF2\u7D22\u5F15</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-value">${v}%</div>
          <div class="mini-stat-label">\u7D22\u5F15\u8986\u84CB</div>
        </div>
      </div>
      <div class="side-status-list">
        ${m.map(([y,_,x])=>`<div class="side-status-row">
              <span>${f(y,13)}${r(_)}</span>
              ${Oe(x?.status,x?.status==="not_configured"?"\u672A\u8A2D\u5B9A":void 0)}
            </div>`).join("")}
      </div>
      <div class="side-card-foot" style="padding:0;border:0;margin-top:10px">
        Collection\uFF1A${r(t.judgment_vector_collection||"\u2014")} \xB7
        ${h} points \xB7 \u5269\u9918 ${c(b)} \u7B46\u5F85\u7D22\u5F15
      </div>
    </div>
    <div class="side-card-foot">
      PostgreSQL \u5224\u6C7A\u6587\u4EF6\u3001Qdrant \u5411\u91CF\u7D22\u5F15\u8207 llama-server \u6A21\u578B\u72C0\u614B\u7686\u70BA\u5373\u6642\u6AA2\u67E5\uFF1B\u672A\u5C31\u7DD2\u6642\u6703\u660E\u78BA\u964D\u7D1A\u3002
    </div>
  </section>`}function Pr(e){let t=Number(e);if(!Number.isFinite(t))return"\u2014";let a=Math.max(0,Math.min(100,t));return`${Number.isInteger(a)?a:a.toFixed(1)}%`}function Ha(e){return Math.max(0,Number(e?.duration_ms)||0)}function Qb(e,t){let a=e?.pipeline&&typeof e.pipeline=="object"?e.pipeline:null,s=Array.isArray(a?.stages)?a.stages:[],n=Number(a?.total_ms)||s.reduce((b,p)=>b+Ha(p),0),i=Math.max(0,Number(t?.initMs)||0),o=Math.max(0,Number(t?.requestMs)||0),l=Math.max(o,n),d=Math.max(0,l-n),u=[],v=t?.requestStartedAt||e?.checked_at||null,h=t?.requestFinishedAt||e?.checked_at||null;if(i>.5&&u.push({key:"page-init",label:"\u9801\u9762\u521D\u59CB\u5316",caption:"\u5EFA\u7ACB\u670D\u52D9\u7E3D\u89BD\u9AA8\u67B6\u8207\u5C0E\u89BD",color:"#64748b",status:"success",duration_ms:i,started_at:t?.initStartedAt||v,finished_at:v,message:"\u700F\u89BD\u5668\u5EFA\u7ACB\u9801\u9762\u3001\u8F09\u5165\u6A21\u7D44\u4E26\u6E96\u5099\u8ACB\u6C42\u3002"}),s.length){d>.5&&u.push({key:"http",label:"HTTP \u50B3\u8F38\uFF0F\u6392\u968A",caption:"\u700F\u89BD\u5668 \u2192 FastAPI",color:"#94a3b8",status:"success",duration_ms:d,started_at:v,finished_at:h,message:"\u5305\u542B\u9023\u7DDA\u3001\u8ACB\u6C42\u6392\u968A\u8207\u56DE\u61C9\u50B3\u8F38\u3002"}),u.push(...s);let b=s.reduce((m,y)=>m+Ha(y),0),p=Math.max(0,n-b);p>.5&&u.push({key:"server-assemble",label:"\u4F3A\u670D\u5668\u5F59\u6574",caption:"\u72C0\u614B\u56DE\u61C9\u7D44\u88DD",color:"#cbd5e1",status:"success",duration_ms:p,started_at:s[s.length-1]?.finished_at||v,finished_at:h,message:"\u7D44\u88DD\u670D\u52D9\u3001\u8CC7\u6599\u91CF\u8207\u67B6\u69CB payload\u3002"})}else u.push({key:"status-request",label:"GET /api/status",caption:"\u670D\u52D9\u72C0\u614B\u8207\u8CC7\u6599\u91CF",color:"#64748b",status:"success",duration_ms:l,started_at:v,finished_at:h,message:"\u5F8C\u7AEF\u672A\u63D0\u4F9B\u968E\u6BB5\u660E\u7D30\uFF1B\u986F\u793A\u6574\u9AD4\u8ACB\u6C42\u6642\u9593\u3002"});return{total_ms:i+l,started_at:t?.initStartedAt||v,finished_at:h,stages:u,server_ms:n,request_ms:l,transport_ms:d,init_ms:i,detailed:!!a}}function Jb(e){let t=e?.page_pipeline,a=Array.isArray(t?.stages)?t.stages:[];if(!t||!a.length)return"";let s=Math.max(0,Number(t.total_ms)||a.reduce((w,C)=>w+Ha(C),0)),n=Math.max(s,a.reduce((w,C)=>w+Ha(C),0),1),i=1.25,o=a.filter(w=>String(w.status||"success")!=="skipped"),l=a.filter(w=>["success","no_change"].includes(String(w.status||"success"))).length,d=a.filter(w=>w.status==="failed").length,u=a.reduce((w,C)=>Ha(C)>Ha(w)?C:w,a[0]),v=Math.max(0,Number(t.server_ms)||Number(e?.pipeline?.total_ms)||0),h=Math.max(0,Number(t.transport_ms)||0),b=Math.max(0,Number(t.init_ms)||0),p=a.map(w=>String(w.status||"success")==="skipped"?0:Math.max(Ha(w)/n*100,i)),m=p.reduce((w,C)=>w+C,0),y=m>100?100/m:1,_=0,x=a.map((w,C)=>{let F=String(w.status||"success"),E=F==="skipped",Z=w.label||w.key||`\u968E\u6BB5 ${C+1}`,se=w.caption||"",W=Ha(w),N=E?"\u2014":Se(W),k=n>0?W/n*100:0,T=E?0:p[C]*y,H=_;E||(_+=T);let R=w.color||"#64748b",D=F==="failed"?"var(--danger)":R,ae=[`is-${F}`,F==="failed"?"is-error":"",E?"is-missing":""].filter(Boolean).join(" "),ne=T>0?`<span class="rag-wf-bar status-wf-bar is-sequential" style="left:${H.toFixed(3)}%;width:${T.toFixed(4)}%;top:0;height:12px;--bar-color:${r(D)}" aria-hidden="true"></span>`:"",P=E?"\u7565\u904E":F==="failed"?"\u5931\u6557":"\u5B8C\u6210",me=`${t.label||"status"}:${w.key||C}`,le=[["\u72C0\u614B",P,!0],["\u958B\u59CB",w.started_at?we(w.started_at):"\u2014",!0],["\u7D50\u675F",w.finished_at?we(w.finished_at):"\u2014",!0],["\u8017\u6642",N,!0],["\u5360\u6574\u9AD4",Pr(k),!0],["\u8AAA\u660E",w.message||"",!1]].map(([qe,Pe,Ee])=>Ee||Pe?`<span class="rag-wf-detail"><span>${r(qe)}</span><strong>${r(String(Pe||"\u2014"))}</strong></span>`:"").join("");return`<details class="rag-wf-stage status-wf-stage ${ae}" data-status-wf-stage="${r(me)}"${Co.has(me)?" open":""} style="--stage-color:${r(R)}">
        <summary class="rag-wf-stage-summary">
          <span class="rag-wf-stage-head">
            <span class="rag-wf-stage-label">
              <i aria-hidden="true"></i>
              <span><strong><span class="status-wf-step">${String(C+1).padStart(2,"0")}</span> ${r(Z)}</strong>${se?`<small>${r(se)}</small>`:""}</span>
            </span>
            <span class="rag-wf-stage-meta">${r(N)} \xB7 ${r(P)} <span class="rag-wf-chevron">${f("chevronRight",12)}</span></span>
          </span>
          <span class="rag-wf-track" style="height:12px" role="img" aria-label="${r(`${Z}\uFF1A${P}\uFF0C\u8017\u6642 ${N}\uFF0C\u5360\u6574\u9AD4 ${Pr(k)}`)}">${ne}</span>
        </summary>
        <div class="rag-wf-details">${le}</div>
      </details>`}).join(""),L=t.detailed?"\u5F8C\u7AEF /api/status \u968E\u6BB5\u660E\u7D30":"\u5F8C\u7AEF\u672A\u63D0\u4F9B\u968E\u6BB5\u660E\u7D30\uFF0C\u986F\u793A\u6574\u9AD4\u8ACB\u6C42\u6642\u9593";return`<section class="report-card status-wf-card" data-status-pipeline>
    <div class="side-card-head index-runtime-head">
      <span class="side-card-title">${f("activity",14)}\u670D\u52D9\u7E3D\u89BD\u8F09\u5165 Pipeline</span>
      <div class="index-runtime-metrics">
        <span class="index-runtime-metric" title="\u672C\u6B21\u9801\u9762\u521D\u59CB\u5316\u5230\u72C0\u614B\u56DE\u61C9\u5B8C\u6210\u7684\u7E3D\u6642\u9593\u3002"><span>\u7E3D\u8017\u6642</span><strong>${r(Se(s))}</strong></span>
        <span class="index-runtime-metric" title="\u5F8C\u7AEF /api/status \u6AA2\u67E5\u968E\u6BB5\u7684\u5408\u8A08\u6642\u9593\u3002"><span>Server</span><strong>${r(Se(v))}</strong></span>
        <span class="index-runtime-metric" title="\u700F\u89BD\u5668\u8ACB\u6C42\u6642\u9593\u6263\u6389\u5F8C\u7AEF\u6AA2\u67E5\u5F8C\u7684\u50B3\u8F38\u8207\u6392\u968A\u6642\u9593\u3002"><span>HTTP \u50B3\u8F38</span><strong>${r(Se(h))}</strong></span>
        <span class="index-runtime-metric" title="\u700F\u89BD\u5668\u5EFA\u7ACB\u9801\u9762\u9AA8\u67B6\u8207\u8F09\u5165\u6A21\u7D44\u7684\u6642\u9593\u3002"><span>\u9801\u9762\u521D\u59CB\u5316</span><strong>${r(Se(b))}</strong></span>
        <span class="index-runtime-metric" title="\u8017\u6642\u6700\u9577\u7684\u6AA2\u67E5\u968E\u6BB5\u3002"><span>\u6700\u6162\u968E\u6BB5</span><strong>${r(`${u?.label||"\u2014"} \xB7 ${Se(Ha(u))}`)}</strong></span>
        <span class="index-runtime-metric" title="\u5B8C\u6210\u7684\u6AA2\u67E5\u968E\u6BB5\u6578 / \u7E3D\u968E\u6BB5\u6578\uFF1B\u5931\u6557\u968E\u6BB5\u6703\u4EE5\u7D05\u8272\u6A19\u793A\u3002"><span>\u5B8C\u6210\u968E\u6BB5</span><strong>${c(l)} / ${c(a.length)}${d?` \xB7 \u5931\u6557 ${c(d)}`:""}</strong></span>
      </div>
    </div>
    <div class="status-wf-summary">
      <span>\u6AA2\u67E5 <strong>${r(we(e.checked_at))}</strong></span>
      <span>API <strong class="mono">${r(Ja())}</strong></span>
      <span>\u7248\u672C <strong class="mono">v${r(e.version||"\u2014")}</strong></span>
      <span>\u74B0\u5883 <strong>${r(e.environment||"\u2014")}</strong></span>
      <span>${r(L)}</span>
    </div>
    <div class="status-wf-chart">
      <div class="rag-wf-axis">
        <span>0 ms</span>
        <span>${r(Se(s))}</span>
      </div>
      <div class="rag-wf-legend workflow-wf-legend" aria-label="\u968E\u6BB5\u72C0\u614B\u5716\u4F8B">
        <span><i class="is-solid-state"></i>\u5B8C\u6210</span>
        <span><i class="is-failed-state"></i>\u5931\u6557</span>
        <span><i class="is-empty-state"></i>\u7565\u904E</span>
      </div>
      <div class="rag-wf-stages">${x}</div>
      <p class="rag-wf-hint">\u968E\u6BB5\u4F9D\u57F7\u884C\u9806\u5E8F\u7531\u5DE6\u81F3\u53F3\u63A5\u7E8C\u6392\u5217\uFF0C\u986F\u793A\u672C\u6B21\u958B\u555F\u670D\u52D9\u7E3D\u89BD\u7684\u9801\u9762\u521D\u59CB\u5316\u3001HTTP \u5F80\u8FD4\u3001\u5F8C\u7AEF\u6AA2\u67E5\u8207\u56DE\u61C9\u5F59\u6574\u3002\u5B8C\u6210\u968E\u6BB5\u586B\u6EFF\u984F\u8272\uFF0C\u5931\u6557\u968E\u6BB5\u4EE5\u7D05\u8272\u6A19\u793A\uFF0C\u7565\u904E\u968E\u6BB5\u4E0D\u7E6A\u88FD bar\uFF1B\u6975\u77ED\u968E\u6BB5\u4FDD\u7559\u6700\u5C0F\u53EF\u898B\u5BEC\u5EA6\u3002\u9EDE\u9078\u4EFB\u4E00\u968E\u6BB5\u53EF\u67E5\u770B\u958B\u59CB\uFF0F\u7D50\u675F\u6642\u9593\u3001\u8017\u6642\u8207\u8AAA\u660E\u3002</p>
    </div>
  </section>`}function Vb(e){let t=e.data||{},a=Array.isArray(e.services)?e.services:[],s=Pb(e.status),n=a.find(u=>u.id==="qdrant"),i=a.find(u=>u.id==="rag"),o=a.find(u=>u.id==="llm"),l=da(),d=Gd[l]||l;return`<section class="status-hero">
      <div class="status-hero-main">
        <div class="overall-row">
          <span class="overall-badge ${s.tone==="warn"?"is-warn":s.tone==="danger"?"is-danger":""}">
            <span class="status-dot ${s.tone==="ok"?"is-ok":s.tone==="warn"?"is-warn":"is-danger"}" aria-hidden="true"></span>
            ${r(s.label)}
          </span>
          <span class="badge badge-neutral badge-mono">v${r(e.version||"\u2014")}</span>
          <span class="badge badge-neutral badge-mono">${r(e.environment||"\u2014")}</span>
        </div>
        <h2 class="status-headline">${r(s.headline)}</h2>
        <p class="status-copy">${r(s.copy)}</p>
        <div class="status-meta">
          <span>${f("clock",11)} \u6AA2\u67E5\u6642\u9593 ${we(e.checked_at)} \xB7 ${r(Zs(e.checked_at))}</span>
          <span>${f("server",11)} ${a.length} \u500B\u670D\u52D9\u5143\u4EF6</span>
          <span>${f("database",11)} ${c(t.total_current)} \u7B46\u73FE\u884C\u8CC7\u6599</span>
          <span>${f("layers",11)} ${c(t.parquet_files)} \u500B\u539F\u59CB Parquet</span>
          <span title="API \u4F4D\u5740\u4F86\u6E90\uFF1A${r(d)}">${f("link",11)} ${r(Ja())}</span>
        </div>
      </div>
    </section>

    ${Jb(e)}

    <div class="service-grid">${a.map(Ib).join("")}</div>

    ${Gb(e)}

    <div class="status-summary">
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u6CD5\u898F</div>
        <div class="metric-value">${c(t.law_count)}</div>
        <div class="metric-foot">source_type = law</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u547D\u4EE4</div>
        <div class="metric-value">${c(t.order_count)}</div>
        <div class="metric-foot">source_type = order</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u689D\u6587\u7E3D\u6578</div>
        <div class="metric-value">${c(t.article_count)}</div>
        <div class="metric-foot">\u73FE\u884C\u7248\u672C\u5408\u8A08</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u8CC7\u6599\u7248\u672C</div>
        <div class="metric-value">${c(t.version_count)}</div>
        <div class="metric-foot">\u539F\u59CB Parquet \u7248\u672C</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u4E0B\u8F09\u57F7\u884C</div>
        <div class="metric-value">${c(t.run_count)}</div>
        <div class="metric-foot">\u542B\u6210\u529F\u3001\u7121\u8B8A\u66F4\u8207\u5931\u6557</div>
      </div>
    </div>

    ${n?.status==="not_configured"||i?.status==="not_configured"||o?.status==="not_configured"?`<div class="data-section">${Be({tone:"info",title:"\u90E8\u5206 AI \u5143\u4EF6\u5C1A\u672A\u8A2D\u5B9A",text:`Qdrant\uFF1A${r(n?.detail||"\u672A\u8A2D\u5B9A")}\uFF1BRAG\uFF1A${r(i?.detail||"\u672A\u8A2D\u5B9A")}\uFF1BLLM\uFF1A${r(o?.detail||"\u672A\u8A2D\u5B9A")}\u3002\u9019\u4E9B\u72C0\u614B\u4E0D\u6703\u88AB\u507D\u88DD\u6210\u53EF\u7528\u3002`})}</div>`:""}`}function Wb(e,t=!1){let a=Array.isArray(e.services)?e.services:[],s=e.architecture||{};return`<div class="data-section card architecture-card">
    <div class="section-head">
      <div>
        <div class="section-title">\u524D\u5F8C\u7AEF\u67B6\u69CB</div>
        <div class="section-sub">Client \u2192 Application \u2192 Pipelines \u2192 Data \xB7 \u6700\u65B0\u5C08\u6848\u5143\u4EF6\u8207\u5373\u6642\u5065\u5EB7\u72C0\u614B</div>
      </div>
      <span class="badge badge-neutral badge-mono">${c((s.flow||[]).length)} layers</span>
    </div>
    ${Db(s,a,t)}
  </div>`}function Kb(e){let t=Array.isArray(e.endpoints)?e.endpoints:[],a=da(),s=Gd[a]||a,n=qt("/api/docs"),i=qt("/api/openapi.json"),o=new Set(t.map(u=>Jd(u.path).id)),l=t.reduce((u,v)=>{let h=String(v.method||"GET").toUpperCase();return u[h]=(u[h]||0)+1,u},{}),d=["GET","POST","PATCH","PUT","DELETE"].filter(u=>l[u]).map(u=>`${u} ${c(l[u])}`).join(" \xB7 ");return`<section class="status-hero api-endpoint-hero">
      <div class="status-hero-main">
        <div class="overall-row">
          <span class="overall-badge">
            <span class="status-dot is-ok" aria-hidden="true"></span>
            OpenAPI \u6700\u65B0
          </span>
          <span class="badge badge-neutral badge-mono">${c(t.length)} \u500B\u7AEF\u9EDE</span>
          <span class="badge badge-neutral badge-mono">${c(o.size)} \u500B\u5206\u985E</span>
        </div>
        <h2 class="status-headline">API \u7AEF\u9EDE\u76EE\u9304</h2>
        <p class="status-copy">\u7531 FastAPI \u76EE\u524D\u8DEF\u7531\u8868\u81EA\u52D5\u6574\u7406\uFF0C\u6DB5\u84CB REST\u3001SSE\u3001\u8CC7\u6599\u8655\u7406\u3001\u7248\u672C\u7D22\u5F15\u3001\u984C\u5EAB\u3001Benchmark\u3001\u6E2C\u8A66 Flow \u8207\u6A21\u578B\u670D\u52D9\u3002</p>
        <div class="status-meta">
          <span>${f("server",11)} API Base <span class="mono">${r(Ja())}</span>\uFF08${r(s)}\uFF09</span>
          <span>${f("terminal",11)} ${r(d||"\u2014")}</span>
          <span>${f("clock",11)} \u66F4\u65B0\u6642\u9593 ${we(e.checked_at)}</span>
        </div>
      </div>
      <div class="api-endpoint-actions">
        <a class="btn btn-secondary btn-sm" href="${r(n)}" target="_blank" rel="noopener noreferrer">${f("external",13)}<span>Swagger UI</span></a>
        <a class="btn btn-ghost btn-sm" href="${r(i)}" target="_blank" rel="noopener noreferrer">OpenAPI JSON ${f("external",11)}</a>
      </div>
    </section>
    ${zb(t)}
    <p class="status-footnote">\u7AEF\u9EDE\u7531 FastAPI route table \u52D5\u614B\u7522\u751F\uFF1B\u4E92\u52D5\u5F0F\u6587\u4EF6\u4F4D\u65BC <a href="${r(n)}" target="_blank" rel="noopener noreferrer"><code>${r(n)}</code></a>\uFF0COpenAPI schema \u4F4D\u65BC <a href="${r(i)}" target="_blank" rel="noopener noreferrer"><code>${r(i)}</code></a>\u3002\u7AEF\u9EDE\u8B8A\u66F4\u5F8C\u91CD\u65B0\u6574\u7406\u6B64\u9801\u5373\u53EF\u53D6\u5F97\u6700\u65B0\u6E05\u55AE\u3002</p>`}function Yb(e,t={}){let a=e.data||{},s=t.info||null,n=s?.counts||{},i=Number(a.judgment_indexed_count||0),o=Number(a.judgment_count||0),l=Number(a.judgment_index_remaining??Math.max(0,o-i)),d=Number(a.judgment_index_pending??l)||0,u=Number(a.judgment_index_changed||0),v=Number(a.judgment_index_stale||0),h=o>0?Math.max(0,Math.min(100,i/o*100)):null,b=Pr(h),p=a.judgment_index_fresh===!1||d>0||String(a.judgment_index_staleness?.status||"")==="stale",m=p?"is-warn":"",y=a.last_version||{},_=a.last_run||{},x=y.source_type==="law"?"\u6CD5\u898F":y.source_type==="order"?"\u547D\u4EE4":"\u2014",L=y.version_code?String(y.version_code):y.id?`#${c(y.id)}`:"\u2014",w=Number(a.legal_article_indexed_count||a.legal_index?.points_count||0),C=Number(a.legal_article_count||a.legal_index?.article_count||0),F=C>0?Math.max(0,Math.min(100,w/C*100)):null,E=a.legal_article_stale===!0||String(a.legal_index?.status||"")==="stale",Z=E?"is-warn":"",se=a.judgment_vector_alias||"\u2014",W=a.judgment_vector_collection||"\u2014",N=a.legal_article_vector_alias||a.legal_index?.alias||"\u2014",k=a.legal_article_vector_collection||a.legal_index?.collection||"\u2014",T=p?"\u5224\u6C7A\u7D22\u5F15\u5F85\u66F4\u65B0":"\u8CC7\u6599\u7248\u672C\u4E00\u81F4",H=p?`\u5224\u6C7A\u7D22\u5F15\u5C1A\u7F3A ${c(d)} \u7B46`:"\u5224\u6C7A\u8CC7\u6599\u8207\u5411\u91CF\u7D22\u5F15\u4E00\u81F4",R=p?`PostgreSQL \u76EE\u524D\u6709 ${c(o)} \u7B46\u5224\u6C7A\uFF0CQdrant ${W} \u5DF2\u7D22\u5F15 ${c(i)} \u7B46\uFF1B\u5C1A\u6709 ${c(d)} \u7B46\u5F85\u7D22\u5F15\u3002`:"PostgreSQL \u8207 Qdrant \u5224\u6C7A\u7B46\u6578\u4E00\u81F4\uFF1B\u6CD5\u898F\uFF0F\u547D\u4EE4\u7248\u672C\u8207\u7D22\u5F15\u72C0\u614B\u540C\u6B65\u3002",D=ua(_.status||"idle").label,ae=_.finished_at||_.started_at;return`<section class="status-hero data-version-hero">
      <div class="status-hero-main">
        <div class="overall-row">
          <span class="overall-badge ${m}">
            <span class="status-dot ${p?"is-warn":"is-ok"}" aria-hidden="true"></span>
            ${r(T)}
          </span>
          <span class="badge badge-neutral badge-mono">${c(a.version_count)} \u500B\u8CC7\u6599\u7248\u672C</span>
          <span class="badge badge-neutral">${r(x)} \u6700\u65B0\u7248\u672C ${r(L)}</span>
        </div>
        <h2 class="status-headline">${r(H)}</h2>
        <p class="status-copy">${r(R)}</p>
        <div class="status-meta">
          <span>${f("clock",11)} \u6AA2\u67E5\u6642\u9593 ${we(e.checked_at)}</span>
          <span>${f("database",11)} \u73FE\u884C\u8CC7\u6599 ${c(a.total_current)} \u7B46</span>
          <span>${f("layers",11)} \u539F\u59CB Parquet ${c(a.parquet_files)} \u500B \xB7 ${Ie(a.parquet_bytes)}</span>
          <span title="Qdrant alias \u8207\u76EE\u524D\u7248\u672C collection">${f("link",11)} <span class="mono">${r(se)} \u2192 ${r(W)}</span></span>
        </div>
      </div>
      <div class="data-version-ring ${m}" style="--coverage:${h===null?0:h.toFixed(1)}%">
        <div class="data-version-ring-inner">
          <strong>${b}</strong>
          <span>\u5224\u6C7A\u7D22\u5F15\u8986\u84CB</span>
          <small>${c(i)} / ${c(o)}</small>
        </div>
      </div>
    </section>

    <div class="status-summary data-version-metrics">
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u6CD5\u898F</div>
        <div class="metric-value">${c(a.law_count)}</div>
        <div class="metric-foot">source_type = law</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u73FE\u884C\u547D\u4EE4</div>
        <div class="metric-value">${c(a.order_count)}</div>
        <div class="metric-foot">source_type = order</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u689D\u6587\u7E3D\u6578</div>
        <div class="metric-value">${c(a.article_count)}</div>
        <div class="metric-foot">\u73FE\u884C\u7248\u672C\u5408\u8A08</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u8CC7\u6599\u7248\u672C</div>
        <div class="metric-value">${c(a.version_count)}</div>
        <div class="metric-foot">${c(a.parquet_files)} \u500B\u539F\u59CB Parquet \xB7 ${Ie(a.parquet_bytes)}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">\u5224\u6C7A\u6587\u4EF6</div>
        <div class="metric-value">${c(a.judgment_count)}</div>
        <div class="metric-foot">PostgreSQL current</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Qdrant \u5224\u6C7A\u5411\u91CF\u7D22\u5F15</div>
        <div class="metric-value">${c(a.judgment_indexed_count)}</div>
        <div class="metric-foot">${b} \xB7 \u5269\u9918 ${c(d)} \u7B46</div>
      </div>
    </div>

    <div class="status-columns data-version-grid">
      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${f("database",14)}PostgreSQL \u8CC7\u6599\u7248\u672C</span>
          ${Oe(y.is_current?"operational":"degraded",y.is_current?"CURRENT":"HISTORY")}
        </div>
        ${y.id?`<div class="index-current-row">
                <span class="badge badge-info">${f("activity",11)}${r(x)} ${r(L)}</span>
                <strong class="mono">${we(y.downloaded_at)}</strong>
                <span class="index-current-copy" title="${r(y.parquet_path||"")}">${r(y.parquet_path||"\u2014")}</span>
              </div>
              <div class="data-version-facts">
                ${Ze("\u8CC7\u6599\u7248\u672C\u7E3D\u6578",c(a.version_count),{mono:!0})}
                ${Ze("\u4E0B\u8F09\u57F7\u884C\u7E3D\u6578",c(a.run_count),{mono:!0})}
                ${Ze("\u7248\u672C ID",`#${c(y.id)}`,{mono:!0})}
                ${Ze("\u8CC7\u6599\u985E\u578B",x)}
                ${Ze("\u4F86\u6E90\u66F4\u65B0\u65E5",y.update_date||"\u2014")}
                ${Ze(`${x}\uFF0F\u689D\u6587`,`${c(y.law_count)} / ${c(y.article_count)}`)}
                ${Ze("\u4E0B\u8F09\u6642\u9593",we(y.downloaded_at),{mono:!0})}
                ${Ze("\u8CC7\u6599\u72C0\u614B",y.is_current?"current":"history",{mono:!0})}
                ${Ze("Parquet \u6A94\u6848",y.parquet_path||"\u2014",{mono:!0,wide:!0})}
              </div>`:'<div class="report-empty-inline">\u5C1A\u672A\u532F\u5165\u4EFB\u4F55\u8CC7\u6599\u7248\u672C\u3002</div>'}
      </section>

      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${f("browser",14)}IndexedDB \u672C\u6A5F\u8CC7\u6599</span>
          <span class="badge ${s?.available?"badge-ok":"badge-neutral"} badge-mono">${r(s?.mode==="memory"?"MEMORY":s?"INDEXEDDB":"LOADING")}</span>
        </div>
        ${s?`<div class="index-current-row">
                <span class="badge badge-info">${f("database",11)}${r(s.name||"judgment-console")} v${c(s.version)}</span>
                <strong class="mono">${c(s.total)} \u7B46</strong>
                <span class="index-current-copy">${c(n.query_history)} \u5247\u63D0\u554F \xB7 ${c(n.audit_events)} \u7B46\u7A3D\u6838 \xB7 ${c(n.settings)} \u9805\u8A2D\u5B9A</span>
              </div>
              <div class="data-version-facts">
                ${Ze("Schema \u7248\u672C",`v${c(s.version)}`,{mono:!0})}
                ${Ze("\u5132\u5B58\u6A21\u5F0F",s.mode||"\u2014",{mono:!0})}
                ${Ze("query_history",`${c(n.query_history)} / ${c(s.caps?.history)}`,{mono:!0})}
                ${Ze("audit_events",`${c(n.audit_events)} / ${c(s.caps?.audit)}`,{mono:!0})}
                ${Ze("settings",c(n.settings),{mono:!0})}
                ${Ze("\u7E3D\u7D00\u9304\u6578",c(s.total),{mono:!0})}
                ${Ze("\u5DF2\u7528\u5BB9\u91CF",Ie(s.usage_bytes),{mono:!0})}
                ${Ze("\u53EF\u7528\u914D\u984D",Ie(s.quota_bytes),{mono:!0})}
              </div>
              <p class="data-version-note">${f("info",12)}
                IndexedDB \u53EA\u4FDD\u5B58\u700F\u89BD\u5668\u7AEF\u63D0\u554F\u6B77\u53F2\u3001\u8A2D\u5B9A\u8207\u7248\u672C\u7A3D\u6838\u4E8B\u4EF6\uFF1B\u4F3A\u670D\u5668\u8CC7\u6599\u4EE5 PostgreSQL \u8207 Parquet \u70BA\u6E96\u3002
              </p>`:`<div class="report-empty-inline">${t.loading||!t.error?"\u6B63\u5728\u8B80\u53D6\u700F\u89BD\u5668 IndexedDB\u2026":r(t.error?.message||"IndexedDB \u5C1A\u7121\u8CC7\u6599\u6216\u7121\u6CD5\u8B80\u53D6\u3002")}</div>`}
      </section>

      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${f("brain",14)}Qdrant \u5224\u6C7A\u5411\u91CF\u7D22\u5F15</span>
          ${Oe(p?"degraded":"operational",p?"\u5F85\u66F4\u65B0":"\u4E00\u81F4")}
        </div>
        <div class="index-current-row">
          <span class="badge badge-info">${f("link",11)}Alias</span>
          <strong class="mono">${r(se)}</strong>
          <span class="mono">\u2192 ${r(W)}</span>
          <span class="index-current-copy">v#${c(a.judgment_vector_version_id)} \xB7 ${r(a.judgment_vector_model||"\u2014")}</span>
        </div>
        ${Hd("\u7D22\u5F15\u8986\u84CB",h,`\u5DF2\u7D22\u5F15 ${c(i)} / ${c(o)} \u7B46 \xB7 \u5269\u9918 ${c(d)} \u7B46`,m)}
        <div class="data-version-facts">
          ${Ze("Qdrant points",c(a.judgment_vector_points),{mono:!0})}
          ${Ze("\u7D22\u5F15\u7248\u672C",`#${c(a.judgment_vector_version_id)} \xB7 ${a.judgment_vector_version_status||"legacy"}`,{mono:!0})}
          ${Ze("\u524D\u4E00\u7248\u672C",a.judgment_vector_previous_version_id?`#${c(a.judgment_vector_previous_version_id)}`:"\u2014",{mono:!0})}
          ${Ze("\u5F85\u88DC\uFF0F\u8B8A\u66F4\uFF0F\u5931\u6548",`${c(d)} / ${c(u)} / ${c(v)}`)}
          ${Ze("\u6700\u8FD1\u7D22\u5F15",we(a.judgment_indexed_at),{mono:!0})}
          ${Ze("\u6A21\u578B",a.judgment_vector_model||"\u2014",{mono:!0})}
        </div>
        ${d>0?`<p class="data-version-note is-warn">${f("info",12)}\u5C1A\u6709 ${c(d)} \u7B46\u5224\u6C7A\u5C1A\u672A\u7D22\u5F15\uFF1B\u8ACB\u81F3\u300C\u8CC7\u6599\u8655\u7406 \u2192 Qdrant\u5224\u6C7A\u5411\u91CF\u7D22\u5F15\u7248\u672C\u5EFA\u7F6E\u300D\u63A5\u7E8C\u88DC\u9F4A\u3002</p>`:""}
      </section>

      <section class="card data-version-card">
        <div class="side-card-head">
          <span class="side-card-title">${f("shield",14)}Qdrant \u6CD5\u898F\uFF0F\u547D\u4EE4\u5411\u91CF\u7D22\u5F15</span>
          ${Oe(E?"degraded":"operational",E?"\u5F85\u66F4\u65B0":"\u4E00\u81F4")}
        </div>
        <div class="index-current-row">
          <span class="badge badge-info">${f("link",11)}Alias</span>
          <strong class="mono">${r(N)}</strong>
          <span class="mono">\u2192 ${r(k)}</span>
          <span class="index-current-copy">v#${c(a.legal_article_vector_version_id||a.legal_index?.version_id)}</span>
        </div>
        ${Hd("\u689D\u6587\u7D22\u5F15\u8986\u84CB",F,`\u5DF2\u7D22\u5F15 ${c(w)} / ${c(C)} \u689D`,Z)}
        <div class="data-version-facts">
          ${Ze("Qdrant points",c(w),{mono:!0})}
          ${Ze("\u73FE\u884C\u689D\u6587",c(C),{mono:!0})}
          ${Ze("\u5411\u91CF\u7DAD\u5EA6",c(a.legal_index?.dimension),{mono:!0})}
          ${Ze("\u6700\u8FD1\u7D22\u5F15",we(a.legal_article_indexed_at||a.legal_index?.indexed_at),{mono:!0})}
          ${Ze("\u7D22\u5F15\u72C0\u614B",E?"stale":"fresh",{mono:!0})}
          ${Ze("Collection",k,{mono:!0})}
        </div>
      </section>

      <section class="card data-version-card is-wide-grid">
        <div class="side-card-head">
          <span class="side-card-title">${f("folder",14)}Parquet \u8207\u57F7\u884C\u72C0\u614B</span>
          <span class="badge badge-neutral badge-mono">${c(a.parquet_files)} FILES</span>
        </div>
        <div class="data-version-facts">
          ${Ze("\u539F\u59CB Parquet \u6A94\u6848",c(a.parquet_files),{mono:!0})}
          ${Ze("\u5408\u8A08\u5BB9\u91CF",Ie(a.parquet_bytes),{mono:!0})}
          ${Ze("PostgreSQL \u73FE\u884C\u8CC7\u6599",c(a.total_current),{mono:!0})}
          ${Ze("\u8CC7\u6599\u7248\u672C\u7E3D\u6578",c(a.version_count),{mono:!0})}
          ${Ze("\u6700\u8FD1\u4E0B\u8F09\u57F7\u884C",_.status?D:"\u2014")}
          ${Ze("\u6700\u8FD1\u57F7\u884C\u6642\u9593",ae?we(ae):"\u2014",{mono:!0})}
          ${Ze("\u6700\u8FD1\u57F7\u884C\u8017\u6642",_.duration_ms?Se(_.duration_ms):"\u2014",{mono:!0})}
          ${Ze("\u6700\u8FD1\u57F7\u884C\u7248\u672C",_.version_id?`#${c(_.version_id)}`:"\u2014",{mono:!0})}
        </div>
        <p class="data-version-note">${f("info",12)}
          \u539F\u59CB Parquet \u4FDD\u7559 raw\uFF0Fdelta \u8207 manifest\uFF1BPostgreSQL \u63D0\u4F9B current metadata \u8207\u7248\u672C\u72C0\u614B\uFF1BQdrant \u53EA\u4FDD\u5B58\u5411\u91CF\u8207 payload\u3002
        </p>
      </section>
    </div>`}function Xb(e){let t=e.data||{};return`<section class="card data-section">
    <div class="side-card-head">
      <span class="side-card-title">${f("history",14)}\u6700\u8FD1\u4E0B\u8F09\u57F7\u884C</span>
      <span class="badge badge-neutral badge-mono">${c(t.run_count)} TOTAL</span>
    </div>
    ${Ub(e.recent_runs)}
  </section>`}function Zb(e){let t=Number(e);return Number.isFinite(t)?t>=90?"is-danger":t>=70?"is-warn":"":""}function Vd(e,t=""){let a=Math.max(0,Math.min(100,Number(e)||0));return`<div class="resource-bar ${t}"><span style="width:${a}%"></span></div>`}function _s(e,t,a,s,n){let i=Zb(n);return`<article class="resource-card">
    <div class="resource-card-head">
      <span class="resource-card-label">${f(t,14)}${r(e)}</span>
      <strong>${r(a)}</strong>
    </div>
    ${Vd(n,i)}
    <div class="resource-card-detail">${s}</div>
  </article>`}function ev(e){let t=e.docker||{};if(!t.available)return`<section class="card data-section">
      <div class="side-card-head">
        <span class="side-card-title">${f("layers",14)}Docker</span>
        ${Oe("not_configured","\u672A\u9023\u7DDA")}
      </div>
      <div class="report-empty-inline">${r(t.detail||"Docker daemon \u672A\u9023\u7DDA\u3002")}</div>
    </section>`;let a=[...t.containers||[]].sort((i,o)=>{let l=i.service?0:1,d=o.service?0:1;return l-d||String(i.name).localeCompare(String(o.name))}),s=a.map(i=>`<tr>
        <td><strong>${r(i.name||"\u2014")}</strong>${i.service?`<span class="badge badge-neutral badge-mono">${r(i.service)}</span>`:""}</td>
        <td>${Oe(i.state==="running"?"operational":"degraded",i.state||"\u2014")}</td>
        <td class="cell-number">${i.cpu_percent===null||i.cpu_percent===void 0?"\u2014":`${c(i.cpu_percent)}%`}</td>
        <td class="cell-number">${Ie(i.memory_used)}${i.memory_limit?` / ${Ie(i.memory_limit)}`:""}</td>
        <td class="mono">${r(i.net_io||"\u2014")}</td>
        <td class="mono">${r(i.block_io||"\u2014")}</td>
        <td class="cell-number">${c(i.pids)}</td>
      </tr>`).join(""),n=(t.system||[]).map(i=>`<span class="resource-docker-pill">
        <strong>${r(i.type||"\u2014")}</strong>
        <span>${c(i.count)} \xB7 ${r(i.size||"\u2014")}</span>
      </span>`).join("");return`<section class="card data-section">
    <div class="side-card-head">
      <span class="side-card-title">${f("layers",14)}Docker \u5BB9\u5668\u4F7F\u7528\u8CC7\u6E90</span>
      <span class="badge badge-ok badge-mono">${c(a.length)} \u500B\u5BB9\u5668</span>
    </div>
    ${n?`<div class="resource-docker-system">${n}</div>`:""}
    ${s?`<div class="table-wrap resource-table-wrap">
            <table class="data-table is-compact">
              <thead><tr>
                <th scope="col">\u5BB9\u5668</th><th scope="col">\u72C0\u614B</th><th scope="col">CPU</th>
                <th scope="col">RAM</th><th scope="col">Net I/O</th><th scope="col">Block I/O</th>
                <th scope="col">PIDs</th>
              </tr></thead>
              <tbody>${s}</tbody>
            </table>
          </div>`:'<div class="report-empty-inline">\u76EE\u524D\u6C92\u6709\u57F7\u884C\u4E2D\u7684\u5BB9\u5668\u3002</div>'}
    <div class="side-card-foot">${r(t.detail||"Docker \u8CC7\u6E90\u7D71\u8A08")}</div>
  </section>`}function tv(e){return`<div class="resource-section-head">
      <div>
        <div class="section-title">\u5404\u8CC7\u6599\u5EAB\u4F7F\u7528\u8CC7\u6E90</div>
        <div class="section-sub">\u5BB9\u5668 CPU\uFF0FRAM \u8207\u8CC7\u6599\u5EAB\u5167\u90E8\u5BB9\u91CF</div>
      </div>
    </div>
    <div class="resource-db-grid">${(Array.isArray(e.databases)?e.databases:[]).map(a=>{let s=a.id==="postgres",n=Array.isArray(a.tables)?a.tables:[],i=a.status==="operational"?"operational":a.status==="not_configured"?"not_configured":"degraded",o=s?`${Fa("\u8CC7\u6599\u5EAB",`<code>${r(a.database||"\u2014")}</code>`)}
           ${Fa("\u8CC7\u6599\u5EAB\u5927\u5C0F",`<strong>${Ie(a.storage_bytes)}</strong>`)}
           ${Fa("Docker volume",`<strong>${Ie(a.volume_bytes)}</strong>${a.volume_name?` <code>${r(a.volume_name)}</code>`:""}`)}
           ${Fa("\u9023\u7DDA\u6578",`<strong>${c(a.connections)}</strong>`)}`:`${Fa("Collection",`<code>${r(a.collection||"\u2014")}</code>`)}
           ${Fa("Docker volume",`<strong>${Ie(a.volume_bytes)}</strong>${a.volume_name?` <code>${r(a.volume_name)}</code>`:""}`)}
           ${Fa("\u5411\u91CF\u9EDE\u6578",`<strong>${c(a.points_count)}</strong>`)}
           ${Fa("Collections",`<strong>${c(a.collections)}</strong>`)}
           ${Fa("Segments",`<strong>${c(a.segments_count)}</strong>`)}`;return`<article class="resource-db-card">
        <div class="resource-db-head">
          <div>
            <div class="resource-db-title">${r(a.name||"\u2014")}</div>
            <div class="resource-db-kind">${r(a.kind||"")}</div>
          </div>
          ${Oe(i)}
        </div>
        <div class="resource-db-metrics">
          <div><span>CPU</span><strong>${a.cpu_percent===null||a.cpu_percent===void 0?"\u2014":`${c(a.cpu_percent)}%`}</strong></div>
          <div><span>RAM</span><strong>${Ie(a.memory_used)}</strong><small>${a.memory_limit?` / ${Ie(a.memory_limit)}`:""}</small></div>
          <div><span>\u5BB9\u5668</span><strong class="mono">${r(a.container||"\u2014")}</strong><small>${r(a.container_status||"\u2014")}</small></div>
        </div>
        <div class="detail-list">${o}</div>
        ${n.length?`<div class="resource-table-wrap">
                <table class="data-table is-compact">
                  <thead><tr><th scope="col">\u8CC7\u6599\u8868</th><th scope="col">\u5927\u5C0F</th></tr></thead>
                  <tbody>${n.map(l=>`<tr>
                        <td class="mono">${r(l.name||"\u2014")}</td>
                        <td class="cell-number">${Ie(l.bytes)}</td>
                      </tr>`).join("")}</tbody>
                </table>
              </div>`:""}
        <div class="side-card-foot">${r(a.detail||"")}</div>
      </article>`}).join("")}</div>`}function Fs(e,t,a,s){let n=Number(t)||0,i=s?n/s*100:0;return`<div class="storage-row">
    <div class="storage-row-head">
      <span>${r(e)}</span>
      <strong>${Ie(n)}</strong>
    </div>
    ${Vd(i)}
    <div class="storage-row-detail">${a}</div>
  </div>`}function av(e){let t=e.storage||{},a=t.application||{},s=t.parquet||{},n=t.docker||{},i=t.volumes||{},o=i.postgres||{},l=i.qdrant||{},d=Number(t.judgment_total_bytes||0);return`<section class="card data-section storage-section">
    <div class="side-card-head">
      <span class="side-card-title">${f("database",14)}\u786C\u789F\u4F7F\u7528\u7D44\u6210</span>
      <span class="badge badge-neutral badge-mono">${Ie(d)}</span>
    </div>
    <div class="storage-list">
      ${Fs("\u524D\u7AEF",a.frontend_bytes,`<span class="mono">${r(a.frontend_path||"\u2014")}</span>`,d)}
      ${Fs("\u5F8C\u7AEF",a.backend_bytes,`<span class="mono">${r(a.backend_path||"\u2014")}</span>`,d)}
      ${Fs("Docker \u6620\u50CF\uFF0F\u5BB9\u5668\uFF0F\u5FEB\u53D6",n.layers_bytes,`Images ${Ie(n.images_bytes)} \xB7 Containers ${Ie(n.containers_bytes)} \xB7 Build cache ${Ie(n.build_cache_bytes)}`,d)}
      ${Fs("PostgreSQL volume",o.size_bytes,`<span class="mono">${r(o.name||"\u2014")}</span>`,d)}
      ${Fs("Qdrant volume",l.size_bytes,`<span class="mono">${r(l.name||"\u2014")}</span>`,d)}
      ${Fs("Parquet",s.total_bytes,`\u6CD5\u898F ${Ie(s.law_bytes)} \xB7 \u5224\u6C7A ${Ie(s.judgment_bytes)}`,d)}
    </div>
    <div class="storage-total">
      <span>Judgment \u5143\u4EF6\u5408\u8A08</span>
      <strong>${Ie(d)}</strong>
    </div>
    <div class="side-card-foot">
      \u524D\u7AEF\uFF0B\u5F8C\u7AEF\u7A0B\u5F0F\u3001Docker \u6620\u50CF\uFF0F\u5BB9\u5668\uFF0F\u5EFA\u7F6E\u5FEB\u53D6\u3001PostgreSQL\uFF0FQdrant volume \u8207\u539F\u59CB Parquet\uFF1B\u4E0D\u542B .venv \u8207\u5176\u4ED6\u975E Judgment Docker volume\u3002
    </div>
  </section>`}function sv(e){let t=e.host||{},a=t.cpu||{},s=t.memory||{},n=t.swap||{},i=e.storage||{},o=i.filesystem||{},l=Number(i.judgment_total_bytes||0),d=Array.isArray(e.disk)?e.disk:[],u=d[0]||{},v=Number(o.total_bytes||u.total||0),h=v?l/v*100:0,b=[a.load_1,a.load_5,a.load_15].map(y=>y??"\u2014").join(" / "),p=t.uptime_seconds===null||t.uptime_seconds===void 0?"\u2014":Se(Number(t.uptime_seconds)*1e3),m=[u.label?_s("HDD \u5DF2\u4F7F\u7528","database",`${c(u.percent)}%`,`${Ie(u.used)} / ${Ie(u.total)} \xB7 \u5269\u9918 ${Ie(u.free)}<br><span class="mono">${r(u.path||"")}</span>`,u.percent):"",l?_s("Judgment \u5143\u4EF6\u5408\u8A08","layers",Ie(l),`\u7D04\u5360 HDD ${c(h)}% \xB7 \u524D\u7AEF\uFF0F\u5F8C\u7AEF\uFF0FDocker\uFF0FDB volume\uFF0FParquet`,h):"",...d.slice(1).map(y=>_s(`\u786C\u789F \xB7 ${y.label}`,"layers",`${c(y.percent)}%`,`${Ie(y.used)} / ${Ie(y.total)} \xB7 \u5269\u9918 ${Ie(y.free)}<br><span class="mono">${r(y.path||"")}</span>`,y.percent))].filter(Boolean).join("");return`<div class="resource-section-head">
      <div>
        <div class="eyebrow">SYSTEM RESOURCE USAGE</div>
        <div class="section-sub">\u66F4\u65B0\u6642\u9593 ${we(e.checked_at)} \xB7 ${e.status==="operational"?"\u8CC7\u6E90\u8B80\u53D6\u6B63\u5E38":"\u90E8\u5206\u8CC7\u6E90\u964D\u7D1A"}</div>
      </div>
    </div>
    <div class="resource-grid">
      ${_s("CPU \u4F7F\u7528\u7387","cpu",`${c(a.percent)}%`,`${c(a.logical_cores)} \u908F\u8F2F\u6838\u5FC3 \xB7 ${c(a.physical_cores)} \u5BE6\u9AD4\u6838\u5FC3<br>Load ${r(b)}`,a.percent)}
      ${_s("\u8A18\u61B6\u9AD4","server",`${c(s.percent)}%`,`${Ie(s.used)} / ${Ie(s.total)} \xB7 \u53EF\u7528 ${Ie(s.available)}`,s.percent)}
      ${_s("Swap","layers",`${c(n.percent)}%`,`${Ie(n.used)} / ${Ie(n.total)}`,n.percent)}
      ${_s("\u7A0B\u5E8F\u8207\u958B\u6A5F","activity",`${c(t.processes)} \u500B\u7A0B\u5E8F`,`\u958B\u6A5F ${r(p)}<br>${r(t.platform||"")}`,null)}
    </div>
    <div class="resource-grid resource-disk-grid">${m||'<div class="report-empty-inline">\u627E\u4E0D\u5230\u53EF\u8B80\u53D6\u7684\u78C1\u789F\u3002</div>'}</div>
    ${av(e)}
    ${ev(e)}
    ${tv(e)}`}function zd(){return`<div class="resource-section-head">
      <div>
        <div class="skeleton skeleton-line" style="width:160px;height:18px"></div>
        <div class="skeleton skeleton-line" style="width:260px;margin-top:8px"></div>
      </div>
    </div>
    <div class="resource-grid">
      ${Array.from({length:4}).map(()=>'<div class="skeleton" style="height:120px;border-radius:var(--radius-md)"></div>').join("")}
    </div>
    <div class="skeleton" style="height:180px;margin-top:16px;border-radius:var(--radius-md)"></div>
    <div class="skeleton" style="height:220px;margin-top:16px;border-radius:var(--radius-md)"></div>`}function nv(e){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">SYSTEM RESOURCE USAGE</div>
        <div class="report-title">\u7121\u6CD5\u53D6\u5F97\u7CFB\u7D71\u8CC7\u6E90</div>
        <div class="report-sub">\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63A8\u6E2C\u6578\u64DA\u3002</div>
      </div>
    </div>
    <div class="report-section">
      ${Be({tone:"danger",title:"\u8CC7\u6E90 API \u8ACB\u6C42\u5931\u6557",text:r(e.message||"\u8ACB\u78BA\u8A8D judgment-web \u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" id="status-resources-retry">
          ${f("refresh",14)}<span>\u91CD\u8A66</span>
        </button>
      </div>
    </div>
  </div>`}function rv(e){return e.status==="operational"?{label:"\u5DF2\u9023\u7DDA",badge:"badge-ok"}:{label:"\u7121\u6CD5\u9023\u7DDA",badge:"badge-danger"}}function iv(e,t){let a=rv(e),s=Array.isArray(e.models)?e.models:[],n=s.length?s.map(i=>{let o=String(i.name||""),l=e.chat_model===o,d=e.embedding_model===o,u=i.size?Ie(i.size):"",v=i.modified_at?we(i.modified_at):"",h=new Set((i.capabilities||[]).map(p=>String(p||"").toLowerCase())),b=[];return i.supports_chat===!0&&b.push(["Chat","badge-ok"]),h.has("embedding")&&b.push(["Embedding","badge-info"]),h.has("vision")&&b.push(["Vision","badge-neutral"]),h.has("tools")&&b.push(["Tools","badge-neutral"]),h.has("thinking")&&b.push(["Thinking","badge-neutral"]),h.has("speech")&&b.push(["Speech","badge-warn"]),i.is_reranker&&b.push(["Reranker","badge-neutral"]),b.length||b.push([i.capability_status==="untested"?"\u672A\u6E2C\u8A66":"\u7121 chat \u80FD\u529B","badge-neutral"]),`<div class="ollama-model-row">
            <div class="ollama-model-main">
              <strong>${r(o)}</strong>
              <span class="ollama-model-meta">${[u,v].filter(Boolean).map(p=>r(p)).join(" \xB7 ")||"\u2014"}</span>
              <div class="ollama-model-capabilities">${b.map(([p,m])=>`<span class="badge ${m}">${r(p)}</span>`).join("")}</div>
            </div>
            <div class="ollama-model-roles">
              ${l?'<span class="badge badge-ok">\u804A\u5929</span>':""}
              ${d?'<span class="badge badge-ok">\u5D4C\u5165</span>':""}
            </div>
            <div class="ollama-model-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-ollama-action="${l?"clear-model":"select-model"}" data-id="${e.id}" data-model="${r(o)}" data-role="chat">
                ${l?"\u65B7\u958B\u804A\u5929":"\u9023\u63A5\u804A\u5929"}
              </button>
              <button class="btn btn-ghost btn-sm" type="button" data-ollama-action="${d?"clear-model":"select-model"}" data-id="${e.id}" data-model="${r(o)}" data-role="embedding">
                ${d?"\u65B7\u958B\u5D4C\u5165":"\u9023\u63A5\u5D4C\u5165"}
              </button>
            </div>
          </div>`}).join(""):`<div class="ollama-empty">${e.status==="operational"?"\u6B64\u4E3B\u6A5F\u6C92\u6709\u53EF\u7528\u6A21\u578B\u3002":"\u7121\u6CD5\u53D6\u5F97\u6A21\u578B\u5217\u8868\uFF0C\u8ACB\u78BA\u8A8D\u4E3B\u6A5F\u72C0\u614B\u3002"}</div>`;return`<article class="ollama-host-card${e.is_active?" is-active":""}">
    <div class="ollama-host-head">
      <div class="ollama-host-title">
        <div class="ollama-host-name">
          <strong>${r(e.name||e.base_url)}</strong>
          ${e.is_active?'<span class="badge badge-ok">\u76EE\u524D\u4F7F\u7528</span>':""}
          <span class="badge ${a.badge}">${a.label}</span>
        </div>
        <span class="mono ollama-host-url">${r(e.base_url)}</span>
        ${e.detail?`<span class="ollama-host-detail">${r(e.detail)}</span>`:""}
      </div>
      <div class="qb-actions">
        ${e.is_active?'<button class="btn btn-secondary btn-sm" type="button" data-ollama-action="deactivate-host">\u505C\u7528\u4E3B\u6A5F</button>':`<button class="btn btn-primary btn-sm" type="button" data-ollama-action="activate-host" data-id="${e.id}">\u4F7F\u7528\u6B64\u4E3B\u6A5F</button>`}
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="edit-host" data-id="${e.id}">${f("edit",13)}<span>\u7DE8\u8F2F</span></button>
        <button class="btn btn-ghost btn-sm" type="button" data-ollama-action="delete-host" data-id="${e.id}">${f("trash",13)}<span>\u522A\u9664</span></button>
      </div>
    </div>
    <div class="ollama-model-list">${n}</div>
  </article>`}function ov(e,t,a,s){if(a)return`<div class="report-card">
      ${Be({tone:"danger",title:"Model Provider \u8B80\u53D6\u5931\u6557",text:r(a.message||"\u8ACB\u78BA\u8A8D\u5F8C\u7AEF\u670D\u52D9\u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="refresh-hosts">${f("refresh",14)}<span>\u91CD\u8A66</span></button>
      </div>
    </div>`;let n=e||{hosts:[],active_host_id:null},i=Array.isArray(n.hosts)?n.hosts:[],o=s?i.find(u=>Number(u.id)===Number(s)):null,l=o?o.base_url.replace(new RegExp(`:${o.port}$`),""):"http://127.0.0.1",d=o?"\u5132\u5B58\u8B8A\u66F4":"\u65B0\u589E\u4E3B\u6A5F";return`<div class="report-card ollama-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">MODEL PROVIDER</div>
        <div class="report-title">llama-server \u4E3B\u6A5F\u8207\u6A21\u578B</div>
        <div class="report-sub">\u7BA1\u7406\u53EF\u7528\u7684 llama-server \u9023\u7DDA\u3001\u76EE\u524D\u4F7F\u7528\u7684\u4E3B\u6A5F\uFF0C\u4EE5\u53CA\u4E3B\u6A5F\u4E0A\u7684\u804A\u5929\uFF0F\u5D4C\u5165\u6A21\u578B\u3002\u6BCF\u6B21\u958B\u555F\u6B64\u9801\u90FD\u6703\u91CD\u65B0\u53D6\u5F97\u4E3B\u6A5F\u8207\u6A21\u578B\u5217\u8868\uFF1Bembedding \u4E3B\u6A5F\u7684\u512A\u5148\u9806\u5E8F\u53EF\u5230\u300C\u8CC7\u6599\u8655\u7406\u300D\u7684\u57F7\u884C\u8CC7\u8A0A\u5361\u7247\u62D6\u79FB\u8ABF\u6574\u3002</div>
      </div>
      <div class="qb-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="check-capabilities">${f("shield",14)}<span>\u6AA2\u67E5\u6A21\u578B\u80FD\u529B</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-ollama-action="refresh-hosts">${f("refresh",14)}<span>\u91CD\u65B0\u6574\u7406</span></button>
      </div>
    </div>
    <div class="report-section">
      <form class="ollama-host-form" data-ollama-form="host">
        <input type="hidden" name="host_id" value="${o?o.id:""}" />
        <label class="field"><span class="field-label">\u540D\u7A31 <span class="field-tag">\u9078\u586B</span></span>
          <input class="input" name="name" value="${r(o?.name||"")}" placeholder="\u4F8B\u5982\uFF1Ax570 llama-server" />
        </label>
        <label class="field"><span class="field-label">\u4E3B\u6A5F\u7DB2\u5740</span>
          <input class="input" name="url" value="${r(l)}" placeholder="http://127.0.0.1" required />
        </label>
        <label class="field"><span class="field-label">Port</span>
          <input class="input" name="port" type="number" min="1" max="65535" value="${o?.port||11437}" required />
        </label>
        <div class="ollama-host-form-actions">
          <button class="btn btn-primary btn-sm" type="submit">${f("check",13)}<span>${d}</span></button>
          ${o?'<button class="btn btn-ghost btn-sm" type="button" data-ollama-action="cancel-host-edit">\u53D6\u6D88\u7DE8\u8F2F</button>':""}
        </div>
      </form>
      ${t?'<div class="ollama-loading"><span class="spinner"></span><span>\u8B80\u53D6 llama-server \u4E3B\u6A5F\u8207\u6A21\u578B\u2026</span></div>':i.length?`<div class="ollama-host-list">${i.map(u=>iv(u,s)).join("")}</div>`:_t({iconName:"server",title:"\u5C1A\u672A\u8A2D\u5B9A llama-server \u4E3B\u6A5F",text:"\u8ACB\u5728\u4E0A\u65B9\u8F38\u5165\u7DB2\u5740\u8207 Port \u65B0\u589E\uFF0C\u6216\u4F7F\u7528 .env \u7684\u9810\u8A2D\u9023\u7DDA\u3002"})}
      <p class="report-sub" style="margin-top:12px">\u8A2D\u70BA\u804A\u5929\u6216\u5D4C\u5165\u6A21\u578B\u5F8C\uFF0C\u7CFB\u7D71\u6703\u4F7F\u7528\u76EE\u524D\u4E3B\u6A5F\u7684\u5C0D\u61C9\u6A21\u578B\u57F7\u884C AI \u51FA\u984C\u8207 RAG\uFF1B\u672A\u8A2D\u5B9A\u6642\u6CBF\u7528 .env \u7684 LLM_MODEL\uFF0FEMBEDDING_MODEL\u3002</p>
    </div>
  </div>`}function lv(e,t,a=!1){let s=e?.data||{},n=e?ua(e.status):null,i=t?ua(t.status):null,o=(l,d="",u="neutral")=>{let v=document.querySelector(`[data-status-badge="${l}"]`);v&&(v.className=`badge badge-mono ${u==="ok"?"badge-ok":u==="warn"?"badge-warn":u==="danger"?"badge-danger":"badge-neutral"}`,v.textContent=d,v.hidden=!d)};for(let l of Ro){let d=document.querySelector(`[data-nav-group="status"] [data-nav-tab="${l.id}"]`),u=a&&Qd.has(l.id);if(d&&(d.classList.toggle("is-demo-locked",u),u?d.dataset.demoLockTooltip="\u5C55\u793A\u6A21\u5F0F\u4E0D\u63D0\u4F9B\u6B64\u7BA1\u7406\u529F\u80FD":delete d.dataset.demoLockTooltip),u){o(l.id,"LOCK");continue}l.id==="overview"?o(l.id,n?.label||"",n?.tone):l.id==="resources"?o(l.id,i?.label||"\u672A\u8B80\u53D6",i?.tone||"neutral"):l.id==="data"?o(l.id,c(s.version_count)):l.id==="tests"?o(l.id,"TEST"):l.id==="local-model"?o(l.id,"LLAMA-SERVER"):l.id==="runs"?o(l.id,c(s.run_count)):o(l.id,"")}}function cv(e,t,a,s,n,i,o,l=!1){if(e==="resources")return a?sv(a):s?zd():n?nv(n):zd();if(e==="local-model"){let d=i||{},u=!!d.loading||!d.hosts&&!d.error;return ov(d.hosts||null,u,d.error||null,d.editingId||null)}return e==="architecture"?Wb(t,l):e==="api"?Kb(t):e==="data"?Yb(t,o):e==="runs"?Xb(t):Vb(t)}function dv(){return`<div class="status-hero">
      <div style="width:100%">
        <div class="skeleton skeleton-line" style="width:180px;height:26px"></div>
        <div class="skeleton skeleton-line" style="width:min(520px,88%);height:30px;margin-top:14px"></div>
        <div class="skeleton skeleton-line" style="width:min(640px,94%);margin-top:12px"></div>
      </div>
    </div>
    <div class="service-grid">
      ${Array.from({length:8}).map(()=>'<div class="skeleton" style="height:104px;border-radius:var(--radius-md)"></div>').join("")}
    </div>
    <div class="status-summary">
      ${Array.from({length:5}).map(()=>'<div class="skeleton" style="height:88px;border-radius:var(--radius-md)"></div>').join("")}
    </div>`}function Ud(e){return`<div class="report-card">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">STATUS CHECK</div>
        <div class="report-title">\u7121\u6CD5\u53D6\u5F97\u670D\u52D9\u72C0\u614B</div>
        <div class="report-sub">\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u5FEB\u53D6\u6216\u63A8\u6E2C\u7684\u670D\u52D9\u6578\u64DA\u3002</div>
      </div>
    </div>
    <div class="report-section">
      ${Be({tone:"danger",title:"\u72C0\u614B API \u8ACB\u6C42\u5931\u6557",text:r(e.message||"\u8ACB\u78BA\u8A8D judgment-web \u662F\u5426\u555F\u52D5\u3002")})}
      <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
        <button class="btn btn-secondary btn-sm" type="button" id="status-retry">
          ${f("refresh",14)}<span>\u91CD\u8A66</span>
        </button>
      </div>
    </div>
  </div>`}async function uv(e,t){let a=ma(),s=!1,n=null,i=null,o=pa("status",Ro.map(ye=>ye.id),"overview"),l=null,d=!1,u=null,v=null,h=!1,b=null,p=null,m=null,y=!1,_=null,x=!1,L=!1,w=null,C=0,F="",E=performance.now(),Z=new Date().toISOString(),se=!1;e.innerHTML=`<section class="page status-page">
    <div class="page-header">
      <div>
        <div class="eyebrow">OBSERVABILITY</div>
        <h1 class="page-title">\u7CFB\u7D71\u67B6\u69CB\u8207\u670D\u52D9\u72C0\u614B</h1>
        <p class="page-subtitle">\u6AA2\u8996\u524D\u7AEF\u3001FastAPI\u3001PostgreSQL\u3001Parquet \u8207 AI \u5143\u4EF6\u7684\u5373\u6642\u5065\u5EB7\u72C0\u614B\uFF0C
          \u4E26\u5F9E\u4E3B\u9078\u55AE\u300C\u7CFB\u7D71\u72C0\u614B\u300D\u7684\u6B21\u9078\u55AE\u5207\u63DB\u670D\u52D9\u7E3D\u89BD\u3001\u7CFB\u7D71\u6E2C\u8A66\u3001Model Provider\u3001\u7CFB\u7D71\u8CC7\u6599\u4F7F\u7528\u3001\u67B6\u69CB\u3001\u8CC7\u6599\u7248\u672C\u8207\u6700\u8FD1\u4E0B\u8F09\u7D00\u9304\u3002</p>
      </div>
      <div class="page-actions">
        ${a?'<span class="badge badge-neutral badge-mono">\u5C55\u793A\u6A21\u5F0F \xB7 \u552F\u8B80</span>':`<label class="auto-refresh">
          <input type="checkbox" id="auto-refresh" />
          \u81EA\u52D5\u66F4\u65B0 30s\uFF08\u63A8\u9001\uFF09
        </label>`}
        <button class="btn btn-secondary" type="button" id="refresh-status">
          ${f("refresh",15)}<span>\u91CD\u65B0\u6574\u7406</span>
        </button>
      </div>
    </div>
    <section class="status-panel" id="status-content">${dv()}</section>
  </section>`;let W=e.querySelector("#status-content"),N=e.querySelector("#refresh-status"),k=e.querySelector("#auto-refresh"),T=()=>{if(C+=1,typeof w=="function")try{w()}catch{}w=null,x=!1,L=!1},H=async()=>{let ye=++C;L=!0,F="",W.innerHTML="";try{let ie=await No(W,{setTitle:()=>{}},{embedded:!0});if(ye!==C||o!=="tests"){typeof ie=="function"&&ie();return}w=typeof ie=="function"?ie:null,x=!0}catch(ie){ye===C&&o==="tests"&&(W.innerHTML=Ud(ie))}finally{ye===C&&(L=!1)}},R=()=>{if(!i)return;if(lv(i,l,a),a&&Qd.has(o)){T();let ie=gs("\u6B64\u5206\u985E\u9700\u8981\u7BA1\u7406\u8005\u6B0A\u9650","\u5C55\u793A\u6A21\u5F0F\u53EF\u700F\u89BD\u670D\u52D9\u7E3D\u89BD\u3001\u524D\u5F8C\u7AEF\u67B6\u69CB\u3001\u8CC7\u6599\u7248\u672C\u8207\u6700\u8FD1\u4E0B\u8F09\uFF1B\u7CFB\u7D71\u6E2C\u8A66\u3001\u7CFB\u7D71\u8CC7\u6599\u4F7F\u7528\u3001Model Provider \u8207 OpenAPI \u7531\u7BA1\u7406\u8005\u64CD\u4F5C\u3002");W.innerHTML!==ie&&(W.innerHTML=ie),F=ie;return}if(o==="tests"){!x&&!L&&H();return}T();let ye=cv(o,i,l,d,u,{hosts:v,loading:h,error:b,editingId:p},{info:m,loading:y,error:_},a);ye!==F&&(W.innerHTML=ye,F=ye)},D=async({quiet:ye=!1}={})=>{if(!d){d=!0,u=null,o==="resources"&&!l&&R();try{let ie=await B.systemUsage();if(s)return;l=ie}catch(ie){if(s)return;u=ie,ye||A(ie.message||"\u7121\u6CD5\u53D6\u5F97\u7CFB\u7D71\u8CC7\u6E90\u3002","danger")}finally{s||(d=!1,o==="resources"&&R())}}},ae=async({quiet:ye=!1}={})=>{if(!y){y=!0,_=null,o==="data"&&!m&&R();try{let ie=await Nl();if(s)return;m=ie}catch(ie){if(s)return;_=ie,ye||A(ie.message||"\u7121\u6CD5\u8B80\u53D6 IndexedDB\u3002","danger")}finally{s||(y=!1,o==="data"&&R())}}},ne=async({quiet:ye=!1}={})=>{if(!h){h=!0,b=null,o==="local-model"&&!v&&R();try{let ie=await B.ollamaHosts();if(s)return;v=ie}catch(ie){if(s)return;b=ie,ye||A(ie.message||"\u7121\u6CD5\u53D6\u5F97 llama-server \u4E3B\u6A5F\u3002","danger")}finally{s||(h=!1,o==="local-model"&&R())}}},P=async()=>{await ne({quiet:!0}),await me({quiet:!0})},me=async({quiet:ye=!1,status:ie=null}={})=>{ye||(N.disabled=!0,ke(N,!0,"\u6AA2\u67E5\u4E2D\u2026"));let Ne=performance.now(),je=new Date().toISOString(),Le=Ne,Ge=je;try{let xe=ie||await B.status();if(Le=performance.now(),Ge=new Date().toISOString(),s)return;let I=!ie&&!se?Math.max(0,Ne-E):0;xe.page_pipeline=xe.pipeline||!i?.page_pipeline?Qb(xe,{initMs:I,initStartedAt:Z,requestStartedAt:je,requestFinishedAt:Ge,requestMs:Le-Ne}):i.page_pipeline,se=!0,i=xe,La(Fd,xe),R(),ye||A("\u670D\u52D9\u72C0\u614B\u5DF2\u66F4\u65B0\u3002","ok",2200)}catch(xe){if(s)return;o!=="tests"&&(F="",W.innerHTML=Ud(xe)),ye||A(xe.message||"\u7121\u6CD5\u53D6\u5F97\u670D\u52D9\u72C0\u614B\u3002","danger")}finally{s||(N.disabled=!1,ke(N,!1))}},le=async({quiet:ye=!1,status:ie=null}={})=>{if(await me({quiet:ye,status:ie}),!a&&(o==="resources"&&await D({quiet:ye}),o==="local-model"&&await ne({quiet:ye}),!ye&&o==="tests")){let Ne=W.querySelector("#tests-refresh");Ne&&Ne.click()}},qe=ye=>{Ro.some(ie=>ie.id===ye)&&(o=ye,na("status",o),R(),!a&&(o==="resources"&&!l&&!d&&D(),o==="data"&&!m&&!y&&ae(),o==="local-model"&&ne()))},Pe=ye=>{ye.detail?.route==="status"&&qe(ye.detail.tab||"overview")};window.addEventListener("judgment:subnav",Pe),W.addEventListener("click",ye=>{ye.target.closest("#status-retry")&&me(),ye.target.closest("#status-resources-retry")&&D()}),W.addEventListener("click",async ye=>{let ie=ye.target.closest("[data-ollama-action]");if(!ie)return;let Ne=ie.dataset.ollamaAction,je=Number(ie.dataset.id||0);if(Ne==="refresh-hosts"){await ne();return}if(Ne==="edit-host"){p=je,R(),e.querySelector(".ollama-host-form")?.scrollIntoView({behavior:"smooth",block:"center"});return}if(Ne==="cancel-host-edit"){p=null,R();return}if(Ne==="delete-host"){if(!window.confirm(`\u78BA\u5B9A\u522A\u9664 llama-server \u4E3B\u6A5F #${je}\uFF1F`))return;try{await B.deleteOllamaHost(je),Number(p)===je&&(p=null),A("llama-server \u4E3B\u6A5F\u5DF2\u522A\u9664\u3002","info"),await P()}catch(Le){A(Le.message||"\u522A\u9664\u4E3B\u6A5F\u5931\u6557\u3002","danger")}return}if(Ne==="activate-host"){try{await B.activateOllamaHost(je),A("\u5DF2\u5207\u63DB\u4F7F\u7528\u7684 llama-server \u4E3B\u6A5F\u3002","ok"),await P()}catch(Le){A(Le.message||"\u5207\u63DB\u4E3B\u6A5F\u5931\u6557\u3002","danger")}return}if(Ne==="deactivate-host"){try{await B.deactivateOllamaHosts(),A("\u5DF2\u505C\u7528\u6307\u5B9A\u7684 llama-server \u4E3B\u6A5F\uFF0C\u5C07\u6CBF\u7528 .env \u8A2D\u5B9A\u3002","info"),await P()}catch(Le){A(Le.message||"\u505C\u7528\u4E3B\u6A5F\u5931\u6557\u3002","danger")}return}if(Ne==="check-capabilities"){ke(ie,!0,"\u6AA2\u67E5\u4E2D\u2026");try{await B.checkOllamaCapabilities(),A("\u5DF2\u66F4\u65B0\u6240\u6709\u4E3B\u6A5F\u7684\u6A21\u578B\u80FD\u529B\u3002","ok",4e3),await P()}catch(Le){A(Le.message||"\u7121\u6CD5\u6AA2\u67E5\u6A21\u578B\u80FD\u529B\u3002","danger",7e3)}finally{ke(ie,!1)}return}if(Ne==="select-model"||Ne==="clear-model"){let Le=String(ie.dataset.model||""),Ge=String(ie.dataset.role||"");try{Ne==="select-model"?(await B.selectOllamaModel(je,{model:Le,role:Ge}),A(`\u5DF2\u8A2D\u5B9A ${Ge==="chat"?"\u804A\u5929":"\u5D4C\u5165"}\u6A21\u578B\uFF1A${Le}`,"ok")):(await B.clearOllamaModel(je,{model:Le,role:Ge}),A(`\u5DF2\u53D6\u6D88 ${Ge==="chat"?"\u804A\u5929":"\u5D4C\u5165"}\u6A21\u578B\u3002`,"info")),await P()}catch(xe){A(xe.message||"\u6A21\u578B\u8A2D\u5B9A\u5931\u6557\u3002","danger")}}}),W.addEventListener("submit",async ye=>{let ie=ye.target.closest("form[data-ollama-form='host']");if(!ie)return;ye.preventDefault();let Ne=new FormData(ie),je=Number(Ne.get("host_id")||0),Le={name:String(Ne.get("name")||"").trim(),url:String(Ne.get("url")||"").trim(),port:Number(Ne.get("port")||11434)};try{je?(await B.updateOllamaHost(je,Le),A("llama-server \u4E3B\u6A5F\u5DF2\u66F4\u65B0\u3002","ok")):(await B.addOllamaHost(Le),A("llama-server \u4E3B\u6A5F\u5DF2\u65B0\u589E\u3002","ok")),p=null,await P()}catch(Ge){let xe=Ge.detail||Ge.payload?.detail,I=xe?.errors?.join(" \xB7 ")||xe?.message||Ge.message||"\u5132\u5B58\u4E3B\u6A5F\u5931\u6557\u3002";A(I,"danger",8e3)}}),W.addEventListener("toggle",ye=>{let ie=ye.target.closest?.(".status-wf-stage[data-status-wf-stage]");if(!ie||!W.contains(ie))return;let Ne=ie.dataset.statusWfStage||"";Ne&&(ie.open?Co.add(Ne):Co.delete(Ne))},!0),N.addEventListener("click",()=>le());let Ee=()=>{n&&(n(),n=null)};k&&k.addEventListener("change",()=>{Ee(),k.checked&&(n=Dt("status",(ye,ie)=>{s||le({quiet:!0,status:ie?.snapshot||null})}),le({quiet:!0}),A("\u5DF2\u555F\u7528\u5F8C\u7AEF\u63A8\u9001\u81EA\u52D5\u66F4\u65B0\uFF08\u6BCF 30 \u79D2\uFF09\u3002","info",2200))});let Je=Ia(Fd,120*1e3);return Je?(i=Je,se=!0,R(),me({quiet:!0})):await me({quiet:!0}),ae({quiet:!0}),o!=="overview"&&qe(o),t&&typeof t.setTitle=="function"&&t.setTitle(Qt),()=>{s=!0,window.removeEventListener("judgment:subnav",Pe),T(),Ee()}}var Wd="home",Do={home:{page:Ti},rag:{page:so},data:{page:Hi},quality:{page:Eo},performance:{page:Ji},processing:{page:vo},status:{page:Po},tests:{page:Rr},admin:{page:wi}},ks=document.getElementById("app-main"),Ir=null,Or=0;function xs(){let t=window.location.hash.replace(/^#\/?/,"").trim().split("/")[0]||Wd;return Object.prototype.hasOwnProperty.call(Do,t)?t:Wd}function pv(e){let t=document.querySelector(`[data-nav-group="${e}"]`);return t?[...t.querySelectorAll(".nav-sublink[data-nav-tab]")].map(a=>String(a.dataset.navTab||"")).filter(Boolean):[]}function mv(e){let t=pv(e);return pa(e,t,t[0]||"")}function gv(){try{let e=new URLSearchParams(window.location.search);if(!(!!e.get("q")?.trim()||!!e.get("share")?.trim())||xs()==="rag")return;window.history.replaceState(null,"",`${window.location.pathname}${window.location.search}#/rag`)}catch{}}function fv(e){document.querySelectorAll(".nav-link[data-route]").forEach(t=>{let a=t.dataset.route===e;t.classList.toggle("is-active",a),a?t.setAttribute("aria-current","page"):t.removeAttribute("aria-current")}),Yd(e)}function Yd(e){document.querySelectorAll("[data-nav-group]").forEach(t=>{let a=t.querySelector(".nav-link[data-route]");if(!a)return;let s=String(a.dataset.route||""),n=s===e;t.classList.toggle("is-open",n),a.setAttribute("aria-expanded",String(n));let i=t.querySelector(".nav-submenu");i&&(i.hidden=!n);let o=n?mv(s):"";t.querySelectorAll(".nav-sublink[data-nav-tab]").forEach(l=>{let d=!!o&&l.dataset.navTab===o;l.classList.toggle("is-active",d),d?l.setAttribute("aria-current","page"):l.removeAttribute("aria-current")})})}function bv(e){return`<section class="page">
    <div class="report-card">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">CONSOLE ERROR</div>
          <div class="report-title">\u9801\u9762\u8F09\u5165\u5931\u6557</div>
          <div class="report-sub">\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u66FF\u4EE3\u6216\u63A8\u6E2C\u8CC7\u6599\u3002</div>
        </div>
      </div>
      <div class="report-section">
        <div class="notice notice-danger" role="alert">
          <span class="notice-icon" aria-hidden="true">${f("alert",12)}</span>
          <div class="notice-body">
            <strong>\u7121\u6CD5\u5EFA\u7ACB\u9801\u9762</strong>
            <p>${r(e.message||"\u672A\u77E5\u932F\u8AA4")}</p>
          </div>
        </div>
        <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
          <button class="btn btn-secondary btn-sm" type="button" id="route-retry">
            ${f("refresh",14)}<span>\u91CD\u65B0\u8F09\u5165</span>
          </button>
        </div>
      </div>
    </div>
  </section>`}async function Ss(){let e=xs(),t=++Or;document.body.dataset.route=e,window.dispatchEvent(new Event("judgment:close-sidebar")),fv(e);let a=`#/${e}`,s=window.location.hash;if(s!==a&&!s.startsWith(`${a}/`)&&window.history.replaceState(null,"",a),typeof Ir=="function"){try{Ir()}catch{}Ir=null}if(document.body.classList.remove("rag-sidebar-active"),document.getElementById("app-sidebar-library")?.replaceChildren(),ms(),!Oa()){if(e==="admin"){document.title=Qt,ks.innerHTML=Un();return}if(e==="tests"){document.title=Qt,si(ks,e);return}if(Wa()){if(!Ka(e)){document.title=Qt,si(ks,e);return}}else if(e!=="home"){document.title=Qt,Zo(ks);return}}document.title=Qt;let n={route:e,navigate(i){Do[i]&&(window.location.hash=`#/${i}`)},setTitle(){t===Or&&(document.title=Qt)}};try{let i=Do[e].page.render(ks,n);vl(),window.scrollTo({top:0,behavior:"auto"}),ks.focus({preventScroll:!0});let o=await i;if(t!==Or){typeof o=="function"&&o();return}Ir=typeof o=="function"?o:null}catch(i){if(t!==Or)return;console.error("Failed to render route",e,i),ks.innerHTML=bv(i);let o=document.getElementById("route-retry");o&&o.addEventListener("click",()=>Ss()),A("\u9801\u9762\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u7A0D\u5F8C\u518D\u8A66\u3002","danger")}}function vv(){document.addEventListener("keydown",e=>{if(e.key!=="/"||e.metaKey||e.ctrlKey||e.altKey)return;let t=document.activeElement;if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))return;let s=xs(),n=s==="home"?"home-question":s==="rag"?"rag-question":"";if(!n)return;let i=document.getElementById(n);i&&(e.preventDefault(),i.focus())})}function hv(){let e=document.querySelector('.nav-link[data-route="processing"]');if(!e)return;let t=e.querySelector(".nav-update-badge");t||(t=document.createElement("span"),t.className="nav-update-badge",t.hidden=!0,e.appendChild(t));let a=0,s=0,n=0,i=0,o=()=>{let d=[];a>0&&d.push(`\u6CD5\u898F\uFF0F\u547D\u4EE4\uFF0F\u5224\u6C7A\u6709 ${a} \u9805\u4F86\u6E90\u66F4\u65B0`),s>0&&d.push(`\u5224\u6C7A\u532F\u5165\u5F85\u8655\u7406 ${s} \u500B\u6708`),n>0&&d.push(`Qdrant \u5411\u91CF\u7D22\u5F15\u5F85\u88DC ${n} \u500B\u6708`),i>0&&d.push(`\u6CD5\u898F\uFF0F\u547D\u4EE4\u7D22\u5F15\u5F85\u91CD\u5EFA ${i} \u9805`);let u=a+s+n+i;if(!d.length||u<=0){t.hidden=!0;return}t.textContent=String(u),t.title=d.join("\uFF1B"),t.hidden=!1},l=async(d=null)=>{try{let u=d||await B.updatesStatus();a=Number(u.update_count)||0,u&&Object.prototype.hasOwnProperty.call(u,"import_pending_count")&&(s=Number(u.import_pending_count)||0),u&&Object.prototype.hasOwnProperty.call(u,"index_pending_count")&&(n=Number(u.index_pending_count)||0),u&&Object.prototype.hasOwnProperty.call(u,"legal_index_pending_count")&&(i=Number(u.legal_index_pending_count)||0),o()}catch{t.hidden=!0}};l(),Dt("updates",(d,u)=>l(u?.snapshot||null)),window.addEventListener("judgment:processing-pending",d=>{s=Number(d.detail?.count)||0,d.detail&&Object.prototype.hasOwnProperty.call(d.detail,"index_pending")&&(n=Number(d.detail.index_pending)||0),d.detail&&Object.prototype.hasOwnProperty.call(d.detail,"legal_index_pending")&&(i=Number(d.detail.legal_index_pending)||0),o()}),window.addEventListener("judgment:updates-changed",()=>l())}function $v(){let e=window.JUDGMENT_CONFIG||{};return{projectVersion:String(e.projectVersion||""),assetVersion:String(e.assetVersion||""),gitCommit:String(e.gitCommit||""),gitDirty:e.gitDirty===!0,builtAt:String(e.builtAt||"")}}function Io(e){let t=String(e||"").match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/);return t?`${t[1]}-${t[2]}-${t[3]} ${t[4]}:${t[5]}`:String(e||"")}var Ct=null,Hs=null,_n=!1,rs=0,Oo=0;function Dr(){let e=document.getElementById("app-sidebar-version");if(!e)return;let t=$v(),a=Oa(),s=Ct?.project||{},n=Ct?.local?.build||{},i=Ct?.remote||{},o=Ct?.deployment||{},l=String(s.version||t.projectVersion||"\u2014"),d=String(s.git_commit||t.gitCommit||"").slice(0,8),u=s.git_dirty===!0||s.git_dirty==null&&t.gitDirty===!0,v=i.asset_version||n.asset_version||t.assetVersion,h=!!i.checking||Ct?.status==="checking"||!!Hs,b=o.status==="running",p=!!Ct?.update_available,m=Ct?.status==="unreachable",y="",_="neutral";a?b?(y="\u6B63\u5728\u91CD\u5EFA\u4E26\u767C\u5E03\u7DB2\u7AD9\u2026",_="warn"):p?(y="\u6709\u65B0\u7248\u53EF\u767C\u5E03\u5230\u5C55\u793A\u7AD9",_="warn"):h?y="\u6AA2\u67E5\u7DB2\u7AD9\u7248\u672C\u2026":m?(y="\u7DB2\u7AD9\u7121\u6CD5\u9023\u7DDA",_="danger"):Ct?.status==="current"?(y=`\u7DB2\u7AD9 ${Io(i.asset_version||v)}`,_="ok"):Ct?.status==="unconfigured"?y="\u672A\u8A2D\u5B9A\u5C55\u793A\u7AD9\u7DB2\u5740":y=v?`\u672C\u6A5F ${Io(v)}`:"\u7248\u672C\u8CC7\u8A0A":y=v?`\u524D\u7AEF ${Io(v)}`:"\u672C\u6A5F\u524D\u7AEF";let x=`v${l}${d?` \xB7 ${d}${u?"+":""}`:""}`,L=`<span class="site-version-dot" aria-hidden="true"></span>
    <span class="site-version-copy">
      <span class="site-version-label">${r(x)}</span>
      <span class="site-version-detail">${r(y)}</span>
    </span>
    ${a?`<span class="site-version-action" aria-hidden="true">${p?"\u767C\u5E03":"\u203A"}</span>`:""}`;e.hidden=!1,e.className=`app-sidebar-version is-${_}`,a?(e.innerHTML=`<button type="button" class="site-version-button" id="site-version-button" aria-label="${r(`\u5C08\u6848 ${x}\uFF1B${y}\uFF1B\u958B\u555F\u7BA1\u7406\u8A2D\u5B9A`)}">${L}</button>`,e.querySelector("#site-version-button")?.addEventListener("click",()=>{window.location.hash="#/admin"})):e.innerHTML=`<div class="site-version-button is-static">${L}</div>`}async function Br({force:e=!1}={}){return Dr(),Oa()?Hs||(!e&&_n&&Ct?Ct:(rs&&(window.clearTimeout(rs),rs=0),Hs=(async()=>{try{let t=e?await B.checkSiteVersion():await B.adminSiteVersion();return Ct=t,_n=!0,t?.remote?.checking||t?.status==="checking"?Oo<15&&(Oo+=1,rs=window.setTimeout(()=>{rs=0,_n=!1,Br()},2e3)):Oo=0,t}catch(t){return Ct={status:"unreachable",remote:{error:t.message||"\u7121\u6CD5\u8B80\u53D6\u7DB2\u7AD9\u7248\u672C\u3002"}},Ct}finally{Hs=null,Dr()}})(),Dr(),Hs)):(Ct=null,_n=!1,rs&&(window.clearTimeout(rs),rs=0),null)}window.addEventListener("judgment:site-version",e=>{Ct=e.detail||null,_n=!!Ct,Dr()});function yv(e,t){return!e||!t?!0:!!e.admin!=!!t.admin||!!e.enabled!=!!t.enabled||String(e.expiresAt||"")!==String(t.expiresAt||"")||JSON.stringify(e.features||{})!==JSON.stringify(t.features||{})}function wv(){document.querySelectorAll("[data-nav-group]").forEach(e=>{let t=e.querySelector(".nav-link[data-route]"),a=e.querySelector(".nav-submenu");!t||!a||t.addEventListener("click",s=>{if(s.metaKey||s.ctrlKey||s.shiftKey||s.altKey||s.button!==0||xs()!==(t.dataset.route||""))return;s.preventDefault();let n=!e.classList.contains("is-open");e.classList.toggle("is-open",n),a.hidden=!n,t.setAttribute("aria-expanded",String(n))})}),document.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;let t=e.target.closest?.(".nav-sublink[data-nav-tab]");if(!t)return;let a=t.closest("[data-nav-group]"),s=String(a?.querySelector(".nav-link[data-route]")?.dataset.route||"");if(!s||xs()!==s)return;e.preventDefault();let n=String(t.dataset.navTab||"overview");na(s,n),window.dispatchEvent(new CustomEvent("judgment:subnav",{detail:{route:s,tab:n}}))}),window.addEventListener("judgment:subnav-sync",e=>{let t=String(e.detail?.route||"");t&&Yd(t)})}function _v(){let e=document.getElementById("app-sidebar"),t=document.getElementById("app-sidebar-scrim"),a=document.getElementById("app-topbar-menu"),s=document.getElementById("app-sidebar-close");if(!e||!t||!a)return;let n=window.matchMedia("(max-width: 900px)"),i=()=>n.matches,o=(d,{restoreFocus:u=!1}={})=>{let v=!!(d&&i());if(document.body.classList.toggle("sidebar-open",v),a.setAttribute("aria-expanded",String(v)),!i()){e.removeAttribute("inert"),e.removeAttribute("aria-hidden");return}v?(e.removeAttribute("inert"),e.setAttribute("aria-hidden","false"),s?.focus({preventScroll:!0})):(e.setAttribute("inert",""),e.setAttribute("aria-hidden","true"),u&&a.focus({preventScroll:!0}))},l=()=>{if(!i()){document.body.classList.remove("sidebar-open"),e.removeAttribute("inert"),e.removeAttribute("aria-hidden"),a.setAttribute("aria-expanded","false");return}let d=document.body.classList.contains("sidebar-open");a.setAttribute("aria-expanded",String(d)),d?(e.removeAttribute("inert"),e.setAttribute("aria-hidden","false")):(e.setAttribute("inert",""),e.setAttribute("aria-hidden","true"))};a.addEventListener("click",()=>{o(!document.body.classList.contains("sidebar-open"))}),s?.addEventListener("click",()=>o(!1,{restoreFocus:!0})),t.addEventListener("click",()=>o(!1,{restoreFocus:!0})),document.addEventListener("keydown",d=>{d.key==="Escape"&&document.body.classList.contains("sidebar-open")&&o(!1,{restoreFocus:!0})}),document.querySelectorAll(".nav-link[data-route], .nav-sublink[data-nav-tab], [data-sidebar-new-chat]").forEach(d=>{d.addEventListener("click",()=>{i()&&o(!1)})}),e.addEventListener("click",d=>{i()&&d.target.closest('a, #settings-trigger, [data-rag-action="new-chat"], [data-history-open]')&&o(!1)}),window.addEventListener("judgment:close-sidebar",()=>o(!1)),typeof n.addEventListener=="function"?n.addEventListener("change",l):typeof n.addListener=="function"&&n.addListener(l),l()}async function Kd(){gv();let e=xs();e==="processing"?B.processing({cached:!0,slim:!0}).catch(()=>null):e==="quality"&&B.quality({cached:!0}).catch(()=>null);let t=Yo();t&&Xo(t);let a=zn();Bn(),Pn(),In(),wv(),_v(),wl(),vv();let s=!1,n=()=>{Oa()&&!s&&(hv(),s=!0),Oa()&&Br()};window.addEventListener("hashchange",Ss),window.addEventListener("judgment:auth-changed",async()=>{let o=await zn();Qn(o.me),n(),ms(),Br({force:!0}),Ss()}),window.addEventListener("judgment:demo-denied",async()=>{let o=await zn();Qn(o.me),n(),ms(),Ss()}),t&&(ci({user:t.me}),n(),ms(),Ss());let i=await a;t?(Qn(i.me),n(),ms(),yv(t,i)&&Ss()):(ci({user:i.me}),n(),ms(),Ss()),await Br(),En()&&window.setTimeout(()=>{let o=xs();(o==="rag"||o==="admin")&&(window.location.hash=Oa()?"#/tests":"#/home")},700)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Kd):Kd();})();
